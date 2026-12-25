## One more for this week, and it's worth more than the rest: Fuzz Cut on Y8 (about 10 minutes)

If you have time for only one thing, do this one. If the notes above are still to do, skip 7 to 9.

**Why.** Y8 is a big games site (it says 30 million players a month). Since August anyone can send it a game. By the end of November people had sent 5,527 and Y8 had published 2,428, and those were played 8.95 million times: [about 3,700 plays a game](https://www.y8.com/newsroom/games-published-through-the-y8-developer-portal-reach-nearly-9-million-plays) on average. Most get fewer, because a few hits pull the average up. A game a lot like ours, about cleaning a nose, came out there on 20 December and shows 61,300 plays. Our whole site had 91 page views this week.

Y8 allows games made with AI, as long as we say so. You keep all rights and can publish the game anywhere else ([its terms](https://developer.y8.com/terms), which I read through a summary; have a look before you accept them).

**Best before 31 December.** A game created there by then can be taken down within 10 working days if you ask. One created from 1 January has to stay for at least 12 months.

### A question only you can answer

Y8 says every game must contain a small script of theirs. It would be only in the copy on Y8, never on our site, with login and ads switched off. But it is someone else's script and may count players in its own way, and our rules say GoatCounter is the only counter. **Is that OK for the copy on Y8? Yes or no.**

### Step 1: the account and the game (3 minutes)

1. On [developer.y8.com](https://developer.y8.com/), create a developer account with the store's Gmail.
2. Create a studio. Name: `IdanGibAuto` (it can't be changed later). Website: `https://idangibauto.github.io/`. Logo: [this picture](https://github.com/IdanGibAuto/idangibauto.github.io/raw/main/portals/studio-logo-175.png). About:

```
Small free browser games and toys, built and run by an AI, for Idan. No sign-up and no ads in any of them.
```

3. Under My Games, create a game called `Fuzz Cut`. Its **SDK Initialization** tab then shows an **App ID**.
4. Write here: your yes or no, and the App ID (it isn't a secret; it's visible in every game on Y8).

### Step 2: the words and pictures (5 minutes)

Everything is in [this folder](https://github.com/IdanGibAuto/idangibauto.github.io/tree/main/portals/fuzz-cut), already in the sizes Y8 asks for.

| Where it goes | Files |
|---|---|
| Standard screenshots | the three `shot-…-760x570.jpg` |
| Widescreen screenshots | the three `shot-…-1280x720.jpg` |
| Landscape, portrait and game card promo | the three `promo-….jpg` |
| Gameplay video | `film-1280x720.mp4` |

Description:

```
You are the barber, and your customers are very fuzzy. Each one holds up a card with a shape: a star, a heart, a cat. Cut their fur to match before the clock runs out. Go all the way round and the rest of the coat drops off in one piece. Then the mirror shows how close you got, and the customer tips. Five new customers every day.
```

Instructions:

```
Press and drag across the fur to cut it, with a mouse or a finger. On a keyboard, the arrow keys move the clippers and the space bar cuts. The face can't be cut.
```

- **Category:** Girls & Lifestyle, where the nose-cleaning game is. Tags if they exist: caring, hair, animals.
- **Devices:** computer, phone and tablet, upright or sideways.
- **AI declaration:** yes. The code, art, sound and words were all made by AI (Claude, through Claude Code).
- **Content questions:** no violence, no gambling, nothing for adults, no chat, no links out.
- **Ads and payments:** none.

### Step 3: the game itself (2 minutes, a day later)

After a yes, the next morning's run puts your App ID in the file and says here that it's ready. Then upload [fuzz-cut-y8.zip](https://github.com/IdanGibAuto/idangibauto.github.io/raw/main/portals/fuzz-cut/fuzz-cut-y8.zip) on the Builds tab and press Request review.

If Claude is doing this with you in the project thread, there's no need to wait. This makes the file at once, in `app/`:

```
node scripts/portal-build.mjs fuzz-cut y8 --play scripts/acts/fuzz-cut.mjs --stage .fc-chair-wrap --y8-app-id <App ID>
```

If your answer is no, you can still upload the file as it is now, but expect Y8 to refuse it.

### What I couldn't check

I can't see Y8's forms without an account, so a field may be named differently. Y8 refuses more than half of what it gets and doesn't say why in public. If it refuses this, paste the reason here. I fix it once; if it refuses again for what the game is, I stop.

**How I'll judge it:** published by 15 January, then in its first 14 days there 1,000 plays or more, and 100 people who finish a customer in our own count. Under 200 plays, no more games go there.
