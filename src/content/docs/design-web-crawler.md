---
title: "Design a web crawler"
---

*Note: This document links directly to relevant areas found in the [system design topics](../index-of-system-design-topics/) to avoid duplication.  Refer to the linked content for general talking points, tradeoffs, and alternatives.*

## Step 1: Outline use cases and constraints

> Gather requirements and scope the problem.
> Ask questions to clarify use cases and constraints.
> Discuss assumptions.

Without an interviewer to address clarifying questions, we'll define some use cases and constraints.

### Use cases

#### We'll scope the problem to handle only the following use cases

* **Service** crawls a list of urls:
    * Generates reverse index of words to pages containing the search terms
    * Generates titles and snippets for pages
        * Title and snippets are static, they do not change based on search query
* **User** inputs a search term and sees a list of relevant pages with titles and snippets  the crawler generated
    * Only sketch high level components and interactions for this use case, no need to go into depth
* **Service** has high availability

#### Out of scope

* Search analytics
* Personalized search results
* Page rank

### Constraints and assumptions

#### State assumptions

* Traffic is not evenly distributed
    * Some searches are very popular, while others are only executed once
* Support only anonymous users
* Generating search results should be fast
* The web crawler should not get stuck in an infinite loop
    * We get stuck in an infinite loop if the graph contains a cycle
* 1 billion links to crawl
    * Pages need to be crawled regularly to ensure freshness
    * Average refresh rate of about once per week, more frequent for popular sites
        * 4 billion links crawled each month
    * Average stored size per web page: 500 KB
        * For simplicity, count changes the same as new pages
* 100 billion searches per month

Exercise the use of more traditional systems - don't use existing systems such as [solr](http://lucene.apache.org/solr/) or [nutch](http://nutch.apache.org/).

#### Calculate usage

**Clarify with your interviewer if you should run back-of-the-envelope usage calculations.**

* 2 PB of stored page content per month
    * 500 KB per page * 4 billion links crawled per month
    * 72 PB of stored page content in 3 years
* 1,600 write requests per second
* 40,000 search requests per second

Handy conversion guide:

* 2.5 million seconds per month
* 1 request per second = 2.5 million requests per month
* 40 requests per second = 100 million requests per month
* 400 requests per second = 1 billion requests per month

## Step 2: Create a high level design

> Outline a high level design with all important components.

<svg class="diagram" data-original="xjdAAUv.png" viewBox="0 0 790 565" role="group" aria-label="High level design. User search data flow: Client connects to Web Server, Web Server to Query API, Query API to Reverse Index Service and Document Service. Crawler data flow: Crawler Service connects to two Queues and NoSQL; one Queue to Reverse Index Service, the other to Document Service."><defs><marker id="d-xjdAAUv" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge dash" data-ends="client web" d="M400 60V118" marker-end="url(#d-xjdAAUv)"/><path class="edge dash" data-ends="web query" d="M317 150C160 150 75 200 75 298" marker-end="url(#d-xjdAAUv)"/><path class="edge dash" data-ends="query rev" d="M134 324C166.5 324 166.5 290 199 290" marker-end="url(#d-xjdAAUv)"/><path class="edge dash" data-ends="query doc" d="M134 340C170 340 170 375 206 375" marker-end="url(#d-xjdAAUv)"/><path class="edge" data-ends="queue1 rev" d="M429 290H351" marker-end="url(#d-xjdAAUv)"/><path class="edge" data-ends="queue2 doc" d="M429 375H344" marker-end="url(#d-xjdAAUv)"/><path class="edge" data-ends="crawl queue1" d="M633 324C583 324 583 290 533 290" marker-end="url(#d-xjdAAUv)"/><path class="edge" data-ends="crawl queue2" d="M633 340C583 340 583 375 533 375" marker-end="url(#d-xjdAAUv)"/><path class="edge" data-ends="crawl nosql" d="M700 364C700 460 640 500 535 500" marker-end="url(#d-xjdAAUv)"/><path class="edge dash" data-ends="- -" d="M20 480H82" marker-end="url(#d-xjdAAUv)"/><path class="edge" data-ends="- -" d="M20 508H82" marker-end="url(#d-xjdAAUv)"/><g class="box user" data-id="client"><rect x="335" y="9" width="130" height="50" rx="6"/><text x="400" y="40.6" font-size="19" text-anchor="middle"><tspan x="400">Client</tspan></text></g><a class="box app" data-id="web" href="../reverse-proxy-web-server/"><rect x="317.5" y="121" width="165" height="58" rx="6"/><text x="400" y="156.7" font-size="19" text-anchor="middle"><tspan x="400">Web Server</tspan></text></a><a class="box app" data-id="query" href="../application-layer/"><rect x="17" y="301" width="116" height="62" rx="6"/><text x="75" y="338.6" font-size="19" text-anchor="middle"><tspan x="75">Query API</tspan></text></a><a class="box app" data-id="rev" href="../application-layer/#microservices"><rect x="202" y="259" width="146" height="62" rx="6"/><text x="275" y="285.3" font-size="19" text-anchor="middle"><tspan x="275">Reverse Index</tspan><tspan x="275" dy="22.8">Service</tspan></text></a><a class="box app" data-id="doc" href="../application-layer/#microservices"><rect x="209" y="344" width="132" height="62" rx="6"/><text x="275" y="370.3" font-size="19" text-anchor="middle"><tspan x="275">Document</tspan><tspan x="275" dy="22.8">Service</tspan></text></a><a class="box net" data-id="queue1" href="../asynchronism/#message-queues"><rect x="430" y="261" width="100" height="58" rx="6"/><text x="480" y="296.6" font-size="19" text-anchor="middle"><tspan x="480">Queue</tspan></text></a><a class="box net" data-id="queue2" href="../asynchronism/#message-queues"><rect x="430" y="346" width="100" height="58" rx="6"/><text x="480" y="381.6" font-size="19" text-anchor="middle"><tspan x="480">Queue</tspan></text></a><a class="box app" data-id="crawl" href="../application-layer/#microservices"><rect x="634" y="301" width="132" height="62" rx="6"/><text x="700" y="327.3" font-size="19" text-anchor="middle"><tspan x="700">Crawler</tspan><tspan x="700" dy="22.8">Service</tspan></text></a><a class="box db" data-id="nosql" href="../database/#nosql"><path d="M428 460a52 12 0 0 1 104 0v80a52 12 0 0 1 -104 0z"/><path class="lid" d="M428 460a52 12 0 0 0 104 0"/><text x="480" y="514.6" font-size="19" text-anchor="middle"><tspan x="480">NoSQL</tspan></text></a><text x="94" y="485.3" font-size="15" class="small"><tspan x="94">User search data flow</tspan></text><text x="94" y="513.3" font-size="15" class="small"><tspan x="94">Crawler data flow</tspan></text></svg>

## Step 3: Design core components

> Dive into details for each core component.

### Use case: Service crawls a list of urls

We'll assume we have an initial list of `links_to_crawl` ranked initially based on overall site popularity.  If this is not a reasonable assumption, we can seed the crawler with popular sites that link to outside content such as [Yahoo](https://www.yahoo.com/), [DMOZ](http://www.dmoz.org/), etc.

We'll use a table `crawled_links` to store processed links and their page signatures.

We could store `links_to_crawl` and `crawled_links` in a key-value **NoSQL Database**.  For the ranked links in `links_to_crawl`, we could use [Redis](https://redis.io/) with sorted sets to maintain a ranking of page links.  We should discuss the [use cases and tradeoffs between choosing SQL or NoSQL](../database/#sql-or-nosql).

* The **Crawler Service** processes each page link by doing the following in a loop:
    * Takes the top ranked page link to crawl
        * Checks `crawled_links` in the **NoSQL Database** for an entry with a similar page signature
            * If we have a similar page, reduces the priority of the page link
                * This prevents us from getting into a cycle
                * Continue
            * Else, crawls the link
                * Adds a job to the **Reverse Index Service** queue to generate a [reverse index](https://en.wikipedia.org/wiki/Search_engine_indexing)
                * Adds a job to the **Document Service** queue to generate a static title and snippet
                * Generates the page signature
                * Removes the link from `links_to_crawl` in the **NoSQL Database**
                * Inserts the page link and signature to `crawled_links` in the **NoSQL Database**

**Clarify with your interviewer how much code you are expected to write**.

`PagesDataStore` is an abstraction within the **Crawler Service** that uses the **NoSQL Database**:

<div class="langs">
<div class="lang-tabs" role="group" aria-label="Programming language"><button type="button" data-lang="java" aria-pressed="true">Java</button><button type="button" data-lang="python" aria-pressed="false">Python (original)</button></div>

```java
abstract class PagesDataStore {
    protected final Database db;
    // ...

    PagesDataStore(Database db) {
        this.db = db;
    }

    /** Add the given link to `links_to_crawl`. */
    abstract void addLinkToCrawl(String url);

    /** Remove the given link from `links_to_crawl`. */
    abstract void removeLinkToCrawl(String url);

    /** Reduce the priority of a link in `links_to_crawl` to avoid cycles. */
    abstract void reducePriorityLinkToCrawl(String url);

    /** Return the highest priority link in `links_to_crawl`. */
    abstract Page extractMaxPriorityPage();

    /** Add the given link to `crawled_links`. */
    abstract void insertCrawledLink(String url, String signature);

    /** Determine if we've already crawled a page matching the given signature */
    abstract boolean crawledSimilar(String signature);
}
```

```python
class PagesDataStore(object):

    def __init__(self, db);
        self.db = db
        ...

    def add_link_to_crawl(self, url):
        """Add the given link to `links_to_crawl`."""
        ...

    def remove_link_to_crawl(self, url):
        """Remove the given link from `links_to_crawl`."""
        ...

    def reduce_priority_link_to_crawl(self, url)
        """Reduce the priority of a link in `links_to_crawl` to avoid cycles."""
        ...

    def extract_max_priority_page(self):
        """Return the highest priority link in `links_to_crawl`."""
        ...

    def insert_crawled_link(self, url, signature):
        """Add the given link to `crawled_links`."""
        ...

    def crawled_similar(self, signature):
        """Determine if we've already crawled a page matching the given signature"""
        ...
```

</div>



`Page` is an abstraction within the **Crawler Service** that encapsulates a page, its contents, child urls, and signature:

<div class="langs">
<div class="lang-tabs" role="group" aria-label="Programming language"><button type="button" data-lang="java" aria-pressed="true">Java</button><button type="button" data-lang="python" aria-pressed="false">Python (original)</button></div>

```java
class Page {
    final String url;
    final String contents;
    final List<String> childUrls;
    String signature;

    Page(String url, String contents, List<String> childUrls, String signature) {
        this.url = url;
        this.contents = contents;
        this.childUrls = childUrls;
        this.signature = signature;
    }
}
```

```python
class Page(object):

    def __init__(self, url, contents, child_urls, signature):
        self.url = url
        self.contents = contents
        self.child_urls = child_urls
        self.signature = signature
```

</div>



`Crawler` is the main class within **Crawler Service**, composed of `Page` and `PagesDataStore`.

<div class="langs">
<div class="lang-tabs" role="group" aria-label="Programming language"><button type="button" data-lang="java" aria-pressed="true">Java</button><button type="button" data-lang="python" aria-pressed="false">Python (original)</button></div>

```java
abstract class Crawler {
    private final PagesDataStore dataStore;
    private final Queue<Page> reverseIndexQueue;
    private final Queue<Page> docIndexQueue;

    Crawler(PagesDataStore dataStore, Queue<Page> reverseIndexQueue, Queue<Page> docIndexQueue) {
        this.dataStore = dataStore;
        this.reverseIndexQueue = reverseIndexQueue;
        this.docIndexQueue = docIndexQueue;
    }

    /** Create signature based on url and contents. */
    abstract String createSignature(Page page);

    void crawlPage(Page page) {
        for (String url : page.childUrls) {
            dataStore.addLinkToCrawl(url);
        }
        page.signature = createSignature(page);
        dataStore.removeLinkToCrawl(page.url);
        dataStore.insertCrawledLink(page.url, page.signature);
    }

    void crawl() {
        while (true) {
            Page page = dataStore.extractMaxPriorityPage();
            if (page == null) {
                break;
            }
            if (dataStore.crawledSimilar(page.signature)) {
                dataStore.reducePriorityLinkToCrawl(page.url);
            } else {
                crawlPage(page);
            }
        }
    }
}
```

```python
class Crawler(object):

    def __init__(self, data_store, reverse_index_queue, doc_index_queue):
        self.data_store = data_store
        self.reverse_index_queue = reverse_index_queue
        self.doc_index_queue = doc_index_queue

    def create_signature(self, page):
        """Create signature based on url and contents."""
        ...

    def crawl_page(self, page):
        for url in page.child_urls:
            self.data_store.add_link_to_crawl(url)
        page.signature = self.create_signature(page)
        self.data_store.remove_link_to_crawl(page.url)
        self.data_store.insert_crawled_link(page.url, page.signature)

    def crawl(self):
        while True:
            page = self.data_store.extract_max_priority_page()
            if page is None:
                break
            if self.data_store.crawled_similar(page.signature):
                self.data_store.reduce_priority_link_to_crawl(page.url)
            else:
                self.crawl_page(page)
```

</div>



### Handling duplicates

We need to be careful the web crawler doesn't get stuck in an infinite loop, which happens when the graph contains a cycle.

**Clarify with your interviewer how much code you are expected to write**.

We'll want to remove duplicate urls:

* For smaller lists we could use something like `sort | unique`
* With 1 billion links to crawl, we could use **MapReduce** to output only entries that have a frequency of 1

<div class="langs">
<div class="lang-tabs" role="group" aria-label="Programming language"><button type="button" data-lang="java" aria-pressed="true">Java</button><button type="button" data-lang="python" aria-pressed="false">Python (original)</button></div>

```java
// emit(key, value) does what yield does in the Python version
class RemoveDuplicateUrls extends MapReduceJob {

    void mapper(String line) {
        emit(line, 1);
    }

    void reducer(String key, List<Integer> values) {
        int total = values.stream().mapToInt(Integer::intValue).sum();
        if (total == 1) {
            emit(key, total);
        }
    }
}
```

```python
class RemoveDuplicateUrls(MRJob):

    def mapper(self, _, line):
        yield line, 1

    def reducer(self, key, values):
        total = sum(values)
        if total == 1:
            yield key, total
```

</div>



Detecting duplicate content is more complex.  We could generate a signature based on the contents of the page and compare those two signatures for similarity.  Some potential algorithms are [Jaccard index](https://en.wikipedia.org/wiki/Jaccard_index) and [cosine similarity](https://en.wikipedia.org/wiki/Cosine_similarity).

### Determining when to update the crawl results

Pages need to be crawled regularly to ensure freshness.  Crawl results could have a `timestamp` field that indicates the last time a page was crawled.  After a default time period, say one week, all pages should be refreshed.  Frequently updated or more popular sites could be refreshed in shorter intervals.

Although we won't dive into details on analytics, we could do some data mining to determine the mean time before a particular page is updated, and use that statistic to determine how often to re-crawl the page.

We might also choose to support a `Robots.txt` file that gives webmasters control of crawl frequency.

### Use case: User inputs a search term and sees a list of relevant pages with titles and snippets

* The **Client** sends a request to the **Web Server**, running as a [reverse proxy](../reverse-proxy-web-server/)
* The **Web Server** forwards the request to the **Query API** server
* The **Query API** server does the following:
    * Parses the query
        * Removes markup
        * Breaks up the text into terms
        * Fixes typos
        * Normalizes capitalization
        * Converts the query to use boolean operations
    * Uses the **Reverse Index Service** to find documents matching the query
        * The **Reverse Index Service** ranks the matching results and returns the top ones
    * Uses the **Document Service** to return titles and snippets

We'll use a public [**REST API**](../communication/#representational-state-transfer-rest):

```
$ curl https://search.com/api/v1/search?query=hello+world
```

Response:

```
{
    "title": "foo's title",
    "snippet": "foo's snippet",
    "link": "https://foo.com",
},
{
    "title": "bar's title",
    "snippet": "bar's snippet",
    "link": "https://bar.com",
},
{
    "title": "baz's title",
    "snippet": "baz's snippet",
    "link": "https://baz.com",
},
```

For internal communications, we could use [Remote Procedure Calls](../communication/#remote-procedure-call-rpc).

## Step 4: Scale the design

> Identify and address bottlenecks, given the constraints.

<svg class="diagram" data-original="bWxPtQA.png" viewBox="0 0 800 810" role="group" aria-label="Scaled design. User search data flow: Client connects to DNS and Load Balancer; Load Balancer to Web Server; Web Server to Query API; Query API to Reverse Index Service, Document Service and Memory Cache. Crawler data flow: Crawler Service connects to two Queues and NoSQL; one Queue to Reverse Index Service, the other to Document Service."><defs><marker id="d-bWxPtQA" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge dash" data-ends="client dns" d="M326 34H459" marker-end="url(#d-bWxPtQA)"/><path class="edge dash" data-ends="client lb" d="M260 60C260 96.5 320 96.5 320 133" marker-end="url(#d-bWxPtQA)"/><path class="edge dash" data-ends="lb web" d="M320 205V253" marker-end="url(#d-bWxPtQA)"/><path class="edge dash" data-ends="web query" d="M300 325C300 378 75 378 75 431" marker-end="url(#d-bWxPtQA)"/><path class="edge dash" data-ends="query rev" d="M144 457C174 457 174 420 204 420" marker-end="url(#d-bWxPtQA)"/><path class="edge dash" data-ends="query doc" d="M144 473C177.5 473 177.5 520 211 520" marker-end="url(#d-bWxPtQA)"/><path class="edge dash" data-ends="query cache" d="M75 510C75 600 130 650 232 650" marker-end="url(#d-bWxPtQA)"/><path class="edge" data-ends="queue1 rev" d="M439 420H366" marker-end="url(#d-bWxPtQA)"/><path class="edge" data-ends="queue2 doc" d="M439 520H359" marker-end="url(#d-bWxPtQA)"/><path class="edge" data-ends="crawl queue1" d="M638 460C595.5 460 595.5 420 553 420" marker-end="url(#d-bWxPtQA)"/><path class="edge" data-ends="crawl queue2" d="M638 476C595.5 476 595.5 520 553 520" marker-end="url(#d-bWxPtQA)"/><path class="edge" data-ends="crawl nosql" d="M710 512C710 680 650 735 545 735" marker-end="url(#d-bWxPtQA)"/><path class="edge dash" data-ends="- -" d="M20 745H82" marker-end="url(#d-bWxPtQA)"/><path class="edge" data-ends="- -" d="M20 773H82" marker-end="url(#d-bWxPtQA)"/><g class="box user" data-id="client"><rect x="195" y="9" width="130" height="50" rx="6"/><text x="260" y="40.6" font-size="19" text-anchor="middle"><tspan x="260">Client</tspan></text></g><a class="box net" data-id="dns" href="../domain-name-system/"><rect x="462" y="9" width="116" height="50" rx="6"/><text x="520" y="40.6" font-size="19" text-anchor="middle"><tspan x="520">DNS</tspan></text></a><a class="box net" data-id="lb" href="../load-balancer/"><rect x="247.5" y="146" width="165" height="58" rx="6"/><rect x="242.5" y="141" width="165" height="58" rx="6"/><rect x="237.5" y="136" width="165" height="58" rx="6"/><text x="320" y="171.7" font-size="19" text-anchor="middle"><tspan x="320">Load Balancer</tspan></text></a><a class="box app" data-id="web" href="../reverse-proxy-web-server/"><rect x="247.5" y="266" width="165" height="58" rx="6"/><rect x="242.5" y="261" width="165" height="58" rx="6"/><rect x="237.5" y="256" width="165" height="58" rx="6"/><text x="320" y="291.6" font-size="19" text-anchor="middle"><tspan x="320">Web Server</tspan></text></a><a class="box app" data-id="query" href="../application-layer/"><rect x="27" y="444" width="116" height="62" rx="6"/><rect x="22" y="439" width="116" height="62" rx="6"/><rect x="17" y="434" width="116" height="62" rx="6"/><text x="75" y="471.6" font-size="19" text-anchor="middle"><tspan x="75">Query API</tspan></text></a><a class="box app" data-id="rev" href="../application-layer/#microservices"><rect x="217" y="399" width="146" height="62" rx="6"/><rect x="212" y="394" width="146" height="62" rx="6"/><rect x="207" y="389" width="146" height="62" rx="6"/><text x="280" y="415.3" font-size="19" text-anchor="middle"><tspan x="280">Reverse Index</tspan><tspan x="280" dy="22.8">Service</tspan></text></a><a class="box app" data-id="doc" href="../application-layer/#microservices"><rect x="224" y="499" width="132" height="62" rx="6"/><rect x="219" y="494" width="132" height="62" rx="6"/><rect x="214" y="489" width="132" height="62" rx="6"/><text x="280" y="515.3" font-size="19" text-anchor="middle"><tspan x="280">Document</tspan><tspan x="280" dy="22.8">Service</tspan></text></a><a class="box net" data-id="queue1" href="../asynchronism/#message-queues"><rect x="450" y="401" width="100" height="58" rx="6"/><rect x="445" y="396" width="100" height="58" rx="6"/><rect x="440" y="391" width="100" height="58" rx="6"/><text x="490" y="426.6" font-size="19" text-anchor="middle"><tspan x="490">Queue</tspan></text></a><a class="box net" data-id="queue2" href="../asynchronism/#message-queues"><rect x="450" y="501" width="100" height="58" rx="6"/><rect x="445" y="496" width="100" height="58" rx="6"/><rect x="440" y="491" width="100" height="58" rx="6"/><text x="490" y="526.6" font-size="19" text-anchor="middle"><tspan x="490">Queue</tspan></text></a><a class="box app" data-id="crawl" href="../application-layer/#microservices"><rect x="649" y="447" width="132" height="62" rx="6"/><rect x="644" y="442" width="132" height="62" rx="6"/><rect x="639" y="437" width="132" height="62" rx="6"/><text x="705" y="463.3" font-size="19" text-anchor="middle"><tspan x="705">Crawler</tspan><tspan x="705" dy="22.8">Service</tspan></text></a><a class="box cache" data-id="cache" href="../cache/"><rect x="246" y="628" width="108" height="64" rx="6"/><rect x="241" y="623" width="108" height="64" rx="6"/><rect x="236" y="618" width="108" height="64" rx="6"/><text x="290" y="645.3" font-size="19" text-anchor="middle"><tspan x="290">Memory</tspan><tspan x="290" dy="22.8">Cache</tspan></text></a><a class="box db" data-id="nosql" href="../database/#nosql"><path d="M438 695a52 12 0 0 1 104 0v80a52 12 0 0 1 -104 0z"/><path class="lid" d="M438 695a52 12 0 0 0 104 0"/><text x="490" y="749.6" font-size="19" text-anchor="middle"><tspan x="490">NoSQL</tspan></text></a><text x="94" y="750.3" font-size="15" class="small"><tspan x="94">User search data flow</tspan></text><text x="94" y="778.3" font-size="15" class="small"><tspan x="94">Crawler data flow</tspan></text></svg>

**Important: Do not simply jump right into the final design from the initial design!**

State you would 1) **Benchmark/Load Test**, 2) **Profile** for bottlenecks 3) address bottlenecks while evaluating alternatives and trade-offs, and 4) repeat.  See [Design a system that scales to millions of users on AWS](../design-scaling-aws/) as a sample on how to iteratively scale the initial design.

It's important to discuss what bottlenecks you might encounter with the initial design and how you might address each of them.  For example, what issues are addressed by adding a **Load Balancer** with multiple **Web Servers**?  **CDN**?  **Master-Slave Replicas**?  What are the alternatives and **Trade-Offs** for each?

We'll introduce some components to complete the design and to address scalability issues.  Internal load balancers are not shown to reduce clutter.

*To avoid repeating discussions*, refer to the following [system design topics](../index-of-system-design-topics/) for main talking points, tradeoffs, and alternatives:

* [DNS](../domain-name-system/)
* [Load balancer](../load-balancer/)
* [Horizontal scaling](../load-balancer/#horizontal-scaling)
* [Web server (reverse proxy)](../reverse-proxy-web-server/)
* [API server (application layer)](../application-layer/)
* [Cache](../cache/)
* [NoSQL](../database/#nosql)
* [Consistency patterns](../consistency-patterns/)
* [Availability patterns](../availability-patterns/)

Some searches are very popular, while others are only executed once.  Popular queries can be served from a **Memory Cache** such as Redis or Memcached to reduce response times and to avoid overloading the **Reverse Index Service** and **Document Service**.  The **Memory Cache** is also useful for handling the unevenly distributed traffic and traffic spikes.  Reading 1 MB sequentially from memory takes about 250 microseconds, while reading from SSD takes 4x and from disk takes 80x longer.<sup><a href="../appendix/#latency-numbers-every-programmer-should-know">1</a></sup>

Below are a few other optimizations to the **Crawling Service**:

* To handle the data size and request load, the **Reverse Index Service** and **Document Service** will likely need to make heavy use sharding and federation. <a class="extra" href="/system-design-interactive/more-topics/search/">Read more: Search</a>
* DNS lookup can be a bottleneck, the **Crawler Service** can keep its own DNS lookup that is refreshed periodically
* The **Crawler Service** can improve performance and reduce memory usage by keeping many open connections at a time, referred to as [connection pooling](https://en.wikipedia.org/wiki/Connection_pool)
    * Switching to [UDP](../communication/#user-datagram-protocol-udp) could also boost performance
* Web crawling is bandwidth intensive, ensure there is enough bandwidth to sustain high throughput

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
