---
title: "Design the Twitter timeline and search"
---

*Note: This document links directly to relevant areas found in the [system design topics](../index-of-system-design-topics/) to avoid duplication.  Refer to the linked content for general talking points, tradeoffs, and alternatives.*

**Design the Facebook feed** and **Design Facebook search** are similar questions.

## Step 1: Outline use cases and constraints

> Gather requirements and scope the problem.
> Ask questions to clarify use cases and constraints.
> Discuss assumptions.

Without an interviewer to address clarifying questions, we'll define some use cases and constraints.

### Use cases

#### We'll scope the problem to handle only the following use cases

* **User** posts a tweet
    * **Service** pushes tweets to followers, sending push notifications and emails
* **User** views the user timeline (activity from the user)
* **User** views the home timeline (activity from people the user is following)
* **User** searches keywords
* **Service** has high availability

#### Out of scope

* **Service** pushes tweets to the Twitter Firehose and other streams
* **Service** strips out tweets based on users' visibility settings
    * Hide @reply if the user is not also following the person being replied to
    * Respect 'hide retweets' setting
* Analytics

### Constraints and assumptions

#### State assumptions

General

* Traffic is not evenly distributed
* Posting a tweet should be fast
    * Fanning out a tweet to all of your followers should be fast, unless you have millions of followers
* 100 million active users
* 500 million tweets per day or 15 billion tweets per month
    * Each tweet averages a fanout of 10 deliveries
    * 5 billion total tweets delivered on fanout per day
    * 150 billion tweets delivered on fanout per month
* 250 billion read requests per month
* 10 billion searches per month

Timeline

* Viewing the timeline should be fast
* Twitter is more read heavy than write heavy
    * Optimize for fast reads of tweets
* Ingesting tweets is write heavy

Search

* Searching should be fast
* Search is read-heavy

#### Calculate usage

**Clarify with your interviewer if you should run back-of-the-envelope usage calculations.**

* Size per tweet:
    * `tweet_id` - 8 bytes
    * `user_id` - 32 bytes
    * `text` - 140 bytes
    * `media` - 10 KB average
    * Total: ~10 KB
* 150 TB of new tweet content per month
    * 10 KB per tweet * 500 million tweets per day * 30 days per month
    * 5.4 PB of new tweet content in 3 years
* 100 thousand read requests per second
    * 250 billion read requests per month * (400 requests per second / 1 billion requests per month)
* 6,000 tweets per second
    * 15 billion tweets per month * (400 requests per second / 1 billion requests per month)
* 60 thousand tweets delivered on fanout per second
    * 150 billion tweets delivered on fanout per month * (400 requests per second / 1 billion requests per month)
* 4,000 search requests per second
    * 10 billion searches per month * (400 requests per second / 1 billion requests per month)

Handy conversion guide:

* 2.5 million seconds per month
* 1 request per second = 2.5 million requests per month
* 40 requests per second = 100 million requests per month
* 400 requests per second = 1 billion requests per month

## Step 2: Create a high level design

> Outline a high level design with all important components.

<svg class="diagram" data-original="48tEA2j.png" viewBox="0 0 790 810" role="group" aria-label="High level design. Client connects to Web Server; Web Server to Read API, Write API and Search API; Read API to Timeline Service and MySQL; Timeline Service to Tweet Info Service, User Info Service and Memory Cache; Write API to Fan Out Service and MySQL; Fan Out Service to User Graph Service, Search Service, Notification Service, Memory Cache and Object Store; Search API to Search Service."><defs><marker id="d-48tEA2j" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="client web" d="M338 60V108" marker-end="url(#d-48tEA2j)"/><path class="edge" data-ends="web read" d="M300 170C300 198 245 198 245 226" marker-end="url(#d-48tEA2j)"/><path class="edge" data-ends="web write" d="M376 170C376 198 430 198 430 226" marker-end="url(#d-48tEA2j)"/><path class="edge" data-ends="read time" d="M245 292V346" marker-end="url(#d-48tEA2j)"/><path class="edge" data-ends="write fan" d="M430 292V346" marker-end="url(#d-48tEA2j)"/><path class="edge" data-ends="web sapi" d="M421 142C560 142 640 170 640 226" marker-end="url(#d-48tEA2j)"/><path class="edge" data-ends="read mysql" d="M200 292C155 320 158 400 158 470C158 590 170 660 215 690" marker-end="url(#d-48tEA2j)"/><path class="edge" data-ends="write mysql" d="M488 262C556 300 532 400 532 500C532 670 470 744 302 748" marker-end="url(#d-48tEA2j)"/><path class="edge" data-ends="time tweet" d="M178 380H141" marker-end="url(#d-48tEA2j)"/><path class="edge" data-ends="time user" d="M178 398C159.5 398 159.5 490 141 490" marker-end="url(#d-48tEA2j)"/><path class="edge" data-ends="fan graph" d="M497 380H571" marker-end="url(#d-48tEA2j)"/><path class="edge" data-ends="fan search" d="M497 392C534 392 534 490 571 490" marker-end="url(#d-48tEA2j)"/><path class="edge" data-ends="fan note" d="M497 402C534 402 534 600 571 600" marker-end="url(#d-48tEA2j)"/><path class="edge" data-ends="time cache" d="M255 412C255 500 258 555 281 560" marker-end="url(#d-48tEA2j)"/><path class="edge" data-ends="fan cache" d="M420 412C425 500 435 555 395 560" marker-end="url(#d-48tEA2j)"/><path class="edge" data-ends="fan obj" d="M446 412C450 580 480 710 545 735" marker-end="url(#d-48tEA2j)"/><path class="edge" data-ends="sapi search" d="M700 270C760 320 760 460 709 488" marker-end="url(#d-48tEA2j)"/><g class="box user" data-id="client"><rect x="273" y="9" width="130" height="50" rx="6"/><text x="338" y="40.6" font-size="19" text-anchor="middle"><tspan x="338">Client</tspan></text></g><a class="box app" data-id="web" href="../reverse-proxy-web-server/"><rect x="255.5" y="111" width="165" height="58" rx="6"/><text x="338" y="146.7" font-size="19" text-anchor="middle"><tspan x="338">Web Server</tspan></text></a><a class="box app" data-id="read" href="../application-layer/"><rect x="189" y="229" width="112" height="62" rx="6"/><text x="245" y="266.6" font-size="19" text-anchor="middle"><tspan x="245">Read API</tspan></text></a><a class="box app" data-id="write" href="../application-layer/"><rect x="372" y="229" width="116" height="62" rx="6"/><text x="430" y="266.6" font-size="19" text-anchor="middle"><tspan x="430">Write API</tspan></text></a><a class="box app" data-id="sapi" href="../application-layer/"><rect x="580" y="229" width="120" height="62" rx="6"/><text x="640" y="266.6" font-size="19" text-anchor="middle"><tspan x="640">Search API</tspan></text></a><a class="box app" data-id="tweet" href="../application-layer/#microservices"><rect x="6" y="349" width="132" height="62" rx="6"/><text x="72" y="375.3" font-size="19" text-anchor="middle"><tspan x="72">Tweet Info</tspan><tspan x="72" dy="22.8">Service</tspan></text></a><a class="box app" data-id="time" href="../application-layer/#microservices"><rect x="179" y="349" width="132" height="62" rx="6"/><text x="245" y="375.3" font-size="19" text-anchor="middle"><tspan x="245">Timeline</tspan><tspan x="245" dy="22.8">Service</tspan></text></a><a class="box app" data-id="fan" href="../application-layer/#microservices"><rect x="364" y="349" width="132" height="62" rx="6"/><text x="430" y="375.3" font-size="19" text-anchor="middle"><tspan x="430">Fan Out</tspan><tspan x="430" dy="22.8">Service</tspan></text></a><a class="box app" data-id="graph" href="../application-layer/#microservices"><rect x="574" y="349" width="132" height="62" rx="6"/><text x="640" y="375.3" font-size="19" text-anchor="middle"><tspan x="640">User Graph</tspan><tspan x="640" dy="22.8">Service</tspan></text></a><a class="box app" data-id="user" href="../application-layer/#microservices"><rect x="6" y="459" width="132" height="62" rx="6"/><text x="72" y="485.3" font-size="19" text-anchor="middle"><tspan x="72">User Info</tspan><tspan x="72" dy="22.8">Service</tspan></text></a><a class="box app" data-id="search" href="../application-layer/#microservices"><rect x="574" y="459" width="132" height="62" rx="6"/><text x="640" y="485.3" font-size="19" text-anchor="middle"><tspan x="640">Search</tspan><tspan x="640" dy="22.8">Service</tspan></text></a><a class="box app" data-id="note" href="../application-layer/#microservices"><rect x="574" y="569" width="132" height="62" rx="6"/><text x="640" y="595.3" font-size="19" text-anchor="middle"><tspan x="640">Notification</tspan><tspan x="640" dy="22.8">Service</tspan></text></a><a class="box cache" data-id="cache" href="../cache/"><rect x="284" y="528" width="108" height="64" rx="6"/><text x="338" y="555.3" font-size="19" text-anchor="middle"><tspan x="338">Memory</tspan><tspan x="338" dy="22.8">Cache</tspan></text></a><a class="box db" data-id="mysql" href="../database/#relational-database-management-system-rdbms"><path d="M191 700a54 12 0 0 1 108 0v80a54 12 0 0 1 -108 0z"/><path class="lid" d="M191 700a54 12 0 0 0 108 0"/><text x="245" y="754.6" font-size="19" text-anchor="middle"><tspan x="245">MySQL</tspan></text></a><g class="box db" data-id="obj"><path d="M548 700a52 12 0 0 1 104 0v80a52 12 0 0 1 -104 0z"/><path class="lid" d="M548 700a52 12 0 0 0 104 0"/><text x="600" y="743.3" font-size="19" text-anchor="middle"><tspan x="600">Object</tspan><tspan x="600" dy="22.8">Store</tspan></text></g></svg>

## Step 3: Design core components

> Dive into details for each core component.

### Use case: User posts a tweet

We could store the user's own tweets to populate the user timeline (activity from the user) in a [relational database](../database/#relational-database-management-system-rdbms).  We should discuss the [use cases and tradeoffs between choosing SQL or NoSQL](../database/#sql-or-nosql).

Delivering tweets and building the home timeline (activity from people the user is following) is trickier.  Fanning out tweets to all followers (60 thousand tweets delivered on fanout per second) will overload a traditional [relational database](../database/#relational-database-management-system-rdbms).  We'll probably want to choose a data store with fast writes such as a **NoSQL database** or **Memory Cache**.  Reading 1 MB sequentially from memory takes about 250 microseconds, while reading from SSD takes 4x and from disk takes 80x longer.<sup><a href="../appendix/#latency-numbers-every-programmer-should-know">1</a></sup>

We could store media such as photos or videos on an **Object Store**.

* The **Client** posts a tweet to the **Web Server**, running as a [reverse proxy](../reverse-proxy-web-server/)
* The **Web Server** forwards the request to the **Write API** server
* The **Write API** stores the tweet in the user's timeline on a **SQL database**
* The **Write API** contacts the **Fan Out Service**, which does the following:
    * Queries the **User Graph Service** to find the user's followers stored in the **Memory Cache**
    * Stores the tweet in the *home timeline of the user's followers* in a **Memory Cache**
        * O(n) operation:  1,000 followers = 1,000 lookups and inserts
    * Stores the tweet in the **Search Index Service** to enable fast searching
    * Stores media in the **Object Store**
    * Uses the **Notification Service** to send out push notifications to followers:
        * Uses a **Queue** (not pictured) to asynchronously send out notifications

**Clarify with your interviewer how much code you are expected to write**.

If our **Memory Cache** is Redis, we could use a native Redis list with the following structure:

```
           tweet n+2                   tweet n+1                   tweet n
| 8 bytes   8 bytes  1 byte | 8 bytes   8 bytes  1 byte | 8 bytes   8 bytes  1 byte |
| tweet_id  user_id  meta   | tweet_id  user_id  meta   | tweet_id  user_id  meta   |
```

The new tweet would be placed in the **Memory Cache**, which populates the user's home timeline (activity from people the user is following).

We'll use a public [**REST API**](../communication/#representational-state-transfer-rest):

```
$ curl -X POST --data '{ "user_id": "123", "auth_token": "ABC123", \
    "status": "hello world!", "media_ids": "ABC987" }' \
    https://twitter.com/api/v1/tweet
```

Response:

```
{
    "created_at": "Wed Sep 05 00:37:15 +0000 2012",
    "status": "hello world!",
    "tweet_id": "987",
    "user_id": "123",
    ...
}
```

For internal communications, we could use [Remote Procedure Calls](../communication/#remote-procedure-call-rpc).

### Use case: User views the home timeline

* The **Client** posts a home timeline request to the **Web Server**
* The **Web Server** forwards the request to the **Read API** server
* The **Read API** server contacts the **Timeline Service**, which does the following:
    * Gets the timeline data stored in the **Memory Cache**, containing tweet ids and user ids - O(1)
    * Queries the **Tweet Info Service** with a [multiget](http://redis.io/commands/mget) to obtain additional info about the tweet ids - O(n)
    * Queries the **User Info Service** with a multiget to obtain additional info about the user ids - O(n)

REST API:

```
$ curl https://twitter.com/api/v1/home_timeline?user_id=123
```

Response:

```
{
    "user_id": "456",
    "tweet_id": "123",
    "status": "foo"
},
{
    "user_id": "789",
    "tweet_id": "456",
    "status": "bar"
},
{
    "user_id": "789",
    "tweet_id": "579",
    "status": "baz"
},
```

### Use case: User views the user timeline

* The **Client** posts a user timeline request to the **Web Server**
* The **Web Server** forwards the request to the **Read API** server
* The **Read API** retrieves the user timeline from the **SQL Database**

The REST API would be similar to the home timeline, except all tweets would come from the user as opposed to the people the user is following.

### Use case: User searches keywords

* The **Client** sends a search request to the **Web Server**
* The **Web Server** forwards the request to the **Search API** server
* The **Search API** contacts the **Search Service**, which does the following:
    * Parses/tokenizes the input query, determining what needs to be searched
        * Removes markup
        * Breaks up the text into terms
        * Fixes typos
        * Normalizes capitalization
        * Converts the query to use boolean operations
    * Queries the **Search Cluster** (ie [Lucene](https://lucene.apache.org/)) for the results:
        * [Scatter gathers](../under-development/) each server in the cluster to determine if there are any results for the query <a class="extra" href="/system-design-interactive/more-topics/search/">Read more: Search</a>
        * Merges, ranks, sorts, and returns the results

REST API:

```
$ curl https://twitter.com/api/v1/search?query=hello+world
```

The response would be similar to that of the home timeline, except for tweets matching the given query.

## Step 4: Scale the design

> Identify and address bottlenecks, given the constraints.

<svg class="diagram" data-original="jrUBAF7.png" viewBox="0 0 790 920" role="group" aria-label="Architecture overview. Client connects to DNS, CDN and Load Balancer; Load Balancer to Web Server; Web Server to Read API, Write API and Search API; Read API to Timeline Service and SQL Read Replicas; Timeline Service to Tweet Info Service, User Info Service and Memory Cache; Write API to Fan Out Service and SQL Write Master-Slave; Fan Out Service to User Graph Service, Search Service, Notification Service, Memory Cache and Object Store; Search API to Search Service; CDN to Object Store."><defs><marker id="d-jrUBAF7" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="client dns" d="M403 34H566" marker-end="url(#d-jrUBAF7)"/><path class="edge" data-ends="client cdn" d="M403 46C460 100 500 110 566 110" marker-end="url(#d-jrUBAF7)"/><path class="edge" data-ends="client lb" d="M338 59V107" marker-end="url(#d-jrUBAF7)"/><path class="edge" data-ends="lb web" d="M338 182V217" marker-end="url(#d-jrUBAF7)"/><path class="edge" data-ends="web read" d="M300 292C265 302 245 314 245 335" marker-end="url(#d-jrUBAF7)"/><path class="edge" data-ends="web write" d="M376 292C415 302 430 314 430 335" marker-end="url(#d-jrUBAF7)"/><path class="edge" data-ends="web sapi" d="M434 252C560 252 630 280 630 335" marker-end="url(#d-jrUBAF7)"/><path class="edge" data-ends="read time" d="M245 414V455" marker-end="url(#d-jrUBAF7)"/><path class="edge" data-ends="write fan" d="M430 414V455" marker-end="url(#d-jrUBAF7)"/><path class="edge" data-ends="read sqlr" d="M200 414C165 440 160 500 160 580C160 700 180 790 206 800" marker-end="url(#d-jrUBAF7)"/><path class="edge" data-ends="time tweet" d="M187 490H142" marker-end="url(#d-jrUBAF7)"/><path class="edge" data-ends="time user" d="M210 534C200 585 175 600 142 600" marker-end="url(#d-jrUBAF7)"/><path class="edge" data-ends="time cache" d="M255 534C255 610 258 655 278 660" marker-end="url(#d-jrUBAF7)"/><path class="edge" data-ends="fan cache" d="M420 534C425 610 435 655 412 660" marker-end="url(#d-jrUBAF7)"/><path class="edge" data-ends="fan graph" d="M500 490H564" marker-end="url(#d-jrUBAF7)"/><path class="edge" data-ends="fan search" d="M484 534C495 580 520 600 564 600" marker-end="url(#d-jrUBAF7)"/><path class="edge" data-ends="fan note" d="M466 534C470 640 500 710 564 710" marker-end="url(#d-jrUBAF7)"/><path class="edge" data-ends="fan obj" d="M446 534C450 690 480 810 543 840" marker-end="url(#d-jrUBAF7)"/><path class="edge" data-ends="write sqlw" d="M500 380C540 400 532 520 532 620C532 780 510 850 476 858" marker-end="url(#d-jrUBAF7)"/><path class="edge" data-ends="sapi search" d="M704 380C742 430 742 570 708 598" marker-end="url(#d-jrUBAF7)"/><path class="edge" data-ends="cdn obj" d="M690 110C800 260 800 800 656 850" marker-end="url(#d-jrUBAF7)"/><path class="edge dash" data-ends="sqlr sqlw" d="M311 850H354"/><g class="box user" data-id="client"><rect x="273" y="9" width="130" height="50" rx="6"/><text x="338" y="40.6" font-size="19" text-anchor="middle"><tspan x="338">Client</tspan></text></g><a class="box net" data-id="dns" href="../domain-name-system/"><rect x="570" y="9" width="120" height="50" rx="6"/><text x="630" y="40.6" font-size="19" text-anchor="middle"><tspan x="630">DNS</tspan></text></a><a class="box net" data-id="cdn" href="../content-delivery-network/"><rect x="570" y="85" width="120" height="50" rx="6"/><text x="630" y="116.7" font-size="19" text-anchor="middle"><tspan x="630">CDN</tspan></text></a><a class="box net" data-id="lb" href="../load-balancer/"><rect x="265.5" y="121" width="165" height="58" rx="6"/><rect x="260.5" y="116" width="165" height="58" rx="6"/><rect x="255.5" y="111" width="165" height="58" rx="6"/><text x="338" y="146.7" font-size="19" text-anchor="middle"><tspan x="338">Load Balancer</tspan></text></a><a class="box app" data-id="web" href="../reverse-proxy-web-server/"><rect x="265.5" y="231" width="165" height="58" rx="6"/><rect x="260.5" y="226" width="165" height="58" rx="6"/><rect x="255.5" y="221" width="165" height="58" rx="6"/><text x="338" y="256.6" font-size="19" text-anchor="middle"><tspan x="338">Web Server</tspan></text></a><a class="box app" data-id="read" href="../application-layer/"><rect x="197" y="349" width="116" height="62" rx="6"/><rect x="192" y="344" width="116" height="62" rx="6"/><rect x="187" y="339" width="116" height="62" rx="6"/><text x="245" y="376.6" font-size="19" text-anchor="middle"><tspan x="245">Read API</tspan></text></a><a class="box app" data-id="write" href="../application-layer/"><rect x="382" y="349" width="116" height="62" rx="6"/><rect x="377" y="344" width="116" height="62" rx="6"/><rect x="372" y="339" width="116" height="62" rx="6"/><text x="430" y="376.6" font-size="19" text-anchor="middle"><tspan x="430">Write API</tspan></text></a><a class="box app" data-id="sapi" href="../application-layer/"><rect x="578" y="349" width="124" height="62" rx="6"/><rect x="573" y="344" width="124" height="62" rx="6"/><rect x="568" y="339" width="124" height="62" rx="6"/><text x="630" y="376.6" font-size="19" text-anchor="middle"><tspan x="630">Search API</tspan></text></a><a class="box app" data-id="tweet" href="../application-layer/#microservices"><rect x="16" y="469" width="120" height="62" rx="6"/><rect x="11" y="464" width="120" height="62" rx="6"/><rect x="6" y="459" width="120" height="62" rx="6"/><text x="66" y="485.3" font-size="19" text-anchor="middle"><tspan x="66">Tweet Info</tspan><tspan x="66" dy="22.8">Service</tspan></text></a><a class="box app" data-id="time" href="../application-layer/#microservices"><rect x="197" y="469" width="116" height="62" rx="6"/><rect x="192" y="464" width="116" height="62" rx="6"/><rect x="187" y="459" width="116" height="62" rx="6"/><text x="245" y="485.3" font-size="19" text-anchor="middle"><tspan x="245">Timeline</tspan><tspan x="245" dy="22.8">Service</tspan></text></a><a class="box app" data-id="fan" href="../application-layer/#microservices"><rect x="382" y="469" width="116" height="62" rx="6"/><rect x="377" y="464" width="116" height="62" rx="6"/><rect x="372" y="459" width="116" height="62" rx="6"/><text x="430" y="485.3" font-size="19" text-anchor="middle"><tspan x="430">Fan Out</tspan><tspan x="430" dy="22.8">Service</tspan></text></a><a class="box app" data-id="graph" href="../application-layer/#microservices"><rect x="578" y="469" width="124" height="62" rx="6"/><rect x="573" y="464" width="124" height="62" rx="6"/><rect x="568" y="459" width="124" height="62" rx="6"/><text x="630" y="485.3" font-size="19" text-anchor="middle"><tspan x="630">User Graph</tspan><tspan x="630" dy="22.8">Service</tspan></text></a><a class="box app" data-id="user" href="../application-layer/#microservices"><rect x="16" y="579" width="120" height="62" rx="6"/><rect x="11" y="574" width="120" height="62" rx="6"/><rect x="6" y="569" width="120" height="62" rx="6"/><text x="66" y="595.3" font-size="19" text-anchor="middle"><tspan x="66">User Info</tspan><tspan x="66" dy="22.8">Service</tspan></text></a><a class="box app" data-id="search" href="../application-layer/#microservices"><rect x="578" y="579" width="124" height="62" rx="6"/><rect x="573" y="574" width="124" height="62" rx="6"/><rect x="568" y="569" width="124" height="62" rx="6"/><text x="630" y="595.3" font-size="19" text-anchor="middle"><tspan x="630">Search</tspan><tspan x="630" dy="22.8">Service</tspan></text></a><a class="box app" data-id="note" href="../application-layer/#microservices"><rect x="578" y="689" width="124" height="62" rx="6"/><rect x="573" y="684" width="124" height="62" rx="6"/><rect x="568" y="679" width="124" height="62" rx="6"/><text x="630" y="705.3" font-size="19" text-anchor="middle"><tspan x="630">Notification</tspan><tspan x="630" dy="22.8">Service</tspan></text></a><a class="box cache" data-id="cache" href="../cache/"><rect x="292" y="638" width="112" height="64" rx="6"/><rect x="287" y="633" width="112" height="64" rx="6"/><rect x="282" y="628" width="112" height="64" rx="6"/><text x="338" y="655.3" font-size="19" text-anchor="middle"><tspan x="338">Memory</tspan><tspan x="338" dy="22.8">Cache</tspan></text></a><a class="box db" data-id="sqlr" href="../database/#master-slave-replication"><path d="M201 818a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path d="M196 813a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path d="M191 808a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path class="lid" d="M191 808a54 12 0 0 0 108 0"/><text x="245" y="841.9" font-size="19" text-anchor="middle"><tspan x="245">SQL</tspan><tspan x="245" dy="22.8">Read</tspan><tspan x="245" dy="22.8">Replicas</tspan></text></a><a class="box db" data-id="sqlw" href="../database/#master-slave-replication"><path d="M361 813a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path d="M356 808a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path class="lid" d="M356 808a54 12 0 0 0 108 0"/><text x="410" y="834.8" font-size="16" text-anchor="middle"><tspan x="410">SQL</tspan><tspan x="410" dy="19.2">Write</tspan><tspan x="410" dy="19.2">Master-</tspan><tspan x="410" dy="19.2">Slave</tspan></text></a><g class="box db" data-id="obj"><path d="M548 810a52 12 0 0 1 104 0v80a52 12 0 0 1 -104 0z"/><path class="lid" d="M548 810a52 12 0 0 0 104 0"/><text x="600" y="853.3" font-size="19" text-anchor="middle"><tspan x="600">Object</tspan><tspan x="600" dy="22.8">Store</tspan></text></g></svg>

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

The **Fanout Service** is a potential bottleneck.  Twitter users with millions of followers could take several minutes to have their tweets go through the fanout process.  This could lead to race conditions with @replies to the tweet, which we could mitigate by re-ordering the tweets at serve time.

We could also avoid fanning out tweets from highly-followed users.  Instead, we could search to find tweets for highly-followed users, merge the search results with the user's home timeline results, then re-order the tweets at serve time.

Additional optimizations include:

* Keep only several hundred tweets for each home timeline in the **Memory Cache**
* Keep only active users' home timeline info in the **Memory Cache**
    * If a user was not previously active in the past 30 days, we could rebuild the timeline from the **SQL Database**
        * Query the **User Graph Service** to determine who the user is following
        * Get the tweets from the **SQL Database** and add them to the **Memory Cache**
* Store only a month of tweets in the **Tweet Info Service**
* Store only active users in the **User Info Service**
* The **Search Cluster** would likely need to keep the tweets in memory to keep latency low

We'll also want to address the bottleneck with the **SQL Database**.

Although the **Memory Cache** should reduce the load on the database, it is unlikely the **SQL Read Replicas** alone would be enough to handle the cache misses.  We'll probably need to employ additional SQL scaling patterns.

The high volume of writes would overwhelm a single **SQL Write Master-Slave**, also pointing to a need for additional scaling techniques.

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
