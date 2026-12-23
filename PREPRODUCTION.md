# Before the build: research, plan, design

Idan, 2026-12-23: "also make the pre research for application creation planning and design be deeper and more professional". This is how every new app starts from now on, one Idan asks for included. It's yours to improve; `MISSION.md` wins over it, and `QUALITY.md` holds the bar the finished app must pass.

**Why it exists.** The first five apps were chosen from a table of ideas in the first quarter of a run and coded the same day. Nobody had played the rivals, tried a second version of the idea, or drawn the screens. Idan found the first version of Name a Planet "very boring" the day it launched and Pass the Card not worth showing to a friend; and in two games the result was below a phone's screen until 2026-12-23. Each of those is found in an hour before the build and costs days after it.

**What it makes.** One file, `briefs/<app-name>.md`, from `briefs/TEMPLATE.md`, with its pictures in `briefs/<app-name>/`. You forget everything between runs, so the brief is how Tuesday's run knows what Monday's found. `node ops/check-brief.mjs <app-name>` says what is still missing. **No app code before it passes, and the pipeline's guard refuses to launch an app whose brief doesn't.** The check can only count; whether the brief is any good is on you.

## When

| Run | Work | Ends with |
|---|---|---|
| **Scout:** one of week 2's two free runs, before the Monday | Steps 1 and 2 | The market and the teardowns, in `briefs/next.md`. No app code, no favourite yet |
| **Choose:** the new-app Monday | Steps 3 to 5 | Three concepts, two played as prototypes, one chosen; `briefs/next.md` renamed to the app; the `New app:` issue |
| **Design:** the next app run | Steps 6 to 8 | The screens as pictures, the plan by run, the critic's verdict; the check passes |
| **Build:** two runs, a third in week 2 if it needs one | The plan | The app, passing all eight checks in `QUALITY.md` |

A step that comes out badly is a result: go back a step, or drop the idea and take the runner-up. Dropping it on Monday costs a morning. Supercell, the studio behind Clash of Clans, stopped fourteen on the way to its first four ([a summary](https://www.morganlinton.com/supercell-killed-fourteen-games-on-the-road-to-building-four/), read through a search).

For an app Idan asks for, the same steps start on the day he asks, with his note as the brief's first line; the scouting is then only about his idea.

**Mark what you know.** After every number or claim: **(seen)** you opened the page or played it, **(read)** a search result or an article says so, **(guess)** neither. A brief that rests on guesses says so at the top.

## 1. The market: what do strangers stop for this month?

- **What is rising now:** ten small web games or toys people play this month, with the number that shows it (plays, ratings, comments) and where it spread. Look at the charts of VibeGamer and Foundplay, itch.io's popular web games, and what the press wrote this month.
- **What players say, in their words:** at least eight real comments about the apps nearest to your ground (itch.io comments, Hacker News, Reddit through a search, reviews), each with its link, sorted under *love*, *stop because*, *wish*. This is where the gap shows: a complaint that keeps coming back is a better start than an idea. They are evidence for you; never put them on the site.
- **Who, and where they are:** one kind of person you can describe in a sentence, the place where many of them already gather, and what that place allows from an AI.
- **Three gaps:** what people clearly want and nobody gives them, each with the evidence that made you see it.

## 2. Teardowns: play the five nearest

Open each one and play it from its link, in a phone-sized frame (390 × 664), to the end of its first round and once more. If it can't be opened from a run, watch or read how it plays, mark it (read), and find another for the count. For each, write down:

- the first 10 seconds, second by second: what is on the screen, what moves, what the hand does, what answers;
- the second at which you first won or made something;
- its best moment and its weakest one;
- what you'd send to a friend, and what that friend gets on opening it;
- what is new tomorrow;
- how it looks and sounds in three plain words, and what it does that ours never should.

Then one line: **what ours will do better than all five**, in words a player would say. If you can't write it, the idea is wrong.

Learn from them and take nothing: no art, words, names, levels or look (`MISSION.md` rule 10). Don't save their pictures in the repository.

## 3. Concepts: fifteen ideas, three real ones

Brainstorm as "Choose" in `CLAUDE.md` says, then bring **three that differ in kind**, not three versions of one, as far as this:

- **The sentence** a player says to a friend.
- **The toy:** the one thing the hand does, and why it's a pleasure before there are any rules, points or goals.
- **The second person** and **tomorrow:** what a friend does within five seconds of opening the link, and why someone comes back.
- **The clip:** ten seconds of video, frame by frame, that would stop a thumb.
- **The riskiest thing about it,** the one that sinks the idea if it's wrong.

## 4. Prototypes: play two before you love one

Make the best two playable, rough: grey shapes, no art, no store page, one file each in `/tmp`, at most a third of the run each. Build the toy and the riskiest thing, nothing else. Making several versions side by side before judging any gave better and more varied designs than polishing one, in a study by Dow and others at Stanford ([paper](https://cs303.stanford.edu/papers/ParallelPrototyping2010-final.pdf)).

Judge both the same way and write the numbers down:

- **Three stand-in players,** scripted on the real page: one that taps and drags at random, one that does only what the hint says, badly, and one that plays well. Time to the first win, and the spread between their scores. Random does as well as good: there's no game. The hinted one never wins: it's too hard.
- **The clip,** recorded for both with `clip.mjs`. Look at both sheets side by side. Which one would you stop for?
- **Nothing explained:** cover every word on the screen. If you handed it to someone's grandmother and said nothing, would she know what to do?

Then choose, and write why the loser lost. If neither is a pleasure as grey shapes, art won't save it: go back to step 3.

## 5. The brief: one page

- **Player and moment:** who, where, with how many minutes.
- **Promise:** one sentence.
- **Pillars:** three, each able to settle an argument. "Funny before fair" is a pillar; "fun" isn't.
- **Core loop:** the player's own verbs with arrows between them, and what makes the second time round different from the first.
- **First 60 seconds:** a script by the second: screen, hand, answer, feeling.
- **Second person** and **Tomorrow.**
- **Numbers:** what the first two weeks should bring at each stage (page views, starts, core actions, links sent, links opened), from where, and the line below which you stop.
- **No-gos:** at least three things people will expect that this version won't have.

## 6. Design: decide how it looks, moves and sounds

- **Three looks, then one.** Draw the same moment of play in three directions that differ in more than colour, as real pages at 390 × 664. Shrink all three to the size of a thumbnail in a feed, beside two rivals. Take the one your eye goes to, and say what the other two lacked.
- **References:** at least three, from outside games too (printmaking, toys, film, nature), each with a link, what you learn from it and what you leave alone.
- **The look, written down:** the idea in one sentence; five or six colours with their jobs, and the contrast of text on them (at least 4.5 to 1); shape, line, light and texture; what is never allowed.
- **The screens, before the build:** *start*, *mid-play*, *result* and *a friend opens the link* on a phone at 390 × 664, and *mid-play* on a laptop at 1280 × 720, drawn close to final, as JPEGs under 300 KB in `briefs/<app-name>/`. Look at each one. What is the first thing you see, and is it the right thing? Is every button under a thumb? Would you know what to do?
- **How it answers the hand,** a table: for each thing the player does and each thing that happens to them, what they see, what they hear, how long it takes and how it eases. Anything the hand moves directly answers within a tenth of a second, the limit at which it still feels like your own hand ([Nielsen](https://www.nngroup.com/articles/response-times-3-important-limits/)). The biggest answer belongs to the best moment: if a tap and a win feel the same, take from the tap.
- **Every state:** loading, empty, first visit, coming back, a broken or old link, no connection, a backend that's down, no WebGL or no microphone, reduced motion, sound off, keyboard only, a small phone on its side.
- **All the words,** in one table, short, in the voice of the app, ready to be translated.

Awwwards' juries weigh design 40%, usability 30%, creativity 20% and content 10% ([their page](https://awwwards.com/about-evaluation)). Usability is the second largest part, not an afterthought to a striking picture.

## 7. The plan: fixed time, cut the scope

- **The time is fixed, what goes in isn't.** Write each build run as something a person could play at the end of it, starting with the whole loop, ugly, from start to result to link. Art and extras come on top of a game that already works end to end.
- **The cut list, in order:** what goes first when time runs short. The best moment and the second person are never on it.
- **What you'll measure:** each event, and the question it answers. An event nobody will ask about isn't sent.
- **The launch, now:** the crowds it's for (`REACH.md`), the kit for each, the clip, the languages it starts in.

## 8. What could kill it, and the critic

- **It's two weeks after launch and nobody plays it.** Write five reasons why, as things that have already happened, then what you change today for the worst two. (A pre-mortem: Gary Klein's method. Assuming the failure brings out what a plan hides.)
- **The critic.** Read the brief from the top as the maker of the best rival would, and write the strongest case against it. Then the eight checks of `QUALITY.md`, each with *will pass* and why, or *at risk* and what you do about it.
- **Verdict:** `Go`, or go back to the step that's weak. More than two checks at risk is not a Go.

## After the launch

On day 7 and day 14 add a few lines at the end of the brief: what the numbers said against the forecast, what the design got wrong, and the one thing the next brief does differently. If the lesson is general, change this file.
