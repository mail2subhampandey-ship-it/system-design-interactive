# Agreement between servers

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/agreement-between-servers/
Our own notes, based on the work linked below.

A bank keeps its accounts on two servers, so that one can take over if the other fails. Server A is the leader and makes all the changes. Server B only keeps a copy.

One day, the cable between them breaks. Server B can't hear server A any more, so it thinks that A is dead and makes itself the leader. But A is still running. Anna and Ben share an account with 100 euros. Anna takes out 80 euros through server A, and at the same moment Ben takes out 80 euros through server B. Both servers say yes. Which of them was allowed to decide?

*Diagram: The connection between Server A and Server B is broken. Anna takes out 80 euros through Server A, and Ben takes out 80 euros through Server B. Both servers believe that they are the leader, and both say yes.*

This situation is called **split brain**: two servers both believe that they are the leader. To prevent it, the servers need a safe way to agree, even when some of them fail or can't hear each other. This is called **consensus**.

## Where it is used

- **Choosing a leader:** exactly one server should make the changes in a database.
- **Locks:** only one server at a time may do a certain job, such as sending the monthly bills.
- **Important settings:** all servers must use the same list of addresses or the same configuration.
- **Keeping copies the same:** every copy makes the same changes in the same order.

You normally don't see this part. It works inside other tools. Kubernetes, for example, saves its important data in **etcd**, which uses consensus.

## The main idea: more than half must agree

With two servers, nobody can say who is right. So we take three or five, and add one simple rule: **a decision only counts if more than half of all the servers agree.** This group is called a **majority** or a **quorum**.

Now the broken cable is no longer dangerous. Suppose that five servers are split into a group of three and a group of two. The three are more than half of five, so they can continue. The two know that they are too few, so they stop making changes and wait.

*Diagram: Five servers are split into two groups. The group of three servers has more than half and continues. The group of two servers stops and waits.*

Two groups can never both have more than half. If two decisions each need three of five servers, at least one server must be part of both, and it remembers the first decision. This is why the rule is safe.

## How many servers do you need?

| Servers | More than half | How many can fail? |
|---|---|---|
| 1 | 1 | 0 |
| 2 | 2 | 0 |
| **3** | 2 | **1** |
| 4 | 3 | 1 |
| **5** | 3 | **2** |
| 6 | 4 | 2 |
| **7** | 4 | **3** |

Look at 3 and 4. The fourth server costs money, but you still can't lose more than one. For this reason, people choose an odd number, and usually 3 or 5. More servers don't make the system faster, because more of them have to answer.

## How the servers choose a leader

It's easier if one server makes the decisions and the others follow. **Raft** is a well-known method for this, and it was designed to be easy to understand. It works like a small election:

1. The leader sends a short message to all the others again and again. This is called a **heartbeat**, and it means "I'm still here."
2. If a follower hears nothing for a while, it thinks that the leader has failed. It asks the others, "Will you vote for me?"
3. Each server can vote only once in each election. The server with more than half of the votes becomes the new leader.

*Diagram: The old leader has failed. Server 2 asks Server 3, Server 4 and Server 5 for their votes. Two of them say yes. With its own vote, Server 2 has three of five votes and becomes the leader.*

What if two servers ask for votes at the same moment and nobody gets a majority? Each of them waits for a short, random time and tries again. Because the times are different, one of them is usually first.

Every election has a number, and the number always goes up. Imagine that the old leader was only frozen for a minute. It wakes up and still gives orders with number 4, but the others are already at number 5. They refuse, and the old leader understands that it has been replaced.

## How a change is saved

All changes go to the leader. Let's follow Anna's 80 euros in a group of three servers:

1. Anna's request arrives at the leader, and the leader writes it into its list.
2. The leader sends the change to both followers.
3. As soon as one follower has saved it, two of three servers have the change. This is more than half, so it's final.
4. The leader tells Anna, "Your money is on its way."

*Diagram: Anna sends a change to the leader. The leader sends it to Follower 1 and Follower 2. Follower 1 has saved it. Together with the leader, two of three servers have the change, so it is final. Follower 2 does not answer yet.*

The second follower may be slow or broken, and Anna doesn't have to wait for it. When it comes back, the leader sends it everything that it has missed.

If the leader fails after step 3, Anna's change is safe. Only a server that has all the final changes can win the next election.

## What happens when something fails?

| What fails | What happens |
|---|---|
| A few followers | Nothing, as long as more than half are still working |
| The leader | The others choose a new one. New changes have to wait for a short time, often a second or a few. |
| More than half of the servers | No changes are possible until enough servers are back. No wrong answer is given. |
| The cable between two groups | The larger group continues, and the smaller group stops |

The last two rows show the price. The system prefers to give no answer rather than a wrong one. In the words of the [CAP theorem](https://mail2subhampandey-ship-it.github.io/system-design-interactive/availability-vs-consistency/#cap-theorem), it chooses consistency over availability.

## Disadvantage(s): agreement between servers

- Every change is slower, because the leader must wait for other servers. If they are in different countries, this takes even longer.
- All changes go through one leader, so its speed is the limit.
- You need at least three servers, even for a small amount of data.
- It's very hard to write correctly. Don't build it yourself. Use a tool that many people have tested.
- You rarely need it for all your data. Use it for a few important things, such as "Who is the leader?". For likes or view counts, [eventual consistency](https://mail2subhampandey-ship-it.github.io/system-design-interactive/consistency-patterns/#eventual-consistency) is enough.

## In an interview

The topic appears when the interviewer asks, "What happens if your main database fails?" or "How do you make sure that only one server does this job?" You could answer like this:

> "I wouldn't let two servers decide by themselves, because both could believe that they are the leader. I would use three servers and a tool such as etcd, which uses Raft. A change is final when two of the three have saved it. If the leader fails, the other two choose a new one in a few seconds, and no confirmed change is lost. If two servers fail, we can't make changes, and for bank accounts this is better than a wrong balance."

## Build it yourself

You use consensus through a tool, so these links show tools and not the method itself.

| What you want to do | Where to look |
|---|---|
| Save important settings safely | [etcd documentation](https://etcd.io/docs/v3.6/) |
| Use etcd from a Java program | [jetcd](https://github.com/etcd-io/jetcd) |
| Choose a leader or use a lock in Java | [Apache Curator](https://github.com/apache/curator), which works with [Apache ZooKeeper](https://github.com/apache/zookeeper) |

## Source(s) and further reading

All of these are free to read, and you don't need to log in.

- [The Raft website](https://raft.github.io/), where you can watch an election and stop servers yourself
- [Managing Critical State](https://sre.google/sre-book/managing-critical-state/), a chapter of Google's book, with real examples of split brain
- [Majority Quorum](https://martinfowler.com/articles/patterns-of-distributed-systems/majority-quorum.html) by Unmesh Joshi on Martin Fowler's website, a short summary
- [Failure modes](https://etcd.io/docs/v3.6/op-guide/failures/) in the etcd documentation
- [Leader Election pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/leader-election) by Microsoft
