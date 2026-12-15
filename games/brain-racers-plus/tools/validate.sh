#!/bin/bash
# Validate all puzzle / spelling / colour / basics / deck data headlessly (no browser needed).
# Prints "✅ All ... checks passed." or a list of problems, then a race-balance table.
# Needs macOS JavaScriptCore (always present) — or open index.html?debug=1 in a browser instead.
set -e
cd "$(dirname "$0")/.."
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
if [ ! -x "$JSC" ]; then
  echo "JavaScriptCore not found. Open http://127.0.0.1:8766/index.html?debug=1 and read the console instead."
  exit 1
fi
OUT=$("$JSC" tools/jsc_shim.js \
  src/core/audio.js src/core/storage.js \
  src/data/curriculum.js src/data/puzzles.js src/data/spelling.js src/data/basics.js src/data/vehicles.js src/data/stickers.js src/data/pets.js \
  src/puzzles/normalize.js src/puzzles/deck.js src/modes/concepts.js src/app/progress.js src/app/debug.js 2>&1)
echo "$OUT"
echo "$OUT" | grep -q "checks passed" || exit 1
