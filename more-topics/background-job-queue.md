# Background job queue

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/background-job-queue/
Our own notes, based on the work linked below.

Anna uploads a holiday photo to a website. The website has to make five smaller copies of it, and that takes a few seconds. Anna shouldn't have to wait for this, so the website puts the work into a queue and answers immediately, "Thank you, your photo is here." A worker makes the copies a moment later.

This works well until the first sunny Sunday of the year. Now 1,000 photos arrive every minute, but the workers can finish only 800. No server has crashed, and there is no error anywhere. But the queue grows by 200 photos every minute, and after one hour, Anna's photo is number 12,001 in the line.

A **background job queue** is a waiting line for work that doesn't have to be finished before the user gets an answer. The [Asynchronism](https://mail2subhampandey-ship-it.github.io/system-design-interactive/asynchronism/) page explains why you need one. This page is about the difficult part: what to do when jobs arrive faster than they are finished.

## Where it is used

Slack uses its queue for every message that somebody posts, and also for notifications, calendar reminders and bills. When it wrote about it, the queue handled up to 1.4 billion jobs on a busy day, and 33,000 in the busiest second. Facebook uses its own queue for notifications, for translating posts, and for preparing videos that people upload.

## A queue has two faces

When the queue is almost empty, everything is fast, and nobody even knows that there is a queue. Amazon calls this the fast mode. But as soon as more jobs come in than go out, the system changes into a slow mode, and it doesn't get out of it quickly.

*Diagram: 1,000 photos arrive per minute, but the workers finish only 800. The line between them grows by 200 per minute, and after one hour 12,000 photos are waiting.*

Look at our Sunday again. After one hour, 12,000 photos are waiting, and a new photo waits for 15 minutes, because the workers finish 800 per minute. In the evening, only 500 photos arrive every minute. So the workers can reduce the line by 300 per minute, and they need another **40 minutes** until it's empty.

That is the dangerous side of a queue: the problem is over, but the users still feel it. A queue hides a short problem very well, but it makes a long problem longer.

## Notice it early

Don't look only at the number of waiting jobs. A line of 10,000 jobs is nothing if it's finished in two seconds. Ask instead, **"How long has the oldest job been waiting?"** Amazon measures this age for its own queues, because it shows immediately that the workers are falling behind. We explain alerts like this in [Monitoring](https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/monitoring/).

## What can you do when the line grows?

- **Add more workers.** This is the first idea, and it often helps. But first find out why the workers are slow. If they all wait for the same database, more workers make it even slower.
- **Do the important jobs first.** A password email can't wait, but a weekly report can. Give them separate queues, or give each job a priority.
- **Say no in time.** If the line is too long, the website can answer, "Please try again later." This is called [back pressure](https://mail2subhampandey-ship-it.github.io/system-design-interactive/asynchronism/#back-pressure), and it's better than accepting work that you can't finish.
- **Throw away what is too old.** Nobody needs the message "Your taxi is here" after one hour. Facebook lets each job have a time limit, and after that, the job is deleted.
- **Move broken jobs away.** If a job fails again and again, put it into a separate list, the **dead-letter queue**. A person can look at it there, and the other jobs can continue.

## One customer fills the whole line

Now imagine that a photo agency uploads 10,000 pictures at once. One moment later, Anna uploads her single photo. In a simple queue, she has to wait for all 10,000 pictures of the agency, although she did nothing wrong.

The solution is to let the customers **take turns**. Each customer gets their own small line, and the workers take one job from each line, again and again.

*Diagram: The agency has a line with thousands of photos. Anna has a line with one photo. The worker takes photo 1 of the agency first, then Anna's photo, then photo 2 of the agency.*

Anna's photo is now the second one instead of number 10,001. The agency hardly notices it, because its work takes one photo longer.

It's also good to have a limit for each customer, as in [Rate limiting](https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/rate-limiting/). Amazon sets a limit for each customer, and Facebook sets one for each of its internal uses, so that nobody can use up the whole system.

## What happened to Slack

Slack kept its jobs in Redis, which stores everything in memory. One day, the database became slow, so the jobs took longer, and the line grew until the memory was full. Then no new job could be added, and everything in Slack that needed the queue stopped working.

The worst part came afterwards. Redis also needed a little free memory to take a job *out* of the line. So even when the database was fast again, the queue was stuck, and people had to repair it by hand.

Slack didn't replace everything at once. It put a second storage in front of the old one:

*Diagram: The website writes new jobs to Kafka on disk. A small program moves them to Redis at a safe speed. The workers take them from Redis.*

New jobs go to Kafka first, which writes them to disk, where there is much more space. A small program then moves them to Redis, but only as fast as Redis can take them. If the line grows now, it grows on the disk, and Redis never gets too full.

The lesson for your own design is to ask two questions: where does the line grow, and what happens when this place is full?

## Should the queue push, or should the workers pull?

The queue could send each job to a worker as soon as it arrives. This is called **push**, and it's fast, but the queue can send more than a worker can handle. With **pull**, a worker asks for the next job when it's ready for one. Then it can never get too much. Facebook chose pull for this reason, because its jobs are very different: some have to start within milliseconds, and others can wait for days.

What happens when a worker crashes with a job in its hands? This is solved with a lease, which we explain in [Job scheduler](https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/job-scheduler/). The same job can then run twice, so it should be [idempotent](https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/idempotency/).

## The same idea in Java

This small queue lets the customers take turns, and it has a limit for each of them.

```java
import java.util.*;

class FairQueue {
    private final Map<String, Deque<String>> waiting = new HashMap<>();
    private final Deque<String> turns = new ArrayDeque<>();   // whose turn is it?
    private final int limit;                                  // for each customer

    FairQueue(int limit) { this.limit = limit; }

    /** Returns false if this customer already has too many waiting jobs. */
    synchronized boolean add(String customer, String job) {
        Deque<String> jobs = waiting.get(customer);
        if (jobs == null) {
            jobs = new ArrayDeque<>();
            waiting.put(customer, jobs);
            turns.addLast(customer);               // joins the circle
        }
        if (jobs.size() >= limit) return false;    // please try again later
        jobs.addLast(job);
        notify();                                  // wake up one worker
        return true;
    }

    /** Waits for a job and takes it. The customers take turns. */
    synchronized String take() throws InterruptedException {
        while (turns.isEmpty()) wait();
        String customer = turns.removeFirst();
        Deque<String> jobs = waiting.get(customer);
        String job = jobs.removeFirst();
        if (jobs.isEmpty()) waiting.remove(customer);
        else turns.addLast(customer);              // go to the end of the circle
        return job;
    }
}
```

The list `turns` works like a circle: a customer who gets a turn is taken from the front, and goes back to the end if there are more jobs.

We tested this code. The agency added 10,000 photos, then Anna added one, and hers was the second to be taken. In another test, four senders and eight workers handled 100,000 jobs at the same time, and every job was taken exactly once.

This queue lives in the memory of one program, so its jobs are lost when the program stops. It's good for understanding the idea. For real work, use one of the tools below.

## Disadvantage(s): background job queue

- The user gets the answer before the work is done. You need a way to show "still working" and to say later that something went wrong.
- After a long problem, it takes a long time until everything is normal again.
- Taking turns means that the jobs don't run in the order in which they arrived. Only the order of each single customer stays the same.
- It's one more system that you have to run and watch.

If a job takes only a few milliseconds and the user needs the result immediately, do it directly and without a queue.

## In an interview

The interviewer may ask, "Your queue is growing, and the workers can't keep up. What do you do?" You could answer like this:

> "First I look at the age of the oldest job, because it tells me how long the users are waiting. Then I check why the workers are slow. If they have enough to do and the database is fine, I add workers. If the database is the problem, more workers would make it worse. In the meantime, I put the urgent jobs into their own queue, and I delete jobs that are too old to be useful. If one customer fills the line, I let the customers take turns and set a limit for each of them. Jobs that fail again and again go to a dead-letter queue. And I make sure that the line is stored on disk, so that it can grow without filling the memory."

## Build it yourself

These are the official pages for putting the ideas into practice.

| What you want to do | Where to look |
|---|---|
| Run background jobs in a Java or Spring Boot program, with your own database | [JobRunr](https://github.com/jobrunr/jobrunr) |
| Use the queue RabbitMQ from Spring | [Spring AMQP](https://github.com/spring-projects/spring-amqp) |
| Let customers take turns without building it yourself | [Fair queues in Amazon SQS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-fair-queues.html) |

## Source(s) and further reading

All of these are free to read, and you don't need to log in.

- [Avoiding insurmountable queue backlogs](https://aws.amazon.com/builders-library/avoiding-insurmountable-queue-backlogs/) by Amazon. Start with this one, because it's closest to this page.
- [Scaling Slack's Job Queue](https://slack.engineering/scaling-slacks-job-queue/) by Slack, about the day when the memory was full
- [FOQS: Scaling a distributed priority queue](https://engineering.fb.com/2021/02/22/production-engineering/foqs-scaling-a-distributed-priority-queue/) by Facebook, about a queue for almost a trillion jobs a day
