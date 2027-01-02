---
title: "Design a system that scales to millions of users on AWS"
---

*Note: This document links directly to relevant areas found in the [system design topics](../index-of-system-design-topics/) to avoid duplication.  Refer to the linked content for general talking points, tradeoffs, and alternatives.*

## Step 1: Outline use cases and constraints

> Gather requirements and scope the problem.
> Ask questions to clarify use cases and constraints.
> Discuss assumptions.

Without an interviewer to address clarifying questions, we'll define some use cases and constraints.

### Use cases

Solving this problem takes an iterative approach of: 1) **Benchmark/Load Test**, 2) **Profile** for bottlenecks 3) address bottlenecks while evaluating alternatives and trade-offs, and 4) repeat, which is good pattern for evolving basic designs to scalable designs.

Unless you have a background in AWS or are applying for a position that requires AWS knowledge, AWS-specific details are not a requirement.  However, **much of the principles discussed in this exercise can apply more generally outside of the AWS ecosystem.**

#### We'll scope the problem to handle only the following use cases

* **User** makes a read or write request
    * **Service** does processing, stores user data, then returns the results
* **Service** needs to evolve from serving a small amount of users to millions of users
    * Discuss general scaling patterns as we evolve an architecture to handle a large number of users and requests
* **Service** has high availability

### Constraints and assumptions

#### State assumptions

* Traffic is not evenly distributed
* Need for relational data
* Scale from 1 user to tens of millions of users
    * Denote increase of users as:
        * Users+
        * Users++
        * Users+++
        * ...
    * 10 million users
    * 1 billion writes per month
    * 100 billion reads per month
    * 100:1 read to write ratio
    * 1 KB content per write

#### Calculate usage

**Clarify with your interviewer if you should run back-of-the-envelope usage calculations.**

* 1 TB of new content per month
    * 1 KB per write * 1 billion writes per month
    * 36 TB of new content in 3 years
    * Assume most writes are from new content instead of updates to existing ones
* 400 writes per second on average
* 40,000 reads per second on average

Handy conversion guide:

* 2.5 million seconds per month
* 1 request per second = 2.5 million requests per month
* 40 requests per second = 100 million requests per month
* 400 requests per second = 1 billion requests per month

## Step 2: Create a high level design

> Outline a high level design with all important components.

<svg class="diagram" data-original="B8LDKD7.png" viewBox="0 0 520 195" role="group" aria-label="Client connects to DNS and Web Server."><defs><marker id="d-B8LDKD7" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="client dns" d="M186 34H329" marker-end="url(#d-B8LDKD7)"/><path class="edge" data-ends="client web" d="M120 60C120 94 255 94 255 128" marker-end="url(#d-B8LDKD7)"/><g class="box user" data-id="client"><rect x="55" y="9" width="130" height="50" rx="6"/><text x="120" y="40.6" font-size="19" text-anchor="middle"><tspan x="120">Client</tspan></text></g><a class="box net" data-id="dns" href="../domain-name-system/"><rect x="332" y="9" width="116" height="50" rx="6"/><text x="390" y="40.6" font-size="19" text-anchor="middle"><tspan x="390">DNS</tspan></text></a><a class="box app" data-id="web" href="../reverse-proxy-web-server/"><rect x="172.5" y="131" width="165" height="58" rx="6"/><text x="255" y="166.7" font-size="19" text-anchor="middle"><tspan x="255">Web Server</tspan></text></a></svg>

## Step 3: Design core components

> Dive into details for each core component.

### Use case: User makes a read or write request

#### Goals

* With only 1-2 users, you only need a basic setup
    * Single box for simplicity
    * Vertical scaling when needed
    * Monitor to determine bottlenecks

#### Start with a single box

* **Web server** on EC2
    * Storage for user data
    * [**MySQL Database**](../database/#relational-database-management-system-rdbms)

Use **Vertical Scaling**:

* Simply choose a bigger box
* Keep an eye on metrics to determine how to scale up
    * Use basic monitoring to determine bottlenecks: CPU, memory, IO, network, etc
    * CloudWatch, top, nagios, statsd, graphite, etc
* Scaling vertically can get very expensive
* No redundancy/failover

*Trade-offs, alternatives, and additional details:*

* The alternative to **Vertical Scaling** is [**Horizontal scaling**](../load-balancer/#horizontal-scaling)

#### Start with SQL, consider NoSQL

The constraints assume there is a need for relational data.  We can start off using a **MySQL Database** on the single box.

*Trade-offs, alternatives, and additional details:*

* See the [Relational database management system (RDBMS)](../database/#relational-database-management-system-rdbms) section
* Discuss reasons to use [SQL or NoSQL](../database/#sql-or-nosql)

#### Assign a public static IP

* Elastic IPs provide a public endpoint whose IP doesn't change on reboot
* Helps with failover, just point the domain to a new IP

#### Use a DNS

Add a **DNS** such as Route 53 to map the domain to the instance's public IP.

*Trade-offs, alternatives, and additional details:*

* See the [Domain name system](../domain-name-system/) section

#### Secure the web server

* Open up only necessary ports
    * Allow the web server to respond to incoming requests from:
        * 80 for HTTP
        * 443 for HTTPS
        * 22 for SSH to only whitelisted IPs
    * Prevent the web server from initiating outbound connections

*Trade-offs, alternatives, and additional details:*

* See the [Security](../security/) section

## Step 4: Scale the design

> Identify and address bottlenecks, given the constraints.

### Users+

<svg class="diagram" data-original="rrfjMXB.png" viewBox="0 0 520 380" role="group" aria-label="Client connects to DNS and Web Server; Web Server to SQL and Object Store."><defs><marker id="d-rrfjMXB" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="client dns" d="M186 34H329" marker-end="url(#d-rrfjMXB)"/><path class="edge" data-ends="client web" d="M120 60C120 94 255 94 255 128" marker-end="url(#d-rrfjMXB)"/><path class="edge" data-ends="web sql" d="M235 190C235 227.5 155 227.5 155 265" marker-end="url(#d-rrfjMXB)"/><path class="edge" data-ends="web obj" d="M275 190C275 227.5 355 227.5 355 265" marker-end="url(#d-rrfjMXB)"/><g class="box user" data-id="client"><rect x="55" y="9" width="130" height="50" rx="6"/><text x="120" y="40.6" font-size="19" text-anchor="middle"><tspan x="120">Client</tspan></text></g><a class="box net" data-id="dns" href="../domain-name-system/"><rect x="332" y="9" width="116" height="50" rx="6"/><text x="390" y="40.6" font-size="19" text-anchor="middle"><tspan x="390">DNS</tspan></text></a><a class="box app" data-id="web" href="../reverse-proxy-web-server/"><rect x="172.5" y="131" width="165" height="58" rx="6"/><text x="255" y="166.7" font-size="19" text-anchor="middle"><tspan x="255">Web Server</tspan></text></a><a class="box db" data-id="sql" href="../database/#relational-database-management-system-rdbms"><path d="M101 280a54 12 0 0 1 108 0v80a54 12 0 0 1 -108 0z"/><path class="lid" d="M101 280a54 12 0 0 0 108 0"/><text x="155" y="334.6" font-size="19" text-anchor="middle"><tspan x="155">SQL</tspan></text></a><g class="box db" data-id="obj"><path d="M303 280a52 12 0 0 1 104 0v80a52 12 0 0 1 -104 0z"/><path class="lid" d="M303 280a52 12 0 0 0 104 0"/><text x="355" y="323.3" font-size="19" text-anchor="middle"><tspan x="355">Object</tspan><tspan x="355" dy="22.8">Store</tspan></text></g></svg>

#### Assumptions

Our user count is starting to pick up and the load is increasing on our single box.  Our **Benchmarks/Load Tests** and **Profiling** are pointing to the **MySQL Database** taking up more and more memory and CPU resources, while the user content is filling up disk space.

We've been able to address these issues with **Vertical Scaling** so far.  Unfortunately, this has become quite expensive and it doesn't allow for independent scaling of the **MySQL Database** and **Web Server**.

#### Goals

* Lighten load on the single box and allow for independent scaling
    * Store static content separately in an **Object Store**
    * Move the **MySQL Database** to a separate box
* Disadvantages
    * These changes would increase complexity and would require changes to the **Web Server** to point to the **Object Store** and the **MySQL Database**
    * Additional security measures must be taken to secure the new components
    * AWS costs could also increase, but should be weighed with the costs of managing similar systems on your own

#### Store static content separately

* Consider using a managed **Object Store** like S3 to store static content
    * Highly scalable and reliable
    * Server side encryption
* Move static content to S3
    * User files
    * JS
    * CSS
    * Images
    * Videos

#### Move the MySQL database to a separate box

* Consider using a service like RDS to manage the **MySQL Database**
    * Simple to administer, scale
    * Multiple availability zones
    * Encryption at rest

#### Secure the system

* Encrypt data in transit and at rest
* Use a Virtual Private Cloud
    * Create a public subnet for the single **Web Server** so it can send and receive traffic from the internet
    * Create a private subnet for everything else, preventing outside access
    * Only open ports from whitelisted IPs for each component
* These same patterns should be implemented for new components in the remainder of the exercise

*Trade-offs, alternatives, and additional details:*

* See the [Security](../security/) section

### Users++

<svg class="diagram" data-original="raoFTXM.png" viewBox="0 0 640 690" role="group" aria-label="Client connects to DNS, CDN and Load Balancer; Load Balancer to Web Server; Web Server to Write API and Read API; Write API and Read API each to SQL Write Master-Slave and Object Store; CDN to Object Store."><defs><marker id="d-raoFTXM" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="client dns" d="M296 34H419" marker-end="url(#d-raoFTXM)"/><path class="edge" data-ends="client cdn" d="M295 46C340 100 380 110 418 110" marker-end="url(#d-raoFTXM)"/><path class="edge" data-ends="client lb" d="M230 60C230 104 260 104 260 148" marker-end="url(#d-raoFTXM)"/><path class="edge" data-ends="lb web" d="M260 215V268" marker-end="url(#d-raoFTXM)"/><path class="edge" data-ends="web write" d="M230 335C230 365.5 130 365.5 130 396" marker-end="url(#d-raoFTXM)"/><path class="edge" data-ends="web read" d="M290 335C290 365.5 390 365.5 390 396" marker-end="url(#d-raoFTXM)"/><path class="edge" data-ends="write sqlw" d="M120 467C120 515 146 515 146 563" marker-end="url(#d-raoFTXM)"/><path class="edge" data-ends="write obj" d="M150 467C150 516 384 516 384 565" marker-end="url(#d-raoFTXM)"/><path class="edge" data-ends="read sqlw" d="M370 467C370 515 176 515 176 563" marker-end="url(#d-raoFTXM)"/><path class="edge" data-ends="read obj" d="M400 467C400 516 414 516 414 565" marker-end="url(#d-raoFTXM)"/><path class="edge" data-ends="cdn obj" d="M530 135C650 300 640 600 457 620" marker-end="url(#d-raoFTXM)"/><g class="box user" data-id="client"><rect x="165" y="9" width="130" height="50" rx="6"/><text x="230" y="40.6" font-size="19" text-anchor="middle"><tspan x="230">Client</tspan></text></g><a class="box net" data-id="dns" href="../domain-name-system/"><rect x="422" y="9" width="116" height="50" rx="6"/><text x="480" y="40.6" font-size="19" text-anchor="middle"><tspan x="480">DNS</tspan></text></a><a class="box net" data-id="cdn" href="../content-delivery-network/"><rect x="422" y="85" width="116" height="50" rx="6"/><text x="480" y="116.7" font-size="19" text-anchor="middle"><tspan x="480">CDN</tspan></text></a><a class="box net" data-id="lb" href="../load-balancer/"><rect x="182.5" y="156" width="165" height="58" rx="6"/><rect x="177.5" y="151" width="165" height="58" rx="6"/><text x="260" y="186.7" font-size="19" text-anchor="middle"><tspan x="260">Load Balancer</tspan></text></a><a class="box app" data-id="web" href="../reverse-proxy-web-server/"><rect x="182.5" y="276" width="165" height="58" rx="6"/><rect x="177.5" y="271" width="165" height="58" rx="6"/><text x="260" y="306.6" font-size="19" text-anchor="middle"><tspan x="260">Web Server</tspan></text></a><a class="box app" data-id="write" href="../application-layer/"><rect x="77" y="404" width="116" height="62" rx="6"/><rect x="72" y="399" width="116" height="62" rx="6"/><text x="130" y="436.6" font-size="19" text-anchor="middle"><tspan x="130">Write API</tspan></text></a><a class="box app" data-id="read" href="../application-layer/"><rect x="339" y="404" width="112" height="62" rx="6"/><rect x="334" y="399" width="112" height="62" rx="6"/><text x="390" y="436.6" font-size="19" text-anchor="middle"><tspan x="390">Read API</tspan></text></a><a class="box db" data-id="sqlw" href="../database/#master-slave-replication"><path d="M111 583a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path d="M106 578a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path class="lid" d="M106 578a54 12 0 0 0 108 0"/><text x="160" y="604.8" font-size="16" text-anchor="middle"><tspan x="160">SQL</tspan><tspan x="160" dy="19.2">Write</tspan><tspan x="160" dy="19.2">Master-</tspan><tspan x="160" dy="19.2">Slave</tspan></text></a><g class="box db" data-id="obj"><path d="M348 580a52 12 0 0 1 104 0v80a52 12 0 0 1 -104 0z"/><path class="lid" d="M348 580a52 12 0 0 0 104 0"/><text x="400" y="623.3" font-size="19" text-anchor="middle"><tspan x="400">Object</tspan><tspan x="400" dy="22.8">Store</tspan></text></g></svg>

#### Assumptions

Our **Benchmarks/Load Tests** and **Profiling** show that our single **Web Server** bottlenecks during peak hours, resulting in slow responses and in some cases, downtime.  As the service matures, we'd also like to move towards higher availability and redundancy.

#### Goals

* The following goals attempt to address the scaling issues with the **Web Server**
    * Based on the **Benchmarks/Load Tests** and **Profiling**, you might only need to implement one or two of these techniques
* Use [**Horizontal Scaling**](../load-balancer/#horizontal-scaling) to handle increasing loads and to address single points of failure
    * Add a [**Load Balancer**](../load-balancer/) such as Amazon's ELB or HAProxy
        * ELB is highly available
        * If you are configuring your own **Load Balancer**, setting up multiple servers in [active-active](../availability-patterns/#active-active) or [active-passive](../availability-patterns/#active-passive) in multiple availability zones will improve availability
        * Terminate SSL on the **Load Balancer** to reduce computational load on backend servers and to simplify certificate administration
    * Use multiple **Web Servers** spread out over multiple availability zones
    * Use multiple **MySQL** instances in [**Master-Slave Failover**](../database/#master-slave-replication) mode across multiple availability zones to improve redundancy
* Separate out the **Web Servers** from the [**Application Servers**](../application-layer/)
    * Scale and configure both layers independently
    * **Web Servers** can run as a [**Reverse Proxy**](../reverse-proxy-web-server/)
    * For example, you can add **Application Servers** handling **Read APIs** while others handle **Write APIs**
* Move static (and some dynamic) content to a [**Content Delivery Network (CDN)**](../content-delivery-network/) such as CloudFront to reduce load and latency

*Trade-offs, alternatives, and additional details:*

* See the linked content above for details

### Users+++

<svg class="diagram" data-original="OZCxJr0.png" viewBox="0 0 660 795" role="group" aria-label="Client connects to DNS, CDN and Load Balancer; Load Balancer to Web Server; Web Server to Write API and Read API; Write API to SQL Write Master-Slave and Object Store; Read API to Memory Cache and SQL Read Replicas; CDN to Object Store."><defs><marker id="d-OZCxJr0" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="client dns" d="M296 34H419" marker-end="url(#d-OZCxJr0)"/><path class="edge" data-ends="client cdn" d="M295 46C340 100 380 110 418 110" marker-end="url(#d-OZCxJr0)"/><path class="edge" data-ends="client lb" d="M230 60C230 104 260 104 260 148" marker-end="url(#d-OZCxJr0)"/><path class="edge" data-ends="lb web" d="M260 220V268" marker-end="url(#d-OZCxJr0)"/><path class="edge" data-ends="web write" d="M230 340C230 368 130 368 130 396" marker-end="url(#d-OZCxJr0)"/><path class="edge" data-ends="web read" d="M290 340C290 368 390 368 390 396" marker-end="url(#d-OZCxJr0)"/><path class="edge" data-ends="write sqlw" d="M120 472C120 567.5 105 567.5 105 663" marker-end="url(#d-OZCxJr0)"/><path class="edge" data-ends="write obj" d="M165 474C420 500 480 580 460 665" marker-end="url(#d-OZCxJr0)"/><path class="edge" data-ends="read cache" d="M375 474C360 510 300 500 275 529" marker-end="url(#d-OZCxJr0)"/><path class="edge" data-ends="read sqlr" d="M390 474C405 590 340 630 290 662" marker-end="url(#d-OZCxJr0)"/><path class="edge" data-ends="cdn obj" d="M530 135C690 300 690 700 517 720" marker-end="url(#d-OZCxJr0)"/><path class="edge dash" data-ends="sqlw sqlr" d="M165 720H223"/><g class="box user" data-id="client"><rect x="165" y="9" width="130" height="50" rx="6"/><text x="230" y="40.6" font-size="19" text-anchor="middle"><tspan x="230">Client</tspan></text></g><a class="box net" data-id="dns" href="../domain-name-system/"><rect x="422" y="9" width="116" height="50" rx="6"/><text x="480" y="40.6" font-size="19" text-anchor="middle"><tspan x="480">DNS</tspan></text></a><a class="box net" data-id="cdn" href="../content-delivery-network/"><rect x="422" y="85" width="116" height="50" rx="6"/><text x="480" y="116.7" font-size="19" text-anchor="middle"><tspan x="480">CDN</tspan></text></a><a class="box net" data-id="lb" href="../load-balancer/"><rect x="187.5" y="161" width="165" height="58" rx="6"/><rect x="182.5" y="156" width="165" height="58" rx="6"/><rect x="177.5" y="151" width="165" height="58" rx="6"/><text x="260" y="186.7" font-size="19" text-anchor="middle"><tspan x="260">Load Balancer</tspan></text></a><a class="box app" data-id="web" href="../reverse-proxy-web-server/"><rect x="187.5" y="281" width="165" height="58" rx="6"/><rect x="182.5" y="276" width="165" height="58" rx="6"/><rect x="177.5" y="271" width="165" height="58" rx="6"/><text x="260" y="306.6" font-size="19" text-anchor="middle"><tspan x="260">Web Server</tspan></text></a><a class="box app" data-id="write" href="../application-layer/"><rect x="82" y="409" width="116" height="62" rx="6"/><rect x="77" y="404" width="116" height="62" rx="6"/><rect x="72" y="399" width="116" height="62" rx="6"/><text x="130" y="436.6" font-size="19" text-anchor="middle"><tspan x="130">Write API</tspan></text></a><a class="box app" data-id="read" href="../application-layer/"><rect x="344" y="409" width="112" height="62" rx="6"/><rect x="339" y="404" width="112" height="62" rx="6"/><rect x="334" y="399" width="112" height="62" rx="6"/><text x="390" y="436.6" font-size="19" text-anchor="middle"><tspan x="390">Read API</tspan></text></a><a class="box cache" data-id="cache" href="../cache/"><rect x="216" y="543" width="108" height="64" rx="6"/><rect x="211" y="538" width="108" height="64" rx="6"/><rect x="206" y="533" width="108" height="64" rx="6"/><text x="260" y="560.3" font-size="19" text-anchor="middle"><tspan x="260">Memory</tspan><tspan x="260" dy="22.8">Cache</tspan></text></a><a class="box db" data-id="sqlw" href="../database/#master-slave-replication"><path d="M56 683a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path d="M51 678a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path class="lid" d="M51 678a54 12 0 0 0 108 0"/><text x="105" y="704.8" font-size="16" text-anchor="middle"><tspan x="105">SQL</tspan><tspan x="105" dy="19.2">Write</tspan><tspan x="105" dy="19.2">Master-</tspan><tspan x="105" dy="19.2">Slave</tspan></text></a><a class="box db" data-id="sqlr" href="../database/#master-slave-replication"><path d="M236 688a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path d="M231 683a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path d="M226 678a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path class="lid" d="M226 678a54 12 0 0 0 108 0"/><text x="280" y="711.9" font-size="19" text-anchor="middle"><tspan x="280">SQL</tspan><tspan x="280" dy="22.8">Read</tspan><tspan x="280" dy="22.8">Replicas</tspan></text></a><g class="box db" data-id="obj"><path d="M408 680a52 12 0 0 1 104 0v80a52 12 0 0 1 -104 0z"/><path class="lid" d="M408 680a52 12 0 0 0 104 0"/><text x="460" y="723.3" font-size="19" text-anchor="middle"><tspan x="460">Object</tspan><tspan x="460" dy="22.8">Store</tspan></text></g></svg>

**Note:** **Internal Load Balancers** not shown to reduce clutter

#### Assumptions

Our **Benchmarks/Load Tests** and **Profiling** show that we are read-heavy (100:1 with writes) and our database is suffering from poor performance from the high read requests.

#### Goals

* The following goals attempt to address the scaling issues with the **MySQL Database**
    * Based on the **Benchmarks/Load Tests** and **Profiling**, you might only need to implement one or two of these techniques
* Move the following data to a [**Memory Cache**](../cache/) such as Elasticache to reduce load and latency:
    * Frequently accessed content from **MySQL**
        * First, try to configure the **MySQL Database** cache to see if that is sufficient to relieve the bottleneck before implementing a **Memory Cache**
    * Session data from the **Web Servers**
        * The **Web Servers** become stateless, allowing for **Autoscaling**
    * Reading 1 MB sequentially from memory takes about 250 microseconds, while reading from SSD takes 4x and from disk takes 80x longer.<sup><a href="../appendix/#latency-numbers-every-programmer-should-know">1</a></sup>
* Add [**MySQL Read Replicas**](../database/#master-slave-replication) to reduce load on the write master
* Add more **Web Servers** and **Application Servers** to improve responsiveness

*Trade-offs, alternatives, and additional details:*

* See the linked content above for details

#### Add MySQL read replicas

* In addition to adding and scaling a **Memory Cache**, **MySQL Read Replicas** can also help relieve load on the **MySQL Write Master**
* Add logic to **Web Server** to separate out writes and reads
* Add **Load Balancers** in front of **MySQL Read Replicas** (not pictured to reduce clutter)
* Most services are read-heavy vs write-heavy

*Trade-offs, alternatives, and additional details:*

* See the [Relational database management system (RDBMS)](../database/#relational-database-management-system-rdbms) section

### Users++++

<svg class="diagram" data-original="3X8nmdL.png" viewBox="0 0 680 830" role="group" aria-label="Client connects to DNS, CDN and Load Balancer; Load Balancer to Web Server; Web Server to Write API and Read API; Write API to SQL Write Master-Slave and Object Store; Read API to Memory Cache and SQL Read Replicas; CDN to Object Store. Web Server, Write API and Read API each autoscale."><defs><marker id="d-3X8nmdL" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><rect class="group" x="150" y="246" width="230" height="122" rx="8"/><text class="small" x="162" y="268" font-size="18">Autoscale</text><rect class="group" x="20" y="396" width="230" height="122" rx="8"/><text class="small" x="32" y="418" font-size="18">Autoscale</text><rect class="group" x="280" y="396" width="230" height="122" rx="8"/><text class="small" x="292" y="418" font-size="18">Autoscale</text><path class="edge" data-ends="client dns" d="M296 34H419" marker-end="url(#d-3X8nmdL)"/><path class="edge" data-ends="client cdn" d="M295 46C340 100 380 110 418 110" marker-end="url(#d-3X8nmdL)"/><path class="edge" data-ends="client lb" d="M230 60C230 99 260 99 260 138" marker-end="url(#d-3X8nmdL)"/><path class="edge" data-ends="lb web" d="M260 210V284" marker-end="url(#d-3X8nmdL)"/><path class="edge" data-ends="web write" d="M230 356C230 394 135 394 135 432" marker-end="url(#d-3X8nmdL)"/><path class="edge" data-ends="web read" d="M290 356C290 394 395 394 395 432" marker-end="url(#d-3X8nmdL)"/><path class="edge" data-ends="write sqlw" d="M125 508C125 603 105 603 105 698" marker-end="url(#d-3X8nmdL)"/><path class="edge" data-ends="write obj" d="M165 510C420 540 480 620 460 700" marker-end="url(#d-3X8nmdL)"/><path class="edge" data-ends="read cache" d="M375 510C360 550 300 535 275 569" marker-end="url(#d-3X8nmdL)"/><path class="edge" data-ends="read sqlr" d="M392 510C405 630 340 660 290 697" marker-end="url(#d-3X8nmdL)"/><path class="edge" data-ends="cdn obj" d="M530 135C710 320 710 735 517 755" marker-end="url(#d-3X8nmdL)"/><path class="edge dash" data-ends="sqlw sqlr" d="M165 755H223"/><g class="box user" data-id="client"><rect x="165" y="9" width="130" height="50" rx="6"/><text x="230" y="40.6" font-size="19" text-anchor="middle"><tspan x="230">Client</tspan></text></g><a class="box net" data-id="dns" href="../domain-name-system/"><rect x="422" y="9" width="116" height="50" rx="6"/><text x="480" y="40.6" font-size="19" text-anchor="middle"><tspan x="480">DNS</tspan></text></a><a class="box net" data-id="cdn" href="../content-delivery-network/"><rect x="422" y="85" width="116" height="50" rx="6"/><text x="480" y="116.7" font-size="19" text-anchor="middle"><tspan x="480">CDN</tspan></text></a><a class="box net" data-id="lb" href="../load-balancer/"><rect x="187.5" y="151" width="165" height="58" rx="6"/><rect x="182.5" y="146" width="165" height="58" rx="6"/><rect x="177.5" y="141" width="165" height="58" rx="6"/><text x="260" y="176.7" font-size="19" text-anchor="middle"><tspan x="260">Load Balancer</tspan></text></a><a class="box app" data-id="web" href="../reverse-proxy-web-server/"><rect x="187.5" y="297" width="165" height="58" rx="6"/><rect x="182.5" y="292" width="165" height="58" rx="6"/><rect x="177.5" y="287" width="165" height="58" rx="6"/><text x="260" y="322.6" font-size="19" text-anchor="middle"><tspan x="260">Web Server</tspan></text></a><a class="box app" data-id="write" href="../application-layer/"><rect x="87" y="445" width="116" height="62" rx="6"/><rect x="82" y="440" width="116" height="62" rx="6"/><rect x="77" y="435" width="116" height="62" rx="6"/><text x="135" y="472.6" font-size="19" text-anchor="middle"><tspan x="135">Write API</tspan></text></a><a class="box app" data-id="read" href="../application-layer/"><rect x="349" y="445" width="112" height="62" rx="6"/><rect x="344" y="440" width="112" height="62" rx="6"/><rect x="339" y="435" width="112" height="62" rx="6"/><text x="395" y="472.6" font-size="19" text-anchor="middle"><tspan x="395">Read API</tspan></text></a><a class="box cache" data-id="cache" href="../cache/"><rect x="216" y="583" width="108" height="64" rx="6"/><rect x="211" y="578" width="108" height="64" rx="6"/><rect x="206" y="573" width="108" height="64" rx="6"/><text x="260" y="600.3" font-size="19" text-anchor="middle"><tspan x="260">Memory</tspan><tspan x="260" dy="22.8">Cache</tspan></text></a><a class="box db" data-id="sqlw" href="../database/#master-slave-replication"><path d="M56 718a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path d="M51 713a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path class="lid" d="M51 713a54 12 0 0 0 108 0"/><text x="105" y="739.8" font-size="16" text-anchor="middle"><tspan x="105">SQL</tspan><tspan x="105" dy="19.2">Write</tspan><tspan x="105" dy="19.2">Master-</tspan><tspan x="105" dy="19.2">Slave</tspan></text></a><a class="box db" data-id="sqlr" href="../database/#master-slave-replication"><path d="M236 723a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path d="M231 718a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path d="M226 713a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path class="lid" d="M226 713a54 12 0 0 0 108 0"/><text x="280" y="746.9" font-size="19" text-anchor="middle"><tspan x="280">SQL</tspan><tspan x="280" dy="22.8">Read</tspan><tspan x="280" dy="22.8">Replicas</tspan></text></a><g class="box db" data-id="obj"><path d="M408 715a52 12 0 0 1 104 0v80a52 12 0 0 1 -104 0z"/><path class="lid" d="M408 715a52 12 0 0 0 104 0"/><text x="460" y="758.3" font-size="19" text-anchor="middle"><tspan x="460">Object</tspan><tspan x="460" dy="22.8">Store</tspan></text></g></svg>

#### Assumptions

Our **Benchmarks/Load Tests** and **Profiling** show that our traffic spikes during regular business hours in the U.S. and drop significantly when users leave the office.  We think we can cut costs by automatically spinning up and down servers based on actual load.  We're a small shop so we'd like to automate as much of the DevOps as possible for **Autoscaling** and for the general operations.

#### Goals

* Add **Autoscaling** to provision capacity as needed
    * Keep up with traffic spikes
    * Reduce costs by powering down unused instances
* Automate DevOps
    * Chef, Puppet, Ansible, etc
* Continue monitoring metrics to address bottlenecks
    * **Host level** - Review a single EC2 instance
    * **Aggregate level** - Review load balancer stats
    * **Log analysis** - CloudWatch, CloudTrail, Loggly, Splunk, Sumo
    * **External site performance** - Pingdom or New Relic
    * **Handle notifications and incidents** - PagerDuty
    * **Error Reporting** - Sentry

#### Add autoscaling

* Consider a managed service such as AWS **Autoscaling**
    * Create one group for each **Web Server** and one for each **Application Server** type, place each group in multiple availability zones
    * Set a min and max number of instances
    * Trigger to scale up and down through CloudWatch
        * Simple time of day metric for predictable loads or
        * Metrics over a time period:
            * CPU load
            * Latency
            * Network traffic
            * Custom metric
    * Disadvantages
        * Autoscaling can introduce complexity
        * It could take some time before a system appropriately scales up to meet increased demand, or to scale down when demand drops

### Users+++++

<svg class="diagram" data-original="jj3A5N8.png" viewBox="0 0 700 1000" role="group" aria-label="Architecture overview. Client connects to DNS, CDN and Load Balancer; Load Balancer to Web Server; Web Server to Write API Async, Write API and Read API; Write API Async to Queue to Worker Service; Worker Service to NoSQL and Object Store; Write API to SQL Write Master-Slave and Object Store; Read API to Memory Cache and SQL Read Replicas; CDN to Object Store. SQL can be split by sharding or federation."><defs><marker id="d-jj3A5N8" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><rect class="group" x="178" y="626" width="292" height="130" rx="8"/><rect class="group" x="30" y="840" width="305" height="150" rx="8"/><a href="../database/#sharding"><text class="small" x="42" y="862" font-size="18">Sharding</text></a><rect class="group" x="345" y="840" width="305" height="150" rx="8"/><a href="../database/#federation"><text class="small" x="357" y="862" font-size="18">Federation</text></a><path class="edge" data-ends="client dns" d="M385 34H528" marker-end="url(#d-jj3A5N8)"/><path class="edge" data-ends="client cdn" d="M385 46C440 100 480 110 528 110" marker-end="url(#d-jj3A5N8)"/><path class="edge" data-ends="client lb" d="M320 59V147" marker-end="url(#d-jj3A5N8)"/><path class="edge" data-ends="lb web" d="M320 222V267" marker-end="url(#d-jj3A5N8)"/><path class="edge" data-ends="web async" d="M320 342V394" marker-end="url(#d-jj3A5N8)"/><path class="edge" data-ends="web write" d="M360 342C420 352 448 366 448 394" marker-end="url(#d-jj3A5N8)"/><path class="edge" data-ends="web read" d="M416 312C530 320 584 350 584 394" marker-end="url(#d-jj3A5N8)"/><path class="edge" data-ends="async queue" d="M264 430H258" marker-end="url(#d-jj3A5N8)"/><path class="edge" data-ends="queue worker" d="M142 430H134" marker-end="url(#d-jj3A5N8)"/><path class="edge" data-ends="worker nosql" d="M64 475V634" marker-end="url(#d-jj3A5N8)"/><path class="edge" data-ends="worker obj" d="M96 475C140 640 130 800 360 800C520 800 584 800 584 747" marker-end="url(#d-jj3A5N8)"/><path class="edge" data-ends="write sqlw" d="M430 475C410 560 270 560 250 632" marker-end="url(#d-jj3A5N8)"/><path class="edge" data-ends="write obj" d="M462 475C462 620 520 636 562 640" marker-end="url(#d-jj3A5N8)"/><path class="edge" data-ends="read cache" d="M592 475V514" marker-end="url(#d-jj3A5N8)"/><path class="edge" data-ends="read sqlr" d="M545 475C500 560 410 560 394 632" marker-end="url(#d-jj3A5N8)"/><path class="edge" data-ends="cdn obj" d="M648 110C715 200 715 600 640 690" marker-end="url(#d-jj3A5N8)"/><path class="edge dash" data-ends="sqlw sqlr" d="M316 690H338"/><path class="edge dash" data-ends="sqlw s2" d="M324 756L340 840"/><g class="box user" data-id="client"><rect x="255" y="9" width="130" height="50" rx="6"/><text x="320" y="40.6" font-size="19" text-anchor="middle"><tspan x="320">Client</tspan></text></g><a class="box net" data-id="dns" href="../domain-name-system/"><rect x="532" y="9" width="116" height="50" rx="6"/><text x="590" y="40.6" font-size="19" text-anchor="middle"><tspan x="590">DNS</tspan></text></a><a class="box net" data-id="cdn" href="../content-delivery-network/"><rect x="532" y="85" width="116" height="50" rx="6"/><text x="590" y="116.7" font-size="19" text-anchor="middle"><tspan x="590">CDN</tspan></text></a><a class="box net" data-id="lb" href="../load-balancer/"><rect x="247.5" y="161" width="165" height="58" rx="6"/><rect x="242.5" y="156" width="165" height="58" rx="6"/><rect x="237.5" y="151" width="165" height="58" rx="6"/><text x="320" y="186.7" font-size="19" text-anchor="middle"><tspan x="320">Load Balancer</tspan></text></a><a class="box app" data-id="web" href="../reverse-proxy-web-server/"><rect x="247.5" y="281" width="165" height="58" rx="6"/><rect x="242.5" y="276" width="165" height="58" rx="6"/><rect x="237.5" y="271" width="165" height="58" rx="6"/><text x="320" y="306.6" font-size="19" text-anchor="middle"><tspan x="320">Web Server</tspan></text></a><a class="box app" data-id="worker" href="../asynchronism/#task-queues"><rect x="20" y="408" width="108" height="64" rx="6"/><rect x="15" y="403" width="108" height="64" rx="6"/><rect x="10" y="398" width="108" height="64" rx="6"/><text x="64" y="425.3" font-size="19" text-anchor="middle"><tspan x="64">Worker</tspan><tspan x="64" dy="22.8">Service</tspan></text></a><a class="box net" data-id="queue" href="../asynchronism/#message-queues"><rect x="152" y="411" width="100" height="58" rx="6"/><rect x="147" y="406" width="100" height="58" rx="6"/><rect x="142" y="401" width="100" height="58" rx="6"/><text x="192" y="436.6" font-size="19" text-anchor="middle"><tspan x="192">Queue</tspan></text></a><a class="box app" data-id="async" href="../application-layer/"><rect x="274" y="408" width="112" height="64" rx="6"/><rect x="269" y="403" width="112" height="64" rx="6"/><rect x="264" y="398" width="112" height="64" rx="6"/><text x="320" y="425.3" font-size="19" text-anchor="middle"><tspan x="320">Write API</tspan><tspan x="320" dy="22.8">Async</tspan></text></a><a class="box app" data-id="write" href="../application-layer/"><rect x="402" y="408" width="112" height="64" rx="6"/><rect x="397" y="403" width="112" height="64" rx="6"/><rect x="392" y="398" width="112" height="64" rx="6"/><text x="448" y="436.6" font-size="19" text-anchor="middle"><tspan x="448">Write API</tspan></text></a><a class="box app" data-id="read" href="../application-layer/"><rect x="538" y="408" width="112" height="64" rx="6"/><rect x="533" y="403" width="112" height="64" rx="6"/><rect x="528" y="398" width="112" height="64" rx="6"/><text x="584" y="436.6" font-size="19" text-anchor="middle"><tspan x="584">Read API</tspan></text></a><a class="box cache" data-id="cache" href="../cache/"><rect x="548" y="528" width="108" height="64" rx="6"/><rect x="543" y="523" width="108" height="64" rx="6"/><rect x="538" y="518" width="108" height="64" rx="6"/><text x="592" y="545.3" font-size="19" text-anchor="middle"><tspan x="592">Memory</tspan><tspan x="592" dy="22.8">Cache</tspan></text></a><a class="box db" data-id="nosql" href="../database/#nosql"><path d="M12 650a52 12 0 0 1 104 0v80a52 12 0 0 1 -104 0z"/><path class="lid" d="M12 650a52 12 0 0 0 104 0"/><text x="64" y="704.6" font-size="19" text-anchor="middle"><tspan x="64">NoSQL</tspan></text></a><a class="box db" data-id="sqlw" href="../database/#master-slave-replication"><path d="M201 653a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path d="M196 648a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path class="lid" d="M196 648a54 12 0 0 0 108 0"/><text x="250" y="674.8" font-size="16" text-anchor="middle"><tspan x="250">SQL</tspan><tspan x="250" dy="19.2">Write</tspan><tspan x="250" dy="19.2">Master-</tspan><tspan x="250" dy="19.2">Slave</tspan></text></a><a class="box db" data-id="sqlr" href="../database/#master-slave-replication"><path d="M348 658a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path d="M343 653a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path d="M338 648a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path class="lid" d="M338 648a54 12 0 0 0 108 0"/><text x="392" y="681.9" font-size="19" text-anchor="middle"><tspan x="392">SQL</tspan><tspan x="392" dy="22.8">Read</tspan><tspan x="392" dy="22.8">Replicas</tspan></text></a><g class="box db" data-id="obj"><path d="M532 650a52 12 0 0 1 104 0v80a52 12 0 0 1 -104 0z"/><path class="lid" d="M532 650a52 12 0 0 0 104 0"/><text x="584" y="693.3" font-size="19" text-anchor="middle"><tspan x="584">Object</tspan><tspan x="584" dy="22.8">Store</tspan></text></g><a class="box db" data-id="s1" href="../database/#sharding"><path d="M50 879a58 12 0 0 1 116 0v86a58 12 0 0 1 -116 0z"/><path class="lid" d="M50 879a58 12 0 0 0 116 0"/><text x="108" y="913.9" font-size="19" text-anchor="middle"><tspan x="108">Customers</tspan><tspan x="108" dy="22.8">A-M</tspan><tspan x="108" dy="22.8">SQL</tspan></text></a><a class="box db" data-id="s2" href="../database/#sharding"><path d="M199 879a58 12 0 0 1 116 0v86a58 12 0 0 1 -116 0z"/><path class="lid" d="M199 879a58 12 0 0 0 116 0"/><text x="257" y="913.9" font-size="19" text-anchor="middle"><tspan x="257">Customers</tspan><tspan x="257" dy="22.8">N-Z</tspan><tspan x="257" dy="22.8">SQL</tspan></text></a><a class="box db" data-id="f1" href="../database/#federation"><path d="M365 879a58 12 0 0 1 116 0v86a58 12 0 0 1 -116 0z"/><path class="lid" d="M365 879a58 12 0 0 0 116 0"/><text x="423" y="925.3" font-size="19" text-anchor="middle"><tspan x="423">Customers</tspan><tspan x="423" dy="22.8">SQL</tspan></text></a><a class="box db" data-id="f2" href="../database/#federation"><path d="M514 879a58 12 0 0 1 116 0v86a58 12 0 0 1 -116 0z"/><path class="lid" d="M514 879a58 12 0 0 0 116 0"/><text x="572" y="925.3" font-size="19" text-anchor="middle"><tspan x="572">Products</tspan><tspan x="572" dy="22.8">SQL</tspan></text></a></svg>

**Note:** **Autoscaling** groups not shown to reduce clutter

#### Assumptions

As the service continues to grow towards the figures outlined in the constraints, we iteratively run **Benchmarks/Load Tests** and **Profiling** to uncover and address new bottlenecks.

#### Goals

We'll continue to address scaling issues due to the problem's constraints:

* If our **MySQL Database** starts to grow too large, we might consider only storing a limited time period of data in the database, while storing the rest in a data warehouse such as Redshift <a class="extra" href="/system-design-interactive/more-topics/storing-millions-of-orders/">Read more: Storing millions of orders</a>
    * A data warehouse such as Redshift can comfortably handle the constraint of 1 TB of new content per month
* With 40,000 average read requests per second, read traffic for popular content can be addressed by scaling the **Memory Cache**, which is also useful for handling the unevenly distributed traffic and traffic spikes
    * The **SQL Read Replicas** might have trouble handling the cache misses, we'll probably need to employ additional SQL scaling patterns
* 400 average writes per second (with presumably significantly higher peaks) might be tough for a single **SQL Write Master-Slave**, also pointing to a need for additional scaling techniques

SQL scaling patterns include:

* [Federation](../database/#federation)
* [Sharding](../database/#sharding)
* [Denormalization](../database/#denormalization)
* [SQL Tuning](../database/#sql-tuning)

To further address the high read and write requests, we should also consider moving appropriate data to a [**NoSQL Database**](../database/#nosql) such as DynamoDB.

We can further separate out our [**Application Servers**](../application-layer/) to allow for independent scaling.  Batch processes or computations that do not need to be done in real-time can be done [**Asynchronously**](../asynchronism/) with **Queues** and **Workers**:

* For example, in a photo service, the photo upload and the thumbnail creation can be separated:
    * **Client** uploads photo
    * **Application Server** puts a job in a **Queue** such as SQS
    * The **Worker Service** on EC2 or Lambda pulls work off the **Queue** then:
        * Creates a thumbnail
        * Updates a **Database**
        * Stores the thumbnail in the **Object Store**

*Trade-offs, alternatives, and additional details:*

* See the linked content above for details

## Additional talking points

> Additional topics to dive into, depending on the problem scope and time remaining.

### SQL scaling patterns

* [Read replicas](../database/#master-slave-replication)
* [Federation](../database/#federation)
* [Sharding](../database/#sharding)
* [Denormalization](../database/#denormalization)
* [SQL Tuning](../database/#sql-tuning)

#### NoSQL

* [Key-value store](../database/#key-value-store)
* [Document store](../database/#document-store)
* [Wide column store](../database/#wide-column-store)
* [Graph database](../database/#graph-database)
* [SQL vs NoSQL](../database/#sql-or-nosql)

### Caching

* Where to cache
    * [Client caching](../cache/#client-caching)
    * [CDN caching](../cache/#cdn-caching)
    * [Web server caching](../cache/#web-server-caching)
    * [Database caching](../cache/#database-caching)
    * [Application caching](../cache/#application-caching)
* What to cache
    * [Caching at the database query level](../cache/#caching-at-the-database-query-level)
    * [Caching at the object level](../cache/#caching-at-the-object-level)
* When to update the cache
    * [Cache-aside](../cache/#cache-aside)
    * [Write-through](../cache/#write-through)
    * [Write-behind (write-back)](../cache/#write-behind-write-back)
    * [Refresh ahead](../cache/#refresh-ahead)

### Asynchronism and microservices

* [Message queues](../asynchronism/#message-queues)
* [Task queues](../asynchronism/#task-queues)
* [Back pressure](../asynchronism/#back-pressure)
* [Microservices](../application-layer/#microservices)

### Communications

* Discuss tradeoffs:
    * External communication with clients - [HTTP APIs following REST](../communication/#representational-state-transfer-rest)
    * Internal communications - [RPC](../communication/#remote-procedure-call-rpc)
* [Service discovery](../application-layer/#service-discovery)

### Security

Refer to the [security section](../security/).

### Latency numbers

See [Latency numbers every programmer should know](../appendix/#latency-numbers-every-programmer-should-know).

### Ongoing

* Continue benchmarking and monitoring your system to address bottlenecks as they come up
* Scaling is an iterative process
