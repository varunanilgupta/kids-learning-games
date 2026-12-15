# Architecture — Brain Racers Plus

A learning game for ages 4–8, in plain HTML, CSS and JavaScript. There is **no build step, no npm and no dependencies**, and it should stay that way.

The flow is **Home → pick a game mode → pick a concept → play → results**.
- **5 modes:** 🏁 Race, 🗺️ Quest Path (with the Robo-Rex boss), 🎈 Balloon Pop, 🧠 Memory Match, ⚡ Lightning Round.
- **14 concepts:** Math, Counting, Phonics, Spelling, Colours, Shapes, Time, Opposites, Words, Nature, Space, Science, Kindness, Mix.
- **Results:** every round ends with a medal (🥉/🥈/🥇), or a 🏆 **PERFECT** trophy when everything was right first time. Awards are saved in the Trophy Cabinet.
- **Extras:** rider rank (XP), a daily mystery chest, ride-along pets, a "next goal" hint and buddy reactions.

## How to start
```bash
cd games/brain-racers-plus
python3 serve.py            # → http://127.0.0.1:8766  (or double-click Play_Brain_Racers.command)
```
- **Use `serve.py`, not `python3 -m http.server`.** The built-in server queues only 5 connections and randomly drops some of the 27 script files, so the game breaks with errors like "X is undefined". `serve.py` queues 128.
- Opening `index.html` directly (`file://`) also works. The 🎙️ microphone reading check is the exception: it needs `localhost` or HTTPS, in a browser with speech recognition such as Chrome.

## Checks to run after changes
```bash
tools/validate.sh                       # headless data validator (macOS JavaScriptCore) — must print "✅ All … checks passed."
tools/selftest.sh fullrace 80           # full race in headless Chrome: 5 gates answered → results
tools/selftest.sh mode-quest-math 100   # auto-play any mode/concept → expect "PERFECT!" (add -wrong → Silver/Bronze)
tools/selftest.sh countdown-pause 25    # regression for the double-speed bug (expect units/sec ≈ 19.5, timeSec ≈ 1.0)
W=390 H=844 tools/selftest.sh home      # phone-size screenshot → tools/out/home-390.png
```
- **In the browser:** `index.html?debug=1` runs the same validator (results go to the console and a toast). `?sim=1` prints race-balance estimates.
- **Scenarios:** all of them are listed at the top of `tools/selftest.sh` and implemented in `src/app/debug.js` → `selftest()`. To test something new, add a scenario there. It writes `[selftest] …` lines to the console, which `tools/selftest_cdp.py` prints.
- **Visual changes:** look at the screenshots at 1280×720, 1024×768 and 390×844.

## Architecture
Every module is a plain IIFE attached to `window.BRP`. **Script order in `index.html` matters**: each file reads its dependencies from `window.BRP` when it loads.

| Layer | File | Role |
|---|---|---|
| core | `src/core/audio.js` | `BRP.Voice`: TTS with voice scoring and 3 personas, Web Audio sound effects and music, `speakWord`, `speakSequence`, `spellOut`, mic `startReadAloudCheck` |
| core | `src/core/storage.js` | `BRP.Storage`: profile v2 in localStorage (`brainRacersPlus_v1`), merged with defaults |
| data | `src/data/curriculum.js` | Generated math, plus banks for plurals, manners, planets and solar objects |
| data | `src/data/puzzles.js` | `BRP.WonderPuzzles`: 60 authored puzzles (worlds: nature, space, logic, science) |
| data | `src/data/spelling.js` | Colour generators, 37 spelling words, **the parent's own words** (`setCustomWords`, `cleanWordList`, `autoMisspell`) |
| data | `src/data/basics.js` | Phonics and sight words, opposites, 2D/3D shapes, counting, clocks and calendar (`generateBasic(subject, level)`) |
| data | `src/data/vehicles.js` | 13 vehicles with stats and perks, paints, decals, trails, helmets, upgrades; `effectiveStats` and `drivingParams` |
| data | `src/data/stickers.js` | 44 stickers with `check(profile)` rules; `evaluate()` returns **all** newly earned stickers |
| puzzles | `src/puzzles/normalize.js` | Converts the authored-puzzle and curriculum formats into the **unified question** and **shuffles the options** |
| puzzles | `src/puzzles/deck.js` | `TRACKS` (10), track **recipes** of sources, `draw(source, level, used, ctx)`, `buildRaceDeck`, `freshFor` |
| puzzles | `src/puzzles/renderers.js` | Puzzle UIs: choice, pattern, read_aloud, sort, sequence, catcher, spell_build |
| puzzles | `src/puzzles/gate.js` | Gate modal: read-first lock, guided retry, helper glow, rewards by misses |
| game | `src/game/renderer.js` | Perspective road (`projectZ`, `laneX`), 10 track themes, 10 vehicle kinds, paint, decals and trails, `drawPreview` |
| game | `src/game/engine.js` | `RaceEngine`: one game loop, countdown timers that are always cancelled, items, rivals, gates |
| data | `src/data/pets.js` | Ride-along pets (emoji, price, dance), drawn on the vehicle by `renderer.js` `drawPet` |
| modes | `src/modes/concepts.js` | `CONCEPTS` (14): `{ id, label, emoji, sources, theme, pairs, longAnswers? }` + Memory pair builders |
| modes | `src/modes/modes.js` | Mode registry and **Session**: shared play HUD, `ctx.record`/`addStars`/`react`/`finish` |
| modes | `src/modes/race.js` `quest.js` `balloon.js` `memory.js` `lightning.js` | One file per mode. `start(ctx)` returns `{ stop(), …debug hooks }` |
| app | `src/app/progress.js` | `recordAnswer`, medals (`medalFor`), `saveAward`, mastery, XP and ranks, daily chest, `nextGoal` |
| app | `src/app/results.js` | Results modal (medal stamp, podium, 📸 PNG picture), level-up and daily-chest modals |
| app | `src/app/garage.js` | Garage tabs (including 🐾 Pets), live preview, stat bars, purchases |
| app | `src/app/app.js` | Screens, home (mode cards, rank, daily chest, goal), concept picker, routing, Trophy Cabinet, explorer, parent corner |
| app | `src/app/debug.js` | `?debug=1` validator, `?sim=1` balance, `?selftest=` scenarios |

### Unified question (what every source produces)
```js
{ id, source, subject, type, difficulty: "easy"|"hard", pill, prompt, spoken, visualHtml,
  options: [{ art, label, correct }],        // choice-like types, exactly ONE correct, unique labels
  hint, explain /* shown on reveal */, fact /* shown on success */, takeaway,
  // type-specific: sequence | buckets+items | steps | targets+distractors+needCount | readSentence | word+tiles+prefill
}
```
- **Types:** `choice`, `pattern` and `read_aloud` work like choice questions (guided retry, then a fresh puzzle). `sort`, `sequence`, `catcher` and `spell_build` are multi-step (helper glow after 3 misses).
- **Decks per mode:** `Deck.buildDeck(concept.sources, count, level, filter)`.
  - Balloon Pop uses `QUICK_FILTER` (choice questions, at most 4 short answers).
  - Lightning uses `Deck.nextQuestion(…, TAP_FILTER)` (longer answers allowed).
  - Concepts with sentence answers set `longAnswers: true`; Balloon Pop skips them.
- **Medals** (`progress.js`):
  - Race, Quest, Balloon: by first-try ratio (100% PERFECT, ≥80% Gold, ≥50% Silver, otherwise Bronze).
  - Memory: by mismatches.
  - Lightning: by score targets per level.
  - Medal bonus stars: Bronze 2, Silver 5, Gold 8, PERFECT 23.
- **Sources** (in deck recipes): `math`, `counting`, `phonics`, `opposites`, `shapes`, `time`, `colours`, `spell:<colours|space|animals|any|mine>`, `bank:<english|manners|planets>`, `wonder:<nature|space|logic|science>`, `reading`.
- **Levels:** `starter` (ages 4–5), `explorer` (6–7, at most one hard question per race), `brainiac` (7–8, hard questions first).

### Rules to keep
- **Answers are always shuffled.** Never rely on `answerIndex` order.
- **Rewards depend on misses:** 0 misses gives 5★ and 4.2 s turbo, 1 miss gives 3★ and 2.5 s, 2 or more give 1★ and 1.2 s. The hint button counts as a miss.
- **Wrong answers must be clearly wrong.** For example, phonics never offers a letter that makes the same sound (C/K/S, G/J). Sight-word groups have no words that sound alike.
- **Game loop:** only `_startLoop()` may start the animation loop. Timers inside the engine must go through `_later()` so `stop()` cancels them.
- **Stats:** a read-aloud is counted at most once per question.
- **Canvas size:** the logical height is fixed at 580 and the width changes with the screen (`fitRaceCanvas` in app.js). Draw relative to `canvas.width`.

## Common tasks
- **Add a game mode:** create `src/modes/<id>.js` calling `Modes.register({ id, name, emoji, color, tagline, desc, ages, screen: "play", supports, start(ctx) })`.
  - In `start`, render into `ctx.stage`, call `ctx.record(result)` per answer, then `ctx.finish(summary)`.
  - Return `{ stop() }`, plus `debug…` hooks for self-tests.
  - Add the script tag, a `mode-<id>` colour in `styles.css`, a `medalFor` rule if it isn't question-based, and a `mode-<id>-…` branch in `debug.js`.
- **Add a concept:** add an entry in `concepts.js` (sources, theme, and `pairs` if Memory Match should support it). The validator automatically checks decks for every concept, mode and level.
- **Add questions:** add a generator to `basics.js` → `GENERATORS`, or to a bank, and return the unified shape. Reference it from a track recipe in `deck.js`. Add the subject to `Storage.SUBJECTS`, `SUBJECT_LABELS` in app.js and, if you like, a sticker. Then run `tools/validate.sh`. The validator loops over all generators automatically.
- **Add a track:** add an entry to `deck.js` `TRACKS`, add a theme in `renderer.js` `TRACK_THEMES`, and add `.track-<id>` colours in `styles.css`.
- **Add a vehicle:** add it to `vehicles.js` `VEHICLES` (with `kind`). For a new `kind`, add a `drawX` function in `renderer.js` and register it in `DRAWERS`.
- **Profile fields:** add them to `defaultProfile()` and, if nested, to `mergeProfile()`, so older saves keep working.

## Style
- Plain ES2020 with no frameworks. Use 2-space indentation, double quotes, `const`/`let`, and small functions with a short comment where the reason isn't obvious.
- `styles.css` is layered: base → puzzle styles → additions → POLISH PASS → **DESIGN SYSTEM + GAME MODES** (`.toy-btn`, `.toy-card`, mode colours `--c-<mode>`) → small fixes. Later rules win, so put overrides at the end of the file.
- Use the toy components (`.toy-btn green|blue|purple|gold|ghost`, `.toy-card`) for new UI, so every screen looks the same.
- **Never punish:** wrong answers give clues, a helper glow, or a laughing boss — never a lost life.
- Text is for kids: short, cheerful and encouraging. UK spelling "colour" is used in the UI.
