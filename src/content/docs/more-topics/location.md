---
title: "Location"
---

<p class="source">This explanation is in our own words. It's based on an article by <a href="https://engineering.grab.com/pharos-searching-nearby-drivers-on-road-network-at-scale">Grab</a>, an article about <a href="https://highscalability.com/how-uber-scales-their-real-time-market-platform/">Uber</a> on the website High Scalability, and the official documents of Uber's map tool <a href="https://github.com/uber/h3/blob/master/website/docs/highlights/aggregation.md">H3</a> and of <a href="https://github.com/redis/docs/blob/main/content/commands/geoadd.md">Redis</a>. Priya, her taxi and the Java code are our own example.</p>

It's raining, and Priya is standing in front of the station. She opens an app and presses "Find a taxi". In this city there are 50,000 taxis, and all of them are moving. Two seconds later, the app shows her the five nearest ones.

How did it find them so quickly? It could calculate the distance to every single taxi. But thousands of people are asking at the same moment, and while the app is still calculating, the taxis have already driven on.

So the app uses a simple trick: it divides the city into small squares, like a chessboard, and looks only into **Priya's square and the squares around it**.

## Where it is used

- **Taxis and food delivery:** find the nearest free driver. The drivers move all the time.
- **Restaurants and shops:** "pizza near me". The places don't move, but people also want to filter by price or opening hours.
- **Friends and dating:** show who is close to you.

## Why a normal index isn't enough

A place on the earth has two numbers. The **latitude** says how far north or south it is, and the **longitude** says how far east or west.

A database can find one of them quickly with an [index](/system-design-interactive/database/#use-good-indices). But if you ask only for the right latitude, you get a long strip around the whole earth. The taxi next to Priya is in it, and so are thousands of others that are far away.

We need something that brings both numbers together. That's what the squares do.

## The main idea: divide the map into squares

Every square has a name, and the app keeps a list for each one: which taxis are here now? For Priya, it does three steps:

1. Find the square in which she is standing.
2. Take the taxis from this square and from the eight squares around it.
3. Calculate the exact distance only for these few taxis, and sort them.

<figure class="sketch"><div><svg class="diagram" data-original="location-squares" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="The map is divided into squares. Priya stands in one of them. The app looks at the taxis in her square and in the eight squares around it. Squares further away are not checked."><defs><marker id="d-location-squares" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><g class="box net" data-id="q7240"><rect x="20" y="9" width="104" height="62" rx="6"/><text x="72" y="46.0" font-size="17" text-anchor="middle"><tspan x="72">2 taxis</tspan></text></g><g class="box net" data-id="q18040"><rect x="128" y="9" width="104" height="62" rx="6"/><text x="180" y="46.0" font-size="17" text-anchor="middle"><tspan x="180">0 taxis</tspan></text></g><g class="box net" data-id="q28840"><rect x="236" y="9" width="104" height="62" rx="6"/><text x="288" y="46.0" font-size="17" text-anchor="middle"><tspan x="288">1 taxi</tspan></text></g><g class="box app" data-id="q40840"><rect x="356" y="9" width="104" height="62" rx="6"/><text x="408" y="46.0" font-size="17" text-anchor="middle"><tspan x="408">4 taxis</tspan></text></g><g class="box net" data-id="q72106"><rect x="20" y="75" width="104" height="62" rx="6"/><text x="72" y="112.0" font-size="17" text-anchor="middle"><tspan x="72">1 taxi</tspan></text></g><g class="box new" data-id="q180106"><rect x="128" y="75" width="104" height="62" rx="6"/><text x="180" y="101.8" font-size="17" text-anchor="middle"><tspan x="180">Priya</tspan><tspan x="180" dy="20.4">1 taxi</tspan></text></g><g class="box net" data-id="q288106"><rect x="236" y="75" width="104" height="62" rx="6"/><text x="288" y="112.0" font-size="17" text-anchor="middle"><tspan x="288">3 taxis</tspan></text></g><g class="box app" data-id="q408106"><rect x="356" y="75" width="104" height="62" rx="6"/><text x="408" y="112.0" font-size="17" text-anchor="middle"><tspan x="408">2 taxis</tspan></text></g><g class="box net" data-id="q72172"><rect x="20" y="141" width="104" height="62" rx="6"/><text x="72" y="177.9" font-size="17" text-anchor="middle"><tspan x="72">0 taxis</tspan></text></g><g class="box net" data-id="q180172"><rect x="128" y="141" width="104" height="62" rx="6"/><text x="180" y="177.9" font-size="17" text-anchor="middle"><tspan x="180">2 taxis</tspan></text></g><g class="box net" data-id="q288172"><rect x="236" y="141" width="104" height="62" rx="6"/><text x="288" y="177.9" font-size="17" text-anchor="middle"><tspan x="288">1 taxi</tspan></text></g><g class="box app" data-id="q408172"><rect x="356" y="141" width="104" height="62" rx="6"/><text x="408" y="177.9" font-size="17" text-anchor="middle"><tspan x="408">5 taxis</tspan></text></g></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Priya’s square</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The 8 squares around: also checked</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Further away: not checked</span></li></ul></div></figure>

### Why the squares around it?

Priya may stand at the edge of her square. Then a taxi on the other side of the street is already in the next one, and it would be a mistake to miss it. This mistake is easy to make, so mention it in an interview.

### How big should a square be?

If the squares are too big, there are too many taxis in each. If they are too small, you have to look into hundreds of them. A good start is a square about as big as the distance you usually search.

But a city centre has far more taxis than a village. So many systems use squares of different sizes: a big square is divided into smaller ones, and these again into smaller ones. If you don't find enough taxis nearby, you search again in a larger area.

## The names you will hear

You don't have to invent the squares yourself. There are three well-known ways, and they have the same idea.

| Name | How it divides the earth | Good to know |
|---|---|---|
| **Geohash** | Rectangles with a short name made of letters and numbers | Places with the same beginning are close to each other. Redis uses this idea. |
| **S2** by Google | Squares on a round earth | Uber used it, as the article describes. |
| **H3** by Uber | Hexagons, like in a beehive | All six neighbours are equally far away. With squares, the corners are further away than the sides. |

Be careful with Geohash: two places can be very close and still have completely different names, if a border runs between them. That's again the reason to look at the neighbours.

## When things move

A restaurant stays where it is, but a taxi sends its new place again and again. At Uber, it was every four seconds. With 50,000 taxis, that's 12,500 changes every second.

This changes the design:

- **Keep the places in memory.** The place from ten seconds ago is worth nothing, so you don't have to save it carefully on a disk. If a server breaks, the taxis send their new places a few seconds later anyway.
- **Forget old places.** If a taxi hasn't sent anything for a minute, its phone is probably off. Remove it, or Priya waits for a taxi that doesn't exist.
- **Divide the work by area.** If one server isn't enough, each gets a part of the map. The name of the square says which server is responsible. A search at the border then has to ask two servers.

If people only search for restaurants, it's much easier. The places almost never change, so a normal database with a special index for maps is enough, and you can keep popular answers in the [cache](/system-design-interactive/cache/).

## The nearest taxi isn't always the best one

Taxi A is only 300 metres away. But there is a river between it and Priya, and the next bridge is far away. Taxi B is further away on the map, but it's in the same street.

<figure class="sketch"><div><svg class="diagram" data-original="location-river" viewBox="0 0 480 212" style="max-width:600px" role="group" aria-label="Taxi A is 300 metres from Priya in a straight line, but a river is between them, and it has to drive 3 kilometres over a bridge. Taxi B is 800 metres away in the same street."><defs><marker id="d-location-river" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-location-river-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker><marker id="d-location-river-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-red" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-green" data-ends="- -" d="M66 152V101" marker-end="url(#d-location-river-green)"/><path class="edge c-red" data-ends="- -" d="M412 84C404 52 350 34 290 34" marker-end="url(#d-location-river-red)"/><path class="edge c-red" data-ends="- -" d="M191 34C150 34 124 42 108 54" marker-end="url(#d-location-river-red)"/><g class="box user" data-id="p"><rect x="24" y="51" width="84" height="46" rx="6"/><text x="66" y="80.0" font-size="17" text-anchor="middle"><tspan x="66">Priya</tspan></text></g><g class="box new" data-id="b"><rect x="24" y="155" width="84" height="46" rx="6"/><text x="66" y="183.9" font-size="17" text-anchor="middle"><tspan x="66">Taxi B</tspan></text></g><g class="box net" data-id="r"><rect x="204" y="82" width="72" height="120" rx="6"/><text x="240" y="147.9" font-size="17" text-anchor="middle"><tspan x="240">River</tspan></text></g><g class="box app" data-id="g"><rect x="194" y="13" width="92" height="42" rx="6"/><text x="240" y="40.0" font-size="17" text-anchor="middle"><tspan x="240">Bridge</tspan></text></g><g class="box gone" data-id="a"><rect x="370" y="87" width="84" height="46" rx="6"/><text x="412" y="116.0" font-size="17" text-anchor="middle"><tspan x="412">Taxi A</tspan></text></g><text x="78" y="143.3" font-size="15" class="small"><tspan x="78">0.8 km</tspan></text><text x="404" y="51.3" font-size="15" class="small"><tspan x="404">3 km</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Waits for a taxi</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>300 m away in a straight line</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>800 m away, same street</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>No way across here</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The only way over the river</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-red" d="M1 9H27"/><path class="head c-red" d="M24 4L33 9L24 14z"/></svg><span>A has to drive 3 km</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>B has to drive 0.8 km</span></li></ul></div></figure>

So the straight distance is only the first step. It quickly finds 20 or 50 good candidates. In the second step, you calculate the real way on the streets, or even better the time, and choose the best.

Grab had exactly this problem. Its first system used the straight distance, so the taxi it chose could have a long detour. So it built a new one, called Pharos. It keeps the streets themselves in memory, and begins to search from the street in which the passenger is standing.

## The same idea in Java

This class keeps the taxis in squares. It knows where they are now, and it finds the nearest ones.

```java
import java.util.*;

class Nearby {
    record Place(double lat, double lon) {}
    record Square(int row, int column) {}
    record Found(String id, double km) {}

    private static final double SIZE = 0.01;    // about 1.1 km
    private static final double KM_PER_DEGREE = 111.2;

    private final Map<String, Place> places = new HashMap<>();
    private final Map<Square, Set<String>> squares = new HashMap<>();

    /** Saves where a taxi is now, and forgets where it was before. */
    synchronized void move(String id, Place now) {
        Place before = places.put(id, now);
        if (before != null) squares.get(square(before)).remove(id);
        squares.computeIfAbsent(square(now), s -> new HashSet<>()).add(id);
    }

    /** Finds the nearest taxis, but looks only into the squares around. */
    synchronized List<Found> search(Place me, double km, int limit) {
        double north = km / KM_PER_DEGREE;
        // Towards the poles, one degree from west to east gets shorter.
        double widest = Math.toRadians(Math.abs(me.lat()) + north);
        double east = north / Math.cos(widest);
        Square from = square(new Place(me.lat() - north, me.lon() - east));
        Square to = square(new Place(me.lat() + north, me.lon() + east));

        List<Found> found = new ArrayList<>();
        for (int row = from.row(); row <= to.row(); row++)
            for (int col = from.column(); col <= to.column(); col++) {
                Square here = new Square(row, col);
                for (String id : squares.getOrDefault(here, Set.of())) {
                    double distance = distance(me, places.get(id));
                    if (distance <= km) found.add(new Found(id, distance));
                }
            }
        found.sort(Comparator.comparingDouble(Found::km));
        return found.subList(0, Math.min(limit, found.size()));
    }

    private static Square square(Place p) {
        return new Square((int) Math.floor(p.lat() / SIZE),
                          (int) Math.floor(p.lon() / SIZE));
    }

    /** The straight distance on a round earth, in kilometres. */
    static double distance(Place a, Place b) {
        double lat = Math.toRadians(b.lat() - a.lat()) / 2;
        double lon = Math.toRadians(b.lon() - a.lon()) / 2;
        double h = Math.pow(Math.sin(lat), 2)
                + Math.cos(Math.toRadians(a.lat()))
                * Math.cos(Math.toRadians(b.lat()))
                * Math.pow(Math.sin(lon), 2);
        return 2 * 6371 * Math.asin(Math.sqrt(h));
    }
}
```

We tested it with 50,000 taxis in four different parts of the world, and searched for the ten nearest within two kilometres.

| | Time for one search |
|---|---|
| Calculate the distance to all taxis | 3.9 to 5.0 milliseconds |
| Look only into the squares around | 0.2 to 0.3 milliseconds |

Both found exactly the same taxis, and the squares were about 20 times faster. With more taxis, the difference gets bigger. 200,000 movements took only about 0.1 seconds.

The example is for understanding the idea. It works in one program only, and not at the line in the Pacific where the longitude jumps from 180 to -180. For real work, use one of the tools below.

## Disadvantage(s): dividing the map

- You always have to look into the neighbours too, and it's easy to forget.
- Some squares are full and others are empty. A football stadium after a match can be too much for one server.
- The straight distance can be wrong, and the real way on the streets takes much more work to calculate.
- The place of a person is very private. Save it only for as long as you need it, and never show the exact place to strangers.

## In an interview

The interviewer may ask, "Design an app like Uber. How do you find the nearest driver?" You could answer like this:

> "I can't calculate the distance to every driver, so I divide the map into small cells, for example with H3 or Geohash. For each cell, I keep a list of the drivers in memory. Each driver sends the new place every few seconds, and I move them from one cell to another. For a passenger, I look into their cell and into the neighbours, because the nearest driver can be just behind the border. If I don't find enough, I search in a bigger circle. Then I calculate the real driving time for the best 20 and choose. If a driver doesn't send anything for a minute, I remove them. For more traffic, I divide the map between several servers."

If the question is about restaurants instead, as in "design Yelp", say first that the places don't move. Then a database with a map index and a cache is enough.

## Build it yourself

These are the official pages for putting the ideas into practice.

| What you want to do | Where to look |
|---|---|
| Find nearby things that move | [Redis: GEOADD](https://github.com/redis/docs/blob/main/content/commands/geoadd.md) and [GEOSEARCH](https://github.com/redis/docs/blob/main/content/commands/geosearch.md) |
| Use hexagons in Java | [H3 for Java](https://github.com/uber/h3-java) |
| Search for places in PostgreSQL | [PostGIS](https://github.com/postgis/postgis) |

## Source(s) and further reading

All of these are free to read, and you don't need to log in.

- [Pharos: Searching nearby drivers on road network at scale](https://engineering.grab.com/pharos-searching-nearby-drivers-on-road-network-at-scale) by Grab. The first part explains the problem very well, and the rest is more difficult.
- [How Uber scales their real-time market platform](https://highscalability.com/how-uber-scales-their-real-time-market-platform/) by High Scalability. It was written by an outside author after a talk by an engineer from Uber. It's from 2015, so Uber has changed many things since then.
- [Why H3 uses hexagons](https://github.com/uber/h3/blob/master/website/docs/highlights/aggregation.md) by Uber, a short page
