# Design a hash map: explained

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/design-hash-map/hash-map-explained/
Our own notes, based on the work linked below.

You leave your coat at a theatre, and the attendant gives you a ticket with the number 24. After the show, you hand the ticket back. There are hundreds of coats in the room, but the attendant walks straight to the right place and returns with yours. How did they find it without looking at every coat?

If you can answer that, you can design a hash map. The Primer's page for this [exercise](https://mail2subhampandey-ship-it.github.io/system-design-interactive/design-hash-map/) lists some assumptions and then shows the finished code. This page uses the same assumptions and the same design, but it builds the code one step at a time and explains why every part is there. The code here is in Java.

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

*Diagram: Four coats hang on one long rail: 10 red coat, 12 black coat, 7 blue jacket and 24 grey coat. Looking for ticket 24, the attendant checks 10, 12 and 7, which are wrong, before reaching 24.*

To find ticket 24, the attendant has to start at the beginning and read every number. In this picture, three coats are wrong before the fourth one is right.

With four coats, nobody would complain. With a million coats, the attendant would have to read about half a million tickets for an average guest. The work grows at the same speed as the number of coats, which is written as **O(n)**. We need a way to skip almost all of the coats.

## Step 2: Let the key tell you where to look

Now let's give the theatre five rails, numbered from 0 to 4. The attendant follows one rule. Divide the ticket number by 5, and **the remainder is the number of the rail**.

Ticket 24 divided by 5 is 4 with a remainder of 4, so that coat belongs on rail 4. Ticket 12 leaves a remainder of 2, so it belongs on rail 2. Ticket 10 leaves no remainder at all, so it belongs on rail 0.

*Diagram: Five buckets, numbered 0 to 4. Ticket 24 divided by 5 leaves 4, so it goes straight to bucket 4, which holds the grey coat. Bucket 0 holds 10 red coat, and bucket 2 holds 12 black coat. Buckets 1 and 3 are empty.*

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

*Diagram: Ticket 7 divided by 5 leaves 2, so it goes to bucket 2, which already holds 12 black coat. The new pair, 7 blue jacket, is added after it in the same bucket.*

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

*Diagram: get(7) goes to bucket 2. The first item there has key 12, which is not the one we want. The second item has key 7, so its value, the blue jacket, is returned.*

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

*Diagram: remove(12) goes to bucket 2 and removes 12 black coat. The pair 7 blue jacket stays in the same bucket, and the other buckets do not change.*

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

*Diagram: With 5 buckets, bucket 2 holds both 12 and 7. After growing to 10 buckets, 7 is removed from bucket 2 and added to bucket 7. Keys 10, 12 and 24 stay in buckets 0, 2 and 4.*

The items have to move because the hash function now divides by 10 and not by 5. Ticket 7 used to be in bucket 2, but 7 divided by 10 leaves 7, so it moves to bucket 7. It no longer has to share with ticket 12. Ticket 10 still belongs in bucket 0, ticket 12 still belongs in bucket 2, and ticket 24 still belongs in bucket 4.

Moving everything is slow, but it happens rarely. If you double the number of buckets each time, the cost is spread over so many calls of `set` that each one is still O(1) on average. Java's own `HashMap` works like this. It starts with 16 buckets and doubles them when the map is more than 75% full.

## Where you meet this idea again

The same idea appears in large systems, where the buckets are whole servers. To [split a database](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/#sharding) between four servers, you can hash the key and use the remainder to choose one of them.

Resizing then becomes a serious problem. Moving items between two lists in memory takes a moment, but moving them between servers can take hours. Our notes on [consistent hashing](https://mail2subhampandey-ship-it.github.io/system-design-interactive/database/consistent-hashing/) show how big systems avoid moving almost everything.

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
