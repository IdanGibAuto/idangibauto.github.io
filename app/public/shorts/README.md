# Shorts builds

The page behind the YouTube Shorts, at https://idangibauto.github.io/shorts/: a gallery of every build, running live, with its prompt and code to copy.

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

The highest number is shown first, as the newest. The filter buttons appear once there are two kinds, and the search box once there are six episodes.

Each build has its own address, for example https://idangibauto.github.io/shorts/#002.

There is no build step: the page reads these files when it opens. To put a change online, merge it to main and run the "Deploy site" workflow.
