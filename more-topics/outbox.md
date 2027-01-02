# Outbox

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/outbox/
Our own notes, based on the work linked below.

Ben orders a birthday cake from an online bakery. The website saves the order and shows him "Thank you!". At that moment the server restarts, and the message to the kitchen is never sent. On Saturday Ben comes to collect his cake. The bakery finds his order in the computer, but nobody has baked anything.

The **outbox** solves this problem. It's a table in your own database where you write down every message that still has to be sent. You save the message together with the order, and another program sends it afterwards.

## Where it is used

You need this idea whenever one action has to do two things: change your database, and tell somebody else about it.

- **Shops** save an order, and then the kitchen, the warehouse and the email service need to know about it.
- **Ticket websites** save a sale, and other systems update the prices and the numbers of free seats. SeatGeek uses an outbox for its events.
- **Search pages** have their own copy of the products, and the copy must follow every change in the database.

## Why two steps are not safe

The website does two things when Ben orders: it saves the order in the database, and it sends a message to a [queue](https://mail2subhampandey-ship-it.github.io/system-design-interactive/asynchronism/). These are two different systems. If the server stops between the two steps, only one of them has happened. This is called the **dual write** problem.

Changing the order of the steps doesn't help. It only gives you a different mistake:

*Diagram: If you save first and the server stops, the order is saved but the message is never sent. If you send first and the server stops, the message is sent but the order is never saved.*

- **If you save first,** the order can exist without a message. Ben has paid, but no cake is baked.
- **If you send first,** the message can exist without an order. The kitchen bakes a cake that nobody ordered.

You might think of a transaction, which does everything or nothing. But a transaction belongs to one database, and the queue is not a part of it.

## The main idea: save the message in your own database

The queue can't be part of the transaction, so you put the message into your database instead. You create a second table, called the outbox, and you save two rows in one transaction: the order and the message.

*Diagram: The website saves the order and the event in one transaction, in two tables of the same database. The relay reads the outbox, sends the event to the queue, and the kitchen receives it.*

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

*Diagram: With polling, the relay asks the outbox table every second whether there is something new. With change data capture, the database writes each change into its log, and a tool such as Debezium reads the log.*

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

You can't avoid this completely. The outbox promises that every message is sent *at least once*, and not that it is sent only once. This is why each message has an event ID. The kitchen remembers the IDs that it has already handled and ignores a repetition. We explain how to do this in [Idempotency](https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/idempotency/).

### A message is skipped

Many people build the relay like this: "Remember the last number that I sent, and next time take only the larger numbers." This looks right, but it can lose messages.

The database gives each row a number when the row is written, and not when its transaction ends. A slow transaction can have number 5 and still be working, while number 6 is already saved. The relay sees only number 6, sends it, and remembers "6". When number 5 appears a moment later, nobody looks for it any more.

*Diagram: At first, row 6 is saved while row 5 is still being written. The relay sends row 6 and remembers the number 6. Then row 5 is saved, but the relay only looks for numbers above 6, so row 5 is never sent.*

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
