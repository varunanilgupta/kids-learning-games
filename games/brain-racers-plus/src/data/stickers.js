(function () {
  window.BRP = window.BRP || {};

  const subj = (p, s) => (p.stats.subjects[s] && p.stats.subjects[s].correct) || 0;
  const typeCount = (p, t) => p.stats.typeSolved[t] || 0;

  // Sticker Book: each sticker has a rule that is checked against the player's profile
  const STICKERS = [
    // Racing
    { id: "first-race", emoji: "🏁", name: "First Finish!", desc: "Finish your first race!", check: (p) => p.stats.racesFinished >= 1 },
    { id: "grand-champ", emoji: "🏆", name: "Grand Prix King", desc: "Win 1st place 3 times!", check: (p) => p.stats.firstPlaces >= 3 },
    { id: "world-tour", emoji: "🗺️", name: "Concept Explorer", desc: "Play 10 different concepts!", check: (p) => Object.keys(p.awards || {}).length >= 10 },
    { id: "streak-star", emoji: "🔥", name: "Streak Star", desc: "Get 5 first-try gates in a row!", check: (p) => p.stats.bestStreak >= 5 },
    { id: "brainiac-hero", emoji: "🧠", name: "Brainiac Hero", desc: "Finish a race on Brainiac level!", check: (p) => p.stats.brainiacRaces >= 1 },
    { id: "gold-crown", emoji: "👑", name: "Brain Champion", desc: "Earn 200 stars in total!", check: (p) => p.stats.starsEarnedTotal >= 200 },

    // Subjects
    { id: "math-whiz", emoji: "🔢", name: "Math Wizard", desc: "Answer 5 Math gates right!", check: (p) => subj(p, "math") >= 5 },
    { id: "word-star", emoji: "📚", name: "Word Superstar", desc: "Answer 5 One & Many gates right!", check: (p) => subj(p, "english") >= 5 },
    { id: "kind-hero", emoji: "🙏", name: "Polite Hero", desc: "Answer 5 Manners gates right!", check: (p) => subj(p, "manners") >= 5 },
    { id: "space-ace", emoji: "🪐", name: "Planet Explorer", desc: "Answer 5 Space gates right!", check: (p) => subj(p, "planets") + subj(p, "space") >= 5 },
    { id: "animal-friend", emoji: "🐘", name: "Animal Friend", desc: "Solve 3 Jungle Trail puzzles!", check: (p) => subj(p, "nature") >= 3 },
    { id: "science-wiz", emoji: "🧪", name: "Science Wiz", desc: "Solve 3 Science Lab puzzles!", check: (p) => subj(p, "science") >= 3 },
    { id: "logic-pro", emoji: "🧩", name: "Logic Pro", desc: "Solve 3 Logic puzzles!", check: (p) => subj(p, "logic") >= 3 },
    { id: "colour-champ", emoji: "🎨", name: "Colour Champ", desc: "Answer 10 Colour gates right!", check: (p) => subj(p, "colours") >= 10 },

    // Phonics, shapes, counting, time, opposites
    { id: "sound-detective", emoji: "🔠", name: "Sound Detective", desc: "Answer 10 Phonics gates right!", check: (p) => subj(p, "phonics") >= 10 },
    { id: "shape-spotter", emoji: "🔷", name: "Shape Spotter", desc: "Answer 5 Shape gates right!", check: (p) => subj(p, "shapes") >= 5 },
    { id: "super-counter", emoji: "🧮", name: "Super Counter", desc: "Answer 5 Counting gates right!", check: (p) => subj(p, "counting") >= 5 },
    { id: "clock-master", emoji: "⏰", name: "Clock Master", desc: "Answer 5 Time & Calendar gates right!", check: (p) => subj(p, "time") >= 5 },
    { id: "opposite-pro", emoji: "↔️", name: "Opposite Pro", desc: "Answer 5 Opposites gates right!", check: (p) => subj(p, "opposites") >= 5 },

    // Spelling
    { id: "my-words-champ", emoji: "📝", name: "My Words Champ", desc: "Spell 5 of your own spelling words!", check: (p) => (p.stats.spellLists.mine || 0) >= 5 },
    { id: "spelling-bee", emoji: "🐝", name: "Spelling Bee", desc: "Spell 10 words right!", check: (p) => subj(p, "spelling") >= 10 },
    { id: "animal-speller", emoji: "🦁", name: "Animal Speller", desc: "Spell 5 animal words!", check: (p) => (p.stats.spellLists.animals || 0) >= 5 },
    { id: "star-speller", emoji: "🌟", name: "Star Speller", desc: "Spell 5 star & space words!", check: (p) => (p.stats.spellLists.space || 0) >= 5 },
    { id: "rainbow-speller", emoji: "🌈", name: "Rainbow Speller", desc: "Spell 5 colour words!", check: (p) => (p.stats.spellLists.colours || 0) >= 5 },

    // Puzzle types
    { id: "bubble-catcher", emoji: "🧺", name: "Bubble Catcher", desc: "Win a Catcher Arcade gate!", check: (p) => typeCount(p, "catcher") >= 1 },
    { id: "super-reader", emoji: "📖", name: "Super Reader", desc: "Read 3 clues out loud!", check: (p) => p.stats.readAloudCount >= 3 },
    { id: "super-sorter", emoji: "🗂️", name: "Super Sorter", desc: "Finish 2 Sort gates!", check: (p) => typeCount(p, "sort") >= 2 },
    { id: "order-master", emoji: "📏", name: "Order Master", desc: "Finish 2 Order gates!", check: (p) => typeCount(p, "sequence") >= 2 },

    // Modes & awards
    { id: "perfect-first", emoji: "🏆", name: "Perfect!", desc: "Win your first PERFECT trophy!", check: (p) => (p.stats.perfects || 0) >= 1 },
    { id: "perfect-five", emoji: "💎", name: "Perfect Five", desc: "Win 5 PERFECT trophies!", check: (p) => (p.stats.perfects || 0) >= 5 },
    { id: "mode-explorer", emoji: "🎮", name: "Mode Explorer", desc: "Play all 5 game modes!", check: (p) => Object.keys(p.modesPlayed || {}).length >= 5 },
    { id: "concept-master", emoji: "👑", name: "Concept Master", desc: "Get Gold in every mode for one concept!", check: (p) => Boolean(p.hasMastery) },
    { id: "lightning-legend", emoji: "⚡", name: "Lightning Legend", desc: "Win Gold in a Lightning Round!", check: (p) => medalAtLeast(p, "lightning", "gold") },
    { id: "memory-star", emoji: "🧠", name: "Memory Star", desc: "Win Gold in Memory Match!", check: (p) => medalAtLeast(p, "memory", "gold") },
    { id: "balloon-boss", emoji: "🎈", name: "Balloon Buster", desc: "Win Gold in Balloon Pop!", check: (p) => medalAtLeast(p, "balloon", "gold") },
    { id: "quest-hero", emoji: "🗺️", name: "Quest Hero", desc: "Finish 5 Quest Paths!", check: (p) => (p.stats.questsFinished || 0) >= 5 },
    { id: "boss-buster", emoji: "👾", name: "Boss Buster", desc: "Defeat Robo-Rex the boss!", check: (p) => (p.stats.bossesDefeated || 0) >= 1 },
    { id: "level-up", emoji: "⭐", name: "Level Up!", desc: "Reach the Racer rank!", check: (p) => (p.rank || 0) >= 1 },
    { id: "champion-rank", emoji: "🦸", name: "True Champion", desc: "Reach the Champion rank!", check: (p) => (p.rank || 0) >= 3 },
    { id: "streak-7", emoji: "📅", name: "7-Day Streak", desc: "Open the daily chest 7 days in a row!", check: (p) => (p.daily && p.daily.streak) >= 7 },
    { id: "pet-pal", emoji: "🐾", name: "Pet Pal", desc: "Adopt a ride-along pet!", check: (p) => (p.owned.pets || []).length >= 2 },

    // Garage
    { id: "garage-collector", emoji: "🚗", name: "Garage Collector", desc: "Own 5 vehicles!", check: (p) => p.owned.vehicles.length >= 5 },
    { id: "upgrade-mechanic", emoji: "🔧", name: "Upgrade Mechanic", desc: "Buy 3 upgrades!", check: (p) => p.stats.upgradesBought >= 3 },
    { id: "style-star", emoji: "💅", name: "Style Star", desc: "Use a paint, decal AND trail!", check: (p) => p.equipped.paint !== "factory" && p.equipped.decal !== "none" && p.equipped.trail !== "none" }
  ];

  function medalAtLeast(p, modeId, medal) {
    const order = ["none", "bronze", "silver", "gold", "perfect"];
    return Object.values(p.awards || {}).some((byMode) => byMode[modeId] && order.indexOf(byMode[modeId].best) >= order.indexOf(medal));
  }

  // Returns the list of newly earned stickers (all of them, not just the first)
  function evaluate(profile) {
    const fresh = [];
    STICKERS.forEach((st) => {
      if (!profile.stickers.includes(st.id) && st.check(profile)) {
        profile.stickers.push(st.id);
        fresh.push(st);
      }
    });
    return fresh;
  }

  window.BRP.Stickers = { STICKERS, evaluate };
})();
