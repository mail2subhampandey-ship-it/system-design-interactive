# Cache stampede

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/cache-stampede/
Our own notes, based on the work linked below.

It's the evening of a big football final, and a news website has one article that everybody wants to read. 5,000 people open it every second. This is no problem, because the article is in the [cache](https://mail2subhampandey-ship-it.github.io/system-design-interactive/cache/), and the database has almost nothing to do.

The cache keeps the article for 60 seconds. Then the time is up, and the copy is removed. The next reader doesn't find it, so the website asks the database, and the answer takes half a second. But during this half second, 2,500 more people open the article. None of them finds it in the cache, so all of them ask the database for the same article. The database slows down, the answers take longer, and even more requests arrive. A minute later, the whole website is down.

This is called a **cache stampede**: many requests miss the same entry in the cache at the same moment, and all of them run to the database together. It's also called a **thundering herd**.

Our page [Old values in the cache](https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/old-values-in-the-cache/) is about a different problem: the copy is there, but it's wrong.

## Where it is used

You need a protection against it wherever many people want the same thing at the same time.

- **News and sports pages** have one article or one score that everybody opens.
- **Chat apps** send a message to a large group, and thousands of people open it at once. Discord had this problem when somebody notified everyone on a large server.
- **Shops** have one product on sale, and all visitors look at the same page.
- **A server that has just started** has an empty cache, so at first every request goes to the database.

## Why it happens

A cache protects the database only while the copy is there. Most people write the code like this: "Look in the cache. If it isn't there, ask the database and save the answer." That is right for one reader. It goes wrong when thousands of readers reach the second step before the first one has saved the answer.

*Diagram: The copy in the cache has expired. 5,000 readers a second don't find the article there, so about 2,500 requests reach the database before the first answer is back.*

The size of the problem is easy to calculate. Multiply the requests per second by the time that loading takes: 5,000 × 0.5 seconds = 2,500 requests for one article. A popular entry that is slow to load is therefore the most dangerous one.

## Solution 1: one asks, and the others wait

The database has to answer the question only once. The first request goes to the database, and the others wait for its answer. When it arrives, everybody gets the same copy. This is called **request coalescing**, which means joining many requests into one.

*Diagram: Three readers ask for the same article. Only the request of reader 1 goes to the database. Readers 2 and 3 wait, and all three get the same answer.*

This is easy inside one server. But a large website has many servers, and each of them would still send its own request. There are two ways to solve this:

- **Send the same article to the same server.** Discord put a small service in front of its database, and all requests for one channel go to the same copy of this service. So that copy can join them. It uses [consistent hashing](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/consistent-hashing/) to choose the copy.
- **Let the cache give out a permission.** At Facebook, the cache gives a token to the first server that misses. By default, it gives out only one token every 10 seconds for each entry. The other servers are told to wait a moment and to ask again, and by then the copy is usually there.

Facebook measured the result for a group of entries that often had this problem. Without the tokens, the database received up to 17,000 requests a second. With them, it was 1,300.

## Solution 2: show the old copy for a moment

Waiting half a second isn't nice either. Often nobody is harmed if a reader sees an article that is one minute old. So you can give each entry two time limits:

- After the **soft limit**, the copy is old, but you still show it. One request loads the new version in the background.
- After the **hard limit**, the copy is too old and is removed.

*Diagram: For 60 seconds the copy is fresh. Between 60 and 90 seconds it is old, but it is still shown while one request loads the new one. After 90 seconds it is removed.*

Nobody has to wait, and the database gets one request. There is another advantage. If the database is down for a short time, the website still has something to show. Amazon uses these two limits in its own services.

Don't use this for data that must be exactly right, such as the money in a bank account.

## Solution 3: load it again before the time is up

You can also refresh the copy a little early, while the old one is still there. But who should do it? If every server starts five minutes early, you have the same stampede, only sooner.

Cloudflare explains a nice trick: let chance decide. Each request rolls a die, and only a very small part of them loads the new copy. Far away from the end, the chance is tiny. It grows as the end comes closer. For a popular page, somebody is almost certain to refresh it in time, and the servers don't need to talk to each other.

The trick doesn't work well for a page that few people open, because perhaps nobody rolls the right number. But such a page can't cause a stampede either.

## Solution 4: don't let everything expire together

So far we talked about one popular entry. The same thing can happen with many normal ones. If you load 10,000 products into the cache at midnight and keep each of them for one hour, all 10,000 disappear at one o'clock.

The solution is small: add a few random seconds or minutes to each time limit. The entries then expire one after the other, and the database gets its work in small pieces.

## Which one should you choose?

| Solution | Good for | Be careful when |
|---|---|---|
| **One asks, the others wait** | Almost every system. Start with this one. | Loading is very slow, because many people wait together |
| **Show the old copy** | News, product pages, profiles | The data must be exactly right |
| **Load it early by chance** | Very popular pages on many servers | The page has few readers |
| **Random time limits** | Many entries that are saved together | One single entry is the problem, because it doesn't help there |

They don't exclude each other. Many systems use the first, the second and the fourth together.

## Hot keys: when the cache itself has too much to do

Sometimes the copy is in the cache, and there is still a problem. A cache is often divided between many servers, and each entry lives on one of them. If half of your visitors want the same article, one cache server gets all of these requests while the others have little to do. Such an entry is called a **hot key**. Facebook wrote that a single key can make up 20% of the requests of a cache server.

More cache servers don't help, because the article still lives on only one of them. What helps is to have more copies:

*Diagram: Readers go to three web servers. Each web server keeps its own copy of the popular article in memory, so only a few requests reach the one cache server that holds it.*

Each web server keeps the few most popular entries in its own memory for a second or two. Most readers then get their answer there, and the cache server has a quiet evening. The disadvantage is that two web servers can show a slightly different version for a moment.

## The same idea in Java

This small cache uses solution 1 and solution 4. It makes sure that only one thread loads an article, and it adds a random time to each limit.

```java
class ArticleCache {
    private record Entry(String text, long expiresAt) {}

    private final Map<String, Entry> cache = new ConcurrentHashMap<>();
    private final Map<String, CompletableFuture<String>> running =
        new ConcurrentHashMap<>();
    private final Function<String, String> database;
    private final long lifetime;   // in milliseconds

    ArticleCache(Function<String, String> database, long lifetime) {
        this.database = database;
        this.lifetime = lifetime;
    }

    String get(String id) {
        Entry entry = cache.get(id);
        if (entry != null && System.currentTimeMillis() < entry.expiresAt())
            return entry.text();       // the normal, fast case

        // Only one request can put its promise into the map.
        CompletableFuture<String> mine = new CompletableFuture<>();
        CompletableFuture<String> first = running.putIfAbsent(id, mine);
        if (first != null)
            return first.join();       // somebody is already loading: wait

        try {
            // Somebody may have finished loading just before we came.
            entry = cache.get(id);
            if (entry == null || System.currentTimeMillis() >= entry.expiresAt()) {
                String text = database.apply(id);
                long end = System.currentTimeMillis() + randomLifetime();
                entry = new Entry(text, end);
                cache.put(id, entry);
            }
            mine.complete(entry.text());   // everybody who waits gets the text
            return entry.text();
        } catch (RuntimeException e) {
            mine.completeExceptionally(e); // or the error
            throw e;
        } finally {
            running.remove(id, mine);
        }
    }

    // Up to 10% longer, so that entries don't all expire together.
    private long randomLifetime() {
        return lifetime + ThreadLocalRandom.current().nextLong(lifetime / 10 + 1);
    }
}
```

The important line is `putIfAbsent`. Many threads can call it at the same moment, but only one of them can put its promise into the map. All the others get the promise of the first one, and `join` waits until it is fulfilled.

We tested this code with 1,000 threads that asked for the same article at the same moment. The database was asked once, and everybody got the same text. After the time limit it was asked once more. When the database gave an error, everybody who waited received the error, and the next request could try again.

In a real project you don't have to write this yourself. Spring has it ready, and you only add `sync = true`:

```java
@Cacheable(cacheNames = "articles", sync = true)
public Article findArticle(String id) {
    return database.load(id);
}
```

This protects each server on its own. With 20 servers, the database can get 20 requests, which is usually fine.

## Disadvantage(s): protection against a stampede

- If the first request is slow or hangs, everybody waits with it. Give it a time limit, as we explain in [Handling failures](https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/handling-failures/).
- If the first request fails, all those who wait get the same error.
- A permission that is shared by many servers needs an end. Otherwise, a server that crashes keeps it forever, and nobody can load the entry.
- An old copy can confuse people who have just changed something and don't see their change.

You don't need all of this from the first day. A page with ten readers a second and a fast database doesn't have this problem.

## In an interview

The interviewer may ask, "Your most popular entry expires. What happens next?" You could answer like this:

> "All the requests that arrive while it's being loaded would miss the cache and hit the database together. With 5,000 requests a second and half a second of loading, that's 2,500 requests for the same thing. I would let only the first one load it, and the others wait for its result. If slightly old data is fine, I would show the old copy and refresh it in the background, so nobody waits. I would also add a random time to each limit, so that many entries don't expire together. If one key is too much for its cache server, I would keep a short-lived copy in the memory of each web server."

## Build it yourself

These are the official pages for putting the ideas into practice.

| What you want to do | Where to look |
|---|---|
| Let one thread load, in Spring | [Spring: Synchronized Caching](https://docs.spring.io/spring-framework/reference/integration/cache/annotations.html#cache-annotations-cacheable-synchronized) |
| Show the old copy while loading, in Java | [Caffeine: Refresh](https://github.com/ben-manes/caffeine/wiki/Refresh) |
| Let one thread load, in Java without Spring | [Caffeine: Population](https://github.com/ben-manes/caffeine/wiki/Population) |

## Source(s) and further reading

All of these are free to read, and you don't need to log in.

- [Scaling Memcache at Facebook](https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf) by Facebook. This is a research paper, and the part called "Leases" on page 4 is about this problem.
- [How Discord Stores Trillions of Messages](https://discord.com/blog/how-discord-stores-trillions-of-messages) by Discord. It also shows what happened during the final of the World Cup.
- [Sometimes I cache](https://blog.cloudflare.com/sometimes-i-cache/) by Cloudflare, about refreshing early by chance
- [Caching challenges and strategies](https://aws.amazon.com/builders-library/caching-challenges-and-strategies/) by Amazon, about the two time limits and other lessons
