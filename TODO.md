# Notes for later

- **MCP server.** One link people can add to Claude Code and other tools to search and read the guide. GitHub Pages only serves files, so a hosted link needs a small server elsewhere. Fallback: a local MCP server people run themselves. Both can read the `.md` copy every page already has.
- **Flashcards on the site**, instead of the Anki files.
- **Notes for videos and crowded blog posts** (`notes/`): one at a time, in the guide's order, in our own words. Done: scalability lecture, scalability articles, intro to architecture interviews, DNS architecture, The CAP theorem, Transactions across data centers, Scaling up to your first 10 million users, Introduction to NoSQL, It's all a numbers game, back-of-the-envelope calculations, consistent hashing. Possible later: the "Scalability, availability, stability, patterns" slides, TCP vs UDP for games, building microservices. Next: the company talks in the Appendix, one at a time. Clean public pages (Wikipedia, Microsoft and similar) stay as links.
- **Go deeper pages** (`deep/`): one openly licensed copy, the API Security Checklist. No more planned.
- **How to write the notes.** Use full sentences that connect to each other, not short fragments or labels. Open with a situation that makes the reader curious, explain why before how, and say what each table or picture shows. All 11 notes pages are written this way, and new ones should follow them.
- **How to draw the pictures.** A picture must show what the text next to it says, such as which key is added and which is removed. Colours have a fixed meaning: green is added, red with a dashed border is removed or broken. Every picture in `scripts/sketches.mjs` has a legend, and the build stops if a colour isn't explained in it.
- **Java in front of Python, one page at a time.** `java/<page>.md` holds our Java version of each Python example on that page, in the same order; the site shows both as tabs, Java first. Cache and all the system design problems with Python code are done (Twitter and scaling on AWS have none). Still to do: design-call-center, design-deck-of-cards, design-hash-map, design-lru-cache, design-online-chat, design-parking-lot, and our own notes on consistent hashing and the scalability articles.
- **Object-oriented design problems: all six are explained** in `notes/*-explained.md` (hash map, LRU cache, call center, deck of cards, parking lot, online chat), with complete Java code that was compiled and tested. Apply reading feedback on one of them to all six.
- **Explained pages for the system design problems.** `notes/pastebin-explained.md` is the first. The others (Twitter, web crawler, Mint, social graph, query cache, sales rank, scaling on AWS) can follow in the same way.
- **More topics** (`more/`): system design topics the Primer doesn't cover. Our page explains the idea in full sentences (what it is, where it is used, how it works, its disadvantages), based on named sources, with pictures. Tools and implementation are not copied: "Build it yourself" links to the official documents, and every link must open in full without a login. Done: event streaming, handling failures, rate limiting, live updates, unique IDs, monitoring, agreement between servers, cache eviction policy, idempotency, outbox, cache stampede, splitting a big database, changing a live database, job scheduler, background job queue, old values in the cache, distributed counter. Next, one at a time and only after asking: (1) Search, with scatter gather inside it, because the Primer's Appendix asks "Design a search engine like Google" and scatter gather is on its "Under development" list; (2) MapReduce, also on that list; (3) Location, our own idea. One more, if wanted: (4) Fault tolerance: the parts are spread over Availability patterns, Handling failures, Agreement between servers and Monitoring, and no page joins them. No child pages about a tool: copies of Kafka's documentation were removed, and the page links to the official one.
- **Practice pages** (`src/practice/problems.mjs`): all eight system design problems have the whiteboard with ready-made shapes (`public/excalidraw/components.json`). The LRU cache has the Java editor. The other five object-oriented problems still need it. **Put on the to-do list for now:** hash map, call center, deck of cards, parking lot, online chat.

## Topics from companies (waiting for review)

A daily job suggests one topic from here, or a newer one it finds. Nothing is built until it is approved. Status: waiting, approved, later, done. Read the company's own page before writing, because this list was made mostly from search results. Sources can be the company itself, an engineer from the company, or an outside engineer, and each link says which. Every topic needs at least one real company that had the problem, and facts about a company are checked against its own post.

| # | Topic | The everyday problem | Companies that wrote about it | Status |
|---|---|---|---|---|
| 1 | Idempotency | A customer taps Pay twice, or the app retries, and must be charged once | [Airbnb](https://medium.com/airbnb-engineering/avoiding-double-payments-in-a-distributed-payments-system-2981f6b070bb), [Stripe](https://stripe.com/blog/idempotency), [Amazon](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) | done (`more/idempotency.md`) |
| 2 | Outbox and change data capture | The order is saved, but the message about it is lost | [SeatGeek](https://chairnerd.seatgeek.com/transactional-outbox-pattern), [LinkedIn](https://engineering.linkedin.com/data-replication/open-sourcing-databus-linkedins-low-latency-change-data-capture-system), [Zalando](https://engineering.zalando.com/posts/2023/11/patching-pgjdbc.html) | done (`more/outbox.md`) |
| 3 | Cache stampede and hot keys | Thousands of people ask for the same thing at the same moment | [Facebook](https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala), [Discord](https://discord.com/blog/how-discord-stores-trillions-of-messages), DoorDash | done (`more/cache-stampede.md`) |
| 4 | Splitting a database that became too big | One database cannot hold or serve everything any more | [Notion](https://www.notion.com/blog/sharding-postgres-at-notion), [Shopify](https://shopify.engineering/a-pods-architecture-to-allow-shopify-to-scale), Figma | done (`more/splitting-a-database.md`) |
| 5 | Changing a live database without stopping | A big table must change while people use the site | [Stripe](https://stripe.com/blog/online-migrations), [GitHub](https://github.blog/engineering/databases/gh-ost-github-s-online-migration-tool-for-mysql/) | done (`more/changing-a-live-database.md`) |
| 6 | Job scheduler | Run a task in 30 minutes, once, even if a server stops | [Dropbox](https://dropbox.tech/infrastructure/asynchronous-task-scheduling-at-dropbox), [Airbnb](https://medium.com/airbnb-engineering/dynein-building-a-distributed-delayed-job-queueing-system-93ab10f05f99), [Slack](https://slack.engineering/executing-cron-scripts-reliably-at-scale/) | done (`more/job-scheduler.md`) |
| 7 | Background job queue | Jobs arrive faster than they are finished | [Slack](https://slack.engineering/scaling-slacks-job-queue/), [Facebook](https://engineering.fb.com/2021/02/22/production-engineering/foqs-scaling-a-distributed-priority-queue/) | done (`more/background-job-queue.md`) |
| 8 | Old values in the cache | The cache shows an old value after an update | [Facebook](https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf) | done (`more/old-values-in-the-cache.md`) |
| 9 | Distributed counter | Count views or likes when millions arrive together | [Google](https://firebase.google.com/docs/firestore/solutions/counters), [Amazon](https://aws.amazon.com/blogs/database/implement-resource-counters-with-amazon-dynamodb/), [Facebook](https://engineering.fb.com/2018/12/13/data-infrastructure/hyperloglog/) | done (`more/distributed-counter.md`) |
| 10 | Storing millions of orders | New orders must be fast, and old ones must stay available | [Grab](https://engineering.grab.com/how-we-store-millions-orders) | waiting |

## Separate guide: Java and Spring Boot

Its own site, not part of this one, in the same reading style: the problem, the explanation, the Java code, and links to the official documents. Not started. First list of topics (our own suggestion):

1. Two users change the same row at the same time (locking)
2. `@Transactional`: what it does, and when it silently does nothing
3. Calling another service that is slow or down (timeouts, retries, circuit breaker)
4. An endpoint that is safe to call twice (idempotency key)
5. How big the database connection pool should be
6. One page makes hundreds of database queries (the N+1 problem)
7. Rate limiting an API
8. A scheduled job that must run on only one of three servers
9. Caching in Spring, and removing old values
10. Saving data and sending an event together (outbox)
