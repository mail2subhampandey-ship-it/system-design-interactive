---
title: "Agreement between servers"
---

<p class="source">This explanation is in our own words. It's based on <a href="https://sre.google/sre-book/managing-critical-state/">Google's book about running large systems</a>, the <a href="https://raft.github.io/">Raft website</a>, the <a href="https://etcd.io/docs/v3.6/op-guide/failures/">etcd documentation</a> and articles published by <a href="https://martinfowler.com/articles/patterns-of-distributed-systems/majority-quorum.html">Martin Fowler</a>. The bank and its numbers are our own example.</p>

A bank keeps its accounts on two servers, so that one can take over if the other fails. Server A is the leader and makes all the changes. Server B only keeps a copy.

One day, the cable between them breaks. Server B can't hear server A any more, so it thinks that A is dead and makes itself the leader. But A is still running. Anna and Ben share an account with 100 euros. Anna takes out 80 euros through server A, and at the same moment Ben takes out 80 euros through server B. Both servers say yes. Which of them was allowed to decide?

<figure class="sketch"><div><svg class="diagram" data-original="agree-split" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="The connection between Server A and Server B is broken. Anna takes out 80 euros through Server A, and Ben takes out 80 euros through Server B. Both servers believe that they are the leader, and both say yes."><defs><marker id="d-agree-split" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-agree-split-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-agree-split-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M98 48H254" marker-end="url(#d-agree-split-blue)"/><path class="edge c-blue" data-ends="- -" d="M98 164H254" marker-end="url(#d-agree-split-blue)"/><path class="edge dash c-red" data-ends="- -" d="M330 79V133"/><g class="box net" data-id="a"><rect x="12" y="25" width="84" height="46" rx="6"/><text x="54" y="54.0" font-size="17" text-anchor="middle"><tspan x="54">Anna</tspan></text></g><g class="box net" data-id="b"><rect x="12" y="141" width="84" height="46" rx="6"/><text x="54" y="169.9" font-size="17" text-anchor="middle"><tspan x="54">Ben</tspan></text></g><g class="box user" data-id="s1"><rect x="256" y="19" width="148" height="58" rx="6"/><text x="330" y="44.0" font-size="16" text-anchor="middle"><tspan x="330">Server A</tspan><tspan x="330" dy="19.2">“I’m the leader”</tspan></text></g><g class="box user" data-id="s2"><rect x="256" y="135" width="148" height="58" rx="6"/><text x="330" y="160.0" font-size="16" text-anchor="middle"><tspan x="330">Server B</tspan><tspan x="330" dy="19.2">“I’m the leader”</tspan></text></g><text x="134" y="37.3" font-size="15" class="small"><tspan x="134">Take out 80</tspan></text><text x="134" y="153.3" font-size="15" class="small"><tspan x="134">Take out 80</tspan></text><text x="346" y="113.3" font-size="15" class="small"><tspan x="346">Broken</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>They share 100 euros</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Two leaders: split brain</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Both get the answer “yes”</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red dash" d="M1 9H33"/></svg><span>They can’t hear each other</span></li></ul></div></figure>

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

<figure class="sketch"><div><svg class="diagram" data-original="agree-majority" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="Five servers are split into two groups. The group of three servers has more than half and continues. The group of two servers stops and waits."><defs><marker id="d-agree-majority" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-agree-majority-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-agree-majority-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-green" data-ends="- -" d="M112 52H162" marker-start="url(#d-agree-majority-green)" marker-end="url(#d-agree-majority-green)"/><path class="edge c-green" data-ends="- -" d="M80 77L116 115" marker-start="url(#d-agree-majority-green)" marker-end="url(#d-agree-majority-green)"/><path class="edge c-green" data-ends="- -" d="M194 77L158 115" marker-start="url(#d-agree-majority-green)" marker-end="url(#d-agree-majority-green)"/><path class="edge c-green" data-ends="- -" d="M414 77V115" marker-start="url(#d-agree-majority-green)" marker-end="url(#d-agree-majority-green)"/><path class="edge dash c-red" data-ends="- -" d="M264 52H362"/><path class="edge dash c-red" data-ends="- -" d="M189 140H362"/><g class="box new" data-id="a"><rect x="14" y="29" width="96" height="46" rx="6"/><text x="62" y="58.0" font-size="17" text-anchor="middle"><tspan x="62">Server 1</tspan></text></g><g class="box new" data-id="b"><rect x="164" y="29" width="96" height="46" rx="6"/><text x="212" y="58.0" font-size="17" text-anchor="middle"><tspan x="212">Server 2</tspan></text></g><g class="box new" data-id="c"><rect x="89" y="117" width="96" height="46" rx="6"/><text x="137" y="145.9" font-size="17" text-anchor="middle"><tspan x="137">Server 3</tspan></text></g><g class="box gone" data-id="d"><rect x="366" y="29" width="96" height="46" rx="6"/><text x="414" y="58.0" font-size="17" text-anchor="middle"><tspan x="414">Server 4</tspan></text></g><g class="box gone" data-id="e"><rect x="366" y="117" width="96" height="46" rx="6"/><text x="414" y="145.9" font-size="17" text-anchor="middle"><tspan x="414">Server 5</tspan></text></g><text x="76" y="195.3" font-size="15" class="small"><tspan x="76">3 of 5: continue</tspan></text><text x="372" y="195.3" font-size="15" class="small"><tspan x="372">2 of 5: wait</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>More than half</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Too few</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/><path class="head c-green" d="M10 4L1 9L10 14z"/></svg><span>They can hear each other</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red dash" d="M1 9H33"/></svg><span>Broken</span></li></ul></div></figure>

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

<figure class="sketch"><div><svg class="diagram" data-original="agree-vote" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="The old leader has failed. Server 2 asks Server 3, Server 4 and Server 5 for their votes. Two of them say yes. With its own vote, Server 2 has three of five votes and becomes the leader."><defs><marker id="d-agree-vote" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-agree-vote-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-agree-vote-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M124 142C220 134 262 44 362 36" marker-end="url(#d-agree-vote-blue)"/><path class="edge c-green" data-ends="- -" d="M364 54C284 66 250 138 126 152" marker-end="url(#d-agree-vote-green)"/><path class="edge c-blue" data-ends="- -" d="M126 162C240 162 270 108 362 102" marker-end="url(#d-agree-vote-blue)"/><path class="edge c-green" data-ends="- -" d="M364 118C290 128 270 172 126 172" marker-end="url(#d-agree-vote-green)"/><path class="edge c-blue" data-ends="- -" d="M126 182C240 196 290 182 362 176" marker-end="url(#d-agree-vote-blue)"/><g class="box gone" data-id="o"><rect x="10" y="19" width="112" height="58" rx="6"/><text x="66" y="44.0" font-size="16" text-anchor="middle"><tspan x="66">Server 1</tspan><tspan x="66" dy="19.2">old leader</tspan></text></g><g class="box new" data-id="n"><rect x="10" y="131" width="112" height="58" rx="6"/><text x="66" y="156.0" font-size="16" text-anchor="middle"><tspan x="66">Server 2</tspan><tspan x="66" dy="19.2">new leader</tspan></text></g><g class="box app" data-id="a"><rect x="364" y="18" width="100" height="44" rx="6"/><text x="414" y="46.0" font-size="17" text-anchor="middle"><tspan x="414">Server 3</tspan></text></g><g class="box app" data-id="b"><rect x="364" y="84" width="100" height="44" rx="6"/><text x="414" y="112.0" font-size="17" text-anchor="middle"><tspan x="414">Server 4</tspan></text></g><g class="box app" data-id="c"><rect x="364" y="150" width="100" height="44" rx="6"/><text x="414" y="177.9" font-size="17" text-anchor="middle"><tspan x="414">Server 5</tspan></text></g></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>It sends no heartbeat</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>3 of 5 votes, with its own</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The other servers</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>“Will you vote for me?”</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>“Yes”</span></li></ul></div></figure>

What if two servers ask for votes at the same moment and nobody gets a majority? Each of them waits for a short, random time and tries again. Because the times are different, one of them is usually first.

Every election has a number, and the number always goes up. Imagine that the old leader was only frozen for a minute. It wakes up and still gives orders with number 4, but the others are already at number 5. They refuse, and the old leader understands that it has been replaced.

## How a change is saved

All changes go to the leader. Let's follow Anna's 80 euros in a group of three servers:

1. Anna's request arrives at the leader, and the leader writes it into its list.
2. The leader sends the change to both followers.
3. As soon as one follower has saved it, two of three servers have the change. This is more than half, so it's final.
4. The leader tells Anna, "Your money is on its way."

<figure class="sketch"><div><svg class="diagram" data-original="agree-write" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="Anna sends a change to the leader. The leader sends it to Follower 1 and Follower 2. Follower 1 has saved it. Together with the leader, two of three servers have the change, so it is final. Follower 2 does not answer yet."><defs><marker id="d-agree-write" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-agree-write-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-agree-write-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M92 96H164" marker-end="url(#d-agree-write-blue)"/><path class="edge c-green" data-ends="- -" d="M166 118H94" marker-end="url(#d-agree-write-green)"/><path class="edge c-blue" data-ends="- -" d="M268 88C300 80 320 42 356 38" marker-end="url(#d-agree-write-blue)"/><path class="edge c-green" data-ends="- -" d="M358 58C330 64 312 96 268 102" marker-end="url(#d-agree-write-green)"/><path class="edge c-blue" data-ends="- -" d="M268 122C306 128 320 160 356 164" marker-end="url(#d-agree-write-blue)"/><g class="box net" data-id="a"><rect x="10" y="83" width="80" height="46" rx="6"/><text x="50" y="112.0" font-size="17" text-anchor="middle"><tspan x="50">Anna</tspan></text></g><g class="box new" data-id="l"><rect x="166" y="77" width="100" height="58" rx="6"/><text x="216" y="101.8" font-size="17" text-anchor="middle"><tspan x="216">Leader</tspan><tspan x="216" dy="20.4">has it</tspan></text></g><g class="box new" data-id="f1"><rect x="358" y="19" width="108" height="58" rx="6"/><text x="412" y="43.8" font-size="17" text-anchor="middle"><tspan x="412">Follower 1</tspan><tspan x="412" dy="20.4">has it</tspan></text></g><g class="box gone" data-id="f2"><rect x="358" y="135" width="108" height="58" rx="6"/><text x="412" y="159.8" font-size="17" text-anchor="middle"><tspan x="412">Follower 2</tspan><tspan x="412" dy="20.4">is slow</tspan></text></g><text x="124" y="85.3" font-size="15" class="small"><tspan x="124">1</tspan></text><text x="290" y="55.3" font-size="15" class="small"><tspan x="290">2</tspan></text><text x="334" y="101.3" font-size="15" class="small"><tspan x="334">3</tspan></text><text x="124" y="151.3" font-size="15" class="small"><tspan x="124">4</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The customer</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>2 of 3 have the change</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Gets it later</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>The change</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>“Saved”</span></li></ul></div></figure>

The second follower may be slow or broken, and Anna doesn't have to wait for it. When it comes back, the leader sends it everything that it has missed.

If the leader fails after step 3, Anna's change is safe. Only a server that has all the final changes can win the next election.

## What happens when something fails?

| What fails | What happens |
|---|---|
| A few followers | Nothing, as long as more than half are still working |
| The leader | The others choose a new one. New changes have to wait for a short time, often a second or a few. |
| More than half of the servers | No changes are possible until enough servers are back. No wrong answer is given. |
| The cable between two groups | The larger group continues, and the smaller group stops |

The last two rows show the price. The system prefers to give no answer rather than a wrong one. In the words of the [CAP theorem](/system-design-interactive/availability-vs-consistency/#cap-theorem), it chooses consistency over availability.

## Disadvantage(s): agreement between servers

- Every change is slower, because the leader must wait for other servers. If they are in different countries, this takes even longer.
- All changes go through one leader, so its speed is the limit.
- You need at least three servers, even for a small amount of data.
- It's very hard to write correctly. Don't build it yourself. Use a tool that many people have tested.
- You rarely need it for all your data. Use it for a few important things, such as "Who is the leader?". For likes or view counts, [eventual consistency](/system-design-interactive/consistency-patterns/#eventual-consistency) is enough.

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
