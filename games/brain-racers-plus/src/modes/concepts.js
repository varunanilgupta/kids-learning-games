(function () {
  window.BRP = window.BRP || {};
  const { Basics, Spelling, Curriculum, Deck } = window.BRP;

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
  const big = (t) => `<span class="mm-big">${t}</span>`;
  const word = (t) => `<span class="mm-word">${t}</span>`;

  /*
   * Memory Match pair builders: (level, n) → [{ key, a: { html, say }, b: { html, say } }]
   * Both sides of every pair must be different from every other card so a board is always solvable.
   */
  const PAIRS = {
    math(level, n) {
      const max = level === "starter" ? 10 : 20;
      const seen = new Set();
      const out = [];
      while (out.length < n) {
        const ans = 2 + Math.floor(Math.random() * (max - 1));
        if (seen.has(ans)) continue;
        seen.add(ans);
        const a = 1 + Math.floor(Math.random() * (ans - 1));
        out.push({ key: `m${ans}`, a: { html: word(`${a} + ${ans - a}`), say: `${a} plus ${ans - a}` }, b: { html: big(ans), say: String(ans) } });
      }
      return out;
    },
    counting(level, n) {
      const max = level === "starter" ? 10 : level === "explorer" ? 15 : 20;
      const icons = ["🍎", "⭐", "🐞", "🎈", "🐟", "🌸"];
      return shuffle(Array.from({ length: max }, (_, i) => i + 1)).slice(0, n).map((num, i) => ({
        key: `c${num}`,
        a: { html: `<span class="mm-dots">${icons[i % icons.length].repeat(num)}</span>`, say: `${num} things` },
        b: { html: big(num), say: String(num) }
      }));
    },
    phonics(level, n) {
      return shuffle(Basics.ABC.filter((x) => x[0] !== "x")).slice(0, n).map(([l, w, art]) => ({
        key: `p${l}`,
        a: { html: big(l.toUpperCase() + l), say: l.toUpperCase() },
        b: { html: `<span class="mm-emoji">${art}</span>`, say: `${w}` }
      }));
    },
    spelling(level, n) {
      let pool = Spelling.SPELL_WORDS.filter((w) => w.list !== "colours");
      if (level === "starter") pool = pool.filter((w) => w.level === "starter").concat(pool.filter((w) => w.word.length <= 5));
      const seenArt = new Set();
      const seenWord = new Set();
      return shuffle(pool).filter((w) => {
        if (seenArt.has(w.art) || seenWord.has(w.word)) return false;
        seenArt.add(w.art);
        seenWord.add(w.word);
        return true;
      }).slice(0, n).map((w) => ({
        key: `s${w.word}`, a: { html: word(w.word), say: w.word }, b: { html: `<span class="mm-emoji">${w.art}</span>`, say: w.word }
      }));
    },
    colours(level, n) {
      return shuffle(Spelling.COLOURS).slice(0, n).map((c) => ({
        key: `k${c.name}`,
        a: { html: word(c.name), say: c.name },
        b: { html: `<span class="colour-swatch" style="background:${c.hex};width:52px;height:52px"></span>`, say: c.name }
      }));
    },
    shapes(level, n) {
      const pool = level === "starter" ? Basics.SHAPES.filter((s) => s.level !== "brainiac") : Basics.SHAPES;
      return shuffle(pool).slice(0, n).map((s) => ({
        key: `h${s.name}`, a: { html: word(s.name), say: s.name }, b: { html: Basics.shapeSvg(s.name, 58), say: s.name }
      }));
    },
    time(level, n) {
      const mins = level === "starter" ? [0] : level === "explorer" ? [0, 30] : [0, 15, 30, 45];
      const seen = new Set();
      const out = [];
      while (out.length < n) {
        const h = 1 + Math.floor(Math.random() * 12);
        const m = mins[Math.floor(Math.random() * mins.length)];
        if (seen.has(`${h}:${m}`)) continue;
        seen.add(`${h}:${m}`);
        const label = `${h}:${String(m).padStart(2, "0")}`;
        out.push({ key: `t${label}`, a: { html: Basics.clockSvg(h, m, 64), say: "a clock" }, b: { html: big(label), say: m === 0 ? `${h} o'clock` : label } });
      }
      return out;
    },
    opposites(level, n) {
      return shuffle(Basics.OPPOSITES).slice(0, n).map(([a, aa, b, ba]) => ({
        key: `o${a}`, a: { html: `<span class="mm-emoji sm">${aa}</span>${word(a)}`, say: a }, b: { html: `<span class="mm-emoji sm">${ba}</span>${word(b)}`, say: b }
      }));
    },
    words(level, n) {
      return shuffle(Curriculum.ENGLISH_ONE_MANY_BANK).slice(0, n).map((w) => ({
        key: `w${w.answer}`,
        a: { html: `<span class="mm-emoji sm">${w.icon}</span>${word(w.one.replace(/^1 /, "one "))}`, say: w.one },
        b: { html: `<span class="mm-emoji sm">${w.icon.repeat(Math.min(3, w.count))}</span>${word(w.answer)}`, say: w.answer }
      }));
    },
    nature(level, n) {
      return shuffle(Spelling.SPELL_WORDS.filter((w) => w.list === "animals")).slice(0, n).map((w) => ({
        key: `a${w.word}`, a: { html: `<span class="mm-emoji">${w.art}</span>`, say: w.word }, b: { html: word(w.word), say: w.word }
      }));
    },
    space(level, n) {
      return shuffle(Curriculum.SOLAR_OBJECTS).slice(0, n).map((o) => ({
        key: `x${o.id}`, a: { html: `<span class="mm-svg">${o.svg}</span>`, say: o.name }, b: { html: word(o.name), say: o.name }
      }));
    }
  };
  PAIRS.mix = (level, n) => {
    const kinds = shuffle(["math", "counting", "phonics", "colours", "shapes", "opposites", "nature"]);
    const out = [];
    let i = 0;
    while (out.length < n) {
      const pair = PAIRS[kinds[i % kinds.length]](level, 1)[0];
      // never two cards that look the same (e.g. "7" from Math and "7" from Counting)
      const clash = out.some((p) => p.key === pair.key || [p.a.html, p.b.html].some((h) => h === pair.a.html || h === pair.b.html));
      if (!clash) out.push(pair);
      i++;
    }
    return out;
  };

  // 14 concepts — what the child chooses to learn. sources = deck sources (see deck.js draw()); theme = race track theme.
  const CONCEPTS = [
    { id: "math", label: "Math", emoji: "🔢", desc: "Add, take away, missing numbers & brain teasers", sources: ["math", "math", "wonder:logic"], theme: "math", pairs: PAIRS.math },
    { id: "counting", label: "Counting", emoji: "🧮", desc: "Count pictures, more or fewer, one more & one less", sources: ["counting"], theme: "shapes", pairs: PAIRS.counting },
    { id: "phonics", label: "Phonics", emoji: "🔠", desc: "First sounds, rhymes & sight words", sources: ["phonics"], theme: "phonics", pairs: PAIRS.phonics },
    { id: "spelling", label: "Spelling", emoji: "🔤", desc: "Spell words — including YOUR word list", sources: ["spell:mine", "spell:any"], theme: "english", pairs: PAIRS.spelling },
    { id: "colours", label: "Colours", emoji: "🎨", desc: "Colour names, mixing paint & colour words", sources: ["colours", "colours", "spell:colours"], theme: "colours", pairs: PAIRS.colours },
    { id: "shapes", label: "Shapes", emoji: "🔷", desc: "Name shapes, count sides, 3D shapes", sources: ["shapes"], theme: "shapes", pairs: PAIRS.shapes },
    { id: "time", label: "Time", emoji: "⏰", desc: "Read clocks, days & months", sources: ["time"], theme: "shapes", pairs: PAIRS.time },
    { id: "opposites", label: "Opposites", emoji: "↔️", desc: "Big & small, hot & cold, describing words", sources: ["opposites"], theme: "phonics", pairs: PAIRS.opposites },
    { id: "words", label: "Words & Reading", emoji: "📚", desc: "One & many, read riddles out loud", sources: ["bank:english", "bank:english", "reading"], theme: "english", pairs: PAIRS.words },
    { id: "nature", label: "Animals & Nature", emoji: "🦁", desc: "Animal homes, life cycles & animal names", sources: ["wonder:nature", "spell:animals"], theme: "nature", pairs: PAIRS.nature },
    { id: "space", label: "Space", emoji: "🪐", desc: "The Sun, Moon & all 8 planets", sources: ["bank:planets", "wonder:space", "spell:space"], theme: "planets", pairs: PAIRS.space },
    { id: "science", label: "Science", emoji: "🔬", desc: "Magnets, melting, floating & your body", sources: ["wonder:science"], theme: "science", pairs: null },
    { id: "kindness", label: "Kindness", emoji: "🙏", desc: "Greeting elders, magic words & safety", sources: ["bank:manners"], theme: "manners", pairs: null, longAnswers: true },
    { id: "mix", label: "Rainbow Mix", emoji: "🌈", desc: "A bit of everything!", sources: Deck.MIX_SOURCES, theme: "mix", pairs: PAIRS.mix }
  ];

  function getConcept(id) {
    return CONCEPTS.find((c) => c.id === id) || CONCEPTS[CONCEPTS.length - 1];
  }

  window.BRP.Concepts = { CONCEPTS, PAIRS, getConcept };
})();
