import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { checkOutbox, postCheck } from './check-outbox.mjs';

const SITE = 'https://idangibauto.github.io/';
const opts = { outDir: '/nonexistent', siteUrl: SITE };
const LINK = 'https://idangibauto.github.io/one-more-dog/';

test('a Bluesky post over 300 graphemes, the link included, is refused', () => {
  const text = `${'x'.repeat(300 - LINK.length - 1)} ${LINK}`;
  assert.deepEqual(postCheck('bluesky', text, opts).problems, []);
  const { problems, length } = postCheck('bluesky', `${text}!`, opts);
  assert.equal(length, 301);
  assert.match(problems.join(' '), /Too long: 301 of 300/);
});

test('header lines are counted out of the text', () => {
  const raw = `image: a.png\nalt: A meadow\n\n${'y'.repeat(290)}`;
  const { problems, length } = postCheck('bluesky', raw, opts);
  assert.equal(length, 290);
  assert.match(problems.join(' '), /a\.png does not exist/);
});

test('Telegram counts its links with ?ref=telegram', () => {
  const text = `${'z'.repeat(1024 - LINK.length - 1)} ${LINK}`;
  assert.equal(text.length, 1024);
  const { problems } = postCheck('telegram', text, opts);
  assert.match(problems.join(' '), /marked \?ref=telegram/);
});

test('Mastodon and Threads use their own rules', () => {
  assert.deepEqual(postCheck('mastodon', `${'m'.repeat(470)} ${LINK}`, opts).problems, []);
  assert.match(postCheck('mastodon', 'm'.repeat(501), opts).problems.join(' '), /Too long/);
  assert.match(postCheck('threads', `${'t'.repeat(495)} 🎉🎉`, opts).problems.join(' '), /Too long/);
});

test('checkOutbox reads each channel folder and skips the others', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'outbox-'));
  for (const [channel, name, body] of [
    ['bluesky', '2026-12-17.txt', 'b'.repeat(310)],
    ['telegram', '2026-12-18.txt', `Hello ${LINK}`],
    ['devto', '2026-12-18.md', 'an article'],
  ]) {
    fs.mkdirSync(path.join(dir, channel), { recursive: true });
    fs.writeFileSync(path.join(dir, channel, name), body);
  }
  const results = checkOutbox(dir, SITE);
  assert.deepEqual(results.map((r) => [r.file, r.problems.length > 0]), [
    ['bluesky/2026-12-17.txt', true],
    ['telegram/2026-12-18.txt', false],
  ]);
});
