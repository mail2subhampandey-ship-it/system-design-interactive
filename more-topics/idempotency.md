# Idempotency

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/idempotency/
Our own notes, based on the work linked below.

Anna buys a pair of shoes for 50 euros. She taps **Pay**, and at that moment her train enters a tunnel. The shop takes the money, but the answer never reaches her phone. When the train comes out again, the app sends the payment a second time. Will Anna pay 50 euros or 100?

An operation is **idempotent** if doing it several times has the same result as doing it once. If the payment is idempotent, the app can send it as often as it needs to, and Anna still pays 50 euros.

## Where it is used

Any program that tries again after a failure needs this idea, and [almost every large system tries again](https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/handling-failures/).

- **Payments and orders** must happen once, even if the customer taps the button five times.
- **Emails and messages** should not reach the customer twice because a server was restarted.
- **Queues and event streams** often deliver the same message more than once, and the receiver has to notice it.
- **Cloud services** create servers on request. If a request is repeated, you don't want to pay for two servers.

## Some operations are safe already

Before you build anything, check whether you need it. "Set the address to 5 Green Street" is safe, because doing it twice leaves the same address. "Add 50 euros to the balance" isn't safe, because each repetition adds another 50.

| Operation | Safe to repeat? | Why |
|---|---|---|
| Read a page | Yes | It changes nothing |
| Set the status to "delivered" | Yes | The second time changes nothing more |
| Delete order 17 | Yes | After the first time, it's already gone |
| Add 1 to a counter | **No** | Every repetition counts again |
| Charge a card | **No** | Every repetition takes money again |

Sometimes you can change an unsafe operation into a safe one. Instead of "remove one pair of shoes", you can send "there are 7 pairs left". This is the simplest solution, so try it first.

## The main idea: give each payment a key

A payment can't be changed in that way. The server needs another method to recognize that the second request is the same payment as the first. It can't simply compare the details, because Anna may really want to buy the same coffee twice.

For this reason, the app creates a random ID when Anna opens the payment page. This ID is called an **idempotency key**. The app sends the same key with every attempt to make this payment, and it creates a new key only for a new payment.

*Diagram: The app sends the payment with key 7f3c, and the server charges 50 euros. The answer is lost on its way back. The app sends the same key again. The server finds the key, does not charge again, and sends the saved answer.*

The server saves the key together with the answer. When the key arrives again, the server doesn't charge the card. It only sends the saved answer, so the app can't even tell that it was a repetition. Stripe's payment API works like this, and the key travels in a header:

```http
POST /payments HTTP/1.1
Idempotency-Key: 7f3c-91ab

{"order": "17", "euros": 50}
```

This sounds easy, but six questions decide whether it really works.

## 1. What if both requests arrive at the same moment?

Anna taps the button twice very quickly. Both requests have the same key, and they reach two different servers. Each server looks for the key, finds nothing, and charges the card. Anna has paid twice, although every server checked first.

The problem is that *looking* and *saving* are two steps, and the other request can slip in between them. The solution is to let the database decide. You make the key unique in the table, and each server tries to save it straight away, without looking first. The database accepts only one of them.

*Diagram: Two taps with the same key reach Server A and Server B at the same moment. Both try to save the key in the database, where it must be unique. Server A succeeds and charges the card. Server B is refused and answers 409.*

The second server now knows that somebody else is working on this payment. It can answer `409 Conflict`, which tells the app to ask again in a moment.

## 2. What if the server stops halfway?

Suppose the server saves the order as paid and wants to save the key next, but it loses power between the two steps. The order is paid, but nobody remembers the key. When the app tries again, the payment starts from the beginning.

If the order and the key are in the same database, you can save them in one **transaction**. The database then saves both or neither. Amazon's engineers call this an important point of their design.

*Diagram: With two steps, the order is saved as paid, the server stops, and the key is never saved. With one transaction, the order and the key are saved together.*

If the server stops before the end of the transaction, nothing was saved, and the next attempt can safely start again. If it stops after the end, the key is there, and the next attempt gets the saved answer.

The same trick helps when an order also has to send a message to another service. We explain it in [Outbox](https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/outbox/).

## 3. What if the same key comes with different details?

The first request says 50 euros, and the second one has the same key but says 80. This is probably a mistake in the app. If the server sent back the old answer, the app would believe that 80 euros were paid.

The server should therefore save the important details next to the key and compare them. If they are different, it refuses the request. Amazon returns an error in this case. A proposed internet standard for this header suggests the status code `422`.

## 4. How long do you keep the keys?

If you keep every key forever, the table grows without end. If you delete a key too early, a late retry looks like a new payment, and Anna pays again.

The rule is to keep a key longer than anybody could still try again. Stripe, for example, keeps its keys for at least 24 hours. For messages in a queue, the time has to be longer than the queue could still deliver the same message.

## 5. What if the bank is another company?

In question 2, one transaction solved the problem. But the card is charged by a bank, and the bank's computer isn't part of your database. You can't save your data and charge the card in one single step.

The solution is to split the work into three parts and to write down where you are:

1. **Before:** save the key with the state "started".
2. **The call:** ask the bank to charge the card.
3. **After:** save the bank's answer, and change the state to "finished".

*Diagram: Your server first saves the key as started, then calls the bank with the same key, and then saves the state finished with the answer. If the server stops during the call, the key stays in the state started.*

Airbnb built a library for its payments that divides the work into three phases like these.

If the server stops during the call, the key is still there with the state "started". This tells you that something is unclear: the bank may have charged the card, or it may not. The next attempt can find out in one of two ways:

- **Send the same key to the bank.** Many payment services accept an idempotency key too. You can then simply call the bank again, and it does nothing if the card was already charged.
- **Ask the bank first.** If the bank doesn't know such keys, ask it whether there is already a payment for order 17. If you can't find out, a person has to look at it.

## 6. How do you do it for messages?

A queue usually promises to deliver every message *at least once*. This means that the same message can arrive twice, for example when a worker has done the job but stops before it tells the queue.

The receiver can protect itself in the same way. Each message has an ID, and the receiver saves the ID in the same transaction as its work. If the ID is already there, it skips the message.

There are two traps here:

- **Use an ID that stays the same.** Some systems give a message a new number every time they deliver it. Such a number can't help you to recognize a repetition.
- **Each receiver needs its own list.** If the email service and the report service shared one list, the first of them would save the ID, and the other one would skip a message that it has never handled.

## The same idea in Java

The table holds one row for each payment. The word `PRIMARY KEY` is what stops two requests at the same moment.

```sql
CREATE TABLE payments (
    pay_key    VARCHAR(64) PRIMARY KEY,  -- the same key can never be saved twice
    order_id   VARCHAR(64) NOT NULL,
    euros      INT         NOT NULL,
    state      VARCHAR(10) NOT NULL,     -- 'started' or 'finished'
    answer     VARCHAR(200),             -- what we told the customer
    started_at TIMESTAMP   NOT NULL
);
```

The method follows the questions above. `update` runs an SQL command and returns the number of changed rows, and `find` reads the row of a key.

```java
Answer pay(String key, String order, int euros) throws SQLException {
    // 1. Try to save the key. Only one request can succeed.
    boolean mine = update("""
        INSERT INTO payments (pay_key, order_id, euros, state, started_at)
        VALUES (?, ?, ?, 'started', now())
        ON CONFLICT DO NOTHING""", key, order, euros) == 1;

    // 2. The key was already there, so look at the earlier request.
    if (!mine) {
        Saved old = find(key);
        if (!old.order().equals(order) || old.euros() != euros)
            return new Answer(422, "This key belongs to another payment");
        if (old.state().equals("finished"))
            return new Answer(200, old.answer());

        // Not finished. Take it over only if it has been silent for a minute.
        mine = update("""
            UPDATE payments SET started_at = now()
            WHERE pay_key = ? AND state = 'started'
              AND started_at < now() - INTERVAL '60' SECOND""", key) == 1;
        if (!mine)
            return new Answer(409, "We are still working on it");
    }

    // 3. Call the bank, and give it the same key.
    String answer = bank.charge(key, euros);

    // 4. Save the answer, so that later attempts get it too.
    update("UPDATE payments SET state = 'finished', answer = ? WHERE pay_key = ?", answer, key);
    return new Answer(200, answer);
}
```

Step 2 has one more rule. If a server stops in the middle, its payment would stay "started" forever. This is why another attempt may take it over after 60 seconds. The call to the bank must give up much earlier than that, so that two servers never work on the same payment.

We tested this code with PostgreSQL. When 40 requests with the same key arrived together, the bank was called once.

In a real system, you would also save which customer the key belongs to. Two customers could otherwise use the same key by accident, and one would see the answer of the other.

## Disadvantage(s): idempotency keys

- Every payment needs extra work in the database, before and after the real job.
- The client has to help. If the app creates a new key for every attempt, the server can't recognize the repetition.
- You have to store the keys and delete the old ones.
- If the place where you store the keys is down, you can't take payments safely. For payments, it's better to refuse them for a moment than to charge somebody twice.

## In an interview

The interviewer may ask, "The customer taps Pay twice. What happens?" You could answer like this:

> "The app creates one idempotency key for each payment and sends it with every attempt. The server first saves the key, and the key is unique in the database, so only one request can win. The other one gets a 409 or, later, the saved answer. The bank isn't part of our transaction, so I save the state 'started' before the call and 'finished' after it. I also send the same key to the bank. If a server stops in between, the next attempt can safely ask the bank again."

## Build it yourself

These are the official pages for putting the ideas into practice.

| What you want to do | Where to look |
|---|---|
| Use the keys of a real payment service | [Stripe: Idempotent requests](https://docs.stripe.com/api/idempotent_requests) |
| Save a key only if it isn't there yet | [PostgreSQL: INSERT … ON CONFLICT](https://www.postgresql.org/docs/current/sql-insert.html) |
| Choose the header and the status codes | [The proposed standard for the Idempotency-Key header](https://github.com/ietf-wg-httpapi/idempotency) |

## Source(s) and further reading

All of these are free to read, and you don't need to log in.

- [Designing robust and predictable APIs with idempotency](https://stripe.com/blog/idempotency) by Stripe
- [Making retries safe with idempotent APIs](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) by Amazon
- [Idempotent Consumer pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/idempotent-consumer) by Microsoft, about messages that arrive twice
- [Avoiding Double Payments in a Distributed Payments System](https://medium.com/airbnb-engineering/avoiding-double-payments-in-a-distributed-payments-system-2981f6b070bb) by Airbnb
