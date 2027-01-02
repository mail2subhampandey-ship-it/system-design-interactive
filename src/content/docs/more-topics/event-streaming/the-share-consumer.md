---
title: "The Share Consumer"
---

<p class="source">Copied word for word from <a href="https://github.com/apache/kafka/blob/4.4/docs/design/design.md#the-share-consumer">Design: The Share Consumer</a> in the official Apache Kafka 4.4 documentation. © The Apache Software Foundation, <a href="https://www.apache.org/licenses/LICENSE-2.0">Apache License 2.0</a>.</p>

Most consumption of data from Kafka is performed by consumers in consumer groups. The way that consumer groups assign partitions to members of the group gives a powerful combination of ordering and scalability. However, some traditional messaging workloads are not a good fit for consumer groups. 

Share groups are another type of group, existing alongside traditional consumer groups. They offer an alternative to consumer groups, particularly when applications require finer-grained sharing of partitions and records. Share groups enable consumers to cooperatively consume and process records from topics. The consumers in a share group are called share consumers, and they use a familiar but different programming interface. 

The fundamental differences between a share group and a consumer group are: 

  * The consumers in a share group cooperatively consume records, and partitions may be assigned to multiple consumers.
  * The number of consumers in a share group can exceed the number of partitions in a topic.
  * Records are acknowledged individually, though the system is optimized for batch processing to improve efficiency.
  * Delivery attempts to consumers in a share group are counted, which enables automated handling of unprocessable records.



All share consumers in the same share group subscribed to the same topic will cooperatively consume the records of that topic. If a topic is accessed by consumers in multiple share groups, each share group consumes from that topic independently of the others. 

Each share consumer can dynamically set its list of subscribed topics. In practice, all consumers in a share group typically subscribe to the same topic or topics. 

When a share consumer fetches records, it receives available records from any of the topic-partitions matching its subscriptions. Records are acquired for delivery to this share consumer with a time-limited acquisition lock. While a record is acquired, it is unavailable to other consumers in the same share group for the duration of the lock. 

By default, the lock duration is 30 seconds, but you can control it using the group configuration parameter `share.record.lock.duration.ms`. The lock is released automatically once its duration elapses, making the record available to another delivery attempt. A share consumer holding the lock can handle the record in the following ways: 

  * Acknowledge successful processing of the record.
  * Release the record, making it available for another delivery attempt.
  * Reject the record, indicating it's unprocessable and preventing further delivery attempts for that record.
  * Renew the record, extending the delivery attempt because the record is still being processed.
  * Do nothing, in which case the lock is automatically released when its duration elapses.



The Kafka cluster limits the number of records for each topic-partition acquired by share consumers in each share group. Once this limit is reached, fetching operations will temporarily yield no further records until the number of acquired records decreases (as locks naturally time out). This limit is controlled by the broker configuration property `group.share.partition.max.record.locks`. By limiting the duration of the acquisition lock and automatically releasing the locks, the broker ensures delivery progresses even in the presence of consumer failures.
