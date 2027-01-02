# System design interview questions with solutions

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/system-design-interview-questions-with-solutions/
From The System Design Primer by Donne Martin (https://github.com/donnemartin/system-design-primer), CC BY 4.0.

> Common system design interview questions with sample discussions, code, and diagrams.
>
> Solutions linked to content in the `solutions/` folder.

| Question | |
|---|---|
| Design Pastebin.com (or Bit.ly) | [Solution](https://mail2subhampandey-ship-it.github.io/system-design-interactive/design-pastebin/) |
| Design the Twitter timeline and search (or Facebook feed and search) | [Solution](https://mail2subhampandey-ship-it.github.io/system-design-interactive/design-twitter/) |
| Design a web crawler | [Solution](https://mail2subhampandey-ship-it.github.io/system-design-interactive/design-web-crawler/) |
| Design Mint.com | [Solution](https://mail2subhampandey-ship-it.github.io/system-design-interactive/design-mint/) |
| Design the data structures for a social network | [Solution](https://mail2subhampandey-ship-it.github.io/system-design-interactive/design-social-graph/) |
| Design a key-value store for a search engine | [Solution](https://mail2subhampandey-ship-it.github.io/system-design-interactive/design-query-cache/) |
| Design Amazon's sales ranking by category feature | [Solution](https://mail2subhampandey-ship-it.github.io/system-design-interactive/design-sales-rank/) |
| Design a system that scales to millions of users on AWS | [Solution](https://mail2subhampandey-ship-it.github.io/system-design-interactive/design-scaling-aws/) |
| Add a system design question | [Contribute](https://mail2subhampandey-ship-it.github.io/system-design-interactive/contributing/) |

### Design Pastebin.com (or Bit.ly)

[View exercise and solution](https://mail2subhampandey-ship-it.github.io/system-design-interactive/design-pastebin/)

*Diagram: Scaled design. Client connects to DNS, CDN and Load Balancer; Load Balancer to Web Server; Web Server to Write API and Read API; Write API to SQL Write Master-Slave and Object Store; Read API to Memory Cache, SQL Read Replicas and Object Store; Analytics to SQL Analytics and Object Store; CDN to Object Store.*

### Design the Twitter timeline and search (or Facebook feed and search)

[View exercise and solution](https://mail2subhampandey-ship-it.github.io/system-design-interactive/design-twitter/)

*Diagram: Architecture overview. Client connects to DNS, CDN and Load Balancer; Load Balancer to Web Server; Web Server to Read API, Write API and Search API; Read API to Timeline Service and SQL Read Replicas; Timeline Service to Tweet Info Service, User Info Service and Memory Cache; Write API to Fan Out Service and SQL Write Master-Slave; Fan Out Service to User Graph Service, Search Service, Notification Service, Memory Cache and Object Store; Search API to Search Service; CDN to Object Store.*

### Design a web crawler

[View exercise and solution](https://mail2subhampandey-ship-it.github.io/system-design-interactive/design-web-crawler/)

*Diagram: Scaled design. User search data flow: Client connects to DNS and Load Balancer; Load Balancer to Web Server; Web Server to Query API; Query API to Reverse Index Service, Document Service and Memory Cache. Crawler data flow: Crawler Service connects to two Queues and NoSQL; one Queue to Reverse Index Service, the other to Document Service.*

### Design Mint.com

[View exercise and solution](https://mail2subhampandey-ship-it.github.io/system-design-interactive/design-mint/)

*Diagram: Scaled design. Client connects to DNS, CDN and Load Balancer; Load Balancer to Web Server; Web Server to Accounts API and Read API; Accounts API to Queue, SQL Write Master-Slave and SQL Read Replicas; Queue to Transaction Extraction Service; Transaction Extraction Service to Category Service, Budget Service, Notification Service, SQL Write Master-Slave, SQL Read Replicas and Object Store; Read API to Memory Cache and SQL Read Replicas; CDN to Object Store.*

### Design the data structures for a social network

[View exercise and solution](https://mail2subhampandey-ship-it.github.io/system-design-interactive/design-social-graph/)

*Diagram: Scaled design. Client connects to DNS and Load Balancer; Load Balancer to Web Server; Web Server to Query API; Query API to User Graph Service and Memory Cache; User Graph Service to Lookup Service, Person Server and Memory Cache.*

### Design a key-value store for a search engine

[View exercise and solution](https://mail2subhampandey-ship-it.github.io/system-design-interactive/design-query-cache/)

*Diagram: Scaled design. Client connects to DNS and Load Balancer; Load Balancer to Web Server; Web Server to Query API; Query API to Reverse Index Service, Document Service and Memory Cache.*

### Design Amazon's sales ranking by category feature

[View exercise and solution](https://mail2subhampandey-ship-it.github.io/system-design-interactive/design-sales-rank/)

*Diagram: Scaled design. Client connects to DNS, CDN and Load Balancer; Load Balancer to Web Server; Web Server to Sales API, Read API and Object Store; Sales API to SQL Write Master-Slave and Object Store; Read API to Memory Cache, SQL Read Replicas and Object Store; Sales Rank Service to Object Store and SQL Read Replicas; CDN to Object Store.*

### Design a system that scales to millions of users on AWS

[View exercise and solution](https://mail2subhampandey-ship-it.github.io/system-design-interactive/design-scaling-aws/)

*Diagram: Architecture overview. Client connects to DNS, CDN and Load Balancer; Load Balancer to Web Server; Web Server to Write API Async, Write API and Read API; Write API Async to Queue to Worker Service; Worker Service to NoSQL and Object Store; Write API to SQL Write Master-Slave and Object Store; Read API to Memory Cache and SQL Read Replicas; CDN to Object Store. SQL can be split by sharding or federation.*
