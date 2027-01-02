---
title: "It's all a numbers game: notes"
prev: {"link":"/system-design-interactive/asynchronism/","label":"Asynchronism"}
next: {"link":"/system-design-interactive/communication/","label":"Communication"}
---

It's a busy Saturday, and the queue in your coffee shop reaches the door. You could hire a second barista. You could ask the first one to work faster. Or you could lock the door and tell people to come back later. Which of the three is the right choice?

You can't know until you have some numbers, and that is the whole point of Martin Thompson's talk [It's all a numbers game](https://www.youtube.com/watch?v=1KRYH75wgy4) (48 minutes). He believes that scaling a system is about cost, and not only about technology. So you shouldn't guess. You should measure what one machine can do, find out what makes the work wait, and then do the maths.

These notes follow the talk in the order he gives it, rewritten in plain words. Times like [20:38](https://www.youtube.com/watch?v=1KRYH75wgy4&t=1238s) open the video at that point.

## Start with a coffee shop

*This example is our own, and it shows you the idea before we get to the details.*

Your barista needs **2 minutes** for each coffee, so the shop can make **30 coffees an hour**. Let's compare a quiet day with a busy one.

| | On a quiet day | On a busy day |
|---|---|---|
| **How many customers arrive each hour?** | 20 | 45 |
| **How many coffees are made each hour?** | 20 | 30 |
| **How long is the queue after 2 hours?** | It is short. | 30 people are waiting. |
| **How long does the last person wait?** | They wait a few minutes. | They wait 60 minutes. |

On the busy day, 15 more people join the queue every hour than leave it. This means that the queue will never clear by itself, and now you can compare your three choices.

1. **You can add a barista.** The queue clears, but you have to pay another salary.
2. **You can work faster.** If one coffee takes 1 minute, the same barista makes 60 an hour, and that is enough.
3. **You can limit the queue.** You let 5 people wait and ask everybody else to come back later. You lose some customers, but nobody inside waits for more than about 10 minutes.

Software works in the same way. The barista is your server, and the customers are the requests.

## What does "scaling well" mean?

[0:50](https://www.youtube.com/watch?v=1KRYH75wgy4&t=50s) When you get more work, your costs will rise. The question is how fast they rise.

<figure class="sketch"><div><svg class="diagram" data-original="numbers-cost" viewBox="0 0 480 290" style="max-width:600px" role="group" aria-label="A chart of cost against amount of work. The bad line rises faster and faster. The fine line is straight. The good line rises more and more slowly."><defs><marker id="d-numbers-cost" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-numbers-cost-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker><marker id="d-numbers-cost-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-numbers-cost-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="- -" d="M50 250V20" marker-end="url(#d-numbers-cost)"/><path class="edge" data-ends="- -" d="M50 250H460" marker-end="url(#d-numbers-cost)"/><path class="edge c-red" data-ends="- -" d="M50 250C160 240 220 190 245 40"/><path class="edge c-blue" data-ends="- -" d="M50 250L360 75"/><path class="edge c-green" data-ends="- -" d="M50 250C130 190 230 165 380 158"/><text x="4" y="51.3" font-size="15" class="small"><tspan x="4">Cost</tspan></text><text x="330" y="285.3" font-size="15" class="small"><tspan x="330">Amount of work</tspan></text><text x="252" y="49.3" font-size="15" class="small"><tspan x="252">Bad</tspan></text><text x="368" y="77.3" font-size="15" class="small"><tspan x="368">Fine</tspan></text><text x="388" y="163.3" font-size="15" class="small"><tspan x="388">Good</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red" d="M1 9H33"/></svg><span>Each new customer costs more than the last one</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H33"/></svg><span>Each new customer costs the same</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H33"/></svg><span>Each new customer costs less than the last one</span></li></ul></div></figure>

On the red line, each new customer costs you more than the last one, so your own success will ruin you. On the blue line, twice the work costs twice as much, and that is fine. On the green line, each new customer costs less than the one before, and that is where you want to be.

[1:20](https://www.youtube.com/watch?v=1KRYH75wgy4&t=80s) This doesn't mean that you always need a clever design. A plank of wood is a perfectly good bridge over a small stream, but it won't get you from one island to another. A simple design is right for a small job.

[3:15](https://www.youtube.com/watch?v=1KRYH75wgy4&t=195s) He has one favourite question, which is "**if I add one more server, how much more work can I do?**" He says that hardly anybody can answer it. If you don't know that number, buying more servers is just burning money.

## Measure first

### Keep the main logic separate

[4:21](https://www.youtube.com/watch?v=1KRYH75wgy4&t=261s) He suggests that you build the core of your business on its own, without mixing in databases or networks. You can then test it and measure it alone. You can also change the way you store your data later, without having to rewrite everything.

### Test speed properly

[6:27](https://www.youtube.com/watch?v=1KRYH75wgy4&t=387s) Many speed tests give you a number that you can't trust. Three habits will help you to avoid this.

- **You should test the test itself.** Run it first against empty code that answers immediately. If even that isn't fast enough, then the test is the slow part, and he finds that this happens often.
- **You should use realistic data.** If you test with the same customer every time, the answer comes from a cache, and the result looks far too good.
- **You should use a profiler.** This is a tool that shows you where the time really goes.

### Fix the biggest problem first

[8:55](https://www.youtube.com/watch?v=1KRYH75wgy4&t=535s) When people find several problems, they often start with the second or the third one, because it's easier to fix. But the smaller problems may only exist because of the biggest one. So fix the biggest one first, and then measure again before you do anything else.

### Code or hardware?

[9:43](https://www.youtube.com/watch?v=1KRYH75wgy4&t=583s) Suppose that your system is 20 to 30% slower than it needs to be. You can improve the code, or you can add a server, and you should compare what each of them costs.

| | You improve the code | You add a server |
|---|---|---|
| **What does it cost?** | It costs the time of your developers. | It costs money every month. |
| **What is the risk?** | You may break something. | The risk is low. |
| **When is it better?** | There is one clear slow part. | The fix is complicated or risky. |

If you know how much one server can do, this is an easy decision.

## Know what happens as work grows

[10:46](https://www.youtube.com/watch?v=1KRYH75wgy4&t=646s) He once helped a bank whose website crashed every time it opened to customers. He asked whether anybody had tested it with more than one person at a time. Nobody had.

Code can behave very differently when there is more work. Some code is fast with 10 items and terrible with 10,000, because it compares every item with every other one.

[13:26](https://www.youtube.com/watch?v=1KRYH75wgy4&t=806s) The most common trap looks completely harmless. It's a button that says "show me all my transactions". Without a limit, the answer grows a little every day, forever. You should always ask for a fixed amount, such as 100 rows at a time.

## Contention: the biggest problem

[14:15](https://www.youtube.com/watch?v=1KRYH75wgy4&t=855s) The biggest problem of all is called **contention**. It happens when many things need the same thing at the same moment, so they all have to wait in a queue for it. Adding servers doesn't help, because the shared thing is still the limit.

| Where it happens | What everybody is waiting for | What helps |
|---|---|---|
| **Inside a program** | They are waiting for a lock. | You can give the work to one thread through a queue. |
| **In the database** | They are waiting for one shared table. | You can put a service in front that caches the data, and you can [split the data up](/system-design-interactive/database/#sharding). |
| **In the whole system** | They are waiting for one machine that all the traffic passes through. | You can have more than one way in. |

[14:32](https://www.youtube.com/watch?v=1KRYH75wgy4&t=872s) Sometimes the tool that controls the sharing is worse than the work itself. A tiny job may need only a thousand steps, while waiting for its lock costs millions of them.

[28:14](https://www.youtube.com/watch?v=1KRYH75wgy4&t=1694s) His favourite example is logging. In one program, a single thread needed 16 microseconds to write a line to the log. When two threads were writing, each line took 35 microseconds. Every thread in the program was standing in the same queue, just to write down what it was doing.

## Queues are everywhere

[20:38](https://www.youtube.com/watch?v=1KRYH75wgy4&t=1238s) You have queues in your system even if you never added any. There are queues in the network, behind every lock, and in front of every group of threads. Since you can't avoid them, you should make them visible and manage them.

The first thing you want to know about a queue is how long you will have to wait. If every job takes the same time, the 10th job in the queue is finished after 10 times that long. This is a simple use of something called **Little's law**:

> Items in the system = items arriving each second × seconds each one stays

If 100 requests arrive every second and each of them stays for half a second, for example, then 50 of them are inside at any moment. When you know two of the three numbers, you can always work out the third.

### Always limit a queue

[23:23](https://www.youtube.com/watch?v=1KRYH75wgy4&t=1403s) A queue without a limit grows until the memory is full and the system crashes. Long before that happens, everything gets slower and slower.

[24:45](https://www.youtube.com/watch?v=1KRYH75wgy4&t=1485s) A limit lets you promise a response time. Suppose that each job takes 10 ms, and that you want everybody to get an answer within 200 ms. Since 200 ÷ 10 is 20, you should allow at most **20 jobs** in the queue.

### Back pressure

[25:01](https://www.youtube.com/watch?v=1KRYH75wgy4&t=1501s) This raises the question of what should happen when the queue is full. The answer is that you stop accepting work, and you let that message travel all the way back to the start. This is called **back pressure**.

<figure class="sketch"><div><svg class="diagram" data-original="numbers-pressure" viewBox="0 0 480 430" style="max-width:600px" role="group" aria-label="Users send work to a gateway, then to queue 1, a service, queue 2 and slow storage. Because the storage is slow, queue 2 fills up, the service stops, queue 1 fills up, and the gateway tells users that it is busy."><defs><marker id="d-numbers-pressure" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-numbers-pressure-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-numbers-pressure-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M143 34H217" marker-end="url(#d-numbers-pressure-blue)"/><path class="edge dash c-red" data-ends="- -" d="M217 56H143" marker-end="url(#d-numbers-pressure-red)"/><path class="edge c-blue" data-ends="- -" d="M275 74V125" marker-end="url(#d-numbers-pressure-blue)"/><path class="edge dash c-red" data-ends="- -" d="M300 125V74" marker-end="url(#d-numbers-pressure-red)"/><path class="edge c-blue" data-ends="- -" d="M275 195V241" marker-end="url(#d-numbers-pressure-blue)"/><path class="edge dash c-red" data-ends="- -" d="M300 241V195" marker-end="url(#d-numbers-pressure-red)"/><path class="edge c-blue" data-ends="- -" d="M217 266H148" marker-end="url(#d-numbers-pressure-blue)"/><path class="edge dash c-red" data-ends="- -" d="M148 288H217" marker-end="url(#d-numbers-pressure-red)"/><path class="edge c-blue" data-ends="r d" d="M80 309V345" marker-end="url(#d-numbers-pressure-blue)"/><g class="box user" data-id="u"><rect x="20" y="19" width="120" height="50" rx="6"/><text x="80" y="50.6" font-size="19" text-anchor="middle"><tspan x="80">Users</tspan></text></g><g class="box app" data-id="g"><rect x="220" y="17" width="130" height="54" rx="6"/><text x="285" y="50.6" font-size="19" text-anchor="middle"><tspan x="285">Gateway</tspan></text></g><g class="box gone" data-id="q"><rect x="220" y="128" width="130" height="64" rx="6"/><text x="285" y="155.3" font-size="19" text-anchor="middle"><tspan x="285">Queue 1</tspan><tspan x="285" dy="22.8">(full)</tspan></text></g><g class="box app" data-id="s"><rect x="220" y="244" width="130" height="64" rx="6"/><text x="285" y="271.3" font-size="19" text-anchor="middle"><tspan x="285">Service</tspan><tspan x="285" dy="22.8">(waiting)</tspan></text></g><g class="box gone" data-id="r"><rect x="15" y="244" width="130" height="64" rx="6"/><text x="80" y="271.3" font-size="19" text-anchor="middle"><tspan x="80">Queue 2</tspan><tspan x="80" dy="22.8">(full)</tspan></text></g><g class="box db" data-id="d"><path d="M15 360a65 12 0 0 1 130 0v52a65 12 0 0 1 -130 0z"/><path class="lid" d="M15 360a65 12 0 0 0 130 0"/><text x="80" y="389.3" font-size="19" text-anchor="middle"><tspan x="80">Storage</tspan><tspan x="80" dy="22.8">(slow)</tspan></text></g><text x="156" y="81.3" font-size="15" class="small"><tspan x="156">"Busy"</tspan></text><text x="218" y="107.3" font-size="15" class="small"><tspan x="218">Work</tspan></text><text x="312" y="107.3" font-size="15" class="small"><tspan x="312">Stop</tspan></text><text x="218" y="225.3" font-size="15" class="small"><tspan x="218">Work</tspan></text><text x="312" y="225.3" font-size="15" class="small"><tspan x="312">Stop</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The people sending requests</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A program that passes work on</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A queue that is full</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The slow part that causes the problem</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Work moves forward</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red dash" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>The message to stop moves back</span></li></ul></div></figure>

The blue arrows show the work moving forward, and the red arrows show the message to stop moving back.

1. The storage is slow, so queue 2 fills up.
2. The service can't add anything to queue 2, so it stops taking work from queue 1.
3. Queue 1 fills up as well, so the gateway tells new users "we're busy, please try again later". On the web, this is the HTTP code 503.

[26:07](https://www.youtube.com/watch?v=1KRYH75wgy4&t=1567s) He compares this to a coffee shop that lets in only a certain number of people. The people inside get good service, and the others are politely asked to come back later. The guide also covers this idea under [back pressure](/system-design-interactive/asynchronism/#back-pressure).

### Test until it breaks

[40:21](https://www.youtube.com/watch?v=1KRYH75wgy4&t=2421s) You should push your system past its limit on purpose and watch what it does. The picture shows the two things that can happen.

<figure class="sketch"><div><svg class="diagram" data-original="numbers-overload" viewBox="0 0 480 270" style="max-width:600px" role="group" aria-label="A chart of finished work against work arriving. With limits, finished work rises and then stays level at the maximum. Without limits, it rises and then falls quickly."><defs><marker id="d-numbers-overload" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-numbers-overload-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-numbers-overload-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="- -" d="M50 230V20" marker-end="url(#d-numbers-overload)"/><path class="edge" data-ends="- -" d="M50 230H460" marker-end="url(#d-numbers-overload)"/><path class="edge c-green" data-ends="- -" d="M50 230L200 80C215 66 230 64 250 64H330"/><path class="edge dash c-red" data-ends="- -" d="M200 80C235 48 255 70 275 130S300 215 330 222"/><text x="62" y="27.3" font-size="15" class="small"><tspan x="62">Work finished</tspan></text><text x="350" y="265.3" font-size="15" class="small"><tspan x="350">Work arriving</tspan></text><text x="340" y="54.3" font-size="15" class="small"><tspan x="340">With limits:</tspan><tspan x="340" dy="18.0">stays level</tspan></text><text x="340" y="186.3" font-size="15" class="small"><tspan x="340">Without limits:</tspan><tspan x="340" dy="18.0">collapses</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H33"/></svg><span>A system that limits its queues</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red dash" d="M1 9H33"/></svg><span>A system that accepts everything</span></li></ul></div></figure>

At first, both systems finish more work as more work arrives. Then they reach their limit. The green system turns away the extra work and keeps going at full speed. The red system accepts everything, chokes on it, and ends up finishing almost nothing.

[41:25](https://www.youtube.com/watch?v=1KRYH75wgy4&t=2485s) You should also test what happens when something fails under heavy load. A spare machine that takes over nicely on a quiet day may fail on a busy one.

## Separate reading from writing

[31:08](https://www.youtube.com/watch?v=1KRYH75wgy4&t=1868s) People who only want to read shouldn't have to wait for people who are writing. You can separate them by letting one model accept all the changes. It then sends every change as an event to several copies, and those copies do nothing except answer questions.

<figure class="sketch"><div><svg class="diagram" data-original="numbers-cqrs" viewBox="0 0 480 310" style="max-width:600px" role="group" aria-label="Writers send changes to the main model. The main model sends events to three read copies. Readers ask the read copies."><defs><marker id="d-numbers-cqrs" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-numbers-cqrs-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-orange" d="M0 0L10 5L0 10z"/></marker><marker id="d-numbers-cqrs-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-orange" data-ends="- -" d="M138 40H237" marker-end="url(#d-numbers-cqrs-orange)"/><path class="edge dash" data-ends="m a" d="M295 68C295 101.5 80 101.5 80 135" marker-end="url(#d-numbers-cqrs)"/><path class="edge dash" data-ends="m b" d="M320 68C320 101.5 240 101.5 240 135" marker-end="url(#d-numbers-cqrs)"/><path class="edge dash" data-ends="m c" d="M345 68C345 101.5 400 101.5 400 135" marker-end="url(#d-numbers-cqrs)"/><path class="edge c-blue" data-ends="- -" d="M178 275C110 270 82 240 80 195" marker-end="url(#d-numbers-cqrs-blue)"/><path class="edge c-blue" data-ends="- -" d="M240 248V195" marker-end="url(#d-numbers-cqrs-blue)"/><path class="edge c-blue" data-ends="- -" d="M302 275C370 270 398 240 400 195" marker-end="url(#d-numbers-cqrs-blue)"/><g class="box user" data-id="w"><rect x="15" y="15" width="120" height="50" rx="6"/><text x="75" y="46.6" font-size="19" text-anchor="middle"><tspan x="75">Writers</tspan></text></g><g class="box app" data-id="m"><rect x="240" y="13" width="160" height="54" rx="6"/><text x="320" y="46.6" font-size="19" text-anchor="middle"><tspan x="320">Main model</tspan></text></g><g class="box cache" data-id="a"><rect x="12" y="138" width="136" height="54" rx="6"/><text x="80" y="171.7" font-size="19" text-anchor="middle"><tspan x="80">Read copy 1</tspan></text></g><g class="box cache" data-id="b"><rect x="172" y="138" width="136" height="54" rx="6"/><text x="240" y="171.7" font-size="19" text-anchor="middle"><tspan x="240">Read copy 2</tspan></text></g><g class="box cache" data-id="c"><rect x="332" y="138" width="136" height="54" rx="6"/><text x="400" y="171.7" font-size="19" text-anchor="middle"><tspan x="400">Read copy 3</tspan></text></g><g class="box user" data-id="r"><rect x="180" y="250" width="120" height="50" rx="6"/><text x="240" y="281.6" font-size="19" text-anchor="middle"><tspan x="240">Readers</tspan></text></g><text x="154" y="27.3" font-size="15" class="small"><tspan x="154">Changes</tspan></text><text x="384" y="91.3" font-size="15" class="small"><tspan x="384">Events</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>People</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The model that accepts changes</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A copy that only answers questions</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-orange" d="M1 9H27"/><path class="head c-orange" d="M24 4L33 9L24 14z"/></svg><span>A change is written</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge dash" d="M1 9H27"/><path class="head" d="M24 4L33 9L24 14z"/></svg><span>Events keep the copies up to date</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Somebody reads</span></li></ul></div></figure>

If you need to answer more questions, you simply add more copies. This design is called **CQRS**, and when you also store all the events, it's called **event sourcing**. You do have to accept that the copies may be slightly behind.

### Add, don't overwrite

[32:32](https://www.youtube.com/watch?v=1KRYH75wgy4&t=1952s) When somebody moves house, your first thought is probably to change their address. He suggests that you add a new address with a start date instead. The old address isn't wrong, because it's still true for the time when they lived there.

This has several advantages. Disks are fast at adding things to the end, readers aren't disturbed, and facts that you have cached never become wrong.

## Cache, but keep it simple

[35:14](https://www.youtube.com/watch?v=1KRYH75wgy4&t=2114s) He tells a story about a shop that had a big rush every Sunday night. Its team kept adding products to cope with it. First they had one database, then they added another, and then they added two caches. The system became slow and complicated.

He did a single sum. The whole catalogue of the shop was only **a few hundred megabytes**, so it could fit into the memory of every server. The team removed most of the extra products, loaded the catalogue into each server, and added more servers only for the rush.

The lesson is that you should **do the sum before you add a product**. He has a name for the opposite, which is "CV-driven development". It means that you choose a technology because it will look good on your CV.

[37:40](https://www.youtube.com/watch?v=1KRYH75wgy4&t=2260s) Your data doesn't always have to be perfect, either. When somebody is searching for a hotel room, a list that is slightly old is good enough. You can check properly at the moment when they book.

## Know what your tools can do

[38:13](https://www.youtube.com/watch?v=1KRYH75wgy4&t=2293s) One team was proud that each of their servers could handle 800 requests a second. He had measured the same platform at **37,000**. When they used a profiler, they found a few slow spots, and they fixed them.

An engineer who builds bridges has to know how strong steel is. In the same way, you should know what your server, your database and your network are able to do. He calls this **mechanical sympathy**.

## Work with the business

[41:56](https://www.youtube.com/watch?v=1KRYH75wgy4&t=2516s) You can't plan for numbers that you don't know about. So ask the people who run the business what is coming. It could be a sale, a television advert or a launch in a new country.

Sometimes they will ask you for something very hard. He suggests that you don't say "no". Say "yes, and this is what it will cost", and let them decide.

## Use this in an interview

An interviewer wants to see how you reach your answer, so show them the sum and not only the result:

> "Say a server handles one request at a time, and each takes 10 ms. That's 100 a second. We expect 500, so we need at least 5, and I'd add a spare. If we cut it to 5 ms, 3 would do. I'd also limit the queue, so users get a quick 'busy' reply and not a long wait."

Real servers can handle many requests at once, so you should always say what you are assuming.

## What to keep in mind today

These points aren't from the talk.

- **You can usually trust a load balancer.** In the talk [18:31](https://www.youtube.com/watch?v=1KRYH75wgy4&t=1111s), he suggests that you avoid one, because all the traffic passes through it. Today's cloud load balancers run on many machines, so this is rarely the first problem you will have. They are still the normal choice, as the guide [explains](/system-design-interactive/load-balancer/).
- **Logging has improved.** Several libraries can now write the log in the background, so your code doesn't have to wait.
- **CQRS and event sourcing add real work.** You should use them only where reading and writing truly get in each other's way.

## Check yourself

Try these with a pen and paper before you open the answers.

1. A server needs 20 ms for each request and handles one at a time. How many requests can it handle each second? How many servers do you need for 400 a second?
2. Each job takes 50 ms, and no user should wait for more than 1 second. How long can the queue be?
3. Why doesn't it help to add web servers when all of them are waiting for the same database table?
4. Your queue has no limit. What goes wrong before the system crashes?
5. Why should you run your speed test against empty code first?

<details>
<summary>Show the answers</summary>

**Question 1:** One server can handle 1,000 ÷ 20, which is 50 requests a second. For 400 a second, you need 400 ÷ 50, which is 8 servers, and it's wise to add a spare.

**Question 2:** The queue can hold 1,000 ÷ 50, which is 20 jobs, including the last one.

**Question 3:** The table is the limit. More web servers only make the queue in front of the table longer.

**Question 4:** Everybody waits longer and longer, and the system itself slows down. Running out of memory is only the last step.

**Question 5:** It shows you how fast the test itself can go. If it's slow even with empty code, you would be measuring the test and not your system.

</details>
