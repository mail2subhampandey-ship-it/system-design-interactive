# It's all a numbers game: notes

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/asynchronism/numbers-game/
Our own notes, based on the work linked below.

These notes follow Martin Thompson's talk [It's all a numbers game](https://www.youtube.com/watch?v=1KRYH75wgy4) (48 minutes) in the order he gives it, rewritten in plain words. Times like [20:38](https://www.youtube.com/watch?v=1KRYH75wgy4&t=1238s) open the video at that point.

**The talk in one idea:** scaling is about cost, not only technology. Don't guess. Measure what one machine can do, find what makes work wait, and then do the maths.

## Start with a coffee shop

*This example is ours, to show the idea before the details.*

One barista takes **2 minutes** for each coffee, so the shop can make **30 an hour**.

| | Quiet day | Busy day |
|---|---|---|
| **Customers each hour** | 20 | 45 |
| **Coffees made each hour** | 20 | 30 |
| **Queue after 2 hours** | Short | 30 people |
| **Wait for the last person** | A few minutes | 60 minutes |

On the busy day, 15 more people join the queue every hour. It never clears by itself. You have three choices:

1. **Add a barista.** The queue clears, but you pay another salary.
2. **Work faster.** At 1 minute each, one barista makes 60 an hour.
3. **Limit the queue.** Let 5 people wait, and ask others to come back later. Nobody inside waits more than about 10 minutes.

Software is the same. The barista is a server, and the customers are requests.

## What does "scaling well" mean?

[0:50](https://www.youtube.com/watch?v=1KRYH75wgy4&t=50s) When you get more work, your costs should not rise just as fast.

*Diagram: A chart of cost against amount of work. Bad: cost rises faster and faster. Fine: cost rises in a straight line. Good: cost rises more and more slowly.*

- **Bad:** each new customer costs more than the last one.
- **Fine:** twice the work costs twice as much.
- **Good:** each new customer costs less than the last one.

[1:20](https://www.youtube.com/watch?v=1KRYH75wgy4&t=80s) A simple design is right for a small job. A plank of wood is a fine bridge over a stream, but not between two islands.

**The question to ask:** [3:15](https://www.youtube.com/watch?v=1KRYH75wgy4&t=195s) if I add one more server, how much more work can I do? He says hardly anyone can answer. Without that number, buying more servers is just burning money.

## Measure first

### Keep the main logic separate

[4:21](https://www.youtube.com/watch?v=1KRYH75wgy4&t=261s) Build the core of your business on its own, without mixing in databases or networks. Then you can test and measure it alone, and change the storage later without rewriting it.

### Test speed properly

[6:27](https://www.youtube.com/watch?v=1KRYH75wgy4&t=387s) Three habits make a speed test worth trusting:

- **Test the test.** First run it against empty code that answers at once. If that isn't fast enough, the test itself is the slow part. He finds this is often the problem.
- **Use realistic data.** If you test with the same customer every time, the answer comes from a cache and looks far too good.
- **Use a profiler.** It shows where the time really goes.

### Fix the biggest problem first

[8:55](https://www.youtube.com/watch?v=1KRYH75wgy4&t=535s) People often fix the second or third problem, because it's easier. But the smaller ones may only be caused by the biggest. Fix that one, and measure again.

### Code or hardware?

[9:43](https://www.youtube.com/watch?v=1KRYH75wgy4&t=583s) Suppose you're 20 to 30% below your target. Compare the two costs:

| | Improve the code | Add a server |
|---|---|---|
| **Cost** | Developer time | Money every month |
| **Risk** | You may break something | Low |
| **Better when** | There's one clear slow part | The fix is complex or risky |

If you know what one server can do, this is an easy decision.

## Know what happens as work grows

[10:46](https://www.youtube.com/watch?v=1KRYH75wgy4&t=646s) He once helped a bank whose website crashed whenever it opened to customers. He asked whether they had tested it with more than one person. They hadn't.

Some code is fast with 10 items and terrible with 10,000, because it compares every item with every other one.

**The most common trap:** [13:26](https://www.youtube.com/watch?v=1KRYH75wgy4&t=806s) "show me all my transactions". With no limit, the answer grows forever. Always ask for a fixed amount, such as 100 rows at a time.

## Contention: the biggest problem

[14:15](https://www.youtube.com/watch?v=1KRYH75wgy4&t=855s) **Contention** is when many things need the same thing at the same time. Everyone queues, and adding servers doesn't help, because the shared thing is still the limit.

| Where | What everyone waits for | What helps |
|---|---|---|
| **Inside a program** | A lock | Hand the work to one thread through a queue |
| **The database** | One shared table | Put a service in front that caches the data, and [split it up](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#sharding) |
| **The whole system** | One machine that all traffic passes through | More than one way in |

[14:32](https://www.youtube.com/watch?v=1KRYH75wgy4&t=872s) The tool that controls the sharing can be the worst part. A tiny job may take a thousand steps, while waiting for its lock costs millions.

[28:14](https://www.youtube.com/watch?v=1KRYH75wgy4&t=1694s) **His favourite example is logging.** One thread took 16 microseconds to write a log line. With two threads, it took 35. Every thread in the program was waiting to write to the same log.

## Queues are everywhere

[20:38](https://www.youtube.com/watch?v=1KRYH75wgy4&t=1238s) You have queues even if you didn't add any: in the network, behind every lock, and in front of every group of threads. So make them visible, and manage them.

**How long will I wait?** If each job takes a time *t*, the 10th job in the queue finishes after 10 × *t*. This is a simple use of **Little's law**:

> Items in the system = items arriving each second × seconds each one stays

For example, if 100 requests arrive each second and each stays 0.5 seconds, 50 are inside at any moment. If you know two of the numbers, you can work out the third.

### Always limit a queue

[23:23](https://www.youtube.com/watch?v=1KRYH75wgy4&t=1403s) A queue with no limit grows until the memory is full and the system crashes. Before that, everything gets slower and slower.

[24:45](https://www.youtube.com/watch?v=1KRYH75wgy4&t=1485s) With a limit, you can promise a response time:

- Each job takes 10 ms, and you want an answer within 200 ms.
- So allow at most **20** jobs in the queue.

### Back pressure

[25:01](https://www.youtube.com/watch?v=1KRYH75wgy4&t=1501s) What happens when the queue is full? Stop accepting work, and let that pass back to the start.

*Diagram: Users send work to a gateway, then queue 1, then a service, then queue 2, then slow storage. Because storage is slow, queue 2 fills, the service stops, queue 1 fills, and the gateway tells users it is busy.*

1. The storage is slow, so queue 2 fills up.
2. The service can't add to it, so it stops taking work from queue 1.
3. Queue 1 fills up, so the gateway tells new users "busy, try again later" (HTTP 503).

[26:07](https://www.youtube.com/watch?v=1KRYH75wgy4&t=1567s) He compares it to a coffee shop that lets in only so many people. Those inside get good service, and the others are asked to come back.

The guide covers this too, under [back pressure](https://mail2subhampandey-ship-it.github.io/system-design-interactive/asynchronism/#back-pressure).

### Test until it breaks

[40:21](https://www.youtube.com/watch?v=1KRYH75wgy4&t=2421s) Push the system past its limit and watch what it does:

*Diagram: A chart of finished work against incoming work. With limits, finished work rises and then stays level at the maximum. With no limits, it rises and then falls quickly.*

Test failures under heavy load too. [41:25](https://www.youtube.com/watch?v=1KRYH75wgy4&t=2485s) A spare machine that takes over well on a quiet day may fail on a busy one.

## Separate reading from writing

[31:08](https://www.youtube.com/watch?v=1KRYH75wgy4&t=1868s) Readers shouldn't have to wait for writers. Let one model take the changes, and send each change as an event to copies that only answer questions.

*Diagram: Writers send changes to the main model. It sends events to three read copies. Readers ask the read copies.*

Need to answer more questions? Add more copies. This is called **CQRS**, and storing the events is **event sourcing**. The copies may be slightly behind.

### Add, don't overwrite

[32:32](https://www.youtube.com/watch?v=1KRYH75wgy4&t=1952s) When someone moves house, don't change their address. Add a new one with a start date. The old one is still true for its time.

Adding at the end is fast for disks, doesn't disturb readers, and means cached facts never become wrong.

## Cache, but keep it simple

[35:14](https://www.youtube.com/watch?v=1KRYH75wgy4&t=2114s) A shop had a big rush on Sunday nights. Its team kept adding products: one database, then another, then two caches. It became slow and complicated.

He did one sum: the whole catalogue was only **a few hundred megabytes**. It fitted in the memory of every server. They removed most of the extra products, loaded the catalogue into each server, and added servers only for the rush.

**Do the sum before you add a product.** He calls the opposite "CV-driven development": choosing technology because it looks good on your CV.

[37:40](https://www.youtube.com/watch?v=1KRYH75wgy4&t=2260s) Data doesn't always have to be perfect, either. When someone searches for hotel rooms, a slightly old list is fine. Check properly when they book.

## Know what your tools can do

[38:13](https://www.youtube.com/watch?v=1KRYH75wgy4&t=2293s) A team was proud of 800 requests a second on each server. He had measured the same platform at **37,000**. They used a profiler, and found a few slow spots to fix.

An engineer who builds bridges must know how strong steel is. In the same way, you should know what your server, database and network can do. He calls this **mechanical sympathy**.

## Work with the business

[41:56](https://www.youtube.com/watch?v=1KRYH75wgy4&t=2516s) You can't plan for numbers you don't know. Ask what is coming: a sale, a television advert, a new country.

When they ask for something hard, don't say "no". Say "yes, and this is what it will cost".

## Use this in an interview

Show the sum, not just the answer:

> "Say a server handles one request at a time, and each takes 10 ms. That's 100 a second. We expect 500, so we need at least 5, and I'd add a spare. If we cut it to 5 ms, 3 would do. I'd also limit the queue, so users get a quick 'busy' reply and not a long wait."

Real servers handle many requests at once, so state your own assumption.

## What to keep in mind today

These points aren't from the talk:

- **He suggests avoiding a load balancer** [18:31](https://www.youtube.com/watch?v=1KRYH75wgy4&t=1111s), because everything passes through it. Today's cloud load balancers run on many machines, so this is rarely the first problem. They are still the normal choice, as the guide [explains](https://mail2subhampandey-ship-it.github.io/system-design-interactive/load-balancer/).
- **Logging has improved.** Several libraries can now write logs in the background, so your code doesn't wait.
- **CQRS and event sourcing add real work.** Use them where reading and writing truly get in each other's way, not everywhere.

## Check yourself

1. A server takes 20 ms for each request, one at a time. How many can it do each second? How many servers do you need for 400 a second?
2. Each job takes 50 ms, and users should wait no more than 1 second. How long can the queue be?
3. Why doesn't adding web servers help when they all wait for one database table?
4. Your queue has no limit. What goes wrong before the system crashes?
5. Why should you test your speed test with empty code first?

<details>
<summary>Answers to questions 1, 2 and 4</summary>

**Question 1:** 1,000 ÷ 20 = 50 a second. 400 ÷ 50 = 8 servers, plus a spare.

**Question 2:** 1,000 ÷ 50 = 20 jobs, including the last one.

**Question 4:** everyone waits longer and longer, and the system itself slows down. Running out of memory is only the last step.

</details>
