---
title: "Live updates"
---

<p class="source">This explanation is in our own words. It's based on articles by <a href="https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API">MDN</a>, <a href="https://javascript.info/long-polling">javascript.info</a>, <a href="https://docs.spring.io/spring-framework/reference/web/websocket.html">Spring</a> and <a href="https://learn.microsoft.com/en-us/aspnet/core/signalr/scale">Microsoft</a>. Anna and Ben, and the numbers in their story, are our own example.</p>

Anna writes "Are you coming?" to Ben in a chat app. Her phone sends the message to the server, and the server saves it. Ben has the chat open and is looking at his screen, but nothing appears until he refreshes the page.

The reason is the way the web normally works. The browser asks and the server answers, and then the conversation is over. The server knows that there is a new message for Ben, but it has no way to call him. How can the message reach his screen by itself?

**Live updates** are the ways to bring new information from the server to the screen without refreshing the page. There are four common ways. Two of them keep asking the server, and the other two keep a connection open.

## Where it is used

- **Chat:** a message should appear as soon as it is sent.
- **Live scores and prices:** the numbers on the screen change by themselves.
- **Notifications:** a small red number shows that something is new.
- **Tracking:** the delivery driver moves on the map.
- **Working together:** two people edit the same document and see each other's changes.
- **Online games:** every player must see each move almost immediately.

## Polling: ask again and again

The simplest way is that Ben's browser asks every few seconds, "Is there anything new?" This is called **polling**. It works with every server, and you can build it in a few minutes.

<figure class="sketch"><div><svg class="diagram" data-original="live-polling" viewBox="0 0 480 236" style="max-width:600px" role="group" aria-label="Ben asks the server three times, with 10 seconds between the questions. Twice the server answers that nothing is new. The third time it answers with the message."><defs><marker id="d-live-polling" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-live-polling-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-live-polling-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker><marker id="d-live-polling-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M104 28H374" marker-end="url(#d-live-polling-blue)"/><path class="edge dash c-red" data-ends="- -" d="M376 50H106" marker-end="url(#d-live-polling-red)"/><path class="edge c-blue" data-ends="- -" d="M104 104H374" marker-end="url(#d-live-polling-blue)"/><path class="edge dash c-red" data-ends="- -" d="M376 126H106" marker-end="url(#d-live-polling-red)"/><path class="edge c-blue" data-ends="- -" d="M104 180H374" marker-end="url(#d-live-polling-blue)"/><path class="edge c-green" data-ends="- -" d="M376 202H106" marker-end="url(#d-live-polling-green)"/><g class="box net" data-id="b"><rect x="10" y="10" width="92" height="216" rx="6"/><text x="56" y="113.8" font-size="17" text-anchor="middle"><tspan x="56">Ben’s</tspan><tspan x="56" dy="20.4">phone</tspan></text></g><g class="box app" data-id="s"><rect x="378" y="10" width="92" height="216" rx="6"/><text x="424" y="124.0" font-size="17" text-anchor="middle"><tspan x="424">Server</tspan></text></g><text x="180" y="92.3" font-size="15" class="small"><tspan x="180">10 seconds later</tspan></text><text x="180" y="168.3" font-size="15" class="small"><tspan x="180">10 seconds later</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The browser</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The server</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>“Is there anything new?”</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red dash" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>“No”, a wasted question</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>“Yes”, with the message</span></li></ul></div></figure>

It has two weak points. If the browser asks every 10 seconds, a message can arrive up to 10 seconds late. And most of the questions are wasted, because usually nothing is new. With 10,000 open chats, the server has to answer 1,000 questions every second, even at night when nobody is writing.

Polling is still a good choice when a small delay doesn't matter, for example for a news page that is updated every few minutes.

## Long polling: ask once and wait

With **long polling**, the browser asks the same question, but the server doesn't answer "no". It keeps the request open until there is a message, and then it answers. The browser shows the message and immediately asks again.

<figure class="sketch"><div><svg class="diagram" data-original="live-long-polling" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="Ben asks the server once. The server keeps the request open until a message arrives and then answers with it. Ben immediately asks again."><defs><marker id="d-live-long-polling" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-live-long-polling-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-live-long-polling-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M104 34H374" marker-end="url(#d-live-long-polling-blue)"/><path class="edge c-green" data-ends="- -" d="M376 122H106" marker-end="url(#d-live-long-polling-green)"/><path class="edge c-blue" data-ends="- -" d="M104 152H374" marker-end="url(#d-live-long-polling-blue)"/><g class="box net" data-id="b"><rect x="10" y="10" width="92" height="192" rx="6"/><text x="56" y="101.8" font-size="17" text-anchor="middle"><tspan x="56">Ben’s</tspan><tspan x="56" dy="20.4">phone</tspan></text></g><g class="box app" data-id="s"><rect x="378" y="10" width="92" height="192" rx="6"/><text x="424" y="112.0" font-size="17" text-anchor="middle"><tspan x="424">Server</tspan></text></g><text x="160" y="81.3" font-size="15" class="small"><tspan x="160">The server waits until</tspan></text><text x="160" y="103.3" font-size="15" class="small"><tspan x="160">there is a message</tspan></text><text x="160" y="197.3" font-size="15" class="small"><tspan x="160">It waits again</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The browser</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The server</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>“Is there anything new?”</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>The answer, with the message</span></li></ul></div></figure>

It's like a shop assistant who says, "Please stay on the phone, I'll tell you when it arrives," so you don't have to call every 10 seconds. The message arrives almost at once, and there are far fewer wasted questions. However, every message still needs a new request. If there are many messages each second, this becomes a lot of work.

## Server-Sent Events and WebSocket: keep the connection open

The other two ways open one connection and leave it open, so nobody has to ask again.

With **Server-Sent Events (SSE)**, only the server talks. It sends one update after another through a normal HTTP connection. This works like a radio: you can listen, but you can't answer. If the connection breaks, the browser connects again by itself.

With a **WebSocket**, both sides can talk at any time. This works like a phone call. The browser first sends a normal HTTP request and asks to switch to WebSocket. If the server agrees, the connection stays open for both directions. If it breaks, your own code or a library has to connect again.

<figure class="sketch"><div><svg class="diagram" data-original="live-open" viewBox="0 0 480 220" style="max-width:600px" role="group" aria-label="With Server-Sent Events, updates only go from the server to the browser. With a WebSocket, messages go in both directions through the same connection."><defs><marker id="d-live-open" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-live-open-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-live-open-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-green" data-ends="- -" d="M364 62H116" marker-end="url(#d-live-open-green)"/><path class="edge c-blue" data-ends="- -" d="M116 174H364" marker-start="url(#d-live-open-blue)" marker-end="url(#d-live-open-blue)"/><g class="box net" data-id="b1"><rect x="10" y="39" width="104" height="46" rx="6"/><text x="62" y="68.0" font-size="17" text-anchor="middle"><tspan x="62">Browser</tspan></text></g><g class="box app" data-id="s1"><rect x="366" y="39" width="104" height="46" rx="6"/><text x="418" y="68.0" font-size="17" text-anchor="middle"><tspan x="418">Server</tspan></text></g><g class="box net" data-id="b2"><rect x="10" y="151" width="104" height="46" rx="6"/><text x="62" y="179.9" font-size="17" text-anchor="middle"><tspan x="62">Browser</tspan></text></g><g class="box app" data-id="s2"><rect x="366" y="151" width="104" height="46" rx="6"/><text x="418" y="179.9" font-size="17" text-anchor="middle"><tspan x="418">Server</tspan></text></g><text x="12" y="33.3" font-size="15" class="small"><tspan x="12">Server-Sent Events: like a radio</tspan></text><text x="12" y="145.3" font-size="15" class="small"><tspan x="12">WebSocket: like a phone call</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The browser</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The server</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Only the server sends</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/><path class="head c-blue" d="M10 4L1 9L10 14z"/></svg><span>Both sides send</span></li></ul></div></figure>

## Which one should you choose?

| | Who can send? | How fast is an update? | Good for |
|---|---|---|---|
| **Polling** | The browser asks, and the server answers | Late by up to the waiting time | News, or a status that changes rarely |
| **Long polling** | The browser asks, and the server answers later | Almost at once | A few messages, or when the other ways are blocked |
| **Server-Sent Events** | Only the server | Almost at once | Live scores, prices, notifications |
| **WebSocket** | Both sides | Almost at once | Chat, games, editing together |

Start with this question: "Does the browser also have to send a lot?" If it only has to listen, Server-Sent Events are simpler. If both sides send often, choose a WebSocket.

## What happens with many servers?

An open connection belongs to one server. Suppose Anna is connected to server 1 and Ben is connected to server 2. Anna's message arrives at server 1, but server 1 has no connection to Ben, so it can't deliver the message.

The servers need a way to tell each other about new messages. Each server listens to a shared channel, which Redis can provide, for example. Server 1 puts the message into the channel, server 2 reads it there, and server 2 sends it to Ben.

<figure class="sketch"><div><svg class="diagram" data-original="live-servers" viewBox="0 0 480 220" style="max-width:600px" role="group" aria-label="Anna sends a message to Server 1. Server 1 puts it into the shared channel. Server 2 reads it from the channel and sends it to Ben."><defs><marker id="d-live-servers" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-live-servers-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-live-servers-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M98 48H168" marker-end="url(#d-live-servers-blue)"/><path class="edge c-blue" data-ends="- -" d="M276 48C350 48 400 52 408 76" marker-end="url(#d-live-servers-blue)"/><path class="edge c-green" data-ends="- -" d="M408 142C400 168 350 172 278 172" marker-end="url(#d-live-servers-green)"/><path class="edge c-green" data-ends="- -" d="M168 172H98" marker-end="url(#d-live-servers-green)"/><g class="box net" data-id="a"><rect x="12" y="25" width="84" height="46" rx="6"/><text x="54" y="54.0" font-size="17" text-anchor="middle"><tspan x="54">Anna</tspan></text></g><g class="box app" data-id="s1"><rect x="170" y="25" width="104" height="46" rx="6"/><text x="222" y="54.0" font-size="17" text-anchor="middle"><tspan x="222">Server 1</tspan></text></g><g class="box cache" data-id="c"><rect x="362" y="80" width="104" height="60" rx="6"/><text x="414" y="105.8" font-size="17" text-anchor="middle"><tspan x="414">Shared</tspan><tspan x="414" dy="20.4">channel</tspan></text></g><g class="box app" data-id="s2"><rect x="170" y="149" width="104" height="46" rx="6"/><text x="222" y="177.9" font-size="17" text-anchor="middle"><tspan x="222">Server 2</tspan></text></g><g class="box net" data-id="b"><rect x="12" y="149" width="84" height="46" rx="6"/><text x="54" y="177.9" font-size="17" text-anchor="middle"><tspan x="54">Ben</tspan></text></g><text x="128" y="37.3" font-size="15" class="small"><tspan x="128">1</tspan></text><text x="334" y="37.3" font-size="15" class="small"><tspan x="334">2</tspan></text><text x="334" y="201.3" font-size="15" class="small"><tspan x="334">3</tspan></text><text x="128" y="201.3" font-size="15" class="small"><tspan x="128">4</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The phones</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The chat servers</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Every server listens to it</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Anna’s message goes in</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>It goes out to Ben</span></li></ul></div></figure>

Every open connection also uses some memory, even when nobody is writing, and one server can only hold a limited number. So with live updates, you count the open connections and not only the requests per second.

## What if the connection breaks?

Phones lose their connection all the time, for example in a tunnel. Three simple rules help:

- **Save the message first.** The server writes it to the database before it sends it, so a broken connection can't lose it.
- **Remember the last message.** When Ben's phone connects again, it says, "My last message was number 41," and the server sends everything after it. Server-Sent Events have this idea built in.
- **Check that the other side is still there.** With a WebSocket, one side sends a small "ping" from time to time, and the other side answers with a "pong". If there is no answer, the connection is closed and opened again.

When a server restarts, all its users connect again at the same moment. To avoid this rush, each phone should wait a short, random time first. We explain this in [Handling failures](/system-design-interactive/more-topics/handling-failures/).

## Disadvantage(s): live updates

- Open connections use memory on the server all the time, even when nothing happens.
- You need extra parts, such as the shared channel between the servers and the code that connects again.
- Some company networks and proxies block WebSockets or close connections that are quiet for too long.
- Without HTTP/2, a browser allows only 6 Server-Sent Events connections to one website, counted over all its open tabs.
- It's often not necessary. If people are happy with information that is a minute old, polling is easier to build and to run.

## In an interview

This topic comes up when you design a chat, a notification system or a live map. Say which way you choose and why. You could answer like this:

> "In a chat, both people send and receive, so I would use a WebSocket. Each user stays connected to one of the chat servers. When Anna writes to Ben, her server first saves the message and then puts it into a shared channel. Ben's server reads it there and sends it to his phone. If Ben is offline, the message is already saved, and he gets it when he connects again. For a live score I would use Server-Sent Events, because the users only listen."

## Build it yourself

| What you want to do | Where to look |
|---|---|
| Use a WebSocket in the browser | [Writing WebSocket client applications](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API/Writing_WebSocket_client_applications) by MDN |
| Use Server-Sent Events | [Using server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events) by MDN |
| Build a WebSocket server in Java with Spring | [WebSockets](https://docs.spring.io/spring-framework/reference/web/websocket.html) in the Spring documentation |
| Send Server-Sent Events from Spring | [Asynchronous requests](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-async.html), in the part about `SseEmitter` |
| Use a library that connects again for you | [Socket.IO](https://github.com/socketio/socket.io) |

## Source(s) and further reading

All of these are free to read, and you don't need to log in.

- [The WebSocket API](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API) by MDN
- [Long polling](https://javascript.info/long-polling) by javascript.info
- [Server Sent Events](https://javascript.info/server-sent-events) by javascript.info
- [WebSockets, and when to use them](https://docs.spring.io/spring-framework/reference/web/websocket.html) in the Spring documentation
- [Hosting and scaling live connections](https://learn.microsoft.com/en-us/aspnet/core/signalr/scale) by Microsoft
