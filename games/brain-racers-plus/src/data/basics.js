(function () {
  window.BRP = window.BRP || {};

  /*
   * Early-years basics: phonics & sight words, shapes, counting, clocks & calendar, opposites.
   * Every generator returns the unified question shape: { id, subject, type, difficulty, pill, prompt, spoken,
   * visualHtml, options[{art,label,correct}], hint, explain, fact, takeaway }  (or sort / sequence / catcher fields)
   */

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
  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
  const letterArt = (ch) => `<span class="letter-art">${ch.toUpperCase()}</span>`;
  const wordArt = (w) => `<span class="word-art">${w}</span>`;

  // Retry a generator until it gives an id that is not excluded and not too hard for Explorer
  function generate(gens, difficulty, excludeId) {
    let q = null;
    for (let tries = 0; tries < 10; tries++) {
      q = pick(gens)(difficulty);
      if (q && q.id !== excludeId) break;
    }
    return q;
  }

  /* ==================== PHONICS & SIGHT WORDS ==================== */
  const ABC = [
    ["a", "apple", "🍎"], ["b", "bee", "🐝"], ["c", "cat", "🐱"], ["d", "dog", "🐶"], ["e", "egg", "🥚"],
    ["f", "fish", "🐟"], ["g", "goat", "🐐"], ["h", "hat", "🎩"], ["i", "insect", "🐛"], ["j", "jellyfish", "🪼"],
    ["k", "kite", "🪁"], ["l", "lion", "🦁"], ["m", "moon", "🌙"], ["n", "nest", "🪺"], ["o", "octopus", "🐙"],
    ["p", "pig", "🐷"], ["q", "queen", "👸"], ["r", "rabbit", "🐰"], ["s", "sun", "☀️"], ["t", "tiger", "🐯"],
    ["u", "umbrella", "☂️"], ["v", "van", "🚐"], ["w", "whale", "🐳"], ["x", "box", "📦"], ["y", "yo-yo", "🪀"], ["z", "zebra", "🦓"]
  ];
  // Look-alike / sound-alike letters that are still clearly WRONG for that word (no c/k or c/s traps)
  const CONFUSE = {
    a: "eo", b: "dp", c: "oe", d: "bp", e: "ai", f: "vt", g: "qd", h: "nk", i: "el", j: "iy", k: "hx", l: "tr", m: "nw",
    n: "mh", o: "au", p: "bq", q: "po", r: "nl", s: "zx", t: "fl", u: "oa", v: "fw", w: "vm", y: "vu", z: "sx"
  };
  // Letters that make the SAME first sound in these words — never offered as "wrong" answers
  const SOUND_ALIKE = { c: "ksq", k: "cq", s: "c", q: "ck", g: "j", j: "g" };
  const ENDINGS = [
    ["cat", "🐱", "t"], ["dog", "🐶", "g"], ["sun", "☀️", "n"], ["bus", "🚌", "s"], ["box", "📦", "x"], ["hen", "🐔", "n"],
    ["cup", "☕", "p"], ["bed", "🛏️", "d"], ["jam", "🍓", "m"], ["bell", "🔔", "l"], ["car", "🚗", "r"], ["web", "🕸️", "b"],
    ["leaf", "🍃", "f"], ["frog", "🐸", "g"], ["drum", "🥁", "m"]
  ];
  const RHYMES = [
    [["cat", "🐱"], ["hat", "🎩"], ["bat", "🦇"], ["mat", "🧘"]],
    [["dog", "🐶"], ["log", "🪵"], ["frog", "🐸"]],
    [["sun", "☀️"], ["bun", "🍞"], ["run", "🏃"]],
    [["pig", "🐷"], ["wig", "💇"], ["dig", "⛏️"]],
    [["cake", "🎂"], ["snake", "🐍"], ["lake", "🏞️"]],
    [["bee", "🐝"], ["tree", "🌳"], ["knee", "🦵"]],
    [["car", "🚗"], ["star", "⭐"], ["jar", "🫙"]],
    [["fish", "🐟"], ["dish", "🍽️"], ["wish", "🌠"]],
    [["hen", "🐔"], ["ten", "🔟"], ["pen", "🖊️"]],
    [["box", "📦"], ["fox", "🦊"], ["socks", "🧦"]],
    [["bell", "🔔"], ["shell", "🐚"], ["well", "🪣"]],
    [["king", "🤴"], ["ring", "💍"], ["swing", "🛝"]],
    [["moon", "🌙"], ["spoon", "🥄"], ["balloon", "🎈"]],
    [["boat", "⛵"], ["goat", "🐐"], ["coat", "🧥"]]
  ];
  // Groups of look-alike sight words (no sound-alikes, so hearing the word gives one right answer)
  const SIGHT_GROUPS = {
    starter: [["is", "it", "in"], ["go", "so", "no"], ["me", "we", "he"], ["up", "us", "at"], ["and", "an", "am"], ["can", "cat", "car"], ["my", "by", "me"], ["the", "she", "he"], ["big", "dig", "bag"], ["you", "yes", "yet"]],
    explorer: [["was", "saw", "way"], ["the", "then", "they"], ["said", "sad", "side"], ["where", "were", "when"], ["what", "that", "want"], ["come", "came", "cone"], ["look", "like", "lock"], ["went", "want", "west"], ["have", "has", "had"], ["this", "these", "those"], ["they", "them", "then"], ["from", "form", "frog"], ["down", "own", "dawn"], ["play", "plan", "pray"]]
  };

  function genFirstLetter(difficulty) {
    const pool = ABC.filter((x) => x[0] !== "x");
    const [letter, word, art] = pick(pool);
    const wrong = difficulty === "starter"
      ? shuffle("abdefhilmnoprtuvwz".split("").filter((c) => c !== letter && !CONFUSE[letter].includes(c) && !(SOUND_ALIKE[letter] || "").includes(c))).slice(0, 2)
      : CONFUSE[letter].split("").slice(0, 2);
    return {
      id: `ph_first_${word}`,
      subject: "phonics",
      type: "choice",
      difficulty: "easy",
      pill: "🔠 First Sound",
      prompt: `${cap(word)} starts with which letter?`,
      spoken: `${word}. Listen to the first sound. ${word}. Which letter does ${word} start with?`,
      visualHtml: `<span class="big-emoji">${art}</span>`,
      options: shuffle([letter].concat(wrong)).map((c) => ({ art: letterArt(c), label: `Letter ${c.toUpperCase()}`, correct: c === letter })),
      hint: `Say it slowly and stretch the start: ${word.charAt(0)}… ${word.charAt(0)}… ${word}!`,
      explain: `${cap(word)} starts with ${letter.toUpperCase()}! ${letter.toUpperCase()} is for ${word}.`,
      fact: `Yes! ${letter.toUpperCase()} is for ${cap(word)} ${art}!`,
      takeaway: `${letter.toUpperCase()} is for ${word}`,
      word
    };
  }

  function genLastLetter() {
    const [word, art, letter] = pick(ENDINGS);
    const wrong = shuffle("tgnsxpdmlrbfk".split("").filter((c) => c !== letter && !word.includes(c))).slice(0, 2);
    return {
      id: `ph_last_${word}`,
      subject: "phonics",
      type: "choice",
      difficulty: "hard",
      pill: "🔠 Ending Sound",
      prompt: `${cap(word)} ENDS with which letter?`,
      spoken: `${word}. Listen to the very last sound. ${word}. Which letter does ${word} end with?`,
      visualHtml: `<span class="big-emoji">${art}</span>`,
      options: shuffle([letter].concat(wrong)).map((c) => ({ art: letterArt(c), label: `Letter ${c.toUpperCase()}`, correct: c === letter })),
      hint: `Say ${word} slowly and listen to the END: ${word}…`,
      explain: `${cap(word)} ends with ${letter.toUpperCase()}: ${word.toUpperCase().split("").join(" - ")}.`,
      fact: `Great listening! ${cap(word)} ends with ${letter.toUpperCase()}!`,
      takeaway: `Heard the ending sound in "${word}"`,
      word
    };
  }

  function genRhyme() {
    const fam = pick(RHYMES);
    const [base, other] = shuffle(fam).slice(0, 2);
    const wrongFams = shuffle(RHYMES.filter((f) => f !== fam)).slice(0, 2).map((f) => pick(f));
    return {
      id: `ph_rhyme_${base[0]}_${other[0]}`,
      subject: "phonics",
      type: "choice",
      difficulty: "easy",
      pill: "🎵 Rhyme Time",
      prompt: `Which word rhymes with ${base[0].toUpperCase()}?`,
      spoken: `Rhyme time! Which word rhymes with ${base[0]}?`,
      visualHtml: `<span class="big-emoji">${base[1]}</span>`,
      options: shuffle([other].concat(wrongFams)).map((w) => ({ art: w[1], label: cap(w[0]), correct: w === other })),
      hint: `Rhyming words sound the same at the END. ${base[0]}… listen for the ending!`,
      explain: `${cap(base[0])} and ${other[0]} rhyme — they both end with the same sound!`,
      fact: `${cap(base[0])}, ${other[0]} — they rhyme! 🎵`,
      takeaway: `${cap(base[0])} rhymes with ${other[0]}`
    };
  }

  function genSightWord(difficulty) {
    const groups = difficulty === "starter" ? SIGHT_GROUPS.starter : SIGHT_GROUPS.starter.concat(SIGHT_GROUPS.explorer, SIGHT_GROUPS.explorer);
    const group = pick(groups);
    const word = pick(group);
    return {
      id: `ph_sight_${word}`,
      subject: "phonics",
      type: "choice",
      difficulty: SIGHT_GROUPS.starter.includes(group) ? "easy" : "hard",
      pill: "👀 Sight Word",
      prompt: "Listen, then tap the word you hear!",
      spoken: `Find the word: ${word}. ${word}.`,
      visualHtml: `<span class="big-emoji">👂</span>`,
      options: shuffle(group).map((w) => ({ art: "👀", label: wordArt(w), correct: w === word })),
      hint: `Look carefully at each letter. ${word} is spelled ${word.toUpperCase().split("").join(" - ")}.`,
      explain: `The word was "${word}": ${word.toUpperCase().split("").join(" - ")}.`,
      fact: `Super reader! You found "${word}"!`,
      takeaway: `Read the sight word "${word}"`,
      word
    };
  }

  /* ==================== OPPOSITES & DESCRIBING WORDS ==================== */
  const OPPOSITES = [
    ["big", "🐘", "small", "🐭"], ["hot", "🔥", "cold", "🧊"], ["fast", "🐆", "slow", "🐢"], ["happy", "😀", "sad", "😢"],
    ["day", "☀️", "night", "🌙"], ["up", "⬆️", "down", "⬇️"], ["open", "📖", "closed", "📕"], ["wet", "💧", "dry", "🌵"],
    ["loud", "📢", "quiet", "🤫"], ["tall", "🦒", "short", "🐧"], ["old", "👴", "young", "👶"], ["heavy", "🏋️", "light", "🪶"],
    ["clean", "🧼", "dirty", "🐷"], ["soft", "🧸", "hard", "🪨"], ["full", "🍯", "empty", "🫙"], ["sweet", "🍭", "sour", "🍋"]
  ];

  function genOpposite() {
    const pair = pick(OPPOSITES);
    const flip = Math.random() < 0.5;
    const [w, art, ans, ansArt] = flip ? [pair[2], pair[3], pair[0], pair[1]] : pair;
    const others = shuffle(OPPOSITES.filter((p) => p !== pair)).slice(0, 2).map((p) => (Math.random() < 0.5 ? [p[0], p[1]] : [p[2], p[3]]));
    return {
      id: `opp_${w}`,
      subject: "opposites",
      type: "choice",
      difficulty: "easy",
      pill: "↔️ Opposites",
      prompt: `What is the OPPOSITE of ${w.toUpperCase()}?`,
      spoken: `What is the opposite of ${w}?`,
      visualHtml: `<span class="big-emoji">${art}</span>`,
      options: shuffle([[ans, ansArt]].concat(others)).map(([t, a]) => ({ art: a, label: cap(t), correct: t === ans })),
      hint: `Opposites are as different as can be. If something is NOT ${w}, it is…`,
      explain: `The opposite of ${w} is ${ans}!`,
      fact: `Yes! ${cap(w)} ${art} and ${ans} ${ansArt} are opposites!`,
      takeaway: `${cap(w)} ↔ ${ans}`
    };
  }

  function genDescribe() {
    const pair = pick(OPPOSITES);
    const flip = Math.random() < 0.5;
    const [w, art, anti] = flip ? [pair[2], pair[3], pair[0]] : [pair[0], pair[1], pair[2]];
    const other = pick(OPPOSITES.filter((p) => p !== pair));
    const third = Math.random() < 0.5 ? other[0] : other[2];
    return {
      id: `desc_${w}`,
      subject: "opposites",
      type: "choice",
      difficulty: "easy",
      pill: "🏷️ Describing Words",
      prompt: `Which word describes this picture best?`,
      spoken: `Look at the picture. Which word describes it best?`,
      visualHtml: `<span class="big-emoji">${art}</span>`,
      options: shuffle([w, anti, third]).map((t) => ({ art: "🏷️", label: cap(t), correct: t === w })),
      hint: `Think about what you see. Is it ${w} or ${anti}?`,
      explain: `${art} is ${w}! The opposite would be ${anti}.`,
      fact: `Great describing! ${art} is ${w.toUpperCase()}!`,
      takeaway: `Described something as "${w}"`
    };
  }

  const OPP_SORTS = [
    { id: "hotcold", a: ["hot", "🔥"], b: ["cold", "🧊"], A: [["🔥", "Fire"], ["☀️", "Sun"], ["🌶️", "Chilli"], ["☕", "Hot cocoa"]], B: [["⛄", "Snowman"], ["🍦", "Ice cream"], ["🧊", "Ice"], ["❄️", "Snowflake"]] },
    { id: "bigsmall", a: ["big", "🐘"], b: ["small", "🐭"], A: [["🐘", "Elephant"], ["🐳", "Whale"], ["🏔️", "Mountain"], ["🚌", "Bus"]], B: [["🐜", "Ant"], ["🐭", "Mouse"], ["🫐", "Berry"], ["🐞", "Ladybug"]] },
    { id: "fastslow", a: ["fast", "🐆"], b: ["slow", "🐢"], A: [["🐆", "Cheetah"], ["🚀", "Rocket"], ["🏎️", "Race car"], ["✈️", "Plane"]], B: [["🐢", "Turtle"], ["🐌", "Snail"], ["🦥", "Sloth"], ["🐛", "Caterpillar"]] }
  ];

  function genOppositeSort() {
    const s = pick(OPP_SORTS);
    const items = shuffle(s.A).slice(0, 3).map(([art, label]) => ({ art, label, bucket: "a" }))
      .concat(shuffle(s.B).slice(0, 3).map(([art, label]) => ({ art, label, bucket: "b" })));
    return {
      id: `opp_sort_${s.id}`,
      subject: "opposites",
      type: "sort",
      difficulty: "easy",
      pill: "↔️ Opposites Sort",
      title: `${cap(s.a[0])} or ${cap(s.b[0])}?`,
      prompt: `Sort each picture: is it ${s.a[0].toUpperCase()} or ${s.b[0].toUpperCase()}?`,
      spoken: `Sort each picture. Is it ${s.a[0]} or ${s.b[0]}?`,
      buckets: [{ id: "a", label: cap(s.a[0]), icon: s.a[1] }, { id: "b", label: cap(s.b[0]), icon: s.b[1] }],
      items,
      hint: `${cap(s.a[0])} and ${s.b[0]} are opposites. Look at each picture and ask: is it ${s.a[0]}?`,
      explain: `${cap(s.a[0])} and ${s.b[0]} are opposites!`,
      fact: `Super sorting! ${cap(s.a[0])} ${s.a[1]} and ${s.b[0]} ${s.b[1]} are opposites!`,
      takeaway: `Sorted ${s.a[0]} vs ${s.b[0]}`
    };
  }

  /* ==================== SHAPES ==================== */
  // sides: number of straight sides (0 for round shapes)
  const SHAPES = [
    { name: "circle", sides: 0, color: "#ef4444", level: "starter" },
    { name: "square", sides: 4, color: "#3b82f6", level: "starter" },
    { name: "triangle", sides: 3, color: "#22c55e", level: "starter" },
    { name: "rectangle", sides: 4, color: "#f59e0b", level: "starter" },
    { name: "star", sides: 10, color: "#facc15", level: "starter" },
    { name: "heart", sides: 0, color: "#ec4899", level: "starter" },
    { name: "oval", sides: 0, color: "#a855f7", level: "explorer" },
    { name: "diamond", sides: 4, color: "#06b6d4", level: "explorer" },
    { name: "pentagon", sides: 5, color: "#84cc16", level: "brainiac" },
    { name: "hexagon", sides: 6, color: "#f97316", level: "brainiac" },
    { name: "octagon", sides: 8, color: "#dc2626", level: "brainiac" }
  ];

  function polygonPoints(n, r, cx, cy, rot = -Math.PI / 2) {
    return Array.from({ length: n }, (_, i) => {
      const a = rot + (i * 2 * Math.PI) / n;
      return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
    }).join(" ");
  }

  function shapeSvg(name, size = 96, color) {
    const c = color || (SHAPES.find((s) => s.name === name) || {}).color || "#3b82f6";
    const st = `fill="${c}" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"`;
    let body = "";
    if (name === "circle") body = `<circle cx="50" cy="50" r="40" ${st}/>`;
    else if (name === "square") body = `<rect x="12" y="12" width="76" height="76" ${st}/>`;
    else if (name === "rectangle") body = `<rect x="4" y="25" width="92" height="50" ${st}/>`;
    else if (name === "triangle") body = `<polygon points="50,8 92,88 8,88" ${st}/>`;
    else if (name === "oval") body = `<ellipse cx="50" cy="50" rx="44" ry="28" ${st}/>`;
    else if (name === "diamond") body = `<polygon points="50,4 88,50 50,96 12,50" ${st}/>`;
    else if (name === "pentagon") body = `<polygon points="${polygonPoints(5, 44, 50, 53)}" ${st}/>`;
    else if (name === "hexagon") body = `<polygon points="${polygonPoints(6, 44, 50, 50, 0)}" ${st}/>`;
    else if (name === "octagon") body = `<polygon points="${polygonPoints(8, 44, 50, 50, Math.PI / 8)}" ${st}/>`;
    else if (name === "star") {
      const pts = Array.from({ length: 10 }, (_, i) => {
        const r = i % 2 === 0 ? 44 : 19;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        return `${(50 + r * Math.cos(a)).toFixed(1)},${(52 + r * Math.sin(a)).toFixed(1)}`;
      }).join(" ");
      body = `<polygon points="${pts}" ${st}/>`;
    } else if (name === "heart") body = `<path d="M50 88 C 10 60, 4 30, 28 16 C 40 10, 50 20, 50 28 C 50 20, 60 10, 72 16 C 96 30, 90 60, 50 88 Z" ${st}/>`;
    return `<svg class="shape-svg" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`;
  }

  function shapesFor(difficulty) {
    if (difficulty === "starter") return SHAPES.filter((s) => s.level === "starter");
    if (difficulty === "explorer") return SHAPES.filter((s) => s.level !== "brainiac");
    return SHAPES;
  }

  function genNameShape(difficulty) {
    const pool = shapesFor(difficulty);
    const s = pick(pool);
    const others = shuffle(pool.filter((x) => x !== s)).slice(0, 2);
    return {
      id: `shape_name_${s.name}`,
      subject: "shapes",
      type: "choice",
      difficulty: s.level === "brainiac" ? "hard" : "easy",
      pill: "🔷 Shape Spotter",
      prompt: "What is the name of this shape?",
      spoken: "What is the name of this shape?",
      visualHtml: shapeSvg(s.name, 120),
      options: shuffle([s].concat(others)).map((x) => ({ art: "🔷", label: cap(x.name), correct: x === s })),
      hint: s.sides ? `Count the straight sides with your finger: it has ${s.sides === 10 ? "lots of points" : s.sides + " sides"}!` : "It has no straight sides at all — it's curvy!",
      explain: `This shape is a ${s.name}${s.sides && s.sides !== 10 ? ` — it has ${s.sides} sides` : ""}!`,
      fact: `Yes! That's a ${s.name.toUpperCase()}!`,
      takeaway: `Named the ${s.name}`
    };
  }

  function genShapeSides(difficulty) {
    const pool = shapesFor(difficulty).filter((s) => s.sides >= 3 && s.sides <= 8);
    const s = pick(pool);
    const nums = shuffle([s.sides, s.sides + 1, s.sides - 1, s.sides + 2].filter((n) => n >= 0)).filter((n, i, a) => a.indexOf(n) === i);
    const opts = [s.sides].concat(nums.filter((n) => n !== s.sides).slice(0, 2));
    return {
      id: `shape_sides_${s.name}`,
      subject: "shapes",
      type: "choice",
      difficulty: s.sides > 4 ? "hard" : "easy",
      pill: "🔷 Count the Sides",
      prompt: `How many sides does a ${s.name.toUpperCase()} have?`,
      spoken: `How many straight sides does a ${s.name} have? Count them!`,
      visualHtml: shapeSvg(s.name, 120),
      options: shuffle(opts).map((n) => ({ art: "📏", label: String(n), correct: n === s.sides })),
      hint: "Put your finger on one corner and trace around the shape, counting each straight side!",
      explain: `A ${s.name} has ${s.sides} sides and ${s.sides} corners.`,
      fact: `Right! A ${s.name} has ${s.sides} sides!`,
      takeaway: `A ${s.name} has ${s.sides} sides`
    };
  }

  const SHAPE_THINGS = [
    ["🕐", "a clock", "circle"], ["🍩", "a donut", "circle"], ["🪙", "a coin", "circle"], ["🍪", "a cookie", "circle"],
    ["🍕", "a pizza slice", "triangle"], ["⛺", "a tent", "triangle"], ["🔺", "a road sign", "triangle"],
    ["🚪", "a door", "rectangle"], ["📺", "a TV", "rectangle"], ["📱", "a phone", "rectangle"],
    ["🥚", "an egg", "oval"], ["🏉", "a rugby ball", "oval"], ["🪁", "a kite", "diamond"], ["🛑", "a stop sign", "octagon"], ["🧇", "a waffle", "square"]
  ];

  function genShapeThing(difficulty) {
    const names = shapesFor(difficulty).map((s) => s.name);
    const pool = SHAPE_THINGS.filter((t) => names.includes(t[2]));
    const [art, thing, shape] = pick(pool);
    const others = shuffle(names.filter((n) => n !== shape && n !== "star" && n !== "heart")).slice(0, 2);
    return {
      id: `shape_thing_${shape}_${art}`,
      subject: "shapes",
      type: "choice",
      difficulty: shape === "octagon" || shape === "diamond" ? "hard" : "easy",
      pill: "🔷 Shapes Around Us",
      prompt: `What shape is ${thing}?`,
      spoken: `Look at ${thing}. What shape is it?`,
      visualHtml: `<span class="big-emoji">${art}</span>`,
      options: shuffle([shape].concat(others)).map((n) => ({ art: shapeSvg(n, 44, "#e2e8f0"), label: cap(n), correct: n === shape })),
      hint: "Trace the outside edge of it in the air with your finger. What shape did you draw?",
      explain: `${cap(thing)} is shaped like a ${shape}!`,
      fact: `Yes! ${cap(thing)} ${art} is a ${shape.toUpperCase()}!`,
      takeaway: `Found a ${shape} in real life`
    };
  }

  const SOLIDS = [
    { name: "sphere", things: [["⚽", "Ball"], ["🌍", "Globe"], ["🍊", "Orange"]] },
    { name: "cube", things: [["🎲", "Dice"], ["🧊", "Ice cube"], ["🎁", "Gift box"]] },
    { name: "cylinder", things: [["🥫", "Tin can"], ["🔋", "Battery"], ["🕯️", "Candle"]] },
    { name: "cone", things: [["🍦", "Ice cream cone"], ["🥳", "Party hat"], ["🚧", "Traffic cone"]] }
  ];

  function genSolid() {
    const s = pick(SOLIDS);
    const [art, label] = pick(s.things);
    const others = shuffle(SOLIDS.filter((x) => x !== s)).slice(0, 2);
    return {
      id: `solid_${s.name}_${label}`,
      subject: "shapes",
      type: "choice",
      difficulty: "hard",
      pill: "🧊 3D Shapes",
      prompt: `${label} ${art} is shaped like a…`,
      spoken: `What 3D shape is a ${label.toLowerCase()}?`,
      visualHtml: `<span class="big-emoji">${art}</span>`,
      options: shuffle([s].concat(others)).map((x) => ({ art: x.things[0][0], label: cap(x.name), correct: x === s })),
      hint: "Spheres roll everywhere, cubes have 6 square faces, cylinders are like tubes, cones have a point!",
      explain: `A ${label.toLowerCase()} is a ${s.name}!`,
      fact: `Yes! ${label} ${art} is a ${s.name.toUpperCase()}!`,
      takeaway: `${label} is a ${s.name}`
    };
  }

  function genShapeCatcher(difficulty) {
    const shape = pick(difficulty === "starter" ? ["circle", "triangle", "rectangle"] : ["circle", "triangle", "rectangle", "oval"]);
    const targets = SHAPE_THINGS.filter((t) => t[2] === shape).slice(0, 3);
    const distractors = shuffle(SHAPE_THINGS.filter((t) => t[2] !== shape)).slice(0, 3);
    if (targets.length < 2) return genNameShape(difficulty);
    return {
      id: `shape_catch_${shape}`,
      subject: "shapes",
      type: "catcher",
      difficulty: "easy",
      pill: "🔷 Shape Catcher",
      title: `Catch the ${cap(shape)}s!`,
      prompt: `Catch the things shaped like a ${shape.toUpperCase()}!`,
      spoken: `Catch the things shaped like a ${shape}!`,
      needCount: targets.length,
      targets: targets.map(([art, label]) => ({ art, label: cap(label.replace(/^(a|an) /, "")) })),
      distractors: distractors.map(([art, label, s]) => ({ art, label: cap(label.replace(/^(a|an) /, "")), why: `${cap(label)} is a ${s}, not a ${shape}!` })),
      hint: `Look for things shaped like a ${shape}!`,
      explain: `${targets.map((t) => t[1]).join(", ")} are all ${shape}s!`,
      fact: `Great catching! You found all the ${shape}s!`,
      takeaway: `Caught ${shape} shapes`
    };
  }

  /* ==================== COUNTING OBJECTS ==================== */
  const COUNT_ICONS = ["🍎", "🐞", "⭐", "🐟", "🎈", "🍓", "🐥", "🚗", "🌸", "🧁", "🦋", "⚽"];

  function countGrid(icon, n) {
    // Rows of 5 make big numbers easy to count (like a ten-frame)
    return `<div class="count-grid">${Array.from({ length: n }, () => `<span>${icon}</span>`).join("")}</div>`;
  }

  function numberOptions(ans, min, max) {
    const set = new Set([ans]);
    const offsets = shuffle([-2, -1, 1, 2, 3]);
    for (const o of offsets) {
      if (set.size >= 3) break;
      const c = ans + o;
      if (c >= min && c <= max) set.add(c);
    }
    let fill = ans + 4;
    while (set.size < 3) set.add(fill++);
    return shuffle(Array.from(set)).map((v) => ({ art: "🔢", label: String(v), correct: v === ans }));
  }

  function genHowMany(difficulty) {
    const n = difficulty === "starter" ? randInt(2, 10) : difficulty === "brainiac" ? randInt(11, 20) : randInt(5, 15);
    const icon = pick(COUNT_ICONS);
    return {
      id: `count_${icon}_${n}`,
      subject: "counting",
      type: "choice",
      difficulty: n > 12 ? "hard" : "easy",
      pill: "🔢 Count Them!",
      prompt: `How many ${icon} can you count?`,
      spoken: "Count carefully. How many are there?",
      visualHtml: countGrid(icon, n),
      options: numberOptions(n, 1, 22),
      hint: n > 5 ? "Each row has 5! Count the full rows by fives, then count on the rest." : "Touch each one as you count it out loud!",
      explain: `There are ${n}! ${n > 5 ? `Count the rows: ${Array.from({ length: Math.floor(n / 5) }, (_, i) => (i + 1) * 5).join(", ")}, then count on.` : ""}`,
      fact: `Yes — ${n} ${icon}! Great counting!`,
      takeaway: `Counted ${n} objects`
    };
  }

  function genMoreLess(difficulty) {
    const max = difficulty === "starter" ? 8 : 15;
    const a = randInt(2, max);
    let b = randInt(2, max);
    while (b === a) b = randInt(2, max);
    const icon = pick(COUNT_ICONS);
    const askMore = Math.random() < 0.6;
    const winner = askMore ? (a > b ? "A" : "B") : a < b ? "A" : "B";
    const word = askMore ? "MORE" : "FEWER";
    return {
      id: `count_more_${a}_${b}_${askMore}`,
      subject: "counting",
      type: "choice",
      difficulty: "easy",
      pill: "⚖️ More or Fewer?",
      prompt: `Which group has ${word}?`,
      spoken: `Which group has ${word.toLowerCase()}?`,
      visualHtml: `<div class="compare-groups"><div><b>Group A</b>${countGrid(icon, a)}</div><div><b>Group B</b>${countGrid(icon, b)}</div></div>`,
      options: shuffle(["A", "B"]).map((g) => ({ art: g === "A" ? "🅰️" : "🅱️", label: `Group ${g}`, correct: g === winner })),
      hint: "Count each group, or match them up one-to-one and see which has some left over!",
      explain: `Group A has ${a} and Group B has ${b}, so Group ${winner} has ${word.toLowerCase()}.`,
      fact: `Right! Group ${winner} has ${word.toLowerCase()}!`,
      takeaway: `Compared ${a} and ${b}`
    };
  }

  function genOneMoreLess(difficulty) {
    const n = randInt(2, difficulty === "starter" ? 9 : 19);
    const more = Math.random() < 0.5;
    const ans = more ? n + 1 : n - 1;
    const icon = pick(COUNT_ICONS);
    return {
      id: `count_onemore_${n}_${more}`,
      subject: "counting",
      type: "choice",
      difficulty: "easy",
      pill: more ? "➕ One More" : "➖ One Less",
      prompt: `What is one ${more ? "MORE" : "LESS"} than ${n}?`,
      spoken: `What is one ${more ? "more" : "less"} than ${n}?`,
      visualHtml: countGrid(icon, n),
      options: numberOptions(ans, 0, 22),
      hint: more ? `One more means the NEXT number when you count: ${n}, …?` : `One less means the number just BEFORE ${n} when you count.`,
      explain: `One ${more ? "more" : "less"} than ${n} is ${ans}.`,
      fact: `Yes! ${n} ${more ? "+" : "−"} 1 = ${ans}!`,
      takeaway: `One ${more ? "more" : "less"} than ${n} is ${ans}`
    };
  }

  /* ==================== CLOCKS & CALENDAR ==================== */
  function clockSvg(h, m, size = 150) {
    const nums = Array.from({ length: 12 }, (_, i) => {
      const n = i + 1;
      const a = (n * Math.PI) / 6 - Math.PI / 2;
      return `<text x="${(60 + 41 * Math.cos(a)).toFixed(1)}" y="${(60 + 41 * Math.sin(a) + 4.5).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="800" fill="#0f172a">${n}</text>`;
    }).join("");
    const hourA = (((h % 12) + m / 60) * 30 - 90) * (Math.PI / 180);
    const minA = (m * 6 - 90) * (Math.PI / 180);
    return `<svg class="clock-svg" width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="55" fill="#fff" stroke="#2563eb" stroke-width="6"/>${nums}
      <line x1="60" y1="60" x2="${(60 + 26 * Math.cos(hourA)).toFixed(1)}" y2="${(60 + 26 * Math.sin(hourA)).toFixed(1)}" stroke="#ef4444" stroke-width="6" stroke-linecap="round"/>
      <line x1="60" y1="60" x2="${(60 + 40 * Math.cos(minA)).toFixed(1)}" y2="${(60 + 40 * Math.sin(minA)).toFixed(1)}" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/>
      <circle cx="60" cy="60" r="4" fill="#0f172a"/></svg>`;
  }

  const wrapH = (h) => ((h - 1 + 12) % 12) + 1;
  function timeLabel(h, m) {
    const digital = `${h}:${String(m).padStart(2, "0")}`;
    if (m === 0) return `${h} o'clock (${digital})`;
    if (m === 30) return `half past ${h} (${digital})`;
    if (m === 15) return `quarter past ${h} (${digital})`;
    return `quarter to ${wrapH(h + 1)} (${digital})`;
  }

  function genClock(difficulty) {
    const minutes = difficulty === "starter" ? [0] : difficulty === "explorer" ? [0, 30] : [0, 15, 30, 45];
    const h = randInt(1, 12);
    const m = pick(minutes);
    const right = timeLabel(h, m);
    const wrong = new Set();
    const candidates = shuffle([
      [wrapH(h + 1), m], [wrapH(h - 1), m],
      [h, minutes.length > 1 ? pick(minutes.filter((x) => x !== m)) : m], [wrapH(h + 2), m]
    ]);
    for (const [ch, cm] of candidates) {
      const l = timeLabel(ch, cm);
      if (l !== right) wrong.add(l);
      if (wrong.size >= 2) break;
    }
    return {
      id: `clock_${h}_${m}`,
      subject: "time",
      type: "choice",
      difficulty: m === 0 ? "easy" : "hard",
      pill: "⏰ Tell the Time",
      prompt: "What time does the clock show?",
      spoken: "Look at the clock. What time is it?",
      visualHtml: clockSvg(h, m),
      options: shuffle([right].concat(Array.from(wrong))).map((l) => ({ art: "🕒", label: l, correct: l === right })),
      hint: m === 0
        ? "The long hand points straight up to 12, so it's something o'clock. Where does the SHORT red hand point?"
        : m === 30 ? "The long hand points down to 6 — that means HALF PAST. The short hand has gone just past which number?"
          : "The long hand on 3 means quarter past; on 9 means quarter to. Now check the short hand!",
      explain: `It's ${right}. The short red hand shows the hour, the long hand shows the minutes.`,
      fact: `Yes! It's ${right}! ⏰`,
      takeaway: `Read the clock: ${right}`
    };
  }

  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function genDayAfter(difficulty) {
    const useMonths = difficulty !== "starter" && Math.random() < 0.45;
    const list = useMonths ? MONTHS : DAYS;
    const i = randInt(0, list.length - 1);
    const after = Math.random() < 0.65;
    const ans = list[(i + (after ? 1 : -1) + list.length) % list.length];
    const wrong = shuffle(list.filter((d) => d !== ans && d !== list[i])).slice(0, 2);
    const unit = useMonths ? "month" : "day";
    return {
      id: `cal_${list[i]}_${after}`,
      subject: "time",
      type: "choice",
      difficulty: useMonths ? "hard" : "easy",
      pill: useMonths ? "📅 Months of the Year" : "📅 Days of the Week",
      prompt: `Which ${unit} comes ${after ? "AFTER" : "BEFORE"} ${list[i]}?`,
      spoken: `Which ${unit} comes ${after ? "after" : "before"} ${list[i]}?`,
      visualHtml: `<span class="big-emoji">📅</span>`,
      options: shuffle([ans].concat(wrong)).map((d) => ({ art: "🗓️", label: d, correct: d === ans })),
      hint: `Say the ${unit}s in order out loud: ${list.slice(0, 4).join(", ")}…`,
      explain: `${ans} comes ${after ? "after" : "before"} ${list[i]}.`,
      fact: `Yes! ${after ? `${list[i]}, then ${ans}` : `${ans}, then ${list[i]}`}!`,
      takeaway: `${ans} comes ${after ? "after" : "before"} ${list[i]}`
    };
  }

  const CAL_FACTS = [
    { q: "How many days are in one week?", a: "7", w: ["5", "10"], art: "📅", hint: "Count them: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday!", hard: false },
    { q: "How many months are in one year?", a: "12", w: ["10", "7"], art: "🗓️", hint: "January, February, March… count all the way to December!", hard: true },
    { q: "When do we see the Moon and stars?", a: "At night", w: ["In the morning", "At lunchtime"], art: "🌙", hint: "When is the sky dark?", hard: false },
    { q: "When do we usually eat breakfast?", a: "In the morning", w: ["At night", "At bedtime"], art: "🥣", hint: "Breakfast is the FIRST meal of the day!", hard: false },
    { q: "Which days are the weekend?", a: "Saturday & Sunday", w: ["Monday & Tuesday", "Wednesday & Friday"], art: "🎉", hint: "The weekend is the two days with no school!", hard: true },
    { q: "Which comes first in a day?", a: "Morning", w: ["Evening", "Night"], art: "🌅", hint: "When does the Sun come up?", hard: false }
  ];

  function genCalFact(difficulty) {
    const pool = CAL_FACTS.filter((f) => difficulty !== "starter" || !f.hard);
    const f = pick(pool);
    return {
      id: `calfact_${f.a}`,
      subject: "time",
      type: "choice",
      difficulty: f.hard ? "hard" : "easy",
      pill: "📅 Calendar & Day",
      prompt: f.q,
      spoken: f.q,
      visualHtml: `<span class="big-emoji">${f.art}</span>`,
      options: shuffle([f.a].concat(f.w)).map((t) => ({ art: "🕰️", label: t, correct: t === f.a })),
      hint: f.hint,
      explain: `The answer is ${f.a}.`,
      fact: `Yes! ${f.a}!`,
      takeaway: f.q.replace("?", `: ${f.a}`)
    };
  }

  function genDayOrder(difficulty) {
    if (difficulty === "starter" || Math.random() < 0.4) {
      return {
        id: "seq_partsofday",
        subject: "time",
        type: "sequence",
        difficulty: "easy",
        pill: "📏 Parts of the Day",
        title: "Parts of the Day",
        prompt: "Put the parts of the day in order, from first to last!",
        spoken: "Put the parts of the day in order, from first to last!",
        steps: [{ art: "🌅", label: "Morning" }, { art: "☀️", label: "Afternoon" }, { art: "🌇", label: "Evening" }, { art: "🌙", label: "Night" }],
        hint: "The Sun comes up in the morning, and we sleep at night!",
        explain: "Morning, afternoon, evening, night!",
        fact: "Morning ➡ afternoon ➡ evening ➡ night! Then a new day begins!",
        takeaway: "Ordered the parts of the day"
      };
    }
    const start = randInt(0, DAYS.length - 4);
    return {
      id: `seq_days_${start}`,
      subject: "time",
      type: "sequence",
      difficulty: "easy",
      pill: "📏 Days in Order",
      title: "Days of the Week",
      prompt: `Put these days in order, starting with ${DAYS[start]}!`,
      spoken: `Put these days in order, starting with ${DAYS[start]}!`,
      steps: DAYS.slice(start, start + 4).map((d) => ({ art: "📅", label: d })),
      hint: `Sing the days song: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday!`,
      explain: DAYS.slice(start, start + 4).join(", "),
      fact: `Perfect! ${DAYS.slice(start, start + 4).join(" ➡ ")}!`,
      takeaway: "Ordered the days of the week"
    };
  }

  /* ==================== PUBLIC GENERATORS ==================== */
  const GENERATORS = {
    phonics: [genFirstLetter, genFirstLetter, genRhyme, genSightWord, genSightWord, genLastLetter],
    opposites: [genOpposite, genOpposite, genDescribe, genOppositeSort],
    shapes: [genNameShape, genNameShape, genShapeThing, genShapeSides, genSolid, genShapeCatcher],
    counting: [genHowMany, genHowMany, genMoreLess, genOneMoreLess],
    time: [genClock, genClock, genClock, genDayAfter, genCalFact, genDayOrder]
  };
  // Starter riders skip the hardest kinds entirely
  const STARTER_SKIP = new Set([genLastLetter, genSolid, genShapeSides]);

  function generateBasic(subject, difficulty, excludeId) {
    let gens = GENERATORS[subject] || GENERATORS.counting;
    if (difficulty === "starter") gens = gens.filter((g) => !STARTER_SKIP.has(g));
    return generate(gens, difficulty, excludeId);
  }

  window.BRP.Basics = {
    ABC,
    SHAPES,
    SOLIDS,
    OPPOSITES,
    DAYS,
    MONTHS,
    GENERATORS,
    shapeSvg,
    clockSvg,
    generateBasic
  };
})();
