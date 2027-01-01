# The quality bar

Idan, 2026-12-23: "increase the app quality". This is the bar every app passes before it goes in the store, and the score of the ones already there. It's yours to keep current: the bar only goes up. The rules in `MISSION.md` come first, and "the bar: amazing, never mediocre" and "Cutting-edge design" in `CLAUDE.md` still hold; this says how to tell.

Why it exists: on 2026-12-23 two games were played at a real phone's size for the first time to the end of a round. In both, the result and the button to go on were below the screen, four weeks of careful unit tests notwithstanding. And 23 of the week's 57 page views were on phones.

## Before you build

The research, the plan and the design come first, in `briefs/<app-name>.md`, as `PREPRODUCTION.md` says (Idan, 2026-12-23: "deeper and more professional"). Most of the checks below are won or lost there: check 1 is the first 60 seconds of the brief, check 3 is its drawn screens, check 6 is the second person, check 8 is the teardowns.

## The bar

An app launches only when all eight pass. If one fails on launch day, the launch moves: there are two weeks. Write each verdict with its evidence in the journal.

1. **Alive before you touch it.** The first screen moves and shows what to do without words: a demo, a hand, a creature that looks at you. No menu, no title page, nothing to read first.
2. **A first win for a beginner.** Someone who only does what the hint says reaches the first goal in the first round. Measure it with a stand-in that plays badly, on the real page, not only in the rules' tests.
3. **The whole loop on one phone screen.** Start, play, result and the way on, with no scrolling, at 390 × 664 and 360 × 640. `node scripts/frames.mjs <app> <out> --stage <selector> --needs <selector> --play scripts/acts/<app>.mjs` plays a round in all seven frames and fails when the result is off the screen. Every app has an act. For a game drawn on a 2D canvas add `--2d`: without it the runner's headless Chrome draws the canvas through a slow emulated graphics card, and the clock runs out before the act is done (2026-12-24). Several apps or language pages go in one run, comma-separated: `fuzz-cut,fuzz-cut/de`.
4. **The result is the best-looking moment.** It moves, it sounds, it shows where you did well and where you missed, and a screenshot of it makes someone else want a go.
5. **One more round, and one more day.** The next round is one press away and a little harder or different, and something is new tomorrow, and the page says so.
6. **Better with a second person.** The link gives the person who opens it something to do within five seconds: beat it, finish it, add to it, play it together. A link that only shows something doesn't pass.
7. **It feels good in the hand.** It answers within a frame, with sound and motion; it runs smoothly on a mid-range phone; reduced motion, keyboard and mute work. It pauses and goes quiet when the player looks away, and a click gives it the keyboard inside another site's frame (since 2026-12-25; `scripts/portal-build.mjs` checks both).
8. **It stands next to its rivals.** Put a picture of it beside the best three from its brief's teardowns. If a stranger would click one of theirs first, it isn't ready.

**Once 30 people have opened an app in a week,** also judge what they do, by the floor the big portal Poki sets for its games: 65% of those who open it start playing, and an average play lasts 3 minutes or more ([its testing guide](https://developers.poki.com/guide/how-testing-works), read through a search on 2026-12-23). Under that, fix the app before sending it more people.

## The weekly play-through

Once a week, in a reach run's spare time or as one run of week 2, play every active app from its link as a stranger on a phone would: the frames with `--play`, then look at the pictures one by one. Fix the single worst weakness you find, in whichever app has the most visitors, and update the table. One a week, not more: this is not a way back to polishing instead of reach.

## The score today (2026-12-25)

✓ passes · ✗ fails · ? not checked

| | Fuzz Cut | One More Dog | Name a Planet | Pass the Card |
|---|---|---|---|---|
| 1 Alive before you touch it | ✓ the creature breathes and watches; no demo of a cut yet | ✓ a dog herds the field until you touch it (since 12-23) | ✓ | ✗ on a phone the first screen is a headline and half a card |
| 2 A first win | ✓ a rough circle gets 70% | ✓ the first goal is 10 since 12-23; the hinted sweep gets 13 to 18 | ✓ any word works | ? |
| 3 One phone screen | ✓ since 12-23, in all six languages since 12-24 | ✓ since 12-23 | ✓ | ✗ the form is below the first screen |
| 4 The result | ✓ the mirror draws the card's shape over the cut, and a happy customer hops (since 12-23) | ✗ a panel of text; no celebration when the flock comes home | ✓ | ✓ |
| 5 One more round, one more day | ✓ five new customers a day | ✗ nothing is new tomorrow | ✗ nothing is new tomorrow | not that kind of app |
| 6 A second person | ✓ the same five and scores to beat | ✓ a pack to add a dog to | ✓ a rarity to beat | ✓ |
| 7 In the hand | ? never on a real phone; each cut costs half as much since 12-24 (the coat is drawn once, then only masked); pauses and takes the keys in a frame since 12-25 | ✗ takes the keys in a frame since 12-25, but doesn't pause; never on a real phone | ? never on a real phone | ? |
| 8 Beside its rivals | ? | ? | ? | ✗ |

The worst weakness to fix next: One More Dog's result (4), a flock of the day (5), and a pause (7).

### Made You a Latte (launched 2026-12-31; the first app judged against the bar before it went in)

| Check | Verdict, and what it rests on |
|---|---|
| 1 Alive before you touch it | ✓ the page pours its own tulip under a ghost finger, steam drifts; no button stands before the cup |
| 2 A first win | ✓ two clumsy pours a thumb apart and a wobbly pull read as stacked hearts on the real page (the act, seven frames); the clumsier stand-in 5 of 5 in build 1. A random hand still makes nothing |
| 3 One phone screen | ✓ `frames.mjs --play --2d`: the maker ok in seven frames, the friend ok in five; the note field in use shrinks the cup |
| 4 The result | ✓ the note's reveal: light on the table, the cup rocks level, letters one by one, three notes. No "where you missed", on purpose: a gift has none |
| 5 One more round, one more day | ✓ narrowly: Pour another and Pour one back are one press; tomorrow's cup is named, and it is only a colour |
| 6 A second person | ✓ the friend watches the cup poured within 3 s, sips, reads, pours one back |
| 7 In the hand | ? never on a real phone, and its sound was never heard (asked of Idan in the kit). ✓ for what a run sees: 60 frames a second on a processor slowed four times (build 1), pause, mute, reduced motion, keys, focus on a press |
| 8 Beside its rivals | ✓ narrowly: latteart.app's cup is more real; ours shows a tulip and moves before a touch, and someone drinks it |

In five more languages since 2027-01-01: the maker and the friend were played on the built site in Japanese (390 × 664), German (360 × 640) and Spanish, with nothing off the screen or wider than it, and a cup keeps its sender's language. Check 7 has one more "?": nobody who speaks those languages has read them, and the Japanese page was seen only as boxes (the runner has no Japanese font).
