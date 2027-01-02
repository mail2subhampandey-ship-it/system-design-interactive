---
title: "Transactions across data centers: notes"
prev: {"link":"/system-design-interactive/consistency-patterns/","label":"Consistency patterns"}
next: {"link":"/system-design-interactive/availability-patterns/","label":"Availability patterns"}
---

These notes follow Ryan Barrett's talk [Transactions Across Datacenters](https://www.youtube.com/watch?v=srOgpXECblk) (Google I/O 2009, 1 hour) in the order he gives it, rewritten in plain words. He led the database behind Google App Engine. Times like [5:12](https://www.youtube.com/watch?v=srOgpXECblk&t=312s) open the video at that point.

**The talk in one idea:** running in several data centers keeps you alive when one fails. But no method is good at everything. You pay with lost data, slower writes or weaker guarantees, and you must choose which.

## What the talk covers

[2:30](https://www.youtube.com/watch?v=srOgpXECblk&t=150s) Running one service from several data centers is called **multihoming**. Some data is easy to spread: files that rarely change can go on a [CDN](/system-design-interactive/content-delivery-network/).

The hard kind is **data that users both write and read**. People expect to see what they just saved.

## Three kinds of consistency

[5:12](https://www.youtube.com/watch?v=srOgpXECblk&t=312s) The test: you write something, then read it. What do you see?

| Kind | After a write, a read… | Good for |
|---|---|---|
| **Weak** | may or may not see it, ever | Caches, voice calls, online games |
| **Eventual** | will see it, but maybe not yet | Email, DNS |
| **Strong** | always sees it | File systems, relational databases |

Weak isn't always bad. On a voice call, you don't want old sound replayed after a hiccup. You want what is being said now.

## Transactions

[10:00](https://www.youtube.com/watch?v=srOgpXECblk&t=600s) Moving money from Alice to Bob takes two steps: subtract from Alice, then add to Bob. If the machine dies in between, money disappears.

A **transaction** makes both steps happen, or neither. This is already hard on one machine. Across data centers, the guarantee is easy to lose without noticing.

## Why use more than one data center?

[12:22](https://www.youtube.com/watch?v=srOgpXECblk&t=742s) There are good reasons on both sides.

| Reasons to do it | Reasons not to |
|---|---|
| Disasters: fire, flood, power loss | Links between data centers are slower |
| Everyday failures: routers, cooling, network | They carry less data |
| Maintenance without going offline | They cost money, while traffic inside one is usually free |
| Being close to users, so pages load faster | Keeping the data correct is much harder |

**Distance has a hard limit.** Even at the speed of light, a round trip between the US west and east coasts takes about 30 ms. Real networks add more.

## Three levels

[17:45](https://www.youtube.com/watch?v=srOgpXECblk&t=1065s) You can go as far as you need:

1. **One data center.** Protect it well, with spare power, cooling and network links. It's simple, but it can still fail. In 2009, a power cut of about two hours took down Twitter and FriendFeed, because each ran from one place.
2. **One main, others on standby.** Only the main one accepts writes. The others hold copies, and may serve reads. If the main one is lost, so are the last few writes that hadn't been copied.
3. **All of them accept reads and writes.** This is the ideal, and it's really hard.

[25:10](https://www.youtube.com/watch?v=srOgpXECblk&t=1510s) **A story he tells,** and says may be a myth: NASDAQ kept two data centers 27 miles apart, and every trade had to be saved in both. To test new network equipment, its engineers brought suitcases holding exactly 27 miles of cable. If the equipment wasn't fast enough over that distance, they would go to another seller.

## The five methods

[27:35](https://www.youtube.com/watch?v=srOgpXECblk&t=1655s) He judges each one by the same questions. Are the data and transactions correct? How fast is it? How much data could you lose? Can you keep working while you switch to another data center (**failover**)?

### 1. Backups

[28:30](https://www.youtube.com/watch?v=srOgpXECblk&t=1710s) Copy everything from time to time and keep the copy somewhere else.

- **Good:** it doesn't slow your system down.
- **Bad:** you lose everything since the last backup, and you're offline while you restore it.
- **Watch out:** a backup can take hours. If money moves from A to B while it runs, the copy may hold the old A and the new B. Take a snapshot of one moment to avoid this.

Everyone needs backups, but they aren't enough on their own.

### 2. Master-slave replication

[31:39](https://www.youtube.com/watch?v=srOgpXECblk&t=1899s) One data center takes all the writes, and copies them to the others in the background. The guide explains it [here](/system-design-interactive/database/#master-slave-replication).

<svg class="diagram" data-original="tx-async" viewBox="0 0 480 300" style="max-width:600px" role="group" aria-label="Master-slave replication. 1: the user writes to the main data center. 2: it answers saved straight away. 3: it copies the write to data centers B and C later."><defs><marker id="d-tx-async" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="u a" d="M82 63V150" marker-end="url(#d-tx-async)"/><path class="edge" data-ends="a u" d="M118 151V66" marker-end="url(#d-tx-async)"/><path class="edge dash" data-ends="a b" d="M189 175C230 165 240 125 289 118" marker-end="url(#d-tx-async)"/><path class="edge dash" data-ends="a c" d="M189 205C230 215 240 245 289 252" marker-end="url(#d-tx-async)"/><g class="box user" data-id="u"><rect x="35" y="11" width="130" height="50" rx="6"/><text x="100" y="42.6" font-size="19" text-anchor="middle"><tspan x="100">User</tspan></text></g><g class="box app" data-id="a"><rect x="12.5" y="153" width="175" height="74" rx="6"/><text x="100" y="185.3" font-size="19" text-anchor="middle"><tspan x="100">Data center A</tspan><tspan x="100" dy="22.8">(main)</tspan></text></g><g class="box db" data-id="b"><path d="M292.5 90a87.5 12 0 0 1 175 0v50a87.5 12 0 0 1 -175 0z"/><path class="lid" d="M292.5 90a87.5 12 0 0 0 175 0"/><text x="380" y="118.3" font-size="19" text-anchor="middle"><tspan x="380">Data center B</tspan><tspan x="380" dy="22.8">(copy)</tspan></text></g><g class="box db" data-id="c"><path d="M292.5 230a87.5 12 0 0 1 175 0v50a87.5 12 0 0 1 -175 0z"/><path class="lid" d="M292.5 230a87.5 12 0 0 0 175 0"/><text x="380" y="258.3" font-size="19" text-anchor="middle"><tspan x="380">Data center C</tspan><tspan x="380" dy="22.8">(copy)</tspan></text></g><text x="6" y="127.3" font-size="15" class="small"><tspan x="6">1. Write</tspan></text><text x="128" y="127.3" font-size="15" class="small"><tspan x="128">2. "Saved"</tspan></text><text x="256" y="205.3" font-size="15" class="small"><tspan x="256">3. Copy later</tspan></text></svg>

- **Good:** writes stay fast, because the user doesn't wait for the copy.
- **Bad:** a few recent writes can be lost. During a failover, people can read but not write.
- **Watch out:** if changes are copied blindly, half a transaction can arrive. App Engine copied its log one whole commit at a time to avoid this.

**This is what App Engine used at the time.** It was the best compromise for them.

### 3. Multi-master replication

[35:42](https://www.youtube.com/watch?v=srOgpXECblk&t=2142s) Every data center accepts writes, and they combine their changes later. The guide explains it [here](/system-design-interactive/database/#master-master-replication).

- **Good:** writes are fast, and the others carry on if one goes down.
- **Bad:** it's only eventually consistent, and there are no transactions across data centers.
- **The hard part:** two places can change the same thing at once. There is no shared clock to say which came first, so you need another way to put changes in order, such as a version number on each item.

App Engine ruled it out, because developers find strong consistency much easier to build on.

### 4. Two-phase commit (2PC)

[39:30](https://www.youtube.com/watch?v=srOgpXECblk&t=2370s) One data center acts as the **coordinator**. It asks everyone "can you save this?", and only when all say yes does it tell them to go ahead.

<svg class="diagram" data-original="tx-2pc" viewBox="0 0 480 330" style="max-width:600px" role="group" aria-label="Two-phase commit. 1: the coordinator asks data centers B and C whether they can save. 2: both answer yes. 3: the coordinator tells both to save. Only then is the user told it is saved."><defs><marker id="d-tx-2pc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="u a" d="M82 63V150" marker-end="url(#d-tx-2pc)"/><path class="edge" data-ends="a u" d="M118 151V66" marker-end="url(#d-tx-2pc)"/><path class="edge" data-ends="a b" d="M189 180C230 172 240 118 289 110" marker-start="url(#d-tx-2pc)" marker-end="url(#d-tx-2pc)"/><path class="edge" data-ends="a c" d="M189 200C230 208 240 262 289 270" marker-start="url(#d-tx-2pc)" marker-end="url(#d-tx-2pc)"/><g class="box user" data-id="u"><rect x="35" y="11" width="130" height="50" rx="6"/><text x="100" y="42.6" font-size="19" text-anchor="middle"><tspan x="100">User</tspan></text></g><g class="box cache" data-id="a"><rect x="12.5" y="153" width="175" height="74" rx="6"/><text x="100" y="185.3" font-size="19" text-anchor="middle"><tspan x="100">Data center A</tspan><tspan x="100" dy="22.8">(coordinator)</tspan></text></g><g class="box app" data-id="b"><rect x="292.5" y="80" width="175" height="60" rx="6"/><text x="380" y="116.7" font-size="19" text-anchor="middle"><tspan x="380">Data center B</tspan></text></g><g class="box app" data-id="c"><rect x="292.5" y="240" width="175" height="60" rx="6"/><text x="380" y="276.6" font-size="19" text-anchor="middle"><tspan x="380">Data center C</tspan></text></g><text x="34" y="127.3" font-size="15" class="small"><tspan x="34">Write</tspan></text><text x="128" y="110.3" font-size="15" class="small"><tspan x="128">"Saved",</tspan><tspan x="128" dy="18.0">at the end</tspan></text><text x="256" y="169.3" font-size="15" class="small"><tspan x="256">1. Can you save?</tspan><tspan x="256" dy="18.0">2. Yes</tspan><tspan x="256" dy="18.0">3. Save it</tspan></text></svg>

- **Good:** strong consistency, full transactions and no lost data. It's saved everywhere or nowhere.
- **Bad:** the user waits for two round trips between data centers. With only a few data centers, the same coordinators handle most of the work, so they become a bottleneck.

### 5. Paxos

[43:53](https://www.youtube.com/watch?v=srOgpXECblk&t=2633s) Paxos also gets a group of machines to agree, but there is no single coordinator, and only a **majority** has to say yes.

<svg class="diagram" data-original="tx-paxos" viewBox="0 0 480 330" style="max-width:600px" role="group" aria-label="Paxos with three data centers. Data center A proposes a write. Data center B agrees, data center C does not answer. A and B are a majority, two of three, so the write is saved."><defs><marker id="d-tx-paxos" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="u a" d="M82 63V157" marker-end="url(#d-tx-paxos)"/><path class="edge" data-ends="a u" d="M118 158V66" marker-end="url(#d-tx-paxos)"/><path class="edge" data-ends="a b" d="M189 180C230 172 240 118 289 110" marker-start="url(#d-tx-paxos)" marker-end="url(#d-tx-paxos)"/><path class="edge dash" data-ends="a c" d="M189 200C230 208 240 262 289 270"/><g class="box user" data-id="u"><rect x="35" y="11" width="130" height="50" rx="6"/><text x="100" y="42.6" font-size="19" text-anchor="middle"><tspan x="100">User</tspan></text></g><g class="box app" data-id="a"><rect x="12.5" y="160" width="175" height="60" rx="6"/><text x="100" y="196.7" font-size="19" text-anchor="middle"><tspan x="100">Data center A</tspan></text></g><g class="box app" data-id="b"><rect x="292.5" y="73" width="175" height="74" rx="6"/><text x="380" y="105.3" font-size="19" text-anchor="middle"><tspan x="380">Data center B</tspan><tspan x="380" dy="22.8">agrees</tspan></text></g><g class="box net" data-id="c"><rect x="292.5" y="233" width="175" height="74" rx="6"/><text x="380" y="265.3" font-size="19" text-anchor="middle"><tspan x="380">Data center C</tspan><tspan x="380" dy="22.8">no answer</tspan></text></g><text x="34" y="127.3" font-size="15" class="small"><tspan x="34">Write</tspan></text><text x="128" y="127.3" font-size="15" class="small"><tspan x="128">"Saved"</tspan></text><text x="262" y="211.3" font-size="15" class="small"><tspan x="262">2 of 3 is enough</tspan></text></svg>

- **Good:** as correct as 2PC. Many transactions can run side by side, so it handles more of them.
- **Bad:** writes are still slow, often 150 ms or more, because of the trips between data centers. It's also hard to understand and build.

App Engine wanted it for user data but couldn't accept the delay. They did use it for work where a short wait is fine, such as moving an app to another data center.

## All five side by side

[49:35](https://www.youtube.com/watch?v=srOgpXECblk&t=2975s) His final comparison:

| | Backups | Master-slave | Multi-master | 2PC | Paxos |
|---|---|---|---|---|---|
| **Consistency** | Weak | Eventual | Eventual | Strong | Strong |
| **Transactions** | No | Full | Local only | Full | Full |
| **Delay on writes** | Low | Low | Low | High | High |
| **How much it handles** | High | High | High | Low | Medium |
| **Data you could lose** | Lots | Some | Some | None | None |
| **During failover** | Offline | Read only | Read and write | Read and write | Read and write |

No column is good all the way down. He jokes that it makes him cry into his pillow at night.

**What decides it:** does the user wait until other data centers have the data? If not, writes are fast but some can be lost. If yes, they're safe but slow.

## Which should you choose?

[50:27](https://www.youtube.com/watch?v=srOgpXECblk&t=3027s) It depends on what your product can't accept.

| If you're building… | You care most about | Consider |
|---|---|---|
| A bank | Never losing or inventing money | 2PC or Paxos |
| A game | Fast responses | Master-slave or multi-master |
| Something with both | Different things for different data | Choose for each kind of write |

Having no plan at all is the one option he calls unacceptable.

## What has changed since 2009

These points aren't from the talk:

- **App Engine did move to Paxos.** In 2011, Google added a version of its database that used Paxos across data centers.
- **Amazon S3 is now strongly consistent.** He describes it as eventually consistent, which was true until late 2020.
- **Newer systems combine methods.** Google Spanner uses Paxos to keep each piece of data safe, and 2PC for transactions that touch several pieces.
- **Paxos can be quicker than he describes.** With a stable leader, a write usually needs one round trip between data centers, not two.
- **2PC has a weakness he doesn't mention.** If the coordinator fails at the wrong moment, the others can be stuck waiting for it.
- **The names changed.** Many systems now say "primary" and "replica" in place of "master" and "slave".

## Check yourself

1. Why does master-slave replication keep writes fast, and what does that cost?
2. Why can't two data centers use their clocks to decide which write came first?
3. What is the main difference between 2PC and Paxos?
4. You have five data centers using Paxos. How many can fail while writes still work?
5. A shop has a product catalogue and a payment system. Would you use the same method for both?

<details>
<summary>Answers to questions 4 and 5</summary>

**Question 4:** two. A majority of five is three, so three must still be working.

**Question 5:** probably not. An old product description for a few seconds is fine, so copy the catalogue in the background. A lost or repeated payment is not, so let the user wait a little for 2PC or Paxos.

</details>
