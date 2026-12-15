(function () {
  window.BRP = window.BRP || {};
  const Voice = window.BRP.Voice;
  const { shuffle } = window.BRP.Normalize;

  /*
   * Every renderer: render(q, stage, api) → { cleanup(), assist(), hint() }
   * api: isLocked(), onLockedTap(), onCorrect(btn), onWrong(btn, reason), onStepGood(), onStepMiss(reason),
   *      onSolved(), isSolved(), onReadAloud(), difficulty
   */

  const CHOICE_TYPES = ["choice", "pattern", "read_aloud"];

  function el(tag, cls, html) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (html != null) node.innerHTML = html;
    return node;
  }

  // Tap-any-word sentence
  function renderInteractiveWords(container, sentence) {
    container.innerHTML = "";
    const words = String(sentence).split(/\s+/).filter(Boolean);
    const spans = words.map((word) => {
      const span = el("span", "word-tok");
      span.textContent = word;
      span.title = `Tap to hear "${word}"`;
      span.addEventListener("click", () => {
        Voice.speakWord(word);
        span.classList.add("speaking-word");
        setTimeout(() => span.classList.remove("speaking-word"), 450);
      });
      container.appendChild(span);
      return span;
    });
    return { words, spans };
  }

  /* ---------- Big answer buttons (quiz, odd-one-out, pattern, read-aloud, colour, missing letter, pick spelling) ---------- */
  function createChoiceGrid(options, cols4, api, onRight) {
    const grid = el("div", cols4 || options.length === 4 ? "options-grid cols-4" : "options-grid");
    options.forEach((opt, idx) => {
      const btn = el("button", "option-tile", `
        <span class="key-hint">${idx + 1}</span>
        <span class="tile-art">${opt.art}</span>
        <span class="tile-label">${opt.label}</span>`);
      btn.type = "button";
      btn.dataset.choiceIdx = String(idx);
      btn.addEventListener("click", () => {
        if (api.isSolved() || btn.disabled) return;
        if (api.isLocked()) {
          api.onLockedTap();
          return;
        }
        if (opt.correct) {
          btn.classList.add("correct");
          grid.querySelectorAll(".option-tile").forEach((b) => { b.disabled = true; });
          if (onRight) onRight(opt);
          api.onCorrect(btn);
        } else {
          btn.classList.add("wrong-soft");
          btn.disabled = true;
          api.onWrong(btn);
        }
      });
      grid.appendChild(btn);
    });
    return grid;
  }

  function revealCorrect(stage) {
    stage.querySelectorAll(".option-tile").forEach((b) => {
      b.disabled = true;
    });
  }

  function renderChoice(q, stage, api) {
    if (q.visualHtml) stage.appendChild(el("div", "challenge-visual", q.visualHtml));
    stage.appendChild(createChoiceGrid(q.options, q.cols4, api));
    return { cleanup() {}, assist() {}, hint() {} };
  }

  function renderPattern(q, stage, api) {
    const strip = el("div", "pattern-strip");
    let missingCell = null;
    q.sequence.forEach((tok) => {
      const cell = el("div", "pattern-cell");
      if (q.isTextPattern && String(tok).length > 2) cell.classList.add("text-sm");
      if (tok === "?") {
        cell.classList.add("missing");
        cell.textContent = "?";
        missingCell = cell;
      } else {
        cell.textContent = tok;
      }
      strip.appendChild(cell);
    });
    stage.appendChild(strip);
    stage.appendChild(createChoiceGrid(q.options, false, api, (opt) => {
      if (missingCell) {
        missingCell.textContent = opt.label.length <= 4 ? opt.label : opt.art;
        missingCell.classList.remove("missing");
        missingCell.classList.add("filled");
      }
    }));
    return { cleanup() {}, assist() {}, hint() {} };
  }

  function renderReadAloud(q, stage, api) {
    const card = el("div", "read-challenge-card");
    const sentenceBox = el("div", "read-sentence-box");
    const tokens = renderInteractiveWords(sentenceBox, q.readSentence);
    const row = el("div", "read-actions-row");
    const status = el("div", "read-status", "Read it out loud, or tap any word to hear it!");

    let counted = false; // read-aloud is counted at most ONCE per question (fixes stat inflation)
    const markRead = () => {
      tokens.spans.forEach((s) => s.classList.add("read-matched"));
      if (!counted) {
        counted = true;
        api.onReadAloud();
      }
    };

    const slowBtn = el("button", "mini-tool-btn", "<span>🐢</span><span>Read Together Slowly</span>");
    slowBtn.type = "button";
    slowBtn.addEventListener("click", () => {
      Voice.speakSlowWordByWord(tokens.words, (idx) => {
        tokens.spans.forEach((s, i) => s.classList.toggle("speaking-word", i === idx));
      });
    });

    const micBtn = el("button", "mini-tool-btn mic-btn", "<span>🎙️</span><span>Read Out Loud!</span>");
    micBtn.type = "button";
    micBtn.addEventListener("click", () => {
      if (Voice.activeRecognition) {
        Voice.stopListening();
        micBtn.classList.remove("listening");
        return;
      }
      const normalize = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, "");
      const started = Voice.startReadAloudCheck({
        onTranscript: (transcript) => {
          const spoken = new Set(transcript.split(/\s+/).map(normalize).filter(Boolean));
          let matched = 0;
          tokens.words.forEach((w, i) => {
            if (spoken.has(normalize(w))) {
              tokens.spans[i].classList.add("read-matched");
              matched++;
            }
          });
          status.textContent = `Heard: "${transcript}" (${matched}/${tokens.words.length} words!)`;
          if (matched >= Math.max(2, Math.floor(tokens.words.length * 0.55))) {
            micBtn.classList.remove("listening");
            micBtn.classList.add("done");
            micBtn.innerHTML = "<span>🌟</span><span>Awesome Reading!</span>";
            markRead();
          }
        },
        onError: () => {
          micBtn.classList.remove("listening");
          status.textContent = "No mic heard — tap words to hear them, or use 🐢 Read Together!";
        },
        onUnsupported: () => {
          status.textContent = "The mic check isn't available in this browser. Tap words or use 🐢 Read Together!";
        },
        onEnd: () => micBtn.classList.remove("listening")
      });
      if (started) {
        micBtn.classList.add("listening");
        status.textContent = "Listening… read the sentence out loud clearly!";
      }
    });

    const selfBtn = el("button", "self-read-btn", "🗣️ I Read Every Word Out Loud!");
    selfBtn.type = "button";
    selfBtn.addEventListener("click", () => {
      if (selfBtn.disabled) return;
      selfBtn.disabled = true;
      selfBtn.classList.add("done");
      selfBtn.textContent = "✅ Super Reader!";
      Voice.sfxStar();
      markRead();
    });

    row.append(slowBtn, micBtn, selfBtn);
    card.append(sentenceBox, row, status);
    stage.appendChild(card);
    stage.appendChild(createChoiceGrid(q.options, false, api));
    return {
      cleanup() { Voice.stopListening(); },
      assist() {},
      hint() {}
    };
  }

  /* ---------- Sort Buckets ---------- */
  function renderSort(q, stage, api) {
    stage.appendChild(el("div", "sort-instructions", "Tap a card (or drag it), then tap the matching bucket!"));
    const pool = el("div", "sort-pool");
    const items = shuffle(q.items.map((item, i) => Object.assign({ uid: `sort_${i}` }, item)));
    let selectedUid = items[0].uid;
    let remaining = items.length;
    let assistOn = false;
    const chipMap = new Map();
    const zones = [];

    function refresh() {
      chipMap.forEach((chip, uid) => chip.classList.toggle("selected-chip", uid === selectedUid));
      const sel = items.find((x) => x.uid === selectedUid);
      zones.forEach((z) => z.el.classList.toggle("assist-glow", assistOn && sel && sel.bucket === z.id));
    }

    items.forEach((item) => {
      const chip = el("button", "sort-item-chip", `<span class="chip-emoji">${item.art}</span><span>${item.label}</span>`);
      chip.type = "button";
      chip.draggable = true;
      chip.addEventListener("click", () => {
        if (api.isSolved()) return;
        Voice.sfxClick();
        selectedUid = item.uid;
        refresh();
      });
      chip.addEventListener("dragstart", (e) => {
        selectedUid = item.uid;
        refresh();
        if (e.dataTransfer) e.dataTransfer.setData("text/plain", item.uid);
      });
      chipMap.set(item.uid, chip);
      pool.appendChild(chip);
    });
    stage.appendChild(pool);

    const row = el("div", "buckets-row");
    function attempt(uid, bucketId, contents) {
      if (api.isSolved() || !uid || !chipMap.has(uid)) return;
      if (api.isLocked()) {
        api.onLockedTap();
        return;
      }
      const item = items.find((x) => x.uid === uid);
      if (item.bucket === bucketId) {
        Voice.sfxDrop();
        chipMap.get(uid).remove();
        chipMap.delete(uid);
        contents.appendChild(el("span", "placed-badge", `${item.art} ${item.label}`));
        remaining--;
        if (remaining === 0) {
          zones.forEach((z) => z.el.classList.remove("assist-glow"));
          api.onSolved();
        } else {
          selectedUid = chipMap.keys().next().value || null;
          refresh();
          api.onStepGood();
        }
      } else {
        const zone = zones.find((z) => z.id === bucketId);
        if (zone) {
          zone.el.classList.add("shake");
          setTimeout(() => zone.el.classList.remove("shake"), 400);
        }
        api.onStepMiss(q.hint);
      }
    }

    q.buckets.forEach((b) => {
      const zone = el("div", "bucket-zone ready-target");
      zone.setAttribute("role", "button");
      zone.tabIndex = 0;
      const contents = el("div", "bucket-contents");
      zone.append(el("div", "bucket-header", `<span class="bucket-icon">${b.icon}</span><span>${b.label}</span>`), contents);
      zone.addEventListener("click", () => attempt(selectedUid, b.id, contents));
      zone.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          attempt(selectedUid, b.id, contents);
        }
      });
      zone.addEventListener("dragover", (e) => {
        e.preventDefault();
        zone.classList.add("drag-over");
      });
      zone.addEventListener("dragleave", () => zone.classList.remove("drag-over"));
      zone.addEventListener("drop", (e) => {
        e.preventDefault();
        zone.classList.remove("drag-over");
        const uid = e.dataTransfer ? e.dataTransfer.getData("text/plain") : selectedUid;
        attempt(uid || selectedUid, b.id, contents);
      });
      zones.push({ id: b.id, el: zone });
      row.appendChild(zone);
    });
    stage.appendChild(row);
    refresh();

    return {
      cleanup() {},
      assist() { assistOn = true; refresh(); },
      hint() { assistOn = true; refresh(); }
    };
  }

  /* ---------- Order Builder ---------- */
  function renderSequence(q, stage, api) {
    stage.appendChild(el("div", "sort-instructions", "Tap the cards in order, from Step 1 to the end!"));
    const slotsRow = el("div", "order-slots");
    const slots = q.steps.map((_, i) => {
      const slot = el("div", "order-slot", `<span class="slot-num">${i + 1}</span><span class="slot-placeholder">Step ${i + 1}</span>`);
      slotsRow.appendChild(slot);
      return slot;
    });
    stage.appendChild(slotsRow);

    const bank = el("div", "order-bank");
    let next = 0;
    let assistOn = false;
    const cards = [];
    function refresh() {
      cards.forEach((c) => c.btn.classList.toggle("assist-glow", assistOn && c.step.correctIdx === next));
    }
    shuffle(q.steps.map((s, i) => Object.assign({ correctIdx: i }, s))).forEach((step) => {
      const btn = el("button", "order-card-btn", `<span class="ord-emoji">${step.art}</span><span>${step.label}</span>`);
      btn.type = "button";
      btn.addEventListener("click", () => {
        if (api.isSolved() || btn.disabled) return;
        if (api.isLocked()) {
          api.onLockedTap();
          return;
        }
        if (step.correctIdx === next) {
          Voice.sfxDrop();
          const slot = slots[next];
          slot.classList.add("filled");
          slot.innerHTML = `<span class="slot-num">${next + 1}</span><span style="font-size:2rem">${step.art}</span><strong>${step.label}</strong>`;
          btn.disabled = true;
          next++;
          refresh();
          if (next === q.steps.length) {
            slots.forEach((s) => s.classList.add("solved"));
            api.onSolved();
          } else {
            api.onStepGood();
          }
        } else {
          btn.classList.add("wrong-soft");
          setTimeout(() => btn.classList.remove("wrong-soft"), 400);
          api.onStepMiss(q.hint);
        }
      });
      cards.push({ btn, step });
      bank.appendChild(btn);
    });
    stage.appendChild(bank);
    return {
      cleanup() {},
      assist() { assistOn = true; refresh(); },
      hint() { assistOn = true; refresh(); }
    };
  }

  /* ---------- Catcher Arcade ---------- */
  function renderCatcher(q, stage, api) {
    const hud = el("div", "catcher-hud", `<div>Caught: <strong><span class="catcher-count">0</span> / ${q.needCount}</strong></div>`);
    const tray = el("div", "caught-tray");
    hud.appendChild(tray);
    stage.appendChild(hud);

    const arena = el("div", "catcher-arena");
    const basket = el("div", "catcher-basket", "<span>🦊</span><span>🧺</span>");
    arena.appendChild(basket);
    stage.appendChild(arena);

    const controls = el("div", "catcher-controls");
    const btnLeft = el("button", "move-pad-btn", "⬅️ Move Left");
    const btnRight = el("button", "move-pad-btn", "Move Right ➡️");
    btnLeft.type = "button";
    btnRight.type = "button";
    controls.append(btnLeft, btnRight);
    stage.appendChild(controls);
    stage.appendChild(el("div", "catcher-tip", "Use ⬅️ ➡️ keys, slide your finger in the sky, or tap a falling parachute!"));

    const countSpan = hud.querySelector(".catcher-count");
    const caught = new Set();
    let bubbles = [];
    let rafId = null;
    let lastTs = performance.now();
    let spawnCooldown = 0;
    let destroyed = false;
    let moveDir = 0;
    let assistOn = false;
    let basketX = 0;
    // Arena size is read every frame so resizing the window mid-game keeps the catch zone right
    const size = () => ({ w: arena.clientWidth || 600, h: arena.clientHeight || 300 });

    const baseSpeed = api.difficulty === "brainiac" ? 86 : api.difficulty === "starter" ? 52 : 66;
    const targetPool = q.targets.map((t) => Object.assign({ isTarget: true }, t));
    const distractorPool = q.distractors.map((d) => Object.assign({ isTarget: false }, d));

    function setBasket(x) {
      const { w } = size();
      basketX = Math.max(56, Math.min(w - 56, x));
      basket.style.left = `${basketX}px`;
    }

    function pop(x, y, text, color) {
      const p = el("div", "catcher-pop");
      p.textContent = text;
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      p.style.color = color;
      arena.appendChild(p);
      setTimeout(() => p.remove(), 700);
    }

    function pickItem() {
      const remainingTargets = targetPool.filter((t) => !caught.has(t.label));
      if (!remainingTargets.length) return null;
      const onScreenTargets = bubbles.filter((b) => b.item.isTarget).length;
      if (onScreenTargets === 0 || Math.random() < (assistOn ? 0.8 : 0.62)) {
        return remainingTargets[Math.floor(Math.random() * remainingTargets.length)];
      }
      return distractorPool[Math.floor(Math.random() * distractorPool.length)];
    }

    function spawn() {
      if (bubbles.length >= 4 || api.isSolved() || destroyed) return;
      const item = pickItem();
      if (!item) return;
      const { w } = size();
      const x = 64 + Math.random() * Math.max(40, w - 128);
      const node = el("button", `falling-bubble${assistOn && item.isTarget ? " assist-glow" : ""}`,
        `<span class="bub-art">${item.art}</span><span class="bub-label">${item.label}</span>`);
      node.type = "button";
      const bub = { item, el: node, x, y: -58, speed: (baseSpeed + Math.random() * 26) * (assistOn ? 0.7 : 1), sway: Math.random() * Math.PI * 2 };
      node.addEventListener("click", (e) => {
        e.stopPropagation();
        if (api.isSolved() || destroyed) return;
        setBasket(bub.x);
        handleCatch(bub);
      });
      arena.appendChild(node);
      bubbles.push(bub);
    }

    function remove(bub) {
      bub.el.remove();
      bubbles = bubbles.filter((b) => b !== bub);
    }

    function handleCatch(bub) {
      if (api.isSolved() || destroyed) return;
      remove(bub);
      const { h } = size();
      if (bub.item.isTarget) {
        if (!caught.has(bub.item.label)) {
          caught.add(bub.item.label);
          Voice.sfxStar();
          pop(bub.x - 16, h - 75, `+1 ${bub.item.art}`, "#15803d");
          tray.appendChild(el("span", "caught-pill", `${bub.item.art} ${bub.item.label}`));
          countSpan.textContent = String(caught.size);
          if (caught.size >= q.needCount) {
            bubbles.slice().forEach(remove);
            api.onSolved();
          } else {
            api.onStepGood();
          }
        }
      } else {
        pop(bub.x - 16, h - 75, "Oops!", "#b91c1c");
        api.onStepMiss(bub.item.why || q.hint);
      }
    }

    function tick(now) {
      if (destroyed || api.isSolved()) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const { h } = size();
      if (moveDir !== 0) setBasket(basketX + moveDir * 360 * dt);
      spawnCooldown -= dt;
      if (spawnCooldown <= 0) {
        spawn();
        spawnCooldown = 1.15;
      }
      const catchTop = h - 72;
      for (const bub of bubbles.slice()) {
        bub.y += bub.speed * dt;
        const swayX = bub.x + Math.sin(now * 0.002 + bub.sway) * 14;
        bub.el.style.transform = `translate3d(${Math.round(swayX - 50)}px, ${Math.round(bub.y)}px, 0)`;
        if (bub.y >= catchTop - 34 && bub.y <= h - 18 && Math.abs(swayX - basketX) < 68) {
          handleCatch(bub);
          continue;
        }
        if (bub.y > h + 10) remove(bub);
      }
      rafId = requestAnimationFrame(tick);
    }

    const onPointer = (e) => {
      if (api.isSolved()) return;
      const rect = arena.getBoundingClientRect();
      setBasket(e.clientX - rect.left);
    };
    const onKeyDown = (e) => {
      if (["ArrowLeft", "a", "A"].includes(e.key)) { e.preventDefault(); moveDir = -1; }
      else if (["ArrowRight", "d", "D"].includes(e.key)) { e.preventDefault(); moveDir = 1; }
    };
    const onKeyUp = (e) => {
      if (["ArrowLeft", "ArrowRight", "a", "A", "d", "D"].includes(e.key)) moveDir = 0;
    };
    arena.addEventListener("pointermove", onPointer);
    arena.addEventListener("pointerdown", onPointer);
    [[btnLeft, -1], [btnRight, 1]].forEach(([b, dir]) => {
      b.addEventListener("pointerdown", () => { moveDir = dir; });
      b.addEventListener("pointerup", () => { moveDir = 0; });
      b.addEventListener("pointerleave", () => { moveDir = 0; });
    });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    // Start after layout so the arena has a size
    requestAnimationFrame(() => {
      if (destroyed) return;
      setBasket(size().w / 2);
      spawn();
      setTimeout(spawn, 500);
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
    });

    const glowTargets = () => {
      assistOn = true;
      bubbles.forEach((b) => b.el.classList.toggle("assist-glow", b.item.isTarget));
    };
    return {
      cleanup() {
        destroyed = true;
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("keyup", onKeyUp);
      },
      assist: glowTargets,
      hint: glowTargets
    };
  }

  /* ---------- NEW: Spell Builder (tap letter tiles in order) ---------- */
  function renderSpellBuild(q, stage, api) {
    const word = q.word.toLowerCase();
    const wrap = el("div", "spell-wrap");
    const picture = el("button", "spell-picture", `<span class="big-emoji">${q.art}</span><span class="spell-listen">🔊 Hear the word</span>`);
    picture.type = "button";
    picture.addEventListener("click", () => Voice.speak(`${word}. Spell ${word}.`));
    wrap.appendChild(picture);

    const slotsRow = el("div", "spell-slots");
    const slots = word.split("").map((ch) => {
      const s = el("div", "spell-slot");
      s.dataset.letter = ch.toUpperCase();
      slotsRow.appendChild(s);
      return s;
    });
    wrap.appendChild(slotsRow);

    const tilesRow = el("div", "spell-tiles");
    const tiles = [];
    let next = 0;

    function placeLetter(idx, tileBtn) {
      const slot = slots[idx];
      slot.textContent = word[idx].toUpperCase();
      slot.classList.add("filled");
      slot.classList.remove("ghost");
      if (tileBtn) {
        tileBtn.disabled = true;
        tileBtn.classList.add("used");
      }
      next = idx + 1;
      if (next >= word.length) {
        slots.forEach((s) => s.classList.add("solved"));
        Voice.spellOut(word);
        api.onSolved();
      } else {
        api.onStepGood();
      }
    }

    function findTileFor(ch) {
      return tiles.find((t) => !t.disabled && t.dataset.letter === ch);
    }

    q.tiles.forEach((ch) => {
      const t = el("button", "spell-tile", ch.toUpperCase());
      t.type = "button";
      t.dataset.letter = ch;
      t.addEventListener("click", () => {
        if (api.isSolved() || t.disabled) return;
        if (api.isLocked()) {
          api.onLockedTap();
          return;
        }
        if (ch === word[next]) {
          Voice.sfxDrop();
          placeLetter(next, t);
        } else {
          Voice.speakWord(ch);
          t.classList.add("wrong-soft");
          setTimeout(() => t.classList.remove("wrong-soft"), 450);
          api.onStepMiss(`Not ${ch.toUpperCase()} yet! Listen: ${word.split("").join(" - ").toUpperCase()}. What comes after ${next > 0 ? word[next - 1].toUpperCase() : "the start"}?`);
        }
      });
      tiles.push(t);
      tilesRow.appendChild(t);
    });
    wrap.appendChild(tilesRow);

    const spellBtn = el("button", "mini-tool-btn", "<span>🐝</span><span>Spell it slowly</span>");
    spellBtn.type = "button";
    spellBtn.addEventListener("click", () => {
      Voice.spellOut(word, (i) => slots.forEach((s, j) => s.classList.toggle("speaking-word", j === i)));
    });
    wrap.appendChild(spellBtn);
    stage.appendChild(wrap);

    // Starter riders get the first letter for free
    for (let i = 0; i < (q.prefill || 0); i++) {
      const tile = findTileFor(word[i]);
      const slot = slots[i];
      slot.textContent = word[i].toUpperCase();
      slot.classList.add("filled", "given");
      if (tile) {
        tile.disabled = true;
        tile.classList.add("used");
      }
      next = i + 1;
    }

    return {
      cleanup() {},
      // Assist mode: show the whole word faintly in the empty slots
      assist() {
        slots.forEach((s, i) => {
          if (i >= next) {
            s.textContent = word[i].toUpperCase();
            s.classList.add("ghost");
          }
        });
      },
      // Hint: place the next letter for the child
      hint() {
        if (next < word.length && !api.isSolved()) placeLetter(next, findTileFor(word[next]));
      }
    };
  }

  const MAP = {
    choice: renderChoice,
    pattern: renderPattern,
    read_aloud: renderReadAloud,
    sort: renderSort,
    sequence: renderSequence,
    catcher: renderCatcher,
    spell_build: renderSpellBuild
  };

  function render(q, stage, api) {
    const fn = MAP[q.type] || renderChoice;
    return fn(q, stage, api);
  }

  window.BRP.Renderers = { render, renderInteractiveWords, revealCorrect, CHOICE_TYPES };
})();
