#!/bin/bash
# Run a scripted in-browser self-test in headless Chrome and save a screenshot.
#
#   tools/selftest.sh <scenario> [timeout_seconds]
#   W=390 H=844 tools/selftest.sh home        # phone-sized viewport
#   CLEAN=1 tools/selftest.sh home              # no log overlay, for README screenshots
#   GAME_PORT=8799 tools/selftest.sh home       # if 8766 is already used by something else
#
# Scenarios (see src/app/debug.js → selftest()):
#   home, cabinet, garage, garage-style, pets, daily-chest, levelup, results-look,
#   concepts-<mode>, look-<mode>-<concept>               e.g. look-memory-phonics (screenshot mid-play)
#   mode-<mode>-<concept>[-wrong]                        auto-plays a whole round, prints the medal/award
#       modes: race quest balloon memory lightning      e.g. mode-quest-math, mode-balloon-math-wrong
#   fullrace, countdown-pause, exit-during-go, parent-words, parent-privacy, explorer-<tab>, race-<vehicle-id>,
#   gate-<type>-<concept>-<look|solve|wrong2|spell|misses> e.g. gate-choice-math-wrong2
#   src-<source>-<concept>                               e.g. src-time-shapes
# Screenshots go to tools/out/<scenario>-<W>.png. Needs Google Chrome and python3.
set -u
cd "$(dirname "$0")/.."
SCENARIO=${1:?usage: tools/selftest.sh <scenario> [timeout]}
TIMEOUT=${2:-40}
export W=${W:-1400} H=${H:-1000}
GAME_PORT=${GAME_PORT:-8766}
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PROFILE="${TMPDIR:-/tmp}/brp-selftest-profile"
mkdir -p tools/out

# Start the game server if it isn't running
if ! lsof -iTCP:$GAME_PORT -sTCP:LISTEN >/dev/null 2>&1; then
  python3 serve.py $GAME_PORT >/dev/null 2>&1 &
  SERVER_PID=$!
  sleep 1
fi

rm -rf "$PROFILE"
"$CHROME" --headless=new --remote-debugging-port=9333 --user-data-dir="$PROFILE" --window-size=$W,$H about:blank >/dev/null 2>&1 &
sleep 3
python3 tools/selftest_cdp.py "$SCENARIO" "tools/out/$SCENARIO-$W.png" "$TIMEOUT" "${CLEAN:+&clean=1}" "$GAME_PORT"
STATUS=$?
pkill -f "$PROFILE" 2>/dev/null
[ -n "${SERVER_PID:-}" ] && kill $SERVER_PID 2>/dev/null
echo "screenshot: tools/out/$SCENARIO-$W.png"
exit $STATUS
