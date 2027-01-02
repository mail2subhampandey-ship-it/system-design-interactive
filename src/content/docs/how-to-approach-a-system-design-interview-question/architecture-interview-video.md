---
title: "Intro to architecture and systems design interviews: notes"
prev: {"link":"/system-design-interactive/how-to-approach-a-system-design-interview-question/","label":"How to approach a system design interview question"}
next: {"link":"/system-design-interactive/system-design-interview-questions-with-solutions/","label":"System design interview questions with solutions"}
---

These notes follow Jackson Gabbard's [Intro to Architecture and Systems Design Interviews](https://www.youtube.com/watch?v=ZgdS0EUmn70) (49 minutes) in the order he explains it, rewritten in plain words. He interviewed people at Facebook. Times like [6:40](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=400s) open the video at that point.

**The video in one idea:** nobody can finish the problem in 45 minutes, and there is no right answer. You are judged on how well you turn a big, vague problem into small, clear ones, and on whether you keep going.

## Why this interview matters

[1:06](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=66s) Coding interviews are mostly pass or fail. They get you through the door. The architecture interview has a wide range of results, so companies use it to decide **your level**, and with it your salary and equity.

It measures technical leadership. Could you lead a team? Could you lead several?

| | Coding interview | Architecture interview |
|---|---|---|
| **Problem** | Clean and clear | Vague, with only a few details |
| **Answer** | Right or wrong | A handful of good answers, many bad ones |
| **Result** | Pass or fail | Anywhere on a wide scale |
| **Shows** | That you can code | How broad and how deep your knowledge is |

## What the question looks like

[6:40](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=400s) You get a fuzzy problem, a few important details and some limits. His example:

> Your mobile app has 500 million monthly active users on several platforms. Build a logging system so developers can send any data they need from the app to the server, to debug and measure it in production.

It sounds impossible. It is meant to.

## Play to your strengths

[9:07](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=547s) Different people should give different answers to the same question:

- **A mobile engineer** should think about battery, mobile data, storage on the phone, keeping the screen responsive, and a simple API for other developers.
- **A distributed systems engineer** should think about the huge number of writes, and how to bring logs from many machines into one place.

An unusual answer is fine, and can even help you, as long as you cover the basics of the system.

[11:47](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=707s) **For the parts you don't know:** do the parts you know first, then say openly which part is less familiar. The interviewer wants to see where your knowledge ends. Saying so doesn't ruin your chances. Avoiding it does not help you.

## Break the number down

[14:11](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=851s) You will not be given enough information. Your job is to question the details until they become useful.

[15:31](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=931s) "500 million a month" can't tell you how many servers to buy. What you need is **peak traffic**: the busiest moment you must survive.

Don't just divide by the seconds in a month. People don't use apps evenly through the day. Most people in one region come home and open the app at about the same time, so traffic has peaks and quiet periods.

**Ask the interviewer:** where are the users? All over the world, or mostly in one region? How many come back every day?

[18:13](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=1093s) Then estimate, one step at a time:

<svg class="diagram" data-original="interview-estimate" viewBox="0 0 410 640" style="max-width:460px" role="group" aria-label="500 million monthly users. 70% come every day: 350 million. 70% of those come in the busiest hour: 245 million. Divided by 3,600 seconds: about 68,000 each second. Divided by 1,000 per server: about 68 servers."><defs><marker id="d-interview-estimate" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="m d" d="M160 71V142" marker-end="url(#d-interview-estimate)"/><path class="edge" data-ends="d h" d="M160 206V274" marker-end="url(#d-interview-estimate)"/><path class="edge" data-ends="h s" d="M160 344V414" marker-end="url(#d-interview-estimate)"/><path class="edge" data-ends="s v" d="M160 484V562" marker-end="url(#d-interview-estimate)"/><g class="box user" data-id="m"><rect x="10" y="10" width="300" height="60" rx="6"/><text x="160" y="46.6" font-size="19" text-anchor="middle"><tspan x="160">500 million a month</tspan></text></g><g class="box app" data-id="d"><rect x="10" y="145" width="300" height="60" rx="6"/><text x="160" y="181.7" font-size="19" text-anchor="middle"><tspan x="160">350 million a day</tspan></text></g><g class="box app" data-id="h"><rect x="10" y="277" width="300" height="66" rx="6"/><text x="160" y="305.3" font-size="19" text-anchor="middle"><tspan x="160">245 million in the</tspan><tspan x="160" dy="22.8">busiest hour</tspan></text></g><g class="box net" data-id="s"><rect x="10" y="417" width="300" height="66" rx="6"/><text x="160" y="445.3" font-size="19" text-anchor="middle"><tspan x="160">About 68,000</tspan><tspan x="160" dy="22.8">each second</tspan></text></g><g class="box cache" data-id="v"><rect x="10" y="565" width="300" height="60" rx="6"/><text x="160" y="601.6" font-size="19" text-anchor="middle"><tspan x="160">About 68 servers</tspan></text></g><text x="180" y="113.3" font-size="15" class="small"><tspan x="180">70% come every day</tspan></text><text x="180" y="236.3" font-size="15" class="small"><tspan x="180">70% of those come</tspan><tspan x="180" dy="18.0">in the busiest hour</tspan></text><text x="180" y="385.3" font-size="15" class="small"><tspan x="180">Divide by 3,600 seconds</tspan></text><text x="180" y="530.3" font-size="15" class="small"><tspan x="180">1,000 on each server</tspan></text></svg>

1. 70% of monthly users come every day: **350 million**.
2. 70% of those come in the busiest hour: **245 million**.
3. Divide by 3,600 seconds in an hour: about **68,000 each second**.
4. If one badly optimized server handles 1,000, you need about **68 servers**.

A scary number has become something you can plan.

**A note on step 3:** he calls the 68,000 "concurrent users". Strictly, it is how many users *arrive* per second. If each one stays for a while, more are online at once: at 10 seconds each, about 680,000. In an interview, say which one you mean.

### Is it fine to make up numbers?

[21:48](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=1308s) Yes. Nobody expects you to guess the company's real traffic. They want to see steady progress using sensible estimates.

Being wrong by double is fine: you can buy more servers, or you will grow into the extra ones. Saying "about a million servers" with no reasoning is not.

## How much data should you send?

[24:46](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=1486s) Next: how much does each user log? Look for real limits.

- **What would a person accept?** Nobody wants an app using 5 MB every second in the background.
- **What can a person do?** There is a limit to how many messages, taps and photos fit into a minute.

| Answer | What it sounds like |
|---|---|
| **Beginner** | "Maybe half a megabyte a minute?" |
| **Better** | "About 100 actions a minute, each with this many numbers and words, so this much data" |
| **Best** | "Here is the most we *should* use, out of respect for the people paying for the data" |

[28:00](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=1680s) Half a megabyte a minute is 30 MB for an hour of use. On a slow or expensive connection that really hurts. So choose a limit, such as 10 to 20 KB a minute, and design the system around it. **Being able to log more doesn't mean you should.**

This shows you are thinking about the product, not only the technology.

## What is still left to cover

[29:55](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=1795s) Estimating is only the foundation. There is much more to discuss, which is why breadth matters:

- **On the device:** each platform, and whether to send on Wi-Fi only or also on mobile data
- **On the way:** the API, the protocol, compression and encryption
- **On the server:** its parts, the technology, and how you update it
- **Storage:** how long to keep logs. For example, full detail for 3 days, then less and less detail up to 30 days
- **Use:** how developers search and read the logs
- **Privacy:** is private data logged, and is it deleted when a user asks?
- **Cost:** how many people, how much time, and how much to run

## Keep going

[32:04](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=1924s) You are in the driver's seat. Treat it like a talk where you explain how the system will work. Don't wait to be told what comes next.

**If you get stuck:**

1. Say what you have so far, out loud.
2. Talk it through with the interviewer.
3. Still stuck? Ask for a hint. It costs you a little, but far less than five silent minutes at the whiteboard.

[33:57](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=2037s) The topic may be outside your area. That is fair, because they are testing how you use everything you know. "I don't know this piece, but I think it needs these parts, because of something I built before" shows leadership. "This isn't my specialty" does not.

## If you fail

[35:18](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=2118s) One weak architecture interview isn't the end. If you have only a year or two of experience, good coding and real effort can still get you the job. Refusing to try is worse than doing badly, because it tells them you give up.

[37:11](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=2231s) **A true story:** everyone liked one candidate and wanted to hire him. His coding was excellent. But in the architecture interview, he kept asking "and then what?" and had to be pushed along. A director said no: after eight years of work, he was still waiting to be told the next step.

The lesson is to push yourself before the interview, not only during it.

## How to get better

[41:14](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=2474s) Expect it to feel hard. The interview is built to find your limits, so "I had to dig deep" means it went well.

[42:48](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=2568s) **If your job has no large systems:** you can still learn. Even inside big companies, most people don't solve these problems every day. They learn by hearing colleagues explain their systems. You can get almost the same thing in public:

- Engineering blogs, especially from the company you want to join. The guide has [a list](/system-design-interactive/appendix/#company-engineering-blogs).
- Conference talks
- White papers. A friend of his who co-created a well-known file system reads them with colleagues over lunch

That isn't cheating. It is preparing for the job early.

[47:33](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=2853s) Where you studied matters less than what you can do. Google rejected him before Facebook hired him, and later Google's recruiters were writing to him. Keep going.

## Check yourself

1. Why is "500 million monthly users" not enough to plan servers?
2. An app has 100 million monthly users. 50% come daily, and 40% of those in the busiest hour. About how many arrive each second?
3. What is the "best" way to decide how much data to log?
4. What should you do when you are stuck?

<details>
<summary>Answer to question 2</summary>

100 million × 50% = 50 million a day. 50 million × 40% = 20 million in the busiest hour. 20 million ÷ 3,600 ≈ **5,600 each second**.

</details>
