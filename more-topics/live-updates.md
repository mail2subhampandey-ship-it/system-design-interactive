# Live updates

Source: https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/live-updates/
Our own notes, based on the work linked below.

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

*Diagram: Ben asks the server three times, with 10 seconds between the questions. Twice the server answers that nothing is new. The third time it answers with the message.*

It has two weak points. If the browser asks every 10 seconds, a message can arrive up to 10 seconds late. And most of the questions are wasted, because usually nothing is new. With 10,000 open chats, the server has to answer 1,000 questions every second, even at night when nobody is writing.

Polling is still a good choice when a small delay doesn't matter, for example for a news page that is updated every few minutes.

## Long polling: ask once and wait

With **long polling**, the browser asks the same question, but the server doesn't answer "no". It keeps the request open until there is a message, and then it answers. The browser shows the message and immediately asks again.

*Diagram: Ben asks the server once. The server keeps the request open until a message arrives and then answers with it. Ben immediately asks again.*

It's like a shop assistant who says, "Please stay on the phone, I'll tell you when it arrives," so you don't have to call every 10 seconds. The message arrives almost at once, and there are far fewer wasted questions. However, every message still needs a new request. If there are many messages each second, this becomes a lot of work.

## Server-Sent Events and WebSocket: keep the connection open

The other two ways open one connection and leave it open, so nobody has to ask again.

With **Server-Sent Events (SSE)**, only the server talks. It sends one update after another through a normal HTTP connection. This works like a radio: you can listen, but you can't answer. If the connection breaks, the browser connects again by itself.

With a **WebSocket**, both sides can talk at any time. This works like a phone call. The browser first sends a normal HTTP request and asks to switch to WebSocket. If the server agrees, the connection stays open for both directions. If it breaks, your own code or a library has to connect again.

*Diagram: With Server-Sent Events, updates only go from the server to the browser. With a WebSocket, messages go in both directions through the same connection.*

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

*Diagram: Anna sends a message to Server 1. Server 1 puts it into the shared channel. Server 2 reads it from the channel and sends it to Ben.*

Every open connection also uses some memory, even when nobody is writing, and one server can only hold a limited number. So with live updates, you count the open connections and not only the requests per second.

## What if the connection breaks?

Phones lose their connection all the time, for example in a tunnel. Three simple rules help:

- **Save the message first.** The server writes it to the database before it sends it, so a broken connection can't lose it.
- **Remember the last message.** When Ben's phone connects again, it says, "My last message was number 41," and the server sends everything after it. Server-Sent Events have this idea built in.
- **Check that the other side is still there.** With a WebSocket, one side sends a small "ping" from time to time, and the other side answers with a "pong". If there is no answer, the connection is closed and opened again.

When a server restarts, all its users connect again at the same moment. To avoid this rush, each phone should wait a short, random time first. We explain this in [Handling failures](https://mail2subhampandey-ship-it.github.io/system-design-interactive/more-topics/handling-failures/).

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
