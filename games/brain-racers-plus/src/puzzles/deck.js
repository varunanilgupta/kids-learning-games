(function () {
  window.BRP = window.BRP || {};
  const { Curriculum, Spelling, WonderPuzzles, Normalize, Basics } = window.BRP;
  const { shuffle } = Normalize;

  // 8 tracks. recipe = which question source fills each of the 5 gates (shuffled per race).
  const TRACKS = {
    math: { label: "🔢 Number Valley", art: "🔢➕🏍️", ribbon: "Math & Logic", desc: "Add, subtract, missing numbers, patterns & brain teasers!",
      recipe: ["math", "counting", "wonder:logic", "math", "wonder:logic"] },
    phonics: { label: "🔠 Phonics Park", art: "🔠🎵👀", ribbon: "Phonics & Words", desc: "First sounds, rhymes, sight words, opposites & YOUR spelling words!",
      recipe: ["phonics", "phonics", "opposites", "spell:mine", "phonics"] },
    shapes: { label: "⏰ Shape & Clock City", art: "🔷⏰🔢", ribbon: "Shapes, Counting & Time", desc: "Name shapes, count pictures, tell the time & learn the calendar!",
      recipe: ["shapes", "counting", "time", "shapes", "time"] },
    english: { label: "📚 Word Speedway", art: "🔤📚✨", ribbon: "Spelling & Reading", desc: "Spell colours, stars & animals, plurals, and read clues out loud!",
      recipe: ["spell:mine", "bank:english", "reading", "spell:any", "bank:english"] },
    colours: { label: "🎨 Colour Town", art: "🎨🌈🖌️", ribbon: "Colours", desc: "Name colours, mix paints, catch colours & spell colour words!",
      recipe: ["colours", "spell:colours", "colours", "colours", "spell:colours"] },
    nature: { label: "🦁 Jungle Trail", art: "🦁🌴🦋", ribbon: "Animals & Nature", desc: "Animal homes, life cycles, sorting & spelling animal names!",
      recipe: ["wonder:nature", "spell:animals", "wonder:nature", "spell:animals", "wonder:nature"] },
    planets: { label: "🪐 Cosmic Circuit", art: "☀️🪐🚀", ribbon: "Space & Stars", desc: "The Sun, the Moon, all 8 planets — and spelling star words!",
      recipe: ["bank:planets", "wonder:space", "spell:space", "bank:planets", "wonder:space"] },
    science: { label: "🔬 Science Lab Loop", art: "🧪🧲💡", ribbon: "Everyday Science", desc: "Magnets, melting, floating, healthy food & the human body!",
      recipe: ["wonder:science", "wonder:science", "wonder:science", "wonder:science", "wonder:science"] },
    manners: { label: "🙏 Kindness Town", art: "🙏👵🚦", ribbon: "Manners & Safety", desc: "Greet elders, magic words, road safety & healthy habits!",
      recipe: ["bank:manners", "bank:manners", "bank:manners", "bank:manners", "bank:manners"] },
    mix: { label: "🏆 Rainbow Mix Rally", art: "🏆🌈⚡", ribbon: "Grand Prix", desc: "A bit of everything in one super race!",
      recipe: null }
  };

  const MIX_SOURCES = ["math", "phonics", "shapes", "counting", "time", "opposites", "spell:mine", "spell:any", "colours", "bank:manners", "bank:planets", "wonder:nature", "wonder:science", "bank:english", "wonder:logic", "reading", "spell:animals", "wonder:space"];

  const GATE_COUNT = 5;

  // Normalised puzzle pools (built once)
  let wonderByWorld = null;
  let readingPool = null;
  function ensureWonder() {
    if (wonderByWorld) return;
    wonderByWorld = {};
    readingPool = [];
    WonderPuzzles.PUZZLES.forEach((p) => {
      const q = Normalize.fromWonder(p);
      if (!q) return;
      if (q.type === "read_aloud") {
        readingPool.push(p);
        return; // reading clues live on Word Speedway (and the Mix)
      }
      (wonderByWorld[p.world] = wonderByWorld[p.world] || []).push(p);
    });
  }

  // Difficulty preference: starter = easy only, explorer = easy first (max 1 hard / race), brainiac = hard first
  function orderByDifficulty(list, difficulty, hardUsed) {
    const easy = shuffle(list.filter((p) => p.difficulty !== "hard"));
    const hard = shuffle(list.filter((p) => p.difficulty === "hard"));
    if (difficulty === "starter") return easy.length ? easy : hard;
    if (difficulty === "brainiac") return hard.concat(easy);
    if (hardUsed >= 1) return easy.length ? easy : hard;
    return Math.random() < 0.3 && hard.length ? hard.concat(easy) : easy.concat(hard);
  }

  // Draw one question from a source, avoiding ids in `used`
  function draw(source, difficulty, used, ctx = { hardUsed: 0, lastType: null }) {
    const notUsed = (q) => q && !used.has(q.id);

    if (source === "math") {
      for (let i = 0; i < 8; i++) {
        const q = Normalize.fromRacers(Curriculum.generateMathQuestion(difficulty === "starter" ? "starter" : "explorer"), "math");
        if (notUsed(q)) return q;
      }
    }
    // Generated subjects: Explorer gets at most one "hard" question per race
    const GENERATED = {
      colours: () => Spelling.generateColourQuestion(difficulty),
      phonics: () => Basics.generateBasic("phonics", difficulty),
      opposites: () => Basics.generateBasic("opposites", difficulty),
      shapes: () => Basics.generateBasic("shapes", difficulty),
      counting: () => Basics.generateBasic("counting", difficulty),
      time: () => Basics.generateBasic("time", difficulty)
    };
    if (GENERATED[source]) {
      let fallback = null;
      for (let i = 0; i < 12; i++) {
        const q = Normalize.fromGenerated(GENERATED[source](), source);
        const tooHard = difficulty === "explorer" && ctx.hardUsed >= 1 && q.difficulty === "hard";
        const sameType = ctx.lastType && q.type === ctx.lastType && q.type !== "choice";
        if (notUsed(q) && !tooHard && !sameType) return q;
        if (notUsed(q) && !tooHard && !fallback) fallback = q;
      }
      if (fallback) return fallback;
    }
    if (source.startsWith("spell:")) {
      const list = source.split(":")[1];
      for (let i = 0; i < 10; i++) {
        const q = Normalize.fromGenerated(Spelling.generateSpellingQuestion(difficulty, list === "any" ? null : list), source);
        if (notUsed(q) && !used.has(`word:${q.word}`)) return q;
      }
    }
    if (source.startsWith("bank:")) {
      const subject = source.split(":")[1];
      const pool = Curriculum.allBankQuestions(subject, difficulty).map((q) => Normalize.fromRacers(q, source));
      const ordered = orderByDifficulty(pool.filter(notUsed), difficulty, ctx.hardUsed);
      if (ordered.length) return ordered[0];
    }
    if (source.startsWith("wonder:") || source === "reading") {
      ensureWonder();
      const raw = source === "reading" ? readingPool : wonderByWorld[source.split(":")[1]] || [];
      const pool = raw.filter((p) => !used.has(p.id));
      const ordered = orderByDifficulty(pool, difficulty, ctx.hardUsed);
      // Prefer a different mechanic than the previous gate
      const pickRaw = ordered.find((p) => p.type !== ctx.lastType) || ordered[0];
      if (pickRaw) return Normalize.fromWonder(pickRaw);
    }
    return null;
  }

  function buildRaceDeck(trackId, difficulty) {
    const track = TRACKS[trackId] || TRACKS.math;
    const recipe = track.recipe ? shuffle(track.recipe) : shuffle(MIX_SOURCES).slice(0, GATE_COUNT);
    const used = new Set();
    const ctx = { hardUsed: 0, lastType: null };
    const deck = [];
    recipe.forEach((source) => {
      let q = draw(source, difficulty, used, ctx);
      if (!q) q = draw("math", difficulty, used, ctx); // never leave a gate empty
      used.add(q.id);
      if (q.word) used.add(`word:${q.word}`);
      if (q.difficulty === "hard") ctx.hardUsed += 1;
      ctx.lastType = q.type;
      deck.push(q);
    });
    return deck;
  }

  // A brand-new question from the same source, never the current one (second-miss "fresh puzzle")
  function freshFor(question, difficulty, usedIds) {
    const used = new Set(usedIds || []);
    used.add(question.id);
    let q = draw(question.source, difficulty, used, { hardUsed: 1, lastType: null });
    // Fresh questions should be tap-to-answer types so the child can try again right away
    for (let i = 0; i < 4 && q && ["sort", "sequence", "catcher"].includes(q.type); i++) {
      used.add(q.id);
      q = draw(question.source, difficulty, used, { hardUsed: 1, lastType: null });
    }
    return q || draw("math", difficulty, used);
  }

  /* ==================== GENERAL DECKS FOR EVERY GAME MODE ==================== */
  // Plain-text length of a label (labels may contain a little HTML, e.g. sight words)
  const textLen = (html) => String(html).replace(/<[^>]*>/g, "").length;

  // Quick modes (Balloon Pop, Lightning) need one-tap questions with a few short answers
  function QUICK_FILTER(q) {
    return Boolean(q && q.type === "choice" && q.options && q.options.length >= 2 && q.options.length <= 4 &&
      q.options.every((o) => textLen(o.label) <= 26));
  }

  // Lightning shows answers as big cards, so longer (sentence) answers are fine — still one tap, max 4 options
  function TAP_FILTER(q) {
    return Boolean(q && q.type === "choice" && q.options && q.options.length >= 2 && q.options.length <= 4 &&
      q.options.every((o) => textLen(o.label) <= 60));
  }

  // One question from any of `sources` that passes `filter`, avoiding `used`.
  // If a source runs dry the used-set is reset for it, so long rounds (Lightning) never get stuck.
  function nextQuestion(sources, difficulty, used, filter, ctx = { hardUsed: 0, lastType: null }) {
    const order = shuffle(sources);
    for (let round = 0; round < 2; round++) {
      for (const source of order) {
        const rejected = new Set(used);
        for (let i = 0; i < 14; i++) {
          const q = draw(source, difficulty, rejected, ctx);
          if (!q) break;
          if (!filter || filter(q)) return q;
          rejected.add(q.id); // try a different one next time
        }
      }
      used.clear(); // everything used up → allow repeats
    }
    return draw("math", difficulty, new Set(), ctx);
  }

  // A deck of `count` questions cycling through a concept's sources
  function buildDeck(sources, count, difficulty, filter) {
    const used = new Set();
    const ctx = { hardUsed: 0, lastType: null };
    const deck = [];
    const cycle = shuffle(sources);
    for (let i = 0; i < count; i++) {
      const source = cycle[i % cycle.length];
      let q = null;
      const rejected = new Set(used);
      for (let tries = 0; tries < 14 && !q; tries++) {
        const cand = draw(source, difficulty, rejected, ctx);
        if (!cand) break;
        if (!filter || filter(cand)) q = cand;
        else rejected.add(cand.id);
      }
      if (!q) q = nextQuestion(sources, difficulty, used, filter, ctx);
      used.add(q.id);
      if (q.word) used.add(`word:${q.word}`);
      if (q.difficulty === "hard") ctx.hardUsed += 1;
      ctx.lastType = q.type;
      deck.push(q);
    }
    return deck;
  }

  // All questions for the debug validator
  function allStaticQuestions() {
    ensureWonder();
    const out = [];
    WonderPuzzles.PUZZLES.forEach((p) => out.push(Normalize.fromWonder(p)));
    ["english", "manners", "planets"].forEach((s) => Curriculum.allBankQuestions(s, "explorer").forEach((q) => out.push(Normalize.fromRacers(q, `bank:${s}`))));
    return out;
  }

  window.BRP.Deck = { TRACKS, MIX_SOURCES, GATE_COUNT, buildRaceDeck, buildDeck, nextQuestion, QUICK_FILTER, TAP_FILTER, freshFor, draw, allStaticQuestions };
})();
