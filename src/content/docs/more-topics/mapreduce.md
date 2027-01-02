---
title: "MapReduce"
---

<p class="source">This explanation is in our own words. It's based on the <a href="https://www.usenix.org/legacy/event/osdi04/tech/full_papers/dean/dean.pdf">research paper by Google</a>, where MapReduce was invented, and on an article by <a href="https://engineering.fb.com/2016/08/31/core-infra/apache-spark-scale-a-60-tb-production-use-case/">Facebook</a>. The ice cream vote, its numbers and the Java code are our own example.</p>

A whole country votes for its favourite ice cream: lemon or vanilla? In the evening, there are 50 million pieces of paper in 10,000 towns, and everybody wants to know the result.

One person can't count them all. That would take years. It would also be a bad idea to drive all the paper to the capital, because the roads would be full of trucks.

So every town counts its own votes and sends one short message: "Lemon 3,120, vanilla 1,870." In the capital, one person adds up all the numbers for lemon, and another one adds up vanilla. After an hour, the result is there.

This is **MapReduce**: you divide a huge job into small pieces, many computers work on them at the same time, and then you put the results together. It was invented at Google, for jobs that were much too big for one computer.

## Where it is used

- **Building a search index:** Google used it to prepare more than 20 terabytes of web pages for its [search](/system-design-interactive/more-topics/search/).
- **Counting and reports:** the most popular products of last week, or the number of visitors for each page.
- **Cleaning data:** for example, finding links that are in a list twice.

All of these jobs have something in common: they read a lot of old data, and nobody is waiting for the answer in front of a screen. Such a job is called a **batch job**.

## The three steps

Our country is small now, so it has only three towns.

<figure class="sketch"><div><svg class="diagram" data-original="mapreduce-votes" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="Town 1 counts 3 lemon and 1 vanilla, town 2 counts 2 and 4, town 3 counts 1 and 2. All lemon numbers go to one place, which gets 6. All vanilla numbers go to another place, which gets 7."><defs><marker id="d-mapreduce-votes" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-mapreduce-votes-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-mapreduce-votes-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-green" data-ends="- -" d="M156 30C220 28 290 36 333 50" marker-end="url(#d-mapreduce-votes-green)"/><path class="edge c-green" data-ends="- -" d="M156 98C220 94 290 76 333 62" marker-end="url(#d-mapreduce-votes-green)"/><path class="edge c-green" data-ends="- -" d="M156 166C220 150 290 100 333 76" marker-end="url(#d-mapreduce-votes-green)"/><path class="edge c-blue" data-ends="- -" d="M156 46C220 62 290 112 333 136" marker-end="url(#d-mapreduce-votes-blue)"/><path class="edge c-blue" data-ends="- -" d="M156 114C220 118 290 136 333 150" marker-end="url(#d-mapreduce-votes-blue)"/><path class="edge c-blue" data-ends="- -" d="M156 182C220 184 290 176 333 164" marker-end="url(#d-mapreduce-votes-blue)"/><g class="box app" data-id="a"><rect x="13" y="13" width="138" height="46" rx="6"/><text x="82" y="42.0" font-size="17" text-anchor="middle"><tspan x="82">Town 1: 3 + 1</tspan></text></g><g class="box app" data-id="b"><rect x="13" y="83" width="138" height="46" rx="6"/><text x="82" y="112.0" font-size="17" text-anchor="middle"><tspan x="82">Town 2: 2 + 4</tspan></text></g><g class="box app" data-id="c"><rect x="13" y="153" width="138" height="46" rx="6"/><text x="82" y="181.9" font-size="17" text-anchor="middle"><tspan x="82">Town 3: 1 + 2</tspan></text></g><g class="box cache" data-id="l"><rect x="338" y="37" width="116" height="50" rx="6"/><text x="396" y="68.0" font-size="17" text-anchor="middle"><tspan x="396">Lemon: 6</tspan></text></g><g class="box user" data-id="v"><rect x="338" y="125" width="116" height="50" rx="6"/><text x="396" y="155.9" font-size="17" text-anchor="middle"><tspan x="396">Vanilla: 7</tspan></text></g></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Map: lemon + vanilla</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Reduce: adds up lemon</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Reduce: adds up vanilla</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Shuffle: lemon</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Shuffle: vanilla</span></li></ul></div></figure>

1. **Map:** each town goes through its own votes. In the end it has one number for lemon and one for vanilla. The towns don't need each other, so they can all work at the same time.
2. **Shuffle:** the numbers are sorted. Everything about lemon goes to one place, and everything about vanilla goes to another.
3. **Reduce:** each place adds up its numbers. Lemon has 6 votes and vanilla has 7.

As a programmer, you write only two small parts: what to do with one piece (map), and how to put two results together (reduce). The system does everything else. It divides the work, sends the data, and repairs what goes wrong. That's why MapReduce became so popular. At Google, one part of the search program shrank from about 3,800 lines to about 700.

## Move the work, not the data

It's faster to send a small program to the data than to send the data to the program. So the system tries to give each piece to a computer that already has it on its disk, just as each town counts its own paper.

The second trick is to add up as early as possible. A town doesn't send 5,000 messages that say "one vote for lemon". It sends the sum. This is called a **combiner**. In our test below, 10 million words became only 3 million messages.

The most expensive step is usually the shuffle, because there the computers really have to send data to each other. If a job is slow, look there first.

## When a computer breaks

If you use 1,000 computers for hours, some of them will break. That's normal, and the job has to finish anyway.

The answer is simple, because the pieces are independent. If the computer with town 2 breaks, another one counts town 2 again. Nobody has to start from the beginning.

<figure class="sketch"><div><svg class="diagram" data-original="mapreduce-crash" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="The program gives town 1 to computer A, town 2 to computer B and town 3 to computer C. Computer B breaks, so computer A also counts town 2."><defs><marker id="d-mapreduce-crash" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-mapreduce-crash-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-mapreduce-crash-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M92 78C120 50 160 36 201 34" marker-end="url(#d-mapreduce-crash-blue)"/><path class="edge c-blue" data-ends="- -" d="M119 106H201" marker-end="url(#d-mapreduce-crash-blue)"/><path class="edge c-blue" data-ends="- -" d="M92 134C120 162 160 176 201 178" marker-end="url(#d-mapreduce-crash-blue)"/><path class="edge c-green" data-ends="- -" d="M321 34C370 36 404 54 418 78" marker-end="url(#d-mapreduce-crash-green)"/><g class="box app" data-id="p"><rect x="16" y="81" width="100" height="50" rx="6"/><text x="66" y="112.0" font-size="17" text-anchor="middle"><tspan x="66">Program</tspan></text></g><g class="box new" data-id="a"><rect x="206" y="11" width="112" height="46" rx="6"/><text x="262" y="40.0" font-size="17" text-anchor="middle"><tspan x="262">A: town 1</tspan></text></g><g class="box gone" data-id="b"><rect x="206" y="83" width="112" height="46" rx="6"/><text x="262" y="112.0" font-size="17" text-anchor="middle"><tspan x="262">B: town 2</tspan></text></g><g class="box new" data-id="c"><rect x="206" y="155" width="112" height="46" rx="6"/><text x="262" y="183.9" font-size="17" text-anchor="middle"><tspan x="262">C: town 3</tspan></text></g><g class="box new" data-id="d"><rect x="368" y="83" width="104" height="46" rx="6"/><text x="420" y="112.0" font-size="17" text-anchor="middle"><tspan x="420">A: town 2</tspan></text></g></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Gives out the pieces</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Counted</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Broken: its work is lost</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>First try</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>A also takes town 2</span></li></ul></div></figure>

Google tested this. It stopped 200 of 1,746 workers in the middle of a job, and the job took only 5% longer.

### One slow computer

Sometimes a computer isn't broken, but very slow. Then 999 computers are finished, and everybody waits for the last one. Such a computer is called a **straggler**.

Google's solution is a little race. When the job is almost done, the system gives the last pieces to a second computer as well. Whoever finishes first wins, and the other result is ignored. Without this trick, one of Google's tests took 44% longer.

## When the pieces aren't fair

Imagine that 95% of the people vote for vanilla, and each town sends every vote alone. Then the person for vanilla has almost all the work, and the person for lemon drinks coffee. More computers don't help here.

This is called **skew**. Adding up early in each town helps a lot, because then vanilla is only one number for each town. If that isn't possible, you can divide vanilla between several people, and add up their results in one more step.

## What people use today

Few people write a job in the original form today. Google's idea became **Apache Hadoop**, which everybody can use, and later came **Apache Spark**. In the first version, every step writes its result to a disk, and the next step reads it again. Spark can keep results in memory and put many steps into one job, so it's often faster.

Facebook described such a change. One of its jobs consisted of hundreds of smaller ones and took about three days. Its engineers turned it into one single Spark job that reads 60 terabytes. The result was ready about five times faster, but it was hard work: many parts of Spark had to be improved first.

The idea is still the same: divide, sort by word, put together. If you understand MapReduce, you understand why a Spark job is slow.

## The same idea in Java

This small version uses several threads instead of several computers. You give it the pieces, a map and a reduce.

```java
import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

class MapReduce {
    private final ExecutorService workers;
    private final int groups;

    MapReduce(ExecutorService workers, int groups) {
        this.workers = workers;
        this.groups = groups;
    }

    /** map: cuts a piece into words. reduce: puts two numbers together. */
    Map<String, Long> run(List<String> pieces,
                          Function<String, List<String>> map,
                          BinaryOperator<Long> reduce) throws Exception {
        // Step 1: each worker takes one piece and counts only there.
        List<Callable<List<Map<String, Long>>>> maps = new ArrayList<>();
        for (String piece : pieces) {
            maps.add(() -> {
                List<Map<String, Long>> sheets = new ArrayList<>();
                for (int g = 0; g < groups; g++) sheets.add(new HashMap<>());
                for (String word : map.apply(piece)) {
                    // The same word always goes to the same group.
                    int group = Math.floorMod(word.hashCode(), groups);
                    sheets.get(group).merge(word, 1L, reduce);
                }
                return sheets;
            });
        }
        List<List<Map<String, Long>>> counted = doAll(maps);

        // Step 2: each worker takes one group and adds up its sheets.
        List<Callable<Map<String, Long>>> reduces = new ArrayList<>();
        for (int g = 0; g < groups; g++) {
            int group = g;
            reduces.add(() -> {
                Map<String, Long> sum = new HashMap<>();
                for (var sheets : counted)
                    sheets.get(group).forEach((w, n) -> sum.merge(w, n, reduce));
                return sum;
            });
        }
        Map<String, Long> result = new TreeMap<>();
        doAll(reduces).forEach(result::putAll);
        return result;
    }

    /** Does all the jobs. If one fails, only this one is done again. */
    private <T> List<T> doAll(List<Callable<T>> jobs) throws Exception {
        List<Future<T>> running = new ArrayList<>();
        for (Callable<T> job : jobs) running.add(workers.submit(job));
        List<T> results = new ArrayList<>();
        for (int i = 0; i < jobs.size(); i++) {
            for (int attempt = 1; ; attempt++) {
                try {
                    results.add(running.get(i).get());
                    break;
                } catch (ExecutionException e) {
                    if (attempt == 4) throw e;
                    running.set(i, workers.submit(jobs.get(i)));
                }
            }
        }
        return results;
    }
}
```

And this counts the ice cream votes:

```java
ExecutorService workers = Executors.newFixedThreadPool(4);
MapReduce job = new MapReduce(workers, 2);

List<String> towns = List.of(
        "lemon lemon lemon vanilla",
        "lemon lemon vanilla vanilla vanilla vanilla",
        "lemon vanilla vanilla");
job.run(towns, town -> List.of(town.split(" ")), Long::sum);
// {lemon=6, vanilla=7}
```

We tested it with 10 million words in 200 pieces, on a computer with four processor cores.

| Workers | Time (three tries) |
|---|---|
| 1 | 1.14, 1.03 and 1.03 seconds |
| 2 | 0.70, 0.65 and 0.61 seconds |
| 4 | 0.46, 0.44 and 0.48 seconds |

Four workers were a little more than twice as fast, not four times. Counting can be divided well, but the workers share the same memory, and adding up at the end also takes time.

Then we let 20 of the 200 pieces crash on purpose. Only these 20 were done again, and every word was still counted correctly.

## Disadvantage(s): MapReduce

- It isn't for quick answers. A job takes minutes or hours, so you can't use it while a person waits.
- The result is already old when it's ready. If you need the numbers of this second, use [Event streaming](/system-design-interactive/more-topics/event-streaming/).
- Some jobs can't be divided well, for example if each step needs the result of the step before.
- Many computers cost money. If your data fits on one computer, a normal database is easier and often faster.

## In an interview

The interviewer may ask, "You have a year of log files, far too big for one computer. Find the 100 most visited pages." You could answer like this:

> "Nobody waits for this answer on a screen, so I would use a batch job with the idea of MapReduce. The files are already divided between many computers. Each computer counts the pages in its own files and adds them up, so it sends only one number for each page. In the shuffle, all the numbers for one page go to the same computer, and it adds them up. Then each computer finds its own 100 best pages, and one last step puts these short lists together. If a computer breaks, only its piece is done again. Today I would write this in Spark. If we need the numbers live, I would use a stream instead."

## Build it yourself

These are the official pages for putting the ideas into practice.

| What you want to do | Where to look |
|---|---|
| Write a job in Java with Spark | [Apache Spark: RDD programming guide](https://github.com/apache/spark/blob/master/docs/rdd-programming-guide.md) |
| See the original form in Java | [Apache Hadoop: MapReduce tutorial](https://github.com/apache/hadoop/blob/trunk/hadoop-mapreduce-project/hadoop-mapreduce-client/hadoop-mapreduce-client-core/src/site/markdown/MapReduceTutorial.md) |

## Source(s) and further reading

Both are free to read, and you don't need to log in.

- [MapReduce: Simplified Data Processing on Large Clusters](https://www.usenix.org/legacy/event/osdi04/tech/full_papers/dean/dean.pdf) by Google. It has 13 pages, and the first four are enough to understand the idea.
- [Apache Spark @Scale: A 60 TB+ production use case](https://engineering.fb.com/2016/08/31/core-infra/apache-spark-scale-a-60-tb-production-use-case/) by Facebook, about a real and very large job. It's for people who already know Spark a little.
