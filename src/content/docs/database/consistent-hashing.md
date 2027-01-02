---
title: "Consistent hashing: notes"
prev: {"link":"/system-design-interactive/database/","label":"Database"}
next: {"link":"/system-design-interactive/cache/","label":"Cache"}
---

These notes follow Mathias Meyer's article [The simple magic of consistent hashing](http://www.paperplanes.de/2011/12/9/the-magic-of-consistent-hashing.html) (2011), rewritten in plain words. His article skips how it works and goes straight to why it's useful, so the first three sections here are ours.

**The idea in one line:** when you add or remove a server, only a small part of the data should move.

## The problem

You have too much data for one server, so you spread it over four. For each key, such as `user:42`, you need to know which server has it.

**The simple way** is to turn the key into a number, divide by the number of servers, and use the remainder. Turning a key into a number is called **hashing**. The same key always gives the same number.

```text
server = hash(key) % number_of_servers
```

It works well, until you add a server:

| Hash of the key | 4 servers | 5 servers | Must it move? |
|---|---|---|---|
| 20 | 0 | 0 | No |
| 21 | 1 | 1 | No |
| 22 | 2 | 2 | No |
| 23 | 3 | 3 | No |
| 24 | 0 | 4 | **Yes** |
| 25 | 1 | 0 | **Yes** |
| 26 | 2 | 1 | **Yes** |
| 27 | 3 | 2 | **Yes** |
| 28 to 39 | | | **Yes, all of them** |

Out of every 20 keys, 16 move. That's **80%** of your data, just to add one server. If it's a cache, 80% of requests suddenly miss, and they all hit your database at once.

## The ring

Consistent hashing fixes this. Picture all possible hash numbers in a circle, like a clock.

1. Hash each **server's name** to give it a place on the circle.
2. Hash each **key** to give it a place too.
3. From the key, go **clockwise**. The first server you meet has the data.

<svg class="diagram" data-original="ring-before" viewBox="0 0 480 350" style="max-width:520px" role="group" aria-label="A circle with servers A, B and C. Going clockwise, key 1 meets server B, key 2 meets server C and key 3 meets server A."><defs><marker id="d-ring-before" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="- -" d="M280 58A128 128 0 0 1 296 65"/><path class="edge" data-ends="- -" d="M355 124A128 128 0 0 1 357 232" marker-end="url(#d-ring-before)"/><path class="edge" data-ends="- -" d="M304 291A128 128 0 0 1 271 304"/><path class="edge" data-ends="- -" d="M188 297A128 128 0 0 1 158 278" marker-end="url(#d-ring-before)"/><path class="edge" data-ends="- -" d="M116 211A128 128 0 0 1 114 156"/><path class="edge" data-ends="- -" d="M156 83A128 128 0 0 1 200 58" marker-end="url(#d-ring-before)"/><g class="box app" data-id="a"><rect x="211" y="29" width="58" height="46" rx="6"/><text x="240" y="58.6" font-size="19" text-anchor="middle"><tspan x="240">A</tspan></text></g><g class="box cache" data-id="k1"><rect x="294" y="71" width="74" height="36" rx="6"/><text x="331" y="95.7" font-size="19" text-anchor="middle"><tspan x="331">Key 1</tspan></text></g><g class="box app" data-id="b"><rect x="306" y="243" width="58" height="46" rx="6"/><text x="335" y="272.6" font-size="19" text-anchor="middle"><tspan x="335">B</tspan></text></g><g class="box cache" data-id="k2"><rect x="192" y="290" width="74" height="36" rx="6"/><text x="229" y="314.6" font-size="19" text-anchor="middle"><tspan x="229">Key 2</tspan></text></g><g class="box app" data-id="c"><rect x="102" y="225" width="58" height="46" rx="6"/><text x="131" y="254.7" font-size="19" text-anchor="middle"><tspan x="131">C</tspan></text></g><g class="box cache" data-id="k3"><rect x="92" y="98" width="74" height="36" rx="6"/><text x="129" y="122.7" font-size="19" text-anchor="middle"><tspan x="129">Key 3</tspan></text></g><text x="183" y="178.3" font-size="15" class="small"><tspan x="183">Go clockwise to</tspan><tspan x="183" dy="18.0">the next server</tspan></text></svg>

Here, key 1 belongs to B, key 2 to C, and key 3 to A.

### Add a server

Now server D joins, between key 1 and B:

<svg class="diagram" data-original="ring-after" viewBox="0 0 480 350" style="max-width:520px" role="group" aria-label="The same circle with a new server D between key 1 and server B. Key 1 now meets server D. Key 2 still meets C and key 3 still meets A."><defs><marker id="d-ring-after" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="- -" d="M280 58A128 128 0 0 1 296 65"/><path class="edge" data-ends="- -" d="M355 124A128 128 0 0 1 362 140" marker-end="url(#d-ring-after)"/><path class="edge" data-ends="- -" d="M362 220A128 128 0 0 1 357 232"/><path class="edge" data-ends="- -" d="M304 291A128 128 0 0 1 271 304"/><path class="edge" data-ends="- -" d="M188 297A128 128 0 0 1 158 278" marker-end="url(#d-ring-after)"/><path class="edge" data-ends="- -" d="M116 211A128 128 0 0 1 114 156"/><path class="edge" data-ends="- -" d="M156 83A128 128 0 0 1 200 58" marker-end="url(#d-ring-after)"/><g class="box app" data-id="a"><rect x="211" y="29" width="58" height="46" rx="6"/><text x="240" y="58.6" font-size="19" text-anchor="middle"><tspan x="240">A</tspan></text></g><g class="box cache" data-id="k1"><rect x="294" y="71" width="74" height="36" rx="6"/><text x="331" y="95.7" font-size="19" text-anchor="middle"><tspan x="331">Key 1</tspan></text></g><g class="box user" data-id="d"><rect x="339" y="157" width="58" height="46" rx="6"/><text x="368" y="186.7" font-size="19" text-anchor="middle"><tspan x="368">D</tspan></text></g><g class="box app" data-id="b"><rect x="306" y="243" width="58" height="46" rx="6"/><text x="335" y="272.6" font-size="19" text-anchor="middle"><tspan x="335">B</tspan></text></g><g class="box cache" data-id="k2"><rect x="192" y="290" width="74" height="36" rx="6"/><text x="229" y="314.6" font-size="19" text-anchor="middle"><tspan x="229">Key 2</tspan></text></g><g class="box app" data-id="c"><rect x="102" y="225" width="58" height="46" rx="6"/><text x="131" y="254.7" font-size="19" text-anchor="middle"><tspan x="131">C</tspan></text></g><g class="box cache" data-id="k3"><rect x="92" y="98" width="74" height="36" rx="6"/><text x="129" y="122.7" font-size="19" text-anchor="middle"><tspan x="129">Key 3</tspan></text></g><text x="200" y="178.3" font-size="15" class="small"><tspan x="200">Only key 1</tspan><tspan x="200" dy="18.0">has moved</tspan></text></svg>

Key 1 now meets D first, so it moves from B to D. **Keys 2 and 3 don't move.** D takes data only from the next server on the circle.

If a server fails, the same thing happens in reverse. Its keys go to the next server, and nothing else moves.

### The result

We tried it with 100,000 keys, going from 4 servers to 5 (using the "many places" trick in the next section):

| Way | Keys that moved |
|---|---|
| Remainder (`%`) | **80%** |
| Consistent hashing | **20%** |

One new server out of five should hold about a fifth of the data. So 20% is what you'd expect, with nothing wasted.

## Making the shares fair

There's one problem. Servers land on the circle by chance, so the gaps between them aren't equal. One server may get far more keys than another.

**Two ways to fix it:**

**1. Give each server many places on the circle.** These are called **virtual nodes**. With many small pieces, the sizes even out. This is how our 100,000 keys were shared by 4 servers:

| Places for each server | Smallest share | Largest share |
|---|---|---|
| 1 | 15% | 36% |
| 100 | 23% | 29% |
| 1,000 | 24% | 26% |

**2. Cut the circle into equal slices.** This is the one the article describes. He compares it to a pizza: cut it into equal slices once, and let each server take some. The number of slices is fixed at the start, and is much larger than the number of servers.

| | 3 servers | After D joins |
|---|---|---|
| **A** | Slices 1, 4, 7, 10 | 1, 4, 7 |
| **B** | Slices 2, 5, 8, 11 | 2, 5, 8 |
| **C** | Slices 3, 6, 9, 12 | 3, 6, 9 |
| **D** | | 10, 11, 12 |

D takes one slice from each server. You know before you start how much data will move, and the work is shared by everyone.

## Why it's useful

This is the main part of the article.

### Fewer hotspots

Suppose you store data by hour, and one server holds 18:00 to 23:00. Evenings are the busiest time, so that server does all the work while the others rest. That's a **hotspot**.

Hashing mixes the keys up, so 18:00 and 19:00 usually go to different servers.

**What you lose:** the order. "Give me everything from 18:00 to 23:00" now means asking many servers. Some databases, such as HBase, keep the order. They split a range in two when it grows too big, but that takes more coordination.

### Easy copies

To keep data safe, store it on more than one server. On the ring, that's simple: put copies on the next servers around the circle.

With three copies, two servers can fail and you still have the data. You can also share the reading between all three.

No server is special. Each one simply holds some slices.

### Easy growth

Adding or removing a server moves little data, so you can do it often. The article names Memcached, Amazon's Dynamo, Cassandra and Riak as systems that use this idea.

### What it can't fix

It spreads **keys**, not work. If one key is huge, or a famous person's page gets millions of visits, the server with that key is still overloaded. For that, you need extra copies or a [cache](/system-design-interactive/cache/) in front.

## The code

It's shorter than you'd expect. This is the Python we used for the numbers above:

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

The places are kept in order, so `bisect` finds the next one quickly, even with thousands.

## Where you'll use it

| Design | How it helps |
|---|---|
| **A group of cache servers** | Losing one server doesn't empty the whole cache |
| **A [key-value store](/system-design-interactive/design-query-cache/)** | Decides which server holds each key and its copies |
| **[Sharding](/system-design-interactive/database/#sharding) a database** | Less data to move when you add a shard |
| **A chat service** | Sends the same user to the same server each time |

**You may not need it.** If the number of servers never changes, the remainder is simpler and works well. Many managed databases also do this for you.

Redis Cluster uses a close relative: it cuts the keys into 16,384 fixed slots and gives each server some of them, much like the pizza.

*This section isn't from the article.*

## Use this in an interview

> "I'd spread the cache keys with consistent hashing. With a plain remainder, going from 4 to 5 servers would move about 80% of the keys and flood the database. On a ring, only about 20% move. I'd use virtual nodes, so that each server gets a fair share."

## Check yourself

1. Why does `hash(key) % servers` cause trouble when a server fails?
2. You go from 9 servers to 10 with consistent hashing. About how much data moves?
3. In the first ring picture, server C fails. Where does key 2 go? What about keys 1 and 3?
4. What problem do virtual nodes solve?
5. Why is it harder to read a range of dates after hashing?
6. One celebrity's profile overloads a server. Would adding more servers to the ring help?

<details>
<summary>Answers to questions 2, 3 and 6</summary>

**Question 2:** about a tenth, or 10%.

**Question 3:** key 2 goes to A, the next server clockwise. Keys 1 and 3 stay where they are.

**Question 6:** not much. That one key still lives on one server. Cache it, or keep more copies.

</details>
