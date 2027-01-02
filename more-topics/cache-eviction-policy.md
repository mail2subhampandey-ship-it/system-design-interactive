# Cache eviction policy

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/cache-eviction-policy/
Our own notes, based on the work linked below.

A news website keeps its most important articles in a [cache](https://mail2subhampandey-ship-it.github.io/system-design-interactive/cache/), so that they load quickly. To keep the example small, the cache has room for only three articles: Weather, Sports and a Recipe.

At 10 o'clock, the election results come in, and everybody wants to read them. They should go into the cache, but it's full. Which of the three articles has to leave?

*Diagram: The cache has three places, and all of them are taken: Weather, Sports and Recipe. The new article, Election, wants to come in, so one of the three has to leave. The database keeps all the articles.*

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

*Diagram: Each rule removes a different article. FIFO removes Weather, which was added first. LRU removes Sports, which nobody has read for the longest time. LFU removes Recipe, which was read least often.*

### FIFO: the oldest one leaves

FIFO means **first in, first out**. Weather was added first, so it leaves first. The rule is very simple and fast, because the cache only has to remember the order in which the articles arrived. But it doesn't care that Weather was read only 10 minutes ago.

### LRU: the one that nobody has read for the longest time leaves

LRU means **least recently used**. Sports was last read at 9:10, which is longer ago than the others, so it leaves. The idea is that something you needed a moment ago will probably be needed again soon. This is often true, and so LRU is the most common rule.

You can see how it works inside, with pictures and Java code, in our notes on the [LRU cache](https://mail2subhampandey-ship-it.github.io/system-design-interactive/design-lru-cache/lru-cache-explained/).

### LFU: the one that was read least often leaves

LFU means **least frequently used**. The Recipe was read only 3 times, so it leaves. This rule protects articles that are popular all the time.

Its weak point is old fame. Sports has 90 readers from this morning. If nobody reads it in the afternoon, the high number still protects it. Good versions of LFU therefore let the numbers become smaller over time. Redis does this, for example.

## Two simple rules

- **Random:** the cache removes any article. This sounds careless, but it costs almost nothing, and it works well when all the articles are read about equally often.
- **No eviction:** the cache removes nothing and refuses new data with an error. This is useful when the data must not disappear.

## Where LRU goes wrong

LRU has one well-known problem. Suppose that a program goes through the whole archive at night and reads every old article once. Each of them enters the cache as the "most recently used" one and pushes out the articles that people really read. In the morning, the cache is full of articles that nobody wants.

*Diagram: Before the night, the cache holds Election, Weather, Sports and Traffic, which many people read. A program reads four old articles once. With LRU, the old articles push out all the popular ones.*

This is called a **scan**. Newer rules solve it by combining both ideas. Caffeine, a popular cache for Java, first gives every new article a small waiting area. An article only moves on to the main area if it's likely to be read more often than the one it would replace.

## Leaving because the time is up

There is a second way out of a cache, and people often mix the two up.

- **Eviction** happens because there is **no space**.
- **Expiration** happens because the **time is up**. You give an entry a time to live, or **TTL**, such as 5 minutes. After that it's removed, even if the cache is half empty.

*Diagram: There are two ways out of the cache. An entry is evicted because there is no space for a new one. An entry expires because its time is up, even if there is enough space.*

They solve different problems. Eviction keeps the cache small, and expiration keeps the data fresh. Most systems use both together.

Be careful when you save many entries at the same moment with the same TTL. They all expire together, and then all the requests reach the database at once. Add a few random seconds to each TTL to avoid this. We explain this problem and other solutions in [Cache stampede](https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/cache-stampede/).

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
| Write an LRU cache in Java | [LRU cache: explained](https://mail2subhampandey-ship-it.github.io/system-design-interactive/design-lru-cache/lru-cache-explained/) on this site |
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
