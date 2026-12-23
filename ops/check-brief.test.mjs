// check-brief.mjs: a new app's brief has every part PREPRODUCTION.md asks for.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { SCREENS, sampleBrief } from './brief.sample.mjs'
import { briefGaps } from './check-brief.mjs'

const ops = dirname(fileURLToPath(import.meta.url))
const one = (text, words, picture) => {
  const gaps = briefGaps(text, picture)
  assert.equal(gaps.length, 1, gaps.join('\n'))
  assert.match(gaps[0], words)
}

test('a whole brief has no gaps', () => assert.deepEqual(briefGaps(sampleBrief()), []))

test('the template has every heading, and nothing filled in', () => {
  const gaps = briefGaps(readFileSync(join(ops, '../briefs/TEMPLATE.md'), 'utf8'), () => null)
  assert.ok(gaps.length > 30, gaps.join('\n'))
  assert.deepEqual(gaps.filter((g) => g.startsWith('there is no')), [])
})

test('each thing left out is named', () => {
  const s = sampleBrief()
  one(s.replace(/\| \[Rival 5\].*\n/, ''), /4 rivals .* 5 needed/)
  one(s.replace(/### Concept 3[\s\S]*?(?=## 4)/, ''), /concepts: 2 of them/)
  one(s.replace(/\| Two \|.*\n/, ''), /prototypes: two/)
  one(s.replace(/- \*\*No-gos:.*\n/, ''), /"No-gos" is missing/)
  one(s.replace('![laptop](marbling/laptop.jpg)', ''), /4 screens drawn/)
  one(s.replace('6 Check | will pass', '6 Check | at risk'), /3 checks at risk/)
  one(s.replace('**Verdict:** Go', '**Verdict:** back to step 4'), /must start with "Go"/)
  one(s + '\nTODO\n', /TODO from the template/)
})

test('the pictures must be there, and light', () => {
  one(sampleBrief(), /marbling\/link\.jpg isn't there/, (f) => (f.endsWith('link.jpg') ? null : 1000))
  one(sampleBrief(), /marbling\/play\.jpg is over 300 KB/, (f) => (f.endsWith('play.jpg') ? 400_000 : 1000))
})

test('the command reads briefs/<app>.md in this folder', () => {
  const dir = mkdtempSync(join(tmpdir(), 'brief-'))
  const run = (...args) => spawnSync('node', [join(ops, 'check-brief.mjs'), ...args], { cwd: dir, encoding: 'utf8' })
  try {
    assert.equal(run('../etc').status, 2)
    assert.match(run('marbling').stderr, /isn't there: start it from briefs\/TEMPLATE\.md/)
    mkdirSync(join(dir, 'briefs/marbling'), { recursive: true })
    writeFileSync(join(dir, 'briefs/marbling.md'), sampleBrief())
    assert.equal(run('marbling').status, 1)
    for (const name of SCREENS) writeFileSync(join(dir, `briefs/marbling/${name}.jpg`), 'x')
    assert.equal(run('marbling').status, 0)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
