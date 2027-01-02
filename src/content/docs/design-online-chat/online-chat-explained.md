---
title: "Design an online chat: explained"
prev: {"link":"/system-design-interactive/design-online-chat/","label":"Design an online chat"}
next: {"link":"/system-design-interactive/system-design-topics-start-here/","label":"System design topics: start here"}
---

Ana and Maya are planning a surprise party for Leo in a group chat. They have already discussed the cake, the guests and the time. Then Maya invites one more friend to the group, and a moment later she realises that it's Leo. Can he now read everything they wrote before he joined?

The answer isn't decided by the phone or by the network. It's decided by the person who designed the classes, and in this exercise that person is you.

The Primer's page for this [exercise](/system-design-interactive/design-online-chat/) has a long list of features and an outline of the code, but almost every method is left empty. This page builds the features in Java, one group at a time, and explains each decision on the way. At the end, you will know what happens to Leo's surprise.

## What are we building?

The list on the Primer's page looks long, but it contains only three groups of features.

| Group | What a user can do |
|---|---|
| People | You can add, rename and remove a user. |
| Friends | You can send a friend request. The other person approves or rejects it. You can also remove a friend. |
| Conversations | You can write to one friend in private, or create a group, invite your friends and write to all of them. |

It helps to say these three groups out loud at the beginning of an interview. They show that you have understood the task, and they become the plan for your code.

## Ask these questions first

The Primer gives its assumptions as a list and not as questions. These are the most important ones, with the reason why each one matters.

| What you ask | The answer | Why it matters |
|---|---|---|
| Can users send pictures or videos? | No, only text. | A message is just a piece of text, so we don't need to store files. |
| Who can you write to in private? | You can write to your friends. | We have to check the friendship before we accept a message. |
| Does the other person have to agree to a friendship? | Yes, they approve or reject a request. | A request is something we have to store until it's answered. |
| Who can be invited to a group? | You can invite your friends. | The same check is useful a second time. |
| Does it have to work for millions of users? | Not at first. | We can keep everything in the memory of one program, and concentrate on the classes. |

## Step 1: Find the classes

We look for the nouns again. "A **user** has friends and takes part in **chats**. A chat contains **messages**, and it's either a **private chat** or a **group chat**." We also need somebody who looks after all the users and the friend requests, and we call that class the **user service**.

<figure class="sketch"><div><svg class="diagram" data-original="chat-classes" viewBox="0 0 480 180" style="max-width:600px" role="group" aria-label="A UserService looks after Users. A User takes part in Chats, and a Chat contains Messages. PrivateChat and GroupChat are two kinds of Chat."><defs><marker id="d-chat-classes" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-chat-classes-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-chat-classes-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M125 42H150" marker-end="url(#d-chat-classes-blue)"/><path class="edge c-green" data-ends="- -" d="M226 42H254" marker-start="url(#d-chat-classes-green)" marker-end="url(#d-chat-classes-green)"/><path class="edge c-blue" data-ends="- -" d="M330 42H371" marker-end="url(#d-chat-classes-blue)"/><path class="edge dash" data-ends="- -" d="M222 126C222 95 265 95 278 68" marker-end="url(#d-chat-classes)"/><path class="edge dash" data-ends="- -" d="M362 126C362 95 319 95 306 68" marker-end="url(#d-chat-classes)"/><g class="box net" data-id="s"><rect x="6" y="19" width="116" height="46" rx="6"/><text x="64" y="48.0" font-size="17" text-anchor="middle"><tspan x="64">UserService</tspan></text></g><g class="box user" data-id="u"><rect x="153" y="19" width="70" height="46" rx="6"/><text x="188" y="48.0" font-size="17" text-anchor="middle"><tspan x="188">User</tspan></text></g><g class="box app" data-id="c"><rect x="257" y="19" width="70" height="46" rx="6"/><text x="292" y="48.0" font-size="17" text-anchor="middle"><tspan x="292">Chat</tspan></text></g><g class="box cache" data-id="m"><rect x="374" y="19" width="96" height="46" rx="6"/><text x="422" y="48.0" font-size="17" text-anchor="middle"><tspan x="422">Message</tspan></text></g><g class="box db2" data-id="p"><rect x="164" y="127" width="116" height="42" rx="6"/><text x="222" y="153.6" font-size="16" text-anchor="middle"><tspan x="222">PrivateChat</tspan></text></g><g class="box db2" data-id="g"><rect x="304" y="127" width="116" height="42" rx="6"/><text x="362" y="153.6" font-size="16" text-anchor="middle"><tspan x="362">GroupChat</tspan></text></g></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Looks after all the users</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A person</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>What both kinds of chats share</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>One piece of text</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db2"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The two kinds of chats</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Contains many of these</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/><path class="head c-green" d="M10 4L1 9L10 14z"/></svg><span>Each one knows the other</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge dash" d="M1 9H27"/><path class="head" d="M24 4L33 9L24 14z"/></svg><span>Is a kind of</span></li></ul></div></figure>

| Class | What it knows | What it does |
|---|---|---|
| `UserService` | It knows all the users. | It adds and removes users, and it handles friend requests. |
| `User` | It knows the user's friends, open friend requests and chats. | It sends a private message to a friend. |
| `Chat` | It knows its members and its messages. | It accepts new messages and shows them, but only to members. |
| `Message` | It knows who wrote it, the text and the time. | It never changes. |

Why does the user service handle friend requests, and not the user? A friendship always concerns **two** people, and both sides have to change at the same moment. It's safer if one class, which can see both of them, does this in one place.

## Step 2: Write the friendships

Let's begin with what a user has to remember.

```java
class User {
    private String name;
    final Set<User> friends = new HashSet<>();
    final Set<User> requests = new HashSet<>();
    final Set<GroupChat> groups = new HashSet<>();
    final Map<User, PrivateChat> privateChats = new HashMap<>();

    User(String name) {
        this.name = name;
    }

    void rename(String newName) {
        name = newName;
    }

    boolean isFriendOf(User other) {
        return friends.contains(other);
    }

    @Override
    public String toString() {
        return name;
    }
}
```

The set `requests` holds the people who would like to be this user's friend and are still waiting for an answer. We use sets because nobody should be in your list of friends twice, and because a set can tell us very quickly whether somebody is in it.

The Primer also stores a **hash of the password**, so that the real password is never saved anywhere. We leave out logging in on this page, because it isn't on the list of features.

### What happens when a request is approved?

Ana wants to be friends with Maya. The next picture shows what we store before and after Maya says yes.

<figure class="sketch"><div><svg class="diagram" data-original="chat-friends" viewBox="0 0 480 196" style="max-width:600px" role="group" aria-label="After Ana sends a request, neither has a new friend, and Ana is added to the requests of Maya. After Maya approves, Ana is removed from the requests, Maya is added to the friends of Ana, and Ana is added to the friends of Maya."><defs><marker id="d-chat-friends" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><g class="box app" data-id="a1"><rect x="10" y="55" width="140" height="42" rx="6"/><text x="80" y="81.6" font-size="16" text-anchor="middle"><tspan x="80">Nobody</tspan></text></g><g class="box app" data-id="b1"><rect x="170" y="55" width="140" height="42" rx="6"/><text x="240" y="81.6" font-size="16" text-anchor="middle"><tspan x="240">Nobody</tspan></text></g><g class="box new" data-id="c1"><rect x="330" y="55" width="140" height="42" rx="6"/><text x="400" y="81.6" font-size="16" text-anchor="middle"><tspan x="400">Ana</tspan></text></g><g class="box new" data-id="a2"><rect x="10" y="145" width="140" height="42" rx="6"/><text x="80" y="171.6" font-size="16" text-anchor="middle"><tspan x="80">Maya</tspan></text></g><g class="box new" data-id="b2"><rect x="170" y="145" width="140" height="42" rx="6"/><text x="240" y="171.6" font-size="16" text-anchor="middle"><tspan x="240">Ana</tspan></text></g><g class="box gone" data-id="c2"><rect x="330" y="145" width="140" height="42" rx="6"/><text x="400" y="171.6" font-size="16" text-anchor="middle"><tspan x="400">Ana</tspan></text></g><text x="34" y="19.3" font-size="15" class="small"><tspan x="34">Ana's friends</tspan></text><text x="188" y="19.3" font-size="15" class="small"><tspan x="188">Maya's friends</tspan></text><text x="344" y="19.3" font-size="15" class="small"><tspan x="344">Maya's requests</tspan></text><text x="10" y="47.3" font-size="15" class="small"><tspan x="10">1. Ana sends a request</tspan></text><text x="10" y="137.3" font-size="15" class="small"><tspan x="10">2. Maya approves it</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Nothing is stored here yet</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A name that is added</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A name that is removed</span></li></ul></div></figure>

When Ana sends the request, only one thing changes, which is that Ana appears in Maya's requests. When Maya approves it, **three** things change. The request disappears, Maya becomes a friend of Ana, and Ana becomes a friend of Maya.

If we forgot one of the two friendships, Ana would see Maya in her list, but Maya wouldn't see Ana. Mistakes like this are hard to find later, so we write both changes next to each other.

```java
public class UserService {
    private final Map<Integer, User> usersById = new HashMap<>();

    public User addUser(int id, String name) {
        User user = new User(name);
        usersById.put(id, user);
        return user;
    }

    public void renameUser(int id, String newName) {
        find(id).rename(newName);
    }

    public void sendFriendRequest(int fromId, int toId) {
        User from = find(fromId);
        User to = find(toId);
        if (from == to || from.isFriendOf(to)) {
            return;
        }
        if (from.requests.contains(to)) {
            approveFriendRequest(toId, fromId);
        } else {
            to.requests.add(from);
        }
    }

    public void approveFriendRequest(int fromId, int toId) {
        User from = find(fromId);
        User to = find(toId);
        if (!to.requests.remove(from)) {
            throw new IllegalStateException("There is no such request");
        }
        from.friends.add(to);
        to.friends.add(from);
    }

    public void rejectFriendRequest(int fromId, int toId) {
        find(toId).requests.remove(find(fromId));
    }

    public void removeFriend(int firstId, int secondId) {
        User first = find(firstId);
        User second = find(secondId);
        first.friends.remove(second);
        second.friends.remove(first);
    }

    public void removeUser(int id) {
        User user = find(id);
        for (User other : usersById.values()) {
            other.friends.remove(user);
            other.requests.remove(user);
        }
        for (GroupChat group : List.copyOf(user.groups)) {
            group.leave(user);
        }
        usersById.remove(id);
    }

    private User find(int id) {
        User user = usersById.get(id);
        if (user == null) {
            throw new NoSuchElementException("No user with the id " + id);
        }
        return user;
    }
}
```

Two places in this code are worth a second look.

The first is in `sendFriendRequest`. What if Ana sends a request to Maya, and Maya has already sent one to Ana? Both of them want to be friends, so there is no need to ask again. We simply approve the request that is already there.

The second is `removeUser`. It isn't enough to take the user out of the map. The user is also in the friend lists, the open requests and the groups of other people. If we forgot those, a user who no longer exists would still appear in their lists.

## Step 3: Write the Message and the Chat

A message has an author, a text and a time.

```java
record Message(User sender, String text, Instant sentAt) {
    @Override
    public String toString() {
        return sender + ": " + text;
    }
}
```

A `record` is a short way to write a class in Java whose values never change after it has been created. That suits a message well.

The Primer's outline has a text and a time, but **no sender**. In a group of ten people, a message without a name would be quite confusing, so we add it.

Private chats and group chats have a lot in common. Both have members, both have messages, and in both of them only the members may read and write. We write this part once.

```java
abstract class Chat {
    private final Set<User> members = new HashSet<>();
    private final List<Message> messages = new ArrayList<>();

    protected void addMember(User user) {
        members.add(user);
    }

    protected void removeMember(User user) {
        members.remove(user);
    }

    void post(User sender, String text) {
        checkMember(sender);
        messages.add(new Message(sender, text, Instant.now()));
    }

    List<Message> read(User reader) {
        checkMember(reader);
        return List.copyOf(messages);
    }

    protected void checkMember(User user) {
        if (!members.contains(user)) {
            throw new IllegalStateException(user + " is not a member of this chat");
        }
    }
}
```

The `read` method returns a **copy** of the list. If it returned the real list, somebody outside the class could delete messages from it or add false ones.

## Step 4: Write the two kinds of chats

### A private chat

A private chat always has exactly two members, and they never change.

```java
class PrivateChat extends Chat {
    PrivateChat(User first, User second) {
        addMember(first);
        addMember(second);
    }
}
```

The difficult question is who creates it. Suppose that Ana writes "Hello!" to Maya, and the program creates a chat and saves it for Ana. Then Maya answers. If the program finds no chat on Maya's side, it may create a second one.

<figure class="sketch"><div><svg class="diagram" data-original="chat-shared" viewBox="0 0 480 206" style="max-width:600px" role="group" aria-label="In the wrong way, Ana has one chat with the message Hello, and Maya has another chat with the message Hi, Ana. In the right way, both Ana and Maya point to the same chat, which holds both messages."><defs><marker id="d-chat-shared" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-chat-shared-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker><marker id="d-chat-shared-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-red" data-ends="- -" d="M83 62H114" marker-end="url(#d-chat-shared-red)"/><path class="edge c-red" data-ends="- -" d="M397 62H366" marker-end="url(#d-chat-shared-red)"/><path class="edge c-green" data-ends="- -" d="M83 166H162" marker-end="url(#d-chat-shared-green)"/><path class="edge c-green" data-ends="- -" d="M397 166H318" marker-end="url(#d-chat-shared-green)"/><g class="box user" data-id="a"><rect x="8" y="41" width="72" height="42" rx="6"/><text x="44" y="68.0" font-size="17" text-anchor="middle"><tspan x="44">Ana</tspan></text></g><g class="box gone" data-id="x"><rect x="117" y="39" width="110" height="46" rx="6"/><text x="172" y="67.6" font-size="16" text-anchor="middle"><tspan x="172">Hello!</tspan></text></g><g class="box gone" data-id="y"><rect x="253" y="39" width="110" height="46" rx="6"/><text x="308" y="67.6" font-size="16" text-anchor="middle"><tspan x="308">Hi, Ana!</tspan></text></g><g class="box user" data-id="b"><rect x="400" y="41" width="72" height="42" rx="6"/><text x="436" y="68.0" font-size="17" text-anchor="middle"><tspan x="436">Maya</tspan></text></g><g class="box user" data-id="a2"><rect x="8" y="145" width="72" height="42" rx="6"/><text x="44" y="171.9" font-size="17" text-anchor="middle"><tspan x="44">Ana</tspan></text></g><g class="box new" data-id="c"><rect x="165" y="137" width="150" height="58" rx="6"/><text x="240" y="162.0" font-size="16" text-anchor="middle"><tspan x="240">Hello!</tspan><tspan x="240" dy="19.2">Hi, Ana!</tspan></text></g><g class="box user" data-id="b2"><rect x="400" y="145" width="72" height="42" rx="6"/><text x="436" y="171.9" font-size="17" text-anchor="middle"><tspan x="436">Maya</tspan></text></g><text x="8" y="23.3" font-size="15" class="small"><tspan x="8">Two chats: neither sees what the other wrote</tspan></text><text x="8" y="123.3" font-size="15" class="small"><tspan x="8">One chat: both see everything</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A person</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Two separate chats, which is wrong</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>One chat for both, which is right</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>Each has a different chat</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>Both have the same chat</span></li></ul></div></figure>

In the upper part of the picture, Ana's message is in one chat and Maya's answer is in another. Each of them is waiting for the other, and both think that they are being ignored. In the lower part, there is **one chat object, and both users point to it**.

So when we create a private chat, we save the same object on both sides at once. These two methods belong to the `User` class from step 2.

```java
void messageFriend(User friend, String text) {
    if (!isFriendOf(friend)) {
        throw new IllegalStateException(friend + " is not a friend of " + this);
    }
    PrivateChat chat = privateChats.get(friend);
    if (chat == null) {
        chat = new PrivateChat(this, friend);
        privateChats.put(friend, chat);
        friend.privateChats.put(this, chat);
    }
    chat.post(this, text);
}

List<Message> conversationWith(User friend) {
    PrivateChat chat = privateChats.get(friend);
    return chat == null ? List.of() : chat.read(this);
}
```

The friendship is checked every time a message is sent, and not only when the chat begins. If Ana and Maya stop being friends, neither of them can write to the other any more, but both can still read their old conversation.

### A group chat

A group begins with the person who creates it. After that, each member can invite their own friends.

```java
class GroupChat extends Chat {
    GroupChat(User creator) {
        join(creator);
    }

    void invite(User inviter, User friend) {
        checkMember(inviter);
        if (!inviter.isFriendOf(friend)) {
            throw new IllegalStateException(friend + " is not a friend of " + inviter);
        }
        join(friend);
    }

    void leave(User user) {
        removeMember(user);
        user.groups.remove(this);
    }

    private void join(User user) {
        addMember(user);
        user.groups.add(this);
    }
}
```

There are two checks in `invite`. The person who invites must be a member of the group, and the new person must be a friend of theirs. Otherwise, a stranger could bring other strangers into your conversation.

You have now seen the same pattern three times. A friendship, a private chat and a membership each connect two things, so **each of them is stored on both sides, and one method always changes both sides together**.

## Will Leo find out about the party?

We can now answer the question from the beginning. Look at the `read` method again. It checks whether the reader is a member **now**, and then it returns all the messages. It doesn't ask when the person joined.

<figure class="sketch"><div><svg class="diagram" data-original="chat-history" viewBox="0 0 480 214" style="max-width:600px" role="group" aria-label="A group has five messages. Leo joins after the third one. In the first way, Leo can read all five messages. In the second way, Leo can read only messages 4 and 5, which were written after he joined."><defs><marker id="d-chat-history" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-chat-history-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M286 34V90"/><path class="edge c-blue" data-ends="- -" d="M286 144V200"/><g class="box new" data-id="a0"><rect x="14" y="41" width="76" height="42" rx="6"/><text x="52" y="68.0" font-size="17" text-anchor="middle"><tspan x="52">1</tspan></text></g><g class="box new" data-id="a1"><rect x="106" y="41" width="76" height="42" rx="6"/><text x="144" y="68.0" font-size="17" text-anchor="middle"><tspan x="144">2</tspan></text></g><g class="box new" data-id="a2"><rect x="198" y="41" width="76" height="42" rx="6"/><text x="236" y="68.0" font-size="17" text-anchor="middle"><tspan x="236">3</tspan></text></g><g class="box new" data-id="a3"><rect x="298" y="41" width="76" height="42" rx="6"/><text x="336" y="68.0" font-size="17" text-anchor="middle"><tspan x="336">4</tspan></text></g><g class="box new" data-id="a4"><rect x="390" y="41" width="76" height="42" rx="6"/><text x="428" y="68.0" font-size="17" text-anchor="middle"><tspan x="428">5</tspan></text></g><g class="box db2" data-id="b0"><rect x="14" y="151" width="76" height="42" rx="6"/><text x="52" y="177.9" font-size="17" text-anchor="middle"><tspan x="52">1</tspan></text></g><g class="box db2" data-id="b1"><rect x="106" y="151" width="76" height="42" rx="6"/><text x="144" y="177.9" font-size="17" text-anchor="middle"><tspan x="144">2</tspan></text></g><g class="box db2" data-id="b2"><rect x="198" y="151" width="76" height="42" rx="6"/><text x="236" y="177.9" font-size="17" text-anchor="middle"><tspan x="236">3</tspan></text></g><g class="box new" data-id="b3"><rect x="298" y="151" width="76" height="42" rx="6"/><text x="336" y="177.9" font-size="17" text-anchor="middle"><tspan x="336">4</tspan></text></g><g class="box new" data-id="b4"><rect x="390" y="151" width="76" height="42" rx="6"/><text x="428" y="177.9" font-size="17" text-anchor="middle"><tspan x="428">5</tspan></text></g><text x="8" y="23.3" font-size="15" class="small"><tspan x="8">Leo reads everything, as in our code</tspan></text><text x="8" y="127.3" font-size="15" class="small"><tspan x="8">Leo reads only what comes after he joined</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A message that Leo can read</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db2"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A message that is hidden from Leo</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H33"/></svg><span>The moment when Leo joins</span></li></ul></div></figure>

Our code works like the upper row. Leo becomes a member, and he can read all the messages, including the ones about his own party. The surprise is over.

To protect the older messages, you would have to remember one more thing for each member, which is **how many messages there were when they joined**. Then `read` would return only the messages after that point, as in the lower row.

Neither way is wrong. In a group for work, it's useful when a new colleague can read what was discussed before. In a private group of friends, people may expect that old messages stay hidden. The Primer doesn't say which one it wants, so this is an excellent question to ask your interviewer.

## The complete solution

Here are all the pieces together. You can put them in one file called `UserService.java`.

```java
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.Set;

record Message(User sender, String text, Instant sentAt) {
    @Override
    public String toString() {
        return sender + ": " + text;
    }
}

abstract class Chat {
    private final Set<User> members = new HashSet<>();
    private final List<Message> messages = new ArrayList<>();

    protected void addMember(User user) {
        members.add(user);
    }

    protected void removeMember(User user) {
        members.remove(user);
    }

    void post(User sender, String text) {
        checkMember(sender);
        messages.add(new Message(sender, text, Instant.now()));
    }

    List<Message> read(User reader) {
        checkMember(reader);
        return List.copyOf(messages);
    }

    protected void checkMember(User user) {
        if (!members.contains(user)) {
            throw new IllegalStateException(user + " is not a member of this chat");
        }
    }
}

class PrivateChat extends Chat {
    PrivateChat(User first, User second) {
        addMember(first);
        addMember(second);
    }
}

class GroupChat extends Chat {
    GroupChat(User creator) {
        join(creator);
    }

    void invite(User inviter, User friend) {
        checkMember(inviter);
        if (!inviter.isFriendOf(friend)) {
            throw new IllegalStateException(friend + " is not a friend of " + inviter);
        }
        join(friend);
    }

    void leave(User user) {
        removeMember(user);
        user.groups.remove(this);
    }

    private void join(User user) {
        addMember(user);
        user.groups.add(this);
    }
}

class User {
    private String name;
    final Set<User> friends = new HashSet<>();
    final Set<User> requests = new HashSet<>();
    final Set<GroupChat> groups = new HashSet<>();
    final Map<User, PrivateChat> privateChats = new HashMap<>();

    User(String name) {
        this.name = name;
    }

    void rename(String newName) {
        name = newName;
    }

    boolean isFriendOf(User other) {
        return friends.contains(other);
    }

    void messageFriend(User friend, String text) {
        if (!isFriendOf(friend)) {
            throw new IllegalStateException(friend + " is not a friend of " + this);
        }
        PrivateChat chat = privateChats.get(friend);
        if (chat == null) {
            chat = new PrivateChat(this, friend);
            privateChats.put(friend, chat);
            friend.privateChats.put(this, chat);
        }
        chat.post(this, text);
    }

    List<Message> conversationWith(User friend) {
        PrivateChat chat = privateChats.get(friend);
        return chat == null ? List.of() : chat.read(this);
    }

    @Override
    public String toString() {
        return name;
    }
}

public class UserService {
    private final Map<Integer, User> usersById = new HashMap<>();

    public User addUser(int id, String name) {
        User user = new User(name);
        usersById.put(id, user);
        return user;
    }

    public void renameUser(int id, String newName) {
        find(id).rename(newName);
    }

    public void sendFriendRequest(int fromId, int toId) {
        User from = find(fromId);
        User to = find(toId);
        if (from == to || from.isFriendOf(to)) {
            return;
        }
        if (from.requests.contains(to)) {
            approveFriendRequest(toId, fromId);
        } else {
            to.requests.add(from);
        }
    }

    public void approveFriendRequest(int fromId, int toId) {
        User from = find(fromId);
        User to = find(toId);
        if (!to.requests.remove(from)) {
            throw new IllegalStateException("There is no such request");
        }
        from.friends.add(to);
        to.friends.add(from);
    }

    public void rejectFriendRequest(int fromId, int toId) {
        find(toId).requests.remove(find(fromId));
    }

    public void removeFriend(int firstId, int secondId) {
        User first = find(firstId);
        User second = find(secondId);
        first.friends.remove(second);
        second.friends.remove(first);
    }

    public void removeUser(int id) {
        User user = find(id);
        for (User other : usersById.values()) {
            other.friends.remove(user);
            other.requests.remove(user);
        }
        for (GroupChat group : List.copyOf(user.groups)) {
            group.leave(user);
        }
        usersById.remove(id);
    }

    private User find(int id) {
        User user = usersById.get(id);
        if (user == null) {
            throw new NoSuchElementException("No user with the id " + id);
        }
        return user;
    }
}
```

Let's play through the story from this page.

```java
UserService service = new UserService();
User ana = service.addUser(1, "Ana");
User maya = service.addUser(2, "Maya");
User leo = service.addUser(3, "Leo");

service.sendFriendRequest(1, 2);
System.out.println(ana.isFriendOf(maya));       // false
service.approveFriendRequest(1, 2);
System.out.println(ana.isFriendOf(maya));       // true

ana.messageFriend(maya, "Hello!");
maya.messageFriend(ana, "Hi, Ana!");
System.out.println(ana.conversationWith(maya)); // [Ana: Hello!, Maya: Hi, Ana!]

GroupChat party = new GroupChat(ana);
party.invite(ana, maya);
party.post(ana, "Shall we bake a cake for Leo?");

service.sendFriendRequest(3, 2);
service.approveFriendRequest(3, 2);
party.invite(maya, leo);
System.out.println(party.read(leo));            // [Ana: Shall we bake a cake for Leo?]
```

Ana and Leo aren't friends, so Ana couldn't have invited him. Maya could, and the last line shows what Leo sees on his phone.

## What the interviewer may ask next

These questions test whether your classes make a change easy.

| The question | How the design handles it |
|---|---|
| What if we want to show which messages are unread? | You would remember for each member how many messages they have read. The unread ones are all those that come after that number. |
| What if users can send pictures? | You would store the picture in a separate place for files and put only its address into the message. |
| What if somebody wants to block another user? | You would add a set of blocked users to `User`, and check it before a request or a message is accepted. |
| What if two people write at the same moment? | Two threads would change the same list at the same time, and a message could be lost. You would need a lock in `Chat` around adding and reading messages. |
| How does a message get to Maya's phone? | Our classes only store it. In a real system, the phone keeps a connection open, and the server sends new messages through it. |
| What if there are millions of users? | Then one program isn't enough, and the exercise becomes a system design question. The next part gives you a start. |

## Where you meet this idea again

The Primer says that we don't need to worry about a large number of users at first. When you do, each of our classes leads to one of the larger topics. Users and friendships would go into a [database](/system-design-interactive/database/), and the chats would be divided between many servers, for example by the id of the chat. Our notes on [consistent hashing](/system-design-interactive/database/consistent-hashing/) explain how such a division can work.

A group chat also has the same problem as Twitter. When one person writes, many others should see it. You can save the message once and let everybody read it from there, as we do here, or you can deliver a copy to every reader. The [Twitter exercise](/system-design-interactive/design-twitter/) looks at this choice for people with millions of followers.

## How to say it in an interview

Put the long list of features in order before you write any code. You could say something like this:

> "I see three groups of features, which are users, friendships and conversations. A UserService manages the users and the friend requests, because a friendship always changes two users at once. A Chat has members and messages, and only members can read or write. PrivateChat and GroupChat are two kinds of Chat. In a private chat, both users point to the same object, so that there is only one conversation. Before I start, I'd like to know whether new members of a group should see the older messages."

## Check yourself

Try to answer these in your own words before you open the answers.

1. Why does `UserService` approve a friend request, and not the `User`?
2. Ana sends a request to Maya, and Maya has already sent one to Ana. What happens in our code?
3. What goes wrong if Ana and Maya each have their own `PrivateChat` object?
4. Ana and Maya stop being friends. Can they still read their old messages, and can they write new ones?
5. Why does `read` return a copy of the list of messages?
6. Why isn't it enough for `removeUser` to take the user out of the map?

<details>
<summary>Show the answers</summary>

**Question 1:** A friendship changes two users at the same time. The service can see both of them and makes both changes in one place, so they can't disagree with each other.

**Question 2:** They become friends immediately. Both of them have shown that they want to, so the request from Maya is approved.

**Question 3:** The messages of each person go into a different chat, and neither of them sees the answers of the other.

**Question 4:** They can still read the old messages, because both are still members of the private chat. They can't write new ones, because `messageFriend` checks the friendship each time.

**Question 5:** Otherwise, other parts of the program could change the real list. They could delete a message or add one without any check.

**Question 6:** Other users still have this person in their friend lists, their open requests and their groups. All of these have to be cleaned up as well.

</details>
