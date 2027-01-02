# Old values in the cache

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/old-values-in-the-cache/
Our own notes, based on the work linked below.

A shop sells a cup for 10 euros. Because many people open this page, the price is also kept in a cache. Now the shop raises the price to 12 euros. The program saves the new price in the database and deletes the copy in the cache, exactly as it should.

But an hour later, customers still see 10 euros on the page. In the database, the price is 12. The program has no error, and nobody can repeat the problem.

This is called a **stale value**: the cache has a copy that is no longer true. The [Cache](https://mail2subhampandey-ship-it.github.io/system-design-interactive/cache/) page explains the different ways to fill and update a cache. This page looks at one question only: how does an old value get into the cache, and how do you keep it out?

## Where it matters

Not every old value is a problem. If a video shows 1,000 views instead of 1,003, nobody is harmed. It matters when somebody makes a decision with the value:

- a price, or the number of tickets that are left
- the permission to read a document, after it was taken away
- a user's own profile, when they have just changed it and still see the old one

## Delete the copy, don't change it

When the price changes, you could write the new price into the cache immediately. It's usually better to delete the copy. The next reader doesn't find it, asks the database and saves the new price.

Facebook does it this way, because deleting is safe to repeat: if you delete the same copy twice, the result is the same. Writing isn't as safe. Imagine that the price changes to 12 and a moment later to 13. If the two messages reach the cache in the wrong order, the cache keeps 12.

The order of the two steps is also important: **first change the database, then delete the copy.** If you delete the copy first, a reader can come in between. They find nothing in the cache, read the old price from the database, and save it again.

## The problem that remains

Even with the right order, an old value can get in. It only needs one slow reader:

*Diagram: Time goes from left to right. 1. Anna's request reads 10 from the database. 2. The shop changes the price to 12 and deletes the copy in the cache. 3. Anna's request saves 10 in the cache. At the end, the cache says 10 and the database says 12.*

1. Anna opens the page. The price isn't in the cache, so her request reads **10** from the database.
2. The shop changes the price to **12** and deletes the copy in the cache. But there is nothing to delete yet.
3. Anna's request was a little slow. Only now does it save its **10** in the cache.

From this moment, everybody sees 10 euros until the copy is removed. This happens rarely, because the change has to come exactly between the two steps of a reader. But a large website has so many readers that it happens again and again.

## Solution 1: a time limit

Give every copy a time limit, for example five minutes. A wrong price can still get in, but it disappears by itself after five minutes.

This is simple, and you should always do it, even together with the other solutions. The question is only how long your users can live with an old value. A short limit means fewer old values, but more work for the database.

## Solution 2: a ticket for the reader

Facebook solved the problem inside the cache. When a reader doesn't find a value, the cache gives them a **ticket** with a number. Facebook calls it a **lease**. Only a reader with a valid ticket may save a value.

*Diagram: 1. Anna's request gets ticket 7 and reads 10. 2. The shop changes the price to 12, deletes the copy and cancels ticket 7. 3. Anna's request wants to save 10 with ticket 7, and the cache refuses. 4. The next reader gets ticket 8 and saves 12.*

When the price changes, the program deletes the copy, and the cache also cancels the ticket. Anna's request comes back with its old price and ticket number 7. The cache answers, "This ticket is no longer valid," and doesn't save the 10. The next reader gets a new ticket, reads 12 from the database and saves it.

The same tickets also help against a [Cache stampede](https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/cache-stampede/), because the cache can give out only one ticket at a time.

## What if the delete never arrives?

The program changes the database, and then it crashes before it can delete the copy. Or the cache can't be reached at that moment. Now the old price stays, and no ticket can help.

Facebook doesn't leave this to the web servers alone. A database writes every change into a log. A small program reads this log and deletes the matching copies in the cache. If a delete gets lost, the program can simply read the log again. This is the same idea as in [Outbox](https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/outbox/), where a message may not get lost either.

## When the database has copies too

Many systems have one main database and several copies of it for reading, as in [Master-slave replication](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#master-slave-replication). A copy can be a moment behind. Then a reader who finds nothing in the cache asks a copy, gets the old price, and saves it again, although the main database already has the new one.

For important values, you can read from the main database for a short time after a change. Facebook sets a small mark in the cache for this. The mark says, "This value has just changed, so ask the main database."

## The same idea in Java

This small cache gives out tickets.

```java
import java.util.*;

class LeaseCache {
    /** Either a value, or a ticket that allows you to save one. */
    record Answer(String value, long ticket) {}

    private final Map<String, String> values = new HashMap<>();
    private final Map<String, Long> tickets = new HashMap<>();
    private long lastTicket = 0;

    synchronized Answer get(String key) {
        String value = values.get(key);
        if (value != null) return new Answer(value, 0);
        tickets.put(key, ++lastTicket);            // not here: give out a ticket
        return new Answer(null, lastTicket);
    }

    /** Saves the value only if the ticket is still valid. */
    synchronized boolean set(String key, String value, long ticket) {
        if (!tickets.remove(key, ticket)) return false;
        values.put(key, value);
        return true;
    }

    /** Call this after every change in the database. */
    synchronized void delete(String key) {
        values.remove(key);
        tickets.remove(key);                       // old tickets are now worthless
    }
}
```

The shop uses it like this:

```java
import java.util.Map;

class Shop {
    private final LeaseCache cache;
    private final Map<String, String> database;

    Shop(LeaseCache cache, Map<String, String> database) {
        this.cache = cache;
        this.database = database;
    }

    String price(String product) {
        LeaseCache.Answer answer = cache.get(product);
        if (answer.value() != null) return answer.value();
        String price = database.get(product);      // the slow part
        cache.set(product, price, answer.ticket());
        return price;
    }

    void changePrice(String product, String price) {
        database.put(product, price);              // first the database
        cache.delete(product);                     // then the copy
    }
}
```

We tested this code against a simple cache without tickets. In each try, four readers opened the page at the moment when the price changed. We did 3,000 tries, three times. The simple cache kept the old price 30, 78 and 94 times. The cache with tickets never did.

The number is so high because we made the price change exactly when the readers came. In a real shop, it's much rarer, and that's why this mistake is so hard to find.

## Disadvantage(s): keeping old values out

- No solution makes the cache right at every moment. There is always a short time between the change in the database and the delete in the cache.
- Every place in your program that changes the price must also delete the copy. One forgotten place is enough, for example when somebody changes the database by hand.
- Tickets need a cache that supports them, and more code.

If a value must always be right, such as the balance of an account when somebody pays, don't take it from the cache. Ask the database.

## In an interview

The interviewer may ask, "You changed a price, but some users still see the old one. Why?" You could answer like this:

> "The cache probably still has an old copy. When I change the price, I first save it in the database, and then I delete the copy in the cache. I delete it instead of changing it, because a delete can be repeated safely. There is still a rare case: a slow reader has read the old price before the change and saves it after the delete. A time limit makes sure that it disappears by itself. If that isn't enough, the cache can give out a ticket when a value is missing, and a delete makes the ticket invalid. To be sure that no delete gets lost, I can read the changes from the log of the database. For the payment itself, I always read the price from the database."

## Build it yourself

These are the official pages for putting the ideas into practice.

| What you want to do | Where to look |
|---|---|
| Delete a copy in a Spring program when the data changes | [Spring: cache annotations](https://github.com/spring-projects/spring-framework/blob/main/framework-docs/modules/ROOT/pages/integration/cache/annotations.adoc), the part about `@CacheEvict` |
| Read the changes from the log of the database | [Debezium](https://github.com/debezium/debezium), which names this as one of its uses |
| Mark a copy as old in Memcached instead of deleting it | [Memcached: the protocol](https://github.com/memcached/memcached/blob/master/doc/protocol.txt), search for "stale" |

## Source(s) and further reading

Both are free to read, and you don't need to log in.

- [Cache-Aside pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside) by Microsoft. Start with this one, because it's easier to read.
- [Scaling Memcache at Facebook](https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf) by Facebook. This is a research paper. The part called "Leases" explains the tickets, and "Regional Invalidations" explains the program that reads the log.
