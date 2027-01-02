---
title: "Cache eviction policy"
---

<p class="source">This explanation is in our own words. It's based on the <a href="https://redis.io/docs/latest/develop/reference/eviction/">Redis documentation</a>, the documentation of <a href="https://github.com/ben-manes/caffeine/wiki/Efficiency">Caffeine</a>, and articles by <a href="https://learn.microsoft.com/en-us/azure/architecture/best-practices/caching">Microsoft</a> and <a href="https://aws.amazon.com/caching/best-practices/">AWS</a>. The news website and its numbers are our own example.</p>

A news website keeps its most important articles in a [cache](/system-design-interactive/cache/), so that they load quickly. To keep the example small, the cache has room for only three articles: Weather, Sports and a Recipe.

At 10 o'clock, the election results come in, and everybody wants to read them. They should go into the cache, but it's full. Which of the three articles has to leave?

<figure class="sketch"><div><svg class="diagram" data-original="evict-full" viewBox="0 0 480 196" style="max-width:600px" role="group" aria-label="The cache has three places, and all of them are taken: Weather, Sports and Recipe. The new article, Election, wants to come in, so one of the three has to leave. The database keeps all the articles."><defs><marker id="d-evict-full" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-evict-full-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-evict-full-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-green" data-ends="- -" d="M112 48H172" marker-end="url(#d-evict-full-green)"/><path class="edge dash c-red" data-ends="- -" d="M320 73V121" marker-end="url(#d-evict-full-red)"/><g class="box new" data-id="n"><rect x="14" y="25" width="96" height="46" rx="6"/><text x="62" y="54.0" font-size="17" text-anchor="middle"><tspan x="62">Election</tspan></text></g><g class="box cache" data-id="a"><rect x="176" y="25" width="92" height="46" rx="6"/><text x="222" y="54.0" font-size="17" text-anchor="middle"><tspan x="222">Weather</tspan></text></g><g class="box cache" data-id="b"><rect x="274" y="25" width="92" height="46" rx="6"/><text x="320" y="54.0" font-size="17" text-anchor="middle"><tspan x="320">Sports</tspan></text></g><g class="box cache" data-id="c"><rect x="372" y="25" width="92" height="46" rx="6"/><text x="418" y="54.0" font-size="17" text-anchor="middle"><tspan x="418">Recipe</tspan></text></g><g class="box db" data-id="d"><path d="M210 137a110 12 0 0 1 220 0v34a110 12 0 0 1 -220 0z"/><path class="lid" d="M210 137a110 12 0 0 0 220 0"/><text x="320" y="167.9" font-size="17" text-anchor="middle"><tspan x="320">Database: all articles</tspan></text></g><text x="334" y="107.3" font-size="15" class="small"><tspan x="334">Who has to leave?</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The new article</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The cache: it is full</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Nothing is lost here</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Wants to come in</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red dash" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>Only the copy leaves</span></li></ul></div></figure>

The rule that decides this is called the **cache eviction policy**. To evict means to throw something out. Nothing is lost for good, because the database still has every article. But if you remove an article that many people want, the next reader has to wait for the database again.

## Where it is used

- **Cache servers** such as Redis and Memcached, which hold data for many servers.
- **Caches inside a program**, for example in a Java application.
- **Content delivery networks (CDNs)**, which keep pictures and videos close to the users.
- **Databases and operating systems**, which keep the data they need most in memory.

## Three rules, three different answers

Let's look at the three articles at 10 o'clock:

| Article | Added at | Last read at | Times read |
|---|---|---|---|
| **Weather** | 8:00 | 9:50 | 40 |
| **Sports** | 8:30 | 9:10 | 90 |
| **Recipe** | 9:00 | 9:40 | 3 |

The best choice would be the article that nobody will need for the longest time. But no computer knows the future, so every rule makes a guess from the past. The three best-known rules look at three different columns of this table, and each one removes a different article.

<figure class="sketch"><div><svg class="diagram" data-original="evict-rules" viewBox="0 0 480 196" style="max-width:600px" role="group" aria-label="Each rule removes a different article. FIFO removes Weather, which was added first. LRU removes Sports, which nobody has read for the longest time. LFU removes Recipe, which was read least often."><defs><marker id="d-evict-rules" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><g class="box gone" data-id="Weather36"><rect x="164" y="16" width="92" height="40" rx="6"/><text x="210" y="42.0" font-size="17" text-anchor="middle"><tspan x="210">Weather</tspan></text></g><g class="box cache" data-id="Sports36"><rect x="268" y="16" width="92" height="40" rx="6"/><text x="314" y="42.0" font-size="17" text-anchor="middle"><tspan x="314">Sports</tspan></text></g><g class="box cache" data-id="Recipe36"><rect x="372" y="16" width="92" height="40" rx="6"/><text x="418" y="42.0" font-size="17" text-anchor="middle"><tspan x="418">Recipe</tspan></text></g><g class="box cache" data-id="Weather98"><rect x="164" y="78" width="92" height="40" rx="6"/><text x="210" y="104.0" font-size="17" text-anchor="middle"><tspan x="210">Weather</tspan></text></g><g class="box gone" data-id="Sports98"><rect x="268" y="78" width="92" height="40" rx="6"/><text x="314" y="104.0" font-size="17" text-anchor="middle"><tspan x="314">Sports</tspan></text></g><g class="box cache" data-id="Recipe98"><rect x="372" y="78" width="92" height="40" rx="6"/><text x="418" y="104.0" font-size="17" text-anchor="middle"><tspan x="418">Recipe</tspan></text></g><g class="box cache" data-id="Weather160"><rect x="164" y="140" width="92" height="40" rx="6"/><text x="210" y="165.9" font-size="17" text-anchor="middle"><tspan x="210">Weather</tspan></text></g><g class="box cache" data-id="Sports160"><rect x="268" y="140" width="92" height="40" rx="6"/><text x="314" y="165.9" font-size="17" text-anchor="middle"><tspan x="314">Sports</tspan></text></g><g class="box gone" data-id="Recipe160"><rect x="372" y="140" width="92" height="40" rx="6"/><text x="418" y="165.9" font-size="17" text-anchor="middle"><tspan x="418">Recipe</tspan></text></g><text x="12" y="31.3" font-size="15" class="small"><tspan x="12">FIFO: added</tspan></text><text x="12" y="53.3" font-size="15" class="small"><tspan x="12">first</tspan></text><text x="12" y="93.3" font-size="15" class="small"><tspan x="12">LRU: unread</tspan></text><text x="12" y="115.3" font-size="15" class="small"><tspan x="12">the longest</tspan></text><text x="12" y="155.3" font-size="15" class="small"><tspan x="12">LFU: read</tspan></text><text x="12" y="177.3" font-size="15" class="small"><tspan x="12">least often</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Stays in the cache</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Has to leave</span></li></ul></div></figure>

### FIFO: the oldest one leaves

FIFO means **first in, first out**. Weather was added first, so it leaves first. The rule is very simple and fast, because the cache only has to remember the order in which the articles arrived. But it doesn't care that Weather was read only 10 minutes ago.

### LRU: the one that nobody has read for the longest time leaves

LRU means **least recently used**. Sports was last read at 9:10, which is longer ago than the others, so it leaves. The idea is that something you needed a moment ago will probably be needed again soon. This is often true, and so LRU is the most common rule.

You can see how it works inside, with pictures and Java code, in our notes on the [LRU cache](/system-design-interactive/design-lru-cache/lru-cache-explained/).

### LFU: the one that was read least often leaves

LFU means **least frequently used**. The Recipe was read only 3 times, so it leaves. This rule protects articles that are popular all the time.

Its weak point is old fame. Sports has 90 readers from this morning. If nobody reads it in the afternoon, the high number still protects it. Good versions of LFU therefore let the numbers become smaller over time. Redis does this, for example.

## Two simple rules

- **Random:** the cache removes any article. This sounds careless, but it costs almost nothing, and it works well when all the articles are read about equally often.
- **No eviction:** the cache removes nothing and refuses new data with an error. This is useful when the data must not disappear.

## Where LRU goes wrong

LRU has one well-known problem. Suppose that a program goes through the whole archive at night and reads every old article once. Each of them enters the cache as the "most recently used" one and pushes out the articles that people really read. In the morning, the cache is full of articles that nobody wants.

<figure class="sketch"><div><svg class="diagram" data-original="evict-scan" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="Before the night, the cache holds Election, Weather, Sports and Traffic, which many people read. A program reads four old articles once. With LRU, the old articles push out all the popular ones."><defs><marker id="d-evict-scan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-evict-scan-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-red" data-ends="- -" d="M312 72V140" marker-end="url(#d-evict-scan-red)"/><g class="box cache" data-id="p0"><rect x="148" y="24" width="76" height="44" rx="6"/><text x="186" y="51.3" font-size="15" text-anchor="middle"><tspan x="186">Election</tspan></text></g><g class="box cache" data-id="p1"><rect x="232" y="24" width="76" height="44" rx="6"/><text x="270" y="51.3" font-size="15" text-anchor="middle"><tspan x="270">Weather</tspan></text></g><g class="box cache" data-id="p2"><rect x="316" y="24" width="76" height="44" rx="6"/><text x="354" y="51.3" font-size="15" text-anchor="middle"><tspan x="354">Sports</tspan></text></g><g class="box cache" data-id="p3"><rect x="400" y="24" width="76" height="44" rx="6"/><text x="438" y="51.3" font-size="15" text-anchor="middle"><tspan x="438">Traffic</tspan></text></g><g class="box gone" data-id="o0"><rect x="148" y="144" width="76" height="44" rx="6"/><text x="186" y="171.3" font-size="15" text-anchor="middle"><tspan x="186">Old 1</tspan></text></g><g class="box gone" data-id="o1"><rect x="232" y="144" width="76" height="44" rx="6"/><text x="270" y="171.3" font-size="15" text-anchor="middle"><tspan x="270">Old 2</tspan></text></g><g class="box gone" data-id="o2"><rect x="316" y="144" width="76" height="44" rx="6"/><text x="354" y="171.3" font-size="15" text-anchor="middle"><tspan x="354">Old 3</tspan></text></g><g class="box gone" data-id="o3"><rect x="400" y="144" width="76" height="44" rx="6"/><text x="438" y="171.3" font-size="15" text-anchor="middle"><tspan x="438">Old 4</tspan></text></g><text x="12" y="53.3" font-size="15" class="small"><tspan x="12">In the evening</tspan></text><text x="12" y="173.3" font-size="15" class="small"><tspan x="12">In the morning</tspan></text><text x="150" y="99.3" font-size="15" class="small"><tspan x="150">At night, a program</tspan></text><text x="150" y="121.3" font-size="15" class="small"><tspan x="150">reads the archive</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Popular: many people read them</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Read once and never again</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>LRU replaces everything</span></li></ul></div></figure>

This is called a **scan**. Newer rules solve it by combining both ideas. Caffeine, a popular cache for Java, first gives every new article a small waiting area. An article only moves on to the main area if it's likely to be read more often than the one it would replace.

## Leaving because the time is up

There is a second way out of a cache, and people often mix the two up.

- **Eviction** happens because there is **no space**.
- **Expiration** happens because the **time is up**. You give an entry a time to live, or **TTL**, such as 5 minutes. After that it's removed, even if the cache is half empty.

<figure class="sketch"><div><svg class="diagram" data-original="evict-ttl" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="There are two ways out of the cache. An entry is evicted because there is no space for a new one. An entry expires because its time is up, even if there is enough space."><defs><marker id="d-evict-ttl" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-evict-ttl-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker><marker id="d-evict-ttl-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-orange" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-red" data-ends="- -" d="M132 94C200 84 240 54 327 50" marker-end="url(#d-evict-ttl-red)"/><path class="edge c-orange" data-ends="- -" d="M132 118C200 128 240 158 327 162" marker-end="url(#d-evict-ttl-orange)"/><g class="box cache" data-id="c"><rect x="18" y="71" width="112" height="70" rx="6"/><text x="74" y="112.3" font-size="18" text-anchor="middle"><tspan x="74">Cache</tspan></text></g><g class="box gone" data-id="e"><rect x="330" y="20" width="132" height="60" rx="6"/><text x="396" y="45.8" font-size="17" text-anchor="middle"><tspan x="396">Evicted</tspan><tspan x="396" dy="20.4">no space</tspan></text></g><g class="box user" data-id="x"><rect x="330" y="132" width="132" height="60" rx="6"/><text x="396" y="157.8" font-size="17" text-anchor="middle"><tspan x="396">Expired</tspan><tspan x="396" dy="20.4">time is up</tspan></text></g><text x="176" y="51.3" font-size="15" class="small"><tspan x="176">Keeps it small</tspan></text><text x="176" y="175.3" font-size="15" class="small"><tspan x="176">Keeps it fresh</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Holds the copies</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A new entry needs the place</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>For example, after 5 minutes</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>The policy chooses it</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-orange" d="M1 9H27"/><path class="head c-orange" d="M24 4L33 9L24 14z"/></svg><span>The clock decides</span></li></ul></div></figure>

They solve different problems. Eviction keeps the cache small, and expiration keeps the data fresh. Most systems use both together.

Be careful when you save many entries at the same moment with the same TTL. They all expire together, and then all the requests reach the database at once. Add a few random seconds to each TTL to avoid this. We explain this problem and other solutions in [Cache stampede](/system-design-interactive/more-topics/cache-stampede/).

## Which one should you choose?

| Rule | What leaves? | Good for | Be careful when |
|---|---|---|---|
| **LRU** | Not read for the longest time | Most systems, a good first choice | A program reads everything once |
| **LFU** | Read least often | The same things stay popular for a long time | Popularity changes quickly |
| **FIFO** | Added first | Very simple caches | Old entries are still popular |
| **Random** | Any entry | Everything is read about equally often | A few entries are much more popular |
| **No eviction** | Nothing | Data that must not disappear | Memory can run out |

## How do you know that it works?

Measure the **hit rate**. It tells you how many of the requests were answered by the cache. If 900 of 1,000 requests find their article there, the hit rate is 90%.

A small improvement can matter a lot. At 90%, the database gets 100 of the 1,000 requests. At 95%, it gets only 50, which is half the work. If the hit rate is low, try another rule or give the cache more memory.

## Disadvantage(s): cache eviction policy

- Every rule is a guess, and none of them is the best for all systems.
- The better rules need more memory and more work, because they must remember when or how often each entry was read.
- A rule can't help if the cache is much too small. Entries then leave before anybody reads them again.
- Many caches treat every entry the same. An answer that took 10 seconds to calculate can be removed before one that took a millisecond.
- You have to set a memory limit yourself. Redis, for example, has no limit by default on a normal 64-bit computer, so it never evicts anything and can use up all the memory.

## In an interview

As soon as you say "cache", the interviewer may ask, "What happens when it's full?" You could answer like this:

> "I would use LRU, because an article that was read a moment ago will probably be read again soon. It's simple, and Redis supports it. I would also give each entry a TTL of a few minutes, so that the readers don't see old news for long. Then I would watch the hit rate. If a job reads the whole archive every night and pushes out the popular articles, I would change to LFU or keep that job away from the cache."

## Build it yourself

| What you want to do | Where to look |
|---|---|
| Write an LRU cache in Java | [LRU cache: explained](/system-design-interactive/design-lru-cache/lru-cache-explained/) on this site |
| Choose a rule in Redis | [Key eviction](https://redis.io/docs/latest/develop/reference/eviction/) in the Redis documentation |
| Use a ready cache in a Java program | [Caffeine: Eviction](https://github.com/ben-manes/caffeine/wiki/Eviction) |
| Add a cache to Spring Boot | [Caching](https://docs.spring.io/spring-boot/reference/io/caching.html) in the Spring Boot documentation |

In Redis, the names are `allkeys-lru`, `allkeys-lfu`, `allkeys-random` and `noeviction`. If a name starts with `volatile`, the rule only removes entries that have a TTL.

## Source(s) and further reading

All of these are free to read, and you don't need to log in.

- [Key eviction](https://redis.io/docs/latest/develop/reference/eviction/) in the Redis documentation, with advice on choosing a rule
- [Efficiency](https://github.com/ben-manes/caffeine/wiki/Efficiency) by Caffeine, which compares modern rules on real data
- [Caching guidance](https://learn.microsoft.com/en-us/azure/architecture/best-practices/caching) by Microsoft
- [Caching best practices](https://aws.amazon.com/caching/best-practices/) by AWS
- [Cache replacement policies](https://en.wikipedia.org/wiki/Cache_replacement_policies) on Wikipedia, a long list of all the rules
