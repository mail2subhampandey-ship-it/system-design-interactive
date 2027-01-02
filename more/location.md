---
title: Location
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

A database can find one of them quickly with an [index](guide:use-good-indices). But if you ask only for the right latitude, you get a long strip around the whole earth. The taxi next to Priya is in it, and so are thousands of others that are far away.

We need something that brings both numbers together. That's what the squares do.

## The main idea: divide the map into squares

Every square has a name, and the app keeps a list for each one: which taxis are here now? For Priya, it does three steps:

1. Find the square in which she is standing.
2. Take the taxis from this square and from the eight squares around it.
3. Calculate the exact distance only for these few taxis, and sort them.

{{location-squares}}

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

If people only search for restaurants, it's much easier. The places almost never change, so a normal database with a special index for maps is enough, and you can keep popular answers in the [cache](guide:cache).

## The nearest taxi isn't always the best one

Taxi A is only 300 metres away. But there is a river between it and Priya, and the next bridge is far away. Taxi B is further away on the map, but it's in the same street.

{{location-river}}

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
