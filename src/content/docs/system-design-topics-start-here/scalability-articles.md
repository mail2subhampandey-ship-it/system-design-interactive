---
title: "Scalability articles: notes"
prev: {"link":"/system-design-interactive/system-design-topics-start-here/","label":"System design topics: start here"}
next: {"link":"/system-design-interactive/performance-vs-scalability/","label":"Performance vs scalability"}
---

Steve visits your website, and everything works. He clicks a link, and suddenly the site doesn't know who he is. He clicks again, and he's logged in once more. Nothing is broken, and nobody has changed any code, so what is going on?

The answer is in the first of four short articles by Sebastian Kreutzberger, called "Scalability for Dummies" (2011). These notes follow the four articles in the order he wrote them, rewritten in plain words. You can also read the originals, which are about [clones](https://web.archive.org/web/20220530193911/https://www.lecloud.net/post/7295452622/scalability-for-dummies-part-1-clones), [databases](https://web.archive.org/web/20220602114024/https://www.lecloud.net/post/7994751381/scalability-for-dummies-part-2-database), [caches](https://web.archive.org/web/20230126233752/https://www.lecloud.net/post/9246290032/scalability-for-dummies-part-3-cache) and [asynchronism](https://web.archive.org/web/20220926171507/https://www.lecloud.net/post/9699762917/scalability-for-dummies-part-4-asynchronism).

The four articles tell one story, which is that **when you remove one bottleneck, the next one shows up**. You add more servers, and then the database becomes slow. You fix the database, but large reads are still slow, so you add a cache. Even then, some work is slow however you store it, so you do that work before the user asks for it, or you do it in the background.

## Part 1: Clones

When your site grows, you put several servers behind a **load balancer**, which shares the requests between them. Steve's first request may go to server 2, his next one to server 9, and the one after that to server 2 again. If only server 2 remembers his login, then server 9 doesn't know who he is, and that is exactly what happened at the start of this page.

Steve must get the same answer no matter which server he reaches. For this to work, every server has to be a **clone** of the others, and that means two things.

- Every server runs **exactly the same code**.
- No server keeps **anything about users** on its own disk or in its own memory. This includes their sessions and their profile pictures.

<figure class="sketch"><div><svg class="diagram" data-original="articles-clones" viewBox="0 0 480 386" style="max-width:600px" role="group" aria-label="Steve's first request goes to clone 1 and his next one to clone 3. All three clones run the same code and read his session from one store outside them."><defs><marker id="d-articles-clones" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-articles-clones-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-articles-clones-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-orange" d="M0 0L10 5L0 10z"/></marker></defs><rect class="group" x="8" y="182" width="464" height="70" rx="8"/><path class="edge c-blue" data-ends="u lb" d="M240 52V82" marker-end="url(#d-articles-clones-blue)"/><path class="edge c-blue" data-ends="lb a" d="M205 140C205 164.5 84 164.5 84 189" marker-end="url(#d-articles-clones-blue)"/><path class="edge dash" data-ends="lb b" d="M240 140V189"/><path class="edge c-blue" data-ends="lb c" d="M275 140C275 164.5 396 164.5 396 189" marker-end="url(#d-articles-clones-blue)"/><path class="edge c-orange" data-ends="- -" d="M84 243C84 300 110 338 147 338" marker-end="url(#d-articles-clones-orange)"/><path class="edge dash" data-ends="b s" d="M240 243V295"/><path class="edge c-orange" data-ends="- -" d="M396 243C396 300 370 338 333 338" marker-end="url(#d-articles-clones-orange)"/><g class="box user" data-id="u"><rect x="185" y="5" width="110" height="46" rx="6"/><text x="240" y="34.6" font-size="19" text-anchor="middle"><tspan x="240">Steve</tspan></text></g><a class="box net" data-id="lb" href="/system-design-interactive/load-balancer/"><rect x="155" y="85" width="170" height="54" rx="6"/><text x="240" y="118.7" font-size="19" text-anchor="middle"><tspan x="240">Load balancer</tspan></text></a><g class="box app" data-id="a"><rect x="19" y="192" width="130" height="50" rx="6"/><text x="84" y="223.7" font-size="19" text-anchor="middle"><tspan x="84">Clone 1</tspan></text></g><g class="box app" data-id="b"><rect x="175" y="192" width="130" height="50" rx="6"/><text x="240" y="223.7" font-size="19" text-anchor="middle"><tspan x="240">Clone 2</tspan></text></g><g class="box app" data-id="c"><rect x="331" y="192" width="130" height="50" rx="6"/><text x="396" y="223.7" font-size="19" text-anchor="middle"><tspan x="396">Clone 3</tspan></text></g><g class="box db" data-id="s"><path d="M150 310a90 12 0 0 1 180 0v56a90 12 0 0 1 -180 0z"/><path class="lid" d="M150 310a90 12 0 0 0 180 0"/><text x="240" y="341.3" font-size="19" text-anchor="middle"><tspan x="240">Sessions</tspan><tspan x="240" dy="22.8">(Steve's login)</tspan></text></g><text x="76" y="157.3" font-size="15" class="small"><tspan x="76">1st request</tspan></text><text x="330" y="157.3" font-size="15" class="small"><tspan x="330">2nd request</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A visitor</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The load balancer</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A clone, which runs the same code as the others</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The session store outside the clones</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Steve's two requests</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-orange" d="M1 9H27"/><path class="head c-orange" d="M24 4L33 9L24 14z"/></svg><span>The clone looks up his session</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge dash" d="M1 9H33"/></svg><span>A clone that was not used this time</span></li></ul></div></figure>

In the picture, Steve's first request goes to clone 1 and his second one goes to clone 3. Both of them follow the orange arrow to the same session store, so both of them know who he is.

### Where do sessions go?

Sessions belong in one central store that every server can reach. It should be outside the application servers, but close to them so that it's quick to ask. You have two main choices.

| Store | What you should know |
|---|---|
| **An external database** | This works, but it is the slower of the two. |
| **An external persistent cache**, such as Redis | This is faster. "Persistent" means that it can also save its data to disk, so the data isn't lost in a restart. |

The Harvard lecture reaches the same answer under [shared storage](/system-design-interactive/system-design-topics-start-here/scalability-video-lecture/#option-1-shared-storage). It also adds a warning, which is that this one store can fail too.

### How do you update every server?

Now that you have many servers, releasing new code becomes harder. If one server misses the update, some of your users will see the old version while others see the new one. You should use a deployment tool that updates all the servers for you. The article suggests Capistrano, which comes from the Ruby world.

### How do you add a server quickly?

You don't want to set up every new server by hand, so you do it once and then copy the result.

1. You set up one server properly.
2. You save a copy of its whole disk, which is called an **image**. Amazon's name for this is an AMI, or Amazon Machine Image.
3. You start each new server from that image.
4. You put your latest code on the new server, because the image may be older than your code.

**What breaks now?** You can handle thousands of requests at the same time, but all of those servers are asking the same database. It gets slower and slower, until one day it fails.

## Part 2: Databases

Adding more clones won't help with this problem, because every clone only sends more work to the same database. The author assumes that you use MySQL, and he says that you now have to choose between two paths.

**On the first path, you keep MySQL and make it stronger.** You hire a database administrator, and you copy the master database to several slaves. You then read from the slaves, write to the master, and keep adding memory to the master. Later, you will hear words like sharding, denormalization and SQL tuning. The trouble is that each new fix costs more money and more time than the last one.

**On the second path, you stop using joins.** A join is a query that combines rows from several tables, and joins get slow when the tables get large. You avoid them by keeping extra copies of your data, so that one read finds everything it needs. This is called **denormalization**. You can stay on MySQL and use it in this simpler way, or you can move to a NoSQL database such as MongoDB or CouchDB. Any combining that is still needed happens in your own code.

The author prefers the second path, and he recommends choosing it early. While your data is still small, it's easy to move, and there is less code to change.

The guide covers these ideas under [replication](/system-design-interactive/database/#master-slave-replication), [sharding](/system-design-interactive/database/#sharding), [denormalization](/system-design-interactive/database/#denormalization), [SQL tuning](/system-design-interactive/database/#sql-tuning) and [NoSQL](/system-design-interactive/database/#nosql).

*Since the article was written, the second path has stopped being the automatic choice. The guide lists [good reasons for each one](/system-design-interactive/database/#sql-or-nosql).*

**What breaks now?** Even on the second path, requests slow down again as your site grows, and the next thing you need is a cache.

## Part 3: Caches

Your database can now store huge amounts of data, but your users still have to wait when a page needs a lot of it.

A **cache** is a simple store of keys and values that sits between your application and your database. It is fast because it keeps everything **in memory**. The article says that Redis can do hundreds of thousands of reads every second on an ordinary server.

<figure class="sketch"><div><svg class="diagram" data-original="articles-cache" viewBox="0 0 480 236" style="max-width:600px" role="group" aria-label="1: the application asks the cache. 2: only if the data is not there, it asks the database. 3: the answer is saved in the cache for next time."><defs><marker id="d-articles-cache" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-articles-cache-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-articles-cache-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-orange" d="M0 0L10 5L0 10z"/></marker><marker id="d-articles-cache-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M157 98C230 90 250 48 326 46" marker-end="url(#d-articles-cache-blue)"/><path class="edge c-orange" data-ends="- -" d="M157 126C230 134 250 184 326 186" marker-end="url(#d-articles-cache-orange)"/><path class="edge c-green" data-ends="- -" d="M395 143V77" marker-end="url(#d-articles-cache-green)"/><g class="box app" data-id="app"><rect x="15" y="83" width="140" height="58" rx="6"/><text x="85" y="118.7" font-size="19" text-anchor="middle"><tspan x="85">Application</tspan></text></g><a class="box cache" data-id="c" href="/system-design-interactive/cache/"><rect x="330" y="18" width="130" height="56" rx="6"/><text x="395" y="52.6" font-size="19" text-anchor="middle"><tspan x="395">Cache</tspan></text></a><a class="box db" data-id="d" href="/system-design-interactive/database/"><path d="M330 157a65 12 0 0 1 130 0v58a65 12 0 0 1 -130 0z"/><path class="lid" d="M330 157a65 12 0 0 0 130 0"/><text x="395" y="200.7" font-size="19" text-anchor="middle"><tspan x="395">Database</tspan></text></a><text x="166" y="43.3" font-size="15" class="small"><tspan x="166">1. Ask the cache</tspan></text><text x="166" y="202.3" font-size="15" class="small"><tspan x="166">2. Not there?</tspan><tspan x="166" dy="18.0">Ask the database</tspan></text><text x="406" y="113.3" font-size="15" class="small"><tspan x="406">3. Save it</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Your code</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The cache, which answers from memory</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The database, which is slower</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>The first place to look</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-orange" d="M1 9H27"/><path class="head c-orange" d="M24 4L33 9L24 14z"/></svg><span>Only used when the cache has no answer</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>A copy is added to the cache</span></li></ul></div></figure>

1. Your application always asks the cache first, which is the blue arrow.
2. It asks the database only if the cache doesn't have the data, which is the orange arrow.
3. The answer is then saved in the cache, so that the next person gets it quickly. This is the green arrow.

The author warns you never to use files on the application server as your cache. Each clone would then have its own files, and that makes it harder to add and remove servers.

The next question is what you should save in the cache. There are two patterns, and the difference between them matters on the day your data changes.

### Pattern 1: save query results

In the first pattern, you save the result of each database query. The key is a **hash** of the query, which is a short code worked out from its text. The next time the same query runs, you look for that key first.

This sounds simple, but it goes wrong when something changes. Suppose the price of one product goes up. You now have to delete every saved result that might contain the old price. When your queries are complicated, it's hard to know which results those are.

### Pattern 2: save whole objects

The second pattern is the one the author recommends. Here you save the finished thing that your code works with, and not the separate query results.

Think of a `Product` that has prices, texts, pictures and reviews. Building it takes several queries. You build it once, and then you save the **whole product** under one key.

```python
def get_product(id):
    product = cache.get(f"product:{id}")
    if product is None:
        product = build_product_from_database(id)  # several queries
        cache.set(f"product:{id}", product)
    return product
```

When anything about the product changes, you only have to delete that one key. The picture below shows the same price change with both patterns. The red items are the ones that you have to find and remove from the cache.

<figure class="sketch"><div><svg class="diagram" data-original="articles-delete" viewBox="0 0 480 222" style="max-width:600px" role="group" aria-label="The price of product 42 changes. With saved query results, three of four results contain the price and must be removed: product 42 details, products under 20 dollars, and best sellers. With whole objects, only product:42 is removed, and products 41, 43 and 44 stay."><defs><marker id="d-articles-delete" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><g class="box gone" data-id="q0"><rect x="19" y="36" width="210" height="28" rx="6"/><text x="124" y="55.3" font-size="15" text-anchor="middle"><tspan x="124">Product 42 details</tspan></text></g><g class="box gone" data-id="q1"><rect x="251" y="36" width="210" height="28" rx="6"/><text x="356" y="55.3" font-size="15" text-anchor="middle"><tspan x="356">Products under $20</tspan></text></g><g class="box gone" data-id="q2"><rect x="19" y="72" width="210" height="28" rx="6"/><text x="124" y="91.3" font-size="15" text-anchor="middle"><tspan x="124">Best sellers</tspan></text></g><g class="box cache" data-id="q3"><rect x="251" y="72" width="210" height="28" rx="6"/><text x="356" y="91.3" font-size="15" text-anchor="middle"><tspan x="356">All the brands</tspan></text></g><g class="box cache" data-id="o0"><rect x="19" y="150" width="210" height="28" rx="6"/><text x="124" y="169.3" font-size="15" text-anchor="middle"><tspan x="124">product:41</tspan></text></g><g class="box gone" data-id="o1"><rect x="251" y="150" width="210" height="28" rx="6"/><text x="356" y="169.3" font-size="15" text-anchor="middle"><tspan x="356">product:42</tspan></text></g><g class="box cache" data-id="o2"><rect x="19" y="186" width="210" height="28" rx="6"/><text x="124" y="205.3" font-size="15" text-anchor="middle"><tspan x="124">product:43</tspan></text></g><g class="box cache" data-id="o3"><rect x="251" y="186" width="210" height="28" rx="6"/><text x="356" y="205.3" font-size="15" text-anchor="middle"><tspan x="356">product:44</tspan></text></g><text x="18" y="21.3" font-size="15" class="small"><tspan x="18">Pattern 1: saved query results</tspan></text><text x="18" y="135.3" font-size="15" class="small"><tspan x="18">Pattern 2: whole objects</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A saved item that can stay</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A saved item that must be removed from the cache</span></li></ul></div></figure>

With saved query results, three different answers contain the price of product 42, and you have to find all three. With whole objects, you remove `product:42` and everything else stays.

This pattern has another advantage. Separate programs called **workers** can build the objects in advance. Your application then just reads the newest finished copy and hardly ever touches the database.

<figure class="sketch"><div><svg class="diagram" data-original="articles-workers" viewBox="0 0 480 206" style="max-width:600px" role="group" aria-label="Workers read from the database, build finished objects and save them in the cache. The application reads finished objects from the cache and does not touch the database."><defs><marker id="d-articles-workers" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-articles-workers-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-orange" d="M0 0L10 5L0 10z"/></marker><marker id="d-articles-workers-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-articles-workers-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-orange" data-ends="- -" d="M132 56H177" marker-end="url(#d-articles-workers-orange)"/><path class="edge c-green" data-ends="- -" d="M307 56H346" marker-end="url(#d-articles-workers-green)"/><path class="edge c-blue" data-ends="c a" d="M404 84V142" marker-end="url(#d-articles-workers-blue)"/><a class="box db" data-id="d" href="/system-design-interactive/database/"><path d="M10 28a60 12 0 0 1 120 0v56a60 12 0 0 1 -120 0z"/><path class="lid" d="M10 28a60 12 0 0 0 120 0"/><text x="70" y="70.7" font-size="19" text-anchor="middle"><tspan x="70">Database</tspan></text></a><g class="box app" data-id="w"><rect x="190" y="39" width="116" height="54" rx="6"/><rect x="185" y="34" width="116" height="54" rx="6"/><rect x="180" y="29" width="116" height="54" rx="6"/><text x="238" y="62.6" font-size="19" text-anchor="middle"><tspan x="238">Workers</tspan></text></g><a class="box cache" data-id="c" href="/system-design-interactive/cache/"><rect x="349" y="29" width="110" height="54" rx="6"/><text x="404" y="62.6" font-size="19" text-anchor="middle"><tspan x="404">Cache</tspan></text></a><g class="box app" data-id="a"><rect x="334" y="145" width="140" height="54" rx="6"/><text x="404" y="178.7" font-size="19" text-anchor="middle"><tspan x="404">Application</tspan></text></g><text x="326" y="110.3" font-size="15" class="small"><tspan x="326">Finished</tspan><tspan x="326" dy="18.0">objects</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The raw data</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Your programs</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The finished objects</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-orange" d="M1 9H27"/><path class="head c-orange" d="M24 4L33 9L24 14z"/></svg><span>Workers read the raw data</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Finished objects are added to the cache</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>The application reads them</span></li></ul></div></figure>

The author suggests several things that are good to save as whole objects. They include user sessions, finished blog articles, activity streams, and the list of who is friends with whom.

The guide covers both patterns under [query level](/system-design-interactive/cache/#caching-at-the-database-query-level) and [object level](/system-design-interactive/cache/#caching-at-the-object-level).

### Redis or Memcached?

Both of them are popular caches, and the choice depends on what you need. **Redis** can save its data to disk and has useful structures such as lists and sets built in. The author usually prefers it, and he says that it can sometimes even replace the database. **Memcached** only caches, and it's easy to scale, so it's a good choice if a cache is all you need.

**What breaks now?** A cache only helps after something has been built once. Some work takes minutes to do, and nobody should have to stare at a page for that long.

## Part 4: Asynchronism

Imagine that you go to a bakery to buy bread. There is none left, and the baker asks you to come back in two hours. You would probably go somewhere else. **Asynchronism** is how you avoid treating your users like this, and the author shows two ways to do it.

### Way 1: do the work before anyone asks

A good bakery bakes at night, so that the bread is ready when the doors open in the morning.

On a website, this means that you take pages that are normally built on request and turn them into **ready-made HTML files**. You can build them whenever the content changes, or you can use a script that runs on a schedule, such as every hour. If you then put these files on a [CDN](/system-design-interactive/content-delivery-network/), the author says that your site can handle millions of visitors every hour.

<figure class="sketch"><div><svg class="diagram" data-original="articles-precompute" viewBox="0 0 480 190" style="max-width:600px" role="group" aria-label="A script runs every hour and builds HTML files. The files are copied to a CDN, and visitors get the pages from there."><defs><marker id="d-articles-precompute" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-articles-precompute-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-articles-precompute-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-orange" d="M0 0L10 5L0 10z"/></marker><marker id="d-articles-precompute-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-green" data-ends="- -" d="M122 46H164" marker-end="url(#d-articles-precompute-green)"/><path class="edge c-orange" data-ends="- -" d="M303 46H352" marker-end="url(#d-articles-precompute-orange)"/><path class="edge c-blue" data-ends="c v" d="M410 74V132" marker-end="url(#d-articles-precompute-blue)"/><g class="box app" data-id="s"><rect x="11" y="19" width="110" height="54" rx="6"/><text x="66" y="52.6" font-size="19" text-anchor="middle"><tspan x="66">Script</tspan></text></g><g class="box cache" data-id="h"><rect x="178" y="29" width="124" height="54" rx="6"/><rect x="173" y="24" width="124" height="54" rx="6"/><rect x="168" y="19" width="124" height="54" rx="6"/><text x="230" y="52.6" font-size="19" text-anchor="middle"><tspan x="230">HTML files</tspan></text></g><a class="box net" data-id="c" href="/system-design-interactive/content-delivery-network/"><rect x="355" y="19" width="110" height="54" rx="6"/><text x="410" y="52.6" font-size="19" text-anchor="middle"><tspan x="410">CDN</tspan></text></a><g class="box user" data-id="v"><rect x="350" y="135" width="120" height="50" rx="6"/><text x="410" y="166.7" font-size="19" text-anchor="middle"><tspan x="410">Visitors</tspan></text></g><text x="10" y="99.3" font-size="15" class="small"><tspan x="10">Runs every hour</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The script that builds the pages</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Pages that are ready to use</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A CDN close to the visitors</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Visitors, who never have to wait for a build</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>New pages are built</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-orange" d="M1 9H27"/><path class="head c-orange" d="M24 4L33 9L24 14z"/></svg><span>The pages are copied to the CDN</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Visitors read them</span></li></ul></div></figure>

The important thing in this picture is that the visitors never touch the script. By the time they arrive, the work has already been done.

This way suits content that is **the same for everyone**. The lecture gives [Craigslist](/system-design-interactive/system-design-topics-start-here/scalability-video-lecture/#save-finished-pages-as-html-files) as an example.

### Way 2: do the work in the background

Now imagine that somebody wants a birthday cake with "Happy Birthday, Steve!" on it. The bakery can't bake that cake in advance, because nobody knew about Steve. Instead, the baker takes the order and asks the customer to come back tomorrow.

On a website, you need this way for slow work that **one user has just asked for**.

<figure class="sketch"><div><svg class="diagram" data-original="articles-queue" viewBox="0 0 480 288" style="max-width:600px" role="group" aria-label="1: the user asks the website for slow work. 2: the website puts a job on the queue and tells the user that it has started. 3: a worker takes the job. 4: the worker signals that it is done. 5: the website tells the user."><defs><marker id="d-articles-queue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-articles-queue-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-articles-queue-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-orange" d="M0 0L10 5L0 10z"/></marker><marker id="d-articles-queue-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M122 44H266" marker-end="url(#d-articles-queue-blue)"/><path class="edge c-orange" data-ends="- -" d="M269 82H124" marker-end="url(#d-articles-queue-orange)"/><path class="edge c-green" data-ends="- -" d="M269 120H124" marker-end="url(#d-articles-queue-green)"/><path class="edge c-orange" data-ends="- -" d="M350 143C350 180 390 180 390 214" marker-end="url(#d-articles-queue-orange)"/><path class="edge c-blue" data-ends="- -" d="M324 245H194" marker-end="url(#d-articles-queue-blue)"/><path class="edge c-green" data-ends="- -" d="M120 217C120 170 290 195 300 145" marker-end="url(#d-articles-queue-green)"/><g class="box user" data-id="u"><rect x="10" y="18" width="110" height="124" rx="6"/><text x="65" y="86.7" font-size="19" text-anchor="middle"><tspan x="65">User</tspan></text></g><g class="box app" data-id="f"><rect x="270" y="18" width="130" height="124" rx="6"/><text x="335" y="86.7" font-size="19" text-anchor="middle"><tspan x="335">Website</tspan></text></g><a class="box cache" data-id="q" href="/system-design-interactive/asynchronism/#message-queues"><rect x="325" y="218" width="130" height="54" rx="6"/><text x="390" y="251.7" font-size="19" text-anchor="middle"><tspan x="390">Job queue</tspan></text></a><a class="box app" data-id="w" href="/system-design-interactive/asynchronism/#task-queues"><rect x="70" y="228" width="120" height="54" rx="6"/><rect x="65" y="223" width="120" height="54" rx="6"/><rect x="60" y="218" width="120" height="54" rx="6"/><text x="120" y="251.7" font-size="19" text-anchor="middle"><tspan x="120">Workers</tspan></text></a><text x="170" y="33.3" font-size="15" class="small"><tspan x="170">1. Ask</tspan></text><text x="154" y="71.3" font-size="15" class="small"><tspan x="154">2. "Started"</tspan></text><text x="160" y="109.3" font-size="15" class="small"><tspan x="160">5. "Done"</tspan></text><text x="386" y="179.3" font-size="15" class="small"><tspan x="386">2. Add a job</tspan></text><text x="204" y="269.3" font-size="15" class="small"><tspan x="204">3. Take the job</tspan></text><text x="16" y="187.3" font-size="15" class="small"><tspan x="16">4. Finished</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The person who asked</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Your programs</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The queue, where jobs wait</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Asking for work or taking it</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-orange" d="M1 9H27"/><path class="head c-orange" d="M24 4L33 9L24 14z"/></svg><span>The job starts</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>The job is finished</span></li></ul></div></figure>

1. The user starts a task that will take several minutes.
2. The website puts a **job** on a queue and immediately tells the user that the work has started. The user is free to keep browsing.
3. **Workers** keep checking the queue. One of them takes the job and does it.
4. When the job is finished, the worker sends a signal.
5. The website keeps checking for that signal, and when it arrives, it tells the user that the work is done.

If the jobs start to pile up, you simply add more workers.

For tools, the author names RabbitMQ, ActiveMQ, and a simple Redis list. If you want to go deeper, he suggests the first three tutorials on the RabbitMQ website. The guide covers this under [message queues](/system-design-interactive/asynchronism/#message-queues) and [task queues](/system-design-interactive/asynchronism/#task-queues).

### Which way?

The choice depends on whether you can know in advance what people will want.

| | Before anyone asks | In the background |
|---|---|---|
| **When should you use it?** | You already know what people will want. | You only find out when they ask. |
| **What is it like in a bakery?** | The bread is baked overnight. | A birthday cake is made to order. |
| **What is it like on a website?** | The pages are ready before anyone visits. | A job waits on a queue until a worker takes it. |
| **Does the user have to wait?** | They don't wait at all. | They wait, but they can do other things meanwhile. |

The author ends with a rule that is easy to remember. If something takes a long time, always try to do it asynchronously.

## Putting it all together

You can now see how the four articles fit together. You start with **clones** behind a load balancer, and you keep the sessions outside them. You choose **a database that can grow**, and you choose it early. You put **a cache** in front of the database and fill it with whole objects. Finally, you do **the slow work** in advance, or you hand it to workers who read from a queue.

## Check yourself

Try to answer these in your own words before you open the answers.

1. Why must a clone keep nothing about users on its own disk?
2. A new server starts from an image. Why does it still need your latest code?
3. Why is it better to switch to the second database path while your data is small?
4. The price of a product changes. What do you have to delete with pattern 1, and with pattern 2?
5. A user asks for a report of their own spending for the year. Which way of doing slow work fits, and why?

<details>
<summary>Show the answers</summary>

**Question 1:** The user's next request may go to a different clone, and that clone wouldn't have the information.

**Question 2:** The image was saved at some point in the past, and you have probably changed your code since then.

**Question 3:** A small amount of data is easy to move, and there is less code to change.

**Question 4:** With pattern 1, you have to delete every saved result that might contain the price. With pattern 2, you delete only the key of that one product.

**Question 5:** The background way fits, because the report is different for every user and you can't know in advance who will ask for one.

</details>
