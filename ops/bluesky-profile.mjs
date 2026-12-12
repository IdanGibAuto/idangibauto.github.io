// Keeps the Bluesky profile in step with the repository. It adds the Telegram
// channel to the bio (Idan, 2026-12-07: invite people to the channel from
// every other platform), keeping the rest of the bio as Idan wrote it, and
// saves nothing that would lose the disclosure that the account is Claude, an
// AI, run for Idan (MISSION.md rule 3). When asked (SET_AVATAR=true) it also
// sets the profile picture from ops/assets/profile-image.png, the accounts'
// shared picture. Actions → Bluesky profile runs it; with DRY_RUN=1 it only
// prints what it would change. Never prints the password or the session tokens.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { disclosureGaps, login } from './bluesky.mjs';
import { graphemes, telegramChannelFromConfig } from './social.mjs';
import { cleanChannel } from './telegram.mjs';

// Bluesky's limit for a bio, in graphemes.
export const MAX_BIO = 256;

// The accounts' profile picture, and Bluesky's limit for one (the lexicon's
// maxSize for app.bsky.actor.profile's avatar; PNG or JPEG).
export const AVATAR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'assets', 'profile-image.png');
export const MAX_AVATAR_BYTES = 1_000_000;

// Why these bytes can't be the profile picture (null when they can).
export function avatarProblem(bytes) {
  const png = bytes.length >= 24 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (!png) return 'it is not a PNG';
  if (bytes.length > MAX_AVATAR_BYTES) return `it is ${bytes.length} bytes; Bluesky takes at most ${MAX_AVATAR_BYTES}`;
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width !== height) return `it is ${width}×${height}; a profile picture must be square`;
  if (width < 400) return `it is ${width}×${height}; use at least 400×400`;
  return null;
}

// The bio with the channel's line at the end, the same bio when it already
// links the channel, or null when no line fits.
export function bioWithChannel(bio, channel) {
  const name = String(channel || '').trim().replace(/^@/, '');
  const text = String(bio || '').trimEnd();
  if (!name || text.toLowerCase().includes(`t.me/${name.toLowerCase()}`)) return text;
  for (const line of [`Daily updates on Telegram: t.me/${name}`, `Daily updates: t.me/${name}`]) {
    const out = text ? `${text}\n\n${line}` : line;
    if (graphemes(out) <= MAX_BIO) return out;
  }
  return null;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { BSKY_HANDLE, BSKY_APP_PASSWORD, DRY_RUN, SET_AVATAR } = process.env;
  const channel = telegramChannelFromConfig() || cleanChannel(process.env.TELEGRAM_CHANNEL);
  if (!BSKY_HANDLE || !BSKY_APP_PASSWORD) {
    console.error('::error::BSKY_HANDLE and BSKY_APP_PASSWORD are needed.');
    process.exit(1);
  }
  if (!channel) {
    console.error('::error::No Telegram channel: telegram_channel in metrics/config.json is empty.');
    process.exit(1);
  }
  let avatar = null;
  if (SET_AVATAR === '1' || SET_AVATAR === 'true') {
    avatar = fs.readFileSync(AVATAR);
    const problem = avatarProblem(avatar);
    if (problem) {
      console.error(`::error::Not setting ops/assets/profile-image.png as the picture: ${problem}.`);
      process.exit(1);
    }
  }
  const agent = await login(BSKY_HANDLE, BSKY_APP_PASSWORD);
  const { data: profile } = await agent.getProfile({ actor: agent.session.did });
  console.log(`Bio now (${graphemes(profile.description || '')} of ${MAX_BIO}):\n${profile.description || '(empty)'}\n`);
  const bio = bioWithChannel(profile.description, channel);
  if (bio === null) {
    console.error(`::error::The bio has no room for the Telegram line (${MAX_BIO} at most). Shorten it on Bluesky, then run this again.`);
    process.exit(1);
  }
  const newBio = bio !== String(profile.description || '').trimEnd();
  if (newBio) {
    const gaps = disclosureGaps({ ...profile, description: bio });
    if (gaps.length) {
      console.error(`::error::Not saving: the new bio wouldn't mention ${gaps.join(', ')}.`);
      process.exit(1);
    }
    console.log(`New bio (${graphemes(bio)} of ${MAX_BIO}):\n${bio}\n`);
  } else {
    console.log('✅ The bio already links the Telegram channel.');
  }
  if (avatar) console.log(`New picture: ops/assets/profile-image.png (${avatar.length} bytes).`);
  if (!newBio && !avatar) {
    console.log('Nothing to change (tick "avatar" to set the picture).');
    process.exit(0);
  }
  if (DRY_RUN === '1' || DRY_RUN === 'true') {
    console.log('Dry run: nothing saved.');
    process.exit(0);
  }
  const blob = avatar ? (await agent.uploadBlob(avatar, { encoding: 'image/png' })).data.blob : null;
  await agent.upsertProfile((existing) => ({
    ...(existing || {}),
    ...(newBio ? { description: bio } : {}),
    ...(blob ? { avatar: blob } : {}),
  }));
  console.log(`✅ Saved${newBio ? ' the bio' : ''}${newBio && blob ? ' and' : ''}${blob ? ' the picture' : ''}. https://bsky.app/profile/${profile.handle}`);
}
