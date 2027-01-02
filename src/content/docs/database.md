---
title: "Database"
---

<p align="center">
  <svg class="diagram" data-original="Xkm5CXz.png" viewBox="0 0 900 470" role="group" aria-label="Four Web Instances. Each one connects to both Read Replicas, the Write Master and the Cache."><defs><marker id="d-Xkm5CXz" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><rect class="group" x="10" y="10" width="740" height="110" rx="8"/><path class="edge" data-ends="w1 r1" d="M70 99C70 215.5 123 215.5 123 332" marker-end="url(#d-Xkm5CXz)"/><path class="edge" data-ends="w1 r2" d="M92 99C92 215.5 363 215.5 363 332" marker-end="url(#d-Xkm5CXz)"/><path class="edge" data-ends="w1 m" d="M114 99C114 215.5 603 215.5 603 332" marker-end="url(#d-Xkm5CXz)"/><path class="edge" data-ends="w1 k" d="M140 99C165 248 650 286 757 292" marker-end="url(#d-Xkm5CXz)"/><path class="edge" data-ends="w2 r1" d="M255 99C255 215.5 141 215.5 141 332" marker-end="url(#d-Xkm5CXz)"/><path class="edge" data-ends="w2 r2" d="M277 99C277 215.5 381 215.5 381 332" marker-end="url(#d-Xkm5CXz)"/><path class="edge" data-ends="w2 m" d="M299 99C299 215.5 621 215.5 621 332" marker-end="url(#d-Xkm5CXz)"/><path class="edge" data-ends="w2 k" d="M325 99C350 236 660 272 757 278" marker-end="url(#d-Xkm5CXz)"/><path class="edge" data-ends="w3 r1" d="M440 99C440 215.5 159 215.5 159 332" marker-end="url(#d-Xkm5CXz)"/><path class="edge" data-ends="w3 r2" d="M462 99C462 215.5 399 215.5 399 332" marker-end="url(#d-Xkm5CXz)"/><path class="edge" data-ends="w3 m" d="M484 99C484 215.5 639 215.5 639 332" marker-end="url(#d-Xkm5CXz)"/><path class="edge" data-ends="w3 k" d="M510 99C535 224 670 258 757 264" marker-end="url(#d-Xkm5CXz)"/><path class="edge" data-ends="w4 r1" d="M625 99C625 215.5 177 215.5 177 332" marker-end="url(#d-Xkm5CXz)"/><path class="edge" data-ends="w4 r2" d="M647 99C647 215.5 417 215.5 417 332" marker-end="url(#d-Xkm5CXz)"/><path class="edge" data-ends="w4 m" d="M669 99C669 215.5 657 215.5 657 332" marker-end="url(#d-Xkm5CXz)"/><path class="edge" data-ends="w4 k" d="M695 99C720 212 680 244 757 250" marker-end="url(#d-Xkm5CXz)"/><a class="box app" data-id="w1" href="../load-balancer/#horizontal-scaling"><rect x="35" y="32" width="130" height="66" rx="6"/><text x="100" y="60.3" font-size="19" text-anchor="middle"><tspan x="100">Web</tspan><tspan x="100" dy="22.8">Instance</tspan></text></a><a class="box app" data-id="w2" href="../load-balancer/#horizontal-scaling"><rect x="220" y="32" width="130" height="66" rx="6"/><text x="285" y="60.3" font-size="19" text-anchor="middle"><tspan x="285">Web</tspan><tspan x="285" dy="22.8">Instance</tspan></text></a><a class="box app" data-id="w3" href="../load-balancer/#horizontal-scaling"><rect x="405" y="32" width="130" height="66" rx="6"/><text x="470" y="60.3" font-size="19" text-anchor="middle"><tspan x="470">Web</tspan><tspan x="470" dy="22.8">Instance</tspan></text></a><a class="box app" data-id="w4" href="../load-balancer/#horizontal-scaling"><rect x="590" y="32" width="130" height="66" rx="6"/><text x="655" y="60.3" font-size="19" text-anchor="middle"><tspan x="655">Web</tspan><tspan x="655" dy="22.8">Instance</tspan></text></a><a class="box db" data-id="r1" href="#master-slave-replication"><path d="M90 347a60 12 0 0 1 120 0v86a60 12 0 0 1 -120 0z"/><path class="lid" d="M90 347a60 12 0 0 0 120 0"/><text x="150" y="393.3" font-size="19" text-anchor="middle"><tspan x="150">Read</tspan><tspan x="150" dy="22.8">Replica</tspan></text></a><a class="box db" data-id="r2" href="#master-slave-replication"><path d="M330 347a60 12 0 0 1 120 0v86a60 12 0 0 1 -120 0z"/><path class="lid" d="M330 347a60 12 0 0 0 120 0"/><text x="390" y="393.3" font-size="19" text-anchor="middle"><tspan x="390">Read</tspan><tspan x="390" dy="22.8">Replica</tspan></text></a><a class="box db" data-id="m" href="#master-slave-replication"><path d="M570 347a60 12 0 0 1 120 0v86a60 12 0 0 1 -120 0z"/><path class="lid" d="M570 347a60 12 0 0 0 120 0"/><text x="630" y="393.3" font-size="19" text-anchor="middle"><tspan x="630">Write</tspan><tspan x="630" dy="22.8">Master</tspan></text></a><a class="box cache" data-id="k" href="../cache/"><rect x="760" y="235" width="120" height="70" rx="6"/><text x="820" y="276.6" font-size="19" text-anchor="middle"><tspan x="820">CACHE</tspan></text></a></svg>
  <br/>
  <i><a href="https://www.youtube.com/watch?v=kKjm4ehYiMs">Source: Scaling up to your first 10 million users</a></i>
</p>

### Relational database management system (RDBMS)

A relational database like SQL is a collection of data items organized in tables.

**ACID** is a set of properties of relational database [transactions](https://en.wikipedia.org/wiki/Database_transaction).

* **Atomicity** - Each transaction is all or nothing
* **Consistency** - Any transaction will bring the database from one valid state to another
* **Isolation** - Executing transactions concurrently has the same results as if the transactions were executed serially
* **Durability** - Once a transaction has been committed, it will remain so

There are many techniques to scale a relational database: **master-slave replication**, **master-master replication**, **federation**, **sharding**, **denormalization**, and **SQL tuning**.

#### Master-slave replication

The master serves reads and writes, replicating writes to one or more slaves, which serve only reads.  Slaves can also replicate to additional slaves in a tree-like fashion.  If the master goes offline, the system can continue to operate in read-only mode until a slave is promoted to a master or a new master is provisioned.

<p align="center">
  <svg class="diagram" data-original="C9ioGtn.png" viewBox="0 0 780 430" role="group" aria-label="One Client sends Reads/Writes to the Master. The Master replicates to two Slaves. Two other Clients send Reads to the Slaves."><defs><marker id="d-C9ioGtn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><rect class="group" x="350" y="10" width="420" height="410" rx="8"/><path class="edge" data-ends="a m" d="M136 70H517" marker-end="url(#d-C9ioGtn)"/><path class="edge" data-ends="b s1" d="M136 230H382" marker-end="url(#d-C9ioGtn)"/><path class="edge" data-ends="c s2" d="M136 350H622" marker-end="url(#d-C9ioGtn)"/><path class="edge" data-ends="m s1" d="M530 103C480 130 440 140 440 197" marker-end="url(#d-C9ioGtn)"/><path class="edge" data-ends="m s2" d="M625 103C680 140 680 200 680 317" marker-end="url(#d-C9ioGtn)"/><g class="box user" data-id="a"><rect x="15" y="40" width="120" height="60" rx="6"/><text x="75" y="76.7" font-size="19" text-anchor="middle"><tspan x="75">Client</tspan></text></g><g class="box user" data-id="b"><rect x="15" y="200" width="120" height="60" rx="6"/><text x="75" y="236.7" font-size="19" text-anchor="middle"><tspan x="75">Client</tspan></text></g><g class="box user" data-id="c"><rect x="15" y="320" width="120" height="60" rx="6"/><text x="75" y="356.6" font-size="19" text-anchor="middle"><tspan x="75">Client</tspan></text></g><g class="box db2" data-id="m"><rect x="520" y="38" width="120" height="64" rx="6"/><text x="580" y="76.7" font-size="19" text-anchor="middle"><tspan x="580">Master</tspan></text></g><g class="box app" data-id="s1"><rect x="385" y="200" width="110" height="60" rx="6"/><text x="440" y="236.7" font-size="19" text-anchor="middle"><tspan x="440">Slave</tspan></text></g><g class="box app" data-id="s2"><rect x="625" y="320" width="110" height="60" rx="6"/><text x="680" y="356.6" font-size="19" text-anchor="middle"><tspan x="680">Slave</tspan></text></g><text x="190" y="57.3" font-size="15" class="small"><tspan x="190">Reads/Writes</tspan></text><text x="190" y="217.3" font-size="15" class="small"><tspan x="190">Reads</tspan></text><text x="190" y="337.3" font-size="15" class="small"><tspan x="190">Reads</tspan></text><text x="535" y="155.3" font-size="15" class="small"><tspan x="535">Replication</tspan></text></svg>
  <br/>
  <i><a href="http://www.slideshare.net/jboner/scalability-availability-stability-patterns/">Source: Scalability, availability, stability, patterns</a></i>
</p>

##### Disadvantage(s): master-slave replication

* Additional logic is needed to promote a slave to a master. <a class="extra" href="/system-design-interactive/more-topics/agreement-between-servers/">Read more: Agreement between servers</a>
* See [Disadvantage(s): replication](#disadvantages-replication) for points related to **both** master-slave and master-master.

#### Master-master replication

Both masters serve reads and writes and coordinate with each other on writes.  If either master goes down, the system can continue to operate with both reads and writes.

<p align="center">
  <svg class="diagram" data-original="krAHLGg.png" viewBox="0 0 680 320" role="group" aria-label="Two Clients each send Reads/Writes to their own Master. The two Masters replicate to each other."><defs><marker id="d-krAHLGg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><rect class="group" x="400" y="10" width="270" height="300" rx="8"/><path class="edge" data-ends="a m" d="M136 75H442" marker-end="url(#d-krAHLGg)"/><path class="edge" data-ends="b n" d="M136 245H442" marker-end="url(#d-krAHLGg)"/><path class="edge" data-ends="m n" d="M510 110V210" marker-start="url(#d-krAHLGg)" marker-end="url(#d-krAHLGg)"/><g class="box user" data-id="a"><rect x="15" y="45" width="120" height="60" rx="6"/><text x="75" y="81.7" font-size="19" text-anchor="middle"><tspan x="75">Client</tspan></text></g><g class="box user" data-id="b"><rect x="15" y="215" width="120" height="60" rx="6"/><text x="75" y="251.7" font-size="19" text-anchor="middle"><tspan x="75">Client</tspan></text></g><g class="box db2" data-id="m"><rect x="445" y="43" width="130" height="64" rx="6"/><text x="510" y="81.7" font-size="19" text-anchor="middle"><tspan x="510">Master</tspan></text></g><g class="box db2" data-id="n"><rect x="445" y="213" width="130" height="64" rx="6"/><text x="510" y="251.7" font-size="19" text-anchor="middle"><tspan x="510">Master</tspan></text></g><text x="190" y="62.3" font-size="15" class="small"><tspan x="190">Reads/Writes</tspan></text><text x="190" y="232.3" font-size="15" class="small"><tspan x="190">Reads/Writes</tspan></text><text x="528" y="165.3" font-size="15" class="small"><tspan x="528">Replication</tspan></text></svg>
  <br/>
  <i><a href="http://www.slideshare.net/jboner/scalability-availability-stability-patterns/">Source: Scalability, availability, stability, patterns</a></i>
</p>

##### Disadvantage(s): master-master replication

* You'll need a load balancer or you'll need to make changes to your application logic to determine where to write.
* Most master-master systems are either loosely consistent (violating ACID) or have increased write latency due to synchronization.
* Conflict resolution comes more into play as more write nodes are added and as latency increases.
* See [Disadvantage(s): replication](#disadvantages-replication) for points related to **both** master-slave and master-master.

##### Disadvantage(s): replication

* There is a potential for loss of data if the master fails before any newly written data can be replicated to other nodes.
* Writes are replayed to the read replicas.  If there are a lot of writes, the read replicas can get bogged down with replaying writes and can't do as many reads.
* The more read slaves, the more you have to replicate, which leads to greater replication lag.
* On some systems, writing to the master can spawn multiple threads to write in parallel, whereas read replicas only support writing sequentially with a single thread.
* Replication adds more hardware and additional complexity.

##### Source(s) and further reading: replication

* [Scalability, availability, stability, patterns](http://www.slideshare.net/jboner/scalability-availability-stability-patterns/)
* [Multi-master replication](https://en.wikipedia.org/wiki/Multi-master_replication)

#### Federation

<p align="center">
  <svg class="diagram" data-original="U3qV33e.png" viewBox="0 0 560 655" role="group" aria-label="Three separate databases: Forums DB, Users DB and Products DB. Each has a master (M) that replicates to S and R."><defs><marker id="d-U3qV33e" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="m0 s0" d="M316 70H422" marker-end="url(#d-U3qV33e)"/><path class="edge dash" data-ends="m0 r0" d="M275 116C280 155 295 175 322 175" marker-end="url(#d-U3qV33e)"/><path class="edge" data-ends="m1 s1" d="M316 280H422" marker-end="url(#d-U3qV33e)"/><path class="edge dash" data-ends="m1 r1" d="M275 326C280 365 295 385 322 385" marker-end="url(#d-U3qV33e)"/><path class="edge" data-ends="m2 s2" d="M316 490H422" marker-end="url(#d-U3qV33e)"/><path class="edge dash" data-ends="m2 r2" d="M275 536C280 575 295 595 322 595" marker-end="url(#d-U3qV33e)"/><g class="box app" data-id="t0"><rect x="15" y="38" width="150" height="64" rx="6"/><text x="90" y="76.7" font-size="19" text-anchor="middle"><tspan x="90">Forums DB</tspan></text></g><g class="box db" data-id="m0"><path d="M225 37a45 12 0 0 1 90 0v66a45 12 0 0 1 -90 0z"/><path class="lid" d="M225 37a45 12 0 0 0 90 0"/><text x="270" y="87.1" font-size="26" text-anchor="middle"><tspan x="270">M</tspan></text></g><g class="box db" data-id="s0"><path d="M425 37a45 12 0 0 1 90 0v66a45 12 0 0 1 -90 0z"/><path class="lid" d="M425 37a45 12 0 0 0 90 0"/><text x="470" y="87.1" font-size="26" text-anchor="middle"><tspan x="470">S</tspan></text></g><g class="box db" data-id="r0"><path d="M325 142a45 12 0 0 1 90 0v66a45 12 0 0 1 -90 0z"/><path class="lid" d="M325 142a45 12 0 0 0 90 0"/><text x="370" y="192.1" font-size="26" text-anchor="middle"><tspan x="370">R</tspan></text></g><g class="box app" data-id="t1"><rect x="15" y="248" width="150" height="64" rx="6"/><text x="90" y="286.6" font-size="19" text-anchor="middle"><tspan x="90">Users DB</tspan></text></g><g class="box db" data-id="m1"><path d="M225 247a45 12 0 0 1 90 0v66a45 12 0 0 1 -90 0z"/><path class="lid" d="M225 247a45 12 0 0 0 90 0"/><text x="270" y="297.1" font-size="26" text-anchor="middle"><tspan x="270">M</tspan></text></g><g class="box db" data-id="s1"><path d="M425 247a45 12 0 0 1 90 0v66a45 12 0 0 1 -90 0z"/><path class="lid" d="M425 247a45 12 0 0 0 90 0"/><text x="470" y="297.1" font-size="26" text-anchor="middle"><tspan x="470">S</tspan></text></g><g class="box db" data-id="r1"><path d="M325 352a45 12 0 0 1 90 0v66a45 12 0 0 1 -90 0z"/><path class="lid" d="M325 352a45 12 0 0 0 90 0"/><text x="370" y="402.1" font-size="26" text-anchor="middle"><tspan x="370">R</tspan></text></g><g class="box app" data-id="t2"><rect x="15" y="458" width="150" height="64" rx="6"/><text x="90" y="485.3" font-size="19" text-anchor="middle"><tspan x="90">Products</tspan><tspan x="90" dy="22.8">DB</tspan></text></g><g class="box db" data-id="m2"><path d="M225 457a45 12 0 0 1 90 0v66a45 12 0 0 1 -90 0z"/><path class="lid" d="M225 457a45 12 0 0 0 90 0"/><text x="270" y="507.1" font-size="26" text-anchor="middle"><tspan x="270">M</tspan></text></g><g class="box db" data-id="s2"><path d="M425 457a45 12 0 0 1 90 0v66a45 12 0 0 1 -90 0z"/><path class="lid" d="M425 457a45 12 0 0 0 90 0"/><text x="470" y="507.1" font-size="26" text-anchor="middle"><tspan x="470">S</tspan></text></g><g class="box db" data-id="r2"><path d="M325 562a45 12 0 0 1 90 0v66a45 12 0 0 1 -90 0z"/><path class="lid" d="M325 562a45 12 0 0 0 90 0"/><text x="370" y="612.1" font-size="26" text-anchor="middle"><tspan x="370">R</tspan></text></g></svg>
  <br/>
  <i><a href="https://www.youtube.com/watch?v=kKjm4ehYiMs">Source: Scaling up to your first 10 million users</a></i>
</p>

Federation (or functional partitioning) splits up databases by function.  For example, instead of a single, monolithic database, you could have three databases: **forums**, **users**, and **products**, resulting in less read and write traffic to each database and therefore less replication lag.  Smaller databases result in more data that can fit in memory, which in turn results in more cache hits due to improved cache locality.  With no single central master serializing writes you can write in parallel, increasing throughput.

##### Disadvantage(s): federation

* Federation is not effective if your schema requires huge functions or tables.
* You'll need to update your application logic to determine which database to read and write.
* Joining data from two databases is more complex with a [server link](http://stackoverflow.com/questions/5145637/querying-data-by-joining-two-tables-in-two-database-on-different-servers).
* Federation adds more hardware and additional complexity.

##### Source(s) and further reading: federation

* [Scaling up to your first 10 million users](https://www.youtube.com/watch?v=kKjm4ehYiMs) <a class="extra" href="/system-design-interactive/database/scaling-to-10-million-users/" aria-label="Read our notes: Scaling up to your first 10 million users">Read our notes</a>

#### Sharding

<p align="center">
  <svg class="diagram" data-original="wU8x5Id.png" viewBox="0 0 680 500" role="group" aria-label="The Application sends User[Adam] to the Load balancer, which picks the database by name: User [A-C], User [D-F], User [G-I] or User [X-Y]."><defs><marker id="d-wU8x5Id" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="a l" d="M340 71V157" marker-end="url(#d-wU8x5Id)"/><path class="edge" data-ends="l d0" d="M295 221C295 294 85 294 85 367" marker-end="url(#d-wU8x5Id)"/><path class="edge" data-ends="l d1" d="M325 221C325 294 255 294 255 367" marker-end="url(#d-wU8x5Id)"/><path class="edge" data-ends="l d2" d="M355 221C355 294 425 294 425 367" marker-end="url(#d-wU8x5Id)"/><path class="edge" data-ends="l d3" d="M385 221C385 294 595 294 595 367" marker-end="url(#d-wU8x5Id)"/><g class="box user" data-id="a"><rect x="265" y="10" width="150" height="60" rx="6"/><text x="340" y="46.6" font-size="19" text-anchor="middle"><tspan x="340">Application</tspan></text></g><a class="box net" data-id="l" href="../load-balancer/"><rect x="255" y="160" width="170" height="60" rx="6"/><text x="340" y="196.7" font-size="19" text-anchor="middle"><tspan x="340">Load balancer</tspan></text></a><g class="box db" data-id="d0"><path d="M25 382a60 12 0 0 1 120 0v76a60 12 0 0 1 -120 0z"/><path class="lid" d="M25 382a60 12 0 0 0 120 0"/><text x="85" y="423.3" font-size="19" text-anchor="middle"><tspan x="85">User</tspan><tspan x="85" dy="22.8">[A-C]</tspan></text></g><g class="box db" data-id="d1"><path d="M195 382a60 12 0 0 1 120 0v76a60 12 0 0 1 -120 0z"/><path class="lid" d="M195 382a60 12 0 0 0 120 0"/><text x="255" y="423.3" font-size="19" text-anchor="middle"><tspan x="255">User</tspan><tspan x="255" dy="22.8">[D-F]</tspan></text></g><g class="box db" data-id="d2"><path d="M365 382a60 12 0 0 1 120 0v76a60 12 0 0 1 -120 0z"/><path class="lid" d="M365 382a60 12 0 0 0 120 0"/><text x="425" y="423.3" font-size="19" text-anchor="middle"><tspan x="425">User</tspan><tspan x="425" dy="22.8">[G-I]</tspan></text></g><g class="box db" data-id="d3"><path d="M535 382a60 12 0 0 1 120 0v76a60 12 0 0 1 -120 0z"/><path class="lid" d="M535 382a60 12 0 0 0 120 0"/><text x="595" y="423.3" font-size="19" text-anchor="middle"><tspan x="595">User</tspan><tspan x="595" dy="22.8">[X-Y]</tspan></text></g><text x="354" y="120.3" font-size="15" class="small"><tspan x="354">User[Adam]</tspan></text></svg>
  <br/>
  <i><a href="http://www.slideshare.net/jboner/scalability-availability-stability-patterns/">Source: Scalability, availability, stability, patterns</a></i>
</p>

Sharding distributes data across different databases such that each database can only manage a subset of the data.  Taking a users database as an example, as the number of users increases, more shards are added to the cluster.

Similar to the advantages of [federation](#federation), sharding results in less read and write traffic, less replication, and more cache hits.  Index size is also reduced, which generally improves performance with faster queries.  If one shard goes down, the other shards are still operational, although you'll want to add some form of replication to avoid data loss.  Like federation, there is no single central master serializing writes, allowing you to write in parallel with increased throughput. <a class="extra" href="/system-design-interactive/more-topics/splitting-a-database/">Read more: Splitting a big database</a>

Common ways to shard a table of users is either through the user's last name initial or the user's geographic location.

##### Disadvantage(s): sharding

* You'll need to update your application logic to work with shards, which could result in complex SQL queries.
* Data distribution can become lopsided in a shard.  For example, a set of power users on a shard could result in increased load to that shard compared to others.
    * Rebalancing adds additional complexity.  A sharding function based on [consistent hashing](http://www.paperplanes.de/2011/12/9/the-magic-of-consistent-hashing.html) <a class="extra" href="/system-design-interactive/database/consistent-hashing/" aria-label="Read our notes: Consistent hashing">Read our notes</a> can reduce the amount of transferred data.
* Joining data from multiple shards is more complex.
* Sharding adds more hardware and additional complexity.

##### Source(s) and further reading: sharding

* [The coming of the shard](http://highscalability.com/blog/2009/8/6/an-unorthodox-approach-to-database-design-the-coming-of-the.html)
* [Shard database architecture](https://en.wikipedia.org/wiki/Shard_(database_architecture))
* [Consistent hashing](http://www.paperplanes.de/2011/12/9/the-magic-of-consistent-hashing.html) <a class="extra" href="/system-design-interactive/database/consistent-hashing/" aria-label="Read our notes: Consistent hashing">Read our notes</a>

#### Denormalization

Denormalization attempts to improve read performance at the expense of some write performance.  Redundant copies of the data are written in multiple tables to avoid expensive joins.  Some RDBMS such as [PostgreSQL](https://en.wikipedia.org/wiki/PostgreSQL) and Oracle support [materialized views](https://en.wikipedia.org/wiki/Materialized_view) which handle the work of storing redundant information and keeping redundant copies consistent.

Once data becomes distributed with techniques such as [federation](#federation) and [sharding](#sharding), managing joins across data centers further increases complexity.  Denormalization might circumvent the need for such complex joins.

In most systems, reads can heavily outnumber writes 100:1 or even 1000:1.  A read resulting in a complex database join can be very expensive, spending a significant amount of time on disk operations.

##### Disadvantage(s): denormalization

* Data is duplicated.
* Constraints can help redundant copies of information stay in sync, which increases complexity of the database design.
* A denormalized database under heavy write load might perform worse than its normalized counterpart.

###### Source(s) and further reading: denormalization

* [Denormalization](https://en.wikipedia.org/wiki/Denormalization)

#### SQL tuning

SQL tuning is a broad topic and many [books](https://www.amazon.com/s/ref=nb_sb_noss_2?url=search-alias%3Daps&field-keywords=sql+tuning) have been written as reference.

It's important to **benchmark** and **profile** to simulate and uncover bottlenecks.

* **Benchmark** - Simulate high-load situations with tools such as [ab](http://httpd.apache.org/docs/2.2/programs/ab.html).
* **Profile** - Enable tools such as the [slow query log](http://dev.mysql.com/doc/refman/5.7/en/slow-query-log.html) to help track performance issues. <a class="extra" href="/system-design-interactive/more-topics/monitoring/">Read more: Monitoring</a>

Benchmarking and profiling might point you to the following optimizations.

##### Tighten up the schema

* MySQL dumps to disk in contiguous blocks for fast access.
* Use `CHAR` instead of `VARCHAR` for fixed-length fields.
    * `CHAR` effectively allows for fast, random access, whereas with `VARCHAR`, you must find the end of a string before moving onto the next one.
* Use `TEXT` for large blocks of text such as blog posts.  `TEXT` also allows for boolean searches.  Using a `TEXT` field results in storing a pointer on disk that is used to locate the text block.
* Use `INT` for larger numbers up to 2^32 or 4 billion.
* Use `DECIMAL` for currency to avoid floating point representation errors.
* Avoid storing large `BLOBS`, store the location of where to get the object instead.
* `VARCHAR(255)` is the largest number of characters that can be counted in an 8 bit number, often maximizing the use of a byte in some RDBMS.
* Set the `NOT NULL` constraint where applicable to [improve search performance](http://stackoverflow.com/questions/1017239/how-do-null-values-affect-performance-in-a-database-search).

##### Use good indices

* Columns that you are querying (`SELECT`, `GROUP BY`, `ORDER BY`, `JOIN`) could be faster with indices.
* Indices are usually represented as self-balancing [B-tree](https://en.wikipedia.org/wiki/B-tree) that keeps data sorted and allows searches, sequential access, insertions, and deletions in logarithmic time.
* Placing an index can keep the data in memory, requiring more space.
* Writes could also be slower since the index also needs to be updated. <a class="extra" href="/system-design-interactive/more-topics/changing-a-live-database/">Read more: Changing a live database</a>
* When loading large amounts of data, it might be faster to disable indices, load the data, then rebuild the indices.

##### Avoid expensive joins

* [Denormalize](#denormalization) where performance demands it.

##### Partition tables

* Break up a table by putting hot spots in a separate table to help keep it in memory. <a class="extra" href="/system-design-interactive/more-topics/storing-millions-of-orders/">Read more: Storing millions of orders</a>

##### Tune the query cache

* In some cases, the [query cache](https://dev.mysql.com/doc/refman/5.7/en/query-cache.html) could lead to [performance issues](https://www.percona.com/blog/2016/10/12/mysql-5-7-performance-tuning-immediately-after-installation/).

##### Source(s) and further reading: SQL tuning

* [Tips for optimizing MySQL queries](http://aiddroid.com/10-tips-optimizing-mysql-queries-dont-suck/)
* [Is there a good reason i see VARCHAR(255) used so often?](http://stackoverflow.com/questions/1217466/is-there-a-good-reason-i-see-varchar255-used-so-often-as-opposed-to-another-l)
* [How do null values affect performance?](http://stackoverflow.com/questions/1017239/how-do-null-values-affect-performance-in-a-database-search)
* [Slow query log](http://dev.mysql.com/doc/refman/5.7/en/slow-query-log.html)

### NoSQL

NoSQL is a collection of data items represented in a **key-value store**, **document store**, **wide column store**, or a **graph database**.  Data is denormalized, and joins are generally done in the application code.  Most NoSQL stores lack true ACID transactions and favor [eventual consistency](../consistency-patterns/#eventual-consistency).

**BASE** is often used to describe the properties of NoSQL databases.  In comparison with the [CAP Theorem](../availability-vs-consistency/#cap-theorem), BASE chooses availability over consistency.

* **Basically available** - the system guarantees availability.
* **Soft state** - the state of the system may change over time, even without input.
* **Eventual consistency** - the system will become consistent over a period of time, given that the system doesn't receive input during that period.

In addition to choosing between [SQL or NoSQL](#sql-or-nosql), it is helpful to understand which type of NoSQL database best fits your use case(s).  We'll review **key-value stores**, **document stores**, **wide column stores**, and **graph databases** in the next section.

#### Key-value store

> Abstraction: hash table

A key-value store generally allows for O(1) reads and writes and is often backed by memory or SSD.  Data stores can maintain keys in [lexicographic order](https://en.wikipedia.org/wiki/Lexicographical_order), allowing efficient retrieval of key ranges.  Key-value stores can allow for storing of metadata with a value.

Key-value stores provide high performance and are often used for simple data models or for rapidly-changing data, such as an in-memory cache layer.  Since they offer only a limited set of operations, complexity is shifted to the application layer if additional operations are needed.

A key-value store is the basis for more complex systems such as a document store, and in some cases, a graph database.

##### Source(s) and further reading: key-value store

* [Key-value database](https://en.wikipedia.org/wiki/Key-value_database)
* [Disadvantages of key-value stores](http://stackoverflow.com/questions/4056093/what-are-the-disadvantages-of-using-a-key-value-table-over-nullable-columns-or)
* [Redis architecture](http://qnimate.com/overview-of-redis-architecture/)
* [Memcached architecture](https://adayinthelifeof.nl/2011/02/06/memcache-internals/)

#### Document store

> Abstraction: key-value store with documents stored as values

A document store is centered around documents (XML, JSON, binary, etc), where a document stores all information for a given object.  Document stores provide APIs or a query language to query based on the internal structure of the document itself.  *Note, many key-value stores include features for working with a value's metadata, blurring the lines between these two storage types.*

Based on the underlying implementation, documents are organized by collections, tags, metadata, or directories.  Although documents can be organized or grouped together, documents may have fields that are completely different from each other.

Some document stores like [MongoDB](https://www.mongodb.com/mongodb-architecture) and [CouchDB](https://blog.couchdb.org/2016/08/01/couchdb-2-0-architecture/) also provide a SQL-like language to perform complex queries.  [DynamoDB](http://www.read.seas.harvard.edu/~kohler/class/cs239-w08/decandia07dynamo.pdf) supports both key-values and documents.

Document stores provide high flexibility and are often used for working with occasionally changing data.

##### Source(s) and further reading: document store

* [Document-oriented database](https://en.wikipedia.org/wiki/Document-oriented_database)
* [MongoDB architecture](https://www.mongodb.com/mongodb-architecture)
* [CouchDB architecture](https://blog.couchdb.org/2016/08/01/couchdb-2-0-architecture/)
* [Elasticsearch architecture](https://www.elastic.co/blog/found-elasticsearch-from-the-bottom-up)

#### Wide column store

<p align="center">
  <img src="../images/n16iOGk.png" alt="Diagram or illustration">
  <br/>
  <i><a href="http://blog.grio.com/2015/11/sql-nosql-a-brief-history.html">Source: SQL & NoSQL, a brief history</a></i>
</p>

> Abstraction: nested map `ColumnFamily<RowKey, Columns<ColKey, Value, Timestamp>>`

A wide column store's basic unit of data is a column (name/value pair).  A column can be grouped in column families (analogous to a SQL table).  Super column families further group column families.  You can access each column independently with a row key, and columns with the same row key form a row.  Each value contains a timestamp for versioning and for conflict resolution.

Google introduced [Bigtable](http://www.read.seas.harvard.edu/~kohler/class/cs239-w08/chang06bigtable.pdf) as the first wide column store, which influenced the open-source [HBase](https://www.edureka.co/blog/hbase-architecture/) often-used in the Hadoop ecosystem, and [Cassandra](http://docs.datastax.com/en/cassandra/3.0/cassandra/architecture/archIntro.html) from Facebook.  Stores such as BigTable, HBase, and Cassandra maintain keys in lexicographic order, allowing efficient retrieval of selective key ranges.

Wide column stores offer high availability and high scalability.  They are often used for very large data sets.

##### Source(s) and further reading: wide column store

* [SQL & NoSQL, a brief history](http://blog.grio.com/2015/11/sql-nosql-a-brief-history.html)
* [Bigtable architecture](http://www.read.seas.harvard.edu/~kohler/class/cs239-w08/chang06bigtable.pdf)
* [HBase architecture](https://www.edureka.co/blog/hbase-architecture/)
* [Cassandra architecture](http://docs.datastax.com/en/cassandra/3.0/cassandra/architecture/archIntro.html)

#### Graph database

<p align="center">
  <svg class="diagram" data-original="fNcl65g.png" viewBox="0 0 820 560" role="group" aria-label="A graph with three nodes. Alice (Id 1, age 18) and Bob (Id 2, age 22) know each other. Both are members of the group Chess (Id 3), and the group links back to them as Members."><defs><marker id="d-fNcl65g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="a b" d="M90 255C130 120 350 60 571 60" marker-end="url(#d-fNcl65g)"/><path class="edge" data-ends="b a" d="M573 90C420 110 230 190 168 275" marker-end="url(#d-fNcl65g)"/><path class="edge" data-ends="a g" d="M100 344C160 480 350 500 516 495" marker-end="url(#d-fNcl65g)"/><path class="edge" data-ends="g a" d="M518 465C400 450 270 400 168 325" marker-end="url(#d-fNcl65g)"/><path class="edge" data-ends="b g" d="M620 114C560 230 560 330 585 433" marker-end="url(#d-fNcl65g)"/><path class="edge" data-ends="g b" d="M640 435C690 330 690 230 665 117" marker-end="url(#d-fNcl65g)"/><g class="box user" data-id="a"><rect x="15" y="257" width="150" height="86" rx="6"/><text x="90" y="283.8" font-size="19" text-anchor="middle"><tspan x="90">Id: 1</tspan><tspan x="90" dy="22.8">Name: Alice</tspan><tspan x="90" dy="22.8">Age: 18</tspan></text></g><g class="box user" data-id="b"><rect x="575" y="27" width="150" height="86" rx="6"/><text x="650" y="53.9" font-size="19" text-anchor="middle"><tspan x="650">Id: 2</tspan><tspan x="650" dy="22.8">Name: Bob</tspan><tspan x="650" dy="22.8">Age: 22</tspan></text></g><g class="box cache" data-id="g"><rect x="520" y="437" width="160" height="86" rx="6"/><text x="600" y="463.8" font-size="19" text-anchor="middle"><tspan x="600">Id: 3</tspan><tspan x="600" dy="22.8">Type: Group</tspan><tspan x="600" dy="22.8">Name: Chess</tspan></text></g><text x="150" y="62.3" font-size="15" class="small"><tspan x="150">Id: 100</tspan><tspan x="150" dy="18.0">Label: knows</tspan><tspan x="150" dy="18.0">Since: 2001/10/03</tspan></text><text x="330" y="177.3" font-size="15" class="small"><tspan x="330">Id: 101</tspan><tspan x="330" dy="18.0">Label: knows</tspan><tspan x="330" dy="18.0">Since: 2001/10/04</tspan></text><text x="90" y="457.3" font-size="15" class="small"><tspan x="90">Id: 102</tspan><tspan x="90" dy="18.0">Label: is_member</tspan><tspan x="90" dy="18.0">Since: 2005/7/01</tspan></text><text x="330" y="376.3" font-size="15" class="small"><tspan x="330">Id: 103</tspan><tspan x="330" dy="18.0">Label: Members</tspan></text><text x="425" y="272.3" font-size="15" class="small"><tspan x="425">Id: 105</tspan><tspan x="425" dy="18.0">Label: is_member</tspan><tspan x="425" dy="18.0">Since: 2011/02/14</tspan></text><text x="692" y="306.3" font-size="15" class="small"><tspan x="692">Id: 104</tspan><tspan x="692" dy="18.0">Label: Members</tspan></text></svg>
  <br/>
  <i><a href="https://en.wikipedia.org/wiki/File:GraphDatabase_PropertyGraph.png">Source: Graph database</a></i>
</p>

> Abstraction: graph

In a graph database, each node is a record and each arc is a relationship between two nodes.  Graph databases are optimized to represent complex relationships with many foreign keys or many-to-many relationships.

Graphs databases offer high performance for data models with complex relationships, such as a social network.  They are relatively new and are not yet widely-used; it might be more difficult to find development tools and resources.  Many graphs can only be accessed with [REST APIs](../communication/#representational-state-transfer-rest).

##### Source(s) and further reading: graph

* [Graph database](https://en.wikipedia.org/wiki/Graph_database)
* [Neo4j](https://neo4j.com/)
* [FlockDB](https://blog.twitter.com/2010/introducing-flockdb)

#### Source(s) and further reading: NoSQL

* [Explanation of base terminology](http://stackoverflow.com/questions/3342497/explanation-of-base-terminology)
* [NoSQL databases a survey and decision guidance](https://medium.com/baqend-blog/nosql-databases-a-survey-and-decision-guidance-ea7823a822d#.wskogqenq)
* [Scalability](https://web.archive.org/web/20220602114024/https://www.lecloud.net/post/7994751381/scalability-for-dummies-part-2-database) <a class="extra" href="/system-design-interactive/system-design-topics-start-here/scalability-articles/#part-2-databases" aria-label="Read our notes: Scalability articles">Read our notes</a>
* [Introduction to NoSQL](https://www.youtube.com/watch?v=qI_g07C_Q5I) <a class="extra" href="/system-design-interactive/database/introduction-to-nosql/" aria-label="Read our notes: Introduction to NoSQL">Read our notes</a>
* [NoSQL patterns](http://horicky.blogspot.com/2009/11/nosql-patterns.html)

### SQL or NoSQL

<p align="center">
  <img src="../images/wXGqG5f.png" alt="Diagram or illustration">
  <br/>
  <i><a href="https://www.infoq.com/articles/Transition-RDBMS-NoSQL/">Source: Transitioning from RDBMS to NoSQL</a></i>
</p>

Reasons for **SQL**:

* Structured data
* Strict schema
* Relational data
* Need for complex joins
* Transactions
* Clear patterns for scaling
* More established: developers, community, code, tools, etc
* Lookups by index are very fast

Reasons for **NoSQL**:

* Semi-structured data
* Dynamic or flexible schema
* Non-relational data
* No need for complex joins
* Store many TB (or PB) of data
* Very data intensive workload
* Very high throughput for IOPS

Sample data well-suited for NoSQL:

* Rapid ingest of clickstream and log data
* Leaderboard or scoring data
* Temporary data, such as a shopping cart
* Frequently accessed ('hot') tables <a class="extra" href="/system-design-interactive/more-topics/distributed-counter/">Read more: Distributed counter</a>
* Metadata/lookup tables

##### Source(s) and further reading: SQL or NoSQL

* [Scaling up to your first 10 million users](https://www.youtube.com/watch?v=kKjm4ehYiMs) <a class="extra" href="/system-design-interactive/database/scaling-to-10-million-users/" aria-label="Read our notes: Scaling up to your first 10 million users">Read our notes</a>
* [SQL vs NoSQL differences](https://www.sitepoint.com/sql-vs-nosql-differences/)
