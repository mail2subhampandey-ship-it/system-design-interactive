# The System Design Primer

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/
From The System Design Primer by Donne Martin (https://github.com/donnemartin/system-design-primer), CC BY 4.0.

*[English](https://github.com/donnemartin/system-design-primer/blob/master/README.md) ∙ [日本語](https://github.com/donnemartin/system-design-primer/blob/master/README-ja.md) ∙ [简体中文](https://github.com/donnemartin/system-design-primer/blob/master/README-zh-Hans.md) ∙ [繁體中文](https://github.com/donnemartin/system-design-primer/blob/master/README-zh-TW.md) | [العَرَبِيَّة‎](https://github.com/donnemartin/system-design-primer/issues/170) ∙ [বাংলা](https://github.com/donnemartin/system-design-primer/issues/220) ∙ [Português do Brasil](https://github.com/donnemartin/system-design-primer/issues/40) ∙ [Deutsch](https://github.com/donnemartin/system-design-primer/issues/186) ∙ [ελληνικά](https://github.com/donnemartin/system-design-primer/issues/130) ∙ [עברית](https://github.com/donnemartin/system-design-primer/issues/272) ∙ [Italiano](https://github.com/donnemartin/system-design-primer/issues/104) ∙ [한국어](https://github.com/donnemartin/system-design-primer/issues/102) ∙ [فارسی](https://github.com/donnemartin/system-design-primer/issues/110) ∙ [Polski](https://github.com/donnemartin/system-design-primer/issues/68) ∙ [русский язык](https://github.com/donnemartin/system-design-primer/issues/87) ∙ [Español](https://github.com/donnemartin/system-design-primer/issues/136) ∙ [ภาษาไทย](https://github.com/donnemartin/system-design-primer/issues/187) ∙ [Türkçe](https://github.com/donnemartin/system-design-primer/issues/39) ∙ [tiếng Việt](https://github.com/donnemartin/system-design-primer/issues/127) ∙ [Français](https://github.com/donnemartin/system-design-primer/issues/250) | [Add Translation](https://github.com/donnemartin/system-design-primer/issues/28)*

**Help [translate](https://mail2subhampandey-ship-it.github.io/system-design-interactive/translations/) this guide!**

*Diagram: Architecture overview. Client connects to DNS, CDN and Load Balancer; Load Balancer to Web Server; Web Server to Write API Async, Write API and Read API; Write API Async to Queue to Worker Service; Worker Service to NoSQL and Object Store; Write API to SQL Write Master-Slave and Object Store; Read API to Memory Cache and SQL Read Replicas; CDN to Object Store. SQL can be split by sharding or federation.*

## Motivation

> Learn how to design large-scale systems.
>
> Prep for the system design interview.

### Learn how to design large-scale systems

Learning how to design scalable systems will help you become a better engineer.

System design is a broad topic.  There are a **vast number of resources scattered throughout the web** on system design principles.

This repo is an **organized collection** of resources to help you learn how to build systems at scale.

### Learn from the open source community

This is a continually updated, open source project.

[Contributions](https://mail2subhampandey-ship-it.github.io/system-design-interactive/contributing/) are welcome!

### Prep for the system design interview

In addition to coding interviews, system design is a **required component** of the **technical interview process** at many tech companies.

**Practice common system design interview questions** and **compare** your results with **sample solutions**: discussions, code, and diagrams.

Additional topics for interview prep:

* [Study guide](https://mail2subhampandey-ship-it.github.io/system-design-interactive/study-guide/)
* [How to approach a system design interview question](https://mail2subhampandey-ship-it.github.io/system-design-interactive/how-to-approach-a-system-design-interview-question/)
* [System design interview questions, **with solutions**](https://mail2subhampandey-ship-it.github.io/system-design-interactive/system-design-interview-questions-with-solutions/)
* [Object-oriented design interview questions, **with solutions**](https://mail2subhampandey-ship-it.github.io/system-design-interactive/object-oriented-design-interview-questions-with-solutions/)
* [Additional system design interview questions](https://mail2subhampandey-ship-it.github.io/system-design-interactive/appendix/#additional-system-design-interview-questions)
