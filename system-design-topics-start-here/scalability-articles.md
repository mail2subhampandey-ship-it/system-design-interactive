# Scalability articles: notes

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/system-design-topics-start-here/scalability-articles/
Our own notes, based on the work linked below.

Steve visits your website, and everything works. He clicks a link, and suddenly the site doesn't know who he is. He clicks again, and he's logged in once more. Nothing is broken, and nobody has changed any code, so what is going on?

The answer is in the first of four short articles by Sebastian Kreutzberger, called "Scalability for Dummies" (2011). These notes follow the four articles in the order he wrote them, rewritten in plain words. You can also read the originals, which are about [clones](https://web.archive.org/web/20220530193911/https://www.lecloud.net/post/7295452622/scalability-for-dummies-part-1-clones), [databases](https://web.archive.org/web/20220602114024/https://www.lecloud.net/post/7994751381/scalability-for-dummies-part-2-database), [caches](https://web.archive.org/web/20230126233752/https://www.lecloud.net/post/9246290032/scalability-for-dummies-part-3-cache) and [asynchronism](https://web.archive.org/web/20220926171507/https://www.lecloud.net/post/9699762917/scalability-for-dummies-part-4-asynchronism).

The four articles tell one story, which is that **when you remove one bottleneck, the next one shows up**. You add more servers, and then the database becomes slow. You fix the database, but large reads are still slow, so you add a cache. Even then, some work is slow however you store it, so you do that work before the user asks for it, or you do it in the background.

## Part 1: Clones

When your site grows, you put several servers behind a **load balancer**, which shares the requests between them. Steve's first request may go to server 2, his next one to server 9, and the one after that to server 2 again. If only server 2 remembers his login, then server 9 doesn't know who he is, and that is exactly what happened at the start of this page.

Steve must get the same answer no matter which server he reaches. For this to work, every server has to be a **clone** of the others, and that means two things.

- Every server runs **exactly the same code**.
- No server keeps **anything about users** on its own disk or in its own memory. This includes their sessions and their profile pictures.

*Diagram: Steve's first request goes to clone 1 and his next one to clone 3. All three clones run the same code and read his session from one store outside them.*

In the picture, Steve's first request goes to clone 1 and his second one goes to clone 3. Both of them follow the orange arrow to the same session store, so both of them know who he is.

### Where do sessions go?

Sessions belong in one central store that every server can reach. It should be outside the application servers, but close to them so that it's quick to ask. You have two main choices.

| Store | What you should know |
|---|---|
| **An external database** | This works, but it is the slower of the two. |
| **An external persistent cache**, such as Redis | This is faster. "Persistent" means that it can also save its data to disk, so the data isn't lost in a restart. |

The Harvard lecture reaches the same answer under [shared storage](https://mail2subhampandey-ship-it.github.io/system-design-interactive/system-design-topics-start-here/scalability-video-lecture/#option-1-shared-storage). It also adds a warning, which is that this one store can fail too.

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

The guide covers these ideas under [replication](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#master-slave-replication), [sharding](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#sharding), [denormalization](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#denormalization), [SQL tuning](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#sql-tuning) and [NoSQL](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#nosql).

*Since the article was written, the second path has stopped being the automatic choice. The guide lists [good reasons for each one](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#sql-or-nosql).*

**What breaks now?** Even on the second path, requests slow down again as your site grows, and the next thing you need is a cache.

## Part 3: Caches

Your database can now store huge amounts of data, but your users still have to wait when a page needs a lot of it.

A **cache** is a simple store of keys and values that sits between your application and your database. It is fast because it keeps everything **in memory**. The article says that Redis can do hundreds of thousands of reads every second on an ordinary server.

*Diagram: 1: the application asks the cache. 2: only if the data is not there, it asks the database. 3: the answer is saved in the cache for next time.*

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

*Diagram: The price of product 42 changes. With saved query results, three of four results contain the price and must be removed: product 42 details, products under 20 dollars, and best sellers. With whole objects, only product:42 is removed, and products 41, 43 and 44 stay.*

With saved query results, three different answers contain the price of product 42, and you have to find all three. With whole objects, you remove `product:42` and everything else stays.

This pattern has another advantage. Separate programs called **workers** can build the objects in advance. Your application then just reads the newest finished copy and hardly ever touches the database.

*Diagram: Workers read from the database, build finished objects and save them in the cache. The application reads finished objects from the cache and does not touch the database.*

The author suggests several things that are good to save as whole objects. They include user sessions, finished blog articles, activity streams, and the list of who is friends with whom.

The guide covers both patterns under [query level](https://mail2subhampandey-ship-it.github.io/system-design-interactive/cache/#caching-at-the-database-query-level) and [object level](https://mail2subhampandey-ship-it.github.io/system-design-interactive/cache/#caching-at-the-object-level).

### Redis or Memcached?

Both of them are popular caches, and the choice depends on what you need. **Redis** can save its data to disk and has useful structures such as lists and sets built in. The author usually prefers it, and he says that it can sometimes even replace the database. **Memcached** only caches, and it's easy to scale, so it's a good choice if a cache is all you need.

**What breaks now?** A cache only helps after something has been built once. Some work takes minutes to do, and nobody should have to stare at a page for that long.

## Part 4: Asynchronism

Imagine that you go to a bakery to buy bread. There is none left, and the baker asks you to come back in two hours. You would probably go somewhere else. **Asynchronism** is how you avoid treating your users like this, and the author shows two ways to do it.

### Way 1: do the work before anyone asks

A good bakery bakes at night, so that the bread is ready when the doors open in the morning.

On a website, this means that you take pages that are normally built on request and turn them into **ready-made HTML files**. You can build them whenever the content changes, or you can use a script that runs on a schedule, such as every hour. If you then put these files on a [CDN](https://mail2subhampandey-ship-it.github.io/system-design-interactive/content-delivery-network/), the author says that your site can handle millions of visitors every hour.

*Diagram: A script runs every hour and builds HTML files. The files are copied to a CDN, and visitors get the pages from there.*

The important thing in this picture is that the visitors never touch the script. By the time they arrive, the work has already been done.

This way suits content that is **the same for everyone**. The lecture gives [Craigslist](https://mail2subhampandey-ship-it.github.io/system-design-interactive/system-design-topics-start-here/scalability-video-lecture/#save-finished-pages-as-html-files) as an example.

### Way 2: do the work in the background

Now imagine that somebody wants a birthday cake with "Happy Birthday, Steve!" on it. The bakery can't bake that cake in advance, because nobody knew about Steve. Instead, the baker takes the order and asks the customer to come back tomorrow.

On a website, you need this way for slow work that **one user has just asked for**.

*Diagram: 1: the user asks the website for slow work. 2: the website puts a job on the queue and tells the user that it has started. 3: a worker takes the job. 4: the worker signals that it is done. 5: the website tells the user.*

1. The user starts a task that will take several minutes.
2. The website puts a **job** on a queue and immediately tells the user that the work has started. The user is free to keep browsing.
3. **Workers** keep checking the queue. One of them takes the job and does it.
4. When the job is finished, the worker sends a signal.
5. The website keeps checking for that signal, and when it arrives, it tells the user that the work is done.

If the jobs start to pile up, you simply add more workers.

For tools, the author names RabbitMQ, ActiveMQ, and a simple Redis list. If you want to go deeper, he suggests the first three tutorials on the RabbitMQ website. The guide covers this under [message queues](https://mail2subhampandey-ship-it.github.io/system-design-interactive/asynchronism/#message-queues) and [task queues](https://mail2subhampandey-ship-it.github.io/system-design-interactive/asynchronism/#task-queues).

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
