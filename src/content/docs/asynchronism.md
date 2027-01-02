---
title: "Asynchronism"
---

<p align="center">
  <svg class="diagram" data-original="54GYsSx.png" viewBox="0 0 800 270" role="group" aria-label="Request goes to the Web Server. The Web Server connects to the Message Queue and the Database. The Queue Consumer takes from the Message Queue and connects to the Database."><defs><marker id="d-54GYsSx" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="r w" d="M131 130H192" marker-end="url(#d-54GYsSx)"/><path class="edge" data-ends="w q" d="M336 70H417" marker-end="url(#d-54GYsSx)"/><path class="edge" data-ends="q c" d="M541 70H632" marker-end="url(#d-54GYsSx)"/><path class="edge" data-ends="w d" d="M336 192H417" marker-end="url(#d-54GYsSx)"/><path class="edge" data-ends="c d" d="M700 103V160" marker-end="url(#d-54GYsSx)"/><g class="box user" data-id="r"><rect x="10" y="100" width="120" height="60" rx="6"/><text x="70" y="136.7" font-size="19" text-anchor="middle"><tspan x="70">Request</tspan></text></g><a class="box app" data-id="w" href="../reverse-proxy-web-server/"><rect x="195" y="40" width="140" height="180" rx="6"/><text x="265" y="136.7" font-size="19" text-anchor="middle"><tspan x="265">Web Server</tspan></text></a><a class="box net" data-id="q" href="#message-queues"><rect x="420" y="38" width="120" height="64" rx="6"/><text x="480" y="65.3" font-size="19" text-anchor="middle"><tspan x="480">Message</tspan><tspan x="480" dy="22.8">Queue</tspan></text></a><a class="box app" data-id="c" href="#task-queues"><rect x="635" y="38" width="130" height="64" rx="6"/><text x="700" y="65.3" font-size="19" text-anchor="middle"><tspan x="700">Queue</tspan><tspan x="700" dy="22.8">Consumer</tspan></text></a><a class="box db" data-id="d" href="../database/"><path d="M420 172a170 12 0 0 1 340 0v66a170 12 0 0 1 -340 0z"/><path class="lid" d="M420 172a170 12 0 0 0 340 0"/><text x="590" y="219.7" font-size="19" text-anchor="middle"><tspan x="590">Database</tspan></text></a></svg>
  <br/>
  <i><a href="http://lethain.com/introduction-to-architecting-systems-for-scale/#platform_layer">Source: Intro to architecting systems for scale</a></i>
</p>

Asynchronous workflows help reduce request times for expensive operations that would otherwise be performed in-line.  They can also help by doing time-consuming work in advance, such as periodic aggregation of data.

### Message queues

Message queues receive, hold, and deliver messages.  If an operation is too slow to perform inline, you can use a message queue with the following workflow:

* An application publishes a job to the queue, then notifies the user of job status <a class="extra" href="/system-design-interactive/more-topics/outbox/">Read more: Outbox</a>
* A worker picks up the job from the queue, processes it, then signals the job is complete

The user is not blocked and the job is processed in the background.  During this time, the client might optionally do a small amount of processing to make it seem like the task has completed.  For example, if posting a tweet, the tweet could be instantly posted to your timeline, but it could take some time before your tweet is actually delivered to all of your followers. <a class="extra" href="/system-design-interactive/more-topics/event-streaming/">Read more: Event streaming</a>

**[Redis](https://redis.io/)** is useful as a simple message broker but messages can be lost.

**[RabbitMQ](https://www.rabbitmq.com/)** is popular but requires you to adapt to the 'AMQP' protocol and manage your own nodes.

**[Amazon SQS](https://aws.amazon.com/sqs/)** is hosted but can have high latency and has the possibility of messages being delivered twice. <a class="extra" href="/system-design-interactive/more-topics/idempotency/">Read more: Idempotency</a>

### Task queues

Tasks queues receive tasks and their related data, runs them, then delivers their results.  They can support scheduling and can be used to run computationally-intensive jobs in the background. <a class="extra" href="/system-design-interactive/more-topics/job-scheduler/">Read more: Job scheduler</a>

**[Celery](https://docs.celeryproject.org/en/stable/)** has support for scheduling and primarily has python support.

### Back pressure

If queues start to grow significantly, the queue size can become larger than memory, resulting in cache misses, disk reads, and even slower performance.  [Back pressure](http://mechanical-sympathy.blogspot.com/2012/05/apply-back-pressure-when-overloaded.html) can help by limiting the queue size, thereby maintaining a high throughput rate and good response times for jobs already in the queue.  Once the queue fills up, clients get a server busy or HTTP 503 status code to try again later.  Clients can retry the request at a later time, perhaps with [exponential backoff](https://en.wikipedia.org/wiki/Exponential_backoff). <a class="extra" href="/system-design-interactive/more-topics/background-job-queue/">Read more: Background job queue</a> <a class="extra" href="/system-design-interactive/more-topics/handling-failures/">Read more: Handling failures</a>

### Disadvantage(s): asynchronism

* Use cases such as inexpensive calculations and realtime workflows might be better suited for synchronous operations, as introducing queues can add delays and complexity.

### Source(s) and further reading

* [It's all a numbers game](https://www.youtube.com/watch?v=1KRYH75wgy4) <a class="extra" href="/system-design-interactive/asynchronism/numbers-game/" aria-label="Read our notes: It's all a numbers game">Read our notes</a>
* [Applying back pressure when overloaded](http://mechanical-sympathy.blogspot.com/2012/05/apply-back-pressure-when-overloaded.html)
* [Little's law](https://en.wikipedia.org/wiki/Little%27s_law)
* [What is the difference between a message queue and a task queue?](https://www.quora.com/What-is-the-difference-between-a-message-queue-and-a-task-queue-Why-would-a-task-queue-require-a-message-broker-like-RabbitMQ-Redis-Celery-or-IronMQ-to-function)
