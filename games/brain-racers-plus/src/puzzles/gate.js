(function () {
  window.BRP = window.BRP || {};
  const { Voice, Renderers, Deck } = window.BRP;

  const $ = (id) => document.getElementById(id);

  // Stars & turbo depend on how many misses (fixes "wrong answers get full turbo" and "guessing is free")
  const REWARDS = [
    { stars: 5, turbo: 4.2, label: "Perfect first try!" },
    { stars: 3, turbo: 2.5, label: "Great thinking!" },
    { stars: 1, turbo: 1.2, label: "You learned it!" }
  ];
  const MAX_FRESH = 2; // after 2 fresh puzzles we teach the answer and move on
  const REALTIME_TYPES = ["catcher"]; // no read-first lock for real-time arcade
  const READY_TEXT = {
    choice: "✅ Ready! Tap the answer you figured out!",
    pattern: "✅ Ready! Which one comes next?",
    read_aloud: "✅ Ready! Read it out loud, then tap the answer!",
    sort: "✅ Ready! Sort each card into its bucket!",
    sequence: "✅ Ready! Tap the cards in order!",
    spell_build: "✅ Ready! Tap the letters in order!"
  };
  const MULTI_STEP_TYPES = ["sort", "sequence", "catcher", "spell_build"];

  const st = {
    open: false,
    q: null,
    opts: null,
    misses: 0,
    wrongTaps: 0,
    solved: false,
    locked: false,
    lockTimer: null,
    autoTimer: null,
    handle: null,
    freshCount: 0,
    usedIds: [],
    readAloud: false,
    assistOn: false,
    finished: false
  };

  function setLock(locked, text, ready = false) {
    st.locked = locked;
    const banner = $("gate-lock-banner");
    $("gate-stage").classList.toggle("locked", locked);
    banner.classList.toggle("ready", ready);
    banner.textContent = text;
    banner.classList.remove("hidden");
  }

  function feedback(kind, text) {
    const fb = $("gate-feedback");
    if (!kind) {
      fb.className = "challenge-feedback hidden";
      fb.textContent = "";
      return;
    }
    fb.className = `challenge-feedback ${kind}`;
    fb.textContent = text;
  }

  function showHintBox() {
    const box = $("gate-hint-box");
    box.textContent = `💡 Clue: ${st.q.hint}`;
    box.classList.remove("hidden");
  }

  function clearTimers() {
    clearTimeout(st.lockTimer);
    clearTimeout(st.autoTimer);
  }

  function cleanupRenderer() {
    if (st.handle && st.handle.cleanup) st.handle.cleanup();
    st.handle = null;
    Voice.stopListening();
  }

  function api() {
    return {
      difficulty: st.opts.difficulty,
      isLocked: () => st.locked,
      isSolved: () => st.solved,
      onLockedTap() {
        Voice.sfxWrong();
        $("gate-lock-banner").textContent = "⏳ Hold on! Read and listen first, then tap!";
      },
      onCorrect: () => solved(),
      onSolved: () => solved(),
      onWrong: () => choiceMiss(),
      onStepGood() {
        if (!st.assistOn) feedback(null);
      },
      onStepMiss: (reason) => stepMiss(reason),
      onReadAloud() {
        st.readAloud = true;
      }
    };
  }

  function loadQuestion(q, isFresh) {
    clearTimers();
    cleanupRenderer();
    st.q = q;
    st.solved = false;
    st.wrongTaps = 0;
    st.assistOn = false;
    if (!isFresh) {
      st.misses = 0;
      st.freshCount = 0;
      st.readAloud = false;
    }
    st.usedIds.push(q.id);

    const persona = Voice.getPersona();
    $("gate-buddy-face").textContent = persona.avatar;
    $("gate-buddy-name").textContent = persona.name;
    $("gate-pill").textContent = `${q.pill || "⚡ Brain Gate"}  (${st.opts.gateNum}/${st.opts.total})`;
    $("gate-hint-box").classList.add("hidden");
    $("btn-gate-fresh").classList.add("hidden");
    $("btn-gate-continue").classList.add("hidden");
    feedback(null);

    st.promptTokens = Renderers.renderInteractiveWords($("gate-prompt"), q.prompt);

    const stage = $("gate-stage");
    stage.innerHTML = "";
    stage.className = `gate-stage gate-type-${q.type}`;
    st.handle = Renderers.render(q, stage, api());

    if (REALTIME_TYPES.includes(q.type)) {
      setLock(false, "🧺 Go! Catch the right ones!", true);
    } else {
      const ms = st.opts.difficulty === "starter" ? 2300 : 1900;
      setLock(true, `👂 Listen & read carefully first… (${Math.round(ms / 1000)}s)`);
      st.lockTimer = setTimeout(() => {
        if (!st.solved) setLock(false, READY_TEXT[q.type] || READY_TEXT.choice, true);
      }, ms);
    }

    Voice.speak(q.spoken || q.prompt);
  }

  function reward() {
    return REWARDS[Math.min(2, st.misses)];
  }

  function solved() {
    if (st.solved) return;
    st.solved = true;
    clearTimers();
    st.locked = true;
    const r = reward();
    Voice.sfxCorrect();
    $("gate-buddy-face").textContent = st.misses === 0 ? "🥳" : "😃"; // buddy reacts
    if (st.opts.onReact) st.opts.onReact(st.misses === 0 ? "party" : "happy");
    $("gate-lock-banner").classList.add("hidden");
    feedback("ok", `🎉 ${r.label} ${st.q.fact || ""}  (+${r.stars} ⭐, ${r.turbo}s turbo!)`);
    const btn = $("btn-gate-continue");
    btn.textContent = "🏁 Zoom On!";
    btn.classList.remove("hidden");
    // Read the fun fact, then zoom on automatically (the button lets fast readers go sooner)
    const isSpell = st.q.type === "spell_build";
    const go = () => {
      if (!st.open || st.finished) return;
      st.autoTimer = setTimeout(() => finish(true), 1400);
    };
    if (isSpell) {
      st.autoTimer = setTimeout(() => Voice.speak(st.q.fact || "Great spelling!", { onEnd: go }), 2600);
    } else {
      Voice.speak(st.q.fact || "Great job!", { onEnd: go });
    }
  }

  // Wrong tap on an answer button
  function choiceMiss() {
    st.misses++;
    st.wrongTaps++;
    Voice.sfxWrong();
    $("gate-buddy-face").textContent = "🤔";
    if (st.opts.onReact) st.opts.onReact("think");
    showHintBox();
    clearTimeout(st.lockTimer);
    if (st.wrongTaps === 1) {
      setLock(true, "🤔 Pause & read the yellow clue! Thinking time…");
      feedback("try-again", `Let's read the clue together, ${st.opts.riderName}! Take your time.`);
      Voice.speak(`Hold on! Let's read the clue together. ${st.q.hint}`);
      st.lockTimer = setTimeout(() => {
        if (!st.solved) setLock(false, "💡 Now try picking the right answer!", true);
      }, 2400);
    } else {
      // Second miss: don't let them click the last option — teach the answer, then a fresh puzzle
      setLock(true, "📖 Let's learn this answer together!");
      const stage = $("gate-stage");
      Renderers.revealCorrect(stage);
      const right = st.q.options && st.q.options.findIndex((o) => o.correct);
      const tile = stage.querySelector(`.option-tile[data-choice-idx="${right}"]`);
      if (tile) tile.classList.add("reveal-correct");
      feedback("try-again", `📖 ${st.q.explain || st.q.fact}`);
      const canFresh = st.freshCount < MAX_FRESH;
      Voice.speak(`Let's learn this one! ${st.q.explain || st.q.fact} ${canFresh ? "Now let's try a fresh puzzle!" : ""}`);
      st.lockTimer = setTimeout(() => {
        if (canFresh) $("btn-gate-fresh").classList.remove("hidden");
        else {
          const btn = $("btn-gate-continue");
          btn.textContent = "👍 Got it! Keep Racing";
          btn.classList.remove("hidden");
        }
      }, 1600);
    }
  }

  // Wrong step in sort / order / catcher / spelling
  function stepMiss(reason) {
    st.misses++;
    Voice.sfxWrong();
    if (st.misses >= 3 && st.handle && st.handle.assist && !st.assistOn) {
      st.assistOn = true;
      st.handle.assist();
      showHintBox();
      feedback("try-again", "✨ Helper glow is ON! Follow the shining one.");
      Voice.speak(`Let me help! ${reason || st.q.hint}`);
      return;
    }
    feedback("try-again", `💡 ${reason || st.q.hint}`);
    Voice.speak(reason || st.q.hint);
  }

  function useHint() {
    if (!st.open || st.solved) return;
    showHintBox();
    Voice.speak(st.q.hint);
    if (MULTI_STEP_TYPES.includes(st.q.type)) {
      st.misses++; // each helper costs a little (spelling hint places a letter)
      if (st.handle && st.handle.hint) st.handle.hint();
    } else if (!st.hintUsed) {
      st.hintUsed = true;
      st.misses++;
    }
  }

  function freshPuzzle() {
    if (!st.open) return;
    st.freshCount++;
    st.hintUsed = false;
    const fresh = Deck.freshFor(st.q, st.opts.difficulty, st.usedIds);
    loadQuestion(fresh, true);
  }

  function finish(gotIt) {
    if (st.finished) return;
    st.finished = true;
    clearTimers();
    cleanupRenderer();
    Voice.stopSpeaking();
    st.open = false;
    $("modal-gate").classList.add("hidden");
    const r = gotIt ? reward() : { stars: 1, turbo: 1.2 };
    const q = st.q;
    st.opts.onDone({
      question: q,
      misses: st.misses,
      firstTry: gotIt && st.misses === 0,
      solved: gotIt,
      stars: r.stars,
      turbo: r.turbo,
      readAloud: st.readAloud
    });
  }

  function open(question, opts) {
    st.open = true;
    st.finished = false;
    st.hintUsed = false;
    st.opts = opts;
    st.usedIds = (opts.usedIds || []).slice();
    $("modal-gate").classList.remove("hidden");
    loadQuestion(question, false);
  }

  // Close without reward (player left the race)
  function abort() {
    if (!st.open) return;
    st.finished = true;
    st.open = false;
    clearTimers();
    cleanupRenderer();
    $("modal-gate").classList.add("hidden");
  }

  function handleKey(e) {
    if (!st.open) return false;
    if (["1", "2", "3", "4"].includes(e.key)) {
      const btn = $("gate-stage").querySelector(`.option-tile[data-choice-idx="${Number(e.key) - 1}"]`);
      if (btn && !btn.disabled) btn.click();
      return true;
    }
    if (e.key === "Enter") {
      const cont = $("btn-gate-continue");
      const fresh = $("btn-gate-fresh");
      if (!cont.classList.contains("hidden")) cont.click();
      else if (!fresh.classList.contains("hidden")) fresh.click();
      e.preventDefault();
      return true;
    }
    return true; // swallow other keys while the gate is open
  }

  function bind() {
    $("btn-gate-hear").addEventListener("click", () => st.q && Voice.speak(st.q.spoken || st.q.prompt));
    $("btn-gate-slow").addEventListener("click", () => {
      if (!st.promptTokens) return;
      const { words, spans } = st.promptTokens;
      Voice.speakSlowWordByWord(words, (idx) => spans.forEach((s, i) => s.classList.toggle("speaking-word", i === idx)));
    });
    $("btn-gate-hint").addEventListener("click", useHint);
    $("btn-gate-fresh").addEventListener("click", freshPuzzle);
    $("btn-gate-continue").addEventListener("click", () => finish(st.solved));
  }

  // Self-test hooks (src/app/debug.js): answer the open gate perfectly, or count a miss
  function debugSolve() {
    if (!st.open || st.solved) return false;
    solved();
    return true;
  }
  function debugMiss() {
    if (!st.open || st.solved) return false;
    st.misses++;
    return true;
  }

  window.BRP.Gate = { open, abort, handleKey, bind, isOpen: () => st.open, REWARDS, debugSolve, debugMiss };
})();
