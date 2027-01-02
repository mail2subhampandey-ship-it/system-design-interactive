---
title: "The CAP theorem video: notes"
prev: {"link":"/system-design-interactive/availability-vs-consistency/","label":"Availability vs consistency"}
next: {"link":"/system-design-interactive/consistency-patterns/","label":"Consistency patterns"}
---

These notes follow the video [The CAP theorem](https://www.youtube.com/watch?v=k-Yaq8AHlFA) (7 minutes) in its own order, rewritten in plain words. Times like [0:35](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=35s) open the video at that point.

**The video in one idea:** when two machines can't talk to each other, you must choose. Either refuse the request and stay correct, or answer it and risk being wrong for a while.

## What CAP means

[0:00](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=0s) We build distributed systems to be more reliable than one machine. Is there a limit to how reliable they can be? The CAP theorem, first stated by Eric Brewer, describes one.

| Letter | Stands for | In plain words |
|---|---|---|
| **C** | Consistency | Every copy shows the same, latest data |
| **A** | Availability | Every request gets a useful answer |
| **P** | Partition tolerance | The system copes when its machines can't reach each other |

## A bank with two ATMs

[0:35](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=35s) You start a tiny bank: one customer and two ATMs. An ATM can take deposits, give withdrawals and show the balance. **The rule:** the balance must never go below zero.

To save money, there is no central computer. Each ATM keeps its own copy of the balance.

<svg class="diagram" data-original="cap-ok" viewBox="0 0 480 220" style="max-width:600px" role="group" aria-label="A customer uses ATM 1. ATM 1 and ATM 2 are connected, and both show a balance of 100."><defs><marker id="d-cap-ok" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="u a" d="M100 62V127" marker-end="url(#d-cap-ok)"/><path class="edge" data-ends="a b" d="M194 165H286" marker-start="url(#d-cap-ok)" marker-end="url(#d-cap-ok)"/><g class="box user" data-id="u"><rect x="35" y="11" width="130" height="50" rx="6"/><text x="100" y="42.6" font-size="19" text-anchor="middle"><tspan x="100">Customer</tspan></text></g><g class="box app" data-id="a"><rect x="10" y="130" width="180" height="70" rx="6"/><text x="100" y="160.3" font-size="19" text-anchor="middle"><tspan x="100">ATM 1</tspan><tspan x="100" dy="22.8">Balance: $100</tspan></text></g><g class="box app" data-id="b"><rect x="290" y="130" width="180" height="70" rx="6"/><text x="380" y="160.3" font-size="19" text-anchor="middle"><tspan x="380">ATM 2</tspan><tspan x="380" dy="22.8">Balance: $100</tspan></text></g><text x="214" y="145.3" font-size="15" class="small"><tspan x="214">In sync</tspan></text></svg>

[1:09](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=69s) When everything works, it's easy. A customer uses one ATM, both balances are updated, and then the transaction finishes. The system is consistent **and** available.

## When something breaks

[1:28](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=88s) There are three ways it can fail:

1. The ATM in front of you is broken. Not much can be done.
2. Your ATM works, but the other one is broken.
3. Both ATMs work, but the network between them is down or too slow.

Your ATM can't tell 2 and 3 apart. All it knows is: "I asked the other ATM and got no answer." That is a **partition**.

<svg class="diagram" data-original="cap-split" viewBox="0 0 480 220" style="max-width:600px" role="group" aria-label="A customer wants 80 from ATM 1. ATM 1 cannot reach ATM 2. Both still show a balance of 100."><defs><marker id="d-cap-split" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="u a" d="M100 62V127" marker-end="url(#d-cap-split)"/><path class="edge dash" data-ends="a b" d="M192 165H288"/><g class="box user" data-id="u"><rect x="35" y="11" width="130" height="50" rx="6"/><text x="100" y="42.6" font-size="19" text-anchor="middle"><tspan x="100">Customer</tspan></text></g><g class="box app" data-id="a"><rect x="10" y="130" width="180" height="70" rx="6"/><text x="100" y="160.3" font-size="19" text-anchor="middle"><tspan x="100">ATM 1</tspan><tspan x="100" dy="22.8">Balance: $100</tspan></text></g><g class="box app" data-id="b"><rect x="290" y="130" width="180" height="70" rx="6"/><text x="380" y="160.3" font-size="19" text-anchor="middle"><tspan x="380">ATM 2</tspan><tspan x="380" dy="22.8">Balance: $100</tspan></text></g><text x="114" y="99.3" font-size="15" class="small"><tspan x="114">"I want $80"</tspan></text><text x="202" y="145.3" font-size="15" class="small"><tspan x="202">No answer</tspan></text></svg>

## The choice

[2:33](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=153s) Your ATM has a customer waiting and can't reach the other one. What should it do?

| | Consistent design (CP) | Available design (AP) |
|---|---|---|
| **The ATM says** | "Sorry, I can't do that right now" | "I'll do my best" |
| **What happens** | No deposits or withdrawals until the link is back | It records what you do, and tells the other ATM later |
| **Good** | The balances always match | The customer can carry on |
| **Bad** | The customer can't use the bank | The balances differ for a while, and could go below zero |

[3:41](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=221s) **That is the CAP theorem.** With no partition, you can have both. During a partition, you have to choose one.

So "pick two of three" is a little misleading. You can't choose to have no network problems, so the real choice is between C and A, and only while the problem lasts.

## It isn't all or nothing

[3:59](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=239s) Real systems choose *how much* of each. During a partition, the ATMs could:

| Option | What you gain | What you risk |
|---|---|---|
| Accept deposits only | Some service, and never below zero | The balances still differ |
| Also show the balance, marked "may not be up to date" | More service | The number may be wrong |
| Also allow small withdrawals, a few at a time | Nearly full service | The balance can go below zero, but only a little |
| Fix it afterwards, with fees or by asking for the money back | Full service | Unhappy customers and lost money |

[5:08](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=308s) **How much extra work is it worth?** Consistent designs are usually simpler to build, understand and use.

## Joining the two copies again

[5:27](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=327s) When the link returns, the two ATMs must agree. For a bank balance that is easy: add the deposits and subtract the withdrawals from both.

For more complex data it can be very hard, or impossible. If you have ever fixed a git merge conflict, you know the feeling.

## Other ways to stay available

[5:45](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=345s) You don't have to give up consistency. You can also make failures rarer:

- Backup batteries, for power cuts
- Better-protected network cables
- A second network connection
- Better testing, so fewer bugs cause outages

## Which one should you choose?

[6:19](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=379s) It depends on how often you expect to be cut off.

- **All your machines are in one data center.** The network rarely fails there. You may choose a simple consistent system and accept that it goes down when the network does.
- **People must be able to work offline**, as in Google Docs. You need availability, and a way to combine the changes later.

**In an interview,** don't just say "CP" or "AP". Say what the user sees during the failure, and why that is acceptable for this product.

## Check yourself

1. Why can't an ATM tell a broken ATM from a broken network?
2. Can a system be both consistent and available? When?
3. Payments, a "like" counter and shared notes: what would you choose for each during a partition?
4. Why is a bank balance easier to combine than a document?

<details>
<summary>One answer to question 3</summary>

- **Payments:** consistent. Spending the same money twice is worse than a short wait.
- **"Like" counter:** available. A count that is slightly wrong for a minute hurts nobody.
- **Shared notes:** available. Let people keep writing and combine the changes later.

</details>
