---
title: "Consistent hashing: notes"
prev: {"link":"/system-design-interactive/database/","label":"Database"}
next: {"link":"/system-design-interactive/cache/","label":"Cache"}
---

Imagine that your website is growing, and you add one more cache server to help with the load. A minute later, your database crashes. You added a server to make things faster, so why did everything fall over?

This page answers that question, and then shows the simple idea that prevents it. It's based on Mathias Meyer's article [The simple magic of consistent hashing](http://www.paperplanes.de/2011/12/9/the-magic-of-consistent-hashing.html) (2011), rewritten in plain words. His article goes straight to why the idea is useful, so we wrote the first three sections ourselves to explain how it works.

## Why adding a server can break everything

Suppose you have too much data for one server, so you spread it over four. Whenever you need the data for a key such as `user:42`, you first have to work out which of the four servers is holding it.

The simplest way is to turn the key into a number, divide that number by the number of servers, and use the remainder. Turning a key into a number is called **hashing**, and the same key always gives the same number. This means that every part of your system can find the right server without asking anyone.

```text
server = hash(key) % number_of_servers
```

This works very well until the day you add a fifth server. The division now uses 5 and not 4, so most of the remainders change. The table below shows where each key lived before, and where the formula looks for it now.

| Hash of the key | Server when there are 4 | Server when there are 5 | Does it have to move? |
|---|---|---|---|
| 20 | 0 | 0 | No |
| 21 | 1 | 1 | No |
| 22 | 2 | 2 | No |
| 23 | 3 | 3 | No |
| 24 | 0 | 4 | **Yes** |
| 25 | 1 | 0 | **Yes** |
| 26 | 2 | 1 | **Yes** |
| 27 | 3 | 2 | **Yes** |

If you continue the table up to 39, every one of the remaining keys has to move as well. In total, 16 out of every 20 keys end up on a different server, which is **80%** of your data.

Now you can see what happened to the website at the start of this page. The cache still held the data, but the formula was looking for most of it on the wrong servers. Around 80% of the requests found nothing in the cache, so they all went to the database at the same moment, and the database couldn't cope.

## How the ring solves it

Consistent hashing starts from a different picture. Instead of dividing by the number of servers, you imagine all the possible hash numbers arranged in a circle, like the numbers on a clock.

1. You hash the name of each server, and the result gives that server a place on the circle.
2. You hash each key in the same way, so every key also gets a place on the circle.
3. To find the server for a key, you start at the key and walk clockwise. The first server you meet is the one that holds the data.

<svg class="diagram" data-original="ring-before" viewBox="0 0 480 350" style="max-width:520px" role="group" aria-label="A circle with servers A, B and C. Going clockwise, key 1 meets server B, key 2 meets server C and key 3 meets server A."><defs><marker id="d-ring-before" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="- -" d="M280 58A128 128 0 0 1 296 65"/><path class="edge" data-ends="- -" d="M355 124A128 128 0 0 1 357 232" marker-end="url(#d-ring-before)"/><path class="edge" data-ends="- -" d="M304 291A128 128 0 0 1 271 304"/><path class="edge" data-ends="- -" d="M188 297A128 128 0 0 1 158 278" marker-end="url(#d-ring-before)"/><path class="edge" data-ends="- -" d="M116 211A128 128 0 0 1 114 156"/><path class="edge" data-ends="- -" d="M156 83A128 128 0 0 1 200 58" marker-end="url(#d-ring-before)"/><g class="box app" data-id="a"><rect x="211" y="29" width="58" height="46" rx="6"/><text x="240" y="58.6" font-size="19" text-anchor="middle"><tspan x="240">A</tspan></text></g><g class="box cache" data-id="k1"><rect x="294" y="71" width="74" height="36" rx="6"/><text x="331" y="95.7" font-size="19" text-anchor="middle"><tspan x="331">Key 1</tspan></text></g><g class="box app" data-id="b"><rect x="306" y="243" width="58" height="46" rx="6"/><text x="335" y="272.6" font-size="19" text-anchor="middle"><tspan x="335">B</tspan></text></g><g class="box cache" data-id="k2"><rect x="192" y="290" width="74" height="36" rx="6"/><text x="229" y="314.6" font-size="19" text-anchor="middle"><tspan x="229">Key 2</tspan></text></g><g class="box app" data-id="c"><rect x="102" y="225" width="58" height="46" rx="6"/><text x="131" y="254.7" font-size="19" text-anchor="middle"><tspan x="131">C</tspan></text></g><g class="box cache" data-id="k3"><rect x="92" y="98" width="74" height="36" rx="6"/><text x="129" y="122.7" font-size="19" text-anchor="middle"><tspan x="129">Key 3</tspan></text></g><text x="183" y="178.3" font-size="15" class="small"><tspan x="183">Go clockwise to</tspan><tspan x="183" dy="18.0">the next server</tspan></text></svg>

In this picture, key 1 walks clockwise and meets server B, so B holds it. In the same way, key 2 belongs to server C, and key 3 belongs to server A.

### What happens when a server joins

Now let's add server D, which happens to land between key 1 and server B.

<svg class="diagram" data-original="ring-after" viewBox="0 0 480 350" style="max-width:520px" role="group" aria-label="The same circle with a new server D between key 1 and server B. Key 1 now meets server D. Key 2 still meets C and key 3 still meets A."><defs><marker id="d-ring-after" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="- -" d="M280 58A128 128 0 0 1 296 65"/><path class="edge" data-ends="- -" d="M355 124A128 128 0 0 1 362 140" marker-end="url(#d-ring-after)"/><path class="edge" data-ends="- -" d="M362 220A128 128 0 0 1 357 232"/><path class="edge" data-ends="- -" d="M304 291A128 128 0 0 1 271 304"/><path class="edge" data-ends="- -" d="M188 297A128 128 0 0 1 158 278" marker-end="url(#d-ring-after)"/><path class="edge" data-ends="- -" d="M116 211A128 128 0 0 1 114 156"/><path class="edge" data-ends="- -" d="M156 83A128 128 0 0 1 200 58" marker-end="url(#d-ring-after)"/><g class="box app" data-id="a"><rect x="211" y="29" width="58" height="46" rx="6"/><text x="240" y="58.6" font-size="19" text-anchor="middle"><tspan x="240">A</tspan></text></g><g class="box cache" data-id="k1"><rect x="294" y="71" width="74" height="36" rx="6"/><text x="331" y="95.7" font-size="19" text-anchor="middle"><tspan x="331">Key 1</tspan></text></g><g class="box user" data-id="d"><rect x="339" y="157" width="58" height="46" rx="6"/><text x="368" y="186.7" font-size="19" text-anchor="middle"><tspan x="368">D</tspan></text></g><g class="box app" data-id="b"><rect x="306" y="243" width="58" height="46" rx="6"/><text x="335" y="272.6" font-size="19" text-anchor="middle"><tspan x="335">B</tspan></text></g><g class="box cache" data-id="k2"><rect x="192" y="290" width="74" height="36" rx="6"/><text x="229" y="314.6" font-size="19" text-anchor="middle"><tspan x="229">Key 2</tspan></text></g><g class="box app" data-id="c"><rect x="102" y="225" width="58" height="46" rx="6"/><text x="131" y="254.7" font-size="19" text-anchor="middle"><tspan x="131">C</tspan></text></g><g class="box cache" data-id="k3"><rect x="92" y="98" width="74" height="36" rx="6"/><text x="129" y="122.7" font-size="19" text-anchor="middle"><tspan x="129">Key 3</tspan></text></g><text x="200" y="178.3" font-size="15" class="small"><tspan x="200">Only key 1</tspan><tspan x="200" dy="18.0">has moved</tspan></text></svg>

When key 1 walks clockwise, it now meets D before it reaches B, so key 1 moves from B to D. **Nothing changes for keys 2 and 3**, because the path in front of them is exactly the same as before. The new server only takes some data from its neighbour, and the rest of the circle doesn't even notice that it arrived.

The same thing happens in reverse when a server fails. The keys it was holding pass to the next server on the circle, and all the other keys stay where they are.

### How much better is it?

We tested both ways with 100,000 keys, growing from 4 servers to 5. We also used the "many places" trick, which the next section explains.

| Method | Share of the keys that had to move |
|---|---|
| Using the remainder | **80%** |
| Using consistent hashing | **20%** |

You can't do much better than 20%. The new server is one of five, so it should end up with about a fifth of the data, and that fifth has to get there somehow. Consistent hashing moves what is needed and leaves everything else alone.

## Giving every server a fair share

The ring has one weakness. Each server lands on the circle by chance, so the gaps between the servers aren't equal. A server takes all the keys in the gap just before it, so a server with a large gap receives far more keys than a server with a small one, and it has to work much harder. There are two common ways to fix this.

**The first way is to give each server many places on the circle.** These extra places are called **virtual nodes**. When a server has a hundred small pieces of the circle instead of one big piece, its large and small gaps balance each other out. You can see the effect in our test, where 4 servers shared 100,000 keys. A perfectly fair share would be 25% each.

| Places given to each server | The least busy server held | The busiest server held |
|---|---|---|
| 1 | 15% of the keys | 36% of the keys |
| 100 | 23% of the keys | 29% of the keys |
| 1,000 | 24% of the keys | 26% of the keys |

**The second way is to cut the circle into equal slices**, and this is the one the article describes. Meyer compares it to a pizza. You cut the pizza into equal slices once, at the very beginning, and then you share the slices among the servers. The number of slices never changes, and there are always many more slices than servers.

| Server | Slices when there are 3 servers | Slices after server D joins |
|---|---|---|
| **A** | 1, 4, 7 and 10 | 1, 4 and 7 |
| **B** | 2, 5, 8 and 11 | 2, 5 and 8 |
| **C** | 3, 6, 9 and 12 | 3, 6 and 9 |
| **D** | It hasn't joined yet | 10, 11 and 12 |

When server D joins, each of the other servers hands over one slice. Because all the slices are about the same size, you know in advance how much data is going to move, and the work of moving it is shared between all the servers.

## Why this idea is so useful

This is the main part of Meyer's article. He shows that once your data is arranged on a ring, several other problems become easier too.

### Busy periods are shared between servers

Suppose you store your data by the hour, and one server holds everything from 18:00 to 23:00. The evening is the busiest time for most websites, so that one server does nearly all the work while the others have almost nothing to do. An overloaded server like this is called a **hotspot**.

Hashing helps because it mixes the keys up. The data for 18:00 and the data for 19:00 will usually land on different servers, so the evening rush is spread across all of them.

You do give something up in return, which is the order of your data. If you ask for everything between 18:00 and 23:00, you now have to collect it from many servers. Some databases, such as HBase, choose to keep the order. They store ranges of keys together and split a range in two when it grows too large, but the servers then have to coordinate with each other, and that is difficult to get right.

### Keeping copies becomes simple

Servers fail, so important data should be stored on more than one of them. The ring gives you an easy rule for this, because you can keep the extra copies on the next servers around the circle.

With three copies, you can lose two servers and still have your data. The copies are useful on normal days as well, because all three servers can answer requests for the same data. There is also no special "master" server that everything depends on, since every server simply looks after its own set of slices.

### Growing is no longer a big event

When adding a server moves only a little data, you can do it whenever you need to. You can also remove servers when things are quiet. The article mentions Memcached, Amazon's Dynamo, Cassandra and Riak as systems that use this idea in one form or another.

### There is one thing it can't fix

Consistent hashing spreads your **keys** evenly, but it can't spread the **work** evenly when one key is far more popular than the rest. If a famous person's profile gets millions of visits, all of those visits still go to the one server that holds that key. In that case, you need extra copies of that profile, or a [cache](/system-design-interactive/cache/) in front of it.

## What it looks like in code

The whole idea fits in a few lines. This is the Python code that produced the numbers on this page.

```python
import bisect, hashlib

def h(text):
    return int(hashlib.md5(text.encode()).hexdigest(), 16)

class Ring:
    def __init__(self, servers, points=100):
        self.ring = sorted((h(f"{s}-{i}"), s)
                           for s in servers for i in range(points))
        self.spots = [spot for spot, _ in self.ring]

    def find(self, key):
        i = bisect.bisect(self.spots, h(key)) % len(self.ring)
        return self.ring[i][1]

ring = Ring(["A", "B", "C", "D"])
print(ring.find("user:42"))  # C
```

The places on the circle are kept in sorted order, so `bisect` can jump to the next server quickly, even when there are thousands of places.

## Where you will use it

This section is ours and isn't from the article. Consistent hashing appears in many system design questions, and these are the most common ones.

- **A group of cache servers.** If one server fails, you lose only the part of the cache that it was holding, and your database stays safe.
- **A [key-value store](/system-design-interactive/design-query-cache/).** The ring decides which server holds each key, and also where its copies are kept.
- **[Sharding](/system-design-interactive/database/#sharding) a database.** When you add a new shard, you only have to move a small part of the data.
- **A chat service.** The same user is always sent to the same server, so that server can keep the user's connection open.

You don't always need it, though. If your number of servers never changes, the remainder method is simpler and works perfectly well. Many managed databases also take care of this for you. Redis Cluster uses a close relative of the idea: it divides the keys into 16,384 fixed slots and gives some to each server, much like the slices of pizza.

## How to say it in an interview

An interviewer wants to hear the problem before the solution, so explain what would go wrong first. You could say something like this:

> "I'd spread the cache keys with consistent hashing. If we used a plain remainder, going from 4 to 5 servers would move about 80% of the keys, and all those cache misses would flood the database. With a ring, only about 20% of the keys move. I'd also use virtual nodes, so that each server gets a fair share."

## Check yourself

Try to answer these in your own words before you open the answers.

1. Why does the remainder method cause trouble when a server fails?
2. You grow from 9 servers to 10 with consistent hashing. About how much of the data moves?
3. Look at the first ring picture, and imagine that server C fails. Where does key 2 go, and what happens to keys 1 and 3?
4. What problem do virtual nodes solve?
5. Why is it harder to read a range of dates after the keys have been hashed?
6. One celebrity's profile is overloading a server. Would it help to add more servers to the ring?

<details>
<summary>Show the answers</summary>

**Question 1:** The number of servers changes, so most of the remainders change too. The formula then looks for most of the keys on the wrong servers.

**Question 2:** About a tenth of the data moves, because the new server is one of ten.

**Question 3:** Key 2 goes to server A, which is the next server clockwise. Keys 1 and 3 stay where they are.

**Question 4:** They make the shares fairer. Without them, a server can get far more keys than the others just by chance.

**Question 5:** Hashing mixes up the order of the keys, so the dates you want are spread over many servers.

**Question 6:** It wouldn't help much, because that one profile still lives on one server. You should cache the profile or keep more copies of it.

</details>
