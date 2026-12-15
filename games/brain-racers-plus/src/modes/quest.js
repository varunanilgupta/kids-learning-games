(function () {
  const { Modes, Deck, Gate, Garage, Pets, Voice } = window.BRP;

  // 🗺️ QUEST PATH — a calm board-game map: 7 stepping stones, then Robo-Rex the boss (3 hits), then the treasure chest.
  const STONES = 7;
  const BOSS_HITS = 3;

  // Stone positions (% of the map box). Wide: left→right snake. Narrow (phones): top→bottom snake.
  const WIDE = [[7, 72], [20, 40], [33, 70], [46, 38], [59, 68], [71, 36], [82, 66], [93, 34]];
  const TALL = [[22, 92], [70, 82], [28, 70], [72, 58], [26, 46], [70, 34], [30, 22], [66, 8]];

  function el(tag, cls, html) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  Modes.register({
    id: "quest",
    name: "Quest Path",
    emoji: "🗺️",
    color: "green",
    tagline: "Hop along the path, beat Robo-Rex and win the treasure!",
    desc: "A calm adventure map. Solve puzzles to hop stone to stone, beat the boss and open the treasure chest!",
    ages: "4–8",
    screen: "play",
    supports: () => true,
    start(ctx) {
      const deck = Deck.buildDeck(ctx.concept.sources, STONES + BOSS_HITS, ctx.level);
      const total = deck.length;
      let index = 0;
      let bossHp = BOSS_HITS;
      let busy = false;
      let stopped = false;
      const timers = [];
      const later = (fn, ms) => timers.push(setTimeout(() => { if (!stopped) fn(); }, ms));
      const look = Garage.lookFor(ctx.profile);
      const pet = Pets.getPet(ctx.profile.equipped.pet);

      const root = el("div", "quest");
      const map = el("div", "quest-map");
      const panel = el("div", "quest-panel");
      root.append(map, panel);
      ctx.stage.appendChild(root);
      ctx.hud.progress(0, total);

      const status = []; // "gold" | "done" per stone
      let points = WIDE;

      function drawMap() {
        points = map.clientWidth < 560 ? TALL : WIDE;
        map.classList.toggle("tall", points === TALL);
        map.innerHTML = "";
        // Dotted trail through every stone
        const svg = `<svg class="quest-trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <polyline points="${points.map(([x, y]) => `${x},${y}`).join(" ")}" /></svg>`;
        map.insertAdjacentHTML("beforeend", svg);
        map.insertAdjacentHTML("beforeend", `<span class="quest-deco d1">🌳</span><span class="quest-deco d2">🌼</span><span class="quest-deco d3">🍄</span><span class="quest-deco d4">🌲</span><span class="quest-deco d5">⛰️</span>`);
        for (let i = 0; i < STONES; i++) {
          const [x, y] = points[i];
          const stone = el("button", `quest-stone ${status[i] || ""} ${i === index ? "current" : ""}`, status[i] === "gold" ? "⭐" : status[i] ? "✔" : String(i + 1));
          stone.style.left = `${x}%`;
          stone.style.top = `${y}%`;
          stone.setAttribute("aria-label", `Stone ${i + 1}`);
          stone.addEventListener("click", () => { if (i === index) go(); });
          map.appendChild(stone);
        }
        const [bx, by] = points[STONES];
        const boss = el("div", `quest-boss ${bossHp <= 0 ? "defeated" : ""} ${index >= STONES ? "awake" : ""}`, `<span class="boss-face">${bossHp <= 0 ? "💥" : "🤖"}</span><span class="boss-name">Robo-Rex</span>`);
        boss.style.left = `${bx}%`;
        boss.style.top = `${by}%`;
        map.appendChild(boss);
        // Token (vehicle + pet) sits on the current stone, or in front of the boss
        const [tx, ty] = points[Math.min(index, STONES)];
        const token = el("div", "quest-token", `<span>${look.vehicle.emoji}</span>${pet.id !== "none" ? `<span class="token-pet">${pet.emoji}</span>` : ""}`);
        token.style.left = `${tx}%`;
        token.style.top = `${ty}%`;
        if (index >= STONES) token.classList.add("at-boss");
        map.appendChild(token);
      }

      function showPanel() {
        panel.innerHTML = "";
        if (index < STONES) {
          panel.innerHTML = `<div class="quest-msg"><b>Stone ${index + 1} of ${STONES}</b><span>Solve the puzzle to hop forward! ${index === STONES - 1 ? "Robo-Rex is waiting next…" : ""}</span></div>`;
        } else {
          const hearts = Array.from({ length: BOSS_HITS }, (_, i) => `<span class="${i < bossHp ? "hp" : "hp gone"}">❤️</span>`).join("");
          panel.innerHTML = `<div class="quest-msg boss-msg"><b>👾 BOSS BATTLE! Robo-Rex</b><span>Answer to blast him! <span class="boss-hp">${hearts}</span></span></div>`;
        }
        const goBtn = el("button", "toy-btn go-btn", index < STONES ? "GO! ▶" : "⚡ ZAP HIM!");
        goBtn.addEventListener("click", go);
        panel.appendChild(goBtn);
      }

      function render() {
        drawMap();
        showPanel();
      }

      function go() {
        if (busy || stopped || index >= total) return;
        busy = true;
        Gate.open(deck[index], {
          gateNum: index + 1,
          total,
          difficulty: ctx.level,
          riderName: ctx.profile.riderName,
          usedIds: deck.map((d) => d.id),
          onReact: ctx.react,
          onDone: (result) => {
            if (stopped) return;
            ctx.record(result);
            if (index < STONES) {
              status[index] = result.firstTry ? "gold" : "done";
              index++;
              ctx.hud.progress(index, total);
              Voice.sfxJump();
              render();
              const tok = map.querySelector(".quest-token");
              if (tok) tok.classList.add("hop");
              if (index === STONES) {
                later(() => {
                  Voice.speak("Uh oh! Robo-Rex the boss is blocking the treasure! Answer three questions to blast him!");
                  ctx.react("wow");
                }, 500);
              }
              busy = false;
            } else {
              bossHit(result);
            }
          }
        });
      }

      function bossHit(result) {
        const bossEl = map.querySelector(".quest-boss");
        const fire = () => {
          bossHp--;
          index++;
          ctx.hud.progress(index, total);
          Voice.sfxSmash();
          if (bossEl) {
            bossEl.classList.remove("laugh");
            bossEl.classList.add("hit");
            const blast = el("span", "boss-blast", pick(["💥", "⚡", "🚀", "🔥"]));
            bossEl.appendChild(blast);
          }
          later(() => {
            render();
            if (bossHp <= 0) victory();
            else busy = false;
          }, 900);
        };
        if (!result.firstTry && bossEl) {
          // A wrong try only makes him laugh — the hit still lands
          bossEl.classList.add("laugh");
          Voice.speak("Ha ha ha! Not so fast!");
          later(fire, 1100);
        } else {
          fire();
        }
      }

      function victory() {
        const s = ctx.profile.stats;
        s.bossesDefeated = (s.bossesDefeated || 0) + 1;
        s.questsFinished = (s.questsFinished || 0) + 1;
        ctx.react("party");
        Voice.sfxWin();
        Voice.speak("You beat Robo-Rex! The treasure chest is yours!");
        panel.innerHTML = `<div class="quest-msg win-msg"><b>🎉 Robo-Rex is defeated!</b><span>Opening the treasure chest…</span></div><div class="quest-chest">🧰</div>`;
        later(() => {
          const chest = panel.querySelector(".quest-chest");
          if (chest) {
            chest.textContent = "💰";
            chest.classList.add("open");
          }
        }, 900);
        later(() => ctx.finish({ extraStars: 5, boss: true }), 2200);
      }

      function pick(a) {
        return a[Math.floor(Math.random() * a.length)];
      }

      const onResize = () => { if (!stopped) drawMap(); };
      window.addEventListener("resize", onResize);
      requestAnimationFrame(render);

      return {
        stop() {
          stopped = true;
          timers.forEach(clearTimeout);
          window.removeEventListener("resize", onResize);
          Gate.abort();
        }
      };
    }
  });
})();
