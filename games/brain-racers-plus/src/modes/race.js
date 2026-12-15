(function () {
  const { Modes, RaceEngine, Deck, Gate, Garage, Voice } = window.BRP;
  const $ = (id) => document.getElementById(id);

  // 🏁 RACE — 3-lane racing, driven by a concept's questions
  const state = { deck: [], ctx: null, gateStars: 0 };

  const engine = new RaceEngine($("race-canvas"), {
    onChallenge: openGate,
    onFinish: handleFinish,
    onHudUpdate: updateHud
  });

  // Match the canvas shape to the screen so the road fills it (no black bars), keeping a fixed 580px logical height
  function fitRaceCanvas() {
    const stage = document.querySelector(".canvas-stage");
    const canvas = $("race-canvas");
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const width = Math.max(560, Math.min(1700, Math.round((580 * r.width) / r.height)));
    if (canvas.width !== width) {
      canvas.width = width;
      canvas.height = 580;
      if (engine.running && (engine.paused || engine.inChallenge)) engine._drawFrame();
    }
  }
  window.addEventListener("resize", fitRaceCanvas);

  function updateHud({ progressPct, stars, speed, position }) {
    $("hud-progress-fill").style.width = `${progressPct}%`;
    $("hud-bike-marker").style.left = `${progressPct}%`;
    $("hud-race-stars").textContent = stars;
    $("hud-speed").textContent = speed;
    $("hud-position").textContent = position === 1 ? "1st" : position === 2 ? "2nd" : "3rd";
  }

  function openGate(gateIndex) {
    const ctx = state.ctx;
    const q = state.deck[gateIndex];
    Gate.open(q, {
      gateNum: gateIndex + 1,
      total: state.deck.length,
      difficulty: ctx.level,
      riderName: ctx.profile.riderName,
      usedIds: state.deck.map((d) => d.id),
      onDone: (result) => {
        ctx.record(Object.assign({}, result, { stars: 0 })); // stars arrive via the engine's raceStars
        state.gateStars += result.stars;
        engine.resumeFromChallenge(result.turbo, result.stars);
      }
    });
  }

  function handleFinish({ raceStars, rank }) {
    const ctx = state.ctx;
    if (!ctx || !ctx.isActive()) return;
    const s = ctx.profile.stats;
    s.racesFinished++;
    if (ctx.level === "brainiac") s.brainiacRaces++;
    ctx.profile.tracksRaced[ctx.concept.id] = true;
    if (rank === 1) {
      s.firstPlaces++;
      ctx.profile.trackWins[ctx.concept.id] = (ctx.profile.trackWins[ctx.concept.id] || 0) + 1;
    }
    const placeBonus = rank === 1 ? 8 : rank === 2 ? 5 : 3;
    ctx.finish({ extraStars: raceStars + placeBonus, rank });
  }

  function togglePause() {
    if (engine.paused) {
      $("modal-pause").classList.add("hidden");
      engine.setPaused(false);
    } else if (engine.canPause() && engine.setPaused(true)) {
      $("modal-pause").classList.remove("hidden");
    }
  }

  Modes.register({
    id: "race",
    name: "Race",
    emoji: "🏁",
    color: "orange",
    tagline: "Answer brain gates for turbo boosts!",
    desc: "Steer, jump and zoom! Every gate is a puzzle — first-try answers give the BIGGEST turbo.",
    ages: "4–8",
    screen: "race",
    supports: () => true,
    state,
    engine,
    start(ctx) {
      state.ctx = ctx;
      state.gateStars = 0;
      Gate.abort();
      $("modal-pause").classList.add("hidden");
      state.deck = Deck.buildDeck(ctx.concept.sources, Deck.GATE_COUNT, ctx.level);
      const look = Garage.lookFor(ctx.profile);
      $("hud-track-label").textContent = `${ctx.concept.emoji} ${ctx.concept.label}`;
      $("hud-bike-marker").textContent = look.vehicle.emoji;
      updateHud({ progressPct: 0, stars: 0, speed: 0, position: 3 });
      fitRaceCanvas();
      engine.start(ctx.concept.theme, state.deck.length, look, ctx.level);
      return {
        stop() {
          engine.stop();
          Gate.abort();
          $("modal-pause").classList.add("hidden");
        }
      };
    }
  });

  // Controls
  $("ctrl-left").addEventListener("click", () => engine.steer(-1));
  $("ctrl-right").addEventListener("click", () => engine.steer(1));
  $("ctrl-jump").addEventListener("click", () => engine.jump());
  $("btn-race-pause").addEventListener("click", togglePause);
  $("btn-resume-race").addEventListener("click", togglePause);
  $("btn-toggle-music").addEventListener("click", (e) => {
    Voice.musicEnabled = !Voice.musicEnabled;
    e.currentTarget.classList.toggle("muted", !Voice.musicEnabled);
    if (Voice.musicEnabled && engine.running && !engine.paused && !engine.inChallenge && !engine.inCountdown) Voice.startMusic();
    else Voice.stopMusic();
  });

  window.addEventListener("keydown", (e) => {
    if (Gate.isOpen() || !$("screen-race").classList.contains("screen-active")) return;
    if (!$("modal-results").classList.contains("hidden")) return;
    if (e.key === "Escape") {
      e.preventDefault();
      togglePause(); // ignored during the countdown (fixes double-speed bug)
    } else if (["ArrowLeft", "a", "A"].includes(e.key)) {
      e.preventDefault();
      engine.steer(-1);
    } else if (["ArrowRight", "d", "D"].includes(e.key)) {
      e.preventDefault();
      engine.steer(1);
    } else if ([" ", "ArrowUp", "w", "W"].includes(e.key)) {
      e.preventDefault();
      engine.jump();
    }
  });
})();
