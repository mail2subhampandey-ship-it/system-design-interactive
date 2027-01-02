```java
User getUser(long userId) {
    String key = "user." + userId;
    String saved = cache.get(key);
    if (saved != null) {
        return gson.fromJson(saved, User.class);
    }
    User user = db.query("SELECT * FROM users WHERE user_id = ?", userId);
    if (user != null) {
        cache.set(key, gson.toJson(user));
    }
    return user;
}
```

```java
setUser(12345, Map.of("foo", "bar"));
```

```java
void setUser(long userId, Map<String, String> values) {
    User user = db.query("UPDATE Users WHERE id = ?", userId, values);
    cache.set(userId, user);
}
```
