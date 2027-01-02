```java
String baseEncode(BigInteger num) {
    StringBuilder digits = new StringBuilder();
    while (num.signum() > 0) {
        int remainder = num.mod(BASE).intValue();
        digits.append(ALPHABET.charAt(remainder));
        num = num.divide(BASE);
    }
    return digits.reverse().toString();
}
```

```java
String url = baseEncode(md5(ipAddress + timestamp)).substring(0, URL_LENGTH);
```

```java
abstract class HitCounts {

    /** Extract the generated url from the log line. */
    abstract String extractUrl(String line);

    /** Return the year and month portions of the timestamp. */
    abstract String extractYearMonth(String line);

    /**
     * Parse each log line, extract and transform relevant lines.
     *
     * Emit key value pairs of the form:
     *
     * (2016-01, url0), 1
     * (2016-01, url0), 1
     * (2016-01, url1), 1
     */
    Map.Entry<List<String>, Integer> mapper(String line) {
        String url = extractUrl(line);
        String period = extractYearMonth(line);
        return Map.entry(List.of(period, url), 1);
    }

    /**
     * Sum values for each key.
     *
     * (2016-01, url0), 2
     * (2016-01, url1), 1
     */
    Map.Entry<List<String>, Integer> reducer(List<String> key, List<Integer> values) {
        int sum = values.stream().mapToInt(Integer::intValue).sum();
        return Map.entry(key, sum);
    }
}
```
