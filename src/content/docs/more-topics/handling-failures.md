---
title: "Handling failures"
---

<p class="source">This explanation is in our own words. It's based on articles by <a href="https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker">Microsoft</a>, <a href="https://sre.google/sre-book/addressing-cascading-failures/">Google</a>, <a href="https://martinfowler.com/bliki/CircuitBreaker.html">Martin Fowler</a> and <a href="https://stripe.com/blog/idempotency">Stripe</a>. The shop and its numbers are our own example.</p>

Imagine an online shop on a busy evening. The payment service becomes very slow, and a few minutes later nobody can open the product pages either. The product pages don't need the payment service at all, so why did they stop working?

**Handling failures** means designing a system so that one broken part doesn't break everything around it. In a large system, something is always slow, restarting or unreachable. You can't prevent that, but you can decide what the rest of the system does when it happens.

## Where it is used

You need this wherever one program calls another program over a network. That includes a service that calls another service, a server that calls its database, a mobile app that calls your API, and any code that calls an outside company for payments, emails or maps.

It matters most with [microservices](/system-design-interactive/application-layer/#microservices), because one click by a user can pass through many services, and each of them can fail.

## How one failure spreads

Suppose the shop has 200 workers, and each worker handles one request at a time. Every second, 50 customers press "Pay". Normally the payment service answers quickly, so each worker is soon free again.

Now the payment service takes 30 seconds to answer. Every second, 50 more workers start waiting, so all 200 workers are busy after only 4 seconds. A visitor who just wants to look at a product finds no free worker.

<figure class="sketch"><div><svg class="diagram" data-original="fail-spread" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="Buyers send payments to the shop, and the shop waits for the slow payment service. All 200 workers of the shop are waiting. Visitors who want to see the products find no free worker, so they get nothing."><defs><marker id="d-fail-spread" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-fail-spread-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker><marker id="d-fail-spread-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-orange" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-red" data-ends="- -" d="M101 52C130 54 140 72 168 86" marker-end="url(#d-fail-spread-red)"/><path class="edge c-red" data-ends="- -" d="M301 86C325 72 335 58 363 52" marker-end="url(#d-fail-spread-red)"/><path class="edge dash c-orange" data-ends="- -" d="M101 162C130 160 140 142 168 128" marker-end="url(#d-fail-spread-orange)"/><g class="box user" data-id="b"><rect x="8" y="29" width="92" height="46" rx="6"/><text x="54" y="58.0" font-size="17" text-anchor="middle"><tspan x="54">Buyers</tspan></text></g><g class="box user" data-id="v"><rect x="8" y="139" width="92" height="46" rx="6"/><text x="54" y="167.9" font-size="17" text-anchor="middle"><tspan x="54">Visitors</tspan></text></g><g class="box app" data-id="s"><rect x="172" y="59" width="128" height="96" rx="6"/><text x="236" y="92.5" font-size="17" text-anchor="middle"><tspan x="236">Shop:</tspan><tspan x="236" dy="20.4">200 workers,</tspan><tspan x="236" dy="20.4">all waiting</tspan></text></g><g class="box gone" data-id="p"><rect x="367" y="23" width="106" height="58" rx="6"/><text x="420" y="47.8" font-size="17" text-anchor="middle"><tspan x="420">Payment</tspan><tspan x="420" dy="20.4">service</tspan></text></g><g class="box db" data-id="d"><path d="M367 151a53 12 0 0 1 106 0v22a53 12 0 0 1 -106 0z"/><path class="lid" d="M367 151a53 12 0 0 0 106 0"/><text x="420" y="175.9" font-size="17" text-anchor="middle"><tspan x="420">Products</tspan></text></g><text x="384" y="103.3" font-size="15" class="small"><tspan x="384">Very slow</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Customers of the shop</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The shop</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The service with the problem</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Works, but nobody can reach it</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>Requests that wait for an answer</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-orange dash" d="M1 9H27"/><path class="head c-orange" d="M24 4L33 9L24 14z"/></svg><span>Requests that find no free worker</span></li></ul></div></figure>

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

<figure class="sketch"><div><svg class="diagram" data-original="fail-retry" viewBox="0 0 480 150" style="max-width:600px" role="group" aria-label="Four attempts on a line of time, at 0, 1, 3 and 7 seconds. The first three fail. The waits between them are 1, 2 and 4 seconds. The fourth attempt works."><defs><marker id="d-fail-retry" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-fail-retry-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M51 72H68" marker-end="url(#d-fail-retry-blue)"/><path class="edge c-blue" data-ends="- -" d="M111 72H188" marker-end="url(#d-fail-retry-blue)"/><path class="edge c-blue" data-ends="- -" d="M231 72H428" marker-end="url(#d-fail-retry-blue)"/><g class="box gone" data-id="1"><rect x="11" y="52" width="38" height="40" rx="6"/><text x="30" y="78.3" font-size="18" text-anchor="middle"><tspan x="30">1</tspan></text></g><g class="box gone" data-id="2"><rect x="71" y="52" width="38" height="40" rx="6"/><text x="90" y="78.3" font-size="18" text-anchor="middle"><tspan x="90">2</tspan></text></g><g class="box gone" data-id="3"><rect x="191" y="52" width="38" height="40" rx="6"/><text x="210" y="78.3" font-size="18" text-anchor="middle"><tspan x="210">3</tspan></text></g><g class="box new" data-id="4"><rect x="431" y="52" width="38" height="40" rx="6"/><text x="450" y="78.3" font-size="18" text-anchor="middle"><tspan x="450">4</tspan></text></g><text x="48" y="37.3" font-size="15" class="small"><tspan x="48">1 s</tspan></text><text x="138" y="37.3" font-size="15" class="small"><tspan x="138">2 s</tspan></text><text x="318" y="37.3" font-size="15" class="small"><tspan x="318">4 s</tspan></text><text x="18" y="123.3" font-size="15" class="small"><tspan x="18">0 s</tspan></text><text x="78" y="123.3" font-size="15" class="small"><tspan x="78">1 s</tspan></text><text x="198" y="123.3" font-size="15" class="small"><tspan x="198">3 s</tspan></text><text x="438" y="123.3" font-size="15" class="small"><tspan x="438">7 s</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>An attempt that fails</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The attempt that works</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>A wait, twice as long each time</span></li></ul></div></figure>

You should also retry in only one place. Google's engineers give this example: if three layers of a system each make 4 attempts, one click can become 4 × 4 × 4 = **64** requests to the database.

Retry only when the problem may go away by itself. If the request itself is wrong, such as a card number with a missing digit, it will fail every time.

## Idempotency: make it safe to try again

Suppose you send a payment, and the connection breaks before you get the answer. You can't know whether the customer was charged. If you try again, they might pay twice.

An operation is **idempotent** if doing it several times has the same result as doing it once. Reading a page is idempotent, but charging a card is not.

You can make a payment safe by giving it a unique ID, called an **idempotency key**. The client sends the same key with every attempt. If the server has already handled that key, it doesn't charge the card again and only returns the first result. Stripe's payment API works in this way. What happens if both attempts arrive together, or if the server stops halfway? We answer such questions in [Idempotency](/system-design-interactive/more-topics/idempotency/).

## Circuit breaker: stop calling a broken service

Retries help with short problems. If a service is down for ten minutes, it makes no sense to keep calling it and waiting for the timeout each time.

A **circuit breaker** works like the electrical one in your home. It sits between your code and the other service, counts the failures, and switches the connection off when there are too many. It has three states:

- **Closed** is the normal state. All the calls go through, and the breaker counts the ones that fail.
- **Open** means that too many calls have failed. Every call now gets an error immediately, without reaching the broken service. This frees your workers and gives the service time to recover.
- **Half-open** is a test. After a waiting time, a few calls are allowed through. If they work, the breaker closes again. If one fails, it opens again.

<figure class="sketch"><div><svg class="diagram" data-original="fail-breaker" viewBox="0 0 480 270" style="max-width:600px" role="group" aria-label="The circuit breaker has three states. It goes from Closed to Open when too many calls fail. It goes from Open to Half-open when the waiting time is over. It goes from Half-open to Closed when the test calls work, and back to Open when a test call fails."><defs><marker id="d-fail-breaker" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-fail-breaker-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker><marker id="d-fail-breaker-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-fail-breaker-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-red" data-ends="- -" d="M160 66H320" marker-end="url(#d-fail-breaker-red)"/><path class="edge c-blue" data-ends="- -" d="M420 99C420 160 396 204 316 216" marker-end="url(#d-fail-breaker-blue)"/><path class="edge c-red" data-ends="- -" d="M276 181C290 140 320 110 352 99" marker-end="url(#d-fail-breaker-red)"/><path class="edge c-green" data-ends="- -" d="M164 214C100 205 84 170 84 99" marker-end="url(#d-fail-breaker-green)"/><g class="box new" data-id="c"><rect x="10" y="35" width="148" height="62" rx="6"/><text x="84" y="61.8" font-size="17" text-anchor="middle"><tspan x="84">Closed:</tspan><tspan x="84" dy="20.4">calls go through</tspan></text></g><g class="box gone" data-id="o"><rect x="322" y="35" width="148" height="62" rx="6"/><text x="396" y="61.8" font-size="17" text-anchor="middle"><tspan x="396">Open:</tspan><tspan x="396" dy="20.4">calls are refused</tspan></text></g><g class="box cache" data-id="h"><rect x="166" y="183" width="148" height="62" rx="6"/><text x="240" y="209.8" font-size="17" text-anchor="middle"><tspan x="240">Half-open:</tspan><tspan x="240" dy="20.4">a few test calls</tspan></text></g><text x="178" y="53.3" font-size="15" class="small"><tspan x="178">Too many calls fail</tspan></text><text x="384" y="218.3" font-size="15" class="small"><tspan x="384">The waiting</tspan><tspan x="384" dy="18.0">time is over</tspan></text><text x="214" y="122.3" font-size="15" class="small"><tspan x="214">A test</tspan><tspan x="214" dy="18.0">call fails</tspan></text><text x="20" y="196.3" font-size="15" class="small"><tspan x="20">The test</tspan><tspan x="20" dy="18.0">calls work</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The normal state</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Protects the broken service</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Checks if it works again</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>Because of failures</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Because of time</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Because calls work again</span></li></ul></div></figure>

The names can be confusing at first. As in an electrical circuit, *closed* means that the calls can flow, and *open* means that they can't.

## Bulkhead: keep the damage in one place

A ship is divided into separate sections by walls called bulkheads. If one section fills with water, the others stay dry and the ship still floats.

You can divide a system in the same way. Our shop could reserve 20 of its 200 workers for payments. When the payment service becomes slow, only those 20 workers get stuck. Some customers can't pay for a while, but everybody can still look at the products.

<figure class="sketch"><div><svg class="diagram" data-original="fail-bulkhead" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="The workers of the shop are divided into two groups. The 20 workers for payments are all waiting for the slow payment service. The 180 workers for the other pages still bring the products to the visitors."><defs><marker id="d-fail-bulkhead" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-fail-bulkhead-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker><marker id="d-fail-bulkhead-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-red" data-ends="- -" d="M101 52H169" marker-end="url(#d-fail-bulkhead-red)"/><path class="edge c-red" data-ends="- -" d="M301 52H363" marker-end="url(#d-fail-bulkhead-red)"/><path class="edge c-green" data-ends="- -" d="M101 162H169" marker-end="url(#d-fail-bulkhead-green)"/><path class="edge c-green" data-ends="- -" d="M301 162H363" marker-end="url(#d-fail-bulkhead-green)"/><path class="edge dash" data-ends="- -" d="M10 107H470"/><g class="box user" data-id="b"><rect x="8" y="29" width="92" height="46" rx="6"/><text x="54" y="58.0" font-size="17" text-anchor="middle"><tspan x="54">Buyers</tspan></text></g><g class="box user" data-id="v"><rect x="8" y="139" width="92" height="46" rx="6"/><text x="54" y="167.9" font-size="17" text-anchor="middle"><tspan x="54">Visitors</tspan></text></g><g class="box gone" data-id="x"><rect x="172" y="21" width="128" height="62" rx="6"/><text x="236" y="47.8" font-size="17" text-anchor="middle"><tspan x="236">Payments:</tspan><tspan x="236" dy="20.4">20 workers</tspan></text></g><g class="box new" data-id="y"><rect x="172" y="131" width="128" height="62" rx="6"/><text x="236" y="157.8" font-size="17" text-anchor="middle"><tspan x="236">Other pages:</tspan><tspan x="236" dy="20.4">180 workers</tspan></text></g><g class="box gone" data-id="p"><rect x="367" y="23" width="106" height="58" rx="6"/><text x="420" y="47.8" font-size="17" text-anchor="middle"><tspan x="420">Payment</tspan><tspan x="420" dy="20.4">service</tspan></text></g><g class="box db" data-id="d"><path d="M367 151a53 12 0 0 1 106 0v22a53 12 0 0 1 -106 0z"/><path class="lid" d="M367 151a53 12 0 0 0 106 0"/><text x="420" y="175.9" font-size="17" text-anchor="middle"><tspan x="420">Products</tspan></text></g></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Customers of the shop</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Slow, or stuck with waiting</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Workers that are still free</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The products</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>Requests that wait</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Requests that still work</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge dash" d="M1 9H33"/></svg><span>The wall between the two groups</span></li></ul></div></figure>

## Fallback: have a second plan

A **fallback** is what you do when the call has failed and you've stopped trying. The best choice depends on how important the missing answer is:

- If the recommendations don't load, show the most popular products.
- If the latest price isn't available, show the last one from the [cache](/system-design-interactive/cache/) and say when it was updated.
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
| Your own service gets more requests than it can handle | [Back pressure](/system-design-interactive/asynchronism/#back-pressure) |
| A whole server dies | [Fail-over](/system-design-interactive/availability-patterns/#fail-over) to another server |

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
