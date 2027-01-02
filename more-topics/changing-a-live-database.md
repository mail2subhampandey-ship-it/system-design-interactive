# Changing a live database

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/changing-a-live-database/
Our own notes, based on the work linked below.

It's Friday evening, and a pizza website has more orders than ever. A developer wants to make the search for customers faster and adds an index to the table. The command looks harmless, and on the developer's laptop it took no time at all. But the real table has millions of rows. While the index is being built, nobody can change a row in this table. New customers can't register, old customers can't change their address, and the website seems to be broken.

Nothing was wrong with the index. The problem was the way it was added. This page shows how you can change a large table while people are using it.

## Where it is used

Every successful program has to change its tables, and most websites can't close for it.

- **Stripe** moved hundreds of millions of subscriptions to a new table. Businesses take payments through Stripe all the time, so it couldn't stop.
- **GitHub** wrote that it changes its tables several times a day. It built its own tool for this, called gh-ost.
- **Your own project** needs it as soon as you rename a column, add an index or split a table.

## Why a small change can stop everything

A database protects its tables with **locks**. Some changes need the whole table for themselves, and everybody else has to wait until they are finished. If the change takes a minute, everybody waits for a minute.

There is a second trap, and it surprises even experienced people. A change that needs only a few milliseconds can also stop the website:

*Diagram: A long report is using the table. The change waits for the report. Three customers came after the change, so they wait behind it.*

Somebody runs a long report. Your change needs the table for itself, so it has to wait for the report. And all the customers who come after your change have to wait behind it, although the report alone wouldn't have disturbed them.

The solution is to give your change a time limit. In PostgreSQL, you write `SET lock_timeout = '200ms'` first. If the change doesn't get the table in this time, it gives up, and you try again a little later.

## Which changes are safe?

We measured this on PostgreSQL 16 with 1.5 million rows. While each change was running, another program updated one customer after the other. The last column shows the longest time that one of these customers had to wait.

| Change | How long it took | Longest wait |
|---|---|---|
| Add an empty column | 0.005 seconds | 0.002 seconds |
| Change the type of a column, so that every row is rewritten | 1.3 seconds | 1.3 seconds |
| Add an index | 2.7 seconds | **2.7 seconds** |
| Add an index with `CONCURRENTLY` | 3.1 seconds | **0.03 seconds** |
| Fill a column in one big step | 4.0 seconds | 4.0 seconds |

Our table was small. With a hundred times more rows, the seconds become minutes.

You can learn two things from the table. An empty column costs almost nothing, because the database only writes down that the column exists. And the word `CONCURRENTLY` makes the work a little slower, but the customers don't notice it.

## The main idea: first add, then remove

Suppose the website wants to send text messages to its customers. The phone numbers are saved like this: `01501234567`. The service for the messages needs them like this: `+491501234567`. So the column `phone` must be replaced by a new one.

You can't do this in one step. While you install the new version of your program, some servers still run the old one. If you rename the column, all the old servers fail immediately.

So you never change the old column. You add a new one beside it, move over slowly, and remove the old one at the end. This is called **expand and contract**: the table first gets bigger and then smaller again.

*Diagram: Step 1: the program writes to both columns and reads the old one. Step 2: the old rows are filled, still reading the old column. Step 3: it reads the new column and writes to both. Step 4: only the new column is left.*

1. **Write to both.** You add the empty column. The program now writes every new phone number into both columns. It still reads the old one.
2. **Fill the old rows.** A program goes through the table and fills the new column for the customers who were there before.
3. **Read the new one.** First compare both columns. If they always match, the program starts to read the new column. It still writes to both, so you can go back at any time.
4. **Remove the old one.** When no program uses the old column any more, you stop writing to it and delete it.

Every step is a small change of its own, and the website works after each of them. If something goes wrong, you go back only one step. The last step is the only one without a way back, so wait a few days before you do it.

Stripe followed a very similar plan for its subscriptions. Before it used the new table, its program read both tables for a while and sent an alert whenever the two answers were different.

## Filling the old rows without disturbing anybody

It's tempting to fill the column with a single command: `UPDATE customers SET ...`. But the database then locks every row that it has changed, and it keeps all these locks until the last row is done.

*Diagram: With one big update, all rows stay locked until the end. With small steps, the first part is done, only the second part of 1,000 rows is locked, and the rest is free.*

It's better to do it in small steps, for example 1,000 rows at a time, with a short break after each step. Only these 1,000 rows are locked, and only for a few milliseconds. In our test, no customer waited longer than 0.006 seconds. It takes more time in total, but nobody is waiting for it.

Three rules make it safe:

- **Don't overwrite new values.** A customer may have changed the number a second ago, and the program must not replace it with the old one. So it fills only the rows where the new column is still empty.
- **Make it possible to stop.** If the database is busy, you stop the program and continue later. This works because running it again does no harm, as we explain in [Idempotency](https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/idempotency/).
- **Check at the end.** Count the rows that are still empty. The result must be zero.

## When the table itself must change: the ghost table

Some changes need a completely new copy of the table, for example a new type for a column. For MySQL, GitHub's tool gh-ost does this in the background:

*Diagram: The tool copies the rows from the original table into the ghost table in small parts. New changes from people reach the original, go into its log, and are repeated in the ghost table. At the end the two tables swap names.*

1. It creates an empty copy of the table with the new structure. This is the **ghost table**.
2. It copies the rows in small parts.
3. At the same time, people change the original table. The tool reads these changes from the log of the database and repeats them in the ghost table.
4. When both are the same, the two tables swap their names. The website waits for a very short time and then uses the new table.

The tool can pause at any moment if the database has too much to do. You can also choose when the swap happens, so that it doesn't start in the middle of the night.

## The same idea in Java

This program fills the new column in small steps.

```java
class Backfill {
    private static final int ROWS = 1000;              // small steps, short locks

    /** Fills phone_e164 for the old rows. It can be stopped and started again. */
    static void run(DataSource db) throws Exception {
        long last = 0;
        while (true) {
            try (Connection c = db.getConnection();
                 PreparedStatement s = c.prepareStatement("""
                     WITH part AS (
                         SELECT id FROM customers WHERE id > ? ORDER BY id LIMIT ?
                     ), changed AS (
                         UPDATE customers SET phone_e164 = '+49' || substr(phone, 2)
                         WHERE id IN (SELECT id FROM part) AND phone_e164 IS NULL
                     )
                     SELECT max(id) FROM part""")) {
                s.setLong(1, last);
                s.setInt(2, ROWS);
                try (ResultSet r = s.executeQuery()) {
                    r.next();
                    last = r.getLong(1);
                    if (r.wasNull()) return;           // no rows left
                }
            }
            Thread.sleep(50);                          // let the customers go first
        }
    }
}
```

The program remembers the last ID and continues from there, so it never has to search for the next empty rows. The condition `phone_e164 IS NULL` protects the numbers that are already new.

We ran it on 60,000 rows while another program was changing customers. All the rows were filled, a number that was already newer stayed as it was, and a second run did no harm.

The rest of the program changes in small steps too. During steps 1 to 3, it writes both columns in one command, so they can't be different:

```java
update(c, "UPDATE customers SET phone = ?, phone_e164 = ? WHERE id = ?",
       phone, international(phone), id);
```

## Disadvantage(s): changing in small steps

- One change becomes four, and it can take days or weeks.
- During this time, the program has more code, because it must know both columns.
- People forget the last step. Then the old column stays for years, and nobody knows if it's still needed. Write a task for it on the first day.
- The data is saved twice for a while, so you need more space.

If your table has only a few thousand rows, or if the website may close at night, you don't need all this. Take the simple way.

## In an interview

The interviewer may ask, "You have to rename a column in a table with a billion rows, and the website can't stop. How do you do it?" You could answer like this:

> "I wouldn't rename it, because servers with the old program would fail. I would add a new, empty column, which is very fast. Then the program writes to both columns. A background job fills the old rows in small parts and never overwrites newer values. After that I compare both columns, switch the reading to the new one, and wait a few days. At the end I remove the old column. Each step can be reversed, except the last one. I would also set a short lock timeout, so that my change doesn't make the customers wait behind a long report."

## Build it yourself

These are the official pages for putting the ideas into practice.

| What you want to do | Where to look |
|---|---|
| Know which changes lock a PostgreSQL table | [PostgreSQL: ALTER TABLE](https://www.postgresql.org/docs/current/sql-altertable.html) |
| Add an index while people are working | [PostgreSQL: Building Indexes Concurrently](https://www.postgresql.org/docs/current/sql-createindex.html#SQL-CREATEINDEX-CONCURRENTLY) |
| Change a large MySQL table | [gh-ost](https://github.com/github/gh-ost), made by GitHub |
| Expand and contract with a tool, for PostgreSQL | [pgroll](https://github.com/xataio/pgroll) |
| Keep all changes in order in a Java project | [Flyway](https://github.com/flyway/flyway) |

## Source(s) and further reading

All of these are free to read, and you don't need to log in.

- [Online migrations at scale](https://stripe.com/blog/online-migrations) by Stripe. Start with this one, because it shows the four steps with a real example.
- [gh-ost: GitHub's online schema migration tool for MySQL](https://github.blog/engineering/databases/gh-ost-github-s-online-migration-tool-for-mysql/) by GitHub
- [Parallel Change](https://martinfowler.com/bliki/ParallelChange.html) on Martin Fowler's website, about the idea of expand and contract
- [Evolutionary Database Design](https://martinfowler.com/articles/evodb.html) on Martin Fowler's website, about changing a database again and again as the program grows
