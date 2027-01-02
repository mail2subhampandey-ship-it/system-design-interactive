# Transactions across data centers: notes

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/consistency-patterns/transactions-across-data-centers/
Our own notes, based on the work linked below.

A customer moves money from one account to another, and your bank's website says "Saved". One second later, a fire destroys the building that holds your servers. You have a second data center in another city, so you switch everything over to it. Is the customer's transfer still there?

The answer depends on a choice that you made long before the fire. Ryan Barrett, who led the database behind Google App Engine, explains that choice in his talk [Transactions Across Datacenters](https://www.youtube.com/watch?v=srOgpXECblk) (Google I/O 2009, 1 hour). These notes follow the talk in the order he gives it, rewritten in plain words. Times like [5:12](https://www.youtube.com/watch?v=srOgpXECblk&t=312s) open the video at that point.

He goes through five methods, and no method is good at everything. Each one makes you pay in some way. You may lose some data, your writes may become slower, or you may have to accept weaker promises.

## What the talk covers

[2:30](https://www.youtube.com/watch?v=srOgpXECblk&t=150s) When you run one service from several data centers, it's called **multihoming**. Some data is easy to spread in this way. Files that rarely change, for example, can simply go on a [CDN](https://mail2subhampandey-ship-it.github.io/system-design-interactive/content-delivery-network/).

The hard kind is **data that users both write and read**, because people expect to see what they have just saved. The whole talk is about this kind of data.

## Three kinds of consistency

[5:12](https://www.youtube.com/watch?v=srOgpXECblk&t=312s) Before we can compare the methods, we need a way to describe what users will see. The test is simple. You write something, and then you read it back. What do you get?

| Kind | What happens when you read after a write | Where it is good enough |
|---|---|---|
| **Weak** | You may see your write, or you may never see it. | Caches, voice calls and online games |
| **Eventual** | You will see your write in the end, but perhaps not straight away. | Email and DNS |
| **Strong** | You always see your write. | File systems and relational databases |

Weak consistency sounds bad, but sometimes it's exactly what you want. If a voice call stops for a moment, you don't want to hear the old sound again afterwards. You want to hear what the other person is saying now.

## Transactions

[10:00](https://www.youtube.com/watch?v=srOgpXECblk&t=600s) Moving money from Alice to Bob takes two steps. First you subtract the money from Alice's account, and then you add it to Bob's. If the machine dies between the two steps, the money simply disappears.

A **transaction** protects you from this, because it makes sure that either both steps happen or neither of them does. This is already hard to do on one machine. Across several data centers, it's easy to lose this promise without even noticing.

## Why use more than one data center?

[12:22](https://www.youtube.com/watch?v=srOgpXECblk&t=742s) Running in several places is expensive and difficult, so you should have a good reason for it. There are strong arguments on both sides.

| Why you might want to | Why you might not want to |
|---|---|
| A fire, a flood or a power cut can destroy or stop a whole building. | The connections between data centers are slower. |
| Routers, cooling systems and networks also fail on ordinary days. | Those connections can also carry less data. |
| You can do maintenance without going offline. | Traffic between data centers costs money, while traffic inside one is usually free. |
| You can be closer to your users, so their pages load faster. | It is much harder to keep the data correct. |

There is also one limit that nobody can remove, and it's distance. Even at the speed of light, a message from the west coast of the US to the east coast and back takes about 30 ms, and real networks take longer.

## Three levels

[17:45](https://www.youtube.com/watch?v=srOgpXECblk&t=1065s) You don't have to go all the way at once. He describes three levels, and you can stop wherever it makes sense for you.

**On the first level, you have one data center.** You protect it well, with spare power, spare cooling and several network connections. This is simple, but the building can still fail. In 2009, a power cut of about two hours took down Twitter and FriendFeed, because each of them ran from a single place.

**On the second level, you have one main data center, and the others stand by.** Only the main one accepts writes. The others hold copies, and they may answer reads. If you lose the main data center, you also lose the last few writes that hadn't been copied yet.

**On the third level, every data center accepts both reads and writes.** This is the ideal, and it's really hard to do.

[25:10](https://www.youtube.com/watch?v=srOgpXECblk&t=1510s) He tells a story at this point, and he says himself that it may be a myth. NASDAQ kept two data centers 27 miles apart, and every trade had to be saved in both of them. When its engineers wanted to test new network equipment, they arrived with suitcases that held exactly 27 miles of cable. If the equipment wasn't fast enough over that distance, they went to another seller.

## The five methods

[27:35](https://www.youtube.com/watch?v=srOgpXECblk&t=1655s) He judges every method with the same questions. Does it keep the data and the transactions correct? How fast is it? How much data could you lose? And can you keep working while you switch to another data center, which is called a **failover**?

### 1. Backups

[28:30](https://www.youtube.com/watch?v=srOgpXECblk&t=1710s) The simplest method is to copy everything from time to time and keep the copy somewhere else. This doesn't slow your system down at all. The problem comes on the day you need the backup, because you lose everything that happened since it was made, and your service is offline while you restore it.

There is also a trap to watch out for. A backup can take hours to make. If money moves from account A to account B while the backup is running, the copy may contain the old A and the new B, and that is a state that never really existed. To avoid this, you should take a snapshot of one single moment.

Everybody needs backups, but backups alone aren't enough.

### 2. Master-slave replication

[31:39](https://www.youtube.com/watch?v=srOgpXECblk&t=1899s) In this method, one main data center accepts all the writes, and it copies them to the others in the background. The guide explains the idea [here](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#master-slave-replication).

*Diagram: Master-slave replication. 1: the user writes to the main data center. 2: it answers saved straight away. 3: it copies the write to data centers B and C later.*

The order of the steps is what matters in this picture. The user hears "Saved" in step 2, and the copies are only sent in step 3. This makes writes fast, because nobody has to wait for the other data centers. But it also means that there is a short time in which a write exists in only one place.

Now we can return to the fire at the start of this page. The next picture shows what happens if the main data center is lost at the wrong moment.

*Diagram: Data center A, the main one, has failed. It held writes 1, 2 and 3. Data center B takes over, but it had received only writes 1 and 2, so write 3 is lost.*

Writes 1 and 2 had already been copied, so they're safe. Write 3 had not been copied yet, so it's gone, even though the customer was told that it had been saved. While you switch over to the other data center, people can read but they can't write.

You also have to be careful about how you copy. If you copy changes blindly, half of a transaction can arrive without the other half. App Engine avoided this by copying its log one complete commit at a time.

**This is the method that App Engine used at the time of the talk**, because it was the best compromise for them.

### 3. Multi-master replication

[35:42](https://www.youtube.com/watch?v=srOgpXECblk&t=2142s) In this method, every data center accepts writes, and they combine their changes later. The guide explains it [here](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#master-master-replication).

Writes are fast here too, and if one data center goes down, the others simply carry on. The price is that the data is only eventually consistent, and that you can't have transactions across data centers.

The hardest part is that two places can change the same thing at the same time. There is no shared clock that could tell you which change came first, so you need another way to put the changes in order. One common way is to give every item a version number.

App Engine decided against this method, because developers find it much easier to build on strong consistency.

### 4. Two-phase commit (2PC)

[39:30](https://www.youtube.com/watch?v=srOgpXECblk&t=2370s) In this method, nobody is told "Saved" until every data center has the data. One data center acts as the **coordinator** and leads the others through two phases.

*Diagram: Two-phase commit. 1: the coordinator asks data centers B and C whether they can save. 2: both answer yes. 3: the coordinator tells both to save. Only then is the user told that it is saved.*

1. The coordinator asks every data center whether it can save the write. These are the blue arrows.
2. Each data center answers. In the picture, both of them say yes, which you can see in the purple arrows.
3. Only when everybody has said yes does the coordinator tell them to go ahead. These are the green arrows, and the user hears "Saved" at the very end.

This gives you strong consistency and full transactions, and you don't lose any data, because a write is saved either everywhere or nowhere. In return, the user has to wait while the messages travel between the data centers twice. When you have only a few data centers, the same coordinators also have to handle most of the work, so they become a bottleneck.

### 5. Paxos

[43:53](https://www.youtube.com/watch?v=srOgpXECblk&t=2633s) Paxos is another way to make a group of machines agree. The difference is that it has no single coordinator, and only a **majority** of the group has to say yes.

*Diagram: Paxos with three data centers. Data center A proposes a write. Data center B agrees, and data center C does not answer. A and B are a majority, two of three, so the write is saved.*

In the picture, data center C can't be reached. With two-phase commit, the write couldn't be saved. With Paxos, A and B are two out of three, which is a majority, so the write is saved and the user can carry on.

Paxos keeps the data as correct as two-phase commit does, and it can handle more work, because many transactions can run side by side. Writes are still slow, though. They often take 150 ms or more, because of the trips between data centers. Paxos is also hard to understand and hard to build.

App Engine would have liked to use it for user data, but it couldn't accept the delay. It did use Paxos for work where a short wait doesn't matter, such as moving an app from one data center to another.

## All five side by side

[49:35](https://www.youtube.com/watch?v=srOgpXECblk&t=2975s) At the end, he puts all five methods into one table.

| | Backups | Master-slave | Multi-master | 2PC | Paxos |
|---|---|---|---|---|---|
| **How consistent is the data?** | Weak | Eventual | Eventual | Strong | Strong |
| **Are there transactions?** | No | Full | Local only | Full | Full |
| **How long do writes wait?** | Short | Short | Short | Long | Long |
| **How much work can it handle?** | High | High | High | Low | Medium |
| **How much data could you lose?** | Lots | Some | Some | None | None |
| **What works during a failover?** | Nothing | Reading only | Reading and writing | Reading and writing | Reading and writing |

If you read down the columns, you will see that none of them is good all the way. He jokes that this table makes him cry into his pillow at night.

There is one question that explains almost the whole table. **Does the user have to wait until other data centers have the data?** If they don't wait, writes are fast, but some of them can be lost. If they do wait, their data is safe, but everything is slower.

## Which should you choose?

[50:27](https://www.youtube.com/watch?v=srOgpXECblk&t=3027s) The right choice depends on what your product can't accept.

| If you are building… | You care most about… | So you could consider… |
|---|---|---|
| A bank | Never losing money and never inventing it | 2PC or Paxos |
| A game | Fast responses | Master-slave or multi-master |
| Something that has both needs | Different things for different data | A separate choice for each kind of write |

The only option that he calls unacceptable is to have no plan at all.

## What has changed since 2009

These points aren't from the talk, and we have added them because a lot has happened since then.

- **App Engine did move to Paxos.** In 2011, Google added a version of its database that used Paxos across data centers.
- **Amazon S3 is now strongly consistent.** In the talk, he describes it as eventually consistent, and that was true until late 2020.
- **Newer systems combine the methods.** Google Spanner uses Paxos to keep each piece of data safe, and it uses 2PC for transactions that touch several pieces.
- **Paxos can be quicker than he describes.** When the group has a stable leader, a write usually needs only one trip between data centers and back.
- **2PC has a weakness that he doesn't mention.** If the coordinator fails at the wrong moment, the other data centers can be stuck waiting for it.
- **The names have changed.** Many systems now say "primary" and "replica" where this talk says "master" and "slave".

## Check yourself

Try to answer these in your own words before you open the answers.

1. Why does master-slave replication keep writes fast, and what does that cost you?
2. Why can't two data centers use their clocks to decide which write came first?
3. What is the main difference between 2PC and Paxos?
4. You have five data centers that use Paxos. How many of them can fail while writes still work?
5. A shop has a product catalogue and a payment system. Would you use the same method for both?

<details>
<summary>Show the answers</summary>

**Question 1:** The user hears "Saved" before the data is copied to other places. The cost is that the last few writes can be lost if the main data center fails.

**Question 2:** The clocks in two places never agree exactly, so a small difference between them could put the changes in the wrong order.

**Question 3:** 2PC has one coordinator and needs everybody to say yes. Paxos has no single coordinator and only needs a majority.

**Question 4:** Two of them can fail. A majority of five is three, so three must still be working.

**Question 5:** You probably wouldn't. Nobody is hurt if a product description is a few seconds old, so the catalogue can be copied in the background. A payment that is lost or repeated is serious, so it's worth making the user wait a little for 2PC or Paxos.

</details>
