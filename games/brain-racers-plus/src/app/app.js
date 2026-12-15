(function () {
  const { Storage, Voice, Gate, Garage, Stickers, Curriculum, Spelling, Renderer, Basics, Concepts, Modes, Progress, Results } = window.BRP;
  const $ = (id) => document.getElementById(id);

  let profile = Storage.load();
  const save = () => Storage.save(profile);

  function applyVoiceSettings() {
    Voice.setPersona(profile.persona);
    Voice.baseRate = profile.voiceRate;
    Voice.basePitch = profile.voicePitch;
    if (profile.voiceName) Voice.setVoiceName(profile.voiceName);
  }
  applyVoiceSettings();
  Spelling.setCustomWords(profile.customWords);

  /* ==================== TOAST & CONFETTI ==================== */
  let toastTimer = null;
  function toast(text, ms = 3800) {
    const t = $("toast");
    t.textContent = text;
    t.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add("hidden"), ms);
  }

  function launchConfetti() {
    const canvas = $("confetti-canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ["#ff7b3b", "#ffd166", "#2ec4b6", "#7b61ff", "#34d399", "#fb7185"];
    const pieces = Array.from({ length: 110 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height * 0.5,
      w: 8 + Math.random() * 7,
      h: 6 + Math.random() * 6,
      vy: 2.5 + Math.random() * 3.8,
      vx: (Math.random() - 0.5) * 2.6,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.16,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    let frame = 0;
    const tick = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (frame < 200) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
    requestAnimationFrame(tick);
  }

  /* ==================== SCREENS ==================== */
  const SCREENS = ["home", "concepts", "play", "race"];
  function showScreen(name) {
    SCREENS.forEach((n) => $(`screen-${n}`).classList.toggle("screen-active", n === name));
    window.scrollTo(0, 0);
    if (name === "home") animateHomeRide();
  }

  // Stickers can unlock from rounds AND garage purchases — announce every new one
  function checkStickers() {
    profile.hasMastery = Concepts.CONCEPTS.some((c) => Progress.isMastered(profile, c, Modes.list));
    const fresh = Stickers.evaluate(profile);
    if (fresh.length) save();
    return fresh;
  }

  /* ==================== HOME ==================== */
  // Best medal count of a mode across all concepts, e.g. "🥇×3 🏆×1"
  function modeSummary(modeId) {
    let golds = 0;
    let perfects = 0;
    Concepts.CONCEPTS.forEach((c) => {
      const a = Progress.getAward(profile, c.id, modeId);
      if (a.best === "gold") golds++;
      if (a.best === "perfect") perfects++;
    });
    if (!golds && !perfects) return profile.modesPlayed[modeId] ? "Keep going for Gold!" : "✨ Try it!";
    return `${perfects ? `🏆×${perfects} ` : ""}${golds ? `🥇×${golds}` : ""}`.trim();
  }

  const MODE_SCENES = { race: "🏎️💨🏁", quest: "🗺️👾💰", balloon: "🎈🎈🎈", memory: "🃏🧠🃏", lightning: "⚡⏱️🔥" };

  function renderModes() {
    const grid = $("modes-grid");
    grid.innerHTML = "";
    Modes.list.forEach((m, i) => {
      const card = document.createElement("button");
      card.className = `mode-card mode-${m.id}`;
      card.style.animationDelay = `${i * 70}ms`;
      card.innerHTML = `
        <span class="mode-scene">${MODE_SCENES[m.id] || m.emoji}</span>
        <span class="mode-name">${m.name}</span>
        <span class="mode-desc">${m.desc}</span>
        <span class="mode-foot"><span class="mode-ages">Ages ${m.ages}</span><span class="mode-best">${modeSummary(m.id)}</span></span>`;
      card.addEventListener("click", () => openConcepts(m.id));
      grid.appendChild(card);
    });
  }

  // Quick Play: the mode played least, with the concept that has the weakest medal in it
  function suggestedPlay() {
    const modes = Modes.list.slice().sort((a, b) => (profile.modesPlayed[a.id] || 0) - (profile.modesPlayed[b.id] || 0));
    const mode = modes[0];
    const concepts = Concepts.CONCEPTS.filter((c) => mode.supports(c) && c.id !== "mix");
    concepts.sort((a, b) => Progress.rankOf(Progress.getAward(profile, a.id, mode.id).best) - Progress.rankOf(Progress.getAward(profile, b.id, mode.id).best) || Math.random() - 0.5);
    return { mode: mode.id, concept: concepts[0].id };
  }
  let quickPick = null;

  // Gently animated ride preview while the home screen is visible
  let homeRaf = null;
  function animateHomeRide() {
    cancelAnimationFrame(homeRaf);
    const canvas = $("home-ride-canvas");
    const t0 = performance.now();
    const loop = (now) => {
      if (!$("screen-home").classList.contains("screen-active")) return;
      Renderer.drawPreview(canvas, Garage.lookFor(profile), (now - t0) / 1000);
      homeRaf = requestAnimationFrame(loop);
    };
    homeRaf = requestAnimationFrame(loop);
  }

  function refreshHome() {
    $("home-stars").textContent = profile.stars;
    $("display-rider-name").textContent = profile.riderName;
    $("sticker-count").textContent = `${profile.stickers.length} stickers`;
    const persona = Voice.getPersona();
    $("voice-avatar-badge").textContent = persona.avatar;
    $("voice-buddy-title").textContent = `${persona.name} says:`;
    $("voice-buddy-line").textContent = `"${persona.intro}"`;
    document.querySelectorAll(".persona-btn").forEach((b) => b.classList.toggle("active", b.dataset.persona === profile.persona));
    document.querySelectorAll(".level-btn").forEach((b) => b.classList.toggle("active", b.dataset.level === profile.difficulty));
    const look = Garage.lookFor(profile);
    $("home-ride-name").textContent = look.vehicle.name;
    Renderer.drawPreview($("home-ride-canvas"), look, 0.4);

    const rp = Progress.rankProgress(profile);
    $("rank-emoji").textContent = rp.rank.emoji;
    $("rank-name").textContent = rp.rank.name;
    $("rank-xp-fill").style.width = `${rp.pct}%`;
    $("rank-next").textContent = rp.next ? `${rp.toNext} XP to ${rp.next.emoji} ${rp.next.name}` : "Top rank — LEGEND!";
    const ready = Progress.chestReady(profile);
    $("btn-daily").classList.toggle("ready", ready);
    $("daily-icon").textContent = ready ? "🎁" : "✅";
    $("daily-lbl").textContent = ready ? "Daily chest!" : `Day ${profile.daily.streak} 🔥`;
    $("goal-line").textContent = `🎯 ${Progress.nextGoal(profile, Modes.list)}`;

    quickPick = suggestedPlay();
    const qm = Modes.get(quickPick.mode);
    const qc = Concepts.getConcept(quickPick.concept);
    $("quick-race-sub").textContent = `${qm.emoji} ${qm.name} • ${qc.emoji} ${qc.label}`;
    renderModes();
    if ($("screen-home").classList.contains("screen-active")) animateHomeRide();
  }

  /* ==================== CONCEPT PICKER ==================== */
  let pickerMode = "race";
  function openConcepts(modeId) {
    Voice.unlockAudio();
    Voice.sfxClick();
    pickerMode = modeId;
    const mode = Modes.get(modeId);
    $("screen-concepts").dataset.mode = modeId;
    $("concepts-mode-emoji").textContent = mode.emoji;
    $("concepts-mode-name").textContent = mode.name;
    $("concepts-mode-desc").textContent = mode.desc;
    $("concepts-stars").textContent = profile.stars;
    const grid = $("concepts-grid");
    grid.innerHTML = "";
    Concepts.CONCEPTS.forEach((c, i) => {
      const ok = mode.supports(c);
      const award = Progress.getAward(profile, c.id, modeId);
      const mastered = Progress.isMastered(profile, c, Modes.list);
      const slots = Modes.list.filter((m) => m.supports(c)).map((m) => {
        const b = Progress.getAward(profile, c.id, m.id).best;
        return `<span class="slot ${m.id === modeId ? "this" : ""}" title="${m.name}">${b === "none" ? "▫️" : Progress.MEDAL_INFO[b].emoji}</span>`;
      }).join("");
      const tile = document.createElement("button");
      tile.className = `concept-tile concept-${c.id} ${ok ? "" : "disabled"}`;
      tile.style.animationDelay = `${i * 40}ms`;
      tile.disabled = !ok;
      tile.innerHTML = `
        ${mastered ? '<span class="concept-crown" title="Master!">👑</span>' : ""}
        <span class="concept-emoji">${c.emoji}</span>
        <span class="concept-name">${c.label}</span>
        <span class="concept-desc">${ok ? c.desc : "Not in this game — try another!"}</span>
        <span class="concept-medal">${award.best === "none" ? "" : `${Progress.MEDAL_INFO[award.best].emoji} ${award.best === "perfect" ? "PERFECT" : Progress.MEDAL_INFO[award.best].name}`}${award.perfects > 1 ? ` ×${award.perfects}` : ""}${modeId === "lightning" && award.highScore ? ` • best ${award.highScore}` : ""}</span>
        <span class="concept-slots">${slots}</span>`;
      if (ok) tile.addEventListener("click", () => play(modeId, c.id));
      grid.appendChild(tile);
    });
    showScreen("concepts");
    Voice.speak(`${mode.name}! What do you want to learn?`);
  }

  /* ==================== PLAY & RESULTS ==================== */
  let lastRound = null;
  function play(modeId, conceptId) {
    ["modal-results", "modal-pause"].forEach((m) => $(m).classList.add("hidden"));
    lastRound = { mode: modeId, concept: conceptId };
    Modes.start(modeId, conceptId);
  }

  function onRoundEnd(info) {
    const fresh = checkStickers();
    save();
    Results.show(Object.assign({}, info, { profile, stickers: fresh, look: Garage.lookFor(profile) }));
    if (info.award.medal !== "none") launchConfetti();
    refreshHome();
  }

  // Celebrate a pending level-up once the results are closed
  function maybeLevelUp() {
    if (profile.pendingLevelUp == null) return false;
    const gift = Progress.levelUpGift(profile);
    delete profile.pendingLevelUp;
    checkStickers();
    save();
    refreshHome();
    Results.showLevelUp(profile, gift);
    launchConfetti();
    return true;
  }

  function leaveResults(next) {
    Results.hide();
    Modes.stop();
    next();
    maybeLevelUp();
  }

  function goHome() {
    Modes.stop();
    Gate.abort();
    Voice.stopSpeaking();
    ["modal-results", "modal-pause"].forEach((m) => $(m).classList.add("hidden"));
    showScreen("home");
    refreshHome();
  }

  /* ==================== STICKER BOOK & TROPHY CABINET ==================== */
  let bookTab = "cabinet";
  function renderCabinet() {
    const box = $("trophy-cabinet");
    const head = `<div class="tc-row tc-head"><span class="tc-concept"></span>${Modes.list.map((m) => `<span class="tc-cell" title="${m.name}">${m.emoji}<small>${m.name.split(" ")[0]}</small></span>`).join("")}</div>`;
    const rows = Concepts.CONCEPTS.map((c) => {
      const mastered = Progress.isMastered(profile, c, Modes.list);
      const cells = Modes.list.map((m) => {
        if (!m.supports(c)) return '<span class="tc-cell na">—</span>';
        const a = Progress.getAward(profile, c.id, m.id);
        return `<button class="tc-cell ${a.best}" data-mode="${m.id}" data-concept="${c.id}" title="${m.name}: ${a.best}">${a.best === "none" ? "＋" : Progress.MEDAL_INFO[a.best].emoji}${a.perfects > 1 ? `<small>×${a.perfects}</small>` : ""}</button>`;
      }).join("");
      return `<div class="tc-row"><span class="tc-concept">${c.emoji} ${c.label}${mastered ? " 👑" : ""}</span>${cells}</div>`;
    }).join("");
    const perfects = profile.stats.perfects || 0;
    box.innerHTML = `<p class="tc-help">🏆 PERFECT • 🥇 Gold • 🥈 Silver • 🥉 Bronze — tap ＋ to play! You have <b>${perfects}</b> PERFECT trophies.</p><div class="tc-table">${head}${rows}</div>`;
    box.querySelectorAll("button.tc-cell").forEach((b2) => b2.addEventListener("click", () => {
      $("modal-stickers").classList.add("hidden");
      play(b2.dataset.mode, b2.dataset.concept);
    }));
  }

  function openStickers(tab) {
    if (tab) bookTab = tab;
    document.querySelectorAll("[data-book-tab]").forEach((b) => b.classList.toggle("active", b.dataset.bookTab === bookTab));
    $("trophy-cabinet").classList.toggle("hidden", bookTab !== "cabinet");
    $("sticker-grid").classList.toggle("hidden", bookTab !== "stickers");
    renderCabinet();
    const grid = $("sticker-grid");
    grid.innerHTML = "";
    Stickers.STICKERS.forEach((st) => {
      const earned = profile.stickers.includes(st.id);
      const tile = document.createElement("div");
      tile.className = `sticker-tile ${earned ? "earned" : "locked"}`;
      tile.innerHTML = `<span class="sticker-emoji">${earned ? st.emoji : "🔒"}</span><div class="sticker-name">${st.name}</div><div class="sticker-desc">${st.desc}</div>`;
      tile.addEventListener("click", () => Voice.speak(earned ? `${st.name}! ${st.desc}` : `To get this sticker: ${st.desc}`));
      grid.appendChild(tile);
    });
    $("modal-stickers").classList.remove("hidden");
  }

  /* ==================== EXPLORER ==================== */
  let explorerTab = "abc";
  function explorerCard(artHtml, title, text, onTap) {
    const card = document.createElement("div");
    card.className = "explorer-card";
    card.innerHTML = `<div class="explorer-art">${artHtml}</div><h3>${title}</h3><p>${text}</p><span class="speak-chip">🔊 Tap to Hear!</span>`;
    card.addEventListener("click", () => {
      Voice.sfxStar();
      onTap(card);
    });
    return card;
  }

  function renderExplorer() {
    const grid = $("explorer-content");
    grid.innerHTML = "";
    if (explorerTab === "abc") {
      Basics.ABC.forEach(([letter, word, art]) => {
        grid.appendChild(explorerCard(`<span class="abc-letter">${letter.toUpperCase()}${letter}</span>`,
          `${art} ${word}`, letter === "x" ? `${word} ends with X!` : `${letter.toUpperCase()} is for ${word}`,
          () => Voice.speak(letter === "x" ? `X. ${word} ends with X. ${word}.` : `${letter.toUpperCase()}. ${letter.toUpperCase()} is for ${word}. ${word}!`)));
      });
    } else if (explorerTab === "shapes") {
      Basics.SHAPES.forEach((sh) => {
        const sides = sh.sides === 0 ? "No straight sides — curvy!" : sh.sides === 10 ? "5 points!" : `${sh.sides} sides & ${sh.sides} corners`;
        grid.appendChild(explorerCard(Basics.shapeSvg(sh.name, 70), sh.name.toUpperCase(), sides,
          () => Voice.speak(`${sh.name}! ${sides.replace("—", ",")}`)));
      });
      Basics.SOLIDS.forEach((so) => {
        grid.appendChild(explorerCard(`<span style="font-size:2.4rem">${so.things.map((t) => t[0]).join("")}</span>`, `3D: ${so.name.toUpperCase()}`,
          so.things.map((t) => t[1]).join(", "), () => Voice.speak(`${so.name}! Like a ${so.things.map((t) => t[1].toLowerCase()).join(", or a ")}.`)));
      });
    } else if (explorerTab === "clock") {
      [[3, 0], [7, 0], [12, 0], [2, 30], [9, 30], [4, 15], [10, 45]].forEach(([h, m]) => {
        const label = m === 0 ? `${h} o'clock` : m === 30 ? `half past ${h}` : m === 15 ? `quarter past ${h}` : `quarter to ${(h % 12) + 1}`;
        grid.appendChild(explorerCard(Basics.clockSvg(h, m, 96), label, `${h}:${String(m).padStart(2, "0")}`,
          () => Voice.speak(`${label}. The short hand shows the hour, the long hand shows the minutes.`)));
      });
      grid.appendChild(explorerCard(`<span style="font-size:2.4rem">📅</span>`, "Days of the Week", Basics.DAYS.join(", "), () => Voice.speak(Basics.DAYS.join(", "))));
      grid.appendChild(explorerCard(`<span style="font-size:2.4rem">🗓️</span>`, "Months of the Year", Basics.MONTHS.join(", "), () => Voice.speak(Basics.MONTHS.join(", "))));
    } else if (explorerTab === "opposites") {
      Basics.OPPOSITES.forEach(([a, aa, b, ba]) => {
        grid.appendChild(explorerCard(`<span style="font-size:2.4rem">${aa} ↔ ${ba}</span>`, `${a} ↔ ${b}`, "Opposites!",
          () => Voice.speak(`${a} and ${b} are opposites!`)));
      });
    } else if (explorerTab === "spell") {
      Spelling.getCustomWords().concat(Spelling.SPELL_WORDS).forEach((w) => {
        grid.appendChild(explorerCard(`<span style="font-size:2.6rem">${w.art}</span>`,
          `<span class="spell-letters">${w.word.toUpperCase().split("").map((c) => `<b>${c}</b>`).join("")}</span>`,
          `${Spelling.LIST_LABELS[w.list]}${w.sentence ? " • " + w.sentence : ""}`,
          (card) => {
            const letters = card.querySelectorAll(".spell-letters b");
            Voice.spellOut(w.word, (i) => letters.forEach((b, j) => b.classList.toggle("lit", j === i)));
          }));
      });
    } else if (explorerTab === "colours") {
      Spelling.COLOURS.forEach((c) => {
        grid.appendChild(explorerCard(`<span class="colour-swatch" style="background:${c.hex};width:64px;height:64px"></span>`,
          c.name.toUpperCase(),
          c.things.map((t) => t[0]).join(" "),
          () => Voice.speak(`${c.name}! ${c.things.map((t) => t[1]).join(", ")} can be ${c.name}. ${c.name} is spelled ${c.name.split("").join(" ")}.`)));
      });
      Spelling.COLOUR_MIXES.forEach((m) => {
        grid.appendChild(explorerCard(`<span style="font-size:1.6rem">🎨</span>`,
          `${m.a} + ${m.b} = ${m.result}`, "Colour mixing magic!",
          () => Voice.speak(`Mix ${m.a} and ${m.b} and you get ${m.result}!`)));
      });
    } else if (explorerTab === "planets") {
      Curriculum.SOLAR_OBJECTS.forEach((o) => grid.appendChild(explorerCard(o.svg, o.name, o.tagline, () => Voice.speak(o.fact))));
    } else if (explorerTab === "english") {
      Curriculum.ENGLISH_ONE_MANY_BANK.forEach((w) => grid.appendChild(explorerCard(
        `<span style="font-size:2.2rem">${w.icon} ➡ ${w.icon.repeat(Math.min(3, w.count))}</span>`,
        `${w.one} ➡ ${w.count} ${w.answer}`, w.hint, () => Voice.speak(w.rule))));
    } else if (explorerTab === "manners") {
      Curriculum.MANNERS_BANK.forEach((m) => {
        const right = m.choices.find((c) => c.correct);
        grid.appendChild(explorerCard(`<span style="font-size:2.4rem">${m.scene}</span>`, right ? right.text : "Kind Rule", m.hint, () => Voice.speak(m.praise)));
      });
    } else {
      Curriculum.MATH_TRICKS.forEach((mt) => grid.appendChild(explorerCard(`<span style="font-size:2.6rem">${mt.emoji}</span>`, mt.title, mt.tagline, () => Voice.speak(mt.fact))));
    }
  }

  /* ==================== PARENT CORNER ==================== */
  const SUBJECT_LABELS = {
    math: "🔢 Math", counting: "🧮 Counting", phonics: "🔠 Phonics", spelling: "🔤 Spelling", shapes: "🔷 Shapes",
    time: "⏰ Time & Calendar", opposites: "↔️ Opposites", colours: "🎨 Colours", english: "📚 One & Many", manners: "🙏 Manners",
    planets: "🪐 Planets", space: "🚀 Space & Earth", nature: "🦁 Nature", science: "🔬 Science", logic: "🧩 Logic"
  };

  function openParentCorner() {
    const s = profile.stats;
    const ftPct = s.gatesTotal ? Math.round((s.gatesFirstTry / s.gatesTotal) * 100) : 0;
    $("parent-stats-grid").innerHTML = `
      <div class="p-stat-card"><strong>${s.racesFinished}</strong><span>Races</span></div>
      <div class="p-stat-card"><strong>${s.gatesTotal}</strong><span>Brain Gates</span></div>
      <div class="p-stat-card"><strong>${ftPct}%</strong><span>First-Try Rate</span></div>
      <div class="p-stat-card"><strong>${s.bestStreak}</strong><span>Best Streak</span></div>
      <div class="p-stat-card"><strong>${s.readAloudCount}</strong><span>Read Aloud</span></div>
      <div class="p-stat-card"><strong>${profile.stickers.length}</strong><span>Stickers</span></div>`;

    $("parent-subjects").innerHTML = Object.entries(SUBJECT_LABELS).map(([k, label]) => {
      const sub = s.subjects[k] || { attempts: 0, firstTry: 0, correct: 0 };
      const pct = sub.attempts ? Math.round((sub.firstTry / sub.attempts) * 100) : 0;
      return `<div class="subject-row"><span class="subject-name">${label}</span>
        <span class="subject-track"><span class="subject-fill" style="width:${pct}%"></span></span>
        <span class="subject-val">${sub.attempts ? `${pct}% of ${sub.attempts}` : "—"}</span></div>`;
    }).join("");

    const missed = Object.entries(s.missedWords).sort((a, b) => b[1] - a[1]).slice(0, 12);
    $("parent-missed-words").innerHTML = missed.length
      ? missed.map(([w, n]) => `<button class="missed-chip" data-word="${w}">${w} <small>×${n}</small></button>`).join("")
      : "<em>No tricky words yet — great spelling!</em>";
    $("parent-missed-words").querySelectorAll(".missed-chip").forEach((b) => b.addEventListener("click", () => Voice.spellOut(b.dataset.word)));

    renderCustomWords();
    $("input-rider-name").value = profile.riderName;
    $("select-difficulty").value = profile.difficulty;
    $("range-voice-rate").value = profile.voiceRate;
    $("lbl-voice-rate").textContent = Number(profile.voiceRate).toFixed(2);
    $("range-voice-pitch").value = profile.voicePitch;
    $("lbl-voice-pitch").textContent = Number(profile.voicePitch).toFixed(2);

    const sel = $("select-system-voice");
    const voices = Voice.getAvailableVoices();
    sel.innerHTML = "";
    if (!voices.length) {
      sel.innerHTML = "<option>Default Browser Voice</option>";
    } else {
      voices.forEach((v) => {
        const opt = document.createElement("option");
        opt.value = v.name;
        opt.textContent = `${v.name} (${v.lang}) · ${v.localService ? "on device" : "online"}`;
        if (v.name === Voice.selectedVoiceName) opt.selected = true;
        sel.appendChild(opt);
      });
    }
    $("modal-parent").classList.remove("hidden");
  }

  function renderCustomWords() {
    $("input-custom-words").value = "";
    const list = $("custom-words-list");
    list.innerHTML = profile.customWords.length
      ? profile.customWords.map((w) => `<span class="missed-chip custom-chip"><button class="chip-say" data-word="${w}">🔊 ${w}</button><button class="chip-x" data-remove="${w}" aria-label="Remove ${w}">✖</button></span>`).join("")
      : "<em>No words yet — using the built-in colour, space & animal words.</em>";
    list.querySelectorAll(".chip-say").forEach((b) => b.addEventListener("click", () => Voice.spellOut(b.dataset.word)));
    list.querySelectorAll(".chip-x").forEach((b) => b.addEventListener("click", () => {
      profile.customWords = profile.customWords.filter((w) => w !== b.dataset.remove);
      saveCustomWords();
    }));
  }

  function saveCustomWords() {
    Spelling.setCustomWords(profile.customWords);
    save();
    renderCustomWords();
  }

  function setDifficulty(level) {
    profile.difficulty = level;
    save();
    refreshHome();
    const names = { starter: "Starter", explorer: "Explorer", brainiac: "Brainiac" };
    Voice.speak(`${names[level]} level!`);
  }

  /* ==================== EVENT WIRING ==================== */
  Gate.bind();
  Modes.init({ getProfile: () => profile, save, showScreen, onRoundEnd });
  Garage.init({
    getProfile: () => profile,
    save,
    onChange: () => {
      const fresh = checkStickers();
      if (fresh.length) {
        toast(`🏆 New sticker: ${fresh.map((f) => `${f.emoji} ${f.name}`).join(", ")}!`);
        Voice.sfxWin();
      }
      refreshHome();
    }
  });

  document.querySelectorAll(".level-btn").forEach((b) => b.addEventListener("click", () => setDifficulty(b.dataset.level)));
  document.querySelectorAll(".persona-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      Voice.unlockAudio();
      profile.persona = btn.dataset.persona;
      Voice.setPersona(profile.persona);
      save();
      refreshHome();
      Voice.speak(`Hi ${profile.riderName}! I'm ${Voice.getPersona().name}! ${Voice.getPersona().intro}`);
    });
  });
  $("btn-greet-test").addEventListener("click", () => {
    Voice.unlockAudio();
    Voice.speak(`Hi ${profile.riderName}! Let's race, spell words, learn colours, and explore the planets!`);
  });
  $("btn-rider-name").addEventListener("click", () => {
    const next = window.prompt("Enter the Super Rider's name:", profile.riderName);
    if (next && next.trim()) {
      profile.riderName = next.trim().slice(0, 16);
      save();
      refreshHome();
      Voice.speak(`Awesome! Welcome, ${profile.riderName}!`);
    }
  });

  $("btn-quick-race").addEventListener("click", () => { const q = quickPick || suggestedPlay(); play(q.mode, q.concept); });
  $("btn-open-garage").addEventListener("click", () => { Voice.unlockAudio(); Garage.open(); });
  $("btn-home-ride").addEventListener("click", () => { Voice.unlockAudio(); Garage.open("vehicles"); });
  $("btn-open-stickers").addEventListener("click", () => { Voice.unlockAudio(); openStickers("cabinet"); });
  $("btn-close-stickers").addEventListener("click", () => $("modal-stickers").classList.add("hidden"));

  $("btn-open-explorer").addEventListener("click", () => {
    Voice.unlockAudio();
    renderExplorer();
    $("modal-explorer").classList.remove("hidden");
    Voice.speak("Tap any card to hear it!");
  });
  $("btn-close-explorer").addEventListener("click", () => {
    Voice.stopSpeaking();
    $("modal-explorer").classList.add("hidden");
  });
  document.querySelectorAll("[data-explorer-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      explorerTab = btn.dataset.explorerTab;
      document.querySelectorAll("[data-explorer-tab]").forEach((b) => b.classList.toggle("active", b === btn));
      renderExplorer();
    });
  });

  $("btn-parent-corner").addEventListener("click", openParentCorner);
  $("btn-save-words").addEventListener("click", () => {
    const added = Spelling.cleanWordList($("input-custom-words").value);
    if (!added.length) {
      toast("Type some words first (letters only), separated by commas.");
      return;
    }
    profile.customWords = Array.from(new Set(profile.customWords.concat(added))).slice(0, 40);
    saveCustomWords();
    toast(`📝 Saved ${added.length} word${added.length > 1 ? "s" : ""}! They'll appear in 🔤 Spelling and 🌈 Mix!`);
  });
  $("btn-clear-words").addEventListener("click", () => {
    profile.customWords = [];
    saveCustomWords();
  });
  $("btn-close-parent").addEventListener("click", () => $("modal-parent").classList.add("hidden"));
  $("input-rider-name").addEventListener("input", (e) => {
    profile.riderName = e.target.value.trim().slice(0, 16) || "Super Rider";
    save();
    refreshHome();
  });
  $("select-difficulty").addEventListener("change", (e) => setDifficulty(e.target.value));
  $("select-system-voice").addEventListener("change", (e) => {
    profile.voiceName = e.target.value;
    Voice.setVoiceName(profile.voiceName);
    save();
  });
  $("range-voice-rate").addEventListener("input", (e) => {
    profile.voiceRate = parseFloat(e.target.value);
    Voice.baseRate = profile.voiceRate;
    $("lbl-voice-rate").textContent = profile.voiceRate.toFixed(2);
    save();
  });
  $("range-voice-pitch").addEventListener("input", (e) => {
    profile.voicePitch = parseFloat(e.target.value);
    Voice.basePitch = profile.voicePitch;
    $("lbl-voice-pitch").textContent = profile.voicePitch.toFixed(2);
    save();
  });
  $("btn-test-voice-parent").addEventListener("click", () => {
    Voice.speak(`Hello ${profile.riderName}! Three plus four equals seven! Tiger is spelled T, I, G, E, R.`);
  });
  $("btn-reset-progress").addEventListener("click", () => {
    if (window.confirm("Reset all stars, vehicles, upgrades, stickers and voice settings?")) {
      profile = Storage.reset();
      Spelling.setCustomWords([]);
      Voice.resetSettings(); // voice settings are stored separately
      applyVoiceSettings();
      refreshHome();
      openParentCorner();
    }
  });

  // Navigation
  $("btn-concepts-back").addEventListener("click", goHome);
  $("btn-play-exit").addEventListener("click", () => openConcepts(Modes.current() ? Modes.current().mode.id : pickerMode));
  $("btn-race-exit").addEventListener("click", goHome);
  $("btn-pause-home").addEventListener("click", goHome);
  $("btn-play-pause").addEventListener("click", (e) => {
    const cur = Modes.current();
    if (cur && cur.handle && cur.handle.togglePause) {
      const paused = cur.handle.togglePause();
      e.currentTarget.textContent = paused ? "▶️" : "⏸️";
    }
  });
  const toggleVoice = (e) => {
    Voice.voiceEnabled = !Voice.voiceEnabled;
    e.currentTarget.classList.toggle("muted", !Voice.voiceEnabled);
    if (!Voice.voiceEnabled) Voice.stopSpeaking();
  };
  $("btn-toggle-voice").addEventListener("click", toggleVoice);
  $("btn-play-voice").addEventListener("click", toggleVoice);

  // Results buttons
  $("btn-res-again").addEventListener("click", () => leaveResults(() => play(lastRound.mode, lastRound.concept)));
  $("btn-res-mode").addEventListener("click", () => leaveResults(() => { showScreen("home"); refreshHome(); setTimeout(() => $("modes-grid").scrollIntoView({ behavior: "smooth", block: "center" }), 50); }));
  $("btn-res-concept").addEventListener("click", () => leaveResults(() => openConcepts(lastRound.mode)));
  $("btn-res-home").addEventListener("click", () => leaveResults(() => { showScreen("home"); refreshHome(); }));
  $("btn-res-photo").addEventListener("click", () => Results.savePicture());
  $("btn-levelup-ok").addEventListener("click", () => $("modal-levelup").classList.add("hidden"));

  // Daily chest
  $("btn-daily").addEventListener("click", () => {
    Voice.unlockAudio();
    Results.showDaily(profile, null);
    if (!Progress.chestReady(profile)) {
      $("daily-title").textContent = "Come back tomorrow!";
      $("daily-chest").className = "daily-chest";
      $("daily-chest").textContent = "😴";
      $("daily-prizes").innerHTML = `<span class="prize">You opened today's chest — ${profile.daily.streak} day streak 🔥</span>`;
      $("btn-daily-open").classList.add("hidden");
      $("btn-daily-close").classList.remove("hidden");
    }
  });
  const openDaily = () => {
    const result = Progress.openChest(profile);
    if (!result) return;
    checkStickers();
    save();
    Results.showDaily(profile, result);
    launchConfetti();
    refreshHome();
  };
  $("btn-daily-open").addEventListener("click", openDaily);
  $("daily-chest").addEventListener("click", () => { if (!$("btn-daily-open").classList.contains("hidden")) openDaily(); });
  $("btn-daily-close").addEventListener("click", () => {
    $("modal-daily").classList.add("hidden");
    maybeLevelUp();
  });

  // Sticker book tabs
  document.querySelectorAll("[data-book-tab]").forEach((b) => b.addEventListener("click", () => openStickers(b.dataset.bookTab)));

  // Gate keys (1–4, Enter) work in every mode
  window.addEventListener("keydown", (e) => {
    if (Gate.isOpen()) Gate.handleKey(e);
  });

  // First load
  checkStickers();
  refreshHome();

  // Compatibility for self-tests: startRace(concept) and the race state
  const raceMode = Modes.get("race");
  const COMPAT = { english: "spelling", manners: "kindness", planets: "space" };
  window.BRP.App = {
    getProfile: () => profile,
    play,
    openConcepts,
    goHome,
    refreshHome,
    startRace: (id) => play("race", COMPAT[id] || id),
    engine: raceMode.engine,
    race: raceMode.state
  };
})();
