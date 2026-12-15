(function () {
  window.BRP = window.BRP || {};
  const { Vehicles, Pets, Concepts } = window.BRP;

  /*
   * Shared progress for every mode: answer stats, medals & the Trophy Cabinet, XP & rider rank,
   * the daily mystery chest and the "next goal" hint. All functions take the live profile object.
   */

  const MEDALS = ["none", "bronze", "silver", "gold", "perfect"];
  const MEDAL_INFO = {
    none: { emoji: "▫️", name: "Not yet", bonus: 0 },
    bronze: { emoji: "🥉", name: "Bronze", bonus: 2 },
    silver: { emoji: "🥈", name: "Silver", bonus: 5 },
    gold: { emoji: "🥇", name: "Gold", bonus: 8 },
    perfect: { emoji: "🏆", name: "PERFECT", bonus: 23 } // gold bonus + 15 perfect bonus
  };
  const rankOf = (m) => MEDALS.indexOf(m);

  // Lightning: correct answers needed in 60 s for Bronze / Silver / Gold at each level
  const LIGHTNING_TARGETS = { starter: [5, 8, 11], explorer: [7, 11, 15], brainiac: [9, 14, 19] };

  /* ---------- per-answer stats ---------- */
  function recordAnswer(profile, run, r) {
    const q = r.question;
    const s = profile.stats;
    s.gatesTotal++;
    if (r.firstTry) {
      s.gatesFirstTry++;
      run.streak = (run.streak || 0) + 1;
      s.bestStreak = Math.max(s.bestStreak, run.streak);
    } else {
      run.streak = 0;
    }
    const subj = s.subjects[q.subject] || (s.subjects[q.subject] = { correct: 0, attempts: 0, firstTry: 0 });
    subj.attempts++;
    if (r.solved) subj.correct++;
    if (r.firstTry) subj.firstTry++;
    if (r.solved) s.typeSolved[q.type] = (s.typeSolved[q.type] || 0) + 1;
    if (q.subject === "spelling" && q.word) {
      if (r.solved && r.misses <= 1) s.spellLists[q.list] = (s.spellLists[q.list] || 0) + 1;
      if (r.misses > 0) s.missedWords[q.word] = (s.missedWords[q.word] || 0) + 1;
    }
    if (r.readAloud) s.readAloudCount++;
    addXp(profile, r.firstTry ? 10 : r.solved ? 5 : 2);
  }

  /* ---------- medals ---------- */
  // summary: { mode, answers:[{firstTry}], mismatches, pairs, score, wrong, level }
  function medalFor(summary) {
    if (summary.mode === "memory") {
      const m = summary.mismatches;
      const p = summary.pairs;
      if (m <= Math.floor(p / 4)) return "perfect";
      if (m <= Math.floor(p / 2)) return "gold";
      if (m <= p) return "silver";
      return "bronze";
    }
    if (summary.mode === "lightning") {
      const [b, s, g] = LIGHTNING_TARGETS[summary.level] || LIGHTNING_TARGETS.explorer;
      if (summary.score >= g) return summary.wrong === 0 ? "perfect" : "gold";
      if (summary.score >= s) return "silver";
      if (summary.score >= b) return "bronze";
      return "none";
    }
    const total = summary.answers.length;
    const first = summary.answers.filter((a) => a.firstTry).length;
    const ratio = total ? first / total : 0;
    if (total && first === total) return "perfect";
    if (ratio >= 0.8) return "gold";
    if (ratio >= 0.5) return "silver";
    return "bronze";
  }

  function getAward(profile, conceptId, modeId) {
    return (profile.awards[conceptId] && profile.awards[conceptId][modeId]) || { best: "none", perfects: 0, plays: 0, highScore: 0 };
  }

  // Save the round's award. Returns { medal, isNewBest, bonusStars, prevBest }
  function saveAward(profile, conceptId, modeId, summary) {
    const medal = medalFor(summary);
    const awards = (profile.awards[conceptId] = profile.awards[conceptId] || {});
    const a = (awards[modeId] = Object.assign({ best: "none", perfects: 0, plays: 0, highScore: 0 }, awards[modeId] || {}));
    const prevBest = a.best;
    a.plays++;
    if (rankOf(medal) > rankOf(a.best)) a.best = medal;
    if (medal === "perfect") {
      a.perfects++;
      profile.stats.perfects = (profile.stats.perfects || 0) + 1;
    }
    if (summary.score != null && summary.score > (a.highScore || 0)) a.highScore = summary.score;
    profile.modesPlayed[modeId] = (profile.modesPlayed[modeId] || 0) + 1;
    profile.lastPlay = { mode: modeId, concept: conceptId };
    addXp(profile, { none: 5, bronze: 10, silver: 20, gold: 35, perfect: 60 }[medal]);
    return { medal, isNewBest: rankOf(medal) > rankOf(prevBest), bonusStars: MEDAL_INFO[medal].bonus, prevBest };
  }

  // 👑 a concept is mastered when every mode it supports has Gold or better
  function isMastered(profile, concept, modes) {
    const playable = modes.filter((m) => m.supports(concept));
    return playable.length > 0 && playable.every((m) => rankOf(getAward(profile, concept.id, m.id).best) >= rankOf("gold"));
  }

  /* ---------- XP & rider rank ---------- */
  const RANKS = [
    { name: "Rookie", emoji: "🐣", xp: 0 },
    { name: "Racer", emoji: "🏎️", xp: 120 },
    { name: "Pro", emoji: "⚡", xp: 350 },
    { name: "Champion", emoji: "🏆", xp: 700 },
    { name: "Super Champion", emoji: "🦸", xp: 1200 },
    { name: "Legend", emoji: "👑", xp: 2000 }
  ];

  function rankFor(xp) {
    let r = 0;
    RANKS.forEach((rank, i) => { if (xp >= rank.xp) r = i; });
    return r;
  }

  function rankProgress(profile) {
    const i = rankFor(profile.xp);
    const cur = RANKS[i];
    const next = RANKS[i + 1];
    return {
      index: i,
      rank: cur,
      next,
      pct: next ? Math.round(((profile.xp - cur.xp) / (next.xp - cur.xp)) * 100) : 100,
      toNext: next ? next.xp - profile.xp : 0
    };
  }

  // Adds XP; remembers a pending level-up the app will celebrate
  function addXp(profile, amount) {
    profile.xp = (profile.xp || 0) + amount;
    const r = rankFor(profile.xp);
    if (r > (profile.rank || 0)) {
      profile.rank = r;
      profile.pendingLevelUp = r;
    }
  }

  // A free gift on level-up: something the child doesn't own yet, else stars
  function levelUpGift(profile) {
    const options = [];
    Vehicles.PAINTS.forEach((p) => { if (!profile.owned.paints.includes(p.id) && p.price <= 25) options.push({ kind: "paints", item: p, label: `${p.name} paint` }); });
    Vehicles.DECALS.forEach((d) => { if (!profile.owned.decals.includes(d.id)) options.push({ kind: "decals", item: d, label: `${d.emoji} ${d.name} decal` }); });
    Pets.PETS.forEach((p) => { if (!profile.owned.pets.includes(p.id) && p.price <= 30) options.push({ kind: "pets", item: p, label: `${p.emoji} ${p.name}` }); });
    if (!options.length) {
      profile.stars += 40;
      return { label: "⭐ 40 bonus stars", emoji: "⭐" };
    }
    const g = options[Math.floor(Math.random() * options.length)];
    profile.owned[g.kind].push(g.item.id);
    return { label: g.label, emoji: g.item.emoji || "🎨" };
  }

  /* ---------- daily mystery chest ---------- */
  let fakeToday = null; // tests can set a date
  function today() {
    const d = fakeToday ? new Date(`${fakeToday}T12:00:00`) : new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function dayBefore(iso) {
    const d = new Date(`${iso}T12:00:00`);
    d.setDate(d.getDate() - 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function chestReady(profile) {
    return profile.daily.lastOpened !== today();
  }

  // Opens today's chest. Day 7 of a streak is a giant chest.
  function openChest(profile) {
    if (!chestReady(profile)) return null;
    const t = today();
    profile.daily.streak = profile.daily.lastOpened === dayBefore(t) ? profile.daily.streak + 1 : 1;
    profile.daily.lastOpened = t;
    const dayInWeek = ((profile.daily.streak - 1) % 7) + 1;
    const prizes = [];
    const stars = dayInWeek === 7 ? 50 : 5 + Math.floor(Math.random() * 11);
    profile.stars += stars;
    prizes.push({ emoji: "⭐", label: `${stars} stars` });
    if (dayInWeek === 7 || Math.random() < 0.3) {
      const gift = levelUpGift(profile);
      prizes.push({ emoji: gift.emoji, label: gift.label });
    }
    addXp(profile, 15);
    return { dayInWeek, streak: profile.daily.streak, prizes, giant: dayInWeek === 7 };
  }

  /* ---------- next goal hint ---------- */
  function nextGoal(profile, modes) {
    const goals = [];
    // cheapest vehicle or pet not owned yet
    const v = Vehicles.VEHICLES.filter((x) => !profile.owned.vehicles.includes(x.id)).sort((a, b) => a.price - b.price)[0];
    if (v) goals.push({ score: Math.max(0, v.price - profile.stars), text: v.price > profile.stars ? `${v.emoji} ${v.name}: ${v.price - profile.stars} more stars!` : `${v.emoji} You can unlock the ${v.name} in the Garage!` });
    const p = Pets.PETS.filter((x) => !profile.owned.pets.includes(x.id)).sort((a, b) => a.price - b.price)[0];
    if (p) goals.push({ score: Math.max(0, p.price - profile.stars), text: p.price > profile.stars ? `${p.emoji} ${p.name} pet: ${p.price - profile.stars} more stars!` : `${p.emoji} You can adopt ${p.name} in the Garage!` });
    // closest concept to mastery
    Concepts.CONCEPTS.forEach((c) => {
      const playable = modes.filter((m) => m.supports(c));
      const missing = playable.filter((m) => rankOf(getAward(profile, c.id, m.id).best) < rankOf("gold")).length;
      if (missing > 0 && missing < playable.length) goals.push({ score: missing * 10, text: `🥇 ${missing} more Gold${missing > 1 ? "s" : ""} for 👑 ${c.label} Master!` });
    });
    const rp = rankProgress(profile);
    if (rp.next) goals.push({ score: rp.toNext / 4, text: `${rp.next.emoji} ${rp.toNext} XP to become a ${rp.next.name}!` });
    goals.sort((a, b) => a.score - b.score);
    return goals.length ? goals[0].text : "👑 You're a LEGEND! Try for PERFECT in every mode!";
  }

  window.BRP.Progress = {
    MEDALS,
    MEDAL_INFO,
    RANKS,
    LIGHTNING_TARGETS,
    rankOf,
    recordAnswer,
    medalFor,
    getAward,
    saveAward,
    isMastered,
    rankProgress,
    addXp,
    levelUpGift,
    today,
    chestReady,
    openChest,
    nextGoal,
    setFakeToday: (iso) => { fakeToday = iso; }
  };
})();
