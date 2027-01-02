---
title: "Load balancer"
---

<p align="center">
  <svg class="diagram" data-original="h81n9iK.png" viewBox="0 0 760 450" role="group" aria-label="The Client sends a request to the Dispatcher. The Dispatcher forwards it to a Worker in the Worker Pool, waits for its response and forwards the response to the Client. Each Worker has its own storage."><defs><marker id="d-h81n9iK" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><rect class="group" x="470" y="10" width="280" height="430" rx="8"/><text class="small" x="482" y="32" font-size="18">Worker Pool</text><path class="edge" data-ends="c d" d="M138 300H246" marker-end="url(#d-h81n9iK)"/><path class="edge" data-ends="d c" d="M248 322H139" marker-end="url(#d-h81n9iK)"/><path class="edge" data-ends="d w2" d="M350 277C380 220 430 190 496 190" marker-end="url(#d-h81n9iK)"/><path class="edge" data-ends="w2 d" d="M497 212C440 212 410 230 382 276" marker-end="url(#d-h81n9iK)"/><path class="edge" data-ends="w1 s1" d="M622 90H674"/><path class="edge" data-ends="w2 s2" d="M622 200H674"/><path class="edge" data-ends="w3 s3" d="M622 375H674"/><g class="box user" data-id="c"><rect x="15" y="280" width="120" height="60" rx="6"/><text x="75" y="316.6" font-size="19" text-anchor="middle"><tspan x="75">Client</tspan></text></g><a class="box net" data-id="d" href="../load-balancer/"><rect x="250" y="280" width="140" height="60" rx="6"/><text x="320" y="316.6" font-size="19" text-anchor="middle"><tspan x="320">Dispatcher</tspan></text></a><g class="box app" data-id="w1"><rect x="500" y="62" width="120" height="56" rx="6"/><text x="560" y="96.7" font-size="19" text-anchor="middle"><tspan x="560">Worker</tspan></text></g><g class="box app" data-id="w2"><rect x="500" y="172" width="120" height="56" rx="6"/><text x="560" y="206.7" font-size="19" text-anchor="middle"><tspan x="560">Worker</tspan></text></g><g class="box app" data-id="w3"><rect x="500" y="347" width="120" height="56" rx="6"/><text x="560" y="381.6" font-size="19" text-anchor="middle"><tspan x="560">Worker</tspan></text></g><g class="box db" data-id="s1"><path d="M675 72a25 12 0 0 1 50 0v36a25 12 0 0 1 -50 0z"/><path class="lid" d="M675 72a25 12 0 0 0 50 0"/><text x="700" y="104.7" font-size="19" text-anchor="middle"><tspan x="700"></tspan></text></g><g class="box db" data-id="s2"><path d="M675 182a25 12 0 0 1 50 0v36a25 12 0 0 1 -50 0z"/><path class="lid" d="M675 182a25 12 0 0 0 50 0"/><text x="700" y="214.7" font-size="19" text-anchor="middle"><tspan x="700"></tspan></text></g><g class="box db" data-id="s3"><path d="M675 357a25 12 0 0 1 50 0v36a25 12 0 0 1 -50 0z"/><path class="lid" d="M675 357a25 12 0 0 0 50 0"/><text x="700" y="389.6" font-size="19" text-anchor="middle"><tspan x="700"></tspan></text></g><text x="20" y="42.3" font-size="15" class="small"><tspan x="20">1) Pick a worker to forward request</tspan><tspan x="20" dy="18.0">     Random</tspan><tspan x="20" dy="18.0">     Round robin</tspan><tspan x="20" dy="18.0">     Least busy</tspan><tspan x="20" dy="18.0">     Sticky session / cookies</tspan><tspan x="20" dy="18.0">     By request parameters</tspan><tspan x="20" dy="18.0">2) Wait for its response</tspan><tspan x="20" dy="18.0">3) Forward the response to client</tspan></text><text x="555" y="290.3" font-size="15" class="small"><tspan x="555">⋮</tspan></text></svg>
  <br/>
  <i><a href="http://horicky.blogspot.com/2010/10/scalable-system-design-patterns.html">Source: Scalable system design patterns</a></i>
</p>

Load balancers distribute incoming client requests to computing resources such as application servers and databases.  In each case, the load balancer returns the response from the computing resource to the appropriate client.  Load balancers are effective at:

* Preventing requests from going to unhealthy servers
* Preventing overloading resources
* Helping to eliminate a single point of failure

Load balancers can be implemented with hardware (expensive) or with software such as HAProxy.

Additional benefits include:

* **SSL termination** - Decrypt incoming requests and encrypt server responses so backend servers do not have to perform these potentially expensive operations
    * Removes the need to install [X.509 certificates](https://en.wikipedia.org/wiki/X.509) on each server
* **Session persistence** - Issue cookies and route a specific client's requests to same instance if the web apps do not keep track of sessions

To protect against failures, it's common to set up multiple load balancers, either in [active-passive](../availability-patterns/#active-passive) or [active-active](../availability-patterns/#active-active) mode.

Load balancers can route traffic based on various metrics, including:

* Random
* Least loaded
* Session/cookies
* [Round robin or weighted round robin](https://www.g33kinfo.com/info/round-robin-vs-weighted-round-robin-lb)
* [Layer 4](#layer-4-load-balancing)
* [Layer 7](#layer-7-load-balancing)

### Layer 4 load balancing

Layer 4 load balancers look at info at the [transport layer](../communication/) to decide how to distribute requests.  Generally, this involves the source, destination IP addresses, and ports in the header, but not the contents of the packet.  Layer 4 load balancers forward network packets to and from the upstream server, performing [Network Address Translation (NAT)](https://web.archive.org/web/20240117134735/https://www.nginx.com/resources/glossary/layer-4-load-balancing/).

### Layer 7 load balancing

Layer 7 load balancers look at the [application layer](../communication/) to decide how to distribute requests.  This can involve contents of the header, message, and cookies.  Layer 7 load balancers terminate network traffic, reads the message, makes a load-balancing decision, then opens a connection to the selected server.  For example, a layer 7 load balancer can direct video traffic to servers that host videos while directing more sensitive user billing traffic to security-hardened servers.

At the cost of flexibility, layer 4 load balancing requires less time and computing resources than Layer 7, although the performance impact can be minimal on modern commodity hardware.

### Horizontal scaling

Load balancers can also help with horizontal scaling, improving performance and availability.  Scaling out using commodity machines is more cost efficient and results in higher availability than scaling up a single server on more expensive hardware, called **Vertical Scaling**.  It is also easier to hire for talent working on commodity hardware than it is for specialized enterprise systems.

#### Disadvantage(s): horizontal scaling

* Scaling horizontally introduces complexity and involves cloning servers
    * Servers should be stateless: they should not contain any user-related data like sessions or profile pictures
    * Sessions can be stored in a centralized data store such as a [database](../database/) (SQL, NoSQL) or a persistent [cache](../cache/) (Redis, Memcached)
* Downstream servers such as caches and databases need to handle more simultaneous connections as upstream servers scale out

### Disadvantage(s): load balancer

* The load balancer can become a performance bottleneck if it does not have enough resources or if it is not configured properly.
* Introducing a load balancer to help eliminate a single point of failure results in increased complexity.
* A single load balancer is a single point of failure, configuring multiple load balancers further increases complexity.

### Source(s) and further reading

* [NGINX architecture](https://www.nginx.com/blog/inside-nginx-how-we-designed-for-performance-scale/)
* [HAProxy architecture guide](http://www.haproxy.org/download/1.2/doc/architecture.txt)
* [Scalability](https://web.archive.org/web/20220530193911/https://www.lecloud.net/post/7295452622/scalability-for-dummies-part-1-clones) <a class="extra" href="/system-design-interactive/system-design-topics-start-here/scalability-articles/#part-1-clones" aria-label="Read our notes: Scalability articles">Read our notes</a>
* [Wikipedia](https://en.wikipedia.org/wiki/Load_balancing_(computing))
* [Layer 4 load balancing](https://www.nginx.com/resources/glossary/layer-4-load-balancing/)
* [Layer 7 load balancing](https://www.nginx.com/resources/glossary/layer-7-load-balancing/)
* [ELB listener config](http://docs.aws.amazon.com/elasticloadbalancing/latest/classic/elb-listener-config.html)
