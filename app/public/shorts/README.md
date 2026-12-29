# Shorts builds

The page behind the YouTube Shorts, at https://idangibauto.github.io/shorts/: a grid of links, one tile per build. A tile opens that build's own page, where it runs live with its prompt and code to copy. Nothing runs on the grid itself.

Idan looks after this folder himself. It is not one of the store's apps, so the daily runs should leave it as it is.

## Add an episode

1. Make a folder in `episodes/`, for example `episodes/003-my-build/`.
2. Put two files in it: `index.html` (the code, exactly as in the video) and `prompt.txt` (the prompt; an empty line between two prompts).
3. Add the episode to `episodes.json`:
   - `number`, `title` and `folder`
   - `kind`: `Tool`, `Game` or `Effect`, for the filter buttons
   - `short`: the link to the Short. Leave it out until the Short has one; the page then shows no "Watch the Short" button
   - `width` and `height`: the size the demo is drawn at
   - `hint` (under the demo) and `about` (under the prompt), both optional

A new episode gets its tile by itself: the tile leads with the `title` and shows the `kind` under it, so it needs no picture or other file. The page does not show episode numbers to visitors; the number only orders the builds (highest first) and makes the address.

A tile can show a picture instead of the name: put a still frame of the running build in the episode's folder and name the file in a `thumb` field. Every picture in the site must also be listed in `app/src/notices.ts`, which is outside this folder, or the tests fail. So add one only when Idan asks for it. The filter buttons appear once there are two kinds, and the search box once there are six episodes.

Each build has its own address, for example https://idangibauto.github.io/shorts/#002. These addresses are in shared links, so they must keep working.

There is no build step: the page reads these files when it opens. To put a change online, merge it to main and run the "Deploy site" workflow.
