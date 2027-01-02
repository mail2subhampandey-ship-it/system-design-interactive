// Practice pages: /<page>/practice/. kind "code" opens the Java editor, kind "draw" opens the whiteboard.
// The questions, answers and numbers come from the constraints on the original page. The questions they may ask next are ours.
const WANT=['You only get this one sentence, as in a real interview. Ask the questions below before you draw.','The <b>Library</b> beside the whiteboard has ready-made shapes, such as servers, databases and queues. Drag one onto the board.'];
const STEPS=[[0,8,'Ask questions, and calculate the rough numbers.'],[8,20,'Draw the main parts and the arrows between them.'],[20,35,'Go deeper into one or two parts.'],[35,40,'Find the weak points, and make the design bigger.'],[40,45,'Sum up your design, and ask your own questions.']];
const draw=(title,ask,questions,numbers,followups,steps=STEPS)=>({kind:'draw',title,ask,want:WANT,questions,numbers,followups,steps});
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
'design-web-crawler':draw('Web crawler','Design a web crawler.',
 [['What should the system do?','The service crawls a list of urls. A user inputs a search term and sees a list of relevant pages with titles and snippets.'],['How many links do we crawl?','1 billion links. Each one is refreshed about once per week, so 4 billion links are crawled each month.'],['How big is a page?','500 KB on average.'],['How many searches are there?','100 billion searches per month.'],['Do users have to log in?','No, support only anonymous users.'],['What can I leave out?','Search analytics, personalized search results and page rank.']],
 ['2 PB of stored page content per month','1,600 write requests per second','40,000 search requests per second'],
 ['How do you avoid reading the same page twice?','Two pages link to each other. How do you avoid an endless loop?','How do you decide when to read a page again?','Searches become slow. What do you change first?']),
'design-pastebin':draw('Pastebin','Design Pastebin.com, where people share a piece of text with a short link.',
 [['What should the system do?','A user enters a block of text and gets a randomly generated link. Anybody who enters the link sees the text. The service also counts the visits per month.'],['Do pastes expire?','By default, they do not expire. A user can optionally set a timed expiration, and the service deletes expired pastes.'],['How many users and pastes are there?','10 million users, 10 million paste writes per month and 100 million paste reads per month.'],['What can a paste contain?','Text only, with 1 KB of content per paste.'],['Do the visit numbers have to be exact right now?','No, page view analytics do not need to be realtime.'],['What can I leave out?','Accounts, login, editing a paste, setting its visibility and choosing your own short link.']],
 ['12.7 GB of new paste content per month','360 million shortlinks in 3 years','4 paste writes per second on average','40 read requests per second on average'],
 ['How do you make the short link, and what happens if two links are the same?','Where do you keep the text, and where do you keep the link?','How do you delete expired pastes without slowing down the database?','One paste becomes very popular. What happens?']),
'design-twitter':draw('Twitter timeline and search','Design the Twitter timeline and search.',
 [['What should the system do?','A user posts a tweet, and the service pushes it to the followers. A user views their own timeline and the home timeline, which shows the people they follow. A user searches keywords.'],['How many users are active?','100 million active users.'],['How many tweets are there?','500 million tweets per day, or 15 billion per month. Each tweet goes to 10 followers on average.'],['How much do people read and search?','250 billion read requests and 10 billion searches per month.'],['What has to be fast?','Posting a tweet, viewing the timeline and searching. Sending a tweet to all followers should be fast too, unless you have millions of followers.'],['What can I leave out?','The Twitter Firehose and other streams, visibility settings and analytics.']],
 ['150 TB of new tweet content per month','100 thousand read requests per second','6,000 tweets per second','60 thousand tweets delivered on fanout per second','4,000 search requests per second'],
 ['A user with millions of followers posts a tweet. What happens in your design?','Do you build the home timeline when the tweet is posted or when it is read? Why?','How many tweets do you keep in the cache for each user?','Somebody comes back after two months. Where does the timeline come from?']),
'design-mint':draw('Mint.com','Design Mint.com, where people see all their bank accounts and spending in one place.',
 [['What should the system do?','A user connects to a financial account. The service extracts the transactions, puts them into categories and analyzes the monthly spending. It also recommends a budget.'],['How often do we update the transactions?','Daily, but only for users who were active in the past 30 days.'],['Can a user change a category?','Yes, a user can change it by hand.'],['How many users and transactions are there?','10 million users, 30 million financial accounts and 5 billion transactions per month.'],['Do people read or write more?','It is write-heavy, with 10 writes for every read. Users make transactions daily, but few visit the site daily.'],['How fast must a budget warning arrive?','Budget notifications do not need to be instant.']],
 ['250 GB of new transaction content per month','9 TB of new transaction content in 3 years','2,000 transactions per second on average','200 read requests per second on average'],
 ['Reading the transactions from a bank takes a long time. How do you keep the website fast?','How do you find the right category for a shop?','How do you calculate the monthly spending without reading every transaction again?','How do you protect the bank details?']),
'design-social-graph':draw('Social network','Design the data structures for a social network.',
 [['What should the system do?','A user searches for someone and sees the shortest path to the searched person.'],['How many users are there?','100 million users, with 50 friends per user on average.'],['How many searches are there?','1 billion friend searches per month.'],['Does the data fit on one machine?','No, the graph data will not fit on a single machine.'],['Are some friendships worth more than others?','No, graph edges are unweighted.'],['Can I use a graph database?','No, use more traditional systems.']],
 ['5 billion friend relationships','400 search requests per second'],
 ['How do you find the shortest path if all the data is on one machine?','The friends of one person are on many different servers. How do you find them?','Could you start the search from both people at the same time?','When should the search stop?']),
'design-query-cache':draw('Query cache','Design a key-value cache to save the results of the most recent web server queries.',
 [['What should the system do?','A user sends a search request. Either the results are already in the cache, or they are not and the system has to find them.'],['How many users and queries are there?','10 million users and 10 billion queries per month.'],['Are some queries more popular?','Yes, and popular queries should almost always be in the cache.'],['How much memory do we have?','The memory is limited, so you have to decide what to keep and what to remove. Still, you need to cache millions of queries.'],['How long are the results valid?','You have to decide that. Explain how you expire or refresh them.']],
 ['270 bytes for each saved query','2.7 TB of cache data per month if all 10 billion queries are unique and all are stored','4,000 requests per second'],
 ['The cache is full. Which result has to leave?','How do you keep old results from staying too long?','One server is too small for the cache. How do you divide it?','One of the cache servers stops. What happens to the requests?']),
'design-sales-rank':draw('Sales rank',"Design Amazon's sales rank by category feature.",
 [['What should the system do?',"The service calculates the past week's most popular products by category, and a user views them."],['How often do the results change?','They must be updated hourly.'],['How many products and categories are there?','10 million products and 1000 categories.'],['Can a product be in several categories?','Yes, but it cannot change its categories, and there are no subcategories.'],['How many sales and views are there?','1 billion transactions and 100 billion read requests per month.'],['Do I design the whole shop?','No, design only the components for calculating sales rank.']],
 ['40 GB of new transaction content per month','400 transactions per second on average','40,000 read requests per second on average'],
 ['How do you count a week of sales without slowing down the shop?','How do you sort the products of 1000 categories?','Everybody opens the same popular category. What happens?','A product is suddenly very popular. How soon does the list show it?']),
'design-scaling-aws':draw('Scaling to millions of users','Design a system that scales to millions of users on AWS.',
 [['What should the system do?','A user makes a read or write request. The service does the processing, stores the user data and returns the results.'],['How many users are there?','Start with 1 user, and grow to tens of millions of users.'],['How many requests are there in the end?','10 million users make 1 billion writes and 100 billion reads per month.'],['How big is a write?','1 KB of content per write.'],['What kind of data is it?','There is a need for relational data.'],['Do I have to know AWS well?','No, unless the job needs it. The same principles work outside AWS.']],
 ['1 TB of new content per month','36 TB of new content in 3 years','400 writes per second on average','40,000 reads per second on average'],
 ['What is the first thing that breaks when more users come?','Where do you keep the pictures and other static files?','The database cannot answer all the reads. What do you try first?','One data center goes down. Does your system still work?'],
 [[0,8,'Ask questions, and calculate the rough numbers.'],[8,13,'Draw the simplest system that works for one user.'],[13,35,'Add users step by step. Each time, say what breaks first and how you fix it.'],[35,40,'Check what happens when one part fails.'],[40,45,'Sum up your design, and ask your own questions.']])
};
