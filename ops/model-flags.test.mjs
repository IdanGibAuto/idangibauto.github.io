// The model the daily run uses, and the one it retries on.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./model-flags.sh', import.meta.url));

function flags(args, env = {}) {
  return execFileSync('bash', [script, ...args], {
    env: { PATH: process.env.PATH, ...env },
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  }).trim();
}

test('the fallback is Opus 5.6 at xhigh effort', () => {
  assert.equal(flags(['fallback'], { CLAUDE_MODEL: 'claude-fable-5-2' }), '--model claude-opus-5-6 --effort xhigh');
  // An unset repository variable arrives as an empty string.
  assert.equal(
    flags(['fallback'], { CLAUDE_MODEL: 'claude-fable-5-2', CLAUDE_FALLBACK_MODEL: '', CLAUDE_FALLBACK_EFFORT: '' }),
    '--model claude-opus-5-6 --effort xhigh',
  );
});

test('the repository variables change the fallback or turn it off', () => {
  const env = { CLAUDE_MODEL: 'claude-fable-5-2' };
  assert.equal(
    flags(['fallback'], { ...env, CLAUDE_FALLBACK_MODEL: 'claude-opus-5-5', CLAUDE_FALLBACK_EFFORT: 'high' }),
    '--model claude-opus-5-5 --effort high',
  );
  assert.equal(flags(['fallback'], { ...env, CLAUDE_FALLBACK_MODEL: 'none' }), '');
});

test('no fallback when the run is already on that model', () => {
  for (const model of ['', 'opus', 'claude-opus-5-6', 'claude-opus-5-6[1m]']) {
    assert.equal(flags(['fallback'], { CLAUDE_MODEL: model }), '');
  }
});

test('the primary model is left as the repository variables say', () => {
  assert.equal(flags([], { CLAUDE_MODEL: 'claude-fable-5-2', CLAUDE_EFFORT: 'high' }), '--model claude-fable-5-2 --effort high');
  assert.equal(flags([]), '');
});
