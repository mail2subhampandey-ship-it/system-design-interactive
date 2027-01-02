---
title: "Monitoring"
---

<p class="source">This explanation is in our own words. It's based on <a href="https://sre.google/sre-book/monitoring-distributed-systems/">Google's book about running large systems</a>, the <a href="https://opentelemetry.io/docs/concepts/observability-primer/">OpenTelemetry documentation</a>, the <a href="https://prometheus.io/docs/practices/alerting/">Prometheus documentation</a> and an article by <a href="https://learn.microsoft.com/en-us/azure/architecture/patterns/health-endpoint-monitoring">Microsoft</a>. The pizza shop and its numbers are our own example.</p>

It's Friday evening, the busiest time of the week for an online pizza shop. At 7 o'clock, the payment page becomes very slow, and many customers give up. The servers are all running, so nobody in the team notices anything.

At 9 o'clock, an angry customer calls. The shop has lost two hours of orders, and the team still doesn't know what is wrong. How could they have known at 7:05, and where should they look first?

**Monitoring** means that a system constantly measures itself, and that somebody is told when the numbers are bad. It should answer two questions: "What is broken?" and "Why is it broken?"

## Where it is used

- **Finding problems early:** the team knows about a problem before the customers complain.
- **Finding the cause:** with many services, you need to see which one is slow.
- **Checking a new version:** if the errors rise after an update, you go back to the old version.
- **Planning:** if the disk fills up a little every week, you can add space before it's full.

## How it works

Every service reports numbers about itself, such as how many requests it has answered and how long they took. A monitoring system collects these numbers every few seconds and saves them together with the time.

The numbers are then used in two ways. A **dashboard** shows them as charts for people who want to look. An **alert** is a rule that watches them all the time and calls a person when something is wrong.

<figure class="sketch"><div><svg class="diagram" data-original="mon-flow" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="The website, the payments service and the database report their numbers to the monitoring system. The dashboard shows them as charts. An alert calls a person."><defs><marker id="d-mon-flow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-mon-flow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-mon-flow-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-mon-flow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M118 40C154 44 156 86 181 92" marker-end="url(#d-mon-flow-blue)"/><path class="edge c-blue" data-ends="- -" d="M118 106H181" marker-end="url(#d-mon-flow-blue)"/><path class="edge c-blue" data-ends="- -" d="M118 172C154 168 156 126 181 120" marker-end="url(#d-mon-flow-blue)"/><path class="edge c-green" data-ends="- -" d="M302 96C334 90 334 58 359 54" marker-end="url(#d-mon-flow-green)"/><path class="edge c-red" data-ends="- -" d="M302 116C334 122 334 154 359 158" marker-end="url(#d-mon-flow-red)"/><g class="box app" data-id="a"><rect x="8" y="18" width="108" height="44" rx="6"/><text x="62" y="46.0" font-size="17" text-anchor="middle"><tspan x="62">Website</tspan></text></g><g class="box app" data-id="b"><rect x="8" y="84" width="108" height="44" rx="6"/><text x="62" y="112.0" font-size="17" text-anchor="middle"><tspan x="62">Payments</tspan></text></g><g class="box app" data-id="c"><rect x="8" y="150" width="108" height="44" rx="6"/><text x="62" y="177.9" font-size="17" text-anchor="middle"><tspan x="62">Database</tspan></text></g><g class="box db" data-id="m"><path d="M184 85a58 12 0 0 1 116 0v42a58 12 0 0 1 -116 0z"/><path class="lid" d="M184 85a58 12 0 0 0 116 0"/><text x="242" y="120.0" font-size="17" text-anchor="middle"><tspan x="242">Monitoring</tspan></text></g><g class="box net" data-id="d"><rect x="362" y="31" width="112" height="46" rx="6"/><text x="418" y="60.0" font-size="17" text-anchor="middle"><tspan x="418">Dashboard</tspan></text></g><g class="box user" data-id="p"><rect x="362" y="135" width="112" height="46" rx="6"/><text x="418" y="163.9" font-size="17" text-anchor="middle"><tspan x="418">A person</tspan></text></g></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>They measure themselves</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Saves the numbers</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Charts to look at</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Repairs the problem</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Numbers, every few seconds</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Shows everything</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>Alert: only if it’s bad</span></li></ul></div></figure>

There is also a check from the outside. Every minute, a small program opens the shop like a customer would and sees whether it answers. For this, many services have a special address, often called a **health check**. A load balancer can use the same address, so that it stops sending customers to a broken server.

## Three kinds of information

| | What it is | The question it answers | Example |
|---|---|---|---|
| **Metrics** | Numbers over time | Is something wrong? | 5% of the payments failed in the last 5 minutes |
| **Logs** | Messages that a program writes down | What exactly happened? | "19:04:12 Payment for order 7 failed: the bank didn't answer" |
| **Traces** | The path of one request through all the services | Where was the time lost? | The order took 2 seconds, and 1.6 of them were the payment |

They work together. A metric tells the team that there is a problem, a trace shows which service is slow, and the logs of that service explain the reason.

In the picture, you can follow one order through the shop. Each bar shows when a step started and how long it took. You can see at once that the payment is the problem, and not the stock or the email.

<figure class="sketch"><div><svg class="diagram" data-original="mon-trace" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="One order takes 2 seconds. Checking the stock takes 0.2 seconds, the payment takes 1.6 seconds, and the email takes 0.1 seconds."><defs><marker id="d-mon-trace" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><g class="box net" data-id="o"><rect x="146" y="15" width="320" height="30" rx="6"/><text x="306" y="36.0" font-size="17" text-anchor="middle"><tspan x="306">2 seconds</tspan></text></g><g class="box new" data-id="s"><rect x="154" y="63" width="32" height="30" rx="6"/><text x="170" y="84.0" font-size="17" text-anchor="middle"><tspan x="170"></tspan></text></g><g class="box gone" data-id="p"><rect x="186" y="111" width="256" height="30" rx="6"/><text x="314" y="131.9" font-size="17" text-anchor="middle"><tspan x="314">1.6 seconds</tspan></text></g><g class="box new" data-id="e"><rect x="445.2" y="159" width="16" height="30" rx="6"/><text x="453.2" y="179.9" font-size="17" text-anchor="middle"><tspan x="453.2"></tspan></text></g><text x="10" y="37.3" font-size="15" class="small"><tspan x="10">The whole order</tspan></text><text x="10" y="85.3" font-size="15" class="small"><tspan x="10">Check the stock</tspan></text><text x="10" y="133.3" font-size="15" class="small"><tspan x="10">Payment</tspan></text><text x="10" y="181.3" font-size="15" class="small"><tspan x="10">Email</tspan></text><text x="196" y="85.3" font-size="15" class="small"><tspan x="196">0.2 seconds</tspan></text><text x="350" y="181.3" font-size="15" class="small"><tspan x="350">0.1 seconds</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The whole request</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Fast steps</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The slow step</span></li></ul></div></figure>

To connect these steps, the first service gives the request an ID, and every service passes it on to the next one. This is another use for [Unique IDs](/system-design-interactive/more-topics/unique-ids/).

## What should you measure first?

You can measure thousands of things. Google recommends starting with four, which it calls the **four golden signals**:

| Signal | The question | In the pizza shop |
|---|---|---|
| **Latency** | How long does an answer take? | Opening the payment page takes 0.2 seconds |
| **Traffic** | How much is the system used? | 300 orders per minute |
| **Errors** | How many requests fail? | 2 of 1,000 payments |
| **Saturation** | How full is the system? | The database disk is 80% full |

Measure the time of failed requests separately. A request that fails immediately is very fast, and it would make your numbers look better than they are.

## Why the average can fool you

Suppose 98 customers get their page in 0.1 seconds, and two customers wait 5 seconds. The average is 0.2 seconds, which looks excellent. But two customers in a hundred are waiting so long that they may leave.

<figure class="sketch"><div><svg class="diagram" data-original="mon-average" viewBox="0 0 480 164" style="max-width:600px" role="group" aria-label="Ninety-eight requests take 0.1 seconds each, and two requests take 5 seconds. The average is 0.2 seconds, so it looks almost like the fast requests."><defs><marker id="d-mon-average" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><g class="box new" data-id="f"><rect x="150" y="15" width="6.2" height="30" rx="6"/><text x="153.1" y="36.0" font-size="17" text-anchor="middle"><tspan x="153.1"></tspan></text></g><g class="box gone" data-id="s"><rect x="150" y="65" width="310" height="30" rx="6"/><text x="305" y="86.0" font-size="17" text-anchor="middle"><tspan x="305">5 seconds</tspan></text></g><g class="box cache" data-id="a"><rect x="150" y="115" width="12.4" height="30" rx="6"/><text x="156.2" y="135.9" font-size="17" text-anchor="middle"><tspan x="156.2"></tspan></text></g><text x="12" y="37.3" font-size="15" class="small"><tspan x="12">98 requests</tspan></text><text x="12" y="87.3" font-size="15" class="small"><tspan x="12">2 requests</tspan></text><text x="12" y="137.3" font-size="15" class="small"><tspan x="12">The average</tspan></text><text x="170" y="37.3" font-size="15" class="small"><tspan x="170">0.1 seconds</tspan></text><text x="175" y="137.3" font-size="15" class="small"><tspan x="175">0.2 seconds</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>These are fast</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>These are very slow</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>It looks fast and hides the slow ones</span></li></ul></div></figure>

This is why teams look at **percentiles**. The 99th percentile, often written as **p99**, is the time in which 99 of 100 requests were answered. In our example it is 5 seconds, so the problem is easy to see. It shows you how the system feels for the customers with the worst luck, and the average hides them.

## When should the phone ring?

An alert can wake somebody at 3 o'clock in the morning, so it must be worth it. If the phone rings every night for nothing, people stop taking it seriously, and then they also miss the real problem.

The best rule is to call a person when **the users have a problem**, and not for every possible cause. A busy processor isn't a problem if all the pages are still fast. You can look at it tomorrow.

<figure class="sketch"><div><svg class="diagram" data-original="mon-alert" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="The processor is 90% busy, but the pages are fast, so this only appears on the dashboard. 5% of the payments fail, so the users have a problem, and the phone rings."><defs><marker id="d-mon-alert" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-mon-alert-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-mon-alert-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-mon-alert-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M124 54H182" marker-end="url(#d-mon-alert-blue)"/><path class="edge c-green" data-ends="- -" d="M298 54H356" marker-end="url(#d-mon-alert-green)"/><path class="edge c-blue" data-ends="- -" d="M126 158H182" marker-end="url(#d-mon-alert-blue)"/><path class="edge c-red" data-ends="- -" d="M298 158H356" marker-end="url(#d-mon-alert-red)"/><g class="box app" data-id="c"><rect x="10" y="25" width="112" height="58" rx="6"/><text x="66" y="49.8" font-size="17" text-anchor="middle"><tspan x="66">Processor</tspan><tspan x="66" dy="20.4">90% busy</tspan></text></g><g class="box new" data-id="u1"><rect x="184" y="25" width="112" height="58" rx="6"/><text x="240" y="49.8" font-size="17" text-anchor="middle"><tspan x="240">Users see</tspan><tspan x="240" dy="20.4">fast pages</tspan></text></g><g class="box net" data-id="d"><rect x="358" y="31" width="112" height="46" rx="6"/><text x="414" y="60.0" font-size="17" text-anchor="middle"><tspan x="414">Dashboard</tspan></text></g><g class="box app" data-id="p"><rect x="8" y="129" width="116" height="58" rx="6"/><text x="66" y="154.0" font-size="16" text-anchor="middle"><tspan x="66">5% of the</tspan><tspan x="66" dy="19.2">payments fail</tspan></text></g><g class="box gone" data-id="u2"><rect x="184" y="129" width="112" height="58" rx="6"/><text x="240" y="153.8" font-size="17" text-anchor="middle"><tspan x="240">Users</tspan><tspan x="240" dy="20.4">can’t pay</tspan></text></g><g class="box user" data-id="t"><rect x="358" y="135" width="112" height="46" rx="6"/><text x="414" y="163.9" font-size="17" text-anchor="middle"><tspan x="414">Phone rings</tspan></text></g></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>What we measure</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The users are fine</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The users have a problem</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Look at it tomorrow</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Somebody acts now</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>What do the users notice?</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Can wait</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>Can’t wait</span></li></ul></div></figure>

Before you create an alert, ask three questions:

- Are users affected now, or will they be very soon?
- Does somebody have to do something immediately?
- Is there something that this person can do?

If one of the answers is no, show the number on the dashboard instead.

## How good is good enough?

No system works 100% of the time, so the team agrees on a goal, such as "99.9% of the payments must succeed". This goal is called a **service level objective (SLO)**.

The goal also tells you how many errors are acceptable. If the shop takes one million payments a month, 99.9% means that 1,000 of them may fail. This is called the **error budget**. While there is budget left, the team can publish new features. When it's used up, the team first makes the system more stable. The Primer shows how much downtime each goal allows in [Availability in numbers](/system-design-interactive/availability-patterns/#availability-in-numbers).

## Disadvantage(s): monitoring

- Saving every number and every log message needs a lot of space and can become expensive. Large systems often keep the traces of only a part of their requests.
- Measuring costs the services a little time, and somebody has to build it into the code.
- Too many alerts are as dangerous as too few, because people learn to ignore them.
- Logs can contain private data by accident. Never write passwords or card numbers into them.
- The monitoring system can also fail. It shouldn't run on the same servers that it watches.

## In an interview

Many candidates forget this topic. Mention it at the end of your design, when you talk about how the system runs every day. You could answer like this:

> "For every service I would measure the latency, the traffic, the errors and how full it is. For the latency I would look at the 99th percentile, because the average hides the slow requests. Each request gets an ID, so we can follow it through all the services. We agree that 99.9% of the payments must succeed, and an alert calls the team when we are about to miss this goal. A busy processor only appears on the dashboard, because the users don't notice it."

## Build it yourself

| What you want to do | Where to look |
|---|---|
| Collect metrics and create alerts | [Prometheus: Overview](https://prometheus.io/docs/introduction/overview/) |
| Show the metrics as charts | [Grafana](https://github.com/grafana/grafana) |
| Follow requests in a Java program | [OpenTelemetry for Java: Getting Started](https://opentelemetry.io/docs/languages/java/getting-started/) |
| Add health checks and metrics to Spring Boot | [Spring Boot Actuator](https://docs.spring.io/spring-boot/reference/actuator/index.html) |

## Source(s) and further reading

All of these are free to read, and you don't need to log in.

- [Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/), a chapter of Google's book, with the four golden signals
- [Service Level Objectives](https://sre.google/sre-book/service-level-objectives/), another chapter of the same book
- [Observability primer](https://opentelemetry.io/docs/concepts/observability-primer/) by OpenTelemetry, about metrics, logs and traces
- [Alerting](https://prometheus.io/docs/practices/alerting/) by Prometheus, about good alerts
- [Health Endpoint Monitoring pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/health-endpoint-monitoring) by Microsoft
