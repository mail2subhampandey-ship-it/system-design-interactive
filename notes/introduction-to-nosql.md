---
title: "Introduction to NoSQL: notes"
parent: database
under: nosql
next: cache
menu: NoSQL talk notes
video: qI_g07C_Q5I
beside: https://www.youtube.com/watch?v=qI_g07C_Q5I
---

These notes follow Martin Fowler's talk [Introduction to NoSQL](https://www.youtube.com/watch?v=qI_g07C_Q5I) (GOTO 2012, 55 minutes) in the order he gives it, rewritten in plain words. Times like [t 4:07] open the video at that point.

**The talk in one idea:** NoSQL isn't a replacement for SQL. It's a set of different tools. Choose by looking at how you use your data: as whole chunks, as connections, or as tables.

## How NoSQL started

[t 0:49] Relational databases have been the normal choice since the 1980s, for good reasons. They keep data safe, let many people work at once, and share one language, SQL.

[t 1:54] But they have an awkward side. In your program, an order is **one thing**. In the database, it's cut into rows across many tables. Every save takes it apart, and every load puts it together again. This is called the **impedance mismatch**.

{{nosql-whole}}

[t 2:42] In the 1990s, people expected "object databases" to fix this. They didn't win. Companies were already using one SQL database to connect many applications, so it was too hard to replace.

[t 4:07] What changed things was the web. Huge sites needed many small, cheap machines, and SQL was designed for one big one. Google and Amazon built their own databases, Bigtable and Dynamo, and published how they worked. Others followed.

[t 6:00] **The name is an accident.** Someone needed a short Twitter hashtag for one meeting, and "#nosql" stuck.

## What counts as NoSQL?

[t 7:39] He says it can't be defined exactly. Most of these databases share some features:

- They aren't relational.
- Many run well on a lot of machines, but not all of them.
- Most are open source.
- They came from the needs of modern websites.
- They have no fixed schema.

## The four types

[t 9:32] They differ in how they arrange data:

{{nosql-types}}

| Type | How to picture it | Can the database see inside? |
|---|---|---|
| [Key-value](guide:key-value-store) | A dictionary: give a key, get a value | No. It could be a number, a document or an image |
| [Document](guide:document-store) | A folder of JSON documents | Yes. You can search by field, or read and change one part |
| [Column-family](guide:wide-column-store) | A row key, with groups of related columns | Yes, by group and column |
| [Graph](guide:graph-database) | Things, and the connections between them | Yes, and it's built for following connections |

[t 13:40] The line between key-value and document is blurry, so don't worry too much about it.

### "No schema" is only half true

[t 11:28] You can put anything into most NoSQL databases. But your code still expects an order to have a field called `price`, and not `cost`. That expectation is a schema too. It has only moved from the database **into your code**.

You get more freedom to change things, but you still have to manage those changes with care.

## The key idea: aggregates

[t 15:17] The first three types have something important in common. Each stores a group of related data as one unit. He calls that unit an **aggregate**, a word from the book *Domain-Driven Design*.

An order with its items is an aggregate. You nearly always load and save it together.

**Why it helps with many machines:** [t 19:05] the database knows which data belongs together, so it keeps each aggregate on one machine. Opening an order means asking one machine, not ten.

**Where it hurts:** [t 20:25] suppose you now want the income for each product. That data is spread inside thousands of orders.

| | Relational | Aggregate |
|---|---|---|
| **Show order 1001** | Join several tables | One read |
| **Income for each product** | One query | Go through all the orders, or keep a second copy arranged by product |

So aggregates are good if you mostly use the data in the same shape. They're bad if you often need to look at it in different ways.

## Graph databases go the other way

[t 22:19] Aggregates join data into bigger pieces. Graph databases break it into smaller ones, and focus on the connections.

{{nosql-graph}}

"Which books do my friends' friends like?" is easy here. In SQL, each step is another join, so it becomes hard to write and slow to run. Despite the name, relational databases aren't very good at following relationships.

## Consistency

### Is it true that NoSQL has no transactions?

[t 25:49] People say SQL is ACID (safe transactions) and NoSQL isn't. That's too simple:

- **Graph databases** usually do have full transactions.
- **The other types** save one aggregate completely or not at all. You only need to take care when one change touches several aggregates, which is rarer than you'd think.

### Transactions don't solve everything

[t 29:00] This problem happens with SQL too:

1. Ann and Bob both open the same record.
2. Ann changes it and saves.
3. Bob, still looking at the old version, saves his changes. Ann's work is lost.

You could keep a transaction open the whole time they're editing, but that would make the system very slow.

[t 32:54] **The usual fix is a version number.** Each record has one, and it goes up with every save:

1. Ann and Bob both load **version 5**.
2. Ann saves and says "I started from 5". It matches, so the record becomes version 6.
3. Bob saves and says "I started from 5". The record is now at 6, so his save is refused. He loads it again and decides what to do.

You need this with either kind of database, so NoSQL is a smaller change than people fear.

### When data is on many machines

[t 34:46] There are two ways to spread data out, and they're often used together:

| | Sharding | Replication |
|---|---|---|
| **What it does** | Each piece of data lives on one machine | The same data is copied to several |
| **Gives you** | Room for more data | More speed, and survival if a machine fails |
| **New problems** | Few. The ones above get a little worse | Copies can disagree |

[t 36:09] **The last hotel room.** Martin is in the US and Pramod is in India. Both try to book the same room, and each request goes to the nearest machine. Then the link between the machines breaks.

{{nosql-hotel}}

| Choice | What the system does | The risk |
|---|---|---|
| **Consistency** | "Sorry, we can't take bookings right now" | You lose business |
| **Availability** | Accepts both bookings | Two people get one room |

[t 38:05] **This is a business decision, not a technical one.** Perhaps the hotel always keeps a spare room, or can apologise and offer points. Then taking both bookings is fine. Ask the people who run the business.

[t 39:09] Amazon wanted its shopping cart to always work. If an item sometimes appears twice, the customer just removes it. That's better than not being able to shop.

[t 40:15] This choice is the CAP theorem. Our [CAP video notes](notes:cap-theorem-video) explain it with two cash machines.

### The choice you make more often

[t 41:38] Broken links are rare. Every day, the real choice is **consistency or speed**. To be sure of an answer, machines must check with each other, and that takes time. Even when everything works, you may accept a slightly old answer to get a faster one.

It isn't all or nothing. You can choose for each operation.

## When should you use NoSQL?

[t 44:43] He sees two main reasons:

1. **Too much data for one machine.** Running a relational database across many machines is hard.
2. **Easier development.** He thinks this is the more common reason. At the Guardian newspaper, an article is a natural aggregate: load it, edit it, save it. Cutting it into tables only adds work.

[t 47:41] **Why does it work now, when object databases failed?** Applications used to share one database. Now each service keeps its database private, and others talk to the service. So each team can choose what fits.

[t 49:15] Analysis is a third use, such as collecting huge amounts of log data, or studying connections with a graph database.

## Use more than one

[t 50:49] He doesn't expect SQL to disappear. He expects **polyglot persistence**: different databases for different jobs, often in one system.

For example, a shop might use:

| Data | Possible choice | Why |
|---|---|---|
| Payments and stock | Relational | Transactions, and many kinds of report |
| Shopping carts | Key-value | Always loaded whole, and must be fast |
| Product pages | Document | Each product has different details |
| "People also bought" | Graph | It's all about connections |

*This table is our example, not his. Each extra database is also one more thing to run, so add one only when you need it.*

[t 51:54] **The costs:** more decisions, less mature tools, fewer people who know them, and the consistency problems above.

[t 52:24] **His advice on projects:** take the risk where it gives your business an advantage. For ordinary, supporting software, choose what you already know.

## What has changed since 2012

These points aren't from the talk:

- **NoSQL is no longer new or immature.** The tools, hosting and experience are there now.
- **Transactions across several items are common.** MongoDB and Amazon DynamoDB both added them in 2018.
- **SQL databases learned to store documents.** PostgreSQL, for example, can store JSON and search inside it, so you may not need a second database.
- **Some SQL databases now run on many machines,** such as Google Spanner and CockroachDB.
- **Some licences have changed.** MongoDB, for example, moved away from a standard open source licence in 2018.

This makes the choice less about "SQL or NoSQL" and more about how you use your data. The guide has [lists for both](guide:sql-or-nosql).

## Use this in an interview

Don't say "NoSQL, because it scales". Say how the data is used:

> "We always load a cart as a whole, by user, and we never search across carts. So a key-value store fits. Payments need transactions, so I'd keep those in SQL."

## Check yourself

1. What is an aggregate? Give one from an app you use.
2. Why does storing aggregates make it easier to use many machines?
3. You store orders as documents. Which question becomes hard to answer?
4. "NoSQL means no schema." What's wrong with that?
5. Ann and Bob edit the same record. How does a version number save Ann's work?
6. Your booking system loses its link between two regions. Who should decide whether it keeps taking bookings?

<details>
<summary>Answers to questions 3, 4 and 6</summary>

**Question 3:** anything that cuts across orders, such as income for each product or the most popular item.

**Question 4:** the database may not enforce a schema, but your code still expects certain fields. The schema is hidden in the code.

**Question 6:** the business. They know whether a double booking or a closed site costs more. Your job is to explain the choice and build it.

</details>
