---
title: "Cache"
---

<p align="center">
  <svg class="diagram" data-original="Q6z24La.png" viewBox="0 0 760 520" role="group" aria-label="The Client sends a request to the Dispatcher. The Dispatcher looks in the Cache; if the result is there it goes back to the Client, otherwise the request goes to a Worker in the Worker Pool and the result is stored in the Cache. Each Worker has its own storage."><defs><marker id="d-Q6z24La" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><rect class="group" x="470" y="10" width="280" height="430" rx="8"/><text class="small" x="482" y="32" font-size="18">Worker Pool</text><path class="edge" data-ends="c d" d="M138 250H246" marker-end="url(#d-Q6z24La)"/><path class="edge" data-ends="d c" d="M248 272H139" marker-end="url(#d-Q6z24La)"/><path class="edge" data-ends="d k" d="M310 292V404" marker-end="url(#d-Q6z24La)"/><path class="edge" data-ends="k d" d="M332 406V294" marker-end="url(#d-Q6z24La)"/><path class="edge dash" data-ends="d w1" d="M330 228C360 130 420 80 496 80" marker-end="url(#d-Q6z24La)"/><path class="edge dash" data-ends="w1 d" d="M497 100C430 100 380 150 352 227" marker-end="url(#d-Q6z24La)"/><path class="edge dash" data-ends="d w2" d="M392 242C430 225 450 192 496 192" marker-end="url(#d-Q6z24La)"/><path class="edge dash" data-ends="w2 d" d="M497 212C460 212 440 245 394 255" marker-end="url(#d-Q6z24La)"/><path class="edge dash" data-ends="d w3" d="M392 268C440 280 440 365 496 365" marker-end="url(#d-Q6z24La)"/><path class="edge dash" data-ends="w3 d" d="M497 385C420 385 430 300 394 282" marker-end="url(#d-Q6z24La)"/><path class="edge" data-ends="w1 s1" d="M622 90H674"/><path class="edge" data-ends="w2 s2" d="M622 200H674"/><path class="edge" data-ends="w3 s3" d="M622 375H674"/><g class="box user" data-id="c"><rect x="15" y="230" width="120" height="60" rx="6"/><text x="75" y="266.6" font-size="19" text-anchor="middle"><tspan x="75">Client</tspan></text></g><a class="box net" data-id="d" href="../load-balancer/"><rect x="250" y="230" width="140" height="60" rx="6"/><text x="320" y="266.6" font-size="19" text-anchor="middle"><tspan x="320">Dispatcher</tspan></text></a><a class="box cache" data-id="k" href="../cache/"><rect x="255" y="408" width="130" height="64" rx="6"/><text x="320" y="446.6" font-size="19" text-anchor="middle"><tspan x="320">Cache</tspan></text></a><g class="box app" data-id="w1"><rect x="500" y="62" width="120" height="56" rx="6"/><text x="560" y="96.7" font-size="19" text-anchor="middle"><tspan x="560">Worker</tspan></text></g><g class="box app" data-id="w2"><rect x="500" y="172" width="120" height="56" rx="6"/><text x="560" y="206.7" font-size="19" text-anchor="middle"><tspan x="560">Worker</tspan></text></g><g class="box app" data-id="w3"><rect x="500" y="347" width="120" height="56" rx="6"/><text x="560" y="381.6" font-size="19" text-anchor="middle"><tspan x="560">Worker</tspan></text></g><g class="box db" data-id="s1"><path d="M675 72a25 12 0 0 1 50 0v36a25 12 0 0 1 -50 0z"/><path class="lid" d="M675 72a25 12 0 0 0 50 0"/><text x="700" y="104.7" font-size="19" text-anchor="middle"><tspan x="700"></tspan></text></g><g class="box db" data-id="s2"><path d="M675 182a25 12 0 0 1 50 0v36a25 12 0 0 1 -50 0z"/><path class="lid" d="M675 182a25 12 0 0 0 50 0"/><text x="700" y="214.7" font-size="19" text-anchor="middle"><tspan x="700"></tspan></text></g><g class="box db" data-id="s3"><path d="M675 357a25 12 0 0 1 50 0v36a25 12 0 0 1 -50 0z"/><path class="lid" d="M675 357a25 12 0 0 0 50 0"/><text x="700" y="389.6" font-size="19" text-anchor="middle"><tspan x="700"></tspan></text></g><text x="20" y="78.3" font-size="15" class="small"><tspan x="20">1) Lookup cache</tspan><tspan x="20" dy="18.0">2) If found result, return to client</tspan><tspan x="20" dy="18.0">3) Otherwise, forward to worker,</tspan><tspan x="20" dy="18.0">     store result to cache</tspan></text><text x="555" y="290.3" font-size="15" class="small"><tspan x="555">⋮</tspan></text></svg>
  <br/>
  <i><a href="http://horicky.blogspot.com/2010/10/scalable-system-design-patterns.html">Source: Scalable system design patterns</a></i>
</p>

Caching improves page load times and can reduce the load on your servers and databases.  In this model, the dispatcher will first lookup if the request has been made before and try to find the previous result to return, in order to save the actual execution.

Databases often benefit from a uniform distribution of reads and writes across its partitions.  Popular items can skew the distribution, causing bottlenecks.  Putting a cache in front of a database can help absorb uneven loads and spikes in traffic.

### Client caching

Caches can be located on the client side (OS or browser), [server side](../reverse-proxy-web-server/), or in a distinct cache layer.

### CDN caching

[CDNs](../content-delivery-network/) are considered a type of cache.

### Web server caching

[Reverse proxies](../reverse-proxy-web-server/) and caches such as [Varnish](https://www.varnish-cache.org/) can serve static and dynamic content directly.  Web servers can also cache requests, returning responses without having to contact application servers.

### Database caching

Your database usually includes some level of caching in a default configuration, optimized for a generic use case.  Tweaking these settings for specific usage patterns can further boost performance.

### Application caching

In-memory caches such as Memcached and Redis are key-value stores between your application and your data storage.  Since the data is held in RAM, it is much faster than typical databases where data is stored on disk.  RAM is more limited than disk, so [cache invalidation](https://en.wikipedia.org/wiki/Cache_algorithms) algorithms such as [least recently used (LRU)](https://en.wikipedia.org/wiki/Cache_replacement_policies#Least_recently_used_(LRU)) can help invalidate 'cold' entries and keep 'hot' data in RAM. <a class="extra" href="/system-design-interactive/more-topics/cache-eviction-policy/">Read more: Cache eviction policy</a>

Redis has the following additional features:

* Persistence option
* Built-in data structures such as sorted sets and lists

There are multiple levels you can cache that fall into two general categories: **database queries** and **objects**:

* Row level
* Query-level
* Fully-formed serializable objects
* Fully-rendered HTML

Generally, you should try to avoid file-based caching, as it makes cloning and auto-scaling more difficult.

### Caching at the database query level

Whenever you query the database, hash the query as a key and store the result to the cache.  This approach suffers from expiration issues:

* Hard to delete a cached result with complex queries
* If one piece of data changes such as a table cell, you need to delete all cached queries that might include the changed cell

### Caching at the object level

See your data as an object, similar to what you do with your application code.  Have your application assemble the dataset from the database into a class instance or a data structure(s):

* Remove the object from cache if its underlying data has changed
* Allows for asynchronous processing: workers assemble objects by consuming the latest cached object

Suggestions of what to cache:

* User sessions
* Fully rendered web pages
* Activity streams
* User graph data

### When to update the cache

Since you can only store a limited amount of data in cache, you'll need to determine which cache update strategy works best for your use case.

#### Cache-aside

<p align="center">
  <svg class="diagram" data-original="ONjORqk.png" viewBox="0 0 560 250" role="group" aria-label="The Client talks to both the Cache and the Storage directly."><defs><marker id="d-ONjORqk" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="c k" d="M164 115C280 110 290 55 392 55" marker-start="url(#d-ONjORqk)" marker-end="url(#d-ONjORqk)"/><path class="edge" data-ends="c s" d="M164 135C280 140 290 185 392 185" marker-start="url(#d-ONjORqk)" marker-end="url(#d-ONjORqk)"/><g class="box user" data-id="c"><rect x="20" y="90" width="140" height="70" rx="6"/><text x="90" y="131.7" font-size="19" text-anchor="middle"><tspan x="90">Client</tspan></text></g><a class="box cache" data-id="k" href="../cache/"><rect x="395" y="20" width="130" height="70" rx="6"/><text x="460" y="61.6" font-size="19" text-anchor="middle"><tspan x="460">Cache</tspan></text></a><a class="box db" data-id="s" href="../database/"><path d="M395 147a65 12 0 0 1 130 0v76a65 12 0 0 1 -130 0z"/><path class="lid" d="M395 147a65 12 0 0 0 130 0"/><text x="460" y="199.7" font-size="19" text-anchor="middle"><tspan x="460">Storage</tspan></text></a></svg>
  <br/>
  <i><a href="http://www.slideshare.net/tmatyashovsky/from-cache-to-in-memory-data-grid-introduction-to-hazelcast">Source: From cache to in-memory data grid</a></i>
</p>

The application is responsible for reading and writing from storage.  The cache does not interact with storage directly.  The application does the following:

* Look for entry in cache, resulting in a cache miss
* Load entry from the database
* Add entry to cache
* Return entry

<div class="langs">
<div class="lang-tabs" role="group" aria-label="Programming language"><button type="button" data-lang="java" aria-pressed="true">Java</button><button type="button" data-lang="python" aria-pressed="false">Python (original)</button></div>

```java
User getUser(long userId) {
    String key = "user." + userId;
    String saved = cache.get(key);
    if (saved != null) {
        return gson.fromJson(saved, User.class);
    }
    User user = db.query("SELECT * FROM users WHERE user_id = ?", userId);
    if (user != null) {
        cache.set(key, gson.toJson(user));
    }
    return user;
}
```

```python
def get_user(self, user_id):
    user = cache.get("user.{0}", user_id)
    if user is None:
        user = db.query("SELECT * FROM users WHERE user_id = {0}", user_id)
        if user is not None:
            key = "user.{0}".format(user_id)
            cache.set(key, json.dumps(user))
    return user
```

</div>



[Memcached](https://memcached.org/) is generally used in this manner.

Subsequent reads of data added to cache are fast.  Cache-aside is also referred to as lazy loading.  Only requested data is cached, which avoids filling up the cache with data that isn't requested.

##### Disadvantage(s): cache-aside

* Each cache miss results in three trips, which can cause a noticeable delay. <a class="extra" href="/system-design-interactive/more-topics/cache-stampede/">Read more: Cache stampede</a>
* Data can become stale if it is updated in the database.  This issue is mitigated by setting a time-to-live (TTL) which forces an update of the cache entry, or by using write-through. <a class="extra" href="/system-design-interactive/more-topics/old-values-in-the-cache/">Read more: Old values in the cache</a>
* When a node fails, it is replaced by a new, empty node, increasing latency.

#### Write-through

<p align="center">
  <svg class="diagram" data-original="0vBc0hN.png" viewBox="0 0 520 440" role="group" aria-label="1. The User writes to the Cache. 2. The Cache stores in the DB. 3. The Cache returns to the User."><defs><marker id="d-0vBc0hN" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="u k" d="M248 66V177" marker-end="url(#d-0vBc0hN)"/><path class="edge" data-ends="k u" d="M272 179V67" marker-end="url(#d-0vBc0hN)"/><path class="edge" data-ends="k d" d="M260 241V327" marker-end="url(#d-0vBc0hN)"/><g class="box user" data-id="u"><rect x="195" y="8" width="130" height="56" rx="6"/><text x="260" y="42.6" font-size="19" text-anchor="middle"><tspan x="260">User</tspan></text></g><a class="box cache" data-id="k" href="../cache/"><rect x="195" y="180" width="130" height="60" rx="6"/><text x="260" y="216.7" font-size="19" text-anchor="middle"><tspan x="260">Cache</tspan></text></a><a class="box db" data-id="d" href="../database/"><path d="M205 342a55 12 0 0 1 110 0v76a55 12 0 0 1 -110 0z"/><path class="lid" d="M205 342a55 12 0 0 0 110 0"/><text x="260" y="394.6" font-size="19" text-anchor="middle"><tspan x="260">DB</tspan></text></a><text x="104" y="125.3" font-size="15" class="small"><tspan x="104">1. Write to cache</tspan></text><text x="288" y="125.3" font-size="15" class="small"><tspan x="288">3. Return to user</tspan></text><text x="276" y="287.3" font-size="15" class="small"><tspan x="276">2. Store in DB</tspan></text></svg>
  <br/>
  <i><a href="http://www.slideshare.net/jboner/scalability-availability-stability-patterns/">Source: Scalability, availability, stability, patterns</a></i>
</p>

The application uses the cache as the main data store, reading and writing data to it, while the cache is responsible for reading and writing to the database:

* Application adds/updates entry in cache
* Cache synchronously writes entry to data store
* Return

Application code:

<div class="langs">
<div class="lang-tabs" role="group" aria-label="Programming language"><button type="button" data-lang="java" aria-pressed="true">Java</button><button type="button" data-lang="python" aria-pressed="false">Python (original)</button></div>

```java
setUser(12345, Map.of("foo", "bar"));
```

```python
set_user(12345, {"foo":"bar"})
```

</div>



Cache code:

<div class="langs">
<div class="lang-tabs" role="group" aria-label="Programming language"><button type="button" data-lang="java" aria-pressed="true">Java</button><button type="button" data-lang="python" aria-pressed="false">Python (original)</button></div>

```java
void setUser(long userId, Map<String, String> values) {
    User user = db.query("UPDATE Users WHERE id = ?", userId, values);
    cache.set(userId, user);
}
```

```python
def set_user(user_id, values):
    user = db.query("UPDATE Users WHERE id = {0}", user_id, values)
    cache.set(user_id, user)
```

</div>



Write-through is a slow overall operation due to the write operation, but subsequent reads of just written data are fast.  Users are generally more tolerant of latency when updating data than reading data.  Data in the cache is not stale.

##### Disadvantage(s): write through

* When a new node is created due to failure or scaling, the new node will not cache entries until the entry is updated in the database.  Cache-aside in conjunction with write through can mitigate this issue.
* Most data written might never be read, which can be minimized with a TTL.

#### Write-behind (write-back)

<p align="center">
  <svg class="diagram" data-original="rgSrvjG.png" viewBox="0 0 720 500" role="group" aria-label="1. The User writes to the Cache. 2. The Cache adds an event to the Queue. 3. The Cache returns to the User. 4. Asynchronously, the Event processor selects and executes the event, which goes to the DB."><defs><marker id="d-rgSrvjG" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="u k" d="M218 66V167" marker-end="url(#d-rgSrvjG)"/><path class="edge" data-ends="k u" d="M242 169V67" marker-end="url(#d-rgSrvjG)"/><path class="edge" data-ends="k q" d="M296 200H537" marker-end="url(#d-rgSrvjG)"/><path class="edge" data-ends="q e" d="M610 232C620 300 590 330 549 330" marker-start="url(#d-rgSrvjG)" marker-end="url(#d-rgSrvjG)"/><path class="edge" data-ends="e d" d="M413 330C300 330 230 335 230 387" marker-end="url(#d-rgSrvjG)"/><g class="box user" data-id="u"><rect x="165" y="8" width="130" height="56" rx="6"/><text x="230" y="42.6" font-size="19" text-anchor="middle"><tspan x="230">User</tspan></text></g><a class="box cache" data-id="k" href="../cache/"><rect x="165" y="170" width="130" height="60" rx="6"/><text x="230" y="206.7" font-size="19" text-anchor="middle"><tspan x="230">Cache</tspan></text></a><a class="box net" data-id="q" href="../asynchronism/#message-queues"><rect x="540" y="170" width="120" height="60" rx="6"/><text x="600" y="206.7" font-size="19" text-anchor="middle"><tspan x="600">Queue</tspan></text></a><a class="box app" data-id="e" href="../asynchronism/#task-queues"><rect x="415" y="298" width="130" height="64" rx="6"/><text x="480" y="325.3" font-size="19" text-anchor="middle"><tspan x="480">Event</tspan><tspan x="480" dy="22.8">processor</tspan></text></a><a class="box db" data-id="d" href="../database/"><path d="M175 402a55 12 0 0 1 110 0v76a55 12 0 0 1 -110 0z"/><path class="lid" d="M175 402a55 12 0 0 0 110 0"/><text x="230" y="454.6" font-size="19" text-anchor="middle"><tspan x="230">DB</tspan></text></a><text x="74" y="120.3" font-size="15" class="small"><tspan x="74">1. Write to cache</tspan></text><text x="258" y="120.3" font-size="15" class="small"><tspan x="258">3. Return to user</tspan></text><text x="345" y="183.3" font-size="15" class="small"><tspan x="345">2. Add event to queue</tspan></text><text x="330" y="391.3" font-size="15" class="small"><tspan x="330">4. Asynchronously:</tspan><tspan x="330" dy="18.0">select and execute event</tspan></text></svg>
  <br/>
  <i><a href="http://www.slideshare.net/jboner/scalability-availability-stability-patterns/">Source: Scalability, availability, stability, patterns</a></i>
</p>

In write-behind, the application does the following:

* Add/update entry in cache
* Asynchronously write entry to the data store, improving write performance

##### Disadvantage(s): write-behind

* There could be data loss if the cache goes down prior to its contents hitting the data store.
* It is more complex to implement write-behind than it is to implement cache-aside or write-through.

#### Refresh-ahead

<p align="center">
  <svg class="diagram" data-original="kxtjqgE.png" viewBox="0 0 640 140" role="group" aria-label="The Storage refreshes the Cache, and the Cache answers the Client."><defs><marker id="d-kxtjqgE" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="k c" d="M259 70H148" marker-end="url(#d-kxtjqgE)"/><path class="edge dash" data-ends="s k" d="M494 70H393" marker-end="url(#d-kxtjqgE)"/><g class="box user" data-id="c"><rect x="15" y="35" width="130" height="70" rx="6"/><text x="80" y="76.7" font-size="19" text-anchor="middle"><tspan x="80">Client</tspan></text></g><a class="box cache" data-id="k" href="../cache/"><rect x="260" y="35" width="130" height="70" rx="6"/><text x="325" y="76.7" font-size="19" text-anchor="middle"><tspan x="325">Cache</tspan></text></a><a class="box db" data-id="s" href="../database/"><path d="M495 32a65 12 0 0 1 130 0v76a65 12 0 0 1 -130 0z"/><path class="lid" d="M495 32a65 12 0 0 0 130 0"/><text x="560" y="84.7" font-size="19" text-anchor="middle"><tspan x="560">Storage</tspan></text></a></svg>
  <br/>
  <i><a href="http://www.slideshare.net/tmatyashovsky/from-cache-to-in-memory-data-grid-introduction-to-hazelcast">Source: From cache to in-memory data grid</a></i>
</p>

You can configure the cache to automatically refresh any recently accessed cache entry prior to its expiration.

Refresh-ahead can result in reduced latency vs read-through if the cache can accurately predict which items are likely to be needed in the future.

##### Disadvantage(s): refresh-ahead

* Not accurately predicting which items are likely to be needed in the future can result in reduced performance than without refresh-ahead.

### Disadvantage(s): cache

* Need to maintain consistency between caches and the source of truth such as the database through [cache invalidation](https://en.wikipedia.org/wiki/Cache_algorithms).
* Cache invalidation is a difficult problem, there is additional complexity associated with when to update the cache. <a class="extra" href="/system-design-interactive/more-topics/old-values-in-the-cache/">Read more: Old values in the cache</a>
* Need to make application changes such as adding Redis or memcached.

### Source(s) and further reading

* [From cache to in-memory data grid](http://www.slideshare.net/tmatyashovsky/from-cache-to-in-memory-data-grid-introduction-to-hazelcast)
* [Scalable system design patterns](http://horicky.blogspot.com/2010/10/scalable-system-design-patterns.html)
* [Introduction to architecting systems for scale](http://lethain.com/introduction-to-architecting-systems-for-scale/)
* [Scalability, availability, stability, patterns](http://www.slideshare.net/jboner/scalability-availability-stability-patterns/)
* [Scalability](https://web.archive.org/web/20230126233752/https://www.lecloud.net/post/9246290032/scalability-for-dummies-part-3-cache) <a class="extra" href="/system-design-interactive/system-design-topics-start-here/scalability-articles/#part-3-caches" aria-label="Read our notes: Scalability articles">Read our notes</a>
* [AWS ElastiCache strategies](http://docs.aws.amazon.com/AmazonElastiCache/latest/UserGuide/Strategies.html)
* [Wikipedia](https://en.wikipedia.org/wiki/Cache_(computing))
