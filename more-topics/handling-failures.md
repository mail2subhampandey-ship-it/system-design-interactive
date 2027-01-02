# Handling failures

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/handling-failures/
Our own notes, based on the work linked below.

Imagine an online shop on a busy evening. The payment service becomes very slow, and a few minutes later nobody can open the product pages either. The product pages don't need the payment service at all, so why did they stop working?

**Handling failures** means designing a system so that one broken part doesn't break everything around it. In a large system, something is always slow, restarting or unreachable. You can't prevent that, but you can decide what the rest of the system does when it happens.

## Where it is used

You need this wherever one program calls another program over a network. That includes a service that calls another service, a server that calls its database, a mobile app that calls your API, and any code that calls an outside company for payments, emails or maps.

It matters most with [microservices](https://mail2subhampandey-ship-it.github.io/system-design-interactive/application-layer/#microservices), because one click by a user can pass through many services, and each of them can fail.

## How one failure spreads

Suppose the shop has 200 workers, and each worker handles one request at a time. Every second, 50 customers press "Pay". Normally the payment service answers quickly, so each worker is soon free again.

Now the payment service takes 30 seconds to answer. Every second, 50 more workers start waiting, so all 200 workers are busy after only 4 seconds. A visitor who just wants to look at a product finds no free worker.

*Diagram: Buyers send payments to the shop, and the shop waits for the slow payment service. All 200 workers of the shop are waiting. Visitors who want to see the products find no free worker, so they get nothing.*

This is called a **cascading failure**: one part fails, which makes the next part more likely to fail, and so on. Notice that the payment service wasn't even down. A slow service is often more dangerous than a dead one, because a dead service usually gives you an error quickly, while a slow one keeps you waiting.

The next six ideas each stop a part of this chain.

## Timeout: stop waiting

A **timeout** is the longest time you are willing to wait for an answer. When the time is over, you give up and the worker is free again.

In our shop, a timeout of 1 second means that about 50 workers are waiting for payments at any moment, and the other 150 can still serve everybody else.

Choosing the number takes some care. If the timeout is too long, it doesn't protect you. If it's too short, requests that would have worked are cancelled. A good start is to measure how long the calls normally take, and to choose a time that is a little longer than almost all of them.

## Retry: try again, but politely

Many failures last only a moment, such as a lost network connection. If you wait a little and send the same request again, it often works. This is called a **retry**.

Retries can also do harm. When a service is overloaded, thousands of clients that immediately try again only add to its load, and it can't recover. This is called a **retry storm**. Three rules prevent it:

1. **Wait longer each time.** This is called exponential backoff. In the picture, the client waits 1 second, then 2 seconds, then 4 seconds.
2. **Add a small random time to each wait.** This is called jitter. Without it, all the clients that failed together would also come back together.
3. **Stop after a few attempts.** After that, show an error or use another plan.

*Diagram: Four attempts on a line of time, at 0, 1, 3 and 7 seconds. The first three fail. The waits between them are 1, 2 and 4 seconds. The fourth attempt works.*

You should also retry in only one place. Google's engineers give this example: if three layers of a system each make 4 attempts, one click can become 4 × 4 × 4 = **64** requests to the database.

Retry only when the problem may go away by itself. If the request itself is wrong, such as a card number with a missing digit, it will fail every time.

## Idempotency: make it safe to try again

Suppose you send a payment, and the connection breaks before you get the answer. You can't know whether the customer was charged. If you try again, they might pay twice.

An operation is **idempotent** if doing it several times has the same result as doing it once. Reading a page is idempotent, but charging a card is not.

You can make a payment safe by giving it a unique ID, called an **idempotency key**. The client sends the same key with every attempt. If the server has already handled that key, it doesn't charge the card again and only returns the first result. Stripe's payment API works in this way. What happens if both attempts arrive together, or if the server stops halfway? We answer such questions in [Idempotency](https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/idempotency/).

## Circuit breaker: stop calling a broken service

Retries help with short problems. If a service is down for ten minutes, it makes no sense to keep calling it and waiting for the timeout each time.

A **circuit breaker** works like the electrical one in your home. It sits between your code and the other service, counts the failures, and switches the connection off when there are too many. It has three states:

- **Closed** is the normal state. All the calls go through, and the breaker counts the ones that fail.
- **Open** means that too many calls have failed. Every call now gets an error immediately, without reaching the broken service. This frees your workers and gives the service time to recover.
- **Half-open** is a test. After a waiting time, a few calls are allowed through. If they work, the breaker closes again. If one fails, it opens again.

*Diagram: The circuit breaker has three states. It goes from Closed to Open when too many calls fail. It goes from Open to Half-open when the waiting time is over. It goes from Half-open to Closed when the test calls work, and back to Open when a test call fails.*

The names can be confusing at first. As in an electrical circuit, *closed* means that the calls can flow, and *open* means that they can't.

## Bulkhead: keep the damage in one place

A ship is divided into separate sections by walls called bulkheads. If one section fills with water, the others stay dry and the ship still floats.

You can divide a system in the same way. Our shop could reserve 20 of its 200 workers for payments. When the payment service becomes slow, only those 20 workers get stuck. Some customers can't pay for a while, but everybody can still look at the products.

*Diagram: The workers of the shop are divided into two groups. The 20 workers for payments are all waiting for the slow payment service. The 180 workers for the other pages still bring the products to the visitors.*

## Fallback: have a second plan

A **fallback** is what you do when the call has failed and you've stopped trying. The best choice depends on how important the missing answer is:

- If the recommendations don't load, show the most popular products.
- If the latest price isn't available, show the last one from the [cache](https://mail2subhampandey-ship-it.github.io/system-design-interactive/cache/) and say when it was updated.
- If the payment fails, keep the cart, and tell the customer clearly whether they have been charged. If you don't know yet, say that too.

Showing a simpler page instead of an error page is called **graceful degradation**.

## Which one do you need?

These ideas work together, and a call to an important service often uses several of them. The table shows which problem each one solves.

| Problem | What helps |
|---|---|
| The other service is too slow | Timeout |
| The failure lasts only a moment | Retry with growing waits |
| A repeated request could do something twice | Idempotency key |
| The other service is down for longer | Circuit breaker |
| One slow service uses up all your workers | Bulkhead |
| You still have to show the user something | Fallback |
| Your own service gets more requests than it can handle | [Back pressure](https://mail2subhampandey-ship-it.github.io/system-design-interactive/asynchronism/#back-pressure) |
| A whole server dies | [Fail-over](https://mail2subhampandey-ship-it.github.io/system-design-interactive/availability-patterns/#fail-over) to another server |

## Disadvantage(s): handling failures

- Every protection adds settings, such as the length of a timeout or the number of failures that opens a breaker. Wrong values can block calls that would have worked.
- Retries add load at the worst possible moment if they aren't limited.
- Bulkheads can waste capacity, because workers that are reserved for one service can't help another.
- A fallback is rarely used, so it may be broken when you need it. You have to test it regularly.

## In an interview

When you draw an arrow between two services, the interviewer may ask, "What happens if this one is down?" You could answer like this:

> "The checkout calls the payment service with a one-second timeout. If that fails, it tries again up to three times with growing, random waits, and every attempt has the same idempotency key, so nobody pays twice. If most calls fail, a circuit breaker stops them, and we tell the customer to try again later. The product pages have their own workers, so they keep working."

## Build it yourself

These are the official pages for putting the ideas into practice.

| What you want to do | Where to look |
|---|---|
| Add these protections to a Java program | [Resilience4j](https://github.com/resilience4j/resilience4j), a free library with circuit breakers, retries, bulkheads and time limits |
| See them in a Spring Boot project | [Resilience4j's Spring Boot 3 demo](https://github.com/resilience4j/resilience4j-spring-boot3-demo) |
| Add them to a .NET program | [Polly](https://github.com/App-vNext/Polly), a similar library for .NET |

## Source(s) and further reading

All of these are free to read, and you don't need to log in.

- [Retry pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry) by Microsoft
- [Retry storm antipattern](https://learn.microsoft.com/en-us/azure/architecture/antipatterns/retry-storm/) by Microsoft
- [Circuit Breaker pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker) by Microsoft
- [Bulkhead pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/bulkhead) by Microsoft
- [Circuit Breaker](https://martinfowler.com/bliki/CircuitBreaker.html) by Martin Fowler
- [Designing robust and predictable APIs with idempotency](https://stripe.com/blog/idempotency) by Stripe
- [Addressing Cascading Failures](https://sre.google/sre-book/addressing-cascading-failures/) from Google's free book on running large systems
