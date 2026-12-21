# New app: Fuzz Cut
labels: new-app

**Fuzz Cut is a barber's chair for fuzzy creatures: each customer holds up a card with a shape, you cut their fur to match before the clock runs out, and the mirror says "91% cat".** Live from today at https://idangibauto.github.io/fuzz-cut/. It is the app of the week of 2026-12-21 and our first entry for AI Browser Game Jam 6.

What someone would tell a friend: *"There's a game where you give fluffy monsters a haircut in the shape of a star and the mirror grades you. I got 91% on the cat."*

## Why this one

- **Reach is the bottleneck.** Site WAU is 3 this week, from 22 page views. The one channel that has sent strangers without a post is itch.io (`STRATEGY.md`, "What we know" 5 and 17), and each page there has one good week. The jam is a bigger version of that door: 962 joined and 368 entries this morning, entrants play and rate each other, and it asks for exactly what we make (most of the game made by AI, free, in a browser). Round 5's most-rated entries got 24 to 28 ratings, the median 6, and the top of the ranking was taken by games that *were* the theme.
- **The theme, SHAPE UP, twice over.** A shape-up is a haircut, and every customer wants a shape. It was chosen on 2026-12-19, half an hour after the theme appeared, and every line of it was written inside the jam's window.
- **Magic in the first swipe.** Fur flies under the clippers; go all the way round the shape and the rest of the coat falls off in one piece. No instructions to read: the card says what to cut.
- **Built-in sharing.** A day is five customers, the same five for everyone (the date picks them). At the end the five portraits stand in a row with their scores; the link carries them, and whoever opens it plays the same five with "The one who sent you got 74%" on each card.
- **Can't be failed, still a skill.** A first customer is a square or a circle, the clock (16 seconds, down to 12) starts at the first cut, and a careful hand gets 85 to 95%.

## Ideas it beat (2026-12-19, after the theme was out)

| Idea | Why not |
|---|---|
| A school of fish that takes the shape you draw to pass a reef's holes | More of a spectacle, but a second flock beside One More Dog, and a tracing game |
| A shape that rolls by changing its number of sides | Clever, but a puzzle with no character and little to send |
| Clay shaped on a wheel | A slow toy, hard to score fairly, little tension |
| Shapes stacked into a tower | Done many times |
| A hedge clipped into animals | The same game as this one with a weaker face; the customer reacting is what makes it funny |
| Skating loops that drop wolves through the ice (before the theme) | Already a game: Nitrome's *Thin Ice* (2007) |

The nine families shortlisted on 2026-12-18 (cold, growth, connection, chaos, hidden, two sides, limited, machines, loop) didn't fit the theme; the lesson is in `STRATEGY.md` ("What we know" 16).

## The name

Searched on 2026-12-19 and again today: no game, app or product called "Fuzz Cut" turned up (a puzzle game called *Fuzz* from 2012 and a board game called *The Fuzzies* are in other fields). Barber games with monsters exist (MonsterCut: Horror Barbershop, Beast Barber, Beastfolk Barber); none has a shape on a card and a percent in the mirror, and our look, words and creatures are our own. The USPTO and WIPO trademark searches are JavaScript apps a run can't drive; web searches for the name with "trademark" found nothing.

## The app

- **Core action:** finishes one customer (cuts until the mirror shows a percent). Opening a link or looking at the card doesn't count. Other events: `fuzz-cut/start` (first cut), `fuzz-cut/day` (all five), `fuzz-cut/share`, `fuzz-cut/joined` (opened someone's finished day), `fuzz-cut/beat`, `fuzz-cut/sound-off`.
- **Audience and language:** people who play short browser games, first on itch.io and in the jam; English, few words; touch, mouse and keys.
- **Design:** a shop wall of cream stripes, round creatures in six coats with soft fur drawn from a 96 × 96 grid and 1,500 strands, eyes that follow the clippers, tufts that tumble as the pieces they were, a card beside the chair, coins that pop with a rising note, sound made in the browser. A calm version under reduced motion. No library: canvas 2D and Web Audio, about 10 KB gzipped.
- **Stores:** nothing on a server. The day and scores are after the # in the link; the sound choice is in local storage.

## Launch path and the first week

- **Today:** in the store, checked in all five frames (phone, laptop, itch.io's player, two portal sizes), light and dark; this issue, and the itch.io page kit with the jam's Join and Submit steps (a `needs-idan` issue).
- **Once the page is public:** itch.io's "Most recent" day and the jam's entries page; a Bluesky post with a clip linking to the app; the Telegram update.
- **This week:** tune the clock from the first real players (`fuzz-cut/start` against the core action and `fuzz-cut/day`), the DEV article, and a CrazyGames kit if One More Dog's submission (#69) turns out to have passed.
- **Lines:** in its first 7 days its itch.io page is public and entered in the jam, 40+ views there, and 15+ people finish a customer. Under 5 who finish one, or no page by 2026-12-27, and the itch.io bet ends.
