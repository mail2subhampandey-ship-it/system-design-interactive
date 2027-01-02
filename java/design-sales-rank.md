```java
// emit(key, value) does what yield does in the Python version
abstract class SalesRanker extends MapReduceJob {

    /** Return true if timestamp is within past week, false otherwise. */
    abstract boolean withinPastWeek(String timestamp);

    /**
     * Parse each log line, extract and transform relevant lines.
     *
     * Emit key value pairs of the form:
     *
     * (category1, product1), 2
     * (category2, product1), 2
     * (category2, product1), 1
     * (category1, product2), 3
     * (category2, product3), 7
     * (category1, product4), 1
     */
    void mapper(String line) {
        // timestamp, product_id, category_id, quantity, total_price, seller_id, buyer_id
        String[] fields = line.split("\t");
        String timestamp = fields[0];
        String productId = fields[1];
        String categoryId = fields[2];
        int quantity = Integer.parseInt(fields[3]);
        if (withinPastWeek(timestamp)) {
            emit(List.of(categoryId, productId), quantity);
        }
    }

    /**
     * Sum values for each key.
     *
     * (category1, product1), 2
     * (category2, product1), 3
     * (category1, product2), 3
     * (category2, product3), 7
     * (category1, product4), 1
     */
    void reducer(List<Object> key, List<Integer> values) {
        emit(key, values.stream().mapToInt(Integer::intValue).sum());
    }

    /**
     * Construct key to ensure proper sorting.
     *
     * Transform key and value to the form:
     *
     * (category1, 2), product1
     * (category2, 3), product1
     * (category1, 3), product2
     * (category2, 7), product3
     * (category1, 1), product4
     *
     * The shuffle/sort step of MapReduce will then do a
     * distributed sort on the keys, resulting in:
     *
     * (category1, 1), product4
     * (category1, 2), product1
     * (category1, 3), product2
     * (category2, 3), product1
     * (category2, 7), product3
     */
    void mapperSort(List<Object> key, int quantity) {
        Object categoryId = key.get(0);
        Object productId = key.get(1);
        emit(List.of(categoryId, quantity), productId);
    }

    void reducerIdentity(List<Object> key, Object value) {
        emit(key, value);
    }

    /** Run the map and reduce steps. */
    List<Step> steps() {
        return List.of(
                step(this::mapper, this::reducer),
                step(this::mapperSort, this::reducerIdentity));
    }
}
```
