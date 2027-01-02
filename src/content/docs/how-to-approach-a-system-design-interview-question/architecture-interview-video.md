---
title: "Intro to architecture and systems design interviews: notes"
prev: {"link":"/system-design-interactive/how-to-approach-a-system-design-interview-question/","label":"How to approach a system design interview question"}
next: {"link":"/system-design-interactive/system-design-interview-questions-with-solutions/","label":"System design interview questions with solutions"}
---

You walk into an interview, and somebody asks you to design a system for 500 million people. You have 45 minutes and a whiteboard. Your first thought is that this is impossible, and you're right. Nobody can finish that system in 45 minutes, and the person asking knows it. So what are they really looking for?

Jackson Gabbard used to interview people at Facebook, and he answers that question in his video [Intro to Architecture and Systems Design Interviews](https://www.youtube.com/watch?v=ZgdS0EUmn70) (49 minutes). These notes follow the video in the order he explains it, rewritten in plain words. Times like [6:40](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=400s) open the video at that point.

His main message is that there is no single right answer. You are judged on how well you turn one big, vague problem into small, clear ones, and on whether you keep going when it gets hard.

## Why this interview matters

[1:06](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=66s) Coding interviews are mostly a matter of passing or failing, and they get you through the door. The architecture interview is different, because people's results are spread over a wide range. Companies use it to decide **your level**, and your level decides your salary and your equity.

The interview tries to measure technical leadership. The interviewer is asking themselves whether you could lead a team, and perhaps even several teams.

| | Coding interview | Architecture interview |
|---|---|---|
| **What is the problem like?** | It is clean and clear. | It is vague, and you only get a few details. |
| **What does an answer look like?** | It is either right or wrong. | There are a handful of good answers and many bad ones. |
| **What is the result?** | You pass or you fail. | You land somewhere on a wide scale. |
| **What does it show?** | It shows that you can code. | It shows how broad and how deep your knowledge is. |

## What the question looks like

[6:40](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=400s) You get a fuzzy problem, a few important details and some limits. This is the example he uses:

> Your mobile app has 500 million monthly active users on several platforms. Build a logging system so developers can send any data they need from the app to the server, to debug and measure it in production.

It sounds impossible, and it's meant to sound that way.

## Play to your strengths

[9:07](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=547s) Two people can give very different answers to this question, and both of them can be good.

- **A mobile engineer should talk about the phone.** They can think about battery life, mobile data, storage on the phone, keeping the screen responsive, and a simple API that other developers will enjoy using.
- **A distributed systems engineer should talk about the servers.** They can think about the huge number of writes, and about how to bring logs from many machines into one place.

An unusual answer is fine, and it can even help you, as long as you still cover the basics of the system.

[11:47](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=707s) You will also meet parts that you don't know well. He suggests that you do the parts you know first, and then say openly which part is less familiar to you. The interviewer wants to find out where your knowledge ends, so admitting it doesn't ruin your chances. Avoiding the subject doesn't help you either.

## Break the number down

[14:11](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=851s) You will never be given enough information at the start. Your job is to ask about the details until they become useful.

[15:31](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=931s) Take the number "500 million users a month". It sounds impressive, but it can't tell you how many servers to buy. What you really need to know is your **peak traffic**, which is the busiest moment that your system has to survive.

It's tempting to divide the users by the number of seconds in a month, but that gives you the wrong picture. People don't use an app evenly through the day. Most people in one region come home and open the app at about the same time, so there are busy hours and quiet hours.

This is why you should ask the interviewer some questions. Are the users all over the world, or mostly in one region? How many of them come back every day?

[18:13](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=1093s) Once you have some answers, you can estimate one step at a time.

<figure class="sketch"><div><svg class="diagram" data-original="interview-estimate" viewBox="0 0 410 640" style="max-width:460px" role="group" aria-label="500 million people use the app in a month. 70% of them come every day, which is 350 million. 70% of those come in the busiest hour, which is 245 million. Divided by 3,600 seconds, that is about 68,000 each second. Divided by 1,000 for each server, that is about 68 servers."><defs><marker id="d-interview-estimate" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="m d" d="M160 71V142" marker-end="url(#d-interview-estimate)"/><path class="edge" data-ends="d h" d="M160 206V274" marker-end="url(#d-interview-estimate)"/><path class="edge" data-ends="h s" d="M160 344V414" marker-end="url(#d-interview-estimate)"/><path class="edge" data-ends="s v" d="M160 484V562" marker-end="url(#d-interview-estimate)"/><g class="box user" data-id="m"><rect x="10" y="10" width="300" height="60" rx="6"/><text x="160" y="46.6" font-size="19" text-anchor="middle"><tspan x="160">500 million a month</tspan></text></g><g class="box user" data-id="d"><rect x="10" y="145" width="300" height="60" rx="6"/><text x="160" y="181.7" font-size="19" text-anchor="middle"><tspan x="160">350 million a day</tspan></text></g><g class="box user" data-id="h"><rect x="10" y="277" width="300" height="66" rx="6"/><text x="160" y="305.3" font-size="19" text-anchor="middle"><tspan x="160">245 million in the</tspan><tspan x="160" dy="22.8">busiest hour</tspan></text></g><g class="box net" data-id="s"><rect x="10" y="417" width="300" height="66" rx="6"/><text x="160" y="445.3" font-size="19" text-anchor="middle"><tspan x="160">About 68,000</tspan><tspan x="160" dy="22.8">each second</tspan></text></g><g class="box new" data-id="v"><rect x="10" y="565" width="300" height="60" rx="6"/><text x="160" y="601.6" font-size="19" text-anchor="middle"><tspan x="160">About 68 servers</tspan></text></g><text x="180" y="113.3" font-size="15" class="small"><tspan x="180">70% come every day</tspan></text><text x="180" y="236.3" font-size="15" class="small"><tspan x="180">70% of those come</tspan><tspan x="180" dy="18.0">in the busiest hour</tspan></text><text x="180" y="385.3" font-size="15" class="small"><tspan x="180">Divide by 3,600 seconds</tspan></text><text x="180" y="530.3" font-size="15" class="small"><tspan x="180">1,000 on each server</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A number of people</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The traffic you must survive</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The answer you can plan with</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge" d="M1 9H27"/><path class="head" d="M24 4L33 9L24 14z"/></svg><span>One small step of the sum</span></li></ul></div></figure>

1. Suppose that 70% of the monthly users come every day. That makes **350 million people a day**.
2. Suppose that 70% of those people come in the busiest hour. That makes **245 million people in one hour**.
3. An hour has 3,600 seconds, so about **68,000 people arrive every second**.
4. Suppose that one badly optimized server can handle 1,000 of them. Then you need about **68 servers**.

Look at what just happened. A frightening number has become something that you can plan for.

**We have one remark about step 3.** He calls the 68,000 "concurrent users", but strictly speaking, it's the number of people who *arrive* every second. If each of them stays for a while, more people are online at the same moment. With a visit of 10 seconds, for example, about 680,000 people would be online at once. In an interview, it's good to say which of the two you mean.

### Is it fine to make up numbers?

[21:48](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=1308s) Yes, it is. Nobody expects you to guess the company's real traffic. The interviewer wants to see you make steady progress with sensible estimates.

It doesn't matter if your answer is wrong by a factor of two, because you could buy more servers or grow into the extra ones. What doesn't work is to say "about a million servers" without any reasoning behind it.

## How much data should you send?

[24:46](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=1486s) The next question is how much data each person's phone should send. You could simply guess, but it's better to look for real limits.

You can ask what a person would accept, because nobody wants an app that quietly uses 5 MB every second. You can also ask what a person is able to do, because there is a limit to how many messages, taps and photos fit into one minute. He compares three levels of answer.

| Level | What the answer sounds like |
|---|---|
| **Beginner** | "Maybe it's half a megabyte a minute?" |
| **Better** | "A person does about 100 things a minute, and each of them needs this many numbers and words, so we need this much data." |
| **Best** | "Here is the most that we *should* use, because we respect the people who are paying for the data." |

[28:00](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=1680s) Half a megabyte a minute doesn't sound like much, but it adds up to 30 MB for one hour of use. On a slow or expensive connection, that really hurts. For this reason, the best approach is to choose a limit first, such as 10 to 20 KB a minute, and then to design the system around it. **Being able to log more doesn't mean that you should.**

An answer like this shows that you're thinking about the product and the people who use it, and not only about the technology.

## What is still left to cover

[29:55](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=1795s) The estimate is only the foundation, and there is much more to talk about. This is why broad knowledge helps you.

- **You can talk about the phone.** Each platform is different, and you have to decide whether to send logs only on Wi-Fi or on mobile data as well.
- **You can talk about the journey to the server.** This includes the API, the protocol, compression and encryption.
- **You can talk about the server itself.** It has several parts, you have to choose the technology for them, and you need a way to update them.
- **You can talk about storage.** You might keep logs in full detail for 3 days, and then keep less and less detail until they are 30 days old.
- **You can talk about the developers who read the logs.** They need a way to search through them.
- **You can talk about privacy.** You should know whether any private data is logged, and whether it's deleted when a user asks for that.
- **You can talk about cost.** You need to know how many people and how much time it takes to build, and how much it costs to run.

## Keep going

[32:04](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=1924s) You are in the driver's seat during this interview. Treat it like a talk in which you explain how the system is going to work, and don't wait for the interviewer to tell you what comes next.

Everybody gets stuck at some point. When it happens to you, first say out loud what you have so far. Then talk the problem through with the interviewer, as you would with a colleague. If you're still stuck, ask for a hint. A hint costs you a little, but five silent minutes at the whiteboard cost you far more.

[33:57](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=2037s) The topic may also be far away from your own field. This is fair, because the interviewer wants to see how you use everything you know. If you say "I don't know this piece, but I think it needs these parts, because I once built something similar", you show leadership. If you say "this isn't my specialty", you don't.

## If you fail

[35:18](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=2118s) One weak architecture interview isn't the end of the world. If you only have a year or two of experience, good coding and real effort can still get you the job. Refusing to try is worse than doing badly, because it tells the interviewer that you give up.

[37:11](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=2231s) He tells a true story about a candidate whom everybody liked. The candidate's coding was excellent, and the team wanted to hire him. But in the architecture interview, he kept asking "and then what?", and he had to be pushed from one step to the next. In the end, a director said no. After eight years of work, this person was still waiting to be told what to do next.

The lesson is that you should practise pushing yourself forward before the interview, and not only during it.

## How to get better

[41:14](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=2474s) You should expect the interview to feel hard. It is built to find your limits, so if you walk out thinking "I really had to dig deep", it probably went well.

[42:48](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=2568s) You may worry that your own job has no large systems to learn from. He points out that even inside big companies, most people don't solve these problems every day. They learn by listening to colleagues who explain their systems, and you can get almost the same thing in public. Engineering blogs are a good place to start, especially the blog of the company you want to join, and the guide has [a list of them](/system-design-interactive/appendix/#company-engineering-blogs). Conference talks are useful too. You can also read white papers. A friend of his, who helped to create a well-known file system, reads them with colleagues over lunch.

None of this is cheating. You are simply preparing for the job a little early.

[47:33](https://www.youtube.com/watch?v=ZgdS0EUmn70&t=2853s) He ends with some encouragement. Where you studied matters less than what you can do. Google rejected him before Facebook hired him, and later Google's own recruiters were writing to him. So keep going.

## Check yourself

Try to answer these before you open the answers. A pen and paper will help with the second one.

1. Why is "500 million monthly users" not enough to plan your servers?
2. An app has 100 million monthly users. Half of them come every day, and 40% of those come in the busiest hour. About how many people arrive every second?
3. What is the best way to decide how much data to log?
4. What should you do when you get stuck?

<details>
<summary>Show the answers</summary>

**Question 1:** It doesn't tell you how busy the busiest moment is, and that is the moment your servers have to survive.

**Question 2:** Half of 100 million is 50 million people a day. 40% of those is 20 million people in the busiest hour. When you divide that by 3,600 seconds, you get about **5,600 people every second**.

**Question 3:** You decide what is fair to the people who pay for the data, set that as a limit, and design the system around it.

**Question 4:** You say out loud what you have so far, and you talk it through with the interviewer. If that doesn't help, you ask for a hint.

</details>
