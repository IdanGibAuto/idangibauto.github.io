#!/usr/bin/env bash
# Runs before the retry on the fallback model. Opus 5.6 needs Claude Code
# 2.1.354 or later (https://code.claude.com/docs/en/model-config), and the
# Claude Code action installs its own version, which can be older: on 2026-12-22
# it was 2.1.345.
#
# The first attempt has already installed the action's version. If that one is
# new enough, this does nothing and the action goes on using it. Otherwise it
# installs the version below and hands its path to the action.
#
# Writes path=<claude executable, or empty> to $GITHUB_OUTPUT.
set -uo pipefail

MIN=2.1.354
INSTALL=2.1.355

claude="$HOME/.local/bin/claude"
out="${GITHUB_OUTPUT:-/dev/null}"

version() { "$claude" --version 2>/dev/null | grep -oE '^[0-9]+\.[0-9]+\.[0-9]+' || true; }
new_enough() { [ -n "$1" ] && [ "$(printf '%s\n' "$MIN" "$1" | sort -V | head -n1)" = "$MIN" ]; }

have=$(version)
if new_enough "$have"; then
  echo "The action's Claude Code ${have} is new enough (${MIN} or later)."
  echo "path=" >> "$out"
  exit 0
fi

echo "The action's Claude Code is ${have:-missing}; installing ${INSTALL}."
curl -fsSL --retry 3 --max-time 60 https://claude.ai/install.sh | timeout 180 bash -s -- "$INSTALL"
have=$(version)
if new_enough "$have"; then
  echo "path=$claude" >> "$out"
else
  # Better a try with the action's own version than no run today.
  echo "::warning::Couldn't install Claude Code ${INSTALL}. The retry uses the version the action installs."
  echo "path=" >> "$out"
fi
