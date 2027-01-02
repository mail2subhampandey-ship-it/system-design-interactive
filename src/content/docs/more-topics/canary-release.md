---
title: "Releasing a change safely"
---

<p class="source">This explanation is in our own words. It's based on articles by <a href="https://engineering.grab.com/canary-rollout">Grab</a>, <a href="https://blog.cloudflare.com/18-november-2025-outage/">Cloudflare</a> and <a href="https://sre.google/workbook/canarying-releases/">Google</a>, and on a short article by <a href="https://martinfowler.com/bliki/CanaryRelease.html">Danilo Sato</a>, an engineer from outside these companies. The online shop, its numbers and the Java code are our own example.</p>

It's Friday afternoon, and an online shop publishes a new version of its payment page. All tests were green. But there is a mistake that no test has found: for one customer in five, the "Pay" button shows an error.

The shop has 100,000 customers today. If everybody gets the new version at once, about 20,000 of them can't pay. If only 1% get it first, it's about 200. The mistake is the same, but the damage is 100 times smaller.

This is called a **canary release**: you give a change to a few people first, you watch what happens, and only then do you give it to more.

The name comes from coal mines. Miners took a small bird, a canary, down with them. If there was poisonous gas, the bird felt it first, and the miners still had time to get out.

## Where it is used

- **A new version of a program:** a few servers, or a few customers, get it before the others.
- **A changed setting:** for example a new price limit, or a function that you switch on.
- **A new file that many servers read:** for example a list of blocked addresses.

People often forget the last two, because "it's only a setting". You will see below why that's dangerous.

## Why tests aren't enough

Tests are important, but they can't find everything. Your test system has less data than the real one, and fewer visitors. Real people also do things that nobody thought of when writing the tests.

So at some point, a change has to meet real customers. A canary release doesn't prevent the mistake. It makes sure that only a few people meet it, and that you notice it early.

## The main idea: two versions at the same time

For a while, the old and the new version both run. A small part of the customers goes to the new one, and all the others stay on the old one. Then you compare the two groups.

<figure class="sketch"><div><svg class="diagram" data-original="canary-split" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="All customers arrive at the load balancer. It sends 95% of them to the old version and 5% to the new version. The monitoring watches both versions separately and compares them."><defs><marker id="d-canary-split" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-canary-split-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-canary-split-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="- -" d="M110 106H141" marker-end="url(#d-canary-split)"/><path class="edge c-blue" data-ends="- -" d="M228 72C242 58 262 50 283 50" marker-end="url(#d-canary-split-blue)"/><path class="edge c-green" data-ends="- -" d="M228 140C242 154 262 162 283 162" marker-end="url(#d-canary-split-green)"/><path class="edge" data-ends="- -" d="M385 54C408 58 422 66 428 78"/><path class="edge" data-ends="- -" d="M385 158C408 154 422 146 428 134"/><g class="box user" data-id="u"><rect x="7" y="77" width="98" height="58" rx="6"/><text x="56" y="101.8" font-size="17" text-anchor="middle"><tspan x="56">All</tspan><tspan x="56" dy="20.4">customers</tspan></text></g><g class="box net" data-id="l"><rect x="146" y="77" width="100" height="58" rx="6"/><text x="196" y="101.8" font-size="17" text-anchor="middle"><tspan x="196">Load</tspan><tspan x="196" dy="20.4">balancer</tspan></text></g><g class="box app" data-id="o"><rect x="288" y="21" width="92" height="58" rx="6"/><text x="334" y="45.8" font-size="17" text-anchor="middle"><tspan x="334">Old</tspan><tspan x="334" dy="20.4">version</tspan></text></g><g class="box new" data-id="n"><rect x="288" y="133" width="92" height="58" rx="6"/><text x="334" y="157.8" font-size="17" text-anchor="middle"><tspan x="334">New</tspan><tspan x="334" dy="20.4">version</tspan></text></g><g class="box cache" data-id="m"><rect x="390" y="83" width="84" height="46" rx="6"/><text x="432" y="112.0" font-size="17" text-anchor="middle"><tspan x="432">Compare</tspan></text></g><text x="222" y="45.3" font-size="15" class="small"><tspan x="222">95%</tspan></text><text x="226" y="187.3" font-size="15" class="small"><tspan x="226">5%</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Everybody who visits the website</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Decides who gets which version</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The control: most customers</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The canary: a few customers</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Monitoring: errors of each version</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Goes to the old version</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Goes to the new version</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge" d="M1 9H33"/></svg><span>Errors and response times</span></li></ul></div></figure>

Google calls the small group **the canary** and the rest **the control**. You need both, because a number alone doesn't tell you much. Perhaps there are more errors than usual because a bank has a problem. Then you see them in both groups, and your new version isn't the reason.

### Compare the groups, not the whole website

This mistake is easy to make. Let's say 5% of the customers have the new version, and one in five of their requests fails.

| What you look at | Errors |
|---|---|
| The whole website | 1% |
| Only the old version | nearly 0% |
| Only the new version | 20% |

If you only look at the whole website, 1% looks like a normal bad day. If you look at each version separately, you see the problem immediately. So your [monitoring](guide:more-topics/monitoring) has to know which version answered each request.

## Step by step to everybody

If the small group is fine, you give the change to more people. After each step, you wait and check again.

<figure class="sketch"><div><svg class="diagram" data-original="canary-steps" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="The new version goes to 1%, 5%, 20%, 50% and then 100% of the customers. There is a check between the steps. If a check is bad, all customers get the old version again."><defs><marker id="d-canary-steps" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-canary-steps-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-canary-steps-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-green" data-ends="- -" d="M84 56H102" marker-end="url(#d-canary-steps-green)"/><path class="edge c-green" data-ends="- -" d="M178 56H196" marker-end="url(#d-canary-steps-green)"/><path class="edge c-green" data-ends="- -" d="M272 56H290" marker-end="url(#d-canary-steps-green)"/><path class="edge c-green" data-ends="- -" d="M366 56H388" marker-end="url(#d-canary-steps-green)"/><path class="edge c-red" data-ends="- -" d="M46 84V148" marker-end="url(#d-canary-steps-red)"/><path class="edge c-red" data-ends="- -" d="M140 84V148" marker-end="url(#d-canary-steps-red)"/><path class="edge c-red" data-ends="- -" d="M234 84V148" marker-end="url(#d-canary-steps-red)"/><path class="edge c-red" data-ends="- -" d="M328 84V148" marker-end="url(#d-canary-steps-red)"/><g class="box new" data-id="s0"><rect x="13" y="32" width="66" height="48" rx="6"/><text x="46" y="62.3" font-size="18" text-anchor="middle"><tspan x="46">1%</tspan></text></g><g class="box new" data-id="s1"><rect x="107" y="32" width="66" height="48" rx="6"/><text x="140" y="62.3" font-size="18" text-anchor="middle"><tspan x="140">5%</tspan></text></g><g class="box new" data-id="s2"><rect x="201" y="32" width="66" height="48" rx="6"/><text x="234" y="62.3" font-size="18" text-anchor="middle"><tspan x="234">20%</tspan></text></g><g class="box new" data-id="s3"><rect x="295" y="32" width="66" height="48" rx="6"/><text x="328" y="62.3" font-size="18" text-anchor="middle"><tspan x="328">50%</tspan></text></g><g class="box new" data-id="s4"><rect x="393" y="32" width="66" height="48" rx="6"/><text x="426" y="62.3" font-size="18" text-anchor="middle"><tspan x="426">100%</tspan></text></g><g class="box app" data-id="b"><rect x="13" y="151" width="348" height="46" rx="6"/><text x="187" y="179.9" font-size="17" text-anchor="middle"><tspan x="187">Everybody gets the old version again</tspan></text></g></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>How many customers have the new version</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The old version is still ready</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>The check was good</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>The check was bad</span></li></ul></div></figure>

There are three possible answers after each check:

1. **It looks good.** Go to the next step.
2. **It looks bad.** Everybody gets the old version again. You look for the reason afterwards, when nobody is suffering any more.
3. **You can't tell.** Perhaps too few people have used it, or the monitoring itself is broken. Then you wait, or you ask a person.

The third answer is the one that people forget. "I see no errors" can also mean "I see nothing at all". Grab has a clear rule for it: if the system doesn't know whether a change is healthy, it never gives it to more people.

### How long should you wait?

You have to wait until enough people have used the new version, and that depends on your website. With thousands of requests per minute, a few minutes can be enough. With ten requests per hour, you need days.

It also depends on the kind of program. At Grab, teams for servers wait from minutes to hours, but teams for the mobile app wait several days, because phones get the change later.

## Who gets the new version first?

You could throw a dice for every request. But then the same customer sees the new page, then the old one, then the new one again. That's confusing, and it makes errors hard to understand.

So you calculate a number from 1 to 100 out of the customer's ID. The same ID always gives the same number. In the first step, everybody with the number 1 gets the new version. In the second step, it's everybody from 1 to 5, and so on. A customer who already has the new version keeps it.

Many companies also start with their own employees, or with one city or country.

## The way back has to be easy

When something is wrong, you don't want to search for the old version first. So keep it ready, and make going back a single click.

Grab learned this from experience. Before, somebody had to find the last good setting, type it in again and wait for an approval, all while the problem was still there. Now the system saves the exact old state before it begins, and one click brings it back.

There is one trap: the **database**. If the new version has already changed a table, the old version may not understand it any more. So change the database in small steps that both versions can work with. [Changing a live database](guide:more-topics/changing-a-live-database) explains how.

## A real story: a file that was too big

On 18 November 2025, many websites around the world showed an error page. They all used Cloudflare, a company that stands between websites and their visitors.

It began with a small change to the permissions of a database. Because of it, a file with rules for recognising bots suddenly contained many lines twice. The program that reads this file had a fixed limit, and the new file was above it. So the program stopped with an error.

The interesting part is how it spread. Cloudflare changed the database **step by step**. But the file was made again every five minutes, and each new one went quickly to **the whole network**. There was a good reason for this speed, because attackers change their methods quickly too. But the bad file was just as fast.

The errors began at 11:28. Most of the traffic was normal again at 14:30, about three hours later. The solution was to stop making new files and to send out an older, good one.

There are two things to learn from this:

- **Everything that reaches all servers at once is a release,** also a file that a program makes by itself.
- **Check a file before you use it, even if it's your own.** If the new one is broken, continue with the last good one. Cloudflare wrote that it wants to check its own files as strictly as those from its users.

## Other ways to release

| Way | How it works | Good to know |
|---|---|---|
| **Everybody at once** | The new version replaces the old one everywhere. | It's the simplest way, but a mistake hits everybody. |
| **Blue/green** | You have two complete systems. All visitors move from one to the other together. | Going back is very quick, but you pay for two systems, and a mistake still hits everybody. |
| **Canary** | A few people get it first, then more. | A mistake hits only a few, but it takes longer, and two versions run at the same time. |
| **Feature flag** | The new code is already there, but a switch in the program keeps it off. | You can switch it on for a few people, without a new release. Remove old switches, or the code gets confusing. |

They also work together. Many teams use a feature flag to do a canary release.

An **A/B test** looks similar, but it has a different question. A canary release asks, "Is something broken?" An A/B test asks, "Which version do people like more?", and it usually needs much more time.

## The same idea in Java

This class decides who gets the new version, compares the errors, and goes one step further or back.

```java
import java.nio.charset.StandardCharsets;
import java.util.zip.CRC32;

class Canary {
    enum Health { GOOD, BAD, UNKNOWN }

    private static final int[] PERCENT = {1, 5, 20, 50, 100};
    private static final int ENOUGH = 1000;       // requests per version
    private static final double ALLOWED = 0.01;   // 1% more errors at most

    private final String release;
    private int step = 0;
    private boolean stopped = false;
    private int newRequests, newErrors, oldRequests, oldErrors;

    Canary(String release) { this.release = release; }

    /** The same customer always gets the same number from 0 to 99. */
    private int number(String customer) {
        CRC32 hash = new CRC32();
        hash.update((release + ":" + customer).getBytes(StandardCharsets.UTF_8));
        return (int) (hash.getValue() % 100);
    }

    synchronized boolean getsNewVersion(String customer) {
        return !stopped && number(customer) < PERCENT[step];
    }

    /** Call this after every request. */
    synchronized void record(boolean newVersion, boolean error) {
        if (newVersion) { newRequests++; if (error) newErrors++; }
        else            { oldRequests++; if (error) oldErrors++; }
    }

    synchronized Health health() {
        if (newRequests < ENOUGH || oldRequests < ENOUGH) return Health.UNKNOWN;
        double now = (double) newErrors / newRequests;
        double before = (double) oldErrors / oldRequests;
        return now > before + ALLOWED ? Health.BAD : Health.GOOD;
    }

    /** Call this every few minutes. */
    synchronized void check() {
        if (stopped || percent() == 100) return;
        switch (health()) {
            case BAD -> stop();
            case GOOD -> {
                step++;
                newRequests = newErrors = oldRequests = oldErrors = 0;
            }
            case UNKNOWN -> { }   // wait, and never give it to more people
        }
    }

    /** Everybody gets the old version again. */
    synchronized void stop() { stopped = true; }

    synchronized int percent() { return stopped ? 0 : PERCENT[step]; }
}
```

The name of the release is part of the number. Without it, the same unlucky customers would be the first ones every time.

We tested it with 100,000 customers who sent requests in a random order, 200 times for each row. The old version had an error in 0.1% of its requests.

| Errors in the new version | What happened | Customers who saw an error in it |
|---|---|---|
| 20% | It was stopped 200 times out of 200. | About 190 |
| 5% | It was stopped 200 times out of 200. | About 50 |
| 0.5% | It was stopped only 5 times out of 200. | About 45 before it reached everybody |
| 0.1%, so nothing is wrong | It reached everybody 200 times out of 200. | About 9 |

When we gave the version with 20% errors to everybody at once, about 19,000 customers saw an error after the same number of requests.

Look at the third row. This version is five times worse than the old one, and it still got through. The class only stops a release if it has at least one percentage point more errors. If you make this limit smaller, you find smaller mistakes, but then you need more requests, or you stop good releases by accident.

The example is for understanding the idea. It runs on one server only, and it forgets everything when it restarts. For real work, use one of the tools below.

## Disadvantage(s): canary release

- It takes longer until everybody has the change. For an urgent repair, you need a quicker way.
- Two versions run at the same time, and both have to work with the same database.
- You need good monitoring that separates the two versions. Without it, a canary release is only a slow release.
- It finds big mistakes quickly, but small or slow ones can get through, for example memory that fills up over days.
- People skip it. At Grab, the owners switched it off for about 92% of the changes where it was possible. Most often they said that the risk was low.

## In an interview

The interviewer may ask, "How would you release a new version without breaking the website?" You could answer like this:

> "I wouldn't give it to everybody at once. First, 1% of the users get the new version. I choose them with a hash of the user ID, so that each user always sees the same version. My monitoring shows errors and response times separately for the old and the new version, and I compare them. If the new one is clearly worse, the system goes back to the old version automatically. If it's fine, I continue with 5%, 20%, 50% and then everybody. If I don't have enough data, I wait. Database changes are made so that both versions can work with them. And I treat settings and generated files the same way, because they can break everything too."

A good question to ask back is how many visitors the website has. With very few, a percentage doesn't help, and it's better to start with your own employees.

## Build it yourself

These are the official pages for putting the ideas into practice.

| What you want to do | Where to look |
|---|---|
| Do it by hand in Kubernetes | [Kubernetes: canary deployments](https://kubernetes.io/docs/concepts/workloads/management/#canary-deployments) |
| Go forward and back automatically in Kubernetes | [Argo Rollouts: analysis](https://github.com/argoproj/argo-rollouts/blob/master/docs/features/analysis.md) |
| Do it on AWS | [AWS CodeDeploy: deployment configurations](https://docs.aws.amazon.com/codedeploy/latest/userguide/deployment-configurations.html) |
| Use feature flags in Java | [OpenFeature for Java](https://github.com/open-feature/java-sdk) |

## Source(s) and further reading

All of these are free to read, and you don't need to log in.

- [How Grab built canary rollouts](https://engineering.grab.com/canary-rollout) by Grab, about settings instead of programs. The first half is easy to read.
- [Cloudflare outage on November 18, 2025](https://blog.cloudflare.com/18-november-2025-outage/) by Cloudflare. It tells the whole story, minute by minute.
- [Canarying Releases](https://sre.google/workbook/canarying-releases/) by Google, a chapter from its free book for engineers who keep websites running. It's long, but very clear.
- [Canary Release](https://martinfowler.com/bliki/CanaryRelease.html) by Danilo Sato, on the website of Martin Fowler. It's short and good to start with.
- [Feature Toggles](https://martinfowler.com/articles/feature-toggles.html) by Pete Hodgson, on the same website, if you want to know more about feature flags
