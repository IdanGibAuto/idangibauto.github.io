// Is a new app's brief complete? Idan, 2026-12-23: the research, planning and
// design before a build should be deeper and more professional. The steps are in
// PREPRODUCTION.md, the shape in briefs/TEMPLATE.md. This counts what can be
// counted; it can't tell a good brief from a bad one.
//
//   node ops/check-brief.mjs <app-name>    briefs/<app-name>.md, in this folder
//
// Exit 0: complete. Exit 1: a line for each thing that is missing. guard.sh
// runs it (its copy from main) when a run puts a new app in the store.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const MAX_PICTURE = 300_000

/** The text under a heading, down to the next one of the same level or higher. */
export function section(text, title, level = 2) {
  const lines = text.split('\n')
  const start = lines.findIndex((l) => l.startsWith('#'.repeat(level) + ' ') && l.slice(level + 1).trim().toLowerCase().startsWith(title.toLowerCase()))
  if (start < 0) return null
  const end = lines.findIndex((l, i) => i > start && /^#+ /.test(l) && l.indexOf(' ') <= level)
  return lines.slice(start + 1, end < 0 ? undefined : end).join('\n').trim()
}

/** A table's rows, without its header, each as its cells. */
export function rows(text) {
  const lines = (text ?? '').split('\n').filter((l) => l.trim().startsWith('|'))
  return lines
    .map((l) => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map((c) => c.trim()))
    .filter((_, i, all) => i > 0 && !all[i].every((c) => /^:?-+:?$/.test(c)))
}

const links = (text) => new Set((text ?? '').match(/https?:\/\/[^\s)>\]]+/g) ?? []).size
const items = (text) => (text ?? '').split('\n').filter((l) => /^\s*(?:[-*]|\d+\.)\s+\S/.test(l)).length
const words = (text) => (text ?? '').split(/\s+/).filter(Boolean).length

/** What follows a bold label, down to the next label at the start of a line, a heading or the end. */
export function label(text, name) {
  const safe = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const m = new RegExp(`^(?:[-*] )?\\*\\*${safe}[^*\\n]*\\*\\*([\\s\\S]*?)(?=\\n(?:[-*] )?\\*\\*|\\n#|$(?![\\s\\S]))`, 'im').exec(text ?? '')
  return m ? m[1].replace(/^\s*:?\s*/, '').trim() : null
}

/** What a brief still lacks, in words. `picture(file)` gives a picture's size in bytes, or null when there is none. */
export function briefGaps(text, picture = () => 0) {
  const gaps = []
  const need = (ok, what) => { if (!ok) gaps.push(what) }
  const part = (n, name) => {
    const s = section(text, `${n}. ${name}`)
    need(s !== null, `there is no "## ${n}. ${name}"`)
    return s ?? ''
  }
  const says = (s, where, names, least = 4) => {
    for (const name of names) need(words(label(s, name)) >= least, `${where}: "${name}" is missing or says almost nothing`)
  }

  need(!/\bTODO\b/.test(text), 'a TODO from the template is still there')

  const market = part(1, 'The market')
  const rising = rows(section(market, 'Rising now', 3))
  need(rising.length >= 10, `the market: ${rising.length} rising games or toys, 10 needed`)
  const said = section(market, 'What players say', 3)
  need(items(said) >= 8, `the market: ${items(said)} things players say, 8 needed`)
  need(links(said) >= 4, `the market: what players say comes from ${links(said)} pages, 4 needed`)
  need(words(section(market, 'Who', 3)) >= 15, 'the market: who it is for, and where they are, is missing')
  need(items(section(market, 'Three gaps', 3)) >= 3, 'the market: three gaps are needed')

  const tears = part(2, 'Teardowns')
  const played = rows(tears).filter((r) => links(r[0]) && r.filter(Boolean).length >= 6)
  need(played.length >= 5, `teardowns: ${played.length} rivals with a link and every column filled in, 5 needed`)
  says(tears, 'teardowns', ['Ours does better'])

  const concepts = part(3, 'Concepts')
  const names = concepts.split('\n').filter((l) => l.startsWith('### ')).map((l) => l.slice(4).trim())
  need(names.length >= 3, `concepts: ${names.length} of them, 3 needed`)
  for (const name of names) says(section(concepts, name, 3), `concept "${name}"`, ['The sentence', 'The toy', 'The second person', 'Tomorrow', 'The clip', 'The riskiest thing'])

  const protos = part(4, 'Prototypes')
  need(rows(protos).filter((r) => r.filter(Boolean).length >= 6).length >= 2, 'prototypes: two, each with what the three stand-in players did, are needed')
  says(protos, 'prototypes', ['Chosen'], 15)

  const brief = part(5, 'The brief')
  says(brief, 'the brief', ['Player and moment', 'Promise', 'Pillars', 'Core loop', 'Second person', 'Tomorrow', 'Numbers', 'No-gos'], 5)
  says(brief, 'the brief', ['First 60 seconds'], 40)

  const design = part(6, 'Design')
  says(design, 'design', ['Three looks', 'The look'], 25)
  need(links(label(design, 'References')) >= 3, 'design: three references, each with a link, are needed')
  const pictures = [...(section(design, 'Screens', 3) ?? '').matchAll(/!\[([^\]]+)\]\(([^)\s]+)\)/g)]
  need(pictures.length >= 5, `design: ${pictures.length} screens drawn, 5 needed (start, mid-play, result and an opened link on a phone; mid-play on a laptop)`)
  for (const [, , file] of pictures) {
    const size = picture(file)
    need(size !== null, `design: the picture ${file} isn't there`)
    need(!(size > MAX_PICTURE), `design: the picture ${file} is over ${MAX_PICTURE / 1000} KB`)
  }
  const answers = rows(section(design, 'How it answers the hand', 3)).filter((r) => r.filter(Boolean).length >= 4)
  need(answers.length >= 6, `design: ${answers.length} answers to the hand, 6 needed`)
  const states = rows(section(design, 'States', 3)).length
  need(states >= 8, `design: ${states} states, 8 needed`)
  need(rows(section(design, 'Words', 3)).length >= 5, "design: the app's words are missing")

  const plan = part(7, 'The plan')
  need(rows(plan).length >= 2, 'the plan: what can be played at the end of each run is missing')
  says(plan, 'the plan', ['Cut list', 'Events', 'The launch'], 8)

  const kill = part(8, 'What could kill it')
  need(items(kill.split('\n### ')[0]) >= 5, 'what could kill it: five reasons are needed')
  const critic = section(kill, 'The critic', 3)
  need(words(critic?.split('\n|')[0]) >= 40, 'the critic: the case against the app is missing')
  need(rows(critic).filter((r) => /^[1-8]\b/.test(r[0]) && r[1]).length >= 8, 'the critic: a verdict on each of the eight checks is needed')
  const risky = rows(critic).filter((r) => /at risk/i.test(r[1] ?? '')).length
  need(risky <= 2, `the critic: ${risky} checks at risk, and more than two is not a Go`)
  need(/^go\b/i.test(label(kill, 'Verdict') ?? ''), 'the critic: the verdict must start with "Go"')
  return gaps
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const app = process.argv[2]
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(app ?? '')) {
    console.error('Usage: node ops/check-brief.mjs <app-name>')
    process.exit(2)
  }
  const file = path.join('briefs', `${app}.md`)
  if (!fs.existsSync(file)) {
    console.error(`${file} isn't there: start it from briefs/TEMPLATE.md (PREPRODUCTION.md says how)`)
    process.exit(1)
  }
  const size = (name) => {
    const at = path.resolve('briefs', name)
    return at.startsWith(path.resolve('briefs') + path.sep) && fs.existsSync(at) ? fs.statSync(at).size : null
  }
  const gaps = briefGaps(fs.readFileSync(file, 'utf8'), size)
  for (const gap of gaps) console.error(`- ${gap}`)
  console.log(gaps.length ? `${file}: ${gaps.length} to go.` : `${file} is complete. Now read it as a critic would.`)
  process.exit(gaps.length ? 1 : 0)
}
