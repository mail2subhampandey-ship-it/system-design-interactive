---
title: "Scaling up to your first 10 million users: notes"
parent: database
section: Source(s) and further reading: SQL or NoSQL
next: cache
label: Read the notes on the "Scaling up to your first 10 million users" talk
instead: watching it
menu: 10 million users talk notes
video: kKjm4ehYiMs
---

These notes follow Brian Farnhill and Hong Pham's talk [Scaling up to your first 10 million users](https://www.youtube.com/watch?v=kKjm4ehYiMs) (AWS re:Invent 2019, 56 minutes) in the order they give it, rewritten in plain words. Times like [t 9:26] open the video at that point.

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

[t 1:53] Most people search for "scaling" and find auto scaling first. They say that is the wrong place to begin, because other changes help more at the start.

**Three ideas to keep in mind:**

- [t 5:22] **Most decisions can be reversed.** Jeff Bezos calls them two-way doors: if it doesn't work, walk back out. So try something and learn from it.
- [t 6:10] **Work in a loop.** Build, measure, learn, and build again.
- [t 7:15] **Avoid work that adds nothing for your users,** such as updating database servers by hand. Let a managed service do it.

[t 7:47] They also warn about **yak shaving**: you set out to fix one slow page, notice another problem, then another, and end up far from where you started. When that happens, stop and ask what you were trying to do.

## One user

[t 9:26] The smallest sensible design has a web server and a database on separate machines.

{{scale-start}}

### Which database?

[t 12:55] **Start with SQL.** It is well known, there are plenty of tools and people who know it, and the ways to scale it are clear. They say you won't break it in your first few million users, unless you're doing something very unusual.

You may need [NoSQL](guide:nosql) early if you have:

- More than about 5 TB of data in the first year, **and** work that depends heavily on that data
- A need for very fast responses
- Thousands of new records every second
- Data that really doesn't fit into tables

"It's easier for the developers" doesn't count as a need.

### Run it yourself, or have it managed?

[t 10:31] On your own server you can change anything, but backups, updates and failures are your job. A managed database does those for you. Their advice is to choose managed when you can.

## Over 100 users

[t 14:34] People now need accounts. Nobody tells a friend about an app because its sign-in page is wonderful. So use a ready-made sign-in service, and spend your time on what makes the app special.

Move the database to a managed one too.

## Over 1,000 users

[t 17:16] There are two ways to handle more load:

| | Vertical: a bigger machine | Horizontal: more machines |
|---|---|---|
| **Good** | Very simple | Can keep growing |
| **Bad** | There is a limit, and double the size doesn't give double the work | You need a load balancer |
| **If one fails** | With 2 large machines, you lose 50% | With 10 small machines, you lose 10% |
| **Choose it when** | You need a quick fix, or pay for software per server | You need to survive failures |

[t 18:54] Now add a second web server in another **availability zone**. That is a separate data center, or group of them, in the same region. A [load balancer](guide:load-balancer) shares the traffic, and the database gets a standby copy that takes over if the main one fails.

{{scale-two}}

## Over 10,000 users

[t 20:50] More web servers are easy to add. The database is now the busy part, so give it less to do.

1. [t 21:05] **Read replicas.** Most pages only read data. Send those reads to copies, so the main database has more room for writes.
2. [t 21:53] **File storage and a CDN.** Move images, CSS and JavaScript off the web servers. A [CDN](guide:content-delivery-network) serves them from a place near the user. It can also speed up pages that change, by using a faster route to your servers.
3. [t 24:07] **A cache.** A slow database query can take hundreds of milliseconds. Keep its answer in [memory](guide:cache), and the next one takes a few milliseconds.
4. [t 25:29] **Some NoSQL.** Move only the data that suits it, such as extra details about items. Keep the SQL database for the rest.

{{scale-many}}

## Over 500,000 users

### Auto scaling

[t 27:04] The web servers now do little work and keep no important data, so it's easy to add and remove them. This is the right time for auto scaling.

Traffic rises by day and falls at night, and some days are far busier. In Amazon's own example, having enough servers all month for the busiest days of November would leave **76% of that capacity unused**.

With auto scaling, you set three things:

- The smallest and largest number of servers
- What to watch, such as how busy they are
- When to add or remove some

It also replaces servers that stop working.

### Automate the routine work

[t 29:52] People make mistakes, especially when repeating a task. Automate:

- **Everyday tasks:** updates, scheduled jobs, and turning off test servers at the weekend
- **Creating servers and networks:** describe them in code (infrastructure as code), so you can build the same setup again
- **Releases:** saving code starts a build, then the tests, then the release

Keep passwords and keys in a service made for secrets, not in your code.

### See what is happening

[t 35:37] Watch more than one level:

| Level | Example | What it tells you |
|---|---|---|
| **One server** | Its CPU is 70% busy | Is this machine all right? |
| **All servers** | 90% of them are at 70% or less (the "P90") | What is normal, and what stands out? |
| **Users** | How long a page takes to load, how many errors people see | Are users happy? |

Collect logs from every server in one place, and set alerts for anything unusual.

## Over 1 million users

[t 39:10] So far the whole app is one program, a **monolith**. Now split it into services that do one job each. This is called service-oriented architecture, and the guide covers [microservices](guide:microservices).

Each service can then be changed and scaled on its own. They can also run in different ways: on a server, in a container, or as a small function that runs only when it's needed.

### Loose coupling

[t 42:44] One service shouldn't need to know how another one works inside. Put a [queue](guide:message-queues) between them:

{{scale-queue}}

The web server adds a job and carries on. If the worker is slow or down, the jobs wait and nothing is lost. If there are many jobs, add more workers.

### Finding problems

[t 46:38] A request now passes through many services, so it's harder to see which one is slow. **Distributed tracing** follows one request through all of them and shows the time spent in each.

## 5 to 10 million users

[t 48:31] The web servers scale well by now. The next limit is writing to the main database. There are three ways forward:

{{scale-split}}

| Way | What you do | Good | Bad |
|---|---|---|---|
| [Federation](guide:federation) | One database for each subject | Simple to start | One subject can still grow too big |
| [Sharding](guide:sharding) | Spread the same table over many databases | You can keep adding more | Your app must know where each row lives |
| **Move some data to NoSQL** | Take out tables that don't need SQL | Each part scales in its own way | One more kind of database to run |

Try federation or moving some data first. Sharding is the most work.

## Beyond 10 million

[t 53:25] From here, it depends on your own system:

- Examine every part in detail and tune it
- Run in several regions of the world, not only several zones
- Build your own tools, but only where ready-made ones don't fit

## Their main advice

[t 50:43] They end with these points:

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
- **The Network Load Balancer works at layer 4,** not layer 3 as the talk says. This matters if an interviewer asks about [layer 4 and layer 7](guide:layer-4-load-balancing).
- **Read replicas can be slightly behind.** Someone who has just saved something may not see it at once if you read it from a copy. Read from the main database in that case.

## Use this in an interview

Don't draw the 10 million user design first. Draw the simple one, say what would break next, and fix that. This is also how the guide's [AWS solution](guide:design-scaling-aws) works.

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
