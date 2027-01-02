# Monitoring

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/monitoring/
Our own notes, based on the work linked below.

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

*Diagram: The website, the payments service and the database report their numbers to the monitoring system. The dashboard shows them as charts. An alert calls a person.*

There is also a check from the outside. Every minute, a small program opens the shop like a customer would and sees whether it answers. For this, many services have a special address, often called a **health check**. A load balancer can use the same address, so that it stops sending customers to a broken server.

## Three kinds of information

| | What it is | The question it answers | Example |
|---|---|---|---|
| **Metrics** | Numbers over time | Is something wrong? | 5% of the payments failed in the last 5 minutes |
| **Logs** | Messages that a program writes down | What exactly happened? | "19:04:12 Payment for order 7 failed: the bank didn't answer" |
| **Traces** | The path of one request through all the services | Where was the time lost? | The order took 2 seconds, and 1.6 of them were the payment |

They work together. A metric tells the team that there is a problem, a trace shows which service is slow, and the logs of that service explain the reason.

In the picture, you can follow one order through the shop. Each bar shows when a step started and how long it took. You can see at once that the payment is the problem, and not the stock or the email.

*Diagram: One order takes 2 seconds. Checking the stock takes 0.2 seconds, the payment takes 1.6 seconds, and the email takes 0.1 seconds.*

To connect these steps, the first service gives the request an ID, and every service passes it on to the next one. This is another use for [Unique IDs](https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/unique-ids/).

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

*Diagram: Ninety-eight requests take 0.1 seconds each, and two requests take 5 seconds. The average is 0.2 seconds, so it looks almost like the fast requests.*

This is why teams look at **percentiles**. The 99th percentile, often written as **p99**, is the time in which 99 of 100 requests were answered. In our example it is 5 seconds, so the problem is easy to see. It shows you how the system feels for the customers with the worst luck, and the average hides them.

## When should the phone ring?

An alert can wake somebody at 3 o'clock in the morning, so it must be worth it. If the phone rings every night for nothing, people stop taking it seriously, and then they also miss the real problem.

The best rule is to call a person when **the users have a problem**, and not for every possible cause. A busy processor isn't a problem if all the pages are still fast. You can look at it tomorrow.

*Diagram: The processor is 90% busy, but the pages are fast, so this only appears on the dashboard. 5% of the payments fail, so the users have a problem, and the phone rings.*

Before you create an alert, ask three questions:

- Are users affected now, or will they be very soon?
- Does somebody have to do something immediately?
- Is there something that this person can do?

If one of the answers is no, show the number on the dashboard instead.

## How good is good enough?

No system works 100% of the time, so the team agrees on a goal, such as "99.9% of the payments must succeed". This goal is called a **service level objective (SLO)**.

The goal also tells you how many errors are acceptable. If the shop takes one million payments a month, 99.9% means that 1,000 of them may fail. This is called the **error budget**. While there is budget left, the team can publish new features. When it's used up, the team first makes the system more stable. The Primer shows how much downtime each goal allows in [Availability in numbers](https://mail2subhampandey-ship-it.github.io/system-design-interactive/availability-patterns/#availability-in-numbers).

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
