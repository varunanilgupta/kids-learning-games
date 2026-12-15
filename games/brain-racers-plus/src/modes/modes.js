(function () {
  window.BRP = window.BRP || {};
  const { Voice, Concepts, Progress, Pets } = window.BRP;
  const $ = (id) => document.getElementById(id);

  /*
   * Mode registry + the play Session shared by all modes.
   * A mode is { id, name, emoji, color, tagline, ages, screen: "play"|"race", supports(concept), start(ctx) → { stop() } }.
   * ctx gives the mode: concept, level, profile, stage element, hud helpers, record(result), react(kind), finish(summary).
   */
  const LIST = [];
  function register(mode) {
    LIST.push(mode);
  }
  function get(id) {
    return LIST.find((m) => m.id === id);
  }

  let app = null; // { getProfile, save, showScreen, onRoundEnd(info) }
  let active = null; // { mode, concept, handle, run, starsThisRound, finished }

  function init(appApi) {
    app = appApi;
  }

  /* ---------- shared HUD for screen-play ---------- */
  const hud = {
    title(mode, concept) {
      $("play-mode-badge").textContent = mode.emoji;
      $("play-title").textContent = mode.name;
      $("play-sub").textContent = `${concept.emoji} ${concept.label}`;
      document.getElementById("screen-play").dataset.mode = mode.id;
      document.getElementById("screen-play").dataset.concept = concept.id;
    },
    progress(done, total) {
      $("play-progress").classList.remove("hidden");
      $("play-progress-fill").style.width = `${Math.round((done / total) * 100)}%`;
      $("play-progress-text").textContent = `${Math.min(done + 1, total)} / ${total}`;
    },
    hideProgress() {
      $("play-progress").classList.add("hidden");
    },
    stars(n) {
      const el = $("play-stars");
      el.textContent = n;
      el.parentElement.classList.remove("bump");
      void el.parentElement.offsetWidth;
      el.parentElement.classList.add("bump");
    },
    timer(sec) {
      const t = $("play-timer");
      if (sec == null) {
        t.classList.add("hidden");
        return;
      }
      t.classList.remove("hidden");
      t.textContent = `⏱️ ${sec}`;
      t.classList.toggle("urgent", sec <= 10);
    },
    showPause(show) {
      $("btn-play-pause").classList.toggle("hidden", !show);
    }
  };

  // Buddy (and pet) react to what just happened
  let reactTimer = null;
  function react(kind) {
    const faces = { happy: "😃", party: "🥳", think: "🤔", wow: "😮" };
    const buddy = $("play-buddy");
    const pet = $("play-pet");
    buddy.textContent = faces[kind] || Voice.getPersona().avatar;
    buddy.className = `react-${kind}`;
    if (pet && (kind === "happy" || kind === "party")) {
      pet.classList.remove("pet-cheer");
      void pet.offsetWidth;
      pet.classList.add("pet-cheer");
    }
    clearTimeout(reactTimer);
    reactTimer = setTimeout(() => {
      buddy.textContent = Voice.getPersona().avatar;
      buddy.className = "";
    }, 1400);
  }

  /* ---------- session ---------- */
  function start(modeId, conceptId) {
    stop();
    const mode = get(modeId);
    const concept = Concepts.getConcept(conceptId);
    const profile = app.getProfile();
    Voice.unlockAudio();
    active = { mode, concept, handle: null, run: { streak: 0, answers: [] }, stars: 0, finished: false };

    if (mode.screen !== "race") {
      hud.title(mode, concept);
      hud.stars(0);
      hud.timer(null);
      hud.showPause(false);
      $("play-buddy").textContent = Voice.getPersona().avatar;
      const pet = Pets.getPet(profile.equipped.pet);
      $("play-pet").textContent = pet.id === "none" ? "" : pet.emoji;
      $("play-stage").innerHTML = "";
    }
    app.showScreen(mode.screen === "race" ? "race" : "play");

    const ctx = {
      mode,
      concept,
      level: profile.difficulty,
      profile,
      stage: $("play-stage"),
      hud,
      react,
      isActive: () => Boolean(active && !active.finished && active.mode === mode),
      // Record one answered question (gate-style result: { question, misses, firstTry, solved, stars, readAloud })
      record(result) {
        if (!active) return;
        active.run.answers.push(result);
        Progress.recordAnswer(profile, active.run, result);
        if (result.stars) {
          active.stars += result.stars;
          hud.stars(active.stars);
        }
        app.save();
      },
      addStars(n) {
        if (!active) return;
        active.stars += n;
        hud.stars(active.stars);
      },
      finish(summary) {
        finish(summary);
      }
    };
    active.handle = mode.start(ctx) || null;
    Voice.speak(`${mode.name}! ${concept.label}! ${mode.tagline}`, { showSub: false });
  }

  // summary from the mode: { extraStars?, mismatches?, pairs?, score?, wrong?, rank? }
  function finish(summary) {
    if (!active || active.finished) return;
    active.finished = true;
    const { mode, concept } = active;
    const profile = app.getProfile();
    if (active.handle && active.handle.stop) active.handle.stop();
    const full = Object.assign({ mode: mode.id, level: profile.difficulty, answers: active.run.answers }, summary);
    const xpBefore = profile.xp;
    const award = Progress.saveAward(profile, concept.id, mode.id, full);
    const roundStars = active.stars + (summary.extraStars || 0);
    const total = roundStars + award.bonusStars;
    profile.stars += total;
    profile.stats.starsEarnedTotal += total;
    app.onRoundEnd({ mode, concept, summary: full, award, roundStars, total, xpGained: profile.xp - xpBefore });
  }

  // Leave the current round without awards (home / back buttons)
  function stop() {
    if (active && active.handle && active.handle.stop && !active.finished) active.handle.stop();
    active = null;
    Voice.stopSpeaking();
  }

  function current() {
    return active;
  }

  window.BRP.Modes = { register, get, list: LIST, init, start, stop, finish, current, hud, react };
})();
