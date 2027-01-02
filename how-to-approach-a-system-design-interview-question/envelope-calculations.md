# Back-of-the-envelope calculations: notes

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/how-to-approach-a-system-design-interview-question/envelope-calculations/
Our own notes, based on the work linked below.

These notes follow the High Scalability article [Use back-of-the-envelope calculations to choose the best design](http://highscalability.com/blog/2011/1/26/google-pro-tip-use-back-of-the-envelope-calculations-to-choo.html) (2011), rewritten in plain words. It explains a method taught by Jeff Dean of Google. The second half of this page is our own: the same method used on a full interview question.

**The article in one idea:** you don't have to build two designs to know which is faster. If you know how long the basic steps take, a few quick sums will tell you.

"Back of the envelope" means a sum so small you could do it on the back of an envelope. It should be roughly right, not exact.

## The times to know

These are the article's numbers. A nanosecond (ns) is too short to imagine, so the last column pretends that **1 ns lasts 1 second**.

| Step | Real time | If 1 ns were 1 second |
|---|---|---|
| Read from the processor's fastest cache | 0.5 ns | Half a second |
| Read from main memory | 100 ns | 1.7 minutes |
| Compress 1 KB | 10,000 ns | 3 hours |
| Send 2 KB over a 1 Gbps network | 20,000 ns | 6 hours |
| Read 1 MB from memory | 250,000 ns | 3 days |
| Go to another machine in the same data center and back | 500,000 ns (0.5 ms) | 6 days |
| Move a hard disk to the right place (a "seek") | 10 ms | 4 months |
| Read 1 MB from the network | 10 ms | 4 months |
| Read 1 MB from a hard disk | 30 ms | 1 year |
| Send a packet from California to the Netherlands and back | 150 ms | 5 years |

You don't need every number. Remember the order: **memory is fast, the network is slower, a hard disk is slower still, and another continent is the slowest.**

The guide has a [similar table](https://mail2subhampandey-ship-it.github.io/system-design-interactive/appendix/#latency-numbers-every-programmer-should-know). A few values differ, because the list has been updated over the years. For a quick estimate, that doesn't matter.

### What the numbers teach

- **Memory is fast and disks are slow.** This is why caches help so much.
- **Far away is slow.** Keep data near the people who use it.
- **Compressing is cheap.** It takes little time and can halve what you send.
- **Writing costs much more than reading.** The article says about 40 times more.
- **Data that everyone changes is expensive.** Writers must wait for each other, so let writes happen side by side where you can.

## The article's example: 30 pictures on a page

A search page shows 30 small pictures of 256 KB each, stored on hard disks. Which design is faster?

*Diagram: Design 1 loads 30 pictures one after another and takes about 560 milliseconds. Design 2 loads all 30 at once and takes about 18 milliseconds.*

**Design 1: one after another**

- 30 seeks × 10 ms = 300 ms
- 30 pictures × 256 KB ÷ 30 MB a second = about 256 ms
- Total: **about 560 ms**

**Design 2: all at once, from different disks**

- 1 seek = 10 ms
- 1 picture ÷ 30 MB a second = about 8 ms
- Total: **about 18 ms**

In real life some disks are slower than others, and you wait for the slowest. So the article expects 30 to 60 ms. That's still about ten times faster, and nobody had to build anything to find out.

Now you can ask more questions in the same way. Should we cache each picture, or the whole page? Should we make the small pictures in advance?

### Know your own numbers too

General numbers are only a start. Measure how long your own database and cache take. If one number is missing, build just that small part and time it.

## Do it in an interview

*From here on, the page is ours and not from the article.*

### Four shortcuts

| Shortcut | Why it helps |
|---|---|
| **A day is about 100,000 seconds** | It's really 86,400, but this is easy to divide by |
| **1 million a day is about 12 a second** | 10 million is about 120, and 100 million about 1,200 |
| **The busiest time is 2 to 3 times the average** | Design for the rush, not the average. This is a guess, so say so |
| **Thousand = KB, million = MB, billion = GB, trillion = TB** | 1 million × 1 KB = 1 GB |

With 100,000 seconds, 1 million a day becomes 10 a second and not 12. Both are fine.

### Example: a photo app

**Say your guesses first:**

- 10 million people use it every day
- Each person looks at 20 photos a day
- 1 in 10 people adds a photo each day
- A photo is 500 KB

**Then do the sums:**

| Question | Sum | Answer |
|---|---|---|
| Photos viewed each second | 10 million × 20 ÷ 100,000 | **2,000** |
| At the busiest time | 2,000 × 3 | **6,000** |
| Photos added each second | 1 million ÷ 100,000 | **10** |
| New storage each day | 1 million × 500 KB | **500 GB** |
| New storage each year, with 3 copies | 500 GB × 365 × 3 | **about 550 TB** |
| Data sent each second at the busiest time | 6,000 × 500 KB | **3 GB, or 24 Gbps** |

**Last, say what they mean.** This is the part that matters:

*Diagram: Users view photos through a CDN, 6,000 a second, which reads from an object store that grows 550 terabytes a year. Users add photos through web servers, 10 a second, which save the photo in the object store and its details in a database.*

- **10 uploads a second is small.** One database can record them, so you don't need to split it yet.
- **200 views for each upload.** This system is mostly reading, so spend your time on [caching](https://mail2subhampandey-ship-it.github.io/system-design-interactive/cache/).
- **24 Gbps is too much for a few web servers.** Serve photos from a [CDN](https://mail2subhampandey-ship-it.github.io/system-design-interactive/content-delivery-network/).
- **550 TB a year won't fit on one machine.** Keep photos in an object store, and only their details in the database.

### Common mistakes

- **Being too exact.** Say "about 2,000", not "2,314.8".
- **Mixing bits and bytes.** Networks are measured in bits. 1 byte is 8 bits, so 3 GB a second is 24 Gbps.
- **Forgetting copies.** Important data is usually stored three times.
- **Stopping at the number.** A sum that doesn't change your design is wasted time.

## What has changed since 2011

These points aren't from the article:

- **Most servers now use SSDs,** which have no seek. With the guide's SSD numbers, each picture takes about 0.4 ms, so even the slow design needs only about 12 ms. The simple design may now be good enough.
- **Networks inside data centers are faster,** often 10 Gbps or more.
- **Distance hasn't changed.** Light is no faster, so another continent is still about 150 ms away.

The method is still the same. Only the numbers have moved.

## Check yourself

1. Your app gets 50 million requests a day. About how many is that each second?
2. 2 million users each store 1 KB of profile data. Does it fit in one server's memory?
3. A page needs 5 answers from other machines in the same data center, one after another. How long is spent travelling? What if you ask for all 5 at once?
4. A system stores 100,000 videos a day, 50 MB each, with 3 copies. How much storage does it need each day?
5. In the photo app, which number tells you to use a CDN?

<details>
<summary>Answers</summary>

**Question 1:** 50 million ÷ 100,000 = about 500. (The exact answer is 579.)

**Question 2:** 2 million × 1 KB = 2 GB. Yes, easily.

**Question 3:** 5 × 0.5 ms = 2.5 ms. All at once, about 0.5 ms.

**Question 4:** 100,000 × 50 MB = 5 TB. With 3 copies, 15 TB.

**Question 5:** the data sent each second, 24 Gbps at the busiest time.

</details>
