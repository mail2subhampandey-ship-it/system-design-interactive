---
title: "Reverse proxy (web server)"
---

<p align="center">
  <svg class="diagram" data-original="n41Azff.png" viewBox="0 0 640 220" role="group" aria-label="The Internet sends requests to example.com. The Proxy, at the edge of the Internal network, passes them to the Web server and returns its answers."><defs><marker id="d-n41Azff" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><rect class="group" x="210" y="16" width="420" height="190" rx="8"/><text class="small" x="222" y="38" font-size="18">example.com</text><path class="edge" data-ends="i p" d="M138 98H246" marker-end="url(#d-n41Azff)"/><path class="edge" data-ends="p i" d="M248 122H139" marker-end="url(#d-n41Azff)"/><path class="edge" data-ends="p w" d="M372 98H471" marker-end="url(#d-n41Azff)"/><path class="edge" data-ends="w p" d="M473 122H374" marker-end="url(#d-n41Azff)"/><g class="box user" data-id="i"><rect x="15" y="78" width="120" height="64" rx="6"/><text x="75" y="116.7" font-size="19" text-anchor="middle"><tspan x="75">Internet</tspan></text></g><a class="box net" data-id="p" href="../reverse-proxy-web-server/"><rect x="250" y="78" width="120" height="64" rx="6"/><text x="310" y="116.7" font-size="19" text-anchor="middle"><tspan x="310">Proxy</tspan></text></a><g class="box app" data-id="w"><rect x="475" y="78" width="130" height="64" rx="6"/><text x="540" y="116.7" font-size="19" text-anchor="middle"><tspan x="540">Web server</tspan></text></g><text x="360" y="185.3" font-size="15" class="small"><tspan x="360">Internal network</tspan></text></svg>
  <br/>
  <i><a href="https://upload.wikimedia.org/wikipedia/commons/6/67/Reverse_proxy_h2g2bob.svg">Source: Wikipedia</a></i>
  <br/>
</p>

A reverse proxy is a web server that centralizes internal services and provides unified interfaces to the public.  Requests from clients are forwarded to a server that can fulfill it before the reverse proxy returns the server's response to the client.

Additional benefits include:

* **Increased security** - Hide information about backend servers, blacklist IPs, limit number of connections per client <a class="extra" href="/system-design-interactive/more-topics/rate-limiting/">Read more: Rate limiting</a>
* **Increased scalability and flexibility** - Clients only see the reverse proxy's IP, allowing you to scale servers or change their configuration
* **SSL termination** - Decrypt incoming requests and encrypt server responses so backend servers do not have to perform these potentially expensive operations
    * Removes the need to install [X.509 certificates](https://en.wikipedia.org/wiki/X.509) on each server
* **Compression** - Compress server responses
* **Caching** - Return the response for cached requests
* **Static content** - Serve static content directly
    * HTML/CSS/JS
    * Photos
    * Videos
    * Etc

### Load balancer vs reverse proxy

* Deploying a load balancer is useful when you have multiple servers.  Often, load balancers  route traffic to a set of servers serving the same function.
* Reverse proxies can be useful even with just one web server or application server, opening up the benefits described in the previous section.
* Solutions such as NGINX and HAProxy can support both layer 7 reverse proxying and load balancing.

### Disadvantage(s): reverse proxy

* Introducing a reverse proxy results in increased complexity.
* A single reverse proxy is a single point of failure, configuring multiple reverse proxies (ie a [failover](https://en.wikipedia.org/wiki/Failover)) further increases complexity.

### Source(s) and further reading

* [Reverse proxy vs load balancer](https://www.nginx.com/resources/glossary/reverse-proxy-vs-load-balancer/)
* [NGINX architecture](https://www.nginx.com/blog/inside-nginx-how-we-designed-for-performance-scale/)
* [HAProxy architecture guide](http://www.haproxy.org/download/1.2/doc/architecture.txt)
* [Wikipedia](https://en.wikipedia.org/wiki/Reverse_proxy)
