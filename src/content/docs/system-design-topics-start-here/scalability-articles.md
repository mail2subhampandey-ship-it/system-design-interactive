---
title: "Scalability articles: notes"
prev: {"link":"/system-design-interactive/system-design-topics-start-here/","label":"System design topics: start here"}
next: {"link":"/system-design-interactive/performance-vs-scalability/","label":"Performance vs scalability"}
---

These notes follow Sebastian Kreutzberger's four-part series "Scalability for Dummies" (2011) in the order he wrote it, rewritten in plain words. The originals: [clones](https://web.archive.org/web/20220530193911/https://www.lecloud.net/post/7295452622/scalability-for-dummies-part-1-clones), [databases](https://web.archive.org/web/20220602114024/https://www.lecloud.net/post/7994751381/scalability-for-dummies-part-2-database), [caches](https://web.archive.org/web/20230126233752/https://www.lecloud.net/post/9246290032/scalability-for-dummies-part-3-cache) and [asynchronism](https://web.archive.org/web/20220926171507/https://www.lecloud.net/post/9699762917/scalability-for-dummies-part-4-asynchronism).

**The series in one idea:** remove one bottleneck and the next one shows up. Clone your servers, and the database becomes slow. Fix the database, and big reads are still slow, so you add a cache. Some work is slow however you store it, so you do it before the user asks, or in the background.

## Part 1: Clones

Your servers sit behind a **load balancer**, which shares requests between them. Steve's first request may go to server 2, his next to server 9, and the one after that to server 2 again.

Steve must get the same answer from all of them. So every server must be a **clone**:

- It runs **exactly the same code** as the others.
- It keeps **nothing about users** on its own disk or in its own memory. That includes sessions and profile pictures.

<svg class="diagram" data-original="articles-clones" viewBox="0 0 640 440" role="group" aria-label="Users connect to the Load Balancer, which connects to three clones running the same code. All three clones connect to one session store outside them."><defs><marker id="d-articles-clones" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><rect class="group" x="20" y="196" width="600" height="116" rx="8"/><path class="edge" data-ends="u lb" d="M320 53V91" marker-end="url(#d-articles-clones)"/><path class="edge" data-ends="lb a" d="M270 150C250 185 120 170 120 215" marker-end="url(#d-articles-clones)"/><path class="edge" data-ends="lb b" d="M320 150V215" marker-end="url(#d-articles-clones)"/><path class="edge" data-ends="lb c" d="M370 150C390 185 520 170 520 215" marker-end="url(#d-articles-clones)"/><path class="edge" data-ends="a s" d="M120 274C120 350 190 380 247 380" marker-end="url(#d-articles-clones)"/><path class="edge" data-ends="b s" d="M320 274V332" marker-end="url(#d-articles-clones)"/><path class="edge" data-ends="c s" d="M520 274C520 350 450 380 393 380" marker-end="url(#d-articles-clones)"/><g class="box user" data-id="u"><rect x="255" y="7" width="130" height="46" rx="6"/><text x="320" y="36.6" font-size="19" text-anchor="middle"><tspan x="320">Users</tspan></text></g><a class="box net" data-id="lb" href="/system-design-interactive/load-balancer/"><rect x="235" y="94" width="170" height="56" rx="6"/><text x="320" y="128.7" font-size="19" text-anchor="middle"><tspan x="320">Load Balancer</tspan></text></a><g class="box app" data-id="a"><rect x="55" y="218" width="130" height="56" rx="6"/><text x="120" y="252.7" font-size="19" text-anchor="middle"><tspan x="120">Clone 1</tspan></text></g><g class="box app" data-id="b"><rect x="255" y="218" width="130" height="56" rx="6"/><text x="320" y="252.7" font-size="19" text-anchor="middle"><tspan x="320">Clone 2</tspan></text></g><g class="box app" data-id="c"><rect x="455" y="218" width="130" height="56" rx="6"/><text x="520" y="252.7" font-size="19" text-anchor="middle"><tspan x="520">Clone 3</tspan></text></g><g class="box db" data-id="s"><path d="M250 347a70 12 0 0 1 140 0v66a70 12 0 0 1 -140 0z"/><path class="lid" d="M250 347a70 12 0 0 0 140 0"/><text x="320" y="394.6" font-size="19" text-anchor="middle"><tspan x="320">Sessions</tspan></text></g><text x="180" y="299.3" font-size="15" class="small"><tspan x="180">Same code</tspan></text><text x="370" y="299.3" font-size="15" class="small"><tspan x="370">No user data</tspan></text></svg>

### Where do sessions go?

In one central store, outside the application servers but close to them, that every server can reach.

| Store | Good to know |
|---|---|
| **External database** | Works, but is the slower choice |
| **External persistent cache**, such as Redis | Faster. "Persistent" means it can also save its data to disk |

The lecture reaches the same answer under [shared storage](/system-design-interactive/system-design-topics-start-here/scalability-video-lecture/#option-1-shared-storage), and adds a warning: that one store can fail too.

### How do you update every server?

If one server misses an update, some users get old code. Use a deployment tool that updates all of them. The article suggests Capistrano, which comes from the Ruby world.

### How do you add a server quickly?

1. Set up one server properly.
2. Save a copy of its whole disk, called an **image**. Amazon's name for it is an AMI (Amazon Machine Image).
3. Start each new server from that image.
4. Put your latest code on it, because the image may be older than your code.

**What breaks:** you can now handle thousands of requests at once, but all those servers use one database. It gets slower and slower until it fails.

## Part 2: Databases

Adding more clones won't help here. The author assumes you use MySQL and gives you two paths.

| | Path 1: keep MySQL going | Path 2: stop using joins |
|---|---|---|
| **What you do** | Hire a database administrator. Copy the master to slaves, read from the slaves, write to the master, and keep adding RAM to the master | Store data so that no query needs a join. Stay on MySQL but use it like a NoSQL database, or move to one such as MongoDB or CouchDB |
| **Later** | Sharding, denormalization and SQL tuning | Your application code combines the data |
| **Catch** | Each new fix costs more money and time than the last | You have to change how you store data and write code |

A **join** is a query that combines rows from several tables. **Denormalization** means keeping extra copies of data so that one read finds everything it needs.

**When to choose:** the author prefers path 2, and early. Moving a small amount of data is easy, and there is less code to change.

The guide covers these under [replication](/system-design-interactive/database/#master-slave-replication), [sharding](/system-design-interactive/database/#sharding), [denormalization](/system-design-interactive/database/#denormalization), [SQL tuning](/system-design-interactive/database/#sql-tuning) and [NoSQL](/system-design-interactive/database/#nosql).

*Since the article: path 2 is no longer the automatic choice. The guide lists [reasons for each](/system-design-interactive/database/#sql-or-nosql).*

**What breaks:** even on path 2, requests slow down again as you grow. You need a cache.

## Part 3: Caches

You can store huge amounts of data now, but pages that fetch a lot of it are still slow.

A **cache** is a simple key-value store that sits between your application and your database. It is fast because it keeps everything **in RAM**. The article says Redis can do hundreds of thousands of reads per second on an ordinary server.

<svg class="diagram" data-original="articles-cache" viewBox="0 0 640 250" role="group" aria-label="The Application asks the Cache first. If the data is not there, it asks the Database."><defs><marker id="d-articles-cache" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="app c" d="M185 110C300 105 320 50 442 50" marker-end="url(#d-articles-cache)"/><path class="edge" data-ends="app d" d="M185 140C300 145 320 190 442 190" marker-end="url(#d-articles-cache)"/><g class="box app" data-id="app"><rect x="35" y="95" width="150" height="60" rx="6"/><text x="110" y="131.7" font-size="19" text-anchor="middle"><tspan x="110">Application</tspan></text></g><a class="box cache" data-id="c" href="/system-design-interactive/cache/"><rect x="445" y="20" width="130" height="60" rx="6"/><text x="510" y="56.6" font-size="19" text-anchor="middle"><tspan x="510">Cache</tspan></text></a><a class="box db" data-id="d" href="/system-design-interactive/database/"><path d="M445 157a65 12 0 0 1 130 0v66a65 12 0 0 1 -130 0z"/><path class="lid" d="M445 157a65 12 0 0 0 130 0"/><text x="510" y="204.7" font-size="19" text-anchor="middle"><tspan x="510">Database</tspan></text></a><text x="240" y="57.3" font-size="15" class="small"><tspan x="240">1. Ask first</tspan></text><text x="240" y="202.3" font-size="15" class="small"><tspan x="240">2. Only if it</tspan><tspan x="240" dy="18.0">is not there</tspan></text></svg>

1. Ask the cache first.
2. Only if the data isn't there, ask the database.

**Don't cache in files** on the application server. Each clone would have its own files, which makes it harder to add and remove servers.

There are two ways to decide what to save.

### Pattern 1: save query results

Save the result of each database query. The key is a **hash** of the query, which is a short code worked out from its text. Next time the same query runs, look for that key first.

**What breaks:** knowing what to delete. If one price changes, you must delete every saved result that might include that price. With complex queries, it is hard to know which ones those are.

### Pattern 2: save whole objects

This is the one the author recommends. Save the finished thing your code works with, not the separate query results.

Take a `Product` with prices, texts, pictures and reviews. Building it takes several queries. Build it once, then save the **whole product** under one key:

```python
def get_product(id):
    product = cache.get(f"product:{id}")
    if product is None:
        product = build_product_from_database(id)  # several queries
        cache.set(f"product:{id}", product)
    return product
```

When anything about the product changes, delete that one key.

| | Save query results | Save whole objects |
|---|---|---|
| **Key** | A hash of the query | The object's name, such as `product:42` |
| **When data changes** | Find every query that used it | Delete one key |
| **Work saved** | The query | The queries and putting the results together |

It also lets separate **worker servers** build the objects. The application just reads the newest copy and hardly touches the database.

<svg class="diagram" data-original="articles-workers" viewBox="0 0 640 200" role="group" aria-label="Workers read from the Database, build objects and save them in the Cache. The Application reads finished objects from the Cache."><defs><marker id="d-articles-workers" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="d w" d="M135 100H187" marker-end="url(#d-articles-workers)"/><path class="edge" data-ends="w c" d="M310 100H352" marker-end="url(#d-articles-workers)"/><path class="edge" data-ends="c a" d="M465 100H497" marker-end="url(#d-articles-workers)"/><a class="box db" data-id="d" href="/system-design-interactive/database/"><path d="M15 67a60 12 0 0 1 120 0v66a60 12 0 0 1 -120 0z"/><path class="lid" d="M15 67a60 12 0 0 0 120 0"/><text x="75" y="114.7" font-size="19" text-anchor="middle"><tspan x="75">Database</tspan></text></a><g class="box app" data-id="w"><rect x="200" y="80" width="110" height="60" rx="6"/><rect x="195" y="75" width="110" height="60" rx="6"/><rect x="190" y="70" width="110" height="60" rx="6"/><text x="245" y="106.7" font-size="19" text-anchor="middle"><tspan x="245">Workers</tspan></text></g><a class="box cache" data-id="c" href="/system-design-interactive/cache/"><rect x="355" y="70" width="110" height="60" rx="6"/><text x="410" y="106.7" font-size="19" text-anchor="middle"><tspan x="410">Cache</tspan></text></a><g class="box app" data-id="a"><rect x="500" y="70" width="130" height="60" rx="6"/><text x="565" y="106.7" font-size="19" text-anchor="middle"><tspan x="565">Application</tspan></text></g><text x="198" y="55.3" font-size="15" class="small"><tspan x="198">Build objects</tspan></text><text x="350" y="55.3" font-size="15" class="small"><tspan x="350">Finished objects</tspan></text></svg>

**Good things to save as objects:**

- User sessions
- Finished blog articles
- Activity streams
- Who is friends with whom

The guide covers both patterns under [query level](/system-design-interactive/cache/#caching-at-the-database-query-level) and [object level](/system-design-interactive/cache/#caching-at-the-object-level).

### Redis or Memcached?

- **Redis** can save its data to disk and has lists and sets built in. The author usually prefers it, and says it can sometimes replace the database.
- **Memcached** only caches, and is easy to scale. Choose it if a cache is all you need.

**What breaks:** a cache helps only after something has been built once. Some work takes minutes, and nobody should wait on a page for that.

## Part 4: Asynchronism

You go to a bakery for bread. There is none, and they ask you to come back in two hours. **Asynchronism** is how you avoid making people wait like that. There are two ways.

### Way 1: do the work before anyone asks

The bakery bakes at night and sells in the morning.

On a website, this means turning pages that are built on request into **ready-made HTML files**. Build them whenever the content changes, or with a script that runs on a schedule, such as every hour. Put the files on a [CDN](/system-design-interactive/content-delivery-network/) and, the author says, the site can handle millions of visitors an hour.

<svg class="diagram" data-original="articles-precompute" viewBox="0 0 640 190" role="group" aria-label="A script runs on a schedule and builds HTML files. The files go to the CDN, which serves Visitors."><defs><marker id="d-articles-precompute" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="s h" d="M130 100H182" marker-end="url(#d-articles-precompute)"/><path class="edge" data-ends="h c" d="M315 100H357" marker-end="url(#d-articles-precompute)"/><path class="edge" data-ends="v c" d="M505 100H463" marker-end="url(#d-articles-precompute)"/><g class="box app" data-id="s"><rect x="20" y="70" width="110" height="60" rx="6"/><text x="75" y="106.7" font-size="19" text-anchor="middle"><tspan x="75">Script</tspan></text></g><g class="box app" data-id="h"><rect x="195" y="80" width="120" height="60" rx="6"/><rect x="190" y="75" width="120" height="60" rx="6"/><rect x="185" y="70" width="120" height="60" rx="6"/><text x="245" y="106.7" font-size="19" text-anchor="middle"><tspan x="245">HTML files</tspan></text></g><a class="box net" data-id="c" href="/system-design-interactive/content-delivery-network/"><rect x="360" y="70" width="100" height="60" rx="6"/><text x="410" y="106.7" font-size="19" text-anchor="middle"><tspan x="410">CDN</tspan></text></a><g class="box user" data-id="v"><rect x="505" y="70" width="120" height="60" rx="6"/><text x="565" y="106.7" font-size="19" text-anchor="middle"><tspan x="565">Visitors</tspan></text></g><text x="38" y="55.3" font-size="15" class="small"><tspan x="38">Every hour</tspan></text></svg>

This suits content that is **the same for everyone**. The lecture's example is [Craigslist](/system-design-interactive/system-design-topics-start-here/scalability-video-lecture/#save-finished-pages-as-html-files).

### Way 2: do the work in the background

Someone wants a birthday cake with "Happy Birthday, Steve!" on it. The bakery can't bake that in advance, so it takes the order and asks the customer to come back tomorrow.

On a website, this is for slow work that **one user has just asked for**.

<svg class="diagram" data-original="articles-queue" viewBox="0 0 640 370" role="group" aria-label="The User asks the Website for slow work. The Website puts a job on the Job queue and answers straight away. Workers take the job from the queue, do it, and signal to the Website that it is done. The Website tells the User."><defs><marker id="d-articles-queue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="u f" d="M135 98H252" marker-end="url(#d-articles-queue)"/><path class="edge" data-ends="f u" d="M255 124H138" marker-end="url(#d-articles-queue)"/><path class="edge" data-ends="f q" d="M385 110H482" marker-end="url(#d-articles-queue)"/><path class="edge" data-ends="q w" d="M550 140V267" marker-end="url(#d-articles-queue)"/><path class="edge" data-ends="w f" d="M490 300C380 300 320 250 320 143" marker-end="url(#d-articles-queue)"/><g class="box user" data-id="u"><rect x="25" y="82" width="110" height="56" rx="6"/><text x="80" y="116.7" font-size="19" text-anchor="middle"><tspan x="80">User</tspan></text></g><g class="box app" data-id="f"><rect x="255" y="80" width="130" height="60" rx="6"/><text x="320" y="116.7" font-size="19" text-anchor="middle"><tspan x="320">Website</tspan></text></g><a class="box net" data-id="q" href="/system-design-interactive/asynchronism/#message-queues"><rect x="485" y="80" width="130" height="60" rx="6"/><text x="550" y="116.7" font-size="19" text-anchor="middle"><tspan x="550">Job queue</tspan></text></a><a class="box app" data-id="w" href="/system-design-interactive/asynchronism/#task-queues"><rect x="500" y="280" width="120" height="60" rx="6"/><rect x="495" y="275" width="120" height="60" rx="6"/><rect x="490" y="270" width="120" height="60" rx="6"/><text x="550" y="306.6" font-size="19" text-anchor="middle"><tspan x="550">Workers</tspan></text></a><text x="170" y="83.3" font-size="15" class="small"><tspan x="170">1. Ask</tspan></text><text x="158" y="157.3" font-size="15" class="small"><tspan x="158">2. Started</tspan></text><text x="158" y="181.3" font-size="15" class="small"><tspan x="158">5. Done</tspan></text><text x="412" y="95.3" font-size="15" class="small"><tspan x="412">2. Job</tspan></text><text x="425" y="220.3" font-size="15" class="small"><tspan x="425">3. Take the job</tspan></text><text x="345" y="315.3" font-size="15" class="small"><tspan x="345">4. Done</tspan></text></svg>

1. The user starts a task that takes several minutes.
2. The website puts a **job** on a queue and tells the user straight away that work has started. They can keep browsing.
3. **Workers** keep checking the queue. One takes the job and does it.
4. The worker signals that the job is done.
5. The website, which keeps checking for that signal, tells the user.

If jobs pile up, add more workers.

**Tools:** RabbitMQ, ActiveMQ, or a simple Redis list. To go deeper, the author suggests the first three tutorials on the RabbitMQ website.

The guide covers this under [message queues](/system-design-interactive/asynchronism/#message-queues) and [task queues](/system-design-interactive/asynchronism/#task-queues).

### Which way?

| | Before anyone asks | In the background |
|---|---|---|
| **Use it when** | You know what people will want | You only know once they ask |
| **Bakery** | Bread baked overnight | A birthday cake |
| **Website** | Ready-made pages | A job on a queue |
| **The user waits** | Not at all | But can do other things meanwhile |

**The author's rule:** if something takes a long time, always try to do it asynchronously.

## Putting it all together

1. **Clones** behind a load balancer, with sessions kept outside them.
2. **A database** that can grow, chosen early.
3. **A cache** in front of it that holds whole objects.
4. **Slow work** done in advance, or by workers reading from a queue.

## Check yourself

1. Why must a clone keep nothing about users on its own disk?
2. A new server starts from an image. Why does it still need a deployment?
3. Why is it better to switch to path 2 while your data is small?
4. A product's price changes. What do you delete with pattern 1, and with pattern 2?
5. A user asks for a report of their own yearly spending. Which way of doing slow work fits, and why?
