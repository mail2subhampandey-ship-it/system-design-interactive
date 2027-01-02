```java
abstract class QueryApi {
    private final Cache memoryCache;
    private final ReverseIndexService reverseIndexService;

    QueryApi(Cache memoryCache, ReverseIndexService reverseIndexService) {
        this.memoryCache = memoryCache;
        this.reverseIndexService = reverseIndexService;
    }

    /**
     * Remove markup, break text into terms, deal with typos,
     * normalize capitalization, convert to use boolean operations.
     */
    abstract String parseQuery(String query);

    String processQuery(String query) {
        query = parseQuery(query);
        String results = memoryCache.get(query);
        if (results == null) {
            results = reverseIndexService.processSearch(query);
            memoryCache.set(results, query);
        }
        return results;
    }
}
```

```java
class Node {
    final String query;
    String results;

    Node(String query, String results) {
        this.query = query;
        this.results = results;
    }
}
```

```java
class LinkedList {
    Node head;
    Node tail;

    void moveToFront(Node node) {
        // ...
    }

    void appendToFront(Node node) {
        // ...
    }

    void removeFromTail() {
        // ...
    }
}
```

```java
class Cache {
    private final int maxSize;
    private int size = 0;
    private final Map<String, Node> lookup = new HashMap<>();  // key: query, value: node
    private final LinkedList linkedList = new LinkedList();

    Cache(int maxSize) {
        this.maxSize = maxSize;
    }

    /**
     * Get the stored query result from the cache.
     *
     * Accessing a node updates its position to the front of the LRU list.
     */
    String get(String query) {
        Node node = lookup.get(query);
        if (node == null) {
            return null;
        }
        linkedList.moveToFront(node);
        return node.results;
    }

    /**
     * Set the result for the given query key in the cache.
     *
     * When updating an entry, updates its position to the front of the LRU list.
     * If the entry is new and the cache is at capacity, removes the oldest entry
     * before the new entry is added.
     */
    void set(String results, String query) {
        Node node = lookup.get(query);
        if (node != null) {
            // Key exists in cache, update the value
            node.results = results;
            linkedList.moveToFront(node);
        } else {
            // Key does not exist in cache
            if (size == maxSize) {
                // Remove the oldest entry from the linked list and lookup
                lookup.remove(linkedList.tail.query);
                linkedList.removeFromTail();
            } else {
                size++;
            }
            // Add the new key and value
            Node newNode = new Node(query, results);
            linkedList.appendToFront(newNode);
            lookup.put(query, newNode);
        }
    }
}
```
