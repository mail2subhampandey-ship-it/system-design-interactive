---
title: "Distributed counter"
---

<p class="source">This explanation is in our own words. It's based on articles by <a href="https://firebase.google.com/docs/firestore/solutions/counters">Google</a>, <a href="https://aws.amazon.com/blogs/database/implement-resource-counters-with-amazon-dynamodb/">Amazon</a> and <a href="https://engineering.fb.com/2018/12/13/data-infrastructure/hyperloglog/">Facebook</a>. The football video, its numbers and the Java code are our own example.</p>

It's the last minute of a football final, and a player scores from the middle of the field. One minute later, the video of this goal is online, and the whole country presses "like".

Counting looks like the easiest thing in the world: you take the number, add one, and save it. But all these likes want to change **the same number**. A database lets only one of them change it at a time, and all the others have to wait in a line. Soon the line is so long that people press the button and nothing happens. And the rest of the website is fine, because only this one number is the problem.

A **distributed counter** is a number that is stored in several parts, so that many people can add to it at the same time.

## Where it is used

- **Likes and views** of a video or a post
- **Visitors** of a website today
- **Votes** in a live show, when everybody votes in the same minute

## First question: how exact must it be?

Ask this before you choose a solution, because it changes everything.

| What you count | Is a small mistake a problem? |
|---|---|
| Views of a video | No. Nobody notices 1,000,000 instead of 1,000,003. |
| Likes | A little. People want to see that their own like was counted. |
| Visitors, each person once | Usually not. "About 2 million" is enough. |
| Tickets that are left, or money | Yes. Here every single one must be right. |

If a small mistake is fine, counting becomes much easier and cheaper.

## Solution 1: several slots instead of one number

Think of a supermarket. If there is only one checkout, everybody waits in one line. If you open 16 checkouts, 16 people can pay at the same time. In the evening, you add up the money from all of them.

You can do the same with a counter. Instead of one number, you save 16 small numbers for the video, called **slots** or **shards**. Each like goes to a random slot. The number of likes is the sum of all the slots.

<figure class="sketch"><div><svg class="diagram" data-original="counter-slots" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="Many people like the video. Each like goes to a random slot. The slots hold 301, 298 and 305 likes. A small program adds them up and shows 904."><defs><marker id="d-counter-slots" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-counter-slots-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-counter-slots-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M99 92C120 64 134 46 154 40" marker-end="url(#d-counter-slots-blue)"/><path class="edge c-blue" data-ends="- -" d="M99 106H154" marker-end="url(#d-counter-slots-blue)"/><path class="edge c-blue" data-ends="- -" d="M99 120C120 148 134 166 154 172" marker-end="url(#d-counter-slots-blue)"/><path class="edge c-green" data-ends="- -" d="M276 40C316 48 340 64 356 84" marker-end="url(#d-counter-slots-green)"/><path class="edge c-green" data-ends="- -" d="M276 106H352" marker-end="url(#d-counter-slots-green)"/><path class="edge c-green" data-ends="- -" d="M276 172C316 164 340 148 356 128" marker-end="url(#d-counter-slots-green)"/><g class="box user" data-id="u"><rect x="14" y="82" width="80" height="48" rx="6"/><text x="54" y="112.0" font-size="17" text-anchor="middle"><tspan x="54">Likes</tspan></text></g><g class="box db" data-id="a"><path d="M160 18a56 12 0 0 1 112 0v32a56 12 0 0 1 -112 0z"/><path class="lid" d="M160 18a56 12 0 0 0 112 0"/><text x="216" y="48.0" font-size="17" text-anchor="middle"><tspan x="216">Slot 1: 301</tspan></text></g><g class="box db" data-id="b"><path d="M160 90a56 12 0 0 1 112 0v32a56 12 0 0 1 -112 0z"/><path class="lid" d="M160 90a56 12 0 0 0 112 0"/><text x="216" y="120.0" font-size="17" text-anchor="middle"><tspan x="216">Slot 2: 298</tspan></text></g><g class="box db" data-id="c"><path d="M160 162a56 12 0 0 1 112 0v32a56 12 0 0 1 -112 0z"/><path class="lid" d="M160 162a56 12 0 0 0 112 0"/><text x="216" y="191.9" font-size="17" text-anchor="middle"><tspan x="216">Slot 3: 305</tspan></text></g><g class="box new" data-id="s"><rect x="358" y="80" width="104" height="52" rx="6"/><text x="410" y="112.0" font-size="17" text-anchor="middle"><tspan x="410">904 likes</tspan></text></g></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Many people at the same time</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Each slot holds a part of the number</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The sum, which everybody sees</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Each like goes to a random slot</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Added up every few seconds</span></li></ul></div></figure>

Google describes this solution for its database Firestore and says that a counter with 10 slots can take 10 times as many changes. Amazon compares it with a warehouse: if everybody takes the same product out of one box, you put the product into several boxes.

How many slots do you need? With too few, people still wait for each other. With too many, reading gets slower, because you have to add up all of them. A video that nobody knows is fine with one slot, and you can add more when it becomes popular.

## Reading the number

Millions of people also *look* at the number. If you add up 16 slots for each of them, the work has only moved from writing to reading.

So you add up the slots every few seconds and save the result in one place, such as a [cache](/system-design-interactive/cache/). Everybody reads this finished number. It may be a few seconds old, but nobody can see the difference between 1,204,331 and 1,204,519 likes.

One person does notice: the one who has just pressed the button. So the page can simply show them the number plus one immediately, and doesn't wait for the server.

## Solution 2: collect first, then write

Each web server can count for itself in its own memory for one second. Then it writes only one message to the database: "Add 850 likes." So 850 changes become a single one.

<figure class="sketch"><div><svg class="diagram" data-original="counter-batch" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="Server 1 collects 850 likes and server 2 collects 720 likes in one second. Each server then sends only one message to the database."><defs><marker id="d-counter-batch" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-counter-batch-gray" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-gray" d="M0 0L10 5L0 10z"/></marker><marker id="d-counter-batch-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-gray" data-ends="- -" d="M117 48H179" marker-end="url(#d-counter-batch-gray)"/><path class="edge c-gray" data-ends="- -" d="M117 164H179" marker-end="url(#d-counter-batch-gray)"/><path class="edge c-green" data-ends="- -" d="M281 48C324 50 352 64 372 84" marker-end="url(#d-counter-batch-green)"/><path class="edge c-green" data-ends="- -" d="M281 164C324 162 352 148 372 128" marker-end="url(#d-counter-batch-green)"/><g class="box user" data-id="a"><rect x="12" y="26" width="100" height="44" rx="6"/><text x="62" y="54.0" font-size="17" text-anchor="middle"><tspan x="62">850 likes</tspan></text></g><g class="box user" data-id="b"><rect x="12" y="142" width="100" height="44" rx="6"/><text x="62" y="169.9" font-size="17" text-anchor="middle"><tspan x="62">720 likes</tspan></text></g><g class="box app" data-id="s"><rect x="184" y="24" width="92" height="48" rx="6"/><text x="230" y="54.0" font-size="17" text-anchor="middle"><tspan x="230">Server 1</tspan></text></g><g class="box app" data-id="t"><rect x="184" y="140" width="92" height="48" rx="6"/><text x="230" y="169.9" font-size="17" text-anchor="middle"><tspan x="230">Server 2</tspan></text></g><g class="box db" data-id="d"><path d="M370 89a48 12 0 0 1 96 0v34a48 12 0 0 1 -96 0z"/><path class="lid" d="M370 89a48 12 0 0 0 96 0"/><text x="418" y="120.0" font-size="17" text-anchor="middle"><tspan x="418">Counter</tspan></text></g><text x="318" y="49.3" font-size="15" class="small"><tspan x="318">+850</tspan></text><text x="318" y="197.3" font-size="15" class="small"><tspan x="318">+720</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>What happens in one second</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Counts in its own memory</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Gets 2 changes instead of 1,570</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-gray" d="M1 9H27"/><path class="head c-gray" d="M24 4L33 9L24 14z"/></svg><span>Every single like</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>One message per second</span></li></ul></div></figure>

This saves an enormous amount of work, and you can use it together with the slots. But it has a price: if a server crashes, the likes of its last second are lost. For views, that's usually fine. If nothing may be lost, write each like into a log first, as in [Event streaming](/system-design-interactive/more-topics/event-streaming/), and let another program count from there.

## Nobody may like twice

Anna presses "like", and her phone has a bad connection. It doesn't get an answer, so it sends the like again. Now it's counted twice.

A number can't help you here, because it doesn't know who has already pressed. So you also save *who* liked *what*, and the database accepts each pair of person and video only once. Only if the pair is new do you add one to the counter. We explain this in [Idempotency](/system-design-interactive/more-topics/idempotency/).

If the counter goes wrong anyway, you can count the saved pairs again at night and correct it. The pairs are the truth, and the counter is only a fast copy.

## Solution 3: a clever guess for visitors

"How many different people visited us this week?" To answer this exactly, you have to remember every visitor, because nobody may be counted twice. For hundreds of millions of people, that needs a huge amount of memory.

There is a clever trick for this, called **HyperLogLog**. Imagine that somebody throws a coin again and again, and tells you only their longest row of heads. If they say "two", they probably haven't thrown it often. If they say "twenty", they must have thrown it a very long time. So you can guess the number from one small piece of information.

HyperLogLog does this with the visitors. It turns each name into a row of random-looking zeros and ones, and remembers only the longest row of zeros in many small groups. If the same person comes again, the row is the same, so they don't count twice.

The result is surprisingly good. The version in Redis needs at most 12 KB, no matter how many visitors there are, and it's typically wrong by less than 1%. Facebook writes that an exact count of its visitors in one week would take days and terabytes of memory on one computer. With this trick, it takes 12 hours and less than 1 MB.

## Which one should you choose?

| Your situation | A good choice |
|---|---|
| Normal traffic | One number in the database. Don't make it complicated. |
| One number gets too many changes | Several slots |
| Very many views, and a small loss is fine | Collect first, then write |
| Count each person once, and "about" is enough | HyperLogLog |
| Tickets or money | One exact number with a transaction, or a limited number of saved entries |

## The same idea in Java

The table has one row for each slot.

```sql
CREATE TABLE likes (
    video  BIGINT NOT NULL,
    slot   INT    NOT NULL,                -- 0 to 15
    amount BIGINT NOT NULL,
    PRIMARY KEY (video, slot)
);
```

Each like goes to a random slot, and reading adds them up.

```java
import java.sql.*;
import java.util.concurrent.ThreadLocalRandom;
import javax.sql.DataSource;

class LikeCounter {
    private final DataSource db;
    private final int slots;

    LikeCounter(DataSource db, int slots) {
        this.db = db;
        this.slots = slots;
    }

    /** Adds to one random slot, so that few people wait for each other. */
    void add(long video, long amount) throws SQLException {
        int slot = ThreadLocalRandom.current().nextInt(slots);
        try (Connection c = db.getConnection();
             PreparedStatement s = c.prepareStatement("""
                 INSERT INTO likes (video, slot, amount) VALUES (?, ?, ?)
                 ON CONFLICT (video, slot)
                 DO UPDATE SET amount = likes.amount + excluded.amount""")) {
            s.setLong(1, video);
            s.setInt(2, slot);
            s.setLong(3, amount);
            s.executeUpdate();
        }
    }

    /** The number of likes is the sum of all the slots. */
    long count(long video) throws SQLException {
        try (Connection c = db.getConnection();
             PreparedStatement s = c.prepareStatement(
                 "SELECT coalesce(sum(amount), 0) FROM likes WHERE video = ?")) {
            s.setLong(1, video);
            try (ResultSet r = s.executeQuery()) {
                r.next();
                return r.getLong(1);
            }
        }
    }
}
```

The method `add` takes an amount, so you can also use it for "collect first, then write".

We tested this with a PostgreSQL database. 32 people liked the same video at the same time, 8,000 likes in total:

| | Likes per second (three tries) | Counted |
|---|---|---|
| One number | 5,277, 6,249 and 6,379 | 8,000 of 8,000 |
| 16 slots | 23,063, 26,906 and 26,341 | 8,000 of 8,000 |

So the slots were about four times faster, and no like was lost. It isn't 16 times faster, probably because our small computer had other limits. The numbers will be different on your computer, but the idea is the same.

## Disadvantage(s): distributed counter

- Reading is more work, because you have to add up the parts or show a number that is a little old.
- You can't easily say "stop at 100", because no slot knows the whole number. That's why it's a bad choice for tickets.
- It's more complicated than one number, and most counters never need it.

## In an interview

The interviewer may ask, "How do you count the likes of a video that suddenly becomes popular?" You could answer like this:

> "First I would ask how exact the number has to be. For likes, a number that is a few seconds old is fine. One row in the database becomes a problem, because all the likes wait for the same row. So I split the counter into several slots, and each like goes to a random one. A small program adds them up every few seconds and puts the result into the cache, and everybody reads it from there. To stop double likes, I save each pair of user and video only once. If there is even more traffic, each server collects the likes for a second and writes them together. For unique visitors I would use HyperLogLog, because a good guess is enough."

## Build it yourself

These are the official pages for putting the ideas into practice.

| What you want to do | Where to look |
|---|---|
| Build a counter with slots, also in Java | [Distributed counters in Firestore](https://firebase.google.com/docs/firestore/solutions/counters) |
| Count unique visitors in Redis | [Redis: HyperLogLog](https://github.com/redis/docs/blob/main/content/develop/data-types/probabilistic/hyperloglogs.md) |
| Compare seven ways to keep an exact counter | [Resource counters with Amazon DynamoDB](https://aws.amazon.com/blogs/database/implement-resource-counters-with-amazon-dynamodb/) |

## Source(s) and further reading

All of these are free to read, and you don't need to log in.

- [Distributed counters](https://firebase.google.com/docs/firestore/solutions/counters) by Google. Start with this one, because it's short.
- [Implement resource counters with Amazon DynamoDB](https://aws.amazon.com/blogs/database/implement-resource-counters-with-amazon-dynamodb/) by Amazon, about counters that must be exact
- [HyperLogLog in Presto: Faster cardinality estimation](https://engineering.fb.com/2018/12/13/data-infrastructure/hyperloglog/) by Facebook, about the clever guess. The second half is difficult.
