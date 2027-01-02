---
title: "Outbox"
---

<p class="source">This explanation is in our own words. It's based on articles by <a href="https://chairnerd.seatgeek.com/transactional-outbox-pattern">SeatGeek</a>, <a href="https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html">Amazon</a>, <a href="https://learn.microsoft.com/en-us/azure/architecture/databases/guide/transactional-outbox-cosmos">Microsoft</a>, <a href="https://engineering.zalando.com/posts/2023/11/patching-pgjdbc.html">Zalando</a> and the engineer <a href="https://www.morling.dev/blog/revisiting-the-outbox-pattern/">Gunnar Morling</a>. The bakery, its numbers and the Java code are our own example.</p>

Ben orders a birthday cake from an online bakery. The website saves the order and shows him "Thank you!". At that moment the server restarts, and the message to the kitchen is never sent. On Saturday Ben comes to collect his cake. The bakery finds his order in the computer, but nobody has baked anything.

The **outbox** solves this problem. It's a table in your own database where you write down every message that still has to be sent. You save the message together with the order, and another program sends it afterwards.

## Where it is used

You need this idea whenever one action has to do two things: change your database, and tell somebody else about it.

- **Shops** save an order, and then the kitchen, the warehouse and the email service need to know about it.
- **Ticket websites** save a sale, and other systems update the prices and the numbers of free seats. SeatGeek uses an outbox for its events.
- **Search pages** have their own copy of the products, and the copy must follow every change in the database.

## Why two steps are not safe

The website does two things when Ben orders: it saves the order in the database, and it sends a message to a [queue](/system-design-interactive/asynchronism/). These are two different systems. If the server stops between the two steps, only one of them has happened. This is called the **dual write** problem.

Changing the order of the steps doesn't help. It only gives you a different mistake:

<figure class="sketch"><div><svg class="diagram" data-original="outbox-lost" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="If you save first and the server stops, the order is saved but the message is never sent. If you send first and the server stops, the message is sent but the order is never saved."><defs><marker id="d-outbox-lost" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-outbox-lost-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge dash c-red" data-ends="- -" d="M255 50H359" marker-end="url(#d-outbox-lost-red)"/><path class="edge dash c-red" data-ends="- -" d="M255 160H359" marker-end="url(#d-outbox-lost-red)"/><g class="box new" data-id="o"><rect x="150" y="21" width="104" height="58" rx="6"/><text x="202" y="45.8" font-size="17" text-anchor="middle"><tspan x="202">Order</tspan><tspan x="202" dy="20.4">saved</tspan></text></g><g class="box gone" data-id="m"><rect x="360" y="21" width="104" height="58" rx="6"/><text x="412" y="45.8" font-size="17" text-anchor="middle"><tspan x="412">Message</tspan><tspan x="412" dy="20.4">not sent</tspan></text></g><g class="box new" data-id="n"><rect x="150" y="131" width="104" height="58" rx="6"/><text x="202" y="155.8" font-size="17" text-anchor="middle"><tspan x="202">Message</tspan><tspan x="202" dy="20.4">sent</tspan></text></g><g class="box gone" data-id="p"><rect x="360" y="131" width="104" height="58" rx="6"/><text x="412" y="155.8" font-size="17" text-anchor="middle"><tspan x="412">Order</tspan><tspan x="412" dy="20.4">not saved</tspan></text></g><text x="12" y="41.3" font-size="15" class="small"><tspan x="12">Save first:</tspan></text><text x="12" y="65.3" font-size="15" class="small"><tspan x="12">no cake</tspan></text><text x="12" y="151.3" font-size="15" class="small"><tspan x="12">Send first:</tspan></text><text x="12" y="175.3" font-size="15" class="small"><tspan x="12">a cake for</tspan></text><text x="12" y="197.3" font-size="15" class="small"><tspan x="12">nobody</tspan></text><text x="286" y="75.3" font-size="15" class="small"><tspan x="286">Stops</tspan></text><text x="286" y="185.3" font-size="15" class="small"><tspan x="286">Stops</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>This step is done</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>This step never happens</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red dash" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>The server stops in between</span></li></ul></div></figure>

- **If you save first,** the order can exist without a message. Ben has paid, but no cake is baked.
- **If you send first,** the message can exist without an order. The kitchen bakes a cake that nobody ordered.

You might think of a transaction, which does everything or nothing. But a transaction belongs to one database, and the queue is not a part of it.

## The main idea: save the message in your own database

The queue can't be part of the transaction, so you put the message into your database instead. You create a second table, called the outbox, and you save two rows in one transaction: the order and the message.

<figure class="sketch"><div><svg class="diagram" data-original="outbox-idea" viewBox="0 0 480 220" style="max-width:600px" role="group" aria-label="The website saves the order and the event in one transaction, in two tables of the same database. The relay reads the outbox, sends the event to the queue, and the kitchen receives it."><defs><marker id="d-outbox-idea" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-outbox-idea-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-outbox-idea-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-green" data-ends="- -" d="M97 58C118 46 130 40 151 38" marker-end="url(#d-outbox-idea-green)"/><path class="edge c-green" data-ends="- -" d="M97 72C112 84 118 96 135 100" marker-end="url(#d-outbox-idea-green)"/><path class="edge c-blue" data-ends="- -" d="M293 104H357" marker-end="url(#d-outbox-idea-blue)"/><path class="edge c-blue" data-ends="- -" d="M404 129V166" marker-end="url(#d-outbox-idea-blue)"/><path class="edge c-blue" data-ends="- -" d="M357 190H267" marker-end="url(#d-outbox-idea-blue)"/><g class="box app" data-id="w"><rect x="8" y="40" width="88" height="48" rx="6"/><text x="52" y="70.0" font-size="17" text-anchor="middle"><tspan x="52">Website</tspan></text></g><g class="box new" data-id="o"><rect x="152" y="11" width="124" height="54" rx="6"/><text x="214" y="33.8" font-size="17" text-anchor="middle"><tspan x="214">Orders:</tspan><tspan x="214" dy="20.4">order 23</tspan></text></g><g class="box new" data-id="e"><rect x="136" y="77" width="156" height="54" rx="6"/><text x="214" y="100.0" font-size="16" text-anchor="middle"><tspan x="214">Outbox:</tspan><tspan x="214" dy="19.2">“order 23 placed”</tspan></text></g><g class="box net" data-id="r"><rect x="358" y="80" width="92" height="48" rx="6"/><text x="404" y="110.0" font-size="17" text-anchor="middle"><tspan x="404">Relay</tspan></text></g><g class="box db" data-id="q"><path d="M358 179a46 12 0 0 1 92 0v22a46 12 0 0 1 -92 0z"/><path class="lid" d="M358 179a46 12 0 0 0 92 0"/><text x="404" y="203.9" font-size="17" text-anchor="middle"><tspan x="404">Queue</tspan></text></g><g class="box user" data-id="k"><rect x="162" y="167" width="104" height="46" rx="6"/><text x="214" y="195.9" font-size="17" text-anchor="middle"><tspan x="214">Kitchen</tspan></text></g></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Takes the order</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Two rows, saved together</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Sends what is waiting</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Carries the messages</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Bakes the cake</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>One transaction</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>A moment later</span></li></ul></div></figure>

Now there are only two possible results. Either both rows are saved, or neither is. An order without a message can't exist any more.

Later, a separate program looks into the outbox, sends each message to the queue, and removes it from the table. This program is often called the **relay**. If the queue is down for an hour, the messages simply wait in the table, and customers can still place orders.

It works like the tray for outgoing letters in an office. You put your letter there and go on with your work, and the post is collected later.

## What a row in the outbox contains

| Column | Example | What it's for |
|---|---|---|
| **Event ID** | `b81f…` | The receiver can notice that it has already seen this event |
| **Order ID** | `23` | The events of one order stay in the right order |
| **Type** | `OrderPlaced` | Each receiver can pick the events that it needs |
| **Data** | `{"cake": "chocolate"}` | The details that the receiver needs |

The data shouldn't be a copy of your table. Write only what the others need to know. You can then change your own tables later without breaking the kitchen's program.

## How do the messages leave the outbox?

There are two ways to do it.

**Asking again and again.** The relay asks the database every second, "Is there anything new?" This is called **polling**. It's easy to build, but it costs the database some work even when nothing has happened, and each message waits for up to a second.

**Reading the database's diary.** Most databases write each change into a log first, so that they can recover after a crash. A tool such as Debezium reads this log and sends every new outbox row to the queue. This is called **change data capture**, or CDC.

<figure class="sketch"><div><svg class="diagram" data-original="outbox-relay" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="With polling, the relay asks the outbox table every second whether there is something new. With change data capture, the database writes each change into its log, and a tool such as Debezium reads the log."><defs><marker id="d-outbox-relay" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-outbox-relay-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-orange" d="M0 0L10 5L0 10z"/></marker><marker id="d-outbox-relay-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-orange" data-ends="- -" d="M352 48H204" marker-end="url(#d-outbox-relay-orange)"/><path class="edge c-blue" data-ends="- -" d="M202 162H345" marker-end="url(#d-outbox-relay-blue)"/><g class="box db" data-id="t"><path d="M100 31a50 12 0 0 1 100 0v34a50 12 0 0 1 -100 0z"/><path class="lid" d="M100 31a50 12 0 0 0 100 0"/><text x="150" y="62.0" font-size="17" text-anchor="middle"><tspan x="150">Outbox</tspan></text></g><g class="box net" data-id="p"><rect x="354" y="24" width="100" height="48" rx="6"/><text x="404" y="54.0" font-size="17" text-anchor="middle"><tspan x="404">Relay</tspan></text></g><g class="box cache" data-id="l"><rect x="100" y="133" width="100" height="58" rx="6"/><text x="150" y="157.8" font-size="17" text-anchor="middle"><tspan x="150">Database</tspan><tspan x="150" dy="20.4">log</tspan></text></g><g class="box net" data-id="d"><rect x="348" y="138" width="112" height="48" rx="6"/><text x="404" y="167.9" font-size="17" text-anchor="middle"><tspan x="404">Debezium</tspan></text></g><text x="12" y="51.3" font-size="15" class="small"><tspan x="12">Polling</tspan></text><text x="12" y="165.3" font-size="15" class="small"><tspan x="12">CDC</tspan></text><text x="218" y="31.3" font-size="15" class="small"><tspan x="218">“Anything new?”</tspan></text><text x="212" y="145.3" font-size="15" class="small"><tspan x="212">Each new change</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Holds the waiting messages</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The diary of all changes</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Sends the messages to the queue</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-orange" d="M1 9H27"/><path class="head c-orange" d="M24 4L33 9L24 14z"/></svg><span>Asks every second</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Follows along as it is written</span></li></ul></div></figure>

| | Polling | Reading the log |
|---|---|---|
| **How fast?** | It depends on how often you ask | Usually within a fraction of a second |
| **What does it cost?** | Many small questions to the database | One more system that somebody has to run |
| **In which order?** | You have to be careful, as we explain below | Exactly the order in which the changes were saved |
| **Good for** | Small and medium systems | Many messages, or a company that already has such a tool |

If you aren't sure, start with polling. The rest of your program stays the same if you change to the log later.

## Three things that can still go wrong

### The same message is sent twice

Suppose the relay sends a message and stops before it can remove the row. After the restart, the row is still there, so the relay sends it again. The kitchen now gets Ben's order twice.

You can't avoid this completely. The outbox promises that every message is sent *at least once*, and not that it is sent only once. This is why each message has an event ID. The kitchen remembers the IDs that it has already handled and ignores a repetition. We explain how to do this in [Idempotency](/system-design-interactive/more-topics/idempotency/).

### A message is skipped

Many people build the relay like this: "Remember the last number that I sent, and next time take only the larger numbers." This looks right, but it can lose messages.

The database gives each row a number when the row is written, and not when its transaction ends. A slow transaction can have number 5 and still be working, while number 6 is already saved. The relay sees only number 6, sends it, and remembers "6". When number 5 appears a moment later, nobody looks for it any more.

<figure class="sketch"><div><svg class="diagram" data-original="outbox-order" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="At first, row 6 is saved while row 5 is still being written. The relay sends row 6 and remembers the number 6. Then row 5 is saved, but the relay only looks for numbers above 6, so row 5 is never sent."><defs><marker id="d-outbox-order" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-outbox-order-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-outbox-order-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M330 79V129" marker-end="url(#d-outbox-order-blue)"/><path class="edge c-red" data-ends="- -" d="M200 79V129" marker-end="url(#d-outbox-order-red)"/><g class="box user" data-id="a5"><rect x="148" y="20" width="104" height="56" rx="6"/><text x="200" y="43.8" font-size="17" text-anchor="middle"><tspan x="200">Row 5:</tspan><tspan x="200" dy="20.4">not ready</tspan></text></g><g class="box new" data-id="a6"><rect x="278" y="20" width="104" height="56" rx="6"/><text x="330" y="43.8" font-size="17" text-anchor="middle"><tspan x="330">Row 6:</tspan><tspan x="330" dy="20.4">saved</tspan></text></g><g class="box gone" data-id="b5"><rect x="148" y="134" width="104" height="56" rx="6"/><text x="200" y="157.8" font-size="17" text-anchor="middle"><tspan x="200">Row 5:</tspan><tspan x="200" dy="20.4">missed</tspan></text></g><g class="box new" data-id="b6"><rect x="278" y="134" width="104" height="56" rx="6"/><text x="330" y="157.8" font-size="17" text-anchor="middle"><tspan x="330">Row 6:</tspan><tspan x="330" dy="20.4">sent</tspan></text></g><text x="12" y="51.3" font-size="15" class="small"><tspan x="12">First</tspan></text><text x="12" y="165.3" font-size="15" class="small"><tspan x="12">Later</tspan></text><text x="398" y="97.3" font-size="15" class="small"><tspan x="398">“Last: 6”</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Its transaction is still working</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The relay can see it and sends it</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Nobody looks for it any more</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Sent, and the relay remembers 6</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>Saved too late, so it is skipped</span></li></ul></div></figure>

The solution is simple: don't remember a number. Remove each row after it has been sent, or mark it as sent, and always take every row that is left. Number 5 is then sent a little later. It isn't lost, but it arrives after number 6. If your events must have exactly the right order, read the log instead.

### The table or the log grows without end

Rows that were sent have to be removed, or the outbox becomes slower every month. SeatGeek was worried about this and about many writers using one table. PostgreSQL can write a message directly into its log, without any table, so SeatGeek chose that way.

Reading the log has its own danger. The database keeps the log until the reader has confirmed it. At Zalando, some logs grew until the disk was full, and the database then accepted no more changes. Its engineers repaired the cause in the PostgreSQL driver for Java, which many other companies use too. The lesson is to watch the size of the log and to send an alert early.

## The same idea in Java

You need two tables, and both must be in the same database.

```sql
CREATE TABLE orders (
    id       VARCHAR(64) PRIMARY KEY,
    euros    INT NOT NULL
);

CREATE TABLE outbox (
    id       BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    event_id UUID         NOT NULL,  -- the receivers use it to notice repetitions
    order_id VARCHAR(64)  NOT NULL,  -- events of one order stay in order
    type     VARCHAR(50)  NOT NULL,  -- for example 'OrderPlaced'
    data     VARCHAR(500) NOT NULL
);
```

The website saves both rows in one transaction. `update` is a small helper that runs one SQL command.

```java
void placeOrder(String order, int euros) throws SQLException {
    try (Connection c = db.getConnection()) {
        c.setAutoCommit(false);          // start one transaction
        update(c, "INSERT INTO orders (id, euros) VALUES (?, ?)", order, euros);
        update(c, "INSERT INTO outbox (event_id, order_id, type, data) VALUES (?, ?, ?, ?)",
               UUID.randomUUID(), order, "OrderPlaced", "{\"euros\": " + euros + "}");
        c.commit();                      // both rows are saved, or neither
    }
}
```

The relay runs in the background. It first sends a message and removes the row afterwards. If it did this the other way round, a crash in between would lose the message.

```java
/** Sends the waiting events. A timer calls this method every second. */
int sendWaiting() throws SQLException {
    try (Connection c = db.getConnection()) {
        c.setAutoCommit(false);
        int sent = 0;
        try (Statement s = c.createStatement();
             ResultSet r = s.executeQuery("""
                 SELECT id, event_id, order_id, type, data
                 FROM outbox ORDER BY id LIMIT 100 FOR UPDATE""")) {
            while (r.next()) {
                queue.send(new Event(r.getObject(2, UUID.class), r.getString(3),
                                     r.getString(4), r.getString(5)));     // first send
                Shop.update(c, "DELETE FROM outbox WHERE id = ?", r.getLong(1)); // then delete
                sent++;
            }
        }
        c.commit();
        return sent;
    }
}
```

The words `FOR UPDATE` lock the rows while they are being sent. If you run a second relay for safety, it has to wait, so the two never send the same rows at the same time.

We tested this code with PostgreSQL. When the queue was down, the event stayed in the table. When the relay stopped right after sending, the event was sent twice with the same event ID. Four relays at once sent 300 events, each of them once and in the right order.

## Disadvantage(s): outbox

- The other services hear about a change a little later. The kitchen may see Ben's order a second after the website does.
- Every order needs one more write in your database, and a very busy database will feel it.
- The relay is another program that has to run, and you need an alert if it stops. A good number to watch is the age of the oldest message in the table.
- The receivers must be able to handle the same message twice.

You don't need an outbox for everything. If a lost message doesn't matter, such as one page view in a statistic, you can send it directly.

## In an interview

The interviewer may ask, "You save the order and then send an event. What happens if the server stops in between?" You could answer like this:

> "Then the order exists, but nobody hears about it. I can't put the database and the queue into one transaction, so I use an outbox. I save the order and the event in the same transaction, in two tables of the same database. A relay reads the outbox, sends each event to the queue, and deletes it afterwards. If the relay stops after sending, the event is sent again, so every event has an ID and the receivers ignore repetitions. I would start with polling and change to reading the database log if we need more speed or an exact order."

## Build it yourself

These are the official pages for putting the ideas into practice.

| What you want to do | Where to look |
|---|---|
| Use an outbox in a Spring Boot program | [Spring Modulith: working with application events](https://github.com/spring-projects/spring-modulith/blob/main/src/docs/antora/modules/ROOT/pages/events.adoc), which saves events in the database and can send them to a queue |
| Read the database's log | [Debezium: Outbox Event Router](https://github.com/debezium/debezium/blob/main/documentation/modules/ROOT/pages/transformations/outbox-event-router.adoc) |
| Try a complete example | [Debezium's outbox example](https://github.com/debezium/debezium-examples/tree/main/outbox) |

## Source(s) and further reading

All of these are free to read, and you don't need to log in.

**From companies**

- [The Transactional Outbox Pattern](https://chairnerd.seatgeek.com/transactional-outbox-pattern) by SeatGeek, about its own system and the other ways it considered
- [Patching the PostgreSQL JDBC Driver](https://engineering.zalando.com/posts/2023/11/patching-pgjdbc.html) by Zalando, about the logs that filled the disks
- [Databus](https://github.com/linkedin/databus) by LinkedIn, which explains why it chose to read the log instead of writing twice
- [Transactional outbox pattern](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html) by Amazon
- [Transactional Outbox pattern](https://learn.microsoft.com/en-us/azure/architecture/databases/guide/transactional-outbox-cosmos) by Microsoft

**From an engineer**

- [Revisiting the Outbox Pattern](https://www.morling.dev/blog/revisiting-the-outbox-pattern/) by Gunnar Morling, who compares polling, the log and several other solutions
