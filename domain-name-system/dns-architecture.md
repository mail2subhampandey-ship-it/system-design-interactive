# DNS architecture: notes

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/domain-name-system/dns-architecture/
Our own notes, based on the work linked below.

You type `www.example.com` and press Enter, and a moment later the page appears. In that moment, your computer has found one particular machine among billions, even though you only gave it a name. It did this without a central phone book, because there isn't one. So who knew the answer?

The system that does this is called DNS, the Domain Name System. Its trick is that **no single computer knows every name on the internet**. Each server knows only a small part, and it also knows who to ask about the rest. Everybody then remembers the recent answers for a while, so most questions never have to travel far.

These notes explain how DNS is built and what happens during a lookup, in plain words. They are adapted from the Wikipedia article [Domain Name System](https://en.wikipedia.org/w/index.php?title=Domain_Name_System&oldid=1393871993) by its contributors, shortened and rewritten, and they are shared under the same licence, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## The name tree

We normally read a domain name from left to right, but DNS reads it **from right to left**. Each part between the dots is called a label, and each label to the left is a smaller area inside the one on its right. When you draw all the names like this, you get a tree.

*Diagram: The name tree. The root is at the top, with com and org below it. Below com is example.com, which contains www.example.com and mail.example.com. Below org is wikipedia.org. The path from the root to www.example.com is highlighted.*

Follow the blue path from the top, and you can see how the name `www.example.com` is built.

| Part of `www.example.com` | What it is |
|---|---|
| An invisible dot at the very end | This is the **root**, which is the top of the tree. |
| `com` | This is the **top-level domain**, or TLD. |
| `example` | This is a domain inside `com`, and somebody owns it. |
| `www` | This is a subdomain inside `example.com`. |

There are a few rules for names. A label can have up to 63 characters, and a full name can have up to 253. The names of computers use letters, digits and hyphens, and it makes no difference whether you type capital letters or small ones.

## Who is in charge of what

Nobody could manage the whole tree alone, so it's split into **zones**. A zone is a part of the tree that one owner manages.

An owner can also hand over a part of their zone to somebody else, and this is called **delegation**. The `com` zone, for example, doesn't know the address of `www.example.com`. It only stores a short note, called an NS record, that says "if you want to know about `example.com`, ask these servers".

The real data of a zone is held by two kinds of servers. Both of them are **authoritative**, which means that their answer comes from the source and not from somebody's memory.

- **The primary server holds the original records.** This is where you make your changes.
- **The secondary servers keep identical copies, which are updated automatically.** If one server fails, the others can still answer.

## What happens in a lookup

Now let's follow one question from start to finish. Somebody opens `www.example.com`, and we'll assume that nobody has asked for it recently, so nothing is remembered yet.

*Diagram: A DNS lookup. 1: your device asks the resolver. 2 and 3: the resolver asks a root server, which points to the com servers. 4 and 5: it asks a com server, which points to the example.com server. 6 and 7: it asks the example.com server, which gives the address. 8: the resolver answers your device.*

The blue arrows are questions. The orange arrows are helpful answers that only say who to ask next, and the green arrows carry the real address.

1. Your device asks its **resolver**. This is a server that does the searching for you, and it's usually run by your internet provider, by your company or by a public DNS service.
2. The resolver asks a **root server**.
3. The root server doesn't know the address, but it says which servers look after `com`.
4. The resolver asks one of the **`com` servers**.
5. That server doesn't know the address either, but it says which servers look after `example.com`.
6. The resolver asks the **`example.com` server**.
7. That server is authoritative for the name, so it gives the real address.
8. The resolver remembers the answer and passes it on to your device.

### Recursive and iterative queries

If you look at the picture again, you will notice that there are two different kinds of questions. Interviewers like to ask about this.

In step 1, your device says "please find the final answer for me" and then simply waits. This is a **recursive** query, and the server that is asked does all the work.

In steps 2, 4 and 6, the resolver says "tell me what you know, or tell me who I should ask next". These are **iterative** queries, and here the one who asks does the work.

## Caching

If every lookup really started at the root, the root servers would be overloaded. To prevent this, your browser, your operating system and your resolver all remember the answers they have seen. Only a small share of all lookups ever reaches the root.

Of course, nobody should remember an answer forever, because addresses change. Every record therefore has a **TTL**, which stands for "time to live". It's a number of seconds that says how long others may keep the answer.

| | A long TTL, such as a day | A short TTL, such as a few minutes |
|---|---|---|
| **What is good about it?** | There are fewer questions, and the answers come faster. | Your changes reach people quickly. |
| **What is bad about it?** | People keep using the old address after you change it. | Your servers have to answer more questions. |

This matters a lot on the day you move your website to a new server. You should lower the TTL first, and then wait until the old TTL has run out everywhere. After that you can make the change and check that it works, and finally you can raise the TTL again.

The answer "this name doesn't exist" is remembered too. This explains why a name that you have just created can seem to be missing for a while.

**You can't control this completely.** Some resolvers ignore your TTL, so a few visitors may still arrive at the old address for longer than you planned.

## Records you will use

A zone can store several types of records, and each type answers a different question.

| Record | What it stores | When you would use it |
|---|---|---|
| **A** | An IPv4 address | You want to point a name to a server. |
| **AAAA** | An IPv6 address | You want to do the same for IPv6. |
| **CNAME** | Another name | You want `www.example.com` to follow `example.com`. |
| **NS** | The name servers of a zone | You want to delegate a part of the tree. |
| **MX** | The mail servers of a domain | You want to receive email. |
| **TXT** | Free text | You want to prove that you own a domain. |
| **PTR** | The name that belongs to an IP address | You want to do a lookup in reverse. |
| **SOA** | Basic facts about a zone | The servers use it to manage the copies of the zone. |

One name can have several A records. The server can then change their order in each answer, which spreads the visitors over several machines. This is called **round robin DNS**. It is easy to set up, but it doesn't check whether each of those machines is still working.

### Glue records

There is a small puzzle hidden in delegation. Suppose that the name server for `example.org` is called `ns1.example.org`. To find anything inside `example.org`, you have to ask `ns1`. But `ns1` is itself inside `example.org`, so you can't find it until you have already found it. You would go round in a circle forever.

The `org` servers solve this by sending you the address of `ns1` together with the delegation. That extra address is called a **glue record**.

## How the messages travel

DNS questions can travel in several ways, and the main difference is whether other people can read them on the way.

| Way | Port | Is it encrypted? |
|---|---|---|
| **Classic DNS** over UDP | 53 | No |
| **Classic DNS** over TCP, which is used for long answers and for copying zones | 53 | No |
| **DNS over TLS**, or DoT | 853 | Yes |
| **DNS over HTTPS**, or DoH | 443, the same as normal web traffic | Yes |

Classic DNS normally uses UDP because it doesn't have to open a connection first. For one small question and one small answer, opening a connection would only waste time.

## What can go wrong

Almost everything on the internet starts with a DNS lookup, so problems with DNS can be serious.

- **An attacker can plant a false address.** In an attack called cache poisoning, somebody tricks a resolver into remembering a wrong address, and its users are sent to the wrong site. **DNSSEC** protects against this by adding signatures, so that a resolver can check whether an answer is genuine.
- **Other people can see which names you look up.** Classic DNS isn't encrypted, so anyone on the same network can read your questions. DoT and DoH hide them from the network, but the resolver itself still sees everything.
- **Names can look alike.** `paypal.com` and `paypa1.com` are two different domains, although you have to look closely to notice it.
- **Your DNS provider can be attacked.** Your own servers can be perfectly healthy, and still nobody can reach them, because nobody can find their address. Large sites often use two providers for this reason.

## Try it in your terminal

You can watch all of this happen on your own computer. On Mac or Linux, you can use a tool called `dig`. On Windows, `nslookup www.example.com` gives you a simple lookup.

```bash
# The address, and the seconds left before the answer expires
dig www.example.com

# Every step, starting from the root servers
dig +trace www.example.com

# Which name servers look after the domain
dig NS example.com

# Ask a particular resolver
dig @1.1.1.1 www.example.com

# Reverse lookup: which name belongs to this address
dig -x 1.1.1.1
```

Run the first command twice and look at the number before `IN`. If it has gone down, you are seeing an answer that the resolver remembered, and the number is the time that is left before it forgets.

## Check yourself

Try to answer these in your own words before you open the answers.

1. Why does the resolver ask a `com` server first, and not go straight to `example.com`?
2. Which step in the lookup is recursive?
3. You will move your site on Friday, and your TTL is one day. What should you do by Wednesday or Thursday?
4. Why is a glue record needed?
5. Your servers are fine, but nobody can open your site. How could DNS be the cause?

<details>
<summary>Show the answers</summary>

**Question 1:** At the start, the resolver doesn't know which servers look after `example.com`. The `com` servers are the ones who can tell it.

**Question 2:** Step 1 is recursive, because your device asks for the final answer and lets the resolver do the work.

**Question 3:** You should lower the TTL, for example to five minutes, and you should do it **at least one day before the move**. The answers that were saved with the old TTL of one day will then have expired before Friday.

**Question 4:** Sometimes the name server of a domain has a name inside that same domain. Without the extra address, you would have to find the domain before you could find the server that tells you where the domain is.

**Question 5:** Your DNS provider may be down or under attack, so people can't find your address. Your record could also be wrong, or people could still remember an old address.

</details>
