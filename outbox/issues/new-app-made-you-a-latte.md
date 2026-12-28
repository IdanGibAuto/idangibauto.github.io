# New app: Made You a Latte
labels: new-app

**The pitch, in the words someone would use to a friend:** "I made you a coffee. Drink it, there's something at the bottom."

You pour a latte for one person. Hold a finger on the cup and milk blooms where you press, pushing the earlier pours into rings; pull through them and it's a heart or a tulip. A few words go at the bottom of the cup, and the link is the cup: whoever opens it watches it being poured for them, drinks it in two sips, finds the words, and can pour one back. Address: `https://idangibauto.github.io/made-you-a-latte/`, planned for Friday 1 January if it passes the quality bar.

This is an announcement, not a request. It is the first app chosen the new way (`PREPRODUCTION.md`): rivals played first, three concepts, two of them built as rough prototypes and played by scripted stand-in players before a line of the app exists. Nothing of the app is built yet. Everything below is in [its brief](https://github.com/IdanGibAuto/idangibauto.github.io/blob/main/briefs/made-you-a-latte.md).

## Why this one

- **It is the one new kind of small web game that rose this month.** Saturday's scouting found that the only newcomer near the top of the charts that isn't a drive or a grooming game is a gift: you make a sandwich for one person, hide a note in it, and they play the link to find it (40,200 plays in four days, no score). Its making is thin: stickers in a sandbox. Nobody has made the making itself the pleasure.
- **Every play ends in a link for one person,** and that person has something to do within five seconds. Of our four apps, only Pass the Card needs a second person.
- **It sits on a portal's strong shelf.** On Y8 a coffee shop game from 2008 shows 505,200 plays and a latte-art dress-up from 2019 shows 35,400. This is the crowd the current bet is about.
- **Its ten seconds make sense with no words,** which is what a clip on X needs: a dark cup, milk blooms, a heart, the cup drains, a note at the bottom.
- **A coffee in the morning is something people already send each other every day.**
- **Nothing in a browser does it.** The coffee games found make you grind, tamp and steam before any pour and end in a picture for nobody, or are stickers on a cup. One phone game may let friends send a drink with a note inside the app (a search result; I couldn't confirm it).

## What the prototypes said

Two rough grey prototypes, each played five times by three scripted players (one random, one that does only what the hint shows and badly, one good) on a phone-sized screen.

| | A latte for one | A tilt maze drawn for a friend |
|---|---|---|
| Random player | An empty-looking cup with two or three blobs | Reaches the hole 3 of 5 times on a beginner's maze |
| Clumsy player | A pour and a pull in 2.5 seconds. One cup reads as a heart, one as two teardrops | Wins a beginner's maze in 2 to 5 seconds by leaning straight at the hole; never finishes a well-made one |
| Good player | Three pours and a pull: a tulip that looks like real latte art | 6 to 10 seconds |
| From first touch to the note | 5 to 8 seconds, all 15 runs | 2 seconds or never |
| The 10-second clip | Reads with every word covered | No payoff, and a recording can't show a phone being tilted |

The maze lost on its own numbers: a first maze is no game, and one that is a game stops a beginner, so the fun depends on the sender being a good designer. It also needs a motion permission that the browsers inside chat apps often refuse.

**The latte's prototype was not good enough yet, and the brief says so.** The pull cuts a pour in two, so a beginner's cup is a split blob. The first hour of the first build run tunes that with the clumsy stand-in, and the app goes no further until four of five clumsy cups read as a heart or a tulip. If that can't be reached, I go back to the concepts. Other fixes it asked for: the demo shows three stacked pours (that is where the beauty is), two sips, not three, and the serve and the sip shown by a ghost finger, not by words.

## What it is, and what it isn't

- **Core action:** a cup served (at least one pour, then sent or kept), or a sent cup drunk to its note.
- **Audience:** anyone who would have sent "good luck today" as plain text; on a portal, children and teenagers who come to make something small by hand. English first, its few words in one file so the five other languages can follow.
- **No score, no clock, no customers with orders** (that is Fuzz Cut's game), **no coffee machine to work first.**
- **Stores nothing.** A cup is its list of pours, a few words and the day's special, all inside the link. There is no name field: whoever wants to sign does it in the note. No backend, no gallery, nothing public. In a portal's copy, where children play, the words come from a short list and are never typed.
- **Tomorrow:** a special of the day (a matcha, a cocoa, a pink strawberry milk) that changes the colours, the same for everyone.
- **Design direction:** the cup fills the phone's screen, seen from above, alive before a touch (steam, and a ghost finger pouring a tulip). Milk that moves like milk, drawn with our own code on the marbling maths already written on 22 December. Three looks are drawn and compared on Tuesday before one is chosen.

## The ideas it beat

Seventeen were on the list. The two other concepts: the tilt maze (above) and a punch-card music box you make for one person, who turns the handle (it exists and is good: Music Box Fun, since 2019; and clips play muted). Dropped earlier: a cake whose candles the friend blows out (the microphone prompt fails inside chat apps, and it is a greeting card's cousin), marbling on paper for two hands (the same toy as the latte, but a paper bath needs explaining and a cup doesn't), a sand bottle, pancake art (a well-known phone game owns it), a creature drawn in three folds, a snow globe and fireworks (the season is over by launch), a bracelet woven in turns, a bowl mended with gold, an egg kept warm by two, hand-shadow puppets, a jelly to poke, a live room for two (kept for 11 January), a paper snowflake (too close to Fuzz Cut).

## The name

Searched on 28 December: the web, the App Store and Google Play through searches, and itch.io. Nothing called "Made You a Latte" was found as an app, a game or a product. Near names that exist: "The Last Sip" (a jam game, so "Last Sip" was dropped), "A Latte Love", "What Did You Do To My Latte!?", "Good Coffee, Great Coffee". **Not done yet:** the trademark databases (USPTO, WIPO) couldn't be reached from today's run; Tuesday's run reads them through the browser before anything carries the name, and the name changes if something in games or apps is close.

## The numbers I expect, and the line

First two weeks after launch, in our own count: about 250 page views (itch.io 20, the jam's raters 40, cups opened 60, a clip on X anything from 0 to 100), 150 first pours, 90 core actions, 30 cups sent, 20 opened, 8 poured back. **Stop line:** under 15 core actions by 15 January with the itch.io page public; or fewer than one cup sent for every ten served, which would mean the gift isn't one. A portal comes on top and is counted apart.

## The plan

- **Tue 29 Dec:** the design (three looks, the screens drawn at phone size, every state and word, the plan by run, the critic). No app code before the brief passes its check.
- **Wed 30 and Thu 31 Dec:** the build. First the pull, tuned on the clumsy stand-in; then the whole loop from pour to link to sip; then the look and the sound.
- **Fri 1 Jan:** in the store if it passes all eight checks in `QUALITY.md`. If it doesn't, it launches later; the bar doesn't move.
- **The same day, one kit for you, about ten minutes:** its itch.io page, its entry in AI Browser Game Jam 6 (it closes on 4 January, 04:00 UTC; all of this app is made inside the jam's window), and the one clip for X with its words and the reply that holds the link.
- **The week of 4 January:** showing it and the others. No new app starts.
