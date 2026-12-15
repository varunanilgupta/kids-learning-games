(function () {
  const { Modes, Deck, Voice, Gate } = window.BRP;

  // 🎈 BALLOON POP — the question sits on top; answer balloons float up. Pop the right one!
  const ROUND = 8;
  const RISE_SECONDS = { starter: 9, explorer: 7, brainiac: 5.5 };
  const READ_FIRST_MS = { starter: 1800, explorer: 1200, brainiac: 900 };
  const COLORS = ["#ef4444", "#3b82f6", "#22c55e", "#f59e0b", "#a855f7", "#ec4899", "#06b6d4"];

  function el(tag, cls, html) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  Modes.register({
    id: "balloon",
    name: "Balloon Pop",
    emoji: "🎈",
    color: "pink",
    tagline: "Pop the balloon with the right answer!",
    desc: "Answers float up on balloons — tap the right one before it flies away!",
    ages: "4–7",
    screen: "play",
    // Kindness answers are whole sentences — too long to fit on a balloon
    supports: (concept) => !concept.longAnswers,
    start(ctx) {
      const deck = Deck.buildDeck(ctx.concept.sources, ROUND, ctx.level, Deck.QUICK_FILTER);
      const riseSec = RISE_SECONDS[ctx.level] || 7;
      let qi = 0;
      let misses = 0;
      let solved = false;
      let balloons = [];
      let rafId = null;
      let last = performance.now();
      let spawnTimer = 0;
      let wave = 0;
      let stopped = false;
      let releaseAt = 0;
      const timers = [];
      const later = (fn, ms) => timers.push(setTimeout(() => { if (!stopped) fn(); }, ms));

      const root = el("div", "balloon-game");
      const card = el("div", "balloon-question toy-card");
      const arena = el("div", "balloon-arena");
      arena.insertAdjacentHTML("beforeend", `<span class="b-cloud c1">☁️</span><span class="b-cloud c2">☁️</span><span class="b-cloud c3">☁️</span>`);
      const fb = el("div", "balloon-feedback hidden");
      root.append(card, arena, fb);
      ctx.stage.appendChild(root);

      function q() {
        return deck[qi];
      }

      function showQuestion() {
        const cur = q();
        misses = 0;
        solved = false;
        wave = 0;
        balloons.forEach((b) => b.el.remove());
        balloons = [];
        fb.className = "balloon-feedback hidden";
        card.innerHTML = `<div class="bq-top"><span class="bq-pill">${cur.pill || "🎈 Question"}</span>
          <button class="mini-action-btn bq-hear">🔊 Hear</button></div>
          <div class="bq-prompt">${cur.prompt}</div>${cur.visualHtml ? `<div class="bq-visual">${cur.visualHtml}</div>` : ""}`;
        card.querySelector(".bq-hear").addEventListener("click", () => Voice.speak(cur.spoken || cur.prompt));
        ctx.hud.progress(qi, deck.length);
        Voice.speak(cur.spoken || cur.prompt);
        releaseAt = performance.now() + (READ_FIRST_MS[ctx.level] || 1200);
        spawnTimer = 0;
      }

      // One balloon per answer, spread across lanes, in waves
      function spawnWave() {
        const cur = q();
        const opts = cur.options.map((o, i) => ({ o, i }));
        const lanes = shuffle(opts.map((_, i) => i));
        const w = arena.clientWidth || 600;
        const laneW = w / opts.length;
        opts.forEach(({ o }, k) => {
          const b = el("button", "balloon", `<span class="balloon-art">${o.art}</span><span class="balloon-label">${o.label}</span>`);
          b.type = "button";
          b.style.setProperty("--bc", COLORS[(k + qi + wave) % COLORS.length]);
          if (ctx.concept.id === "colours" || cur.subject === "colours") b.classList.add("neutral");
          const x = laneW * lanes[k] + laneW / 2 + (Math.random() - 0.5) * laneW * 0.3;
          const item = { el: b, opt: o, x, y: (arena.clientHeight || 400) + 40 + Math.random() * 60, sway: Math.random() * 6.28, speed: 0 };
          item.speed = ((arena.clientHeight || 400) + 160) / riseSec * (0.9 + Math.random() * 0.2);
          if (misses >= 2 && o.correct) b.classList.add("assist-glow");
          b.addEventListener("click", () => tap(item));
          arena.appendChild(b);
          balloons.push(item);
        });
        wave++;
      }

      function tap(item) {
        if (solved || stopped) return;
        if (item.opt.correct) {
          solved = true;
          item.el.classList.add("popped");
          item.el.innerHTML = `<span class="pop-burst">💥</span>`;
          Voice.sfxStar();
          ctx.react(misses === 0 ? "party" : "happy");
          const stars = misses === 0 ? 5 : misses === 1 ? 3 : 1;
          ctx.record({ question: q(), misses, firstTry: misses === 0, solved: true, stars });
          fb.className = "balloon-feedback ok";
          fb.textContent = `🎉 ${q().fact || "Pop! Great job!"}`;
          Voice.speak(misses === 0 ? `Pop! ${plain(item.opt.label)}! Brilliant!` : `Pop! ${plain(item.opt.label)}!`);
          balloons.filter((b) => b !== item).forEach((b) => b.el.classList.add("fly-away"));
          later(next, 1700);
        } else {
          misses++;
          item.el.classList.add("wobble");
          setTimeout(() => item.el.classList.remove("wobble"), 450);
          Voice.sfxWrong();
          ctx.react("think");
          if (misses === 1) {
            fb.className = "balloon-feedback hint";
            fb.textContent = `💡 ${q().hint}`;
            Voice.speak(`Oops! Here's a clue. ${q().hint}`);
          } else {
            fb.className = "balloon-feedback hint";
            fb.textContent = `📖 ${q().explain || q().hint} — find the glowing balloon!`;
            Voice.speak(`Let's learn it! ${q().explain || q().hint}`);
            balloons.forEach((b) => b.el.classList.toggle("assist-glow", b.opt.correct));
          }
        }
      }

      function next() {
        qi++;
        if (qi >= deck.length) {
          ctx.hud.progress(deck.length, deck.length);
          ctx.finish({});
          return;
        }
        showQuestion();
      }

      function tick(now) {
        if (stopped) return;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (!solved && now >= releaseAt) {
          spawnTimer -= dt;
          const correctFlying = balloons.some((b) => b.opt.correct && !b.gone);
          if (spawnTimer <= 0 || !correctFlying) {
            spawnWave();
            spawnTimer = riseSec * 0.55;
          }
        }
        for (const b of balloons.slice()) {
          if (b.gone) continue;
          const slow = b.el.classList.contains("popped") ? 0 : b.el.classList.contains("fly-away") ? 3 : misses >= 2 ? 0.6 : 1;
          b.y -= b.speed * dt * slow;
          const sx = b.x + Math.sin(now * 0.0016 + b.sway) * 16;
          b.el.style.transform = `translate3d(${Math.round(sx - 55)}px, ${Math.round(b.y)}px, 0)`;
          if (b.y < -190) {
            b.gone = true;
            b.el.remove();
          }
        }
        balloons = balloons.filter((b) => !b.gone);
        rafId = requestAnimationFrame(tick);
      }

      function onKey(e) {
        if (Gate.isOpen() || solved || !["1", "2", "3", "4"].includes(e.key)) return;
        const opt = q().options[Number(e.key) - 1];
        const b = opt && balloons.find((x) => x.opt === opt && !x.gone);
        if (b) tap(b);
      }
      window.addEventListener("keydown", onKey);

      requestAnimationFrame(() => {
        showQuestion();
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      });

      return {
        stop() {
          stopped = true;
          cancelAnimationFrame(rafId);
          timers.forEach(clearTimeout);
          window.removeEventListener("keydown", onKey);
        },
        // used by self-tests
        debugTapCorrect() {
          const b = balloons.find((x) => x.opt.correct && !x.gone);
          if (b) tap(b);
          return Boolean(b);
        },
        debugIndex() {
          return solved ? -1 : qi;
        },
        debugTapWrong() {
          const b = balloons.find((x) => !x.opt.correct && !x.gone);
          if (b) tap(b);
          return Boolean(b);
        }
      };
    }
  });

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  function plain(html) {
    return String(html).replace(/<[^>]*>/g, "").replace(/"/g, "");
  }
})();
