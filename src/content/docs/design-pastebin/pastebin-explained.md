---
title: "Design Pastebin: explained"
prev: {"link":"/system-design-interactive/design-pastebin/","label":"Design Pastebin.com (or Bit.ly)"}
next: {"link":"/system-design-interactive/design-twitter/","label":"Design the Twitter timeline and search"}
---

You want to show a friend 200 lines of error text. If you put them into a chat, they become a mess, so you copy them to a website and get a short link that ends in `aB3xY7q`. Your friend opens the link and sees exactly what you copied.

That ending has only seven characters. Millions of other people get a link in the same month, and nobody asks you to choose a name. How can the website be sure that your seven characters don't belong to somebody else?

Websites like this are called **pastebins**, and a block of text that you save there is called a **paste**. The Primer's page for this [exercise](/system-design-interactive/design-pastebin/) gives a complete solution in a short form. This page follows the same four steps and uses the same numbers, but it explains the reasons behind them, and it builds a small working version in Java.

If your interviewer asks for **Bit.ly**, you can use almost the same answer. The only large difference is that Bit.ly stores a long web address behind the short link, and a pastebin stores a text.

## Step 1: Agree on what we are building

### What the system has to do

These are the features that the Primer chooses, with the reason why each one matters.

| Feature | Why it matters |
|---|---|
| A user enters a text and gets a random link. | We need a way to create links that are short and never used twice. |
| A paste can have an end time, but normally it stays forever. | We have to store the time, check it, and clean up old pastes. |
| A user opens a link and sees the text. | This happens far more often than saving, so it has to be fast. |
| Users don't log in. | We don't need accounts or passwords. |
| The service counts the visits for each month. | We need a way to count, but it doesn't have to be immediate. |
| The service should almost always be available. | We need more than one copy of each important part. |

It's just as important to say what you **won't** build. The Primer leaves out accounts, editing, private pastes and links that users choose themselves. In an interview, say this clearly, so that nobody waits for a feature that you never planned.

### How big is it?

We expect 10 million new pastes and 100 million reads in a month. These numbers sound huge, so let's turn them into something that we can imagine. A month has about 2.5 million seconds.

| Question | The sum | The result |
|---|---|---|
| How many pastes are saved each second? | 10 million ÷ 2.5 million | About 4 |
| How many pastes are read each second? | 100 million ÷ 2.5 million | About 40 |
| How large is one paste? | 1 KB of text + 271 bytes of other data | About 1.27 KB |
| How much new data is there in a month? | 1.27 KB × 10 million | 12.7 GB |
| How much is that after three years? | 12.7 GB × 36 | About 450 GB |
| How many links do we need in three years? | 10 million × 36 | 360 million |

Now look at the results again. Four saves and 40 reads in a second are **not much for one good database**. All the text of a whole month would fit into the memory of a single large server. So this isn't a problem of enormous size, and you shouldn't begin with fifty servers. The real traffic will be uneven, though. One paste may suddenly become famous while most of the others are never opened again.

If you want to practise this kind of sum, our notes on [back-of-the-envelope calculations](/system-design-interactive/how-to-approach-a-system-design-interview-question/envelope-calculations/) show more examples.

## Step 2: Draw the first design

We begin with the simplest design that could work.

<figure class="sketch"><div><svg class="diagram" data-original="paste-simple" viewBox="0 0 480 220" style="max-width:600px" role="group" aria-label="The Client talks to the Web Server. The Web Server passes saves to the Write API and reads to the Read API. Both APIs use the SQL database and the Object Store."><defs><marker id="d-paste-simple" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-paste-simple-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-paste-simple-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="- -" d="M83 110H117" marker-end="url(#d-paste-simple)"/><path class="edge c-green" data-ends="- -" d="M180 81C186 56 205 44 238 44" marker-end="url(#d-paste-simple-green)"/><path class="edge c-blue" data-ends="- -" d="M180 139C186 164 205 176 238 176" marker-end="url(#d-paste-simple-blue)"/><path class="edge c-green" data-ends="- -" d="M341 40H381" marker-end="url(#d-paste-simple-green)"/><path class="edge c-green" data-ends="- -" d="M330 68L381 146" marker-end="url(#d-paste-simple-green)"/><path class="edge c-blue" data-ends="- -" d="M330 152L381 74" marker-end="url(#d-paste-simple-blue)"/><path class="edge c-blue" data-ends="- -" d="M341 180H381" marker-end="url(#d-paste-simple-blue)"/><g class="box user" data-id="c"><rect x="6" y="88" width="76" height="44" rx="6"/><text x="44" y="116.0" font-size="17" text-anchor="middle"><tspan x="44">Client</tspan></text></g><g class="box net" data-id="w"><rect x="120" y="83" width="84" height="54" rx="6"/><text x="162" y="105.8" font-size="17" text-anchor="middle"><tspan x="162">Web</tspan><tspan x="162" dy="20.4">Server</tspan></text></g><g class="box app" data-id="wa"><rect x="241" y="22" width="98" height="44" rx="6"/><text x="290" y="50.0" font-size="17" text-anchor="middle"><tspan x="290">Write API</tspan></text></g><g class="box app" data-id="ra"><rect x="241" y="154" width="98" height="44" rx="6"/><text x="290" y="181.9" font-size="17" text-anchor="middle"><tspan x="290">Read API</tspan></text></g><g class="box db" data-id="s"><path d="M384 31a44 12 0 0 1 88 0v38a44 12 0 0 1 -88 0z"/><path class="lid" d="M384 31a44 12 0 0 0 88 0"/><text x="428" y="64.0" font-size="17" text-anchor="middle"><tspan x="428">SQL</tspan></text></g><g class="box db" data-id="o"><path d="M384 144a44 12 0 0 1 88 0v52a44 12 0 0 1 -88 0z"/><path class="lid" d="M384 144a44 12 0 0 0 88 0"/><text x="428" y="173.8" font-size="17" text-anchor="middle"><tspan x="428">Object</tspan><tspan x="428" dy="20.4">Store</tspan></text></g></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The browser of a user</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Receives every request</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Our programs</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Places for data</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge" d="M1 9H27"/><path class="head" d="M24 4L33 9L24 14z"/></svg><span>Every request</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Saving a paste</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Reading a paste</span></li></ul></div></figure>

The **web server** receives every request and passes it on. Saving and reading are handled by two separate programs, the **Write API** and the **Read API**. We separate them because there are ten times more reads than saves, so later we can add more readers without touching the writers. The Primer's drawing also shows a program that counts the visits, and we will come to it in step 3.

There are also two places for data, and that may surprise you. Why isn't one enough?

### Two places for two kinds of data

The **SQL database** stores one short row for each paste. It holds the link, the time when the paste was created, how long it should live, and where the text can be found. The text itself goes into an **object store**, which is a service for keeping files, such as Amazon S3.

<figure class="sketch"><div><svg class="diagram" data-original="paste-where" viewBox="0 0 480 172" style="max-width:600px" role="group" aria-label="The link aB3xY7q leads to a small row in the SQL database. The row says that the paste was created at 12:00, lives for 60 minutes and has the path p81. The path leads to the text in the Object Store."><defs><marker id="d-paste-where" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-paste-where-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M99 92H144" marker-end="url(#d-paste-where-blue)"/><path class="edge c-blue" data-ends="- -" d="M305 92H348" marker-end="url(#d-paste-where-blue)"/><g class="box user" data-id="l"><rect x="6" y="71" width="92" height="42" rx="6"/><text x="52" y="98.0" font-size="17" text-anchor="middle"><tspan x="52">aB3xY7q</tspan></text></g><g class="box cache" data-id="r"><rect x="148" y="51" width="156" height="82" rx="6"/><text x="226" y="78.4" font-size="16" text-anchor="middle"><tspan x="226">Created: 12:00</tspan><tspan x="226" dy="19.2">Lives: 60 minutes</tspan><tspan x="226" dy="19.2">Path: p81</tspan></text></g><g class="box new" data-id="t"><rect x="352" y="51" width="120" height="82" rx="6"/><text x="412" y="98.0" font-size="17" text-anchor="middle"><tspan x="412">Hello World!</tspan></text></g><text x="24" y="35.3" font-size="15" class="small"><tspan x="24">The link</tspan></text><text x="180" y="35.3" font-size="15" class="small"><tspan x="180">A row in SQL</tspan></text><text x="368" y="14.3" font-size="15" class="small"><tspan x="368">A file in the</tspan><tspan x="368" dy="18.0">object store</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>What the user has</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A few facts, easy to search</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The text, which can be large</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Leads to</span></li></ul></div></figure>

The reason is that the two kinds of data are used in different ways. The rows are small and we have to search through them, and databases are very good at that. The texts can be large, and we only ever need the whole text at once. Object stores keep such files cheaply and in several copies. If we put every text into the database, it would grow quickly, and its memory would be full of texts when it should be full of links.

The Primer proposes this table.

```
shortlink char(7) NOT NULL
expiration_length_in_minutes int NOT NULL
created_at datetime NOT NULL
paste_path varchar(255) NOT NULL
PRIMARY KEY(shortlink)
```

The last line does two jobs at once. It lets the database find a link quickly without reading the whole table, and it makes sure that **the same link can never be saved twice**. We will need this second promise soon.

In Java, one row looks like this.

```java
record Paste(String shortlink, int minutesToLive, Instant createdAt, String path) {
    boolean isExpired(Instant now) {
        return minutesToLive > 0
                && !now.isBefore(createdAt.plus(Duration.ofMinutes(minutesToLive)));
    }
}
```

The table doesn't allow an empty value for the time to live, so we have to decide how to write "forever". We use 0 for that, and the Primer leaves this choice to you.

## Step 3: Design the important parts

### Creating a short link

We can now come back to the question from the beginning. We need seven characters that look random, and they should be different for every paste.

**How many links are possible?** A web address can safely contain the digits, the small letters and the capital letters. That makes 10 + 26 + 26 = 62 characters. With seven places, there are 62 × 62 × 62 × 62 × 62 × 62 × 62 combinations, which is about **3.5 trillion**. We need only 360 million of them in three years, so there is more than enough space.

**Where does the randomness come from?** The Primer takes the user's network address and the current time, and puts both through **MD5**. MD5 is a hash function. It turns any text into a very large number, and even a tiny change in the text gives a completely different number.

**How does the number become seven characters?** This is the same idea as writing a number in our usual way, where we have ten digits. Here we have 62 of them, so it's called **base 62**. To get the last digit of an ordinary number, you divide it by 10 and take the remainder. To get a base 62 digit, you divide by 62 and take the remainder. We do this seven times.

```java
class ShortLinks {
    private static final String ALPHABET =
            "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    private static final BigInteger BASE = BigInteger.valueOf(ALPHABET.length());
    static final int LENGTH = 7;

    static String create(String ipAddress, Instant now, int attempt) {
        BigInteger number = md5(ipAddress + "|" + now + "|" + attempt);
        StringBuilder link = new StringBuilder();
        for (int i = 0; i < LENGTH; i++) {
            BigInteger[] parts = number.divideAndRemainder(BASE);
            link.append(ALPHABET.charAt(parts[1].intValue()));
            number = parts[0];
        }
        return link.reverse().toString();
    }

    private static BigInteger md5(String text) {
        try {
            byte[] hash = MessageDigest.getInstance("MD5")
                    .digest(text.getBytes(StandardCharsets.UTF_8));
            return new BigInteger(1, hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
```

The `divideAndRemainder` method gives us both results of the division. The remainder chooses the next character, and we continue with the other part. We start at the end of the number, so the characters come out backwards, and that's why we reverse them.

There is a small trap here. The Primer writes the whole number in base 62, which gives about 22 characters, and keeps the **first** seven. We keep the **last** seven, and the difference matters more than you might expect. An MD5 number has a largest possible value, and it ends early in the range of 22 characters. Because of this, the first character is almost always a digit from 1 to 7. We checked 300,000 links, and it was true for 88% of them. Only about one eighth of all the links would then be used regularly, and two pastes would get the same link much more often. The last seven characters are spread evenly.

### What if the link is already taken?

Even with 3.5 trillion combinations, two pastes can get the same link by chance. When 360 million links are in use, the chance for the next one is about 1 in 10,000. That sounds small, but over the three years it would happen about **18,000 times**. Without a check, each of those people could destroy the paste of a stranger.

<figure class="sketch"><div><svg class="diagram" data-original="paste-collision" viewBox="0 0 480 204" style="max-width:600px" role="group" aria-label="The Write API first tries the link 7bQx2Lm, and the database refuses it because it is already taken. The Write API tries again with the new link Kd90sWa, which is free and is saved."><defs><marker id="d-paste-collision" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-paste-collision-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker><marker id="d-paste-collision-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-red" data-ends="- -" d="M70 71C80 55 110 50 156 50" marker-end="url(#d-paste-collision-red)"/><path class="edge c-red" data-ends="- -" d="M276 50C330 50 345 70 369 84" marker-end="url(#d-paste-collision-red)"/><path class="edge c-green" data-ends="- -" d="M70 133C80 149 110 154 156 154" marker-end="url(#d-paste-collision-green)"/><path class="edge c-green" data-ends="- -" d="M276 154C330 154 345 134 369 120" marker-end="url(#d-paste-collision-green)"/><g class="box app" data-id="w"><rect x="6" y="73" width="80" height="58" rx="6"/><text x="46" y="97.8" font-size="17" text-anchor="middle"><tspan x="46">Write</tspan><tspan x="46" dy="20.4">API</tspan></text></g><g class="box gone" data-id="a"><rect x="160" y="28" width="112" height="44" rx="6"/><text x="216" y="56.0" font-size="17" text-anchor="middle"><tspan x="216">7bQx2Lm</tspan></text></g><g class="box new" data-id="b"><rect x="160" y="132" width="112" height="44" rx="6"/><text x="216" y="159.9" font-size="17" text-anchor="middle"><tspan x="216">Kd90sWa</tspan></text></g><g class="box db" data-id="d"><path d="M372 71a48 12 0 0 1 96 0v62a48 12 0 0 1 -96 0z"/><path class="lid" d="M372 71a48 12 0 0 0 96 0"/><text x="420" y="116.3" font-size="18" text-anchor="middle"><tspan x="420">SQL</tspan></text></g><text x="180" y="21.3" font-size="15" class="small"><tspan x="180">Attempt 0</tspan></text><text x="180" y="195.3" font-size="15" class="small"><tspan x="180">Attempt 1</tspan></text><text x="300" y="37.3" font-size="15" class="small"><tspan x="300">Taken</tspan></text><text x="300" y="181.3" font-size="15" class="small"><tspan x="300">Saved</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Creates the links</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A link that somebody already has</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A link that is free</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Refuses a link that exists</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>The first try fails</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>The second try works</span></li></ul></div></figure>

So we try to save the row, and the primary key tells us whether the link was free. If it was taken, we make another link and try again.

Two details are easy to miss:

- **The input has to change.** MD5 always gives the same answer for the same text. If we tried again with the same address and the same time, we would get the same link forever. That's why our method also takes the number of the attempt.
- **Don't look first and save later.** The Primer checks for a duplicate before it saves. If two servers look at the same moment, both may see that a link is free, and then both save it. It's safer to save immediately and let the database refuse, because the database can do both as one step.

### Saving and reading a paste

To keep the example small, we describe the two stores as Java interfaces. In a real system, a SQL database and an object store would stand behind them.

```java
interface PasteTable {
    boolean insert(Paste paste);   // false if the link is already taken
    Paste find(String shortlink);  // null if there is no such paste
    List<Paste> all();
    void delete(String shortlink);
}

interface ObjectStore {
    void put(String path, String text);
    String get(String path);
    void delete(String path);
}
```

Here is the service that uses them.

```java
public class PasteService {
    private final PasteTable table;
    private final ObjectStore store;

    public PasteService(PasteTable table, ObjectStore store) {
        this.table = table;
        this.store = store;
    }

    public String create(String text, int minutesToLive,
                         String ipAddress, Instant now) {
        String path = UUID.randomUUID().toString();
        store.put(path, text);
        for (int attempt = 0; ; attempt++) {
            String link = ShortLinks.create(ipAddress, now, attempt);
            if (table.insert(new Paste(link, minutesToLive, now, path))) {
                return link;
            }
        }
    }

    public Optional<String> read(String link, Instant now) {
        Paste paste = table.find(link);
        if (paste == null || paste.isExpired(now)) {
            return Optional.empty();
        }
        return Optional.ofNullable(store.get(paste.path()));
    }

    public void deleteExpired(Instant now) {
        for (Paste paste : table.all()) {
            if (paste.isExpired(now)) {
                table.delete(paste.shortlink());
                store.delete(paste.path());
            }
        }
    }
}
```

Let's look at the order in `create`. We store the text first and the row second. Imagine that the power fails between the two steps. With our order, there is a text that nobody can find, and that only wastes a little space. With the opposite order, which the Primer lists, the link would exist but lead to nothing. The text gets its own random path, so an attempt that fails can never overwrite the text of somebody else.

The `read` method first looks for the row and then fetches the text. If the link is unknown, or if the paste is too old, the result is empty, and the user sees a message.

### Deleting old pastes

A paste that should live for an hour has to disappear after an hour. The Primer lets a program look through the database from time to time and delete everything that is too old. That's what `deleteExpired` does.

But what if that program runs only once a night? Then a paste could still be there ten hours after its end. This is the reason why `read` **also checks the time**. For the user, the paste is gone exactly on time, and the real deleting can happen later, when the system isn't busy.

In a real database, you wouldn't read all the rows as our small example does. You would store the exact end time in its own column with an index, and ask only for the rows whose time has passed.

### Counting the visits

We want to know how often each paste was opened in each month. The obvious way is to add one to a counter in the database for every visit. But there are ten times more reads than saves, so we would turn 40 quick reads in a second into 40 additional writes.

The assumptions say that the numbers don't have to be up to date. This gives us an easier way. The web server writes a line into a **log file** for each visit anyway, and we can count those lines later, for example once a night.

<figure class="sketch"><div><svg class="diagram" data-original="paste-count" viewBox="0 0 480 214" style="max-width:600px" role="group" aria-label="Three log lines from January show two visits to link A and one visit to link B. In the map part, each line becomes a note with the number 1. In the reduce part, the notes for A are added up to 2, and the note for B stays 1."><defs><marker id="d-paste-count" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-paste-count-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="- -" d="M121 58H176" marker-end="url(#d-paste-count)"/><path class="edge" data-ends="- -" d="M121 118H176" marker-end="url(#d-paste-count)"/><path class="edge" data-ends="- -" d="M121 178H176" marker-end="url(#d-paste-count)"/><path class="edge c-blue" data-ends="- -" d="M293 58L352 80" marker-end="url(#d-paste-count-blue)"/><path class="edge c-blue" data-ends="- -" d="M293 118L352 96" marker-end="url(#d-paste-count-blue)"/><path class="edge c-blue" data-ends="- -" d="M293 178H352" marker-end="url(#d-paste-count-blue)"/><g class="box app" data-id="l0"><rect x="8" y="38" width="112" height="40" rx="6"/><text x="64" y="63.6" font-size="16" text-anchor="middle"><tspan x="64">5 Jan  /A</tspan></text></g><g class="box app" data-id="l1"><rect x="8" y="98" width="112" height="40" rx="6"/><text x="64" y="123.6" font-size="16" text-anchor="middle"><tspan x="64">9 Jan  /A</tspan></text></g><g class="box app" data-id="l2"><rect x="8" y="158" width="112" height="40" rx="6"/><text x="64" y="183.6" font-size="16" text-anchor="middle"><tspan x="64">9 Jan  /B</tspan></text></g><g class="box cache" data-id="m0"><rect x="180" y="38" width="112" height="40" rx="6"/><text x="236" y="63.6" font-size="16" text-anchor="middle"><tspan x="236">Jan, A: 1</tspan></text></g><g class="box cache" data-id="m1"><rect x="180" y="98" width="112" height="40" rx="6"/><text x="236" y="123.6" font-size="16" text-anchor="middle"><tspan x="236">Jan, A: 1</tspan></text></g><g class="box net" data-id="m2"><rect x="180" y="158" width="112" height="40" rx="6"/><text x="236" y="183.6" font-size="16" text-anchor="middle"><tspan x="236">Jan, B: 1</tspan></text></g><g class="box cache" data-id="r0"><rect x="356" y="66" width="112" height="44" rx="6"/><text x="412" y="94.0" font-size="17" text-anchor="middle"><tspan x="412">Jan, A: 2</tspan></text></g><g class="box net" data-id="r1"><rect x="356" y="156" width="112" height="44" rx="6"/><text x="412" y="183.9" font-size="17" text-anchor="middle"><tspan x="412">Jan, B: 1</tspan></text></g><text x="38" y="21.3" font-size="15" class="small"><tspan x="38">The log</tspan></text><text x="222" y="21.3" font-size="15" class="small"><tspan x="222">Map</tspan></text><text x="388" y="21.3" font-size="15" class="small"><tspan x="388">Reduce</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>One line for each visit</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Visits to link A</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Visits to link B</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge" d="M1 9H27"/><path class="head" d="M24 4L33 9L24 14z"/></svg><span>Each line becomes a note</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Equal notes are added up</span></li></ul></div></figure>

With a very large number of lines, one computer would need too long. The Primer uses **MapReduce**, which divides the work into two parts. In the **map** part, many computers read different pieces of the log, and each line becomes a small note that says "one visit for this link in this month". In the **reduce** part, all the notes for the same link and month come together and are added up.

On a single computer, Java can do both parts in a few lines.

```java
class VisitCounter {
    /** Each line looks like this: 2027-01-05 /aB3xY7q */
    static Map<String, Long> visitsPerMonth(List<String> logLines) {
        return logLines.stream()
                .map(line -> line.substring(0, 7) + line.substring(10))
                .collect(Collectors.groupingBy(key -> key, TreeMap::new,
                        Collectors.counting()));
    }
}
```

The `map` step keeps the year, the month and the link. The `groupingBy` step brings equal keys together and counts them, just as in the picture.

### Try the whole thing

These two small classes keep everything in memory, so that you can run the example without a database.

```java
class MemoryTable implements PasteTable {
    private final Map<String, Paste> rows = new ConcurrentHashMap<>();

    public boolean insert(Paste paste) {
        return rows.putIfAbsent(paste.shortlink(), paste) == null;
    }

    public Paste find(String shortlink) {
        return rows.get(shortlink);
    }

    public List<Paste> all() {
        return List.copyOf(rows.values());
    }

    public void delete(String shortlink) {
        rows.remove(shortlink);
    }
}

class MemoryStore implements ObjectStore {
    private final Map<String, String> files = new ConcurrentHashMap<>();

    public void put(String path, String text) {
        files.put(path, text);
    }

    public String get(String path) {
        return files.get(path);
    }

    public void delete(String path) {
        files.remove(path);
    }
}
```

The `putIfAbsent` method does the same job as the primary key. It saves the row only if the link is free, and it does this as one step.

```java
PasteService service = new PasteService(new MemoryTable(), new MemoryStore());
Instant noon = Instant.parse("2027-01-05T12:00:00Z");

String link = service.create("Hello World!", 60, "203.0.113.7", noon);
System.out.println(link);                       // gLrw8Br
System.out.println(service.read(link, noon));   // Optional[Hello World!]

Instant later = noon.plus(Duration.ofMinutes(60));
System.out.println(service.read(link, later));  // Optional.empty

System.out.println(VisitCounter.visitsPerMonth(List.of(
        "2027-01-05 /aB3xY7q", "2027-01-09 /aB3xY7q", "2027-02-01 /aB3xY7q")));
// {2027-01 /aB3xY7q=2, 2027-02 /aB3xY7q=1}
```

If you want to run it, put all the classes into one file called `PasteService.java` and begin with these lines.

```java
import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;
```

## Step 4: Let it grow

The Primer's [large diagram](/system-design-interactive/design-pastebin/) shows many more boxes than our first design. Please don't draw it in the first five minutes. Each box should be **the answer to a problem**, and you should name the problem first.

| The problem | What you add | What it costs you |
|---|---|---|
| One web server isn't enough, or it fails. | You add several web servers with a [load balancer](/system-design-interactive/load-balancer/) in front of them. | There are more machines to look after, and the load balancer itself needs a partner. |
| One famous paste is opened again and again. | You add a [cache](/system-design-interactive/cache/) in memory, so that the database isn't asked each time. | A copy can be out of date, for example after the paste has expired. |
| The database can't answer all the reads. | You add copies of it that only answer reads, which are called [read replicas](/system-design-interactive/database/#master-slave-replication). | A new paste may reach the copies a moment later. |
| The database fails. | A second database takes over. This is called [failover](/system-design-interactive/availability-patterns/#fail-over). | You pay for a machine that is often waiting. |
| Users on other continents wait too long. | You keep copies close to them in a [CDN](/system-design-interactive/content-delivery-network/). | It costs money, and old copies have to be removed. |

### What happens when a paste becomes famous?

The cache is the most useful of these additions, so let's follow one read.

<figure class="sketch"><div><svg class="diagram" data-original="paste-read" viewBox="0 0 480 264" style="max-width:600px" role="group" aria-label="The Read API first asks the Memory Cache. Only if the cache has no copy, it gets the row from a SQL read replica and the text from the Object Store. Then it puts a copy into the cache."><defs><marker id="d-paste-read" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-paste-read-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-paste-read-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-paste-read-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-orange" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-green" data-ends="- -" d="M60 97C70 50 120 36 190 36" marker-end="url(#d-paste-read-green)"/><path class="edge c-blue" data-ends="- -" d="M96 97C106 66 140 54 190 54" marker-end="url(#d-paste-read-blue)"/><path class="edge c-orange" data-ends="- -" d="M104 126H190" marker-end="url(#d-paste-read-orange)"/><path class="edge c-orange" data-ends="- -" d="M60 147C70 205 120 224 190 224" marker-end="url(#d-paste-read-orange)"/><g class="box app" data-id="r"><rect x="5" y="98" width="98" height="48" rx="6"/><text x="54" y="128.0" font-size="17" text-anchor="middle"><tspan x="54">Read API</tspan></text></g><g class="box cache" data-id="c"><rect x="194" y="14" width="104" height="56" rx="6"/><text x="246" y="37.8" font-size="17" text-anchor="middle"><tspan x="246">Memory</tspan><tspan x="246" dy="20.4">Cache</tspan></text></g><g class="box db" data-id="s"><path d="M194 106a52 12 0 0 1 104 0v48a52 12 0 0 1 -104 0z"/><path class="lid" d="M194 106a52 12 0 0 0 104 0"/><text x="246" y="134.0" font-size="16" text-anchor="middle"><tspan x="246">SQL Read</tspan><tspan x="246" dy="19.2">Replica</tspan></text></g><g class="box db" data-id="o"><path d="M194 197a52 12 0 0 1 104 0v50a52 12 0 0 1 -104 0z"/><path class="lid" d="M194 197a52 12 0 0 0 104 0"/><text x="246" y="226.0" font-size="16" text-anchor="middle"><tspan x="246">Object</tspan><tspan x="246" dy="19.2">Store</tspan></text></g><text x="310" y="33.3" font-size="15" class="small"><tspan x="310">1. It asks here first</tspan></text><text x="310" y="57.3" font-size="15" class="small"><tspan x="310">4. It saves a copy</tspan></text><text x="310" y="118.3" font-size="15" class="small"><tspan x="310">2. If there is no copy,</tspan><tspan x="310" dy="18.0">it gets the row</tspan></text><text x="310" y="229.3" font-size="15" class="small"><tspan x="310">3. And then the text</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Answers the readers</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Copies in fast memory</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The real data</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Always the first step</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-orange" d="M1 9H27"/><path class="head c-orange" d="M24 4L33 9L24 14z"/></svg><span>Only if the cache has no copy</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>The copy for the next reader</span></li></ul></div></figure>

The Read API first asks the cache. If the paste is there, the answer goes back at once, and nobody else has any work. Only when the cache has no copy does the Read API ask a read replica for the row and the object store for the text. Then it puts the paste into the cache, so that the next person gets it quickly.

This works well here because a paste never changes after it has been saved. There is just one thing to watch. If a paste expires in ten minutes, its copy in the cache must not live longer than that.

What about the four saves in a second? One database can handle them easily, so you don't have to split it. If the service grew a hundred times larger, you could divide the rows between several databases by their link. That is called [sharding](/system-design-interactive/database/#sharding), and our notes on [consistent hashing](/system-design-interactive/database/consistent-hashing/) show how to do it well.

## What the interviewer may ask next

| The question | A good answer |
|---|---|
| Can somebody guess the links of other people? | Yes, if they know the address and the time that went into MD5. If pastes should be hard to find, create the link from secure random numbers, such as Java's `SecureRandom`. |
| Why don't you just count 1, 2, 3 and write the number in base 62? | That's possible, and two links would never be the same. But then anybody could open all the pastes one after another, and all the servers would need to share one counter. |
| What changes for Bit.ly? | You store a long address instead of a text, so you don't need the object store. The server answers with a redirect. If you want to count every visit, use a temporary redirect (302), because browsers may remember a permanent one (301) and not ask you again. |
| What if users want to choose their own link? | You try to save the row with their link. If it's taken, you tell them, and you don't try another one. |
| What if somebody saves thousands of pastes in a minute? | You limit how many pastes one address may create in a certain time, and you limit the size of a paste. |

## How to say it in an interview

You could open with something like this:

> "There are about 4 writes and 40 reads per second, so the size isn't the problem. I'd keep a small row for each paste in a SQL database and the text itself in an object store. For the link, I take seven characters in base 62, which gives 3.5 trillion combinations. Two pastes can still get the same link, so the primary key refuses duplicates and I try again. Reads check the end time, and a job deletes old pastes later. Once that works, I'd look for the first bottleneck. I expect it to be popular pastes, so I'd add a cache before anything else."

## Check yourself

Try to answer these in your own words before you open the answers.

1. Why do we store the text in an object store and not in the database?
2. How many links would be possible with only four characters? Would that be enough?
3. A link is already taken. Why isn't it enough to run the same method again with the same address and time?
4. The cleaning program runs once a night. Can a user still open a paste that expired in the afternoon?
5. Why do we count the visits from the log files, and not in the database?
6. Which would you add first, a cache or a second copy of the writing database, if one paste suddenly gets a million visits?

<details>
<summary>Show the answers</summary>

**Question 1:** The texts can be large, and we never search inside them. An object store keeps them cheaply, and the database stays small and fast.

**Question 2:** There would be 62 × 62 × 62 × 62 combinations, which is about 14.8 million. We need 10 million links each month, so they would run out in the second month.

**Question 3:** MD5 gives the same number for the same input, so we would get the same link again. Something has to change, and in our code it's the number of the attempt.

**Question 4:** No. The `read` method checks the time itself, so the paste looks deleted from the moment it expires.

**Question 5:** Counting in the database would add a write for every read. The numbers don't have to be up to date, so we can count the lines of the log later.

**Question 6:** You would add a cache. Almost all the visits are for the same paste, so they can be answered from memory. Another copy of the writing database wouldn't help, because nobody is writing more than before.

</details>
