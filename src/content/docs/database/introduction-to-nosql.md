---
title: "Introduction to NoSQL: notes"
prev: {"link":"/system-design-interactive/database/","label":"Database"}
next: {"link":"/system-design-interactive/cache/","label":"Cache"}
---

Somebody once needed a short Twitter hashtag for a meeting about new kinds of databases. They picked "#nosql", and without meaning to, they gave a name to a whole movement. Ever since then, people have argued about whether NoSQL will replace SQL. Martin Fowler thinks that this is the wrong question.

He explains why in his talk [Introduction to NoSQL](https://www.youtube.com/watch?v=qI_g07C_Q5I) (GOTO 2012, 55 minutes). These notes follow the talk in the order he gives it, rewritten in plain words. Times like [4:07](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=247s) open the video at that point.

His view is that NoSQL isn't a replacement for SQL, but a set of different tools. You choose between them by looking at how you use your data. Some data is used as whole chunks, some is all about connections, and some fits best into tables.

## How NoSQL started

[0:49](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=49s) Relational databases have been the normal choice since the 1980s, and there are good reasons for that. They keep your data safe, they let many people work at the same time, and they all share one language, which is SQL.

[1:54](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=114s) But they also have an awkward side. In your program, an order is **one thing**. In the database, the same order is cut into rows that are spread over several tables. Every time you save the order, it has to be taken apart, and every time you load it, it has to be put together again. This problem is called the **impedance mismatch**.

<figure class="sketch"><div><svg class="diagram" data-original="nosql-whole" viewBox="0 0 480 350" style="max-width:600px" role="group" aria-label="In a relational database, the customer, the order details and the items of one order are saved in three different tables. In an aggregate database, the same three parts are saved together in one document."><defs><marker id="d-nosql-whole" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><rect class="group" x="15" y="54" width="120" height="124" rx="8"/><rect class="group" x="15" y="220" width="120" height="124" rx="8"/><rect class="group" x="275" y="220" width="180" height="124" rx="8"/><path class="edge" data-ends="- -" d="M126 82C190 82 200 58 267 58" marker-end="url(#d-nosql-whole)"/><path class="edge" data-ends="- -" d="M126 116H267" marker-end="url(#d-nosql-whole)"/><path class="edge" data-ends="- -" d="M126 150C190 150 200 174 267 174" marker-end="url(#d-nosql-whole)"/><path class="edge" data-ends="- -" d="M138 282H271" marker-end="url(#d-nosql-whole)"/><g class="box user" data-id="a0"><rect x="27" y="68" width="96" height="28" rx="6"/><text x="75" y="87.3" font-size="15" text-anchor="middle"><tspan x="75">Customer</tspan></text></g><g class="box user" data-id="t0"><rect x="270" y="36" width="190" height="44" rx="6"/><text x="365" y="64.0" font-size="17" text-anchor="middle"><tspan x="365">Customers table</tspan></text></g><g class="box user" data-id="e0"><rect x="27" y="234" width="96" height="28" rx="6"/><text x="75" y="253.3" font-size="15" text-anchor="middle"><tspan x="75">Customer</tspan></text></g><g class="box user" data-id="f0"><rect x="290" y="234" width="150" height="28" rx="6"/><text x="365" y="253.3" font-size="15" text-anchor="middle"><tspan x="365">Customer</tspan></text></g><g class="box net" data-id="a1"><rect x="27" y="102" width="96" height="28" rx="6"/><text x="75" y="121.3" font-size="15" text-anchor="middle"><tspan x="75">Details</tspan></text></g><g class="box net" data-id="t1"><rect x="270" y="94" width="190" height="44" rx="6"/><text x="365" y="122.0" font-size="17" text-anchor="middle"><tspan x="365">Orders table</tspan></text></g><g class="box net" data-id="e1"><rect x="27" y="268" width="96" height="28" rx="6"/><text x="75" y="287.3" font-size="15" text-anchor="middle"><tspan x="75">Details</tspan></text></g><g class="box net" data-id="f1"><rect x="290" y="268" width="150" height="28" rx="6"/><text x="365" y="287.3" font-size="15" text-anchor="middle"><tspan x="365">Details</tspan></text></g><g class="box cache" data-id="a2"><rect x="27" y="136" width="96" height="28" rx="6"/><text x="75" y="155.3" font-size="15" text-anchor="middle"><tspan x="75">Items</tspan></text></g><g class="box cache" data-id="t2"><rect x="270" y="152" width="190" height="44" rx="6"/><text x="365" y="179.9" font-size="17" text-anchor="middle"><tspan x="365">Order items table</tspan></text></g><g class="box cache" data-id="e2"><rect x="27" y="302" width="96" height="28" rx="6"/><text x="75" y="321.3" font-size="15" text-anchor="middle"><tspan x="75">Items</tspan></text></g><g class="box cache" data-id="f2"><rect x="290" y="302" width="150" height="28" rx="6"/><text x="365" y="321.3" font-size="15" text-anchor="middle"><tspan x="365">Items</tspan></text></g><text x="10" y="21.3" font-size="15" class="small"><tspan x="10">Relational: the order is cut into tables</tspan></text><text x="10" y="214.3" font-size="15" class="small"><tspan x="10">Aggregate: the order is saved whole</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Who the customer is</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The details of the order, such as its date</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The items in the order</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge" d="M1 9H27"/><path class="head" d="M24 4L33 9L24 14z"/></svg><span>Saving the order</span></li></ul></div></figure>

The colours show where each part of the order goes. In the top half, the three parts end up in three different tables. In the bottom half, they stay together in one document.

[2:42](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=162s) In the 1990s, many people expected "object databases" to fix this problem, but they never won. Companies were already using one SQL database to connect many applications, and that made it too hard to replace.

[4:07](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=247s) It was the web that finally changed things. Huge websites needed many small, cheap machines, but SQL databases were designed for one big machine. Google and Amazon therefore built their own databases, called Bigtable and Dynamo, and they published papers about how these worked. Other people read the papers and built databases of their own.

[6:00](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=360s) These new databases needed a name for their first meeting, and that is how the hashtag from the start of this page came to stay. **The name is an accident**, so you shouldn't read too much into it.

## What counts as NoSQL?

[7:39](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=459s) He says that it can't be defined exactly, but most of these databases have several things in common. They aren't relational. Many of them run well on a lot of machines, although not all of them do. Most of them are open source, and they grew out of the needs of modern websites. They also have no fixed schema, which means that you don't have to describe your data before you store it.

## The four types

[9:32](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=572s) NoSQL databases differ in how they arrange their data. He describes four types, and they fall into two groups.

<figure class="sketch"><div><svg class="diagram" data-original="nosql-types" viewBox="0 0 480 300" style="max-width:600px" role="group" aria-label="NoSQL databases divide into two groups. Aggregate databases store whole chunks, and they include key-value, document and column-family databases. Graph databases store connections."><defs><marker id="d-nosql-types" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="n a" d="M220 60C220 81 165 81 165 102" marker-end="url(#d-nosql-types)"/><path class="edge" data-ends="n g" d="M260 60C260 81 395 81 395 102" marker-end="url(#d-nosql-types)"/><path class="edge" data-ends="a k" d="M130 176C130 203.5 62 203.5 62 231" marker-end="url(#d-nosql-types)"/><path class="edge" data-ends="a d" d="M165 176C165 203.5 190 203.5 190 231" marker-end="url(#d-nosql-types)"/><path class="edge" data-ends="a c" d="M200 176C200 202 312 202 312 228" marker-end="url(#d-nosql-types)"/><g class="box app" data-id="n"><rect x="175" y="9" width="130" height="50" rx="6"/><text x="240" y="40.6" font-size="19" text-anchor="middle"><tspan x="240">NoSQL</tspan></text></g><g class="box cache" data-id="a"><rect x="75" y="105" width="180" height="70" rx="6"/><text x="165" y="135.3" font-size="19" text-anchor="middle"><tspan x="165">Aggregates</tspan><tspan x="165" dy="22.8">(whole chunks)</tspan></text></g><g class="box net" data-id="g"><rect x="317" y="105" width="156" height="70" rx="6"/><text x="395" y="135.3" font-size="19" text-anchor="middle"><tspan x="395">Graph</tspan><tspan x="395" dy="22.8">(connections)</tspan></text></g><g class="box cache" data-id="k"><rect x="5" y="234" width="114" height="56" rx="6"/><text x="62" y="268.6" font-size="19" text-anchor="middle"><tspan x="62">Key-value</tspan></text></g><g class="box cache" data-id="d"><rect x="133" y="234" width="114" height="56" rx="6"/><text x="190" y="268.6" font-size="19" text-anchor="middle"><tspan x="190">Document</tspan></text></g><g class="box cache" data-id="c"><rect x="260" y="231" width="104" height="62" rx="6"/><text x="312" y="257.3" font-size="19" text-anchor="middle"><tspan x="312">Column-</tspan><tspan x="312" dy="22.8">family</tspan></text></g></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>All NoSQL databases</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Databases that keep related data together in one piece</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Databases that are built around connections</span></li></ul></div></figure>

| Type | How you can picture it | Can the database see inside your data? |
|---|---|---|
| [Key-value](/system-design-interactive/database/#key-value-store) | It is like a dictionary. You give it a key, and it gives you a value. | No. The value could be a number, a document or an image, and the database wouldn't know. |
| [Document](/system-design-interactive/database/#document-store) | It is like a folder full of JSON documents. | Yes. You can search by a field, and you can read or change one part of a document. |
| [Column-family](/system-design-interactive/database/#wide-column-store) | Each row has a key, and its columns are arranged in groups. | Yes. You can pick a group and a column. |
| [Graph](/system-design-interactive/database/#graph-database) | It stores things and the connections between them. | Yes, and it's built for following the connections. |

[13:40](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=820s) The line between key-value and document databases is blurry, so you don't have to worry about it too much.

### "No schema" is only half true

[11:28](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=688s) You can put anything you like into most NoSQL databases, and this sounds like complete freedom. But your code still expects every order to have a field called `price`, and it will fail if somebody has called it `cost`. That expectation is a schema too. It has only moved out of the database and **into your code**.

You do get more freedom to change things, but you still have to manage those changes with care.

## The key idea: aggregates

[15:17](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=917s) The first three types have something important in common, and this is the main idea of the talk. Each of them stores a group of related data as one unit. He calls such a unit an **aggregate**, which is a word from the book *Domain-Driven Design*.

An order together with its items is an aggregate. You nearly always load it as a whole and save it as a whole.

[19:05](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=1145s) **Aggregates help when you have many machines.** The database knows which data belongs together, so it can keep each aggregate on one machine. To open an order, you then have to ask only one machine, and not ten.

[20:25](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=1225s) **Aggregates hurt when you want to look at the data in another way.** Suppose that you now want to know how much money each product has earned. That information is hidden inside thousands of separate orders.

| What you want to do | In a relational database | In an aggregate database |
|---|---|---|
| **You want to show order 1001.** | You have to join several tables. | You need only one read. |
| **You want the income for each product.** | You need only one query. | You have to go through all the orders, or keep a second copy that is arranged by product. |

So aggregates are a good choice if you mostly use your data in the same shape. They are a bad choice if you often need to look at it from different sides.

## Graph databases go the other way

[22:19](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=1339s) Aggregates join data into bigger pieces. Graph databases do the opposite, because they break the data into smaller pieces and concentrate on the connections between them.

<figure class="sketch"><div><svg class="diagram" data-original="nosql-graph" viewBox="0 0 480 230" style="max-width:600px" role="group" aria-label="Ann is a friend of Ben, and Ben is a friend of Cara. Ben likes Book 1. Cara likes Book 1 and Book 2."><defs><marker id="d-nosql-graph" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-nosql-graph-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-nosql-graph-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-orange" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-green" data-ends="- -" d="M113 46H187" marker-end="url(#d-nosql-graph-green)"/><path class="edge c-green" data-ends="- -" d="M293 46H367" marker-end="url(#d-nosql-graph-green)"/><path class="edge c-orange" data-ends="b x" d="M240 72V158" marker-end="url(#d-nosql-graph-orange)"/><path class="edge c-orange" data-ends="- -" d="M396 74C380 125 300 120 272 158" marker-end="url(#d-nosql-graph-orange)"/><path class="edge c-orange" data-ends="c y" d="M420 72C420 115 412 115 412 158" marker-end="url(#d-nosql-graph-orange)"/><g class="box user" data-id="a"><rect x="10" y="21" width="100" height="50" rx="6"/><text x="60" y="52.6" font-size="19" text-anchor="middle"><tspan x="60">Ann</tspan></text></g><g class="box user" data-id="b"><rect x="190" y="21" width="100" height="50" rx="6"/><text x="240" y="52.6" font-size="19" text-anchor="middle"><tspan x="240">Ben</tspan></text></g><g class="box user" data-id="c"><rect x="370" y="21" width="100" height="50" rx="6"/><text x="420" y="52.6" font-size="19" text-anchor="middle"><tspan x="420">Cara</tspan></text></g><g class="box net" data-id="x"><rect x="180" y="161" width="120" height="50" rx="6"/><text x="240" y="192.7" font-size="19" text-anchor="middle"><tspan x="240">Book 1</tspan></text></g><g class="box net" data-id="y"><rect x="352" y="161" width="120" height="50" rx="6"/><text x="412" y="192.7" font-size="19" text-anchor="middle"><tspan x="412">Book 2</tspan></text></g><text x="126" y="33.3" font-size="15" class="small"><tspan x="126">friend</tspan></text><text x="306" y="33.3" font-size="15" class="small"><tspan x="306">friend</tspan></text><text x="186" y="127.3" font-size="15" class="small"><tspan x="186">likes</tspan></text><text x="300" y="113.3" font-size="15" class="small"><tspan x="300">likes</tspan></text><text x="428" y="127.3" font-size="15" class="small"><tspan x="428">likes</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A person</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A book</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Is a friend of</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-orange" d="M1 9H27"/><path class="head c-orange" d="M24 4L33 9L24 14z"/></svg><span>Likes</span></li></ul></div></figure>

Suppose that Ann asks "which books do the friends of my friends like?" You can find the answer with your finger. You follow the green arrow from Ann to Ben and the next one from Ben to Cara, and then you follow the orange arrows to both books.

This is just as easy for a graph database. In SQL, every step is another join, so the query becomes hard to write and slow to run. Despite their name, relational databases aren't very good at following relationships.

## Consistency

### Is it true that NoSQL has no transactions?

[25:49](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=1549s) People often say that SQL has safe transactions and that NoSQL doesn't, but this is too simple. Graph databases usually do have full transactions. The other types save one aggregate either completely or not at all. You only have to be careful when a single change touches several aggregates, and that is rarer than you might think.

### Transactions don't solve everything

[29:00](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=1740s) There is also a problem that transactions alone don't solve, and it happens with SQL as well. Ann and Bob both open the same record on their screens. Ann changes something and saves it. Bob is still looking at the old version, and when he saves his changes, Ann's work is lost.

You could keep a transaction open during the whole time they are editing, but this would make the system very slow.

[32:54](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=1974s) **The usual solution is a version number.** Every record has one, and it goes up each time somebody saves.

<figure class="sketch"><div><svg class="diagram" data-original="nosql-version" viewBox="0 0 480 296" style="max-width:600px" role="group" aria-label="1: Ann and Bob both load version 5. 2: Ann saves first, and the record becomes version 6. 3: Bob tries to save, but he still has version 5, so his save is refused."><defs><marker id="d-nosql-version" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-nosql-version-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-nosql-version-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-nosql-version-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M178 58H134" marker-end="url(#d-nosql-version-blue)"/><path class="edge c-blue" data-ends="- -" d="M302 58H346" marker-end="url(#d-nosql-version-blue)"/><path class="edge c-green" data-ends="- -" d="M132 160H176" marker-end="url(#d-nosql-version-green)"/><path class="edge dash c-red" data-ends="- -" d="M348 262H304" marker-end="url(#d-nosql-version-red)"/><g class="box user" data-id="a1"><rect x="20" y="36" width="110" height="44" rx="6"/><text x="75" y="64.7" font-size="19" text-anchor="middle"><tspan x="75">Ann</tspan></text></g><g class="box app" data-id="r1"><rect x="180" y="36" width="120" height="44" rx="6"/><text x="240" y="64.7" font-size="19" text-anchor="middle"><tspan x="240">Version 5</tspan></text></g><g class="box user" data-id="b1"><rect x="350" y="36" width="110" height="44" rx="6"/><text x="405" y="64.7" font-size="19" text-anchor="middle"><tspan x="405">Bob</tspan></text></g><g class="box user" data-id="a2"><rect x="20" y="138" width="110" height="44" rx="6"/><text x="75" y="166.7" font-size="19" text-anchor="middle"><tspan x="75">Ann</tspan></text></g><g class="box new" data-id="r2"><rect x="180" y="138" width="120" height="44" rx="6"/><text x="240" y="166.7" font-size="19" text-anchor="middle"><tspan x="240">Version 6</tspan></text></g><g class="box user" data-id="b3"><rect x="350" y="240" width="110" height="44" rx="6"/><text x="405" y="268.6" font-size="19" text-anchor="middle"><tspan x="405">Bob</tspan></text></g><g class="box app" data-id="r3"><rect x="180" y="240" width="120" height="44" rx="6"/><text x="240" y="268.6" font-size="19" text-anchor="middle"><tspan x="240">Version 6</tspan></text></g><text x="10" y="21.3" font-size="15" class="small"><tspan x="10">1. Ann and Bob both load version 5.</tspan></text><text x="10" y="123.3" font-size="15" class="small"><tspan x="10">2. Ann saves first, so the record becomes version 6.</tspan></text><text x="10" y="225.3" font-size="15" class="small"><tspan x="10">3. Bob still has version 5, so his save is refused.</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A person editing the record</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The record in the database</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The record after a successful save</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Loading</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>A save that works</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red dash" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>A save that is refused</span></li></ul></div></figure>

1. Ann and Bob both load **version 5** of the record.
2. Ann saves her change and says "I started from version 5". This matches the database, so her save works and the record becomes version 6.
3. Bob saves his change and also says "I started from version 5". The record is now at version 6, so his save is refused. He loads the record again, sees Ann's change, and decides what to do.

You need this with either kind of database. This is why moving to NoSQL is a smaller change than many people fear.

### When data is on many machines

[34:46](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=2086s) When your data no longer fits on one machine, there are two ways to spread it out, and they are often used together.

| | Sharding | Replication |
|---|---|---|
| **What does it do?** | Each piece of data lives on one machine. | The same data is copied to several machines. |
| **What do you gain?** | You have room for more data. | You get more speed, and you survive if a machine fails. |
| **What new problems do you get?** | There are few new ones, but the problems above get a little worse. | The copies can disagree with each other. |

[36:09](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=2169s) The second kind of problem is easier to understand with a story. A hotel has one room left. Martin is in the US and Pramod is in India, and both of them try to book it. Each request goes to the nearest machine. At that moment, the link between the two machines breaks.

<figure class="sketch"><div><svg class="diagram" data-original="nosql-hotel" viewBox="0 0 480 220" style="max-width:600px" role="group" aria-label="Martin asks the US machine for the last room. Pramod asks the India machine for the same room. The link between the two machines is broken."><defs><marker id="d-nosql-hotel" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-nosql-hotel-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-nosql-hotel-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="m a" d="M100 62V132" marker-end="url(#d-nosql-hotel-blue)"/><path class="edge c-blue" data-ends="p b" d="M380 62V132" marker-end="url(#d-nosql-hotel-blue)"/><path class="edge dash c-red" data-ends="- -" d="M190 170H290"/><g class="box user" data-id="m"><rect x="35" y="11" width="130" height="50" rx="6"/><text x="100" y="42.6" font-size="19" text-anchor="middle"><tspan x="100">Martin</tspan></text></g><g class="box user" data-id="p"><rect x="315" y="11" width="130" height="50" rx="6"/><text x="380" y="42.6" font-size="19" text-anchor="middle"><tspan x="380">Pramod</tspan></text></g><g class="box app" data-id="a"><rect x="12" y="135" width="176" height="70" rx="6"/><text x="100" y="165.3" font-size="19" text-anchor="middle"><tspan x="100">US machine</tspan><tspan x="100" dy="22.8">1 room left</tspan></text></g><g class="box app" data-id="b"><rect x="292" y="135" width="176" height="70" rx="6"/><text x="380" y="165.3" font-size="19" text-anchor="middle"><tspan x="380">India machine</tspan><tspan x="380" dy="22.8">1 room left</tspan></text></g><text x="112" y="99.3" font-size="15" class="small"><tspan x="112">Book it</tspan></text><text x="392" y="99.3" font-size="15" class="small"><tspan x="392">Book it</tspan></text><text x="212" y="149.3" font-size="15" class="small"><tspan x="212">No link</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A guest</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A machine with its own copy of the data</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>A booking request</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red dash" d="M1 9H33"/></svg><span>The broken link between the machines</span></li></ul></div></figure>

Neither machine can ask the other one whether the room is still free, so the hotel has to decide what its website should do.

| Choice | What the website does | What you risk |
|---|---|---|
| **Consistency** | It says "sorry, we can't take bookings right now". | You lose business. |
| **Availability** | It accepts both bookings. | Two people are promised the same room. |

[38:05](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=2285s) **This is a business decision, and not a technical one.** Perhaps the hotel always keeps a spare room, or perhaps it can apologise and offer the second guest some points. In that case, accepting both bookings is perfectly fine. You should ask the people who run the business.

[39:09](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=2349s) Amazon made such a decision about its shopping cart, which was supposed to work at all times. If an item sometimes appears twice, the customer just removes it. That is better than not being able to shop at all.

[40:15](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=2415s) This choice is known as the CAP theorem. Our [notes on the CAP video](/system-design-interactive/availability-vs-consistency/cap-theorem-video/) explain it with two cash machines.

### The choice you make more often

[41:38](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=2498s) Broken links are rare. The choice that you make every day is a different one, and it's between **consistency and speed**. To be completely sure of an answer, the machines have to check with each other, and that takes time. Even when everything is working, you may decide to accept an answer that is slightly old because you get it faster.

You don't have to make this choice once for the whole system, because you can choose again for each operation.

## When should you use NoSQL?

[44:43](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=2683s) He sees two main reasons.

**The first reason is that you have too much data for one machine.** It is hard to run a relational database across many machines.

**The second reason is that development becomes easier**, and he thinks that this is the more common one. At the Guardian newspaper, for example, an article is a natural aggregate. People load it, edit it and save it as a whole. Cutting it into tables would only add work.

[47:41](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=2861s) You may wonder why this works now, when the object databases of the 1990s failed. The reason is that applications used to share one database. Today, each service keeps its database private, and other programs talk to the service instead. Every team can therefore choose the database that fits its own work.

[49:15](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=2955s) Analysis is a third use. You might collect huge amounts of log data, or you might study connections with a graph database.

## Use more than one

[50:49](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=3049s) He doesn't expect SQL to disappear. He expects something that he calls **polyglot persistence**, which means that you use different databases for different jobs, often inside the same system.

A shop, for example, might make these choices.

| Data | Possible choice | Why it fits |
|---|---|---|
| Payments and stock | Relational | They need transactions, and people want many kinds of reports. |
| Shopping carts | Key-value | A cart is always loaded as a whole, and it has to be fast. |
| Product pages | Document | Every product has different details. |
| "People also bought" | Graph | It is all about connections. |

*This table is our own example and isn't from the talk. Remember that each extra database is also one more thing to run, so you should add one only when you need it.*

[51:54](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=3114s) He is honest about the costs as well. You have more decisions to make, the tools are less mature, fewer people know them, and you have to deal with the consistency problems above.

[52:24](https://www.youtube.com/watch?v=qI_g07C_Q5I&t=3144s) His advice is to take the risk where it gives your business an advantage. For ordinary software that only supports the business, you should choose what you already know.

## What has changed since 2012

These points aren't from the talk.

- **NoSQL is no longer new.** Good tools, hosting and experience are easy to find today.
- **Transactions across several items have become common.** MongoDB and Amazon DynamoDB both added them in 2018.
- **SQL databases have learned to store documents.** PostgreSQL, for example, can store JSON and search inside it, so you may not need a second database at all.
- **Some SQL databases now run on many machines.** Google Spanner and CockroachDB are two examples.
- **Some licences have changed.** In 2018, for example, MongoDB moved away from a standard open source licence.

All of this means that the choice is less about "SQL or NoSQL" and more about how you use your data. The guide has [lists of reasons for both](/system-design-interactive/database/#sql-or-nosql).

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
