// The accounts' shared profile picture (Idan chose it on 2026-12-12): the files
// the profile workflows upload must be ones the platforms take.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { AVATAR, MAX_AVATAR_BYTES, avatarProblem } from './bluesky-profile.mjs';
import { PHOTO } from './telegram-profile.mjs';

// A PNG's first 24 bytes, with this width and height.
function pngHead(width, height, extra = 0) {
  const b = Buffer.alloc(24 + extra);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(b, 0);
  b.writeUInt32BE(width, 16);
  b.writeUInt32BE(height, 20);
  return b;
}

// A JPEG's width and height, from its first frame header.
function jpegSize(b) {
  let i = 2;
  while (i < b.length) {
    const marker = b[i + 1];
    const len = b.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xc3) return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  return null;
}

test('the Bluesky picture is a square PNG of at least 400 px under 1 MB', () => {
  assert.equal(avatarProblem(fs.readFileSync(AVATAR)), null);
});

test('avatarProblem refuses what Bluesky would refuse', () => {
  assert.match(avatarProblem(Buffer.from('GIF89a, not a png at all')), /not a PNG/);
  assert.match(avatarProblem(pngHead(1024, 512)), /square/);
  assert.match(avatarProblem(pngHead(200, 200)), /at least 400/);
  assert.match(avatarProblem(pngHead(1024, 1024, MAX_AVATAR_BYTES)), /at most/);
  assert.equal(avatarProblem(pngHead(1024, 1024)), null);
});

test('the Telegram channel photo is a square JPEG Telegram takes', () => {
  const b = fs.readFileSync(PHOTO);
  assert.ok(b[0] === 0xff && b[1] === 0xd8, 'it is a JPEG');
  assert.ok(b.length < 10_000_000, 'under 10 MB');
  const size = jpegSize(b);
  assert.ok(size, 'it has a frame header');
  assert.equal(size.width, size.height);
  assert.ok(size.width >= 160, 'at least 160 px');
});
