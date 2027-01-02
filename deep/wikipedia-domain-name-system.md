---
title: "Domain Name System: the Wikipedia article"
parent: domain-name-system
section: Source(s) and further reading
next: content-delivery-network
label: Go deeper: read the full Wikipedia article
instead: opening Wikipedia
menu: Wikipedia article
author: Wikipedia contributors
source: https://en.wikipedia.org/w/index.php?title=Domain_Name_System&oldid=1393871993
license: CC BY-SA 4.0
licenseUrl: https://creativecommons.org/licenses/by-sa/4.0/
changes: Text unchanged; pictures, side boxes, footnote numbers and the closing lists are left out.
---

The **Domain Name System** (**DNS**) is a hierarchical and distributed [name service](https://en.wikipedia.org/wiki/Name_service) that provides a naming system for computers, services, and other resources on the Internet or other [Internet Protocol](https://en.wikipedia.org/wiki/Internet_Protocol) (IP) networks. It associates various information with *[domain names](https://en.wikipedia.org/wiki/Domain_name)* ([identification](https://en.wikipedia.org/wiki/Identification_(information)) [strings](https://en.wikipedia.org/wiki/String_(computer_science))) assigned to each of the associated entities. Most prominently, it translates readily memorized domain names to the numerical [IP addresses](https://en.wikipedia.org/wiki/IP_address) needed for locating and identifying computer services and devices with the underlying [network protocols](https://en.wikipedia.org/wiki/Network_protocol). The Domain Name System has been an essential component of the functionality of the Internet since 1985.

The Domain Name System delegates the responsibility of assigning domain names and mapping those names to Internet resources by designating [authoritative name servers](https://en.wikipedia.org/wiki/Authoritative_name_server) for each domain. Network administrators may delegate authority over [subdomains](https://en.wikipedia.org/wiki/Subdomain) of their allocated name space to other name servers. This mechanism provides distributed and [fault-tolerant](https://en.wikipedia.org/wiki/Fault-tolerant) service and was designed to avoid a single large central database. In addition, the DNS specifies the technical functionality of the [database](https://en.wikipedia.org/wiki/Database_model) service that is at its core. It defines the DNS protocol, a detailed specification of the data structures and [data communication](https://en.wikipedia.org/wiki/Data_communication) exchanges used in the DNS, as part of the [Internet protocol suite](https://en.wikipedia.org/wiki/Internet_protocol_suite).

The Internet maintains two principal [namespaces](https://en.wikipedia.org/wiki/Namespace), the domain name hierarchy and the [IP](https://en.wikipedia.org/wiki/IP_address) [address spaces](https://en.wikipedia.org/wiki/Address_space). The Domain Name System maintains the domain name hierarchy and provides translation services between it and the address spaces. Internet name servers and a [communication protocol](https://en.wikipedia.org/wiki/Communication_protocol) implement the Domain Name System. A DNS name [server](https://en.wikipedia.org/wiki/Server_(computing)) is a server that stores the DNS records for a domain; a DNS name server responds with answers to queries against its database.

The most common types of records stored in the DNS database are for start of authority ([SOA](https://en.wikipedia.org/wiki/SOA_record)), IP addresses ([A](https://en.wikipedia.org/wiki/List_of_DNS_record_types#A) and [AAAA](https://en.wikipedia.org/wiki/AAAA_record)), [SMTP](https://en.wikipedia.org/wiki/SMTP) [mail exchangers](https://en.wikipedia.org/wiki/Mail_exchanger) (MX), name servers (NS), pointers for [reverse DNS lookups](https://en.wikipedia.org/wiki/Reverse_DNS_lookup) (PTR), and [domain name aliases](https://en.wikipedia.org/wiki/Domain_name_alias) (CNAME). Although not intended to be a general-purpose database, DNS has been expanded over time to store records for other types of data for either automatic lookups, such as [DNSSEC](https://en.wikipedia.org/wiki/DNSSEC) records, or for human queries such as *responsible person* (RP) records. As a general-purpose database, the DNS has also been used in combating unsolicited email (spam) by storing [blocklists](https://en.wikipedia.org/wiki/Domain_Name_System_blocklist). The DNS database is conventionally stored in a structured text file, the [zone file](https://en.wikipedia.org/wiki/Zone_file), but other database systems are common.

The Domain Name System originally used the [User Datagram Protocol](https://en.wikipedia.org/wiki/User_Datagram_Protocol) (UDP) as transport over IP. Reliability, security, and privacy concerns spawned the use of the [Transmission Control Protocol](https://en.wikipedia.org/wiki/Transmission_Control_Protocol) (TCP) as well as numerous other protocol developments.

## Function

An often-used analogy to explain the DNS is that it serves as the [phone book](https://en.wikipedia.org/wiki/Telephone_directory) for the Internet by translating human-friendly computer [hostnames](https://en.wikipedia.org/wiki/Hostname) into IP addresses. For example, the hostname `www.example.com` within the domain name [example.com](https://en.wikipedia.org/wiki/Example.com) translates to the addresses *93.184.216.34* ([IPv4](https://en.wikipedia.org/wiki/IPv4)) and *2606:2800:220:1:248:1893:25c8:1946* ([IPv6](https://en.wikipedia.org/wiki/IPv6)). The DNS can be quickly and transparently updated, allowing a service's location on the network to change without affecting the end users, who continue to use the same hostname. Users take advantage of this when they use meaningful Uniform Resource Locators ([URLs](https://en.wikipedia.org/wiki/URL)) and [e-mail addresses](https://en.wikipedia.org/wiki/E-mail_address) without having to know how the computer actually locates the services.

An important and [ubiquitous](https://en.wikipedia.org/wiki/Ubiquitous_computing) function of the DNS is its central role in distributed Internet services such as [cloud services](https://en.wikipedia.org/wiki/Cloud_service) and [content delivery networks](https://en.wikipedia.org/wiki/Content_delivery_network). When a user accesses a distributed Internet service using a URL, the domain name of the [URL](https://en.wikipedia.org/wiki/URL) is translated to the IP address of a server that is proximal to the user. The key functionality of the DNS exploited here is that different users can *simultaneously* receive different translations for the *same* domain name, a key point of divergence from a traditional phone-book view of the DNS. This process of using the DNS to assign proximal servers to users is key to providing faster and more reliable responses on the Internet and is widely used by most major Internet services.

The DNS reflects the structure of administrative responsibility on the Internet. Each subdomain is a [zone](https://en.wikipedia.org/wiki/DNS_zone) of administrative autonomy delegated to a manager. For zones operated by a [registry](https://en.wikipedia.org/wiki/Domain_name_registry), administrative information is often complemented by the registry's [RDAP](https://en.wikipedia.org/wiki/Registration_Data_Access_Protocol) and [WHOIS](https://en.wikipedia.org/wiki/WHOIS) services. That data can be used to gain insight on, and track responsibility for, a given host on the Internet.

## History

Using a simpler, more memorable name in place of a host's numerical address dates back to the [ARPANET](https://en.wikipedia.org/wiki/ARPANET) era. The Stanford Research Institute (now [SRI International](https://en.wikipedia.org/wiki/SRI_International)) maintained a text file named [HOSTS.TXT](https://en.wikipedia.org/wiki/Hosts_(file)) that mapped host names to the numerical addresses of computers on the ARPANET. [Elizabeth Feinler](https://en.wikipedia.org/wiki/Elizabeth_J._Feinler) developed and maintained the first ARPANET directory. Maintenance of numerical addresses, called the Assigned Numbers List, was handled by [Jon Postel](https://en.wikipedia.org/wiki/Jon_Postel) at the University of Southern California's [Information Sciences Institute](https://en.wikipedia.org/wiki/Information_Sciences_Institute) (ISI), whose team worked closely with SRI.

Addresses were assigned manually. Computers, including their hostnames and addresses, were added to the primary file by contacting the SRI [Network Information Center](https://en.wikipedia.org/wiki/InterNIC) (NIC), directed by Feinler, via telephone during business hours. Later, Feinler set up a [WHOIS](https://en.wikipedia.org/wiki/WHOIS) directory on a server in the NIC for retrieval of information about resources, contacts, and entities. She and her team developed the concept of domains. Feinler suggested that domains should be based on the location of the physical address of the computer. Computers at educational institutions would have the domain *[edu](https://en.wikipedia.org/wiki/.edu)*, for example. She and her team managed the Host Naming Registry from 1972 to 1989.

By the early 1980s, maintaining a single, centralized host table had become slow and unwieldy and the emerging network required an automated naming system to address technical and personnel issues. Postel directed the task of forging a compromise between five competing proposals of solutions to [Paul Mockapetris](https://en.wikipedia.org/wiki/Paul_Mockapetris). Mockapetris instead created the Domain Name System in 1983 while at the [USC Information Sciences Institute](https://en.wikipedia.org/wiki/USC_Information_Sciences_Institute).

The [Internet Engineering Task Force](https://en.wikipedia.org/wiki/Internet_Engineering_Task_Force) published the original specifications in RFC 882 and RFC 883 in November 1983. These were updated in RFC 973 in January 1986.

In 1984, four [UC Berkeley](https://en.wikipedia.org/wiki/University_of_California,_Berkeley) students, Douglas Terry, Mark Painter, David Riggle, and Songnian Zhou, wrote the first [Unix](https://en.wikipedia.org/wiki/Unix) name server implementation for the Berkeley Internet Name Domain, commonly referred to as [BIND](https://en.wikipedia.org/wiki/BIND). In 1985, Kevin Dunlap of [DEC](https://en.wikipedia.org/wiki/Digital_Equipment_Corporation) substantially revised the DNS implementation. [Mike Karels](https://en.wikipedia.org/wiki/Michael_J._Karels), Phil Almquist, and [Paul Vixie](https://en.wikipedia.org/wiki/Paul_Vixie) then took over BIND maintenance. [Internet Systems Consortium](https://en.wikipedia.org/wiki/Internet_Systems_Consortium) was founded in 1994 by [Rick Adams](https://en.wikipedia.org/wiki/Rick_Adams_(Internet_pioneer)), Paul Vixie, and [Carl Malamud](https://en.wikipedia.org/wiki/Carl_Malamud), expressly to provide a home for BIND development and maintenance. BIND versions from 4.9.3 onward were developed and maintained by ISC, with support provided by ISC's sponsors. As co-architects/programmers, Bob Halley and Paul Vixie released the first production-ready version of BIND version 8 in May 1997. Since 2000, over 43 different core developers have worked on BIND.

In November 1987, RFC 1034 and RFC 1035 superseded the 1983 DNS specifications. Several additional [Request for Comments](https://en.wikipedia.org/wiki/Request_for_Comments) have proposed extensions to the core DNS protocols.

## Structure

### Domain name space

The domain name space consists of a [tree data structure](https://en.wikipedia.org/wiki/Tree_(data_structure)). Each node or leaf in the tree has a *label* and zero or more *resource records* (RR), which hold information associated with the domain name. The domain name itself consists of the label, concatenated with the name of its parent node on the right, separated by a dot.

The tree subdivides into *zones* beginning at the [root zone](https://en.wikipedia.org/wiki/DNS_root_zone). A [DNS zone](https://en.wikipedia.org/wiki/DNS_zone) may consist of as many domains and subdomains as the zone manager chooses. DNS can also be partitioned according to *class* where the separate classes can be thought of as an array of parallel namespace trees.

Administrative responsibility for any zone may be divided by creating additional zones. Authority over the new zone is said to be *delegated* to a designated name server. The parent zone ceases to be authoritative for the new zone.

### Domain name syntax, internationalization

The definitive descriptions of the rules for forming domain names appear in RFC 1035, RFC 1123, RFC 2181, and RFC 5892. A [domain name](https://en.wikipedia.org/wiki/Domain_name) consists of one or more parts, technically called *labels*, that are conventionally [concatenated](https://en.wikipedia.org/wiki/Concatenated), and delimited by dots, such as example.com.

The rightmost label conveys the [top-level domain](https://en.wikipedia.org/wiki/Top-level_domain) (TLD); for example, the domain name www.example.com belongs to the TLD *com*.

The hierarchy of domains descends from right to left; each label to the left specifies a subdivision, or [subdomain](https://en.wikipedia.org/wiki/Subdomain) of the domain to the right. For example, the label *example* specifies a subdomain of the *com* domain, and *www* is a subdomain of example.com. This tree of subdivisions may have up to 127 levels.

A label may contain zero to 63 characters, because the length is only allowed to take 6 bits. The null label of length zero is reserved for the root zone. The full domain name may not exceed the length of 253 characters in its textual representation (or 254 with the trailing dot). In the internal binary representation of the DNS this maximum length of 253 requires 255 octets of storage, as it also stores the length of the first of many labels and adds last null byte. 255 length is only achieved with at least 6 labels (counting the last null label).

Although no technical limitation exists to prevent domain name labels from using any character that is representable by an octet, hostnames use a preferred format and character set. The characters allowed in labels are a subset of the [ASCII](https://en.wikipedia.org/wiki/ASCII) character set, consisting of characters *a* through *z*, *A* through *Z*, digits *0* through *9*, and hyphen. This rule is known as the *LDH rule* (letters, digits, hyphen). Domain names are interpreted in a case-independent manner. Labels may not start or end with a hyphen. An additional rule requires that TLD names should not be all-numeric.

The limited set of ASCII characters permitted in the DNS prevented the representation of names and words of many languages in their native alphabets or scripts. To make this possible, [ICANN](https://en.wikipedia.org/wiki/ICANN) approved the [Internationalizing Domain Names in Applications](https://en.wikipedia.org/wiki/Internationalized_domain_name) (IDNA) system, by which user applications, such as web browsers, map [Unicode](https://en.wikipedia.org/wiki/Unicode) strings into the valid DNS character set using [Punycode](https://en.wikipedia.org/wiki/Punycode). In 2009, ICANN approved the installation of internationalized domain name [country code top-level domains (*ccTLD*s)](https://en.wikipedia.org/wiki/Country_code_top-level_domain). In addition, many [registries](https://en.wikipedia.org/wiki/Domain_name_registry) of the existing TLD names have adopted the IDNA system, guided by RFC 5890, RFC 5891, RFC 5892, RFC 5893.

### Delegation

The mechanism by which responsibility for different parts of the DNS name space is assigned to different name servers is called *delegation*. Every public [network domain](https://en.wikipedia.org/wiki/Network_domain) under the TLDs is delegated, by having an [NS record](https://en.wikipedia.org/wiki/List_of_DNS_record_types) in the parent domain pointing to the DNS names of the name servers for the delegated (or child) domain. If those name servers are in the delegated domain, the parent domain also must contain *glue records*, which contain the IP addresses of the child domain name servers.

### Name servers

The Domain Name System is maintained by a [distributed database](https://en.wikipedia.org/wiki/Distributed_database) system, which uses the [client–server model](https://en.wikipedia.org/wiki/Client%E2%80%93server_model). The nodes of this database are the [name servers](https://en.wikipedia.org/wiki/Name_server). Each domain has at least one authoritative DNS server that publishes information about that domain and the name servers of any domains subordinate to it. The top of the hierarchy is served by the [root name servers](https://en.wikipedia.org/wiki/Root_name_server), the servers to query when looking up (*resolving*) a TLD.

#### Authoritative name server

An *authoritative* name server is a name server that only gives [answers](https://en.wikipedia.org/wiki/Name_server#Authoritative_answer) to DNS queries from data that have been configured by an original source, for example, the domain administrator or by dynamic DNS methods, in contrast to answers obtained via a query to another name server that only maintains a cache of data.

An authoritative name server can either be a *primary* server or a *secondary* server. Historically the terms [*master/slave*](https://en.wikipedia.org/wiki/Master/slave_(technology)) and *primary/secondary* were sometimes used interchangeably but the current practice is to use the latter form. A primary server is a server that stores the original copies of all zone records. A secondary server uses a special [automatic updating mechanism](https://en.wikipedia.org/wiki/AXFR) in the DNS protocol in communication with its primary to maintain an identical copy of the primary records.

Every DNS zone must be assigned a set of authoritative name servers. This set of servers is stored in the parent domain zone with name server (NS) records.

An authoritative server indicates its status of supplying definitive answers, deemed *authoritative*, by setting a protocol flag, called the "*Authoritative Answer*" (*AA*) [bit](https://en.wikipedia.org/wiki/Bit) in its responses. This flag is usually reproduced prominently in the output of DNS administration query tools, such as [dig](https://en.wikipedia.org/wiki/Domain_Information_Groper), to indicate *that the responding name server is an authority for the domain name in question.*

When a name server is designated as the authoritative server for a domain name for which it does not have authoritative data, it presents a type of error called a "lame delegation" or "lame response".

## Operation

### Address resolution mechanism

Domain name resolvers determine the domain name servers responsible for the domain name in question by a sequence of queries starting with the right-most (top-level) domain label.

For proper operation of its domain name resolver, a network host is configured with an initial cache (*hints*) of the known addresses of the root name servers. The hints are updated periodically by an administrator by retrieving a dataset from a reliable source.

Assuming the resolver has no cached records to accelerate the process, the resolution process starts with a query to one of the root servers. In typical operation, the root servers do not answer directly, but respond with a referral to more authoritative servers, e.g., a query for "www.wikipedia.org" is referred to the *org* servers. The resolver now queries the servers referred to, and iteratively repeats this process until it receives an authoritative answer. The diagram illustrates this process for the host that is named by the [fully qualified domain name](https://en.wikipedia.org/wiki/Fully_qualified_domain_name) "www.wikipedia.org".

This mechanism would place a large traffic burden on the root servers, if every resolution on the Internet required starting at the root. In practice [caching](https://en.wikipedia.org/wiki/Domain_Name_System#Record_caching) is used in DNS servers to off-load the root servers, and as a result, root name servers actually are involved in only a relatively small fraction of all requests.

#### Recursive and caching name server

In theory, authoritative name servers are sufficient for the operation of the Internet. However, with only authoritative name servers operating, every DNS query must start with recursive queries at the [root zone](https://en.wikipedia.org/wiki/DNS_root_zone) of the Domain Name System and each user system would have to implement resolver software capable of recursive operation.

To improve efficiency, reduce DNS traffic across the Internet, and increase performance in end-user applications, the Domain Name System supports DNS cache servers which store DNS query results for a period of time determined in the configuration (*[time-to-live](https://en.wikipedia.org/wiki/Time-to-live)*) of the domain name record in question. Typically, such caching DNS servers also implement the recursive algorithm necessary to resolve a given name starting with the DNS root through to the authoritative name servers of the queried domain. With this function implemented in the name server, user applications gain efficiency in design and operation.

The combination of DNS caching and recursive functions in a name server is not mandatory; the functions can be implemented independently in servers for special purposes.

[Internet service providers](https://en.wikipedia.org/wiki/Internet_service_providers) (ISP) typically provide recursive and caching name servers for their customers. In addition, many home networking routers implement DNS caches and recursion to improve efficiency in the local network.

### DNS resolvers

The [client side](https://en.wikipedia.org/wiki/Client-side) of the DNS is called a DNS resolver. A resolver is responsible for initiating and sequencing the queries that ultimately lead to a full resolution (translation) of the resource sought, e.g., translation of a domain name into an IP address. DNS resolvers are classified by a variety of query methods, such as *recursive*, *non-recursive*, and *iterative*. A resolution process may use a combination of these methods.

In a *non-recursive query*, a DNS resolver queries a DNS server that provides a record either for which the server is authoritative, or it provides a partial result without querying other servers. In case of a [caching DNS resolver](https://en.wikipedia.org/wiki/Domain_Name_System#Record_caching), the non-recursive query of its local [DNS cache](https://en.wikipedia.org/wiki/Name_server#Caching_name_server) delivers a result and reduces the load on upstream DNS servers by caching DNS resource records for a period of time after an initial response from upstream DNS servers.

In a *recursive query*, a DNS resolver queries a single DNS server, which may in turn query other DNS servers on behalf of the requester. For example, a simple stub resolver running on a [home router](https://en.wikipedia.org/wiki/Home_router) typically makes a recursive query to the DNS server run by the user's ISP. A recursive query is one for which the DNS server answers the query completely by querying other name servers as needed. In typical operation, a client issues a recursive query to a caching recursive DNS server, which subsequently issues non-recursive queries to determine the answer and send a single answer back to the client. The resolver, or another DNS server acting recursively on behalf of the resolver, negotiates use of recursive service using bits in the query headers. DNS servers are not required to support recursive queries.

The *iterative query* procedure is a process in which a DNS resolver queries a chain of one or more DNS servers. Each server refers the client to the next server in the chain, until the current server can fully resolve the request. For example, a possible resolution of www.example.com would query a global root server, then a "com" server, and finally an "example.com" server.

### Circular dependencies and glue records

Name servers in delegations are identified by name, rather than by IP address. This means that a resolving name server must issue another DNS request to discover the IP address of the server to which it has been referred. If the name given in the delegation is a subdomain of the domain for which the delegation is being provided, there is a [circular dependency](https://en.wikipedia.org/wiki/Circular_dependency).

In this case, the name server providing the delegation must also provide one or more IP addresses for the [authoritative name server](https://en.wikipedia.org/wiki/Authoritative_name_server) mentioned in the delegation. This information is called *glue*. The delegating name server provides this glue in the form of records in the *additional section* of the DNS response, and provides the delegation in the *authority section* of the response. A glue record is a combination of the name server and IP address.

For example, if the [authoritative name server](https://en.wikipedia.org/wiki/Authoritative_name_server) for example.org is ns1.example.org, a computer trying to resolve www.example.org first resolves ns1.example.org. As ns1 is contained in example.org, this requires resolving example.org first, which presents a circular dependency. To break the dependency, the name server for the [top level domain](https://en.wikipedia.org/wiki/Top_level_domain) org includes glue along with the delegation for example.org. The glue records are address records that provide IP addresses for ns1.example.org. The resolver uses one or more of these IP addresses to query one of the domain's authoritative servers, which allows it to complete the DNS query.

### Record caching

A common approach to reduce the query load on DNS servers is to cache the results of name resolution locally or on intermediary resolver hosts. Each DNS query result comes with a time to live (TTL), which indicates how long the information remains valid before it needs to be discarded or refreshed. This TTL is determined by the administrator of the authoritative DNS server and can range from a few seconds to several days or even weeks.

As a result of this distributed caching architecture, changes to DNS records do not propagate throughout the network immediately, but require all caches to expire and to be refreshed after the TTL. RFC 1912 conveys basic rules for determining appropriate TTL values, with 1 to 5 days as typical values, and 1 to 2 weeks for records such as addresses of mail hosts, or name servers which are not expected to change often. TTL values for individual records can be reduced in anticipation of a change, increasing network traffic until the change is made,

Some resolvers may override TTL values, as the protocol supports caching for up to sixty-eight years or no caching at all. [Negative caching](https://en.wikipedia.org/wiki/Negative_cache), i.e. the caching of the fact of non-existence of a record, is determined by name servers authoritative for a zone which must include the [Start of Authority](https://en.wikipedia.org/wiki/SOA_record) (SOA) record when reporting no data of the requested type exists. The value of the *minimum* field of the SOA record and the TTL of the SOA itself is used to establish the TTL for the negative answer.

### Reverse lookup

A [reverse DNS lookup](https://en.wikipedia.org/wiki/Reverse_DNS_lookup) is a query of the DNS for domain names when the IP address is known. Multiple domain names may be associated with an IP address. The DNS stores IP addresses in the form of domain names as specially formatted names in pointer (PTR) records within the infrastructure TLD [arpa](https://en.wikipedia.org/wiki/.arpa). For IPv4, the domain is in-addr.arpa. For IPv6, the reverse lookup domain is ip6.arpa. The IP address is represented as a name in reverse-ordered octet representation for IPv4, and reverse-ordered nibble representation for IPv6.

When performing a reverse lookup, the DNS client converts the address into these formats before querying the name for a PTR record following the delegation chain as for any DNS query. For example, assuming the IPv4 address 208.80.152.2 is assigned to Wikimedia, it is represented as a DNS name in reverse order: 2.152.80.208.in-addr.arpa. When the DNS resolver gets a pointer (PTR) request, it begins by querying the root servers, which point to the servers of [American Registry for Internet Numbers](https://en.wikipedia.org/wiki/American_Registry_for_Internet_Numbers) (ARIN) for the 208.in-addr.arpa zone. ARIN's servers delegate 152.80.208.in-addr.arpa to Wikimedia to which the resolver sends another query for 2.152.80.208.in-addr.arpa, which results in an authoritative response.

### Client lookup

Users generally do not communicate directly with a DNS resolver. Instead DNS resolution takes place transparently in applications such as [web browsers](https://en.wikipedia.org/wiki/Web_browser), [e-mail clients](https://en.wikipedia.org/wiki/E-mail_client), and other Internet applications. When an application makes a request that requires a domain name lookup, such programs send a resolution request to the [DNS resolver](https://en.wikipedia.org/wiki/DNS_resolver) in the local operating system, which in turn handles the communications required.

The DNS resolver will almost invariably have a cache (see above) containing recent lookups. If the cache can provide the answer to the request, the resolver will return the value in the cache to the program that made the request. If the cache does not contain the answer, the resolver will send the request to one or more designated DNS servers. In the case of most home users, the ISP to which the machine connects will usually supply this DNS server: such a user will either have configured that server's address manually or allowed [DHCP](https://en.wikipedia.org/wiki/Dynamic_Host_Configuration_Protocol) to set it; however, where systems administrators have configured systems to use their own DNS servers, their DNS resolvers point to separately maintained name servers of the organization. In any event, the name server thus queried will follow the process outlined [above](https://en.wikipedia.org/wiki/Domain_Name_System#Address_resolution_mechanism), until it either successfully finds a result or does not. It then returns its results to the DNS resolver; assuming it has found a result, the resolver duly caches that result for future use, and hands the result back to the software which initiated the request.

#### Broken resolvers

Some large ISPs have configured their DNS servers to violate rules, such as by disobeying TTLs, or by indicating that a domain name does not exist just because one of its name servers does not respond.

Some applications such as web browsers maintain an internal DNS cache to avoid repeated lookups via the network. This practice can add extra difficulty when debugging DNS issues as it obscures the history of such data. These caches typically use very short caching times on the order of one minute.

### Other applications

The Domain Name System includes several other functions and features.

Hostnames and IP addresses are not required to match in a one-to-one relationship. Multiple hostnames may correspond to a single IP address, which is useful in [virtual hosting](https://en.wikipedia.org/wiki/Virtual_hosting), in which many web sites are served from a single host. Alternatively, a single hostname may resolve to many IP addresses to facilitate [fault tolerance](https://en.wikipedia.org/wiki/Fault_tolerance) and [load distribution](https://en.wikipedia.org/wiki/Load_balancing_(computing)) to multiple server instances across an enterprise or the global Internet.

DNS serves other purposes in addition to translating names to IP addresses. For instance, [mail transfer agents](https://en.wikipedia.org/wiki/Mail_transfer_agent) use DNS to find the best mail server to deliver [e-mail](https://en.wikipedia.org/wiki/E-mail): An [MX record](https://en.wikipedia.org/wiki/MX_record) provides a mapping between a domain and a mail exchanger; this can provide an additional layer of fault tolerance and load distribution.

The DNS is used for efficient storage and distribution of IP addresses of block-listed email hosts. A common method is to place the IP address of the subject host into the sub-domain of a higher-level domain name, and to resolve that name to a record that indicates a positive or a negative indication.

For example:

- The address *203.0.113.5* is block-listed. It points to 5.113.0.203.blocklist.example, which resolves to *127.0.0.1*.
- The address *203.0.113.6* is not block-listed and points to 6.113.0.203.blocklist.example. This hostname is either not configured, or resolves to *127.0.0.2*.

E-mail servers can query blocklist.example to find out if a specific host connecting to them is in the block list. Many such block lists, either subscription-based or free of cost, are available for use by email administrators and anti-spam software.

To provide resilience in the event of computer or network failure, multiple DNS servers are usually provided for coverage of each domain. At the top level of global DNS, thirteen groups of [root name servers](https://en.wikipedia.org/wiki/Root_name_server) exist, with additional "copies" of them distributed worldwide via [anycast](https://en.wikipedia.org/wiki/Anycast) addressing.

[Dynamic DNS](https://en.wikipedia.org/wiki/Dynamic_DNS) (DDNS) updates a DNS server with a client IP address on-the-fly, for example, when moving between ISPs or mobile [hot spots](https://en.wikipedia.org/wiki/Hotspot_(Wi-Fi)), or when the IP address changes administratively.

## DNS message format

The DNS protocol uses two types of DNS messages, queries and responses; both have the same format. Each message consists of a header and four sections: question, answer, authority, and an additional space. A header field (*flags*) controls the content of these four sections.

The header section consists of the following fields: *Identification*, *Flags*, *Number of questions*, *Number of answers*, *Number of authority resource records* (RRs), and *Number of additional RRs*. Each field is 16 bits long, and appears in the order given. The identification field is used to match responses with queries. After the flags word, the header ends with four 16-bit integers which contain the number of records in each of the sections that follow, in the same order.

<div class="wide"><table> <caption>DNS Header </caption> <tbody><tr> <th><i>Offset</i> </th> <th><a href="https://en.wikipedia.org/wiki/Octet_(computing)">Octet</a> </th> <th colspan="8">0 </th> <th colspan="8">1 </th> <th colspan="8">2 </th> <th colspan="8">3 </th></tr> <tr> <th>Octet </th> <th><a href="https://en.wikipedia.org/wiki/Bit">Bit</a> </th> <th>0 </th> <th>1 </th> <th>2 </th> <th>3 </th> <th>4 </th> <th>5 </th> <th>6 </th> <th>7 </th> <th>8 </th> <th>9 </th> <th>10 </th> <th>11 </th> <th>12 </th> <th>13 </th> <th>14 </th> <th>15 </th> <th>16 </th> <th>17 </th> <th>18 </th> <th>19 </th> <th>20 </th> <th>21 </th> <th>22 </th> <th>23 </th> <th>24 </th> <th>25 </th> <th>26 </th> <th>27 </th> <th>28 </th> <th>29 </th> <th>30 </th> <th>31 </th></tr> <tr> <th>0 </th> <th>0 </th> <td colspan="16"><i>Transaction ID</i> </td> <td colspan="1"><i>QR</i> </td> <td colspan="4"><i>OPCODE</i> </td> <td colspan="1"><i>AA</i> </td> <td colspan="1"><i>TC</i> </td> <td colspan="1"><i>RD</i> </td> <td colspan="1"><i>RA</i> </td> <td colspan="1"><i>Z</i> </td> <td colspan="1"><i>AD</i> </td> <td colspan="1"><i>CD</i> </td> <td colspan="4"><i>RCODE</i> </td></tr> <tr> <th>4 </th> <th>32 </th> <td colspan="16"><i>Number of Questions</i> </td> <td colspan="16"><i>Number of Answers</i> </td></tr> <tr> <th>8 </th> <th>64 </th> <td colspan="16"><i>Number of Authority RRs</i> </td> <td colspan="16"><i>Number of additional RRs</i> </td></tr></tbody></table></div>

**Transaction ID: 16 bits**

Transaction ID

**Flags: 16 bits**

The flag field consists of sub-fields as follows:

**QR: 1 bit**

Indicates if the message is a query (0) or a reply (1).

**OPCODE: 4 bits**

The type can be QUERY (standard query, 0), IQUERY (inverse query, 1), or STATUS (server status request, 2).

**AA: 1 bit**

Authoritative Answer, in a response, indicates if the DNS server is authoritative for the queried hostname.

**TC: 1 bit**

TrunCation, indicates that this message was truncated due to excessive length.

**RD: 1 bit**

Recursion Desired, indicates if the client means a recursive query.

**RA: 1 bit**

Recursion Available, in a response, indicates if the replying DNS server supports recursion.

**Z: 1 bit; (Z) == 0**

Zero, reserved for future use.

**AD: 1 bit**

Authentic Data, in a response, indicates if the replying DNS server verified the data.

**CD: 1 bit**

Checking Disabled, in a query, indicates that non-verified data is acceptable in a response.

**RCODE: 4 bits**

Response code, can be NOERROR (0), FORMERR (1, Format error), SERVFAIL (2), NXDOMAIN (3, Nonexistent domain), etc.

**Number of Questions: 16 bits**

Number of Questions.

**Number of Answers: 16 bits**

Number of Answers.

**Number of Authority RRs: 16 bits**

Number of Authority Resource Records.

**Number of Additional RRs: 16 bits**

Number of Additional Resource Records.

### Question section

The question section has a simpler format than the resource record format used in the other sections. Each question record (there is usually just one in the section) contains the following fields:

<div class="wide"><table> <caption>Resource record (RR) fields </caption> <tbody><tr> <th>Field</th> <th>Description</th> <th>Length (<a href="https://en.wikipedia.org/wiki/Octet_(computing)">octets</a>) </th></tr> <tr> <td>NAME</td> <td>Name of the requested resource</td> <td>Variable </td></tr> <tr> <td>TYPE</td> <td>Type of RR (A, AAAA, MX, TXT, etc.)</td> <td>2 </td></tr> <tr> <td>CLASS</td> <td>Class code</td> <td>2 </td></tr></tbody></table></div>

The domain name is broken into discrete labels which are concatenated; each label is prefixed by the length of that label . It means that the name ends with octet 0, since it represents the length of the null label (which represents the root).

## Resource records

The Domain Name System specifies a database of information elements for network resources. The types of information elements are categorized and organized with a [list of DNS record types](https://en.wikipedia.org/wiki/List_of_DNS_record_types), the resource records (RRs). Each record has a type (name and number), an expiration time ([time to live](https://en.wikipedia.org/wiki/Time_to_live#DNS_records)), a class, and type-specific data. Resource records of the same type are described as a *resource record set* (RRset), having no special ordering. DNS resolvers return the entire set upon query, but servers may implement [round-robin ordering](https://en.wikipedia.org/wiki/Round-robin_DNS) to achieve [load balancing](https://en.wikipedia.org/wiki/Load_balancing_(computing)). In contrast, the [Domain Name System Security Extensions](https://en.wikipedia.org/wiki/Domain_Name_System_Security_Extensions) (DNSSEC) work on the complete set of resource record in canonical order.

When sent over an [Internet Protocol](https://en.wikipedia.org/wiki/Internet_Protocol) network, all records (answer, authority, and additional sections) use the common format specified in RFC 1035:

<div class="wide"><table> <caption>Resource record (RR) fields </caption> <tbody><tr> <th>Field</th> <th>Description</th> <th>Length (<a href="https://en.wikipedia.org/wiki/Octet_(computing)">octets</a>) </th></tr> <tr> <td>NAME</td> <td>Name of the node to which this record pertains</td> <td>Variable </td></tr> <tr> <td>TYPE</td> <td>Type of RR in numeric form (e.g., 15 for MX RRs)</td> <td>2 </td></tr> <tr> <td>CLASS</td> <td>Class code</td> <td>2 </td></tr> <tr> <td><a href="https://en.wikipedia.org/wiki/Time_to_live">TTL</a></td> <td>Count of seconds that the RR stays valid (The maximum is 2<sup>31</sup>−1, which is about 68 years)</td> <td>4 </td></tr> <tr> <td>RDLENGTH</td> <td>Length of RDATA field (specified in octets)</td> <td>2 </td></tr> <tr> <td>RDATA</td> <td>Additional RR-specific data</td> <td>Variable, as per RDLENGTH </td></tr></tbody></table></div>

*NAME* is the fully qualified domain name of the node in the tree. On the wire, the name may be shortened using label compression where ends of domain names mentioned earlier in the packet can be substituted for the end of the current domain name.

*TYPE* is the record type. It indicates the format of the data and it gives a hint of its intended use. For example, the *A* record is used to translate from a domain name to an [IPv4 address](https://en.wikipedia.org/wiki/IPv4_address), the *NS* record lists which name servers can answer lookups on a [DNS zone](https://en.wikipedia.org/wiki/DNS_zone), and the *MX* record specifies the mail server used to handle mail for a domain specified in an e-mail address.

*CLASS* of a record is set to IN (for *Internet*) for common DNS records involving Internet hostnames, servers, or IP addresses. In addition, the classes [Chaos](https://en.wikipedia.org/wiki/Chaosnet) (CH) and [Hesiod](https://en.wikipedia.org/wiki/Hesiod_(name_service)) (HS) exist. Each class is an independent name space with potentially different delegations of DNS zones.

*RDATA* is data of type-specific relevance, such as the IP address for address records, or the priority and hostname for MX records. Well known record types may use label compression in the RDATA field, but "unknown" record types must not (RFC 3597).

In addition to resource records defined in a [zone file](https://en.wikipedia.org/wiki/Zone_file), the domain name system also defines several request types that are used only in communication with other DNS nodes (*on the wire*), such as when performing zone transfers (AXFR/IXFR) or for [EDNS](https://en.wikipedia.org/wiki/Extension_Mechanisms_for_DNS) (OPT).

### Wildcard records

The domain name system supports [wildcard DNS records](https://en.wikipedia.org/wiki/Wildcard_DNS_record) which specify names that start with the *asterisk label*, `*`, e.g., `*.example`. DNS records belonging to wildcard domain names specify rules for generating resource records within a single DNS zone by substituting whole labels with matching components of the query name, including any specified descendants. For example, in the following configuration, the DNS zone *x.example* specifies that all subdomains, including subdomains of subdomains, of *x.example* use the mail exchanger (MX) *a.x.example*. The AAAA record for *a.x.example* is needed to specify the mail exchanger IP address. As this has the result of excluding this domain name and its subdomains from the wildcard matches, an additional MX record for the subdomain *a.x.example*, as well as a wildcarded MX record for all of its subdomains, must also be defined in the DNS zone.

    x.example.       MX   10 a.x.example.
    *.x.example.     MX   10 a.x.example.
    a.x.example.     MX   10 a.x.example.
    *.a.x.example.   MX   10 a.x.example.
    a.x.example.     AAAA 2001:db8::1

The role of wildcard records was refined in [RFC](https://en.wikipedia.org/wiki/RFC_(identifier)) [4592](https://www.rfc-editor.org/rfc/rfc4592), because the original definition in [RFC](https://en.wikipedia.org/wiki/RFC_(identifier)) [1034](https://www.rfc-editor.org/rfc/rfc1034) was incomplete and resulted in misinterpretations by implementers.

## Protocol extensions

The original DNS protocol had limited provisions for extension with new features. In 1999, Paul Vixie published in RFC 2671 (superseded by RFC 6891) an extension mechanism, called [Extension Mechanisms for DNS](https://en.wikipedia.org/wiki/Extension_Mechanisms_for_DNS) (EDNS) that introduced optional protocol elements without increasing overhead when not in use. This was accomplished through the OPT pseudo-resource record that only exists in wire transmissions of the protocol, but not in any zone files. Initial extensions were also suggested (EDNS0), such as increasing the DNS message size in UDP datagrams.

## Dynamic zone updates

[Dynamic DNS updates](https://en.wikipedia.org/wiki/Dynamic_DNS) use the UPDATE DNS opcode to add or remove resource records dynamically from a zone database maintained on an authoritative DNS server. This facility is useful to register network clients into the DNS when they boot or become otherwise available on the network. As a booting client may be assigned a different IP address each time from a [DHCP](https://en.wikipedia.org/wiki/DHCP) server, it is not possible to provide static DNS assignments for such clients.

## Transport protocols

From the time of its origin in 1983 the DNS has used the [User Datagram Protocol](https://en.wikipedia.org/wiki/User_Datagram_Protocol) (UDP) for transport over IP. Its limitations have motivated numerous protocol developments for reliability, security, privacy, and other criteria, in the following decades.

### Classic DNS: DNS over UDP and TCP port 53 (Do53)

UDP reserves port number 53 for servers listening to queries. Such a query consists of a clear-text request sent in a single UDP packet from the client, responded to with a clear-text reply sent in a single UDP packet from the server. When the length of the answer exceeds 512 bytes and both client and server support [Extension Mechanisms for DNS](https://en.wikipedia.org/wiki/Extension_Mechanisms_for_DNS) (EDNS), larger UDP packets may be used. Use of DNS over UDP is limited by, among other things, its lack of transport-layer encryption, authentication, reliable delivery, and message length. In 1989, RFC 1123 specified optional [Transmission Control Protocol](https://en.wikipedia.org/wiki/Transmission_Control_Protocol) (TCP) transport for DNS queries, replies and, particularly, [zone transfers](https://en.wikipedia.org/wiki/DNS_zone_transfer). Via fragmentation of long replies, TCP allows longer responses, reliable delivery, and re-use of long-lived connections between clients and servers. For larger responses, the server refers the client to TCP transport.

### DNS over TLS (DoT)

Main article: [DNS over TLS](https://en.wikipedia.org/wiki/DNS_over_TLS)

[DNS over TLS](https://en.wikipedia.org/wiki/DNS_over_TLS) emerged as an IETF standard for encrypted DNS in 2016, utilizing Transport Layer Security (TLS) to protect the entire connection, rather than just the DNS payload. DoT servers listen on TCP port 853. [RFC](https://en.wikipedia.org/wiki/RFC_(identifier)) [7858](https://www.rfc-editor.org/rfc/rfc7858) specifies that opportunistic encryption and authenticated encryption may be supported, but did not make either server or client authentication mandatory.

### DNS over HTTPS (DoH)

Main article: [DNS over HTTPS](https://en.wikipedia.org/wiki/DNS_over_HTTPS)

[DNS over HTTPS](https://en.wikipedia.org/wiki/DNS_over_HTTPS) was developed as a competing standard for DNS query transport in 2018, tunneling DNS query data over HTTPS, which transports HTTP over TLS. DoH was promoted as a more web-friendly alternative to DNS since, like DNSCrypt, it uses TCP port 443, and thus looks similar to web traffic, though they are easily differentiable in practice without proper padding.

### DNS over QUIC (DoQ)

RFC 9250, published in 2022 by the [Internet Engineering Task Force](https://en.wikipedia.org/wiki/Internet_Engineering_Task_Force), describes DNS over [QUIC](https://en.wikipedia.org/wiki/QUIC). It has "privacy properties similar to DNS over TLS (DoT) \[...\], and latency characteristics similar to classic DNS over UDP". This method is not the same as DNS over [HTTP/3](https://en.wikipedia.org/wiki/HTTP/3).

### DNS over CoAP (DoC)

RFC 9953, published in 2026 by the [Internet Engineering Task Force](https://en.wikipedia.org/wiki/Internet_Engineering_Task_Force), describes DNS over [CoAP](https://en.wikipedia.org/wiki/CoAP). The "application use case of DoC is inspired by DNS over HTTPS (DoH) (RFC 8484). However, DoC aims for deployment in the constrained Internet of Things (IoT), which usually conflicts with the requirements introduced by HTTPS." DoC outperforms other DNS resolution mechanisms in constrained scenarios.

### Oblivious DoH (ODoH) and predecessor Oblivious DNS (ODNS)

Main article: [DNS over HTTPS § Oblivious DNS over HTTPS](https://en.wikipedia.org/wiki/DNS_over_HTTPS#Oblivious_DNS_over_HTTPS)

Oblivious DNS (ODNS) was invented and implemented by researchers at [Princeton University](https://en.wikipedia.org/wiki/Princeton_University) and the [University of Chicago](https://en.wikipedia.org/wiki/University_of_Chicago) as an extension to unencrypted DNS, before DoH was standardized and widely deployed. Apple and Cloudflare subsequently deployed the technology in the context of DoH, as [Oblivious DoH](https://en.wikipedia.org/wiki/DNS_over_HTTPS#Oblivious_DNS_over_HTTPS) (ODoH). ODoH combines ingress/egress separation (invented in ODNS) with DoH's HTTPS tunneling and TLS transport-layer encryption in a single protocol.

### DNS over Tor

DNS may be run over [virtual private networks](https://en.wikipedia.org/wiki/Virtual_private_network) (VPNs) and [tunneling protocols](https://en.wikipedia.org/wiki/Tunneling_protocol). The privacy gains of Oblivious DNS can be garnered through the use of the preexisting [Tor](https://en.wikipedia.org/wiki/Tor_(network)) network of ingress and egress nodes, paired with the transport-layer encryption provided by TLS.

### DNSCrypt

Main article: [DNSCrypt](https://en.wikipedia.org/wiki/DNSCrypt)

The [DNSCrypt](https://en.wikipedia.org/wiki/DNSCrypt) protocol, which was developed in 2011 outside the [IETF](https://en.wikipedia.org/wiki/Internet_Engineering_Task_Force) standards framework, introduced DNS encryption on the downstream side of recursive resolvers, wherein clients encrypt query payloads using servers' public keys, which are published in the DNS (rather than relying upon third-party certificate authorities) and which may in turn be protected by [DNSSEC](https://en.wikipedia.org/wiki/DNSSEC) signatures. DNSCrypt uses either TCP port 443, the same port as [HTTPS](https://en.wikipedia.org/wiki/HTTPS) encrypted web traffic, or UDP port 443. This introduced not only privacy regarding the content of the query, but also a significant measure of firewall-traversal capability. In 2019, DNSCrypt was further extended to support an "anonymized" mode, similar to the proposed "Oblivious DNS", in which an ingress node receives a query which has been encrypted with the public key of a different server, and relays it to that server, which acts as an egress node, performing the recursive resolution. Privacy of user/query pairs is created, since the ingress node does not know the content of the query, while the egress node does not know the identity of the client. DNSCrypt was first implemented in production by [OpenDNS](https://en.wikipedia.org/wiki/OpenDNS) in December 2011. There are several free and open source software implementations that additionally integrate ODoH. It is available for a variety of operating systems, including Unix, Apple iOS, Linux, Android, and Windows.

## Security issues

Originally, security concerns were not major design considerations for DNS software or any software for deployment on the early Internet, as the network was not open for participation by the general public. However, the expansion of the Internet into the commercial sector in the 1990s changed the requirements for security measures to protect [data integrity](https://en.wikipedia.org/wiki/Data_integrity) and user [authentication](https://en.wikipedia.org/wiki/Authentication).

Several vulnerability issues were discovered and exploited by malicious users. One such issue is [DNS cache poisoning](https://en.wikipedia.org/wiki/DNS_cache_poisoning), in which data is distributed to caching resolvers under the pretense of being an authoritative origin server, thereby polluting the data store with potentially false information and long expiration times (time-to-live). Subsequently, legitimate application requests may be redirected to network hosts operated with malicious intent.

DNS responses traditionally do not have a [cryptographic signature](https://en.wikipedia.org/wiki/Cryptographic_signature), leading to many attack possibilities; the [Domain Name System Security Extensions](https://en.wikipedia.org/wiki/Domain_Name_System_Security_Extensions) (DNSSEC) modify DNS to add support for cryptographically signed responses. [DNSCurve](https://en.wikipedia.org/wiki/DNSCurve) has been proposed as an alternative to DNSSEC. Other extensions, such as [TSIG](https://en.wikipedia.org/wiki/TSIG), add support for cryptographic authentication between trusted peers and are commonly used to authorize zone transfer or dynamic update operations.

Techniques such as [forward-confirmed reverse DNS](https://en.wikipedia.org/wiki/Forward-confirmed_reverse_DNS) can also be used to help validate DNS results.

DNS can also "leak" from otherwise secure or private connections, if attention is not paid to their configuration, and at times DNS has been used to bypass firewalls by malicious persons, and [exfiltrate](https://en.wikipedia.org/wiki/Data_exfiltration) data, since it is often seen as innocuous.

### DNS spoofing

Some domain names may be used to achieve spoofing effects. For example, paypal.com and paypa1.com are different names, yet users may be unable to distinguish them in a graphical user interface depending on the user's chosen [typeface](https://en.wikipedia.org/wiki/Typeface). In many fonts the letter *l* and the numeral *1* look very similar or even identical. This problem, known as the [IDN homograph attack](https://en.wikipedia.org/wiki/IDN_homograph_attack), is acute in systems that support [internationalized domain names](https://en.wikipedia.org/wiki/Internationalized_domain_name), as many character codes in [ISO 10646](https://en.wikipedia.org/wiki/ISO_10646) may appear identical on typical computer screens. This vulnerability is occasionally exploited in [phishing](https://en.wikipedia.org/wiki/Phishing).

### DNSMessenger

DNSMessenger is a type of cyber attack technique that uses the DNS to communicate and control malware remotely without relying on conventional protocols that might raise red flags. The DNSMessenger attack is covert because DNS is primarily used for domain name resolution and is often not closely monitored by network security tools, making it an effective channel for attackers to exploit.

This technique involves the use of DNS TXT records to send commands to infected systems. Once malware has been surreptitiously installed on a victim's machine, it reaches out to a controlled domain to retrieve commands encoded in DNS text records. This form of malware communication is stealthy, as DNS requests are usually allowed through firewalls, and because DNS traffic is often seen as benign, these communications can bypass many network security defenses.

DNSMessenger attacks can enable a wide array of malicious activities, from data exfiltration to the delivery of additional payloads, all while remaining under the radar of traditional network security measures. Understanding and defending against such methods are crucial for maintaining robust cybersecurity.

## Privacy and tracking issues

Originally designed as a public, hierarchical, distributed and heavily cached database, the DNS protocol has no confidentiality controls. User queries and nameserver responses are sent unencrypted, enabling [network packet sniffing](https://en.wikipedia.org/wiki/Sniffing_attack), [DNS hijacking](https://en.wikipedia.org/wiki/DNS_hijacking), [DNS cache poisoning](https://en.wikipedia.org/wiki/DNS_spoofing) and [man-in-the-middle attacks](https://en.wikipedia.org/wiki/Man-in-the-middle_attack). This deficiency is commonly used by cybercriminals and network operators for marketing purposes, user authentication on [captive portals](https://en.wikipedia.org/wiki/Captive_portal) and [censorship](https://en.wikipedia.org/wiki/Internet_censorship).

User privacy is further exposed by proposals for increasing the level of client IP information in DNS queries (RFC 7871) for the benefit of [content delivery networks](https://en.wikipedia.org/wiki/Content_delivery_network).

The main approaches that are in use to counter privacy issues with DNS include:

- [VPNs](https://en.wikipedia.org/wiki/VPN), which move DNS resolution to the VPN operator and hide user traffic from the local ISP.
- [Tor](https://en.wikipedia.org/wiki/Tor_(network)), which replaces traditional DNS resolution with anonymous [.onion](https://en.wikipedia.org/wiki/.onion) domains, hiding both name resolution and user traffic behind [onion routing](https://en.wikipedia.org/wiki/Onion_routing) counter-surveillance.
- [Proxies](https://en.wikipedia.org/wiki/Proxy_server) and public DNS servers, which move the actual DNS resolution to a trusted third-party provider.
  - Some public DNS servers may support security extensions such as [DNS over HTTPS](https://en.wikipedia.org/wiki/DNS_over_HTTPS), [DNS over TLS](https://en.wikipedia.org/wiki/DNS_over_TLS) and [DNSCrypt](https://en.wikipedia.org/wiki/DNSCrypt).

Solutions preventing DNS inspection by the local network operator have been criticized for thwarting corporate network security policies and Internet censorship. Public DNS servers are also criticized for contributing to the centralization of the Internet by placing control over DNS resolution in the hands of the few large companies which can afford to run public resolvers.

> Google is the dominant provider of the platform in [Android](https://en.wikipedia.org/wiki/Android_(operating_system)), the browser in Chrome, and the DNS resolver in the 8.8.8.8 service. Would this scenario be a case of a single corporate entity being in a position of overarching control of the entire namespace of the Internet? [Netflix](https://en.wikipedia.org/wiki/Netflix) already fielded an app that used its own DNS resolution mechanism independent of the platform upon which the app was running. What if the [Facebook](https://en.wikipedia.org/wiki/Facebook) app included DoH? What if [Apple](https://en.wikipedia.org/wiki/Apple_Inc.)'s [iOS](https://en.wikipedia.org/wiki/IOS) used a DoH-resolution mechanism to bypass local DNS resolution and steer all DNS queries from Apple's platforms to a set of Apple-operated name resolvers?

— DNS Privacy and the IETF

## Domain name registration

The right to use a domain name is delegated by [domain name registrars](https://en.wikipedia.org/wiki/Domain_name_registrar) which are accredited by the [Internet Corporation for Assigned Names and Numbers](https://en.wikipedia.org/wiki/Internet_Corporation_for_Assigned_Names_and_Numbers) (ICANN) or other organizations such as [OpenNIC](https://en.wikipedia.org/wiki/OpenNIC), that are charged with overseeing the name and number systems of the Internet. In addition to ICANN, each top-level domain (TLD) is maintained and serviced technically by an administrative organization, operating a registry. A *registry* is responsible for operating the database of names within its authoritative zone, although the term is most often used for TLDs. A *registrant* is a person or organization who asked for domain registration. The registry receives registration information from each domain name *registrar*, which is authorized (accredited) to assign names in the corresponding zone and publishes the information using the [WHOIS](https://en.wikipedia.org/wiki/WHOIS) protocol. As of 2015, usage of [RDAP](https://en.wikipedia.org/wiki/Registration_Data_Access_Protocol) is being considered.

ICANN publishes the complete list of TLDs, TLD registries, and domain name registrars. Registrant information associated with domain names is maintained in an online database accessible with the WHOIS service. For most of the more than 290 [country code top-level domains](https://en.wikipedia.org/wiki/Country_code_top-level_domain) (ccTLDs), the domain registries maintain the WHOIS (Registrant, name servers, expiration dates, etc.) information. For instance, [DENIC](https://en.wikipedia.org/wiki/DENIC), Germany NIC, holds the DE domain data. From about 2001, most [generic top-level domain](https://en.wikipedia.org/wiki/Generic_top-level_domain) (gTLD) registries have adopted this so-called *thick* registry approach, i.e. keeping the WHOIS data in central registries instead of registrar databases.

For TLDs on COM and NET, a *thin* registry model is used. The domain registry ([GoDaddy](https://en.wikipedia.org/wiki/GoDaddy), [BigRock and PDR](https://en.wikipedia.org/wiki/Directi), [VeriSign](https://en.wikipedia.org/wiki/VeriSign), etc.) holds basic WHOIS data (i.e., registrar and name servers, etc.). On the other hand, organizations, i.e., registrants using ORG, are on the [Public Interest Registry](https://en.wikipedia.org/wiki/Public_Interest_Registry) exclusively.

Some domain name registries, often called *network information centers* (NIC), also function as registrars to end-users, in addition to providing access to the WHOIS datasets. The TLD registries, such as for the domains COM, NET, and ORG use a registry-registrar model consisting of many domain name registrars. In this method of management, the registry only manages the domain name database and the relationship with the registrars. The *registrants* (users of a domain name) are customers of the registrar, in some cases through additional subcontracting of resellers.

For the pictures, references and latest version, see [the article on Wikipedia](https://en.wikipedia.org/wiki/Domain_Name_System). Its authors are listed in [the article's history](https://en.wikipedia.org/wiki/Domain_Name_System?action=history).
