# Search

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/search/
Our own notes, based on the work linked below.

It's Sunday, and Ben has tomatoes and old bread at home. He opens a website with ten million recipes and types "tomato soup". Before he has put his phone on the table, the ten best recipes are there.

How is this possible? The website can't read ten million recipes in a moment. And how does it know that Ben wants a *soup*, and not a salad in which somebody once mentioned soup?

The answer is that it doesn't read the recipes when Ben asks. It has read all of them **before**, and made a list of where each word is. This list is called a **search index**.

## Where it is used

- **Shops and recipes:** you type a few words and expect the best result at the top.
- **Your own files and messages:** Dropbox and Slack search only in the things that you are allowed to see.
- **Code:** GitHub lets people search in millions of projects.

## Why not simply read everything?

You could look into every recipe and check if it contains "tomato" and "soup". A normal database does exactly this if you ask for a word in the middle of a text. For a thousand recipes, that's fine.

For a large website it's hopeless. GitHub calculated it for its code: 2,048 processor cores would work for 96 seconds to answer **one single question**, and everybody else would have to wait in a line.

## The main idea: an index like in a book

If you want to find "tomato" in a thick cookbook, you don't read the book. You open the last pages, where all the words are in order: "tomato: 1, 3, 4".

A search index works in the same way. For each word, it saves the recipes that contain it. Experts call it an **inverted index**, because it turns things around. Normally you have a recipe and see its words. Here you have a word and see its recipes.

*Diagram: The question “tomato soup” is divided into two words. The index has the list 1, 3, 4 for tomato and the list 1, 4 for soup. Recipes 1 and 4 are in both lists.*

For "tomato soup", the program takes two short lists: 1, 3 and 4 for "tomato", and 1 and 4 for "soup". Then it keeps only the numbers that are in both lists. It hasn't opened a single recipe.

### Preparing the words

People don't write words the way the recipes do. So before a word goes into the index, the program makes it simple:

- "Tomato" and "TOMATO" become "tomato".
- "Tomatoes" also becomes "tomato", because Ben wants to find both. This is called **stemming**.

The important rule is to do the same with Ben's question. If the recipes are prepared one way and the questions another way, they never meet.

What is right depends on what people search for. GitHub doesn't use stemming, because in code every letter and every dot matters. Instead, it saves small pieces of three or more letters, so that people can also find a part of a word.

## Which result comes first?

Ben gets 40,000 recipes with "tomato" and "soup". He will look at five of them. So the order is as important as the search itself.

The simplest way is to give points:

- **How often is the word there?** A recipe with "tomato" five times is probably about tomatoes.
- **How rare is the word?** Almost every recipe contains "salt", so it says very little. "Saffron" says a lot.

A well-known formula for this is called **BM25**. It also notices if a text is long, because a long text contains more of every word.

Then you can add what you know about the person and the page. In Slack, a message from somebody you often talk to is more interesting than one from a stranger. After Slack used this information, people clicked on a result in 9% more of these searches. Dropbox found that new files are often what people are looking for.

Most large systems do this in two steps. The first step quickly finds a few hundred good candidates. The second step looks at them carefully and puts them in the best order.

## When one computer isn't enough

An index for ten million recipes may fit on one computer. GitHub's index for 45 million projects needs 25 terabytes. So you divide the recipes between several computers, and each one has a small index for its part.

Now nobody knows where the best tomato soup is. So the program asks all of them at the same time. Each computer returns its ten best recipes, and the program puts them together and keeps the ten best of all. This is called **scatter gather**: you scatter the question, and you gather the answers.

*Diagram: The program sends the question to three computers at the same time. Each computer sends back its ten best recipes, and the program keeps the ten best of all.*

Why does each computer have to send ten? Because all ten of the best recipes could be on the same computer.

This has a weak point: the answer is only as fast as the slowest computer. So you set a limit, for example half a second, and show what you have by then. And each part is saved on more than one computer, so you can ask another one if the first is broken.

If everybody searches only in their own things, there is a better way. Dropbox keeps the files of one folder together, so a search goes only to the places with the folders of this person.

## New recipes

Ben writes his own recipe and saves it. When can people find it?

The real recipe is in the [database](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/), and the index is a second copy. After saving, a message goes into a [stream](https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/event-streaming/), and a small program adds the recipe to the index. So it takes a moment until the recipe appears, often a few seconds. Most people don't mind.

Two things can go wrong here:

- **The message gets lost.** Then the recipe exists, but nobody can find it. The [Outbox pattern](https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/outbox/) prevents this.
- **The index has mistakes.** So you should always be able to build it again from the database. Dropbox does this every three days, and adds the newest changes in between.

Never use the index as the only place for your data.

## Show only what people may see

In a company, a search for "salary" can be dangerous. It must not show a file that the person isn't allowed to open, not even its title.

So the permission belongs in the search from the beginning: "Find *salary* in the folders that Anna may open." GitHub and Dropbox check this twice, once in the search and once again before they show the results.

## The same idea in Java

This small index finds the recipes that contain all the words, and puts the best ones first.

```java
import java.util.*;

class SearchIndex {
    // word -> (page -> how often the word is on this page)
    private final Map<String, Map<Integer, Integer>> index = new HashMap<>();
    private final Set<Integer> pages = new HashSet<>();

    /** Adds a new page to the index. */
    void add(int page, String text) {
        pages.add(page);
        for (String word : words(text)) {
            index.computeIfAbsent(word, w -> new HashMap<>())
                 .merge(page, 1, Integer::sum);
        }
    }

    /** Finds the pages with all the words, the best ones first. */
    List<Integer> search(String question, int limit) {
        Map<Integer, Double> points = null;
        for (String word : new LinkedHashSet<>(words(question))) {
            Map<Integer, Integer> found = index.getOrDefault(word, Map.of());
            // A rare word gives more points than a common one.
            double rare = Math.log(1 + pages.size() / (1.0 + found.size()));
            Map<Integer, Double> next = new HashMap<>();
            for (var entry : found.entrySet()) {
                int page = entry.getKey();
                if (points == null || points.containsKey(page)) {
                    double before = points == null ? 0 : points.get(page);
                    next.put(page, before + entry.getValue() * rare);
                }
            }
            points = next;
        }
        if (points == null) return List.of();
        return points.entrySet().stream()
                .sorted(Comparator
                        .comparing((Map.Entry<Integer, Double> e) -> -e.getValue())
                        .thenComparing(Map.Entry::getKey))
                .limit(limit)
                .map(Map.Entry::getKey)
                .toList();
    }

    private static List<String> words(String text) {
        String[] parts = text.toLowerCase(Locale.ROOT).split("[^\\p{L}\\p{N}]+");
        return Arrays.stream(parts)
                .filter(word -> !word.isEmpty())
                .toList();
    }
}
```

We tested it with 200,000 texts of 50 words each, and searched for two words.

| | Time for one search |
|---|---|
| Read every text | 45 to 72 milliseconds |
| Use the index | 0.4 to 1 millisecond |

Both found exactly the same texts. But it took about five seconds to build the index first. That's the deal: you do the work once, and every search is fast.

This example is for understanding the idea. It doesn't know that "tomatoes" and "tomato" belong together, and it forgets everything when the program stops. For real work, use one of the tools below.

## Disadvantage(s): a search index

- The index needs a lot of space, sometimes as much as the texts themselves.
- It's a second copy, so it's always a little behind the database, and it can have mistakes.
- A good order is never finished. You have to look at what people click on, and improve it again and again.
- A search system is one more thing that you have to run and repair.

So start small. PostgreSQL has its own text search, and for many websites it's enough. Add a separate search system when it becomes too slow, or when people can't find what they want.

## In an interview

The interviewer may ask, "Design the search for a website with millions of recipes." You could answer like this:

> "Reading every recipe for each question is too slow, so I build an inverted index before: for each word, a list of the recipes that contain it. I prepare the words of the recipes and of the question in the same way. For two words, I take both lists and keep the recipes that are in both. Then I give points: how often a word is there, and how rare it is. If the index is too big for one computer, I divide the recipes between several. I ask all of them at the same time, each one returns its ten best, and I put them together. New recipes come through a stream, so they appear after a few seconds. The database stays the real source, and I can always build the index again. Popular questions go into the cache."

If the interviewer asks what is most difficult, talk about the order of the results. Finding them is the easy part.

## Build it yourself

These are the official pages for putting the ideas into practice.

| What you want to do | Where to look |
|---|---|
| Search in PostgreSQL, without a new system | [PostgreSQL: full text search](https://github.com/postgres/postgres/blob/master/doc/src/sgml/textsearch.sgml) |
| Use a search library in Java | [Apache Lucene](https://github.com/apache/lucene) |
| Run a search system on several computers | [OpenSearch](https://github.com/opensearch-project/OpenSearch) or [Elasticsearch](https://github.com/elastic/elasticsearch) |

## Source(s) and further reading

All of these are free to read, and you don't need to log in.

- [The technology behind GitHub's new code search](https://github.blog/engineering/architecture-optimization/the-technology-behind-githubs-new-code-search/) by GitHub. Start with this one, because it explains the index with a small example.
- [Architecture of Nautilus, the new Dropbox search engine](https://dropbox.tech/machine-learning/architecture-of-nautilus-the-new-dropbox-search-engine) by Dropbox, about new files, permissions and the order of the results
- [Search at Slack](https://slack.engineering/search-at-slack/) by Slack, about finding the right message
