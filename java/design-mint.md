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
