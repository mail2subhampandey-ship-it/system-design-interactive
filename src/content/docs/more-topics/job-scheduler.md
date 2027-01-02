---
title: "Job scheduler"
---

<p class="source">This explanation is in our own words. It's based on articles by <a href="https://dropbox.tech/infrastructure/asynchronous-task-scheduling-at-dropbox">Dropbox</a> and <a href="https://slack.engineering/executing-cron-scripts-reliably-at-scale/">Slack</a>, and on a chapter of <a href="https://sre.google/sre-book/distributed-periodic-scheduling/">Google's book about reliable systems</a>. The hairdresser, its numbers and the Java code are our own example.</p>

Mia books a haircut on a website for Friday at 10 o'clock. The website promises to send her a text message one day before. The developer solves this with a timer in the program: "Wait until Thursday at 10 o'clock, and then send the message." It works perfectly in the test.

On Wednesday, the team installs a new version, and the server restarts. The timer was only in the memory of the server, so it's gone. Nobody gets a message on Thursday, and on Friday half of the chairs are empty. There was no error in the log, because nothing failed. The job was simply forgotten.

A **job scheduler** is a system that remembers work for later and makes sure that it's really done, even if a server stops.

## Where it is used

- **Once, at a certain time:** a reminder before an appointment, or the end of a free month.
- **Again and again:** a report every night, or an invoice on the first day of every month.
- **Again after an error:** a payment that failed is tried once more in ten minutes.

Dropbox built one system for all its teams. When it wrote about it, 28 teams used it, and it received 9,000 jobs every second. It's used for many things, from a file that somebody drags into a folder to a planned marketing campaign.

## The main idea: write the job down

The mistake was to keep the job in the memory of one server. Instead, you save it in a database, with the time when it should run. Several **workers** look into this table every second and ask, "Is there a job whose time has come?"

<figure class="sketch"><div><svg class="diagram" data-original="job-idea" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="The website saves the job in a table. Three workers ask the table for jobs whose time has come. Worker 2 takes the job and sends the message to Mia."><defs><marker id="d-job-idea" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-job-idea-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-job-idea-gray" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-gray" d="M0 0L10 5L0 10z"/></marker><marker id="d-job-idea-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M103 106H135" marker-end="url(#d-job-idea-blue)"/><path class="edge dash c-gray" data-ends="- -" d="M264 36C232 44 214 62 204 78" marker-end="url(#d-job-idea-gray)"/><path class="edge c-green" data-ends="- -" d="M264 106H238" marker-end="url(#d-job-idea-green)"/><path class="edge dash c-gray" data-ends="- -" d="M264 176C232 168 214 152 204 138" marker-end="url(#d-job-idea-gray)"/><path class="edge c-green" data-ends="- -" d="M365 106H397" marker-end="url(#d-job-idea-green)"/><g class="box app" data-id="w"><rect x="10" y="82" width="92" height="48" rx="6"/><text x="56" y="112.0" font-size="17" text-anchor="middle"><tspan x="56">Website</tspan></text></g><g class="box db" data-id="t"><path d="M140 88a46 12 0 0 1 92 0v36a46 12 0 0 1 -92 0z"/><path class="lid" d="M140 88a46 12 0 0 0 92 0"/><text x="186" y="120.0" font-size="17" text-anchor="middle"><tspan x="186">Jobs</tspan></text></g><g class="box net" data-id="a"><rect x="264" y="10" width="100" height="44" rx="6"/><text x="314" y="38.0" font-size="17" text-anchor="middle"><tspan x="314">Worker 1</tspan></text></g><g class="box new" data-id="b"><rect x="264" y="84" width="100" height="44" rx="6"/><text x="314" y="112.0" font-size="17" text-anchor="middle"><tspan x="314">Worker 2</tspan></text></g><g class="box net" data-id="c"><rect x="264" y="158" width="100" height="44" rx="6"/><text x="314" y="185.9" font-size="17" text-anchor="middle"><tspan x="314">Worker 3</tspan></text></g><g class="box user" data-id="m"><rect x="402" y="84" width="68" height="44" rx="6"/><text x="436" y="112.0" font-size="17" text-anchor="middle"><tspan x="436">Mia</tspan></text></g></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Writes the job down</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Keeps the jobs, even after a crash</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Ask every second</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Has taken the job</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Gets one message</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Saves the job</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-gray dash" d="M1 9H27"/><path class="head c-gray" d="M24 4L33 9L24 14z"/></svg><span>“Anything to do?”</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Takes the job and does it</span></li></ul></div></figure>

Now it doesn't matter which server stops. The job is still in the table, and another worker finds it. You can also add more workers when there is more to do, because all of them read the same table.

The website and the workers don't need to know each other. The website only writes, "Remind Mia on Thursday at 10 o'clock." It can continue immediately, as we explain in [Asynchronism](/system-design-interactive/asynchronism/).

## Two workers must not take the same job

Ten workers look into the table at the same moment, and all of them see Mia's job. Without protection, she gets ten messages.

So a worker has to **take** the job first, and only one of them can succeed. In the database, this is one single command that finds a job and marks it at the same time. PostgreSQL and MySQL have a useful addition for this, called `SKIP LOCKED`. It means: "If somebody else is just taking this job, don't wait. Give me the next one."

## What if a worker stops in the middle?

Worker A has taken the job, and then its server crashes. The job is marked as taken, so nobody else touches it. It would stay like this forever.

The solution is to take a job only for a limited time, such as 60 seconds. This is called a **lease**, and it works like a book from the library: if you don't bring it back in time, somebody else may have it.

<figure class="sketch"><div><svg class="diagram" data-original="job-lease" viewBox="0 0 480 232" style="max-width:600px" role="group" aria-label="Worker A takes the job at second 0 and crashes at second 20. The job stays hidden until second 60. Then worker B takes it and finishes it."><defs><marker id="d-job-lease" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-job-lease-gray" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-gray" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-gray" data-ends="- -" d="M92 176H468" marker-end="url(#d-job-lease-gray)"/><g class="box cache" data-id="a"><rect x="92" y="26" width="100" height="48" rx="6"/><text x="142" y="56.0" font-size="17" text-anchor="middle"><tspan x="142">A works</tspan></text></g><g class="box gone" data-id="x"><rect x="200" y="26" width="148" height="48" rx="6"/><text x="274" y="56.0" font-size="17" text-anchor="middle"><tspan x="274">A has crashed</tspan></text></g><g class="box new" data-id="b"><rect x="358" y="26" width="108" height="48" rx="6"/><text x="412" y="56.0" font-size="17" text-anchor="middle"><tspan x="412">B works</tspan></text></g><g class="box net" data-id="h"><rect x="92" y="110" width="256" height="44" rx="6"/><text x="220" y="137.9" font-size="17" text-anchor="middle"><tspan x="220">Hidden for 60 seconds</tspan></text></g><g class="box app" data-id="f"><rect x="358" y="110" width="108" height="44" rx="6"/><text x="412" y="137.9" font-size="17" text-anchor="middle"><tspan x="412">Visible</tspan></text></g><text x="12" y="65.3" font-size="15" class="small"><tspan x="12">Worker</tspan></text><text x="12" y="147.3" font-size="15" class="small"><tspan x="12">Job</tspan></text><text x="92" y="215.3" font-size="15" class="small"><tspan x="92">0 s</tspan></text><text x="184" y="215.3" font-size="15" class="small"><tspan x="184">20 s</tspan></text><text x="342" y="215.3" font-size="15" class="small"><tspan x="342">60 s</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Has taken the job for 60 seconds</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Can’t finish it</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Nobody else can take the job</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The lease is over</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Takes the job and finishes it</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-gray" d="M1 9H27"/><path class="head c-gray" d="M24 4L33 9L24 14z"/></svg><span>Time</span></li></ul></div></figure>

If A finishes in time, it deletes the job. If A is dead, the 60 seconds pass, and the job becomes visible again. Worker B takes it and does the work.

How long should the lease be? If it's too short, B starts while A is still working. If it's too long, Mia waits for her message after a crash. For long jobs, there is a better way: while A is working, it says every few seconds, "I'm still here." This is called a **heartbeat**. Dropbox uses it, and the job is given to somebody else only when the heartbeat stops.

## Can you run a job exactly once?

People often ask for this, but nobody can promise it completely. Imagine that worker A sends the message to Mia and crashes one moment later, before it can delete the job. The next worker can't know that the message was already sent.

So you have to choose what is worse:

| You choose | What can happen | Good for |
|---|---|---|
| **At least once** | The job may run twice | Most jobs: a report, a payment with a key, deleting old files |
| **At most once** | The job may be skipped | Jobs where a repetition is worse, such as a newsletter to a million people |

Dropbox promises *at least once* and asks its teams to write jobs that can run twice without harm. We explain how to do that in [Idempotency](/system-design-interactive/more-topics/idempotency/). Google's own scheduler for regular jobs prefers to skip a job, because a skipped one can be started by hand later, but an email that was sent twice can't be taken back.

## Regular jobs: who starts them?

A report must run every night at 3 o'clock. The classic tool for this is **cron**, a small program on every Linux computer. Slack began like this, with one machine that started all the scripts. When this machine had a problem, important parts of Slack stopped working.

You can't simply install cron on three machines, because then every report runs three times. Slack's solution has two parts:

<figure class="sketch"><div><svg class="diagram" data-original="job-regular" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="Three schedulers exist, but only the first is active. It puts the job into the queue at 3 o'clock. Two workers take jobs from the queue. The other two schedulers wait."><defs><marker id="d-job-regular" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-job-regular-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-job-regular-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-green" data-ends="- -" d="M139 36H215" marker-end="url(#d-job-regular-green)"/><path class="edge c-blue" data-ends="- -" d="M313 36H363" marker-end="url(#d-job-regular-blue)"/><path class="edge c-blue" data-ends="- -" d="M300 64C316 92 340 112 363 118" marker-end="url(#d-job-regular-blue)"/><g class="box new" data-id="a"><rect x="14" y="8" width="124" height="56" rx="6"/><text x="76" y="31.8" font-size="17" text-anchor="middle"><tspan x="76">Scheduler 1:</tspan><tspan x="76" dy="20.4">active</tspan></text></g><g class="box app" data-id="b"><rect x="14" y="88" width="124" height="44" rx="6"/><text x="76" y="116.0" font-size="17" text-anchor="middle"><tspan x="76">Scheduler 2</tspan></text></g><g class="box app" data-id="c"><rect x="14" y="156" width="124" height="44" rx="6"/><text x="76" y="183.9" font-size="17" text-anchor="middle"><tspan x="76">Scheduler 3</tspan></text></g><g class="box db" data-id="q"><path d="M220 21a46 12 0 0 1 92 0v30a46 12 0 0 1 -92 0z"/><path class="lid" d="M220 21a46 12 0 0 0 92 0"/><text x="266" y="50.0" font-size="17" text-anchor="middle"><tspan x="266">Queue</tspan></text></g><g class="box net" data-id="d"><rect x="368" y="14" width="100" height="44" rx="6"/><text x="418" y="42.0" font-size="17" text-anchor="middle"><tspan x="418">Worker 1</tspan></text></g><g class="box net" data-id="e"><rect x="368" y="98" width="100" height="44" rx="6"/><text x="418" y="126.0" font-size="17" text-anchor="middle"><tspan x="418">Worker 2</tspan></text></g><text x="160" y="31.3" font-size="15" class="small"><tspan x="160">3:00</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Looks at the clock</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Wait, and take over if it stops</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Holds the jobs that are ready</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Do the real work</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Only says “it’s time”</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>The next job</span></li></ul></div></figure>

- **Only one scheduler is active.** The others wait and take over if it stops. How the servers agree on one leader is explained in [Agreement between servers](/system-design-interactive/more-topics/agreement-between-servers/).
- **The scheduler doesn't do the work.** It only puts the job into a [queue](/system-design-interactive/more-topics/background-job-queue/) at the right time, and the workers do the rest. This way it always has time to look at the clock.

Slack also writes every run into a table. Before a job starts, the system checks whether the last run is still going on. Some scripts take longer than the time between two runs, and then two copies would work against each other. The table is useful for people too, because everybody can see on a web page whether a job has worked.

## Everybody wants midnight

If you ask 30 teams when their daily report should run, most of them say "at midnight". Then the database has nothing to do all evening and far too much at 12 o'clock.

Google added a small trick to its scheduler. You can write a question mark instead of the hour, which means "any time is fine". The system then chooses a time for each job, and the work is spread over the day. If your job doesn't need an exact time, choose an unusual one, such as 2:47. This is the same problem as in [Cache stampede](/system-design-interactive/more-topics/cache-stampede/).

## What if a job fails?

- **Try again, but wait longer each time:** first one minute, then two, then four. We explain this in [Handling failures](/system-design-interactive/more-topics/handling-failures/).
- **Give up at some point.** A job that has failed ten times will probably fail the eleventh time too. Move it to a separate list, so that a person can look at it.
- **Don't let it block the others.** Dropbox gives each kind of job its own queue, so a problem with one kind doesn't stop the rest.

## The same idea in Java

One table is enough for a first version.

```sql
CREATE TABLE jobs (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    task        VARCHAR(200) NOT NULL,     -- for example 'remind booking 812'
    run_at      TIMESTAMPTZ  NOT NULL,     -- not before this time
    attempts    INT          NOT NULL DEFAULT 0
);
CREATE INDEX jobs_run_at ON jobs (run_at);
```

To take a job, the worker moves its time into the future. That is a simple way to build the lease: until then, the job looks as if its time hasn't come yet. `Job` is a small record with the ID, the task and the number of attempts.

```java
/** Takes one job whose time has come, and hides it for the lease. */
Job take() throws SQLException {
    try (Connection c = db.getConnection();
         PreparedStatement s = c.prepareStatement("""
             UPDATE jobs SET attempts = attempts + 1,
                             run_at = now() + ? * interval '1 second'
             WHERE id = (SELECT id FROM jobs WHERE run_at <= now()
                         ORDER BY run_at LIMIT 1
                         FOR UPDATE SKIP LOCKED)
             RETURNING id, task, attempts""")) {
        s.setInt(1, leaseSeconds);
        try (ResultSet r = s.executeQuery()) {
            return r.next()
                ? new Job(r.getLong(1), r.getString(2), r.getInt(3)) : null;
        }
    }
}
```

Each worker then runs this method in a loop, with a short break when there is nothing to do.

```java
/** Every worker calls this again and again. */
boolean runOne() throws SQLException {
    Job job = take();
    if (job == null) return false;             // nothing to do right now
    work.accept(job.task());                   // a crash here is no problem
    finish(job);
    return true;
}

/** Deletes the job, but only if nobody else has taken it since. */
private void finish(Job job) throws SQLException {
    try (Connection c = db.getConnection();
         PreparedStatement s = c.prepareStatement(
             "DELETE FROM jobs WHERE id = ? AND attempts = ?")) {
        s.setLong(1, job.id());
        s.setInt(2, job.attempt());
        s.executeUpdate();
    }
}
```

Look at the last method. If worker A was too slow and B has taken the job in the meantime, the number of attempts has changed. Then A must not delete the job, because it belongs to B now.

We tested this code with PostgreSQL. Ten workers finished 1,000 jobs, and each job ran once. When a worker crashed in the middle, the job stayed in the table, and another worker did it after the lease. When a job took longer than its lease, it was taken a second time, exactly as we described above.

## Disadvantage(s): job scheduler

- The workers ask the database all the time, even when there is nothing to do.
- A job starts a little late. At Dropbox, 95% of the jobs start within five seconds of their time. For a reminder this is fine, but not for a machine in a factory.
- Nobody notices a job that didn't run, because there is no error message. You need an alert for jobs that are too late.
- Clocks are different on different servers, so use the clock of the database for all of them. Our code does this with `now()`.

For one small program on one server, cron or a timer is enough, as long as nobody is harmed when a job is skipped.

## In an interview

The interviewer may ask, "Design a system that runs a task in 30 minutes, even if a server stops." You could answer like this:

> "I would save the task in a database with the time when it should run. Several workers ask every second for tasks whose time has come. A worker takes a task with one atomic command, so no two workers get the same one. It takes the task only for a limited time, the lease. If the worker crashes, the lease ends, and another worker takes over. This gives me 'at least once', so the task itself must be idempotent. If it fails, I try again with longer breaks, and after some attempts I move it to a list for people. For more load, I would put a queue between the table and the workers, and divide the table into several parts."

## Build it yourself

These are the official pages for putting the ideas into practice.

| What you want to do | Where to look |
|---|---|
| Save jobs in your database, in Java or Spring Boot | [db-scheduler](https://github.com/kagkarlsson/db-scheduler), which works very much like our example and adds heartbeats |
| Let a Spring job run on only one of your servers | [ShedLock](https://github.com/lukas-krecan/ShedLock) |
| See how a large system is built | [Dynein](https://github.com/airbnb/dynein), the job scheduler of Airbnb, written in Java |

## Source(s) and further reading

All of these are free to read, and you don't need to log in.

- [How we designed Dropbox ATF: an async task framework](https://dropbox.tech/infrastructure/asynchronous-task-scheduling-at-dropbox) by Dropbox. Start with this one, because it explains every part of a large system.
- [Executing Cron Scripts Reliably At Scale](https://slack.engineering/executing-cron-scripts-reliably-at-scale/) by Slack, about moving from one machine to a safe system
- [Distributed Periodic Scheduling with Cron](https://sre.google/sre-book/distributed-periodic-scheduling/) by Google, a chapter about regular jobs in many data centers
