---
title: "Design a deck of cards: explained"
prev: {"link":"/system-design-interactive/design-deck-of-cards/","label":"Design a deck of cards"}
next: {"link":"/system-design-interactive/design-parking-lot/","label":"Design a parking lot"}
---

You are playing blackjack, and you hold an ace and a 6. Your friend says that you have 7 points, but the dealer says that you have 17. You take one more card, and it's a king, which is worth 10. Now both of them say that you have 17. How can the king add ten points for your friend and nothing at all for the dealer?

Both of them are counting correctly, because an ace may count as 1 or as 11. This small rule is the trickiest part of the exercise, and the rest is about dividing a card game into good classes.

The Primer's page for this [exercise](/system-design-interactive/design-deck-of-cards/) gives a few assumptions and an outline of the code, with two methods left empty. This page follows the same design, completes it in Java, and explains each decision on the way.

## What are we building?

We need a deck of cards that could be used for many games, and then we use it for one of them, which is blackjack. You only need to know four rules of blackjack to follow this page.

| Rule | Example |
|---|---|
| The cards from 2 to 10 are worth the number that is printed on them. | A 6 is worth 6 points. |
| A jack, a queen and a king are worth 10 points each. | A king and a 6 are worth 16 points. |
| An ace is worth 1 or 11 points, whichever is better for you. | An ace and a 6 are worth 17 points. |
| You want to come as close to 21 as possible, but if you go over 21, you lose. | A king, a 6 and a 9 are worth 25 points, so you lose. |

## Ask these questions first

These are the questions and answers from the Primer, with the reason why each one matters.

| What you ask | The answer | Why it matters |
|---|---|---|
| Is this a deck for many games, such as poker and blackjack? | Yes. Design a general deck first, and then extend it to blackjack. | This is the heart of the exercise. We have to separate what is true for every game from what is true only for blackjack. |
| Does the deck have 52 cards in 4 suits? | Yes | There are 13 cards in each suit, and there are no jokers. |
| Do we have to check the input? | No, we can assume that it is valid. | We can leave out code that checks for a card with the number 57. |

## Step 1: Separate the general part from the game

Let's look at the nouns again, as we did for the [call center](/system-design-interactive/design-call-center/call-center-explained/). A **deck** contains **cards**, and each player holds some cards in a **hand**. Every card belongs to one of four **suits**.

Now ask one question about each of them. **Would this be different in another game?**

| Thing | What is the same in every game | What is different in blackjack |
|---|---|---|
| Suit | There are always four of them. | Nothing is different. |
| Deck | You can shuffle it and deal cards from it. | Nothing is different. |
| Card | It has a number and a suit. | A king is worth 10 points. In another game, it may be the highest card of all. |
| Hand | You can add a card to it. | The score follows the special rule for aces. |

The table tells us which classes we need. `Deck`, `Card` and `Hand` are general, and only `Card` and `Hand` need a special version for blackjack.

<figure class="sketch"><div><svg class="diagram" data-original="cards-classes" viewBox="0 0 480 220" style="max-width:600px" role="group" aria-label="The general classes are Deck, Card and Hand. A Deck holds cards, and a Hand holds cards. BlackjackCard is a kind of Card, and BlackjackHand is a kind of Hand."><defs><marker id="d-cards-classes" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-cards-classes-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M111 62H181" marker-end="url(#d-cards-classes-blue)"/><path class="edge c-blue" data-ends="- -" d="M349 62H279" marker-end="url(#d-cards-classes-blue)"/><path class="edge dash" data-ends="- -" d="M230 151V88" marker-end="url(#d-cards-classes)"/><path class="edge dash" data-ends="- -" d="M398 151V88" marker-end="url(#d-cards-classes)"/><g class="box net" data-id="d"><rect x="16" y="39" width="92" height="46" rx="6"/><text x="62" y="68.3" font-size="18" text-anchor="middle"><tspan x="62">Deck</tspan></text></g><g class="box net" data-id="c"><rect x="184" y="39" width="92" height="46" rx="6"/><text x="230" y="68.3" font-size="18" text-anchor="middle"><tspan x="230">Card</tspan></text></g><g class="box net" data-id="h"><rect x="352" y="39" width="92" height="46" rx="6"/><text x="398" y="68.3" font-size="18" text-anchor="middle"><tspan x="398">Hand</tspan></text></g><g class="box cache" data-id="bc"><rect x="159" y="154" width="142" height="44" rx="6"/><text x="230" y="181.6" font-size="16" text-anchor="middle"><tspan x="230">BlackjackCard</tspan></text></g><g class="box cache" data-id="bh"><rect x="327" y="154" width="142" height="44" rx="6"/><text x="398" y="181.6" font-size="16" text-anchor="middle"><tspan x="398">BlackjackHand</tspan></text></g><text x="126" y="55.3" font-size="15" class="small"><tspan x="126">Holds</tspan></text><text x="294" y="55.3" font-size="15" class="small"><tspan x="294">Holds</tspan></text><text x="12" y="23.3" font-size="15" class="small"><tspan x="12">For every game</tspan></text><text x="62" y="166.3" font-size="15" class="small"><tspan x="62">Only for</tspan><tspan x="62" dy="18.0">blackjack</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A general class</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A class for one game</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Holds cards of this type</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge dash" d="M1 9H27"/><path class="head" d="M24 4L33 9L24 14z"/></svg><span>Is a kind of</span></li></ul></div></figure>

If somebody asks for poker next week, we add a `PokerCard` and a `PokerHand`, and we don't touch anything that already works. That's what the interviewer hopes to see when they ask for a "generic" deck.

## Step 2: Write the Card

The four suits never change, so we use an `enum` for them.

```java
enum Suit { HEARTS, DIAMONDS, CLUBS, SPADES }
```

Every card has a number from 1 to 13. The ace is 1, the jack is 11, the queen is 12 and the king is 13.

```java
abstract class Card {
    private static final String[] NAMES = {"Ace", "2", "3", "4", "5", "6",
            "7", "8", "9", "10", "Jack", "Queen", "King"};
    private final int number;
    private final Suit suit;

    Card(int number, Suit suit) {
        this.number = number;
        this.suit = suit;
    }

    int getNumber() {
        return number;
    }

    abstract int value();

    @Override
    public String toString() {
        return NAMES[number - 1] + " of " + suit.name().toLowerCase();
    }
}
```

There are two different ideas here, and it's easy to mix them up. The **number** says which card it is, and the **value** says how many points it's worth. A king always has the number 13, but its value depends on the game. That's why `value` is `abstract`. The general card promises that there is a value, and each game decides what it is.

Both fields are `final`, because a printed card never changes.

Here is the version for blackjack.

```java
class BlackjackCard extends Card {
    BlackjackCard(int number, Suit suit) {
        super(number, suit);
    }

    boolean isAce() {
        return getNumber() == 1;
    }

    @Override
    int value() {
        return Math.min(getNumber(), 10);
    }

    static List<BlackjackCard> fullSet() {
        List<BlackjackCard> cards = new ArrayList<>();
        for (Suit suit : Suit.values()) {
            for (int number = 1; number <= 13; number++) {
                cards.add(new BlackjackCard(number, suit));
            }
        }
        return cards;
    }
}
```

`Math.min(getNumber(), 10)` covers all the cards at once. A 6 stays 6, while 11, 12 and 13 become 10. An ace is worth 1 for now, and the hand will decide later whether it should be 11.

The `fullSet` method creates the 52 cards, with 13 numbers for each of the 4 suits.

## Step 3: Write the Deck

A deck has to do two things, which are dealing a card and shuffling. We start with dealing, because it's the easier one.

### Dealing without removing anything

Your first idea may be to take a card out of the list each time you deal one. That works, but before the next game you would have to collect all the cards again. There is a simpler way. **The cards stay in the list, and we only remember how many of them we have already dealt.**

<figure class="sketch"><div><svg class="diagram" data-original="cards-deal" viewBox="0 0 480 178" style="max-width:600px" role="group" aria-label="Five cards lie in a row: 7, king, 2, 9 and ace. The 7 and the king have been dealt already. dealIndex is 2 and points to the card 2, which will be dealt next. The 9 and the ace come after it."><defs><marker id="d-cards-deal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-cards-deal-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M240 127V79" marker-end="url(#d-cards-deal-blue)"/><g class="box db2" data-id="a"><rect x="25" y="23" width="70" height="54" rx="6"/><text x="60" y="57.0" font-size="20" text-anchor="middle"><tspan x="60">7</tspan></text></g><g class="box db2" data-id="b"><rect x="115" y="23" width="70" height="54" rx="6"/><text x="150" y="57.0" font-size="20" text-anchor="middle"><tspan x="150">King</tspan></text></g><g class="box new" data-id="c"><rect x="205" y="23" width="70" height="54" rx="6"/><text x="240" y="57.0" font-size="20" text-anchor="middle"><tspan x="240">2</tspan></text></g><g class="box cache" data-id="d"><rect x="295" y="23" width="70" height="54" rx="6"/><text x="330" y="57.0" font-size="20" text-anchor="middle"><tspan x="330">9</tspan></text></g><g class="box cache" data-id="e"><rect x="385" y="23" width="70" height="54" rx="6"/><text x="420" y="57.0" font-size="20" text-anchor="middle"><tspan x="420">Ace</tspan></text></g><g class="box net" data-id="i"><rect x="174" y="128" width="132" height="40" rx="6"/><text x="240" y="153.9" font-size="17" text-anchor="middle"><tspan x="240">dealIndex = 2</tspan></text></g><text x="60" y="97.3" font-size="15" class="small"><tspan x="60">Already dealt</tspan></text><text x="336" y="97.3" font-size="15" class="small"><tspan x="336">Dealt later</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box db2"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A card that was dealt before</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The card that is dealt next</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A card that comes later</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The number we remember</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/></svg><span>Points to the next card</span></li></ul></div></figure>

In the picture, two cards have been dealt, so `dealIndex` is 2 and points to the third card. When we deal that card, `dealIndex` becomes 3, and nothing else has to change.

```java
class Deck<C extends Card> {
    private final List<C> cards;
    private final Random random = new Random();
    private int dealIndex = 0;

    Deck(List<C> cards) {
        this.cards = new ArrayList<>(cards);
    }

    int remainingCards() {
        return cards.size() - dealIndex;
    }

    C dealCard() {
        if (remainingCards() == 0) {
            throw new IllegalStateException("The deck is empty");
        }
        return cards.get(dealIndex++);
    }

    void shuffle() {
        for (int last = cards.size() - 1; last > 0; last--) {
            int pick = random.nextInt(last + 1);
            Collections.swap(cards, last, pick);
        }
        dealIndex = 0;
    }
}
```

The `<C extends Card>` means that the deck works with any type of card. A `Deck<BlackjackCard>` gives you blackjack cards, and a `Deck<PokerCard>` would give you poker cards. The deck itself doesn't know which game is being played.

If the deck is empty, the Primer's version returns nothing, and ours stops with a clear error. Both are fine, but tell your interviewer which one you have chosen.

### Shuffling fairly

The `shuffle` method is only a few lines long, but those lines are chosen carefully. Imagine that the cards lie in a row on a table. You pick one of them at random and swap it with the last card. That last place is now finished, and you never touch it again. Then you do the same with the remaining cards, until only one is left.

<figure class="sketch"><div><svg class="diagram" data-original="cards-shuffle" viewBox="0 0 480 250" style="max-width:600px" role="group" aria-label="Before the swap, the row is 7, king, 2, 9, ace, and the ace in the last place is finished. The fourth place holds 9, and the random pick is the king in the second place. They swap. After the swap, the row is 7, 9, 2, king, ace, and the last two places are finished."><defs><marker id="d-cards-shuffle" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker><marker id="d-cards-shuffle-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head c-blue" d="M0 0L10 5L0 10z"/></marker></defs><path class="edge c-blue" data-ends="- -" d="M150 53C170 22 310 22 330 53" marker-start="url(#d-cards-shuffle-blue)" marker-end="url(#d-cards-shuffle-blue)"/><g class="box cache" data-id="a"><rect x="25" y="55" width="70" height="54" rx="6"/><text x="60" y="89.0" font-size="20" text-anchor="middle"><tspan x="60">7</tspan></text></g><g class="box user" data-id="b"><rect x="115" y="55" width="70" height="54" rx="6"/><text x="150" y="89.0" font-size="20" text-anchor="middle"><tspan x="150">King</tspan></text></g><g class="box cache" data-id="c"><rect x="205" y="55" width="70" height="54" rx="6"/><text x="240" y="89.0" font-size="20" text-anchor="middle"><tspan x="240">2</tspan></text></g><g class="box net" data-id="d"><rect x="295" y="55" width="70" height="54" rx="6"/><text x="330" y="89.0" font-size="20" text-anchor="middle"><tspan x="330">9</tspan></text></g><g class="box new" data-id="e"><rect x="385" y="55" width="70" height="54" rx="6"/><text x="420" y="89.0" font-size="20" text-anchor="middle"><tspan x="420">Ace</tspan></text></g><g class="box cache" data-id="f"><rect x="25" y="183" width="70" height="54" rx="6"/><text x="60" y="217.0" font-size="20" text-anchor="middle"><tspan x="60">7</tspan></text></g><g class="box cache" data-id="g"><rect x="115" y="183" width="70" height="54" rx="6"/><text x="150" y="217.0" font-size="20" text-anchor="middle"><tspan x="150">9</tspan></text></g><g class="box cache" data-id="h"><rect x="205" y="183" width="70" height="54" rx="6"/><text x="240" y="217.0" font-size="20" text-anchor="middle"><tspan x="240">2</tspan></text></g><g class="box new" data-id="i"><rect x="295" y="183" width="70" height="54" rx="6"/><text x="330" y="217.0" font-size="20" text-anchor="middle"><tspan x="330">King</tspan></text></g><g class="box new" data-id="j"><rect x="385" y="183" width="70" height="54" rx="6"/><text x="420" y="217.0" font-size="20" text-anchor="middle"><tspan x="420">Ace</tspan></text></g><text x="25" y="21.3" font-size="15" class="small"><tspan x="25">Before</tspan></text><text x="222" y="21.3" font-size="15" class="small"><tspan x="222">Swap</tspan></text><text x="25" y="175.3" font-size="15" class="small"><tspan x="25">After</tspan></text><text x="110" y="127.3" font-size="15" class="small"><tspan x="110">Random pick</tspan></text><text x="292" y="127.3" font-size="15" class="small"><tspan x="292">Its turn now</tspan></text><text x="300" y="175.3" font-size="15" class="small"><tspan x="300">Finished</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box net"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The place whose turn it is</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box user"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The card that was picked at random</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A card that can still be picked</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A card in its final place</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><path class="edge c-blue" d="M1 9H27"/><path class="head c-blue" d="M24 4L33 9L24 14z"/><path class="head c-blue" d="M10 4L1 9L10 14z"/></svg><span>These two cards swap places</span></li></ul></div></figure>

In this picture, the last place is already finished. The turn now belongs to the fourth place, which holds the 9. The random pick is the king in the second place, so the two cards swap, and the king stays in the fourth place for good.

This method is called the **Fisher–Yates shuffle**. It gives every possible order exactly the same chance, and it needs only one pass through the cards.

There is a famous mistake that looks almost the same. If you pick from **all** the places each time, and not only from those that are unfinished, some orders come up more often than others. With three cards, there are 27 equally likely ways for the picks to go, but only 6 possible orders. Since 27 can't be divided evenly by 6, the result can't be fair. Three of the orders come up 5 times out of 27, and the other three come up only 4 times.

Java has this method built in as `Collections.shuffle(cards)`. In a real project, you should use it. In an interview, mention it and offer to write the loop yourself, because that's often what the interviewer wants to see.

At the end, `dealIndex` goes back to 0. All the cards are in the list again, so the deck is ready for a new game.

## Step 4: Write the Hand

A general hand holds some cards, and its score is the sum of their values.

```java
class Hand<C extends Card> {
    protected final List<C> cards = new ArrayList<>();

    void addCard(C card) {
        cards.add(card);
    }

    int score() {
        int total = 0;
        for (C card : cards) {
            total += card.value();
        }
        return total;
    }
}
```

For blackjack, we have to think about the aces. Let's go back to the two hands from the beginning.

<figure class="sketch"><div><svg class="diagram" data-original="cards-ace" viewBox="0 0 480 214" style="max-width:600px" role="group" aria-label="An ace and a 6 make 7 points if the ace counts as 1, and 17 points if it counts as 11, so 17 is used. An ace, a 6 and a king make 17 points if the ace counts as 1, and 27 points if it counts as 11. 27 is over 21, so 17 is used."><defs><marker id="d-cards-ace" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path class="head" d="M0 0L10 5L0 10z"/></marker></defs><g class="box cache" data-id="a"><rect x="8" y="60" width="56" height="28" rx="6"/><text x="36" y="79.3" font-size="15" text-anchor="middle"><tspan x="36">Ace</tspan></text></g><g class="box cache" data-id="b"><rect x="72" y="60" width="48" height="28" rx="6"/><text x="96" y="79.3" font-size="15" text-anchor="middle"><tspan x="96">6</tspan></text></g><g class="box cache" data-id="d"><rect x="8" y="150" width="56" height="28" rx="6"/><text x="36" y="169.3" font-size="15" text-anchor="middle"><tspan x="36">Ace</tspan></text></g><g class="box cache" data-id="e"><rect x="72" y="150" width="48" height="28" rx="6"/><text x="96" y="169.3" font-size="15" text-anchor="middle"><tspan x="96">6</tspan></text></g><g class="box cache" data-id="f"><rect x="126" y="150" width="56" height="28" rx="6"/><text x="154" y="169.3" font-size="15" text-anchor="middle"><tspan x="154">King</tspan></text></g><g class="box app" data-id="l1"><rect x="207" y="52" width="126" height="44" rx="6"/><text x="270" y="79.6" font-size="16" text-anchor="middle"><tspan x="270">1 + 6 = 7</tspan></text></g><g class="box new" data-id="h1"><rect x="345" y="52" width="130" height="44" rx="6"/><text x="410" y="79.6" font-size="16" text-anchor="middle"><tspan x="410">11 + 6 = 17</tspan></text></g><g class="box new" data-id="l2"><rect x="202" y="142" width="136" height="44" rx="6"/><text x="270" y="169.3" font-size="15" text-anchor="middle"><tspan x="270">1 + 6 + 10 = 17</tspan></text></g><g class="box gone" data-id="h2"><rect x="346" y="142" width="132" height="44" rx="6"/><text x="412" y="169.3" font-size="15" text-anchor="middle"><tspan x="412">11 + 6 + 10 = 27</tspan></text></g><text x="8" y="35.3" font-size="15" class="small"><tspan x="8">Your cards</tspan></text><text x="214" y="35.3" font-size="15" class="small"><tspan x="214">Ace counts as 1</tspan></text><text x="350" y="35.3" font-size="15" class="small"><tspan x="350">Ace counts as 11</tspan></text></svg><ul class="legend"><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box cache"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A card in your hand</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box new"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>The score that we use</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box app"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A lower score, so it is not used</span></li><li><svg class="swatch" viewBox="0 0 34 18" aria-hidden="true"><g class="box gone"><rect x="5" y="2" width="24" height="14" rx="3"/></g></svg><span>A score over 21, so it is not allowed</span></li></ul></div></figure>

With an ace and a 6, you can choose between 7 and 17, and 17 is better because it's closer to 21. After the king arrives, the choice is between 17 and 27. Now 27 is over 21, so the ace has to count as 1. This explains the strange king from our story. For the dealer, the king added 10 points, and the ace lost 10 points at the same moment.

What if you hold two aces, or even four? The Primer's outline suggests listing **all possible scores** and then choosing the best one. With four aces, each ace can be 1 or 11, so there would be many combinations to go through.

But there is a shortcut. Two aces that both count as 11 already make 22, and that's too much. So **at most one ace can ever count as 11**, and only two scores are worth looking at. The first counts every ace as 1. The second is exactly 10 points higher, because one ace counts as 11.

```java
class BlackjackHand extends Hand<BlackjackCard> {
    static final int BLACKJACK = 21;

    @Override
    int score() {
        int low = super.score();
        boolean hasAce = cards.stream().anyMatch(BlackjackCard::isAce);
        return hasAce && low + 10 <= BLACKJACK ? low + 10 : low;
    }

    boolean isBust() {
        return score() > BLACKJACK;
    }
}
```

The call to `super.score()` uses the general sum, where every ace is worth 1. If there is an ace and we can afford 10 more points, we add them. If not, we keep the low score.

Going over 21 is called going **bust**. Because `score` already chooses the best way to count, a hand is bust only when there is no way to save it.

We compared this shortcut with the long way, which tries every combination. We did this for every possible set of up to eight card values, and the two always gave the same score.

## The complete solution

Here are all the pieces together. You can put them in one file called `DeckOfCards.java`.

```java
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Random;

enum Suit { HEARTS, DIAMONDS, CLUBS, SPADES }

abstract class Card {
    private static final String[] NAMES = {"Ace", "2", "3", "4", "5", "6",
            "7", "8", "9", "10", "Jack", "Queen", "King"};
    private final int number;
    private final Suit suit;

    Card(int number, Suit suit) {
        this.number = number;
        this.suit = suit;
    }

    int getNumber() {
        return number;
    }

    abstract int value();

    @Override
    public String toString() {
        return NAMES[number - 1] + " of " + suit.name().toLowerCase();
    }
}

class BlackjackCard extends Card {
    BlackjackCard(int number, Suit suit) {
        super(number, suit);
    }

    boolean isAce() {
        return getNumber() == 1;
    }

    @Override
    int value() {
        return Math.min(getNumber(), 10);
    }

    static List<BlackjackCard> fullSet() {
        List<BlackjackCard> cards = new ArrayList<>();
        for (Suit suit : Suit.values()) {
            for (int number = 1; number <= 13; number++) {
                cards.add(new BlackjackCard(number, suit));
            }
        }
        return cards;
    }
}

class Deck<C extends Card> {
    private final List<C> cards;
    private final Random random = new Random();
    private int dealIndex = 0;

    Deck(List<C> cards) {
        this.cards = new ArrayList<>(cards);
    }

    int remainingCards() {
        return cards.size() - dealIndex;
    }

    C dealCard() {
        if (remainingCards() == 0) {
            throw new IllegalStateException("The deck is empty");
        }
        return cards.get(dealIndex++);
    }

    void shuffle() {
        for (int last = cards.size() - 1; last > 0; last--) {
            int pick = random.nextInt(last + 1);
            Collections.swap(cards, last, pick);
        }
        dealIndex = 0;
    }
}

class Hand<C extends Card> {
    protected final List<C> cards = new ArrayList<>();

    void addCard(C card) {
        cards.add(card);
    }

    int score() {
        int total = 0;
        for (C card : cards) {
            total += card.value();
        }
        return total;
    }
}

class BlackjackHand extends Hand<BlackjackCard> {
    static final int BLACKJACK = 21;

    @Override
    int score() {
        int low = super.score();
        boolean hasAce = cards.stream().anyMatch(BlackjackCard::isAce);
        return hasAce && low + 10 <= BLACKJACK ? low + 10 : low;
    }

    boolean isBust() {
        return score() > BLACKJACK;
    }
}
```

Now let's play the hand from the beginning of this page.

```java
BlackjackHand hand = new BlackjackHand();
hand.addCard(new BlackjackCard(1, Suit.HEARTS));
hand.addCard(new BlackjackCard(6, Suit.CLUBS));
System.out.println(hand.score());           // 17

hand.addCard(new BlackjackCard(13, Suit.SPADES));
System.out.println(hand.score());           // 17

hand.addCard(new BlackjackCard(9, Suit.HEARTS));
System.out.println(hand.score());           // 26
System.out.println(hand.isBust());          // true
```

And this is how you would use a real deck.

```java
Deck<BlackjackCard> deck = new Deck<>(BlackjackCard.fullSet());
System.out.println(deck.dealCard());        // Ace of hearts
System.out.println(deck.remainingCards());  // 51

deck.shuffle();
System.out.println(deck.remainingCards());  // 52
System.out.println(deck.dealCard());        // a random card
```

The first card is the ace of hearts because we hadn't shuffled yet. A new deck comes out of the box in order, just like a real one.

## What the interviewer may ask next

These questions test whether your classes make a change easy.

| The question | How the design handles it |
|---|---|
| What if a casino plays with six decks at once? | You would call `fullSet` six times and give all 312 cards to one `Deck`. The class doesn't change, because it never assumes that there are 52 cards. |
| What if we need poker as well? | You would add a `PokerCard` and a `PokerHand`. A poker hand isn't scored by adding values, so its method would compare two hands. |
| What if we need jokers? | A joker has no number and no suit, so our `Card` doesn't fit it well. You could add a special kind of card, and it's a good moment to discuss what every card really has in common. |
| An ace and a king beat any other 21. How do you know that a hand has them? | You would add a method `isBlackjack`, which checks that the hand has exactly two cards and a score of 21. |
| What if people play for real money? | You would use `SecureRandom` in place of `Random`. The numbers from `Random` can be predicted by somebody who has seen enough of them. |

## Where you meet this idea again

Separating the general part from the special part is useful far beyond card games. The call center did the same with `Employee` and its three levels. Each time, you ask what is always true, and you put only the differences into the smaller classes.

A fair shuffle is useful as well. A music player needs one to play your songs in a random order without repeating any of them, and a program can use one to choose fairly who goes first.

## How to say it in an interview

Explain what is general and what belongs to the game before you write any code. You could say something like this:

> "I'll separate the general deck from the blackjack rules. A Card has a number and a suit, and each game decides its value. A Deck can shuffle and deal, and it works with any type of card. A Hand adds up the values. For blackjack, I only write a special card and a special hand. The one tricky rule is the ace. At most one ace can count as 11, because two would already be 22. So I count every ace as 1 and add 10 if that doesn't take me over 21."

## Check yourself

Try to answer these in your own words before you open the answers.

1. What is the difference between the number of a card and its value?
2. What is the score of two aces and a 9?
3. Why doesn't `dealCard` remove the card from the list?
4. Why is there no `BlackjackDeck` class?
5. In the shuffle, why do we pick only from the places that are not finished yet?
6. You hold an ace and a king, and you take a 5. What was your score before, and what is it now?

<details>
<summary>Show the answers</summary>

**Question 1:** The number says which card it is, and it never changes. The value says how many points the card is worth, and it depends on the game. A king has the number 13, but in blackjack its value is 10.

**Question 2:** The score is 21. With both aces as 1, the sum is 11. We can add 10 for one of the aces, and that gives exactly 21.

**Question 3:** We only need to know how many cards have been dealt. The cards can then stay where they are, and the next shuffle starts with a complete deck.

**Question 4:** Shuffling and dealing work in the same way in blackjack as in every other game. A new class would have nothing to add.

**Question 5:** Otherwise a card that is already in its final place could be moved again, and some orders would come up more often than others.

**Question 6:** Before, you had 21, because the ace counted as 11. Now you have 16, because 26 would be too much and the ace has to count as 1. Taking a card with 21 points is never a good idea.

</details>
