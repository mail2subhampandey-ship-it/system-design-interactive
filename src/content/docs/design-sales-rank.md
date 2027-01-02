---
title: "Design Amazon's sales rank by category feature"
---

*Note: This document links directly to relevant areas found in the [system design topics](../index-of-system-design-topics/) to avoid duplication.  Refer to the linked content for general talking points, tradeoffs, and alternatives.*

## Step 1: Outline use cases and constraints

> Gather requirements and scope the problem.
> Ask questions to clarify use cases and constraints.
> Discuss assumptions.

Without an interviewer to address clarifying questions, we'll define some use cases and constraints.

### Use cases

#### We'll scope the problem to handle only the following use case

* **Service** calculates the past week's most popular products by category
* **User** views the past week's most popular products by category
* **Service** has high availability

#### Out of scope

* The general e-commerce site
    * Design components only for calculating sales rank

### Constraints and assumptions

#### State assumptions

* Traffic is not evenly distributed
* Items can be in multiple categories
* Items cannot change categories
* There are no subcategories ie `foo/bar/baz`
* Results must be updated hourly
    * More popular products might need to be updated more frequently
* 10 million products
* 1000 categories
* 1 billion transactions per month
* 100 billion read requests per month
* 100:1 read to write ratio

#### Calculate usage

**Clarify with your interviewer if you should run back-of-the-envelope usage calculations.**

* Size per transaction:
    * `created_at` - 5 bytes
    * `product_id` - 8 bytes
    * `category_id` - 4 bytes
    * `seller_id` - 8 bytes
    * `buyer_id` - 8 bytes
    * `quantity` - 4 bytes
    * `total_price` - 5 bytes
    * Total: ~40 bytes
* 40 GB of new transaction content per month
    * 40 bytes per transaction * 1 billion transactions per month
    * 1.44 TB of new transaction content in 3 years
    * Assume most are new transactions instead of updates to existing ones
* 400 transactions per second on average
* 40,000 read requests per second on average

Handy conversion guide:

* 2.5 million seconds per month
* 1 request per second = 2.5 million requests per month
* 40 requests per second = 100 million requests per month
* 400 requests per second = 1 billion requests per month

## Step 2: Create a high level design

> Outline a high level design with all important components.

<svg class="diagram" data-original="vwMa1Qu.png" viewBox="0 0 640 590" role="group" aria-label="High level design. Client connects to Web Server; Web Server to Sales API and Read API; Sales API to SQL and Object Store; Read API to SQL; Sales Rank Service to SQL and Object Store."><defs><marker id="d-vwMa1Qu" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="client web" d="M310 60V118" marker-end="url(#d-vwMa1Qu)"/><path class="edge" data-ends="web sales" d="M280 180C280 213 100 213 100 246" marker-end="url(#d-vwMa1Qu)"/><path class="edge" data-ends="web read" d="M310 180V246" marker-end="url(#d-vwMa1Qu)"/><path class="edge" data-ends="sales sql" d="M100 312C100 353.5 196 353.5 196 395" marker-end="url(#d-vwMa1Qu)"/><path class="edge" data-ends="sales obj" d="M126 312C126 353.5 406 353.5 406 395" marker-end="url(#d-vwMa1Qu)"/><path class="edge" data-ends="read sql" d="M310 312C310 353.5 224 353.5 224 395" marker-end="url(#d-vwMa1Qu)"/><path class="edge" data-ends="rank obj" d="M510 312C510 353.5 444 353.5 444 395" marker-end="url(#d-vwMa1Qu)"/><path class="edge" data-ends="rank sql" d="M552 312C620 600 340 600 216 506" marker-end="url(#d-vwMa1Qu)"/><g class="box user" data-id="client"><rect x="245" y="9" width="130" height="50" rx="6"/><text x="310" y="40.6" font-size="19" text-anchor="middle"><tspan x="310">Client</tspan></text></g><a class="box app" data-id="web" href="../reverse-proxy-web-server/"><rect x="227.5" y="121" width="165" height="58" rx="6"/><text x="310" y="156.7" font-size="19" text-anchor="middle"><tspan x="310">Web Server</tspan></text></a><a class="box app" data-id="sales" href="../application-layer/"><rect x="44" y="249" width="112" height="62" rx="6"/><text x="100" y="286.6" font-size="19" text-anchor="middle"><tspan x="100">Sales API</tspan></text></a><a class="box app" data-id="read" href="../application-layer/"><rect x="254" y="249" width="112" height="62" rx="6"/><text x="310" y="286.6" font-size="19" text-anchor="middle"><tspan x="310">Read API</tspan></text></a><a class="box app" data-id="rank" href="../application-layer/#microservices"><rect x="464" y="249" width="132" height="62" rx="6"/><text x="530" y="275.3" font-size="19" text-anchor="middle"><tspan x="530">Sales Rank</tspan><tspan x="530" dy="22.8">Service</tspan></text></a><a class="box db" data-id="sql" href="../database/#relational-database-management-system-rdbms"><path d="M156 410a54 12 0 0 1 108 0v80a54 12 0 0 1 -108 0z"/><path class="lid" d="M156 410a54 12 0 0 0 108 0"/><text x="210" y="464.6" font-size="19" text-anchor="middle"><tspan x="210">SQL</tspan></text></a><g class="box db" data-id="obj"><path d="M378 410a52 12 0 0 1 104 0v80a52 12 0 0 1 -104 0z"/><path class="lid" d="M378 410a52 12 0 0 0 104 0"/><text x="430" y="453.3" font-size="19" text-anchor="middle"><tspan x="430">Object</tspan><tspan x="430" dy="22.8">Store</tspan></text></g></svg>

## Step 3: Design core components

> Dive into details for each core component.

### Use case: Service calculates the past week's most popular products by category

We could store the raw **Sales API** server log files on a managed **Object Store** such as Amazon S3, rather than managing our own distributed file system.

**Clarify with your interviewer how much code you are expected to write**.

We'll assume this is a sample log entry, tab delimited:

```
timestamp   product_id  category_id    qty     total_price   seller_id    buyer_id
t1          product1    category1      2       20.00         1            1
t2          product1    category2      2       20.00         2            2
t2          product1    category2      1       10.00         2            3
t3          product2    category1      3        7.00         3            4
t4          product3    category2      7        2.00         4            5
t5          product4    category1      1        5.00         5            6
...
```

The **Sales Rank Service** could use **MapReduce**, using the **Sales API** server log files as input and writing the results to an aggregate table `sales_rank` in a **SQL Database**.  We should discuss the [use cases and tradeoffs between choosing SQL or NoSQL](../database/#sql-or-nosql).

We'll use a multi-step **MapReduce**: <a class="extra" href="/system-design-interactive/more-topics/mapreduce/">Read more: MapReduce</a>

* **Step 1** - Transform the data to `(category, product_id), sum(quantity)`
* **Step 2** - Perform a distributed sort

<div class="langs">
<div class="lang-tabs" role="group" aria-label="Programming language"><button type="button" data-lang="java" aria-pressed="true">Java</button><button type="button" data-lang="python" aria-pressed="false">Python (original)</button></div>

```java
// emit(key, value) does what yield does in the Python version
abstract class SalesRanker extends MapReduceJob {

    /** Return true if timestamp is within past week, false otherwise. */
    abstract boolean withinPastWeek(String timestamp);

    /**
     * Parse each log line, extract and transform relevant lines.
     *
     * Emit key value pairs of the form:
     *
     * (category1, product1), 2
     * (category2, product1), 2
     * (category2, product1), 1
     * (category1, product2), 3
     * (category2, product3), 7
     * (category1, product4), 1
     */
    void mapper(String line) {
        // timestamp, product_id, category_id, quantity, total_price, seller_id, buyer_id
        String[] fields = line.split("\t");
        String timestamp = fields[0];
        String productId = fields[1];
        String categoryId = fields[2];
        int quantity = Integer.parseInt(fields[3]);
        if (withinPastWeek(timestamp)) {
            emit(List.of(categoryId, productId), quantity);
        }
    }

    /**
     * Sum values for each key.
     *
     * (category1, product1), 2
     * (category2, product1), 3
     * (category1, product2), 3
     * (category2, product3), 7
     * (category1, product4), 1
     */
    void reducer(List<Object> key, List<Integer> values) {
        emit(key, values.stream().mapToInt(Integer::intValue).sum());
    }

    /**
     * Construct key to ensure proper sorting.
     *
     * Transform key and value to the form:
     *
     * (category1, 2), product1
     * (category2, 3), product1
     * (category1, 3), product2
     * (category2, 7), product3
     * (category1, 1), product4
     *
     * The shuffle/sort step of MapReduce will then do a
     * distributed sort on the keys, resulting in:
     *
     * (category1, 1), product4
     * (category1, 2), product1
     * (category1, 3), product2
     * (category2, 3), product1
     * (category2, 7), product3
     */
    void mapperSort(List<Object> key, int quantity) {
        Object categoryId = key.get(0);
        Object productId = key.get(1);
        emit(List.of(categoryId, quantity), productId);
    }

    void reducerIdentity(List<Object> key, Object value) {
        emit(key, value);
    }

    /** Run the map and reduce steps. */
    List<Step> steps() {
        return List.of(
                step(this::mapper, this::reducer),
                step(this::mapperSort, this::reducerIdentity));
    }
}
```

```python
class SalesRanker(MRJob):

    def within_past_week(self, timestamp):
        """Return True if timestamp is within past week, False otherwise."""
        ...

    def mapper(self, _ line):
        """Parse each log line, extract and transform relevant lines.

        Emit key value pairs of the form:

        (category1, product1), 2
        (category2, product1), 2
        (category2, product1), 1
        (category1, product2), 3
        (category2, product3), 7
        (category1, product4), 1
        """
        timestamp, product_id, category_id, quantity, total_price, seller_id, \
            buyer_id = line.split('\t')
        if self.within_past_week(timestamp):
            yield (category_id, product_id), quantity

    def reducer(self, key, value):
        """Sum values for each key.

        (category1, product1), 2
        (category2, product1), 3
        (category1, product2), 3
        (category2, product3), 7
        (category1, product4), 1
        """
        yield key, sum(values)

    def mapper_sort(self, key, value):
        """Construct key to ensure proper sorting.

        Transform key and value to the form:

        (category1, 2), product1
        (category2, 3), product1
        (category1, 3), product2
        (category2, 7), product3
        (category1, 1), product4

        The shuffle/sort step of MapReduce will then do a
        distributed sort on the keys, resulting in:

        (category1, 1), product4
        (category1, 2), product1
        (category1, 3), product2
        (category2, 3), product1
        (category2, 7), product3
        """
        category_id, product_id = key
        quantity = value
        yield (category_id, quantity), product_id

    def reducer_identity(self, key, value):
        yield key, value

    def steps(self):
        """Run the map and reduce steps."""
        return [
            self.mr(mapper=self.mapper,
                    reducer=self.reducer),
            self.mr(mapper=self.mapper_sort,
                    reducer=self.reducer_identity),
        ]
```

</div>



The result would be the following sorted list, which we could insert into the `sales_rank` table:

```
(category1, 1), product4
(category1, 2), product1
(category1, 3), product2
(category2, 3), product1
(category2, 7), product3
```

The `sales_rank` table could have the following structure:

```
id int NOT NULL AUTO_INCREMENT
category_id int NOT NULL
total_sold int NOT NULL
product_id int NOT NULL
PRIMARY KEY(id)
FOREIGN KEY(category_id) REFERENCES Categories(id)
FOREIGN KEY(product_id) REFERENCES Products(id)
```

We'll create an [index](../database/#use-good-indices) on `id `, `category_id`, and `product_id` to speed up lookups (log-time instead of scanning the entire table) and to keep the data in memory.  Reading 1 MB sequentially from memory takes about 250 microseconds, while reading from SSD takes 4x and from disk takes 80x longer.<sup><a href="../appendix/#latency-numbers-every-programmer-should-know">1</a></sup>

### Use case: User views the past week's most popular products by category

* The **Client** sends a request to the **Web Server**, running as a [reverse proxy](../reverse-proxy-web-server/)
* The **Web Server** forwards the request to the **Read API** server
* The **Read API** server reads from the **SQL Database** `sales_rank` table

We'll use a public [**REST API**](../communication/#representational-state-transfer-rest):

```
$ curl https://amazon.com/api/v1/popular?category_id=1234
```

Response:

```
{
    "id": "100",
    "category_id": "1234",
    "total_sold": "100000",
    "product_id": "50",
},
{
    "id": "53",
    "category_id": "1234",
    "total_sold": "90000",
    "product_id": "200",
},
{
    "id": "75",
    "category_id": "1234",
    "total_sold": "80000",
    "product_id": "3",
},
```

For internal communications, we could use [Remote Procedure Calls](../communication/#remote-procedure-call-rpc).

## Step 4: Scale the design

> Identify and address bottlenecks, given the constraints.

<svg class="diagram" data-original="MzExP06.png" viewBox="0 0 720 850" role="group" aria-label="Scaled design. Client connects to DNS, CDN and Load Balancer; Load Balancer to Web Server; Web Server to Sales API, Read API and Object Store; Sales API to SQL Write Master-Slave and Object Store; Read API to Memory Cache, SQL Read Replicas and Object Store; Sales Rank Service to Object Store and SQL Read Replicas; CDN to Object Store."><defs><marker id="d-MzExP06" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="client dns" d="M296 34H439" marker-end="url(#d-MzExP06)"/><path class="edge" data-ends="client cdn" d="M295 46C350 100 390 110 438 110" marker-end="url(#d-MzExP06)"/><path class="edge" data-ends="client lb" d="M230 60V148" marker-end="url(#d-MzExP06)"/><path class="edge" data-ends="lb web" d="M230 220V268" marker-end="url(#d-MzExP06)"/><path class="edge" data-ends="web sales" d="M200 340C200 368 115 368 115 396" marker-end="url(#d-MzExP06)"/><path class="edge" data-ends="web read" d="M260 340C260 368 335 368 335 396" marker-end="url(#d-MzExP06)"/><path class="edge" data-ends="sales sqlw" d="M107 472C107 565 101 565 101 658" marker-end="url(#d-MzExP06)"/><path class="edge" data-ends="web obj" d="M326 302C460 340 540 540 592 660" marker-end="url(#d-MzExP06)"/><path class="edge" data-ends="sales obj" d="M150 474C340 500 540 560 578 662" marker-end="url(#d-MzExP06)"/><path class="edge" data-ends="read cache" d="M320 474C305 505 270 500 242 529" marker-end="url(#d-MzExP06)"/><path class="edge" data-ends="read sqlr" d="M340 474C352 560 335 610 300 657" marker-end="url(#d-MzExP06)"/><path class="edge" data-ends="read obj" d="M368 474C460 520 560 570 585 661" marker-end="url(#d-MzExP06)"/><path class="edge" data-ends="cdn obj" d="M500 135C510 350 550 540 600 659" marker-end="url(#d-MzExP06)"/><path class="edge" data-ends="rank obj" d="M620 474V660" marker-end="url(#d-MzExP06)"/><path class="edge" data-ends="rank sqlr" d="M655 474C760 860 420 880 300 784" marker-end="url(#d-MzExP06)"/><path class="edge dash" data-ends="sqlw sqlr" d="M165 715H233"/><g class="box user" data-id="client"><rect x="165" y="9" width="130" height="50" rx="6"/><text x="230" y="40.6" font-size="19" text-anchor="middle"><tspan x="230">Client</tspan></text></g><a class="box net" data-id="dns" href="../domain-name-system/"><rect x="442" y="9" width="116" height="50" rx="6"/><text x="500" y="40.6" font-size="19" text-anchor="middle"><tspan x="500">DNS</tspan></text></a><a class="box net" data-id="cdn" href="../content-delivery-network/"><rect x="442" y="85" width="116" height="50" rx="6"/><text x="500" y="116.7" font-size="19" text-anchor="middle"><tspan x="500">CDN</tspan></text></a><a class="box net" data-id="lb" href="../load-balancer/"><rect x="157.5" y="161" width="165" height="58" rx="6"/><rect x="152.5" y="156" width="165" height="58" rx="6"/><rect x="147.5" y="151" width="165" height="58" rx="6"/><text x="230" y="186.7" font-size="19" text-anchor="middle"><tspan x="230">Load Balancer</tspan></text></a><a class="box app" data-id="web" href="../reverse-proxy-web-server/"><rect x="157.5" y="281" width="165" height="58" rx="6"/><rect x="152.5" y="276" width="165" height="58" rx="6"/><rect x="147.5" y="271" width="165" height="58" rx="6"/><text x="230" y="306.6" font-size="19" text-anchor="middle"><tspan x="230">Web Server</tspan></text></a><a class="box app" data-id="sales" href="../application-layer/"><rect x="69" y="409" width="112" height="62" rx="6"/><rect x="64" y="404" width="112" height="62" rx="6"/><rect x="59" y="399" width="112" height="62" rx="6"/><text x="115" y="436.6" font-size="19" text-anchor="middle"><tspan x="115">Sales API</tspan></text></a><a class="box app" data-id="read" href="../application-layer/"><rect x="289" y="409" width="112" height="62" rx="6"/><rect x="284" y="404" width="112" height="62" rx="6"/><rect x="279" y="399" width="112" height="62" rx="6"/><text x="335" y="436.6" font-size="19" text-anchor="middle"><tspan x="335">Read API</tspan></text></a><a class="box app" data-id="rank" href="../application-layer/#microservices"><rect x="569" y="409" width="132" height="62" rx="6"/><rect x="564" y="404" width="132" height="62" rx="6"/><rect x="559" y="399" width="132" height="62" rx="6"/><text x="625" y="425.3" font-size="19" text-anchor="middle"><tspan x="625">Sales Rank</tspan><tspan x="625" dy="22.8">Service</tspan></text></a><a class="box cache" data-id="cache" href="../cache/"><rect x="181" y="543" width="108" height="64" rx="6"/><rect x="176" y="538" width="108" height="64" rx="6"/><rect x="171" y="533" width="108" height="64" rx="6"/><text x="225" y="560.3" font-size="19" text-anchor="middle"><tspan x="225">Memory</tspan><tspan x="225" dy="22.8">Cache</tspan></text></a><a class="box db" data-id="sqlw" href="../database/#master-slave-replication"><path d="M56 678a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path d="M51 673a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path class="lid" d="M51 673a54 12 0 0 0 108 0"/><text x="105" y="699.8" font-size="16" text-anchor="middle"><tspan x="105">SQL</tspan><tspan x="105" dy="19.2">Write</tspan><tspan x="105" dy="19.2">Master-</tspan><tspan x="105" dy="19.2">Slave</tspan></text></a><a class="box db" data-id="sqlr" href="../database/#master-slave-replication"><path d="M246 683a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path d="M241 678a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path d="M236 673a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path class="lid" d="M236 673a54 12 0 0 0 108 0"/><text x="290" y="706.9" font-size="19" text-anchor="middle"><tspan x="290">SQL</tspan><tspan x="290" dy="22.8">Read</tspan><tspan x="290" dy="22.8">Replicas</tspan></text></a><g class="box db" data-id="obj"><path d="M548 675a52 12 0 0 1 104 0v80a52 12 0 0 1 -104 0z"/><path class="lid" d="M548 675a52 12 0 0 0 104 0"/><text x="600" y="718.3" font-size="19" text-anchor="middle"><tspan x="600">Object</tspan><tspan x="600" dy="22.8">Store</tspan></text></g></svg>

**Important: Do not simply jump right into the final design from the initial design!**

State you would 1) **Benchmark/Load Test**, 2) **Profile** for bottlenecks 3) address bottlenecks while evaluating alternatives and trade-offs, and 4) repeat.  See [Design a system that scales to millions of users on AWS](../design-scaling-aws/) as a sample on how to iteratively scale the initial design.

It's important to discuss what bottlenecks you might encounter with the initial design and how you might address each of them.  For example, what issues are addressed by adding a **Load Balancer** with multiple **Web Servers**?  **CDN**?  **Master-Slave Replicas**?  What are the alternatives and **Trade-Offs** for each?

We'll introduce some components to complete the design and to address scalability issues.  Internal load balancers are not shown to reduce clutter.

*To avoid repeating discussions*, refer to the following [system design topics](../index-of-system-design-topics/) for main talking points, tradeoffs, and alternatives:

* [DNS](../domain-name-system/)
* [CDN](../content-delivery-network/)
* [Load balancer](../load-balancer/)
* [Horizontal scaling](../load-balancer/#horizontal-scaling)
* [Web server (reverse proxy)](../reverse-proxy-web-server/)
* [API server (application layer)](../application-layer/)
* [Cache](../cache/)
* [Relational database management system (RDBMS)](../database/#relational-database-management-system-rdbms)
* [SQL write master-slave failover](../availability-patterns/#fail-over)
* [Master-slave replication](../database/#master-slave-replication)
* [Consistency patterns](../consistency-patterns/)
* [Availability patterns](../availability-patterns/)

The **Analytics Database** could use a data warehousing solution such as Amazon Redshift or Google BigQuery.

We might only want to store a limited time period of data in the database, while storing the rest in a data warehouse or in an **Object Store**.  An **Object Store** such as Amazon S3 can comfortably handle the constraint of 40 GB of new content per month.

To address the 40,000 *average* read requests per second (higher at peak), traffic for popular content (and their sales rank) should be handled by the **Memory Cache** instead of the database.  The **Memory Cache** is also useful for handling the unevenly distributed traffic and traffic spikes.  With the large volume of reads, the **SQL Read Replicas** might not be able to handle the cache misses.  We'll probably need to employ additional SQL scaling patterns.

400 *average* writes per second (higher at peak) might be tough for a single **SQL Write Master-Slave**, also pointing to a need for additional scaling techniques.

SQL scaling patterns include:

* [Federation](../database/#federation)
* [Sharding](../database/#sharding)
* [Denormalization](../database/#denormalization)
* [SQL Tuning](../database/#sql-tuning)

We should also consider moving some data to a **NoSQL Database**.

## Additional talking points

> Additional topics to dive into, depending on the problem scope and time remaining.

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
