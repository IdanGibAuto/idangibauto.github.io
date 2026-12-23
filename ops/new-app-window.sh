#!/usr/bin/env bash
# The two-week window for Claude's own new apps (Idan, 2026-12-23: one every
# two weeks). A window starts on a Monday, Asia/Jerusalem time, and lasts 14
# days; the first starts on 2026-12-28, so the next ones start on 2027-01-11,
# 2027-01-25 and so on.
#
#   new-app-window.sh start [YYYY-MM-DD]   the Monday this window started
#   new-app-window.sh next [YYYY-MM-DD]    the Monday the next window starts
#   new-app-window.sh day [YYYY-MM-DD]     what that day is, in words, for the run's prompt
#
# Without a date it uses today. guard.sh and daily-cycle.yml both ask this
# script, so the rule Claude reads and the rule that is enforced can't differ.
set -euo pipefail

first=2026-12-28
what="${1:?start, next or day}"
today="${2:-$(TZ=Asia/Jerusalem date +%F)}"

# Noon UTC, so no clock change can move a date.
seconds() { date -u -d "$1T12:00:00Z" +%s; }
days=$(( ($(seconds "$today") - $(seconds "$first")) / 86400 ))
into=$(( (days % 14 + 14) % 14 ))
start=$(date -u -d "@$(( $(seconds "$today") - into * 86400 ))" +%F)
next=$(date -u -d "@$(( $(seconds "$start") + 14 * 86400 ))" +%F)

case "$what" in
  start) echo "$start" ;;
  next) echo "$next" ;;
  day)
    if [ "$into" -eq 0 ]; then echo "new-app day"
    elif [ "$into" -lt 7 ]; then echo "week 1 of 2: design and build the new app and show the others; the next new-app day is $next"
    else echo "week 2 of 2: show the apps, scout for the next one in one run, start no new one; the next new-app day is $next"
    fi ;;
  *) echo "new-app-window.sh: unknown word '$what'" >&2; exit 1 ;;
esac
