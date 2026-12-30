# Shorts builds

The page behind the YouTube Shorts, at https://idangibauto.github.io/shorts/: a grid of links, one tile per build. A tile opens that build's own page, where it runs live with its prompt and code to copy. Nothing runs on the grid itself.

Idan looks after this folder himself. It is not one of the store's apps, so the daily runs should leave it as it is.

## Add an episode

1. Make a folder in `episodes/`, for example `episodes/003-my-build/`.
2. Put three files in it: `index.html` (the code, exactly as in the video), `prompt.txt` (the prompt; an empty line between two prompts; a line with no letters or digits, such as a row of a picture typed in the prompt, keeps its own line on the page) and `thumb.jpg` (the picture on the build's tile: a real still frame of `index.html` running at its own `width` and `height`, at a moment that shows the finished build, saved as a JPEG).
3. Add the episode to `episodes.json`:
   - `number`, `title` and `folder`
   - `thumb`: the picture's file name, `thumb.jpg`
   - `kind`: `Tool`, `Game` or `Effect`, for the filter buttons
   - `short`: the link to the Short. Leave it out until the Short has one; the tile and the build's page then show no "Watch the video" button, and it appears by itself once the link is added
   - `width` and `height`: the size the demo is drawn at
   - `hint` (under the demo) and `about` (under the prompt), both optional
   - `attached`: only for a prompt that was sent together with a file, for example `"attached": "cart.js"`. Put that file in the episode's folder; the build's page links it under the prompt, so a visitor can send the same file with the prompt
   - `stack`: only for a build that loads a library. The line above the code says "N lines, one file, no libraries"; with `stack` it ends with that text instead, for example `"stack": "three.js from a CDN"`. Such a build's `about` also says that it loads three.js from the internet (jsDelivr), because the visitor's browser fetches it from there when the build opens

4. List the picture in `OWN_ASSETS` in `app/src/notices.ts`, with one line like the one for episode 002. The site's tests fail for a picture that is not listed there. This line is the only change an episode makes outside this folder (Idan agreed to it on 2026-12-29).

The tile shows the picture, then the `title` and the `kind`. Without a `thumb` it shows the title in the picture's place. The page does not show episode numbers to visitors; the number only orders the builds (highest first) and makes the address.

The filter buttons appear once there are two kinds, and the search box once there are six episodes.

Each build has its own address, for example https://idangibauto.github.io/shorts/#002. These addresses are in shared links, so they must keep working.

There is no build step: the page reads these files when it opens. To put a change online, merge it to main and run the "Deploy site" workflow.

## Visitor count

The page counts its visits with GoatCounter, the same cookieless counter as the rest of the site (Idan chose it on 2026-12-30). The numbers are at https://idangibauto.goatcounter.com/?filter=%2Fshorts%2F.

- `index.html` loads GoatCounter's script and sends one view for the grid (`/shorts/`) and one for each build a visitor opens (`/shorts/#004`), so the list of pages there shows which builds people open. The first view of a visit carries where the visitor came from.
- The builds in `episodes/` stay exactly as in the videos and count nothing themselves.
- An address with `?no-analytics`, such as https://idangibauto.github.io/shorts/?no-analytics#004, counts nothing. Use it for your own visits.
- A link with `?ref=`, such as https://idangibauto.github.io/shorts/?ref=youtube#004, shows up under that name in the list of referrers. Apps often open a link without saying where it came from, so this is the sure way to tell.
- No cookies, and nothing is stored in the visitor's browser. A visitor who blocks counters (many ad blockers do) is not counted.
- These views land in the same GoatCounter site as the store's apps, so they also appear in the totals and referrers under `metrics/`. They never count toward an app's weekly users.
