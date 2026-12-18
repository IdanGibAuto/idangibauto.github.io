// Checks what is queued in outbox/ the way process-outbox.mjs will read it,
// before it goes out, so a post isn't refused hours later for a rule Claude
// could have checked (2026-12-17's Bluesky post was refused at 310 of 300
// characters). Each post's header lines and media, then its length on its
// own channel, counted as the pipeline counts it:
//   Bluesky   300 graphemes, the link included
//   Mastodon  500, a link counts as 23 (plus mentions and hashtags)
//   Threads   500, an emoji counts as several, at most 5 links
//   Telegram  1,024 UTF-16 units with its links marked ?ref=telegram
// Claude runs it before the last commit of a run (CLAUDE.md, step 7):
//
//   node ops/check-outbox.mjs
//
// It prints one line per queued post and exits 1 when any would be refused
// or would go out without its clip or picture. It needs no packages.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as masto from './mastodon.mjs';
import * as telegram from './telegram.mjs';
import * as threads from './threads.mjs';
import { graphemes, loadImages, loadVideo, parsePost, siteUrlFromConfig, tagSiteLinks } from './social.mjs';

export const BLUESKY_MAX = 300;

// What would stop this post on this channel, or leave it without its media.
export function postCheck(channel, raw, { outDir, siteUrl }) {
  const post = parsePost(raw);
  const problems = [...post.problems];
  if (post.text) {
    if (channel === 'bluesky') {
      const n = graphemes(post.text);
      if (n > BLUESKY_MAX) problems.push(`Too long: ${n} of ${BLUESKY_MAX} characters, the link included.`);
    } else if (channel === 'mastodon') {
      problems.push(...masto.postProblems(post.text));
    } else if (channel === 'threads') {
      problems.push(...threads.postProblems(tagSiteLinks(post.text, siteUrl, 'threads')));
    } else if (channel === 'telegram') {
      problems.push(...telegram.postProblems(post.text));
      const tagged = tagSiteLinks(post.text, siteUrl, 'telegram');
      if (!problems.length && tagged.length > telegram.MAX_CHARS) {
        problems.push(`Too long with its links marked ?ref=telegram: ${tagged.length} of ${telegram.MAX_CHARS} characters.`);
      }
    }
  }
  problems.push(...loadImages(outDir, post.images).problems, ...loadVideo(outDir, post.video).problems);
  return { problems, length: post.text ? lengthOn(channel, post.text, siteUrl) : 0 };
}

function lengthOn(channel, text, siteUrl) {
  if (channel === 'telegram') return tagSiteLinks(text, siteUrl, 'telegram').length;
  if (channel === 'threads') return threads.threadsLength(tagSiteLinks(text, siteUrl, 'threads'));
  return graphemes(text);
}

const LIMIT = { bluesky: BLUESKY_MAX, mastodon: masto.MAX_CHARS, threads: threads.MAX_CHARS, telegram: telegram.MAX_CHARS };

export function checkOutbox(outDir, siteUrl) {
  const results = [];
  for (const channel of Object.keys(LIMIT)) {
    const dir = path.join(outDir, channel);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).sort()) {
      const file = path.join(dir, f);
      if (f.startsWith('.') || !fs.statSync(file).isFile()) continue;
      results.push({ channel, file: `${channel}/${f}`, ...postCheck(channel, fs.readFileSync(file, 'utf8'), { outDir, siteUrl }) });
    }
  }
  return results;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const outDir = path.resolve('outbox');
  const results = checkOutbox(outDir, siteUrlFromConfig());
  if (!results.length) console.log('Nothing queued on Bluesky, Mastodon, Threads or Telegram.');
  for (const r of results) {
    const head = `${r.problems.length ? 'FIX' : 'ok '} outbox/${r.file}: ${r.length} of ${LIMIT[r.channel]}`;
    console.log(r.problems.length ? `${head}\n    ${r.problems.join('\n    ')}` : head);
  }
  if (results.some((r) => r.problems.length)) process.exit(1);
}
