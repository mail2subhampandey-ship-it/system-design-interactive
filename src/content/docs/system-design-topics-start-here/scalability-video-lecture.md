---
title: "Scalability video lecture: notes"
prev: {"link":"/system-design-interactive/system-design-topics-start-here/","label":"System design topics: start here"}
next: {"link":"/system-design-interactive/system-design-topics-start-here/scalability-articles/","label":"Scalability articles: notes"}
---

These notes follow David Malan's [Scalability Lecture at Harvard](https://www.youtube.com/watch?v=-W9F__D3oY4) (CS75, summer 2012) in the order he teaches it, rewritten in plain words. Times like [7:15](https://www.youtube.com/watch?v=-W9F__D3oY4&t=435s) open the video at that point.

**The lecture in one idea:** every fix creates the next problem. You add servers, so you need a load balancer. The load balancer breaks logins, so you share sessions. The shared storage can now fail and take everything down, so you need two. Keep asking "what breaks now?"

## Where your site runs

[0:40](https://www.youtube.com/watch?v=-W9F__D3oY4&t=40s) Before scaling, you need somewhere to put the site.

| | Shared host | VPS (virtual private server) | Your own servers |
|---|---|---|---|
| **What you get** | An account on a machine shared with hundreds of customers | Your own copy of an operating system on a slice of a big machine | The whole machine |
| **Cost** | Low, around $10 a month | Higher, from around $50 a month | Highest |
| **Catch** | You compete with the others for resources | The hosting company can still reach your files | You run everything |

"Unlimited everything" for a few dollars works only because most customers use very little.

Two things to check in any host:

- **Is it reachable?** Some countries and offices block whole ranges of addresses.
- **Does it support SFTP?** Plain FTP sends your username and password unencrypted.

Amazon EC2 rents virtual machines by time used. You can start more when traffic jumps and switch them off when it drops, and that can be automated.

## Vertical scaling

[7:15](https://www.youtube.com/watch?v=-W9F__D3oY4&t=435s) Your site is suddenly popular. The simplest answer is a **bigger machine**: more CPU, more RAM, more or faster disk.

- **CPU:** a computer with four cores can do four things truly at once. With one core, it only switches between tasks so fast that it looks that way.
- **Disk:** databases read and write a lot, so faster disks help them most. SATA drives typically spin at 7,200 RPM and SAS drives at up to 15,000. SSDs have no moving parts and are faster still, but cost more and hold less.

**What breaks:** there is a ceiling. You run out of money, or nobody makes a bigger machine.

## Horizontal scaling

[13:41](https://www.youtube.com/watch?v=-W9F__D3oY4&t=821s) Accept that the ceiling exists and design around it. Instead of one excellent machine, use **many cheaper ones**.

**What breaks:** with one server, a domain name pointed to one IP address. With many servers, which one should answer?

## Load balancing

[15:32](https://www.youtube.com/watch?v=-W9F__D3oY4&t=932s) Put a **load balancer** between the visitors and the servers.

<svg class="diagram" data-original="lecture-lb" viewBox="0 0 640 330" role="group" aria-label="Visitors connect to the Load Balancer, which connects to Server 1, Server 2 and Server n."><defs><marker id="d-lecture-lb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="v lb" d="M320 59V119" marker-end="url(#d-lecture-lb)"/><path class="edge" data-ends="lb s1" d="M270 178C250 220 110 205 110 254" marker-end="url(#d-lecture-lb)"/><path class="edge" data-ends="lb s2" d="M320 178V254" marker-end="url(#d-lecture-lb)"/><path class="edge" data-ends="lb sn" d="M370 178C390 220 530 205 530 254" marker-end="url(#d-lecture-lb)"/><g class="box user" data-id="v"><rect x="255" y="9" width="130" height="50" rx="6"/><text x="320" y="40.6" font-size="19" text-anchor="middle"><tspan x="320">Visitors</tspan></text></g><a class="box net" data-id="lb" href="/system-design-interactive/load-balancer/"><rect x="235" y="122" width="170" height="56" rx="6"/><text x="320" y="156.7" font-size="19" text-anchor="middle"><tspan x="320">Load Balancer</tspan></text></a><g class="box app" data-id="s1"><rect x="45" y="257" width="130" height="56" rx="6"/><text x="110" y="291.6" font-size="19" text-anchor="middle"><tspan x="110">Server 1</tspan></text></g><g class="box app" data-id="s2"><rect x="255" y="257" width="130" height="56" rx="6"/><text x="320" y="291.6" font-size="19" text-anchor="middle"><tspan x="320">Server 2</tspan></text></g><g class="box app" data-id="sn"><rect x="465" y="257" width="130" height="56" rx="6"/><text x="530" y="291.6" font-size="19" text-anchor="middle"><tspan x="530">Server n</tspan></text></g></svg>

1. DNS gives the visitor the load balancer's address.
2. The load balancer picks a server and passes the request on.
3. The server replies to the load balancer, which replies to the visitor.

The servers can now use **private IP addresses**. People on the internet can't contact them directly, and you need fewer public addresses, which are scarce.

### How does it choose a server?

| Method | How it works | Weakness |
|---|---|---|
| **By load** | Send the request to the least busy server | The load balancer must ask servers how busy they are |
| **By type of content** | Images go to one server, videos to another | Each type has one server again, so no backup, and it can still be outgrown |
| **Round robin in DNS** | DNS gives out server 1's address, then server 2's, then server 3's, and repeats | Ignores how busy each server is |

If any server can get any request, every server needs the same content. You pay for that in disk space.

[24:43](https://www.youtube.com/watch?v=-W9F__D3oY4&t=1483s) **Round robin in DNS** is easy to set up, but a few heavy users can land on the same server by bad luck. **Caching makes it worse:** browsers and operating systems remember a DNS answer until its expiry time (TTL), which may be minutes or days. A heavy user stays on that server the whole time.

Letting the load balancer choose avoids this problem, because DNS always gives out the same single address.

### What to use

[44:12](https://www.youtube.com/watch?v=-W9F__D3oY4&t=2652s) **Software:** Amazon's Elastic Load Balancer, HAProxy and Linux Virtual Server. HAProxy and LVS are free. **Hardware:** Barracuda, Cisco, Citrix and F5, which can cost anything from thousands of dollars to $100,000. Start with software.

## Sessions break

[29:04](https://www.youtube.com/watch?v=-W9F__D3oY4&t=1744s) PHP normally saves a session as a file **on one server**. Alice logs in on server 1. Her next click goes to server 2, which has never seen her, so it asks her to log in again. Worse, her shopping cart is now split across several servers.

She needs **sticky sessions**: however often she comes back, her session is still there.

### Option 1: shared storage

[32:37](https://www.youtube.com/watch?v=-W9F__D3oY4&t=1957s) Keep all sessions in one place that every server can reach, such as a file server or a MySQL database.

<svg class="diagram" data-original="lecture-sessions" viewBox="0 0 640 430" role="group" aria-label="The Load Balancer connects to Server 1 and Server 2, and both servers connect to one shared session storage."><defs><marker id="d-lecture-sessions" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="lb s1" d="M280 62C270 100 180 90 180 139" marker-end="url(#d-lecture-sessions)"/><path class="edge" data-ends="lb s2" d="M360 62C370 100 460 90 460 139" marker-end="url(#d-lecture-sessions)"/><path class="edge" data-ends="s1 ss" d="M180 198C180 260 270 240 285 293" marker-end="url(#d-lecture-sessions)"/><path class="edge" data-ends="s2 ss" d="M460 198C460 260 370 240 355 293" marker-end="url(#d-lecture-sessions)"/><a class="box net" data-id="lb" href="/system-design-interactive/load-balancer/"><rect x="235" y="6" width="170" height="56" rx="6"/><text x="320" y="40.6" font-size="19" text-anchor="middle"><tspan x="320">Load Balancer</tspan></text></a><g class="box app" data-id="s1"><rect x="115" y="142" width="130" height="56" rx="6"/><text x="180" y="176.7" font-size="19" text-anchor="middle"><tspan x="180">Server 1</tspan></text></g><g class="box app" data-id="s2"><rect x="395" y="142" width="130" height="56" rx="6"/><text x="460" y="176.7" font-size="19" text-anchor="middle"><tspan x="460">Server 2</tspan></text></g><g class="box db" data-id="ss"><path d="M250 307a70 12 0 0 1 140 0v86a70 12 0 0 1 -140 0z"/><path class="lid" d="M250 307a70 12 0 0 0 140 0"/><text x="320" y="353.3" font-size="19" text-anchor="middle"><tspan x="320">Shared</tspan><tspan x="320" dy="22.8">sessions</tspan></text></g></svg>

**What breaks:** if that one place dies, nobody can stay logged in. It is a **single point of failure**.

### Making one machine harder to kill: RAID

[35:35](https://www.youtube.com/watch?v=-W9F__D3oY4&t=2135s) RAID uses several hard drives together.

| Type | Drives | What it does | How many can fail |
|---|---|---|---|
| **RAID 0** | 2 | Splits data across both, for speed | None |
| **RAID 1** | 2 | Keeps a full copy on each | 1 |
| **RAID 5** | 3 or more | Gives up one drive's worth of space for safety | 1 |
| **RAID 6** | 4 or more | Gives up two drives' worth of space for safety | 2 |
| **RAID 10** | 4 | Combines RAID 0 and 1: speed and copies | 1, sometimes 2 |

Replace a failed drive and the data rebuilds itself, often without switching the machine off. Servers often have two power supplies for the same reason.

RAID protects you from a dead disk, but not from a dead machine. For that you need **two storage servers** that copy each other, which is replication, covered below.

### Option 2: cookies

[46:20](https://www.youtube.com/watch?v=-W9F__D3oY4&t=2780s) Let the visitor's browser remember which server to return to.

- **Storing the whole cart in the cookie** is a bad idea. Cookies hold only a few kilobytes, and anyone using that computer can read them.
- **Storing the server's address in the cookie** works, but the address may change, and the world doesn't need to see it.
- **Storing a random number** is best. The load balancer keeps a list of which number belongs to which server.

The load balancer can add this cookie itself. If a visitor has turned cookies off, it won't work.

## Making PHP faster

[51:06](https://www.youtube.com/watch?v=-W9F__D3oY4&t=3066s) PHP turns your code into a faster form (opcodes) each time a page is requested, then throws the result away. A **PHP accelerator** keeps it, so the server can handle more requests per second. Python does something similar with its `.pyc` files.

## Caching

[52:58](https://www.youtube.com/watch?v=-W9F__D3oY4&t=3178s) Caching means keeping a result so you don't have to work it out again. The risk is always the same: the saved copy may be **out of date**.

### Save finished pages as HTML files

[53:30](https://www.youtube.com/watch?v=-W9F__D3oY4&t=3210s) Craigslist did this. When someone posts an advert, it creates an HTML file once and serves that file to everyone.

- **Good:** web servers are extremely fast at sending plain files.
- **Bad:** the same header and footer are repeated in every file, and changing the design means regenerating tens of thousands of pages.

### MySQL query cache

[59:09](https://www.youtube.com/watch?v=-W9F__D3oY4&t=3549s) One setting makes MySQL remember the answer to an identical query until the data changes.

*Since the lecture: MySQL 8.0 removed this feature.*

### Memcached

[59:58](https://www.youtube.com/watch?v=-W9F__D3oY4&t=3598s) Memcached is a server that keeps key-value pairs **in RAM**. To load user 123:

1. Ask the cache for `123`.
2. If it's there, use it.
3. If not, ask the database, **save the answer in the cache**, then use it.

```php
$user = memcache_get($cache, $id);
if (is_null($user)) {
    $user = load_user_from_database($id);
    memcache_set($cache, $user['id'], $user);
}
```

RAM is limited. When it fills up, the items nobody has used for the longest time are removed first.

This suits sites that are **read much more than they are written**, such as early Facebook, where a profile might be viewed 100 times between changes.

The guide calls this pattern [cache-aside](/system-design-interactive/cache/#cache-aside).

## Choosing a MySQL storage engine

[1:07:53](https://www.youtube.com/watch?v=-W9F__D3oY4&t=4073s) The storage engine decides how MySQL keeps your data.

| Engine | Good to know |
|---|---|
| **InnoDB** | The default. Supports transactions |
| **MyISAM** | No transactions. Locks the whole table |
| **Memory** | Kept only in RAM and lost if power goes. Can work as a simple cache |
| **Archive** | Compressed: takes little space but is slow to read. Good for logs |
| **NDB** | Spreads data across several machines |

## Database replication

[1:11:09](https://www.youtube.com/watch?v=-W9F__D3oY4&t=4269s) Replication keeps automatic copies of a database.

### Master-slave

Every change made on the **master** is repeated on one or more **slaves**, so they all hold the same data.

<svg class="diagram" data-original="lecture-master-slave" viewBox="0 0 640 380" role="group" aria-label="Writes go to the Master, which copies them to three slaves. Reads come from the slaves."><defs><marker id="d-lecture-master-slave" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="w m" d="M320 53V97" marker-end="url(#d-lecture-master-slave)"/><path class="edge" data-ends="m a" d="M285 190C270 235 110 215 110 267" marker-end="url(#d-lecture-master-slave)"/><path class="edge" data-ends="m b" d="M320 190V267" marker-end="url(#d-lecture-master-slave)"/><path class="edge" data-ends="m c" d="M355 190C370 235 530 215 530 267" marker-end="url(#d-lecture-master-slave)"/><g class="box user" data-id="w"><rect x="260" y="7" width="120" height="46" rx="6"/><text x="320" y="36.6" font-size="19" text-anchor="middle"><tspan x="320">Writes</tspan></text></g><g class="box db" data-id="m"><path d="M260 112a60 12 0 0 1 120 0v66a60 12 0 0 1 -120 0z"/><path class="lid" d="M260 112a60 12 0 0 0 120 0"/><text x="320" y="159.7" font-size="19" text-anchor="middle"><tspan x="320">Master</tspan></text></g><g class="box db" data-id="a"><path d="M50 282a60 12 0 0 1 120 0v66a60 12 0 0 1 -120 0z"/><path class="lid" d="M50 282a60 12 0 0 0 120 0"/><text x="110" y="329.6" font-size="19" text-anchor="middle"><tspan x="110">Slave 1</tspan></text></g><g class="box db" data-id="b"><path d="M260 282a60 12 0 0 1 120 0v66a60 12 0 0 1 -120 0z"/><path class="lid" d="M260 282a60 12 0 0 0 120 0"/><text x="320" y="329.6" font-size="19" text-anchor="middle"><tspan x="320">Slave 2</tspan></text></g><g class="box db" data-id="c"><path d="M470 282a60 12 0 0 1 120 0v66a60 12 0 0 1 -120 0z"/><path class="lid" d="M470 282a60 12 0 0 0 120 0"/><text x="530" y="329.6" font-size="19" text-anchor="middle"><tspan x="530">Slave 3</tspan></text></g><text x="20" y="197.3" font-size="15" class="small"><tspan x="20">Reads</tspan><tspan x="20" dy="18.0">come from</tspan><tspan x="20" dy="18.0">the slaves</tspan></text><text x="332" y="237.3" font-size="15" class="small"><tspan x="332">Copies</tspan></text></svg>

- **Backup:** if the master dies, you can promote a slave to take its place.
- **Speed:** send reads to the slaves and writes to the master. For a site with mostly reads, adding slaves adds capacity.

**What breaks:** there's only one master. Until a slave is promoted, people can read but not write.

### Master-master

[1:16:24](https://www.youtube.com/watch?v=-W9F__D3oY4&t=4584s) Use **two masters** that copy each other. You can write to either, and if one dies the other carries on.

<svg class="diagram" data-original="lecture-master-master" viewBox="0 0 640 330" role="group" aria-label="Master 1 and Master 2 copy changes to each other. Each also copies to its own slaves."><defs><marker id="d-lecture-master-master" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="m1 m2" d="M238 45H402" marker-end="url(#d-lecture-master-master)"/><path class="edge" data-ends="m2 m1" d="M402 78H238" marker-end="url(#d-lecture-master-master)"/><path class="edge" data-ends="m1 a" d="M170 105V207" marker-end="url(#d-lecture-master-master)"/><path class="edge" data-ends="m2 b" d="M470 105V207" marker-end="url(#d-lecture-master-master)"/><g class="box db" data-id="m1"><path d="M105 27a65 12 0 0 1 130 0v66a65 12 0 0 1 -130 0z"/><path class="lid" d="M105 27a65 12 0 0 0 130 0"/><text x="170" y="74.7" font-size="19" text-anchor="middle"><tspan x="170">Master 1</tspan></text></g><g class="box db" data-id="m2"><path d="M405 27a65 12 0 0 1 130 0v66a65 12 0 0 1 -130 0z"/><path class="lid" d="M405 27a65 12 0 0 0 130 0"/><text x="470" y="74.7" font-size="19" text-anchor="middle"><tspan x="470">Master 2</tspan></text></g><g class="box db" data-id="a"><path d="M120 232a60 12 0 0 1 120 0v66a60 12 0 0 1 -120 0z"/><path d="M115 227a60 12 0 0 1 120 0v66a60 12 0 0 1 -120 0z"/><path d="M110 222a60 12 0 0 1 120 0v66a60 12 0 0 1 -120 0z"/><path class="lid" d="M110 222a60 12 0 0 0 120 0"/><text x="170" y="269.6" font-size="19" text-anchor="middle"><tspan x="170">Slaves</tspan></text></g><g class="box db" data-id="b"><path d="M420 232a60 12 0 0 1 120 0v66a60 12 0 0 1 -120 0z"/><path d="M415 227a60 12 0 0 1 120 0v66a60 12 0 0 1 -120 0z"/><path d="M410 222a60 12 0 0 1 120 0v66a60 12 0 0 1 -120 0z"/><path class="lid" d="M410 222a60 12 0 0 0 120 0"/><text x="470" y="269.6" font-size="19" text-anchor="middle"><tspan x="470">Slaves</tspan></text></g></svg>

The guide covers both under [database replication](/system-design-interactive/database/#master-slave-replication).

## Load balancers can fail too

[1:19:18](https://www.youtube.com/watch?v=-W9F__D3oY4&t=4758s) To find a single point of failure, look for any place where **everything passes through one box**. One load balancer is exactly that, so use a pair. Each sends the other a **heartbeat**, a small "I'm alive" message about once a second.

- **Active-active:** both handle traffic. If one goes silent, the other takes all of it.
- **Active-passive:** one works and the other waits. If the active one goes silent, the passive one takes over its IP address.

A group of servers watching each other like this is called **high availability**.

## Database partitioning

[1:21:27](https://www.youtube.com/watch?v=-W9F__D3oY4&t=4887s) Partitioning **splits users between servers** instead of copying everything everywhere. Early Facebook gave each school its own copy: Harvard on one server, MIT on another. You could also put surnames A to M on one group and N to Z on another.

- **Good:** each group handles only its own users, and can still have its own slaves.
- **What breaks:** anything that crosses groups. At first, some Facebook features worked only within your own school.

The guide covers this as [federation](/system-design-interactive/database/#federation) and [sharding](/system-design-interactive/database/#sharding).

## Putting it all together

[1:24:55](https://www.youtube.com/watch?v=-W9F__D3oY4&t=5095s) The lecture ends by building the whole network, fixing one weakness at a time:

1. **Two web servers**, because one isn't enough.
2. **A load balancer with a cookie**, so Alice always returns to the same web server.
3. **The database moves off the web servers.** Otherwise Alice's profile exists only on the server she happened to use.
4. **Two master databases** that copy each other.
5. **A load balancer for the databases**, so the code doesn't need to know how many there are.
6. **Two of every load balancer.**
7. **Two network switches**, with every server plugged into both.

<svg class="diagram" data-original="lecture-final" viewBox="0 0 640 690" role="group" aria-label="Inside the data center, two load balancers pass traffic to Web Server 1 and Web Server 2. Both web servers use two database load balancers, which connect to Master 1 and Master 2. The masters copy each other."><defs><marker id="d-lecture-final" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><rect class="group" x="20" y="92" width="600" height="588" rx="8"/><text class="small" x="32" y="114" font-size="18">Data center</text><path class="edge" data-ends="i lb" d="M320 53V139" marker-end="url(#d-lecture-final)"/><path class="edge" data-ends="lb w1" d="M270 205C260 240 170 225 170 269" marker-end="url(#d-lecture-final)"/><path class="edge" data-ends="lb w2" d="M370 205C380 240 470 225 470 269" marker-end="url(#d-lecture-final)"/><path class="edge" data-ends="w1 dl" d="M170 328C170 370 260 360 270 404" marker-end="url(#d-lecture-final)"/><path class="edge" data-ends="w2 dl" d="M470 328C470 370 380 360 370 404" marker-end="url(#d-lecture-final)"/><path class="edge" data-ends="dl d1" d="M270 470C260 510 170 500 170 552" marker-end="url(#d-lecture-final)"/><path class="edge" data-ends="dl d2" d="M370 470C380 510 470 500 470 552" marker-end="url(#d-lecture-final)"/><path class="edge" data-ends="d1 d2" d="M238 588H402" marker-end="url(#d-lecture-final)"/><path class="edge" data-ends="d2 d1" d="M402 615H238" marker-end="url(#d-lecture-final)"/><g class="box user" data-id="i"><rect x="255" y="7" width="130" height="46" rx="6"/><text x="320" y="36.6" font-size="19" text-anchor="middle"><tspan x="320">Internet</tspan></text></g><a class="box net" data-id="lb" href="/system-design-interactive/load-balancer/"><rect x="215" y="147" width="220" height="56" rx="6"/><rect x="210" y="142" width="220" height="56" rx="6"/><text x="320" y="176.7" font-size="19" text-anchor="middle"><tspan x="320">Load Balancers (2)</tspan></text></a><g class="box app" data-id="w1"><rect x="90" y="272" width="160" height="56" rx="6"/><text x="170" y="306.6" font-size="19" text-anchor="middle"><tspan x="170">Web Server 1</tspan></text></g><g class="box app" data-id="w2"><rect x="390" y="272" width="160" height="56" rx="6"/><text x="470" y="306.6" font-size="19" text-anchor="middle"><tspan x="470">Web Server 2</tspan></text></g><a class="box net" data-id="dl" href="/system-design-interactive/load-balancer/"><rect x="215" y="412" width="220" height="56" rx="6"/><rect x="210" y="407" width="220" height="56" rx="6"/><text x="320" y="441.6" font-size="19" text-anchor="middle"><tspan x="320">Load Balancers (2)</tspan></text></a><g class="box db" data-id="d1"><path d="M105 567a65 12 0 0 1 130 0v66a65 12 0 0 1 -130 0z"/><path class="lid" d="M105 567a65 12 0 0 0 130 0"/><text x="170" y="614.6" font-size="19" text-anchor="middle"><tspan x="170">Master 1</tspan></text></g><g class="box db" data-id="d2"><path d="M405 567a65 12 0 0 1 130 0v66a65 12 0 0 1 -130 0z"/><path class="lid" d="M405 567a65 12 0 0 0 130 0"/><text x="470" y="614.6" font-size="19" text-anchor="middle"><tspan x="470">Master 2</tspan></text></g><text x="332" y="131.3" font-size="15" class="small"><tspan x="332">80, 443</tspan></text><text x="140" y="250.3" font-size="15" class="small"><tspan x="140">80</tspan></text><text x="112" y="377.3" font-size="15" class="small"><tspan x="112">3306</tspan></text></svg>

## When the whole building fails

[1:34:09](https://www.youtube.com/watch?v=-W9F__D3oY4&t=5649s) Power cuts, storms and fires can take out a whole data center. Amazon calls its separate buildings **availability zones**, each meant to have its own power and network, and groups them into regions around the world.

With two data centers, **DNS** shares visitors between them. Once you arrive at one, you normally stay there, because sharing sessions across continents is slow and expensive.

**What breaks:** if a building goes down, your browser may still remember its address until the DNS answer expires.

## Security

[1:39:18](https://www.youtube.com/watch?v=-W9F__D3oY4&t=5958s) Open only the doors people need. This is the **principle of least privilege**.

| From → to | Allow |
|---|---|
| Internet → load balancer | TCP 80 (HTTP) and 443 (HTTPS) |
| You → data center | TCP 22 (SSH) or a VPN |
| Load balancer → web servers | TCP 80 |
| Web servers → databases | TCP 3306 (MySQL) |

- **HTTPS can end at the load balancer.** You then install the certificate in one place and the web servers do less work. Traffic inside your network is unencrypted, so you must trust that network.
- **Why limit traffic inside, too?** If someone breaks into a web server, they can reach only MySQL and nothing else.

## Check yourself

1. Why does vertical scaling eventually stop working?
2. Why can DNS caching leave one server overloaded?
3. What happens to Alice's shopping cart with round robin and no sticky sessions?
4. Which traffic goes to the master, and which to the slaves?
5. In the final diagram, what could still take the site down?
