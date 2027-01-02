```java
abstract class PagesDataStore {
    protected final Database db;
    // ...

    PagesDataStore(Database db) {
        this.db = db;
    }

    /** Add the given link to `links_to_crawl`. */
    abstract void addLinkToCrawl(String url);

    /** Remove the given link from `links_to_crawl`. */
    abstract void removeLinkToCrawl(String url);

    /** Reduce the priority of a link in `links_to_crawl` to avoid cycles. */
    abstract void reducePriorityLinkToCrawl(String url);

    /** Return the highest priority link in `links_to_crawl`. */
    abstract Page extractMaxPriorityPage();

    /** Add the given link to `crawled_links`. */
    abstract void insertCrawledLink(String url, String signature);

    /** Determine if we've already crawled a page matching the given signature */
    abstract boolean crawledSimilar(String signature);
}
```

```java
class Page {
    final String url;
    final String contents;
    final List<String> childUrls;
    String signature;

    Page(String url, String contents, List<String> childUrls, String signature) {
        this.url = url;
        this.contents = contents;
        this.childUrls = childUrls;
        this.signature = signature;
    }
}
```

```java
abstract class Crawler {
    private final PagesDataStore dataStore;
    private final Queue<Page> reverseIndexQueue;
    private final Queue<Page> docIndexQueue;

    Crawler(PagesDataStore dataStore, Queue<Page> reverseIndexQueue, Queue<Page> docIndexQueue) {
        this.dataStore = dataStore;
        this.reverseIndexQueue = reverseIndexQueue;
        this.docIndexQueue = docIndexQueue;
    }

    /** Create signature based on url and contents. */
    abstract String createSignature(Page page);

    void crawlPage(Page page) {
        for (String url : page.childUrls) {
            dataStore.addLinkToCrawl(url);
        }
        page.signature = createSignature(page);
        dataStore.removeLinkToCrawl(page.url);
        dataStore.insertCrawledLink(page.url, page.signature);
    }

    void crawl() {
        while (true) {
            Page page = dataStore.extractMaxPriorityPage();
            if (page == null) {
                break;
            }
            if (dataStore.crawledSimilar(page.signature)) {
                dataStore.reducePriorityLinkToCrawl(page.url);
            } else {
                crawlPage(page);
            }
        }
    }
}
```

```java
// emit(key, value) does what yield does in the Python version
class RemoveDuplicateUrls extends MapReduceJob {

    void mapper(String line) {
        emit(line, 1);
    }

    void reducer(String key, List<Integer> values) {
        int total = values.stream().mapToInt(Integer::intValue).sum();
        if (total == 1) {
            emit(key, total);
        }
    }
}
```
