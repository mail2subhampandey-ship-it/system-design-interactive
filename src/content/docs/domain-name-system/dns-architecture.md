---
title: "DNS architecture: notes"
prev: {"link":"/system-design-interactive/domain-name-system/","label":"Domain name system"}
next: {"link":"/system-design-interactive/content-delivery-network/","label":"Content delivery network"}
---

These notes explain how DNS is built and what happens in a lookup, in plain words. They are adapted from the Wikipedia article [Domain Name System](https://en.wikipedia.org/w/index.php?title=Domain_Name_System&oldid=1393871993) by its contributors, shortened and rewritten, and are shared under the same licence, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

**DNS in one idea:** no single computer knows every name on the internet. Each server knows a small part and who to ask next, and everyone remembers recent answers.

## The name tree

Read a domain name from **right to left**. Each part is called a label, and each label to the left is a smaller area inside the one to its right.

<svg class="diagram" data-original="dns-tree" viewBox="0 0 500 410" style="max-width:600px" role="group" aria-label="The name tree. The root is at the top. Below it are com and org. Below com is example.com, which contains www.example.com and mail.example.com. Below org is wikipedia.org."><defs><marker id="d-dns-tree" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="r c" d="M250 62C250 89.5 160 89.5 160 117" marker-end="url(#d-dns-tree)"/><path class="edge" data-ends="r o" d="M290 62C290 89.5 410 89.5 410 117" marker-end="url(#d-dns-tree)"/><path class="edge" data-ends="c e" d="M160 171V227" marker-end="url(#d-dns-tree)"/><path class="edge" data-ends="o k" d="M410 171V227" marker-end="url(#d-dns-tree)"/><path class="edge" data-ends="e w" d="M135 281C135 308.5 85 308.5 85 336" marker-end="url(#d-dns-tree)"/><path class="edge" data-ends="e m" d="M185 281C185 308.5 245 308.5 245 336" marker-end="url(#d-dns-tree)"/><g class="box net" data-id="r"><rect x="215" y="11" width="110" height="50" rx="6"/><text x="270" y="42.6" font-size="19" text-anchor="middle"><tspan x="270">Root</tspan></text></g><g class="box net" data-id="c"><rect x="105" y="120" width="110" height="50" rx="6"/><text x="160" y="151.7" font-size="19" text-anchor="middle"><tspan x="160">com</tspan></text></g><g class="box net" data-id="o"><rect x="355" y="120" width="110" height="50" rx="6"/><text x="410" y="151.7" font-size="19" text-anchor="middle"><tspan x="410">org</tspan></text></g><g class="box app" data-id="e"><rect x="80" y="230" width="160" height="50" rx="6"/><text x="160" y="261.6" font-size="19" text-anchor="middle"><tspan x="160">example.com</tspan></text></g><g class="box app" data-id="k"><rect x="330" y="230" width="160" height="50" rx="6"/><text x="410" y="261.6" font-size="19" text-anchor="middle"><tspan x="410">wikipedia.org</tspan></text></g><g class="box user" data-id="w"><rect x="15" y="339" width="140" height="62" rx="6"/><text x="85" y="365.3" font-size="19" text-anchor="middle"><tspan x="85">www.</tspan><tspan x="85" dy="22.8">example.com</tspan></text></g><g class="box user" data-id="m"><rect x="175" y="339" width="140" height="62" rx="6"/><text x="245" y="365.3" font-size="19" text-anchor="middle"><tspan x="245">mail.</tspan><tspan x="245" dy="22.8">example.com</tspan></text></g></svg>

| Part of `www.example.com` | What it is |
|---|---|
| (an invisible dot at the end) | The **root**, the top of the tree |
| `com` | The **top-level domain** (TLD) |
| `example` | A domain inside `com` |
| `www` | A subdomain inside `example.com` |

**Rules for names:** a label can have up to 63 characters, and a full name up to 253. Host names use letters, digits and hyphens, and capital letters make no difference.

## Who is in charge of what

The tree is split into **zones**. A zone is a part of the tree that one owner manages.

An owner can hand part of their zone to someone else. This is **delegation**. The `com` zone doesn't know the address of `www.example.com`. It only stores an NS record that says "for `example.com`, ask these servers".

Two kinds of server hold a zone's real data. Both are **authoritative**, which means their answer comes from the source and not from a cache:

- **Primary:** holds the original records. You make changes here.
- **Secondary:** keeps an identical copy, updated automatically. If one server fails, the others can still answer.

## What happens in a lookup

Someone opens `www.example.com`, and nothing is cached yet.

<svg class="diagram" data-original="dns-lookup" viewBox="0 0 480 450" style="max-width:620px" role="group" aria-label="A DNS lookup. 1: your device asks the resolver. 2 and 3: the resolver asks a root server, which points to the com servers. 4 and 5: it asks a com server, which points to the example.com server. 6 and 7: it asks the example.com server, which gives the address. 8: the resolver answers your device."><defs><marker id="d-dns-lookup" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="d r" d="M80 69V220" marker-end="url(#d-dns-lookup)"/><path class="edge" data-ends="r d" d="M110 222V71" marker-end="url(#d-dns-lookup)"/><path class="edge" data-ends="r o" d="M130 222C150 120 220 108 297 108" marker-end="url(#d-dns-lookup)"/><path class="edge" data-ends="o r" d="M299 134C230 140 180 170 158 220" marker-end="url(#d-dns-lookup)"/><path class="edge" data-ends="r c" d="M171 242H297" marker-end="url(#d-dns-lookup)"/><path class="edge" data-ends="c r" d="M299 268H174" marker-end="url(#d-dns-lookup)"/><path class="edge" data-ends="r e" d="M158 289C180 350 230 372 297 376" marker-end="url(#d-dns-lookup)"/><path class="edge" data-ends="e r" d="M299 402C220 402 150 390 130 290" marker-end="url(#d-dns-lookup)"/><g class="box user" data-id="d"><rect x="20" y="12" width="150" height="56" rx="6"/><text x="95" y="46.6" font-size="19" text-anchor="middle"><tspan x="95">Your device</tspan></text></g><g class="box cache" data-id="r"><rect x="20" y="223" width="150" height="64" rx="6"/><text x="95" y="261.6" font-size="19" text-anchor="middle"><tspan x="95">Resolver</tspan></text></g><g class="box net" data-id="o"><rect x="300" y="95" width="170" height="60" rx="6"/><text x="385" y="131.7" font-size="19" text-anchor="middle"><tspan x="385">Root server</tspan></text></g><g class="box net" data-id="c"><rect x="300" y="225" width="170" height="60" rx="6"/><text x="385" y="261.6" font-size="19" text-anchor="middle"><tspan x="385">com server</tspan></text></g><g class="box app" data-id="e"><rect x="300" y="357" width="170" height="66" rx="6"/><text x="385" y="385.3" font-size="19" text-anchor="middle"><tspan x="385">example.com</tspan><tspan x="385" dy="22.8">server</tspan></text></g><text x="60" y="150.3" font-size="15" class="small"><tspan x="60">1</tspan></text><text x="122" y="150.3" font-size="15" class="small"><tspan x="122">8</tspan></text><text x="195" y="103.3" font-size="15" class="small"><tspan x="195">2</tspan></text><text x="232" y="175.3" font-size="15" class="small"><tspan x="232">3</tspan></text><text x="230" y="232.3" font-size="15" class="small"><tspan x="230">4</tspan></text><text x="230" y="289.3" font-size="15" class="small"><tspan x="230">5</tspan></text><text x="232" y="353.3" font-size="15" class="small"><tspan x="232">6</tspan></text><text x="190" y="411.3" font-size="15" class="small"><tspan x="190">7</tspan></text></svg>

1. Your device asks its **resolver**, usually run by your internet provider, company or a public DNS service.
2. The resolver asks a **root server**.
3. The root server doesn't know, but says which servers look after `com`.
4. The resolver asks a **`com` server**.
5. It says which servers look after `example.com`.
6. The resolver asks the **`example.com` server**.
7. That server is authoritative, so it gives the IP address.
8. The resolver saves the answer and passes it to your device.

### Recursive and iterative queries

Interviewers like this difference:

| | Recursive | Iterative |
|---|---|---|
| **Means** | "Get me the final answer" | "Tell me what you know, or who to ask next" |
| **In the picture** | Step 1 | Steps 2, 4 and 6 |
| **Who does the work** | The server being asked | The one asking |

## Caching

If every lookup started at the root, the root servers would be overloaded. So answers are saved in the browser, the operating system and the resolver. Only a small share of lookups ever reach the root.

Every record has a **TTL** (time to live), in seconds. It says how long others may keep the answer.

| | Long TTL (days) | Short TTL (minutes) |
|---|---|---|
| **Good** | Fewer queries, faster answers | Changes reach people quickly |
| **Bad** | People keep the old address after a change | More queries to your servers |

**Moving to a new server?** Lower the TTL first, and wait for the old TTL to run out. Make the change, check it, then raise the TTL again.

"This name doesn't exist" is cached too. That's why a name you have just created can seem to be missing for a while.

**What breaks:** some resolvers ignore your TTL, so a few visitors may reach the old address for longer than you planned.

## Records you will use

| Record | What it stores | Example use |
|---|---|---|
| **A** | An IPv4 address | Point a name to a server |
| **AAAA** | An IPv6 address | The same, for IPv6 |
| **CNAME** | Another name | Make `www.example.com` follow `example.com` |
| **NS** | The name servers of a zone | Delegation |
| **MX** | The mail servers of a domain | Receive email |
| **TXT** | Free text | Prove that you own a domain |
| **PTR** | A name, found from an IP address | Reverse lookup |
| **SOA** | Basic facts about a zone | Managing copies of the zone |

One name can have several A records. The server can change their order in each answer, which spreads visitors across machines. This is **round robin DNS**. It is simple, but it doesn't check whether a machine is working.

### Glue records

Suppose the name server for `example.org` is `ns1.example.org`. To reach `example.org` you must ask `ns1`, but to find `ns1` you must first reach `example.org`. That is a circle.

The `org` servers break it by sending the IP address of `ns1` together with the delegation. That extra address is a **glue record**.

## How the messages travel

| Way | Port | Encrypted? |
|---|---|---|
| **Classic DNS** over UDP | 53 | No |
| **Classic DNS** over TCP, for long answers and copying zones | 53 | No |
| **DNS over TLS** (DoT) | 853 | Yes |
| **DNS over HTTPS** (DoH) | 443, like normal web traffic | Yes |

Classic DNS uses UDP because one small question and one small answer need no connection first.

## What can go wrong

- **Cache poisoning:** an attacker gets a resolver to save a false address, so visitors go to the wrong site. **DNSSEC** adds signatures that let a resolver check the answer is genuine.
- **Spying:** classic DNS isn't encrypted, so others on the network can see which names you look up. DoT and DoH hide the questions from them, but the resolver still sees everything.
- **Look-alike names:** `paypal.com` and `paypa1.com` are different domains.
- **Attacks on your DNS provider:** your servers can be healthy and still unreachable, because nobody can find their address. Large sites often use two providers.

## Try it in your terminal

On Mac or Linux, `dig` shows all of this. On Windows, use `nslookup www.example.com` for a simple lookup.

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

Run the first one twice. If the number before `IN` goes down, you are seeing a cached answer.

## Check yourself

1. Why does the resolver ask a `com` server and not go straight to `example.com`?
2. Which step in the lookup is recursive?
3. You will move your site on Friday and your TTL is one day. What should you do by Wednesday or Thursday?
4. Why is a glue record needed?
5. Your servers are fine, but nobody can open your site. How could DNS be the cause?

<details>
<summary>Answer to question 3</summary>

Lower the TTL, for example to five minutes, **at least one day before the move**. Answers saved with the old one-day TTL then expire before Friday.

</details>
