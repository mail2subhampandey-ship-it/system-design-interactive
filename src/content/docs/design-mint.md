---
title: "Design Mint.com"
---

*Note: This document links directly to relevant areas found in the [system design topics](../index-of-system-design-topics/) to avoid duplication.  Refer to the linked content for general talking points, tradeoffs, and alternatives.*

## Step 1: Outline use cases and constraints

> Gather requirements and scope the problem.
> Ask questions to clarify use cases and constraints.
> Discuss assumptions.

Without an interviewer to address clarifying questions, we'll define some use cases and constraints.

### Use cases

#### We'll scope the problem to handle only the following use cases

* **User** connects to a financial account
* **Service** extracts transactions from the account
    * Updates daily
    * Categorizes transactions
        * Allows manual category override by the user
        * No automatic re-categorization
    * Analyzes monthly spending, by category
* **Service** recommends a budget
    * Allows users to manually set a budget
    * Sends notifications when approaching or exceeding budget
* **Service** has high availability

#### Out of scope

* **Service** performs additional logging and analytics

### Constraints and assumptions

#### State assumptions

* Traffic is not evenly distributed
* Automatic daily update of accounts applies only to users active in the past 30 days
* Adding or removing financial accounts is relatively rare
* Budget notifications don't need to be instant
* 10 million users
    * 10 budget categories per user = 100 million budget items
    * Example categories:
        * Housing = $1,000
        * Food = $200
        * Gas = $100
    * Sellers are used to determine transaction category
        * 50,000 sellers
* 30 million financial accounts
* 5 billion transactions per month
* 500 million read requests per month
* 10:1 write to read ratio
    * Write-heavy, users make transactions daily, but few visit the site daily

#### Calculate usage

**Clarify with your interviewer if you should run back-of-the-envelope usage calculations.**

* Size per transaction:
    * `user_id` - 8 bytes
    * `created_at` - 5 bytes
    * `seller` - 32 bytes
    * `amount` - 5 bytes
    * Total: ~50 bytes
* 250 GB of new transaction content per month
    * 50 bytes per transaction * 5 billion transactions per month
    * 9 TB of new transaction content in 3 years
    * Assume most are new transactions instead of updates to existing ones
* 2,000 transactions per second on average
* 200 read requests per second on average

Handy conversion guide:

* 2.5 million seconds per month
* 1 request per second = 2.5 million requests per month
* 40 requests per second = 100 million requests per month
* 400 requests per second = 1 billion requests per month

## Step 2: Create a high level design

> Outline a high level design with all important components.

<svg class="diagram" data-original="E8klrBh.png" viewBox="0 0 760 600" role="group" aria-label="High level design. Client connects to Web Server; Web Server to Accounts API; Accounts API to Queue and SQL; Queue to Transaction Extraction Service; Transaction Extraction Service to Category Service, Budget Service, Notification Service, SQL and Object Store."><defs><marker id="d-E8klrBh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="client web" d="M400 60V118" marker-end="url(#d-E8klrBh)"/><path class="edge" data-ends="web acc" d="M483 150C600 170 650 230 650 306" marker-end="url(#d-E8klrBh)"/><path class="edge" data-ends="acc queue" d="M593 340H518" marker-end="url(#d-E8klrBh)"/><path class="edge" data-ends="queue ext" d="M414 340H340" marker-end="url(#d-E8klrBh)"/><path class="edge" data-ends="ext cat" d="M212 328C178.5 328 178.5 250 145 250" marker-end="url(#d-E8klrBh)"/><path class="edge" data-ends="ext budget" d="M212 340H145" marker-end="url(#d-E8klrBh)"/><path class="edge" data-ends="ext note" d="M212 352C178.5 352 178.5 430 145 430" marker-end="url(#d-E8klrBh)"/><path class="edge" data-ends="ext sql" d="M280 380C290 440 380 420 390 475" marker-end="url(#d-E8klrBh)"/><path class="edge" data-ends="ext obj" d="M305 380C380 430 560 410 575 475" marker-end="url(#d-E8klrBh)"/><path class="edge" data-ends="acc sql" d="M650 373C650 460 440 410 412 475" marker-end="url(#d-E8klrBh)"/><g class="box user" data-id="client"><rect x="335" y="9" width="130" height="50" rx="6"/><text x="400" y="40.6" font-size="19" text-anchor="middle"><tspan x="400">Client</tspan></text></g><a class="box app" data-id="web" href="../reverse-proxy-web-server/"><rect x="317.5" y="121" width="165" height="58" rx="6"/><text x="400" y="156.7" font-size="19" text-anchor="middle"><tspan x="400">Web Server</tspan></text></a><a class="box app" data-id="cat" href="../application-layer/#microservices"><rect x="10" y="219" width="132" height="62" rx="6"/><text x="76" y="245.3" font-size="19" text-anchor="middle"><tspan x="76">Category</tspan><tspan x="76" dy="22.8">Service</tspan></text></a><a class="box app" data-id="budget" href="../application-layer/#microservices"><rect x="10" y="309" width="132" height="62" rx="6"/><text x="76" y="335.3" font-size="19" text-anchor="middle"><tspan x="76">Budget</tspan><tspan x="76" dy="22.8">Service</tspan></text></a><a class="box app" data-id="note" href="../application-layer/#microservices"><rect x="10" y="399" width="132" height="62" rx="6"/><text x="76" y="425.3" font-size="19" text-anchor="middle"><tspan x="76">Notification</tspan><tspan x="76" dy="22.8">Service</tspan></text></a><a class="box app" data-id="ext" href="../application-layer/#microservices"><rect x="213" y="302" width="124" height="76" rx="6"/><text x="275" y="323.8" font-size="19" text-anchor="middle"><tspan x="275">Transaction</tspan><tspan x="275" dy="22.8">Extraction</tspan><tspan x="275" dy="22.8">Service</tspan></text></a><a class="box net" data-id="queue" href="../asynchronism/#message-queues"><rect x="415" y="311" width="100" height="58" rx="6"/><text x="465" y="346.6" font-size="19" text-anchor="middle"><tspan x="465">Queue</tspan></text></a><a class="box app" data-id="acc" href="../application-layer/"><rect x="594" y="309" width="112" height="62" rx="6"/><text x="650" y="335.3" font-size="19" text-anchor="middle"><tspan x="650">Accounts</tspan><tspan x="650" dy="22.8">API</tspan></text></a><a class="box db" data-id="sql" href="../database/#relational-database-management-system-rdbms"><path d="M346 490a54 12 0 0 1 108 0v80a54 12 0 0 1 -108 0z"/><path class="lid" d="M346 490a54 12 0 0 0 108 0"/><text x="400" y="544.6" font-size="19" text-anchor="middle"><tspan x="400">SQL</tspan></text></a><g class="box db" data-id="obj"><path d="M528 490a52 12 0 0 1 104 0v80a52 12 0 0 1 -104 0z"/><path class="lid" d="M528 490a52 12 0 0 0 104 0"/><text x="580" y="533.3" font-size="19" text-anchor="middle"><tspan x="580">Object</tspan><tspan x="580" dy="22.8">Store</tspan></text></g></svg>

## Step 3: Design core components

> Dive into details for each core component.

### Use case: User connects to a financial account

We could store info on the 10 million users in a [relational database](../database/#relational-database-management-system-rdbms).  We should discuss the [use cases and tradeoffs between choosing SQL or NoSQL](../database/#sql-or-nosql).

* The **Client** sends a request to the **Web Server**, running as a [reverse proxy](../reverse-proxy-web-server/)
* The **Web Server** forwards the request to the **Accounts API** server
* The **Accounts API** server updates the **SQL Database** `accounts` table with the newly entered account info

**Clarify with your interviewer how much code you are expected to write**.

The `accounts` table could have the following structure:

```
id int NOT NULL AUTO_INCREMENT
created_at datetime NOT NULL
last_update datetime NOT NULL
account_url varchar(255) NOT NULL
account_login varchar(32) NOT NULL
account_password_hash char(64) NOT NULL
user_id int NOT NULL
PRIMARY KEY(id)
FOREIGN KEY(user_id) REFERENCES users(id)
```

We'll create an [index](../database/#use-good-indices) on `id`, `user_id `, and `created_at` to speed up lookups (log-time instead of scanning the entire table) and to keep the data in memory.  Reading 1 MB sequentially from memory takes about 250 microseconds, while reading from SSD takes 4x and from disk takes 80x longer.<sup><a href="../appendix/#latency-numbers-every-programmer-should-know">1</a></sup>

We'll use a public [**REST API**](../communication/#representational-state-transfer-rest):

```
$ curl -X POST --data '{ "user_id": "foo", "account_url": "bar", \
    "account_login": "baz", "account_password": "qux" }' \
    https://mint.com/api/v1/account
```

For internal communications, we could use [Remote Procedure Calls](../communication/#remote-procedure-call-rpc).

Next, the service extracts transactions from the account.

### Use case: Service extracts transactions from the account

We'll want to extract information from an account in these cases:

* The user first links the account
* The user manually refreshes the account
* Automatically each day for users who have been active in the past 30 days

Data flow:

* The **Client** sends a request to the **Web Server**
* The **Web Server** forwards the request to the **Accounts API** server
* The **Accounts API** server places a job on a **Queue** such as [Amazon SQS](https://aws.amazon.com/sqs/) or [RabbitMQ](https://www.rabbitmq.com/)
    * Extracting transactions could take awhile, we'd probably want to do this [asynchronously with a queue](../asynchronism/), although this introduces additional complexity
* The **Transaction Extraction Service** does the following:
    * Pulls from the **Queue** and extracts transactions for the given account from the financial institution, storing the results as raw log files in the **Object Store**
    * Uses the **Category Service** to categorize each transaction
    * Uses the **Budget Service** to calculate aggregate monthly spending by category
        * The **Budget Service** uses the **Notification Service** to let users know if they are nearing or have exceeded their budget
    * Updates the **SQL Database** `transactions` table with categorized transactions
    * Updates the **SQL Database** `monthly_spending` table with aggregate monthly spending by category
    * Notifies the user the transactions have completed through the **Notification Service**:
        * Uses a **Queue** (not pictured) to asynchronously send out notifications

The `transactions` table could have the following structure:

```
id int NOT NULL AUTO_INCREMENT
created_at datetime NOT NULL
seller varchar(32) NOT NULL
amount decimal NOT NULL
user_id int NOT NULL
PRIMARY KEY(id)
FOREIGN KEY(user_id) REFERENCES users(id)
```

We'll create an [index](../database/#use-good-indices) on `id`, `user_id `, and `created_at`.

The `monthly_spending` table could have the following structure:

```
id int NOT NULL AUTO_INCREMENT
month_year date NOT NULL
category varchar(32)
amount decimal NOT NULL
user_id int NOT NULL
PRIMARY KEY(id)
FOREIGN KEY(user_id) REFERENCES users(id)
```

We'll create an [index](../database/#use-good-indices) on `id` and `user_id `.

#### Category service

For the **Category Service**, we can seed a seller-to-category dictionary with the most popular sellers.  If we estimate 50,000 sellers and estimate each entry to take less than 255 bytes, the dictionary would only take about 12 MB of memory.

**Clarify with your interviewer how much code you are expected to write**.

<div class="langs">
<div class="lang-tabs" role="group" aria-label="Programming language"><button type="button" data-lang="java" aria-pressed="true">Java</button><button type="button" data-lang="python" aria-pressed="false">Python (original)</button></div>

```java
enum DefaultCategories {
    HOUSING,
    FOOD,
    GAS,
    SHOPPING
    // ...
}

Map<String, DefaultCategories> sellerCategoryMap = new HashMap<>();
sellerCategoryMap.put("Exxon", DefaultCategories.GAS);
sellerCategoryMap.put("Target", DefaultCategories.SHOPPING);
// ...
```

```python
class DefaultCategories(Enum):

    HOUSING = 0
    FOOD = 1
    GAS = 2
    SHOPPING = 3
    ...

seller_category_map = {}
seller_category_map['Exxon'] = DefaultCategories.GAS
seller_category_map['Target'] = DefaultCategories.SHOPPING
...
```

</div>



For sellers not initially seeded in the map, we could use a crowdsourcing effort by evaluating the manual category overrides our users provide.  We could use a heap to quickly lookup the top manual override per seller in O(1) time.

<div class="langs">
<div class="lang-tabs" role="group" aria-label="Programming language"><button type="button" data-lang="java" aria-pressed="true">Java</button><button type="button" data-lang="python" aria-pressed="false">Python (original)</button></div>

```java
class Categorizer {
    private final Map<String, DefaultCategories> sellerCategoryMap;
    private final Map<String, PriorityQueue<DefaultCategories>> sellerCategoryCrowdOverridesMap;

    Categorizer(Map<String, DefaultCategories> sellerCategoryMap,
                Map<String, PriorityQueue<DefaultCategories>> sellerCategoryCrowdOverridesMap) {
        this.sellerCategoryMap = sellerCategoryMap;
        this.sellerCategoryCrowdOverridesMap = sellerCategoryCrowdOverridesMap;
    }

    DefaultCategories categorize(Transaction transaction) {
        String seller = transaction.seller;
        if (sellerCategoryMap.containsKey(seller)) {
            return sellerCategoryMap.get(seller);
        } else if (sellerCategoryCrowdOverridesMap.containsKey(seller)) {
            sellerCategoryMap.put(seller,
                    sellerCategoryCrowdOverridesMap.get(seller).peek());
            return sellerCategoryMap.get(seller);
        }
        return null;
    }
}
```

```python
class Categorizer(object):

    def __init__(self, seller_category_map, seller_category_crowd_overrides_map):
        self.seller_category_map = seller_category_map
        self.seller_category_crowd_overrides_map = \
            seller_category_crowd_overrides_map

    def categorize(self, transaction):
        if transaction.seller in self.seller_category_map:
            return self.seller_category_map[transaction.seller]
        elif transaction.seller in self.seller_category_crowd_overrides_map:
            self.seller_category_map[transaction.seller] = \
                self.seller_category_crowd_overrides_map[transaction.seller].peek_min()
            return self.seller_category_map[transaction.seller]
        return None
```

</div>



Transaction implementation:

<div class="langs">
<div class="lang-tabs" role="group" aria-label="Programming language"><button type="button" data-lang="java" aria-pressed="true">Java</button><button type="button" data-lang="python" aria-pressed="false">Python (original)</button></div>

```java
class Transaction {
    final String createdAt;
    final String seller;
    final double amount;

    Transaction(String createdAt, String seller, double amount) {
        this.createdAt = createdAt;
        this.seller = seller;
        this.amount = amount;
    }
}
```

```python
class Transaction(object):

    def __init__(self, created_at, seller, amount):
        self.created_at = created_at
        self.seller = seller
        self.amount = amount
```

</div>



### Use case: Service recommends a budget

To start, we could use a generic budget template that allocates category amounts based on income tiers.  Using this approach, we would not have to store the 100 million budget items identified in the constraints, only those that the user overrides.  If a user overrides a budget category, which we could store the override in the `TABLE budget_overrides`.

<div class="langs">
<div class="lang-tabs" role="group" aria-label="Programming language"><button type="button" data-lang="java" aria-pressed="true">Java</button><button type="button" data-lang="python" aria-pressed="false">Python (original)</button></div>

```java
class Budget {
    private final double income;
    private final Map<DefaultCategories, Double> categoriesToBudgetMap;

    Budget(double income) {
        this.income = income;
        this.categoriesToBudgetMap = createBudgetTemplate();
    }

    Map<DefaultCategories, Double> createBudgetTemplate() {
        Map<DefaultCategories, Double> template = new HashMap<>();
        template.put(DefaultCategories.HOUSING, income * .4);
        template.put(DefaultCategories.FOOD, income * .2);
        template.put(DefaultCategories.GAS, income * .1);
        template.put(DefaultCategories.SHOPPING, income * .2);
        // ...
        return template;
    }

    void overrideCategoryBudget(DefaultCategories category, double amount) {
        categoriesToBudgetMap.put(category, amount);
    }
}
```

```python
class Budget(object):

    def __init__(self, income):
        self.income = income
        self.categories_to_budget_map = self.create_budget_template()

    def create_budget_template(self):
        return {
            DefaultCategories.HOUSING: self.income * .4,
            DefaultCategories.FOOD: self.income * .2,
            DefaultCategories.GAS: self.income * .1,
            DefaultCategories.SHOPPING: self.income * .2,
            ...
        }

    def override_category_budget(self, category, amount):
        self.categories_to_budget_map[category] = amount
```

</div>



For the **Budget Service**, we can potentially run SQL queries on the `transactions` table to generate the `monthly_spending` aggregate table.  The `monthly_spending` table would likely have much fewer rows than the total 5 billion transactions, since users typically have many transactions per month.

As an alternative, we can run **MapReduce** jobs on the raw transaction files to:

* Categorize each transaction
* Generate aggregate monthly spending by category

Running analyses on the transaction files could significantly reduce the load on the database.

We could call the **Budget Service** to re-run the analysis if the user updates a category.

**Clarify with your interviewer how much code you are expected to write**.

Sample log file format, tab delimited:

```
user_id   timestamp   seller  amount
```

**MapReduce** implementation:

<div class="langs">
<div class="lang-tabs" role="group" aria-label="Programming language"><button type="button" data-lang="java" aria-pressed="true">Java</button><button type="button" data-lang="python" aria-pressed="false">Python (original)</button></div>

```java
// emit(key, value) does what yield does in the Python version
abstract class SpendingByCategory extends MapReduceJob {
    private final Categorizer categorizer;
    private final String currentYearMonth;
    // ...

    SpendingByCategory(Categorizer categorizer) {
        this.categorizer = categorizer;
        this.currentYearMonth = calcCurrentYearMonth();
    }

    /** Return the current year and month. */
    abstract String calcCurrentYearMonth();

    /** Return the year and month portions of the timestamp. */
    abstract String extractYearMonth(String timestamp);

    /** Call notification API if nearing or exceeded budget. */
    abstract void handleBudgetNotifications(List<Object> key, double total);

    /**
     * Parse each log line, extract and transform relevant lines.
     *
     * Argument line will be of the form:
     *
     * user_id   timestamp   seller  amount
     *
     * Using the categorizer to convert seller to category,
     * emit key value pairs of the form:
     *
     * (user_id, 2016-01, shopping), 25
     * (user_id, 2016-01, shopping), 100
     * (user_id, 2016-01, gas), 50
     */
    void mapper(String line) {
        String[] fields = line.split("\t");
        String userId = fields[0];
        String timestamp = fields[1];
        String seller = fields[2];
        double amount = Double.parseDouble(fields[3]);
        DefaultCategories category =
                categorizer.categorize(new Transaction(timestamp, seller, amount));
        String period = extractYearMonth(timestamp);
        if (period.equals(currentYearMonth)) {
            emit(Arrays.asList(userId, period, category), amount);
        }
    }

    /**
     * Sum values for each key.
     *
     * (user_id, 2016-01, shopping), 125
     * (user_id, 2016-01, gas), 50
     */
    void reducer(List<Object> key, List<Double> values) {
        double total = values.stream().mapToDouble(Double::doubleValue).sum();
        emit(key, total);
    }
}
```

```python
class SpendingByCategory(MRJob):

    def __init__(self, categorizer):
        self.categorizer = categorizer
        self.current_year_month = calc_current_year_month()
        ...

    def calc_current_year_month(self):
        """Return the current year and month."""
        ...

    def extract_year_month(self, timestamp):
        """Return the year and month portions of the timestamp."""
        ...

    def handle_budget_notifications(self, key, total):
        """Call notification API if nearing or exceeded budget."""
        ...

    def mapper(self, _, line):
        """Parse each log line, extract and transform relevant lines.

        Argument line will be of the form:

        user_id   timestamp   seller  amount

        Using the categorizer to convert seller to category,
        emit key value pairs of the form:

        (user_id, 2016-01, shopping), 25
        (user_id, 2016-01, shopping), 100
        (user_id, 2016-01, gas), 50
        """
        user_id, timestamp, seller, amount = line.split('\t')
        category = self.categorizer.categorize(seller)
        period = self.extract_year_month(timestamp)
        if period == self.current_year_month:
            yield (user_id, period, category), amount

    def reducer(self, key, value):
        """Sum values for each key.

        (user_id, 2016-01, shopping), 125
        (user_id, 2016-01, gas), 50
        """
        total = sum(values)
        yield key, sum(values)
```

</div>



## Step 4: Scale the design

> Identify and address bottlenecks, given the constraints.

<svg class="diagram" data-original="V5q57vU.png" viewBox="0 0 880 870" role="group" aria-label="Scaled design. Client connects to DNS, CDN and Load Balancer; Load Balancer to Web Server; Web Server to Accounts API and Read API; Accounts API to Queue, SQL Write Master-Slave and SQL Read Replicas; Queue to Transaction Extraction Service; Transaction Extraction Service to Category Service, Budget Service, Notification Service, SQL Write Master-Slave, SQL Read Replicas and Object Store; Read API to Memory Cache and SQL Read Replicas; CDN to Object Store."><defs><marker id="d-V5q57vU" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="client dns" d="M466 34H579" marker-end="url(#d-V5q57vU)"/><path class="edge" data-ends="client cdn" d="M465 46C520 100 550 110 578 110" marker-end="url(#d-V5q57vU)"/><path class="edge" data-ends="client lb" d="M400 60V138" marker-end="url(#d-V5q57vU)"/><path class="edge" data-ends="lb web" d="M400 210V258" marker-end="url(#d-V5q57vU)"/><path class="edge" data-ends="web acc" d="M410 330C410 373 600 373 600 416" marker-end="url(#d-V5q57vU)"/><path class="edge" data-ends="web read" d="M450 330C450 373 765 373 765 416" marker-end="url(#d-V5q57vU)"/><path class="edge" data-ends="acc queue" d="M548 450H513" marker-end="url(#d-V5q57vU)"/><path class="edge" data-ends="queue ext" d="M399 450H350" marker-end="url(#d-V5q57vU)"/><path class="edge" data-ends="ext cat" d="M212 438C183.5 438 183.5 350 155 350" marker-end="url(#d-V5q57vU)"/><path class="edge" data-ends="ext budget" d="M212 450H155" marker-end="url(#d-V5q57vU)"/><path class="edge" data-ends="ext note" d="M212 462C183.5 462 183.5 550 155 550" marker-end="url(#d-V5q57vU)"/><path class="edge" data-ends="ext sqlw" d="M262 501C245 600 270 640 284 702" marker-end="url(#d-V5q57vU)"/><path class="edge" data-ends="ext sqlr" d="M278 501C300 610 430 610 442 702" marker-end="url(#d-V5q57vU)"/><path class="edge" data-ends="ext obj" d="M300 501C360 590 590 590 612 704" marker-end="url(#d-V5q57vU)"/><path class="edge" data-ends="acc sqlw" d="M590 494C560 610 330 600 304 702" marker-end="url(#d-V5q57vU)"/><path class="edge" data-ends="acc sqlr" d="M602 494C595 610 480 620 458 702" marker-end="url(#d-V5q57vU)"/><path class="edge" data-ends="read cache" d="M765 494C770 560 790 590 758 590" marker-end="url(#d-V5q57vU)"/><path class="edge" data-ends="read sqlr" d="M790 494C850 870 560 880 458 829" marker-end="url(#d-V5q57vU)"/><path class="edge" data-ends="cdn obj" d="M700 115C900 220 900 740 677 760" marker-end="url(#d-V5q57vU)"/><path class="edge dash" data-ends="sqlw sqlr" d="M350 760H393"/><g class="box user" data-id="client"><rect x="335" y="9" width="130" height="50" rx="6"/><text x="400" y="40.6" font-size="19" text-anchor="middle"><tspan x="400">Client</tspan></text></g><a class="box net" data-id="dns" href="../domain-name-system/"><rect x="582" y="9" width="116" height="50" rx="6"/><text x="640" y="40.6" font-size="19" text-anchor="middle"><tspan x="640">DNS</tspan></text></a><a class="box net" data-id="cdn" href="../content-delivery-network/"><rect x="582" y="85" width="116" height="50" rx="6"/><text x="640" y="116.7" font-size="19" text-anchor="middle"><tspan x="640">CDN</tspan></text></a><a class="box net" data-id="lb" href="../load-balancer/"><rect x="327.5" y="151" width="165" height="58" rx="6"/><rect x="322.5" y="146" width="165" height="58" rx="6"/><rect x="317.5" y="141" width="165" height="58" rx="6"/><text x="400" y="176.7" font-size="19" text-anchor="middle"><tspan x="400">Load Balancer</tspan></text></a><a class="box app" data-id="web" href="../reverse-proxy-web-server/"><rect x="327.5" y="271" width="165" height="58" rx="6"/><rect x="322.5" y="266" width="165" height="58" rx="6"/><rect x="317.5" y="261" width="165" height="58" rx="6"/><text x="400" y="296.6" font-size="19" text-anchor="middle"><tspan x="400">Web Server</tspan></text></a><a class="box app" data-id="cat" href="../application-layer/#microservices"><rect x="20" y="329" width="132" height="62" rx="6"/><rect x="15" y="324" width="132" height="62" rx="6"/><rect x="10" y="319" width="132" height="62" rx="6"/><text x="76" y="345.3" font-size="19" text-anchor="middle"><tspan x="76">Category</tspan><tspan x="76" dy="22.8">Service</tspan></text></a><a class="box app" data-id="budget" href="../application-layer/#microservices"><rect x="20" y="429" width="132" height="62" rx="6"/><rect x="15" y="424" width="132" height="62" rx="6"/><rect x="10" y="419" width="132" height="62" rx="6"/><text x="76" y="445.3" font-size="19" text-anchor="middle"><tspan x="76">Budget</tspan><tspan x="76" dy="22.8">Service</tspan></text></a><a class="box app" data-id="note" href="../application-layer/#microservices"><rect x="20" y="529" width="132" height="62" rx="6"/><rect x="15" y="524" width="132" height="62" rx="6"/><rect x="10" y="519" width="132" height="62" rx="6"/><text x="76" y="545.3" font-size="19" text-anchor="middle"><tspan x="76">Notification</tspan><tspan x="76" dy="22.8">Service</tspan></text></a><a class="box app" data-id="ext" href="../application-layer/#microservices"><rect x="223" y="422" width="124" height="76" rx="6"/><rect x="218" y="417" width="124" height="76" rx="6"/><rect x="213" y="412" width="124" height="76" rx="6"/><text x="275" y="433.8" font-size="19" text-anchor="middle"><tspan x="275">Transaction</tspan><tspan x="275" dy="22.8">Extraction</tspan><tspan x="275" dy="22.8">Service</tspan></text></a><a class="box net" data-id="queue" href="../asynchronism/#message-queues"><rect x="410" y="431" width="100" height="58" rx="6"/><rect x="405" y="426" width="100" height="58" rx="6"/><rect x="400" y="421" width="100" height="58" rx="6"/><text x="450" y="456.6" font-size="19" text-anchor="middle"><tspan x="450">Queue</tspan></text></a><a class="box app" data-id="acc" href="../application-layer/"><rect x="559" y="429" width="112" height="62" rx="6"/><rect x="554" y="424" width="112" height="62" rx="6"/><rect x="549" y="419" width="112" height="62" rx="6"/><text x="605" y="445.3" font-size="19" text-anchor="middle"><tspan x="605">Accounts</tspan><tspan x="605" dy="22.8">API</tspan></text></a><a class="box app" data-id="read" href="../application-layer/"><rect x="719" y="429" width="112" height="62" rx="6"/><rect x="714" y="424" width="112" height="62" rx="6"/><rect x="709" y="419" width="112" height="62" rx="6"/><text x="765" y="456.6" font-size="19" text-anchor="middle"><tspan x="765">Read API</tspan></text></a><a class="box cache" data-id="cache" href="../cache/"><rect x="646" y="568" width="108" height="64" rx="6"/><rect x="641" y="563" width="108" height="64" rx="6"/><rect x="636" y="558" width="108" height="64" rx="6"/><text x="690" y="585.3" font-size="19" text-anchor="middle"><tspan x="690">Memory</tspan><tspan x="690" dy="22.8">Cache</tspan></text></a><a class="box db" data-id="sqlw" href="../database/#master-slave-replication"><path d="M241 723a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path d="M236 718a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path class="lid" d="M236 718a54 12 0 0 0 108 0"/><text x="290" y="744.8" font-size="16" text-anchor="middle"><tspan x="290">SQL</tspan><tspan x="290" dy="19.2">Write</tspan><tspan x="290" dy="19.2">Master-</tspan><tspan x="290" dy="19.2">Slave</tspan></text></a><a class="box db" data-id="sqlr" href="../database/#master-slave-replication"><path d="M406 728a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path d="M401 723a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path d="M396 718a54 12 0 0 1 108 0v84a54 12 0 0 1 -108 0z"/><path class="lid" d="M396 718a54 12 0 0 0 108 0"/><text x="450" y="751.9" font-size="19" text-anchor="middle"><tspan x="450">SQL</tspan><tspan x="450" dy="22.8">Read</tspan><tspan x="450" dy="22.8">Replicas</tspan></text></a><g class="box db" data-id="obj"><path d="M568 720a52 12 0 0 1 104 0v80a52 12 0 0 1 -104 0z"/><path class="lid" d="M568 720a52 12 0 0 0 104 0"/><text x="620" y="763.3" font-size="19" text-anchor="middle"><tspan x="620">Object</tspan><tspan x="620" dy="22.8">Store</tspan></text></g></svg>

**Important: Do not simply jump right into the final design from the initial design!**

State you would 1) **Benchmark/Load Test**, 2) **Profile** for bottlenecks 3) address bottlenecks while evaluating alternatives and trade-offs, and 4) repeat.  See [Design a system that scales to millions of users on AWS](../design-scaling-aws/) as a sample on how to iteratively scale the initial design.

It's important to discuss what bottlenecks you might encounter with the initial design and how you might address each of them.  For example, what issues are addressed by adding a **Load Balancer** with multiple **Web Servers**?  **CDN**?  **Master-Slave Replicas**?  What are the alternatives and **Trade-Offs** for each?

We'll introduce some components to complete the design and to address scalability issues.  Internal load balancers are not shown to reduce clutter.

*To avoid repeating discussions*, refer to the following [system design topics](../index-of-system-design-topics/) for main talking points, tradeoffs, and alternatives:

* [DNS](../domain-name-system/)
* [CDN](../content-delivery-network/)
* [Load balancer](../load-balancer/)
* [Horizontal scaling](../load-balancer/#horizontal-scaling)
* [Web server (reverse proxy)](../reverse-proxy-web-server/)
* [API server (application layer)](../application-layer/)
* [Cache](../cache/)
* [Relational database management system (RDBMS)](../database/#relational-database-management-system-rdbms)
* [SQL write master-slave failover](../availability-patterns/#fail-over)
* [Master-slave replication](../database/#master-slave-replication)
* [Asynchronism](../asynchronism/)
* [Consistency patterns](../consistency-patterns/)
* [Availability patterns](../availability-patterns/)

We'll add an additional use case: **User** accesses summaries and transactions.

User sessions, aggregate stats by category, and recent transactions could be placed in a **Memory Cache** such as Redis or Memcached.

* The **Client** sends a read request to the **Web Server**
* The **Web Server** forwards the request to the **Read API** server
    * Static content can be served from the **Object Store** such as S3, which is cached on the **CDN**
* The **Read API** server does the following:
    * Checks the **Memory Cache** for the content
        * If the url is in the **Memory Cache**, returns the cached contents
        * Else
            * If the url is in the **SQL Database**, fetches the contents
                * Updates the **Memory Cache** with the contents

Refer to [When to update the cache](../cache/#when-to-update-the-cache) for tradeoffs and alternatives.  The approach above describes [cache-aside](../cache/#cache-aside).

Instead of keeping the `monthly_spending` aggregate table in the **SQL Database**, we could create a separate **Analytics Database** using a data warehousing solution such as Amazon Redshift or Google BigQuery.

We might only want to store a month of `transactions` data in the database, while storing the rest in a data warehouse or in an **Object Store**.  An **Object Store** such as Amazon S3 can comfortably handle the constraint of 250 GB of new content per month.

To address the 200 *average* read requests per second (higher at peak), traffic for popular content should be handled by the **Memory Cache** instead of the database.  The **Memory Cache** is also useful for handling the unevenly distributed traffic and traffic spikes.  The **SQL Read Replicas** should be able to handle the cache misses, as long as the replicas are not bogged down with replicating writes.

2,000 *average* transaction writes per second (higher at peak) might be tough for a single **SQL Write Master-Slave**.  We might need to employ additional SQL scaling patterns:

* [Federation](../database/#federation)
* [Sharding](../database/#sharding)
* [Denormalization](../database/#denormalization)
* [SQL Tuning](../database/#sql-tuning)

We should also consider moving some data to a **NoSQL Database**.

## Additional talking points

> Additional topics to dive into, depending on the problem scope and time remaining.

#### NoSQL

* [Key-value store](../database/#key-value-store)
* [Document store](../database/#document-store)
* [Wide column store](../database/#wide-column-store)
* [Graph database](../database/#graph-database)
* [SQL vs NoSQL](../database/#sql-or-nosql)

### Caching

* Where to cache
    * [Client caching](../cache/#client-caching)
    * [CDN caching](../cache/#cdn-caching)
    * [Web server caching](../cache/#web-server-caching)
    * [Database caching](../cache/#database-caching)
    * [Application caching](../cache/#application-caching)
* What to cache
    * [Caching at the database query level](../cache/#caching-at-the-database-query-level)
    * [Caching at the object level](../cache/#caching-at-the-object-level)
* When to update the cache
    * [Cache-aside](../cache/#cache-aside)
    * [Write-through](../cache/#write-through)
    * [Write-behind (write-back)](../cache/#write-behind-write-back)
    * [Refresh ahead](../cache/#refresh-ahead)

### Asynchronism and microservices

* [Message queues](../asynchronism/#message-queues)
* [Task queues](../asynchronism/#task-queues)
* [Back pressure](../asynchronism/#back-pressure)
* [Microservices](../application-layer/#microservices)

### Communications

* Discuss tradeoffs:
    * External communication with clients - [HTTP APIs following REST](../communication/#representational-state-transfer-rest)
    * Internal communications - [RPC](../communication/#remote-procedure-call-rpc)
* [Service discovery](../application-layer/#service-discovery)

### Security

Refer to the [security section](../security/).

### Latency numbers

See [Latency numbers every programmer should know](../appendix/#latency-numbers-every-programmer-should-know).

### Ongoing

* Continue benchmarking and monitoring your system to address bottlenecks as they come up
* Scaling is an iterative process
