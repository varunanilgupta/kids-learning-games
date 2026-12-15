(function () {
  const { Modes, Voice } = window.BRP;

  // 🧠 MEMORY MATCH — flip two cards to find a matching pair (word ↔ picture, number ↔ dots …)
  const PAIRS_FOR = { starter: 6, explorer: 8, brainiac: 8 };
  const PEEK_MS = { starter: 2600, explorer: 1400, brainiac: 0 }; // quick look at all cards first

  function el(tag, cls, html) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  Modes.register({
    id: "memory",
    name: "Memory Match",
    emoji: "🧠",
    color: "purple",
    tagline: "Flip the cards and find the matching pairs!",
    desc: "Flip two cards at a time to find matching pairs — words & pictures, numbers & dots, shapes & names.",
    ages: "4–8",
    screen: "play",
    supports: (concept) => typeof concept.pairs === "function",
    start(ctx) {
      const pairCount = PAIRS_FOR[ctx.level] || 8;
      const pairs = ctx.concept.pairs(ctx.level, pairCount);
      const cards = shuffle(pairs.flatMap((p) => [
        { key: p.key, side: p.a },
        { key: p.key, side: p.b }
      ]));
      let open = [];
      let matched = 0;
      let mismatches = 0;
      let locked = true;
      let stopped = false;
      const timers = [];
      const later = (fn, ms) => timers.push(setTimeout(() => { if (!stopped) fn(); }, ms));

      const root = el("div", "memory-game");
      const info = el("div", "memory-info", `<span>Find all <b>${pairs.length}</b> pairs!</span><span class="memory-score">💔 Mismatches: <b class="mm-miss">0</b></span>`);
      const grid = el("div", `memory-grid cards-${cards.length}`);
      root.append(info, grid);
      ctx.stage.appendChild(root);
      ctx.hud.progress(0, pairs.length);

      const nodes = cards.map((c, i) => {
        const card = el("button", "mm-card", `<span class="mm-inner"><span class="mm-back"><b>?</b></span><span class="mm-front">${c.side.html}</span></span>`);
        card.type = "button";
        card.style.animationDelay = `${i * 35}ms`;
        card.addEventListener("click", () => flip(i));
        grid.appendChild(card);
        return card;
      });

      function flip(i) {
        if (locked || stopped) return;
        const node = nodes[i];
        if (node.classList.contains("flipped") || node.classList.contains("matched")) return;
        node.classList.add("flipped");
        Voice.sfxClick();
        Voice.speakWord(cards[i].side.say);
        open.push(i);
        if (open.length < 2) return;
        locked = true;
        const [a, b] = open;
        if (cards[a].key === cards[b].key) {
          later(() => {
            nodes[a].classList.add("matched");
            nodes[b].classList.add("matched");
            matched++;
            ctx.hud.progress(matched, pairs.length);
            ctx.addStars(1);
            ctx.react("happy");
            Voice.sfxStar();
            Voice.speak(`${cards[a].side.say} and ${cards[b].side.say}! A match!`);
            open = [];
            locked = false;
            if (matched === pairs.length) {
              locked = true;
              ctx.react("party");
              later(() => ctx.finish({ mismatches, pairs: pairs.length }), 1400);
            }
          }, 450);
        } else {
          mismatches++;
          info.querySelector(".mm-miss").textContent = mismatches;
          later(() => {
            nodes[a].classList.add("nope");
            nodes[b].classList.add("nope");
            ctx.react("think");
          }, 500);
          later(() => {
            nodes[a].classList.remove("flipped", "nope");
            nodes[b].classList.remove("flipped", "nope");
            open = [];
            locked = false;
          }, 1300);
        }
      }

      // Little peek at all cards before they turn over (younger levels)
      const peek = PEEK_MS[ctx.level] || 0;
      if (peek) {
        later(() => nodes.forEach((n) => n.classList.add("flipped")), 400);
        later(() => {
          nodes.forEach((n) => n.classList.remove("flipped"));
          locked = false;
        }, 400 + peek);
      } else {
        later(() => { locked = false; }, 300);
      }

      return {
        stop() {
          stopped = true;
          timers.forEach(clearTimeout);
        },
        // used by self-tests: solve the board perfectly or with one mistake
        debugSolve(withMistake) {
          return new Promise((resolve) => {
            const order = [];
            const seen = {};
            cards.forEach((c, i) => {
              (seen[c.key] = seen[c.key] || []).push(i);
            });
            Object.values(seen).forEach((pair) => order.push(pair));
            if (withMistake) order.unshift([order[0][0], order[1][0]]);
            const step = () => {
              if (stopped || !order.length) return resolve();
              if (locked) return setTimeout(step, 120);
              const [x, y] = order.shift();
              flip(x);
              flip(y);
              setTimeout(step, 150);
            };
            step();
          });
        }
      };
    }
  });
})();
