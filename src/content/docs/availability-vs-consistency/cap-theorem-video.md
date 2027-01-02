---
title: "The CAP theorem video: notes"
prev: {"link":"/system-design-interactive/availability-vs-consistency/","label":"Availability vs consistency"}
next: {"link":"/system-design-interactive/consistency-patterns/","label":"Consistency patterns"}
---

You open a tiny bank with one customer and two cash machines. One evening, the cable between the two machines breaks. Your customer walks up to one of them and asks for $80. The machine can't check what has happened at the other one, so should it hand over the money or not?

If you can answer that question, you already understand the CAP theorem. These notes follow the video [The CAP theorem](https://www.youtube.com/watch?v=k-Yaq8AHlFA) (7 minutes) in its own order, rewritten in plain words. Times like [0:35](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=35s) open the video at that point.

## What CAP means

[0:00](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=0s) We build systems out of many machines because we want them to be more reliable than a single machine. This raises a natural question, which is whether there is a limit to how reliable they can be. The CAP theorem, which was first stated by Eric Brewer, describes one such limit. Its name comes from three words.

| Letter | What it stands for | What it means in plain words |
|---|---|---|
| **C** | Consistency | Every copy of the data shows the same, latest value. |
| **A** | Availability | Every request gets a useful answer. |
| **P** | Partition tolerance | The system can cope when its machines can't reach each other. |

These words are easier to understand with a story, so let's go back to the bank.

## A bank with two ATMs

[0:35](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=35s) Your cash machines, or ATMs, can do three things. They accept deposits, they pay out withdrawals, and they show the balance. The bank has one important rule, which is that **the balance must never go below zero**.

To save money, you didn't buy a central computer. Instead, each ATM keeps its own copy of the balance, and the two ATMs talk to each other.

<figure class="sketch"><div><svg class="diagram" data-original="cap-ok" viewBox="0 0 480 220" style="max-width:600px" role="group" aria-label="A customer uses ATM 1. ATM 1 and ATM 2 are connected, and both show a balance of 100 dollars."><defs><marker id="d-cap-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-cap-ok-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="u a" d="M100 62V127" marker-end="url(#d-cap-ok)"/><path class="edge c-green" data-ends="- -" d="M194 165H286" marker-start="url(#d-cap-ok-green)" marker-end="url(#d-cap-ok-green)"/><g class="box user" data-id="u"><rect x="35" y="11" width="130" height="50" rx="6"/><text x="100" y="42.6" font-size="19" text-anchor="middle"><tspan x="100">Customer</tspan></text></g><g class="box app" data-id="a"><rect x="10" y="130" width="180" height="70" rx="6"/><text x="100" y="160.3" font-size="19" text-anchor="middle"><tspan x="100">ATM 1</tspan><tspan x="100" dy="22.8">Balance: $100</tspan></text></g><g class="box app" data-id="b"><rect x="290" y="130" width="180" height="70" rx="6"/><text x="380" y="160.3" font-size="19" text-anchor="middle"><tspan x="380">ATM 2</tspan><tspan x="380" dy="22.8">Balance: $100</tspan></text></g><text x="214" y="145.3" font-size="15" class="small"><tspan x="214">In sync</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The customer</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>An ATM with its own copy of the balance</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/><path class="head c-green" d="M10 4L1 9L10 14z"/></svg><span>The ATMs can talk to each other</span></li></ul></div></figure>

[1:09](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=69s) As long as the green link works, life is easy. When the customer uses one ATM, it updates the balance on both machines before it finishes. Both copies always match, and the customer always gets an answer. The system is consistent **and** available at the same time.

## When something breaks

[1:28](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=88s) There are three ways in which this can go wrong.

1. The ATM in front of the customer may be broken. There is not much you can do about that.
2. The ATM in front of the customer works, but the other one is broken.
3. Both ATMs work, but the network between them is down or too slow.

The interesting part is that your ATM can't tell the second problem from the third. All it knows is that it asked the other ATM a question and no answer came back. This situation is called a **partition**.

<figure class="sketch"><div><svg class="diagram" data-original="cap-split" viewBox="0 0 480 220" style="max-width:600px" role="group" aria-label="A customer wants 80 dollars from ATM 1. ATM 1 cannot reach ATM 2. Both still show a balance of 100 dollars."><defs><marker id="d-cap-split" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-cap-split-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="u a" d="M100 62V127" marker-end="url(#d-cap-split)"/><path class="edge dash c-red" data-ends="- -" d="M192 165H288"/><g class="box user" data-id="u"><rect x="35" y="11" width="130" height="50" rx="6"/><text x="100" y="42.6" font-size="19" text-anchor="middle"><tspan x="100">Customer</tspan></text></g><g class="box app" data-id="a"><rect x="10" y="130" width="180" height="70" rx="6"/><text x="100" y="160.3" font-size="19" text-anchor="middle"><tspan x="100">ATM 1</tspan><tspan x="100" dy="22.8">Balance: $100</tspan></text></g><g class="box app" data-id="b"><rect x="290" y="130" width="180" height="70" rx="6"/><text x="380" y="160.3" font-size="19" text-anchor="middle"><tspan x="380">ATM 2</tspan><tspan x="380" dy="22.8">Balance: $100</tspan></text></g><text x="114" y="99.3" font-size="15" class="small"><tspan x="114">"I want $80"</tspan></text><text x="202" y="145.3" font-size="15" class="small"><tspan x="202">No answer</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The customer</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>An ATM with its own copy of the balance</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red dash" d="M1 9H33"/></svg><span>The ATMs cannot reach each other</span></li></ul></div></figure>

## The choice

[2:33](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=153s) The customer is still standing there and asking for $80. Your ATM has to do something, and it has only two choices.

<figure class="sketch"><div><svg class="diagram" data-original="cap-choice" viewBox="0 0 480 262" style="max-width:600px" role="group" aria-label="If the ATM chooses consistency, it refuses, and both ATMs still show 100 dollars. If it chooses availability, it pays 80 dollars, so ATM 1 shows 20 dollars while ATM 2 still shows 100 dollars, which is out of date."><defs><marker id="d-cap-choice" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-cap-choice-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge dash c-red" data-ends="- -" d="M192 76H288"/><path class="edge dash c-red" data-ends="- -" d="M192 216H288"/><g class="box app" data-id="a"><rect x="10" y="42" width="180" height="68" rx="6"/><text x="100" y="71.3" font-size="19" text-anchor="middle"><tspan x="100">ATM 1</tspan><tspan x="100" dy="22.8">Balance: $100</tspan></text></g><g class="box app" data-id="b"><rect x="290" y="42" width="180" height="68" rx="6"/><text x="380" y="71.3" font-size="19" text-anchor="middle"><tspan x="380">ATM 2</tspan><tspan x="380" dy="22.8">Balance: $100</tspan></text></g><g class="box new" data-id="c"><rect x="10" y="182" width="180" height="68" rx="6"/><text x="100" y="211.3" font-size="19" text-anchor="middle"><tspan x="100">ATM 1</tspan><tspan x="100" dy="22.8">Balance: $20</tspan></text></g><g class="box gone" data-id="d"><rect x="290" y="182" width="180" height="68" rx="6"/><text x="380" y="211.3" font-size="19" text-anchor="middle"><tspan x="380">ATM 2</tspan><tspan x="380" dy="22.8">Balance: $100</tspan></text></g><text x="10" y="25.3" font-size="15" class="small"><tspan x="10">Consistent: ATM 1 refuses to pay, so both still match.</tspan></text><text x="10" y="165.3" font-size="15" class="small"><tspan x="10">Available: ATM 1 pays $80, so they no longer match.</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A balance that is correct</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A balance that has just been changed</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A balance that is now out of date</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red dash" d="M1 9H33"/></svg><span>The broken link</span></li></ul></div></figure>

**It can choose consistency.** The ATM says "Sorry, I can't do that right now", and it refuses every deposit and withdrawal until the link is back. The top half of the picture shows the result. Both machines still show $100, so they match, but the customer goes home without any money. A system that behaves like this is called CP.

**It can choose availability.** The ATM says "I'll do my best" and pays out the $80. It writes down what happened, so it can tell the other ATM later. The bottom half of the picture shows the result. The customer is happy, but ATM 2 still shows $100, and that is no longer true. If somebody now takes money from ATM 2, the balance could go below zero. A system that behaves like this is called AP.

[3:41](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=221s) **That is the whole CAP theorem.** As long as there is no partition, you can have both consistency and availability. During a partition, you have to choose one of them.

You will often hear people say that you can "pick two of the three", but this is a little misleading. You can't choose to have a network that never fails. The real choice is between consistency and availability, and you only have to make it while the problem lasts.

## It isn't all or nothing

[3:59](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=239s) Real systems don't have to go completely one way or the other, because they can choose *how much* of each they want. During a partition, your ATMs could offer some services and refuse others.

| What the ATMs could do | What you gain | What you risk |
|---|---|---|
| They could accept deposits only. | The customer gets some service, and the balance can't go below zero. | The two balances still differ for a while. |
| They could also show the balance with a note that says "this may not be up to date". | The customer gets more service. | The number on the screen may be wrong. |
| They could also pay out small amounts, a few at a time. | The customer gets almost full service. | The balance can go below zero, but only by a little. |
| They could pay out everything and repair the damage later, by charging a fee or asking for the money back. | The customer gets full service. | You may lose money and annoy your customers. |

[5:08](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=308s) Each extra service means extra work, so you should ask whether it's worth it. Consistent designs are usually simpler to build, to understand and to use.

## Joining the two copies again

[5:27](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=327s) When the link comes back, the two ATMs have to agree again. Suppose that ATM 1 paid out $80 while it was alone, and ATM 2 accepted a deposit of $50.

<figure class="sketch"><div><svg class="diagram" data-original="cap-join" viewBox="0 0 480 262" style="max-width:600px" role="group" aria-label="While the link was down, ATM 1 paid out 80 dollars and ATM 2 accepted a deposit of 50 dollars. When the link returns, they exchange these changes, and both show 70 dollars."><defs><marker id="d-cap-join" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-cap-join-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M192 62H286" marker-end="url(#d-cap-join-blue)"/><path class="edge c-blue" data-ends="- -" d="M288 90H194" marker-end="url(#d-cap-join-blue)"/><path class="edge" data-ends="a c" d="M100 111V179" marker-end="url(#d-cap-join)"/><path class="edge" data-ends="b d" d="M380 111V179" marker-end="url(#d-cap-join)"/><g class="box app" data-id="a"><rect x="10" y="42" width="180" height="68" rx="6"/><text x="100" y="71.3" font-size="19" text-anchor="middle"><tspan x="100">ATM 1</tspan><tspan x="100" dy="22.8">Paid out $80</tspan></text></g><g class="box app" data-id="b"><rect x="290" y="42" width="180" height="68" rx="6"/><text x="380" y="71.3" font-size="19" text-anchor="middle"><tspan x="380">ATM 2</tspan><tspan x="380" dy="22.8">Received $50</tspan></text></g><g class="box new" data-id="c"><rect x="10" y="182" width="180" height="68" rx="6"/><text x="100" y="211.3" font-size="19" text-anchor="middle"><tspan x="100">ATM 1</tspan><tspan x="100" dy="22.8">Balance: $70</tspan></text></g><g class="box new" data-id="d"><rect x="290" y="182" width="180" height="68" rx="6"/><text x="380" y="211.3" font-size="19" text-anchor="middle"><tspan x="380">ATM 2</tspan><tspan x="380" dy="22.8">Balance: $70</tspan></text></g><text x="10" y="25.3" font-size="15" class="small"><tspan x="10">Both started at $100. The link is back.</tspan></text><text x="172" y="157.3" font-size="15" class="small"><tspan x="172">100 − 80 + 50 = 70</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>What each ATM did while it was alone</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The balance after joining the changes</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Each ATM sends its changes to the other</span></li></ul></div></figure>

For a bank balance, this is easy to solve. Each ATM sends its changes to the other, and both of them add the deposits and subtract the withdrawals. Both machines end up with $70.

For more complex data, it can be very hard or even impossible. If you have ever had to fix a merge conflict in Git, you know how this feels.

## Other ways to stay available

[5:45](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=345s) You don't always have to give up consistency to keep your system running, because you can also make failures happen less often. Backup batteries protect you from power cuts. You can protect your network cables better, and you can add a second network connection. Better testing also helps, because many outages are caused by bugs and not by broken cables.

## Which one should you choose?

[6:19](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=379s) The answer depends on how often you expect your machines to be cut off from each other.

If all your machines are in one data center, the network rarely fails there. You may decide to build a simple, consistent system and accept that it goes down on the rare day when the network does.

If people need to work while they are offline, as they do in Google Docs, you can't make that choice. You need availability, and you also need a way to combine everybody's changes afterwards.

**In an interview, it isn't enough to say "CP" or "AP".** Explain what the user will see during the failure, and why that is acceptable for this product.

## Check yourself

Try to answer these in your own words before you open the answers.

1. Why can't an ATM tell a broken ATM from a broken network?
2. Can a system be both consistent and available? When?
3. What would you choose during a partition for payments, for a "like" counter and for shared notes?
4. Why is it easier to combine two bank balances than two versions of a document?

<details>
<summary>Show the answers</summary>

**Question 1:** Both problems look the same from the outside. The ATM asks a question, and no answer comes back.

**Question 2:** Yes, it can, as long as the machines can reach each other. The choice only appears during a partition.

**Question 3:** For payments, consistency is the better choice, because spending the same money twice is worse than a short wait. For a "like" counter, availability is better, because nobody is hurt by a number that is slightly wrong for a minute. For shared notes, availability is better too, because people can keep writing while you combine their changes later.

**Question 4:** Deposits and withdrawals can simply be added and subtracted in any order. Two people may have changed the same sentence of a document in different ways, and no simple sum can tell you which version is right.

</details>
