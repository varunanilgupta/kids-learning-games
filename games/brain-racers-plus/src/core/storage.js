(function () {
  window.BRP = window.BRP || {};

  const STORAGE_KEY = "brainRacersPlus_v1";

  const SUBJECTS = ["math", "counting", "phonics", "english", "spelling", "colours", "shapes", "time", "opposites", "manners", "planets", "space", "nature", "science", "logic"];

  function defaultProfile() {
    const subjects = {};
    SUBJECTS.forEach((s) => { subjects[s] = { correct: 0, attempts: 0, firstTry: 0 }; });
    return {
      version: 2,
      riderName: "Super Rider",
      stars: 10,
      difficulty: "explorer", // starter | explorer | brainiac
      persona: "zoom",
      voiceName: "",
      voiceRate: 0.94,
      voicePitch: 1.08,
      owned: {
        vehicles: ["pedal-bike", "red-lightning", "blaze-car"],
        paints: ["factory"],
        decals: ["none"],
        trails: ["none"],
        helmets: ["flame"],
        pets: ["none"]
      },
      equipped: { vehicle: "red-lightning", helmet: "flame", paint: "factory", decal: "none", trail: "none", pet: "none" },
      upgrades: {}, // { vehicleId: { engine: 0-3, tyres, suspension, turbo } }
      stickers: [],
      trackWins: {},
      tracksRaced: {},
      stats: {
        racesFinished: 0,
        firstPlaces: 0,
        brainiacRaces: 0,
        gatesTotal: 0,
        gatesFirstTry: 0,
        bestStreak: 0,
        starsEarnedTotal: 0,
        readAloudCount: 0,
        upgradesBought: 0,
        subjects,
        typeSolved: {},
        spellLists: {},
        missedWords: {},
        questsFinished: 0,
        bossesDefeated: 0,
        perfects: 0
      },
      customWords: [], // parent's own spelling list
      awards: {}, // awards[conceptId][modeId] = { best, perfects, plays, highScore }
      lastPlay: { mode: "race", concept: "mix" },
      modesPlayed: {},
      xp: 0,
      rank: 0,
      daily: { lastOpened: "", streak: 0 }
    };
  }

  // Deep-ish merge so new fields appear for older saves
  function mergeProfile(base, saved) {
    const out = Object.assign({}, base, saved);
    out.owned = Object.assign({}, base.owned, saved.owned || {});
    Object.keys(base.owned).forEach((k) => {
      out.owned[k] = Array.from(new Set(base.owned[k].concat(out.owned[k] || [])));
    });
    out.equipped = Object.assign({}, base.equipped, saved.equipped || {});
    out.stats = Object.assign({}, base.stats, saved.stats || {});
    out.stats.subjects = Object.assign({}, base.stats.subjects, (saved.stats && saved.stats.subjects) || {});
    ["typeSolved", "spellLists", "missedWords"].forEach((k) => {
      out.stats[k] = Object.assign({}, (saved.stats && saved.stats[k]) || {});
    });
    out.upgrades = Object.assign({}, saved.upgrades || {});
    out.trackWins = Object.assign({}, saved.trackWins || {});
    out.tracksRaced = Object.assign({}, saved.tracksRaced || {});
    out.stickers = Array.isArray(saved.stickers) ? saved.stickers.slice() : [];
    out.customWords = Array.isArray(saved.customWords) ? saved.customWords.slice() : [];
    out.awards = JSON.parse(JSON.stringify(saved.awards || {}));
    out.lastPlay = Object.assign({}, base.lastPlay, saved.lastPlay || {});
    out.modesPlayed = Object.assign({}, saved.modesPlayed || {});
    out.daily = Object.assign({}, base.daily, saved.daily || {});
    return out;
  }

  function readJson(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  const Storage = {
    SUBJECTS,
    defaultProfile,

    load() {
      const saved = readJson(STORAGE_KEY);
      const profile = saved ? mergeProfile(defaultProfile(), saved) : defaultProfile();
      if (!profile.owned.vehicles.includes(profile.equipped.vehicle)) profile.equipped.vehicle = "red-lightning";
      return profile;
    },

    save(profile) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      } catch {
        // storage full or blocked (private mode) — game still works for this session
      }
    },

    reset() {
      const fresh = defaultProfile();
      this.save(fresh);
      return fresh;
    }
  };

  window.BRP.Storage = Storage;
})();
