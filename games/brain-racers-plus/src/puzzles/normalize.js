(function () {
  window.BRP = window.BRP || {};

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  const WORLD_PILLS = {
    nature: "🦁 Jungle Trail",
    space: "🚀 Space & Earth",
    logic: "🧩 Logic Lab",
    science: "🔬 Science Lab"
  };

  const TYPE_PILLS = {
    pattern: "🧩 Pattern Detective",
    odd_one_out: "🔎 Odd One Out",
    sort: "🗂️ Sort It!",
    sequence: "📏 Order Builder",
    catcher: "🧺 Catcher Arcade",
    read_aloud: "📖 Read Out Loud",
    choice: "🌟 Wonder Quiz"
  };

  // Mark the right answer on each option and SHUFFLE them so the position never gives it away
  function toOptions(list, answerIndex) {
    return shuffle(list.map((o, i) => ({ art: o.art, label: o.label, correct: i === answerIndex })));
  }

  // Hand-authored puzzle (src/data/puzzles.js) → unified question
  function fromWonder(p) {
    const base = {
      id: p.id,
      source: `wonder:${p.world}`,
      subject: p.world,
      difficulty: p.difficulty === "hard" ? "hard" : "easy",
      title: p.title,
      pill: `${TYPE_PILLS[p.type === "quiz" ? "choice" : p.type] || "🌟 Puzzle"} • ${WORLD_PILLS[p.world] || ""}`,
      prompt: p.prompt,
      spoken: p.prompt,
      hint: p.hint,
      fact: p.fact,
      takeaway: p.takeaway
    };
    const answerLabel = (list) => (list && p.answerIndex != null && list[p.answerIndex] ? list[p.answerIndex].label : "");

    if (p.type === "quiz") {
      return Object.assign(base, {
        type: "choice",
        visualHtml: p.sceneArt ? `<div class="scene-banner"><div class="scene-emoji-big">${p.sceneArt}</div><div class="scene-caption">${p.sceneCaption || ""}</div></div>` : "",
        options: toOptions(p.options, p.answerIndex),
        explain: `The answer is ${answerLabel(p.options)}! ${p.fact}`
      });
    }
    if (p.type === "odd_one_out") {
      return Object.assign(base, {
        type: "choice",
        cols4: true,
        options: toOptions(p.items, p.answerIndex),
        explain: `${answerLabel(p.items)} is the odd one out! ${p.fact}`
      });
    }
    if (p.type === "pattern") {
      return Object.assign(base, {
        type: "pattern",
        sequence: p.sequence.slice(),
        isTextPattern: Boolean(p.isTextPattern),
        options: toOptions(p.options, p.answerIndex),
        explain: `${answerLabel(p.options)} comes next! ${p.fact}`
      });
    }
    if (p.type === "read_aloud") {
      return Object.assign(base, {
        type: "read_aloud",
        source: "reading",
        readSentence: p.readSentence,
        options: toOptions(p.options, p.answerIndex),
        explain: `The answer is ${answerLabel(p.options)}! ${p.fact}`
      });
    }
    if (p.type === "sort") {
      return Object.assign(base, {
        type: "sort",
        buckets: p.buckets.map((b) => Object.assign({}, b)),
        items: p.items.map((it) => Object.assign({}, it)),
        explain: p.fact
      });
    }
    if (p.type === "sequence") {
      return Object.assign(base, {
        type: "sequence",
        steps: p.steps.map((s) => Object.assign({}, s)),
        explain: p.fact
      });
    }
    if (p.type === "catcher") {
      return Object.assign(base, {
        type: "catcher",
        needCount: p.needCount,
        targets: p.targets.map((t) => Object.assign({}, t)),
        distractors: p.distractors.map((d) => Object.assign({}, d)),
        explain: p.fact
      });
    }
    return null;
  }

  // Curriculum question (src/data/curriculum.js) → unified question
  function fromRacers(q, sourceKey) {
    return {
      id: q.id,
      source: sourceKey,
      subject: q.category,
      type: "choice",
      difficulty: q.difficulty || "easy",
      pill: q.pill,
      prompt: q.question,
      spoken: q.spokenQuestion || q.question,
      visualHtml: q.visualHtml || "",
      options: q.choices.map((c) => ({ art: c.emoji || "⭐", label: c.text, correct: Boolean(c.correct) })),
      hint: q.hint,
      explain: `${q.answerText ? `Answer: ${q.answerText}. ` : ""}${q.explainAnswer || q.praise}`,
      fact: q.praise,
      takeaway: q.pill
    };
  }

  // Colour & spelling generators already return the unified shape; just ensure a source key
  function fromGenerated(q, sourceKey) {
    q.source = sourceKey;
    if (q.options) q.options = shuffle(q.options);
    return q;
  }

  window.BRP.Normalize = { fromWonder, fromRacers, fromGenerated, shuffle };
})();
