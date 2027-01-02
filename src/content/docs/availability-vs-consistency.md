---
title: "Availability vs consistency"
---

### CAP theorem

<p align="center">
  <svg class="diagram" data-original="bgLMI2u.png" viewBox="0 0 610 380" role="group" aria-label="Consistency: nodes N1 and N2 both hold the same value x. Availability: requests can reach both N1 and N2. Partition Tolerance: the link between N1 and N2 is broken."><text x="0" y="51.0" font-size="23" class="small strong"><tspan x="0">Consistency</tspan></text><path class="edge" d="M330 43H490"/><g class="box net"><rect x="220" y="10" width="110" height="66" rx="6"/><text x="260" y="51" font-size="24" text-anchor="middle">N<tspan font-size="15" dy="6">1</tspan></text><path class="mark" d="M294 10v36h36"/><text class="marktext" x="312" y="35" font-size="19" text-anchor="middle">x</text></g><g class="box net"><rect x="490" y="10" width="110" height="66" rx="6"/><text x="530" y="51" font-size="24" text-anchor="middle">N<tspan font-size="15" dy="6">2</tspan></text><path class="mark" d="M564 10v36h36"/><text class="marktext" x="582" y="35" font-size="19" text-anchor="middle">x</text></g><text x="0" y="191.1" font-size="23" class="small strong"><tspan x="0">Availability</tspan></text><path class="edge" d="M330 183H490"/><g class="box net"><rect x="220" y="150" width="110" height="66" rx="6"/><text x="275" y="191" font-size="24" text-anchor="middle">N<tspan font-size="15" dy="6">1</tspan></text></g><g class="box net"><rect x="490" y="150" width="110" height="66" rx="6"/><text x="545" y="191" font-size="24" text-anchor="middle">N<tspan font-size="15" dy="6">2</tspan></text></g><path class="mark" d="M275 262V226M266 237L275 226L284 237"/><path class="mark" d="M545 262V226M536 237L545 226L554 237"/><text x="0" y="327.3" font-size="23" class="small strong"><tspan x="0">Partition</tspan><tspan x="0" dy="27.6">Tolerance</tspan></text><path class="edge" d="M330 333H490"/><g class="box net"><rect x="220" y="300" width="110" height="66" rx="6"/><text x="275" y="341" font-size="24" text-anchor="middle">N<tspan font-size="15" dy="6">1</tspan></text></g><g class="box net"><rect x="490" y="300" width="110" height="66" rx="6"/><text x="545" y="341" font-size="24" text-anchor="middle">N<tspan font-size="15" dy="6">2</tspan></text></g><path class="break" d="M418 308C388 322 436 340 404 360"/></svg>
  <br/>
  <i><a href="https://robertgreiner.com/cap-theorem-revisited">Source: CAP theorem revisited</a></i>
</p>

In a distributed computer system, you can only support two of the following guarantees:

* **Consistency** - Every read receives the most recent write or an error
* **Availability** - Every request receives a response, without guarantee that it contains the most recent version of the information
* **Partition Tolerance** - The system continues to operate despite arbitrary partitioning due to network failures

*Networks aren't reliable, so you'll need to support partition tolerance.  You'll need to make a software tradeoff between consistency and availability.*

#### CP - consistency and partition tolerance

Waiting for a response from the partitioned node might result in a timeout error.  CP is a good choice if your business needs require atomic reads and writes.

#### AP - availability and partition tolerance

Responses return the most readily available version of the data available on any node, which might not be the latest.  Writes might take some time to propagate when the partition is resolved.

AP is a good choice if the business needs to allow for [eventual consistency](../consistency-patterns/#eventual-consistency) or when the system needs to continue working despite external errors.

### Source(s) and further reading

* [CAP theorem revisited](https://robertgreiner.com/cap-theorem-revisited/)
* [A plain english introduction to CAP theorem](http://ksat.me/a-plain-english-introduction-to-cap-theorem)
* [CAP FAQ](https://github.com/henryr/cap-faq)
* [The CAP theorem](https://www.youtube.com/watch?v=k-Yaq8AHlFA)



<aside class="extra"><a href="/system-design-interactive/availability-vs-consistency/cap-theorem-video/">Read the notes on "The CAP theorem" video</a> on this site instead of watching it.</aside>
