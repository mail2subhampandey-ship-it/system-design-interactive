---
title: "Design the data structures for a social network"
---

*Note: This document links directly to relevant areas found in the [system design topics](../index-of-system-design-topics/) to avoid duplication.  Refer to the linked content for general talking points, tradeoffs, and alternatives.*

## Step 1: Outline use cases and constraints

> Gather requirements and scope the problem.
> Ask questions to clarify use cases and constraints.
> Discuss assumptions.

Without an interviewer to address clarifying questions, we'll define some use cases and constraints.

### Use cases

#### We'll scope the problem to handle only the following use cases

* **User** searches for someone and sees the shortest path to the searched person
* **Service** has high availability

### Constraints and assumptions

#### State assumptions

* Traffic is not evenly distributed
    * Some searches are more popular than others, while others are only executed once
* Graph data won't fit on a single machine
* Graph edges are unweighted
* 100 million users
* 50 friends per user average
* 1 billion friend searches per month

Exercise the use of more traditional systems - don't use graph-specific solutions such as [GraphQL](http://graphql.org/) or a graph database like [Neo4j](https://neo4j.com/)

#### Calculate usage

**Clarify with your interviewer if you should run back-of-the-envelope usage calculations.**

* 5 billion friend relationships
    * 100 million users * 50 friends per user average
* 400 search requests per second

Handy conversion guide:

* 2.5 million seconds per month
* 1 request per second = 2.5 million requests per month
* 40 requests per second = 100 million requests per month
* 400 requests per second = 1 billion requests per month

## Step 2: Create a high level design

> Outline a high level design with all important components.

<svg class="diagram" data-original="wxXyq2J.png" viewBox="0 0 640 400" role="group" aria-label="High level design. Client connects to Web Server; Web Server to Search API; Search API to User Graph Service; User Graph Service to Lookup Service and Person Server."><defs><marker id="d-wxXyq2J" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="client web" d="M190 60V118" marker-end="url(#d-wxXyq2J)"/><path class="edge" data-ends="web sapi" d="M160 180C160 228 80 228 80 276" marker-end="url(#d-wxXyq2J)"/><path class="edge" data-ends="sapi graph" d="M141 310H241" marker-end="url(#d-wxXyq2J)"/><path class="edge" data-ends="graph lookup" d="M377 302C429 302 429 260 481 260" marker-end="url(#d-wxXyq2J)"/><path class="edge" data-ends="graph person" d="M377 318C429 318 429 360 481 360" marker-end="url(#d-wxXyq2J)"/><g class="box user" data-id="client"><rect x="125" y="9" width="130" height="50" rx="6"/><text x="190" y="40.6" font-size="19" text-anchor="middle"><tspan x="190">Client</tspan></text></g><a class="box app" data-id="web" href="../reverse-proxy-web-server/"><rect x="107.5" y="121" width="165" height="58" rx="6"/><text x="190" y="156.7" font-size="19" text-anchor="middle"><tspan x="190">Web Server</tspan></text></a><a class="box app" data-id="sapi" href="../application-layer/"><rect x="20" y="279" width="120" height="62" rx="6"/><text x="80" y="316.6" font-size="19" text-anchor="middle"><tspan x="80">Search API</tspan></text></a><a class="box app" data-id="graph" href="../application-layer/#microservices"><rect x="244" y="279" width="132" height="62" rx="6"/><text x="310" y="305.3" font-size="19" text-anchor="middle"><tspan x="310">User Graph</tspan><tspan x="310" dy="22.8">Service</tspan></text></a><a class="box app" data-id="lookup" href="../application-layer/#microservices"><rect x="484" y="229" width="132" height="62" rx="6"/><text x="550" y="255.3" font-size="19" text-anchor="middle"><tspan x="550">Lookup</tspan><tspan x="550" dy="22.8">Service</tspan></text></a><g class="box app" data-id="person"><rect x="484" y="329" width="132" height="62" rx="6"/><text x="550" y="355.3" font-size="19" text-anchor="middle"><tspan x="550">Person</tspan><tspan x="550" dy="22.8">Server</tspan></text></g></svg>

## Step 3: Design core components

> Dive into details for each core component.

### Use case: User searches for someone and sees the shortest path to the searched person

**Clarify with your interviewer how much code you are expected to write**.

Without the constraint of millions of users (vertices) and billions of friend relationships (edges), we could solve this unweighted shortest path task with a general BFS approach:

<div class="langs">
<div class="lang-tabs" role="group" aria-label="Programming language"><button type="button" data-lang="java" aria-pressed="true">Java</button><button type="button" data-lang="python" aria-pressed="false">Python (original)</button></div>

```java
class Graph {

    List<String> shortestPath(Node source, Node dest) {
        if (source == null || dest == null) {
            return null;
        }
        if (source == dest) {
            return List.of(source.key);
        }
        Map<String, String> prevNodeKeys = findPrevNodeKeys(source, dest);
        if (prevNodeKeys == null) {
            return null;
        }
        List<String> pathIds = new ArrayList<>();
        pathIds.add(dest.key);
        String prevNodeKey = prevNodeKeys.get(dest.key);
        while (prevNodeKey != null) {
            pathIds.add(prevNodeKey);
            prevNodeKey = prevNodeKeys.get(prevNodeKey);
        }
        Collections.reverse(pathIds);
        return pathIds;
    }

    private Map<String, String> findPrevNodeKeys(Node source, Node dest) {
        Queue<Node> queue = new ArrayDeque<>();
        queue.add(source);
        Map<String, String> prevNodeKeys = new HashMap<>();
        prevNodeKeys.put(source.key, null);
        source.visitState = State.VISITED;
        while (!queue.isEmpty()) {
            Node node = queue.remove();
            if (node == dest) {
                return prevNodeKeys;
            }
            for (Node adjNode : node.adjNodes.values()) {
                if (adjNode.visitState == State.UNVISITED) {
                    queue.add(adjNode);
                    prevNodeKeys.put(adjNode.key, node.key);
                    adjNode.visitState = State.VISITED;
                }
            }
        }
        return null;
    }
}
```

```python
class Graph(Graph):

    def shortest_path(self, source, dest):
        if source is None or dest is None:
            return None
        if source is dest:
            return [source.key]
        prev_node_keys = self._shortest_path(source, dest)
        if prev_node_keys is None:
            return None
        else:
            path_ids = [dest.key]
            prev_node_key = prev_node_keys[dest.key]
            while prev_node_key is not None:
                path_ids.append(prev_node_key)
                prev_node_key = prev_node_keys[prev_node_key]
            return path_ids[::-1]

    def _shortest_path(self, source, dest):
        queue = deque()
        queue.append(source)
        prev_node_keys = {source.key: None}
        source.visit_state = State.visited
        while queue:
            node = queue.popleft()
            if node is dest:
                return prev_node_keys
            prev_node = node
            for adj_node in node.adj_nodes.values():
                if adj_node.visit_state == State.unvisited:
                    queue.append(adj_node)
                    prev_node_keys[adj_node.key] = prev_node.key
                    adj_node.visit_state = State.visited
        return None
```

</div>



We won't be able to fit all users on the same machine, we'll need to [shard](../database/#sharding) users across **Person Servers** and access them with a **Lookup Service**.

* The **Client** sends a request to the **Web Server**, running as a [reverse proxy](../reverse-proxy-web-server/)
* The **Web Server** forwards the request to the **Search API** server
* The **Search API** server forwards the request to the **User Graph Service**
* The **User Graph Service** does the following:
    * Uses the **Lookup Service** to find the **Person Server** where the current user's info is stored
    * Finds the appropriate **Person Server** to retrieve the current user's list of `friend_ids`
    * Runs a BFS search using the current user as the `source` and the current user's `friend_ids` as the ids for each `adjacent_node`
    * To get the `adjacent_node` from a given id:
        * The **User Graph Service** will *again* need to communicate with the **Lookup Service** to determine which **Person Server** stores the`adjacent_node` matching the given id (potential for optimization)

**Clarify with your interviewer how much code you should be writing**.

**Note**: Error handling is excluded below for simplicity.  Ask if you should code proper error handing.

**Lookup Service** implementation:

<div class="langs">
<div class="lang-tabs" role="group" aria-label="Programming language"><button type="button" data-lang="java" aria-pressed="true">Java</button><button type="button" data-lang="python" aria-pressed="false">Python (original)</button></div>

```java
abstract class LookupService {
    private final Map<Long, PersonServer> lookup = initLookup();  // key: person_id, value: person_server

    abstract Map<Long, PersonServer> initLookup();

    PersonServer lookupPersonServer(long personId) {
        return lookup.get(personId);
    }
}
```

```python
class LookupService(object):

    def __init__(self):
        self.lookup = self._init_lookup()  # key: person_id, value: person_server

    def _init_lookup(self):
        ...

    def lookup_person_server(self, person_id):
        return self.lookup[person_id]
```

</div>



**Person Server** implementation:

<div class="langs">
<div class="lang-tabs" role="group" aria-label="Programming language"><button type="button" data-lang="java" aria-pressed="true">Java</button><button type="button" data-lang="python" aria-pressed="false">Python (original)</button></div>

```java
class PersonServer {
    private final Map<Long, Person> people = new HashMap<>();  // key: person_id, value: person

    void addPerson(Person person) {
        // ...
    }

    List<Person> people(List<Long> ids) {
        List<Person> results = new ArrayList<>();
        for (Long id : ids) {
            if (people.containsKey(id)) {
                results.add(people.get(id));
            }
        }
        return results;
    }
}
```

```python
class PersonServer(object):

    def __init__(self):
        self.people = {}  # key: person_id, value: person

    def add_person(self, person):
        ...

    def people(self, ids):
        results = []
        for id in ids:
            if id in self.people:
                results.append(self.people[id])
        return results
```

</div>



**Person** implementation:

<div class="langs">
<div class="lang-tabs" role="group" aria-label="Programming language"><button type="button" data-lang="java" aria-pressed="true">Java</button><button type="button" data-lang="python" aria-pressed="false">Python (original)</button></div>

```java
class Person {
    final long id;
    final String name;
    final List<Long> friendIds;

    Person(long id, String name, List<Long> friendIds) {
        this.id = id;
        this.name = name;
        this.friendIds = friendIds;
    }
}
```

```python
class Person(object):

    def __init__(self, id, name, friend_ids):
        self.id = id
        self.name = name
        self.friend_ids = friend_ids
```

</div>



**User Graph Service** implementation:

<div class="langs">
<div class="lang-tabs" role="group" aria-label="Programming language"><button type="button" data-lang="java" aria-pressed="true">Java</button><button type="button" data-lang="python" aria-pressed="false">Python (original)</button></div>

```java
class UserGraphService {
    private final LookupService lookupService;

    UserGraphService(LookupService lookupService) {
        this.lookupService = lookupService;
    }

    Person person(long personId) {
        PersonServer personServer = lookupService.lookupPersonServer(personId);
        return personServer.people(List.of(personId)).get(0);
    }

    List<Long> shortestPath(Long sourceKey, Long destKey) {
        if (sourceKey == null || destKey == null) {
            return null;
        }
        if (sourceKey.equals(destKey)) {
            return List.of(sourceKey);
        }
        Map<Long, Long> prevNodeKeys = findPrevNodeKeys(sourceKey, destKey);
        if (prevNodeKeys == null) {
            return null;
        }
        // Iterate through the path_ids backwards, starting at dest_key
        List<Long> pathIds = new ArrayList<>();
        pathIds.add(destKey);
        Long prevNodeKey = prevNodeKeys.get(destKey);
        while (prevNodeKey != null) {
            pathIds.add(prevNodeKey);
            prevNodeKey = prevNodeKeys.get(prevNodeKey);
        }
        // Reverse the list since we iterated backwards
        Collections.reverse(pathIds);
        return pathIds;
    }

    private Map<Long, Long> findPrevNodeKeys(long sourceKey, long destKey) {
        // Use the id to get the Person
        Person source = person(sourceKey);
        // Update our bfs queue
        Queue<Person> queue = new ArrayDeque<>();
        queue.add(source);
        // prevNodeKeys keeps track of each hop from
        // the source_key to the dest_key
        Map<Long, Long> prevNodeKeys = new HashMap<>();
        prevNodeKeys.put(sourceKey, null);
        // We'll use visitedIds to keep track of which nodes we've
        // visited, which can be different from a typical bfs where
        // this can be stored in the node itself
        Set<Long> visitedIds = new HashSet<>();
        visitedIds.add(source.id);
        while (!queue.isEmpty()) {
            Person node = queue.remove();
            if (node.id == destKey) {
                return prevNodeKeys;
            }
            for (Long friendId : node.friendIds) {
                if (!visitedIds.contains(friendId)) {
                    Person friendNode = person(friendId);
                    queue.add(friendNode);
                    prevNodeKeys.put(friendId, node.id);
                    visitedIds.add(friendId);
                }
            }
        }
        return null;
    }
}
```

```python
class UserGraphService(object):

    def __init__(self, lookup_service):
        self.lookup_service = lookup_service

    def person(self, person_id):
        person_server = self.lookup_service.lookup_person_server(person_id)
        return person_server.people([person_id])

    def shortest_path(self, source_key, dest_key):
        if source_key is None or dest_key is None:
            return None
        if source_key is dest_key:
            return [source_key]
        prev_node_keys = self._shortest_path(source_key, dest_key)
        if prev_node_keys is None:
            return None
        else:
            # Iterate through the path_ids backwards, starting at dest_key
            path_ids = [dest_key]
            prev_node_key = prev_node_keys[dest_key]
            while prev_node_key is not None:
                path_ids.append(prev_node_key)
                prev_node_key = prev_node_keys[prev_node_key]
            # Reverse the list since we iterated backwards
            return path_ids[::-1]

    def _shortest_path(self, source_key, dest_key, path):
        # Use the id to get the Person
        source = self.person(source_key)
        # Update our bfs queue
        queue = deque()
        queue.append(source)
        # prev_node_keys keeps track of each hop from
        # the source_key to the dest_key
        prev_node_keys = {source_key: None}
        # We'll use visited_ids to keep track of which nodes we've
        # visited, which can be different from a typical bfs where
        # this can be stored in the node itself
        visited_ids = set()
        visited_ids.add(source.id)
        while queue:
            node = queue.popleft()
            if node.key is dest_key:
                return prev_node_keys
            prev_node = node
            for friend_id in node.friend_ids:
                if friend_id not in visited_ids:
                    friend_node = self.person(friend_id)
                    queue.append(friend_node)
                    prev_node_keys[friend_id] = prev_node.key
                    visited_ids.add(friend_id)
        return None
```

</div>



We'll use a public [**REST API**](../communication/#representational-state-transfer-rest):

```
$ curl https://social.com/api/v1/friend_search?person_id=1234
```

Response:

```
{
    "person_id": "100",
    "name": "foo",
    "link": "https://social.com/foo",
},
{
    "person_id": "53",
    "name": "bar",
    "link": "https://social.com/bar",
},
{
    "person_id": "1234",
    "name": "baz",
    "link": "https://social.com/baz",
},
```

For internal communications, we could use [Remote Procedure Calls](../communication/#remote-procedure-call-rpc).

## Step 4: Scale the design

> Identify and address bottlenecks, given the constraints.

<svg class="diagram" data-original="cdCv5g7.png" viewBox="0 0 690 665" role="group" aria-label="Scaled design. Client connects to DNS and Load Balancer; Load Balancer to Web Server; Web Server to Query API; Query API to User Graph Service and Memory Cache; User Graph Service to Lookup Service, Person Server and Memory Cache."><defs><marker id="d-cdCv5g7" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="client dns" d="M236 34H359" marker-end="url(#d-cdCv5g7)"/><path class="edge" data-ends="client lb" d="M170 60C170 96.5 230 96.5 230 133" marker-end="url(#d-cdCv5g7)"/><path class="edge" data-ends="lb web" d="M230 205V253" marker-end="url(#d-cdCv5g7)"/><path class="edge" data-ends="web query" d="M200 325C200 365.5 90 365.5 90 406" marker-end="url(#d-cdCv5g7)"/><path class="edge" data-ends="query cache" d="M90 482C90 528.5 212 528.5 212 575" marker-end="url(#d-cdCv5g7)"/><path class="edge" data-ends="graph cache" d="M330 482C330 528.5 248 528.5 248 575" marker-end="url(#d-cdCv5g7)"/><path class="edge" data-ends="query graph" d="M159 440H261" marker-end="url(#d-cdCv5g7)"/><path class="edge" data-ends="graph lookup" d="M407 432C464 432 464 390 521 390" marker-end="url(#d-cdCv5g7)"/><path class="edge" data-ends="graph person" d="M407 448C464 448 464 490 521 490" marker-end="url(#d-cdCv5g7)"/><g class="box user" data-id="client"><rect x="105" y="9" width="130" height="50" rx="6"/><text x="170" y="40.6" font-size="19" text-anchor="middle"><tspan x="170">Client</tspan></text></g><a class="box net" data-id="dns" href="../domain-name-system/"><rect x="362" y="9" width="116" height="50" rx="6"/><text x="420" y="40.6" font-size="19" text-anchor="middle"><tspan x="420">DNS</tspan></text></a><a class="box net" data-id="lb" href="../load-balancer/"><rect x="157.5" y="146" width="165" height="58" rx="6"/><rect x="152.5" y="141" width="165" height="58" rx="6"/><rect x="147.5" y="136" width="165" height="58" rx="6"/><text x="230" y="171.7" font-size="19" text-anchor="middle"><tspan x="230">Load Balancer</tspan></text></a><a class="box app" data-id="web" href="../reverse-proxy-web-server/"><rect x="157.5" y="266" width="165" height="58" rx="6"/><rect x="152.5" y="261" width="165" height="58" rx="6"/><rect x="147.5" y="256" width="165" height="58" rx="6"/><text x="230" y="291.6" font-size="19" text-anchor="middle"><tspan x="230">Web Server</tspan></text></a><a class="box app" data-id="query" href="../application-layer/"><rect x="42" y="419" width="116" height="62" rx="6"/><rect x="37" y="414" width="116" height="62" rx="6"/><rect x="32" y="409" width="116" height="62" rx="6"/><text x="90" y="446.6" font-size="19" text-anchor="middle"><tspan x="90">Query API</tspan></text></a><a class="box app" data-id="graph" href="../application-layer/#microservices"><rect x="274" y="419" width="132" height="62" rx="6"/><rect x="269" y="414" width="132" height="62" rx="6"/><rect x="264" y="409" width="132" height="62" rx="6"/><text x="330" y="435.3" font-size="19" text-anchor="middle"><tspan x="330">User Graph</tspan><tspan x="330" dy="22.8">Service</tspan></text></a><a class="box app" data-id="lookup" href="../application-layer/#microservices"><rect x="534" y="369" width="132" height="62" rx="6"/><rect x="529" y="364" width="132" height="62" rx="6"/><rect x="524" y="359" width="132" height="62" rx="6"/><text x="590" y="385.3" font-size="19" text-anchor="middle"><tspan x="590">Lookup</tspan><tspan x="590" dy="22.8">Service</tspan></text></a><g class="box app" data-id="person"><rect x="534" y="469" width="132" height="62" rx="6"/><rect x="529" y="464" width="132" height="62" rx="6"/><rect x="524" y="459" width="132" height="62" rx="6"/><text x="590" y="485.3" font-size="19" text-anchor="middle"><tspan x="590">Person</tspan><tspan x="590" dy="22.8">Server</tspan></text></g><a class="box cache" data-id="cache" href="../cache/"><rect x="186" y="588" width="108" height="64" rx="6"/><rect x="181" y="583" width="108" height="64" rx="6"/><rect x="176" y="578" width="108" height="64" rx="6"/><text x="230" y="605.3" font-size="19" text-anchor="middle"><tspan x="230">Memory</tspan><tspan x="230" dy="22.8">Cache</tspan></text></a></svg>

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
* [Consistency patterns](../consistency-patterns/)
* [Availability patterns](../availability-patterns/)

To address the constraint of 400 *average* read requests per second (higher at peak), person data can be served from a **Memory Cache** such as Redis or Memcached to reduce response times and to reduce traffic to downstream services.  This could be especially useful for people who do multiple searches in succession and for people who are well-connected.  Reading 1 MB sequentially from memory takes about 250 microseconds, while reading from SSD takes 4x and from disk takes 80x longer.<sup><a href="../appendix/#latency-numbers-every-programmer-should-know">1</a></sup>

Below are further optimizations:

* Store complete or partial BFS traversals to speed up subsequent lookups in the **Memory Cache**
* Batch compute offline then store complete or partial BFS traversals to speed up subsequent lookups in a **NoSQL Database**
* Reduce machine jumps by batching together friend lookups hosted on the same **Person Server**
    * [Shard](../database/#sharding) **Person Servers** by location to further improve this, as friends generally live closer to each other
* Do two BFS searches at the same time, one starting from the source, and one from the destination, then merge the two paths
* Start the BFS search from people with large numbers of friends, as they are more likely to reduce the number of [degrees of separation](https://en.wikipedia.org/wiki/Six_degrees_of_separation) between the current user and the search target
* Set a limit based on time or number of hops before asking the user if they want to continue searching, as searching could take a considerable amount of time in some cases
* Use a **Graph Database** such as [Neo4j](https://neo4j.com/) or a graph-specific query language such as [GraphQL](http://graphql.org/) (if there were no constraint preventing the use of **Graph Databases**)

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
