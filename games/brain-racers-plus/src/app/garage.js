(function () {
  window.BRP = window.BRP || {};
  const { Vehicles, Renderer, Voice, Pets } = window.BRP;
  const $ = (id) => document.getElementById(id);

  let ctx = null; // { getProfile(), save(), onChange() }
  let activeTab = "vehicles";
  let previewRaf = null;

  // Build the "look" object the renderer understands from the profile
  function lookFor(profile, overrides = {}) {
    const eq = Object.assign({}, profile.equipped, overrides);
    const vehicle = Vehicles.getVehicle(eq.vehicle);
    const stats = Vehicles.effectiveStats(vehicle.id, profile.upgrades);
    return {
      vehicle,
      stats,
      params: Vehicles.drivingParams(stats),
      helmet: Vehicles.HELMETS.find((h) => h.id === eq.helmet) || Vehicles.HELMETS[0],
      paint: Vehicles.PAINTS.find((p) => p.id === eq.paint) || Vehicles.PAINTS[0],
      decal: Vehicles.DECALS.find((d) => d.id === eq.decal) || Vehicles.DECALS[0],
      trail: Vehicles.TRAILS.find((t) => t.id === eq.trail) || Vehicles.TRAILS[0],
      pet: Pets.getPet(eq.pet),
      riderInitial: (profile.riderName || "R").trim().charAt(0) || "R"
    };
  }

  function statBarsHtml(stats, base) {
    return Object.keys(Vehicles.STAT_LABELS).map((k) => {
      const val = stats[k];
      const pct = Math.round((val / 6) * 100);
      const basePct = base ? Math.round((base[k] / 6) * 100) : pct;
      return `<div class="stat-row"><span class="stat-name">${Vehicles.STAT_LABELS[k]}</span>
        <span class="stat-track"><span class="stat-fill base" style="width:${basePct}%"></span><span class="stat-fill up" style="width:${pct}%"></span></span>
        <span class="stat-val">${val % 1 ? val.toFixed(1) : val}</span></div>`;
    }).join("");
  }

  function refreshPreviewPanel() {
    const p = ctx.getProfile();
    const look = lookFor(p);
    $("garage-preview-name").textContent = look.vehicle.name;
    $("garage-stat-bars").innerHTML = statBarsHtml(look.stats, look.vehicle.stats);
    const perk = $("garage-perk");
    if (look.vehicle.perk) {
      perk.textContent = look.vehicle.perk === "smash" ? "💪 Perk: smashes crates without crashing!" : "🛹 Perk: floats over cones & crates!";
      perk.classList.remove("hidden");
    } else {
      perk.classList.add("hidden");
    }
    $("garage-stars").textContent = p.stars;
  }

  function startPreviewLoop() {
    cancelAnimationFrame(previewRaf);
    const canvas = $("garage-preview-canvas");
    const t0 = performance.now();
    const loop = (now) => {
      if ($("modal-garage").classList.contains("hidden")) return;
      Renderer.drawPreview(canvas, lookFor(ctx.getProfile()), (now - t0) / 1000);
      previewRaf = requestAnimationFrame(loop);
    };
    previewRaf = requestAnimationFrame(loop);
  }

  function buy(price, onBought) {
    const p = ctx.getProfile();
    if (p.stars < price) {
      Voice.sfxWrong();
      Voice.speak(`You need ${price - p.stars} more stars. Race to earn more!`);
      return;
    }
    p.stars -= price;
    onBought(p);
    Voice.sfxCoin();
    ctx.save();
    ctx.onChange();
    render();
  }

  function card({ art, title, desc, owned, equipped, price, onEquip, onBuy, extraHtml = "" }) {
    const c = document.createElement("div");
    c.className = `item-card ${equipped ? "equipped" : owned ? "" : "locked"}`;
    c.innerHTML = `<div class="item-art">${art}</div><h3>${title}</h3>${desc ? `<p>${desc}</p>` : ""}${extraHtml}`;
    const btn = document.createElement("button");
    btn.className = `item-action-btn ${equipped ? "equipped-btn" : owned ? "" : "buy-btn"}`;
    if (equipped) {
      btn.textContent = "✅ Using!";
      btn.disabled = true;
    } else if (owned) {
      btn.textContent = "Use This";
      btn.addEventListener("click", () => {
        onEquip();
        Voice.sfxStar();
        ctx.save();
        ctx.onChange();
        render();
      });
    } else {
      btn.textContent = `Unlock ⭐ ${price}`;
      if (ctx.getProfile().stars < price) btn.classList.add("cant-afford");
      btn.addEventListener("click", () => buy(price, onBuy));
    }
    c.appendChild(btn);
    return c;
  }

  function renderVehicles(grid) {
    const p = ctx.getProfile();
    Vehicles.VEHICLES.forEach((v) => {
      const owned = p.owned.vehicles.includes(v.id);
      const equipped = p.equipped.vehicle === v.id;
      const c = card({
        art: `<canvas class="mini-preview" width="150" height="104" data-vehicle="${v.id}"></canvas>`,
        title: `${v.emoji} ${v.name}`,
        desc: v.desc,
        owned,
        equipped,
        price: v.price,
        extraHtml: `<div class="stat-bars mini">${statBarsHtml(Vehicles.effectiveStats(v.id, p.upgrades), v.stats)}</div>`,
        onEquip: () => {
          p.equipped.vehicle = v.id;
          Voice.speak(`${v.name}! Let's race!`);
        },
        onBuy: (prof) => {
          prof.owned.vehicles.push(v.id);
          prof.equipped.vehicle = v.id;
          Voice.speak(`Awesome! You unlocked the ${v.name}!`);
        }
      });
      grid.appendChild(c);
    });
    // Static mini previews in factory colours
    grid.querySelectorAll("canvas.mini-preview").forEach((cv) => {
      const look = lookFor(p, { vehicle: cv.dataset.vehicle, paint: "factory", decal: "none" });
      Renderer.drawPreview(cv, look, 0.3);
    });
  }

  function renderSimpleShop(grid, list, ownedKey, equipKey, artFn) {
    const p = ctx.getProfile();
    list.forEach((item) => {
      grid.appendChild(card({
        art: artFn(item),
        title: item.name,
        desc: item.desc || "",
        owned: p.owned[ownedKey].includes(item.id),
        equipped: p.equipped[equipKey] === item.id,
        price: item.price,
        onEquip: () => { p.equipped[equipKey] = item.id; },
        onBuy: (prof) => {
          prof.owned[ownedKey].push(item.id);
          prof.equipped[equipKey] = item.id;
          Voice.speak(`Cool! You unlocked ${item.name}!`);
        }
      }));
    });
  }

  function renderUpgrades(grid) {
    const p = ctx.getProfile();
    const v = Vehicles.getVehicle(p.equipped.vehicle);
    const levels = p.upgrades[v.id] || {};
    const intro = document.createElement("div");
    intro.className = "upgrade-intro";
    intro.innerHTML = `Upgrading your <strong>${v.emoji} ${v.name}</strong>. Pick a different vehicle in 🚗 Vehicles to upgrade it.`;
    grid.appendChild(intro);
    Vehicles.UPGRADES.forEach((u) => {
      const lvl = levels[u.id] || 0;
      const maxed = lvl >= Vehicles.UPGRADE_COSTS.length;
      const price = maxed ? 0 : Vehicles.UPGRADE_COSTS[lvl];
      const c = document.createElement("div");
      c.className = `item-card upgrade-card ${maxed ? "equipped" : ""}`;
      c.innerHTML = `<div class="item-art">${u.emoji}</div><h3>${u.name}</h3><p>${u.desc}</p>
        <div class="upgrade-pips">${[0, 1, 2].map((i) => `<span class="pip ${i < lvl ? "on" : ""}"></span>`).join("")}</div>`;
      const btn = document.createElement("button");
      btn.className = `item-action-btn ${maxed ? "equipped-btn" : "buy-btn"}`;
      if (maxed) {
        btn.textContent = "⭐ MAX!";
        btn.disabled = true;
      } else {
        btn.textContent = `Level ${lvl + 1} for ⭐ ${price}`;
        if (p.stars < price) btn.classList.add("cant-afford");
        btn.addEventListener("click", () => buy(price, (prof) => {
          prof.upgrades[v.id] = Object.assign({}, prof.upgrades[v.id] || {});
          prof.upgrades[v.id][u.id] = lvl + 1;
          prof.stats.upgradesBought = (prof.stats.upgradesBought || 0) + 1;
          Voice.speak(`${u.name} upgraded to level ${lvl + 1}!`);
        }));
      }
      c.appendChild(btn);
      grid.appendChild(c);
    });
  }

  function render() {
    const grid = $("garage-content");
    grid.innerHTML = "";
    if (activeTab === "vehicles") renderVehicles(grid);
    else if (activeTab === "paint") renderSimpleShop(grid, Vehicles.PAINTS, "paints", "paint", (pt) => `<span class="paint-swatch" style="background:${pt.swatch}"></span>`);
    else if (activeTab === "decals") renderSimpleShop(grid, Vehicles.DECALS, "decals", "decal", (d) => `<span class="item-emoji">${d.emoji}</span>`);
    else if (activeTab === "trails") renderSimpleShop(grid, Vehicles.TRAILS, "trails", "trail", (t) => `<span class="item-emoji">${t.emoji}</span>`);
    else if (activeTab === "pets") renderSimpleShop(grid, Pets.PETS, "pets", "pet", (pt) => `<span class="item-emoji pet-${pt.dance}">${pt.emoji}</span>`);
    else if (activeTab === "helmets") renderSimpleShop(grid, Vehicles.HELMETS, "helmets", "helmet", (h) => `<span class="item-emoji">${h.emoji}</span>`);
    else renderUpgrades(grid);
    refreshPreviewPanel();
  }

  function open(tab) {
    if (tab) activeTab = tab;
    document.querySelectorAll("[data-garage-tab]").forEach((b) => b.classList.toggle("active", b.dataset.garageTab === activeTab));
    $("modal-garage").classList.remove("hidden");
    render();
    startPreviewLoop();
  }

  function close() {
    $("modal-garage").classList.add("hidden");
    cancelAnimationFrame(previewRaf);
  }

  function init(context) {
    ctx = context;
    $("btn-close-garage").addEventListener("click", close);
    document.querySelectorAll("[data-garage-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTab = btn.dataset.garageTab;
        document.querySelectorAll("[data-garage-tab]").forEach((b) => b.classList.toggle("active", b === btn));
        Voice.sfxClick();
        render();
      });
    });
  }

  window.BRP.Garage = { init, open, close, lookFor };
})();
