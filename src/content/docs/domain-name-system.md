---
title: "Domain name system"
---

<p align="center">
  <svg class="diagram" data-original="IOyLj4i.jpg" viewBox="0 0 900 620" role="group" aria-label="How Does DNS Work? Your device asks the ISP DNS server for directions to www.google.com. The ISP DNS server does not have that domain, so it asks the root DNS server, which has it in its cache and answers 173.194.115.96. The ISP DNS server keeps the answer in its cache and passes it to your device, which then goes to www.google.com."><defs><marker id="d-IOyLj4i" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><rect class="group" x="6" y="6" width="888" height="608" rx="8"/><text class="small" x="18" y="28" font-size="18">How Does DNS Work?</text><path class="edge" data-ends="d i" d="M182 468H540" marker-end="url(#d-IOyLj4i)"/><path class="edge" data-ends="i d" d="M542 442H185" marker-end="url(#d-IOyLj4i)"/><path class="edge" data-ends="i r" d="M640 420C620 300 560 220 470 148" marker-end="url(#d-IOyLj4i)"/><path class="edge" data-ends="r i" d="M420 145C440 260 500 350 575 419" marker-end="url(#d-IOyLj4i)"/><path class="edge" data-ends="d g" d="M120 422C170 250 480 240 672 146" marker-end="url(#d-IOyLj4i)"/><g class="box net" data-id="r"><rect x="345" y="77" width="150" height="66" rx="6"/><text x="420" y="105.3" font-size="19" text-anchor="middle"><tspan x="420">ROOT DNS</tspan><tspan x="420" dy="22.8">SERVER</tspan></text></g><g class="box app" data-id="g"><rect x="640" y="77" width="220" height="66" rx="6"/><text x="750" y="105.3" font-size="19" text-anchor="middle"><tspan x="750">WWW.GOOGLE.COM</tspan><tspan x="750" dy="22.8">173.194.115.96</tspan></text></g><g class="box user" data-id="d"><rect x="40" y="424" width="140" height="62" rx="6"/><text x="110" y="461.6" font-size="19" text-anchor="middle"><tspan x="110">Your device</tspan></text></g><g class="box net" data-id="i"><rect x="545" y="422" width="150" height="66" rx="6"/><text x="620" y="450.3" font-size="19" text-anchor="middle"><tspan x="620">ISP</tspan><tspan x="620" dy="22.8">DNS SERVER</tspan></text></g><text x="30" y="524.3" font-size="15" class="small"><tspan x="30">“I need directions to</tspan><tspan x="30" dy="18.0">www.google.com”</tspan></text><text x="700" y="332.3" font-size="15" class="small"><tspan x="700">“That domain is not in</tspan><tspan x="700" dy="18.0">my server, I will ask</tspan><tspan x="700" dy="18.0">another DNS Server”</tspan></text><text x="185" y="79.3" font-size="15" class="small"><tspan x="185">“That’s in my cache,</tspan><tspan x="185" dy="18.0">it maps to:</tspan><tspan x="185" dy="18.0">173.194.115.96”</tspan></text><text x="360" y="345.3" font-size="15" class="small"><tspan x="360">173.194.115.96</tspan></text><text x="540" y="522.3" font-size="15" class="small"><tspan x="540">“Great, I’ll put that in</tspan><tspan x="540" dy="18.0">my cache in case I get</tspan><tspan x="540" dy="18.0">another request”</tspan></text><text x="290" y="430.3" font-size="15" class="small"><tspan x="290">173.194.115.96</tspan></text><text x="24" y="297.3" font-size="15" class="small"><tspan x="24">“Great, now I know how</tspan><tspan x="24" dy="18.0">to get to</tspan><tspan x="24" dy="18.0">www.google.com”</tspan></text></svg>
  <br/>
  <i><a href="http://www.slideshare.net/srikrupa5/dns-security-presentation-issa">Source: DNS security presentation</a></i>
</p>

A Domain Name System (DNS) translates a domain name such as www.example.com to an IP address.

DNS is hierarchical, with a few authoritative servers at the top level.  Your router or ISP provides information about which DNS server(s) to contact when doing a lookup.  Lower level DNS servers cache mappings, which could become stale due to DNS propagation delays.  DNS results can also be cached by your browser or OS for a certain period of time, determined by the [time to live (TTL)](https://en.wikipedia.org/wiki/Time_to_live).

* **NS record (name server)** - Specifies the DNS servers for your domain/subdomain.
* **MX record (mail exchange)** - Specifies the mail servers for accepting messages.
* **A record (address)** - Points a name to an IP address.
* **CNAME (canonical)** - Points a name to another name or `CNAME` (example.com to www.example.com) or to an `A` record.

Services such as [CloudFlare](https://www.cloudflare.com/dns/) and [Route 53](https://aws.amazon.com/route53/) provide managed DNS services.  Some DNS services can route traffic through various methods:

* [Weighted round robin](https://www.jscape.com/blog/load-balancing-algorithms)
    * Prevent traffic from going to servers under maintenance
    * Balance between varying cluster sizes
    * A/B testing
* [Latency-based](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-latency.html)
* [Geolocation-based](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/routing-policy-geo.html)

### Disadvantage(s): DNS

* Accessing a DNS server introduces a slight delay, although mitigated by caching described above.
* DNS server management could be complex and is generally managed by [governments, ISPs, and large companies](http://superuser.com/questions/472695/who-controls-the-dns-servers/472729).
* DNS services have recently come under [DDoS attack](http://dyn.com/blog/dyn-analysis-summary-of-friday-october-21-attack/), preventing users from accessing websites such as Twitter without knowing Twitter's IP address(es).

### Source(s) and further reading

* [DNS architecture](https://technet.microsoft.com/en-us/library/dd197427(v=ws.10).aspx) <a class="extra" href="/system-design-interactive/domain-name-system/dns-architecture/" aria-label="Read our notes: DNS architecture">Read our notes</a>
* [Wikipedia](https://en.wikipedia.org/wiki/Domain_Name_System) <a class="extra" href="/system-design-interactive/domain-name-system/dns-architecture/" aria-label="Read our notes: DNS architecture">Read our notes</a>
* [DNS articles](https://support.dnsimple.com/categories/dns/)
