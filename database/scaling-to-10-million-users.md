# Scaling up to your first 10 million users: notes

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/scaling-to-10-million-users/
Our own notes, based on the work linked below.

You have an idea for an app, and you're sure that millions of people will love it. Should you build it for millions of people from the first day? It feels like the responsible thing to do, but two engineers from Amazon will tell you that it's a mistake.

Brian Farnhill and Hong Pham explain why in their talk [Scaling up to your first 10 million users](https://www.youtube.com/watch?v=kKjm4ehYiMs) (AWS re:Invent 2019, 56 minutes). These notes follow the talk in the order they give it, rewritten in plain words. Times like [9:26](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=566s) open the video at that point. Because they work for Amazon, they use AWS products in their examples, but the ideas work on any cloud. We describe each product by what it does.

Their advice is to **start simple and fix one thing at a time**. You measure your system, find the slowest part, fix only that part, and then measure again. You don't need the final design on the first day.

## The whole journey

This table shows the road ahead. Don't worry if some of the words are new, because each step is explained below.

| Users | What you add | Why you add it |
|---|---|---|
| **1** | You have one web server and a separate database. | This is the simplest thing that works. |
| **100+** | You add a managed database and a managed sign-in service. | They take routine work off your hands. |
| **1,000+** | You add a second web server, a load balancer and a standby database. | One failure no longer takes you down. |
| **10,000+** | You add read replicas, a CDN, file storage, a cache and some NoSQL. | They take work away from the web servers and the database. |
| **500,000+** | You add auto scaling, automation and monitoring. | The system follows the traffic without anybody doing it by hand. |
| **1 million+** | You split the app into services that are joined by queues. | Each part can now grow on its own. |
| **5 to 10 million** | You split the database. | One main database can no longer take all the writes. |

The numbers of users are only rough guides. What you measure in your own system matters more.

## Before you start

[1:53](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=113s) When people search for "scaling", the first thing they usually find is auto scaling, which adds servers for you automatically. The speakers say that this is the wrong place to begin, because other changes help much more at the start.

They ask you to keep three ideas in mind.

- [5:22](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=322s) **Most decisions can be reversed.** Jeff Bezos compares them to two-way doors, because if you don't like what you find, you can walk back out. So try something, and learn from it.
- [6:10](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=370s) **You should work in a loop.** You build something, you measure it, you learn from it, and then you build again.
- [7:15](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=435s) **You should avoid work that adds nothing for your users.** Updating database servers by hand is a good example, and a managed service can do it for you.

[7:47](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=467s) They also warn you about something called **yak shaving**. You set out to fix one slow page, but on the way you notice another problem, and then another one. After a while, you're far away from where you started. When this happens, stop and ask yourself what you were trying to do in the first place.

## One user

[9:26](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=566s) The smallest sensible design has a web server and a database on two separate machines.

*Diagram: A user connects to one web server, which uses a separate database.*

### Which database?

[12:55](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=775s) Their advice is to **start with SQL**. It is well known, there are plenty of tools for it and plenty of people who know it, and the ways to scale it are clear. They say that you won't break it with your first few million users, unless you're doing something very unusual.

There are a few situations in which you may need [NoSQL](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#nosql) early on.

- You expect more than about 5 TB of data in the first year, **and** your work depends heavily on that data.
- You need very fast responses.
- You have to save thousands of new records every second.
- Your data really doesn't fit into tables.

They don't accept "it's easier for the developers" as one of these reasons.

### Run it yourself, or have it managed?

[10:31](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=631s) If you install the database on your own server, you can change anything you like, but the backups, the updates and the failures are your job. A managed database does all of that for you. Their advice is to choose the managed one whenever you can.

## Over 100 users

[14:34](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=874s) Your first hundred users need accounts, so somebody has to build a sign-in page. But think about it from the user's side. Nobody has ever told a friend about an app because its sign-in page was wonderful. So use a ready-made sign-in service, and spend your own time on the thing that makes your app special.

This is also a good moment to move your database to a managed one, if you haven't done so already.

## Over 1,000 users

[17:16](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=1036s) Your single web server is now getting busy, and there are two ways to give it some help. You can buy a bigger machine, which is called vertical scaling, or you can add more machines, which is called horizontal scaling.

| | A bigger machine | More machines |
|---|---|---|
| **What is good about it?** | It is very simple. | It can keep growing. |
| **What is bad about it?** | There is a limit, and a machine of twice the size doesn't do twice the work. | You need a load balancer. |
| **What happens if one machine fails?** | With 2 large machines, you lose 50% of your capacity. | With 10 small machines, you lose only 10%. |
| **When should you choose it?** | You need a quick fix, or you pay for your software per server. | You need to survive failures. |

[18:54](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=1134s) At this point, they choose more machines. You add a second web server in another **availability zone**, which is a separate data center, or a group of them, in the same region. A [load balancer](https://mail2subhampandey-ship-it.github.io/system-design-interactive/load-balancer/) shares the traffic between the two servers. The database gets a standby copy, which takes over if the main one fails.

*Diagram: A load balancer, a second web server and a standby database are added. Users connect to the load balancer, which shares traffic between web server 1 in zone A and web server 2 in zone B. Both use the main database in zone A, which is copied to the standby in zone B.*

Everything that is green in this picture is new. If the whole of zone A goes dark, zone B still has a web server and a copy of the data.

## Over 10,000 users

[20:50](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=1250s) Adding web servers is easy now, so they are no longer the problem. The database is the busy part, because every web server keeps asking it questions. The way to help it is to give it less to do, and there are four good ways.

1. [21:05](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=1265s) **You can add read replicas.** Most pages only read data and never change it. If you send those reads to copies of the database, the main one has more room for writes.
2. [21:53](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=1313s) **You can add file storage and a CDN.** Your web servers shouldn't spend their time sending images, CSS and JavaScript. A [CDN](https://mail2subhampandey-ship-it.github.io/system-design-interactive/content-delivery-network/) can send them from a place that is close to the user. It can even speed up pages that change, because it knows a faster route to your servers.
3. [24:07](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=1447s) **You can add a cache.** A slow database query can take hundreds of milliseconds. If you keep its answer in [memory](https://mail2subhampandey-ship-it.github.io/system-design-interactive/cache/), the next person gets it in a few milliseconds.
4. [25:29](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=1529s) **You can add some NoSQL.** You only move the data that suits it, such as extra details about your items, and you keep the SQL database for everything else.

*Diagram: A CDN, file storage, a cache, a NoSQL database and read replicas are added. Users get files from the CDN, which reads from file storage. Other requests go through the load balancer to the web servers, which write to the main database and read from the cache, the NoSQL database and the read replicas.*

Look at how many blue arrows there are, and how few of them still go to the main database. Almost all the reading now happens somewhere else, and the main database is free to handle the writes, which are shown in orange.

## Over 500,000 users

### Auto scaling

[27:04](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=1624s) Your web servers now do little work, and they don't keep any important data, so it's easy to add and remove them. This is the right time for auto scaling.

Traffic rises during the day and falls at night, and some days are much busier than others. The speakers give an example from Amazon itself. If Amazon kept enough servers running all month for the busiest days of November, **76% of that capacity would be unused**.

To set up auto scaling, you decide three things. You choose the smallest and the largest number of servers that you want. You choose what to watch, such as how busy the servers are. And you choose when servers should be added or removed. The system then follows the traffic by itself, and it also replaces servers that stop working.

### Automate the routine work

[29:52](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=1792s) People make mistakes, especially when they have to repeat the same task many times. This is why the speakers want you to automate as much as you can.

- **You can automate everyday tasks.** These include updates, scheduled jobs, and turning off your test servers at the weekend.
- **You can automate the creation of servers and networks.** If you describe them in code, you can build exactly the same setup again whenever you need it. This is called infrastructure as code.
- **You can automate your releases.** When somebody saves new code, it's built, tested and released without any manual steps.

They also remind you to keep your passwords and keys in a service that is made for secrets, and never in your code.

### See what is happening

[35:37](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=2137s) With so many servers, you can't look at each of them yourself, so you need good monitoring. You should watch more than one level, because each level answers a different question.

| Level | An example | The question it answers |
|---|---|---|
| **One server** | Its processor is 70% busy. | Is this machine all right? |
| **All servers** | 90% of them are at 70% or less, which is called the "P90". | What is normal, and which server stands out? |
| **Your users** | You see how long a page takes to load and how many errors people get. | Are the users happy? |

You should also collect the logs from every server in one place, and set an alert for anything unusual.

## Over 1 million users

[39:10](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=2350s) Until now, your whole app has been one big program, which is called a **monolith**. Now it's time to split it into services that do one job each. This is called service-oriented architecture, and the guide covers a form of it under [microservices](https://mail2subhampandey-ship-it.github.io/system-design-interactive/application-layer/#microservices).

Once they are separate, each service can be changed and scaled without touching the others. They can even run in different ways. One service may run on a server, another in a container, and a third as a small function that only runs when somebody needs it.

### Loose coupling

[42:44](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=2564s) The services shouldn't depend on each other too closely, and one service shouldn't need to know how another one works inside. A good way to keep them apart is to put a [queue](https://mail2subhampandey-ship-it.github.io/system-design-interactive/asynchronism/#message-queues) between them.

*Diagram: The web server adds jobs to a queue. Workers take jobs from the queue.*

The web server adds a job to the queue and immediately carries on with its own work. If the worker is slow, or even down, the jobs simply wait in the queue, and nothing is lost. If there are too many jobs, you add more workers.

### Finding problems

[46:38](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=2798s) Splitting the app has one disadvantage. A single request now travels through many services, so it's harder to see which of them is slow. **Distributed tracing** solves this by following one request through all the services and showing you how much time it spent in each.

## 5 to 10 million users

[48:31](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=2911s) Your web servers now scale well, so the next limit is the number of writes that your main database can take. Read replicas can't help you here, because every write still has to go to the main database. You have to split it.

*Diagram: Federation uses one database for users, one for products and one for orders. Sharding spreads the users table over three databases, for names A to H, I to P and Q to Z.*

There are three ways to do this, and the colours in the picture show the difference between the first two. In the top row, every database has a different colour, because each one holds a different subject. In the bottom row, all of them have the same colour, because they all hold a piece of the same table.

| Way | What you do | What is good about it | What is bad about it |
|---|---|---|---|
| [Federation](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#federation) | You use one database for each subject. | It is simple to start with. | One subject can still grow too big. |
| [Sharding](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#sharding) | You spread the same table over many databases. | You can keep adding more databases. | Your app has to know where each row lives. |
| **Moving some data to NoSQL** | You take out the tables that don't need SQL. | Each part can scale in its own way. | You have one more kind of database to run. |

It makes sense to try federation first, or to move some of the data. Sharding is the most work, so it should come last.

## Beyond 10 million

[53:25](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=3205s) From here on, there is no general recipe, because everything depends on your own system. You will have to look at every part in detail and tune it. You may want to run in several regions of the world, and not only in several zones. You may even build your own tools, but only where the ready-made ones don't fit.

## Their main advice

[50:43](https://www.youtube.com/watch?v=kKjm4ehYiMs&t=3043s) They finish with a list of advice that you can use as a checklist.

1. Use more than one availability zone.
2. Use services that scale by themselves.
3. Have a spare at every layer.
4. Start with SQL.
5. Cache your data, both inside your system and close to your users.
6. Automate as much as you can.
7. Measure, monitor and keep logs, because you can't fix what you can't see.
8. Split the system into services.
9. Use auto scaling when you're ready for it.
10. Don't build what already exists.
11. Move to NoSQL if it makes sense, and when it makes sense.

## What has changed since 2019

These points aren't from the talk.

- **Some of the products they mention have closed.** These include AWS OpsWorks, CodeStar and the QLDB database. Check that a product is still offered before you plan around it.
- **The Network Load Balancer works at layer 4**, and not at layer 3 as the talk says. This matters if an interviewer asks you about [layer 4 and layer 7](https://mail2subhampandey-ship-it.github.io/system-design-interactive/load-balancer/#layer-4-load-balancing).
- **Read replicas can be slightly behind.** If somebody has just saved something and you read it from a copy, they may not see their own change. In that case, you should read from the main database.

## Use this in an interview

Don't begin your interview by drawing the design for 10 million users. Draw the simple one first, say what would break next, and then fix that. The interviewer can then see that every part has a reason. The guide's own [AWS solution](https://mail2subhampandey-ship-it.github.io/system-design-interactive/design-scaling-aws/) works in the same way.

## Check yourself

Try to answer these in your own words before you open the answers.

1. Why isn't auto scaling the first step?
2. Your site is slow, and the database is busy mostly with reads. Can you name three things to try?
3. You run 4 equal servers and one of them fails. How much capacity is left? What if you had 20 servers?
4. What is the difference between federation and sharding?
5. What happens to new jobs if the worker behind a queue stops for ten minutes?

<details>
<summary>Show the answers</summary>

**Question 1:** Other changes help much more at the start. Auto scaling also works best once your web servers do little work and keep no important data.

**Question 2:** You could try read replicas, a cache, and a CDN for the pages and files that many people share. Improving the slowest queries is also a good answer.

**Question 3:** With 4 servers, you have 75% left. With 20 servers, you have 95% left.

**Question 4:** Federation gives each subject its own database. Sharding takes one table and spreads its rows over many databases.

**Question 5:** They wait in the queue. When the worker comes back, it works through them, so they finish late but they aren't lost.

</details>
