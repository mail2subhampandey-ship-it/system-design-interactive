---
title: "Design a parking lot: explained"
prev: {"link":"/system-design-interactive/design-parking-lot/","label":"Design a parking lot"}
next: {"link":"/system-design-interactive/design-online-chat/","label":"Design an online chat"}
---

A bus full of tourists arrives at a parking lot. The sign at the entrance says that 12 large spots are free, and the bus needs only five of them. But after driving past every row, the driver gives up and leaves. The sign was telling the truth, so why couldn't the bus park?

A bus can't be cut into pieces. It needs five free spots **right next to each other**, and the twelve free ones were scattered all over the place. Finding five in a row is the one tricky part of this exercise, and the rest is about dividing a parking lot into sensible classes.

The Primer's page for this [exercise](/system-design-interactive/design-parking-lot/) gives the rules and an outline of the code, with four methods left empty. This page follows the same rules, completes the code in Java, and explains each decision on the way.

## What are we building?

Our program has only two jobs.

| What happens | What the program has to do |
|---|---|
| A vehicle arrives. | It finds a suitable place on one of the levels and marks it as taken. If there is none, it tells the driver. |
| A vehicle leaves. | It marks every spot that the vehicle was using as free again. |

It sounds easy, but vehicles and spots come in different sizes, and that's where the questions begin.

## Ask these questions first

These are the questions and answers from the Primer, with the reason why each one matters.

| What you ask | The answer | Why it matters |
|---|---|---|
| What types of vehicles do we support? | Motorcycles, cars and buses | We know how many kinds of vehicles we need in the code. |
| Does each type need a different amount of space? | Yes | This gives us the rules in the next picture. |
| Does the parking lot have several levels? | Yes | We need a class for a level, and we have to search one level after another. |

The second answer contains the real rules, so let's look at it more closely. There are three sizes of spots, which are motorcycle, compact and large.

<figure class="sketch"><div><svg class="diagram" data-original="parking-fit" viewBox="0 0 480 222" style="max-width:600px" role="group" aria-label="A motorcycle fits in motorcycle, compact and large spots. A car fits in compact and large spots, but not in motorcycle spots. A bus fits only in large spots, and needs five in a row."><defs><marker id="d-parking-fit" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><g class="box net" data-id="m"><rect x="8" y="39" width="112" height="42" rx="6"/><text x="64" y="65.6" font-size="16" text-anchor="middle"><tspan x="64">Motorcycle</tspan></text></g><g class="box net" data-id="c"><rect x="8" y="101" width="112" height="42" rx="6"/><text x="64" y="127.6" font-size="16" text-anchor="middle"><tspan x="64">Car</tspan></text></g><g class="box net" data-id="b"><rect x="8" y="163" width="112" height="42" rx="6"/><text x="64" y="189.6" font-size="16" text-anchor="middle"><tspan x="64">Bus</tspan></text></g><g class="box new" data-id="mm"><rect x="142" y="39" width="96" height="42" rx="6"/><text x="190" y="65.6" font-size="16" text-anchor="middle"><tspan x="190">Yes</tspan></text></g><g class="box new" data-id="mc"><rect x="252" y="39" width="96" height="42" rx="6"/><text x="300" y="65.6" font-size="16" text-anchor="middle"><tspan x="300">Yes</tspan></text></g><g class="box new" data-id="ml"><rect x="362" y="39" width="96" height="42" rx="6"/><text x="410" y="65.6" font-size="16" text-anchor="middle"><tspan x="410">Yes</tspan></text></g><g class="box gone" data-id="cm"><rect x="142" y="101" width="96" height="42" rx="6"/><text x="190" y="127.6" font-size="16" text-anchor="middle"><tspan x="190">No</tspan></text></g><g class="box new" data-id="cc"><rect x="252" y="101" width="96" height="42" rx="6"/><text x="300" y="127.6" font-size="16" text-anchor="middle"><tspan x="300">Yes</tspan></text></g><g class="box new" data-id="cl"><rect x="362" y="101" width="96" height="42" rx="6"/><text x="410" y="127.6" font-size="16" text-anchor="middle"><tspan x="410">Yes</tspan></text></g><g class="box gone" data-id="bm"><rect x="142" y="163" width="96" height="42" rx="6"/><text x="190" y="189.6" font-size="16" text-anchor="middle"><tspan x="190">No</tspan></text></g><g class="box gone" data-id="bc"><rect x="252" y="163" width="96" height="42" rx="6"/><text x="300" y="189.6" font-size="16" text-anchor="middle"><tspan x="300">No</tspan></text></g><g class="box cache" data-id="bl"><rect x="362" y="163" width="96" height="42" rx="6"/><text x="410" y="189.6" font-size="16" text-anchor="middle"><tspan x="410">5 in a row</tspan></text></g><text x="8" y="25.3" font-size="15" class="small"><tspan x="8">Size of the spot:</tspan></text><text x="150" y="25.3" font-size="15" class="small"><tspan x="150">Motorcycle</tspan></text><text x="270" y="25.3" font-size="15" class="small"><tspan x="270">Compact</tspan></text><text x="390" y="25.3" font-size="15" class="small"><tspan x="390">Large</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A vehicle</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>It fits in one spot</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>It fits, but it needs several spots</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The spot is too small</span></li></ul></div></figure>

A motorcycle fits everywhere. A car fits in a compact or a large spot. A bus fits only in large spots, and it needs five of them in a row.

## Step 1: Find the classes

As in the [call center](/system-design-interactive/design-call-center/call-center-explained/), we describe the situation and look at the nouns. "A **parking lot** has several **levels**. Each level has rows of **parking spots**. A **vehicle** is a **motorcycle**, a **car** or a **bus**, and it takes one or more spots."

<figure class="sketch"><div><svg class="diagram" data-original="parking-classes" viewBox="0 0 480 280" style="max-width:600px" role="group" aria-label="A ParkingLot contains Levels, and a Level contains ParkingSpots. A Vehicle stands on one or more ParkingSpots. Motorcycle, Car and Bus are three kinds of Vehicle."><defs><marker id="d-parking-classes" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-parking-classes-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker><marker id="d-parking-classes-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-green" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M125 42H177" marker-end="url(#d-parking-classes-blue)"/><path class="edge c-blue" data-ends="- -" d="M271 42H325" marker-end="url(#d-parking-classes-blue)"/><path class="edge c-green" data-ends="- -" d="M392 117V68" marker-end="url(#d-parking-classes-green)"/><path class="edge dash" data-ends="- -" d="M258 224C258 190 340 200 362 168" marker-end="url(#d-parking-classes)"/><path class="edge dash" data-ends="- -" d="M368 224L382 168" marker-end="url(#d-parking-classes)"/><path class="edge dash" data-ends="- -" d="M440 224L414 168" marker-end="url(#d-parking-classes)"/><g class="box net" data-id="p"><rect x="10" y="19" width="112" height="46" rx="6"/><text x="66" y="48.0" font-size="17" text-anchor="middle"><tspan x="66">ParkingLot</tspan></text></g><g class="box net" data-id="l"><rect x="180" y="19" width="88" height="46" rx="6"/><text x="224" y="48.0" font-size="17" text-anchor="middle"><tspan x="224">Level</tspan></text></g><g class="box net" data-id="s"><rect x="328" y="19" width="128" height="46" rx="6"/><text x="392" y="48.0" font-size="17" text-anchor="middle"><tspan x="392">ParkingSpot</tspan></text></g><g class="box app" data-id="v"><rect x="340" y="119" width="104" height="46" rx="6"/><text x="392" y="147.9" font-size="17" text-anchor="middle"><tspan x="392">Vehicle</tspan></text></g><g class="box cache" data-id="m"><rect x="202" y="225" width="112" height="42" rx="6"/><text x="258" y="251.6" font-size="16" text-anchor="middle"><tspan x="258">Motorcycle</tspan></text></g><g class="box cache" data-id="c"><rect x="326" y="225" width="72" height="42" rx="6"/><text x="362" y="251.6" font-size="16" text-anchor="middle"><tspan x="362">Car</tspan></text></g><g class="box cache" data-id="b"><rect x="407" y="225" width="66" height="42" rx="6"/><text x="440" y="251.6" font-size="16" text-anchor="middle"><tspan x="440">Bus</tspan></text></g><text x="300" y="84.3" font-size="15" class="small"><tspan x="300">Stands on</tspan><tspan x="300" dy="18.0">one or more</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The parts of the building</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>What all vehicles have in common</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The three kinds of vehicles</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Contains several of these</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-green" d="M1 9H27"/><path class="head c-green" d="M24 4L33 9L24 14z"/></svg><span>A vehicle takes spots</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge dash" d="M1 9H27"/><path class="head" d="M24 4L33 9L24 14z"/></svg><span>Is a kind of</span></li></ul></div></figure>

Now we give each class a clear job.

| Class | What it knows | What it does |
|---|---|---|
| `ParkingLot` | It knows its levels. | It asks one level after another whether the vehicle can park there. |
| `Level` | It knows its rows of spots. | It **searches for free spots** that suit the vehicle. |
| `ParkingSpot` | It knows its size and the vehicle that is standing on it. | It answers whether a certain vehicle could stand there now. |
| `Vehicle` | It knows its size, how many spots it needs, and which spots it has taken. | It frees all its spots when it leaves. |

Each class solves only its own small part. The parking lot doesn't know how the spots are arranged, and a spot doesn't know what its neighbours are doing. Only the level can see a whole row, so the level has to do the search for five in a row.

## Step 2: Write the sizes and the Vehicle

Look at the picture with the rules again. Did you notice the pattern? A vehicle fits in a spot of its own size, and in every spot that is larger. We can use this pattern if we write the sizes in order, from small to large.

```java
enum Size { MOTORCYCLE, COMPACT, LARGE }
```

Java can compare the values of an `enum` by their order, so `LARGE` counts as greater than `COMPACT`. One comparison now replaces all the separate rules.

```java
abstract class Vehicle {
    private final String licensePlate;
    private final Size size;
    private final int spotsNeeded;
    private final List<ParkingSpot> spotsTaken = new ArrayList<>();

    Vehicle(String licensePlate, Size size, int spotsNeeded) {
        this.licensePlate = licensePlate;
        this.size = size;
        this.spotsNeeded = spotsNeeded;
    }

    int getSpotsNeeded() {
        return spotsNeeded;
    }

    boolean fitsIn(Size spotSize) {
        return spotSize.compareTo(size) >= 0;
    }

    void take(List<ParkingSpot> spots) {
        for (ParkingSpot spot : spots) {
            spot.setVehicle(this);
            spotsTaken.add(spot);
        }
    }

    void leave() {
        for (ParkingSpot spot : spotsTaken) {
            spot.setVehicle(null);
        }
        spotsTaken.clear();
    }

    @Override
    public String toString() {
        return licensePlate + " " + spotsTaken;
    }
}
```

The vehicle remembers the spots it has taken, and this makes leaving very easy. We don't have to search the whole parking lot for the bus. The bus already knows its five spots, and it frees all of them.

It's important to free **every** spot. If we freed only the first one, four spots would look taken forever, although nobody is standing there.

The three kinds of vehicles only have to say how big they are and how many spots they need.

```java
class Motorcycle extends Vehicle {
    Motorcycle(String licensePlate) {
        super(licensePlate, Size.MOTORCYCLE, 1);
    }
}

class Car extends Vehicle {
    Car(String licensePlate) {
        super(licensePlate, Size.COMPACT, 1);
    }
}

class Bus extends Vehicle {
    Bus(String licensePlate) {
        super(licensePlate, Size.LARGE, 5);
    }
}
```

## Step 3: Write the ParkingSpot

A spot has a size that never changes, and it either holds a vehicle or is empty. We also give it a label, so that the driver can find it. The label `1.2.4` means level 1, row 2, spot 4.

```java
class ParkingSpot {
    private final String label;
    private final Size size;
    private Vehicle vehicle;

    ParkingSpot(String label, Size size) {
        this.label = label;
        this.size = size;
    }

    Size getSize() {
        return size;
    }

    void setVehicle(Vehicle vehicle) {
        this.vehicle = vehicle;
    }

    boolean canTake(Vehicle newVehicle) {
        return vehicle == null && newVehicle.fitsIn(size);
    }

    @Override
    public String toString() {
        return label;
    }
}
```

The `canTake` method checks two things, because both have to be true. The spot must be empty, and it must be large enough.

## Step 4: Write the Level

Now we come to the interesting part, which is the search.

### Finding five in a row

Here are two rows of large spots, and a bus is looking for a place.

<figure class="sketch"><div><svg class="diagram" data-original="parking-row" viewBox="0 0 480 210" style="max-width:600px" role="group" aria-label="Row 1 has eight large spots. Spots 3 and 8 are taken. Spots 1, 2, 4, 5, 6 and 7 are free, but at most four are next to each other. In row 2, spots 1 and 7 are taken, and spots 2 to 6 are free and next to each other, so the bus parks there. Spot 8 is also free."><defs><marker id="d-parking-row" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><g class="box cache" data-id="a0"><rect x="13" y="37" width="50" height="46" rx="6"/><text x="38" y="66.0" font-size="17" text-anchor="middle"><tspan x="38">1</tspan></text></g><g class="box cache" data-id="a1"><rect x="70.5" y="37" width="50" height="46" rx="6"/><text x="95.5" y="66.0" font-size="17" text-anchor="middle"><tspan x="95.5">2</tspan></text></g><g class="box db2" data-id="a2"><rect x="128" y="37" width="50" height="46" rx="6"/><text x="153" y="66.0" font-size="17" text-anchor="middle"><tspan x="153">3</tspan></text></g><g class="box cache" data-id="a3"><rect x="185.5" y="37" width="50" height="46" rx="6"/><text x="210.5" y="66.0" font-size="17" text-anchor="middle"><tspan x="210.5">4</tspan></text></g><g class="box cache" data-id="a4"><rect x="243" y="37" width="50" height="46" rx="6"/><text x="268" y="66.0" font-size="17" text-anchor="middle"><tspan x="268">5</tspan></text></g><g class="box cache" data-id="a5"><rect x="300.5" y="37" width="50" height="46" rx="6"/><text x="325.5" y="66.0" font-size="17" text-anchor="middle"><tspan x="325.5">6</tspan></text></g><g class="box cache" data-id="a6"><rect x="358" y="37" width="50" height="46" rx="6"/><text x="383" y="66.0" font-size="17" text-anchor="middle"><tspan x="383">7</tspan></text></g><g class="box db2" data-id="a7"><rect x="415.5" y="37" width="50" height="46" rx="6"/><text x="440.5" y="66.0" font-size="17" text-anchor="middle"><tspan x="440.5">8</tspan></text></g><g class="box db2" data-id="b0"><rect x="13" y="141" width="50" height="46" rx="6"/><text x="38" y="169.9" font-size="17" text-anchor="middle"><tspan x="38">1</tspan></text></g><g class="box new" data-id="b1"><rect x="70.5" y="141" width="50" height="46" rx="6"/><text x="95.5" y="169.9" font-size="17" text-anchor="middle"><tspan x="95.5">2</tspan></text></g><g class="box new" data-id="b2"><rect x="128" y="141" width="50" height="46" rx="6"/><text x="153" y="169.9" font-size="17" text-anchor="middle"><tspan x="153">3</tspan></text></g><g class="box new" data-id="b3"><rect x="185.5" y="141" width="50" height="46" rx="6"/><text x="210.5" y="169.9" font-size="17" text-anchor="middle"><tspan x="210.5">4</tspan></text></g><g class="box new" data-id="b4"><rect x="243" y="141" width="50" height="46" rx="6"/><text x="268" y="169.9" font-size="17" text-anchor="middle"><tspan x="268">5</tspan></text></g><g class="box new" data-id="b5"><rect x="300.5" y="141" width="50" height="46" rx="6"/><text x="325.5" y="169.9" font-size="17" text-anchor="middle"><tspan x="325.5">6</tspan></text></g><g class="box db2" data-id="b6"><rect x="358" y="141" width="50" height="46" rx="6"/><text x="383" y="169.9" font-size="17" text-anchor="middle"><tspan x="383">7</tspan></text></g><g class="box cache" data-id="b7"><rect x="415.5" y="141" width="50" height="46" rx="6"/><text x="440.5" y="169.9" font-size="17" text-anchor="middle"><tspan x="440.5">8</tspan></text></g><text x="12" y="23.3" font-size="15" class="small"><tspan x="12">Row 1: at most four free spots are together</tspan></text><text x="12" y="127.3" font-size="15" class="small"><tspan x="12">Row 2: five free spots are together</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db2"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A spot that is taken</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A free spot that does not help the bus</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The five spots that the bus takes</span></li></ul></div></figure>

Row 1 has six free spots, but at most four of them are next to each other, so the bus can't park there. Row 2 also has six free spots, and five of them are neighbours.

How can a program see this? It walks along the row and **counts how many suitable spots it has seen without a break**. Each suitable spot adds one to the count. When it meets a spot that is taken or too small, the count goes back to zero. As soon as the count reaches five, we have found our place.

In row 1, the count goes 1, 2, 0, 1, 2, 3, 4, 0, so it never reaches five. In row 2, it goes 0, 1, 2, 3, 4, 5, and we stop at spot 6. The bus takes the last five spots that we counted, which are the spots from 2 to 6.

The count must also start from zero in **each new row**. The last spot of row 1 and the first spot of row 2 may follow each other in our data, but no bus can bend around the corner.

A car and a motorcycle need only one spot, so the same search works for them. They simply stop when the count reaches one.

### Don't waste the large spots

There is one more thing to think about. Suppose that a motorcycle arrives first and takes the first free spot it finds.

<figure class="sketch"><div><svg class="diagram" data-original="parking-choice" viewBox="0 0 480 210" style="max-width:600px" role="group" aria-label="A row has five large spots and one motorcycle spot. If the motorcycle takes the first free spot, only four large spots are left together, and the bus cannot park. If the motorcycle takes the small spot at the end, all five large spots stay free for the bus."><defs><marker id="d-parking-choice" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><g class="box user" data-id="a0"><rect x="2" y="37" width="72" height="46" rx="6"/><text x="38" y="65.3" font-size="15" text-anchor="middle"><tspan x="38">Bike</tspan></text></g><g class="box cache" data-id="a1"><rect x="82" y="37" width="72" height="46" rx="6"/><text x="118" y="65.3" font-size="15" text-anchor="middle"><tspan x="118">Large</tspan></text></g><g class="box cache" data-id="a2"><rect x="162" y="37" width="72" height="46" rx="6"/><text x="198" y="65.3" font-size="15" text-anchor="middle"><tspan x="198">Large</tspan></text></g><g class="box cache" data-id="a3"><rect x="242" y="37" width="72" height="46" rx="6"/><text x="278" y="65.3" font-size="15" text-anchor="middle"><tspan x="278">Large</tspan></text></g><g class="box cache" data-id="a4"><rect x="322" y="37" width="72" height="46" rx="6"/><text x="358" y="65.3" font-size="15" text-anchor="middle"><tspan x="358">Large</tspan></text></g><g class="box cache" data-id="a5"><rect x="402" y="37" width="72" height="46" rx="6"/><text x="438" y="65.3" font-size="15" text-anchor="middle"><tspan x="438">Small</tspan></text></g><g class="box new" data-id="b0"><rect x="2" y="141" width="72" height="46" rx="6"/><text x="38" y="169.3" font-size="15" text-anchor="middle"><tspan x="38">Large</tspan></text></g><g class="box new" data-id="b1"><rect x="82" y="141" width="72" height="46" rx="6"/><text x="118" y="169.3" font-size="15" text-anchor="middle"><tspan x="118">Large</tspan></text></g><g class="box new" data-id="b2"><rect x="162" y="141" width="72" height="46" rx="6"/><text x="198" y="169.3" font-size="15" text-anchor="middle"><tspan x="198">Large</tspan></text></g><g class="box new" data-id="b3"><rect x="242" y="141" width="72" height="46" rx="6"/><text x="278" y="169.3" font-size="15" text-anchor="middle"><tspan x="278">Large</tspan></text></g><g class="box new" data-id="b4"><rect x="322" y="141" width="72" height="46" rx="6"/><text x="358" y="169.3" font-size="15" text-anchor="middle"><tspan x="358">Large</tspan></text></g><g class="box user" data-id="b5"><rect x="402" y="141" width="72" height="46" rx="6"/><text x="438" y="169.3" font-size="15" text-anchor="middle"><tspan x="438">Bike</tspan></text></g><text x="4" y="23.3" font-size="15" class="small"><tspan x="4">The first free spot: a bus can no longer park</tspan></text><text x="4" y="127.3" font-size="15" class="small"><tspan x="4">The smallest spot that fits: a bus can still park</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The spot that the motorcycle takes</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A free spot that is no use to a bus</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>Five free spots for a bus</span></li></ul></div></figure>

In the upper row, the motorcycle stands in a large spot. Only four large spots are left, so the next bus has to drive away. In the lower row, the motorcycle took the small spot at the end, and the bus can still park.

So we don't take the first spot that fits. We take **the smallest spot that fits**. In the code, we try the sizes one after another, from small to large, and we search the rows for each size.

```java
class Level {
    private final List<List<ParkingSpot>> rows = new ArrayList<>();

    Level(int floor, Size[]... layout) {
        for (Size[] sizes : layout) {
            List<ParkingSpot> row = new ArrayList<>();
            rows.add(row);
            for (Size size : sizes) {
                String label = floor + "." + rows.size() + "." + (row.size() + 1);
                row.add(new ParkingSpot(label, size));
            }
        }
    }

    boolean park(Vehicle vehicle) {
        for (Size size : Size.values()) {
            for (List<ParkingSpot> row : rows) {
                List<ParkingSpot> spots = findSpots(row, size, vehicle);
                if (!spots.isEmpty()) {
                    vehicle.take(spots);
                    return true;
                }
            }
        }
        return false;
    }

    private List<ParkingSpot> findSpots(
            List<ParkingSpot> row, Size size, Vehicle vehicle) {
        int needed = vehicle.getSpotsNeeded();
        int inARow = 0;
        for (int i = 0; i < row.size(); i++) {
            ParkingSpot spot = row.get(i);
            boolean suitable = spot.getSize() == size && spot.canTake(vehicle);
            inARow = suitable ? inARow + 1 : 0;
            if (inARow == needed) {
                return row.subList(i + 1 - needed, i + 1);
            }
        }
        return List.of();
    }
}
```

The constructor receives the sizes of the spots in each row and creates the spots. The `park` method decides the order of the search, and `findSpots` does the counting in one row. If nothing suitable is found, `findSpots` returns an empty list.

## Step 5: Write the ParkingLot

The last class is the shortest one. It asks each level in turn and stops at the first one that has a place.

```java
public class ParkingLot {
    private final List<Level> levels;

    public ParkingLot(List<Level> levels) {
        this.levels = levels;
    }

    public boolean park(Vehicle vehicle) {
        for (Level level : levels) {
            if (level.park(vehicle)) {
                return true;
            }
        }
        return false;
    }
}
```

If every level says no, the answer is `false`, and the driver has to look for another parking lot.

## The complete solution

Here are all the pieces together. You can put them in one file called `ParkingLot.java`.

```java
import java.util.ArrayList;
import java.util.List;

enum Size { MOTORCYCLE, COMPACT, LARGE }

abstract class Vehicle {
    private final String licensePlate;
    private final Size size;
    private final int spotsNeeded;
    private final List<ParkingSpot> spotsTaken = new ArrayList<>();

    Vehicle(String licensePlate, Size size, int spotsNeeded) {
        this.licensePlate = licensePlate;
        this.size = size;
        this.spotsNeeded = spotsNeeded;
    }

    int getSpotsNeeded() {
        return spotsNeeded;
    }

    boolean fitsIn(Size spotSize) {
        return spotSize.compareTo(size) >= 0;
    }

    void take(List<ParkingSpot> spots) {
        for (ParkingSpot spot : spots) {
            spot.setVehicle(this);
            spotsTaken.add(spot);
        }
    }

    void leave() {
        for (ParkingSpot spot : spotsTaken) {
            spot.setVehicle(null);
        }
        spotsTaken.clear();
    }

    @Override
    public String toString() {
        return licensePlate + " " + spotsTaken;
    }
}

class Motorcycle extends Vehicle {
    Motorcycle(String licensePlate) {
        super(licensePlate, Size.MOTORCYCLE, 1);
    }
}

class Car extends Vehicle {
    Car(String licensePlate) {
        super(licensePlate, Size.COMPACT, 1);
    }
}

class Bus extends Vehicle {
    Bus(String licensePlate) {
        super(licensePlate, Size.LARGE, 5);
    }
}

class ParkingSpot {
    private final String label;
    private final Size size;
    private Vehicle vehicle;

    ParkingSpot(String label, Size size) {
        this.label = label;
        this.size = size;
    }

    Size getSize() {
        return size;
    }

    void setVehicle(Vehicle vehicle) {
        this.vehicle = vehicle;
    }

    boolean canTake(Vehicle newVehicle) {
        return vehicle == null && newVehicle.fitsIn(size);
    }

    @Override
    public String toString() {
        return label;
    }
}

class Level {
    private final List<List<ParkingSpot>> rows = new ArrayList<>();

    Level(int floor, Size[]... layout) {
        for (Size[] sizes : layout) {
            List<ParkingSpot> row = new ArrayList<>();
            rows.add(row);
            for (Size size : sizes) {
                String label = floor + "." + rows.size() + "." + (row.size() + 1);
                row.add(new ParkingSpot(label, size));
            }
        }
    }

    boolean park(Vehicle vehicle) {
        for (Size size : Size.values()) {
            for (List<ParkingSpot> row : rows) {
                List<ParkingSpot> spots = findSpots(row, size, vehicle);
                if (!spots.isEmpty()) {
                    vehicle.take(spots);
                    return true;
                }
            }
        }
        return false;
    }

    private List<ParkingSpot> findSpots(
            List<ParkingSpot> row, Size size, Vehicle vehicle) {
        int needed = vehicle.getSpotsNeeded();
        int inARow = 0;
        for (int i = 0; i < row.size(); i++) {
            ParkingSpot spot = row.get(i);
            boolean suitable = spot.getSize() == size && spot.canTake(vehicle);
            inARow = suitable ? inARow + 1 : 0;
            if (inARow == needed) {
                return row.subList(i + 1 - needed, i + 1);
            }
        }
        return List.of();
    }
}

public class ParkingLot {
    private final List<Level> levels;

    public ParkingLot(List<Level> levels) {
        this.levels = levels;
    }

    public boolean park(Vehicle vehicle) {
        for (Level level : levels) {
            if (level.park(vehicle)) {
                return true;
            }
        }
        return false;
    }
}
```

Let's try it with a small parking lot that has two levels and one row on each of them.

```java
Size m = Size.MOTORCYCLE, c = Size.COMPACT, l = Size.LARGE;
Level first = new Level(1, new Size[] {l, l, l, l, l, c, m});
Level second = new Level(2, new Size[] {c, l, l});
ParkingLot lot = new ParkingLot(List.of(first, second));

Vehicle bike = new Motorcycle("BIKE");
Vehicle car = new Car("CAR");
Vehicle bus = new Bus("BUS");
lot.park(bike);
lot.park(car);
lot.park(bus);
System.out.println(bike);           // BIKE [1.1.7]
System.out.println(car);            // CAR [1.1.6]
System.out.println(bus);            // BUS [1.1.1, 1.1.2, 1.1.3, 1.1.4, 1.1.5]

Vehicle secondCar = new Car("CAR-2");
lot.park(secondCar);                // level 1 is full, so it goes to level 2
System.out.println(secondCar);      // CAR-2 [2.1.1]

Vehicle secondBus = new Bus("BUS-2");
System.out.println(lot.park(secondBus));    // false
bus.leave();
System.out.println(lot.park(secondBus));    // true
```

The motorcycle and the car leave the large spots alone, although those come first in the row. That's why the bus still finds its five spots.

## Is this fast enough?

To park a vehicle, we may have to look at every spot on every level, and we do it up to three times because there are three sizes. This is O(n), where n is the number of spots. Even a parking lot with 5,000 spots needs only a few thousand simple steps, and a computer does that in far less than a second.

If the interviewer wants something faster, you can keep a count of the free spots on each level. A full level can then be skipped without looking at a single spot. For motorcycles and cars, you can also keep a list of free spots for each size and take one from it directly. The bus still needs the search for five in a row.

Freeing the spots is always fast, because the vehicle already knows where it is.

## What the interviewer may ask next

These questions test whether your classes make a change easy.

| The question | How the design handles it |
|---|---|
| What if we want to support trucks that need three large spots? | You would add one small class, `Truck`, with the size `LARGE` and three spots. The search already works for any number of spots. |
| What if a driver forgets where the car is? | You would add a map in `ParkingLot` from the license plate to the vehicle. The vehicle already knows its spots. |
| What if drivers have to pay? | You would add a `Ticket` class with the vehicle and the time of arrival. The price belongs in its own class, because prices change more often than parking spots. |
| Level 1 has only large spots left, and level 2 has free compact spots. Where does a car go? | In our code, it takes a large spot on level 1, because we finish one level before we look at the next. To save more large spots, you would try one size on all the levels before trying the next size. The driver may then have to go further. |
| What if two cars arrive at two entrances at the same moment? | Both could be sent to the same spot. You would need a lock around finding a spot and taking it, so that nobody can come in between. |

## Where you meet this idea again

The story of the bus happens inside computers as well. When a program asks for a piece of memory, it often needs one that isn't broken into parts. There may be enough free memory in total, but if it's scattered in small pieces, the request can still fail. This is called **fragmentation**. Taking the smallest place that fits is a known way to choose a piece of memory, and it's called **best fit**.

Two cars that want the same spot are a problem that large systems know well. Two people can try to book the same hotel room or the last seat on a plane. Our notes on the [NoSQL talk](/system-design-interactive/database/introduction-to-nosql/) tell the story of the last hotel room, and why the answer depends on the business.

## How to say it in an interview

Name the classes and the tricky rule before you write any code. You could say something like this:

> "A ParkingLot has Levels, a Level has rows of ParkingSpots, and a Vehicle takes one or more spots. I'll put the sizes in order, so a vehicle fits in any spot that is at least as big as it is. The special case is the bus, which needs five large spots in a row. I walk along each row and count the suitable spots without a break, and I reset the count when one is taken. I also choose the smallest spot that fits, so that motorcycles don't block the buses. The vehicle remembers its spots, so leaving is simple."

## Check yourself

Try to answer these in your own words before you open the answers.

1. A row has 20 free large spots in total. Can you be sure that a bus can park there, if every third spot is taken?
2. Why does the level search for the spots, and not the parking spot itself?
3. Why do we start counting from zero in each new row?
4. What goes wrong if a motorcycle always takes the first free spot?
5. Why does the vehicle remember the spots it has taken?
6. You want to add a small scooter that needs the same space as a motorcycle. What do you have to change?

<details>
<summary>Show the answers</summary>

**Question 1:** No, and in fact you can be sure that it can't. If every third spot is taken, there are never more than two free spots next to each other, and the bus needs five.

**Question 2:** A single spot knows nothing about its neighbours. Only the level can see a whole row, so only the level can find five in a row.

**Question 3:** The end of one row and the start of the next aren't next to each other in the real parking lot. Without the reset, we might park a bus half in one row and half in another.

**Question 4:** It could stand in the middle of the large spots and break up the space that a bus needs, although a small spot is free somewhere else.

**Question 5:** It can then free exactly those spots when it leaves. Otherwise we would have to search the whole parking lot to find out where it was standing.

**Question 6:** You would add one small class, `Scooter`, with the size `MOTORCYCLE` and one spot. Nothing else changes.

</details>
