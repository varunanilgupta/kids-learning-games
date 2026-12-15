(function () {
  const { Modes, Deck, Renderers, Voice, Progress } = window.BRP;

  // ⚡ LIGHTNING ROUND — 60 seconds, as many quick answers as you can. Combos for streaks!
  const SECONDS = 60;
  const READ_LOCK_MS = 600;

  function el(tag, cls, html) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  Modes.register({
    id: "lightning",
    name: "Lightning Round",
    emoji: "⚡",
    color: "gold",
    tagline: "Sixty seconds! How many can you get?",
    desc: "60 seconds, quick questions, combo flames! Beat your high score.",
    ages: "6–8",
    screen: "play",
    supports: () => true,
    start(ctx) {
      const used = new Set();
      let timeLeft = SECONDS;
      let score = 0;
      let wrong = 0;
      let combo = 0;
      let bestCombo = 0;
      let current = null;
      let handle = null;
      let lockUntil = 0;
      let answered = false;
      let paused = false;
      let stopped = false;
      let tickId = null;
      const timers = [];
      const later = (fn, ms) => timers.push(setTimeout(() => { if (!stopped) fn(); }, ms));
      const targets = Progress.LIGHTNING_TARGETS[ctx.level] || Progress.LIGHTNING_TARGETS.explorer;
      const best = Progress.getAward(ctx.profile, ctx.concept.id, "lightning").highScore || 0;

      const root = el("div", "lightning-game");
      const top = el("div", "lightning-top", `
        <div class="lt-ring"><svg viewBox="0 0 120 120"><circle class="lt-bg" cx="60" cy="60" r="52"/><circle class="lt-fg" cx="60" cy="60" r="52"/></svg><span class="lt-time">${SECONDS}</span></div>
        <div class="lt-score"><b class="lt-num">0</b><span>correct</span></div>
        <div class="lt-combo hidden">🔥 x<b>0</b></div>
        <div class="lt-targets"><span>🥉 ${targets[0]}</span><span>🥈 ${targets[1]}</span><span>🥇 ${targets[2]}</span>${best ? `<span class="lt-best">🏅 Best ${best}</span>` : ""}</div>`);
      const card = el("div", "lightning-card toy-card");
      root.append(top, card);
      ctx.stage.appendChild(root);
      ctx.hud.hideProgress();
      ctx.hud.timer(SECONDS);
      ctx.hud.showPause(true);

      const ring = top.querySelector(".lt-fg");
      const CIRC = 2 * Math.PI * 52;
      ring.style.strokeDasharray = CIRC;

      function setTime() {
        top.querySelector(".lt-time").textContent = Math.ceil(timeLeft);
        ring.style.strokeDashoffset = CIRC * (1 - timeLeft / SECONDS);
        root.classList.toggle("urgent", timeLeft <= 10);
        ctx.hud.timer(Math.ceil(timeLeft));
      }

      function setScore() {
        top.querySelector(".lt-num").textContent = score;
        const c = top.querySelector(".lt-combo");
        c.classList.toggle("hidden", combo < 3);
        c.querySelector("b").textContent = combo;
      }

      function nextQuestion() {
        if (stopped || timeLeft <= 0) return;
        if (handle && handle.cleanup) handle.cleanup();
        current = Deck.nextQuestion(ctx.concept.sources, ctx.level, used, Deck.TAP_FILTER);
        used.add(current.id);
        answered = false;
        card.innerHTML = `<div class="lq-prompt">${current.prompt}</div>`;
        const stage = el("div", "lq-stage");
        card.appendChild(stage);
        lockUntil = performance.now() + READ_LOCK_MS;
        handle = Renderers.render(current, stage, {
          difficulty: ctx.level,
          isLocked: () => paused || performance.now() < lockUntil,
          onLockedTap() {},
          isSolved: () => answered,
          onCorrect: () => answer(true),
          onWrong: (btn) => answer(false, btn),
          onSolved: () => answer(true),
          onStepGood() {},
          onStepMiss() {},
          onReadAloud() {}
        });
        Voice.speak(current.spoken || current.prompt);
      }

      function answer(ok) {
        if (answered) return;
        answered = true;
        if (ok) {
          score++;
          combo++;
          bestCombo = Math.max(bestCombo, combo);
          Voice.sfxStar();
          ctx.react(combo >= 3 ? "party" : "happy");
          ctx.record({ question: current, misses: 0, firstTry: true, solved: true, stars: combo >= 5 ? 2 : 1 });
          setScore();
          card.classList.add("flash-ok");
          later(() => { card.classList.remove("flash-ok"); nextQuestion(); }, 380);
        } else {
          wrong++;
          combo = 0;
          Voice.sfxWrong();
          ctx.react("think");
          ctx.record({ question: current, misses: 2, firstTry: false, solved: false, stars: 0 });
          setScore();
          // show the right answer for a moment, then move on
          const right = current.options.findIndex((o) => o.correct);
          card.querySelectorAll(".option-tile").forEach((b) => { b.disabled = true; });
          const tile = card.querySelector(`.option-tile[data-choice-idx="${right}"]`);
          if (tile) tile.classList.add("reveal-correct");
          card.classList.add("flash-bad");
          later(() => { card.classList.remove("flash-bad"); nextQuestion(); }, 1100);
        }
      }

      function tick() {
        if (stopped) return;
        if (!paused) {
          timeLeft = Math.max(0, timeLeft - 0.1);
          setTime();
          if (timeLeft <= 0) return end();
        }
        tickId = setTimeout(tick, 100);
      }

      function end() {
        if (handle && handle.cleanup) handle.cleanup();
        Voice.sfxWin();
        card.innerHTML = `<div class="lq-done">⏰ Time's up!<br/><b>${score}</b> correct${bestCombo >= 3 ? ` • best combo 🔥${bestCombo}` : ""}</div>`;
        ctx.hud.timer(null);
        ctx.hud.showPause(false);
        later(() => ctx.finish({ score, wrong, bestCombo }), 1300);
      }

      function setPaused(p) {
        paused = p;
        root.classList.toggle("paused", p);
      }

      setTime();
      // 3-2-1 then go
      card.innerHTML = `<div class="lq-countdown">Ready…</div>`;
      Voice.speak("Ready? Three, two, one, go!");
      later(() => { card.querySelector(".lq-countdown").textContent = "3"; }, 700);
      later(() => { card.querySelector(".lq-countdown").textContent = "2"; }, 1400);
      later(() => { card.querySelector(".lq-countdown").textContent = "1"; }, 2100);
      later(() => { nextQuestion(); tick(); }, 2800);

      return {
        stop() {
          stopped = true;
          clearTimeout(tickId);
          timers.forEach(clearTimeout);
          if (handle && handle.cleanup) handle.cleanup();
          ctx.hud.timer(null);
          ctx.hud.showPause(false);
        },
        togglePause() {
          setPaused(!paused);
          return paused;
        },
        // self-tests
        debugAnswer(correct) {
          if (!current || answered) return false;
          const idx = current.options.findIndex((o) => (correct ? o.correct : !o.correct));
          lockUntil = 0;
          const btn = card.querySelector(`.option-tile[data-choice-idx="${idx}"]`);
          if (btn) btn.click();
          return Boolean(btn);
        },
        debugTimeLeft(sec) {
          timeLeft = sec;
        }
      };
    }
  });
})();
