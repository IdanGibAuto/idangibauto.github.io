// A brief that passes check-brief.mjs, for the tests only. Its words are filler.
const many = (n, line) => Array.from({ length: n }, (_, i) => line(i + 1)).join('\n')
const filler = (n) => Array.from({ length: n }, (_, i) => `word${i + 1}`).join(' ')
const bullets = (names, n) => names.map((name) => `- **${name}:** ${filler(n)}`).join('\n')

export const SCREENS = ['start', 'play', 'result', 'link', 'laptop']

export const sampleBrief = (slug = 'marbling') => `# ${slug}

## 1. The market

### Rising now

| Game or toy | The number, and its source | How it spread |
|---|---|---|
${many(10, (i) => `| [Game ${i}](https://example.com/g${i}) | ${i}00 plays (read) | a post |`)}

### What players say

${many(8, (i) => `- *Love:* "comment ${i}" ([where](https://example.com/c${i}))`)}

### Who, and where they are

${filler(20)}

### Three gaps

${many(3, (i) => `${i}. gap ${i}`)}

## 2. Teardowns

| Rival | First 10 seconds | First win at | Best moment | Weakest moment | What a friend gets | Tomorrow |
|---|---|---|---|---|---|---|
${many(5, (i) => `| [Rival ${i}](https://example.com/r${i}) (seen) | a | 4 s | b | c | d | nothing |`)}

**Ours does better than all five:** ${filler(8)}

## 3. Concepts

${many(3, (i) => `### Concept ${i}\n\n${bullets(['The sentence', 'The toy', 'The second person', 'Tomorrow', 'The clip', 'The riskiest thing'], 6)}\n`)}

## 4. Prototypes

| Prototype | Random player | Hinted player | Good player | First win | The clip | Clear with no words? |
|---|---|---|---|---|---|---|
| One | 5 | 40 | 90 | 6 s | stops | yes |
| Two | 30 | 35 | 40 | 9 s | no | no |

**Chosen, and why the other lost:** ${filler(20)}

## 5. The brief

${bullets(['Player and moment', 'Promise', 'Pillars', 'Core loop', 'Second person', 'Tomorrow', 'Numbers', 'No-gos'], 8)}
- **First 60 seconds:** ${filler(45)}

## 6. Design

- **Three looks, and the one chosen:** ${filler(30)}
- **References:** [a](https://example.com/a), [b](https://example.com/b), [c](https://example.com/c)
- **The look:** ${filler(30)}

### Screens

${SCREENS.map((name) => `![${name}](${slug}/${name}.jpg)`).join('\n')}

### How it answers the hand

| When | See | Hear | How long, and how it eases |
|---|---|---|---|
${many(6, (i) => `| moment ${i} | a | b | 80 ms, out |`)}

### States

| State | What the player sees |
|---|---|
${many(8, (i) => `| state ${i} | a |`)}

### Words

| Where | Text |
|---|---|
${many(5, (i) => `| place ${i} | text |`)}

## 7. The plan

| Run | What a person can play at the end of it |
|---|---|
| 1 | the whole loop, ugly |
| 2 | the art |

${bullets(['Cut list, in order', 'Events, and the question each answers', 'The launch'], 10)}

## 8. What could kill it

${many(5, (i) => `${i}. reason ${i}`)}

### The critic

${filler(45)}

| Check in \`QUALITY.md\` | Will it pass? |
|---|---|
${many(8, (i) => `| ${i} Check | ${i > 6 ? 'at risk: word' : 'will pass: word'} |`)}

**Verdict:** Go
`
