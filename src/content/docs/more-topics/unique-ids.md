---
title: "Unique IDs"
---

<p class="source">This explanation is in our own words. It's based on <a href="https://github.com/twitter-archive/snowflake/tree/snowflake-2010">Twitter's description of Snowflake</a>, the <a href="https://www.rfc-editor.org/rfc/rfc9562.html">official standard for UUIDs</a> and articles by <a href="https://aws.amazon.com/blogs/database/implement-uuidv7-in-amazon-rds-for-postgresql-using-trusted-language-extensions/">AWS</a> and <a href="https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding">Microsoft</a>. The online shop and its numbers are our own example.</p>

An online shop gives every order a number. The database simply counts: 1001, 1002, 1003. This works well for years. Then the shop grows, and the orders are divided between two databases.

On the next morning, a customer in Delhi and a customer in Mumbai both receive order number 1004. Each database counted correctly, but neither of them knew about the other. Which order should the support team open now?

<figure class="sketch"><div><svg class="diagram" data-original="id-clash" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="A customer in Delhi orders through database 1, and a customer in Mumbai orders through database 2. Both databases give out the order number 1004."><defs><marker id="d-id-clash" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-id-clash-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-id-clash-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M112 54H174" marker-end="url(#d-id-clash-blue)"/><path class="edge c-blue" data-ends="- -" d="M112 158H174" marker-end="url(#d-id-clash-blue)"/><path class="edge c-red" data-ends="- -" d="M290 54H366" marker-end="url(#d-id-clash-red)"/><path class="edge c-red" data-ends="- -" d="M290 158H366" marker-end="url(#d-id-clash-red)"/><g class="box net" data-id="a"><rect x="10" y="25" width="100" height="58" rx="6"/><text x="60" y="49.8" font-size="17" text-anchor="middle"><tspan x="60">Customer</tspan><tspan x="60" dy="20.4">in Delhi</tspan></text></g><g class="box net" data-id="b"><rect x="10" y="129" width="100" height="58" rx="6"/><text x="60" y="153.8" font-size="17" text-anchor="middle"><tspan x="60">Customer</tspan><tspan x="60" dy="20.4">in Mumbai</tspan></text></g><g class="box db" data-id="d1"><path d="M176 35a56 12 0 0 1 112 0v38a56 12 0 0 1 -112 0z"/><path class="lid" d="M176 35a56 12 0 0 0 112 0"/><text x="232" y="68.0" font-size="17" text-anchor="middle"><tspan x="232">Database 1</tspan></text></g><g class="box db" data-id="d2"><path d="M176 139a56 12 0 0 1 112 0v38a56 12 0 0 1 -112 0z"/><path class="lid" d="M176 139a56 12 0 0 0 112 0"/><text x="232" y="171.9" font-size="17" text-anchor="middle"><tspan x="232">Database 2</tspan></text></g><g class="box gone" data-id="o1"><rect x="368" y="25" width="92" height="58" rx="6"/><text x="414" y="49.8" font-size="17" text-anchor="middle"><tspan x="414">Order</tspan><tspan x="414" dy="20.4">1004</tspan></text></g><g class="box gone" data-id="o2"><rect x="368" y="129" width="92" height="58" rx="6"/><text x="414" y="153.8" font-size="17" text-anchor="middle"><tspan x="414">Order</tspan><tspan x="414" dy="20.4">1004</tspan></text></g></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The customers</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Each database counts by itself</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The same number twice</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Places an order</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>Gives the next number</span></li></ul></div></figure>

A **unique ID** is a name that belongs to one thing only, such as one order, one user or one message. In a large system, the difficult part is that many servers must create these IDs at the same time, without ever making the same one twice.

## Where it is used

- **Orders and payments:** two payments must never be mixed up.
- **Messages and posts:** every message in a chat needs its own ID, and the IDs should show which one is newer.
- **Databases on many servers:** with [sharding](/system-design-interactive/database/#sharding), no single database can count for all the others. We explain how this works in [Splitting a big database](/system-design-interactive/more-topics/splitting-a-database/).
- **Retries:** a request carries an ID, so that the server notices when the same request arrives twice. We explain this in [Idempotency](/system-design-interactive/more-topics/idempotency/).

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

<figure class="sketch"><div><svg class="diagram" data-original="id-ranges" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="The counter gives the numbers 1 to 1,000 to server 1 and the numbers 1,001 to 2,000 to server 2. Each server creates its IDs from its own numbers."><defs><marker id="d-id-ranges" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-id-ranges-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-id-ranges-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M108 94C140 84 140 56 186 52" marker-end="url(#d-id-ranges-blue)"/><path class="edge c-blue" data-ends="- -" d="M108 118C140 128 140 156 186 160" marker-end="url(#d-id-ranges-blue)"/><path class="edge c-green" data-ends="- -" d="M294 52H362" marker-end="url(#d-id-ranges-green)"/><path class="edge c-green" data-ends="- -" d="M294 160H354" marker-end="url(#d-id-ranges-green)"/><g class="box db" data-id="c"><path d="M10 91a48 12 0 0 1 96 0v30a48 12 0 0 1 -96 0z"/><path class="lid" d="M10 91a48 12 0 0 0 96 0"/><text x="58" y="120.0" font-size="17" text-anchor="middle"><tspan x="58">Counter</tspan></text></g><g class="box app" data-id="s1"><rect x="188" y="29" width="104" height="46" rx="6"/><text x="240" y="58.0" font-size="17" text-anchor="middle"><tspan x="240">Server 1</tspan></text></g><g class="box app" data-id="s2"><rect x="188" y="137" width="104" height="46" rx="6"/><text x="240" y="165.9" font-size="17" text-anchor="middle"><tspan x="240">Server 2</tspan></text></g><g class="box new" data-id="i1"><rect x="364" y="29" width="100" height="46" rx="6"/><text x="414" y="58.0" font-size="17" text-anchor="middle"><tspan x="414">1, 2, 3 …</tspan></text></g><g class="box new" data-id="i2"><rect x="356" y="137" width="116" height="46" rx="6"/><text x="414" y="165.6" font-size="16" text-anchor="middle"><tspan x="414">1001, 1002 …</tspan></text></g><text x="84" y="55.3" font-size="15" class="small"><tspan x="84">1 to 1,000</tspan></text><text x="60" y="197.3" font-size="15" class="small"><tspan x="60">1,001 to 2,000</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The only shared part</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The servers</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The new IDs</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Hands out a range, rarely</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Uses its own numbers</span></li></ul></div></figure>

If a server crashes, the rest of its range is lost, and there is a gap in the numbers. Gaps are harmless in most systems. The numbers are also no longer in the order of time, because server 2 may use 1,001 before server 1 uses 5.

## Way 2: a random ID (UUID)

The second idea is that nobody asks anybody. Each server creates a very large random number. The best-known format is the **UUID**, which has 128 bits and looks like this:

`b42410ee-132f-42ee-9e4f-09a6485c95b8`

But couldn't two servers create the same one by chance? In theory, yes. A random UUID (version 4) has 122 random bits. You would have to create one billion of them every second for about 86 years before the chance of a single duplicate reaches 50%. In practice, nobody worries about it.

Random UUIDs have two weak points. They are twice as long as a normal 64-bit number, and their order has nothing to do with time.

## Why random IDs can slow down a database

A database keeps its IDs in a sorted list, called an index, so that it can find them quickly. An ID that starts with the time almost always belongs at the end of the list. A random ID belongs somewhere in the middle, in a different place each time.

<figure class="sketch"><div><svg class="diagram" data-original="id-index" viewBox="0 0 480 236" style="max-width:600px" role="group" aria-label="In the first list, the new random ID must go into the middle, between the other IDs. In the second list, the new ID starts with the time and goes to the end."><defs><marker id="d-id-index" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-id-index-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker><marker id="d-id-index-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-red" data-ends="- -" d="M370 52C330 8 156 2 156 38" marker-end="url(#d-id-index-red)"/><path class="edge c-green" data-ends="- -" d="M370 172H301" marker-end="url(#d-id-index-green)"/><g class="box cache" data-id="1c…62"><rect x="15" y="42" width="50" height="40" rx="6"/><text x="40" y="67.3" font-size="15" text-anchor="middle"><tspan x="40">1c…</tspan></text></g><g class="box cache" data-id="4f…62"><rect x="73" y="42" width="50" height="40" rx="6"/><text x="98" y="67.3" font-size="15" text-anchor="middle"><tspan x="98">4f…</tspan></text></g><g class="box new" data-id="7b…62"><rect x="131" y="42" width="50" height="40" rx="6"/><text x="156" y="67.3" font-size="15" text-anchor="middle"><tspan x="156">7b…</tspan></text></g><g class="box cache" data-id="a2…62"><rect x="189" y="42" width="50" height="40" rx="6"/><text x="214" y="67.3" font-size="15" text-anchor="middle"><tspan x="214">a2…</tspan></text></g><g class="box cache" data-id="e9…62"><rect x="247" y="42" width="50" height="40" rx="6"/><text x="272" y="67.3" font-size="15" text-anchor="middle"><tspan x="272">e9…</tspan></text></g><g class="box app" data-id="n1"><rect x="372" y="40" width="92" height="44" rx="6"/><text x="418" y="68.0" font-size="17" text-anchor="middle"><tspan x="418">New ID</tspan></text></g><g class="box cache" data-id="10:01172"><rect x="15" y="152" width="50" height="40" rx="6"/><text x="40" y="177.3" font-size="15" text-anchor="middle"><tspan x="40">10:01</tspan></text></g><g class="box cache" data-id="10:02172"><rect x="73" y="152" width="50" height="40" rx="6"/><text x="98" y="177.3" font-size="15" text-anchor="middle"><tspan x="98">10:02</tspan></text></g><g class="box cache" data-id="10:03172"><rect x="131" y="152" width="50" height="40" rx="6"/><text x="156" y="177.3" font-size="15" text-anchor="middle"><tspan x="156">10:03</tspan></text></g><g class="box cache" data-id="10:04172"><rect x="189" y="152" width="50" height="40" rx="6"/><text x="214" y="177.3" font-size="15" text-anchor="middle"><tspan x="214">10:04</tspan></text></g><g class="box new" data-id="10:05172"><rect x="247" y="152" width="50" height="40" rx="6"/><text x="272" y="177.3" font-size="15" text-anchor="middle"><tspan x="272">10:05</tspan></text></g><g class="box app" data-id="n2"><rect x="372" y="150" width="92" height="44" rx="6"/><text x="418" y="177.9" font-size="17" text-anchor="middle"><tspan x="418">New ID</tspan></text></g><text x="16" y="115.3" font-size="15" class="small"><tspan x="16">Random IDs</tspan></text><text x="16" y="225.3" font-size="15" class="small"><tspan x="16">IDs that start with the time</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>IDs that are already in the index</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Arrives now</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Its place in the list</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>Goes somewhere in the middle</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Goes to the end</span></li></ul></div></figure>

It's like a bookshelf. Putting a new book at the end is easy. Finding the right place in the middle of a very long shelf takes more walking, every time. In a large table, the database has to load many different parts of the index, and writing becomes slower.

For this reason, there is a newer kind, **UUID version 7**. Its first 48 bits are the time in milliseconds, and most of the rest is random. It's still created without asking anybody, and new IDs arrive almost in order.

## Way 3: time, machine and counter (Snowflake)

Twitter needed IDs that are short, can be sorted by time, and can be created by many machines without asking each other. In 2010, it published **Snowflake**. Discord still uses this format today, with small changes.

A Snowflake ID is a number of 64 bits, made of three parts:

<figure class="sketch"><div><svg class="diagram" data-original="id-snowflake" viewBox="0 0 480 150" style="max-width:600px" role="group" aria-label="The three parts of a Snowflake ID, from left to right: 41 bits for the time, 10 bits for the machine, and 12 bits for the counter."><defs><marker id="d-id-snowflake" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><g class="box net" data-id="t"><rect x="12" y="41" width="236" height="70" rx="6"/><text x="130" y="71.5" font-size="18" text-anchor="middle"><tspan x="130">Time</tspan><tspan x="130" dy="21.6">41 bits</tspan></text></g><g class="box cache" data-id="m"><rect x="252" y="41" width="100" height="70" rx="6"/><text x="302" y="71.8" font-size="17" text-anchor="middle"><tspan x="302">Machine</tspan><tspan x="302" dy="20.4">10 bits</tspan></text></g><g class="box new" data-id="c"><rect x="356" y="41" width="112" height="70" rx="6"/><text x="412" y="71.8" font-size="17" text-anchor="middle"><tspan x="412">Counter</tspan><tspan x="412" dy="20.4">12 bits</tspan></text></g><text x="16" y="35.3" font-size="15" class="small"><tspan x="16">First</tspan></text><text x="432" y="35.3" font-size="15" class="small"><tspan x="432">Last</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>When was it created?</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Which machine created it?</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Which one in this millisecond?</span></li></ul></div></figure>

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
