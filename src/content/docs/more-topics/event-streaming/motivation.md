---
title: "Motivation"
---

<p class="source">Copied word for word from <a href="https://github.com/apache/kafka/blob/4.4/docs/design/design.md#motivation">Design: Motivation</a> in the official Apache Kafka 4.4 documentation. © The Apache Software Foundation, <a href="https://www.apache.org/licenses/LICENSE-2.0">Apache License 2.0</a>.</p>

We designed Kafka to be able to act as a unified platform for handling all the real-time data feeds a large company might have. To do this we had to think through a fairly broad set of use cases. 

It would have to have high-throughput to support high volume event streams such as real-time log aggregation. 

It would need to deal gracefully with large data backlogs to be able to support periodic data loads from offline systems. 

It also meant the system would have to handle low-latency delivery to handle more traditional messaging use-cases. 

We wanted to support partitioned, distributed, real-time processing of these feeds to create new, derived feeds. This motivated our partitioning and consumer model. 

Finally in cases where the stream is fed into other data systems for serving, we knew the system would have to be able to guarantee fault-tolerance in the presence of machine failures. 

Supporting these uses led us to a design with a number of unique elements, more akin to a database log than a traditional messaging system. We will outline some elements of the design in the following sections.
