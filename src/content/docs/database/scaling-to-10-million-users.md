---
title: "Scaling up to your first 10 million users: notes"
prev: {"link":"/system-design-interactive/database/","label":"Database"}
next: {"link":"/system-design-interactive/cache/","label":"Cache"}
---

These notes follow Brian Farnhill and Hong Pham's talk [Scaling up to your first 10 million users](https://www.youtube.com/watch?v=kKjm4ehYiMs) (AWS re:Invent 2019, 56 minutes) in the order they give it, rewritten in plain words. Times like [9:26](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=566s) open the video at that point.

They work for Amazon, so the examples use AWS products. The ideas work on any cloud, so each product is explained by what it does.

**The talk in one idea:** start simple. Measure, find the slowest part, fix only that, and repeat. You don't need the final design on day one.

## The whole journey

| Users | What you add | Why |
|---|---|---|
| **1** | One web server, one separate database | The simplest thing that works |
| **100+** | A managed database and a managed sign-in service | Less routine work for you |
| **1,000+** | A second web server, a load balancer, a standby database | One failure no longer takes you down |
| **10,000+** | Read replicas, a CDN, file storage, a cache, some NoSQL | Move work away from the web servers and database |
| **500,000+** | Auto scaling, automation, monitoring | Match the traffic without doing it by hand |
| **1 million+** | Separate services joined by queues | Scale each part on its own |
| **5 to 10 million** | Split the database | One main database can no longer take all the writes |

The user numbers are rough guides. What you measure matters more.

## Before you start

[1:53](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=113s) Most people search for "scaling" and find auto scaling first. They say that is the wrong place to begin, because other changes help more at the start.

**Three ideas to keep in mind:**

- [5:22](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=322s) **Most decisions can be reversed.** Jeff Bezos calls them two-way doors: if it doesn't work, walk back out. So try something and learn from it.
- [6:10](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=370s) **Work in a loop.** Build, measure, learn, and build again.
- [7:15](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=435s) **Avoid work that adds nothing for your users,** such as updating database servers by hand. Let a managed service do it.

[7:47](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=467s) They also warn about **yak shaving**: you set out to fix one slow page, notice another problem, then another, and end up far from where you started. When that happens, stop and ask what you were trying to do.

## One user

[9:26](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=566s) The smallest sensible design has a web server and a database on separate machines.

<svg class="diagram" data-original="scale-start" viewBox="0 0 480 80" style="max-width:600px" role="group" aria-label="A user connects to one web server, which uses a separate database."><defs><marker id="d-scale-start" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="u w" d="M107 40H159" marker-end="url(#d-scale-start)"/><path class="edge" data-ends="w d" d="M304 40H350" marker-end="url(#d-scale-start)"/><g class="box user" data-id="u"><rect x="5" y="13" width="100" height="54" rx="6"/><text x="55" y="46.6" font-size="19" text-anchor="middle"><tspan x="55">User</tspan></text></g><g class="box app" data-id="w"><rect x="162" y="13" width="140" height="54" rx="6"/><text x="232" y="46.6" font-size="19" text-anchor="middle"><tspan x="232">Web server</tspan></text></g><g class="box db" data-id="d"><path d="M353 19a61 12 0 0 1 122 0v42a61 12 0 0 1 -122 0z"/><path class="lid" d="M353 19a61 12 0 0 0 122 0"/><text x="414" y="54.6" font-size="19" text-anchor="middle"><tspan x="414">Database</tspan></text></g></svg>

### Which database?

[12:55](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=775s) **Start with SQL.** It is well known, there are plenty of tools and people who know it, and the ways to scale it are clear. They say you won't break it in your first few million users, unless you're doing something very unusual.

You may need [NoSQL](/system-design-interactive/database/#nosql) early if you have:

- More than about 5 TB of data in the first year, **and** work that depends heavily on that data
- A need for very fast responses
- Thousands of new records every second
- Data that really doesn't fit into tables

"It's easier for the developers" doesn't count as a need.

### Run it yourself, or have it managed?

[10:31](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=631s) On your own server you can change anything, but backups, updates and failures are your job. A managed database does those for you. Their advice is to choose managed when you can.

## Over 100 users

[14:34](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=874s) People now need accounts. Nobody tells a friend about an app because its sign-in page is wonderful. So use a ready-made sign-in service, and spend your time on what makes the app special.

Move the database to a managed one too.

## Over 1,000 users

[17:16](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=1036s) There are two ways to handle more load:

| | Vertical: a bigger machine | Horizontal: more machines |
|---|---|---|
| **Good** | Very simple | Can keep growing |
| **Bad** | There is a limit, and double the size doesn't give double the work | You need a load balancer |
| **If one fails** | With 2 large machines, you lose 50% | With 10 small machines, you lose 10% |
| **Choose it when** | You need a quick fix, or pay for software per server | You need to survive failures |

[18:54](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=1134s) Now add a second web server in another **availability zone**. That is a separate data center, or group of them, in the same region. A [load balancer](/system-design-interactive/load-balancer/) shares the traffic, and the database gets a standby copy that takes over if the main one fails.

<svg class="diagram" data-original="scale-two" viewBox="0 0 480 460" style="max-width:600px" role="group" aria-label="Users connect to a load balancer, which shares traffic between web server 1 in zone A and web server 2 in zone B. Both use the main database in zone A, which is copied to a standby database in zone B."><defs><marker id="d-scale-two" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="u l" d="M240 58V96" marker-end="url(#d-scale-two)"/><path class="edge" data-ends="l a" d="M210 154C210 190 115 190 115 226" marker-end="url(#d-scale-two)"/><path class="edge" data-ends="l b" d="M270 154C270 190 365 190 365 226" marker-end="url(#d-scale-two)"/><path class="edge" data-ends="a m" d="M115 284V348" marker-end="url(#d-scale-two)"/><path class="edge" data-ends="b m" d="M330 285C310 330 215 325 172 350" marker-end="url(#d-scale-two)"/><path class="edge dash" data-ends="m s" d="M192 395H288" marker-end="url(#d-scale-two)"/><g class="box user" data-id="u"><rect x="185" y="7" width="110" height="50" rx="6"/><text x="240" y="38.6" font-size="19" text-anchor="middle"><tspan x="240">Users</tspan></text></g><g class="box net" data-id="l"><rect x="155" y="99" width="170" height="54" rx="6"/><text x="240" y="132.7" font-size="19" text-anchor="middle"><tspan x="240">Load balancer</tspan></text></g><g class="box app" data-id="a"><rect x="35" y="229" width="160" height="54" rx="6"/><text x="115" y="262.6" font-size="19" text-anchor="middle"><tspan x="115">Web server 1</tspan></text></g><g class="box app" data-id="b"><rect x="285" y="229" width="160" height="54" rx="6"/><text x="365" y="262.6" font-size="19" text-anchor="middle"><tspan x="365">Web server 2</tspan></text></g><g class="box db" data-id="m"><path d="M40 363a75 12 0 0 1 150 0v54a75 12 0 0 1 -150 0z"/><path class="lid" d="M40 363a75 12 0 0 0 150 0"/><text x="115" y="393.3" font-size="19" text-anchor="middle"><tspan x="115">Main</tspan><tspan x="115" dy="22.8">database</tspan></text></g><g class="box db" data-id="s"><path d="M290 363a75 12 0 0 1 150 0v54a75 12 0 0 1 -150 0z"/><path class="lid" d="M290 363a75 12 0 0 0 150 0"/><text x="365" y="393.3" font-size="19" text-anchor="middle"><tspan x="365">Standby</tspan><tspan x="365" dy="22.8">database</tspan></text></g><text x="20" y="220.3" font-size="15" class="small"><tspan x="20">Zone A</tspan></text><text x="400" y="220.3" font-size="15" class="small"><tspan x="400">Zone B</tspan></text><text x="220" y="435.3" font-size="15" class="small"><tspan x="220">Copy</tspan></text></svg>

## Over 10,000 users

[20:50](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=1250s) More web servers are easy to add. The database is now the busy part, so give it less to do.

1. [21:05](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=1265s) **Read replicas.** Most pages only read data. Send those reads to copies, so the main database has more room for writes.
2. [21:53](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=1313s) **File storage and a CDN.** Move images, CSS and JavaScript off the web servers. A [CDN](/system-design-interactive/content-delivery-network/) serves them from a place near the user. It can also speed up pages that change, by using a faster route to your servers.
3. [24:07](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=1447s) **A cache.** A slow database query can take hundreds of milliseconds. Keep its answer in [memory](/system-design-interactive/cache/), and the next one takes a few milliseconds.
4. [25:29](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=1529s) **Some NoSQL.** Move only the data that suits it, such as extra details about items. Keep the SQL database for the rest.

<svg class="diagram" data-original="scale-many" viewBox="0 0 480 510" style="max-width:620px" role="group" aria-label="Users get files from a CDN, which reads from file storage. Other requests go through a load balancer to many web servers. The web servers use a cache, a main database for writes, read replicas for reads, and a NoSQL database. The main database is copied to the read replicas."><defs><marker id="d-scale-many" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="u c" d="M220 58C220 82 100 82 100 106" marker-end="url(#d-scale-many)"/><path class="edge" data-ends="u l" d="M260 58C260 82 335 82 335 106" marker-end="url(#d-scale-many)"/><path class="edge" data-ends="c f" d="M100 164V226" marker-end="url(#d-scale-many)"/><path class="edge" data-ends="l w" d="M335 164V232" marker-end="url(#d-scale-many)"/><path class="edge" data-ends="w k" d="M275 292C250 340 60 330 57 389" marker-end="url(#d-scale-many)"/><path class="edge" data-ends="w n" d="M300 292C290 340 180 330 176 384" marker-end="url(#d-scale-many)"/><path class="edge" data-ends="w r" d="M330 292C330 330 300 340 300 378" marker-end="url(#d-scale-many)"/><path class="edge" data-ends="w m" d="M370 292C380 330 418 330 418 378" marker-end="url(#d-scale-many)"/><path class="edge dash" data-ends="m r" d="M418 461V496H300V462" marker-end="url(#d-scale-many)"/><g class="box user" data-id="u"><rect x="185" y="7" width="110" height="50" rx="6"/><text x="240" y="38.6" font-size="19" text-anchor="middle"><tspan x="240">Users</tspan></text></g><g class="box net" data-id="c"><rect x="35" y="109" width="130" height="54" rx="6"/><text x="100" y="142.7" font-size="19" text-anchor="middle"><tspan x="100">CDN</tspan></text></g><g class="box net" data-id="l"><rect x="250" y="109" width="170" height="54" rx="6"/><text x="335" y="142.7" font-size="19" text-anchor="middle"><tspan x="335">Load balancer</tspan></text></g><g class="box db" data-id="f"><path d="M30 241a70 12 0 0 1 140 0v42a70 12 0 0 1 -140 0z"/><path class="lid" d="M30 241a70 12 0 0 0 140 0"/><text x="100" y="276.6" font-size="19" text-anchor="middle"><tspan x="100">File storage</tspan></text></g><g class="box app" data-id="w"><rect x="265" y="245" width="160" height="54" rx="6"/><rect x="260" y="240" width="160" height="54" rx="6"/><rect x="255" y="235" width="160" height="54" rx="6"/><text x="335" y="268.6" font-size="19" text-anchor="middle"><tspan x="335">Web servers</tspan></text></g><g class="box cache" data-id="k"><rect x="8" y="392" width="98" height="56" rx="6"/><text x="57" y="426.6" font-size="19" text-anchor="middle"><tspan x="57">Cache</tspan></text></g><g class="box db" data-id="n"><path d="M124 399a52 12 0 0 1 104 0v42a52 12 0 0 1 -104 0z"/><path class="lid" d="M124 399a52 12 0 0 0 104 0"/><text x="176" y="434.6" font-size="19" text-anchor="middle"><tspan x="176">NoSQL</tspan></text></g><g class="box db" data-id="r"><path d="M246 393a54 12 0 0 1 108 0v54a54 12 0 0 1 -108 0z"/><path class="lid" d="M246 393a54 12 0 0 0 108 0"/><text x="300" y="423.3" font-size="19" text-anchor="middle"><tspan x="300">Read</tspan><tspan x="300" dy="22.8">replicas</tspan></text></g><g class="box db" data-id="m"><path d="M362 393a56 12 0 0 1 112 0v54a56 12 0 0 1 -112 0z"/><path class="lid" d="M362 393a56 12 0 0 0 112 0"/><text x="418" y="423.3" font-size="19" text-anchor="middle"><tspan x="418">Main</tspan><tspan x="418" dy="22.8">database</tspan></text></g><text x="16" y="194.3" font-size="15" class="small"><tspan x="16">Images,</tspan><tspan x="16" dy="18.0">CSS, JS</tspan></text><text x="342" y="493.3" font-size="15" class="small"><tspan x="342">Copy</tspan></text></svg>

## Over 500,000 users

### Auto scaling

[27:04](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=1624s) The web servers now do little work and keep no important data, so it's easy to add and remove them. This is the right time for auto scaling.

Traffic rises by day and falls at night, and some days are far busier. In Amazon's own example, having enough servers all month for the busiest days of November would leave **76% of that capacity unused**.

With auto scaling, you set three things:

- The smallest and largest number of servers
- What to watch, such as how busy they are
- When to add or remove some

It also replaces servers that stop working.

### Automate the routine work

[29:52](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=1792s) People make mistakes, especially when repeating a task. Automate:

- **Everyday tasks:** updates, scheduled jobs, and turning off test servers at the weekend
- **Creating servers and networks:** describe them in code (infrastructure as code), so you can build the same setup again
- **Releases:** saving code starts a build, then the tests, then the release

Keep passwords and keys in a service made for secrets, not in your code.

### See what is happening

[35:37](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=2137s) Watch more than one level:

| Level | Example | What it tells you |
|---|---|---|
| **One server** | Its CPU is 70% busy | Is this machine all right? |
| **All servers** | 90% of them are at 70% or less (the "P90") | What is normal, and what stands out? |
| **Users** | How long a page takes to load, how many errors people see | Are users happy? |

Collect logs from every server in one place, and set alerts for anything unusual.

## Over 1 million users

[39:10](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=2350s) So far the whole app is one program, a **monolith**. Now split it into services that do one job each. This is called service-oriented architecture, and the guide covers [microservices](/system-design-interactive/application-layer/#microservices).

Each service can then be changed and scaled on its own. They can also run in different ways: on a server, in a container, or as a small function that runs only when it's needed.

### Loose coupling

[42:44](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=2564s) One service shouldn't need to know how another one works inside. Put a [queue](/system-design-interactive/asynchronism/#message-queues) between them:

<svg class="diagram" data-original="scale-queue" viewBox="0 0 480 80" style="max-width:600px" role="group" aria-label="The web server adds jobs to a queue. Workers take jobs from the queue."><defs><marker id="d-scale-queue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="w q" d="M143 40H198" marker-end="url(#d-scale-queue)"/><path class="edge" data-ends="q k" d="M306 40H345" marker-end="url(#d-scale-queue)"/><g class="box app" data-id="w"><rect x="3" y="13" width="138" height="54" rx="6"/><text x="72" y="46.6" font-size="19" text-anchor="middle"><tspan x="72">Web server</tspan></text></g><g class="box cache" data-id="q"><rect x="200" y="13" width="104" height="54" rx="6"/><text x="252" y="46.6" font-size="19" text-anchor="middle"><tspan x="252">Queue</tspan></text></g><g class="box app" data-id="k"><rect x="358" y="23" width="120" height="54" rx="6"/><rect x="353" y="18" width="120" height="54" rx="6"/><rect x="348" y="13" width="120" height="54" rx="6"/><text x="408" y="46.6" font-size="19" text-anchor="middle"><tspan x="408">Workers</tspan></text></g></svg>

The web server adds a job and carries on. If the worker is slow or down, the jobs wait and nothing is lost. If there are many jobs, add more workers.

### Finding problems

[46:38](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=2798s) A request now passes through many services, so it's harder to see which one is slow. **Distributed tracing** follows one request through all of them and shows the time spent in each.

## 5 to 10 million users

[48:31](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=2911s) The web servers scale well by now. The next limit is writing to the main database. There are three ways forward:

<svg class="diagram" data-original="scale-split" viewBox="0 0 480 300" style="max-width:620px" role="group" aria-label="Federation: one database for users, one for products and one for orders. Sharding: the users table is spread over three databases, for names A to H, I to P and Q to Z."><defs><marker id="d-scale-split" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><g class="box db" data-id="a"><path d="M12 61a68 12 0 0 1 136 0v54a68 12 0 0 1 -136 0z"/><path class="lid" d="M12 61a68 12 0 0 0 136 0"/><text x="80" y="102.7" font-size="19" text-anchor="middle"><tspan x="80">Users</tspan></text></g><g class="box db" data-id="b"><path d="M172 61a68 12 0 0 1 136 0v54a68 12 0 0 1 -136 0z"/><path class="lid" d="M172 61a68 12 0 0 0 136 0"/><text x="240" y="102.7" font-size="19" text-anchor="middle"><tspan x="240">Products</tspan></text></g><g class="box db" data-id="c"><path d="M332 61a68 12 0 0 1 136 0v54a68 12 0 0 1 -136 0z"/><path class="lid" d="M332 61a68 12 0 0 0 136 0"/><text x="400" y="102.7" font-size="19" text-anchor="middle"><tspan x="400">Orders</tspan></text></g><g class="box db" data-id="d"><path d="M12 217a68 12 0 0 1 136 0v58a68 12 0 0 1 -136 0z"/><path class="lid" d="M12 217a68 12 0 0 0 136 0"/><text x="80" y="249.3" font-size="19" text-anchor="middle"><tspan x="80">Users</tspan><tspan x="80" dy="22.8">A to H</tspan></text></g><g class="box db" data-id="e"><path d="M172 217a68 12 0 0 1 136 0v58a68 12 0 0 1 -136 0z"/><path class="lid" d="M172 217a68 12 0 0 0 136 0"/><text x="240" y="249.3" font-size="19" text-anchor="middle"><tspan x="240">Users</tspan><tspan x="240" dy="22.8">I to P</tspan></text></g><g class="box db" data-id="f"><path d="M332 217a68 12 0 0 1 136 0v58a68 12 0 0 1 -136 0z"/><path class="lid" d="M332 217a68 12 0 0 0 136 0"/><text x="400" y="249.3" font-size="19" text-anchor="middle"><tspan x="400">Users</tspan><tspan x="400" dy="22.8">Q to Z</tspan></text></g><text x="12" y="39.3" font-size="15" class="small"><tspan x="12">Federation: one database for each subject</tspan></text><text x="12" y="197.3" font-size="15" class="small"><tspan x="12">Sharding: one table, spread out</tspan></text></svg>

| Way | What you do | Good | Bad |
|---|---|---|---|
| [Federation](/system-design-interactive/database/#federation) | One database for each subject | Simple to start | One subject can still grow too big |
| [Sharding](/system-design-interactive/database/#sharding) | Spread the same table over many databases | You can keep adding more | Your app must know where each row lives |
| **Move some data to NoSQL** | Take out tables that don't need SQL | Each part scales in its own way | One more kind of database to run |

Try federation or moving some data first. Sharding is the most work.

## Beyond 10 million

[53:25](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=3205s) From here, it depends on your own system:

- Examine every part in detail and tune it
- Run in several regions of the world, not only several zones
- Build your own tools, but only where ready-made ones don't fit

## Their main advice

[50:43](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=3043s) They end with these points:

1. Use more than one availability zone.
2. Use services that scale by themselves.
3. Have a spare at every layer.
4. Start with SQL.
5. Cache data, both inside your system and at the edge.
6. Automate as much as you can.
7. Measure, monitor and keep logs. You can't fix what you can't see.
8. Split the system into services.
9. Use auto scaling when you're ready for it.
10. Don't build what already exists.
11. Move to NoSQL if and when it makes sense.

## What has changed since 2019

These points aren't from the talk:

- **Some products they mention have closed,** including AWS OpsWorks, CodeStar and the QLDB database. Check that a product is still offered before you plan around it.
- **The Network Load Balancer works at layer 4,** not layer 3 as the talk says. This matters if an interviewer asks about [layer 4 and layer 7](/system-design-interactive/load-balancer/#layer-4-load-balancing).
- **Read replicas can be slightly behind.** Someone who has just saved something may not see it at once if you read it from a copy. Read from the main database in that case.

## Use this in an interview

Don't draw the 10 million user design first. Draw the simple one, say what would break next, and fix that. This is also how the guide's [AWS solution](/system-design-interactive/design-scaling-aws/) works.

## Check yourself

1. Why isn't auto scaling the first step?
2. Your site is slow, and the database is busy mostly with reads. Name three things to try.
3. You run 4 equal servers and one fails. How much capacity is left? What if you had 20?
4. What is the difference between federation and sharding?
5. What happens to new jobs if a worker behind a queue stops for ten minutes?

<details>
<summary>Answers to questions 2, 3 and 5</summary>

**Question 2:** read replicas, a cache, and a CDN for pages or files that many people share. Improving the slowest queries is also a good answer.

**Question 3:** 75% with 4 servers, and 95% with 20.

**Question 5:** they wait in the queue. When the worker returns, it works through them, so they finish late but aren't lost.

</details>
