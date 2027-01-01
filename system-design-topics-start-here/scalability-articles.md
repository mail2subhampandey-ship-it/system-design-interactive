# Scalability articles: notes

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/system-design-topics-start-here/scalability-articles/
Our own notes, based on the work linked below.

These notes follow Sebastian Kreutzberger's four-part series "Scalability for Dummies" (2011) in the order he wrote it, rewritten in plain words. The originals: [clones](https://web.archive.org/web/20220530193911/https://www.lecloud.net/post/7295452622/scalability-for-dummies-part-1-clones), [databases](https://web.archive.org/web/20220602114024/https://www.lecloud.net/post/7994751381/scalability-for-dummies-part-2-database), [caches](https://web.archive.org/web/20230126233752/https://www.lecloud.net/post/9246290032/scalability-for-dummies-part-3-cache) and [asynchronism](https://web.archive.org/web/20220926171507/https://www.lecloud.net/post/9699762917/scalability-for-dummies-part-4-asynchronism).

**The series in one idea:** remove one bottleneck and the next one shows up. Clone your servers, and the database becomes slow. Fix the database, and big reads are still slow, so you add a cache. Some work is slow however you store it, so you do it before the user asks, or in the background.

## Part 1: Clones

Your servers sit behind a **load balancer**, which shares requests between them. Steve's first request may go to server 2, his next to server 9, and the one after that to server 2 again.

Steve must get the same answer from all of them. So every server must be a **clone**:

- It runs **exactly the same code** as the others.
- It keeps **nothing about users** on its own disk or in its own memory. That includes sessions and profile pictures.

*Diagram: Users connect to the Load Balancer, which connects to three clones running the same code. All three clones connect to one session store outside them.*

### Where do sessions go?

In one central store, outside the application servers but close to them, that every server can reach.

| Store | Good to know |
|---|---|
| **External database** | Works, but is the slower choice |
| **External persistent cache**, such as Redis | Faster. "Persistent" means it can also save its data to disk |

The lecture reaches the same answer under [shared storage](https://mail2subhampandey-ship-it.github.io/system-design-interactive/system-design-topics-start-here/scalability-video-lecture/#option-1-shared-storage), and adds a warning: that one store can fail too.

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

The guide covers these under [replication](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#master-slave-replication), [sharding](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#sharding), [denormalization](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#denormalization), [SQL tuning](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#sql-tuning) and [NoSQL](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#nosql).

*Since the article: path 2 is no longer the automatic choice. The guide lists [reasons for each](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#sql-or-nosql).*

**What breaks:** even on path 2, requests slow down again as you grow. You need a cache.

## Part 3: Caches

You can store huge amounts of data now, but pages that fetch a lot of it are still slow.

A **cache** is a simple key-value store that sits between your application and your database. It is fast because it keeps everything **in RAM**. The article says Redis can do hundreds of thousands of reads per second on an ordinary server.

*Diagram: The Application asks the Cache first. If the data is not there, it asks the Database.*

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

*Diagram: Workers read from the Database, build objects and save them in the Cache. The Application reads finished objects from the Cache.*

**Good things to save as objects:**

- User sessions
- Finished blog articles
- Activity streams
- Who is friends with whom

The guide covers both patterns under [query level](https://mail2subhampandey-ship-it.github.io/system-design-interactive/cache/#caching-at-the-database-query-level) and [object level](https://mail2subhampandey-ship-it.github.io/system-design-interactive/cache/#caching-at-the-object-level).

### Redis or Memcached?

- **Redis** can save its data to disk and has lists and sets built in. The author usually prefers it, and says it can sometimes replace the database.
- **Memcached** only caches, and is easy to scale. Choose it if a cache is all you need.

**What breaks:** a cache helps only after something has been built once. Some work takes minutes, and nobody should wait on a page for that.

## Part 4: Asynchronism

You go to a bakery for bread. There is none, and they ask you to come back in two hours. **Asynchronism** is how you avoid making people wait like that. There are two ways.

### Way 1: do the work before anyone asks

The bakery bakes at night and sells in the morning.

On a website, this means turning pages that are built on request into **ready-made HTML files**. Build them whenever the content changes, or with a script that runs on a schedule, such as every hour. Put the files on a [CDN](https://mail2subhampandey-ship-it.github.io/system-design-interactive/content-delivery-network/) and, the author says, the site can handle millions of visitors an hour.

*Diagram: A script runs on a schedule and builds HTML files. The files go to the CDN, which serves Visitors.*

This suits content that is **the same for everyone**. The lecture's example is [Craigslist](https://mail2subhampandey-ship-it.github.io/system-design-interactive/system-design-topics-start-here/scalability-video-lecture/#save-finished-pages-as-html-files).

### Way 2: do the work in the background

Someone wants a birthday cake with "Happy Birthday, Steve!" on it. The bakery can't bake that in advance, so it takes the order and asks the customer to come back tomorrow.

On a website, this is for slow work that **one user has just asked for**.

*Diagram: The User asks the Website for slow work. The Website puts a job on the Job queue and answers straight away. Workers take the job from the queue, do it, and signal to the Website that it is done. The Website tells the User.*

1. The user starts a task that takes several minutes.
2. The website puts a **job** on a queue and tells the user straight away that work has started. They can keep browsing.
3. **Workers** keep checking the queue. One takes the job and does it.
4. The worker signals that the job is done.
5. The website, which keeps checking for that signal, tells the user.

If jobs pile up, add more workers.

**Tools:** RabbitMQ, ActiveMQ, or a simple Redis list. To go deeper, the author suggests the first three tutorials on the RabbitMQ website.

The guide covers this under [message queues](https://mail2subhampandey-ship-it.github.io/system-design-interactive/asynchronism/#message-queues) and [task queues](https://mail2subhampandey-ship-it.github.io/system-design-interactive/asynchronism/#task-queues).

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
