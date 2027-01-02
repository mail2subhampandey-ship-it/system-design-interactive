# The CAP theorem video: notes

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/availability-vs-consistency/cap-theorem-video/
Our own notes, based on the work linked below.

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

*Diagram: A customer uses ATM 1. ATM 1 and ATM 2 are connected, and both show a balance of 100 dollars.*

[1:09](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=69s) As long as the green link works, life is easy. When the customer uses one ATM, it updates the balance on both machines before it finishes. Both copies always match, and the customer always gets an answer. The system is consistent **and** available at the same time.

## When something breaks

[1:28](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=88s) There are three ways in which this can go wrong.

1. The ATM in front of the customer may be broken. There is not much you can do about that.
2. The ATM in front of the customer works, but the other one is broken.
3. Both ATMs work, but the network between them is down or too slow.

The interesting part is that your ATM can't tell the second problem from the third. All it knows is that it asked the other ATM a question and no answer came back. This situation is called a **partition**.

*Diagram: A customer wants 80 dollars from ATM 1. ATM 1 cannot reach ATM 2. Both still show a balance of 100 dollars.*

## The choice

[2:33](https://www.youtube.com/watch?v=k-Yaq8AHlFA&t=153s) The customer is still standing there and asking for $80. Your ATM has to do something, and it has only two choices.

*Diagram: If the ATM chooses consistency, it refuses, and both ATMs still show 100 dollars. If it chooses availability, it pays 80 dollars, so ATM 1 shows 20 dollars while ATM 2 still shows 100 dollars, which is out of date.*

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

*Diagram: While the link was down, ATM 1 paid out 80 dollars and ATM 2 accepted a deposit of 50 dollars. When the link returns, they exchange these changes, and both show 70 dollars.*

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
