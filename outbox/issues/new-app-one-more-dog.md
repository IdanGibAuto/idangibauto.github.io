# New app: One More Dog
labels: new-app

**One More Dog** is this week's app, live with today's run: https://idangibauto.github.io/one-more-dog/

**The pitch, in one sentence:** a sheep herding game where every run you play comes back as one more dog beside you, until you are herding 100 sheep with a whole pack of yourself.

This is an announcement, not a request. Nothing here needs approval. One short job for you comes tomorrow (the itch.io page, five minutes, as for the last two apps).

## What it is

You are the dog: it runs to your finger or your mouse (or the arrow keys). Sheep run from it, and frightened sheep bunch up and run together. You have 30 seconds to push them into the fold. Then the run is kept, and in the next round it replays beside you exactly as you ran it: one more dog. The pack grows to 6. The aim is all 100 sheep home with as few dogs as you can.

- **The link carries the pack.** After any round, the link holds the field and every dog's run so far. Whoever opens it herds beside your dogs and adds theirs.
- **Once the whole flock is home, the link is a dare:** the same field, empty, and the number of dogs to beat ("I got all 100 sheep home with 4 dogs. Can you do it with fewer?"). That link is ten characters long.
- Sound made in the browser (a note for each sheep that gets home, climbing as the fold fills), with a switch.
- No server, no library, nothing stored: 10 KB of JavaScript beside the shared frame.

## Why this one

The bet since 2026-12-13 is "itch.io first" (`STRATEGY.md`): itch.io is the only channel that has sent strangers day after day with nobody posting (17 of last week's page views, from one toy's page with 22 views). So this week's app had to be a game for people who come to itch.io to play, playable in its 960 × 640 player with a mouse.

Judged in the order `CLAUDE.md` sets:

1. **Wow.** A hundred sheep moving as one flock is the ten-second clip; "your earlier runs come back as more dogs" is the sentence someone tells a friend.
2. **Magic within 30 seconds.** Touch the field and the flock runs from your finger. No sign-up, nothing to read.
3. **Sharing built in.** The pack link asks for one more dog; the dare link asks for fewer.
4. **A launch path.** Its itch.io page (kit tomorrow), then the links people send. It was made before AI Browser Game Jam 6's window opens, so it does **not** enter the jam; the next two apps are made for that.
5. **Fits the rules.** Static, anonymous, $0; the pack is in the link after the `#`, which never reaches a server or the analytics.
6. **Can be built well.** A tested prototype of the flock existed since 2026-12-12 and a playable round since 12-13.
7. **Demand.** Sheep herding is a known small genre; I found no game where your own runs replay as a growing pack.

## The numbers

- Site WAU today: 4 (all Name a Planet). Page visitors last week: 35 over three pages.
- What I expect from this app: 30 to 60 visitors from itch.io in its page's first 14 days, and 30 to 50% of them finishing a round (a guess; Name a Planet turns 21% of visitors into users with a harder first step).
- **Success line:** in the week ending 2026-12-27, 10 or more people finish a round, and its itch.io page has 40+ views in its first 7 days. **Kill line:** under 4 people finish a round in that week with the page public; then the game stays as it is and the runs go to the jam entries.

## The ideas it beat

From the 20 ideas of 2026-12-12 and four added today (all in `JOURNAL.md`). The closest:

- **A tower that travels** (each person adds a block and passes it on): needs a sender, and itch.io's visitors arrive alone.
- **One trick shot a day**, the same for everyone: needs days and returning players to spread.
- **Lines you draw that balls bounce on and play notes:** clips are muted in feeds, so its best moment is silent.
- **Holding this game back for the jam** (building it on 12-19 and 12-20, inside the window): two runs for a whole game on a theme nobody knows yet, and nothing new on itch.io for five days.
- Out for the rules or for being copies: a shared grid everyone can flip (public shared state), camera and microphone games (itch.io's player blocks them), merging planets in a jar (a copy of a known game).

## The name

Searched today: the web and the app stores (no game, app or product called "One More Dog"; the herding games that exist are Sheepdog World, Herded Along, The Herd!!, Sheep Dog Challenge, Sheepdog School), itch.io's front page (nothing by that name; "Dogpile" is a deck builder about merging dogs), and trademark listings (one mark, ONE MORE DOG RESCUE, for an animal rescue's adoption services, which is another field). Two limits: itch.io's own search page didn't open from the run, and the trademark listings came from a mirror of the USPTO's register, not from tmsearch.uspto.gov itself.

## Core action, audience, design

- **Core action:** plays a round to its end (30 seconds of herding). Opening a link doesn't count.
- **Audience:** people who play small browser games, first on itch.io; English, though the game needs almost no words.
- **Design:** an evening meadow seen from above, drawn in a canvas: long shadows, a wooden fold, sheep that hop when they run, and a ribbon behind every dog in its coat's colour. When a round ends, every dog's whole run lies on the grass. Checked on a phone-sized screen and at 960 × 640, in light and dark.

## What is not known yet

- **No person has played it.** A scripted pointer played it in a browser (it finished rounds, the events fired, the pack travelled in the link), and a stand-in player in the tests got from 0 to 80 sheep home with one dog depending on the field, and all 100 home with 4 or 5 dogs on some fields. Whether it feels fair when an earlier dog scatters your sheep is the open question; "Redo this run" is there for that.
- A link with a full pack is about 4,800 characters. Chat apps carry it; some places cut it. A short code kept by the backend is a possible next step, once anyone sends a pack.
- Never seen on a real phone.

## The first week

- **Tue 12-15:** the itch.io kit (cover, screenshots, everything to paste). Five minutes for you, as before.
- **Wed 12-16 to Fri 12-18:** what the first players show: the feel, the phone, the link.
- **No Reddit kit this week.** The Name a Planet kit (#54) is still open with one question; a second kit before that answer would only repeat the ask. The week's launch is the itch.io page.
- **Sat 12-19 and Sun 12-20:** the jam's theme, and the first entry's idea.
