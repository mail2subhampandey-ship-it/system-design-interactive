# Availability vs consistency

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/availability-vs-consistency/
From The System Design Primer by Donne Martin (https://github.com/donnemartin/system-design-primer), CC BY 4.0.

### CAP theorem

*Diagram: Consistency: nodes N1 and N2 both hold the same value x. Availability: requests can reach both N1 and N2. Partition Tolerance: the link between N1 and N2 is broken.*


[Source: CAP theorem revisited](https://robertgreiner.com/cap-theorem-revisited)

In a distributed computer system, you can only support two of the following guarantees:

* **Consistency** - Every read receives the most recent write or an error
* **Availability** - Every request receives a response, without guarantee that it contains the most recent version of the information
* **Partition Tolerance** - The system continues to operate despite arbitrary partitioning due to network failures

*Networks aren't reliable, so you'll need to support partition tolerance.  You'll need to make a software tradeoff between consistency and availability.*

#### CP - consistency and partition tolerance

Waiting for a response from the partitioned node might result in a timeout error.  CP is a good choice if your business needs require atomic reads and writes.

#### AP - availability and partition tolerance

Responses return the most readily available version of the data available on any node, which might not be the latest.  Writes might take some time to propagate when the partition is resolved.

AP is a good choice if the business needs to allow for [eventual consistency](https://mail2subhampandey-ship-it.github.io/system-design-interactive/consistency-patterns/#eventual-consistency) or when the system needs to continue working despite external errors.

### Source(s) and further reading

* [CAP theorem revisited](https://robertgreiner.com/cap-theorem-revisited/)
* [A plain english introduction to CAP theorem](http://ksat.me/a-plain-english-introduction-to-cap-theorem)
* [CAP FAQ](https://github.com/henryr/cap-faq)
* [The CAP theorem](https://www.youtube.com/watch?v=k-Yaq8AHlFA)
