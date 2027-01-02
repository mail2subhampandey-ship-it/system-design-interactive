---
title: "Scalability video lecture: notes"
prev: {"link":"/system-design-interactive/system-design-topics-start-here/","label":"System design topics: start here"}
next: {"link":"/system-design-interactive/system-design-topics-start-here/scalability-articles/","label":"Scalability articles: notes"}
---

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

<figure class="sketch"><div><svg class="diagram" data-original="lecture-lb" viewBox="0 0 480 290" style="max-width:600px" role="group" aria-label="1: a visitor sends a request to the load balancer. 2: the load balancer picks server 2 and passes the request on. 3: server 2 replies to the load balancer, which replies to the visitor. Servers 1 and 3 could have been chosen."><defs><marker id="d-lecture-lb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-lecture-lb-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-lecture-lb-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-orange" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M225 58V115" marker-end="url(#d-lecture-lb-blue)"/><path class="edge c-orange" data-ends="- -" d="M255 116V61" marker-end="url(#d-lecture-lb-orange)"/><path class="edge c-blue" data-ends="- -" d="M225 173V228" marker-end="url(#d-lecture-lb-blue)"/><path class="edge c-orange" data-ends="- -" d="M255 229V176" marker-end="url(#d-lecture-lb-orange)"/><path class="edge dash" data-ends="- -" d="M190 173C170 205 90 195 82 229"/><path class="edge dash" data-ends="- -" d="M290 173C310 205 390 195 398 229"/><g class="box user" data-id="v"><rect x="175" y="7" width="130" height="50" rx="6"/><text x="240" y="38.6" font-size="19" text-anchor="middle"><tspan x="240">Visitor</tspan></text></g><a class="box net" data-id="lb" href="/system-design-interactive/load-balancer/"><rect x="155" y="118" width="170" height="54" rx="6"/><text x="240" y="151.7" font-size="19" text-anchor="middle"><tspan x="240">Load balancer</tspan></text></a><g class="box app" data-id="s1"><rect x="15" y="231" width="130" height="54" rx="6"/><text x="80" y="264.6" font-size="19" text-anchor="middle"><tspan x="80">Server 1</tspan></text></g><g class="box app" data-id="s2"><rect x="175" y="231" width="130" height="54" rx="6"/><text x="240" y="264.6" font-size="19" text-anchor="middle"><tspan x="240">Server 2</tspan></text></g><g class="box app" data-id="s3"><rect x="335" y="231" width="130" height="54" rx="6"/><text x="400" y="264.6" font-size="19" text-anchor="middle"><tspan x="400">Server 3</tspan></text></g><text x="138" y="87.3" font-size="15" class="small"><tspan x="138">1. Request</tspan></text><text x="266" y="87.3" font-size="15" class="small"><tspan x="266">3. Reply</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A person visiting your site</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The machine that shares out the work</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A web server</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>The request</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-orange" d="M1 9H27"/><path class="head c-orange" d="M24 4L33 9L24 14z"/></svg><span>The reply</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge dash" d="M1 9H33"/></svg><span>Servers that could have been chosen</span></li></ul></div></figure>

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

<figure class="sketch"><div><svg class="diagram" data-original="lecture-lost" viewBox="0 0 480 226" style="max-width:600px" role="group" aria-label="Alice logs in on server 1, which stores her login. Her next click goes to server 2, which has no login for her, so it asks her to log in again."><defs><marker id="d-lecture-lost" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-lecture-lost-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-lecture-lost-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M122 100C180 90 200 42 292 40" marker-end="url(#d-lecture-lost-blue)"/><path class="edge c-red" data-ends="- -" d="M122 124C180 134 200 158 292 160" marker-end="url(#d-lecture-lost-red)"/><g class="box user" data-id="a"><rect x="10" y="85" width="110" height="54" rx="6"/><text x="65" y="118.7" font-size="19" text-anchor="middle"><tspan x="65">Alice</tspan></text></g><g class="box app" data-id="s1"><rect x="295" y="17" width="150" height="46" rx="6"/><text x="370" y="46.6" font-size="19" text-anchor="middle"><tspan x="370">Server 1</tspan></text></g><g class="box cache" data-id="k1"><rect x="305" y="66" width="130" height="28" rx="6"/><text x="370" y="85.3" font-size="15" text-anchor="middle"><tspan x="370">Alice's login</tspan></text></g><g class="box app" data-id="s2"><rect x="295" y="137" width="150" height="46" rx="6"/><text x="370" y="166.7" font-size="19" text-anchor="middle"><tspan x="370">Server 2</tspan></text></g><g class="box gone" data-id="k2"><rect x="305" y="186" width="130" height="28" rx="6"/><text x="370" y="205.3" font-size="15" text-anchor="middle"><tspan x="370">No login here</tspan></text></g><text x="150" y="29.3" font-size="15" class="small"><tspan x="150">1. She logs in</tspan></text><text x="150" y="179.3" font-size="15" class="small"><tspan x="150">2. Her next click</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A visitor</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A web server</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A session saved on that server</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A session that is missing</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>A request that works</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>A request that fails</span></li></ul></div></figure>

Alice's login is saved on server 1, as the yellow label shows. Her next click happens to go to server 2, which has never seen her before, so it asks her to log in again. Her shopping cart has the same problem, because parts of it may end up on different servers.

What Alice needs is called **sticky sessions**. This means that no matter how often she comes back, her session is still there. The lecture describes two ways to achieve it.

### Option 1: shared storage

[32:37](https://www.youtube.com/watch?v=-W9F__D3oY4&t=1957s) The first way is to take the sessions off the web servers and keep all of them in one place that every server can reach. This could be a file server or a MySQL database.

<figure class="sketch"><div><svg class="diagram" data-original="lecture-sessions" viewBox="0 0 480 392" style="max-width:600px" role="group" aria-label="Alice reaches the load balancer, which can send her to server 1 or server 2. Both servers read her login from one shared session store that has been added below them."><defs><marker id="d-lecture-sessions" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-lecture-sessions-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-lecture-sessions-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-orange" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="a lb" d="M240 55V92" marker-end="url(#d-lecture-sessions-blue)"/><path class="edge c-blue" data-ends="lb s1" d="M210 150C210 173 110 173 110 196" marker-end="url(#d-lecture-sessions-blue)"/><path class="edge c-blue" data-ends="lb s2" d="M270 150C270 173 370 173 370 196" marker-end="url(#d-lecture-sessions-blue)"/><path class="edge c-orange" data-ends="s1 ss" d="M110 254C110 275.5 200 275.5 200 297" marker-end="url(#d-lecture-sessions-orange)"/><path class="edge c-orange" data-ends="s2 ss" d="M370 254C370 275.5 280 275.5 280 297" marker-end="url(#d-lecture-sessions-orange)"/><g class="box user" data-id="a"><rect x="185" y="6" width="110" height="48" rx="6"/><text x="240" y="36.6" font-size="19" text-anchor="middle"><tspan x="240">Alice</tspan></text></g><a class="box net" data-id="lb" href="/system-design-interactive/load-balancer/"><rect x="155" y="95" width="170" height="54" rx="6"/><text x="240" y="128.7" font-size="19" text-anchor="middle"><tspan x="240">Load balancer</tspan></text></a><g class="box app" data-id="s1"><rect x="45" y="199" width="130" height="54" rx="6"/><text x="110" y="232.7" font-size="19" text-anchor="middle"><tspan x="110">Server 1</tspan></text></g><g class="box app" data-id="s2"><rect x="305" y="199" width="130" height="54" rx="6"/><text x="370" y="232.7" font-size="19" text-anchor="middle"><tspan x="370">Server 2</tspan></text></g><g class="box db new" data-id="ss"><path d="M140 312a100 12 0 0 1 200 0v60a100 12 0 0 1 -200 0z"/><path class="lid" d="M140 312a100 12 0 0 0 200 0"/><text x="240" y="345.3" font-size="19" text-anchor="middle"><tspan x="240">Shared sessions</tspan><tspan x="240" dy="22.8">(Alice's login)</tspan></text></g></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A visitor</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The load balancer</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A web server, which no longer stores sessions</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The shared store that you add</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Alice's request can go to either server</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-orange" d="M1 9H27"/><path class="head c-orange" d="M24 4L33 9L24 14z"/></svg><span>The server looks up her login</span></li></ul></div></figure>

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

This works best on sites where people **read much more than they write**. Early Facebook is a good example, because a profile might be viewed 100 times before its owner changed anything. The guide calls this pattern [cache-aside](/system-design-interactive/cache/#cache-aside).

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

<figure class="sketch"><div><svg class="diagram" data-original="lecture-master-slave" viewBox="0 0 480 408" style="max-width:600px" role="group" aria-label="People who write reach the master, which copies every change to three slaves. People who read are sent to the slaves."><defs><marker id="d-lecture-master-slave" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-lecture-master-slave-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-orange" d="M0 0L10 5L0 10z"/></marker><marker id="d-lecture-master-slave-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-orange" data-ends="w m" d="M240 54V86" marker-end="url(#d-lecture-master-slave-orange)"/><path class="edge dash" data-ends="m a" d="M205 168C205 198 80 198 80 228" marker-end="url(#d-lecture-master-slave)"/><path class="edge dash" data-ends="m b" d="M240 168V228" marker-end="url(#d-lecture-master-slave)"/><path class="edge dash" data-ends="m c" d="M275 168C275 198 400 198 400 228" marker-end="url(#d-lecture-master-slave)"/><path class="edge c-blue" data-ends="- -" d="M153 380C100 375 82 350 80 309" marker-end="url(#d-lecture-master-slave-blue)"/><path class="edge c-blue" data-ends="- -" d="M240 356V309" marker-end="url(#d-lecture-master-slave-blue)"/><path class="edge c-blue" data-ends="- -" d="M327 380C380 375 398 350 400 309" marker-end="url(#d-lecture-master-slave-blue)"/><g class="box user" data-id="w"><rect x="155" y="7" width="170" height="46" rx="6"/><text x="240" y="36.6" font-size="19" text-anchor="middle"><tspan x="240">People writing</tspan></text></g><g class="box db new" data-id="m"><path d="M175 101a65 12 0 0 1 130 0v54a65 12 0 0 1 -130 0z"/><path class="lid" d="M175 101a65 12 0 0 0 130 0"/><text x="240" y="142.7" font-size="19" text-anchor="middle"><tspan x="240">Master</tspan></text></g><g class="box db" data-id="a"><path d="M20 243a60 12 0 0 1 120 0v50a60 12 0 0 1 -120 0z"/><path class="lid" d="M20 243a60 12 0 0 0 120 0"/><text x="80" y="282.6" font-size="19" text-anchor="middle"><tspan x="80">Slave 1</tspan></text></g><g class="box db" data-id="b"><path d="M180 243a60 12 0 0 1 120 0v50a60 12 0 0 1 -120 0z"/><path class="lid" d="M180 243a60 12 0 0 0 120 0"/><text x="240" y="282.6" font-size="19" text-anchor="middle"><tspan x="240">Slave 2</tspan></text></g><g class="box db" data-id="c"><path d="M340 243a60 12 0 0 1 120 0v50a60 12 0 0 1 -120 0z"/><path class="lid" d="M340 243a60 12 0 0 0 120 0"/><text x="400" y="282.6" font-size="19" text-anchor="middle"><tspan x="400">Slave 3</tspan></text></g><g class="box user" data-id="r"><rect x="155" y="357" width="170" height="46" rx="6"/><text x="240" y="386.6" font-size="19" text-anchor="middle"><tspan x="240">People reading</tspan></text></g><text x="252" y="201.3" font-size="15" class="small"><tspan x="252">Copies</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>People using the site</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The master, which is the only one that accepts changes</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A slave, which holds a copy</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-orange" d="M1 9H27"/><path class="head c-orange" d="M24 4L33 9L24 14z"/></svg><span>Writing</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Reading</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge dash" d="M1 9H27"/><path class="head" d="M24 4L33 9L24 14z"/></svg><span>Every change is copied</span></li></ul></div></figure>

Follow the orange arrow for writing and the blue arrows for reading, and you can see why this is useful. All the writes go to the master, but the reads are shared between the slaves. If people on your site mostly read, you can handle more visitors simply by adding another slave.

The slaves are also a backup. If the master dies, you can choose one of the slaves to take its place, which is called promoting it.

<figure class="sketch"><div><svg class="diagram" data-original="lecture-promote" viewBox="0 0 480 216" style="max-width:600px" role="group" aria-label="The master has failed. Slave 1 is promoted and becomes the new master, so writes now go to it. It copies its changes to slave 2."><defs><marker id="d-lecture-promote" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-lecture-promote-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker><marker id="d-lecture-promote-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-orange" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge dash c-red" data-ends="- -" d="M153 180C105 172 80 150 77 110"/><path class="edge c-orange" data-ends="w a" d="M240 164V109" marker-end="url(#d-lecture-promote-orange)"/><path class="edge dash" data-ends="- -" d="M313 66H340" marker-end="url(#d-lecture-promote)"/><g class="box db gone" data-id="m"><path d="M11 32a65 12 0 0 1 130 0v60a65 12 0 0 1 -130 0z"/><path class="lid" d="M11 32a65 12 0 0 0 130 0"/><text x="76" y="65.3" font-size="19" text-anchor="middle"><tspan x="76">Master</tspan><tspan x="76" dy="22.8">(failed)</tspan></text></g><g class="box db new" data-id="a"><path d="M170 32a70 12 0 0 1 140 0v60a70 12 0 0 1 -140 0z"/><path class="lid" d="M170 32a70 12 0 0 0 140 0"/><text x="240" y="65.8" font-size="17" text-anchor="middle"><tspan x="240">Slave 1</tspan><tspan x="240" dy="20.4">(new master)</tspan></text></g><g class="box db" data-id="b"><path d="M343 32a63 12 0 0 1 126 0v60a63 12 0 0 1 -126 0z"/><path class="lid" d="M343 32a63 12 0 0 0 126 0"/><text x="406" y="76.7" font-size="19" text-anchor="middle"><tspan x="406">Slave 2</tspan></text></g><g class="box user" data-id="w"><rect x="155" y="165" width="170" height="46" rx="6"/><text x="240" y="194.7" font-size="19" text-anchor="middle"><tspan x="240">People writing</tspan></text></g></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The master that failed</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The slave that takes its place</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A slave that carries on as before</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>People using the site</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-orange" d="M1 9H27"/><path class="head c-orange" d="M24 4L33 9L24 14z"/></svg><span>Writes go to the new master</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red dash" d="M1 9H33"/></svg><span>Writes no longer go here</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge dash" d="M1 9H27"/><path class="head" d="M24 4L33 9L24 14z"/></svg><span>Changes are copied</span></li></ul></div></figure>

In this picture, the master has failed and slave 1 has become the new master. Writes now go to slave 1, and it copies its changes to slave 2.

**What breaks now?** There is still only one master. Between the moment it fails and the moment a slave is promoted, people can read your site but they can't change anything.

### Master-master

[1:16:24](https://www.youtube.com/watch?v=-W9F__D3oY4&t=4584s) To close that gap, you can use **two masters** that copy each other. People can write to either one, and if one of them dies, the other carries on without a pause.

<figure class="sketch"><div><svg class="diagram" data-original="lecture-master-master" viewBox="0 0 480 330" style="max-width:600px" role="group" aria-label="People can write to master 1 or master 2. The two masters copy changes to each other, and each one copies to its own slaves."><defs><marker id="d-lecture-master-master" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-lecture-master-master-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-orange" d="M0 0L10 5L0 10z"/></marker><marker id="d-lecture-master-master-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-orange" data-ends="- -" d="M170 54C140 65 108 75 105 97" marker-end="url(#d-lecture-master-master-orange)"/><path class="edge c-orange" data-ends="- -" d="M310 54C340 65 372 75 375 97" marker-end="url(#d-lecture-master-master-orange)"/><path class="edge c-green" data-ends="- -" d="M172 130H305" marker-end="url(#d-lecture-master-master-green)"/><path class="edge c-green" data-ends="- -" d="M308 156H175" marker-end="url(#d-lecture-master-master-green)"/><path class="edge dash" data-ends="m1 a" d="M105 181V234" marker-end="url(#d-lecture-master-master)"/><path class="edge dash" data-ends="m2 b" d="M375 181V234" marker-end="url(#d-lecture-master-master)"/><g class="box user" data-id="w"><rect x="155" y="7" width="170" height="46" rx="6"/><text x="240" y="36.6" font-size="19" text-anchor="middle"><tspan x="240">People writing</tspan></text></g><g class="box db new" data-id="m1"><path d="M40 112a65 12 0 0 1 130 0v56a65 12 0 0 1 -130 0z"/><path class="lid" d="M40 112a65 12 0 0 0 130 0"/><text x="105" y="154.7" font-size="19" text-anchor="middle"><tspan x="105">Master 1</tspan></text></g><g class="box db new" data-id="m2"><path d="M310 112a65 12 0 0 1 130 0v56a65 12 0 0 1 -130 0z"/><path class="lid" d="M310 112a65 12 0 0 0 130 0"/><text x="375" y="154.7" font-size="19" text-anchor="middle"><tspan x="375">Master 2</tspan></text></g><g class="box db" data-id="a"><path d="M55 259a60 12 0 0 1 120 0v52a60 12 0 0 1 -120 0z"/><path d="M50 254a60 12 0 0 1 120 0v52a60 12 0 0 1 -120 0z"/><path d="M45 249a60 12 0 0 1 120 0v52a60 12 0 0 1 -120 0z"/><path class="lid" d="M45 249a60 12 0 0 0 120 0"/><text x="105" y="289.6" font-size="19" text-anchor="middle"><tspan x="105">Slaves</tspan></text></g><g class="box db" data-id="b"><path d="M325 259a60 12 0 0 1 120 0v52a60 12 0 0 1 -120 0z"/><path d="M320 254a60 12 0 0 1 120 0v52a60 12 0 0 1 -120 0z"/><path d="M315 249a60 12 0 0 1 120 0v52a60 12 0 0 1 -120 0z"/><path class="lid" d="M315 249a60 12 0 0 0 120 0"/><text x="375" y="289.6" font-size="19" text-anchor="middle"><tspan x="375">Slaves</tspan></text></g></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>People using the site</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A master, which accepts changes</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Slaves, which hold copies</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-orange" d="M1 9H27"/><path class="head c-orange" d="M24 4L33 9L24 14z"/></svg><span>Writing</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>The masters copy each other</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge dash" d="M1 9H27"/><path class="head" d="M24 4L33 9L24 14z"/></svg><span>Changes are copied to the slaves</span></li></ul></div></figure>

The green arrows between the masters show that every change made on one is repeated on the other. The guide explains both designs under [database replication](/system-design-interactive/database/#master-slave-replication).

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

The guide covers this idea as [federation](/system-design-interactive/database/#federation) and [sharding](/system-design-interactive/database/#sharding).

## Putting it all together

[1:24:55](https://www.youtube.com/watch?v=-W9F__D3oY4&t=5095s) The lecture ends by building the whole network on the board and fixing one weakness at a time. Try to follow each step in the picture below.

1. The site starts with **two web servers**, because one isn't enough.
2. A **load balancer with a cookie** is placed in front of them, so that Alice always returns to the same web server.
3. The **database moves off the web servers**. If it stayed there, Alice's profile would exist only on the server she happened to use.
4. The single database becomes **two masters** that copy each other.
5. A second **load balancer is placed in front of the databases**, so that the code doesn't need to know how many databases there are.
6. Every load balancer becomes a **pair**, so that one of them can fail.
7. Finally, there are **two network switches**, and every server is plugged into both of them.

<figure class="sketch"><div><svg class="diagram" data-original="lecture-final" viewBox="0 0 480 524" style="max-width:600px" role="group" aria-label="Inside the data center, a pair of load balancers passes web traffic to web server 1 and web server 2. Both web servers use a pair of database load balancers, which connect to master 1 and master 2. The masters copy each other."><defs><marker id="d-lecture-final" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-lecture-final-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-lecture-final-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-orange" d="M0 0L10 5L0 10z"/></marker><marker id="d-lecture-final-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><rect class="group" x="8" y="76" width="464" height="440" rx="8"/><text class="small" x="20" y="98" font-size="18">Data center</text><path class="edge c-blue" data-ends="i lb" d="M240 52V126" marker-end="url(#d-lecture-final-blue)"/><path class="edge c-blue" data-ends="lb w1" d="M195 185C195 207 110 207 110 229" marker-end="url(#d-lecture-final-blue)"/><path class="edge c-blue" data-ends="lb w2" d="M285 185C285 207 370 207 370 229" marker-end="url(#d-lecture-final-blue)"/><path class="edge c-orange" data-ends="w1 dl" d="M110 285C110 309.5 195 309.5 195 334" marker-end="url(#d-lecture-final-orange)"/><path class="edge c-orange" data-ends="w2 dl" d="M370 285C370 309.5 285 309.5 285 334" marker-end="url(#d-lecture-final-orange)"/><path class="edge c-orange" data-ends="dl d1" d="M195 393C195 409 110 409 110 425" marker-end="url(#d-lecture-final-orange)"/><path class="edge c-orange" data-ends="dl d2" d="M285 393C285 409 370 409 370 425" marker-end="url(#d-lecture-final-orange)"/><path class="edge c-green" data-ends="- -" d="M178 456H301" marker-end="url(#d-lecture-final-green)"/><path class="edge c-green" data-ends="- -" d="M302 480H179" marker-end="url(#d-lecture-final-green)"/><g class="box user" data-id="i"><rect x="175" y="5" width="130" height="46" rx="6"/><text x="240" y="34.6" font-size="19" text-anchor="middle"><tspan x="240">Internet</tspan></text></g><a class="box net" data-id="lb" href="/system-design-interactive/load-balancer/"><rect x="140" y="134" width="210" height="50" rx="6"/><rect x="135" y="129" width="210" height="50" rx="6"/><text x="240" y="160.7" font-size="19" text-anchor="middle"><tspan x="240">Load balancers (2)</tspan></text></a><g class="box app" data-id="w1"><rect x="35" y="232" width="150" height="52" rx="6"/><text x="110" y="264.6" font-size="19" text-anchor="middle"><tspan x="110">Web server 1</tspan></text></g><g class="box app" data-id="w2"><rect x="295" y="232" width="150" height="52" rx="6"/><text x="370" y="264.6" font-size="19" text-anchor="middle"><tspan x="370">Web server 2</tspan></text></g><a class="box net" data-id="dl" href="/system-design-interactive/load-balancer/"><rect x="140" y="342" width="210" height="50" rx="6"/><rect x="135" y="337" width="210" height="50" rx="6"/><text x="240" y="368.6" font-size="19" text-anchor="middle"><tspan x="240">Load balancers (2)</tspan></text></a><g class="box db" data-id="d1"><path d="M45 440a65 12 0 0 1 130 0v52a65 12 0 0 1 -130 0z"/><path class="lid" d="M45 440a65 12 0 0 0 130 0"/><text x="110" y="480.6" font-size="19" text-anchor="middle"><tspan x="110">Master 1</tspan></text></g><g class="box db" data-id="d2"><path d="M305 440a65 12 0 0 1 130 0v52a65 12 0 0 1 -130 0z"/><path class="lid" d="M305 440a65 12 0 0 0 130 0"/><text x="370" y="480.6" font-size="19" text-anchor="middle"><tspan x="370">Master 2</tspan></text></g><text x="254" y="99.3" font-size="15" class="small"><tspan x="254">Ports 80 and 443</tspan></text><text x="62" y="211.3" font-size="15" class="small"><tspan x="62">Port 80</tspan></text><text x="40" y="319.3" font-size="15" class="small"><tspan x="40">Port 3306</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Visitors from the internet</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A pair of load balancers, so that one can fail</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A web server</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A database that accepts changes</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Web traffic</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-orange" d="M1 9H27"/><path class="head c-orange" d="M24 4L33 9L24 14z"/></svg><span>Database traffic</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>The masters copy each other</span></li></ul></div></figure>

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
