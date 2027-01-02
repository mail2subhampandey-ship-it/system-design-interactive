---
title: "Design Pastebin.com (or Bit.ly)"
---

*Note: This document links directly to relevant areas found in the [system design topics](../index-of-system-design-topics/) to avoid duplication.  Refer to the linked content for general talking points, tradeoffs, and alternatives.*

**Design Bit.ly** - is a similar question, except pastebin requires storing the paste contents instead of the original unshortened url.

## Step 1: Outline use cases and constraints

> Gather requirements and scope the problem.
> Ask questions to clarify use cases and constraints.
> Discuss assumptions.

Without an interviewer to address clarifying questions, we'll define some use cases and constraints.

### Use cases

#### We'll scope the problem to handle only the following use cases

* **User** enters a block of text and gets a randomly generated link
    * Expiration
        * Default setting does not expire
        * Can optionally set a timed expiration
* **User** enters a paste's url and views the contents
* **User** is anonymous
* **Service** tracks analytics of pages
    * Monthly visit stats
* **Service** deletes expired pastes
* **Service** has high availability

#### Out of scope

* **User** registers for an account
    * **User** verifies email
* **User** logs into a registered account
    * **User** edits the document
* **User** can set visibility
* **User** can set the shortlink

### Constraints and assumptions

#### State assumptions

* Traffic is not evenly distributed
* Following a short link should be fast
* Pastes are text only
* Page view analytics do not need to be realtime
* 10 million users
* 10 million paste writes per month
* 100 million paste reads per month
* 10:1 read to write ratio

#### Calculate usage

**Clarify with your interviewer if you should run back-of-the-envelope usage calculations.**

* Size per paste
    * 1 KB content per paste
    * `shortlink` - 7 bytes
    * `expiration_length_in_minutes` - 4 bytes
    * `created_at` - 5 bytes
    * `paste_path` - 255 bytes
    * total = ~1.27 KB
* 12.7 GB of new paste content per month
    * 1.27 KB per paste * 10 million pastes per month
    * ~450 GB of new paste content in 3 years
    * 360 million shortlinks in 3 years
    * Assume most are new pastes instead of updates to existing ones
* 4 paste writes per second on average
* 40 read requests per second on average

Handy conversion guide:

* 2.5 million seconds per month
* 1 request per second = 2.5 million requests per month
* 40 requests per second = 100 million requests per month
* 400 requests per second = 1 billion requests per month

## Step 2: Create a high level design

> Outline a high level design with all important components.

<svg class="diagram" data-original="BKsBnmG.png" viewBox="0 0 640 580" role="group" aria-label="High level design. Client connects to Web Server; Web Server to Write API and Read API; Write API and Read API each to SQL and Object Store; Analytics to SQL and Object Store."><defs><marker id="d-BKsBnmG" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="client web" d="M205 59V117" marker-end="url(#d-BKsBnmG)"/><path class="edge" data-ends="web write" d="M180 180C130 195 100 210 100 245" marker-end="url(#d-BKsBnmG)"/><path class="edge" data-ends="web read" d="M230 180C280 195 310 210 310 245" marker-end="url(#d-BKsBnmG)"/><path class="edge" data-ends="write sql" d="M92 311V394" marker-end="url(#d-BKsBnmG)"/><path class="edge" data-ends="write obj" d="M130 311C150 360 250 350 290 397" marker-end="url(#d-BKsBnmG)"/><path class="edge" data-ends="read sql" d="M280 311C260 360 160 350 120 397" marker-end="url(#d-BKsBnmG)"/><path class="edge" data-ends="read obj" d="M318 311V394" marker-end="url(#d-BKsBnmG)"/><path class="edge" data-ends="stats obj" d="M530 311C520 410 460 450 368 450" marker-end="url(#d-BKsBnmG)"/><path class="edge" data-ends="stats sql" d="M550 311C580 600 250 580 104 506" marker-end="url(#d-BKsBnmG)"/><g class="box user" data-id="client"><rect x="140" y="9" width="130" height="50" rx="6"/><text x="205" y="40.6" font-size="19" text-anchor="middle"><tspan x="205">Client</tspan></text></g><a class="box app" data-id="web" href="../reverse-proxy-web-server/"><rect x="122.5" y="121" width="165" height="58" rx="6"/><text x="205" y="156.7" font-size="19" text-anchor="middle"><tspan x="205">Web Server</tspan></text></a><a class="box app" data-id="write" href="../application-layer/"><rect x="42" y="249" width="116" height="62" rx="6"/><text x="100" y="286.6" font-size="19" text-anchor="middle"><tspan x="100">Write API</tspan></text></a><a class="box app" data-id="read" href="../application-layer/"><rect x="252" y="249" width="116" height="62" rx="6"/><text x="310" y="286.6" font-size="19" text-anchor="middle"><tspan x="310">Read API</tspan></text></a><g class="box app" data-id="stats"><rect x="480" y="249" width="120" height="62" rx="6"/><text x="540" y="286.6" font-size="19" text-anchor="middle"><tspan x="540">Analytics</tspan></text></g><a class="box db" data-id="sql" href="../database/#relational-database-management-system-rdbms"><path d="M46 410a54 12 0 0 1 108 0v80a54 12 0 0 1 -108 0z"/><path class="lid" d="M46 410a54 12 0 0 0 108 0"/><text x="100" y="464.6" font-size="19" text-anchor="middle"><tspan x="100">SQL</tspan></text></a><g class="box db" data-id="obj"><path d="M256 410a54 12 0 0 1 108 0v80a54 12 0 0 1 -108 0z"/><path class="lid" d="M256 410a54 12 0 0 0 108 0"/><text x="310" y="453.3" font-size="19" text-anchor="middle"><tspan x="310">Object</tspan><tspan x="310" dy="22.8">Store</tspan></text></g></svg>

## Step 3: Design core components

> Dive into details for each core component.

### Use case: User enters a block of text and gets a randomly generated link

We could use a [relational database](../database/#relational-database-management-system-rdbms) as a large hash table, mapping the generated url to a file server and path containing the paste file.

Instead of managing a file server, we could use a managed **Object Store** such as Amazon S3 or a [NoSQL document store](../database/#document-store).

An alternative to a relational database acting as a large hash table, we could use a [NoSQL key-value store](../database/#key-value-store).  We should discuss the [tradeoffs between choosing SQL or NoSQL](../database/#sql-or-nosql).  The following discussion uses the relational database approach.

* The **Client** sends a create paste request to the **Web Server**, running as a [reverse proxy](../reverse-proxy-web-server/)
* The **Web Server** forwards the request to the **Write API** server
* The **Write API** server does the following:
    * Generates a unique url
        * Checks if the url is unique by looking at the **SQL Database** for a duplicate
        * If the url is not unique, it generates another url
        * If we supported a custom url, we could use the user-supplied (also check for a duplicate)
    * Saves to the **SQL Database** `pastes` table
    * Saves the paste data to the **Object Store**
    * Returns the url

**Clarify with your interviewer how much code you are expected to write**.

The `pastes` table could have the following structure:

```
shortlink char(7) NOT NULL
expiration_length_in_minutes int NOT NULL
created_at datetime NOT NULL
paste_path varchar(255) NOT NULL
PRIMARY KEY(shortlink)
```

Setting the primary key to be based on the `shortlink` column creates an [index](../database/#use-good-indices) that the database uses to enforce uniqueness. We'll create an additional index on `created_at` to speed up lookups (log-time instead of scanning the entire table) and to keep the data in memory.  Reading 1 MB sequentially from memory takes about 250 microseconds, while reading from SSD takes 4x and from disk takes 80x longer.<sup><a href="../appendix/#latency-numbers-every-programmer-should-know">1</a></sup>

To generate the unique url, we could:

* Take the [**MD5**](https://en.wikipedia.org/wiki/MD5) hash of the user's ip_address + timestamp
    * MD5 is a widely used hashing function that produces a 128-bit hash value
    * MD5 is uniformly distributed
    * Alternatively, we could also take the MD5 hash of randomly-generated data <a class="extra" href="/system-design-interactive/more-topics/unique-ids/">Read more: Unique IDs</a>
* [**Base 62**](https://www.kerstner.at/2012/07/shortening-strings-using-base-62-encoding/) encode the MD5 hash
    * Base 62 encodes to `[a-zA-Z0-9]` which works well for urls, eliminating the need for escaping special characters
    * There is only one hash result for the original input and Base 62 is deterministic (no randomness involved)
    * Base 64 is another popular encoding but provides issues for urls because of the additional `+` and `/` characters
    * The following [Base 62 pseudocode](http://stackoverflow.com/questions/742013/how-to-code-a-url-shortener) runs in O(k) time where k is the number of digits = 7:

<div class="langs">
<div class="lang-tabs" role="group" aria-label="Programming language"><button type="button" data-lang="java" aria-pressed="true">Java</button><button type="button" data-lang="python" aria-pressed="false">Python (original)</button></div>

```java
String baseEncode(BigInteger num) {
    StringBuilder digits = new StringBuilder();
    while (num.signum() > 0) {
        int remainder = num.mod(BASE).intValue();
        digits.append(ALPHABET.charAt(remainder));
        num = num.divide(BASE);
    }
    return digits.reverse().toString();
}
```

```python
def base_encode(num, base=62):
    digits = []
    while num > 0
      remainder = modulo(num, base)
      digits.push(remainder)
      num = divide(num, base)
    digits = digits.reverse
```

</div>



* Take the first 7 characters of the output, which results in 62^7 possible values and should be sufficient to handle our constraint of 360 million shortlinks in 3 years:

<div class="langs">
<div class="lang-tabs" role="group" aria-label="Programming language"><button type="button" data-lang="java" aria-pressed="true">Java</button><button type="button" data-lang="python" aria-pressed="false">Python (original)</button></div>

```java
String url = baseEncode(md5(ipAddress + timestamp)).substring(0, URL_LENGTH);
```

```python
url = base_encode(md5(ip_address+timestamp))[:URL_LENGTH]
```

</div>



We'll use a public [**REST API**](../communication/#representational-state-transfer-rest):

```
$ curl -X POST --data '{ "expiration_length_in_minutes": "60", \
    "paste_contents": "Hello World!" }' https://pastebin.com/api/v1/paste
```

Response:

```
{
    "shortlink": "foobar"
}
```

For internal communications, we could use [Remote Procedure Calls](../communication/#remote-procedure-call-rpc).

### Use case: User enters a paste's url and views the contents

* The **Client** sends a get paste request to the **Web Server**
* The **Web Server** forwards the request to the **Read API** server
* The **Read API** server does the following:
    * Checks the **SQL Database** for the generated url
        * If the url is in the **SQL Database**, fetch the paste contents from the **Object Store**
        * Else, return an error message for the user

REST API:

```
$ curl https://pastebin.com/api/v1/paste?shortlink=foobar
```

Response:

```
{
    "paste_contents": "Hello World"
    "created_at": "YYYY-MM-DD HH:MM:SS"
    "expiration_length_in_minutes": "60"
}
```

### Use case: Service tracks analytics of pages

Since realtime analytics are not a requirement, we could simply **MapReduce** the **Web Server** logs to generate hit counts. <a class="extra" href="/system-design-interactive/more-topics/mapreduce/">Read more: MapReduce</a>

**Clarify with your interviewer how much code you are expected to write**.

<div class="langs">
<div class="lang-tabs" role="group" aria-label="Programming language"><button type="button" data-lang="java" aria-pressed="true">Java</button><button type="button" data-lang="python" aria-pressed="false">Python (original)</button></div>

```java
abstract class HitCounts {

    /** Extract the generated url from the log line. */
    abstract String extractUrl(String line);

    /** Return the year and month portions of the timestamp. */
    abstract String extractYearMonth(String line);

    /**
     * Parse each log line, extract and transform relevant lines.
     *
     * Emit key value pairs of the form:
     *
     * (2016-01, url0), 1
     * (2016-01, url0), 1
     * (2016-01, url1), 1
     */
    Map.Entry<List<String>, Integer> mapper(String line) {
        String url = extractUrl(line);
        String period = extractYearMonth(line);
        return Map.entry(List.of(period, url), 1);
    }

    /**
     * Sum values for each key.
     *
     * (2016-01, url0), 2
     * (2016-01, url1), 1
     */
    Map.Entry<List<String>, Integer> reducer(List<String> key, List<Integer> values) {
        int sum = values.stream().mapToInt(Integer::intValue).sum();
        return Map.entry(key, sum);
    }
}
```

```python
class HitCounts(MRJob):

    def extract_url(self, line):
        """Extract the generated url from the log line."""
        ...

    def extract_year_month(self, line):
        """Return the year and month portions of the timestamp."""
        ...

    def mapper(self, _, line):
        """Parse each log line, extract and transform relevant lines.

        Emit key value pairs of the form:

        (2016-01, url0), 1
        (2016-01, url0), 1
        (2016-01, url1), 1
        """
        url = self.extract_url(line)
        period = self.extract_year_month(line)
        yield (period, url), 1

    def reducer(self, key, values):
        """Sum values for each key.

        (2016-01, url0), 2
        (2016-01, url1), 1
        """
        yield key, sum(values)
```

</div>



### Use case: Service deletes expired pastes

To delete expired pastes, we could just scan the **SQL Database** for all entries whose expiration timestamp are older than the current timestamp.  All expired entries would then be deleted (or  marked as expired) from the table.

## Step 4: Scale the design

> Identify and address bottlenecks, given the constraints.

<svg class="diagram" data-original="4edXG0T.png" viewBox="0 0 700 785" role="group" aria-label="Scaled design. Client connects to DNS, CDN and Load Balancer; Load Balancer to Web Server; Web Server to Write API and Read API; Write API to SQL Write Master-Slave and Object Store; Read API to Memory Cache, SQL Read Replicas and Object Store; Analytics to SQL Analytics and Object Store; CDN to Object Store."><defs><marker id="d-4edXG0T" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="client dns" d="M295 34H438" marker-end="url(#d-4edXG0T)"/><path class="edge" data-ends="client cdn" d="M295 46C350 100 390 110 438 110" marker-end="url(#d-4edXG0T)"/><path class="edge" data-ends="client lb" d="M230 59V147" marker-end="url(#d-4edXG0T)"/><path class="edge" data-ends="lb web" d="M230 222V267" marker-end="url(#d-4edXG0T)"/><path class="edge" data-ends="web write" d="M195 342C140 352 115 366 115 395" marker-end="url(#d-4edXG0T)"/><path class="edge" data-ends="web read" d="M265 342C320 352 335 366 335 395" marker-end="url(#d-4edXG0T)"/><path class="edge" data-ends="write sqlw" d="M105 474C90 560 92 610 101 657" marker-end="url(#d-4edXG0T)"/><path class="edge" data-ends="write obj" d="M150 474C340 500 560 560 596 660" marker-end="url(#d-4edXG0T)"/><path class="edge" data-ends="read cache" d="M320 474C305 505 270 500 242 529" marker-end="url(#d-4edXG0T)"/><path class="edge" data-ends="read sqlr" d="M340 474C352 560 335 610 300 657" marker-end="url(#d-4edXG0T)"/><path class="edge" data-ends="read obj" d="M368 474C460 520 575 570 608 657" marker-end="url(#d-4edXG0T)"/><path class="edge" data-ends="cdn obj" d="M500 135C500 350 530 560 617 655" marker-end="url(#d-4edXG0T)"/><path class="edge" data-ends="stats obj" d="M632 474V659" marker-end="url(#d-4edXG0T)"/><path class="edge" data-ends="stats sqla" d="M600 474C590 570 480 590 458 659" marker-end="url(#d-4edXG0T)"/><path class="edge dash" data-ends="sqlw sqlr" d="M165 715H234"/><g class="box user" data-id="client"><rect x="165" y="9" width="130" height="50" rx="6"/><text x="230" y="40.6" font-size="19" text-anchor="middle"><tspan x="230">Client</tspan></text></g><a class="box net" data-id="dns" href="../domain-name-system/"><rect x="442" y="9" width="116" height="50" rx="6"/><text x="500" y="40.6" font-size="19" text-anchor="middle"><tspan x="500">DNS</tspan></text></a><a class="box net" data-id="cdn" href="../content-delivery-network/"><rect x="442" y="85" width="116" height="50" rx="6"/><text x="500" y="116.7" font-size="19" text-anchor="middle"><tspan x="500">CDN</tspan></text></a><a class="box net" data-id="lb" href="../load-balancer/"><rect x="157.5" y="161" width="165" height="58" rx="6"/><rect x="152.5" y="156" width="165" height="58" rx="6"/><rect x="147.5" y="151" width="165" height="58" rx="6"/><text x="230" y="186.7" font-size="19" text-anchor="middle"><tspan x="230">Load Balancer</tspan></text></a><a class="box app" data-id="web" href="../reverse-proxy-web-server/"><rect x="157.5" y="281" width="165" height="58" rx="6"/><rect x="152.5" y="276" width="165" height="58" rx="6"/><rect x="147.5" y="271" width="165" height="58" rx="6"/><text x="230" y="306.6" font-size="19" text-anchor="middle"><tspan x="230">Web Server</tspan></text></a><a class="box app" data-id="write" href="../application-layer/"><rect x="69" y="409" width="112" height="62" rx="6"/><rect x="64" y="404" width="112" height="62" rx="6"/><rect x="59" y="399" width="112" height="62" rx="6"/><text x="115" y="436.6" font-size="19" text-anchor="middle"><tspan x="115">Write API</tspan></text></a><a class="box app" data-id="read" href="../application-layer/"><rect x="289" y="409" width="112" height="62" rx="6"/><rect x="284" y="404" width="112" height="62" rx="6"/><rect x="279" y="399" width="112" height="62" rx="6"/><text x="335" y="436.6" font-size="19" text-anchor="middle"><tspan x="335">Read API</tspan></text></a><g class="box app" data-id="stats"><rect x="567" y="409" width="116" height="62" rx="6"/><rect x="562" y="404" width="116" height="62" rx="6"/><rect x="557" y="399" width="116" height="62" rx="6"/><text x="615" y="436.6" font-size="19" text-anchor="middle"><tspan x="615">Analytics</tspan></text></g><a class="box cache" data-id="cache" href="../cache/"><rect x="181" y="543" width="108" height="64" rx="6"/><rect x="176" y="538" width="108" height="64" rx="6"/><rect x="171" y="533" width="108" height="64" rx="6"/><text x="225" y="560.3" font-size="19" text-anchor="middle"><tspan x="225">Memory</tspan><tspan x="225" dy="22.8">Cache</tspan></text></a><a class="box db" data-id="sqlw" href="../database/#master-slave-replication"><path d="M56 678a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path d="M51 673a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path class="lid" d="M51 673a54 12 0 0 0 108 0"/><text x="105" y="699.8" font-size="16" text-anchor="middle"><tspan x="105">SQL</tspan><tspan x="105" dy="19.2">Write</tspan><tspan x="105" dy="19.2">Master-</tspan><tspan x="105" dy="19.2">Slave</tspan></text></a><a class="box db" data-id="sqlr" href="../database/#master-slave-replication"><path d="M246 683a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path d="M241 678a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path d="M236 673a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path class="lid" d="M236 673a54 12 0 0 0 108 0"/><text x="290" y="706.9" font-size="19" text-anchor="middle"><tspan x="290">SQL</tspan><tspan x="290" dy="22.8">Read</tspan><tspan x="290" dy="22.8">Replicas</tspan></text></a><g class="box db" data-id="sqla"><path d="M401 675a54 12 0 0 1 108 0v80a54 12 0 0 1 -108 0z"/><path class="lid" d="M401 675a54 12 0 0 0 108 0"/><text x="455" y="718.3" font-size="19" text-anchor="middle"><tspan x="455">SQL</tspan><tspan x="455" dy="22.8">Analytics</tspan></text></g><g class="box db" data-id="obj"><path d="M568 675a52 12 0 0 1 104 0v80a52 12 0 0 1 -104 0z"/><path class="lid" d="M568 675a52 12 0 0 0 104 0"/><text x="620" y="718.3" font-size="19" text-anchor="middle"><tspan x="620">Object</tspan><tspan x="620" dy="22.8">Store</tspan></text></g></svg>

**Important: Do not simply jump right into the final design from the initial design!**

State you would do this iteratively: 1) **Benchmark/Load Test**, 2) **Profile** for bottlenecks 3) address bottlenecks while evaluating alternatives and trade-offs, and 4) repeat.  See [Design a system that scales to millions of users on AWS](../design-scaling-aws/) as a sample on how to iteratively scale the initial design.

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

An **Object Store** such as Amazon S3 can comfortably handle the constraint of 12.7 GB of new content per month.

To address the 40 *average* read requests per second (higher at peak), traffic for popular content should be handled by the **Memory Cache** instead of the database.  The **Memory Cache** is also useful for handling the unevenly distributed traffic and traffic spikes.  The **SQL Read Replicas** should be able to handle the cache misses, as long as the replicas are not bogged down with replicating writes.

4 *average* paste writes per second (with higher at peak) should be do-able for a single **SQL Write Master-Slave**.  Otherwise, we'll need to employ additional SQL scaling patterns:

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
