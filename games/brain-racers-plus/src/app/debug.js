(function () {
  // Open index.html?debug=1 to validate all puzzle data (results in the console + a toast).
  // Open index.html?sim=1 to print race-balance estimates.
  window.BRP = window.BRP || {};
  const params = new URLSearchParams(window.location.search);

  function validate() {
    const { Deck, Spelling, Curriculum, Normalize } = window.BRP;
    const errors = [];
    const ids = new Set();
    const check = (cond, msg) => { if (!cond) errors.push(msg); };

    Deck.allStaticQuestions().forEach((q) => {
      check(q, "normalize returned null");
      if (!q) return;
      check(!ids.has(q.id), `duplicate id ${q.id}`);
      ids.add(q.id);
      check(q.hint, `${q.id}: missing hint`);
      if (q.options) check(q.options.filter((o) => o.correct).length === 1, `${q.id}: needs exactly 1 correct option`);
      if (q.type === "sort") {
        const b = new Set(q.buckets.map((x) => x.id));
        q.items.forEach((it) => check(b.has(it.bucket), `${q.id}: item ${it.label} has unknown bucket ${it.bucket}`));
      }
      if (q.type === "catcher") check(q.targets.length >= q.needCount, `${q.id}: fewer targets than needCount`);
      if (q.type === "sequence") check(q.steps.length >= 3, `${q.id}: sequence too short`);
    });

    Spelling.SPELL_WORDS.forEach((w) => {
      check(/^[a-z]+$/.test(w.word), `spelling word "${w.word}" must be lowercase letters`);
      w.misspell.forEach((m) => check(m !== w.word, `misspelling equals the word: ${w.word}`));
      ["starter", "explorer", "brainiac"].forEach((lvl) => {
        const b = Spelling.genSpellBuild(w, lvl);
        const tiles = b.tiles.slice();
        w.word.split("").forEach((ch) => {
          const i = tiles.indexOf(ch);
          check(i !== -1, `spell_build "${w.word}" (${lvl}) missing tile ${ch}`);
          if (i !== -1) tiles.splice(i, 1);
        });
        const m = Spelling.genSpellMissing(w, lvl);
        check(m.options.filter((o) => o.correct).length === 1, `spell_missing "${w.word}" needs exactly 1 correct letter`);
        const p = Spelling.genSpellPick(w);
        check(p.options.filter((o) => o.correct).length === 1, `spell_pick "${w.word}" needs exactly 1 correct option`);
      });
    });

    for (let i = 0; i < 400; i++) {
      ["starter", "explorer"].forEach((lvl) => {
        const q = Normalize.fromRacers(Curriculum.generateMathQuestion(lvl), "math");
        const ans = q.options.find((o) => o.correct);
        check(q.options.length === 3 && ans, `math ${q.id}: bad options`);
        check(new Set(q.options.map((o) => o.label)).size === q.options.length, `math ${q.id}: duplicate options`);
        q.options.forEach((o) => check(Number(o.label) >= 0 && Number(o.label) <= 22, `math ${q.id}: option ${o.label} out of range`));
        const c = Spelling.generateColourQuestion(lvl);
        if (c.options) check(c.options.filter((o) => o.correct).length === 1, `colour ${c.id}: needs exactly 1 correct option`);
      });
    }

    // New basics generators: phonics, opposites, shapes, counting, time
    const { Basics } = window.BRP;
    Object.keys(Basics.GENERATORS).forEach((subject) => {
      ["starter", "explorer", "brainiac"].forEach((lvl) => {
        for (let i = 0; i < 250; i++) {
          const q = Basics.generateBasic(subject, lvl);
          check(q && q.id && q.hint && q.prompt, `${subject}/${lvl}: incomplete question ${q && q.id}`);
          if (!q) continue;
          if (q.options) {
            check(q.options.filter((o) => o.correct).length === 1, `${q.id}: needs exactly 1 correct option`);
            check(new Set(q.options.map((o) => o.label)).size === q.options.length, `${q.id}: duplicate option labels ${q.options.map((o) => o.label)}`);
            check(q.options.length >= 2, `${q.id}: too few options`);
          }
          if (q.type === "sort") q.items.forEach((it) => check(q.buckets.some((b) => b.id === it.bucket), `${q.id}: bad bucket`));
          if (q.type === "catcher") check(q.targets.length >= q.needCount, `${q.id}: catcher short`);
          if (q.type === "sequence") check(q.steps.length >= 3, `${q.id}: sequence short`);
        }
      });
    });
    // Phonics: a "wrong" letter must never make the same first sound (c/k/s, g/j…)
    for (let i = 0; i < 400; i++) {
      const q = Basics.generateBasic("phonics", i % 2 ? "starter" : "explorer");
      if (q.id.startsWith("ph_first_")) {
        const right = q.options.find((o) => o.correct).label.slice(-1).toLowerCase();
        const bad = { c: "ksq", k: "cq", s: "c", q: "ck", g: "j", j: "g" }[right] || "";
        q.options.filter((o) => !o.correct).forEach((o) => check(!bad.includes(o.label.slice(-1).toLowerCase()), `${q.id}: sound-alike distractor ${o.label}`));
      }
    }
    // Parent's custom words
    Spelling.setCustomWords(Spelling.cleanWordList("Jump, green; FRIEND school\nthe it it 123 a"));
    const custom = Spelling.getCustomWords();
    check(custom.map((w) => w.word).join(",") === "jump,green,friend,school,the,it", `cleanWordList gave ${custom.map((w) => w.word)}`);
    custom.forEach((w) => w.misspell.forEach((m) => check(m !== w.word && /^[a-z]+$/.test(m), `bad auto-misspelling ${m} for ${w.word}`)));
    for (let i = 0; i < 100; i++) {
      const q = Spelling.generateSpellingQuestion("explorer", "mine");
      check(custom.some((w) => w.word === q.word), `spell:mine gave a non-custom word ${q.word}`);
      if (q.options) check(q.options.filter((o) => o.correct).length === 1, `${q.id}: custom word needs 1 correct option`);
    }
    Spelling.setCustomWords([]);
    const fallback = Spelling.generateSpellingQuestion("explorer", "mine");
    check(fallback && fallback.word, "spell:mine with no custom words should fall back to built-in words");

    // Concepts × modes: every concept builds full decks; quick decks are one-tap; memory boards are solvable
    const { Concepts, Progress, Pets } = window.BRP;
    if (Concepts) {
      const KNOWN = /^(math|counting|phonics|opposites|shapes|time|colours|reading|spell:(colours|space|animals|any|mine)|bank:(english|manners|planets)|wonder:(nature|space|logic|science))$/;
      Concepts.CONCEPTS.forEach((c) => {
        c.sources.forEach((src) => check(KNOWN.test(src), `${c.id}: unknown source ${src}`));
        ["starter", "explorer", "brainiac"].forEach((lvl) => {
          for (let i = 0; i < 6; i++) {
            const race = Deck.buildDeck(c.sources, 5, lvl);
            check(race.length === 5 && race.every(Boolean), `${c.id}/${lvl}: race deck incomplete`);
            const quest = Deck.buildDeck(c.sources, 10, lvl);
            check(quest.length === 10 && quest.every(Boolean), `${c.id}/${lvl}: quest deck incomplete`);
            if (!c.longAnswers) { // Balloon Pop
              const quick = Deck.buildDeck(c.sources, 8, lvl, Deck.QUICK_FILTER);
              check(quick.every((q) => Deck.QUICK_FILTER(q)), `${c.id}/${lvl}: balloon deck has a non-quick question ${quick.filter((q) => !Deck.QUICK_FILTER(q)).map((q) => q.id)}`);
              check(quick.filter((q) => q.source && !c.sources.includes(q.source)).length <= 1, `${c.id}/${lvl}: balloon deck drifted off-concept ${quick.map((q) => q.source)}`);
            }
            const used = new Set(); // Lightning
            const srcs = [];
            for (let k = 0; k < 40; k++) {
              const q = Deck.nextQuestion(c.sources, lvl, used, Deck.TAP_FILTER);
              check(q && Deck.TAP_FILTER(q), `${c.id}/${lvl}: lightning question ${k} not one-tap`);
              srcs.push(q.source);
              used.add(q.id);
            }
            check(srcs.filter((x) => x && !c.sources.includes(x)).length <= 2, `${c.id}/${lvl}: lightning drifted off-concept ${srcs.join(",")}`);
            if (c.pairs) {
              const n = lvl === "starter" ? 6 : 8;
              const pairs = c.pairs(lvl, n);
              check(pairs.length === n, `${c.id}/${lvl}: memory has ${pairs.length} pairs, wanted ${n}`);
              const faces = pairs.flatMap((pp) => [pp.a.html, pp.b.html]);
              check(new Set(faces).size === faces.length, `${c.id}/${lvl}: two memory cards look the same`);
              check(new Set(pairs.map((pp) => pp.key)).size === pairs.length, `${c.id}/${lvl}: duplicate memory keys`);
            }
          }
        });
      });
      // medals
      const ans = (n, first) => Array.from({ length: n }, (_, i) => ({ firstTry: i < first }));
      check(Progress.medalFor({ mode: "quest", answers: ans(10, 10) }) === "perfect", "10/10 should be PERFECT");
      check(Progress.medalFor({ mode: "quest", answers: ans(10, 8) }) === "gold", "8/10 should be gold");
      check(Progress.medalFor({ mode: "quest", answers: ans(10, 5) }) === "silver", "5/10 should be silver");
      check(Progress.medalFor({ mode: "quest", answers: ans(10, 2) }) === "bronze", "2/10 should be bronze");
      check(Progress.medalFor({ mode: "memory", mismatches: 1, pairs: 8 }) === "perfect", "memory 1 miss of 8 should be PERFECT");
      check(Progress.medalFor({ mode: "lightning", level: "explorer", score: 15, wrong: 0 }) === "perfect", "lightning 15/0 explorer should be PERFECT");
      check(Progress.medalFor({ mode: "lightning", level: "explorer", score: 15, wrong: 2 }) === "gold", "lightning 15/2 should be gold");
      // ranks increase; pets valid
      Progress.RANKS.forEach((r, i) => { if (i) check(r.xp > Progress.RANKS[i - 1].xp, `rank ${r.name} XP must increase`); });
      check(new Set(Pets.PETS.map((x) => x.id)).size === Pets.PETS.length && Pets.PETS[0].id === "none", "pets: unique ids and 'none' first");
    }

    // Old saves (before modes/pets/awards) still load — headless only, never touches a real browser profile
    if (typeof window.print === "function" && window.BRP.Storage) {
      localStorage.setItem("brainRacersPlus_v1", JSON.stringify({ version: 2, stars: 50, riderName: "Old", owned: { vehicles: ["pedal-bike"] }, equipped: { vehicle: "pedal-bike" }, stats: { racesFinished: 3 } }));
      const old = window.BRP.Storage.load();
      check(old.stars === 50 && old.riderName === "Old" && old.stats.racesFinished === 3, "old save lost its data");
      check(old.owned.pets.includes("none") && old.equipped.pet === "none", "old save missing pets defaults");
      check(old.awards && old.daily && old.daily.streak === 0 && old.xp === 0 && old.lastPlay.mode, "old save missing awards/daily/xp defaults");
      check(old.stats.subjects.phonics && old.stats.perfects === 0, "old save missing new stats");
    }

    Object.keys(Deck.TRACKS).forEach((t) => {
      ["starter", "explorer", "brainiac"].forEach((lvl) => {
        for (let i = 0; i < 25; i++) {
          const deck = Deck.buildRaceDeck(t, lvl);
          check(deck.length === Deck.GATE_COUNT, `${t}/${lvl}: deck has ${deck.length} gates`);
          check(new Set(deck.map((q) => q.id)).size === deck.length, `${t}/${lvl}: repeated question in one race`);
          if (lvl === "starter") deck.filter((q) => q.source && q.source.startsWith("wonder")).forEach((q) => check(q.difficulty === "easy", `${t}/starter got hard puzzle ${q.id}`));
          if (lvl === "explorer") check(deck.filter((q) => q.difficulty === "hard" && !q.source.startsWith("spell") && q.source !== "math").length <= 1, `${t}/explorer: more than 1 hard puzzle`);
        }
      });
    });

    return errors;
  }

  // Rough finish-time estimate for a red-lightning bike with N first-try / 1-miss / 2-miss gates
  function simulate() {
    const { Vehicles } = window.BRP;
    const rows = [];
    Vehicles.VEHICLES.filter((v) => ["pedal-bike", "red-lightning", "golden-dragon"].includes(v.id)).forEach((v) => {
      const p = Vehicles.drivingParams(v.stats);
      const base = 93 + 0.7 * (p.maxSpeed - 93);
      const rex = { start: 54, speed: base * 1.08 * 0.21 };
      const rexTime = (1000 - rex.start) / rex.speed;
      [[5, 0, 0], [3, 2, 0], [0, 5, 0], [0, 0, 5]].forEach(([perfect, one, two]) => {
        const turboSec = (perfect * 4.2 + one * 2.5 + two * 1.2) * p.turboTimeMul;
        const gain = turboSec * p.turboSpeedBonus * 0.21 * 0.85; // ~85% for speed ramp-up
        const t = (1000 - gain) / (p.maxSpeed * 0.21);
        rows.push({ vehicle: v.name, gates: `${perfect} perfect / ${one} one-miss / ${two} two-miss`, playerSec: t.toFixed(1), robRexSec: rexTime.toFixed(1), win: t < rexTime ? "1st ✅" : "not 1st" });
      });
    });
    return rows;
  }

  if (params.get("debug") === "1") {
    const errors = validate();
    if (errors.length) console.error(`❌ ${errors.length} data problems:\n` + errors.join("\n"));
    else console.log("✅ All puzzle, spelling, colour, math and deck checks passed.");
    const t = document.getElementById("toast");
    if (t) {
      t.textContent = errors.length ? `❌ ${errors.length} data problems (see console)` : "✅ Data validator: all checks passed";
      t.classList.remove("hidden");
    }
  }
  if (params.get("sim") === "1") {
    console.table(simulate());
  }

  /* ---------- ?selftest=<scenario> : scripted checks for headless browsers (dev only) ---------- */
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const cleanShot = params.get("clean") === "1"; // no overlay, for README screenshots
  function out(lines) {
    console.log("[selftest] " + lines);
    if (cleanShot) return;
    let pre = document.getElementById("selftest-out");
    if (!pre) {
      pre = document.createElement("pre");
      pre.id = "selftest-out";
      pre.style.cssText = "position:fixed;left:0;bottom:0;z-index:99;background:#000;color:#0f0;font-size:12px;max-height:40vh;overflow:auto;margin:0;padding:6px;";
      document.body.appendChild(pre);
    }
    pre.textContent += lines + "\n";
  }

  async function forceGate(type, track) {
    const { App, Deck } = window.BRP;
    App.startRace(track);
    // Replace gate 1 with a question of the wanted type
    for (let i = 0; i < 300; i++) {
      const deck = Deck.buildRaceDeck(track, App.getProfile().difficulty);
      const q = deck.find((d) => d.type === type);
      if (q) { App.race.deck[0] = q; break; }
    }
    App.engine.distance = 155; // just before gate 1
    await wait(3600);
  }

  async function selftest(name) {
    const { App, Garage, Gate } = window.BRP;
    const eng = App.engine;
    try {
      if (name === "countdown-pause") {
        App.startRace("math");
        await wait(300);
        for (let i = 0; i < 5; i++) window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
        document.getElementById("btn-race-pause").click();
        out(`during countdown: paused=${eng.paused} pauseModalHidden=${document.getElementById("modal-pause").classList.contains("hidden")} rafId=${eng.rafId}`);
        await wait(3200);
        const d0 = eng.distance; const t0 = eng.timeSec;
        await wait(1000);
        const rate = (eng.distance - d0) / Math.max(0.001, eng.timeSec - t0);
        out(`after GO: running=${eng.running} inCountdown=${eng.inCountdown} units/sec=${rate.toFixed(1)} (expect ≈ ${(eng.params.maxSpeed * 0.21).toFixed(1)}; double-loop would be 2x per wall-second)`);
        out(`timeSec advanced ${(eng.timeSec - t0).toFixed(2)}s in 1.0s wall time (double loop would be ~2.0)`);
        // pause/resume spam
        for (let i = 0; i < 6; i++) document.getElementById("btn-race-pause").click();
        const t1 = eng.timeSec; await wait(1000);
        out(`after pause spam: paused=${eng.paused} timeSec advanced ${(eng.timeSec - t1).toFixed(2)}s in 1.0s`);
      } else if (name === "exit-during-go") {
        App.startRace("math");
        await wait(2150); // during "GO!"
        document.getElementById("btn-race-exit").click();
        await wait(1500);
        out(`after exit: musicTimer=${window.BRP.Voice.musicTimer} running=${eng.running} rafId=${eng.rafId}`);
      } else if (name.startsWith("race-")) {
        const vehicle = name.slice(5);
        const p = App.getProfile();
        p.owned.vehicles.push(vehicle); p.equipped.vehicle = vehicle;
        p.equipped.paint = "rainbow"; p.equipped.decal = "number"; p.equipped.trail = "rainbow"; p.equipped.helmet = "crown";
        App.startRace("colours");
        await wait(5200);
        out(`racing: speed=${Math.round(eng.speed)} maxSpeed=${eng.params.maxSpeed} distance=${eng.distance.toFixed(0)} trailDots=${eng.trailDots.length}`);
      } else if (name === "fullrace") {
        App.startRace("mix");
        const { Deck } = window.BRP;
        const pool = [];
        while (pool.length < 5) {
          const q = Deck.buildRaceDeck("mix", "explorer").find((d) => d.type === "choice" && !pool.some((x) => x.id === d.id));
          if (q) pool.push(q);
        }
        App.race.deck.splice(0, 5, ...pool);
        await wait(3300);
        const t0 = Date.now();
        while (eng.running && Date.now() - t0 < 60000) {
          if (Gate.isOpen()) {
            await wait(2100);
            const q = document.querySelectorAll("#gate-stage .option-tile");
            const cur = Array.from(q).find((b, i) => b.querySelector(".tile-label") && b.dataset.choiceIdx !== undefined);
            const gateQ = App.race.deck.find((d) => document.getElementById("gate-prompt").textContent.replace(/\s/g, "") === d.prompt.replace(/\s/g, ""));
            const idx = gateQ ? gateQ.options.findIndex((o) => o.correct) : 0;
            const btn = document.querySelector(`#gate-stage .option-tile[data-choice-idx="${idx}"]`);
            if (btn) btn.click();
            await wait(150);
            document.getElementById("btn-gate-continue").click();
            void cur;
          } else {
            eng.distance += 12;
          }
          await wait(120);
        }
        await wait(800);
        const p = App.getProfile();
        out(`finished: running=${eng.running} resultsVisible=${!document.getElementById("modal-results").classList.contains("hidden")} title="${document.getElementById("results-title").textContent}" firstTry="${document.getElementById("results-stat2").textContent}" rank="${document.getElementById("results-stat3").textContent}"`);
        out(`profile: stars=${p.stars} races=${p.stats.racesFinished} stickers=${p.stickers.join(",")} subjects=${Object.entries(p.stats.subjects).filter(([, v]) => v.attempts).map(([k, v]) => k + ":" + v.firstTry + "/" + v.attempts).join(" ")}`);
        out(`banner: ${document.getElementById("results-stickers").textContent}`);
      } else if (name.startsWith("src-")) {
        // src-<source>-<track>: put a question from that source on gate 1 and show it
        const [, source, track] = name.split("-");
        const { Deck } = window.BRP;
        App.startRace(track);
        App.race.deck[0] = Deck.draw(source, App.getProfile().difficulty, new Set());
        eng.distance = 155;
        await wait(5600);
        out(`gate open=${Gate.isOpen()} id=${App.race.deck[0].id}`);
      } else if (name === "home") {
        await wait(2500); // let the cards finish animating in
      } else if (name === "parent-privacy") {
        document.getElementById("btn-parent-corner").click();
        document.getElementById("btn-reset-progress").scrollIntoView();
        await wait(400);
      } else if (name === "parent-words") {
        document.getElementById("btn-parent-corner").click();
        document.getElementById("input-custom-words").value = "jump, Friend; school\nbecause 42";
        document.getElementById("btn-save-words").click();
        await wait(400);
        const p = App.getProfile();
        out(`customWords=${p.customWords.join(",")}`);
        const q = window.BRP.Deck.draw("spell:mine", "explorer", new Set());
        out(`spell:mine question word=${q.word} type=${q.type}`);
      } else if (name.startsWith("explorer-")) {
        document.getElementById("btn-open-explorer").click();
        document.querySelector(`[data-explorer-tab="${name.slice(9)}"]`).click();
        await wait(300);
      } else if (name.startsWith("mode-")) {
        // mode-<mode>-<concept>[-wrong]: auto-play a whole round and report the award
        const [, mode, concept, variant] = name.split("-");
        const wrong = variant === "wrong";
        const p = App.getProfile();
        App.play(mode, concept);
        await wait(600);
        const resultsOpen = () => !document.getElementById("modal-results").classList.contains("hidden");
        const t0 = Date.now();
        const cur = () => window.BRP.Modes.current();
        if (mode === "memory") {
          await wait(3000);
          await cur().handle.debugSolve(wrong);
          await wait(2200); // last match animation + celebration before results
        } else if (mode === "lightning") {
          await wait(3200);
          cur().handle.debugTimeLeft(14);
          let n = 0;
          while (!resultsOpen() && Date.now() - t0 < 40000) {
            cur() && cur().handle && cur().handle.debugAnswer(!(wrong && n % 3 === 0));
            n++;
            await wait(wrong ? 1300 : 450);
          }
        } else if (mode === "balloon") {
          const wrongDone = new Set();
          while (!resultsOpen() && Date.now() - t0 < 60000) {
            const h = cur() && cur().handle;
            const idx = h ? h.debugIndex() : -1;
            if (h && idx >= 0) {
              // wrong variant: one wrong pop on every other question, then the right one
              if (wrong && idx % 2 === 0 && !wrongDone.has(idx)) {
                if (h.debugTapWrong()) wrongDone.add(idx);
                await wait(400);
              }
              if (!wrong || idx % 2 === 1 || wrongDone.has(idx)) h.debugTapCorrect();
            }
            await wait(500);
          }
        } else {
          // race / quest: solve each gate as it opens
          let n = 0;
          while (!resultsOpen() && Date.now() - t0 < 90000) {
            if (Gate.isOpen()) {
              await wait(250);
              if (wrong && n % 2 === 0) Gate.debugMiss();
              Gate.debugSolve();
              n++;
              await wait(150);
              document.getElementById("btn-gate-continue").click();
            } else if (mode === "quest") {
              const go = document.querySelector(".go-btn");
              if (go) go.click();
            } else {
              eng.distance += 12;
            }
            await wait(300);
          }
        }
        await wait(1200);
        const a = p.awards[concept] && p.awards[concept][mode];
        out(`results=${resultsOpen()} title="${document.getElementById("results-title").textContent}" medal=${document.getElementById("results-medal").textContent} stars=${document.getElementById("results-stars").textContent} stat2=${document.getElementById("results-stat2").textContent}`);
        out(`award=${JSON.stringify(a)} profileStars=${p.stars} xp=${p.xp} stickers=${p.stickers.join(",")}`);
      } else if (name === "daily-chest") {
        const { Progress } = window.BRP;
        const p = App.getProfile();
        const s0 = p.stars;
        Progress.setFakeToday("2026-03-01");
        App.refreshHome();
        document.getElementById("btn-daily").click();
        await wait(200);
        document.getElementById("btn-daily-open").click();
        await wait(300);
        out(`day1: streak=${p.daily.streak} starsGained=${p.stars - s0} prizes="${document.getElementById("daily-prizes").textContent}"`);
        out(`same day again: ready=${Progress.chestReady(p)} open=${JSON.stringify(Progress.openChest(p))}`);
        Progress.setFakeToday("2026-03-02");
        out(`next day: ready=${Progress.chestReady(p)} streak=${Progress.openChest(p).streak}`);
        Progress.setFakeToday("2026-03-04");
        out(`skipped a day: streak=${Progress.openChest(p).streak}`);
        Progress.setFakeToday(null);
        document.getElementById("btn-daily-close").click();
        App.refreshHome();
        document.getElementById("btn-daily").click();
        await wait(300);
      } else if (name === "levelup") {
        const p = App.getProfile();
        p.xp = 110;
        App.play("memory", "colours");
        await wait(3200);
        await window.BRP.Modes.current().handle.debugSolve(false);
        await wait(2200);
        document.getElementById("btn-res-home").click();
        await wait(500);
        out(`levelup visible=${!document.getElementById("modal-levelup").classList.contains("hidden")} rank=${p.rank} name="${document.getElementById("levelup-name").textContent}" gift="${document.getElementById("levelup-gift").textContent}"`);
      } else if (name === "pets") {
        const p = App.getProfile();
        p.stars = 100;
        window.BRP.Garage.open("pets");
        await wait(300);
        document.querySelector("#garage-content .buy-btn").click();
        await wait(200);
        out(`pets owned=${p.owned.pets.join(",")} equipped=${p.equipped.pet} stars=${p.stars}`);
        window.BRP.Garage.close();
        App.startRace("nature");
        await wait(5200);
      } else if (name.startsWith("look-")) {
        // look-<mode>-<concept>: start a round and leave it running for a screenshot
        const [, mode, concept] = name.split("-");
        const p = App.getProfile();
        p.owned.pets.push("dino");
        p.equipped.pet = "dino";
        App.play(mode, concept);
        await wait(mode === "lightning" ? 4500 : mode === "memory" ? 900 : 3500);
        if (mode === "quest") {
          for (let i = 0; i < 3; i++) {
            document.querySelector(".go-btn").click();
            await wait(400);
            Gate.debugSolve();
            await wait(200);
            document.getElementById("btn-gate-continue").click();
            await wait(800);
          }
        }
        if (mode === "memory") await wait(2400);
      } else if (name === "cabinet") {
        const p = App.getProfile();
        p.awards = { math: { race: { best: "gold", perfects: 0, plays: 2 }, quest: { best: "perfect", perfects: 2, plays: 2 } }, colours: { balloon: { best: "silver", perfects: 0, plays: 1 } }, shapes: { race: { best: "gold" }, quest: { best: "gold" }, balloon: { best: "perfect", perfects: 1 }, memory: { best: "gold" }, lightning: { best: "gold" } } };
        App.refreshHome();
        document.getElementById("btn-open-stickers").click();
        await wait(400);
        out(`cabinet rows=${document.querySelectorAll(".tc-row").length} shapesMaster=${document.querySelector(".tc-table").textContent.includes("Shapes 👑")}`);
      } else if (name.startsWith("concepts-")) {
        App.openConcepts(name.slice(9));
        await wait(600);
      } else if (name === "results-look") {
        App.play("memory", "shapes");
        await wait(3200);
        await window.BRP.Modes.current().handle.debugSolve(false);
        await wait(5400); // let the PERFECT burst fade
      } else if (name === "garage") {
        const p = App.getProfile(); p.stars = 200;
        Garage.open("vehicles");
        await wait(500);
      } else if (name === "garage-style") {
        const p = App.getProfile(); p.stars = 300;
        p.owned.vehicles.push("monster-truck"); p.equipped.vehicle = "monster-truck";
        p.owned.paints.push("rainbow"); p.equipped.paint = "rainbow";
        p.owned.decals.push("flames"); p.equipped.decal = "flames";
        Garage.open("upgrades");
        await wait(300);
        document.querySelector("#garage-content .buy-btn").click();
        await wait(300);
        out(`upgrades for truck: ${JSON.stringify(p.upgrades)} stars=${p.stars} stickers=${p.stickers.join(",")}`);
      } else if (name.startsWith("gate-")) {
        const [, type, track, action] = name.split("-");
        await forceGate(type, track || "math");
        out(`gate open=${Gate.isOpen()} type=${App.race.deck[0].type} id=${App.race.deck[0].id}`);
        if (action === "wrong2") {
          await wait(2200);
          const wrongs = Array.from(document.querySelectorAll("#gate-stage .option-tile")).filter((b, i) => !App.race.deck[0].options[i].correct);
          wrongs[0].click();
          out(`after 1 wrong: banner="${document.getElementById("gate-lock-banner").textContent}"`);
          await wait(2600);
          wrongs[1].click();
          await wait(1900);
          out(`after 2 wrong: freshBtnVisible=${!document.getElementById("btn-gate-fresh").classList.contains("hidden")} feedback="${document.getElementById("gate-feedback").textContent.slice(0, 90)}"`);
          const oldId = App.race.deck[0].id;
          document.getElementById("btn-gate-fresh").click();
          await wait(300);
          out(`fresh prompt: "${document.getElementById("gate-prompt").textContent.slice(0, 80)}" (old id ${oldId})`);
        } else if (action === "solve") {
          await wait(2200);
          const before = eng.raceStars;
          const right = document.querySelector("#gate-stage .option-tile:not([disabled])");
          const q = App.race.deck[0];
          const idx = q.options.findIndex((o) => o.correct);
          document.querySelector(`#gate-stage .option-tile[data-choice-idx="${idx}"]`).click();
          await wait(200);
          document.getElementById("btn-gate-continue").click();
          await wait(300);
          out(`solved first try: starsGained=${eng.raceStars - before} turboTimer=${eng.turboTimer.toFixed(2)} gateOpen=${Gate.isOpen()} right=${Boolean(right)}`);
        } else if (action === "spell") {
          await wait(2400);
          const word = App.race.deck[0].word;
          for (const ch of word) {
            const t = Array.from(document.querySelectorAll(".spell-tile")).find((b) => !b.disabled && b.dataset.letter === ch);
            if (t) t.click();
            await wait(60);
          }
          await wait(200);
          out(`spelled "${word}": continueVisible=${!document.getElementById("btn-gate-continue").classList.contains("hidden")}`);
        } else if (action === "look") {
          await wait(2500);
        } else if (action === "misses") {
          await wait(2400);
          for (let i = 0; i < 3; i++) {
            const bad = document.querySelector(".spell-tile:not([disabled])");
            const word = App.race.deck[0].word;
            const t = Array.from(document.querySelectorAll(".spell-tile")).find((b) => !b.disabled && b.dataset.letter !== word[document.querySelectorAll(".spell-slot.filled").length]);
            (t || bad).click();
            await wait(100);
          }
          out(`after 3 misses: ghostSlots=${document.querySelectorAll(".spell-slot.ghost").length} feedback="${document.getElementById("gate-feedback").textContent}"`);
        }
      }
    } catch (err) {
      out(`ERROR ${err && err.stack ? err.stack : err}`);
    }
    out("DONE");
  }
  if (params.get("selftest")) setTimeout(() => selftest(params.get("selftest")), 300);

  window.BRP.Debug = { validate, simulate, selftest };
})();
