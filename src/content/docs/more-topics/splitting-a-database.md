---
title: "Splitting a big database"
---

<p class="source">This explanation is in our own words. It's based on articles by <a href="https://www.notion.com/blog/sharding-postgres-at-notion">Notion</a>, <a href="https://www.figma.com/blog/how-figmas-databases-team-lived-to-tell-the-scale/">Figma</a>, <a href="https://shopify.engineering/mysql-database-shard-balancing-terabyte-scale">Shopify</a> and <a href="https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding">Microsoft</a>. The invoice website, its numbers and the Java code are our own example.</p>

A website helps small companies to write their invoices. It started with one database and 100 customers, and everything was simple. Five years later it has 100,000 customers and two billion rows. The database runs on the largest machine that the team can rent, and on the first day of every month it's still too slow. There is no bigger machine to buy.

The only way forward is to divide the data between several databases. Dividing the rows of a table in this way is called **sharding**, and each part is called a **shard**. The Primer describes it briefly in [Database](/system-design-interactive/database/#sharding). This page shows how real companies did it, and what makes it difficult.

## Where it is used

- **Notion** had one PostgreSQL database for five years. In 2021, it divided its data between 32 databases, and later between 96.
- **Shopify** reached the same point in 2015, when it could no longer buy a larger database server. It divided its data by shop.
- **Figma** used the largest machine that Amazon offered in 2020. It first moved groups of tables to their own databases, and later divided the largest tables as well.

## First try the easier things

Sharding makes every later change more difficult, so it should be the last step and not the first. Before you start, check these points:

1. **Make the slow queries faster.** A missing index is often the real problem.
2. **Put a [cache](/system-design-interactive/cache/) in front** of data that is read often.
3. **Add [replicas](/system-design-interactive/availability-patterns/#replication),** which are copies that answer read requests. This helps with reading, but every write still goes to one machine.
4. **Move old data away.** Perhaps nobody opens an invoice from seven years ago.
5. **Rent a bigger machine.** This is often cheaper than months of work.

But don't wait too long either. Notion wrote that it should have started earlier. Its database was already so busy that even the move itself became harder.

## Two ways to split

<figure class="sketch"><div><svg class="diagram" data-original="split-two-ways" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="By topic, one database keeps all the invoices and another one keeps all the messages. By row, both databases have invoices, but the first holds the rows of customers A to M and the second those of N to Z."><defs><marker id="d-split-two-ways" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><g class="box new" data-id="a"><rect x="150" y="19" width="120" height="62" rx="6"/><text x="210" y="45.8" font-size="17" text-anchor="middle"><tspan x="210">All</tspan><tspan x="210" dy="20.4">invoices</tspan></text></g><g class="box cache" data-id="b"><rect x="330" y="19" width="120" height="62" rx="6"/><text x="390" y="45.8" font-size="17" text-anchor="middle"><tspan x="390">All</tspan><tspan x="390" dy="20.4">messages</tspan></text></g><g class="box new" data-id="c"><rect x="150" y="127" width="120" height="62" rx="6"/><text x="210" y="153.8" font-size="17" text-anchor="middle"><tspan x="210">Invoices:</tspan><tspan x="210" dy="20.4">Anna, Ben</tspan></text></g><g class="box new" data-id="d"><rect x="330" y="127" width="120" height="62" rx="6"/><text x="390" y="153.8" font-size="17" text-anchor="middle"><tspan x="390">Invoices:</tspan><tspan x="390" dy="20.4">Tom, Zoe</tspan></text></g><text x="12" y="65.3" font-size="15" class="small"><tspan x="12">By topic</tspan></text><text x="12" y="173.3" font-size="15" class="small"><tspan x="12">By row</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A database with invoices</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A database with messages</span></li></ul></div></figure>

**By topic.** You move whole tables to another database. The invoices stay in the first one, and the messages get their own. This is called vertical partitioning, and the Primer calls it [federation](/system-design-interactive/database/#federation). It's the easier step, and Figma used it for its first years of growth. But it ends when one single table is too big, because that table can't be split this way.

**By row.** You keep the same tables in every database, but each database holds only some of the rows. Anna's invoices are in the first database, and Ben's are in the second. This is sharding, and you can continue with it as long as you grow.

Most companies do it in this order: first by topic, and then by row.

## The most important decision: the shard key

The **shard key** is the column that decides where a row lives. It's very hard to change later, because you would have to move almost all the data again.

<figure class="sketch"><div><svg class="diagram" data-original="split-key" viewBox="0 0 480 220" style="max-width:600px" role="group" aria-label="If the date is the key, all new invoices go to the database for 2027, while 2025 and 2026 are quiet. If the customer is the key, the new invoices are divided between all three databases."><defs><marker id="d-split-key" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-split-key-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker><marker id="d-split-key-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-red" data-ends="- -" d="M376 6V27" marker-end="url(#d-split-key-red)"/><path class="edge c-red" data-ends="- -" d="M390 6V27" marker-end="url(#d-split-key-red)"/><path class="edge c-red" data-ends="- -" d="M404 6V27" marker-end="url(#d-split-key-red)"/><path class="edge c-green" data-ends="- -" d="M170 122V147" marker-end="url(#d-split-key-green)"/><path class="edge c-green" data-ends="- -" d="M280 122V147" marker-end="url(#d-split-key-green)"/><path class="edge c-green" data-ends="- -" d="M390 122V147" marker-end="url(#d-split-key-green)"/><g class="box db" data-id="a"><path d="M128 40a42 12 0 0 1 84 0v24a42 12 0 0 1 -84 0z"/><path class="lid" d="M128 40a42 12 0 0 0 84 0"/><text x="170" y="66.0" font-size="17" text-anchor="middle"><tspan x="170">2025</tspan></text></g><g class="box db" data-id="b"><path d="M238 40a42 12 0 0 1 84 0v24a42 12 0 0 1 -84 0z"/><path class="lid" d="M238 40a42 12 0 0 0 84 0"/><text x="280" y="66.0" font-size="17" text-anchor="middle"><tspan x="280">2026</tspan></text></g><g class="box gone" data-id="c"><rect x="348" y="28" width="84" height="48" rx="6"/><text x="390" y="58.0" font-size="17" text-anchor="middle"><tspan x="390">2027</tspan></text></g><g class="box new" data-id="d"><rect x="128" y="148" width="84" height="48" rx="6"/><text x="170" y="177.9" font-size="17" text-anchor="middle"><tspan x="170">Anna</tspan></text></g><g class="box new" data-id="e"><rect x="238" y="148" width="84" height="48" rx="6"/><text x="280" y="177.9" font-size="17" text-anchor="middle"><tspan x="280">Ben</tspan></text></g><g class="box new" data-id="f"><rect x="348" y="148" width="84" height="48" rx="6"/><text x="390" y="177.9" font-size="17" text-anchor="middle"><tspan x="390">Tom</tspan></text></g><text x="12" y="67.3" font-size="15" class="small"><tspan x="12">By date</tspan></text><text x="12" y="178.3" font-size="15" class="small"><tspan x="12">By</tspan><tspan x="12" dy="18.0">customer</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Has almost nothing to do</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Gets every new invoice</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Each gets a part of the work</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>All new invoices</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>New invoices, divided</span></li></ul></div></figure>

For our website, there are two ideas:

- **The date of the invoice** is a bad key. All new invoices have today's date, so they all go to the same database. The newest database has too much to do, and the others do almost nothing.
- **The customer** is a good key. Anna sees only her own invoices, so all the rows for one page are in one database. The work is also divided well, because there are many customers.

A good key therefore has three properties: it has many different values, it never changes, and most requests need only one of these values. Notion uses the workspace, and Shopify uses the shop.

Put everything that belongs together into the same shard. If Anna's invoices are in one database and her payments in another, you can't change both in one transaction. This is why Notion moved every table that was connected with its main table, and not only the largest one.

## Which shard gets which customer?

| Method | How it works | Advantage | Problem |
|---|---|---|---|
| **By range** | Customers A to F go to the first shard, G to M to the second | It's easy to understand, and neighbours stay together | Some ranges are much fuller than others |
| **By calculation (hash)** | A formula turns the customer's ID into a number | The customers are spread evenly | Neighbours are not together |
| **By list** | A table says where each customer lives | You can move one single customer | Every request needs the list, so it must be fast and always available |

Shopify uses a list, so it can move a big shop to a quieter database. Notion uses a calculation.

## The trick with the drawers

A simple calculation would be "customer number modulo number of servers". But then a fifth server changes the result for almost everybody, and about 80% of the rows have to move. We explain this problem in [Consistent hashing](/system-design-interactive/database/consistent-hashing/).

There is a simple solution. You don't divide the customers between the servers. You divide them between many small **drawers**, and you put the drawers on the servers. The number of drawers never changes. When you buy a new server, you only carry some drawers to it.

<figure class="sketch"><div><svg class="diagram" data-original="split-drawers" viewBox="0 0 480 220" style="max-width:600px" role="group" aria-label="Before, server A has drawers 1 to 6 and server B has drawers 7 to 12. Afterwards, A has 1 to 4, B has 7 to 10, and the new server C has 5, 6, 11 and 12."><defs><marker id="d-split-drawers" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-split-drawers-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge dash c-green" data-ends="- -" d="M200 75C230 118 330 112 380 143" marker-end="url(#d-split-drawers-green)"/><path class="edge dash c-green" data-ends="- -" d="M330 75C342 104 384 112 404 143" marker-end="url(#d-split-drawers-green)"/><g class="box app" data-id="a"><rect x="120" y="18" width="112" height="56" rx="6"/><text x="176" y="41.8" font-size="17" text-anchor="middle"><tspan x="176">Server A:</tspan><tspan x="176" dy="20.4">1 to 6</tspan></text></g><g class="box app" data-id="b"><rect x="254" y="18" width="112" height="56" rx="6"/><text x="310" y="41.8" font-size="17" text-anchor="middle"><tspan x="310">Server B:</tspan><tspan x="310" dy="20.4">7 to 12</tspan></text></g><g class="box app" data-id="c"><rect x="92" y="144" width="108" height="56" rx="6"/><text x="146" y="167.8" font-size="17" text-anchor="middle"><tspan x="146">Server A:</tspan><tspan x="146" dy="20.4">1 to 4</tspan></text></g><g class="box app" data-id="d"><rect x="218" y="144" width="108" height="56" rx="6"/><text x="272" y="167.8" font-size="17" text-anchor="middle"><tspan x="272">Server B:</tspan><tspan x="272" dy="20.4">7 to 10</tspan></text></g><g class="box new" data-id="e"><rect x="344" y="144" width="126" height="56" rx="6"/><text x="407" y="167.8" font-size="17" text-anchor="middle"><tspan x="407">Server C:</tspan><tspan x="407" dy="20.4">5, 6, 11, 12</tspan></text></g><text x="12" y="61.3" font-size="15" class="small"><tspan x="12">Before</tspan></text><text x="12" y="187.3" font-size="15" class="small"><tspan x="12">After</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Keeps its other drawers</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The new server</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green dash" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Only four drawers move</span></li></ul></div></figure>

In the picture, 12 drawers are on two servers. Then a third server arrives, and only the drawers 5, 6, 11 and 12 move. Every server now has four drawers, and no customer has changed the drawer.

The technical name for a drawer is a **logical shard**, and the server is the **physical** one. Notion has 480 drawers, and the number was chosen on purpose. You can divide 480 by 32, 40, 48, 96 and many other numbers, so every server gets the same number of drawers. That helped when Notion went from 32 servers to 96.

## How do you move while people are working?

You can't close the website for three days to copy two billion rows. Notion describes four steps:

<figure class="sketch"><div><svg class="diagram" data-original="split-move" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="Step 1: new changes go to both databases. Step 2: the old rows are copied. Step 3: the answers of both are compared. Step 4: the website uses only the new databases."><defs><marker id="d-split-move" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-split-move-gray" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-gray" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-gray" data-ends="- -" d="M119 50H133" marker-end="url(#d-split-move-gray)"/><path class="edge c-gray" data-ends="- -" d="M239 50H251" marker-end="url(#d-split-move-gray)"/><path class="edge c-gray" data-ends="- -" d="M361 50H373" marker-end="url(#d-split-move-gray)"/><g class="box cache" data-id="a"><rect x="14" y="21" width="104" height="58" rx="6"/><text x="66" y="45.8" font-size="17" text-anchor="middle"><tspan x="66">1. Write</tspan><tspan x="66" dy="20.4">to both</tspan></text></g><g class="box cache" data-id="b"><rect x="134" y="21" width="104" height="58" rx="6"/><text x="186" y="45.8" font-size="17" text-anchor="middle"><tspan x="186">2. Copy</tspan><tspan x="186" dy="20.4">old rows</tspan></text></g><g class="box cache" data-id="c"><rect x="252" y="21" width="108" height="58" rx="6"/><text x="306" y="45.8" font-size="17" text-anchor="middle"><tspan x="306">3. Compare</tspan><tspan x="306" dy="20.4">both</tspan></text></g><g class="box new" data-id="d"><rect x="374" y="21" width="100" height="58" rx="6"/><text x="424" y="56.0" font-size="17" text-anchor="middle"><tspan x="424">4. Switch</tspan></text></g><g class="box app" data-id="o"><rect x="14" y="134" width="344" height="48" rx="6"/><text x="186" y="163.9" font-size="17" text-anchor="middle"><tspan x="186">Old database answers</tspan></text></g><g class="box new" data-id="n"><rect x="374" y="134" width="100" height="48" rx="6"/><text x="424" y="163.9" font-size="17" text-anchor="middle"><tspan x="424">New ones</tspan></text></g><text x="12" y="127.3" font-size="15" class="small"><tspan x="12">Who answers the readers?</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Work in the background</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Nothing changes for the customers</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>From now on, only the new databases</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-gray" d="M1 9H27"/><path class="head c-gray" d="M24 4L33 9L24 14z"/></svg><span>Next step</span></li></ul></div></figure>

1. **Write to both.** Every new change goes to the old database and also to the new one. Notion saved the changes in a list first, and a program repeated them in the new databases. If you write to both directly, one of the two can fail, as we explain in [Outbox](/system-design-interactive/more-topics/outbox/).
2. **Copy the old rows.** A program copies everything that was there before. It must not overwrite a row that is already newer in the new database. At Notion, this took about three days.
3. **Compare.** You read from both and check that the answers are the same. At Notion, different people wrote the program that copies and the one that checks, so that nobody makes the same mistake twice.
4. **Switch.** The website now reads from the new databases. Keep a way back until you are sure.

Notion closed its website for five minutes for the switch. When it moved to more servers about two years later, the website stayed open.

## What becomes harder afterwards

- **Questions about everybody.** "How many invoices were written today?" must now ask every shard and add up the answers. Such reports usually get their own copy of the data.
- **Changes in two shards.** A transaction works only inside one database. If you move an invoice from Anna to Ben, one half can succeed and the other can fail.
- **Numbers that must be unique.** Two databases can both give out the invoice number 1001. You need another way to create IDs, which we explain in [Unique IDs](/system-design-interactive/more-topics/unique-ids/).
- **One shard that has too much to do.** At Shopify, the busiest shard once had almost four times as much work as the quietest one. The team then moved shops from busy shards to quiet ones.
- **One broken shard.** Some of Shopify's programs asked all the shards, one after the other. If one shard was down, the whole action failed. So Shopify changed the rule: every request may use only one shard.

## The same idea in Java

This class finds the right server for a customer. It uses the trick with the drawers.

```java
class Shards {
    private static final int DRAWERS = 480;            // never changes
    private final String[] serverOf = new String[DRAWERS];

    Shards(String... servers) {
        for (int drawer = 0; drawer < DRAWERS; drawer++)
            serverOf[drawer] = servers[drawer * servers.length / DRAWERS];
    }

    /** The same customer always gets the same drawer. */
    static int drawerFor(String customerId) {
        CRC32 crc = new CRC32();
        crc.update(customerId.getBytes(StandardCharsets.UTF_8));
        return (int) (crc.getValue() % DRAWERS);
    }

    /** The server that holds all the rows of this customer. */
    String serverFor(String customerId) {
        return serverOf[drawerFor(customerId)];
    }

    /** Call this after the rows of the drawer have been copied. */
    void move(int drawer, String newServer) {
        serverOf[drawer] = newServer;
    }
}
```

We tested it with 100,000 customers and four servers. Each server got about 25,000 of them. Then we added a fifth server and gave it half of the drawers of the fourth one. About 12,500 customers moved, and all the others stayed where they were. With the simple calculation, about 80,000 customers would have had to move.

In a real system, the list of drawers must not live only in the memory of one web server. All the web servers need the same list, and they must learn about a move at the same time.

## Disadvantage(s): splitting a database

- Every query has to know the shard key, and some old queries don't work any more.
- A change to a table must be made in every shard. We explain how to do that safely in [Changing a live database](/system-design-interactive/more-topics/changing-a-live-database/).
- You have more machines to watch, to update and to back up.
- It takes a long time. Figma needed about nine months to divide its first table by row.

## In an interview

The interviewer may ask, "Your database is too big for one machine. What do you do?" You could answer like this:

> "First I would check the easier steps: indexes, a cache, replicas for reading, and a bigger machine. If the writes or the size are still too much, I would move some tables to their own database, and then split the largest tables by row. I would use the customer ID as the shard key, because almost every request is about one customer. I would create many logical shards, for example 480, and put them on a few servers, so I can add servers later without moving everything. To move the data, I would write to both, copy the old rows, compare, and then switch. The price is that questions about all customers and transactions between two customers become harder."

## Build it yourself

These are the official pages for putting the ideas into practice.

| What you want to do | Where to look |
|---|---|
| Split a PostgreSQL database | [Citus](https://github.com/citusdata/citus), which divides the tables for you |
| Split a MySQL database | [Vitess](https://github.com/vitessio/vitess) |
| Use several databases from a Java program | [Apache ShardingSphere](https://github.com/apache/shardingsphere) |
| Copy data between two MySQL databases while they are used | [Ghostferry](https://github.com/Shopify/ghostferry), made by Shopify |

## Source(s) and further reading

All of these are free to read, and you don't need to log in.

- [Lessons learned from sharding Postgres at Notion](https://www.notion.com/blog/sharding-postgres-at-notion) by Notion. Start with this one, because it explains every decision.
- [The Great Re-shard](https://www.notion.com/blog/the-great-re-shard) by Notion, about the move from 32 to 96 databases
- [How Figma's databases team lived to tell the scale](https://www.figma.com/blog/how-figmas-databases-team-lived-to-tell-the-scale/) by Figma
- [A Pods Architecture To Allow Shopify To Scale](https://shopify.engineering/a-pods-architecture-to-allow-shopify-to-scale) by Shopify, about keeping the shards independent
- [Shard Balancing](https://shopify.engineering/mysql-database-shard-balancing-terabyte-scale) by Shopify, about moving a shop while it stays open
- [Sharding pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding) by Microsoft, about the ways to choose a shard
