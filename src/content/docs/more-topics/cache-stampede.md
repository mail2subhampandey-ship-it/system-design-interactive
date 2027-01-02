---
title: "Cache stampede"
---

<p class="source">This explanation is in our own words. It's based on articles by <a href="https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf">Facebook</a>, <a href="https://discord.com/blog/how-discord-stores-trillions-of-messages">Discord</a>, <a href="https://blog.cloudflare.com/sometimes-i-cache/">Cloudflare</a> and <a href="https://aws.amazon.com/builders-library/caching-challenges-and-strategies/">Amazon</a>. The news website, its numbers and the Java code are our own example.</p>

It's the evening of a big football final, and a news website has one article that everybody wants to read. 5,000 people open it every second. This is no problem, because the article is in the [cache](/system-design-interactive/cache/), and the database has almost nothing to do.

The cache keeps the article for 60 seconds. Then the time is up, and the copy is removed. The next reader doesn't find it, so the website asks the database, and the answer takes half a second. But during this half second, 2,500 more people open the article. None of them finds it in the cache, so all of them ask the database for the same article. The database slows down, the answers take longer, and even more requests arrive. A minute later, the whole website is down.

This is called a **cache stampede**: many requests miss the same entry in the cache at the same moment, and all of them run to the database together. It's also called a **thundering herd**.

Our page [Old values in the cache](/system-design-interactive/more-topics/old-values-in-the-cache/) is about a different problem: the copy is there, but it's wrong.

## Where it is used

You need a protection against it wherever many people want the same thing at the same time.

- **News and sports pages** have one article or one score that everybody opens.
- **Chat apps** send a message to a large group, and thousands of people open it at once. Discord had this problem when somebody notified everyone on a large server.
- **Shops** have one product on sale, and all visitors look at the same page.
- **A server that has just started** has an empty cache, so at first every request goes to the database.

## Why it happens

A cache protects the database only while the copy is there. Most people write the code like this: "Look in the cache. If it isn't there, ask the database and save the answer." That is right for one reader. It goes wrong when thousands of readers reach the second step before the first one has saved the answer.

<figure class="sketch"><div><svg class="diagram" data-original="stampede-problem" viewBox="0 0 480 200" style="max-width:600px" role="group" aria-label="The copy in the cache has expired. 5,000 readers a second don't find the article there, so about 2,500 requests reach the database before the first answer is back."><defs><marker id="d-stampede-problem" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-stampede-problem-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-stampede-problem-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M145 58H317" marker-end="url(#d-stampede-problem-blue)"/><path class="edge c-red" data-ends="- -" d="M345 88V127" marker-end="url(#d-stampede-problem-red)"/><path class="edge c-red" data-ends="- -" d="M386 88V127" marker-end="url(#d-stampede-problem-red)"/><path class="edge c-red" data-ends="- -" d="M427 88V127" marker-end="url(#d-stampede-problem-red)"/><g class="box user" data-id="r"><rect x="8" y="29" width="136" height="58" rx="6"/><text x="76" y="53.8" font-size="17" text-anchor="middle"><tspan x="76">Readers:</tspan><tspan x="76" dy="20.4">5,000 a second</tspan></text></g><g class="box gone" data-id="c"><rect x="320" y="29" width="132" height="58" rx="6"/><text x="386" y="53.8" font-size="17" text-anchor="middle"><tspan x="386">Cache:</tspan><tspan x="386" dy="20.4">copy expired</tspan></text></g><g class="box db" data-id="d"><path d="M320 143a66 12 0 0 1 132 0v34a66 12 0 0 1 -132 0z"/><path class="lid" d="M320 143a66 12 0 0 0 132 0"/><text x="386" y="173.9" font-size="17" text-anchor="middle"><tspan x="386">Database</tspan></text></g><text x="176" y="53.3" font-size="15" class="small"><tspan x="176">Same article</tspan></text><text x="176" y="126.3" font-size="15" class="small"><tspan x="176">2,500 requests</tspan><tspan x="176" dy="18.0">in half a second</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>All want the same article</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The time is up</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Gets the same question 2,500 times</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>They look in the cache first</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>Nobody finds it, so all of them ask</span></li></ul></div></figure>

The size of the problem is easy to calculate. Multiply the requests per second by the time that loading takes: 5,000 × 0.5 seconds = 2,500 requests for one article. A popular entry that is slow to load is therefore the most dangerous one.

## Solution 1: one asks, and the others wait

The database has to answer the question only once. The first request goes to the database, and the others wait for its answer. When it arrives, everybody gets the same copy. This is called **request coalescing**, which means joining many requests into one.

<figure class="sketch"><div><svg class="diagram" data-original="stampede-one" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="Three readers ask for the same article. Only the request of reader 1 goes to the database. Readers 2 and 3 wait, and all three get the same answer."><defs><marker id="d-stampede-one" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-stampede-one-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-stampede-one-gray" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-gray" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-green" data-ends="- -" d="M111 32C150 36 176 66 194 82" marker-end="url(#d-stampede-one-green)"/><path class="edge dash c-gray" data-ends="- -" d="M111 106H186"/><path class="edge dash c-gray" data-ends="- -" d="M111 180C150 176 176 146 194 130"/><path class="edge c-green" data-ends="- -" d="M291 106H363" marker-end="url(#d-stampede-one-green)"/><g class="box new" data-id="a"><rect x="10" y="10" width="100" height="44" rx="6"/><text x="60" y="38.0" font-size="17" text-anchor="middle"><tspan x="60">Reader 1</tspan></text></g><g class="box user" data-id="b"><rect x="10" y="84" width="100" height="44" rx="6"/><text x="60" y="112.0" font-size="17" text-anchor="middle"><tspan x="60">Reader 2</tspan></text></g><g class="box user" data-id="c"><rect x="10" y="158" width="100" height="44" rx="6"/><text x="60" y="185.9" font-size="17" text-anchor="middle"><tspan x="60">Reader 3</tspan></text></g><g class="box app" data-id="s"><rect x="190" y="77" width="100" height="58" rx="6"/><text x="240" y="112.0" font-size="17" text-anchor="middle"><tspan x="240">Website</tspan></text></g><g class="box db" data-id="d"><path d="M366 88a52 12 0 0 1 104 0v36a52 12 0 0 1 -104 0z"/><path class="lid" d="M366 88a52 12 0 0 0 104 0"/><text x="418" y="120.0" font-size="17" text-anchor="middle"><tspan x="418">Database</tspan></text></g><text x="300" y="50.3" font-size="15" class="small"><tspan x="300">One</tspan><tspan x="300" dy="18.0">request</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Came first and asks for everybody</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Wait for the same answer</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Joins the three requests</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Answers only once</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>The only request to the database</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-gray dash" d="M1 9H33"/></svg><span>Waiting</span></li></ul></div></figure>

This is easy inside one server. But a large website has many servers, and each of them would still send its own request. There are two ways to solve this:

- **Send the same article to the same server.** Discord put a small service in front of its database, and all requests for one channel go to the same copy of this service. So that copy can join them. It uses [consistent hashing](/system-design-interactive/database/consistent-hashing/) to choose the copy.
- **Let the cache give out a permission.** At Facebook, the cache gives a token to the first server that misses. By default, it gives out only one token every 10 seconds for each entry. The other servers are told to wait a moment and to ask again, and by then the copy is usually there.

Facebook measured the result for a group of entries that often had this problem. Without the tokens, the database received up to 17,000 requests a second. With them, it was 1,300.

## Solution 2: show the old copy for a moment

Waiting half a second isn't nice either. Often nobody is harmed if a reader sees an article that is one minute old. So you can give each entry two time limits:

- After the **soft limit**, the copy is old, but you still show it. One request loads the new version in the background.
- After the **hard limit**, the copy is too old and is removed.

<figure class="sketch"><div><svg class="diagram" data-original="stampede-stale" viewBox="0 0 480 184" style="max-width:600px" role="group" aria-label="For 60 seconds the copy is fresh. Between 60 and 90 seconds it is old, but it is still shown while one request loads the new one. After 90 seconds it is removed."><defs><marker id="d-stampede-stale" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-stampede-stale-gray" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-gray" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-gray" data-ends="- -" d="M18 116H464" marker-end="url(#d-stampede-stale-gray)"/><g class="box new" data-id="f"><rect x="18" y="32" width="148" height="60" rx="6"/><text x="92" y="57.8" font-size="17" text-anchor="middle"><tspan x="92">Fresh:</tspan><tspan x="92" dy="20.4">show it</tspan></text></g><g class="box cache" data-id="o"><rect x="172" y="32" width="156" height="60" rx="6"/><text x="250" y="58.0" font-size="16" text-anchor="middle"><tspan x="250">Old: show it</tspan><tspan x="250" dy="19.2">and load a new one</tspan></text></g><g class="box gone" data-id="g"><rect x="336" y="32" width="128" height="60" rx="6"/><text x="400" y="57.8" font-size="17" text-anchor="middle"><tspan x="400">Too old:</tspan><tspan x="400" dy="20.4">removed</tspan></text></g><text x="12" y="155.3" font-size="15" class="small"><tspan x="12">0 s</tspan></text><text x="148" y="146.3" font-size="15" class="small"><tspan x="148">60 s:</tspan><tspan x="148" dy="18.0">soft limit</tspan></text><text x="312" y="146.3" font-size="15" class="small"><tspan x="312">90 s:</tspan><tspan x="312" dy="18.0">hard limit</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Nothing to do</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>One request refreshes it, nobody waits</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The next reader has to wait</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-gray" d="M1 9H27"/><path class="head c-gray" d="M24 4L33 9L24 14z"/></svg><span>Time</span></li></ul></div></figure>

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

<figure class="sketch"><div><svg class="diagram" data-original="stampede-hot" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="Readers go to three web servers. Each web server keeps its own copy of the popular article in memory, so only a few requests reach the one cache server that holds it."><defs><marker id="d-stampede-hot" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-stampede-hot-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-stampede-hot-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-orange" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M103 92C130 70 146 44 173 34" marker-end="url(#d-stampede-hot-blue)"/><path class="edge c-blue" data-ends="- -" d="M103 106H173" marker-end="url(#d-stampede-hot-blue)"/><path class="edge c-blue" data-ends="- -" d="M103 120C130 142 146 168 173 178" marker-end="url(#d-stampede-hot-blue)"/><path class="edge dash c-orange" data-ends="- -" d="M279 34C320 40 346 64 367 86" marker-end="url(#d-stampede-hot-orange)"/><path class="edge dash c-orange" data-ends="- -" d="M279 106H367" marker-end="url(#d-stampede-hot-orange)"/><path class="edge dash c-orange" data-ends="- -" d="M279 178C320 172 346 148 367 126" marker-end="url(#d-stampede-hot-orange)"/><g class="box user" data-id="r"><rect x="10" y="80" width="92" height="52" rx="6"/><text x="56" y="112.0" font-size="17" text-anchor="middle"><tspan x="56">Readers</tspan></text></g><g class="box new" data-id="a"><rect x="174" y="6" width="104" height="52" rx="6"/><text x="226" y="27.8" font-size="17" text-anchor="middle"><tspan x="226">Web 1:</tspan><tspan x="226" dy="20.4">own copy</tspan></text></g><g class="box new" data-id="b"><rect x="174" y="80" width="104" height="52" rx="6"/><text x="226" y="101.8" font-size="17" text-anchor="middle"><tspan x="226">Web 2:</tspan><tspan x="226" dy="20.4">own copy</tspan></text></g><g class="box new" data-id="c"><rect x="174" y="154" width="104" height="52" rx="6"/><text x="226" y="175.8" font-size="17" text-anchor="middle"><tspan x="226">Web 3:</tspan><tspan x="226" dy="20.4">own copy</tspan></text></g><g class="box cache" data-id="k"><rect x="368" y="76" width="92" height="60" rx="6"/><text x="414" y="101.8" font-size="17" text-anchor="middle"><tspan x="414">Cache</tspan><tspan x="414" dy="20.4">server</tspan></text></g></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>All want the same article</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Keeps the article for 1 or 2 seconds</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The only one that holds this key</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Thousands of requests</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-orange dash" d="M1 9H27"/><path class="head c-orange" d="M24 4L33 9L24 14z"/></svg><span>About one request a second each</span></li></ul></div></figure>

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

- If the first request is slow or hangs, everybody waits with it. Give it a time limit, as we explain in [Handling failures](/system-design-interactive/more-topics/handling-failures/).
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
