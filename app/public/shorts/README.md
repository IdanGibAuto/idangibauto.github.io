# Shorts builds

The page behind the YouTube Shorts, at https://idangibauto.github.io/shorts/: every build runs live, with its prompt and code to copy.

Idan looks after this folder himself. It is not one of the store's apps, so the daily runs should leave it as it is.

## Add an episode

1. Make a folder in `episodes/`, for example `episodes/003-my-build/`.
2. Put two files in it: `index.html` (the code) and `prompt.txt` (the prompt).
3. Add the episode at the top of `episodes.json`. `width` and `height` are the size the demo is drawn at.

There is no build step: the page reads these files when it opens. To put a change online, merge it to main and run the "Deploy site" workflow.
