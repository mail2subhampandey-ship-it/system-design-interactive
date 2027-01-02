```java
class Graph {

    List<String> shortestPath(Node source, Node dest) {
        if (source == null || dest == null) {
            return null;
        }
        if (source == dest) {
            return List.of(source.key);
        }
        Map<String, String> prevNodeKeys = findPrevNodeKeys(source, dest);
        if (prevNodeKeys == null) {
            return null;
        }
        List<String> pathIds = new ArrayList<>();
        pathIds.add(dest.key);
        String prevNodeKey = prevNodeKeys.get(dest.key);
        while (prevNodeKey != null) {
            pathIds.add(prevNodeKey);
            prevNodeKey = prevNodeKeys.get(prevNodeKey);
        }
        Collections.reverse(pathIds);
        return pathIds;
    }

    private Map<String, String> findPrevNodeKeys(Node source, Node dest) {
        Queue<Node> queue = new ArrayDeque<>();
        queue.add(source);
        Map<String, String> prevNodeKeys = new HashMap<>();
        prevNodeKeys.put(source.key, null);
        source.visitState = State.VISITED;
        while (!queue.isEmpty()) {
            Node node = queue.remove();
            if (node == dest) {
                return prevNodeKeys;
            }
            for (Node adjNode : node.adjNodes.values()) {
                if (adjNode.visitState == State.UNVISITED) {
                    queue.add(adjNode);
                    prevNodeKeys.put(adjNode.key, node.key);
                    adjNode.visitState = State.VISITED;
                }
            }
        }
        return null;
    }
}
```

```java
abstract class LookupService {
    private final Map<Long, PersonServer> lookup = initLookup();  // key: person_id, value: person_server

    abstract Map<Long, PersonServer> initLookup();

    PersonServer lookupPersonServer(long personId) {
        return lookup.get(personId);
    }
}
```

```java
class PersonServer {
    private final Map<Long, Person> people = new HashMap<>();  // key: person_id, value: person

    void addPerson(Person person) {
        // ...
    }

    List<Person> people(List<Long> ids) {
        List<Person> results = new ArrayList<>();
        for (Long id : ids) {
            if (people.containsKey(id)) {
                results.add(people.get(id));
            }
        }
        return results;
    }
}
```

```java
class Person {
    final long id;
    final String name;
    final List<Long> friendIds;

    Person(long id, String name, List<Long> friendIds) {
        this.id = id;
        this.name = name;
        this.friendIds = friendIds;
    }
}
```

```java
class UserGraphService {
    private final LookupService lookupService;

    UserGraphService(LookupService lookupService) {
        this.lookupService = lookupService;
    }

    Person person(long personId) {
        PersonServer personServer = lookupService.lookupPersonServer(personId);
        return personServer.people(List.of(personId)).get(0);
    }

    List<Long> shortestPath(Long sourceKey, Long destKey) {
        if (sourceKey == null || destKey == null) {
            return null;
        }
        if (sourceKey.equals(destKey)) {
            return List.of(sourceKey);
        }
        Map<Long, Long> prevNodeKeys = findPrevNodeKeys(sourceKey, destKey);
        if (prevNodeKeys == null) {
            return null;
        }
        // Iterate through the path_ids backwards, starting at dest_key
        List<Long> pathIds = new ArrayList<>();
        pathIds.add(destKey);
        Long prevNodeKey = prevNodeKeys.get(destKey);
        while (prevNodeKey != null) {
            pathIds.add(prevNodeKey);
            prevNodeKey = prevNodeKeys.get(prevNodeKey);
        }
        // Reverse the list since we iterated backwards
        Collections.reverse(pathIds);
        return pathIds;
    }

    private Map<Long, Long> findPrevNodeKeys(long sourceKey, long destKey) {
        // Use the id to get the Person
        Person source = person(sourceKey);
        // Update our bfs queue
        Queue<Person> queue = new ArrayDeque<>();
        queue.add(source);
        // prevNodeKeys keeps track of each hop from
        // the source_key to the dest_key
        Map<Long, Long> prevNodeKeys = new HashMap<>();
        prevNodeKeys.put(sourceKey, null);
        // We'll use visitedIds to keep track of which nodes we've
        // visited, which can be different from a typical bfs where
        // this can be stored in the node itself
        Set<Long> visitedIds = new HashSet<>();
        visitedIds.add(source.id);
        while (!queue.isEmpty()) {
            Person node = queue.remove();
            if (node.id == destKey) {
                return prevNodeKeys;
            }
            for (Long friendId : node.friendIds) {
                if (!visitedIds.contains(friendId)) {
                    Person friendNode = person(friendId);
                    queue.add(friendNode);
                    prevNodeKeys.put(friendId, node.id);
                    visitedIds.add(friendId);
                }
            }
        }
        return null;
    }
}
```
