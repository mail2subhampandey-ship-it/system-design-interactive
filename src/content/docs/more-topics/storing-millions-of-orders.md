---
title: "Storing millions of orders"
---

<p class="source">This explanation is in our own words. It's based on an article by <a href="https://engineering.grab.com/how-we-store-millions-orders">Grab</a>, and on the official documents of <a href="https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-indexes-general-sparse-indexes.html">Amazon DynamoDB</a> and <a href="https://github.com/postgres/postgres/blob/master/doc/src/sgml/ddl.sgml">PostgreSQL</a>. Maya, her orders and the Java code are our own example.</p>

It's 7 o'clock in the evening, and Maya is hungry. She orders a pizza in an app and looks at the screen every minute: is it ready, is it on the way? For the next 40 minutes, this order is the most important thing in the world. Tomorrow, nobody will look at it again.

But the app keeps it. After three years, the table has a billion orders, and only a few thousand of them are still on the way. Every evening, when everybody is hungry at the same time, the new orders have to fit into this giant table. At the same moment, somebody in the office asks, "How many pizzas did we sell last month?" The database reads millions of old rows for this question, and Maya's order has to wait.

The problem isn't only the number of orders. It's that **two very different kinds of work use the same table**.

## Where it is used

- **Food, taxis and shops:** an order is busy for an hour, and then it's only history.
- **Banks:** everybody looks at the payments of this month, and almost nobody at those from five years ago.
- **Messages and notifications:** people read the newest ones.

Grab, a large company for food and taxis in Southeast Asia, processes millions of orders every day. It described how it solved this problem, and this page follows its solution.

## First question: who asks for what?

Before you choose a database, write down all the questions that it has to answer. Grab did this and found two groups:

| | Now | History |
|---|---|---|
| Examples | Create an order, change it, show Maya's open orders | Show last month's orders, count the orders of a city |
| How many rows? | One or a few | Thousands or millions |
| How fast? | Immediately | A few seconds are fine |
| If it doesn't work? | Nobody can order. This is an emergency. | It's annoying, but people still get their food. |

These two groups have names that you will often hear. The first is **OLTP**, which means many small changes. The second is **OLAP**, which means large questions about a lot of data.

## The main idea: two databases

Each kind of work gets its own database. The first one is small and fast, and it has only the orders of the last months. The second one is for history and for questions from the office.

<figure class="sketch"><div><svg class="diagram" data-original="orders-two" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="The app writes orders to the small, fast database. Every change goes through a stream into the history database. The office asks only the history database."><defs><marker id="d-orders-two" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-orders-two-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-orders-two-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-orders-two-gray" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-gray" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M99 48H155" marker-end="url(#d-orders-two-blue)"/><path class="edge c-green" data-ends="- -" d="M289 48H359" marker-end="url(#d-orders-two-green)"/><path class="edge c-green" data-ends="- -" d="M408 77V130" marker-end="url(#d-orders-two-green)"/><path class="edge c-gray" data-ends="- -" d="M273 164H355" marker-end="url(#d-orders-two-gray)"/><g class="box user" data-id="u"><rect x="14" y="24" width="80" height="48" rx="6"/><text x="54" y="54.0" font-size="17" text-anchor="middle"><tspan x="54">App</tspan></text></g><g class="box new" data-id="a"><rect x="160" y="18" width="124" height="60" rx="6"/><text x="222" y="54.0" font-size="17" text-anchor="middle"><tspan x="222">Orders: now</tspan></text></g><g class="box net" data-id="s"><rect x="364" y="24" width="88" height="48" rx="6"/><text x="408" y="54.0" font-size="17" text-anchor="middle"><tspan x="408">Stream</tspan></text></g><g class="box db" data-id="h"><path d="M360 147a48 12 0 0 1 96 0v34a48 12 0 0 1 -96 0z"/><path class="lid" d="M360 147a48 12 0 0 0 96 0"/><text x="408" y="177.9" font-size="17" text-anchor="middle"><tspan x="408">History</tspan></text></g><g class="box app" data-id="o"><rect x="176" y="140" width="92" height="48" rx="6"/><text x="222" y="169.9" font-size="17" text-anchor="middle"><tspan x="222">Office</tspan></text></g></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Maya orders a pizza</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Small and fast: only 3 months</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Every change as a message</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Large: older orders and reports</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>“How many last month?”</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Create and change orders</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>A little later</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-gray" d="M1 9H27"/><path class="head c-gray" d="M24 4L33 9L24 14z"/></svg><span>Large questions</span></li></ul></div></figure>

The app writes only to the first database. Every change is also sent as a message into a stream, and a small program saves it in the second database. We explain this in [Event streaming](/system-design-interactive/more-topics/event-streaming/).

If the second database stops, Maya can still order her pizza. The messages wait in the stream, and the history catches up later. That's the most important advantage: **a problem with the history can't stop the orders.**

The price is that the history is always a little behind. An order from one second ago may be missing there. This is called [eventual consistency](/system-design-interactive/consistency-patterns/#eventual-consistency), and for a question about last month it doesn't matter.

Before this, Grab's program wrote every order to both databases itself and kept everything forever. It writes that the new solution saves a lot of money.

## Find the open orders quickly

Maya's app asks again and again, "Which orders of mine are still open?" She has made 300 orders in her life, and one of them is open. An [index](/system-design-interactive/database/#use-good-indices) helps to find her orders, but a normal index contains all the orders of all the people.

The trick is an index that contains **only the open orders**. When the pizza arrives, the order is removed from this index, but it stays in the table.

<figure class="sketch"><div><svg class="diagram" data-original="orders-index" viewBox="0 0 480 232" style="max-width:600px" role="group" aria-label="The table has four orders of Maya. Three are delivered and one is on the way. The small index contains only the order that is on the way."><defs><marker id="d-orders-index" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-orders-index-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-orders-index-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M358 186H328" marker-end="url(#d-orders-index-blue)"/><path class="edge c-green" data-ends="- -" d="M208 186H134" marker-end="url(#d-orders-index-green)"/><g class="box app" data-id="a"><rect x="18" y="36" width="112" height="36" rx="6"/><text x="74" y="60.0" font-size="17" text-anchor="middle"><tspan x="74">Order 297</tspan></text></g><g class="box app" data-id="b"><rect x="18" y="80" width="112" height="36" rx="6"/><text x="74" y="104.0" font-size="17" text-anchor="middle"><tspan x="74">Order 298</tspan></text></g><g class="box app" data-id="c"><rect x="18" y="124" width="112" height="36" rx="6"/><text x="74" y="147.9" font-size="17" text-anchor="middle"><tspan x="74">Order 299</tspan></text></g><g class="box new" data-id="d"><rect x="18" y="168" width="112" height="36" rx="6"/><text x="74" y="191.9" font-size="17" text-anchor="middle"><tspan x="74">Order 300</tspan></text></g><g class="box cache" data-id="i"><rect x="212" y="168" width="112" height="36" rx="6"/><text x="268" y="191.9" font-size="17" text-anchor="middle"><tspan x="268">Order 300</tspan></text></g><g class="box user" data-id="u"><rect x="362" y="164" width="108" height="44" rx="6"/><text x="416" y="191.9" font-size="17" text-anchor="middle"><tspan x="416">Maya’s app</tspan></text></g><text x="18" y="27.3" font-size="15" class="small"><tspan x="18">The table</tspan></text><text x="212" y="159.3" font-size="15" class="small"><tspan x="212">The small index</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Delivered: not in the small index</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Still on the way</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The index has only open orders</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>“What is still open?”</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Looks only here</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Shows the place in the table</span></li></ul></div></figure>

So the index stays small, no matter how many orders there are. Amazon calls it a **sparse index**, and PostgreSQL has the same idea under the name **partial index**.

We tried it with PostgreSQL and 1.2 million orders, of which 1,000 were open. The normal index needed 36 MB, and the small one only 48 KB.

## Throw old data away

The first database stays fast only if it stays small. So old orders have to leave it. Grab keeps them there for three months, and in the history for six.

Deleting sounds easy, but it's hard work for a database. It has to mark every single row, and the space isn't free immediately.

There is a better way: **one part of the table for each month**. For the app, it still looks like one table. But if January is too old, you remove the whole part at once, like a folder from a shelf.

| Removing 103,015 orders | Time (three tries) | The space |
|---|---|---|
| Delete each row | 0.15, 0.13 and 0.13 seconds | Not free yet: the table stays at 253 MB |
| Remove the part for the month | 0.005, 0.006 and 0.005 seconds | Free immediately |

This is called **partitioning by time**. It also helps with reading: a question about March only has to look into the part for March.

Be careful when you start to delete in a table that is already huge. Some databases can delete old rows automatically, but the first time there are so many of them that this work can slow down everything. Grab cleaned up the old rows step by step first, and turned on the automatic deletion afterwards.

And ask before you throw anything away. In many countries, a company has to keep its invoices for years. You can save them as files in a cheap object store, such as Amazon S3.

## Messages can come twice or in the wrong order

Maya's order changes four times: ordered, cooking, on the way, delivered. Each change is a message. If something goes wrong on the way, a message is sent again, and then "cooking" can arrive after "delivered". If the history simply saves the last message that it gets, Maya's pizza is in the oven forever.

Grab uses two rules:

- **Every order has a key that exists only once.** A message that comes twice finds the order already there, and doesn't create a second one.
- **Every change has a version.** A message is saved only if its version is newer than the saved one. Grab uses the exact time of the change for this.

And if a message about a change comes before the message about the new order, the program simply creates the order from it.

## The same idea in Java

The table for the history has one part for each month.

```sql
CREATE TABLE old_orders (
    id         BIGINT      NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    customer   TEXT        NOT NULL,
    state      TEXT        NOT NULL,
    version    BIGINT      NOT NULL,       -- grows with every change
    PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);         -- one part for each month

CREATE TABLE old_orders_2026_01 PARTITION OF old_orders
    FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');
```

This class saves the messages from the stream.

```java
import java.sql.*;
import java.time.OffsetDateTime;
import javax.sql.DataSource;

class Archive {
    record Order(long id, OffsetDateTime createdAt, String customer,
                 String state, long version) {}

    private final DataSource db;

    Archive(DataSource db) { this.db = db; }

    /** Saves a message. Old or repeated messages change nothing. */
    void save(Order o) throws SQLException {
        try (Connection c = db.getConnection();
             PreparedStatement s = c.prepareStatement("""
                 INSERT INTO old_orders (id, created_at, customer, state, version)
                 VALUES (?, ?, ?, ?, ?)
                 ON CONFLICT (id, created_at)
                 DO UPDATE SET state = excluded.state, version = excluded.version
                 WHERE old_orders.version < excluded.version""")) {
            s.setLong(1, o.id());
            s.setObject(2, o.createdAt());
            s.setString(3, o.customer());
            s.setString(4, o.state());
            s.setLong(5, o.version());
            s.executeUpdate();
        }
    }
}
```

The last line of the command does the important work: if the saved version is newer, nothing changes.

We tested this with PostgreSQL. We took 500 orders with four changes each, sent every message twice, mixed all 4,000 messages, and let eight programs save them at the same time. At the end, there were exactly 500 orders, and all of them were "delivered".

## Disadvantage(s): two databases for orders

- You have two databases, a stream and a program to run, and each of them can fail.
- The history is a little behind, so you have to explain to people why the newest orders are missing.
- Some questions need both, for example "all my orders, from today and from five months ago". The app then has to ask both databases.
- When you change what an order looks like, you have to change it in two places.

A small shop doesn't need this. One database with good indexes can handle many millions of rows. Start with a small index for the open orders, and then with one part for each month. Add a second database only when the questions from the office really disturb the orders.

## In an interview

The interviewer may ask, "Design the storage for a food delivery app with millions of orders every day." You could answer like this:

> "First I would separate the questions. Creating and changing an order must be fast and always work. Questions about the history can be slower and a little behind. So I use two databases. The first has only the orders of the last three months, and an index that contains only the open orders. Every change goes into a stream, and a small program saves it in the second database for history and reports. Messages can arrive twice or in the wrong order, so each order has a unique key and a version, and I ignore older versions. I divide the history by month, so I can remove an old month at once. If the history stops, people can still order."

## Build it yourself

These are the official pages for putting the ideas into practice.

| What you want to do | Where to look |
|---|---|
| Divide a table by month in PostgreSQL | [PostgreSQL: table partitioning](https://github.com/postgres/postgres/blob/master/doc/src/sgml/ddl.sgml), search for "Partitioning refers to" |
| Create and remove the months automatically | [pg_partman](https://github.com/pgpartman/pg_partman) |
| Build the small index in DynamoDB | [Amazon DynamoDB: sparse indexes](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-indexes-general-sparse-indexes.html) |
| One table for each period in DynamoDB | [Amazon DynamoDB: time series data](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-time-series.html) |

## Source(s) and further reading

Both are free to read, and you don't need to log in.

- [How we store and process millions of orders daily](https://engineering.grab.com/how-we-store-millions-orders) by Grab. It's short, and it follows the same order as this page.
- [Data partitioning recommendations](https://learn.microsoft.com/en-us/azure/well-architected/design-guides/partition-data) by Microsoft, about the different ways to divide data
