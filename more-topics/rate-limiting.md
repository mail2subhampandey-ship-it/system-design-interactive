# Rate limiting

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/rate-limiting/
Our own notes, based on the work linked below.

Imagine that you run a website that sells concert tickets. One customer writes a small script that checks for new tickets, but the script has a mistake, and it asks your server thousands of times every second. Soon the website is slow for everybody, although only one customer caused the problem.

**Rate limiting** means deciding how many requests someone may send in a certain time, and refusing the rest. For example, you could allow each customer 100 requests per minute. The broken script is then stopped after its first 100 requests, and the other customers don't notice anything.

## Where it is used

You find rate limits almost everywhere on the internet, and they are used for different reasons:

- **Public APIs** limit each customer, so that one of them can't use up the capacity of all the others.
- **Login pages** limit the number of attempts, so that nobody can try thousands of passwords.
- **Expensive features**, such as creating a report, have a lower limit than simple ones.
- **Your own program** may need to slow itself down, because the service that it calls has a limit too.

## Where to put it

The limiter should refuse a request before the request costs you much work. This is why it usually sits at the entrance of the system, in the [reverse proxy](https://mail2subhampandey-ship-it.github.io/system-design-interactive/reverse-proxy-web-server/) or the API gateway, in front of your servers.

*Diagram: A normal user and a broken script both send requests to the rate limiter. The requests of the normal user go on to the servers. The script is over its limit, so the limiter sends its requests back with the answer 429, and they never reach the servers.*

You can add a second limiter inside the application for rules that the entrance can't know, such as "a free account can create 5 reports per day".

## Whom do you count?

Before you can count requests, you have to decide who is sending them. There are three common choices:

| What you count by | When it works well | What can go wrong |
|---|---|---|
| **User ID or API key** | The user is logged in, or the program has a key | It doesn't work before the login |
| **IP address** | You don't know the user yet, as on a login page | Everybody in one office may share an address, and an attacker can use many addresses |
| **Everybody together** | You want to protect a weak part of the system | One heavy user can use up the limit for all the others |

Many systems combine them. They use the IP address before the login, and the user ID after it.

## How it counts

There are four well-known ways to count. They all answer the same question: "May this request pass?"

### Fixed window

The simplest way is to keep one counter for each user and each minute. Every request adds 1. When the counter reaches 100, the other requests are refused, and when a new minute starts, the counter goes back to 0.

It's easy to build, but it has a weak point at the border between two minutes. A user can send 100 requests in the last second of one minute and 100 more in the first second of the next. Both groups are allowed, so your server gets 200 requests in about 2 seconds.

*Diagram: A line of time with two minutes. 100 requests arrive in the last second of the first minute, and 100 more in the first second of the second minute. The counter starts again at 0 between them, so all 200 requests are allowed within about 2 seconds.*

### Sliding window

A **sliding window** always looks at the last 60 seconds, and not at the minute on the clock. When the second group of 100 requests arrives, the first group is only a second old, so it still counts and the second group is refused.

This is fairer, but the server has to remember more. To save memory, many systems divide the minute into a few smaller parts and keep one counter for each part.

### Token bucket

Picture a bucket that holds up to 10 tokens. Every request takes one token out, and a request that finds the bucket empty is refused. One new token is added every second, until the bucket is full again.

The picture shows what happens when 12 requests arrive at the same moment. The first 10 each get a token, and the last 2 are refused. After 3 quiet seconds there are 3 tokens in the bucket, so 3 more requests can pass.

*Diagram: The bucket is full with 10 tokens. Then 12 requests arrive at once: 10 requests pass, 2 are refused, and the bucket has 0 tokens. After 3 seconds the bucket has 3 tokens.*

This way is very popular, because real users don't send requests evenly. Opening one page may need 8 requests at once, followed by nothing for a while. The token bucket allows such a short burst, but over a longer time nobody gets more than one request per second. Stripe uses it for its payment API.

### Leaky bucket

A **leaky bucket** has a small hole at the bottom. Requests can arrive at any speed, but they leave the bucket one after another at a steady speed. If the bucket is full, new requests are refused.

This protects a server that can't handle bursts at all. The price is that some requests have to wait in the bucket, even when the server is free. The web server NGINX limits requests in this way.

### Which one should you choose?

| Way of counting | Good because | But |
|---|---|---|
| **Fixed window** | It needs one counter and is very simple | It allows twice the limit around the border |
| **Sliding window** | It is fair at every moment | It needs more memory |
| **Token bucket** | It allows short bursts, as real users need | You have to choose two numbers: the size and the refill speed |
| **Leaky bucket** | Your server gets a steady flow | Requests may have to wait |

If you aren't sure, the token bucket is a good first choice.

## Counting on many servers

Suppose you have 4 servers behind a [load balancer](https://mail2subhampandey-ship-it.github.io/system-design-interactive/load-balancer/), and each one counts for itself. A user who is allowed 100 requests per minute could send 100 to each server, which makes 400.

The usual solution is one shared counter in a fast store such as Redis, which all the servers use.

*Diagram: The load balancer sends the requests of one user to Server A and Server B. Both servers ask the same counter in Redis, which says that the user has sent 63 of 100 requests.*

There are two things to be careful about:

- **Two servers can count at the same moment.** If both read "99" and both write "100", two requests have passed but only one was counted. Reading and adding must therefore happen as one single step, which Redis can do for you.
- **The counter itself can fail.** Stripe's advice is to let the requests through when that happens. A broken limiter shouldn't stop your whole website.

## What the user gets back

A refused request should get a clear answer. HTTP has a status code for this, `429 Too Many Requests`. The `Retry-After` header tells the program how many seconds it should wait:

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 30
```

A well-written program reads this header and waits. If it tries again immediately, it only makes things worse, as we explain in [Handling failures](https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/handling-failures/).

## Other limits that work beside it

Counting requests per minute isn't always enough, because requests don't all cost the same. Two other limits help:

- **Limiting requests in progress.** You allow each user, for example, 20 requests at the same time. This helps when some requests take very long.
- **Load shedding.** This one doesn't look at the user, but at the health of your system. When your servers are almost full, you refuse the less important requests first, so that payments still work while reports have to wait.

## Disadvantage(s): rate limiting

- A limit that is too low refuses honest users. Stripe suggests running a new limiter for a while without refusing anything, and only recording what it would have refused.
- The shared counter adds a small delay to every request, and it's one more part that can break.
- It doesn't stop an attacker who uses thousands of different addresses. You need special protection against such attacks, usually from your CDN or cloud provider.
- Refusing a request also costs a little work, so a very large flood can still hurt you.

## In an interview

The interviewer may ask, "How would you protect this API from too many requests?" You could answer like this:

> "I would put a rate limiter in the API gateway, before the requests reach our servers. It counts by API key and uses a token bucket, because that allows short bursts. We have several gateways, so the buckets are in Redis, and each check is one single step. A user over the limit gets a 429 with a Retry-After header. If Redis is down, we let the requests pass and send an alert."

## Build it yourself

These are the official pages for putting the ideas into practice.

| What you want to do | Where to look |
|---|---|
| Add a token bucket to a Java program | [Bucket4j](https://github.com/bucket4j/bucket4j), a free library |
| Limit requests in a Spring gateway, with Redis | [Spring Cloud Gateway: RequestRateLimiter](https://github.com/spring-cloud/spring-cloud-gateway/blob/main/docs/modules/ROOT/pages/spring-cloud-gateway-server-webflux/gatewayfilter-factories/requestratelimiter-factory.adoc) |
| Limit requests in the NGINX web server | [NGINX: Limiting the Request Rate](https://github.com/nginx/documentation/blob/main/content/nginx/admin-guide/security-controls/controlling-access-proxied-http.md) |

## Source(s) and further reading

All of these are free to read, and you don't need to log in.

- [Scaling your API with rate limiters](https://stripe.com/blog/rate-limiters) by Stripe
- [Throttling pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling) by Microsoft, about limiting the people who call you
- [Rate Limiting pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/rate-limiting-pattern) by Microsoft, about slowing down your own program
- [Rate limiting middleware in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/performance/rate-limit) by Microsoft, which explains three of the ways to count with tables
- [Handling Overload](https://sre.google/sre-book/handling-overload/) from Google's free book on running large systems
