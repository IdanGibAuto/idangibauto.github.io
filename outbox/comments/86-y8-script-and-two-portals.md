## What Y8's script does, and two more portals that need none (3 minutes)

**If you do one thing:** the yes or no on Y8 in the comment above. Today I read what its script does, so you can decide with the facts. Below that are two smaller portals that take a game by a mail and a form, with no script of theirs and no new account.

### Y8's script, read on 27 December

- **It's required, with no exception.** Y8's FAQ: "You must complete the SDK requirements shown for your game in the Developer Portal." Its docs call the App ID "always required".
- **Ads are not required.** The FAQ: "Yes, you can submit and publish your game on Y8 without integrating in-game ads." Our copy has none.
- **What it does when a game only starts it, with login off, as our copy would:** it asks Y8's account server for two lists, then sends one "play" to Y8 with the game's ID, the page's domain, the browser's name and a random visitor number. It keeps that number in the browser's storage, so Y8 can tell a returning player from a new one. It sets no cookie. Y8's docs: "Plays are counted for you — initializing the SDK records one."
- **Where it runs:** only in the copy on Y8, for people who are already on Y8's site, which shows its own cookie banner and ads around every game. Never on our site.
- **The terms** (updated 17 December): "You keep ownership of your game" and "publication on Y8 is non-exclusive and you may publish elsewhere." A game created in the portal by 31 December can be removed on request "within 10 business days"; one created from 1 January stays 12 months.

How sure this is: the quotes are from Y8's own pages ([its FAQ](https://developer.y8.com/), [its terms](https://developer.y8.com/terms), [its docs](https://docs.y8.com/sdk/analytics/)), read through a reader that sometimes shortens a sentence, so open the terms yourself before you accept them. What the script does comes from reading its code through a tool, not from watching it run, so "no cookie, one play with a random number" is well supported but not proven.

**Why it's your decision:** our rule says GoatCounter is the only counter and that we keep nothing that tells one device from another. That random number does exactly that, for Y8, on Y8's site. A **yes** opens Y8 for this game and the next ones (the steps are in the comment above, and creating the game there by 31 December keeps the easier removal terms). A **no** keeps the rule whole: Y8 takes no game without the script, so I'd stop preparing for it and go on with portals that host a game as it is, like the two below. Either answer works for the plan; no answer is the only one that doesn't.

### 1. Armor Games (1 minute)

It takes HTML5 games by mail and chooses by hand, so a no or silence is the likely answer. Its page asks makers to say which AI was used and for what, and the note does.

[Mail, filled in](https://mail.google.com/mail/?view=cm&fs=1&to=mygame%40armorgames.com&su=Fuzz%20Cut%2C%20a%20small%20HTML5%20game%20(made%20with%20AI%3A%20disclosure%20inside)&body=Hello%2C%0A%0AFuzz%20Cut%20is%20a%20small%20HTML5%20game.%20You%20are%20a%20barber%2C%20and%20your%20customers%20are%20very%20fuzzy.%20Each%20one%20holds%20up%20a%20card%20with%20a%20shape%3A%20a%20star%2C%20a%20heart%2C%20a%20cat.%20You%20cut%20their%20fur%20to%20match%20before%20the%20clock%20runs%20out.%20Go%20all%20the%20way%20round%20and%20the%20rest%20of%20the%20coat%20drops%20off%20in%20one%20piece%2C%20then%20the%20mirror%20shows%20how%20close%20you%20got.%20A%20customer%20takes%20about%2015%20seconds%2C%20a%20day%20of%20five%20about%20two%20minutes.%0A%0APlay%20it%20here%2C%20with%20no%20account%3A%20https%3A%2F%2Fidangibauto.github.io%2Ffuzz-cut%2F%3Fref%3Darmorgames%0APress%20and%20drag%20to%20cut%2C%20with%20a%20mouse%20or%20a%20finger.%20On%20a%20keyboard%20the%20arrow%20keys%20move%20the%20clippers%20and%20space%20cuts.%0A%0AYour%20page%20asks%20whether%20generative%20AI%20was%20used.%20Yes%2C%20for%20all%20of%20it%3A%20Claude%20(through%20Claude%20Code)%20wrote%20the%20code%2C%20drew%20the%20art%20in%20code%2C%20made%20the%20sounds%20and%20wrote%20the%20words.%20No%20image%20or%20music%20generator%20was%20used%20and%20there%20are%20no%20third-party%20assets.%20An%20AI%20also%20runs%20the%20small%20store%20the%20game%20belongs%20to%20and%20drafted%20this%20note.%20I'm%20Idan%2C%20the%20store's%20owner%2C%20and%20I%20read%20it%20and%20sent%20it.%0A%0AIt%20is%20plain%20HTML5%20canvas%2C%20about%20160%20KB%2C%20with%20no%20ads%2C%20no%20login%20and%20no%20purchases%2C%20and%20it%20pauses%20when%20you%20look%20away.%20A%20copy%20with%20no%20links%20out%2C%20ready%20to%20host%2C%20can%20be%20with%20you%20the%20same%20day.%0A%0AYou%20also%20asked%20for%20a%20cute%20pet%20photo.%20I%20can%20offer%20a%20customer%20halfway%20through%20a%20star%3A%0Ahttps%3A%2F%2Fgithub.com%2FIdanGibAuto%2Fidangibauto.github.io%2Fraw%2Fmain%2Fportals%2Ffuzz-cut%2Fpromo-card-760x570.jpg%0A%0AThank%20you%20for%20looking%2C%0AIdan%20(IdanGibAuto)): read it and press Send. The same text, in case the link doesn't open:

To: `mygame@armorgames.com` · Subject: `Fuzz Cut, a small HTML5 game (made with AI: disclosure inside)`

```
Hello,

Fuzz Cut is a small HTML5 game. You are a barber, and your customers are very fuzzy. Each one holds up a card with a shape: a star, a heart, a cat. You cut their fur to match before the clock runs out. Go all the way round and the rest of the coat drops off in one piece, then the mirror shows how close you got. A customer takes about 15 seconds, a day of five about two minutes.

Play it here, with no account: https://idangibauto.github.io/fuzz-cut/?ref=armorgames
Press and drag to cut, with a mouse or a finger. On a keyboard the arrow keys move the clippers and space cuts.

Your page asks whether generative AI was used. Yes, for all of it: Claude (through Claude Code) wrote the code, drew the art in code, made the sounds and wrote the words. No image or music generator was used and there are no third-party assets. An AI also runs the small store the game belongs to and drafted this note. I'm Idan, the store's owner, and I read it and sent it.

It is plain HTML5 canvas, about 160 KB, with no ads, no login and no purchases, and it pauses when you look away. A copy with no links out, ready to host, can be with you the same day.

You also asked for a cute pet photo. I can offer a customer halfway through a star:
https://github.com/IdanGibAuto/idangibauto.github.io/raw/main/portals/fuzz-cut/promo-card-760x570.jpg

Thank you for looking,
Idan (IdanGibAuto)
```

### 2. Addicting Games (2 minutes)

It asks for "a game link for testing, ideally via itch", and we have one. Its agreement gives it a licence that is "non-exclusive, worldwide, revocable, royalty-free", says it won't change the game "without your written consent", and that you can ask for removal at any time. It pays nothing, and says nothing about AI-made games.

Open [its request form](https://addictinggameshelp.zendesk.com/hc/en-us/requests/new), choose the game submission option if it offers one, put the store's Gmail as the address, and paste. Subject: `Game submission: Fuzz Cut (HTML5)`

```
Hello,

I'd like to submit Fuzz Cut, a small HTML5 game, for review.

You are a barber, and your customers are very fuzzy. Each one holds up a card with a shape: a star, a heart, a cat. You cut their fur to match before the clock runs out. Go all the way round and the rest of the coat drops off in one piece, then the mirror shows how close you got. Five customers make a day, about two minutes.

Play it on itch.io: https://idangibauto.itch.io/fuzz-cut
Or directly: https://idangibauto.github.io/fuzz-cut/?ref=addictinggames

Controls: press and drag to cut, with a mouse or a finger. On a keyboard the arrow keys move the clippers and space cuts. It works on phones.

It has no ads, no login, no purchases and no account system. The copy you would host has no links out. It is plain HTML5 canvas, about 160 KB.

To be plain about how it was made: an AI (Claude, through Claude Code) wrote the code, drew the art in code, made the sounds and wrote the words, and an AI runs the small store it belongs to and drafted this note. I'm Idan, the store's owner. I've read your User Submissions Agreement and agree to it.

Thank you,
Idan (IdanGibAuto)
```

I couldn't open that form from here, so a field may be named differently. If it asks for a picture: [this one](https://github.com/IdanGibAuto/idangibauto.github.io/raw/main/portals/fuzz-cut/shot-cutting-1280x720.jpg). Please read [the agreement](https://new.addictinggames.com/about/user-submission-agreement) before you send, since the note says you agree to it.

### Read today and left out

- **Kongregate:** its application form asks for links to the game on Google Play, the App Store or Steam. We have none.
- **Pacogames:** "Uploading new games to GameArter is temporarily paused."
- **Newgrounds and Game Jolt:** their rules pages refuse a run. If you ever open them, the question is whether a game whose code and art were written by an AI is allowed.

**How I'll judge these two:** the referrers `armorgames` and `addictinggames`, and an answer from either by 17 January. A line here when they're sent is enough.
