---
title: "Rate limiting"
---

<p class="source">This explanation is in our own words. It's based on articles by <a href="https://stripe.com/blog/rate-limiters">Stripe</a>, <a href="https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling">Microsoft</a> and <a href="https://sre.google/sre-book/handling-overload/">Google</a>. The ticket website and its numbers are our own example.</p>

Imagine that you run a website that sells concert tickets. One customer writes a small script that checks for new tickets, but the script has a mistake, and it asks your server thousands of times every second. Soon the website is slow for everybody, although only one customer caused the problem.

**Rate limiting** means deciding how many requests someone may send in a certain time, and refusing the rest. For example, you could allow each customer 100 requests per minute. The broken script is then stopped after its first 100 requests, and the other customers don't notice anything.

## Where it is used

You find rate limits almost everywhere on the internet, and they are used for different reasons:

- **Public APIs** limit each customer, so that one of them can't use up the capacity of all the others.
- **Login pages** limit the number of attempts, so that nobody can try thousands of passwords.
- **Expensive features**, such as creating a report, have a lower limit than simple ones.
- **Your own program** may need to slow itself down, because the service that it calls has a limit too.

## Where to put it

The limiter should refuse a request before the request costs you much work. This is why it usually sits at the entrance of the system, in the [reverse proxy](/system-design-interactive/reverse-proxy-web-server/) or the API gateway, in front of your servers.

<figure class="sketch"><div><svg class="diagram" data-original="rate-place" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="A normal user and a broken script both send requests to the rate limiter. The requests of the normal user go on to the servers. The script is over its limit, so the limiter sends its requests back with the answer 429, and they never reach the servers."><defs><marker id="d-rate-place" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-rate-place-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-rate-place-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-green" data-ends="- -" d="M104 52C150 54 170 72 201 90" marker-end="url(#d-rate-place-green)"/><path class="edge c-green" data-ends="- -" d="M309 106H370" marker-end="url(#d-rate-place-green)"/><path class="edge c-red" data-ends="- -" d="M104 150C140 146 165 132 201 116" marker-end="url(#d-rate-place-red)"/><path class="edge dash c-red" data-ends="- -" d="M214 141C190 172 150 180 107 176" marker-end="url(#d-rate-place-red)"/><g class="box user" data-id="u"><rect x="9" y="23" width="94" height="58" rx="6"/><text x="56" y="47.8" font-size="17" text-anchor="middle"><tspan x="56">Normal</tspan><tspan x="56" dy="20.4">user</tspan></text></g><g class="box gone" data-id="x"><rect x="9" y="131" width="94" height="58" rx="6"/><text x="56" y="155.8" font-size="17" text-anchor="middle"><tspan x="56">Broken</tspan><tspan x="56" dy="20.4">script</tspan></text></g><g class="box net" data-id="l"><rect x="204" y="73" width="104" height="66" rx="6"/><text x="256" y="101.8" font-size="17" text-anchor="middle"><tspan x="256">Rate</tspan><tspan x="256" dy="20.4">limiter</tspan></text></g><g class="box app" data-id="s"><rect x="373" y="79" width="98" height="54" rx="6"/><text x="422" y="112.0" font-size="17" text-anchor="middle"><tspan x="422">Servers</tspan></text></g><text x="176" y="191.3" font-size="15" class="small"><tspan x="176">429: too many requests</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A user below the limit</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A user above the limit</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Counts and decides</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Do the real work</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Allowed requests</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>Requests above the limit</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red dash" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>They are refused</span></li></ul></div></figure>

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

<figure class="sketch"><div><svg class="diagram" data-original="rate-window" viewBox="0 0 480 196" style="max-width:600px" role="group" aria-label="A line of time with two minutes. 100 requests arrive in the last second of the first minute, and 100 more in the first second of the second minute. The counter starts again at 0 between them, so all 200 requests are allowed within about 2 seconds."><defs><marker id="d-rate-window" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-rate-window-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-orange" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="- -" d="M10 122H470"/><path class="edge dash c-orange" data-ends="- -" d="M240 40V122"/><g class="box user" data-id="a"><rect x="164" y="60" width="64" height="44" rx="6"/><text x="196" y="88.3" font-size="18" text-anchor="middle"><tspan x="196">100</tspan></text></g><g class="box user" data-id="b"><rect x="252" y="60" width="64" height="44" rx="6"/><text x="284" y="88.3" font-size="18" text-anchor="middle"><tspan x="284">100</tspan></text></g><text x="70" y="29.3" font-size="15" class="small"><tspan x="70">First minute</tspan></text><text x="318" y="29.3" font-size="15" class="small"><tspan x="318">Second minute</tspan></text><text x="8" y="147.3" font-size="15" class="small"><tspan x="8">12:00</tspan></text><text x="220" y="147.3" font-size="15" class="small"><tspan x="220">12:01</tspan></text><text x="430" y="147.3" font-size="15" class="small"><tspan x="430">12:02</tspan></text><text x="124" y="179.3" font-size="15" class="small"><tspan x="124">200 requests in about 2 seconds</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>100 requests, all allowed</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge" d="M1 9H33"/></svg><span>Time</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-orange dash" d="M1 9H33"/></svg><span>The counter goes back to 0</span></li></ul></div></figure>

### Sliding window

A **sliding window** always looks at the last 60 seconds, and not at the minute on the clock. When the second group of 100 requests arrives, the first group is only a second old, so it still counts and the second group is refused.

This is fairer, but the server has to remember more. To save memory, many systems divide the minute into a few smaller parts and keep one counter for each part.

### Token bucket

Picture a bucket that holds up to 10 tokens. Every request takes one token out, and a request that finds the bucket empty is refused. One new token is added every second, until the bucket is full again.

The picture shows what happens when 12 requests arrive at the same moment. The first 10 each get a token, and the last 2 are refused. After 3 quiet seconds there are 3 tokens in the bucket, so 3 more requests can pass.

<figure class="sketch"><div><svg class="diagram" data-original="rate-bucket" viewBox="0 0 480 214" style="max-width:600px" role="group" aria-label="The bucket is full with 10 tokens. Then 12 requests arrive at once: 10 requests pass, 2 are refused, and the bucket has 0 tokens. After 3 seconds the bucket has 3 tokens."><defs><marker id="d-rate-bucket" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-rate-bucket-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-rate-bucket-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-rate-bucket-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M117 84H184" marker-end="url(#d-rate-bucket-blue)"/><path class="edge c-blue" data-ends="- -" d="M295 84H362" marker-end="url(#d-rate-bucket-blue)"/><path class="edge c-green" data-ends="- -" d="M222 114L198 158" marker-end="url(#d-rate-bucket-green)"/><path class="edge c-red" data-ends="- -" d="M258 114L282 158" marker-end="url(#d-rate-bucket-red)"/><g class="box cache" data-id="a"><rect x="10" y="55" width="104" height="58" rx="6"/><text x="62" y="79.8" font-size="17" text-anchor="middle"><tspan x="62">Full:</tspan><tspan x="62" dy="20.4">10 tokens</tspan></text></g><g class="box cache" data-id="b"><rect x="188" y="55" width="104" height="58" rx="6"/><text x="240" y="79.8" font-size="17" text-anchor="middle"><tspan x="240">Empty:</tspan><tspan x="240" dy="20.4">0 tokens</tspan></text></g><g class="box cache" data-id="c"><rect x="366" y="55" width="104" height="58" rx="6"/><text x="418" y="79.8" font-size="17" text-anchor="middle"><tspan x="418">Again:</tspan><tspan x="418" dy="20.4">3 tokens</tspan></text></g><g class="box new" data-id="p"><rect x="133" y="161" width="98" height="42" rx="6"/><text x="182" y="187.9" font-size="17" text-anchor="middle"><tspan x="182">10 pass</tspan></text></g><g class="box gone" data-id="r"><rect x="251" y="161" width="98" height="42" rx="6"/><text x="300" y="187.9" font-size="17" text-anchor="middle"><tspan x="300">2 refused</tspan></text></g><text x="88" y="33.3" font-size="15" class="small"><tspan x="88">12 requests arrive</tspan></text><text x="278" y="33.3" font-size="15" class="small"><tspan x="278">3 seconds pass</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The bucket of one user</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Requests that got a token</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Requests that found no token</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>What happens next</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Allowed</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>Refused</span></li></ul></div></figure>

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

Suppose you have 4 servers behind a [load balancer](/system-design-interactive/load-balancer/), and each one counts for itself. A user who is allowed 100 requests per minute could send 100 to each server, which makes 400.

The usual solution is one shared counter in a fast store such as Redis, which all the servers use.

<figure class="sketch"><div><svg class="diagram" data-original="rate-shared" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="The load balancer sends the requests of one user to Server A and Server B. Both servers ask the same counter in Redis, which says that the user has sent 63 of 100 requests."><defs><marker id="d-rate-shared" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-rate-shared-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-rate-shared-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-green" data-ends="- -" d="M112 90C135 70 145 50 168 48" marker-end="url(#d-rate-shared-green)"/><path class="edge c-green" data-ends="- -" d="M112 122C135 142 145 162 168 164" marker-end="url(#d-rate-shared-green)"/><path class="edge c-blue" data-ends="- -" d="M272 48C310 50 325 66 342 84" marker-end="url(#d-rate-shared-blue)"/><path class="edge c-blue" data-ends="- -" d="M272 164C310 162 325 146 342 128" marker-end="url(#d-rate-shared-blue)"/><g class="box net" data-id="l"><rect x="9" y="76" width="102" height="60" rx="6"/><text x="60" y="101.8" font-size="17" text-anchor="middle"><tspan x="60">Load</tspan><tspan x="60" dy="20.4">balancer</tspan></text></g><g class="box app" data-id="a"><rect x="173" y="25" width="98" height="46" rx="6"/><text x="222" y="54.0" font-size="17" text-anchor="middle"><tspan x="222">Server A</tspan></text></g><g class="box app" data-id="b"><rect x="173" y="141" width="98" height="46" rx="6"/><text x="222" y="169.9" font-size="17" text-anchor="middle"><tspan x="222">Server B</tspan></text></g><g class="box db" data-id="r"><path d="M346 75a62 12 0 0 1 124 0v62a62 12 0 0 1 -124 0z"/><path class="lid" d="M346 75a62 12 0 0 0 124 0"/><text x="408" y="109.8" font-size="17" text-anchor="middle"><tspan x="408">Redis:</tspan><tspan x="408" dy="20.4">63 of 100</tspan></text></g></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Spreads the requests</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Each one gets a part of them</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>One counter for each user</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Requests of one user</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Add 1, and check the limit</span></li></ul></div></figure>

There are two things to be careful about:

- **Two servers can count at the same moment.** If both read "99" and both write "100", two requests have passed but only one was counted. Reading and adding must therefore happen as one single step, which Redis can do for you.
- **The counter itself can fail.** Stripe's advice is to let the requests through when that happens. A broken limiter shouldn't stop your whole website.

## What the user gets back

A refused request should get a clear answer. HTTP has a status code for this, `429 Too Many Requests`. The `Retry-After` header tells the program how many seconds it should wait:

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 30
```

A well-written program reads this header and waits. If it tries again immediately, it only makes things worse, as we explain in [Handling failures](/system-design-interactive/more-topics/handling-failures/).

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
