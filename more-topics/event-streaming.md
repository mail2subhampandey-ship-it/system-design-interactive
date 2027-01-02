# Event streaming

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/event-streaming/
Our own notes, based on the work linked below.

Imagine an app for ordering food. When a customer places an order, the kitchen must start cooking, a driver must be found, and the customer must get an email. Later, the finance team also wants to count every order, and then somebody asks for a live map.

At first, the order service calls each of these services itself. With every new wish, somebody has to change the order service again, and if the email service is slow, placing an order becomes slow too. How can new services join without touching the order service at all?

With **event streaming**, the order service doesn't call anybody. It writes down what happened, "Order 7 was placed", in a shared list. Every service that is interested reads this list by itself. The list is called a **stream**, and each entry in it is called an **event**.

## Where it is used

Event streaming fits when things happen all the time and several parts of a system want to know about them:

- **Payments and orders:** many services must react to each one.
- **Tracking:** cars, trucks and packages send their position again and again.
- **Sensors:** machines in a factory report their temperature every few seconds.
- **User activity:** clicks and searches are collected for statistics and recommendations.
- **Microservices:** services tell each other what happened, and they don't have to know who is listening.

## How it works

There are four words you need to know:

- An **event** is a fact about something that has happened. It usually has a key (order 7), a value (the order was placed) and a time.
- A **producer** is a program that writes events. In our example, this is the order service.
- A **consumer** is a program that reads events, such as the email service.
- A **topic** is a named stream for one kind of event, such as `orders`. The server that stores the topics is called a **broker**.

*Diagram: The order service writes a new event, number 5, at the end of the stream. The stream still holds the events 1 to 4. The kitchen, the emails and the reports each read the stream by themselves.*

New events are always added at the end, and existing events are never changed. This is the same idea as a diary: you write today's entry after yesterday's.

The producer doesn't wait for the consumers, and it doesn't even know who they are. If the finance team adds a new consumer, nobody has to change the order service.

## How is it different from a message queue?

This is the question that confuses most people, because both stand between two programs. The difference is what happens after reading.

A [message queue](https://mail2subhampandey-ship-it.github.io/system-design-interactive/asynchronism/#message-queues) is a to-do list. Each job is done by one worker, and when it's finished, it's removed from the list. A stream is a diary. Reading it doesn't remove anything, so many readers can read the same events.

*Diagram: In the queue, Worker takes job 1, and job 1 is removed. In the stream, both Emails and Reports read the events 1, 2 and 3, and all the events stay.*

| | Message queue | Event stream |
|---|---|---|
| **What an entry means** | "Please do this" | "This has happened" |
| **Who gets it** | One worker | Every consumer that is interested |
| **After reading** | It is removed | It stays for as long as you decide, for example 7 days |
| **Can you read it again?** | Usually not | Yes |
| **Good for** | Resizing a photo, sending one email | Orders, tracking, statistics |

## Each reader has its own bookmark

Because the events stay, every consumer has to remember how far it has read. This position is called an **offset**, and it works like a bookmark in a book.

In the picture, the email service has almost caught up and will read event 8 next. The report service only runs at night, so its bookmark is still at event 3. Neither of them disturbs the other.

*Diagram: A stream with the events 1 to 8. The bookmark of Emails is at event 8. The bookmark of Reports is at event 3.*

This has two useful effects. If a consumer stops for an hour, it continues at its bookmark and misses nothing. And if you find a mistake in your report, you can move the bookmark back, and read the old events again with the corrected program. This is called **replay**.

## Partitions: how it handles a lot of data

One server can't store and deliver every event of a very large system. A topic is therefore divided into **partitions**, which can be on different servers. Each partition is a stream of its own, and a different consumer can read each one at the same time.

But now the order of the events becomes important. "Order A was delivered" must not be read before "Order A was placed". For this reason, all the events with the same key go to the same partition, and inside one partition the order never changes.

*Diagram: The order service writes the events of order A to partition 1 and the events of order B to partition 2. In each partition the events stay in the order in which they were written. Reader 1 reads partition 1, and Reader 2 reads partition 2.*

Between two partitions, there is no guaranteed order. This is usually fine, because nobody cares whether order A was placed a moment before or after order B. So choose the key by asking, "Which events must stay in order?"

To survive a broken server, each partition is also copied to other servers. Three copies are common.

## Can an event be lost or read twice?

Suppose the email service reads an event, sends the email, and crashes before it moves its bookmark. When it starts again, it reads the same event and sends a second email. If it moves the bookmark first and then crashes, the email is never sent.

You have to decide which of these is less bad:

| Promise | What it means | When you would choose it |
|---|---|---|
| **At most once** | An event can be lost, but it's never handled twice | One missing sensor value doesn't matter |
| **At least once** | No event is lost, but some can be handled twice | The usual choice |
| **Exactly once** | Every event counts one time | It's possible in some cases, but it needs more work and some speed |

Most systems choose *at least once* and make sure that handling an event twice does no harm. The email service could, for example, remember the IDs of the orders it has already written to. This idea is called idempotency, and we explain it in [Idempotency](https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/idempotency/). The sender has a similar problem, because it must save an order and send its event together. [Outbox](https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/outbox/) shows how to do that.

## Disadvantage(s): event streaming

- The services are a little behind each other. For a moment, an order may exist while the live map doesn't show it yet. This is called [eventual consistency](https://mail2subhampandey-ship-it.github.io/system-design-interactive/consistency-patterns/#eventual-consistency).
- It's harder to follow what happens. No single place in the code shows that an order also leads to an email, so you need good monitoring.
- The brokers are one more system that you have to run, and storing the events needs space.
- It's too much for simple cases. If one service needs an answer from another one immediately, a normal call is easier. If you only have background jobs, a queue is enough.

## In an interview

If several services need the same information, you can suggest a stream. The interviewer may ask, "Why not a queue?" You could answer like this:

> "An order matters to the kitchen, the drivers, the emails and the reports, so each event has several readers. In a queue, a job goes to one worker and is then removed. In a stream, every service reads at its own speed, and we can add new ones later without changing the order service. I would use the order ID as the key, so that the events of one order stay in the right order. An event can arrive twice, so each service remembers the IDs of the events it has already handled."

## Build it yourself

Event streaming is the idea, and the tools below put it into practice. Kafka is the best known of them, and its official documentation is free.

| What you want to do | Where to look |
|---|---|
| Understand Kafka | [Kafka: Introduction](https://kafka.apache.org/44/getting-started/introduction/) |
| Know when to use Kafka | [Kafka: Use Cases](https://kafka.apache.org/44/getting-started/uses/) |
| Install Kafka and send your first events | [Kafka: Quick Start](https://kafka.apache.org/44/getting-started/quickstart/) |
| Learn how Kafka works inside | [Kafka: Design](https://kafka.apache.org/44/design/design/) |
| Process events with a Java program | [Kafka Streams: tutorial](https://kafka.apache.org/44/streams/tutorial/) |
| Use Kafka in a Spring Boot program | [Spring for Apache Kafka](https://github.com/spring-projects/spring-kafka) |
| Look at another tool with the same purpose | [Apache Pulsar](https://github.com/apache/pulsar) |
| Use a small stream if you already have Redis | [Redis Streams](https://github.com/redis/docs/blob/main/content/develop/data-types/streams/_index.md) |

## Source(s) and further reading

All of these are free to read, and you don't need to log in.

- [Introduction to Apache Kafka](https://kafka.apache.org/44/getting-started/introduction/), the official documentation
- [Event-driven architecture style](https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/event-driven) by Microsoft
- [Publisher-Subscriber pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/publisher-subscriber) by Microsoft
- [Idempotent Consumer pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/idempotent-consumer) by Microsoft, about events that arrive twice
- [What do you mean by “Event-Driven”?](https://martinfowler.com/articles/201701-event-driven.html) by Martin Fowler
