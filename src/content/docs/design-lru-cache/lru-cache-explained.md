---
title: "Design an LRU cache: explained"
prev: {"link":"/system-design-interactive/design-lru-cache/","label":"Design an LRU cache"}
next: {"link":"/system-design-interactive/design-call-center/","label":"Design a call center"}
---

You are studying in a library, and your desk has room for only three books. Every other book is on a shelf at the far end of the building. Your desk is full, and now you need a fourth book. Which of the three do you take back?

Most people would take back the one they haven't opened for the longest time. If you would do the same, you already know how an LRU cache works. LRU stands for **least recently used**.

The Primer's page for this [exercise](/system-design-interactive/design-lru-cache/) gives a short list of assumptions and an outline of the code, and it leaves three of the methods empty for you to fill in. This page uses the same assumptions and the same design, but it builds the whole solution one step at a time, in Java, and explains why every part is there.

## What are we building?

A cache keeps the answers to questions that were asked before, so that we don't have to work them out again. In this exercise, the questions are web searches. Somebody searches for "cats", we do the slow work once, and we keep the results in case somebody searches for "cats" again.

Memory is limited, so the cache may hold only a certain number of answers. It needs two operations.

| Operation | What it does | What it means at your desk |
|---|---|---|
| `get("cats")` | It returns the saved results, or `null` if there are none. The search for "cats" also becomes the most recently used one. | You open a book that is already on your desk. |
| `set("cats", results)` | It saves the results as the most recently used ones. If the cache is full, it first removes the answer that hasn't been used for the longest time. | You bring a new book to your desk and take an old one back. |

Both operations should stay fast, even when the cache holds a million answers. A cache that is slow would defeat its own purpose.

## Ask these questions first

These are the questions and answers from the Primer, with the reason why each one matters.

| What you ask | The answer | Why it matters |
|---|---|---|
| What are we caching? | The results of web queries | The key is the text of the search, and the value is its results. |
| Do we have to check the input? | No, we can assume that it is valid. | We can leave out code that checks for strange values, such as an empty search. |
| Does everything fit in memory? | Yes | We can keep everything in one program, and we don't need disks or other machines. |

There is one more question that is worth asking, which is **what should happen when the cache is full**. The name of the exercise already gives you the answer, but saying it out loud shows that you have understood the problem.

## Step 1: Start with a hash map

We have to find an answer by its key, and a [hash map](/system-design-interactive/design-hash-map/hash-map-explained/) does exactly that. If we put every search and its results into a map, then `get` is fast no matter how many answers we have.

The trouble starts when the cache is full. We now have to remove the answer that was used least recently, but the map can't tell us which one that is. It knows **what** we have saved, but it knows nothing about **when** we last used it.

You could save the time of the last use next to each answer. To find the oldest one, though, you would have to look at every answer in the cache. With a million answers, that means a million checks each time you add something new.

## Step 2: Keep the answers in order

Let's go back to your desk and arrange the books in a row. Whenever you use a book, you put it back at the left end of the row. The books that you use often stay near the left, and the ones that you ignore slowly drift to the right. The book at the right end is always the one that you haven't touched for the longest time.

We can do the same with our answers. The next picture shows a cache that holds three searches, and somebody now searches for "cats".

<figure class="sketch"><div><svg class="diagram" data-original="lru-read" viewBox="0 0 480 226" style="max-width:600px" role="group" aria-label="Before get("cats"), the order from newest to oldest is birds, dogs, cats. Cats is removed from the last place and added at the front, so the order becomes cats, birds, dogs."><defs><marker id="d-lru-read" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-lru-read-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-green" data-ends="- -" d="M394 90C394 130 86 115 86 156" marker-end="url(#d-lru-read-green)"/><g class="box cache" data-id="a"><rect x="26" y="44" width="120" height="44" rx="6"/><text x="86" y="72.7" font-size="19" text-anchor="middle"><tspan x="86">birds</tspan></text></g><g class="box cache" data-id="b"><rect x="180" y="44" width="120" height="44" rx="6"/><text x="240" y="72.7" font-size="19" text-anchor="middle"><tspan x="240">dogs</tspan></text></g><g class="box gone" data-id="c"><rect x="334" y="44" width="120" height="44" rx="6"/><text x="394" y="72.7" font-size="19" text-anchor="middle"><tspan x="394">cats</tspan></text></g><g class="box new" data-id="d"><rect x="26" y="160" width="120" height="44" rx="6"/><text x="86" y="188.7" font-size="19" text-anchor="middle"><tspan x="86">cats</tspan></text></g><g class="box cache" data-id="e"><rect x="180" y="160" width="120" height="44" rx="6"/><text x="240" y="188.7" font-size="19" text-anchor="middle"><tspan x="240">birds</tspan></text></g><g class="box cache" data-id="f"><rect x="334" y="160" width="120" height="44" rx="6"/><text x="394" y="188.7" font-size="19" text-anchor="middle"><tspan x="394">dogs</tspan></text></g><text x="26" y="17.3" font-size="15" class="small"><tspan x="26">Before get("cats")</tspan></text><text x="62" y="35.3" font-size="15" class="small"><tspan x="62">Newest</tspan></text><text x="372" y="35.3" font-size="15" class="small"><tspan x="372">Oldest</tspan></text><text x="26" y="151.3" font-size="15" class="small"><tspan x="26">After</tspan></text><text x="358" y="221.3" font-size="15" class="small"><tspan x="358">Oldest now</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>An answer that keeps its order</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The place that "cats" leaves</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The place that "cats" moves to</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>"cats" has just been used, so it moves to the front</span></li></ul></div></figure>

The answer for "cats" was the oldest one, so it would have been the next to go. Because somebody has just used it, it moves to the front, and now "dogs" is the oldest.

The next search is for "fish", which isn't in the cache yet. The cache is full, so one answer has to leave.

<figure class="sketch"><div><svg class="diagram" data-original="lru-evict" viewBox="0 0 480 226" style="max-width:600px" role="group" aria-label="The cache is full with cats, birds and dogs, from newest to oldest. To save fish, dogs is removed from the end. Fish is added at the front, so the order becomes fish, cats, birds."><defs><marker id="d-lru-evict" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><g class="box cache" data-id="a"><rect x="26" y="44" width="120" height="44" rx="6"/><text x="86" y="72.7" font-size="19" text-anchor="middle"><tspan x="86">cats</tspan></text></g><g class="box cache" data-id="b"><rect x="180" y="44" width="120" height="44" rx="6"/><text x="240" y="72.7" font-size="19" text-anchor="middle"><tspan x="240">birds</tspan></text></g><g class="box gone" data-id="c"><rect x="334" y="44" width="120" height="44" rx="6"/><text x="394" y="72.7" font-size="19" text-anchor="middle"><tspan x="394">dogs</tspan></text></g><g class="box new" data-id="d"><rect x="26" y="160" width="120" height="44" rx="6"/><text x="86" y="188.7" font-size="19" text-anchor="middle"><tspan x="86">fish</tspan></text></g><g class="box cache" data-id="e"><rect x="180" y="160" width="120" height="44" rx="6"/><text x="240" y="188.7" font-size="19" text-anchor="middle"><tspan x="240">cats</tspan></text></g><g class="box cache" data-id="f"><rect x="334" y="160" width="120" height="44" rx="6"/><text x="394" y="188.7" font-size="19" text-anchor="middle"><tspan x="394">birds</tspan></text></g><text x="26" y="17.3" font-size="15" class="small"><tspan x="26">Before set("fish")</tspan></text><text x="62" y="35.3" font-size="15" class="small"><tspan x="62">Newest</tspan></text><text x="372" y="35.3" font-size="15" class="small"><tspan x="372">Oldest</tspan></text><text x="366" y="107.3" font-size="15" class="small"><tspan x="366">Removed</tspan></text><text x="26" y="151.3" font-size="15" class="small"><tspan x="26">After</tspan></text><text x="358" y="221.3" font-size="15" class="small"><tspan x="358">Oldest now</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>An answer that stays in the cache</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The oldest answer, which is removed</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The new answer, which is added at the front</span></li></ul></div></figure>

There is no need to search for the oldest answer, because **it's always the last one in the row**. We remove "dogs" from the end and add "fish" at the front.

## Step 3: Choose a list that can move things quickly

We now know that we need a row, but what should we build it with? Your first idea may be an `ArrayList`, but it has a problem. Its items sit next to each other in memory, like people on a bench. When somebody from the far end wants to sit at the front, everybody in between has to move up by one place. With a million answers, a single `get` could move a million items.

A **linked list** works differently. Each item, which we call a **node**, can be anywhere in memory. It only remembers who stands before it and who stands after it, like people who are holding hands in a line. When one person leaves the line, only the two neighbours have to join hands, and nobody else has to move.

The one thing that a linked list does badly is searching. To find "cats", you would have to start at one end and ask every node for its name. But we already have something that is very good at finding things, and it's the hash map from step 1. So we use **both of them together**.

<figure class="sketch"><div><svg class="diagram" data-original="lru-both" viewBox="0 0 480 214" style="max-width:600px" role="group" aria-label="A map holds the keys cats, birds and dogs. Each key points to its node in a list. The list starts with a Start bookend, then cats, birds and dogs, and finishes with an End bookend. Neighbours point to each other in both directions."><defs><marker id="d-lru-both" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-lru-both-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><rect class="group" x="86" y="22" width="308" height="56" rx="8"/><path class="edge c-blue" data-ends="m1 a" d="M135 67V131" marker-end="url(#d-lru-both-blue)"/><path class="edge c-blue" data-ends="m2 b" d="M240 67V131" marker-end="url(#d-lru-both-blue)"/><path class="edge c-blue" data-ends="m3 c" d="M345 67V131" marker-end="url(#d-lru-both-blue)"/><path class="edge" data-ends="- -" d="M65 156H95" marker-start="url(#d-lru-both)" marker-end="url(#d-lru-both)"/><path class="edge" data-ends="- -" d="M175 156H200" marker-start="url(#d-lru-both)" marker-end="url(#d-lru-both)"/><path class="edge" data-ends="- -" d="M280 156H305" marker-start="url(#d-lru-both)" marker-end="url(#d-lru-both)"/><path class="edge" data-ends="- -" d="M385 156H415" marker-start="url(#d-lru-both)" marker-end="url(#d-lru-both)"/><g class="box net" data-id="m1"><rect x="98" y="34" width="74" height="32" rx="6"/><text x="135" y="55.6" font-size="16" text-anchor="middle"><tspan x="135">cats</tspan></text></g><g class="box net" data-id="m2"><rect x="203" y="34" width="74" height="32" rx="6"/><text x="240" y="55.6" font-size="16" text-anchor="middle"><tspan x="240">birds</tspan></text></g><g class="box net" data-id="m3"><rect x="308" y="34" width="74" height="32" rx="6"/><text x="345" y="55.6" font-size="16" text-anchor="middle"><tspan x="345">dogs</tspan></text></g><g class="box db2" data-id="s"><rect x="6" y="134" width="56" height="44" rx="6"/><text x="34" y="161.6" font-size="16" text-anchor="middle"><tspan x="34">Start</tspan></text></g><g class="box cache" data-id="a"><rect x="98" y="134" width="74" height="44" rx="6"/><text x="135" y="161.9" font-size="17" text-anchor="middle"><tspan x="135">cats</tspan></text></g><g class="box cache" data-id="b"><rect x="203" y="134" width="74" height="44" rx="6"/><text x="240" y="161.9" font-size="17" text-anchor="middle"><tspan x="240">birds</tspan></text></g><g class="box cache" data-id="c"><rect x="308" y="134" width="74" height="44" rx="6"/><text x="345" y="161.9" font-size="17" text-anchor="middle"><tspan x="345">dogs</tspan></text></g><g class="box db2" data-id="e"><rect x="418" y="134" width="56" height="44" rx="6"/><text x="446" y="161.6" font-size="16" text-anchor="middle"><tspan x="446">End</tspan></text></g><text x="20" y="55.3" font-size="15" class="small"><tspan x="20">The map</tspan></text><text x="108" y="197.3" font-size="15" class="small"><tspan x="108">Newest</tspan></text><text x="322" y="197.3" font-size="15" class="small"><tspan x="322">Oldest</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A key in the map</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A node in the list, which holds the results</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db2"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A bookend, which holds no answer</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>The map points straight to the node</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge" d="M1 9H27"/><path class="head" d="M24 4L33 9L24 14z"/><path class="head" d="M10 4L1 9L10 14z"/></svg><span>Neighbours know each other</span></li></ul></div></figure>

The map at the top finds the node for a search in one step. The list at the bottom keeps the nodes in order, from the newest to the oldest. Each of them does the job that the other one is bad at, and this is the key idea of the whole exercise.

The grey boxes called Start and End don't hold any answers. They work like bookends, and you will see in step 4 why they make the code simpler.

### What a node has to remember

In Java, a node is a small object with four fields.

```java
private static class Node<V> {
    final String query;
    V results;
    Node<V> prev;
    Node<V> next;

    Node(String query, V results) {
        this.query = query;
        this.results = results;
    }
}
```

It's clear why a node needs the results, and `prev` and `next` are its two neighbours. But why does it store the `query` as well, when the map already has it?

The reason is the moment when we remove the oldest answer. We find it at the end of the list, but we also have to delete it from the map, and the map can only delete something if we give it the key. The node must therefore know its own key. Many people forget this in an interview. In fact, the Primer's outline reads `tail.query` but never saves a query in the node, so you would have to add it there too.

### The bookends

The list begins with only the two bookends, and they are holding hands with each other.

```java
private final int maxSize;
private final Map<String, Node<V>> lookup = new HashMap<>();
private final Node<V> start = new Node<>(null, null);
private final Node<V> end = new Node<>(null, null);

public LruCache(int maxSize) {
    this.maxSize = maxSize;
    start.next = end;
    end.prev = start;
}
```

## Step 4: Write the two small list operations

The Primer needs three list operations, which are moving a node to the front, adding a node to the front, and removing the last node. We can build all of them from just two small ones. The first takes a node out of the line, and the second puts a node at the front.

### Taking a node out

Suppose that we want to take "birds" out of the line, and that it stands between "cats" and "dogs".

<figure class="sketch"><div><svg class="diagram" data-original="lru-unlink" viewBox="0 0 480 150" style="max-width:600px" role="group" aria-label="Cats, birds and dogs stand in a line. Birds is taken out. The links between cats and birds and between birds and dogs are removed, and a new link joins cats and dogs."><defs><marker id="d-lru-unlink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-lru-unlink-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker><marker id="d-lru-unlink-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-red" data-ends="- -" d="M139 112H177" marker-start="url(#d-lru-unlink-red)" marker-end="url(#d-lru-unlink-red)"/><path class="edge c-red" data-ends="- -" d="M303 112H341" marker-start="url(#d-lru-unlink-red)" marker-end="url(#d-lru-unlink-red)"/><path class="edge c-green" data-ends="- -" d="M76 85C110 20 370 20 404 85" marker-start="url(#d-lru-unlink-green)" marker-end="url(#d-lru-unlink-green)"/><g class="box cache" data-id="a"><rect x="16" y="88" width="120" height="48" rx="6"/><text x="76" y="118.7" font-size="19" text-anchor="middle"><tspan x="76">cats</tspan></text></g><g class="box gone" data-id="b"><rect x="180" y="88" width="120" height="48" rx="6"/><text x="240" y="118.7" font-size="19" text-anchor="middle"><tspan x="240">birds</tspan></text></g><g class="box cache" data-id="c"><rect x="344" y="88" width="120" height="48" rx="6"/><text x="404" y="118.7" font-size="19" text-anchor="middle"><tspan x="404">dogs</tspan></text></g><text x="208" y="23.3" font-size="15" class="small"><tspan x="208">New link</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A node that stays in the list</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The node that is taken out</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/><path class="head c-red" d="M10 4L1 9L10 14z"/></svg><span>A link that is removed</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/><path class="head c-green" d="M10 4L1 9L10 14z"/></svg><span>The link that is added</span></li></ul></div></figure>

The two neighbours let go of "birds" and join hands with each other. In code, that needs only two lines.

```java
private void unlink(Node<V> node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
}
```

Read the first line slowly, because it looks harder than it is. `node.prev` is "cats". Its `next` used to be "birds", and now it becomes `node.next`, which is "dogs". The second line does the same thing in the other direction.

This is also the reason why every node remembers **both** neighbours. If "birds" only knew who comes next, it couldn't tell "cats" about the change. We would have to walk through the line from the start to find the node before it.

### Putting a node at the front

To add "fish" at the front, we put it between the Start bookend and the node that is first at the moment.

<figure class="sketch"><div><svg class="diagram" data-original="lru-add" viewBox="0 0 480 172" style="max-width:600px" role="group" aria-label="Start and cats were neighbours. Fish is added between them. The link between Start and cats is removed, and new links join Start with fish and fish with cats."><defs><marker id="d-lru-add" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-lru-add-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker><marker id="d-lru-add-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-red" data-ends="- -" d="M134 40H341" marker-start="url(#d-lru-add-red)" marker-end="url(#d-lru-add-red)"/><path class="edge c-green" data-ends="- -" d="M84 67C90 120 130 140 177 140" marker-start="url(#d-lru-add-green)" marker-end="url(#d-lru-add-green)"/><path class="edge c-green" data-ends="- -" d="M396 67C390 120 350 140 303 140" marker-start="url(#d-lru-add-green)" marker-end="url(#d-lru-add-green)"/><g class="box db2" data-id="s"><rect x="21" y="16" width="110" height="48" rx="6"/><text x="76" y="46.6" font-size="19" text-anchor="middle"><tspan x="76">Start</tspan></text></g><g class="box cache" data-id="c"><rect x="344" y="16" width="120" height="48" rx="6"/><text x="404" y="46.6" font-size="19" text-anchor="middle"><tspan x="404">cats</tspan></text></g><g class="box new" data-id="f"><rect x="180" y="116" width="120" height="48" rx="6"/><text x="240" y="146.7" font-size="19" text-anchor="middle"><tspan x="240">fish</tspan></text></g><text x="210" y="27.3" font-size="15" class="small"><tspan x="210">Old link</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db2"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The Start bookend</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The node that was first until now</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The node that is added at the front</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/><path class="head c-red" d="M10 4L1 9L10 14z"/></svg><span>The link that is removed</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/><path class="head c-green" d="M10 4L1 9L10 14z"/></svg><span>A link that is added</span></li></ul></div></figure>

```java
private void addToFront(Node<V> node) {
    node.prev = start;
    node.next = start.next;
    start.next.prev = node;
    start.next = node;
}
```

The order of these lines matters. We have to use `start.next` to reach the old first node before we change it in the last line. If you changed it first, you would lose the way to the rest of the list.

Now you can see what the bookends are good for. Without them, the first node would have nobody before it and the last node would have nobody after it, so both methods would need extra `if` statements for those cases. With the bookends, **every real node always has two neighbours**, and the same lines work everywhere, even when the cache is empty.

## Step 5: Write get and set

The hard part is done, and the two public operations are now short.

### Reading an answer with get

```java
public V get(String query) {
    Node<V> node = lookup.get(query);
    if (node == null) {
        return null;
    }
    unlink(node);
    addToFront(node);
    return node.results;
}
```

The map finds the node. If there isn't one, we return `null`, and the caller knows that it has to do the slow work. If there is one, we take it out of the line and put it at the front, because it has just been used.

It's easy to forget that **reading changes the order**. If `get` only returned the results, the cache would throw away the oldest answer to arrive, even if people were asking for it every second.

### Saving an answer with set

There are two situations here, because the search may already be in the cache, or it may be new.

```java
public void set(String query, V results) {
    Node<V> node = lookup.get(query);
    if (node != null) {
        node.results = results;
        unlink(node);
        addToFront(node);
        return;
    }
    if (lookup.size() == maxSize) {
        Node<V> oldest = end.prev;
        unlink(oldest);
        lookup.remove(oldest.query);
    }
    Node<V> added = new Node<>(query, results);
    addToFront(added);
    lookup.put(query, added);
}
```

1. If the search is already there, we replace its results and move it to the front. Nothing has to leave, because the number of answers stays the same.
2. If the search is new and the cache is full, we first remove the oldest answer. It's the node just before the End bookend. We have to remove it from the list **and** from the map, because otherwise the map would keep growing forever.
3. Then we create a new node, put it at the front of the list, and save it in the map.

## The complete solution

Here are all the pieces together. You have already seen every part of it.

```java
import java.util.HashMap;
import java.util.Map;

public class LruCache<V> {

    private static class Node<V> {
        final String query;
        V results;
        Node<V> prev;
        Node<V> next;

        Node(String query, V results) {
            this.query = query;
            this.results = results;
        }
    }

    private final int maxSize;
    private final Map<String, Node<V>> lookup = new HashMap<>();
    private final Node<V> start = new Node<>(null, null);
    private final Node<V> end = new Node<>(null, null);

    public LruCache(int maxSize) {
        this.maxSize = maxSize;
        start.next = end;
        end.prev = start;
    }

    public V get(String query) {
        Node<V> node = lookup.get(query);
        if (node == null) {
            return null;
        }
        unlink(node);
        addToFront(node);
        return node.results;
    }

    public void set(String query, V results) {
        Node<V> node = lookup.get(query);
        if (node != null) {
            node.results = results;
            unlink(node);
            addToFront(node);
            return;
        }
        if (lookup.size() == maxSize) {
            Node<V> oldest = end.prev;
            unlink(oldest);
            lookup.remove(oldest.query);
        }
        Node<V> added = new Node<>(query, results);
        addToFront(added);
        lookup.put(query, added);
    }

    private void unlink(Node<V> node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
    }

    private void addToFront(Node<V> node) {
        node.prev = start;
        node.next = start.next;
        start.next.prev = node;
        start.next = node;
    }
}
```

You can try it with the searches from this page.

```java
LruCache<String> cache = new LruCache<>(3);
cache.set("cats", "results for cats");
cache.set("dogs", "results for dogs");
cache.set("birds", "results for birds");   // the cache is now full

System.out.println(cache.get("cats"));     // results for cats
cache.set("fish", "results for fish");     // removes dogs, the oldest one
System.out.println(cache.get("dogs"));     // null
System.out.println(cache.get("cats"));     // results for cats
```

## How fast is it?

Look at the code again, and you will notice that **there isn't a single loop in it**. The map finds the node in one step on average, and then we change a few links between neighbours. It makes no difference whether the cache holds ten answers or ten million, so both `get` and `set` are **O(1)**.

This table compares it with the other ideas we had on the way.

| Design | Finding an answer | Updating the order after a read | Finding the oldest answer |
|---|---|---|---|
| A map that also saves the time of the last use | O(1) | O(1) | O(n), because we have to check every answer |
| Only an `ArrayList` in order | O(n), because we have to search | O(n), because other items have to move | O(1) |
| Only a linked list | O(n), because we have to search | O(1) | O(1) |
| **A map and a linked list together** | **O(1)** | **O(1)** | **O(1)** |

The price we pay is memory. Every answer needs an entry in the map and two extra links in its node. The total is O(n), where n is the largest number of answers that the cache may hold.

## Java already has one

In a real project, you don't have to write this yourself. Java's `LinkedHashMap` is also a hash map joined with a linked list, and it can work as an LRU cache in a few lines.

```java
Map<String, String> cache = new LinkedHashMap<>(16, 0.75f, true) {
    @Override
    protected boolean removeEldestEntry(Map.Entry<String, String> eldest) {
        return size() > 3;
    }
};
```

The `true` tells the map to keep its entries in the order in which they were last used. After each new entry, Java calls `removeEldestEntry` and asks whether the oldest one should go. In an interview, it's good to mention this class, but the interviewer will usually still want to see you build it by hand.

## Where LRU goes wrong

LRU is a good rule, but it is only a guess. It assumes that something you used recently will soon be needed again, and sometimes that isn't true.

Imagine that a program reads a million old records once, for a yearly report. Each of them enters the cache as "just used" and pushes out an answer that people really need. When the report is finished, the cache is full of things that nobody will ask for again.

Another rule, called **LFU** or least frequently used, counts how often each answer is used and not only when. It handles this case better, but it's more work to build, and it can hold on for too long to something that was popular last week.

## Where you meet this idea again

The Primer uses an LRU cache in its larger exercise about [caching the results of a search engine](/system-design-interactive/design-query-cache/), where the cache is spread over many servers. The guide's page on [caches](/system-design-interactive/cache/) mentions LRU as well, as a way to keep the popular data in memory and let go of the rest.

Redis can also remove the least recently used keys when its memory is full. It doesn't keep an exact order of all keys, because that would cost too much memory. Instead, it looks at a few random keys and removes the oldest of those, which is good enough in practice.

## How to say it in an interview

Explain why you need two structures before you write any code. You could say something like this:

> "I need to find an entry by its key and also know which entry is the oldest. A hash map gives me the first, and a doubly linked list gives me the second. The map points straight to the nodes of the list. On every get or set, I move the node to the front. When the cache is full, I remove the node at the end, and I delete it from the map as well. Everything is O(1)."

## Check yourself

Try to answer these in your own words before you open the answers.

1. A cache has room for 2 answers. You call `set("a")`, `set("b")`, `get("a")` and `set("c")`, in this order. Which answers are in the cache at the end?
2. Why isn't a hash map enough on its own?
3. Why does each node store its query, when the map already has it?
4. Why does each node remember the node before it, and not only the one after it?
5. What goes wrong if `get` returns the results but doesn't move the node?
6. Two threads only call `get` on this cache, and nobody calls `set`. Is that safe?

<details>
<summary>Show the answers</summary>

**Question 1:** The cache holds "c" and "a". Reading "a" made it newer than "b", so "b" was the oldest when "c" arrived.

**Question 2:** A hash map finds answers quickly, but it doesn't know in which order they were used. You would have to check all of them to find the oldest.

**Question 3:** When we remove the oldest node from the list, we also have to delete it from the map, and for that we need its key.

**Question 4:** When a node leaves the line, its two neighbours have to be joined. Without `prev`, we would have to walk through the list to find the node before it.

**Question 5:** The order would only show when answers were added. A very popular answer could then be removed just because it was added first. This rule is called FIFO, which means "first in, first out".

**Question 6:** No, it isn't, and this surprises many people. `get` also changes the list, because it moves the node to the front. Two threads that do this at the same moment can break the links, so you need a lock even for reading.

</details>
