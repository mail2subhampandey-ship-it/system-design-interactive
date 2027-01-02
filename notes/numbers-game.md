---
title: "It's all a numbers game: notes"
parent: asynchronism
section: Source(s) and further reading
next: communication
menu: Numbers game talk notes
video: 1KRYH75wgy4
beside: https://www.youtube.com/watch?v=1KRYH75wgy4
---

These notes follow Martin Thompson's talk [It's all a numbers game](https://www.youtube.com/watch?v=1KRYH75wgy4) (48 minutes) in the order he gives it, rewritten in plain words. Times like [t 20:38] open the video at that point.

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

[t 0:50] When you get more work, your costs should not rise just as fast.

{{numbers-cost}}

- **Bad:** each new customer costs more than the last one.
- **Fine:** twice the work costs twice as much.
- **Good:** each new customer costs less than the last one.

[t 1:20] A simple design is right for a small job. A plank of wood is a fine bridge over a stream, but not between two islands.

**The question to ask:** [t 3:15] if I add one more server, how much more work can I do? He says hardly anyone can answer. Without that number, buying more servers is just burning money.

## Measure first

### Keep the main logic separate

[t 4:21] Build the core of your business on its own, without mixing in databases or networks. Then you can test and measure it alone, and change the storage later without rewriting it.

### Test speed properly

[t 6:27] Three habits make a speed test worth trusting:

- **Test the test.** First run it against empty code that answers at once. If that isn't fast enough, the test itself is the slow part. He finds this is often the problem.
- **Use realistic data.** If you test with the same customer every time, the answer comes from a cache and looks far too good.
- **Use a profiler.** It shows where the time really goes.

### Fix the biggest problem first

[t 8:55] People often fix the second or third problem, because it's easier. But the smaller ones may only be caused by the biggest. Fix that one, and measure again.

### Code or hardware?

[t 9:43] Suppose you're 20 to 30% below your target. Compare the two costs:

| | Improve the code | Add a server |
|---|---|---|
| **Cost** | Developer time | Money every month |
| **Risk** | You may break something | Low |
| **Better when** | There's one clear slow part | The fix is complex or risky |

If you know what one server can do, this is an easy decision.

## Know what happens as work grows

[t 10:46] He once helped a bank whose website crashed whenever it opened to customers. He asked whether they had tested it with more than one person. They hadn't.

Some code is fast with 10 items and terrible with 10,000, because it compares every item with every other one.

**The most common trap:** [t 13:26] "show me all my transactions". With no limit, the answer grows forever. Always ask for a fixed amount, such as 100 rows at a time.

## Contention: the biggest problem

[t 14:15] **Contention** is when many things need the same thing at the same time. Everyone queues, and adding servers doesn't help, because the shared thing is still the limit.

| Where | What everyone waits for | What helps |
|---|---|---|
| **Inside a program** | A lock | Hand the work to one thread through a queue |
| **The database** | One shared table | Put a service in front that caches the data, and [split it up](guide:sharding) |
| **The whole system** | One machine that all traffic passes through | More than one way in |

[t 14:32] The tool that controls the sharing can be the worst part. A tiny job may take a thousand steps, while waiting for its lock costs millions.

[t 28:14] **His favourite example is logging.** One thread took 16 microseconds to write a log line. With two threads, it took 35. Every thread in the program was waiting to write to the same log.

## Queues are everywhere

[t 20:38] You have queues even if you didn't add any: in the network, behind every lock, and in front of every group of threads. So make them visible, and manage them.

**How long will I wait?** If each job takes a time *t*, the 10th job in the queue finishes after 10 × *t*. This is a simple use of **Little's law**:

> Items in the system = items arriving each second × seconds each one stays

For example, if 100 requests arrive each second and each stays 0.5 seconds, 50 are inside at any moment. If you know two of the numbers, you can work out the third.

### Always limit a queue

[t 23:23] A queue with no limit grows until the memory is full and the system crashes. Before that, everything gets slower and slower.

[t 24:45] With a limit, you can promise a response time:

- Each job takes 10 ms, and you want an answer within 200 ms.
- So allow at most **20** jobs in the queue.

### Back pressure

[t 25:01] What happens when the queue is full? Stop accepting work, and let that pass back to the start.

{{numbers-pressure}}

1. The storage is slow, so queue 2 fills up.
2. The service can't add to it, so it stops taking work from queue 1.
3. Queue 1 fills up, so the gateway tells new users "busy, try again later" (HTTP 503).

[t 26:07] He compares it to a coffee shop that lets in only so many people. Those inside get good service, and the others are asked to come back.

The guide covers this too, under [back pressure](guide:back-pressure).

### Test until it breaks

[t 40:21] Push the system past its limit and watch what it does:

{{numbers-overload}}

Test failures under heavy load too. [t 41:25] A spare machine that takes over well on a quiet day may fail on a busy one.

## Separate reading from writing

[t 31:08] Readers shouldn't have to wait for writers. Let one model take the changes, and send each change as an event to copies that only answer questions.

{{numbers-cqrs}}

Need to answer more questions? Add more copies. This is called **CQRS**, and storing the events is **event sourcing**. The copies may be slightly behind.

### Add, don't overwrite

[t 32:32] When someone moves house, don't change their address. Add a new one with a start date. The old one is still true for its time.

Adding at the end is fast for disks, doesn't disturb readers, and means cached facts never become wrong.

## Cache, but keep it simple

[t 35:14] A shop had a big rush on Sunday nights. Its team kept adding products: one database, then another, then two caches. It became slow and complicated.

He did one sum: the whole catalogue was only **a few hundred megabytes**. It fitted in the memory of every server. They removed most of the extra products, loaded the catalogue into each server, and added servers only for the rush.

**Do the sum before you add a product.** He calls the opposite "CV-driven development": choosing technology because it looks good on your CV.

[t 37:40] Data doesn't always have to be perfect, either. When someone searches for hotel rooms, a slightly old list is fine. Check properly when they book.

## Know what your tools can do

[t 38:13] A team was proud of 800 requests a second on each server. He had measured the same platform at **37,000**. They used a profiler, and found a few slow spots to fix.

An engineer who builds bridges must know how strong steel is. In the same way, you should know what your server, database and network can do. He calls this **mechanical sympathy**.

## Work with the business

[t 41:56] You can't plan for numbers you don't know. Ask what is coming: a sale, a television advert, a new country.

When they ask for something hard, don't say "no". Say "yes, and this is what it will cost".

## Use this in an interview

Show the sum, not just the answer:

> "Say a server handles one request at a time, and each takes 10 ms. That's 100 a second. We expect 500, so we need at least 5, and I'd add a spare. If we cut it to 5 ms, 3 would do. I'd also limit the queue, so users get a quick 'busy' reply and not a long wait."

Real servers handle many requests at once, so state your own assumption.

## What to keep in mind today

These points aren't from the talk:

- **He suggests avoiding a load balancer** [t 18:31], because everything passes through it. Today's cloud load balancers run on many machines, so this is rarely the first problem. They are still the normal choice, as the guide [explains](guide:load-balancer).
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
