// The new-app limit in guard.sh: one app of Claude's own every two weeks, in
// windows that start on Monday 2026-12-28 (new-app-window.sh), plus the apps
// Idan asks for, each with a complete brief (check-brief.mjs). Each test builds a small git repository and runs the guard.
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { SCREENS, sampleBrief } from './brief.sample.mjs'

const ops = dirname(fileURLToPath(import.meta.url))
const TAG = 'VLggYZMFdEfIuKBPd70NtVpqQX-PVGxG_rbzrk9CiCM'

/** Runs the guard over a run that takes the store from `before` to `after` on `today`. */
function guard({ before, after, today, journal = '# Journal\n', brief = sampleBrief }) {
  const dir = mkdtempSync(join(tmpdir(), 'guard-'))
  const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', ...args], { cwd: dir, encoding: 'utf8' }).trim()
  const write = (apps) => {
    mkdirSync(join(dir, 'app'), { recursive: true })
    writeFileSync(join(dir, 'app/index.html'), `<meta content="${TAG}" />`)
    writeFileSync(join(dir, 'JOURNAL.md'), journal)
    writeFileSync(join(dir, 'app/apps.json'), JSON.stringify({ apps }))
    for (const { slug } of apps) {
      mkdirSync(join(dir, 'app', slug), { recursive: true })
      writeFileSync(join(dir, 'app', slug, 'index.html'), slug)
      mkdirSync(join(dir, 'briefs', slug), { recursive: true })
      for (const name of SCREENS) writeFileSync(join(dir, 'briefs', slug, `${name}.jpg`), 'x')
      if (brief) writeFileSync(join(dir, `briefs/${slug}.md`), brief(slug))
    }
    git('add', '-A')
    git('commit', '-q', '-m', 'x')
    return git('rev-parse', 'HEAD')
  }
  try {
    git('init', '-q')
    const base = write(before)
    write(after)
    const run = spawnSync('bash', [join(ops, 'guard.sh')], { cwd: dir, encoding: 'utf8', env: { ...process.env, BASE_SHA: base, GUARD_TODAY: today, GUARD_REPORT: join(dir, 'report.txt') } })
    return { code: run.status, out: run.stdout + run.stderr }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

const app = (slug, launched, more = {}) => ({ slug, launched, ...more })
const fuzz = app('fuzz-cut', '2026-12-21')
const marbling = app('marbling', '2026-12-28')

const refused = (run, words) => {
  assert.equal(run.code, 2, run.out)
  assert.match(run.out, words)
}

test('an app may launch on 2026-12-28, a week after the last weekly one', () => {
  const run = guard({ before: [fuzz], after: [fuzz, marbling], today: '2026-12-28' })
  assert.equal(run.code, 0, run.out)
})

test('no app of its own in the rest of the weekly era', () => {
  refused(guard({ before: [fuzz], after: [fuzz, app('early', '2026-12-27')], today: '2026-12-27' }), /waits for Monday 2026-12-28/)
})

test('a second app in the same two weeks is refused, also on the Monday between', () => {
  for (const today of ['2026-12-31', '2027-01-04', '2027-01-10']) {
    refused(guard({ before: [fuzz, marbling], after: [fuzz, marbling, app('second', today)], today }), /\(marbling\) already launched.*waits for Monday 2027-01-11/)
  }
})

test('the next two weeks open on 2027-01-11', () => {
  const run = guard({ before: [fuzz, marbling], after: [fuzz, marbling, app('third', '2027-01-11')], today: '2027-01-11' })
  assert.equal(run.code, 0, run.out)
})

test('an app Idan asked for comes on top, and does not use up the two weeks', () => {
  const asked = app('asked', '2027-01-05', { requested_by_idan: true })
  const journal = '- **New app requested by Idan on 2027-01-05.** Build it.\n'
  const onTop = guard({ before: [marbling], after: [marbling, asked], today: '2027-01-05', journal })
  assert.equal(onTop.code, 0, onTop.out)
  const own = guard({ before: [asked], after: [asked, app('own', '2027-01-06')], today: '2027-01-06', journal })
  assert.equal(own.code, 0, own.out)
  refused(guard({ before: [marbling], after: [marbling, asked], today: '2027-01-05' }), /no "New app requested by Idan" line/)
})

test('two new apps in one run are refused', () => {
  refused(guard({ before: [fuzz], after: [fuzz, marbling, app('twin', '2026-12-28')], today: '2026-12-28' }), /2 new apps added in one run/)
})

test('an app whose brief is missing or unfinished is refused, also one Idan asked for', () => {
  const run = { before: [fuzz], after: [fuzz, marbling], today: '2026-12-28' }
  refused(guard({ ...run, brief: null }), /its brief isn't complete .*briefs\/marbling\.md isn't there/)
  refused(guard({ ...run, brief: (slug) => sampleBrief(slug).replace('## 4. Prototypes', '## Notes') }), /there is no "## 4\. Prototypes"/)
  const asked = app('asked', '2027-01-05', { requested_by_idan: true })
  refused(guard({ before: [marbling], after: [marbling, asked], today: '2027-01-05', journal: '- **New app requested by Idan on 2027-01-05.** Build it.\n', brief: null }), /new app "asked": its brief isn't complete/)
})

test('new-app-window.sh says where in the two weeks a day is', () => {
  const day = (date) => execFileSync('bash', [join(ops, 'new-app-window.sh'), 'day', date], { encoding: 'utf8' }).trim()
  assert.equal(day('2026-12-28'), 'new-app day')
  assert.match(day('2027-01-03'), /^week 1 of 2: .*2027-01-11$/)
  assert.match(day('2027-01-04'), /^week 2 of 2: .*2027-01-11$/)
  assert.equal(day('2027-01-11'), 'new-app day')
  assert.match(day('2026-12-24'), /^week 2 of 2: .*2026-12-28$/)
})
