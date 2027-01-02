---
title: "Consistent hashing: notes"
prev: {"link":"/system-design-interactive/database/","label":"Database"}
next: {"link":"/system-design-interactive/cache/","label":"Cache"}
---

Imagine that your website is growing, and you add one more cache server to help with the load. A minute later, your database crashes. You added a server to make things faster, so why did everything fall over?

This page answers that question, and then shows the simple idea that prevents it. It's based on Mathias Meyer's article [The simple magic of consistent hashing](http://www.paperplanes.de/2011/12/9/the-magic-of-consistent-hashing.html) (2011), rewritten in plain words. His article goes straight to why the idea is useful, so we wrote the first three sections ourselves to explain how it works.

## Why adding a server can break everything

Suppose you have too much data for one server, so you spread it over four. Whenever you need the data for a key such as `user:42`, you first have to work out which of the four servers is holding it.

The simplest way is to turn the key into a number, divide that number by the number of servers, and use the remainder. Turning a key into a number is called **hashing**, and the same key always gives the same number. This means that every part of your system can find the right server without asking anyone.

```text
server = hash(key) % number_of_servers
```

This works very well until the day you add a fifth server. The division now uses 5 and not 4, so most of the remainders change. The table below shows where each key lived before, and where the formula looks for it now.

| Hash of the key | Server when there are 4 | Server when there are 5 | Does it have to move? |
|---|---|---|---|
| 20 | 0 | 0 | No |
| 21 | 1 | 1 | No |
| 22 | 2 | 2 | No |
| 23 | 3 | 3 | No |
| 24 | 0 | 4 | **Yes** |
| 25 | 1 | 0 | **Yes** |
| 26 | 2 | 1 | **Yes** |
| 27 | 3 | 2 | **Yes** |

The picture shows the same keys on their servers. The red keys are the ones that the formula no longer finds in their old place, and the green keys are the same keys in the place where it now looks for them.

<figure class="sketch"><div><svg class="diagram" data-original="hash-mod" viewBox="0 0 480 308" style="max-width:600px" role="group" aria-label="With 4 servers, server 0 holds keys 20 and 24, server 1 holds 21 and 25, server 2 holds 22 and 26, and server 3 holds 23 and 27. After a fifth server joins, keys 24, 25, 26 and 27 are removed from their old servers and added to servers 4, 0, 1 and 2."><defs><marker id="d-hash-mod" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><g class="box app" data-id="s0"><rect x="10" y="35" width="84" height="34" rx="6"/><text x="52" y="57.6" font-size="16" text-anchor="middle"><tspan x="52">Server 0</tspan></text></g><g class="box cache" data-id="k0"><rect x="21" y="78" width="62" height="28" rx="6"/><text x="52" y="97.3" font-size="15" text-anchor="middle"><tspan x="52">Key 20</tspan></text></g><g class="box gone" data-id="g0"><rect x="21" y="112" width="62" height="28" rx="6"/><text x="52" y="131.3" font-size="15" text-anchor="middle"><tspan x="52">Key 24</tspan></text></g><g class="box app" data-id="s1"><rect x="104" y="35" width="84" height="34" rx="6"/><text x="146" y="57.6" font-size="16" text-anchor="middle"><tspan x="146">Server 1</tspan></text></g><g class="box cache" data-id="k1"><rect x="115" y="78" width="62" height="28" rx="6"/><text x="146" y="97.3" font-size="15" text-anchor="middle"><tspan x="146">Key 21</tspan></text></g><g class="box gone" data-id="g1"><rect x="115" y="112" width="62" height="28" rx="6"/><text x="146" y="131.3" font-size="15" text-anchor="middle"><tspan x="146">Key 25</tspan></text></g><g class="box app" data-id="s2"><rect x="198" y="35" width="84" height="34" rx="6"/><text x="240" y="57.6" font-size="16" text-anchor="middle"><tspan x="240">Server 2</tspan></text></g><g class="box cache" data-id="k2"><rect x="209" y="78" width="62" height="28" rx="6"/><text x="240" y="97.3" font-size="15" text-anchor="middle"><tspan x="240">Key 22</tspan></text></g><g class="box gone" data-id="g2"><rect x="209" y="112" width="62" height="28" rx="6"/><text x="240" y="131.3" font-size="15" text-anchor="middle"><tspan x="240">Key 26</tspan></text></g><g class="box app" data-id="s3"><rect x="292" y="35" width="84" height="34" rx="6"/><text x="334" y="57.6" font-size="16" text-anchor="middle"><tspan x="334">Server 3</tspan></text></g><g class="box cache" data-id="k3"><rect x="303" y="78" width="62" height="28" rx="6"/><text x="334" y="97.3" font-size="15" text-anchor="middle"><tspan x="334">Key 23</tspan></text></g><g class="box gone" data-id="g3"><rect x="303" y="112" width="62" height="28" rx="6"/><text x="334" y="131.3" font-size="15" text-anchor="middle"><tspan x="334">Key 27</tspan></text></g><g class="box app" data-id="t0"><rect x="10" y="195" width="84" height="34" rx="6"/><text x="52" y="217.6" font-size="16" text-anchor="middle"><tspan x="52">Server 0</tspan></text></g><g class="box app" data-id="t1"><rect x="104" y="195" width="84" height="34" rx="6"/><text x="146" y="217.6" font-size="16" text-anchor="middle"><tspan x="146">Server 1</tspan></text></g><g class="box app" data-id="t2"><rect x="198" y="195" width="84" height="34" rx="6"/><text x="240" y="217.6" font-size="16" text-anchor="middle"><tspan x="240">Server 2</tspan></text></g><g class="box app" data-id="t3"><rect x="292" y="195" width="84" height="34" rx="6"/><text x="334" y="217.6" font-size="16" text-anchor="middle"><tspan x="334">Server 3</tspan></text></g><g class="box new" data-id="t4"><rect x="386" y="195" width="84" height="34" rx="6"/><text x="428" y="217.6" font-size="16" text-anchor="middle"><tspan x="428">Server 4</tspan></text></g><g class="box cache" data-id="l0"><rect x="21" y="238" width="62" height="28" rx="6"/><text x="52" y="257.3" font-size="15" text-anchor="middle"><tspan x="52">Key 20</tspan></text></g><g class="box cache" data-id="l1"><rect x="115" y="238" width="62" height="28" rx="6"/><text x="146" y="257.3" font-size="15" text-anchor="middle"><tspan x="146">Key 21</tspan></text></g><g class="box cache" data-id="l2"><rect x="209" y="238" width="62" height="28" rx="6"/><text x="240" y="257.3" font-size="15" text-anchor="middle"><tspan x="240">Key 22</tspan></text></g><g class="box cache" data-id="l3"><rect x="303" y="238" width="62" height="28" rx="6"/><text x="334" y="257.3" font-size="15" text-anchor="middle"><tspan x="334">Key 23</tspan></text></g><g class="box new" data-id="n0"><rect x="21" y="272" width="62" height="28" rx="6"/><text x="52" y="291.3" font-size="15" text-anchor="middle"><tspan x="52">Key 25</tspan></text></g><g class="box new" data-id="n1"><rect x="115" y="272" width="62" height="28" rx="6"/><text x="146" y="291.3" font-size="15" text-anchor="middle"><tspan x="146">Key 26</tspan></text></g><g class="box new" data-id="n2"><rect x="209" y="272" width="62" height="28" rx="6"/><text x="240" y="291.3" font-size="15" text-anchor="middle"><tspan x="240">Key 27</tspan></text></g><g class="box new" data-id="n3"><rect x="397" y="238" width="62" height="28" rx="6"/><text x="428" y="257.3" font-size="15" text-anchor="middle"><tspan x="428">Key 24</tspan></text></g><text x="10" y="21.3" font-size="15" class="small"><tspan x="10">Before: 4 servers</tspan></text><text x="10" y="181.3" font-size="15" class="small"><tspan x="10">After: 5 servers</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A server that was already there</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A key that stays where it is</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A key that is removed from this server</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A server or key that is added</span></li></ul></div></figure>

If you continue the table up to 39, every one of the remaining keys has to move as well. In total, 16 out of every 20 keys end up on a different server, which is **80%** of your data.

Now you can see what happened to the website at the start of this page. The cache still held the data, but the formula was looking for most of it on the wrong servers. Around 80% of the requests found nothing in the cache, so they all went to the database at the same moment, and the database couldn't cope.

## How the ring solves it

Consistent hashing starts from a different picture. Instead of dividing by the number of servers, you imagine all the possible hash numbers arranged in a circle, like the numbers on a clock.

1. You hash the name of each server, and the result gives that server a place on the circle.
2. You hash each key in the same way, so every key also gets a place on the circle.
3. To find the server for a key, you start at the key and walk clockwise. The first server you meet is the one that holds the data.

<figure class="sketch"><div><svg class="diagram" data-original="ring-before" viewBox="0 0 480 352" style="max-width:540px" role="group" aria-label="A circle with servers A, B and C. Key 1 walks clockwise to server B, key 2 to server C and key 3 to server A. Each server stores the key that reaches it."><defs><marker id="d-ring-before" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-ring-before-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="- -" d="M274 102A118 118 0 0 1 297 112"/><path class="edge c-blue" data-ends="- -" d="M340 152A118 118 0 0 1 348 263" marker-end="url(#d-ring-before-blue)"/><path class="edge" data-ends="- -" d="M299 317A118 118 0 0 1 265 330"/><path class="edge c-blue" data-ends="- -" d="M196 324A118 118 0 0 1 164 305" marker-end="url(#d-ring-before-blue)"/><path class="edge" data-ends="- -" d="M126 244A118 118 0 0 1 128 179"/><path class="edge c-blue" data-ends="- -" d="M155 133A118 118 0 0 1 202 103" marker-end="url(#d-ring-before-blue)"/><g class="box app" data-id="a"><rect x="211" y="74" width="58" height="46" rx="6"/><text x="240" y="103.7" font-size="19" text-anchor="middle"><tspan x="240">A</tspan></text></g><g class="box app" data-id="b"><rect x="299" y="271" width="58" height="46" rx="6"/><text x="328" y="300.6" font-size="19" text-anchor="middle"><tspan x="328">B</tspan></text></g><g class="box app" data-id="c"><rect x="111" y="255" width="58" height="46" rx="6"/><text x="140" y="284.6" font-size="19" text-anchor="middle"><tspan x="140">C</tspan></text></g><g class="box db2" data-id="k1"><rect x="292" y="118" width="62" height="28" rx="6"/><text x="323" y="137.3" font-size="15" text-anchor="middle"><tspan x="323">Key 1</tspan></text></g><g class="box db2" data-id="k2"><rect x="199" y="319" width="62" height="28" rx="6"/><text x="230" y="338.3" font-size="15" text-anchor="middle"><tspan x="230">Key 2</tspan></text></g><g class="box db2" data-id="k3"><rect x="107" y="142" width="62" height="28" rx="6"/><text x="138" y="161.3" font-size="15" text-anchor="middle"><tspan x="138">Key 3</tspan></text></g><g class="box cache" data-id="ha"><rect x="209" y="40" width="62" height="28" rx="6"/><text x="240" y="59.3" font-size="15" text-anchor="middle"><tspan x="240">Key 3</tspan></text></g><g class="box cache" data-id="hb"><rect x="367" y="280" width="62" height="28" rx="6"/><text x="398" y="299.3" font-size="15" text-anchor="middle"><tspan x="398">Key 1</tspan></text></g><g class="box cache" data-id="hc"><rect x="39" y="264" width="62" height="28" rx="6"/><text x="70" y="283.3" font-size="15" text-anchor="middle"><tspan x="70">Key 2</tspan></text></g></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A server</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db2"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The place of a key on the circle</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A key that is stored on the server next to it</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>The key walks clockwise to its server</span></li></ul></div></figure>

The grey labels show where each key lands on the circle, and the yellow labels show which server stores it. Key 1 walks clockwise along the blue arrow and meets server B, so B holds it. In the same way, key 2 belongs to server C, and key 3 belongs to server A.

### What happens when a server joins

Now let's add server D, which happens to land between key 1 and server B.

<figure class="sketch"><div><svg class="diagram" data-original="ring-after" viewBox="0 0 480 352" style="max-width:540px" role="group" aria-label="Server D is added between key 1 and server B. Key 1 is removed from server B and added to server D. Key 2 stays on C and key 3 stays on A."><defs><marker id="d-ring-after" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-ring-after-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-ring-after-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="- -" d="M274 102A118 118 0 0 1 297 112"/><path class="edge c-blue" data-ends="- -" d="M340 152A118 118 0 0 1 354 186" marker-end="url(#d-ring-after-blue)"/><path class="edge" data-ends="- -" d="M355 242A118 118 0 0 1 345 269"/><path class="edge" data-ends="- -" d="M299 317A118 118 0 0 1 265 330"/><path class="edge c-blue" data-ends="- -" d="M196 324A118 118 0 0 1 164 305" marker-end="url(#d-ring-after-blue)"/><path class="edge" data-ends="- -" d="M126 244A118 118 0 0 1 128 179"/><path class="edge c-blue" data-ends="- -" d="M155 133A118 118 0 0 1 202 103" marker-end="url(#d-ring-after-blue)"/><path class="edge c-green" data-ends="- -" d="M402 277C410 262 424 252 427 233" marker-end="url(#d-ring-after-green)"/><g class="box app" data-id="a"><rect x="211" y="74" width="58" height="46" rx="6"/><text x="240" y="103.7" font-size="19" text-anchor="middle"><tspan x="240">A</tspan></text></g><g class="box new" data-id="d"><rect x="329" y="192" width="58" height="46" rx="6"/><text x="358" y="221.7" font-size="19" text-anchor="middle"><tspan x="358">D</tspan></text></g><g class="box app" data-id="b"><rect x="299" y="271" width="58" height="46" rx="6"/><text x="328" y="300.6" font-size="19" text-anchor="middle"><tspan x="328">B</tspan></text></g><g class="box app" data-id="c"><rect x="111" y="255" width="58" height="46" rx="6"/><text x="140" y="284.6" font-size="19" text-anchor="middle"><tspan x="140">C</tspan></text></g><g class="box db2" data-id="k1"><rect x="292" y="118" width="62" height="28" rx="6"/><text x="323" y="137.3" font-size="15" text-anchor="middle"><tspan x="323">Key 1</tspan></text></g><g class="box db2" data-id="k2"><rect x="199" y="319" width="62" height="28" rx="6"/><text x="230" y="338.3" font-size="15" text-anchor="middle"><tspan x="230">Key 2</tspan></text></g><g class="box db2" data-id="k3"><rect x="107" y="142" width="62" height="28" rx="6"/><text x="138" y="161.3" font-size="15" text-anchor="middle"><tspan x="138">Key 3</tspan></text></g><g class="box cache" data-id="ha"><rect x="209" y="40" width="62" height="28" rx="6"/><text x="240" y="59.3" font-size="15" text-anchor="middle"><tspan x="240">Key 3</tspan></text></g><g class="box new" data-id="hd"><rect x="397" y="201" width="62" height="28" rx="6"/><text x="428" y="220.3" font-size="15" text-anchor="middle"><tspan x="428">Key 1</tspan></text></g><g class="box gone" data-id="hb"><rect x="367" y="280" width="62" height="28" rx="6"/><text x="398" y="299.3" font-size="15" text-anchor="middle"><tspan x="398">Key 1</tspan></text></g><g class="box cache" data-id="hc"><rect x="39" y="264" width="62" height="28" rx="6"/><text x="70" y="283.3" font-size="15" text-anchor="middle"><tspan x="70">Key 2</tspan></text></g><text x="196" y="202.3" font-size="15" class="small"><tspan x="196">Key 1 moves</tspan><tspan x="196" dy="18.0">from B to D</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A server</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db2"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The place of a key on the circle</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A key that is stored on the server next to it</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>The key walks clockwise to its server</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A key that is removed from this server</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The server and the key that are added</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>The key is copied to its new server</span></li></ul></div></figure>

When key 1 walks clockwise, it now meets D before it reaches B. Key 1 is therefore removed from server B, which is shown in red, and added to server D, which is shown in green. **Nothing changes for keys 2 and 3**, because the path in front of them is exactly the same as before. The new server only takes some data from its neighbour, and the rest of the circle doesn't even notice that it arrived.

### What happens when a server fails

The same thing happens in reverse when a server disappears. Let's go back to the first picture, with only A, B and C, and imagine that server C fails.

<figure class="sketch"><div><svg class="diagram" data-original="ring-fail" viewBox="0 0 480 352" style="max-width:540px" role="group" aria-label="Server C has failed. Key 2 walks past it and reaches server A, so key 2 is added to A. Key 1 stays on B and key 3 stays on A."><defs><marker id="d-ring-fail" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-ring-fail-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge" data-ends="- -" d="M274 102A118 118 0 0 1 297 112"/><path class="edge c-blue" data-ends="- -" d="M340 152A118 118 0 0 1 348 263" marker-end="url(#d-ring-fail-blue)"/><path class="edge" data-ends="- -" d="M299 317A118 118 0 0 1 265 330"/><path class="edge c-blue" data-ends="- -" d="M196 324A118 118 0 0 1 164 305"/><path class="edge c-blue" data-ends="- -" d="M126 244A118 118 0 0 1 126 186"/><path class="edge c-blue" data-ends="- -" d="M155 133A118 118 0 0 1 202 103" marker-end="url(#d-ring-fail-blue)"/><g class="box app" data-id="a"><rect x="211" y="74" width="58" height="46" rx="6"/><text x="240" y="103.7" font-size="19" text-anchor="middle"><tspan x="240">A</tspan></text></g><g class="box app" data-id="b"><rect x="299" y="271" width="58" height="46" rx="6"/><text x="328" y="300.6" font-size="19" text-anchor="middle"><tspan x="328">B</tspan></text></g><g class="box gone" data-id="c"><rect x="111" y="255" width="58" height="46" rx="6"/><text x="140" y="284.6" font-size="19" text-anchor="middle"><tspan x="140">C</tspan></text></g><g class="box db2" data-id="k1"><rect x="292" y="118" width="62" height="28" rx="6"/><text x="323" y="137.3" font-size="15" text-anchor="middle"><tspan x="323">Key 1</tspan></text></g><g class="box db2" data-id="k2"><rect x="199" y="319" width="62" height="28" rx="6"/><text x="230" y="338.3" font-size="15" text-anchor="middle"><tspan x="230">Key 2</tspan></text></g><g class="box db2" data-id="k3"><rect x="107" y="142" width="62" height="28" rx="6"/><text x="138" y="161.3" font-size="15" text-anchor="middle"><tspan x="138">Key 3</tspan></text></g><g class="box cache" data-id="ha"><rect x="169" y="40" width="62" height="28" rx="6"/><text x="200" y="59.3" font-size="15" text-anchor="middle"><tspan x="200">Key 3</tspan></text></g><g class="box new" data-id="h2"><rect x="249" y="40" width="62" height="28" rx="6"/><text x="280" y="59.3" font-size="15" text-anchor="middle"><tspan x="280">Key 2</tspan></text></g><g class="box cache" data-id="hb"><rect x="367" y="280" width="62" height="28" rx="6"/><text x="398" y="299.3" font-size="15" text-anchor="middle"><tspan x="398">Key 1</tspan></text></g><g class="box gone" data-id="hc"><rect x="39" y="264" width="62" height="28" rx="6"/><text x="70" y="283.3" font-size="15" text-anchor="middle"><tspan x="70">Key 2</tspan></text></g><text x="176" y="202.3" font-size="15" class="small"><tspan x="176">Key 2 walks past C</tspan><tspan x="176" dy="18.0">and reaches A</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A server</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db2"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The place of a key on the circle</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A key that is stored on the server next to it</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>The key walks clockwise to its server</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The server that failed, and the key it was holding</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The key that is added to another server</span></li></ul></div></figure>

Key 2 used to stop at server C. Now it walks straight past the failed server and keeps going until it reaches A, so key 2 is added to server A. Keys 1 and 3 stay exactly where they were, because nothing changed on their part of the circle.

### How much better is it?

We tested both ways with 100,000 keys, growing from 4 servers to 5. We also used the "many places" trick, which the next section explains.

| Method | Share of the keys that had to move |
|---|---|
| Using the remainder | **80%** |
| Using consistent hashing | **20%** |

You can't do much better than 20%. The new server is one of five, so it should end up with about a fifth of the data, and that fifth has to get there somehow. Consistent hashing moves what is needed and leaves everything else alone.

## Giving every server a fair share

The ring has one weakness. Each server lands on the circle by chance, so the gaps between the servers aren't equal. A server takes all the keys in the gap just before it, so a server with a large gap receives far more keys than a server with a small one, and it has to work much harder. There are two common ways to fix this.

**The first way is to give each server many places on the circle.** These extra places are called **virtual nodes**. When a server has a hundred small pieces of the circle instead of one big piece, its large and small gaps balance each other out. You can see the effect in our test, where 4 servers shared 100,000 keys. A perfectly fair share would be 25% each.

| Places given to each server | The least busy server held | The busiest server held |
|---|---|---|
| 1 | 15% of the keys | 36% of the keys |
| 100 | 23% of the keys | 29% of the keys |
| 1,000 | 24% of the keys | 26% of the keys |

**The second way is to cut the circle into equal slices**, and this is the one the article describes. Meyer compares it to a pizza. You cut the pizza into equal slices once, at the very beginning, and then you share the slices among the servers. The number of slices never changes, and there are always many more slices than servers.

The picture shows a pizza with 12 slices. It was shared between servers A, B and C, and then server D joined.

<figure class="sketch"><div><svg class="diagram" data-original="hash-slices" viewBox="0 0 480 206" style="max-width:600px" role="group" aria-label="Server A held slices 1, 4, 7 and 10 and gives away slice 10. Server B held 2, 5, 8 and 11 and gives away 11. Server C held 3, 6, 9 and 12 and gives away 12. The new server D receives slices 10, 11 and 12."><defs><marker id="d-hash-slices" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><g class="box app" data-id="s0"><rect x="14" y="16" width="104" height="40" rx="6"/><text x="66" y="42.0" font-size="17" text-anchor="middle"><tspan x="66">Server A</tspan></text></g><g class="box cache" data-id="c00"><rect x="21" y="68" width="90" height="28" rx="6"/><text x="66" y="87.3" font-size="15" text-anchor="middle"><tspan x="66">Slice 1</tspan></text></g><g class="box cache" data-id="c01"><rect x="21" y="102" width="90" height="28" rx="6"/><text x="66" y="121.3" font-size="15" text-anchor="middle"><tspan x="66">Slice 4</tspan></text></g><g class="box cache" data-id="c02"><rect x="21" y="136" width="90" height="28" rx="6"/><text x="66" y="155.3" font-size="15" text-anchor="middle"><tspan x="66">Slice 7</tspan></text></g><g class="box gone" data-id="g0"><rect x="21" y="170" width="90" height="28" rx="6"/><text x="66" y="189.3" font-size="15" text-anchor="middle"><tspan x="66">Slice 10</tspan></text></g><g class="box app" data-id="s1"><rect x="130" y="16" width="104" height="40" rx="6"/><text x="182" y="42.0" font-size="17" text-anchor="middle"><tspan x="182">Server B</tspan></text></g><g class="box cache" data-id="c10"><rect x="137" y="68" width="90" height="28" rx="6"/><text x="182" y="87.3" font-size="15" text-anchor="middle"><tspan x="182">Slice 2</tspan></text></g><g class="box cache" data-id="c11"><rect x="137" y="102" width="90" height="28" rx="6"/><text x="182" y="121.3" font-size="15" text-anchor="middle"><tspan x="182">Slice 5</tspan></text></g><g class="box cache" data-id="c12"><rect x="137" y="136" width="90" height="28" rx="6"/><text x="182" y="155.3" font-size="15" text-anchor="middle"><tspan x="182">Slice 8</tspan></text></g><g class="box gone" data-id="g1"><rect x="137" y="170" width="90" height="28" rx="6"/><text x="182" y="189.3" font-size="15" text-anchor="middle"><tspan x="182">Slice 11</tspan></text></g><g class="box app" data-id="s2"><rect x="246" y="16" width="104" height="40" rx="6"/><text x="298" y="42.0" font-size="17" text-anchor="middle"><tspan x="298">Server C</tspan></text></g><g class="box cache" data-id="c20"><rect x="253" y="68" width="90" height="28" rx="6"/><text x="298" y="87.3" font-size="15" text-anchor="middle"><tspan x="298">Slice 3</tspan></text></g><g class="box cache" data-id="c21"><rect x="253" y="102" width="90" height="28" rx="6"/><text x="298" y="121.3" font-size="15" text-anchor="middle"><tspan x="298">Slice 6</tspan></text></g><g class="box cache" data-id="c22"><rect x="253" y="136" width="90" height="28" rx="6"/><text x="298" y="155.3" font-size="15" text-anchor="middle"><tspan x="298">Slice 9</tspan></text></g><g class="box gone" data-id="g2"><rect x="253" y="170" width="90" height="28" rx="6"/><text x="298" y="189.3" font-size="15" text-anchor="middle"><tspan x="298">Slice 12</tspan></text></g><g class="box new" data-id="d"><rect x="362" y="16" width="104" height="40" rx="6"/><text x="414" y="42.0" font-size="17" text-anchor="middle"><tspan x="414">Server D</tspan></text></g><g class="box new" data-id="n0"><rect x="369" y="68" width="90" height="28" rx="6"/><text x="414" y="87.3" font-size="15" text-anchor="middle"><tspan x="414">Slice 10</tspan></text></g><g class="box new" data-id="n1"><rect x="369" y="102" width="90" height="28" rx="6"/><text x="414" y="121.3" font-size="15" text-anchor="middle"><tspan x="414">Slice 11</tspan></text></g><g class="box new" data-id="n2"><rect x="369" y="136" width="90" height="28" rx="6"/><text x="414" y="155.3" font-size="15" text-anchor="middle"><tspan x="414">Slice 12</tspan></text></g></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A server that was already there</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A slice that stays where it is</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A slice that is removed from this server</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The new server and the slices it receives</span></li></ul></div></figure>

When server D joins, each of the other servers hands over one slice. Slice 10 is removed from A, slice 11 from B and slice 12 from C, and all three are added to D. Because all the slices are about the same size, you know in advance how much data is going to move, and the work of moving it is shared between all the servers.

## Why this idea is so useful

This is the main part of Meyer's article. He shows that once your data is arranged on a ring, several other problems become easier too.

### Busy periods are shared between servers

Suppose you store your data by the hour, and one server holds everything from 18:00 to 23:00. The evening is the busiest time for most websites, so that one server does nearly all the work while the others have almost nothing to do. An overloaded server like this is called a **hotspot**.

Hashing helps because it mixes the keys up. The data for 18:00 and the data for 19:00 will usually land on different servers, so the evening rush is spread across all of them.

You do give something up in return, which is the order of your data. If you ask for everything between 18:00 and 23:00, you now have to collect it from many servers. Some databases, such as HBase, choose to keep the order. They store ranges of keys together and split a range in two when it grows too large, but the servers then have to coordinate with each other, and that is difficult to get right.

### Keeping copies becomes simple

Servers fail, so important data should be stored on more than one of them. The ring gives you an easy rule for this, because you can keep the extra copies on the next servers around the circle.

With three copies, you can lose two servers and still have your data. The copies are useful on normal days as well, because all three servers can answer requests for the same data. There is also no special "master" server that everything depends on, since every server simply looks after its own set of slices.

### Growing is no longer a big event

When adding a server moves only a little data, you can do it whenever you need to. You can also remove servers when things are quiet. The article mentions Memcached, Amazon's Dynamo, Cassandra and Riak as systems that use this idea in one form or another.

### There is one thing it can't fix

Consistent hashing spreads your **keys** evenly, but it can't spread the **work** evenly when one key is far more popular than the rest. If a famous person's profile gets millions of visits, all of those visits still go to the one server that holds that key. In that case, you need extra copies of that profile, or a [cache](/system-design-interactive/cache/) in front of it.

## What it looks like in code

The whole idea fits in a few lines. This is the Python code that produced the numbers on this page.

```python
import bisect, hashlib

def h(text):
    return int(hashlib.md5(text.encode()).hexdigest(), 16)

class Ring:
    def __init__(self, servers, points=100):
        self.ring = sorted((h(f"{s}-{i}"), s)
                           for s in servers for i in range(points))
        self.spots = [spot for spot, _ in self.ring]

    def find(self, key):
        i = bisect.bisect(self.spots, h(key)) % len(self.ring)
        return self.ring[i][1]

ring = Ring(["A", "B", "C", "D"])
print(ring.find("user:42"))  # C
```

The places on the circle are kept in sorted order, so `bisect` can jump to the next server quickly, even when there are thousands of places.

## Where you will use it

This section is ours and isn't from the article. Consistent hashing appears in many system design questions, and these are the most common ones.

- **A group of cache servers.** If one server fails, you lose only the part of the cache that it was holding, and your database stays safe.
- **A [key-value store](/system-design-interactive/design-query-cache/).** The ring decides which server holds each key, and also where its copies are kept.
- **[Sharding](/system-design-interactive/database/#sharding) a database.** When you add a new shard, you only have to move a small part of the data.
- **A chat service.** The same user is always sent to the same server, so that server can keep the user's connection open.

You don't always need it, though. If your number of servers never changes, the remainder method is simpler and works perfectly well. Many managed databases also take care of this for you. Redis Cluster uses a close relative of the idea: it divides the keys into 16,384 fixed slots and gives some to each server, much like the slices of pizza.

## How to say it in an interview

An interviewer wants to hear the problem before the solution, so explain what would go wrong first. You could say something like this:

> "I'd spread the cache keys with consistent hashing. If we used a plain remainder, going from 4 to 5 servers would move about 80% of the keys, and all those cache misses would flood the database. With a ring, only about 20% of the keys move. I'd also use virtual nodes, so that each server gets a fair share."

## Check yourself

Try to answer these in your own words before you open the answers.

1. Why does the remainder method cause trouble when a server fails?
2. You grow from 9 servers to 10 with consistent hashing. About how much of the data moves?
3. Look at the first ring picture, and imagine that server B fails. Where does key 1 go, and what happens to keys 2 and 3?
4. What problem do virtual nodes solve?
5. Why is it harder to read a range of dates after the keys have been hashed?
6. One celebrity's profile is overloading a server. Would it help to add more servers to the ring?

<details>
<summary>Show the answers</summary>

**Question 1:** The number of servers changes, so most of the remainders change too. The formula then looks for most of the keys on the wrong servers.

**Question 2:** About a tenth of the data moves, because the new server is one of ten.

**Question 3:** Key 1 goes to server C, which is the next server clockwise. Keys 2 and 3 stay where they are.

**Question 4:** They make the shares fairer. Without them, a server can get far more keys than the others just by chance.

**Question 5:** Hashing mixes up the order of the keys, so the dates you want are spread over many servers.

**Question 6:** It wouldn't help much, because that one profile still lives on one server. You should cache the profile or keep more copies of it.

</details>
