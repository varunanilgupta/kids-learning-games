(function () {
  window.BRP = window.BRP || {};

  // Stats are 1–5. speed → top speed, handling → steering snap, jump → jump height, boost → turbo power & length.
  // perk: "smash" (crashes through crates/barrels/cones without crashing), "float" (glides over cones & crates)
  const VEHICLES = [
    { id: "pedal-bike", kind: "bicycle", name: "Pedal Pal Bicycle", emoji: "🚲", price: 0, body: "#22c55e", accent: "#fde047", flame: "#38bdf8",
      stats: { speed: 1, handling: 5, jump: 3, boost: 2 }, desc: "Easy to steer — perfect first ride!" },
    { id: "red-lightning", kind: "bike", name: "Red Lightning Bike", emoji: "🏍️", price: 0, body: "#ef4444", accent: "#facc15", flame: "#f97316",
      stats: { speed: 3, handling: 4, jump: 3, boost: 2 }, desc: "Fast turbo motorbike ready to zoom!" },
    { id: "blaze-car", kind: "car", name: "Blaze Race Car", emoji: "🏎️", price: 0, body: "#3b82f6", accent: "#facc15", flame: "#f97316",
      stats: { speed: 3, handling: 3, jump: 2, boost: 3 }, desc: "Sleek racing speedster." },
    { id: "zippy-scooter", kind: "scooter", name: "Zippy Scooter", emoji: "🛵", price: 10, body: "#f472b6", accent: "#ffffff", flame: "#fb7185",
      stats: { speed: 2, handling: 5, jump: 3, boost: 3 }, desc: "Zips between lanes in a flash!" },
    { id: "farm-tractor", kind: "tractor", name: "Farm Tractor", emoji: "🚜", price: 12, body: "#16a34a", accent: "#facc15", flame: "#84cc16",
      stats: { speed: 1, handling: 2, jump: 1, boost: 3 }, perk: "smash", desc: "Slow but STRONG — plows right through crates!" },
    { id: "go-kart", kind: "kart", name: "Go-Kart Zoomer", emoji: "🛞", price: 15, body: "#f59e0b", accent: "#1e293b", flame: "#ef4444",
      stats: { speed: 3, handling: 5, jump: 2, boost: 3 }, desc: "Low and nimble — sharp turns!" },
    { id: "dino-monster", kind: "car", name: "Dino Monster Car", emoji: "🦖", price: 20, body: "#22c55e", accent: "#a3e635", flame: "#10b981",
      stats: { speed: 4, handling: 3, jump: 3, boost: 3 }, desc: "Roaring green supercar!" },
    { id: "quad-bike", kind: "quad", name: "Mud Quad Bike", emoji: "🏜️", price: 25, body: "#ea580c", accent: "#1e293b", flame: "#facc15",
      stats: { speed: 3, handling: 4, jump: 5, boost: 2 }, desc: "4 chunky wheels for MEGA jumps!" },
    { id: "space-cruiser", kind: "bike", name: "Space Cruiser Bike", emoji: "🚀", price: 30, body: "#6366f1", accent: "#67e8f9", flame: "#a855f7",
      stats: { speed: 4, handling: 4, jump: 3, boost: 4 }, desc: "Cosmic neon bike for planet highways!" },
    { id: "monster-truck", kind: "truck", name: "Monster Truck", emoji: "🛻", price: 40, body: "#7c3aed", accent: "#facc15", flame: "#f97316",
      stats: { speed: 3, handling: 2, jump: 4, boost: 3 }, perk: "smash", desc: "Giant wheels SMASH every obstacle!" },
    { id: "golden-dragon", kind: "car", name: "Golden Dragon GT", emoji: "🐉", price: 50, body: "#f59e0b", accent: "#fef08a", flame: "#ec4899",
      stats: { speed: 5, handling: 3, jump: 2, boost: 4 }, desc: "The ultimate champion supercar!" },
    { id: "rocket-car", kind: "rocketcar", name: "Rocket Car", emoji: "🚀", price: 60, body: "#e11d48", accent: "#e2e8f0", flame: "#38bdf8",
      stats: { speed: 5, handling: 2, jump: 2, boost: 5 }, desc: "Strapped to a rocket — HUGE turbo!" },
    { id: "hover-board", kind: "hover", name: "Hover Board", emoji: "🛹", price: 75, body: "#06b6d4", accent: "#f0abfc", flame: "#c084fc",
      stats: { speed: 4, handling: 5, jump: 4, boost: 4 }, perk: "float", desc: "Floats over cones & crates!" }
  ];

  const PAINTS = [
    { id: "factory", name: "Factory Colours", price: 0, body: null, accent: null, swatch: "linear-gradient(135deg,#94a3b8,#e2e8f0)" },
    { id: "fire-red", name: "Fire Red", price: 5, body: "#dc2626", accent: "#fde047", swatch: "#dc2626" },
    { id: "ocean-blue", name: "Ocean Blue", price: 5, body: "#2563eb", accent: "#67e8f9", swatch: "#2563eb" },
    { id: "jungle-green", name: "Jungle Green", price: 5, body: "#15803d", accent: "#bef264", swatch: "#15803d" },
    { id: "sunny-yellow", name: "Sunny Yellow", price: 5, body: "#facc15", accent: "#f97316", swatch: "#facc15" },
    { id: "bubblegum", name: "Bubblegum Pink", price: 8, body: "#ec4899", accent: "#fbcfe8", swatch: "#ec4899" },
    { id: "royal-purple", name: "Royal Purple", price: 8, body: "#7c3aed", accent: "#fde68a", swatch: "#7c3aed" },
    { id: "midnight", name: "Midnight Black", price: 10, body: "#111827", accent: "#22d3ee", swatch: "#111827" },
    { id: "chrome", name: "Chrome Shine", price: 18, body: "chrome", accent: "#ffffff", swatch: "linear-gradient(135deg,#f8fafc,#94a3b8,#f8fafc)" },
    { id: "rainbow", name: "Rainbow Magic", price: 25, body: "rainbow", accent: "#ffffff", swatch: "linear-gradient(90deg,#ef4444,#f59e0b,#facc15,#22c55e,#3b82f6,#a855f7)" }
  ];

  const DECALS = [
    { id: "none", name: "No Decal", emoji: "▫️", price: 0 },
    { id: "flames", name: "Hot Flames", emoji: "🔥", price: 6 },
    { id: "stars", name: "Star Sparkles", emoji: "⭐", price: 6 },
    { id: "stripes", name: "Racing Stripes", emoji: "🏁", price: 6 },
    { id: "lightning", name: "Lightning Bolt", emoji: "⚡", price: 8 },
    { id: "dots", name: "Polka Dots", emoji: "🔵", price: 8 },
    { id: "number", name: "Name Plate", emoji: "🔤", price: 10 }
  ];

  const TRAILS = [
    { id: "none", name: "No Trail", emoji: "💨", price: 0 },
    { id: "sparkles", name: "Sparkle Trail", emoji: "✨", price: 10, colors: ["#fde047", "#ffffff", "#fbbf24"] },
    { id: "rainbow", name: "Rainbow Trail", emoji: "🌈", price: 15, colors: ["#ef4444", "#f59e0b", "#facc15", "#22c55e", "#3b82f6", "#a855f7"] },
    { id: "bubbles", name: "Bubble Trail", emoji: "🫧", price: 10, colors: ["#bae6fd", "#e0f2fe", "#7dd3fc"] },
    { id: "stars", name: "Star Trail", emoji: "🌟", price: 12, colors: ["#facc15", "#fde68a"] },
    { id: "fire", name: "Fire Trail", emoji: "🔥", price: 15, colors: ["#ef4444", "#f97316", "#facc15"] }
  ];

  const HELMETS = [
    { id: "flame", name: "Turbo Flame", emoji: "🔥", color: "#ef4444", price: 0, desc: "Cool racer visor!" },
    { id: "astro", name: "Astronaut Visor", emoji: "👩‍🚀", color: "#e2e8f0", price: 12, desc: "Ready for Mars & Saturn!" },
    { id: "dino", name: "Dino Crest", emoji: "🐊", color: "#16a34a", price: 22, desc: "Spiky green champion!" },
    { id: "unicorn", name: "Unicorn Horn", emoji: "🦄", color: "#f0abfc", price: 25, desc: "Magical rainbow rider!" },
    { id: "crown", name: "Star Crown", emoji: "👑", color: "#facc15", price: 35, desc: "Royal kindness & math hero!" },
    { id: "robot", name: "Robo Helmet", emoji: "🤖", color: "#94a3b8", price: 30, desc: "Beep boop — super brain!" }
  ];

  // Each upgrade has 3 levels; each level adds +0.5 to its stat (max stat 6)
  const UPGRADES = [
    { id: "engine", name: "Engine", emoji: "⚙️", stat: "speed", desc: "Higher top speed" },
    { id: "tyres", name: "Grippy Tyres", emoji: "🛞", stat: "handling", desc: "Snappier steering" },
    { id: "suspension", name: "Bouncy Springs", emoji: "🌀", stat: "jump", desc: "Bigger jumps" },
    { id: "turbo", name: "Turbo Tank", emoji: "🔥", stat: "boost", desc: "Stronger, longer turbo" }
  ];
  const UPGRADE_COSTS = [8, 16, 28];
  const STAT_LABELS = { speed: "Speed", handling: "Handling", jump: "Jump", boost: "Boost" };

  function getVehicle(id) {
    return VEHICLES.find((v) => v.id === id) || VEHICLES[1];
  }

  // Base stats + upgrade levels for that vehicle
  function effectiveStats(vehicleId, upgradesByVehicle) {
    const v = getVehicle(vehicleId);
    const levels = (upgradesByVehicle && upgradesByVehicle[vehicleId]) || {};
    const out = Object.assign({}, v.stats);
    UPGRADES.forEach((u) => {
      out[u.stat] = Math.min(6, out[u.stat] + 0.5 * (levels[u.id] || 0));
    });
    return out;
  }

  // Turn stats into driving numbers used by the race engine
  function drivingParams(stats) {
    return {
      maxSpeed: 78 + stats.speed * 5,          // 83 … 108
      steerLerp: 6 + stats.handling * 2.5,     // 8.5 … 21
      jumpVel: 250 + stats.jump * 30,          // 280 … 430
      rampVel: 380 + stats.jump * 30,
      turboSpeedBonus: 50 + stats.boost * 6,   // added on top of maxSpeed
      turboTimeMul: 0.8 + stats.boost * 0.1    // 0.9 … 1.4
    };
  }

  window.BRP.Vehicles = {
    VEHICLES,
    PAINTS,
    DECALS,
    TRAILS,
    HELMETS,
    UPGRADES,
    UPGRADE_COSTS,
    STAT_LABELS,
    getVehicle,
    effectiveStats,
    drivingParams
  };
})();
