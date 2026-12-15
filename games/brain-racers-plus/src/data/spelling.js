(function () {
  window.BRP = window.BRP || {};

  /* ==================== COLOURS ==================== */
  // name, swatch hex, things that are this colour (emoji + word)
  const COLOURS = [
    { name: "red", hex: "#ef4444", things: [["🍎", "an apple"], ["🍓", "a strawberry"], ["🚒", "a fire truck"], ["🌹", "a rose"]] },
    { name: "orange", hex: "#f97316", things: [["🍊", "an orange"], ["🥕", "a carrot"], ["🎃", "a pumpkin"], ["🦊", "a fox"]] },
    { name: "yellow", hex: "#facc15", things: [["🍌", "a banana"], ["🌻", "a sunflower"], ["🐤", "a baby chick"], ["🍋", "a lemon"]] },
    { name: "green", hex: "#22c55e", things: [["🥦", "broccoli"], ["🐸", "a frog"], ["🍀", "a clover"], ["🥒", "a cucumber"]] },
    { name: "blue", hex: "#3b82f6", things: [["🫐", "blueberries"], ["🐳", "a blue whale"], ["💧", "a water drop"], ["🦋", "a blue butterfly"]] },
    { name: "purple", hex: "#a855f7", things: [["🍇", "grapes"], ["🍆", "an eggplant"], ["☂️", "a purple umbrella"], ["🔮", "a crystal ball"]] },
    { name: "pink", hex: "#f472b6", things: [["🐷", "a pig"], ["🌸", "a cherry blossom"], ["🦩", "a flamingo"], ["🎀", "a ribbon"]] },
    { name: "brown", hex: "#92400e", things: [["🐻", "a bear"], ["🍫", "chocolate"], ["🪵", "a log"], ["🥔", "a potato"]] },
    { name: "black", hex: "#111827", things: [["🐈‍⬛", "a black cat"], ["🎩", "a top hat"], ["🎱", "a pool ball"], ["🕷️", "a spider"]] },
    { name: "white", hex: "#f8fafc", things: [["☁️", "a cloud"], ["⛄", "a snowman"], ["🥛", "milk"], ["🐑", "a sheep"]] },
    { name: "grey", hex: "#9ca3af", things: [["🐘", "an elephant"], ["🐭", "a mouse"], ["🪨", "a rock"], ["🐺", "a wolf"]] }
  ];

  const COLOUR_MIXES = [
    { a: "red", b: "yellow", result: "orange", hard: false },
    { a: "blue", b: "yellow", result: "green", hard: false },
    { a: "red", b: "blue", result: "purple", hard: true },
    { a: "red", b: "white", result: "pink", hard: true },
    { a: "black", b: "white", result: "grey", hard: true }
  ];

  const NATURE_COLOURS = [
    { q: "What colour is the sky on a sunny day?", art: "🌤️", answer: "blue" },
    { q: "What colour is fresh grass?", art: "🌱", answer: "green" },
    { q: "What colour is a ripe banana?", art: "🍌", answer: "yellow" },
    { q: "What colour is a carrot?", art: "🥕", answer: "orange" },
    { q: "What colour is fresh snow?", art: "❄️", answer: "white" },
    { q: "What colour is a tree trunk?", art: "🌳", answer: "brown" },
    { q: "What colour is a ripe strawberry?", art: "🍓", answer: "red" },
    { q: "What colour is the night sky with no moon?", art: "🌌", answer: "black" }
  ];

  /* ==================== SPELLING WORD LISTS ==================== */
  // level "starter" = 3–4 letters; "explorer" = 5+ letters. misspell = tricky wrong spellings (never equal to the word)
  const SPELL_WORDS = [
    // Colours
    { word: "red", list: "colours", art: "🟥", level: "starter", sentence: "A shiny apple is red.", misspell: ["rad", "redd"] },
    { word: "blue", list: "colours", art: "🟦", level: "starter", sentence: "The sea looks blue.", misspell: ["bloo", "blew"] },
    { word: "pink", list: "colours", art: "🩷", level: "starter", sentence: "The flamingo is pink.", misspell: ["pinc", "pingk"] },
    { word: "green", list: "colours", art: "🟩", level: "explorer", sentence: "Frogs are green.", misspell: ["grean", "gren"] },
    { word: "yellow", list: "colours", art: "🟨", level: "explorer", sentence: "The sun is bright yellow.", misspell: ["yello", "yelow"] },
    { word: "orange", list: "colours", art: "🟧", level: "explorer", sentence: "A pumpkin is orange.", misspell: ["orenge", "orang"] },
    { word: "purple", list: "colours", art: "🟪", level: "explorer", sentence: "Grapes can be purple.", misspell: ["purpel", "perple"] },
    { word: "brown", list: "colours", art: "🟫", level: "explorer", sentence: "The bear has brown fur.", misspell: ["broun", "brawn"] },
    { word: "black", list: "colours", art: "⬛", level: "explorer", sentence: "The night sky is black.", misspell: ["blak", "blac"] },
    { word: "white", list: "colours", art: "⬜", level: "explorer", sentence: "Snow is white.", misspell: ["wite", "whight"] },

    // Stars & space
    { word: "sun", list: "space", art: "☀️", level: "starter", sentence: "The sun is a giant star.", misspell: ["son", "sunn"] },
    { word: "moon", list: "space", art: "🌙", level: "starter", sentence: "The moon glows at night.", misspell: ["mune", "moone"] },
    { word: "star", list: "space", art: "⭐", level: "starter", sentence: "A star twinkles in the sky.", misspell: ["starr", "ster"] },
    { word: "stars", list: "space", art: "✨", level: "explorer", sentence: "We count the stars at night.", misspell: ["starz", "starrs"] },
    { word: "comet", list: "space", art: "☄️", level: "explorer", sentence: "A comet has a long glowing tail.", misspell: ["commet", "comit"] },
    { word: "earth", list: "space", art: "🌍", level: "explorer", sentence: "Earth is our home planet.", misspell: ["erth", "eath"] },
    { word: "mars", list: "space", art: "🔴", level: "explorer", sentence: "Mars is the red planet.", misspell: ["marz", "mers"] },
    { word: "rocket", list: "space", art: "🚀", level: "explorer", sentence: "The rocket blasts into space.", misspell: ["rokket", "rockit"] },
    { word: "planet", list: "space", art: "🪐", level: "explorer", sentence: "Saturn is a planet with rings.", misspell: ["planit", "plannet"] },
    { word: "saturn", list: "space", art: "🪐", level: "explorer", sentence: "Saturn has beautiful rings.", misspell: ["saturne", "satern"] },

    // Animals
    { word: "cat", list: "animals", art: "🐱", level: "starter", sentence: "The cat says meow.", misspell: ["kat", "catt"] },
    { word: "dog", list: "animals", art: "🐶", level: "starter", sentence: "The dog wags its tail.", misspell: ["dawg", "dogg"] },
    { word: "cow", list: "animals", art: "🐮", level: "starter", sentence: "The cow gives us milk.", misspell: ["kow", "cou"] },
    { word: "pig", list: "animals", art: "🐷", level: "starter", sentence: "The pig rolls in the mud.", misspell: ["pigg", "peg"] },
    { word: "hen", list: "animals", art: "🐔", level: "starter", sentence: "The hen lays an egg.", misspell: ["hin", "henn"] },
    { word: "fox", list: "animals", art: "🦊", level: "starter", sentence: "The fox has a bushy tail.", misspell: ["focks", "fax"] },
    { word: "lion", list: "animals", art: "🦁", level: "explorer", sentence: "The lion roars loudly.", misspell: ["lyon", "loin"] },
    { word: "frog", list: "animals", art: "🐸", level: "explorer", sentence: "The frog hops on a lily pad.", misspell: ["frogg", "phrog"] },
    { word: "duck", list: "animals", art: "🦆", level: "explorer", sentence: "The duck says quack.", misspell: ["duk", "duc"] },
    { word: "horse", list: "animals", art: "🐴", level: "explorer", sentence: "The horse runs fast.", misspell: ["hors", "horce"] },
    { word: "tiger", list: "animals", art: "🐯", level: "explorer", sentence: "The tiger has black stripes.", misspell: ["tigar", "tyger"] },
    { word: "zebra", list: "animals", art: "🦓", level: "explorer", sentence: "The zebra is black and white.", misspell: ["zeebra", "zebrah"] },
    { word: "monkey", list: "animals", art: "🐵", level: "explorer", sentence: "The monkey swings in the trees.", misspell: ["monky", "munkey"] },
    { word: "rabbit", list: "animals", art: "🐰", level: "explorer", sentence: "The rabbit has long ears.", misspell: ["rabit", "rabbet"] },
    { word: "turtle", list: "animals", art: "🐢", level: "explorer", sentence: "The turtle carries its shell.", misspell: ["turtel", "tertle"] },
    { word: "elephant", list: "animals", art: "🐘", level: "explorer", sentence: "The elephant has a long trunk.", misspell: ["elefant", "eliphant"] },
    { word: "giraffe", list: "animals", art: "🦒", level: "explorer", sentence: "The giraffe has a very long neck.", misspell: ["girafe", "jiraffe"] }
  ];

  const LIST_LABELS = { colours: "🎨 Colour Word", space: "⭐ Star & Space Word", animals: "🐾 Animal Word", mine: "📝 My Word" };

  /* ==================== PARENT'S OWN SPELLING LIST ==================== */
  let CUSTOM_WORDS = [];

  // Believable wrong spellings for any word: swap a vowel, double/undouble a letter, drop a letter, swap two letters
  function autoMisspell(word) {
    const out = new Set();
    const vowelSwap = { a: "e", e: "i", i: "e", o: "u", u: "o" };
    const tries = [
      () => { const i = word.search(/[aeiou]/); return i < 0 ? null : word.slice(0, i) + vowelSwap[word[i]] + word.slice(i + 1); },
      () => { const m = word.match(/([a-z])\1/); return m ? word.replace(m[0], m[1]) : null; },
      () => { const i = Math.max(1, Math.floor(word.length / 2)); return /[bcdfghklmnprstz]/.test(word[i]) ? word.slice(0, i) + word[i] + word.slice(i) : null; },
      () => (word.length > 3 ? word.slice(0, -2) + word[word.length - 1] + word[word.length - 2] : null),
      () => (word.length > 3 ? word.slice(0, 1) + word.slice(2) : null),
      () => (word.endsWith("e") && word.length > 3 ? word.slice(0, -1) : word + "e"),
      () => { const i = word.search(/[aeiou]/); return i < 0 ? word + "h" : word.slice(0, i) + word[i] + word[i] + word.slice(i + 1); }
    ];
    for (const t of tries) {
      const w = t();
      if (w && w !== word && /^[a-z]+$/.test(w)) out.add(w);
      if (out.size >= 2) break;
    }
    return Array.from(out).slice(0, 2);
  }

  // words: array of lowercase strings (already cleaned by the app)
  function setCustomWords(words) {
    CUSTOM_WORDS = (words || []).map((word) => ({
      word,
      list: "mine",
      art: "📝",
      level: word.length <= 4 ? "starter" : "explorer",
      sentence: "",
      misspell: autoMisspell(word)
    }));
  }

  // Clean a parent's typed list: letters only, 2–14 letters, no duplicates, max 40 words
  function cleanWordList(text) {
    const words = String(text || "").toLowerCase().split(/[\s,;]+/).map((w) => w.replace(/[^a-z]/g, "")).filter((w) => w.length >= 2 && w.length <= 14);
    return Array.from(new Set(words)).slice(0, 40);
  }
  const ALPHABET = "abcdefghijklmnopqrstuvwxyz";

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  function pick(arr) {
    return arr[randInt(0, arr.length - 1)];
  }
  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  function cap(w) {
    return w.charAt(0).toUpperCase() + w.slice(1);
  }
  function swatch(hex, size = 70) {
    return `<span class="colour-swatch" style="background:${hex};width:${size}px;height:${size}px;"></span>`;
  }
  function colourByName(name) {
    return COLOURS.find((c) => c.name === name);
  }

  // Three colour-name options (with swatch art) including the answer
  function colourOptions(answer, extraAvoid = []) {
    const others = shuffle(COLOURS.filter((c) => c.name !== answer && !extraAvoid.includes(c.name))).slice(0, 2);
    return [colourByName(answer)].concat(others).map((c) => ({
      art: `<span class="colour-dot" style="background:${c.hex}"></span>`,
      label: cap(c.name),
      correct: c.name === answer
    }));
  }

  /* ==================== COLOUR QUESTION GENERATORS ==================== */
  function genNameTheColour(difficulty) {
    const c = pick(difficulty === "starter" ? COLOURS.slice(0, 7) : COLOURS);
    const thing = pick(c.things);
    const useSwatch = Math.random() < 0.5;
    return {
      id: `col_name_${c.name}_${useSwatch ? "sw" : thing[1]}`,
      subject: "colours",
      type: "choice",
      difficulty: "easy",
      pill: "🎨 Colour Gate",
      prompt: useSwatch ? "What colour is this paint splat?" : `What colour is ${thing[1]}?`,
      spoken: useSwatch ? "What colour is this paint splat?" : `What colour is ${thing[1]}?`,
      visualHtml: useSwatch ? swatch(c.hex, 90) : `<span class="big-emoji">${thing[0]}</span>`,
      options: colourOptions(c.name),
      hint: useSwatch ? `Think of ${thing[1]} ${thing[0]} — it has this same colour!` : `Picture ${thing[1]} in your mind. What colour do you see?`,
      explain: `${cap(thing[1])} is ${c.name}!`,
      fact: `Yes! ${cap(thing[1])} ${thing[0]} is ${c.name.toUpperCase()}!`,
      takeaway: `Named the colour ${c.name}`
    };
  }

  function genColourMix(difficulty) {
    const pool = COLOUR_MIXES.filter((m) => difficulty !== "starter" || !m.hard);
    const m = pick(pool);
    const ca = colourByName(m.a);
    const cb = colourByName(m.b);
    return {
      id: `col_mix_${m.result}`,
      subject: "colours",
      type: "choice",
      difficulty: m.hard ? "hard" : "easy",
      pill: "🎨 Colour Mixing Lab",
      prompt: `Mix ${m.a.toUpperCase()} + ${m.b.toUpperCase()} paint. What colour do you get?`,
      spoken: `If you mix ${m.a} paint and ${m.b} paint, what colour do you get?`,
      visualHtml: `<div class="mix-row">${swatch(ca.hex, 60)}<span class="math-op">+</span>${swatch(cb.hex, 60)}<span class="math-op">=</span><span class="colour-swatch mystery">❓</span></div>`,
      options: colourOptions(m.result, [m.a, m.b]),
      hint: `${cap(m.a)} and ${m.b} blend together into a brand new colour. Think of ${colourByName(m.result).things[0][1]}!`,
      explain: `${cap(m.a)} plus ${m.b} makes ${m.result}!`,
      fact: `Colour magic! ${cap(m.a)} + ${m.b} = ${m.result.toUpperCase()}!`,
      takeaway: `Mixed ${m.a} + ${m.b} = ${m.result}`
    };
  }

  function genNatureColour() {
    const n = pick(NATURE_COLOURS);
    return {
      id: `col_nat_${n.answer}_${n.art}`,
      subject: "colours",
      type: "choice",
      difficulty: "easy",
      pill: "🎨 Colours in Nature",
      prompt: n.q,
      spoken: n.q,
      visualHtml: `<span class="big-emoji">${n.art}</span>`,
      options: colourOptions(n.answer),
      hint: "Close your eyes and picture it outside. What colour do you see?",
      explain: `It is ${n.answer}!`,
      fact: `That's right — ${n.answer.toUpperCase()}!`,
      takeaway: `Matched nature to the colour ${n.answer}`
    };
  }

  function genColourCatcher(difficulty) {
    const target = pick(difficulty === "starter" ? COLOURS.slice(0, 5) : COLOURS.slice(0, 8));
    const distractorColours = shuffle(COLOURS.filter((c) => c.name !== target.name && c.name !== "white")).slice(0, 3);
    return {
      id: `col_catch_${target.name}`,
      subject: "colours",
      type: "catcher",
      difficulty: "easy",
      pill: "🎨 Colour Catcher",
      title: `Catch Everything ${cap(target.name)}!`,
      prompt: `Catch the 3 things that are ${target.name.toUpperCase()}! Dodge the other colours.`,
      spoken: `Catch the three things that are ${target.name}!`,
      needCount: 3,
      targets: target.things.slice(0, 3).map(([art, label]) => ({ art, label: cap(label.replace(/^(a|an) /, "")) })),
      distractors: distractorColours.map((c) => {
        const [art, label] = c.things[0];
        return { art, label: cap(label.replace(/^(a|an) /, "")), why: `${cap(label)} is ${c.name}, not ${target.name}!` };
      }),
      hint: `Look for things that are ${target.name}, like ${target.things[0][1]}!`,
      explain: `${target.things.slice(0, 3).map((t) => t[1]).join(", ")} are all ${target.name}!`,
      fact: `Super spotting! You caught all the ${target.name} things!`,
      takeaway: `Caught ${target.name} things in Colour Catcher`
    };
  }

  function generateColourQuestion(difficulty, excludeId) {
    const gens = [genNameTheColour, genNameTheColour, genColourMix, genNatureColour, genColourCatcher];
    let q = null;
    for (let tries = 0; tries < 8; tries++) {
      q = pick(gens)(difficulty);
      if (q.id !== excludeId) break;
    }
    return q;
  }

  /* ==================== SPELLING QUESTION GENERATORS ==================== */
  function wordsFor(difficulty, list) {
    if (list === "mine") {
      // Parent's own words are always used as typed — no level filtering
      if (CUSTOM_WORDS.length) return CUSTOM_WORDS;
      list = null; // no custom words yet → any built-in word
    }
    let pool = SPELL_WORDS.filter((w) => !list || w.list === list);
    if (difficulty === "starter") pool = pool.filter((w) => w.level === "starter");
    else if (difficulty === "brainiac") pool = pool.filter((w) => w.level === "explorer");
    return pool.length ? pool : SPELL_WORDS.filter((w) => !list || w.list === list);
  }

  function spokenPrompt(w) {
    return `${w.word}. ${w.sentence ? w.sentence + " " : ""}Spell ${w.word}.`;
  }

  // Build the word from scrambled letter tiles
  function genSpellBuild(w, difficulty) {
    const letters = w.word.split("");
    const decoyCount = difficulty === "starter" ? 0 : difficulty === "brainiac" ? 3 : 2;
    const decoys = [];
    while (decoys.length < decoyCount) {
      const ch = ALPHABET[randInt(0, 25)];
      if (!letters.includes(ch) && !decoys.includes(ch)) decoys.push(ch);
    }
    return {
      id: `spell_build_${w.word}`,
      subject: "spelling",
      list: w.list,
      type: "spell_build",
      difficulty: w.level === "starter" ? "easy" : "hard",
      pill: `🔤 Spell It! • ${LIST_LABELS[w.list]}`,
      prompt: "Listen, then tap the letters in order to spell the word!",
      spoken: spokenPrompt(w),
      visualHtml: `<span class="big-emoji">${w.art}</span>`,
      word: w.word,
      art: w.art,
      tiles: shuffle(letters.concat(decoys)),
      prefill: difficulty === "starter" ? 1 : 0,
      hint: `It starts with the letter ${w.word[0].toUpperCase()}. Say it slowly: ${w.word.split("").join(" - ").toUpperCase()}.`,
      explain: `${w.word.toUpperCase()} is spelled ${w.word.split("").join(" - ").toUpperCase()}!`,
      fact: `Super speller! ${w.word.toUpperCase()}${w.sentence ? " — " + w.sentence : "!"}`,
      takeaway: `Spelled "${w.word}"`
    };
  }

  // Fill in the missing letter: gr_en
  function genSpellMissing(w, difficulty) {
    const letters = w.word.split("");
    const idx = letters.length <= 3 ? randInt(1, letters.length - 1) : randInt(1, letters.length - 2);
    const answer = letters[idx];
    const display = letters.map((ch, i) => (i === idx ? "_" : ch)).join("");
    const wrong = [];
    const similar = { a: "eiou", e: "aiy", i: "eay", o: "aue", u: "oa", c: "kse", k: "c", s: "cz", g: "jk", b: "dp", d: "bt", p: "bq", m: "n", n: "mr", r: "nl", l: "r", t: "d", h: "n", y: "ie", f: "v", v: "f", w: "v", x: "k", z: "s" };
    const pool = shuffle(((similar[answer] || "") + "aeiourstnl").split(""));
    for (const ch of pool) {
      if (wrong.length >= 2) break;
      if (ch !== answer && !wrong.includes(ch)) wrong.push(ch);
    }
    return {
      id: `spell_missing_${w.word}`,
      subject: "spelling",
      list: w.list,
      type: "choice",
      difficulty: difficulty === "starter" ? "easy" : "hard",
      pill: `🔤 Missing Letter • ${LIST_LABELS[w.list]}`,
      prompt: `Which letter is missing?  ${display.toUpperCase()}`,
      spoken: `${w.word}. Which letter is missing to spell ${w.word}?`,
      visualHtml: `<div class="missing-word"><span class="big-emoji">${w.art}</span><span class="missing-letters">${display.toUpperCase().split("").map((ch) => `<b class="${ch === "_" ? "blank" : ""}">${ch === "_" ? "?" : ch}</b>`).join("")}</span></div>`,
      options: shuffle([answer].concat(wrong)).map((ch) => ({ art: `<span class="letter-art">${ch.toUpperCase()}</span>`, label: `Letter ${ch.toUpperCase()}`, correct: ch === answer })),
      hint: `Say ${w.word} very slowly and listen for each sound!`,
      explain: `The missing letter is ${answer.toUpperCase()}: ${w.word.toUpperCase()}.`,
      fact: `Yes! ${w.word.toUpperCase()}${w.sentence ? " — " + w.sentence : "!"}`,
      takeaway: `Found the missing letter in "${w.word}"`,
      word: w.word
    };
  }

  // Pick the correct spelling: tiger / tigar / tyger
  function genSpellPick(w) {
    return {
      id: `spell_pick_${w.word}`,
      subject: "spelling",
      list: w.list,
      type: "choice",
      difficulty: w.level === "starter" ? "easy" : "hard",
      pill: `🔤 Correct Spelling • ${LIST_LABELS[w.list]}`,
      prompt: `Which is the correct spelling?`,
      spoken: `${w.word}. ${w.sentence ? w.sentence + " " : ""}Which is the correct way to spell ${w.word}?`,
      visualHtml: `<span class="big-emoji">${w.art}</span>`,
      options: shuffle([w.word].concat(w.misspell.slice(0, 2))).map((txt) => ({ art: "✏️", label: txt, correct: txt === w.word })),
      hint: `Sound it out: ${w.word.split("").join(" - ").toUpperCase()}. Which one looks just like that?`,
      explain: `${w.word.toUpperCase()} is spelled ${w.word.split("").join(" - ").toUpperCase()}.`,
      fact: `Spelling star! ${w.word.toUpperCase()}${w.sentence ? " — " + w.sentence : "!"}`,
      takeaway: `Picked the right spelling of "${w.word}"`,
      word: w.word
    };
  }

  function generateSpellingQuestion(difficulty, list, excludeId) {
    const pool = wordsFor(difficulty, list);
    let q = null;
    for (let tries = 0; tries < 8; tries++) {
      const w = pick(pool);
      const roll = Math.random();
      q = roll < 0.45 || (roll < 0.75 && w.misspell.length < 2) ? genSpellBuild(w, difficulty) : roll < 0.75 ? genSpellPick(w) : genSpellMissing(w, difficulty);
      if (q.id !== excludeId) break;
    }
    return q;
  }

  window.BRP.Spelling = {
    COLOURS,
    COLOUR_MIXES,
    SPELL_WORDS,
    LIST_LABELS,
    generateColourQuestion,
    generateSpellingQuestion,
    genSpellBuild,
    genSpellMissing,
    genSpellPick,
    setCustomWords,
    cleanWordList,
    autoMisspell,
    getCustomWords: () => CUSTOM_WORDS
  };
})();
