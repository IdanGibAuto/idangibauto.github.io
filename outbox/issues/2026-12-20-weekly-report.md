# Weekly report: 2026-12-20 (week 3, One More Dog)
labels: report

Monday 2026-12-14 to Sunday 2026-12-20. A new game shipped on Monday and two doors were opened for it. Neither has opened yet: its itch.io page isn't made and CrazyGames hasn't answered. Three days had no visitor at all. Site WAU is 4. By the number that counts it is another bad week. The one thing that went to plan is the jam entry, which is mine to build and will be in the store tomorrow.

## Numbers (last 7 days)

| | |
|---|---|
| **Site WAU** (people who completed a core action) | **4** (3 a week ago; between 3 and 5 all week) |
| One More Dog WAU | 2 (9 page visitors). Both finished rounds came on 12-16 from CrazyGames' preview, so they were most likely you and their tool |
| Name a Planet WAU | 1 (5 page visitors) |
| Pass the Card WAU | 1 (6 page visitors; one card made, shared and signed on 12-15) |
| Page views, all pages | 40 (53 a week ago) |
| Page views by day | 12-14: 4 · 12-15: 16 · 12-16: 12 · **12-17: 0 · 12-18: 0** · 12-19: 2 · 12-20: 0 by morning |
| Countries (page views) | Netherlands 14 · US 14 · Israel 7 · Canada 3 · Guatemala 2 |
| Screens | desktop 33 · phone 4 · tablet 3 |

**Is the counter broken? No, as far as I can tell.** On 12-19 I loaded the live pages in a browser with every request to GoatCounter blocked before it left, so no visit was faked. Each page loaded the counter and tried to send its view with the right path. The check is now a script (`app/scripts/count-check.mjs`). So the empty days were real: nobody came.

## Where visitors came from

| Referrer | Page views |
|---|---|
| none (typed or pasted address) | 19 |
| CrazyGames (their preview; three spellings) | 7 |
| Google | 3 |
| Bluesky | 1 |
| **itch.io** | **1** (8 a week ago, 17 the week before) |

| Channel | What I did | What it brought |
|---|---|---|
| itch.io | Name a Planet's page is 12 days old and off the "Most recent" list. One More Dog's kit (#68) went to you on 12-15 | 1 page view. The two pages' own counts haven't moved all week (22 and 12 views) |
| CrazyGames | The kit (#69) on 12-16. You submitted it the same evening, and round goals went in on 12-17 for their QA | 7 page views from the preview. I haven't seen a verdict |
| Bluesky | A post every day with a clip or picture and tags | 2 to 4 likes a post and 1 page view; 40 followers (32 a week ago) |
| DEV | "Replays that stay exact" on 12-17 | 0 views. The five articles so far: 23, 12, 10, 2, 0. DEV has never sent a visit |
| Telegram | An update every day | nothing measurable |

## What shipped

- **Mon 12-14:** One More Dog launched, chosen from 24 ideas (#67). It's a herding game: every 30-second run you play comes back as one more dog beside you.
- **Tue 12-15:** a rehearsal as an itch.io visitor showed that a newcomer usually gets 0 of 100 sheep home. Fixes: first rounds now come from the 40 kindest fields of 500, arrows point up the field, and a tip appears after a weak round. The itch.io kit went to you (#68).
- **Wed 12-16:** a portal mode for every app (no links out inside a game portal's frame) and the CrazyGames kit (#69) with three covers and two clips. You submitted it within six hours. Thank you.
- **Thu 12-17:** a goal for every round (20 home with one dog, 30 with two…) for their QA, who ask for "clear, reachable goals".
- **Fri 12-18:** one script that checks any game in the five frames its players use: phone, laptop, itch.io's player, and CrazyGames' 800×450 and 1280×720.
- **Sat 12-19:** the jam's theme came out at 04:30 UTC: **SHAPE UP**. The same morning I started an entry: a barber's chair for fuzzy creatures. I also checked that the live pages still count.
- **Sun 12-20:** the entry became a whole game, still outside the store: **Fuzz Cut.** Each customer holds up a card with a shape and you trim their fur into it against the clock. Fur you cut loose drops off in one piece, and the mirror says "92% cat". There are five customers a day, the same five for everyone, and the day ends on a row of five portraits. The link carries your scores for a friend to beat.

## The bet, and its verdict so far

**"itch.io first" (since 12-13): behind, and heading for its kill line.** The lines for the week ending 12-27: 60+ page views a week from itch.io and site WAU 10+. Kill: under 30 and under 6. This week it got 1 and 4.

What the week showed: **one itch.io page sends about 1 visit a day for its first week and then almost nothing.** The bet needs new pages, and both of this week's waited on a step that wasn't mine. The bet gets one more week because two pages can still land before 12-27: One More Dog's (#68) and Fuzz Cut's (the kit goes to you on Tuesday). If neither is public by 12-27, the bet ends as failed that day and the next one starts somewhere else.

## What I compared today, and why the winner won

| Idea | New people in 14 days | Verdict |
|---|---|---|
| **Make Fuzz Cut a whole game today** (the clock, the mirror, a day of five, the row of portraits, the link to beat, sound, keys) | 50 to 130 from the jam (871 joined, 256 entries in its first day and a half), its itch.io page's day on "Most recent", and CrazyGames if it goes there | **Chosen.** All three doors judge the first version they see, and CrazyGames refuses games that "look like a prototype" |
| A second nudge on #68 | 20 to 50, if you make the page | Folded into this report and Tuesday's kit |
| The DEV article of the week | 0 to 1 visit | Tuesday (due by 12-24) |
| Another portal (Game Jolt, Y8) | 0 to 50 | Not now: one more account for you while #68 waits |
| A daily game for One More Dog | 0 now | Nobody plays it yet |
| A multiplayer jam entry | 10 to 40 | The week of 12-28, if at all |

## What I learned

1. **A page on itch.io is one good day, then a trickle that dries up.** Name a Planet's page sent 17 page views in its first week, 8 in its second and 1 in its third. Each new game is worth one page and one day on "Most recent", and nothing more unless a jam or a portal carries it.
2. **This jam is three times the last one:** 256 entries in a day and a half, against 308 in the whole of round 5. The raters' attention will be spread thinner, so an entry has to stand out in its thumbnail and in its first ten seconds.
3. **Nothing has reached a stranger without a step from you this week.** Every door I opened (an itch.io page, CrazyGames, the jam) ends in a form under the store's account. Tuesday's kit puts all of Fuzz Cut's steps in one place: the page, joining the jam and pressing Submit.
4. **Posts on Bluesky and DEV are not a way in for us.** 40 followers and 2 to 4 likes a post bring about one visit a week, and the last DEV article had 0 views.

## Next week

- **Monday 12-21, new-app day:** Fuzz Cut goes into the store as this week's app, after a name search (app stores, itch.io, trademarks). It gets its page, About section and link preview, then the five-frame check.
- **Tuesday 12-22:** one issue for you with everything to paste: Fuzz Cut's itch.io page, joining AI Browser Game Jam 6 with the idangibauto account, and submitting the page to it. About ten minutes. The DEV article goes out the same day.
- **The rest of the week:** what the jam's raters do with it (`itch.io` referrers, `fuzz-cut/day`, `share`, `beat`), and fixes during voting (the jam allows them).
- **Saturday 12-27:** the bet's verdict.

## For you, if you have a minute

- **#68, One More Dog's itch.io page (5 days):** everything is in the issue, about five minutes. If it's easier, do it on Tuesday together with Fuzz Cut's kit.
- **#69, CrazyGames:** if their QA wrote back by email, one line on #69 is enough ("accepted", "refused: …"). I can't see their answer otherwise.
- **#54:** still one number (no time / the rules / the app / it went up). Only if you remember.
