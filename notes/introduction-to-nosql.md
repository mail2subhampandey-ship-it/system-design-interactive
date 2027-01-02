---
title: "Introduction to NoSQL: notes"
parent: database
under: nosql
next: cache
menu: NoSQL talk notes
video: qI_g07C_Q5I
beside: https://www.youtube.com/watch?v=qI_g07C_Q5I
---

Somebody once needed a short Twitter hashtag for a meeting about new kinds of databases. They picked "#nosql", and without meaning to, they gave a name to a whole movement. Ever since then, people have argued about whether NoSQL will replace SQL. Martin Fowler thinks that this is the wrong question.

He explains why in his talk [Introduction to NoSQL](https://www.youtube.com/watch?v=qI_g07C_Q5I) (GOTO 2012, 55 minutes). These notes follow the talk in the order he gives it, rewritten in plain words. Times like [t 4:07] open the video at that point.

His view is that NoSQL isn't a replacement for SQL, but a set of different tools. You choose between them by looking at how you use your data. Some data is used as whole chunks, some is all about connections, and some fits best into tables.

## How NoSQL started

[t 0:49] Relational databases have been the normal choice since the 1980s, and there are good reasons for that. They keep your data safe, they let many people work at the same time, and they all share one language, which is SQL.

[t 1:54] But they also have an awkward side. In your program, an order is **one thing**. In the database, the same order is cut into rows that are spread over several tables. Every time you save the order, it has to be taken apart, and every time you load it, it has to be put together again. This problem is called the **impedance mismatch**.

{{nosql-whole}}

The colours show where each part of the order goes. In the top half, the three parts end up in three different tables. In the bottom half, they stay together in one document.

[t 2:42] In the 1990s, many people expected "object databases" to fix this problem, but they never won. Companies were already using one SQL database to connect many applications, and that made it too hard to replace.

[t 4:07] It was the web that finally changed things. Huge websites needed many small, cheap machines, but SQL databases were designed for one big machine. Google and Amazon therefore built their own databases, called Bigtable and Dynamo, and they published papers about how these worked. Other people read the papers and built databases of their own.

[t 6:00] These new databases needed a name for their first meeting, and that is how the hashtag from the start of this page came to stay. **The name is an accident**, so you shouldn't read too much into it.

## What counts as NoSQL?

[t 7:39] He says that it can't be defined exactly, but most of these databases have several things in common. They aren't relational. Many of them run well on a lot of machines, although not all of them do. Most of them are open source, and they grew out of the needs of modern websites. They also have no fixed schema, which means that you don't have to describe your data before you store it.

## The four types

[t 9:32] NoSQL databases differ in how they arrange their data. He describes four types, and they fall into two groups.

{{nosql-types}}

| Type | How you can picture it | Can the database see inside your data? |
|---|---|---|
| [Key-value](guide:key-value-store) | It is like a dictionary. You give it a key, and it gives you a value. | No. The value could be a number, a document or an image, and the database wouldn't know. |
| [Document](guide:document-store) | It is like a folder full of JSON documents. | Yes. You can search by a field, and you can read or change one part of a document. |
| [Column-family](guide:wide-column-store) | Each row has a key, and its columns are arranged in groups. | Yes. You can pick a group and a column. |
| [Graph](guide:graph-database) | It stores things and the connections between them. | Yes, and it's built for following the connections. |

[t 13:40] The line between key-value and document databases is blurry, so you don't have to worry about it too much.

### "No schema" is only half true

[t 11:28] You can put anything you like into most NoSQL databases, and this sounds like complete freedom. But your code still expects every order to have a field called `price`, and it will fail if somebody has called it `cost`. That expectation is a schema too. It has only moved out of the database and **into your code**.

You do get more freedom to change things, but you still have to manage those changes with care.

## The key idea: aggregates

[t 15:17] The first three types have something important in common, and this is the main idea of the talk. Each of them stores a group of related data as one unit. He calls such a unit an **aggregate**, which is a word from the book *Domain-Driven Design*.

An order together with its items is an aggregate. You nearly always load it as a whole and save it as a whole.

[t 19:05] **Aggregates help when you have many machines.** The database knows which data belongs together, so it can keep each aggregate on one machine. To open an order, you then have to ask only one machine, and not ten.

[t 20:25] **Aggregates hurt when you want to look at the data in another way.** Suppose that you now want to know how much money each product has earned. That information is hidden inside thousands of separate orders.

| What you want to do | In a relational database | In an aggregate database |
|---|---|---|
| **You want to show order 1001.** | You have to join several tables. | You need only one read. |
| **You want the income for each product.** | You need only one query. | You have to go through all the orders, or keep a second copy that is arranged by product. |

So aggregates are a good choice if you mostly use your data in the same shape. They are a bad choice if you often need to look at it from different sides.

## Graph databases go the other way

[t 22:19] Aggregates join data into bigger pieces. Graph databases do the opposite, because they break the data into smaller pieces and concentrate on the connections between them.

{{nosql-graph}}

Suppose that Ann asks "which books do the friends of my friends like?" You can find the answer with your finger. You follow the green arrow from Ann to Ben and the next one from Ben to Cara, and then you follow the orange arrows to both books.

This is just as easy for a graph database. In SQL, every step is another join, so the query becomes hard to write and slow to run. Despite their name, relational databases aren't very good at following relationships.

## Consistency

### Is it true that NoSQL has no transactions?

[t 25:49] People often say that SQL has safe transactions and that NoSQL doesn't, but this is too simple. Graph databases usually do have full transactions. The other types save one aggregate either completely or not at all. You only have to be careful when a single change touches several aggregates, and that is rarer than you might think.

### Transactions don't solve everything

[t 29:00] There is also a problem that transactions alone don't solve, and it happens with SQL as well. Ann and Bob both open the same record on their screens. Ann changes something and saves it. Bob is still looking at the old version, and when he saves his changes, Ann's work is lost.

You could keep a transaction open during the whole time they are editing, but this would make the system very slow.

[t 32:54] **The usual solution is a version number.** Every record has one, and it goes up each time somebody saves.

{{nosql-version}}

1. Ann and Bob both load **version 5** of the record.
2. Ann saves her change and says "I started from version 5". This matches the database, so her save works and the record becomes version 6.
3. Bob saves his change and also says "I started from version 5". The record is now at version 6, so his save is refused. He loads the record again, sees Ann's change, and decides what to do.

You need this with either kind of database. This is why moving to NoSQL is a smaller change than many people fear.

### When data is on many machines

[t 34:46] When your data no longer fits on one machine, there are two ways to spread it out, and they are often used together.

| | Sharding | Replication |
|---|---|---|
| **What does it do?** | Each piece of data lives on one machine. | The same data is copied to several machines. |
| **What do you gain?** | You have room for more data. | You get more speed, and you survive if a machine fails. |
| **What new problems do you get?** | There are few new ones, but the problems above get a little worse. | The copies can disagree with each other. |

[t 36:09] The second kind of problem is easier to understand with a story. A hotel has one room left. Martin is in the US and Pramod is in India, and both of them try to book it. Each request goes to the nearest machine. At that moment, the link between the two machines breaks.

{{nosql-hotel}}

Neither machine can ask the other one whether the room is still free, so the hotel has to decide what its website should do.

| Choice | What the website does | What you risk |
|---|---|---|
| **Consistency** | It says "sorry, we can't take bookings right now". | You lose business. |
| **Availability** | It accepts both bookings. | Two people are promised the same room. |

[t 38:05] **This is a business decision, and not a technical one.** Perhaps the hotel always keeps a spare room, or perhaps it can apologise and offer the second guest some points. In that case, accepting both bookings is perfectly fine. You should ask the people who run the business.

[t 39:09] Amazon made such a decision about its shopping cart, which was supposed to work at all times. If an item sometimes appears twice, the customer just removes it. That is better than not being able to shop at all.

[t 40:15] This choice is known as the CAP theorem. Our [notes on the CAP video](notes:cap-theorem-video) explain it with two cash machines.

### The choice you make more often

[t 41:38] Broken links are rare. The choice that you make every day is a different one, and it's between **consistency and speed**. To be completely sure of an answer, the machines have to check with each other, and that takes time. Even when everything is working, you may decide to accept an answer that is slightly old because you get it faster.

You don't have to make this choice once for the whole system, because you can choose again for each operation.

## When should you use NoSQL?

[t 44:43] He sees two main reasons.

**The first reason is that you have too much data for one machine.** It is hard to run a relational database across many machines.

**The second reason is that development becomes easier**, and he thinks that this is the more common one. At the Guardian newspaper, for example, an article is a natural aggregate. People load it, edit it and save it as a whole. Cutting it into tables would only add work.

[t 47:41] You may wonder why this works now, when the object databases of the 1990s failed. The reason is that applications used to share one database. Today, each service keeps its database private, and other programs talk to the service instead. Every team can therefore choose the database that fits its own work.

[t 49:15] Analysis is a third use. You might collect huge amounts of log data, or you might study connections with a graph database.

## Use more than one

[t 50:49] He doesn't expect SQL to disappear. He expects something that he calls **polyglot persistence**, which means that you use different databases for different jobs, often inside the same system.

A shop, for example, might make these choices.

| Data | Possible choice | Why it fits |
|---|---|---|
| Payments and stock | Relational | They need transactions, and people want many kinds of reports. |
| Shopping carts | Key-value | A cart is always loaded as a whole, and it has to be fast. |
| Product pages | Document | Every product has different details. |
| "People also bought" | Graph | It is all about connections. |

*This table is our own example and isn't from the talk. Remember that each extra database is also one more thing to run, so you should add one only when you need it.*

[t 51:54] He is honest about the costs as well. You have more decisions to make, the tools are less mature, fewer people know them, and you have to deal with the consistency problems above.

[t 52:24] His advice is to take the risk where it gives your business an advantage. For ordinary software that only supports the business, you should choose what you already know.

## What has changed since 2012

These points aren't from the talk.

- **NoSQL is no longer new.** Good tools, hosting and experience are easy to find today.
- **Transactions across several items have become common.** MongoDB and Amazon DynamoDB both added them in 2018.
- **SQL databases have learned to store documents.** PostgreSQL, for example, can store JSON and search inside it, so you may not need a second database at all.
- **Some SQL databases now run on many machines.** Google Spanner and CockroachDB are two examples.
- **Some licences have changed.** In 2018, for example, MongoDB moved away from a standard open source licence.

All of this means that the choice is less about "SQL or NoSQL" and more about how you use your data. The guide has [lists of reasons for both](guide:sql-or-nosql).

## Use this in an interview

Many people say "I'd use NoSQL, because it scales". This doesn't tell the interviewer much. It's better to explain how the data is used, like this:

> "We always load a cart as a whole, by user, and we never search across carts. So a key-value store fits. Payments need transactions, so I'd keep those in SQL."

## Check yourself

Try to answer these in your own words before you open the answers.

1. What is an aggregate? Can you find one in an app that you use?
2. Why do aggregates make it easier to use many machines?
3. You store orders as documents. Which question becomes hard to answer?
4. Somebody tells you that "NoSQL means no schema". What is wrong with that?
5. Ann and Bob edit the same record. How does a version number save Ann's work?
6. Your booking system loses the link between two regions. Who should decide whether it keeps taking bookings?

<details>
<summary>Show the answers</summary>

**Question 1:** An aggregate is a group of related data that is stored and loaded as one unit. A chat message with its attachments or a playlist with its songs could be one.

**Question 2:** The database keeps all the data that belongs together on the same machine, so one request only has to ask one machine.

**Question 3:** Any question that cuts across many orders becomes hard, such as the income for each product or the most popular item.

**Question 4:** The database may not enforce a schema, but your code still expects certain fields. The schema is hidden in the code.

**Question 5:** Bob's save says that he started from an old version. The database notices that the record has changed since then and refuses his save, so he can't overwrite Ann's work by accident.

**Question 6:** The business should decide. They know whether a double booking or a closed website costs them more. Your job is to explain the choice and then to build it.

</details>
