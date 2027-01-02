// Practice pages: /<page>/practice/. kind "code" opens the Java editor, kind "draw" opens the whiteboard.
// The questions and answers come from the constraints on the original page.
export const problems={
'design-lru-cache':{kind:'code',title:'LRU cache',ask:'Design and write an LRU cache. It holds a fixed number of query results. When it is full, the one that has not been used for the longest time has to leave.',
 want:['<code>get(query)</code> returns the saved results, or <code>null</code> if there are none.','<code>set(query, results)</code> saves or updates the results.','Both should take the same short time, however big the cache is.'],
 questions:[['What are we caching?','We are caching the results of web queries.'],['Can we assume inputs are valid or do we have to validate them?',"Assume they're valid."],['Can we assume this fits memory?','Yes.']],
 steps:[[0,5,'Ask questions and repeat the task in your own words.'],[5,10,'Explain your idea and how fast it will be, before you write any code.'],[10,30,'Write the code, and say what you are doing.'],[30,38,'Run the tests and fix what fails.'],[38,45,'Answer the next questions.']],
 followups:['Two threads call <code>get</code> and <code>set</code> at the same time. What can go wrong?','How would you remove entries that are older than 5 minutes?','The cache no longer fits on one server. What now?'],
 files:{'LruCache.java':`public class LruCache<V> {

    public LruCache(int maxSize) {
        // Your code
    }

    public V get(String query) {
        // Your code
        return null;
    }

    public void set(String query, V results) {
        // Your code
    }
}
`,'Main.java':`import java.util.Objects;

// The tests. You can change them or add your own.
public class Main {

    public static void main(String[] args) {
        LruCache<String> cache = new LruCache<>(2);

        check("An empty cache returns null", cache.get("cats"), null);

        cache.set("cats", "10 results");
        cache.set("dogs", "20 results");
        check("A saved query is found", cache.get("cats"), "10 results");

        // "cats" was just used, so "dogs" has to leave
        cache.set("birds", "30 results");
        check("The least recently used query leaves", cache.get("dogs"), null);
        check("The query that was just used stays", cache.get("cats"), "10 results");

        cache.set("cats", "11 results");
        check("An existing query is updated", cache.get("cats"), "11 results");
        check("An update does not push anything out", cache.get("birds"), "30 results");

        // Now "cats" is the oldest one
        cache.set("fish", "40 results");
        check("The order changes with every get", cache.get("cats"), null);
    }

    static void check(String name, Object actual, Object expected) {
        if (Objects.equals(actual, expected)) {
            System.out.println("PASS  " + name);
        } else {
            System.out.println("FAIL  " + name + ": expected " + expected + ", but got " + actual);
        }
    }
}
`}},
'design-web-crawler':{kind:'draw',title:'Web crawler',ask:'Design a web crawler.',
 want:['You only get this one sentence, as in a real interview. Ask the questions below before you draw.','The <b>Library</b> beside the whiteboard has ready-made shapes, such as servers, databases and queues. Drag one onto the board.'],
 questions:[['What should the system do?','The service crawls a list of urls. A user inputs a search term and sees a list of relevant pages with titles and snippets.'],['How many links do we crawl?','1 billion links. Each one is refreshed about once per week, so 4 billion links are crawled each month.'],['How big is a page?','500 KB on average.'],['How many searches are there?','100 billion searches per month.'],['Do users have to log in?','No, support only anonymous users.'],['What can I leave out?','Search analytics, personalized search results and page rank.']],
 steps:[[0,8,'Ask questions, and calculate the rough numbers.'],[8,20,'Draw the main parts and the arrows between them.'],[20,35,'Go deeper into one or two parts.'],[35,40,'Find the weak points, and make the design bigger.'],[40,45,'Sum up your design, and ask your own questions.']],
 followups:['How do you avoid reading the same page twice?','Two pages link to each other. How do you avoid an endless loop?','How do you decide when to read a page again?','Searches become slow. What do you change first?']}
};
