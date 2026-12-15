(function () {
  window.BRP = window.BRP || {};
  const { Voice, Progress, Renderer, Pets } = window.BRP;
  const $ = (id) => document.getElementById(id);

  /*
   * Shared end-of-round screen (medal / PERFECT trophy, stars, XP, podium, "you learned", stickers)
   * plus the Level-Up celebration and the Daily Mystery Chest.
   */

  const TITLES = {
    perfect: ["PERFECT!", "Every single answer right first time! 🏆"],
    gold: ["Gold Medal!", "Super smart — nearly perfect!"],
    silver: ["Silver Medal!", "Great work! Go for Gold next time!"],
    bronze: ["Bronze Medal!", "You finished! Practise makes perfect!"],
    none: ["Good Try!", "Keep practising — you're getting faster!"]
  };

  let last = null; // info of the last round, for the photo

  function countUp(node, to, prefix = "+") {
    const start = performance.now();
    const dur = 900;
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      node.textContent = `${prefix}${Math.round(to * (1 - Math.pow(1 - t, 3)))}`;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // info: { mode, concept, summary, award, total, xpGained, stickers, profile, look }
  function show(info) {
    last = info;
    const { mode, concept, summary, award, total, profile } = info;
    const medal = award.medal;
    const card = $("results-card");
    card.dataset.medal = medal;
    $("results-medal").textContent = Progress.MEDAL_INFO[medal].emoji;
    $("results-medal").classList.remove("stamp");
    void $("results-medal").offsetWidth;
    $("results-medal").classList.add("stamp");
    $("results-title").textContent = TITLES[medal][0];
    $("results-sub").textContent = `${mode.emoji} ${mode.name} • ${concept.emoji} ${concept.label} — ${TITLES[medal][1]}`;
    $("results-new").classList.toggle("hidden", !award.isNewBest || medal === "none");
    countUp($("results-stars"), total);

    // second & third stat boxes depend on the mode
    const answers = summary.answers || [];
    const first = answers.filter((a) => a.firstTry).length;
    if (mode.id === "memory") {
      setStat(2, `${summary.pairs}`, "Pairs found");
      setStat(3, `${summary.mismatches}`, "Mismatches");
    } else if (mode.id === "lightning") {
      setStat(2, `${summary.score}`, "Correct in 60s");
      setStat(3, `🔥${summary.bestCombo || 0}`, "Best combo");
    } else {
      setStat(2, `${first} / ${answers.length}`, "First try");
      if (mode.id === "race") setStat(3, summary.rank === 1 ? "1st 🥇" : summary.rank === 2 ? "2nd 🥈" : "3rd 🥉", "Race rank");
      else if (mode.id === "quest") setStat(3, "💥 Beaten!", "Robo-Rex");
      else setStat(3, `${answers.filter((a) => a.solved).length}`, "Balloons popped");
    }

    // XP & rank
    const rp = Progress.rankProgress(profile);
    $("results-rank").textContent = `${rp.rank.emoji} ${rp.rank.name}`;
    $("results-xp").textContent = `+${info.xpGained} XP`;
    $("results-xp-fill").style.width = "0%";
    setTimeout(() => { $("results-xp-fill").style.width = `${rp.pct}%`; }, 150);

    // podium: vehicle + pet + medal
    Renderer.drawPreview($("podium-canvas"), info.look, 0.5);
    const pet = Pets.getPet(profile.equipped.pet);
    $("podium-pet").textContent = pet.id === "none" ? "" : pet.emoji;
    $("podium-pet").className = `podium-pet pet-${pet.dance}`;
    $("podium-medal").textContent = Progress.MEDAL_INFO[medal].emoji;

    const learned = Array.from(new Set(answers.map((a) => a.question && a.question.takeaway).filter(Boolean))).slice(0, 4);
    $("results-learned-list").innerHTML = learned.map((t) => `<li>${t}</li>`).join("");
    $("results-learned").classList.toggle("hidden", !learned.length);

    const st = info.stickers || [];
    $("results-stickers").innerHTML = st.length ? `🏆 New sticker${st.length > 1 ? "s" : ""}: ${st.map((b) => `<span class="new-sticker">${b.emoji} ${b.name}</span>`).join(" ")}` : "";
    $("results-stickers").classList.toggle("hidden", !st.length);

    $("modal-results").classList.remove("hidden");
    if (medal === "perfect") {
      $("perfect-burst").classList.remove("hidden");
      setTimeout(() => $("perfect-burst").classList.add("hidden"), 2600);
    }
    const cheer = medal === "perfect"
      ? `PERFECT! ${profile.riderName}, you got every single one right! You win the golden trophy!`
      : medal === "none" ? `Good try, ${profile.riderName}! Let's practise and play again!`
        : `${TITLES[medal][0]} Well done, ${profile.riderName}! You earned ${total} stars!`;
    Voice.speak(cheer + (st.length ? ` And ${st.length} new sticker${st.length > 1 ? "s" : ""}!` : ""));
  }

  function setStat(n, val, lbl) {
    $(`results-stat${n}`).textContent = val;
    $(`results-stat${n}-lbl`).textContent = lbl;
  }

  function hide() {
    $("modal-results").classList.add("hidden");
  }

  /* ---------- 📸 champion picture (PNG download) ---------- */
  function savePicture() {
    if (!last) return;
    const { mode, concept, award, profile, look } = last;
    const c = document.createElement("canvas");
    c.width = 900;
    c.height = 560;
    const g = c.getContext("2d");
    const bg = g.createLinearGradient(0, 0, 0, c.height);
    const tint = { perfect: ["#fde047", "#f59e0b"], gold: ["#fef08a", "#facc15"], silver: ["#e2e8f0", "#94a3b8"], bronze: ["#fed7aa", "#ea580c"], none: ["#bae6fd", "#38bdf8"] }[award.medal];
    bg.addColorStop(0, tint[0]);
    bg.addColorStop(1, tint[1]);
    g.fillStyle = bg;
    g.fillRect(0, 0, c.width, c.height);
    // sun rays
    g.save();
    g.translate(450, 250);
    for (let i = 0; i < 18; i++) {
      g.rotate(Math.PI / 9);
      g.fillStyle = "rgba(255,255,255,0.18)";
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(-40, -700);
      g.lineTo(40, -700);
      g.fill();
    }
    g.restore();
    g.fillStyle = "#fff";
    g.strokeStyle = "rgba(15,23,42,0.85)";
    g.lineWidth = 10;
    g.textAlign = "center";
    g.font = "900 64px ui-rounded, 'SF Pro Rounded', sans-serif";
    g.strokeText(TITLES[award.medal][0], 450, 90);
    g.fillText(TITLES[award.medal][0], 450, 90);
    // vehicle
    const v = document.createElement("canvas");
    v.width = 420;
    v.height = 260;
    Renderer.drawPreview(v, look, 0.5);
    g.save();
    g.beginPath();
    g.roundRect(240, 130, 420, 260, 28);
    g.clip();
    g.drawImage(v, 240, 130);
    g.restore();
    g.font = "120px sans-serif";
    g.fillText(Progress.MEDAL_INFO[award.medal].emoji, 140, 330);
    const pet = Pets.getPet(profile.equipped.pet);
    if (pet.id !== "none") g.fillText(pet.emoji, 770, 330);
    g.fillStyle = "#0f172a";
    g.font = "900 44px ui-rounded, 'SF Pro Rounded', sans-serif";
    g.fillText(profile.riderName, 450, 450);
    g.font = "700 28px ui-rounded, 'SF Pro Rounded', sans-serif";
    g.fillText(`${mode.name} • ${concept.label} • ${new Date().toLocaleDateString()}`, 450, 500);
    g.font = "700 22px ui-rounded, sans-serif";
    g.fillText("Brain Racers Plus 🏁", 450, 540);
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = `${profile.riderName.replace(/\W+/g, "_")}_${concept.id}_${mode.id}_${award.medal}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    Voice.speak("Picture saved! Show it to your family!");
  }

  /* ---------- ⭐ level up ---------- */
  function showLevelUp(profile, gift) {
    const r = Progress.RANKS[profile.rank];
    $("levelup-emoji").textContent = r.emoji;
    $("levelup-name").textContent = r.name;
    $("levelup-gift").textContent = gift ? `🎁 Free gift: ${gift.label}!` : "";
    $("modal-levelup").classList.remove("hidden");
    Voice.sfxWin();
    Voice.speak(`Level up! You are now a ${r.name}! ${gift ? `Here's a free gift: ${gift.label.replace(/[^\w\s]/g, "")}!` : ""}`);
  }

  /* ---------- 🎁 daily chest ---------- */
  function showDaily(profile, result) {
    const dots = Array.from({ length: 7 }, (_, i) => {
      const day = i + 1;
      const doneDay = result ? day <= result.dayInWeek : day <= ((profile.daily.streak - 1) % 7) + 1 && profile.daily.streak > 0;
      return `<span class="day-dot ${doneDay ? "done" : ""} ${day === 7 ? "big" : ""}">${day === 7 ? "🎁" : doneDay ? "⭐" : day}</span>`;
    }).join("");
    $("daily-days").innerHTML = dots;
    const chest = $("daily-chest");
    if (result) {
      chest.textContent = result.giant ? "🏆" : "💰";
      chest.className = "daily-chest open";
      $("daily-title").textContent = result.giant ? "GIANT 7-day chest!" : `Day ${result.dayInWeek} chest!`;
      $("daily-prizes").innerHTML = result.prizes.map((p) => `<span class="prize">${p.emoji} ${p.label}</span>`).join("");
      $("btn-daily-open").classList.add("hidden");
      $("btn-daily-close").classList.remove("hidden");
      Voice.sfxCoin();
      Voice.speak(`You got ${result.prizes.map((p) => p.label.replace(/[^\w\s]/g, "")).join(" and ")}! Come back tomorrow for another chest!`);
    } else {
      chest.textContent = "🧰";
      chest.className = "daily-chest shake";
      $("daily-title").textContent = "Your daily mystery chest!";
      $("daily-prizes").innerHTML = "<span class='prize'>Tap the chest to open it!</span>";
      $("btn-daily-open").classList.remove("hidden");
      $("btn-daily-close").classList.add("hidden");
      Voice.speak("A mystery chest! Tap it to open!");
    }
    $("modal-daily").classList.remove("hidden");
  }

  window.BRP.Results = { show, hide, savePicture, showLevelUp, showDaily };
})();
