---
title: "Back-of-the-envelope calculations: notes"
prev: {"link":"/system-design-interactive/how-to-approach-a-system-design-interview-question/","label":"How to approach a system design interview question"}
next: {"link":"/system-design-interactive/system-design-interview-questions-with-solutions/","label":"System design interview questions with solutions"}
---

Two engineers are arguing about how to load a page of 30 pictures. One wants to load them one after another, because the code is simple. The other wants to load them all at once, because it should be faster. They could spend two weeks building both versions to find out who is right, or they could settle it in one minute with a pen and the back of an envelope.

This page teaches you the one-minute way. The first half follows the High Scalability article [Use back-of-the-envelope calculations to choose the best design](http://highscalability.com/blog/2011/1/26/google-pro-tip-use-back-of-the-envelope-calculations-to-choo.html) (2011), which explains a method taught by Jeff Dean of Google. We have rewritten it in plain words. The second half is our own, and it uses the same method on a full interview question.

The sums are called "back-of-the-envelope" because they are small enough to fit on one. They only need to be roughly right. You aren't trying to predict the exact speed of a system, because you only want to know which design is clearly better.

## How long do things take?

Before you can compare two designs, you need a feeling for how long the basic steps take. The article gives a list of times that every engineer should know.

The difficulty is that these times are far too short to imagine. To make them easier to feel, the last column of this table slows everything down and pretends that **one nanosecond lasts one whole second**.

| What the computer does | The real time | If 1 ns lasted 1 second |
|---|---|---|
| It reads from the processor's fastest cache | 0.5 ns | Half a second |
| It reads from main memory | 100 ns | 1.7 minutes |
| It compresses 1 KB of data | 10,000 ns | 3 hours |
| It sends 2 KB over a 1 Gbps network | 20,000 ns | 6 hours |
| It reads 1 MB from memory | 250,000 ns | 3 days |
| It asks another machine in the same data center and gets a reply | 500,000 ns (0.5 ms) | 6 days |
| A hard disk moves to the right place, which is called a "seek" | 10 ms | 4 months |
| It reads 1 MB from the network | 10 ms | 4 months |
| It reads 1 MB from a hard disk | 30 ms | 1 year |
| It sends a packet from California to the Netherlands and back | 150 ms | 5 years |

Look at how large the differences are. If reading from memory felt like waiting a couple of minutes, then a single hard disk seek would feel like waiting four months, and a message to another continent would take five years to come back.

You don't need to remember every number, but you should remember the order. Memory is fast, the network is slower, a hard disk is slower again, and another continent is the slowest of all.

The guide has a [similar table](/system-design-interactive/appendix/#latency-numbers-every-programmer-should-know), and you may notice that a few of its values are different. The list has been updated over the years, and the small differences don't matter for a quick estimate.

### What these numbers teach us

Once you can feel these times, several common design choices start to make sense.

- **Caches help so much because memory is far faster than a disk.** Every time you answer from memory, you save a trip to somewhere much slower.
- **Data should live close to the people who use it.** You can write faster code, but you can't make the distance between two continents any shorter.
- **Compressing data is usually worth it.** It takes very little time, and it can halve the amount you have to send.
- **Writing is much more expensive than reading.** The article says that a write costs about 40 times more, so you should plan for your writes early.
- **Data that everyone changes will slow you down.** When many writers need the same piece of data, they have to wait for each other. Try to design your system so that writes can happen side by side.

## Settling the argument about the 30 pictures

Now we can return to the two engineers, whose problem is the example in the article. The page shows 30 pictures of 256 KB each, and the pictures are stored on hard disks.

In the picture, orange is the time a disk spends seeking and blue is the time it spends reading.

<figure class="sketch"><div><svg class="diagram" data-original="envelope-pictures" viewBox="0 0 480 290" style="max-width:600px" role="group" aria-label="Design 1 loads 30 pictures one after another. Each one needs a 10 ms seek and about 8 ms of reading, so the page takes about 560 ms. Design 2 starts all 30 at the same moment, so the page takes about 18 ms."><defs><marker id="d-envelope-pictures" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><rect class="bar c-orange" x="20" y="36" width="8" height="34"/><rect class="bar c-blue" x="28" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="34.5" y="36" width="8" height="34"/><rect class="bar c-blue" x="42.5" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="49" y="36" width="8" height="34"/><rect class="bar c-blue" x="57" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="63.5" y="36" width="8" height="34"/><rect class="bar c-blue" x="71.5" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="78" y="36" width="8" height="34"/><rect class="bar c-blue" x="86" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="92.5" y="36" width="8" height="34"/><rect class="bar c-blue" x="100.5" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="107" y="36" width="8" height="34"/><rect class="bar c-blue" x="115" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="121.5" y="36" width="8" height="34"/><rect class="bar c-blue" x="129.5" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="136" y="36" width="8" height="34"/><rect class="bar c-blue" x="144" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="150.5" y="36" width="8" height="34"/><rect class="bar c-blue" x="158.5" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="165" y="36" width="8" height="34"/><rect class="bar c-blue" x="173" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="179.5" y="36" width="8" height="34"/><rect class="bar c-blue" x="187.5" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="194" y="36" width="8" height="34"/><rect class="bar c-blue" x="202" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="208.5" y="36" width="8" height="34"/><rect class="bar c-blue" x="216.5" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="223" y="36" width="8" height="34"/><rect class="bar c-blue" x="231" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="237.5" y="36" width="8" height="34"/><rect class="bar c-blue" x="245.5" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="252" y="36" width="8" height="34"/><rect class="bar c-blue" x="260" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="266.5" y="36" width="8" height="34"/><rect class="bar c-blue" x="274.5" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="281" y="36" width="8" height="34"/><rect class="bar c-blue" x="289" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="295.5" y="36" width="8" height="34"/><rect class="bar c-blue" x="303.5" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="310" y="36" width="8" height="34"/><rect class="bar c-blue" x="318" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="324.5" y="36" width="8" height="34"/><rect class="bar c-blue" x="332.5" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="339" y="36" width="8" height="34"/><rect class="bar c-blue" x="347" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="353.5" y="36" width="8" height="34"/><rect class="bar c-blue" x="361.5" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="368" y="36" width="8" height="34"/><rect class="bar c-blue" x="376" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="382.5" y="36" width="8" height="34"/><rect class="bar c-blue" x="390.5" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="397" y="36" width="8" height="34"/><rect class="bar c-blue" x="405" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="411.5" y="36" width="8" height="34"/><rect class="bar c-blue" x="419.5" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="426" y="36" width="8" height="34"/><rect class="bar c-blue" x="434" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="440.5" y="36" width="8" height="34"/><rect class="bar c-blue" x="448.5" y="36" width="6.5" height="34"/><rect class="bar c-orange" x="20" y="146" width="8" height="3"/><rect class="bar c-blue" x="28" y="146" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="150" width="8" height="3"/><rect class="bar c-blue" x="28" y="150" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="154" width="8" height="3"/><rect class="bar c-blue" x="28" y="154" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="158" width="8" height="3"/><rect class="bar c-blue" x="28" y="158" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="162" width="8" height="3"/><rect class="bar c-blue" x="28" y="162" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="166" width="8" height="3"/><rect class="bar c-blue" x="28" y="166" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="170" width="8" height="3"/><rect class="bar c-blue" x="28" y="170" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="174" width="8" height="3"/><rect class="bar c-blue" x="28" y="174" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="178" width="8" height="3"/><rect class="bar c-blue" x="28" y="178" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="182" width="8" height="3"/><rect class="bar c-blue" x="28" y="182" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="186" width="8" height="3"/><rect class="bar c-blue" x="28" y="186" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="190" width="8" height="3"/><rect class="bar c-blue" x="28" y="190" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="194" width="8" height="3"/><rect class="bar c-blue" x="28" y="194" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="198" width="8" height="3"/><rect class="bar c-blue" x="28" y="198" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="202" width="8" height="3"/><rect class="bar c-blue" x="28" y="202" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="206" width="8" height="3"/><rect class="bar c-blue" x="28" y="206" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="210" width="8" height="3"/><rect class="bar c-blue" x="28" y="210" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="214" width="8" height="3"/><rect class="bar c-blue" x="28" y="214" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="218" width="8" height="3"/><rect class="bar c-blue" x="28" y="218" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="222" width="8" height="3"/><rect class="bar c-blue" x="28" y="222" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="226" width="8" height="3"/><rect class="bar c-blue" x="28" y="226" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="230" width="8" height="3"/><rect class="bar c-blue" x="28" y="230" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="234" width="8" height="3"/><rect class="bar c-blue" x="28" y="234" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="238" width="8" height="3"/><rect class="bar c-blue" x="28" y="238" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="242" width="8" height="3"/><rect class="bar c-blue" x="28" y="242" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="246" width="8" height="3"/><rect class="bar c-blue" x="28" y="246" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="250" width="8" height="3"/><rect class="bar c-blue" x="28" y="250" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="254" width="8" height="3"/><rect class="bar c-blue" x="28" y="254" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="258" width="8" height="3"/><rect class="bar c-blue" x="28" y="258" width="6.5" height="3"/><rect class="bar c-orange" x="20" y="262" width="8" height="3"/><rect class="bar c-blue" x="28" y="262" width="6.5" height="3"/><text x="20" y="21.3" font-size="15" class="small"><tspan x="20">Design 1: one after another</tspan></text><text x="20" y="91.3" font-size="15" class="small"><tspan x="20">0 ms</tspan></text><text x="406" y="91.3" font-size="15" class="small"><tspan x="406">560 ms</tspan></text><text x="20" y="131.3" font-size="15" class="small"><tspan x="20">Design 2: all 30 at the same time</tspan></text><text x="56" y="192.3" font-size="15" class="small"><tspan x="56">All the pictures start together,</tspan><tspan x="56" dy="18.0">so the page is ready after 18 ms.</tspan></text><text x="20" y="285.3" font-size="15" class="small"><tspan x="20">18 ms</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><rect class="bar c-orange" x="10" y="2" width="14" height="14"/></svg><span>The disk seeks, which takes 10 ms</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><rect class="bar c-blue" x="10" y="2" width="14" height="14"/></svg><span>The disk reads one picture, which takes about 8 ms</span></li></ul></div></figure>

**The first design loads the pictures one after another.** The disk has to seek 30 times, and each seek takes 10 ms, so the seeks alone take 300 ms. Reading the 30 pictures at 30 MB a second takes about 256 ms more. Together, the page needs **about 560 ms**, which is more than half a second.

**The second design loads all the pictures at the same time from different disks.** Every disk does only one seek, which takes 10 ms, and reads only one picture, which takes about 8 ms. Because all the disks work at the same moment, the whole page needs **about 18 ms**.

Real disks don't all run at the same speed, and the page has to wait for the slowest one. For this reason, the article expects the second design to take between 30 and 60 ms in practice. That is still about ten times faster than the first design, and nobody had to build anything to find out.

The same kind of sum can answer the next questions too. You can work out whether it's better to cache each picture or the whole page, and whether it's worth making the small pictures in advance.

### You also need to know your own numbers

The general numbers are only a starting point, because your own database and your own cache have their own speeds. The article's advice is to measure every part of your system, so that your estimates are based on real data. If you're missing one number, you can build just that small part, time it, and then finish the sum.

## Using the method in an interview

From here on, the page is ours and isn't from the article.

Interviewers often ask how much traffic or storage a system will need. They don't expect a perfect answer. They want to see that you can turn a vague question into numbers, and that you let those numbers guide your design.

### Four shortcuts that make the sums easy

- **Treat a day as 100,000 seconds.** A day really has 86,400 seconds, but 100,000 is much easier to divide by, and the answer is close enough.
- **Remember that 1 million a day is about 12 every second.** From there, you can see that 10 million a day is about 120 a second, and 100 million is about 1,200. If you use the 100,000 shortcut, you get 10 and not 12, and both answers are fine.
- **Multiply the average by 2 or 3 to get the busiest time.** Your system has to survive the rush and not only the average hour. This number is a guess, so tell the interviewer that you are guessing.
- **Match the size of the number to the unit.** A thousand bytes is a KB, a million is a MB, a billion is a GB, and a trillion is a TB. This means that a million records of 1 KB each need 1 GB.

### A full example with a photo app

Suppose the interviewer asks you to design an app where people share photos. You can't calculate anything until you have some numbers, so you begin by saying your guesses out loud. The interviewer can then correct you if they have something else in mind.

Let's guess that 10 million people use the app every day, and that each of them looks at 20 photos. Let's also guess that one person in ten adds a photo each day, and that a photo is about 500 KB. These guesses are all you need for the following sums.

| What we want to know | How we work it out | The answer |
|---|---|---|
| How many photos are viewed each second? | 10 million people × 20 photos ÷ 100,000 seconds | **About 2,000** |
| How many is that at the busiest time? | 2,000 × 3 | **About 6,000** |
| How many photos are added each second? | 1 million photos ÷ 100,000 seconds | **About 10** |
| How much new storage do we need each day? | 1 million photos × 500 KB | **500 GB** |
| How much is that in a year, if we keep 3 copies? | 500 GB × 365 days × 3 | **About 550 TB** |
| How much data do we send each second at the busiest time? | 6,000 photos × 500 KB | **3 GB, which is 24 Gbps** |

Many people stop here, but the numbers are only useful if you say what they mean. This is the part that the interviewer is waiting for.

<figure class="sketch"><div><svg class="diagram" data-original="envelope-photo" viewBox="0 0 480 330" style="max-width:600px" role="group" aria-label="People look at 6,000 photos a second through a CDN, which reads from an object store that grows by 550 terabytes a year. People add 10 photos a second through web servers, which save the photo in the object store and its details in a database."><defs><marker id="d-envelope-photo" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-envelope-photo-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-envelope-photo-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-orange" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M195 66C130 80 100 100 100 130" marker-end="url(#d-envelope-photo-blue)"/><path class="edge c-orange" data-ends="- -" d="M285 66C350 80 375 100 375 130" marker-end="url(#d-envelope-photo-orange)"/><path class="edge c-blue" data-ends="c o" d="M100 188C100 217.5 110 217.5 110 247" marker-end="url(#d-envelope-photo-blue)"/><path class="edge c-orange" data-ends="- -" d="M330 190C300 230 250 245 205 262" marker-end="url(#d-envelope-photo-orange)"/><path class="edge c-orange" data-ends="w d" d="M375 188C375 217.5 380 217.5 380 247" marker-end="url(#d-envelope-photo-orange)"/><g class="box user" data-id="u"><rect x="180" y="13" width="120" height="50" rx="6"/><text x="240" y="44.6" font-size="19" text-anchor="middle"><tspan x="240">Users</tspan></text></g><g class="box net" data-id="c"><rect x="35" y="133" width="130" height="54" rx="6"/><text x="100" y="166.7" font-size="19" text-anchor="middle"><tspan x="100">CDN</tspan></text></g><g class="box app" data-id="w"><rect x="300" y="133" width="150" height="54" rx="6"/><text x="375" y="166.7" font-size="19" text-anchor="middle"><tspan x="375">Web servers</tspan></text></g><g class="box db2" data-id="o"><rect x="20" y="250" width="180" height="70" rx="6"/><text x="110" y="280.3" font-size="19" text-anchor="middle"><tspan x="110">Object store</tspan><tspan x="110" dy="22.8">550 TB a year</tspan></text></g><g class="box db" data-id="d"><path d="M295 262a85 12 0 0 1 170 0v46a85 12 0 0 1 -170 0z"/><path class="lid" d="M295 262a85 12 0 0 0 170 0"/><text x="380" y="288.3" font-size="19" text-anchor="middle"><tspan x="380">Database</tspan><tspan x="380" dy="22.8">(details only)</tspan></text></g><text x="4" y="90.3" font-size="15" class="small"><tspan x="4">Look: 6,000</tspan><tspan x="4" dy="18.0">a second</tspan></text><text x="392" y="90.3" font-size="15" class="small"><tspan x="392">Add: 10</tspan><tspan x="392" dy="18.0">a second</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The people who use the app</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A CDN near the users</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Servers that run your code</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Storage</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Looking at photos</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-orange" d="M1 9H27"/><path class="head c-orange" d="M24 4L33 9L24 14z"/></svg><span>Adding a photo</span></li></ul></div></figure>

The blue arrows follow somebody who is looking at photos, and the orange arrows follow somebody who is adding one.

- **Ten uploads a second is a small number.** One database can easily record them, so you don't need to split your database yet.
- **People view 200 photos for every photo they add.** The system spends nearly all its time reading, so your effort should go into [caching](/system-design-interactive/cache/).
- **Sending 24 Gbps is too much for a few web servers.** This tells you to serve the photos from a [CDN](/system-design-interactive/content-delivery-network/), which also brings them closer to the users.
- **One machine can't hold 550 TB a year.** You should keep the photos in an object store, and keep only their details in the database.

Notice that every part of the design now has a reason behind it. You didn't add a CDN because people usually add one. You added it because your own numbers showed that you need it.

### Mistakes to avoid

- **Don't be too exact.** Your guesses are rough, so an answer like "2,314.8 requests a second" only looks exact. It's better to say "about 2,000".
- **Don't mix up bits and bytes.** Network speeds are measured in bits, and one byte has 8 bits. That is why 3 GB a second becomes 24 Gbps.
- **Don't forget the copies.** Important data is usually stored three times, so you need three times the storage.
- **Don't do sums that lead nowhere.** If a number doesn't change anything in your design, you can skip it and use the time for something else.

## What has changed since 2011

These points are also ours. The method is as good as it was in 2011, but some of the numbers have moved.

- **Most servers now use SSDs, which have no moving parts and so no seek.** With the guide's SSD numbers, each picture takes only about 0.4 ms. This means that even the slow design from our example would need only about 12 ms, so today the first engineer's simple code might be good enough.
- **Networks inside data centers are much faster.** Many of them now run at 10 Gbps or more.
- **Distance is still the same.** Light doesn't travel any faster than it did, so another continent is still about 150 ms away.

This is a good reason to repeat the sum and not just remember the answer. The better design in 2011 isn't always the better design today.

## Check yourself

Try these with a pen and paper before you open the answers.

1. Your app gets 50 million requests a day. About how many requests is that each second?
2. You have 2 million users, and each one has 1 KB of profile data. Would all the profiles fit in the memory of one server?
3. A page needs 5 answers from other machines in the same data center, and it asks for them one after another. How much time is spent waiting for the network? What changes if it asks for all 5 at once?
4. A system stores 100,000 new videos every day. Each video is 50 MB, and you keep 3 copies. How much storage do you need each day?
5. In the photo app, which number tells you that you need a CDN?

<details>
<summary>Show the answers</summary>

**Question 1:** It's about 500 requests a second, because 50 million ÷ 100,000 is 500. The exact answer is 579, so the shortcut is close enough.

**Question 2:** Yes, they would fit easily. 2 million × 1 KB is only 2 GB.

**Question 3:** It waits for 5 × 0.5 ms, which is 2.5 ms. If it asks for all 5 at once, it waits only about 0.5 ms.

**Question 4:** You need 15 TB a day. The videos take 100,000 × 50 MB, which is 5 TB, and you keep three copies of them.

**Question 5:** The number is the data sent each second, which reaches 24 Gbps at the busiest time. A few web servers can't send that much.

</details>
