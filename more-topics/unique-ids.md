# Unique IDs

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/unique-ids/
Our own notes, based on the work linked below.

An online shop gives every order a number. The database simply counts: 1001, 1002, 1003. This works well for years. Then the shop grows, and the orders are divided between two databases.

On the next morning, a customer in Delhi and a customer in Mumbai both receive order number 1004. Each database counted correctly, but neither of them knew about the other. Which order should the support team open now?

*Diagram: A customer in Delhi orders through database 1, and a customer in Mumbai orders through database 2. Both databases give out the order number 1004.*

A **unique ID** is a name that belongs to one thing only, such as one order, one user or one message. In a large system, the difficult part is that many servers must create these IDs at the same time, without ever making the same one twice.

## Where it is used

- **Orders and payments:** two payments must never be mixed up.
- **Messages and posts:** every message in a chat needs its own ID, and the IDs should show which one is newer.
- **Databases on many servers:** with [sharding](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#sharding), no single database can count for all the others. We explain how this works in [Splitting a big database](https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/splitting-a-database/).
- **Retries:** a request carries an ID, so that the server notices when the same request arrives twice. We explain this in [Idempotency](https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/idempotency/).

## What makes a good ID?

Before you choose a method, ask what your IDs need:

- **Is it unique?** This is the only rule that you can never break.
- **Can it be sorted by time?** Then the newest messages are easy to find.
- **How long is it?** The ID is saved in every row and every index, so a short one saves space.
- **Can it be created without asking another server?** Asking takes time, and the other server can fail.
- **Can a stranger guess it?** If your order is number 1004, it's easy to guess that 1005 also exists.

## Way 1: one place hands out the numbers

The first idea is to keep one counter for everybody. Every server asks it for the next number. This is simple, but every new order now has to wait for the counter, and if it fails, nobody can order anything.

You can improve this by handing out **ranges**. The counter gives server 1 the numbers 1 to 1,000 and server 2 the numbers 1,001 to 2,000. Each server uses its own numbers and only comes back when they are finished.

*Diagram: The counter gives the numbers 1 to 1,000 to server 1 and the numbers 1,001 to 2,000 to server 2. Each server creates its IDs from its own numbers.*

If a server crashes, the rest of its range is lost, and there is a gap in the numbers. Gaps are harmless in most systems. The numbers are also no longer in the order of time, because server 2 may use 1,001 before server 1 uses 5.

## Way 2: a random ID (UUID)

The second idea is that nobody asks anybody. Each server creates a very large random number. The best-known format is the **UUID**, which has 128 bits and looks like this:

`b42410ee-132f-42ee-9e4f-09a6485c95b8`

But couldn't two servers create the same one by chance? In theory, yes. A random UUID (version 4) has 122 random bits. You would have to create one billion of them every second for about 86 years before the chance of a single duplicate reaches 50%. In practice, nobody worries about it.

Random UUIDs have two weak points. They are twice as long as a normal 64-bit number, and their order has nothing to do with time.

## Why random IDs can slow down a database

A database keeps its IDs in a sorted list, called an index, so that it can find them quickly. An ID that starts with the time almost always belongs at the end of the list. A random ID belongs somewhere in the middle, in a different place each time.

*Diagram: In the first list, the new random ID must go into the middle, between the other IDs. In the second list, the new ID starts with the time and goes to the end.*

It's like a bookshelf. Putting a new book at the end is easy. Finding the right place in the middle of a very long shelf takes more walking, every time. In a large table, the database has to load many different parts of the index, and writing becomes slower.

For this reason, there is a newer kind, **UUID version 7**. Its first 48 bits are the time in milliseconds, and most of the rest is random. It's still created without asking anybody, and new IDs arrive almost in order.

## Way 3: time, machine and counter (Snowflake)

Twitter needed IDs that are short, can be sorted by time, and can be created by many machines without asking each other. In 2010, it published **Snowflake**. Discord still uses this format today, with small changes.

A Snowflake ID is a number of 64 bits, made of three parts:

*Diagram: The three parts of a Snowflake ID, from left to right: 41 bits for the time, 10 bits for the machine, and 12 bits for the counter.*

- **The time** in milliseconds comes first, so a newer ID is a larger number. 41 bits are enough for 69 years.
- **The machine number** makes sure that two machines never create the same ID, even in the same millisecond. There can be 1,024 machines.
- **The counter** is for IDs that one machine creates in the same millisecond. It allows 4,096 of them, which is about 4 million per second for each machine.

One bit is left over and stays 0, so that the number is never negative.

There is one danger, and it's the clock. If the clock of a machine is set back, the machine could use the same millisecond again and repeat an ID. Snowflake notices this and refuses to create IDs until the clock has passed the last time it used.

## Which one should you choose?

| | Length | In order of time? | Must it ask another server? | Good for |
|---|---|---|---|---|
| **The database counts** | 64 bits or less | Yes | Yes, the one database | One database, which is enough for most projects |
| **Ranges** | 64 bits or less | Only roughly | Sometimes, for a new range | Short numbers on several servers |
| **UUID version 4** | 128 bits | No | No | IDs that shouldn't show anything about the data |
| **UUID version 7** | 128 bits | Almost | No | A good first choice for many servers |
| **Snowflake** | 64 bits | Almost | Only once, for the machine number | Very many messages or posts |

"Almost" means that the clocks of two machines are never exactly the same. Two IDs that were created at nearly the same moment can be in the wrong order.

## Disadvantage(s): unique IDs

- An ID that contains the time also shows it. Anybody who sees a Snowflake ID or a UUID version 7 can find out when it was created.
- Numbers that simply count can be guessed, and they show how many orders you have. A secret ID isn't enough protection, so always check whether the user may see the order.
- Snowflake needs a different number for every machine, and somebody has to manage these numbers.
- Programs in JavaScript can't store a large 64-bit number exactly. Send these IDs as text in your API, as Discord does.
- If you divide your data by an ID that always grows, all new rows go to the same database. Spread them with a hash of the ID, or divide the data by something else, such as the customer.

## In an interview

This question often comes up when you design a chat, a URL shortener or a social network. First ask whether the IDs must be sorted by time and how many are needed per second. You could answer like this:

> "We have many servers, so one counting database would slow us down and could fail. The messages must be sorted by time, and we save billions of them, so I want a short ID. I would use the Snowflake idea: 41 bits for the time, 10 bits for the machine and 12 bits for a counter. Every server creates its IDs by itself, and they fit into 64 bits. If the clock goes back, the server waits. If we didn't need short IDs, I would take UUID version 7, because nobody has to manage machine numbers."

## Build it yourself

| What you want to do | Where to look |
|---|---|
| Create UUIDs in Java, including version 7 | [Java UUID Generator](https://github.com/cowtowncoder/java-uuid-generator) |
| Create UUIDs in the PostgreSQL database | [UUID functions](https://www.postgresql.org/docs/current/functions-uuid.html) in the PostgreSQL documentation |
| Let PostgreSQL count, or hand out ranges | [CREATE SEQUENCE](https://www.postgresql.org/docs/current/sql-createsequence.html), in the part about `CACHE` |
| Create a UUID in the browser | [crypto.randomUUID()](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID) by MDN |
| See a program that uses the Snowflake idea | [Sonyflake](https://github.com/sony/sonyflake) by Sony |

## Source(s) and further reading

All of these are free to read, and you don't need to log in.

- [Snowflake](https://github.com/twitter-archive/snowflake/tree/snowflake-2010), the original description by Twitter
- [Snowflakes at Discord](https://github.com/discord/discord-api-docs/blob/main/developers/reference.mdx), in the part "Snowflakes"
- [RFC 9562](https://www.rfc-editor.org/rfc/rfc9562.html), the official standard for UUIDs
- [UUID version 7 in PostgreSQL](https://aws.amazon.com/blogs/database/implement-uuidv7-in-amazon-rds-for-postgresql-using-trusted-language-extensions/) by AWS, about random IDs and the index
- [Sharding pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding) by Microsoft, about dividing data by an ID
