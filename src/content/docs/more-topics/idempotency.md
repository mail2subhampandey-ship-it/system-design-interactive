---
title: "Idempotency"
---

<p class="source">This explanation is in our own words. It's based on articles by <a href="https://stripe.com/blog/idempotency">Stripe</a>, <a href="https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/">Amazon</a> and <a href="https://learn.microsoft.com/en-us/azure/architecture/patterns/idempotent-consumer">Microsoft</a>. Anna's order, its numbers and the Java code are our own example.</p>

Anna buys a pair of shoes for 50 euros. She taps **Pay**, and at that moment her train enters a tunnel. The shop takes the money, but the answer never reaches her phone. When the train comes out again, the app sends the payment a second time. Will Anna pay 50 euros or 100?

An operation is **idempotent** if doing it several times has the same result as doing it once. If the payment is idempotent, the app can send it as often as it needs to, and Anna still pays 50 euros.

## Where it is used

Any program that tries again after a failure needs this idea, and [almost every large system tries again](/system-design-interactive/more-topics/handling-failures/).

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

<figure class="sketch"><div><svg class="diagram" data-original="idem-retry" viewBox="0 0 480 228" style="max-width:600px" role="group" aria-label="The app sends the payment with key 7f3c, and the server charges 50 euros. The answer is lost on its way back. The app sends the same key again. The server finds the key, does not charge again, and sends the saved answer."><defs><marker id="d-idem-retry" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-idem-retry-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-idem-retry-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker><marker id="d-idem-retry-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M103 42H309" marker-end="url(#d-idem-retry-blue)"/><path class="edge dash c-red" data-ends="- -" d="M313 72H218" marker-end="url(#d-idem-retry-red)"/><path class="edge c-blue" data-ends="- -" d="M103 158H309" marker-end="url(#d-idem-retry-blue)"/><path class="edge c-green" data-ends="- -" d="M313 188H107" marker-end="url(#d-idem-retry-green)"/><g class="box user" data-id="a1"><rect x="10" y="26" width="92" height="60" rx="6"/><text x="56" y="51.8" font-size="17" text-anchor="middle"><tspan x="56">Anna’s</tspan><tspan x="56" dy="20.4">app</tspan></text></g><g class="box new" data-id="s1"><rect x="314" y="26" width="156" height="60" rx="6"/><text x="392" y="51.8" font-size="17" text-anchor="middle"><tspan x="392">Server: charges</tspan><tspan x="392" dy="20.4">50 euros</tspan></text></g><g class="box user" data-id="a2"><rect x="10" y="142" width="92" height="60" rx="6"/><text x="56" y="167.8" font-size="17" text-anchor="middle"><tspan x="56">Anna’s</tspan><tspan x="56" dy="20.4">app</tspan></text></g><g class="box cache" data-id="s2"><rect x="314" y="142" width="156" height="60" rx="6"/><text x="392" y="167.8" font-size="17" text-anchor="middle"><tspan x="392">Server: finds</tspan><tspan x="392" dy="20.4">the key</tspan></text></g><text x="146" y="27.3" font-size="15" class="small"><tspan x="146">Pay 50, key 7f3c</tspan></text><text x="180" y="79.3" font-size="15" class="small"><tspan x="180">Lost</tspan></text><text x="146" y="143.3" font-size="15" class="small"><tspan x="146">Pay 50, key 7f3c</tspan></text><text x="126" y="211.3" font-size="15" class="small"><tspan x="126">“Paid” (saved answer)</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Sends the same key each time</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>First time: the work is done</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Second time: nothing is charged</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>The request</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red dash" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>The answer gets lost</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>The saved answer arrives</span></li></ul></div></figure>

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

<figure class="sketch"><div><svg class="diagram" data-original="idem-same" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="Two taps with the same key reach Server A and Server B at the same moment. Both try to save the key in the database, where it must be unique. Server A succeeds and charges the card. Server B is refused and answers 409."><defs><marker id="d-idem-same" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-idem-same-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-idem-same-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-idem-same-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M113 92C135 70 150 50 171 48" marker-end="url(#d-idem-same-blue)"/><path class="edge c-blue" data-ends="- -" d="M113 120C135 142 150 162 171 164" marker-end="url(#d-idem-same-blue)"/><path class="edge c-green" data-ends="- -" d="M289 48C320 50 340 64 356 78" marker-end="url(#d-idem-same-green)"/><path class="edge dash c-red" data-ends="- -" d="M289 164C320 162 340 148 356 134" marker-end="url(#d-idem-same-red)"/><g class="box user" data-id="t"><rect x="8" y="76" width="104" height="60" rx="6"/><text x="60" y="101.8" font-size="17" text-anchor="middle"><tspan x="60">Anna taps</tspan><tspan x="60" dy="20.4">twice</tspan></text></g><g class="box new" data-id="a"><rect x="176" y="19" width="112" height="58" rx="6"/><text x="232" y="43.8" font-size="17" text-anchor="middle"><tspan x="232">Server A</tspan><tspan x="232" dy="20.4">charges</tspan></text></g><g class="box gone" data-id="b"><rect x="176" y="135" width="112" height="58" rx="6"/><text x="232" y="159.8" font-size="17" text-anchor="middle"><tspan x="232">Server B</tspan><tspan x="232" dy="20.4">says 409</tspan></text></g><g class="box db" data-id="d"><path d="M353 85a59 12 0 0 1 118 0v42a59 12 0 0 1 -118 0z"/><path class="lid" d="M353 85a59 12 0 0 0 118 0"/><text x="412" y="109.8" font-size="17" text-anchor="middle"><tspan x="412">Database:</tspan><tspan x="412" dy="20.4">key 7f3c</tspan></text></g><text x="330" y="41.3" font-size="15" class="small"><tspan x="330">Saved</tspan></text><text x="330" y="183.3" font-size="15" class="small"><tspan x="330">Refused</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Two requests with one key</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Was first, so it does the work</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Was second, so it answers 409</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Accepts each key only once</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>The same key goes to both</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>The key is saved</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red dash" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>The key is already there</span></li></ul></div></figure>

The second server now knows that somebody else is working on this payment. It can answer `409 Conflict`, which tells the app to ask again in a moment.

## 2. What if the server stops halfway?

Suppose the server saves the order as paid and wants to save the key next, but it loses power between the two steps. The order is paid, but nobody remembers the key. When the app tries again, the payment starts from the beginning.

If the order and the key are in the same database, you can save them in one **transaction**. The database then saves both or neither. Amazon's engineers call this an important point of their design.

<figure class="sketch"><div><svg class="diagram" data-original="idem-crash" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="With two steps, the order is saved as paid, the server stops, and the key is never saved. With one transaction, the order and the key are saved together."><defs><marker id="d-idem-crash" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-idem-crash-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge dash c-red" data-ends="- -" d="M244 50H363" marker-end="url(#d-idem-crash-red)"/><g class="box new" data-id="o"><rect x="137" y="21" width="106" height="58" rx="6"/><text x="190" y="45.8" font-size="17" text-anchor="middle"><tspan x="190">Order 17:</tspan><tspan x="190" dy="20.4">paid</tspan></text></g><g class="box gone" data-id="k"><rect x="364" y="21" width="96" height="58" rx="6"/><text x="412" y="45.8" font-size="17" text-anchor="middle"><tspan x="412">Key</tspan><tspan x="412" dy="20.4">7f3c</tspan></text></g><g class="box new" data-id="t"><rect x="137" y="131" width="328" height="58" rx="6"/><text x="301" y="155.8" font-size="17" text-anchor="middle"><tspan x="301">Order 17: paid</tspan><tspan x="301" dy="20.4">and key 7f3c</tspan></text></g><text x="12" y="53.3" font-size="15" class="small"><tspan x="12">Two steps</tspan></text><text x="12" y="163.3" font-size="15" class="small"><tspan x="12">One step</tspan></text><text x="256" y="75.3" font-size="15" class="small"><tspan x="256">Server stops</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Saved</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Never saved</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red dash" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>The second step doesn’t happen</span></li></ul></div></figure>

If the server stops before the end of the transaction, nothing was saved, and the next attempt can safely start again. If it stops after the end, the key is there, and the next attempt gets the saved answer.

The same trick helps when an order also has to send a message to another service. We explain it in [Outbox](/system-design-interactive/more-topics/outbox/).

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

<figure class="sketch"><div><svg class="diagram" data-original="idem-bank" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="Your server first saves the key as started, then calls the bank with the same key, and then saves the state finished with the answer. If the server stops during the call, the key stays in the state started."><defs><marker id="d-idem-bank" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-idem-bank-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-idem-bank-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-idem-bank-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M151 48H188" marker-end="url(#d-idem-bank-blue)"/><path class="edge c-green" data-ends="- -" d="M317 48H337" marker-end="url(#d-idem-bank-green)"/><path class="edge dash c-red" data-ends="- -" d="M254 78V136" marker-end="url(#d-idem-bank-red)"/><g class="box user" data-id="b"><rect x="14" y="19" width="136" height="58" rx="6"/><text x="82" y="44.0" font-size="16" text-anchor="middle"><tspan x="82">Your database</tspan><tspan x="82" dy="19.2">“started”</tspan></text></g><g class="box net" data-id="c"><rect x="192" y="19" width="124" height="58" rx="6"/><text x="254" y="44.0" font-size="16" text-anchor="middle"><tspan x="254">Bank charges</tspan><tspan x="254" dy="19.2">the card</tspan></text></g><g class="box new" data-id="f"><rect x="341" y="19" width="130" height="58" rx="6"/><text x="406" y="44.0" font-size="16" text-anchor="middle"><tspan x="406">Your database</tspan><tspan x="406" dy="19.2">“finished”</tspan></text></g><g class="box gone" data-id="x"><rect x="164" y="139" width="180" height="58" rx="6"/><text x="254" y="164.0" font-size="16" text-anchor="middle"><tspan x="254">Still “started”:</tspan><tspan x="254" dy="19.2">ask the bank again</tspan></text></g><text x="46" y="99.3" font-size="15" class="small"><tspan x="46">1. Before</tspan></text><text x="372" y="99.3" font-size="15" class="small"><tspan x="372">3. After</tspan></text><text x="266" y="113.3" font-size="15" class="small"><tspan x="266">Server stops</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The key is saved first</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Another company</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The answer is saved too</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>It is unclear what happened</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>2. Call the bank, with the key</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>The bank answers</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red dash" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>The server stops during the call</span></li></ul></div></figure>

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
