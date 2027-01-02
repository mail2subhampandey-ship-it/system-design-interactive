---
title: "Design a hash map: explained"
prev: {"link":"/system-design-interactive/design-hash-map/","label":"Design a hash map"}
next: {"link":"/system-design-interactive/design-lru-cache/","label":"Design an LRU cache"}
---

You leave your coat at a theatre, and the attendant gives you a ticket with the number 24. After the show, you hand the ticket back. There are hundreds of coats in the room, but the attendant walks straight to the right place and returns with yours. How did they find it without looking at every coat?

If you can answer that, you can design a hash map. The Primer's page for this [exercise](/system-design-interactive/design-hash-map/) lists some assumptions and then shows the finished code. This page uses the same assumptions and the same design, but it builds the code one step at a time and explains why every part is there. The code here is in Java.

## What are we building?

A hash map stores **pairs**. Each pair has a key, which you use to find something, and a value, which is the thing you want to find. In our theatre, the key is the number on the ticket and the value is the coat.

We need only three operations.

| Operation | What it does | What it means in the theatre |
|---|---|---|
| `set(24, "grey coat")` | It stores a value under a key. If the key is already there, it replaces the old value. | The attendant hangs up your coat. |
| `get(24)` | It returns the value that is stored under the key. | The attendant brings your coat back. |
| `remove(24)` | It deletes the key together with its value. | You take your coat and go home. |

Storing pairs is easy. The hard part is that all three operations should stay **fast, even when there are a million pairs**.

## Ask these questions first

In an interview, don't start to write code immediately. The task "design a hash map" leaves many things open, and a few short questions will make your work much simpler. These are the questions and answers from the Primer, with the reason why each one matters.

| What you ask | The answer | Why it matters |
|---|---|---|
| Are the keys only integers? | Yes | We can do maths with the key directly. With text, we would first have to turn it into a number. |
| Can we use chaining when two keys want the same place? | Yes | This tells us how to solve the most important problem in the design. We will meet it in step 3. |
| Do we have to worry about load factors? | No | We don't have to make the map grow when it gets full. We look at this at the end anyway, because interviewers like to ask about it. |
| Do we have to check the input? | No, we can assume that it is valid. | We can leave out code that checks for strange values. |
| Does everything fit in memory? | Yes | We can use ordinary lists, and we don't need disks or other machines. |

## Step 1: Start with the simplest idea

The simplest way to store pairs is to put them all in one list. Imagine that the theatre has one long rail, and that every new coat is hung at the end of it.

<figure class="sketch"><div><svg class="diagram" data-original="hashmap-scan" viewBox="0 0 480 160" style="max-width:600px" role="group" aria-label="Four coats hang on one long rail: 10 red coat, 12 black coat, 7 blue jacket and 24 grey coat. Looking for ticket 24, the attendant checks 10, 12 and 7, which are wrong, before reaching 24."><defs><marker id="d-hashmap-scan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-hashmap-scan-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M60 50V99" marker-end="url(#d-hashmap-scan-blue)"/><path class="edge c-blue" data-ends="- -" d="M60 100C75 72 165 72 178 99" marker-end="url(#d-hashmap-scan-blue)"/><path class="edge c-blue" data-ends="- -" d="M180 100C195 72 285 72 298 99" marker-end="url(#d-hashmap-scan-blue)"/><path class="edge c-blue" data-ends="- -" d="M300 100C315 72 405 72 418 99" marker-end="url(#d-hashmap-scan-blue)"/><g class="box user" data-id="q"><rect x="10" y="12" width="100" height="36" rx="6"/><text x="60" y="35.6" font-size="16" text-anchor="middle"><tspan x="60">Ticket 24</tspan></text></g><g class="box cache" data-id="c0"><rect x="7" y="102" width="106" height="52" rx="6"/><text x="60" y="124.3" font-size="15" text-anchor="middle"><tspan x="60">10</tspan><tspan x="60" dy="18.0">red coat</tspan></text></g><g class="box cache" data-id="c1"><rect x="127" y="102" width="106" height="52" rx="6"/><text x="180" y="124.3" font-size="15" text-anchor="middle"><tspan x="180">12</tspan><tspan x="180" dy="18.0">black coat</tspan></text></g><g class="box cache" data-id="c2"><rect x="247" y="102" width="106" height="52" rx="6"/><text x="300" y="124.3" font-size="15" text-anchor="middle"><tspan x="300">7</tspan><tspan x="300" dy="18.0">blue jacket</tspan></text></g><g class="box new" data-id="c3"><rect x="367" y="102" width="106" height="52" rx="6"/><text x="420" y="124.3" font-size="15" text-anchor="middle"><tspan x="420">24</tspan><tspan x="420" dy="18.0">grey coat</tspan></text></g><text x="110" y="69.3" font-size="15" class="small"><tspan x="110">No</tspan></text><text x="232" y="69.3" font-size="15" class="small"><tspan x="232">No</tspan></text><text x="352" y="69.3" font-size="15" class="small"><tspan x="352">No</tspan></text><text x="436" y="91.3" font-size="15" class="small"><tspan x="436">Yes</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The ticket we are looking for</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A coat that had to be checked first</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The coat we wanted</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>The next place to look</span></li></ul></div></figure>

To find ticket 24, the attendant has to start at the beginning and read every number. In this picture, three coats are wrong before the fourth one is right.

With four coats, nobody would complain. With a million coats, the attendant would have to read about half a million tickets for an average guest. The work grows at the same speed as the number of coats, which is written as **O(n)**. We need a way to skip almost all of the coats.

## Step 2: Let the key tell you where to look

Now let's give the theatre five rails, numbered from 0 to 4. The attendant follows one rule. Divide the ticket number by 5, and **the remainder is the number of the rail**.

Ticket 24 divided by 5 is 4 with a remainder of 4, so that coat belongs on rail 4. Ticket 12 leaves a remainder of 2, so it belongs on rail 2. Ticket 10 leaves no remainder at all, so it belongs on rail 0.

<figure class="sketch"><div><svg class="diagram" data-original="hashmap-buckets" viewBox="0 0 480 228" style="max-width:600px" role="group" aria-label="Five buckets, numbered 0 to 4. Ticket 24 divided by 5 leaves 4, so it goes straight to bucket 4, which holds the grey coat. Bucket 0 holds 10 red coat, and bucket 2 holds 12 black coat. Buckets 1 and 3 are empty."><defs><marker id="d-hashmap-buckets" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-hashmap-buckets-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M58 136C70 180 85 202 117 202" marker-end="url(#d-hashmap-buckets-blue)"/><path class="edge" data-ends="- -" d="M213 26H228" marker-end="url(#d-hashmap-buckets)"/><path class="edge" data-ends="- -" d="M213 114H228" marker-end="url(#d-hashmap-buckets)"/><path class="edge c-blue" data-ends="- -" d="M213 202H228" marker-end="url(#d-hashmap-buckets-blue)"/><g class="box app" data-id="b0"><rect x="120" y="9" width="92" height="34" rx="6"/><text x="166" y="31.6" font-size="16" text-anchor="middle"><tspan x="166">Bucket 0</tspan></text></g><g class="box app" data-id="b1"><rect x="120" y="53" width="92" height="34" rx="6"/><text x="166" y="75.6" font-size="16" text-anchor="middle"><tspan x="166">Bucket 1</tspan></text></g><g class="box app" data-id="b2"><rect x="120" y="97" width="92" height="34" rx="6"/><text x="166" y="119.6" font-size="16" text-anchor="middle"><tspan x="166">Bucket 2</tspan></text></g><g class="box app" data-id="b3"><rect x="120" y="141" width="92" height="34" rx="6"/><text x="166" y="163.6" font-size="16" text-anchor="middle"><tspan x="166">Bucket 3</tspan></text></g><g class="box net" data-id="b4"><rect x="120" y="185" width="92" height="34" rx="6"/><text x="166" y="207.6" font-size="16" text-anchor="middle"><tspan x="166">Bucket 4</tspan></text></g><g class="box user" data-id="q"><rect x="8" y="94" width="64" height="40" rx="6"/><text x="40" y="120.7" font-size="19" text-anchor="middle"><tspan x="40">24</tspan></text></g><g class="box cache" data-id="i0"><rect x="231" y="10" width="122" height="32" rx="6"/><text x="292" y="31.3" font-size="15" text-anchor="middle"><tspan x="292">10: red coat</tspan></text></g><g class="box cache" data-id="i2"><rect x="231" y="98" width="122" height="32" rx="6"/><text x="292" y="119.3" font-size="15" text-anchor="middle"><tspan x="292">12: black coat</tspan></text></g><g class="box new" data-id="i4"><rect x="231" y="186" width="122" height="32" rx="6"/><text x="292" y="207.3" font-size="15" text-anchor="middle"><tspan x="292">24: grey coat</tspan></text></g><text x="4" y="221.3" font-size="15" class="small"><tspan x="4">24 ÷ 5 leaves 4</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The key we are looking for</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A bucket that we never have to open</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The bucket that the key points to</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A pair stored in another bucket</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The pair we wanted</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>The way to the value</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge" d="M1 9H27"/><path class="head" d="M24 4L33 9L24 14z"/></svg><span>What the bucket holds</span></li></ul></div></figure>

When you come back with ticket 24, the attendant does the same small sum again, gets 4 again, and walks straight to rail 4. This is the whole trick. **The key itself tells you where its value is**, so there is no need to search.

Programmers have names for these things. A rail is called a **bucket**, and the rule that turns a key into the number of a bucket is called a **hash function**. In Java, our hash function needs only one line.

```java
private int bucketFor(int key) {
    return Math.floorMod(key, buckets.size());
}
```

You may wonder why we don't simply write `key % buckets.size()`, as the Python version does. The reason is that the two languages treat negative numbers differently. In Java, `-3 % 5` is `-3`, and there is no bucket with that number. `Math.floorMod(-3, 5)` gives `2`, which is always a real bucket.

A good hash function needs two qualities. It must always give the same answer for the same key, because otherwise you would never find your coat again. It should also spread the keys evenly, because otherwise one rail would be full while the others are empty.

## Step 3: What if two keys want the same bucket?

A new guest arrives and gets ticket 7. When you divide 7 by 5, the remainder is 2. But the black coat with ticket 12 is already hanging on rail 2.

This is called a **collision**, and you can't avoid it. There are only five buckets but endless possible keys, so some of them will always have to share.

The solution is pleasantly simple. A rail can hold more than one coat, so a bucket can hold more than one pair. We make every bucket a small list and add the new pair to the end of it. This is called **chaining**.

<figure class="sketch"><div><svg class="diagram" data-original="hashmap-collision" viewBox="0 0 480 228" style="max-width:600px" role="group" aria-label="Ticket 7 divided by 5 leaves 2, so it goes to bucket 2, which already holds 12 black coat. The new pair, 7 blue jacket, is added after it in the same bucket."><defs><marker id="d-hashmap-collision" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-hashmap-collision-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M73 114H117" marker-end="url(#d-hashmap-collision-blue)"/><path class="edge" data-ends="- -" d="M213 26H228" marker-end="url(#d-hashmap-collision)"/><path class="edge" data-ends="- -" d="M213 114H220" marker-end="url(#d-hashmap-collision)"/><path class="edge" data-ends="- -" d="M346 114H352"/><path class="edge" data-ends="- -" d="M213 202H228" marker-end="url(#d-hashmap-collision)"/><g class="box app" data-id="b0"><rect x="120" y="9" width="92" height="34" rx="6"/><text x="166" y="31.6" font-size="16" text-anchor="middle"><tspan x="166">Bucket 0</tspan></text></g><g class="box app" data-id="b1"><rect x="120" y="53" width="92" height="34" rx="6"/><text x="166" y="75.6" font-size="16" text-anchor="middle"><tspan x="166">Bucket 1</tspan></text></g><g class="box net" data-id="b2"><rect x="120" y="97" width="92" height="34" rx="6"/><text x="166" y="119.6" font-size="16" text-anchor="middle"><tspan x="166">Bucket 2</tspan></text></g><g class="box app" data-id="b3"><rect x="120" y="141" width="92" height="34" rx="6"/><text x="166" y="163.6" font-size="16" text-anchor="middle"><tspan x="166">Bucket 3</tspan></text></g><g class="box app" data-id="b4"><rect x="120" y="185" width="92" height="34" rx="6"/><text x="166" y="207.6" font-size="16" text-anchor="middle"><tspan x="166">Bucket 4</tspan></text></g><g class="box user" data-id="q"><rect x="8" y="94" width="64" height="40" rx="6"/><text x="40" y="120.7" font-size="19" text-anchor="middle"><tspan x="40">7</tspan></text></g><g class="box cache" data-id="i0"><rect x="231" y="10" width="122" height="32" rx="6"/><text x="292" y="31.3" font-size="15" text-anchor="middle"><tspan x="292">10: red coat</tspan></text></g><g class="box cache" data-id="i2"><rect x="223" y="98" width="122" height="32" rx="6"/><text x="284" y="119.3" font-size="15" text-anchor="middle"><tspan x="284">12: black coat</tspan></text></g><g class="box new" data-id="n"><rect x="355" y="98" width="122" height="32" rx="6"/><text x="416" y="119.3" font-size="15" text-anchor="middle"><tspan x="416">7: blue jacket</tspan></text></g><g class="box cache" data-id="i4"><rect x="231" y="186" width="122" height="32" rx="6"/><text x="292" y="207.3" font-size="15" text-anchor="middle"><tspan x="292">24: grey coat</tspan></text></g><text x="8" y="158.3" font-size="15" class="small"><tspan x="8">7 ÷ 5</tspan><tspan x="8" dy="18.0">leaves 2</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The new key</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A bucket that nothing happens to</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The bucket that both keys want</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A pair that was already there</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The pair that is added</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>The hash function chooses the bucket</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge" d="M1 9H27"/><path class="head" d="M24 4L33 9L24 14z"/></svg><span>What the bucket holds</span></li></ul></div></figure>

This also explains why we have to store **the key together with the value**. There are now two coats on rail 2. If we had stored only the coats, we couldn't tell which of them belongs to ticket 7. So each pair becomes a small object that remembers both.

```java
private static class Item<V> {
    final int key;
    V value;

    Item(int key, V value) {
        this.key = key;
        this.value = value;
    }
}
```

The key is `final` because it must never change. If it did, the pair would be sitting in the wrong bucket. The value can change, because we want to be able to replace it. The `V` stands for whatever type of value you want to store, so the same map can hold coats, users or anything else.

The map itself is then a list of buckets, and each bucket is a list of items. We create all the buckets at the start, and they are all empty.

```java
private final List<List<Item<V>>> buckets = new ArrayList<>();

public HashTable(int size) {
    for (int i = 0; i < size; i++) {
        buckets.add(new ArrayList<>());
    }
}
```

## Step 4: Write the three operations

All three operations begin in the same way. They use the hash function to choose one bucket, and then they look only inside that bucket.

### Storing a value with set

There are two situations to think about here. The key may be new, or it may already be in the map.

```java
public void set(int key, V value) {
    List<Item<V>> bucket = buckets.get(bucketFor(key));
    for (Item<V> item : bucket) {
        if (item.key == key) {
            item.value = value;
            return;
        }
    }
    bucket.add(new Item<>(key, value));
}
```

The loop looks for the key first. If it finds the key, it replaces the value and stops. Only when the loop ends without finding anything do we know that the key is new, and then we add a new item.

Many people forget the loop and always add a new item. The map then holds two values for the same ticket, and the old one comes back at the worst possible moment.

### Finding a value with get

Let's follow `get(7)` in the picture.

<figure class="sketch"><div><svg class="diagram" data-original="hashmap-get" viewBox="0 0 480 228" style="max-width:600px" role="group" aria-label="get(7) goes to bucket 2. The first item there has key 12, which is not the one we want. The second item has key 7, so its value, the blue jacket, is returned."><defs><marker id="d-hashmap-get" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-hashmap-get-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M77 114H117" marker-end="url(#d-hashmap-get-blue)"/><path class="edge" data-ends="- -" d="M213 26H228" marker-end="url(#d-hashmap-get)"/><path class="edge c-blue" data-ends="- -" d="M213 114H220" marker-end="url(#d-hashmap-get-blue)"/><path class="edge c-blue" data-ends="- -" d="M284 97C296 74 400 74 414 95" marker-end="url(#d-hashmap-get-blue)"/><path class="edge" data-ends="- -" d="M213 202H228" marker-end="url(#d-hashmap-get)"/><g class="box app" data-id="b0"><rect x="120" y="9" width="92" height="34" rx="6"/><text x="166" y="31.6" font-size="16" text-anchor="middle"><tspan x="166">Bucket 0</tspan></text></g><g class="box app" data-id="b1"><rect x="120" y="53" width="92" height="34" rx="6"/><text x="166" y="75.6" font-size="16" text-anchor="middle"><tspan x="166">Bucket 1</tspan></text></g><g class="box net" data-id="b2"><rect x="120" y="97" width="92" height="34" rx="6"/><text x="166" y="119.6" font-size="16" text-anchor="middle"><tspan x="166">Bucket 2</tspan></text></g><g class="box app" data-id="b3"><rect x="120" y="141" width="92" height="34" rx="6"/><text x="166" y="163.6" font-size="16" text-anchor="middle"><tspan x="166">Bucket 3</tspan></text></g><g class="box app" data-id="b4"><rect x="120" y="185" width="92" height="34" rx="6"/><text x="166" y="207.6" font-size="16" text-anchor="middle"><tspan x="166">Bucket 4</tspan></text></g><g class="box user" data-id="q"><rect x="4" y="94" width="72" height="40" rx="6"/><text x="40" y="120.0" font-size="17" text-anchor="middle"><tspan x="40">get(7)</tspan></text></g><g class="box cache" data-id="i0"><rect x="231" y="10" width="122" height="32" rx="6"/><text x="292" y="31.3" font-size="15" text-anchor="middle"><tspan x="292">10: red coat</tspan></text></g><g class="box cache" data-id="i2"><rect x="223" y="98" width="122" height="32" rx="6"/><text x="284" y="119.3" font-size="15" text-anchor="middle"><tspan x="284">12: black coat</tspan></text></g><g class="box new" data-id="n"><rect x="355" y="98" width="122" height="32" rx="6"/><text x="416" y="119.3" font-size="15" text-anchor="middle"><tspan x="416">7: blue jacket</tspan></text></g><g class="box cache" data-id="i4"><rect x="231" y="186" width="122" height="32" rx="6"/><text x="292" y="207.3" font-size="15" text-anchor="middle"><tspan x="292">24: grey coat</tspan></text></g><text x="92" y="105.3" font-size="15" class="small"><tspan x="92">1</tspan></text><text x="252" y="149.3" font-size="15" class="small"><tspan x="252">2. Not 12</tspan></text><text x="386" y="149.3" font-size="15" class="small"><tspan x="386">3. Yes, 7</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>What we ask for</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A bucket that is never opened</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The bucket we look in</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A pair with a different key</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The pair that we return</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Each step of the search</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge" d="M1 9H27"/><path class="head" d="M24 4L33 9L24 14z"/></svg><span>What the bucket holds</span></li></ul></div></figure>

1. The hash function turns 7 into bucket 2. The other four buckets are never opened.
2. The first item in the bucket has key 12. This isn't the key we want, so we go on.
3. The second item has key 7, so we return its value, which is the blue jacket.

```java
public V get(int key) {
    for (Item<V> item : buckets.get(bucketFor(key))) {
        if (item.key == key) {
            return item.value;
        }
    }
    throw new NoSuchElementException("Key not found: " + key);
}
```

If the loop ends without finding the key, then the key isn't anywhere in the map. We don't need to look in the other buckets, because the hash function would never have put it there. The Primer's version raises an error in this case, and we do the same. Java's own `HashMap` returns `null` instead. Both choices are fine, but tell your interviewer which one you have chosen.

### Deleting a value with remove

The guest with ticket 12 goes home, so we call `remove(12)`.

<figure class="sketch"><div><svg class="diagram" data-original="hashmap-remove" viewBox="0 0 480 228" style="max-width:600px" role="group" aria-label="remove(12) goes to bucket 2 and removes 12 black coat. The pair 7 blue jacket stays in the same bucket, and the other buckets do not change."><defs><marker id="d-hashmap-remove" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-hashmap-remove-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M99 114H117" marker-end="url(#d-hashmap-remove-blue)"/><path class="edge" data-ends="- -" d="M213 26H228" marker-end="url(#d-hashmap-remove)"/><path class="edge c-blue" data-ends="- -" d="M213 114H220" marker-end="url(#d-hashmap-remove-blue)"/><path class="edge" data-ends="- -" d="M346 114H352"/><path class="edge" data-ends="- -" d="M213 202H228" marker-end="url(#d-hashmap-remove)"/><g class="box app" data-id="b0"><rect x="120" y="9" width="92" height="34" rx="6"/><text x="166" y="31.6" font-size="16" text-anchor="middle"><tspan x="166">Bucket 0</tspan></text></g><g class="box app" data-id="b1"><rect x="120" y="53" width="92" height="34" rx="6"/><text x="166" y="75.6" font-size="16" text-anchor="middle"><tspan x="166">Bucket 1</tspan></text></g><g class="box net" data-id="b2"><rect x="120" y="97" width="92" height="34" rx="6"/><text x="166" y="119.6" font-size="16" text-anchor="middle"><tspan x="166">Bucket 2</tspan></text></g><g class="box app" data-id="b3"><rect x="120" y="141" width="92" height="34" rx="6"/><text x="166" y="163.6" font-size="16" text-anchor="middle"><tspan x="166">Bucket 3</tspan></text></g><g class="box app" data-id="b4"><rect x="120" y="185" width="92" height="34" rx="6"/><text x="166" y="207.6" font-size="16" text-anchor="middle"><tspan x="166">Bucket 4</tspan></text></g><g class="box user" data-id="q"><rect x="2" y="94" width="96" height="40" rx="6"/><text x="50" y="119.3" font-size="15" text-anchor="middle"><tspan x="50">remove(12)</tspan></text></g><g class="box cache" data-id="i0"><rect x="231" y="10" width="122" height="32" rx="6"/><text x="292" y="31.3" font-size="15" text-anchor="middle"><tspan x="292">10: red coat</tspan></text></g><g class="box gone" data-id="i2"><rect x="223" y="98" width="122" height="32" rx="6"/><text x="284" y="119.3" font-size="15" text-anchor="middle"><tspan x="284">12: black coat</tspan></text></g><g class="box cache" data-id="n"><rect x="355" y="98" width="122" height="32" rx="6"/><text x="416" y="119.3" font-size="15" text-anchor="middle"><tspan x="416">7: blue jacket</tspan></text></g><g class="box cache" data-id="i4"><rect x="231" y="186" width="122" height="32" rx="6"/><text x="292" y="207.3" font-size="15" text-anchor="middle"><tspan x="292">24: grey coat</tspan></text></g><text x="252" y="149.3" font-size="15" class="small"><tspan x="252">Removed</tspan></text><text x="396" y="149.3" font-size="15" class="small"><tspan x="396">Stays</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>What we ask for</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A bucket that is never opened</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The bucket we look in</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The pair that is removed</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A pair that stays where it is</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>The way to the pair</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge" d="M1 9H27"/><path class="head" d="M24 4L33 9L24 14z"/></svg><span>What the bucket holds</span></li></ul></div></figure>

The hash function takes us to bucket 2 once more, and there we delete only the item with key 12. The blue jacket with ticket 7 stays in the same bucket, and nothing else in the map changes.

```java
public void remove(int key) {
    List<Item<V>> bucket = buckets.get(bucketFor(key));
    if (!bucket.removeIf(item -> item.key == key)) {
        throw new NoSuchElementException("Key not found: " + key);
    }
}
```

`removeIf` deletes every item that matches, and it tells us whether it found one. We use it because deleting from a list while you are looping over it is a common source of mistakes in Java.

## The complete solution

Here are all the pieces together. You have already seen every line of it, so nothing here should be a surprise.

```java
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;

public class HashTable<V> {

    private static class Item<V> {
        final int key;
        V value;

        Item(int key, V value) {
            this.key = key;
            this.value = value;
        }
    }

    private final List<List<Item<V>>> buckets = new ArrayList<>();

    public HashTable(int size) {
        for (int i = 0; i < size; i++) {
            buckets.add(new ArrayList<>());
        }
    }

    private int bucketFor(int key) {
        return Math.floorMod(key, buckets.size());
    }

    public void set(int key, V value) {
        List<Item<V>> bucket = buckets.get(bucketFor(key));
        for (Item<V> item : bucket) {
            if (item.key == key) {
                item.value = value;
                return;
            }
        }
        bucket.add(new Item<>(key, value));
    }

    public V get(int key) {
        for (Item<V> item : buckets.get(bucketFor(key))) {
            if (item.key == key) {
                return item.value;
            }
        }
        throw new NoSuchElementException("Key not found: " + key);
    }

    public void remove(int key) {
        List<Item<V>> bucket = buckets.get(bucketFor(key));
        if (!bucket.removeIf(item -> item.key == key)) {
            throw new NoSuchElementException("Key not found: " + key);
        }
    }
}
```

You can try it with the coats from this page.

```java
HashTable<String> coats = new HashTable<>(5);
coats.set(10, "red coat");
coats.set(24, "grey coat");
coats.set(12, "black coat");
coats.set(7, "blue jacket");          // shares bucket 2 with ticket 12

System.out.println(coats.get(7));     // blue jacket
coats.set(7, "blue jacket and hat");  // replaces the old value
System.out.println(coats.get(7));     // blue jacket and hat
coats.remove(12);
System.out.println(coats.get(7));     // still blue jacket and hat
```

## How fast is it?

Choosing the bucket takes the same time no matter how many pairs there are. The only work that can grow is reading through the bucket, so the speed depends on **how many items share one bucket**.

We tested this by storing 10,000 random keys and then looking up every one of them. The table shows how many items the code had to check on average before it found the right one.

| Number of buckets | Items checked for each lookup |
|---|---|
| 1, which is the same as one long list | About 5,000 |
| 100 | About 51 |
| 1,000 | About 6 |
| 10,000 | About 1.5 |

With as many buckets as items, a lookup checks only one or two items. This is why people say that a hash map works in **O(1)**, which means that the time stays about the same as the map grows.

You should also know the worst case, because interviewers often ask about it. If every key lands in the same bucket, the hash map turns back into one long list, and each lookup is O(n) again.

The map needs **O(n)** memory for the items, plus a little for each bucket, even when that bucket is empty.

## What happens when the map gets full?

Our assumptions say that we don't have to solve this, but it's the most common follow-up question, so it's good to have an answer ready.

Suppose that we keep our five buckets and store a million pairs. Every bucket would then hold about 200,000 of them, and the map would be slow again. To notice this early, we can watch the **load factor**, which is the number of items divided by the number of buckets.

When the load factor gets too high, we create more buckets and put every item in its new place.

<figure class="sketch"><div><svg class="diagram" data-original="hashmap-resize" viewBox="0 0 480 400" style="max-width:600px" role="group" aria-label="With 5 buckets, bucket 2 holds both 12 and 7. After growing to 10 buckets, 7 is removed from bucket 2 and added to bucket 7. Keys 10, 12 and 24 stay in buckets 0, 2 and 4."><defs><marker id="d-hashmap-resize" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-hashmap-resize-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-green" data-ends="- -" d="M178 134C185 230 190 298 261 298" marker-end="url(#d-hashmap-resize-green)"/><g class="box app" data-id="a0"><rect x="23" y="31" width="44" height="30" rx="6"/><text x="45" y="51.6" font-size="16" text-anchor="middle"><tspan x="45">0</tspan></text></g><g class="box app" data-id="a1"><rect x="23" y="67" width="44" height="30" rx="6"/><text x="45" y="87.6" font-size="16" text-anchor="middle"><tspan x="45">1</tspan></text></g><g class="box app" data-id="a2"><rect x="23" y="103" width="44" height="30" rx="6"/><text x="45" y="123.6" font-size="16" text-anchor="middle"><tspan x="45">2</tspan></text></g><g class="box app" data-id="a3"><rect x="23" y="139" width="44" height="30" rx="6"/><text x="45" y="159.6" font-size="16" text-anchor="middle"><tspan x="45">3</tspan></text></g><g class="box app" data-id="a4"><rect x="23" y="175" width="44" height="30" rx="6"/><text x="45" y="195.6" font-size="16" text-anchor="middle"><tspan x="45">4</tspan></text></g><g class="box app" data-id="c0"><rect x="263" y="31" width="44" height="30" rx="6"/><text x="285" y="51.6" font-size="16" text-anchor="middle"><tspan x="285">0</tspan></text></g><g class="box app" data-id="c1"><rect x="263" y="67" width="44" height="30" rx="6"/><text x="285" y="87.6" font-size="16" text-anchor="middle"><tspan x="285">1</tspan></text></g><g class="box app" data-id="c2"><rect x="263" y="103" width="44" height="30" rx="6"/><text x="285" y="123.6" font-size="16" text-anchor="middle"><tspan x="285">2</tspan></text></g><g class="box app" data-id="c3"><rect x="263" y="139" width="44" height="30" rx="6"/><text x="285" y="159.6" font-size="16" text-anchor="middle"><tspan x="285">3</tspan></text></g><g class="box app" data-id="c4"><rect x="263" y="175" width="44" height="30" rx="6"/><text x="285" y="195.6" font-size="16" text-anchor="middle"><tspan x="285">4</tspan></text></g><g class="box new" data-id="c5"><rect x="263" y="211" width="44" height="30" rx="6"/><text x="285" y="231.6" font-size="16" text-anchor="middle"><tspan x="285">5</tspan></text></g><g class="box new" data-id="c6"><rect x="263" y="247" width="44" height="30" rx="6"/><text x="285" y="267.6" font-size="16" text-anchor="middle"><tspan x="285">6</tspan></text></g><g class="box new" data-id="c7"><rect x="263" y="283" width="44" height="30" rx="6"/><text x="285" y="303.6" font-size="16" text-anchor="middle"><tspan x="285">7</tspan></text></g><g class="box new" data-id="c8"><rect x="263" y="319" width="44" height="30" rx="6"/><text x="285" y="339.6" font-size="16" text-anchor="middle"><tspan x="285">8</tspan></text></g><g class="box new" data-id="c9"><rect x="263" y="355" width="44" height="30" rx="6"/><text x="285" y="375.6" font-size="16" text-anchor="middle"><tspan x="285">9</tspan></text></g><g class="box cache" data-id="k0"><rect x="75" y="32" width="62" height="28" rx="6"/><text x="106" y="51.3" font-size="15" text-anchor="middle"><tspan x="106">10</tspan></text></g><g class="box cache" data-id="k2"><rect x="75" y="104" width="62" height="28" rx="6"/><text x="106" y="123.3" font-size="15" text-anchor="middle"><tspan x="106">12</tspan></text></g><g class="box gone" data-id="k7"><rect x="145" y="104" width="62" height="28" rx="6"/><text x="176" y="123.3" font-size="15" text-anchor="middle"><tspan x="176">7</tspan></text></g><g class="box cache" data-id="k4"><rect x="75" y="176" width="62" height="28" rx="6"/><text x="106" y="195.3" font-size="15" text-anchor="middle"><tspan x="106">24</tspan></text></g><g class="box cache" data-id="m0"><rect x="315" y="32" width="62" height="28" rx="6"/><text x="346" y="51.3" font-size="15" text-anchor="middle"><tspan x="346">10</tspan></text></g><g class="box cache" data-id="m2"><rect x="315" y="104" width="62" height="28" rx="6"/><text x="346" y="123.3" font-size="15" text-anchor="middle"><tspan x="346">12</tspan></text></g><g class="box cache" data-id="m4"><rect x="315" y="176" width="62" height="28" rx="6"/><text x="346" y="195.3" font-size="15" text-anchor="middle"><tspan x="346">24</tspan></text></g><g class="box new" data-id="m7"><rect x="315" y="284" width="62" height="28" rx="6"/><text x="346" y="303.3" font-size="15" text-anchor="middle"><tspan x="346">7</tspan></text></g><text x="22" y="23.3" font-size="15" class="small"><tspan x="22">5 buckets</tspan></text><text x="262" y="23.3" font-size="15" class="small"><tspan x="262">10 buckets</tspan></text><text x="390" y="286.3" font-size="15" class="small"><tspan x="390">7 ÷ 10</tspan><tspan x="390" dy="18.0">leaves 7</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A bucket that was already there</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A key that stays in the same bucket</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The key that is removed from bucket 2</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The new buckets, and the key that is added to one of them</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Key 7 moves</span></li></ul></div></figure>

The items have to move because the hash function now divides by 10 and not by 5. Ticket 7 used to be in bucket 2, but 7 divided by 10 leaves 7, so it moves to bucket 7. It no longer has to share with ticket 12. Ticket 10 still belongs in bucket 0, ticket 12 still belongs in bucket 2, and ticket 24 still belongs in bucket 4.

Moving everything is slow, but it happens rarely. If you double the number of buckets each time, the cost is spread over so many calls of `set` that each one is still O(1) on average. Java's own `HashMap` works like this. It starts with 16 buckets and doubles them when the map is more than 75% full.

## Where you meet this idea again

The same idea appears in large systems, where the buckets are whole servers. To [split a database](/system-design-interactive/database/#sharding) between four servers, you can hash the key and use the remainder to choose one of them.

Resizing then becomes a serious problem. Moving items between two lists in memory takes a moment, but moving them between servers can take hours. Our notes on [consistent hashing](/system-design-interactive/database/consistent-hashing/) show how big systems avoid moving almost everything.

## How to say it in an interview

Explain your idea before you write the code, so that the interviewer can follow you. You could say something like this:

> "I'll keep an array of buckets and use the key modulo the number of buckets to choose one. Two keys can land in the same bucket, so each bucket is a small list of key and value pairs. Set, get and remove all go to one bucket and look only there. That's O(1) on average and O(n) in the worst case. If the map had to grow, I'd double the buckets when the load factor passes about 0.75."

## Check yourself

Try to answer these in your own words before you open the answers.

1. You have 5 buckets. Which bucket does ticket 33 belong to?
2. Why does each item store its key, and not only its value?
3. What goes wrong if `set` always adds a new item without looking for the key first?
4. All your keys are 5, 10, 15, 20 and so on, and you have 5 buckets. What happens?
5. How would you change the design if the keys were names and not numbers?
6. Two threads call `set` on this map at the same moment. Is that safe?

<details>
<summary>Show the answers</summary>

**Question 1:** It belongs to bucket 3, because 33 divided by 5 is 6 with a remainder of 3.

**Question 2:** Several items can share one bucket, and the key is the only way to tell them apart.

**Question 3:** The same key is stored twice. `get` returns the old value, because it finds that one first.

**Question 4:** Every key can be divided by 5, so all of them land in bucket 0. The map becomes one long list. A number of buckets that has nothing in common with the pattern in your keys, such as a prime number like 7, would spread them out.

**Question 5:** You would only have to change how the key becomes a number. In Java, you can call `hashCode()` on the name and then use `Math.floorMod` as before. You would also compare the keys with `equals()` and not with `==`.

**Question 6:** No, it isn't. Both threads could change the same list at the same time, and an item could be lost. In Java, you would use `ConcurrentHashMap`, or you would put a lock around the operations.

</details>
