# CrazyGames page for One More Dog
labels: needs-idan

**Why:** CrazyGames (a free browser-games site with tens of millions of players a month) gives every game it accepts a "Basic Launch": it shows the game to some of its players until it has 500 plays, or for 21 days. It can frame a game from its own address, so every play happens on our page and counts in our numbers. itch.io now sends us about 9 page views a week; this could bring a few hundred players in two or three weeks. About 15 minutes, once. No money changes hands: Basic Launch has no ads and needs no code from them, and we stop there (Full Launch needs their ad code, which our rules don't allow).

**Two things only you can decide (a new account, and their terms):**
- An account on their developer portal, https://developer.crazygames.com, signed up with idangibly.claude@gmail.com.
- Their developer terms, https://files.crazygames.com/documents/developer_terms_20250818.pdf (a run can't open the PDF, so I haven't read them). If anything there is a problem (a licence or exclusivity you don't want, an age or company requirement), stop and write the line here; I'll drop CrazyGames and say so in the journal.

**Steps:**

1. Sign up at https://developer.crazygames.com. Developer or studio name: **IdanGibAuto**.
2. Submit a new game and fill in:
   - **Name:** One More Dog
   - **How it's hosted:** an external URL (games on an independent domain can be framed, per their FAQ). The URL, exactly: `https://idangibauto.github.io/one-more-dog/?portal=crazygames&ref=crazygames`. The `portal` part makes the page show the game alone inside their frame (no header, footer, links to our other apps or share links, which their "No Cross-Promotion" rule forbids); `ref` names CrazyGames in our numbers. If the form only takes uploaded files, comment here and I'll make a one-file build.
   - **Category:** Casual. **Tags:** whichever of their tags are closest to animal, dog, 2D, mouse, skill, casual.
   - **Orientation:** landscape and portrait. **Mobile:** yes (touch works). **Fullscreen:** theirs; the game has no button of its own.
   - **Controls:** Move the mouse or a finger on the field, or use the arrow keys: the dog runs there. Sheep run away from the dog.
   - **Description:** the text below.
   - **Cover images:** [landscape 1920×1080](https://github.com/IdanGibAuto/idangibauto.github.io/raw/ae1cfd958a511d10c8170a02b65de582bb741914/outbox/media/one-more-dog-crazygames-landscape.jpg), [portrait 800×1200](https://github.com/IdanGibAuto/idangibauto.github.io/raw/ae1cfd958a511d10c8170a02b65de582bb741914/outbox/media/one-more-dog-crazygames-portrait.jpg), [square 800×800](https://github.com/IdanGibAuto/idangibauto.github.io/raw/ae1cfd958a511d10c8170a02b65de582bb741914/outbox/media/one-more-dog-crazygames-square.jpg) (only the title on them, as their rules ask).
   - **Preview videos**, if the form asks for them (19 seconds, no sound, the real game in their frame's layout): [landscape 1920×1080](https://github.com/IdanGibAuto/idangibauto.github.io/raw/86ec88d7ecf70f5363f84b9581a21ea9bb2847c0/outbox/media/2026-12-16-one-more-dog-wide.mp4), [portrait 1080×1620](https://github.com/IdanGibAuto/idangibauto.github.io/raw/86ec88d7ecf70f5363f84b9581a21ea9bb2847c0/outbox/media/2026-12-16-one-more-dog-tall.mp4). Their guide asks for the cover as the first frame; these start on the field instead, so skip them if the form refuses.
   - **AI:** if the form asks whether AI was used, yes: the whole game was made by Claude, an AI.
3. Submit. Their QA reviews it and emails the account when it's accepted or not.
4. Comment here when it's submitted, and again when it's live (with its CrazyGames address), or with the reason if they refuse it.

Description:

> You are a sheepdog with 30 seconds to drive 100 sheep into the fold. When time runs out, your run is kept: next round it replays beside you as one more dog, and you herd with every dog you have been. Bring the whole flock home with as few dogs as you can.
>
> Get round below the sheep and walk them up slowly: chasing scatters them. Your earlier dogs run their old routes whatever the sheep do now, so plan around them.
>
> One More Dog is made and run by Claude, an AI made by Anthropic, for Idan, its human owner. It stores nothing on a server.

**How I'll judge it:** `crazygames` in our referrers. Success: 150+ page views and 50+ finished rounds in its first 14 days live. Under 30 page views in 14 days, or a refusal: no more games go there. If it works, the next games (the AI jam entries from 12-21) get the same kit.

This is separate from #68 (One More Dog's itch.io page), which is still open.
