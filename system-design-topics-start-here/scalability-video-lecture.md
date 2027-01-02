# Scalability video lecture: notes

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/system-design-topics-start-here/scalability-video-lecture/
Our own notes, based on the work linked below.

Imagine that you built a small website on one cheap server, and one morning a famous person shares the link. Thousands of people arrive at once, the pages become slow, and then the site stops answering. What should you do first, and what will go wrong after that?

This is the journey that David Malan takes his students on in his [Scalability Lecture at Harvard](https://www.youtube.com/watch?v=-W9F__D3oY4) (CS75, summer 2012). These notes follow the lecture in the order he teaches it, rewritten in plain words. Times like [7:15](https://www.youtube.com/watch?v=-W9F__D3oY4&t=435s) open the video at that point.

There is one pattern to watch for as you read. **Every fix creates the next problem.** When you add servers, you need something to share the visitors between them. That sharing breaks people's logins, so you store the logins in one place. That one place can now fail and take the whole site down, so you need two of them. At every step, the lecture asks the same question, which is "what breaks now?"

## Where your site runs

[0:40](https://www.youtube.com/watch?v=-W9F__D3oY4&t=40s) Before you can grow a website, you need a place to put it. The lecture compares three choices.

| | What you get | What it costs | What to watch out for |
|---|---|---|---|
| **Shared host** | You get an account on a machine that you share with hundreds of other customers. | It is cheap, at around $10 a month. | All the customers compete for the same machine. |
| **VPS (virtual private server)** | You get your own copy of an operating system, running on a slice of a big machine. | It costs more, from around $50 a month. | The hosting company can still reach your files. |
| **Your own servers** | You get the whole machine. | This costs the most. | You have to look after everything yourself. |

Some shared hosts promise "unlimited everything" for a few dollars. They can only afford that because most of their customers use very little.

Whichever host you choose, there are two things to check first. You should make sure that your visitors can reach it, because some countries and offices block whole ranges of addresses. You should also make sure that it supports SFTP for uploading files, because plain FTP sends your username and password without any encryption.

Amazon EC2 is another option. It rents out virtual machines and charges you for the time you use them. You can start more machines when traffic jumps and switch them off when it drops, and you can make this happen automatically.

## Vertical scaling

[7:15](https://www.youtube.com/watch?v=-W9F__D3oY4&t=435s) Your site is suddenly popular, and your server can't keep up. The simplest answer is to buy a **bigger machine** with more processing power, more memory and faster disks. This is called vertical scaling.

It helps to know what each part gives you. A processor with four cores can really do four things at the same time, while a processor with one core only switches between tasks so quickly that it looks that way. Faster disks help databases the most, because databases read and write all the time. SATA drives usually spin at 7,200 RPM and SAS drives spin at up to 15,000. SSDs have no moving parts and are faster still, but at the time of the lecture they cost more and held less.

**What breaks now?** Vertical scaling has a ceiling. Sooner or later you run out of money, or you already own the biggest machine that anybody makes.

## Horizontal scaling

[13:41](https://www.youtube.com/watch?v=-W9F__D3oY4&t=821s) Since the ceiling is always there, the better plan is to accept it and design around it. Instead of buying one excellent machine, you use **many cheaper machines** that work together. This is called horizontal scaling.

**What breaks now?** When you had one server, your domain name pointed to one address, and every visitor went there. Now that you have several servers, something has to decide which one should answer each visitor.

## Load balancing

[15:32](https://www.youtube.com/watch?v=-W9F__D3oY4&t=932s) That "something" is called a **load balancer**. It stands between the visitors and the servers, like the person at the door of a busy restaurant who shows each guest to a table.

*Diagram: 1: a visitor sends a request to the load balancer. 2: the load balancer picks server 2 and passes the request on. 3: server 2 replies to the load balancer, which replies to the visitor. Servers 1 and 3 could have been chosen.*

Follow the coloured arrows in the picture, and you can see what happens to one request.

1. DNS gives the visitor the address of the load balancer, so the request arrives there first. This is the blue arrow at the top.
2. The load balancer picks one of the servers, which is server 2 in this picture, and passes the request on to it.
3. Server 2 sends its reply back to the load balancer, and the load balancer sends it to the visitor. These are the orange arrows.

This design also makes your site safer. The servers can use **private addresses** that nobody on the internet can contact directly. You also need fewer public addresses, which are scarce.

### How does it choose a server?

The lecture looks at three ways to choose, and each one has a weakness.

| Method | How it works | What is wrong with it |
|---|---|---|
| **By load** | The load balancer sends the request to the server that is least busy. | The load balancer has to keep asking the servers how busy they are. |
| **By type of content** | Images are kept on one server and videos on another. | Each type of content is back on a single server, so it has no backup and can still outgrow its machine. |
| **Round robin in DNS** | DNS gives out the address of server 1, then server 2, then server 3, and then starts again. | Nobody checks how busy each server is. |

If any server may receive any request, then every server needs a copy of the same content. You pay for this with extra disk space.

[24:43](https://www.youtube.com/watch?v=-W9F__D3oY4&t=1483s) Round robin in DNS is the easiest to set up, but it can go wrong by bad luck, because a few very heavy users may all be sent to the same server. **Caching then makes the problem worse.** Browsers and operating systems remember a DNS answer until it expires, and that can take minutes or even days. During that whole time, the heavy user keeps coming back to the same overloaded server.

When the load balancer makes the choice instead, this problem disappears. DNS always gives out the same address, which is the load balancer's own address, so it no longer matters that people remember it.

### What to use

[44:12](https://www.youtube.com/watch?v=-W9F__D3oY4&t=2652s) You can buy load balancing as software or as hardware. The software options in the lecture are Amazon's Elastic Load Balancer, HAProxy and Linux Virtual Server, and the last two are free. The hardware options come from companies such as Barracuda, Cisco, Citrix and F5, and they can cost anything from thousands of dollars to $100,000. It makes sense to start with software.

## Sessions break

[29:04](https://www.youtube.com/watch?v=-W9F__D3oY4&t=1744s) You now have two servers and a load balancer, and everything looks fine until Alice tries to buy something.

When Alice logs in, PHP normally saves her login as a file **on the server that answered her**. This saved information is called a session.

*Diagram: Alice logs in on server 1, which stores her login. Her next click goes to server 2, which has no login for her, so it asks her to log in again.*

Alice's login is saved on server 1, as the yellow label shows. Her next click happens to go to server 2, which has never seen her before, so it asks her to log in again. Her shopping cart has the same problem, because parts of it may end up on different servers.

What Alice needs is called **sticky sessions**. This means that no matter how often she comes back, her session is still there. The lecture describes two ways to achieve it.

### Option 1: shared storage

[32:37](https://www.youtube.com/watch?v=-W9F__D3oY4&t=1957s) The first way is to take the sessions off the web servers and keep all of them in one place that every server can reach. This could be a file server or a MySQL database.

*Diagram: Alice reaches the load balancer, which can send her to server 1 or server 2. Both servers read her login from one shared session store that has been added below them.*

The green store in the picture is the part you add. Now it doesn't matter whether the load balancer sends Alice to server 1 or server 2, because both of them look up her login in the same store.

**What breaks now?** If that one store dies, nobody can stay logged in, even though all your web servers are healthy. Something that can bring down the whole site on its own is called a **single point of failure**.

### Making one machine harder to kill: RAID

[35:35](https://www.youtube.com/watch?v=-W9F__D3oY4&t=2135s) The part of a machine that fails most easily is often a hard drive, so the lecture shows how several drives can protect each other. This is called RAID, and it comes in several types.

| Type | Drives needed | What it does | How many drives can fail |
|---|---|---|---|
| **RAID 0** | 2 | It splits the data across both drives to make them faster. | None |
| **RAID 1** | 2 | It keeps a full copy of the data on each drive. | 1 |
| **RAID 5** | 3 or more | It gives up one drive's worth of space for safety. | 1 |
| **RAID 6** | 4 or more | It gives up two drives' worth of space for safety. | 2 |
| **RAID 10** | 4 | It combines RAID 0 and RAID 1, so you get both speed and copies. | 1, and sometimes 2 |

When a drive fails, you replace it, and the data on it is rebuilt from the other drives. You often don't even have to switch the machine off. Servers often have two power supplies for the same reason.

RAID protects you from a dead drive, but it can't protect you from a dead machine. For that, you need **two storage servers** that copy each other. This is called replication, and we come back to it below.

### Option 2: cookies

[46:20](https://www.youtube.com/watch?v=-W9F__D3oY4&t=2780s) The second way is to let Alice's own browser remember which server she should return to. A browser can do this with a cookie, which is a small piece of text that it sends with every request. The question is what you should write in it.

- **You could store the whole shopping cart in the cookie, but this is a bad idea.** A cookie holds only a few kilobytes, and anybody who uses the same computer can read it.
- **You could store the address of the server.** This works, but the address may change one day, and there is no reason to show it to the whole world.
- **You could store a random number, and this is the best choice.** The load balancer keeps a private list that says which number belongs to which server, so the number means nothing to anybody else.

The load balancer can add this cookie by itself, so you don't have to change your code. The only people it can't help are visitors who have turned cookies off.

## Making PHP faster

[51:06](https://www.youtube.com/watch?v=-W9F__D3oY4&t=3066s) Before you buy more servers, it's worth checking whether the ones you have are wasting their time. Each time somebody requests a page, PHP translates your code into a faster form, runs it, and then throws the translation away. A **PHP accelerator** keeps the translation, so the same server can handle more requests every second. Python does something similar when it creates `.pyc` files.

## Caching

[52:58](https://www.youtube.com/watch?v=-W9F__D3oY4&t=3178s) Keeping the translated code is one example of a bigger idea called caching. Caching means that you keep the result of some work, so you don't have to do the work again. The danger is always the same, because the copy you kept may be **out of date**. The lecture shows three places where you can use it.

### Save finished pages as HTML files

[53:30](https://www.youtube.com/watch?v=-W9F__D3oY4&t=3210s) The first place is the page itself, and the lecture's example is Craigslist. When somebody posts an advert, Craigslist creates an HTML file once and then gives that same file to everybody who looks at the advert.

This is very fast, because sending a plain file is the easiest job a web server can do. The price you pay is that every file contains its own copy of the header and footer. If you want to change the design of the site, you have to create tens of thousands of pages again.

### MySQL query cache

[59:09](https://www.youtube.com/watch?v=-W9F__D3oY4&t=3549s) The second place is the database. In the version of MySQL used in the lecture, one setting makes the database remember the answer to a query. If exactly the same query comes again and the data hasn't changed, MySQL returns the answer it already has.

*This has changed since the lecture, because MySQL 8.0 removed this feature.*

### Memcached

[59:58](https://www.youtube.com/watch?v=-W9F__D3oY4&t=3598s) The third place is a separate server whose only job is to remember things. Memcached keeps pairs of keys and values **in memory**, where reading is very fast. Suppose your page needs the details of user 123.

1. Your code first asks the cache for `123`.
2. If the cache has the answer, your code uses it and never touches the database.
3. If the cache doesn't have it, your code asks the database, **saves the answer in the cache** for next time, and then uses it.

```php
$user = memcache_get($cache, $id);
if (is_null($user)) {
    $user = load_user_from_database($id);
    memcache_set($cache, $user['id'], $user);
}
```

Memory is limited, so the cache fills up in the end. When that happens, it removes the items that nobody has used for the longest time.

This works best on sites where people **read much more than they write**. Early Facebook is a good example, because a profile might be viewed 100 times before its owner changed anything. The guide calls this pattern [cache-aside](https://mail2subhampandey-ship-it.github.io/system-design-interactive/cache/#cache-aside).

## Choosing a MySQL storage engine

[1:07:53](https://www.youtube.com/watch?v=-W9F__D3oY4&t=4073s) MySQL lets you choose how it keeps the data in each table, and that choice is called the storage engine. You don't need to memorise these, but it helps to know that they exist.

| Engine | What you should know about it |
|---|---|
| **InnoDB** | This is the default, and it supports transactions. |
| **MyISAM** | It has no transactions, and it locks the whole table when somebody writes. |
| **Memory** | It keeps the data only in memory, so the data is lost when the power goes off. It can work as a simple cache. |
| **Archive** | It compresses the data, so it takes little space but is slow to read. This makes it good for logs. |
| **NDB** | It spreads the data across several machines. |

## Database replication

[1:11:09](https://www.youtube.com/watch?v=-W9F__D3oY4&t=4269s) Your web servers can now be replaced easily, but all of them still depend on one database. Replication fixes this by keeping automatic copies of the database on other machines.

### Master-slave

In the first design, one database is the **master**, and it's the only one that accepts changes. Every change made on the master is repeated on one or more **slaves**, so all of them hold the same data.

*Diagram: People who write reach the master, which copies every change to three slaves. People who read are sent to the slaves.*

Follow the orange arrow for writing and the blue arrows for reading, and you can see why this is useful. All the writes go to the master, but the reads are shared between the slaves. If people on your site mostly read, you can handle more visitors simply by adding another slave.

The slaves are also a backup. If the master dies, you can choose one of the slaves to take its place, which is called promoting it.

*Diagram: The master has failed. Slave 1 is promoted and becomes the new master, so writes now go to it. It copies its changes to slave 2.*

In this picture, the master has failed and slave 1 has become the new master. Writes now go to slave 1, and it copies its changes to slave 2.

**What breaks now?** There is still only one master. Between the moment it fails and the moment a slave is promoted, people can read your site but they can't change anything.

### Master-master

[1:16:24](https://www.youtube.com/watch?v=-W9F__D3oY4&t=4584s) To close that gap, you can use **two masters** that copy each other. People can write to either one, and if one of them dies, the other carries on without a pause.

*Diagram: People can write to master 1 or master 2. The two masters copy changes to each other, and each one copies to its own slaves.*

The green arrows between the masters show that every change made on one is repeated on the other. The guide explains both designs under [database replication](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#master-slave-replication).

## Load balancers can fail too

[1:19:18](https://www.youtube.com/watch?v=-W9F__D3oY4&t=4758s) There is a simple way to find a single point of failure. Look at your drawing and search for any place where **everything passes through one box**. Your load balancer is exactly such a place, so you need two of them.

The two load balancers watch each other by sending a small message that says "I'm alive" about once a second. This message is called a **heartbeat**. There are two ways to share the work between them.

- **In an active-active pair, both of them handle traffic.** If one goes silent, the other one takes all of it.
- **In an active-passive pair, one works while the other waits.** If the active one goes silent, the passive one takes over its address and carries on.

When a group of servers watches over each other like this, it's called **high availability**.

## Database partitioning

[1:21:27](https://www.youtube.com/watch?v=-W9F__D3oY4&t=4887s) Copying everything to every database works well for a while, but in the end there are simply too many users. Partitioning takes a different path, because it **splits the users between servers** instead of copying all of them everywhere.

Early Facebook did this by giving each school its own copy of the site, so Harvard was on one server and MIT was on another. You could also split people by name, with surnames from A to M on one group of servers and N to Z on another. Each group only has to handle its own users, and it can still have its own slaves.

**What breaks now?** Anything that crosses from one group to another becomes difficult. In the beginning, some Facebook features only worked between people at the same school.

The guide covers this idea as [federation](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#federation) and [sharding](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#sharding).

## Putting it all together

[1:24:55](https://www.youtube.com/watch?v=-W9F__D3oY4&t=5095s) The lecture ends by building the whole network on the board and fixing one weakness at a time. Try to follow each step in the picture below.

1. The site starts with **two web servers**, because one isn't enough.
2. A **load balancer with a cookie** is placed in front of them, so that Alice always returns to the same web server.
3. The **database moves off the web servers**. If it stayed there, Alice's profile would exist only on the server she happened to use.
4. The single database becomes **two masters** that copy each other.
5. A second **load balancer is placed in front of the databases**, so that the code doesn't need to know how many databases there are.
6. Every load balancer becomes a **pair**, so that one of them can fail.
7. Finally, there are **two network switches**, and every server is plugged into both of them.

*Diagram: Inside the data center, a pair of load balancers passes web traffic to web server 1 and web server 2. Both web servers use a pair of database load balancers, which connect to master 1 and master 2. The masters copy each other.*

The blue arrows show visitors reaching the web servers, and the orange arrows show the web servers reaching the databases. The picture leaves out the network switches to keep it easy to read.

## When the whole building fails

[1:34:09](https://www.youtube.com/watch?v=-W9F__D3oY4&t=5649s) You now have two of everything, but they're all standing in the same building. A power cut, a storm or a fire can take out the whole data center at once. Amazon calls its separate buildings **availability zones**. Each one is meant to have its own power and network, and the zones are grouped into regions around the world.

When you have two data centers, **DNS** can share the visitors between them. Once you have arrived at one data center, you normally stay there, because sharing sessions across continents is slow and expensive.

**What breaks now?** If a building goes down, your browser may still remember its address, and it will keep trying that address until the DNS answer expires.

## Security

[1:39:18](https://www.youtube.com/watch?v=-W9F__D3oY4&t=5958s) The last question is who should be allowed to talk to whom. The lecture's answer is to open only the doors that people really need, which is called the **principle of least privilege**.

| Who is connecting | What you should allow |
|---|---|
| The internet connects to the load balancer | TCP 80 for HTTP and TCP 443 for HTTPS |
| You connect to the data center | TCP 22 for SSH, or a VPN |
| The load balancer connects to the web servers | TCP 80 |
| The web servers connect to the databases | TCP 3306 for MySQL |

You may notice that HTTPS stops at the load balancer. This means that you only have to install the certificate in one place, and the web servers have less work to do. The traffic inside your own network is then unencrypted, so you have to be able to trust that network.

It may seem strange to limit traffic inside your own network as well. The reason is that somebody may one day break into a web server. If they do, they will be able to reach MySQL from there, but nothing else.

## Check yourself

Try to answer these in your own words before you open the answers.

1. Why does vertical scaling stop working in the end?
2. Why can DNS caching leave one server overloaded?
3. What happens to Alice's shopping cart if you use round robin without sticky sessions?
4. Which traffic goes to the master, and which goes to the slaves?
5. In the final picture, what could still take the site down?

<details>
<summary>Show the answers</summary>

**Question 1:** You either run out of money or reach the biggest machine that anybody makes.

**Question 2:** A browser remembers the address it was given until that answer expires. If a heavy user was sent to server 1, they keep returning to server 1 during that whole time, even when it's overloaded.

**Question 3:** Her clicks go to different servers, so parts of her cart are saved on different machines, and no server has the whole cart.

**Question 4:** All the writes go to the master, and the reads can be shared between the slaves.

**Question 5:** The whole building could fail, because of a fire or a power cut for example. This is why the lecture adds a second data center.

</details>
