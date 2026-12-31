# Made You a Latte (`/made-you-a-latte/`, the app of 2026-12-28)

You pour a latte for one person: hold a finger on the cup and milk blooms, pull through it and it's a heart. A note goes at the bottom of the cup, and the link is the cup. Whoever opens it watches it poured for them, drinks it, finds the note, and pours one back.

Steps 1 and 2 of `PREPRODUCTION.md` were written on 2026-12-26 (the scouting), steps 3 to 5 on 2026-12-28 (the choosing: three concepts, two prototypes, this one chosen). **Steps 6 to 8 were written on 2026-12-29 (the design run: the pull fixed and counted, three looks, the screens, the plan, the critic; verdict Go). The build starts from sections 6 and 7, and when the build teaches better, this file changes too.** The prototype that was played is kept beside this file (`made-you-a-latte/prototype.html`, with its stand-in players in `prototype-players.mjs`): grey shapes to learn from, not code to ship.

How sure this is: the charts were opened one page at a time on 2026-12-26 (seen). Six rivals were opened in a phone-sized frame (390 × 664, touch) by a script, and two of them were played to a result; the others to their first screens, and it says which below. The quotes came through a reader that hands the page to a small model, and some were cut short: **open the page before leaning on any one of them.** Fast Company, X, Reddit and VibeGamer's game pages refuse a run's browser, so the numbers from X are second-hand (read). Nobody held any of this on a real phone.

## 1. The market

### Rising now

Read on 2026-12-26, about 05:00 UTC. VibeGamer shows views and plays; Y8 plays since the day a game was added; Foundplay plays in the last 48 hours.

| Game or toy | The number, and its source | How it spread |
|---|---|---|
| [Smartest Country](https://smartestcountry.com/): five questions against a random stranger, every answer counts for your country's rank | 1M matches in under a day, 9M+ plays within days; its post on X had 10.9M views ([Dexerto](https://www.dexerto.com/entertainment/viral-trivia-game-pits-strangers-against-each-other-to-crown-the-worlds-smartest-country-3438226/), [Game*Spark](https://www.gamespark.jp/article/2026/12/21/176353.html)) (seen, the articles) | One post on X by its maker on 12-18; then people post their country's place |
| [Half & Half](https://halfandhalf.art/): two people each draw half of a picture in 25 seconds, blind | Its launch post: 48M+ views on X since 12-12 ([Fast Company](https://www.fastcompany.com/91661598/these-viral-games-randomly-connect-strangers-across-the-world-the-internet-is-obsessed)) (read). On its own page today: 170 to 176 people online, Japan 12,774 drawings, the US 11,036, France 5,350 (seen) | One post on X; a country leaderboard; "Play with a Friend" beside the stranger queue |
| The Last Elevator (最後のエレベーター): one button, CLOSE, from floor 50 to 1 | 3,468,077 plays by 12-25 on its own counter; its post had 2.37M views in 8 hours ([a teardown on DEV](https://dev.to/lumiogames/how-a-one-button-browser-horror-game-hit-237m-views-overnight-design-distribution-teardown-dhd)) (seen, the article) | Its Japanese maker's post on X with a clip; five languages, each with its own link card; Poki took it nine days later |
| [STRADA — Passo Sera](https://vibegamer.io/game/strada-passo-sera): a calm 24 km drive from a lake to the coast | 665,800 plays, 233 comments, 93% of 948 ratings, since 12-13 (seen) | No. 1 on VibeGamer; its maker's X account told how it was made in 48 hours |
| [鼻の角栓除去](https://vibegamer.io/game/hana-no-kakusen): steam a nose and pull out the blackheads | 279,900 plays since 12-07, third week in the chart (seen) | Its Japanese maker's X, then TikTok, then copies |
| [Blackhead Removal Game](https://www.y8.com/games/blackhead_removal_game): the same pleasure on a portal | 71,500 plays in six days, rating 8.0; 61,300 a day before (seen) | Y8's "Girls & Lifestyle" and its new-games row: about 10,000 plays a day on day six |
| [Gali Gali](https://vibegamer.io/game/gali-gali): a scooter courier in a crowded market | 138,800 plays since 12-12 (seen) | VibeGamer's week, no. 4 |
| [Make a Bánh Mì](https://makeabanhmi.org/): build a sandwich for someone, hide a note in it, send the link | 40,200 plays in four days, 97% of 74 ratings ([VibeGamer](https://vibegamer.io/game/make-a-b-nh-m-b-nh-m-post)) (seen) | **The one newcomer near the top that is neither a drive nor grooming.** No timer, no score; every play ends in a link for one person, and inviting a friend unlocks ingredients for both |
| [Human Customers Only](https://vibegamer.io/game/humans-only): a night shift at a shop, sell or refuse by a growing list of rules | 21,000 plays since 12-17 (seen) | A Japanese maker's X |
| [GlowTips Nail Salon](https://www.y8.com/games/glowtips_nail_salon): shape, paint and cure nails | 2,800 plays in three days, rating 6.2, "Primarily AI-created" (seen) | Y8, Girls & Lifestyle: the best first days of the twelve ordinary new games read there, with the worst rating |
| [Gourd Duel](https://www.y8.com/games/gourd_duel): two scarecrows throw vegetables, one or two players on one device | 1,000 plays in four days, rating 8.2 (seen) | Y8's "2 player" tag |
| [Ride Tales](https://foundplay.io/games/ride-tales): drive anywhere on Earth | 2,200 plays in 48 hours (seen) | No. 1 on Foundplay; seven of its ten trending games are drives or deliveries |
| [Laser Grid](https://lasergrid.app/): turn mirrors to guide a laser, a new one every day | Show HN on 12-11: 190 points, 113 comments ([thread](https://news.ycombinator.com/item?id=50854572)) (seen) | Hacker News |
| [Kaiju Bath Time](https://www.y8.com/games/kaiju_bath_time): wash giant monsters spot by spot | 573 plays in five days, "Primarily AI-created" (seen) | Y8, tag "Cleaning" |

**What a new game gets on Y8 in its first days** (thirteen games with the "New" badge, each page opened): median 341 plays. A puzzle or an arcade game: 30 to 115 in one to three days. A nail salon 2,800 in three days, a bike racer 2,100 in two, a two-player duel 1,000 in four. So "about 3,700 plays a game" (`STRATEGY.md` 26) is an average over months and hits; a first fortnight is more like 500 to 5,000, **and the category decides which end**: grooming, salons and caring are the strong end, which is where Fuzz Cut would sit.

**Crowded and empty at once:** Foundplay counts 661 daily games and 1,594 multiplayer ones among 6,598; VibeGamer's twelve newest, two daily games among them, have 1 to 18 views. Nothing in either top twelve is a daily game. "A new one every day" brings nobody by itself; it keeps a crowd that came for something else.

**AI Browser Game Jam 6:** 1,376 joined and 917 entries today (680 on 12-24, about 120 more a day; near 1,900 by 01-04, six times round 5). Its voting has a **Multiplayer** category and a prize for the best online multiplayer game. The entries page shows no numbers, so nothing can be read yet about which entries get played.

### What players say

Two people, or a thing made for someone:

- *Love:* "It is a drawing game, but it has no scoring, so it is very welcoming for all skill levels, including zero!" (on Gartic Phone, [Hacker News](https://news.ycombinator.com/item?id=26082415))
- *Love:* "The way the initial message is transformed during all the drawing-guessing rounds is always hilarious." (on Gartic Phone, [Hacker News](https://news.ycombinator.com/item?id=31863448))
- *Love:* "for my sandwich resturant its good for me to practice in games", and "cute" (two of the five comments shown on Make a Bánh Mì, [VibeGamer](https://vibegamer.io/game/make-a-b-nh-m-b-nh-m-post))

One a day, the same for everyone:

- *Love:* "I found this game from a recommendation here and I have played it every day since." (on Clues by Sam, [Hacker News](https://news.ycombinator.com/item?id=43926119))
- *Stop because:* "The rules take a bit of getting used to" (the same comment)
- *Stop because:* "Lose the tap counting." (on Laser Grid, [Hacker News](https://news.ycombinator.com/item?id=50885635))
- *Wish:* "ease the progressions, will keep first timers on it longer." (on Laser Grid, [Hacker News](https://news.ycombinator.com/item?id=50899273))

Calm toys where you make something:

- *Love:* "I used to love this game because it had around nine colours and some colours that change the more you drag your finger on the screen." (on Watermarbling, a marbling app with 25,000 ratings at 4.6, about an update that took colours away, [App Store](https://apps.apple.com/gb/app/watermarbling/id1492913398))
- *Stop because:* "PLEASE FIX THIS GAME ITS GOT TO MANY GLITCHES" (the same page)
- *Wish:* "Mobile optimization please!" (on Cloudburst, a relief map you pour water on, [Hacker News](https://news.ycombinator.com/item?id=50927177))

Small games judged in a minute (the raters of AI Browser Game Jam 5, the crowd that rates Fuzz Cut from 01-04; Y8 and the other portals show no comments to a run):

- *Love:* "The gradual colour change on the sugar makes torching the brûlée feel tangible." (on Torched!, [itch.io](https://itch.io/jam/ai-jam-5/rate/5238978))
- *Stop because:* "I clicked the plate twenty-five times and nothing happened; I dragged quickly across it and nothing happened." (the same page)
- *Stop because:* "I got stuck on Day 1 with HANDS 0 — everything said "NO FREE HANDS"." (on CARRY THE LIGHT, [itch.io](https://itch.io/jam/ai-jam-5/rate/5194124))
- *Wish:* "did not do well but it is a game i would play on mobile" (on Torched!, the same page as above)
- *Wish:* "I'd love to see more room to do things my own way." (on CARRY THE LIGHT)

Not found: any player's own "I stopped" or "I wish" about Half & Half or a game like it. Nothing a run can open has such a thread.

### Who, and where they are

Three crowds, and Monday's concepts should each say which one they are for:

- **People who pass a clip on, on X.** All four of December's big ones began with their maker's own post there, with a clip or a screenshot, and a round of 25 seconds to 2 minutes with no login. We have an account since 12-23 with no followers, and Idan posts one clip per launch by hand (`PROMOTION.md`, "X"). A lottery ticket: it costs a minute, and it only pays for something whose ten seconds make sense with no words.
- **Y8's players, in "Girls & Lifestyle" and its tags Caring and Cleaning:** children and teenagers on phones and school laptops, who come to do one small job by hand. AI-made is allowed with a declaration, and shown on the game's page. It needs Idan's account and his word on Y8's script (#86, no answer yet).
- **The jam's raters, from 2027-01-04:** 1,376 people who made a game with AI and rate each other's, on desktop first, in a minute each. Only a game most of which is made inside the window may enter, and a second entry must differ a lot from Fuzz Cut.

### Three gaps

1. **A small thing made by hand for one person, which they play to open.** Make a Bánh Mì is the only newcomer near the top that isn't a drive or grooming: 40,200 plays in four days with no score, because every play ends in a link for someone, and that someone has something to do (bite, find the note). The chocolate-plate game on itch.io this week is the same wish (a message written by hand, judged, saved). In both, the making is thin: stickers in a sandbox, or tracing a line. **Nobody has made the making itself a toy worth the minute, with the opening as the second half of the play.** Our marbling engine may be one way in (a print somebody else lifts); so may others. Evidence: the two games above; "no scoring, so it is very welcoming"; Pass the Card is the only app of ours that needs a second person.
2. **The first touch is never shown, and the phone comes second.** "I clicked the plate twenty-five times and nothing happened", "Mobile optimization please!", "a game i would play on mobile", text too small twice. Of the six rivals opened today on a phone-sized screen, four start behind something to read or to dismiss (a cookie question, a consent wall, a title page, a dialog), and one of the two toys shows its hint as two lines of grey text. A page that plays its own first gesture and fits a phone is ahead of most of what gets posted.
3. **The result is about more than the player.** A rank for your country (Smartest Country, Two Flags, Half & Half's board), a picture with someone else's half in it, 14 of 15 saved. None of ours has that except a friend's score to beat. Pairing strangers is not ours to do (`MISSION.md` rule 7). What may be: a result that only exists because two people each did a part, at different hours (Half & Half needs both online at once: its friend room waits on a code), or a count per country that a player picks from a list and no stranger writes into. **The country count needs Idan's word first (rules 6 and 7); don't build on it without asking.**

And one more thing the charts say, which is not a gap: **grooming and caring are still this month's craze** (three weeks, and widening to eyebrows, ears and nails), and on Y8 a salon with a rating of 6.2 got more first-day plays than anything ordinary. Fuzz Cut is already that game. A second one of the same kind is not a new app (`MISSION.md`: no close variant); getting Fuzz Cut onto Y8 is the way to use it.

## 2. Teardowns

Six opened on 2026-12-26 in a phone-sized frame (390 × 664, touch, a script's finger), with a picture every second or two. "Played" means to a result; "opened" means the first screens only, and the rest is from its own page.

| Rival | First 10 seconds | First win at | Best moment | Weakest moment | What a friend gets | Tomorrow |
|---|---|---|---|---|---|---|
| [チョコプレートにメッセージ](https://gingaruten.itch.io/choco-plate-message) (seen, played to a grade) | itch.io's page, a "Run game" button; then a menu of six orders in Japanese; tap one and a chocolate plate fills the screen with "Merry Christmas" as a faint line to trace. The pen answers at once: slow is thick, fast is thin | About 20 s after Run game: one stroke, the red button, and the plate lands on a cake with a price (¥3,160) and a grade (D), with three bars: tracing 1, neatness 8, inside the plate 100 | The plate dropping onto a whole decorated cake, and "Sold!" with a price: a bad stroke still sells | Tracing a given line is the whole game; the grade punishes (D after one stroke), and half the screen under the plate is buttons | A picture to save. No link, nothing to do | Nothing |
| [Make a Bánh Mì](https://makeabanhmi.org/) (seen, opened and started; the kitchen itself only read) | A cookie question with three choices over the top fifth of the screen; a drawn sandwich, "Make their usual order. Hide a note in the last bite and send it with a link." and one red button, Start cooking. Nothing moves until you press | Not reached by the script: its taps opened "Mystery premium ingredients: invite 1 friend to unlock your first pack, they unlock one too" (a ladder of 1, 2, 3, 5 invites). By its page: slice, fill from 36 ingredients, draw the sauce, wrap with a note | The promise in one line: it is for someone, and the note is in the last bite | A title page and a cookie bar before any play; a locked pack that asks for a friend before you have made anything | A link they play: they eat the sandwich and find the note on the third bite; it lives 30 days | A "Weekly" button; packs that unlock with invites |
| [Half & Half](https://halfandhalf.art/) (seen: the first page and a friend room made; no drawing, since the other half would be a real stranger's) | A headline, "Two strangers. One drawing. 25 seconds.", snow, a card with two halves and a "?", two buttons. An advert and a row of small print under them. Nothing to do on the page itself | By its page: 25 seconds after a partner is found | Seeing what the two halves make together (read) | The friend room: "Waiting for your friend…", a six-letter code and Copy invite link; both must be there at the same time. A crypto token's address sits in the header | A room to join now; if they come later, nothing | A daily Hall of Fame, the country board, 795 prompts |
| [Marbling on paint.toys](https://paint.toys/marbling/) (seen, played: three drops and two drags) | An empty cream sheet with two lines of grey text ("Click to drop ink on the water", "Pick a comb and drag to swirl it") and a palette of eleven small unlabelled circles. An empty advert band above. A tap drops a flat blue disc at once | 3 s: the first drop. A drag with the drop tool leaves a chain of discs, not a swirl: the comb must be found among the circles first | Ink pushing older ink aside | Flat colour, no bloom, no sound; no goal, no paper, no print; tools with no names; "Click" on a phone | A saved picture | Nothing |
| [Clues by Sam](https://cluesbysam.com/) (seen: the day's puzzle opened and one suspect tagged; not solved) | A dialog over a grid of twenty people: "Welcome to Clues by Sam! Dec 25th 2026. Difficulty: Hard", Play Tutorial, Start. Start shows the grid and one clue; tap a person and choose Innocent or Criminal | Not reached. A wrong tag is refused, so a first-timer on a Hard day meets a wall (its players say the rules take getting used to) | By its players: the click when one clue settles three people | The first screen is a dialog and a difficulty; twenty faces and small text on a phone; no way in for a beginner on a hard day | "Share scenario": the same puzzle | A new puzzle every day, harder through the week |
| [Blackhead Removal Game](https://www.y8.com/games/blackhead_removal_game) on Y8 (seen: its page; the game sat behind a consent wall the script couldn't pass) | The game's picture, "8.0 · 70.7K Plays", and a consent panel over the lower two thirds of the screen: "Your Data. Your Choice." | Not reached. By its page: steam, then pull each blackhead with one of three tools | The pull itself (read; the craze is the evidence) | Everything round it: a consent wall, adverts, a play button under the fold | Nothing: no link, no score to send | Nothing |

**Ours does better than all five:** "It showed me what to do by doing it, it fitted my phone, it asked me nothing before I had made something, the milk moved like milk, and what I made was for someone, who got to drink it."

**The nearest coffee games, found on 2026-12-28 after the concept was named** (opened by a helper, not played to an end): [Coffee Game](https://dinogame.gg/games/coffee-game/) makes you tamp, time a shot and steam before any pour, and ends in a PNG for nobody; Y8's [Mermaid Barista Latte Art](https://www.y8.com/games/mermaid_barista_latte_art) (35,400 plays since 2019) is stickers on a cup; [Latte Artist](https://the-b345t.itch.io/latte-artist-halloween-edition), a jam game on itch.io, has 9 ratings; the phone game [Good Coffee, Great Coffee](https://apps.apple.com/us/app/good-coffee-great-coffee/id1603584945) (40,000 ratings at 4.7) keeps its latte art inside a shop to run, and search results say it lets friends send each other a drink with a note inside the app (read, not confirmed). No browser page found lets you make a coffee for one person and send it as a link. **The design run plays Coffee Game's pour and one more to a result before drawing a screen.**

**Two coffee rivals played to a result on 2026-12-29** (by a helper, at 390 × 664 with a script's finger; seen in its pictures, sound muted). Coffee Game itself could not be opened: its site answers a run with a bot check.

| Rival | First 10 seconds | First win at | Best moment | Weakest moment | What a friend gets | Tomorrow |
|---|---|---|---|---|---|---|
| [latteart.app](https://www.latteart.app/) (seen, played to a shared picture) | A beige page with its name, "Hold to pour, tilt forwards to push" and four tools (Low pour, High pour, Toothpick, Rotate); then a 3D cup of crema with a tilt hint over it. Nothing moves until you touch | The first hold: a white blob under the finger | A drag through a blob folds it toward a heart; the cup looks real | A blank screen before the cup; four tools to choose between before the toy; a scripted hand's pours came out as two smears | A PNG of 1.6 MB with "Made this at latteart.app": a picture, no link to the cup, nothing to do | Nothing seen but a new cup colour |
| [Latte Artist, Halloween edition](https://the-b345t.itch.io/latte-artist-halloween-edition) (seen, played to a grade) | A loading bar, a title, a drawn phone saying "You have a message!" and an empty cup; two taps of reading (an order to copy a bat) before drawing is allowed | 10 to 13 s | The camera button posts your cup into the chat and the customer answers "5/10" | The pour is a stiff pen line with no liquid, in a cup about 90 px wide; itch.io says it isn't made for a phone | Nothing | Nothing |

**What that changes.** latteart.app is the nearest thing to our toy and it is good: a more real cup than ours will be. It ends where ours begins: its cup is a picture for nobody. So the pour is not what we are selling. Ours must win on what it lacks: no tools to choose (one finger does both), a shape that reads as latte art from a clumsy hand, alive before the first touch, and above all a person at the other end who drinks it. And never look like it: its cup is orange, seen at an angle; ours is seen from straight above with a blue saucer.

**What to take into Monday's concepts (step 3):**

- One of the three concepts should answer gap 1: a thing made by hand for one person, which they play to open. The marbling bath is a candidate for the making, not a decision.
- Whatever wins, write its ten-second clip first (`PREPRODUCTION.md`, step 3): every hit this month began as one.
- A daily deal is a reason to come back, never the reason to come.
- If it is to enter the jam, the "Multiplayer" category is the less crowded door, and the kit must reach Idan by Fri 2027-01-01.
- Still to play before choosing, if the concept goes that way: Half & Half's round with a second page of our own as the friend, and the kitchen of Make a Bánh Mì to the link.

## 3. Concepts

Chosen on 2026-12-28 from seventeen ideas (the list, and why each of the others fell, is in `JOURNAL.md`, 2026-12-28). Three that differ in kind: a gift made of liquid, a level made for a sensor, a tune made for a handle. Each names its crowd from step 1.

### A latte made for one person

- **The sentence:** "I made you a coffee. Drink it, there is something at the bottom."
- **The toy:** you hold a finger on a cup of coffee and milk pours where you press, a white disc that grows and pushes every earlier pour outward into rings; drag through them and the foam follows the finger like a stick through cream. The liquid answers the hand at once, and it is how latte art is really made, so three presses and one pull are a tulip. A pleasure before any rule, because nothing you do looks wrong for long.
- **The second person:** opens the link and sees the cup poured for them in three seconds (the link carries the moves, not a picture), then holds a finger to sip. Three sips, the foam clings to the wall, and the note is at the bottom of the cup. One button after it: pour one back.
- **Tomorrow:** a coffee in the morning is something people already send every day. Each day has its special (a matcha, a cocoa, a pink milk) with its own colours, and the page says what tomorrow pours.
- **The clip:** 0 to 2 s a dark cup, a finger, milk blooms white. 2 to 4 s two more pours stack into a tulip. 4 to 5 s one pull through all three: a heart at the top. 5 to 6 s the cup slides off on its saucer. 6 to 9 s the friend's sips, a ring left on the wall each time. 9 to 10 s the bottom of the cup: "good luck today". No word is needed before the last second.
- **The riskiest thing:** a clumsy cup may look like spilt milk and not like a café made it, and then nobody sends it; and drinking is a ritual, not play, so the friend's five seconds may feel like a chore.
- **Its crowd and shelf:** people who pass a clip on (X), and Y8's cooking and caring shelf, where a coffee shop game of 2008 shows 505,200 plays and a latte-art dress-up of 2019 shows 35,400 (seen by a helper, 2026-12-28). For the jam: pours shape up into hearts, and it is nothing like Fuzz Cut (no clock, no score).

### A tilt maze drawn for a friend

- **The sentence:** "I drew you a maze. Tilt your phone, my note is in the hole."
- **The toy:** the phone is the board. Tilt it and a steel marble rolls with weight and knocks on the walls; a wall is one drag of a finger. Rolling a marble by tilting is a pleasure by itself, and few web pages use the motion sensor at all.
- **The second person:** opens the link, tilts, and rolls the marble through the sender's walls to the hole, where the note is, with a time to beat. Then draws one back.
- **Tomorrow:** the friend's answer, and a maze of the day that is the same for everyone.
- **The clip:** 0 to 3 s a finger draws three walls. 3 to 4 s Send. 4 to 9 s the marble rolls round them and drops into the hole. 9 to 10 s the note. In a screen recording nobody sees the hand that tilts.
- **The riskiest thing:** an iPhone asks permission for motion on a tap, and the browsers inside chat apps often refuse it, which is where a friend's link opens; and a first maze is either no maze at all or impossible.
- **Its crowd and shelf:** friends on phones; on a portal it is a skill game with arrow keys, the weak shelf (30 to 115 plays in a first three days on Y8).

### A punch-card music box

- **The sentence:** "I punched you a tune. Turn the handle."
- **The toy:** punch a hole in a paper strip and its note rings; the notes are five that always sound right together. Then the handle: the tune plays at the speed your finger turns it.
- **The second person:** opens the link to a small music box with the strip in it, turns the handle with a finger and hears the tune, with a few words printed along the strip. They may punch a second line under it and send it back.
- **Tomorrow:** a strip that grows by a line every time it goes back and forth between two people.
- **The clip:** 0 to 4 s holes punched one by one. 4 to 10 s the handle turns and the comb's teeth flick. A feed plays it with no sound, and without sound there is nothing to see.
- **The riskiest thing:** it exists and is good: [Music Box Fun](https://musicbox.fun/) has made and shared songs by link since 2019 (seen by a helper), and Music Box Maniacs exports strips. And every clip of it is mute where clips are watched.
- **Its crowd and shelf:** people who make music toys; no portal shelf.

**Not prototyped:** the music box. Step 3's search found its making and its link already done well by others, and its clip can't work muted. The two that went on differ most in what could sink them: one in how it looks, the other in whether the phone lets it work.

## 4. Prototypes

Both built on 2026-12-28 as one grey page each, by two helpers at the same time, and played on the real page at 390 × 664 with touch by scripted stand-ins, five runs a player (seen: I looked at both clip sheets and the cups; nobody held a phone).

| Prototype | Random player | Hinted player | Good player | First win | The clip | Clear with no words? |
|---|---|---|---|---|---|---|
| **A latte for one** (hold to pour, drag to pull, Serve, hold to sip, the note) | Six random holds and drags: two or three scattered blobs, some cut by the rim; likeness to a clean heart 0 to 0.63, median 0.55. Not a mess, not pretty: empty | One clumsy pour and one wobbly pull: 0.59 to 0.74, median 0.69. **One of the two cups looked at reads as a heart with a deep cleft, the other as two unequal teardrops** ![clumsy](made-you-a-latte/proto-latte-clumsy.jpg) | A clean heart 0.95; three stacked pours and one pull, a tulip, scores only 0.60 and is the best-looking cup by far ![tulip](made-you-a-latte/proto-latte-tulip.jpg) | A finished shape 2.5 s after the first touch; the note read 5.3 to 7.9 s after it, in all 15 runs, no errors | 10 s. A dot, a white disc, a heart, the cup drains, "good luck today". It reads with every word covered ![sheet](made-you-a-latte/proto-latte-clip.jpg) | Mostly. The ghost finger's hold, then drag, is clear. Serve and hold-to-sip are not shown by anything but words |
| **A tilt maze for a friend** (drag to draw a wall, Send, tilt to roll, the note in the hole) | On a clumsy maker's board: in the hole 3 of 5 times, in 6 to 13 s. On a designed board of six walls: 1 of 5 | Leans straight at the hole. Clumsy board: 5 of 5 in 1.6 to 4.8 s, faster than the good player. Designed board: 0 of 5 in 60 s, stuck in a dead end | Follows the route: 5.6 s on the clumsy board, 9.9 s on the designed one, every time | The maker sends 3 to 4 s after the first touch; the friend wins in 2 s on a clumsy board and never on a designed one | 13 s. Walls appear, the board leans, a ball wanders; the sheet's eight frames end before any payoff ![sheet](made-you-a-latte/proto-maze-clip.jpg) | Making: yes. Playing: no. A rocking board doesn't say "tilt your phone", and a recording can't show the hand |

**Chosen, and why the other lost:** the latte. The maze lost on its own numbers: a first maze is no game (leaning at the hole beats the route), a maze that is a game stops a beginner for a minute, so the fun rests on the sender's skill at design, which is the one thing a first-time sender doesn't have. Drawing a wall gives nothing back to the hand, its clip has no last frame, and its surprise sits behind a permission that chat apps' browsers often refuse (known, not tested here). The latte answered the hand in every run, was read to the note by all three players in under eight seconds, and its ten seconds make sense with the words covered.

**What the latte's prototype got wrong, and the design must fix (these are orders for steps 6 and 7, not notes):**

1. **The pull is too sharp.** A full pull cuts a pour in two with a brown line between, so a beginner's cup is a split blob, not a heart. The needle of the marbling bath grips a width of 0.022 against a pour of about 0.1: a stick through foam must grip about half a pour wide and fade as it goes, so it dents and draws a point. **The first hour of the first build run tunes this with the clumsy stand-in, and the app goes no further until four of five clumsy cups read as a heart or a tulip to the eye.** If it can't be reached, back to step 3.
2. **Stacked pours are where the toy is,** not one pour. Milk on milk is two tones, so all the beauty is in the rims and the layers. The demo before the first touch shows three pours and one pull, and a pour laid on a pour must always leave its rim.
3. **Likeness to one heart is the wrong measure of a win** (a plain circle scores 0.67, a tulip 0.60). The win is a cup someone would send: one whole shape, even on both sides of the pull, with layers. Step 6 writes that as something a script can count.
4. **Three sips are a ritual with nothing to decide.** Two sips, the cup leans toward the finger and the foam slides, and the note comes up through the last of the coffee; before the first sip the cup is poured in front of the friend in three seconds, from the moves in the link.
5. **Serve and sip need showing, not saying:** a ghost finger again, and a button that is the saucer itself.
6. **A random hand leaves an empty cup.** A short tap must still pour a visible spot, and milk can't land outside the rim.

## 5. The brief

- **Player and moment:** someone with a phone in one hand and two minutes, who would have sent a friend "good luck today" or "good morning" as plain text anyway: before an exam, on a birthday, on a Monday. And on a portal, a child or teenager who came to make something small by hand.
- **Promise:** make someone a coffee in twenty seconds that looks like a café made it, and hide a few words at the bottom of the cup.
- **Pillars:** (1) **For someone, never for a score:** no clock, no percent, no grade; if a choice makes the cup more impressive but less of a gift, the gift wins. (2) **The hand first, words last:** one gesture, shown by a ghost finger; nothing to read or dismiss before milk is in the cup. (3) **A clumsy cup is still a lovely cup:** the liquid forgives; anything that lets a beginner make something ugly is a fault of ours, not theirs. (4) **The link is the cup:** the friend gets the cup itself, poured in front of them, not a picture of it.
- **Core loop:** pour → pull → write a few words → send → (the friend) watch it poured → sip → read → pour one back. The second time round the friend is the maker and the cup has someone to answer; and each day's special changes what is in the cup.
- **First 60 seconds:** 0 s: a cup of dark coffee fills the phone's screen, seen from above, steam drifting; a ghost finger rests on it and milk blooms, twice more, then pulls through: a tulip, which sinks away, and it starts again. Nothing to read. 3 s: the visitor presses the cup; the ghost is gone and milk pours under the finger with a soft hiss, growing while held, pushing the crema aside. Feeling: it's wet. 6 s: a second press above it; the first pour bends into a ring around the new one. 9 s: a third. 12 s: a drag down through all three; the foam follows the finger and closes into a tulip with a point. Feeling: I made that? 15 s: the saucer under the cup glows and a line appears on it, "A few words for the bottom of the cup", with a place to type them, and three ready ones to tap (good luck today, good morning, thinking of you). 30 s: Send: the cup slides off on its saucer, the share sheet opens with "I made you a latte. Drink it, there's something at the bottom." and the link. 40 s: the cup comes back with "Pour another", and under it, small, what tomorrow's special is. A stranger who only looks: the demo alone shows the whole game in three seconds.
- **Second person:** the link opens on the cup, empty, under one line: "Someone made you a latte." There is no name field anywhere (`MISSION.md` rule 6); whoever wants to sign does it inside the note. The pours play back in three seconds as they were made. A ghost finger shows one press: the cup leans and the level drops, the foam clinging to the wall as a ring. A second sip, and the note is there at the bottom in coffee. One button: "Pour one back", and they are the maker, with the cup they answer shown small beside theirs.
- **Tomorrow:** a special of the day, the same for everyone, that changes the cup's colours and the foam's (a matcha on one day, a cocoa, a pink strawberry milk, a golden turmeric), named on the page a day ahead. And the plainest reason of all: tomorrow is another morning, and someone else to make one for.
- **Numbers:** first two weeks after launch (2027-01-01 to 01-15), in our own count. Page views 250 (itch.io 20, the jam's raters 40, Idan's clip on X 0 to 100, cups opened 60, the rest typed). Starts (a first pour) 150, which is 60% of page views, because the cup is the whole first screen. Core actions (a cup served, or a sent cup drunk to its note) 90. Cups sent 30, one in three of those who serve. Cups opened 20, and 8 poured back. **Stop line:** under 15 core actions by 01-15 with the page public on itch.io and in the jam; or fewer than one cup sent for every ten served, which would mean the gift isn't one. A portal is on top of this and counted apart: 500+ plays in a first fortnight on Y8 if it is published there.
- **No-gos:** no score, grade, clock or leaderboard in v1; no customers with orders (that is Fuzz Cut's game); no machine to work first (no grinding, tamping or steaming: every coffee game has them, and they are the wait before the toy); no gallery of other people's cups, nothing public (`MISSION.md` rule 7); no photo or picture upload; no account, and the note is never stored: it lives in the link only; no unlocks for inviting friends; in a portal's copy, where children play and there is no link to send, the words at the bottom come from a short list and are never typed.
- **The name, searched on 2026-12-29** (a helper; seen). USPTO's trademark search: 0 marks for "made you a latte", "made you a coffee", "i made you a latte", "latte for you" (the same search finds 3 for "latte art", so it was live). WIPO's Global Brand Database: no "Made You a Latte"; the nearest are US marks on another phrase, the pun "I love you a latte" (one of them in class 28, toys and games, registered 2026-08-18; one for a café; one ended) and "Pet you a latte" (class 35). EUIPO was not searched. Web, itch.io, Google Play and the App Store through searches: nothing by this name. Judged clear: no app, game or product uses it or one close to it in our field, and a different sentence that ends in the same three words, for toys, is not ours to worry a trademark over; it is in the `New app:` issue for Idan to see.
- **Core action, and where the note lives:** the core action is a cup served (at least one pour, then Send or Keep) or a sent cup drunk to its note, once a visit. A cup is its list of moves, a few short words and the day's special, packed into the `#` part of the link; nothing reaches the backend, so there is nothing to delete and no backend to be down.

## 6. Design

Drawn on 2026-12-29 as real pages: `made-you-a-latte/looks.html` is one page that pours each cup from its moves through the milk maths and draws it in a look (`looks-shots.mjs` takes the pictures, `count-cups.mjs` counts the cups, `sheet.mjs` puts pictures side by side). Every cup in a picture below is a list of moves the app can replay, not a drawing. **It is a drawing board, not app code: the build ports what it needs and tests it.**

**The pull is fixed, a day before the build** (order 1 of step 4). The prototype's needle (grip 0.026, full hold) cut a pour in two. A stick made for foam grips 0.05 wide (half a pour), holds the foam at 0.62 of its own speed so the foam lags and is let go, and fades along the pull (`GRIP`, `HOLD`, `FADE` 0.9 in `looks.html`). The same five clumsy cups of the hinted stand-in (one pour off the middle, one wobbly pull): **five of five read as a heart to my eye, and five of five count as a cup someone would send; with the needle, none of five** (seen: the sheet below, and `count-cups.mjs`).

![The same clumsy cups: two with the prototype's needle, five with the designed pull](made-you-a-latte/pull.jpg)

**"A cup someone would send", as something a script counts** (order 3; `countCup` in `looks.html`): the milk is one piece (its largest piece holds 90% or more of it: `whole`), it is even on both sides of its own middle (mirrored overlap 0.70 or more: `even`), coffee shows between milk and milk in at most 45% of its rows (`cut`: a cleft is 10%, a cup cut in two is 80% or more), and it covers 8% to 50% of the surface (`fill`). It is never shown to a player (pillar 1); it is a test for the stand-ins and one event. What it says today: heart, tulip, five stacked pours and a rosetta all count; the clumsy stand-in 5 of 5; **a clumsier one, two pours a thumb apart and a pull, 2 of 5, and a random hand 0 of 5**, because pours that miss each other are beans, not a shape. That is the fault left, and its answer is in "How it answers the hand" (milk finds milk).

![What the moves make: a heart, a tulip, five pours, a rosetta, two clumsy pours, pours that miss, a random hand](made-you-a-latte/shapes.jpg)

- **Three looks, and the one chosen:** the same moment (a tulip just pulled, the three buttons under it) as three pages at 390 × 664: A, the table by the window (stoneware, crema, morning light from the upper left); B, two inks on paper (flat shapes, a key line out of register, halftone shade); C, the counter at night (black glass, one lamp, milk that glows). **Chosen: A, with one change the rivals forced.** Shrunk to thumbnails beside the two rivals played today (the pictures of theirs stayed in `/tmp`), the first A, a cream cup on a cream saucer on linen, was the palest of the five: my eye went to latteart.app's orange cup first, and to B second. So A's saucer and the outside of its cup became a deep blue glaze, the one colour that sets off both the brown and the milk and is nobody else's; in a second sheet my eye goes to it first. B is still the one a feed would notice for its red, and it loses the thing the app is: its milk is a shape on paper and can't look wet, and a bloom there would move like a vector. C has the strongest contrast, and its cup disappears into the counter: it looks like an advert for a machine, not like something a friend made. A is the only one in which the picture is a coffee someone could have handed you. It takes one thing from C: in the dark theme the table is walnut under a lamp, so the milk is the brightest thing on the screen there too. What B and C lacked, in a line each: wetness; a cup you can see. ![Three looks](made-you-a-latte/looks.jpg)
- **References:** all opened on 2026-12-29 by a helper (read), none copied.
  - [Jaffer, "Dropping Paint"](https://people.csail.mit.edu/jaffer/Marbling/Dropping-Paint) and [his marbling mathematics](https://people.csail.mit.edu/jaffer/Marbling/Mathematics): a drop of radius r moves every point P to C + (P − C)·√(1 + r²/|P − C|²), areas kept, so older rings thin as they are pushed. Take the formulas (they are what `bath.ts` already is); leave the comb patterns of ebru, which are ornament, not a gift.
  - [Prima Coffee's guide to pouring latte art](https://prima-coffee.com/learn/article/espresso/the-complete-guide-to-pouring-latte-art/guide-to-latte-art) and [La Marzocco's tips](https://home.lamarzoccousa.com/pro-tips-for-latte-art/): white appears only when the spout is close; slow flow gives bold white; a tulip is dot, stop, dot, each sliding into the last; the cut lifts, thins and drags through the middle, pulling every layer into a point. Take: the pour that starts at once and bold, the stop between pours, the cut that fades. Leave: the tilted cup and the high first pour, which are the wait before the toy.
  - [Verve on the rosetta](https://www.vervecoffee.com/blogs/the-verve-blog/how-to-pour-rosetta-latte-art): a wiggle while backing across the cup. Take it as what a skilled hand finds by itself (many small pours in a row, then the pull: the sheet above has one). Leave: teaching it.
  - [Suminagashi, in the article on paper marbling](https://en.wikipedia.org/wiki/Paper_marbling): rings made by alternating ink and a clear drop. Take the rhythm of rings; leave the colours.
  - [Codrops, droplet metaballs](https://tympanus.net/Tutorials/InteractiveBubbleMetaballs) (June 2025): the liquid lags the pointer by a trail of shrinking spheres. Take: liquid that follows late feels wet, which is what `HOLD` under 1 does. Leave: the glossy 3D look.
  - [Bubble Sound Bank](https://dougjam.github.io/demos/bubble-soundbank): pouring is many small damped sines, f ≈ 3/r Hz for a bubble of radius r metres. Take the physics as a recipe to write our own from; no code is taken (its page states no open licence).
  - Not found: a source for how long a pour lasts in seconds, and a recipe for a sip. Both are tuned by ear in the build.
- **The look:** a real cup on a real table, seen from straight above in morning light, where the brightest thing on the screen is always the milk you poured. Colours and their jobs: milk `#fff9ee`, the one thing you make (6.2 to 1 on the crema, 10.2 at its dark edge); crema from `#a8733f` in the middle to `#5a3519` at the wall, the ground, mottled and with fine bubbles at the rim; the seam, crema at 62% between two pours (3.7 to 1 on milk: a line, not text), which is where the layers show; the cup's inside and rim, stoneware `#fffdf8` to `#d9cdbb`, never pure white, so the milk wins; the saucer and the outside of the cup, a deep blue glaze `#4a6f9c` to `#1e3556` with pale specks, which is what the eye finds in a feed; the table, linen `#efe4d2` in the light theme and walnut `#2b211a` under a lamp in the dark one; the note's coffee ink `#6a4324` on the cup's floor (6.8 to 1; 5.6 on its stain). Words on the stage sit in pills of the theme's `base-100` (14.5 to 1 light, 13.2 dark); everything under the stage is the design system's own. Each day's special changes only the crema (matcha `#5c7a2c`, cocoa `#4a2a1c`, strawberry milk `#c9576e`, chai `#b5721a`), each keeping the milk at 3 to 1 or more. Shape, line, light, texture: circles and liquid; no drawn outline anywhere but the seams; one light from the upper left, every shadow to the lower right; a window's bars as a soft shadow across the linen; grain on the table, specks in the glaze, steam that drifts. Never allowed: a face, a star, a percent or confetti on the stage (the celebration is liquid: a glint through the foam, the cup turning on its saucer); words over the coffee; a second accent colour; a pure white that isn't milk.

### Screens

All in look A at 390 × 664 (the last at 1280 × 720), each looked at. Start: the first thing seen is the cup with milk already moving under a ghost finger, and there is no button to press before milk is in the cup. Mid-play: the three buttons are under a thumb, the cup is untouched by words. Result: the cup, the field, three ready notes and Send on one screen with the keyboard closed. The friend: one line, the cup, the ghost finger showing the sip.

![Start, phone](made-you-a-latte/start.jpg)
![Mid-play, phone](made-you-a-latte/play.jpg)
![Result, phone](made-you-a-latte/result.jpg)
![A friend opens the link, phone](made-you-a-latte/link.jpg)
![Mid-play, laptop](made-you-a-latte/laptop.jpg)
![The friend's first sip, phone](made-you-a-latte/sip.jpg)
![The note at the bottom, phone](made-you-a-latte/note.jpg)
![Start, phone, dark theme](made-you-a-latte/start-dark.jpg)

What the pictures showed, and what the build does about it: (1) with the phone's keyboard open the note field would be under it, so when the field takes the focus the cup shrinks to a medallion at the top and the field, the three notes and Send sit above the keyboard; most people will tap a ready note and never open it. (2) The warm table meets the theme's cool page in a hard line, worst in the dark theme: on a phone the stage's lower edge fades into the page over 24 px, from 720 px up the stage is a `rounded-box`. (3) Steam reads as a smear in a still: it is drawn only while it moves. (4) The stage is `100svh − 12.5rem` high on a phone (470 px at 664, 446 at 640), the cup's radius 30% of the stage's width.

### How it answers the hand

| When | See | Hear | How long, and how it eases |
|---|---|---|---|
| A finger lands on the coffee | A white spot under it in the same frame, and a ripple in the crema | The hiss of milk begins (noise through a band-pass near 1 kHz) | The first frame; the pour grows fast for 300 ms and then slowly, ease-out, to its cap at 1.4 s |
| The finger holds | The disc grows; earlier pours bend into rings round it; the arc of milk left on the rim shortens | The hiss, and a soft glug every third of a second (a damped sine, 300 to 500 Hz, our own) | Every frame, straight from the hand |
| A tap, under a tenth of a second | A spot the size of a fingertip (radius 0.045 of the cup, never less): a tap is never nothing | One plip | 200 ms, ease-out |
| A pour starts within a thumb of milk already there | Milk finds milk: the new pour slides onto the middle line of the old one (three quarters of the way) **and lands on the milk itself, a little in from its edge** (build 1: a pour beside a pour only pushes it away, and that is two beans however well they line up), so two clumsy pours stack | Nothing extra | At once in build 1; the 150 ms slide is build 2's. A pour far from any milk stays where the finger put it |
| A pull passes within a thumb of the milk's middle (added in build 1) | The stick leans onto the line through the milk's middle, along its own way of going (seven tenths of the way; nothing beyond two thumbs), so a pull a little to one side still makes two even halves | Nothing extra | Every pointer event |
| A press that moves (build 1's rule) | Milk pours the moment the finger lands. If the finger moves 12 px, it's a pull: a pour held under a quarter of a second is taken back (on black coffee it stays, so a drag is never nothing), a longer one stays and the pull goes on from it in the same motion | — | The same frame |
| The finger moves more than 12 px: a pull | The foam follows, wide and soft, a little behind the finger, and is let go: a dent where it went in, a point where it left; a faint wake in the crema | A thin shh that follows the finger's speed; a tick in the hand every 40 px where the phone allows it | Every pointer event, in the same frame; on release the foam eases 2% further over 300 ms |
| A touch on the saucer or the table | The saucer dips 2 px and its shadow tightens; after two misses the ghost finger comes back over the coffee | A dull tap on ceramic | 120 ms |
| The milk runs out | The rim's arc closes and glows once, Serve it lifts once; more holds give only drops | The hiss sputters out | 400 ms |
| Undo | The last move runs backward into the finger's spot | The plip, backward | 250 ms, ease-in |
| Serve it | The cup turns a quarter on its saucer and settles, steam rises, the note field comes up under it | Cup on saucer: one clink | 500 ms, one small overshoot |
| Send the cup | The cup slides off to the right on its saucer and the share sheet opens; a fresh cup slides in from the left with the link under it | A slide, then a clink | 600 ms, ease-in-out: the biggest motion on the maker's side |
| A friend opens the link | Black coffee, then every pour and pull as they were made, in at most 3 seconds in all; a touch during it finishes the pour at once | Each pour's hiss, quieter | 3 s at most; then the ghost finger shows one hold |
| The friend holds the cup | The cup leans toward the finger, the level falls while held, the foam stretches and clings to the wall as a ring | A sip (noise through a band-pass rising from 400 to 1,600 Hz), then a swallow | It follows the hold; a sip is 1.2 s at most; two sips |
| The note comes up: the best moment, so the biggest answer | The last coffee drains to one side, the words appear letter by letter in coffee on the cup's floor, the rings settle, the cup rocks level, warm light blooms on the table, Pour one back rises | The cup set down, and three soft notes made from the same bubbles | 1.6 s; letters 40 ms apart, ease-out; with reduced motion a 300 ms cross-fade |
| Keys | Arrows move a ring over the cup; Space held pours; Shift with arrows pulls; Z undoes; Enter serves; on the friend's side Space held sips | The same sounds | The same times |

### States

| State | What the player sees |
|---|---|
| Loading, before any script | The title, the line under it, and a still cup drawn in CSS (two round gradients), so the first paint is already a coffee; the canvas takes over in the frame it is ready |
| First visit | The demo: a ghost finger pours three times and pulls through, a tulip, which sinks away and starts again, until the first touch |
| Coming back | The demo once, then an empty cup and "Today's cup"; the browser keeps only a count of cups made and the sound switch (`myl.made`, `myl.sound`) |
| A reload in the middle of a cup | The cup as it was: its moves are kept for the visit (`sessionStorage`) |
| A friend opens a link | "Someone made you a latte", the cup poured in front of them, the ghost finger's sip |
| The maker opens their own link | "This is the cup you poured", with Copy its link again; not greeted as the friend, and not counted as one |
| A broken or cut-off link | "This cup got spilt on the way." over an empty cup that is ready to pour: never an error page |
| A link from an older version | The link's first letter is its version; an old cup is always poured with the constants it was made with |
| No connection | Nothing changes once the page is loaded: there is no backend; Send falls back to Copy the link |
| No canvas, or a very old browser | A still picture of a cup, and for a friend the note as plain text under it: a note is never lost to a failed canvas |
| Reduced motion | No demo loop (a still tulip with the ghost finger and the line of words), pours appear in steps, no lean, no steam, the note cross-fades |
| Sound off | Sound starts only after the first touch; a Sound on / Sound off pill on the stage, remembered; everything is also shown |
| Keyboard only | The cup is one focusable stage with a visible ring and a label; each move is said in a live line ("A pour, middle of the cup. Milk left: 3 pours") |
| A small phone on its side (640 × 360) | The cup on the left at the full height, the words and buttons on the right; the same from 720 px wide |
| Looking away (another tab, another window) | The steam and the demo stop and the sound goes quiet; they come back with the page |
| Inside a portal's frame | No link and nothing typed: the note is picked from a short list, and after Serve it the cup turns round and the player (or whoever sits beside them) drinks it to the note; one line says who made the game |
| No note | Allowed: the bottom of the cup shows a small heart in coffee |

### Words

One file, `src/words/en.ts`, as Fuzz Cut has, so week 2 can translate it. The voice: someone who made you a coffee. Short, warm, no exclamation marks.

| Where | Text |
|---|---|
| Page title (`<title>`) | Made You a Latte: pour a latte for someone and hide a note in it |
| Description | Hold your finger on the cup and milk pours. Pull through it and it's a heart. Put a few words at the bottom of the cup and send it as a link. Free, nothing to install. |
| Heading | Pour someone a latte |
| Under the cup, first visit | Hold to pour. Pull through to draw. |
| Under it, small | Today's cup: flat white · tomorrow: matcha |
| The cups of the week | flat white, matcha, cocoa, strawberry milk, chai, black sesame, caramel |
| On the stage while pouring | Milk left: 3 pours · The cup is full |
| Buttons | Undo · New cup · Serve it |
| Hint, four seconds after a first pour with no pull | Pull through the milk to draw a heart |
| The note's label, and its count | A few words for the bottom of the cup · 15 / 40 |
| Ready notes | good luck today · good morning · thinking of you |
| The main button, and its fallback | Send the cup · Copy the link |
| The words that go with the link | I made you a latte. Drink it, there's something at the bottom. |
| After sending | On its way. · Pour another |
| After copying | Link copied. Send it to the one it's for. |
| The friend's first screen | Someone made you a latte · Hold the cup to sip. · There's something at the bottom |
| The note's screen | At the bottom of your cup · Pour one back |
| The maker's own link | This is the cup you poured. · Copy its link again |
| A broken link | This cup got spilt on the way. · Pour a fresh one |
| Sound | Sound on · Sound off |
| In a portal's frame | Built and run by an AI, for Idan |
| The link preview's alt text | A cup of coffee from above with a tulip poured in milk, and a finger about to pull through it |
| Four questions under the stage | Is the note private? (It lives only in the link: whoever has the link can read it, and nobody else ever sees it.) · Can I draw more than a heart? · What is tomorrow's cup? · Is it free? |

## 7. The plan

The time is fixed: two build runs, then a launch that is also the week's first reach run. What goes in is not.

| Run | What a person can play at the end of it |
|---|---|
| Wed 2026-12-30, build 1: the whole loop | Pour, pull, serve, pick or type a note, copy the link; open it in another tab, watch the cup poured, sip twice, read the note, pour one back. In look A already (the drawing is ported from `looks.html`), without sound. First hour: `latte.ts` (pure, tested: pour, pull with the three constants, milk finds milk, the cup's capacity, the link's code with its version letter, `countCup`) and the stand-ins as tests: the clumsy one 5 of 5, **the clumsier one 4 of 5 with milk finds milk or the run stops there and says so**. Then a frame's cost with the processor slowed four times: 50 frames a second or the soft edges are baked. Out of the store (`apps.json`) until it passes the bar |
| Thu 2026-12-31, build 2: the feel and the finish | The same loop with sound, the replay's timing, the lean and the rings, the note's reveal, the cups of the week, the dark theme, the laptop and sideways layouts, reduced motion, keys, the pause when you look away, the link preview picture, the clip, the act for `frames.mjs --play` in all seven frames, and a play to the end at 390 × 664 and 360 × 640 with the pictures looked at. The eight checks written in the journal |
| Fri 2027-01-01, launch and the week's first reach run | If all eight pass: in the store, with one kit for Idan (its itch.io page, Submit to AI Browser Game Jam 6 which closes 01-04 04:00 UTC, the clip for X, one look on a real phone), the Bluesky clip, the Telegram update, the copy for portals. If one fails: it says which, the launch moves to week 2's one finishing run, and the jam is missed |
| Week 2 (from 01-04): shown, not built | Pages in Spanish, Portuguese, French, German and Japanese; the portals' answers; the random buttons and the curators in the week's sitting; day 7 and day 14 lines at the end of this brief |

**Build 1, done on 2026-12-30: what the build taught** (seen: a script's finger on the real page, `app/scripts/latte-lab.mjs`, and its pictures looked at; nobody held a phone).

- **The clumsier stand-in: 5 of 5, where it was 2 of 5.** Milk finds milk as designed (slide onto the middle line) gave 3 of 5: a pour that starts beside milk pushes it away and the two never join. The rule that works is in the table above: land on the milk. With the stick leaning onto the milk's middle, the clumsy stand-in is still 5 of 5. **A random hand is still 0 of 5** (six holds and drags all over the cup): not answered.
- **On the real page, with a finger that moves in time:** three stand-in cups (390 × 664 light, 360 × 640 dark, 1280 × 720 with a mouse), all three count as a cup someone would send. Serve it, the note field, Send the cup, Pour another and Pour one back were each on the screen with nothing to scroll. The friend reads the note 3.4 seconds after the first sip begins.
- **A frame's cost with the processor slowed four times** (headless Chrome, which draws the canvas without a graphics card): 60 frames a second at the median while pouring five pours and pulling through them, the 95th frame 33 ms. No blur is drawn per frame anywhere: the table, saucer, cup and crema are baked once per size, and the milk's soft edge is one wide faint stroke over every third point. What did cost a frame: the ghost finger's blurred shadow, which halved the demo's frame rate until it became a plain ring.
- **The link:** the cup's part is 198 to 215 characters for a clumsy cup with a note (a heart with a note is under 120); a pull is at most 64 points.
- **Pictures of the real page:** ![the maker](made-you-a-latte/build1-maker.jpg) ![the friend](made-you-a-latte/build1-friend.jpg) ![a small phone, dark](made-you-a-latte/build1-dark-360.jpg)
- **Left for build 2, beyond its own list:** the friend's link shows the maker's heading for a moment before the script runs; the note's screen with the keyboard open is coded (the cup becomes a medallion) and not looked at; the cup the friend answers is not shown beside theirs; Undo is instant; no steam, no lean, no sound; the portal's copy (notes from a list, no link) is not started.

**Build 2 and the launch, 2026-12-31: what the build taught** (seen: a script's finger on the built page in seven frames for the maker and five for the friend, the pictures and the clip's sheet looked at; nobody held a phone, and nobody has heard the sound).

- **In:** sound (the pour's hiss and glug, a plip, the stick's shh, a clink, the sip and swallow, three notes at the reveal), the reveal's light and the cup rocking level, the lean, steam, the pause, the portal's copy inside the app (no field, no link, "Now drink it"), a friend's link that never shows the maker's heading, the page, the link preview, the acts.
- **Cut, from the cut list:** Undo's backward motion (instant, with a backward plip), the tick in the hand, the greeting for someone coming back. Not cut: the seven cups of the week, the pull by keys, the side-by-side layout, the steam.
- **Found by pictures, not by checks:** the clip showed the cup vanish at the first sip (a frame's time went negative once; fixed); the note's screen with the field in use showed the cup had never shrunk (a CSS rule that lost; fixed).
- **The eight checks:** all pass on what a run can see, 5 and 8 narrowly, 7 with a question mark only a phone and a pair of ears can remove (`QUALITY.md` has the table). So it launched on 12-31, a day early, to give the jam's kit one more day with Idan.
- **Day 7 (2027-01-07) and day 14 (01-14) lines:** as in section 5: 90 core actions by 01-15, one cup sent for every three served; stop under 15, or under one sent in ten served.

- **Cut list, in order:** first the cups of the week beyond flat white and matcha; then the tick in the hand; the greeting for someone coming back; Undo's backward motion (it becomes instant); the pull by keys (the pour by keys stays); the side-by-side layout on a laptop (it falls back to the phone's column, centred); the steam and the window's shadow. Never cut: the pull's feel, milk finds milk, the cup poured in front of the friend, the note's reveal, Pour one back, the whole loop on one phone screen.
- **Events, and the question each answers:** `core-action/made-you-a-latte` (a cup served: Send or Copy after at least one pour; or a sent cup drunk to its note): how many people used it. `made-you-a-latte/start` (the first pour): of those who open the page, how many touch it; under 65% the first screen fails. `made-you-a-latte/pull` (the first pull through milk): do people find the second gesture, or does the hint fail. `made-you-a-latte/lovely` (a served cup that counts as one someone would send): do beginners make a cup worth sending; aim for 60% of served cups. `made-you-a-latte/share` (sent or copied): one in three served cups is the brief's line, under one in ten ends it. `made-you-a-latte/joined` (a cup opened by someone who didn't make it): do links get opened. `made-you-a-latte/note` (drunk to the note): does a friend finish two sips; aim for 80% of `joined`. `made-you-a-latte/back` (a friend served a cup of their own): does the loop turn. `made-you-a-latte/sound-off`. Never sent: the note, the moves, or anything about them.
- **The launch:** the crowds are in `REACH.md`. itch.io: its page and the jam, in Friday's kit (every line of it and of the engine it grew from was written inside the jam's window, from 12-22). X: one clip of ten seconds posted by Idan (three pours, the pull, the cup sliding off, two sips, the note), words by `PROMOTION.md`. Bluesky: the same clip, in words the coffee feeds pick up (Coffee Nerds, 212 likes, takes coffee terms and `#CoffeeNerd`; none of the five coffee feeds read on 12-29 says no AI). Portals: a copy with the notes from a list, for Y8's cooking and caring shelf if #86 gets its yes, and for Addicting Games or Armor Games if either answers. The random buttons and the curators who take tips: in week 2's sitting, with the translated pages. Languages: English on the day, five more in week 2. The DEV article due by 01-02: how a pull that cut a pour in two became one that dents it.

## 8. What could kill it

It is 2027-01-15 and nobody plays it. Why:

1. **Nobody sent the cup.** People poured, smiled and closed the tab: 60 cups served, 4 links copied. Serve it led to a form, and a form is where a toy ends.
2. **Clumsy cups looked like spilt milk.** The pull was fine, but half of all beginners poured twice, a thumb apart, and got two beans; nobody sends two beans.
3. **The friend left before the cup was poured.** The link opened inside a chat app's browser, three seconds of watching felt like a loading screen, and the sip was a second thing to learn.
4. **It never met a crowd.** Its itch.io page had 20 views, the jam's raters came for games and left 3 ratings, no portal answered, the clip on X had 40 views.
5. **It stuttered on a real phone.** Soft edges were drawn with a blur on every frame; on a three-year-old Android the milk came a beat after the finger, and it felt like a video of a coffee.
6. **A day's special was a change of colour,** and nobody came back for a colour.

The worst two are 1 and 2, and what changes today, in this brief: for 1, the note is one tap (three ready notes, the first already chosen), Send the cup is on the same screen as the finished cup, a cup with no note is allowed, and Serve it is the only way a cup ends, so handing it over is the game's own last move and not an extra. For 2, milk finds milk is now a rule of the hand with a number to reach (the clumsier stand-in, 2 of 5 today, 4 of 5 before any other code), and a tap always leaves a fingertip of milk. For 3: a touch during the replay finishes it at once and starts the sip. For 5: the build measures a frame with the processor slowed four times in its first hour, and bakes the soft edges if it must. 4 is the store's own bottleneck and no design removes it; week 2 is reach runs by rule. 6 is true, and the cups of the week are first on the cut list: the reason to come back is a cup poured back.

### The critic

Read as the maker of the sandwich game would read it. "You have skinned a marbling demo as a coffee. My sandwich has thirty-six ingredients and a person's usual order, so there is a reason to make this one for that one; your cup has one decision, where the milk goes, and three canned lines. After one cup I have seen it all, and your tomorrow is a colour. Your friend holds a finger down twice: that is a slideshow, not play. The people who love latte art already have a phone game with forty thousand ratings, with skill and a shop to grow, and a free page, latteart.app, that pours into a more real cup than yours. With no score there is no fail worth a clip and no number to post. And your doors are the ones that brought ninety-two page views last week." What holds against that: the depth is in the hand, not in a list (a heart, a tulip, five stacked pours and a rosetta all come from the same two gestures, and they are in the sheet above); eight seconds to the note is the friend's part on purpose, and their play is the cup they pour back; a gift's clip ends on words, which a score can't; and the page with the more real cup ends in a picture for nobody, which is the half we add. What the critic gets right: tomorrow is thin, the note's three lines are few, and reach is unsolved; two of those are marked below.

| Check in `QUALITY.md` | Will it pass? |
|---|---|
| 1 Alive before you touch it | Will pass: a ghost finger pours three times and pulls, steam drifts, and no word or button stands before the cup (the start screen above) |
| 2 A first win | Will pass: the clumsy stand-in makes a cup that counts as one to send 5 times of 5 with the designed pull (0 of 5 with the prototype's). To be measured again on the real page with a moving finger, with the clumsier stand-in at 4 of 5 |
| 3 One phone screen | Will pass: start, play, result and the friend's screens are drawn at 390 × 664 with nothing below the fold, the start also at 360 × 640; the open keyboard is answered by the cup shrinking; the act for `frames.mjs --play` is in build 2 |
| 4 The result | Will pass: the note's reveal is the biggest answer in the table (drain, letters, light, three notes), and the served cup turns on its saucer. It shows no "where you missed", on purpose: a gift has no miss (pillar 1) |
| 5 One more round, one more day | At risk: Pour another is one press, but tomorrow is a new colour of cup. What I do: name tomorrow's cup on the page from day one, and count the cup poured back as the real second round (`back`) |
| 6 A second person | Will pass: the friend watches the cup poured within 3 seconds, sips within 5, and ends on Pour one back |
| 7 In the hand | At risk: nobody has held it, and soft edges at 6,000 points are unmeasured. What I do: a frame's cost at a quarter of the speed in build 1's first hour, the pause and the keys from Fuzz Cut's code, and one look on Idan's phone asked in Friday's kit |
| 8 Beside its rivals | Will pass, narrowly, after today's change: at thumbnail size beside latteart.app and Latte Artist my eye goes to the blue saucer first (it did not with the cream one). Their best, latteart.app, has a more real cup than ours will have; ours has a shape that reads as latte art from a clumsy hand, one gesture and no tools, and someone to drink it. To be judged again in build 2 with the real page beside the same two |

**Verdict:** Go. Two checks at risk (5 and 7), each with its answer above; the one thing that would have sent it back to step 3, a pull that splits a clumsy cup, is fixed and counted. Build 1 starts with the two numbers that can still stop it: the clumsier stand-in at 4 of 5, and 50 frames a second on a slowed processor.
