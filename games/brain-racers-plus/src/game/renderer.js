(function () {
  window.BRP = window.BRP || {};

  const TRACK_THEMES = {
    math: {
      skyTop: "#0ea5e9",
      skyBot: "#bae6fd",
      groundTop: "#4ade80",
      groundBot: "#16a34a",
      roadColor: "#334155",
      curbA: "#facc15",
      curbB: "#ffffff",
      laneDash: "#fde047",
      props: ["🔢", "➕", "🌳", "⭐"]
    },
    english: {
      skyTop: "#06b6d4",
      skyBot: "#cffafe",
      groundTop: "#34d399",
      groundBot: "#059669",
      roadColor: "#334155",
      curbA: "#22d3ee",
      curbB: "#fde047",
      laneDash: "#ffffff",
      props: ["📚", "🐱", "✏️", "🌳"]
    },
    manners: {
      skyTop: "#38bdf8",
      skyBot: "#fef3c7",
      groundTop: "#86efac",
      groundBot: "#22c55e",
      roadColor: "#475569",
      curbA: "#f43f5e",
      curbB: "#ffffff",
      laneDash: "#ffffff",
      props: ["🏡", "🌳", "🚦", "👵"]
    },
    planets: {
      skyTop: "#020617",
      skyBot: "#312e81",
      groundTop: "#1e1b4b",
      groundBot: "#0f172a",
      roadColor: "#1e293b",
      curbA: "#38bdf8",
      curbB: "#c084fc",
      laneDash: "#67e8f9",
      props: ["🪐", "🚀", "🌟", "🛸"]
    },
    nature: {
      skyTop: "#0ea5e9",
      skyBot: "#d9f99d",
      groundTop: "#65a30d",
      groundBot: "#365314",
      roadColor: "#57534e",
      curbA: "#a3e635",
      curbB: "#fef9c3",
      laneDash: "#fef08a",
      props: ["🌴", "🦒", "🌳", "🐘", "🦜", "🌺"]
    },
    science: {
      skyTop: "#6366f1",
      skyBot: "#c7d2fe",
      groundTop: "#5eead4",
      groundBot: "#0f766e",
      roadColor: "#334155",
      curbA: "#22d3ee",
      curbB: "#f0abfc",
      laneDash: "#a5f3fc",
      props: ["🧪", "🧲", "🔬", "💡", "⚗️", "🧬"]
    },
    colours: {
      skyTop: "#f472b6",
      skyBot: "#fde68a",
      groundTop: "#86efac",
      groundBot: "#16a34a",
      roadColor: "#3f3f46",
      curbA: "#ef4444",
      curbB: "#3b82f6",
      laneDash: "#facc15",
      props: ["🎨", "🖍️", "🌈", "🖌️", "🎈", "🌷"]
    },
    phonics: {
      skyTop: "#38bdf8",
      skyBot: "#fef9c3",
      groundTop: "#a3e635",
      groundBot: "#4d7c0f",
      roadColor: "#334155",
      curbA: "#f97316",
      curbB: "#ffffff",
      laneDash: "#fde047",
      props: ["🔤", "🅰️", "📖", "✏️", "🅱️", "🎵"]
    },
    shapes: {
      skyTop: "#818cf8",
      skyBot: "#e0e7ff",
      groundTop: "#5eead4",
      groundBot: "#0d9488",
      roadColor: "#3f3f46",
      curbA: "#facc15",
      curbB: "#3b82f6",
      laneDash: "#ffffff",
      props: ["🔺", "⏰", "🟦", "🟡", "📅", "🔷"]
    },
    mix: {
      skyTop: "#7c3aed",
      skyBot: "#fb923c",
      groundTop: "#34d399",
      groundBot: "#059669",
      roadColor: "#334155",
      curbA: "#f59e0b",
      curbB: "#38bdf8",
      laneDash: "#fef08a",
      props: ["🎈", "🏆", "🌳", "🌈"]
    }
  };

  function projectZ(z, canvasW, canvasH) {
    // z in [0..1] where 0 is horizon (y=215) and 1 is bottom (y=580)
    const horizonY = 215;
    const roadH = canvasH - horizonY;
    // Perspective curve so objects accelerate cleanly toward viewer
    const eased = Math.pow(z, 1.45);
    const y = horizonY + eased * roadH;
    const botW = Math.min(940, canvasW * 0.9);
    const topW = botW * 0.2;
    const roadW = topW + (botW - topW) * eased;
    const scale = 0.22 + eased * 0.95;
    return { y, roadW, centerX: canvasW / 2, scale };
  }

  function laneX(laneFloat, z, canvasW, canvasH) {
    const p = projectZ(z, canvasW, canvasH);
    // Lanes at -0.32, 0, +0.32 of roadW
    return p.centerX + laneFloat * (p.roadW * 0.32);
  }

  function drawWorldBackdrop(ctx, themeKey, timeSec, w, h, scroll) {
    const theme = TRACK_THEMES[themeKey] || TRACK_THEMES.math;
    const horizonY = 215;

    // Sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, theme.skyTop);
    skyGrad.addColorStop(1, theme.skyBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, horizonY);

    if (themeKey === "planets") {
      // Twinkling stars
      ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 42; i++) {
        const sx = (i * 137 + 50) % w;
        const sy = (i * 73 + 18) % (horizonY - 25);
        const r = (i % 3 === 0 ? 2.4 : 1.3) * (0.75 + 0.3 * Math.sin(timeSec * 3 + i));
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Glowing Sun
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.arc(140, 82, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(250, 204, 21, 0.35)";
      ctx.lineWidth = 12;
      ctx.stroke();

      // Ringed Saturn in sky
      const satX = 870 + Math.sin(timeSec * 0.4) * 18;
      ctx.save();
      ctx.translate(satX, 86);
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 48, 12, -0.25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Red Mars
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(620, 62, 16, 0, Math.PI * 2);
      ctx.fill();
    } else {
      if (themeKey === "colours") {
        // Big rainbow arc
        const cols = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#3b82f6", "#a855f7"];
        cols.forEach((c, i) => {
          ctx.strokeStyle = c;
          ctx.lineWidth = 12;
          ctx.beginPath();
          ctx.arc(w * 0.62, horizonY + 30, 200 - i * 12, Math.PI, Math.PI * 2);
          ctx.stroke();
        });
      }
      if (themeKey === "science") {
        // Floating bubbles
        for (let i = 0; i < 14; i++) {
          const bx = (i * 97 + 40) % w;
          const by = horizonY - 20 - ((timeSec * 30 + i * 53) % (horizonY - 30));
          ctx.strokeStyle = "rgba(255,255,255,0.75)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(bx, by, 6 + (i % 4) * 3, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      // Smiling Sun
      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(135, 76, 36, 0, Math.PI * 2);
      ctx.fill();

      // Drifting Clouds
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      for (let c = 0; c < 4; c++) {
        const cx = ((c * 310 + timeSec * 18) % (w + 180)) - 90;
        const cy = 54 + (c % 2) * 38;
        ctx.beginPath();
        ctx.arc(cx, cy, 24, 0, Math.PI * 2);
        ctx.arc(cx + 26, cy - 8, 28, 0, Math.PI * 2);
        ctx.arc(cx + 54, cy, 22, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rolling Hills
      ctx.fillStyle = themeKey === "mix" ? "#10b981" : themeKey === "nature" ? "#4d7c0f" : themeKey === "science" ? "#14b8a6" : "#22c55e";
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      for (let x = 0; x <= w; x += 40) {
        const hill = Math.sin(x * 0.008 + 1.2) * 24 + Math.cos(x * 0.015) * 14;
        ctx.lineTo(x, horizonY - 22 - hill);
      }
      ctx.lineTo(w, horizonY);
      ctx.closePath();
      ctx.fill();
    }

    // Ground plane
    const groundGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    groundGrad.addColorStop(0, theme.groundTop);
    groundGrad.addColorStop(1, theme.groundBot);
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, horizonY, w, h - horizonY);

    // Segmented Road Strips (for fast scrolling motion!)
    const strips = 18;
    for (let i = 0; i < strips; i++) {
      const z0 = i / strips;
      const z1 = (i + 1) / strips;
      const p0 = projectZ(z0, w, h);
      const p1 = projectZ(z1, w, h);

      const stripePhase = (((Math.floor(i - scroll * 14) % 2) + 2) % 2) === 0;

      // Curbs
      const curbW0 = p0.roadW * 0.07;
      const curbW1 = p1.roadW * 0.07;
      ctx.fillStyle = stripePhase ? theme.curbA : theme.curbB;

      // Left curb
      ctx.beginPath();
      ctx.moveTo(p0.centerX - p0.roadW / 2 - curbW0, p0.y);
      ctx.lineTo(p0.centerX - p0.roadW / 2, p0.y);
      ctx.lineTo(p1.centerX - p1.roadW / 2, p1.y);
      ctx.lineTo(p1.centerX - p1.roadW / 2 - curbW1, p1.y);
      ctx.closePath();
      ctx.fill();

      // Right curb
      ctx.beginPath();
      ctx.moveTo(p0.centerX + p0.roadW / 2, p0.y);
      ctx.lineTo(p0.centerX + p0.roadW / 2 + curbW0, p0.y);
      ctx.lineTo(p1.centerX + p1.roadW / 2 + curbW1, p1.y);
      ctx.lineTo(p1.centerX + p1.roadW / 2, p1.y);
      ctx.closePath();
      ctx.fill();

      // Asphalt / Space track
      ctx.fillStyle = stripePhase
        ? theme.roadColor
        : (themeKey === "planets" ? "#26334d" : "#3f4e63");
      ctx.beginPath();
      ctx.moveTo(p0.centerX - p0.roadW / 2, p0.y);
      ctx.lineTo(p0.centerX + p0.roadW / 2, p0.y);
      ctx.lineTo(p1.centerX + p1.roadW / 2, p1.y);
      ctx.lineTo(p1.centerX - p1.roadW / 2, p1.y);
      ctx.closePath();
      ctx.fill();

      // Lane Dividers (between 3 lanes: at -0.16 and +0.16 of roadW)
      if (stripePhase) {
        ctx.fillStyle = theme.laneDash;
        [-0.16, 0.16].forEach((frac) => {
          const lx0 = p0.centerX + p0.roadW * frac;
          const lx1 = p1.centerX + p1.roadW * frac;
          const lw0 = 2.5 * p0.scale;
          const lw1 = 3.5 * p1.scale;
          ctx.beginPath();
          ctx.moveTo(lx0 - lw0, p0.y);
          ctx.lineTo(lx0 + lw0, p0.y);
          ctx.lineTo(lx1 + lw1, p1.y);
          ctx.lineTo(lx1 - lw1, p1.y);
          ctx.closePath();
          ctx.fill();
        });
      }
    }

    // Roadside Scrolling Scenery Props
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    for (let s = 0; s < 6; s++) {
      const z = ((s / 6) + (scroll * 0.9) % 1) % 1;
      if (z < 0.05) continue;
      const p = projectZ(z, w, h);
      const side = s % 2 === 0 ? -1 : 1;
      const propX = p.centerX + side * (p.roadW * 0.68 + 26 * p.scale);
      const icon = theme.props[s % theme.props.length];
      ctx.font = `${Math.round(52 * p.scale)}px sans-serif`;
      ctx.fillText(icon, propX, p.y + 8 * p.scale);
    }
  }

  function drawCar(ctx, options) {
    const {
      x,
      y,
      scale = 1,
      lean = 0,
      jumpOffset = 0,
      spinAngle = 0,
      turbo = false,
      bodyColor = "#3b82f6",
      accentColor = "#facc15",
      flameColor = "#f97316",
      helmetColor = "#ef4444",
      helmetEmoji = "",
      label = "",
      timeSec = 0
    } = options;

    ctx.save();

    // Shadow on the road
    ctx.fillStyle = "rgba(15, 23, 42, 0.42)";
    ctx.beginPath();
    ctx.ellipse(x, y + 6 * scale, 52 * scale, 14 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    const bounce = Math.sin(timeSec * 20) * 1.6 * scale;
    ctx.translate(x, y - jumpOffset * scale + bounce);
    ctx.scale(scale, scale);
    ctx.rotate(lean * 0.16 + spinAngle);

    // Dual Turbo Exhaust Flames
    if (turbo) {
      const fLen = 36 + Math.sin(timeSec * 45) * 12;
      [-22, 22].forEach((fx) => {
        ctx.fillStyle = flameColor;
        ctx.beginPath();
        ctx.moveTo(fx - 9, -6);
        ctx.lineTo(fx + 9, -6);
        ctx.lineTo(fx, fLen);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.moveTo(fx - 4, -6);
        ctx.lineTo(fx + 4, -6);
        ctx.lineTo(fx, fLen * 0.6);
        ctx.closePath();
        ctx.fill();
      });
    }

    // Wide Rear Racing Tires
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.roundRect(-52, -32, 20, 34, 6);
    ctx.roundRect(32, -32, 20, 34, 6);
    ctx.fill();

    // Car Rear Chassis / Body
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(-44, -14);
    ctx.lineTo(-38, -50);
    ctx.lineTo(38, -50);
    ctx.lineTo(44, -14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Racing Stripes & Tail Lights
    ctx.fillStyle = accentColor;
    ctx.fillRect(-10, -48, 20, 32);
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.roundRect(-38, -32, 16, 10, 4);
    ctx.roundRect(22, -32, 16, 10, 4);
    ctx.fill();
    drawDecal(ctx, options.decal, 0, -33, 70, 30, accentColor, options.initial);

    // Rear Spoiler Wing
    ctx.fillStyle = accentColor;
    ctx.fillRect(-44, -68, 88, 9);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-26, -60, 7, 12);
    ctx.fillRect(19, -60, 7, 12);

    // Driver Helmet in Cockpit
    ctx.fillStyle = helmetColor;
    ctx.beginPath();
    ctx.arc(0, -64, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.roundRect(-9, -70, 18, 6, 3);
    ctx.fill();

    if (helmetEmoji) {
      ctx.font = "15px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(helmetEmoji, 0, -86);
    }

    if (label) {
      ctx.font = "bold 13px sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
      ctx.beginPath();
      ctx.roundRect(-42, -108, 84, 20, 8);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillText(label, 0, -98);
    }

    ctx.restore();
  }

  function drawBike(ctx, options) {
    const {
      x,
      y,
      scale = 1,
      lean = 0,
      jumpOffset = 0,
      spinAngle = 0,
      turbo = false,
      bodyColor = "#ef4444",
      accentColor = "#facc15",
      flameColor = "#f97316",
      helmetColor = "#ef4444",
      helmetEmoji = "",
      label = "",
      timeSec = 0
    } = options;

    ctx.save();

    // Shadow on the road (stays on ground when jumping!)
    ctx.fillStyle = "rgba(15, 23, 42, 0.38)";
    ctx.beginPath();
    ctx.ellipse(x, y + 6 * scale, 36 * scale, 11 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bike body position with jump & bounce
    const bounce = Math.sin(timeSec * 18) * 1.8 * scale;
    ctx.translate(x, y - jumpOffset * scale + bounce);
    ctx.scale(scale, scale);
    ctx.rotate(lean * 0.24 + spinAngle);

    // Turbo Exhaust Flames!
    if (turbo) {
      const fLen = 36 + Math.sin(timeSec * 45) * 12;
      ctx.fillStyle = flameColor;
      ctx.beginPath();
      ctx.moveTo(-14, -8);
      ctx.lineTo(0, -14);
      ctx.lineTo(14, -8);
      ctx.lineTo(0, fLen);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.moveTo(-7, -8);
      ctx.lineTo(7, -8);
      ctx.lineTo(0, fLen * 0.62);
      ctx.closePath();
      ctx.fill();
    }

    // Rear Tire (seen from thrilling rear-3/4 chase angle!)
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.roundRect(-14, -30, 28, 34, 11);
    ctx.fill();
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Tire tread highlight
    ctx.fillStyle = "#334155";
    const treadY = -22 + ((timeSec * 60) % 14);
    ctx.fillRect(-8, treadY, 16, 4);

    // Exhaust pipes
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(-23, -24, 8, 18);
    ctx.fillRect(15, -24, 8, 18);

    // Rear Fender / Fairing
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.moveTo(-26, -24);
    ctx.lineTo(-16, -54);
    ctx.lineTo(16, -54);
    ctx.lineTo(26, -24);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Tail Light / Accent Stripe
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.roundRect(-13, -44, 26, 9, 4);
    ctx.fill();
    drawDecal(ctx, options.decal, 0, -32, 36, 14, accentColor, options.initial);

    // Handlebars
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-30, -64);
    ctx.lineTo(30, -64);
    ctx.stroke();

    // Rider Torso (Jacket)
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.roundRect(-18, -82, 36, 32, 12);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Rider Arms holding handlebars
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-16, -74);
    ctx.lineTo(-27, -64);
    ctx.moveTo(16, -74);
    ctx.lineTo(27, -64);
    ctx.stroke();

    // Rider Helmet
    ctx.fillStyle = helmetColor;
    ctx.beginPath();
    ctx.arc(0, -96, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Helmet Stripe / Visor gleam
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.roundRect(-10, -104, 20, 7, 3);
    ctx.fill();

    if (helmetEmoji) {
      ctx.font = "16px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(helmetEmoji, 0, -118);
    }

    // Optional Rider Name tag above rival
    if (label) {
      ctx.font = "bold 13px sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
      ctx.beginPath();
      ctx.roundRect(-42, -134, 84, 20, 8);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillText(label, 0, -124);
    }

    ctx.restore();
  }

  function drawRoadItem(ctx, item, w, h, timeSec) {
    const p = projectZ(item.z, w, h);
    const x = laneX(item.lane, item.z, w, h);
    const s = p.scale;

    ctx.save();
    if (item.type === "star") {
      const bob = Math.sin(timeSec * 6 + item.lane) * 6 * s;
      ctx.font = `${Math.round(44 * s)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText("⭐", x, p.y - 6 * s + bob);
    } else if (item.type === "boost") {
      ctx.translate(x, p.y);
      ctx.scale(s, s * 0.45);
      ctx.fillStyle = Math.floor(timeSec * 10) % 2 === 0 ? "#22d3ee" : "#facc15";
      ctx.beginPath();
      ctx.moveTo(-28, 0);
      ctx.lineTo(0, -34);
      ctx.lineTo(28, 0);
      ctx.lineTo(12, 0);
      ctx.lineTo(0, -16);
      ctx.lineTo(-12, 0);
      ctx.closePath();
      ctx.fill();
    } else if (item.type === "cone") {
      ctx.font = `${Math.round(42 * s)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText("🚧", x, p.y + 4 * s);
    } else if (item.type === "crate") {
      ctx.font = `${Math.round(46 * s)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText("📦", x, p.y + 4 * s);
    } else if (item.type === "barrel") {
      ctx.font = `${Math.round(46 * s)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText("🛢️", x, p.y + 4 * s);
    } else if (item.type === "ramp") {
      ctx.translate(x, p.y);
      ctx.scale(s, s);
      ctx.fillStyle = "#f97316";
      ctx.beginPath();
      ctx.moveTo(-38, 0);
      ctx.lineTo(-26, -24);
      ctx.lineTo(26, -24);
      ctx.lineTo(38, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = "#fef08a";
      ctx.font = "bold 16px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("▲ JUMP ▲", 0, -6);
    } else if (item.type === "gate") {
      // Glowing Learning Archway across entire track!
      const leftEdge = p.centerX - p.roadW * 0.52;
      const rightEdge = p.centerX + p.roadW * 0.52;
      const archH = 115 * s;
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = Math.max(4, 12 * s);
      ctx.beginPath();
      ctx.moveTo(leftEdge, p.y);
      ctx.lineTo(leftEdge, p.y - archH);
      ctx.lineTo(rightEdge, p.y - archH);
      ctx.lineTo(rightEdge, p.y);
      ctx.stroke();

      // Banner
      ctx.fillStyle = "#2563eb";
      ctx.fillRect(leftEdge, p.y - archH - 22 * s, rightEdge - leftEdge, 34 * s);
      ctx.fillStyle = "#ffffff";
      ctx.font = `bold ${Math.max(10, Math.round(22 * s))}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("⚡ BRAIN TURBO GATE ⚡", p.centerX, p.y - archH - 5 * s);
    } else if (item.type === "finish") {
      const leftEdge = p.centerX - p.roadW * 0.52;
      const rightEdge = p.centerX + p.roadW * 0.52;
      const archH = 125 * s;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(4, 10 * s);
      ctx.beginPath();
      ctx.moveTo(leftEdge, p.y);
      ctx.lineTo(leftEdge, p.y - archH);
      ctx.moveTo(rightEdge, p.y);
      ctx.lineTo(rightEdge, p.y - archH);
      ctx.stroke();

      ctx.fillStyle = "#16a34a";
      ctx.fillRect(leftEdge, p.y - archH - 24 * s, rightEdge - leftEdge, 38 * s);
      ctx.fillStyle = "#fde047";
      ctx.font = `bold ${Math.max(11, Math.round(24 * s))}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🏁 FINISH LINE! 🏁", p.centerX, p.y - archH - 5 * s);
    }
    ctx.restore();
  }


  /* ==================== PAINT, DECALS & TRAILS ==================== */
  function drawDecal(ctx, decal, cx, cy, w, h, accent, initial) {
    if (!decal || decal === "none") return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - w / 2, cy - h / 2, w, h);
    ctx.clip();
    if (decal === "flames") {
      ctx.fillStyle = "#f97316";
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + i * (w / 5) - 6, cy + h / 2);
        ctx.quadraticCurveTo(cx + i * (w / 5) - 2, cy - h / 4, cx + i * (w / 5) + 4, cy - h / 2);
        ctx.quadraticCurveTo(cx + i * (w / 5) + 2, cy, cx + i * (w / 5) + 8, cy + h / 2);
        ctx.fill();
      }
      ctx.fillStyle = "#facc15";
      ctx.fillRect(cx - w / 2, cy + h / 2 - 4, w, 4);
    } else if (decal === "stars") {
      ctx.fillStyle = "#fde047";
      ctx.font = `${Math.round(h * 0.7)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("★", cx - w / 4, cy);
      ctx.fillText("★", cx + w / 4, cy);
    } else if (decal === "stripes") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(cx - w * 0.22, cy - h / 2, w * 0.1, h);
      ctx.fillRect(cx + w * 0.12, cy - h / 2, w * 0.1, h);
    } else if (decal === "lightning") {
      ctx.fillStyle = "#fde047";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx + 4, cy - h / 2);
      ctx.lineTo(cx - 8, cy + 2);
      ctx.lineTo(cx, cy + 2);
      ctx.lineTo(cx - 5, cy + h / 2);
      ctx.lineTo(cx + 9, cy - 3);
      ctx.lineTo(cx + 1, cy - 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (decal === "dots") {
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(cx - w / 2 + 8 + (i % 3) * (w / 3), cy - h / 4 + Math.floor(i / 3) * (h / 2), Math.min(5, h / 5), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (decal === "number") {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(cx - h * 0.6, cy - h * 0.45, h * 1.2, h * 0.9, 4);
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.font = `900 ${Math.round(h * 0.7)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText((initial || "1").toUpperCase(), cx, cy + 1);
    }
    ctx.restore();
  }

  function drawTrail(ctx, dots) {
    for (const d of dots) {
      ctx.globalAlpha = Math.max(0, d.life / 0.6);
      if (d.kind === "stars") {
        ctx.fillStyle = d.color;
        ctx.font = `${Math.round(d.size * 2.4)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText("★", d.x, d.y);
      } else if (d.kind === "bubbles") {
        ctx.strokeStyle = d.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.size * (d.kind === "fire" ? 1.3 : 1), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  // Equipped look (vehicle + paint + decal + helmet) → drawing options
  function lookToOptions(look, timeSec) {
    const v = look.vehicle;
    let body = v.body;
    let accent = v.accent;
    if (look.paint && look.paint.body) {
      accent = look.paint.accent || accent;
      if (look.paint.body === "rainbow") body = `hsl(${Math.round((timeSec * 90) % 360)}, 85%, 55%)`;
      else if (look.paint.body === "chrome") body = `hsl(215, 18%, ${Math.round(72 + 12 * Math.sin(timeSec * 4))}%)`;
      else body = look.paint.body;
    }
    return {
      kind: v.kind,
      bodyColor: body,
      accentColor: accent,
      flameColor: v.flame,
      helmetColor: look.helmet ? look.helmet.color : "#ef4444",
      helmetEmoji: look.helmet ? look.helmet.emoji : "",
      decal: look.decal ? look.decal.id : "none",
      initial: look.riderInitial || "R",
      pet: look.pet && look.pet.id !== "none" ? look.pet.emoji : ""
    };
  }

  /* ==================== MORE VEHICLES (rear chase view) ==================== */
  function beginVehicle(ctx, o, shadowW, leanMul) {
    const s = o.scale || 1;
    ctx.save();
    ctx.fillStyle = "rgba(15, 23, 42, 0.4)";
    ctx.beginPath();
    ctx.ellipse(o.x, o.y + 6 * s, shadowW * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    const bounce = Math.sin((o.timeSec || 0) * 19) * 1.7 * s;
    ctx.translate(o.x, o.y - (o.jumpOffset || 0) * s + bounce);
    ctx.scale(s, s);
    ctx.rotate((o.lean || 0) * leanMul + (o.spinAngle || 0));
  }

  function tyre(ctx, x, y, w, h, timeSec) {
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - h, w, h, Math.min(w, h) * 0.35);
    ctx.fill();
    ctx.fillStyle = "#334155";
    const ty = y - h + 4 + (((timeSec || 0) * 60) % Math.max(6, h - 10));
    ctx.fillRect(x - w / 2 + 3, ty, w - 6, 3);
  }

  function flames(ctx, xs, y, color, timeSec, len = 36, width = 9) {
    const fLen = len + Math.sin((timeSec || 0) * 45) * 12;
    xs.forEach((fx) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(fx - width, y);
      ctx.lineTo(fx + width, y);
      ctx.lineTo(fx, y + fLen);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.moveTo(fx - width / 2, y);
      ctx.lineTo(fx + width / 2, y);
      ctx.lineTo(fx, y + fLen * 0.6);
      ctx.closePath();
      ctx.fill();
    });
  }

  function riderHead(ctx, y, o, r = 15) {
    ctx.fillStyle = o.helmetColor || "#ef4444";
    ctx.beginPath();
    ctx.arc(0, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.roundRect(-r * 0.6, y - r * 0.5, r * 1.2, r * 0.42, 3);
    ctx.fill();
    if (o.helmetEmoji) {
      ctx.font = "15px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(o.helmetEmoji, 0, y - r - 9);
    }
  }

  function torso(ctx, y, w, h, o) {
    ctx.fillStyle = o.bodyColor;
    ctx.beginPath();
    ctx.roundRect(-w / 2, y, w, h, 11);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function nameTag(ctx, label, y) {
    if (!label) return;
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
    ctx.beginPath();
    ctx.roundRect(-42, y - 10, 84, 20, 8);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(label, 0, y + 4);
  }

  function drawBicycle(ctx, o) {
    beginVehicle(ctx, o, 26, 0.28);
    if (o.turbo) flames(ctx, [0], -6, o.flameColor, o.timeSec, 26, 7);
    tyre(ctx, 0, 4, 9, 36, o.timeSec);
    ctx.strokeStyle = o.accentColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.lineTo(0, -52);
    ctx.stroke();
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.roundRect(-10, -56, 20, 7, 3);
    ctx.fill();
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-26, -68);
    ctx.lineTo(26, -68);
    ctx.stroke();
    torso(ctx, -86, 30, 32, o);
    drawDecal(ctx, o.decal, 0, -70, 26, 14, o.accentColor, o.initial);
    riderHead(ctx, -98, o, 15);
    nameTag(ctx, o.label, -132);
    ctx.restore();
  }

  function drawScooter(ctx, o) {
    beginVehicle(ctx, o, 30, 0.24);
    if (o.turbo) flames(ctx, [-10], -8, o.flameColor, o.timeSec, 30, 7);
    tyre(ctx, 0, 4, 18, 26, o.timeSec);
    ctx.fillStyle = o.bodyColor;
    ctx.beginPath();
    ctx.moveTo(-28, -12);
    ctx.quadraticCurveTo(-32, -46, 0, -50);
    ctx.quadraticCurveTo(32, -46, 28, -12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.roundRect(-8, -24, 16, 8, 3);
    ctx.fill();
    drawDecal(ctx, o.decal, 0, -36, 40, 16, o.accentColor, o.initial);
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-28, -66);
    ctx.lineTo(28, -66);
    ctx.stroke();
    torso(ctx, -84, 32, 32, Object.assign({}, o, { bodyColor: o.accentColor === "#ffffff" ? "#334155" : o.accentColor }));
    riderHead(ctx, -96, o, 16);
    nameTag(ctx, o.label, -130);
    ctx.restore();
  }

  function drawKart(ctx, o) {
    beginVehicle(ctx, o, 56, 0.12);
    if (o.turbo) flames(ctx, [-12, 12], -6, o.flameColor, o.timeSec, 30, 7);
    tyre(ctx, -44, 2, 22, 26, o.timeSec);
    tyre(ctx, 44, 2, 22, 26, o.timeSec);
    ctx.fillStyle = o.bodyColor;
    ctx.beginPath();
    ctx.roundRect(-38, -26, 76, 20, 8);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-40, -10, 80, 6); // bumper
    drawDecal(ctx, o.decal, 0, -16, 60, 16, o.accentColor, o.initial);
    ctx.fillStyle = o.accentColor;
    ctx.beginPath();
    ctx.roundRect(-16, -50, 32, 26, 8); // seat back
    ctx.fill();
    riderHead(ctx, -60, o, 15);
    nameTag(ctx, o.label, -96);
    ctx.restore();
  }

  function drawQuad(ctx, o) {
    beginVehicle(ctx, o, 54, 0.16);
    if (o.turbo) flames(ctx, [-14, 14], -8, o.flameColor, o.timeSec, 32, 8);
    tyre(ctx, -40, 4, 26, 36, o.timeSec);
    tyre(ctx, 40, 4, 26, 36, o.timeSec);
    ctx.fillStyle = o.bodyColor;
    ctx.beginPath();
    ctx.moveTo(-46, -30);
    ctx.lineTo(-30, -52);
    ctx.lineTo(30, -52);
    ctx.lineTo(46, -30);
    ctx.lineTo(30, -16);
    ctx.lineTo(-30, -16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = o.accentColor;
    ctx.fillRect(-46, -36, 92, 5); // rack
    drawDecal(ctx, o.decal, 0, -26, 50, 16, o.accentColor, o.initial);
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-30, -70);
    ctx.lineTo(30, -70);
    ctx.stroke();
    torso(ctx, -88, 34, 34, o);
    riderHead(ctx, -100, o, 16);
    nameTag(ctx, o.label, -134);
    ctx.restore();
  }

  function drawTruck(ctx, o) {
    beginVehicle(ctx, o, 66, 0.1);
    if (o.turbo) flames(ctx, [-20, 20], -30, o.flameColor, o.timeSec, 38, 9);
    tyre(ctx, -50, 6, 34, 52, o.timeSec);
    tyre(ctx, 50, 6, 34, 52, o.timeSec);
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 5;
    ctx.beginPath(); // suspension
    ctx.moveTo(-40, -26);
    ctx.lineTo(-20, -42);
    ctx.moveTo(40, -26);
    ctx.lineTo(20, -42);
    ctx.stroke();
    ctx.fillStyle = o.bodyColor;
    ctx.beginPath();
    ctx.roundRect(-52, -78, 104, 40, 10);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.roundRect(-46, -58, 14, 9, 3);
    ctx.roundRect(32, -58, 14, 9, 3);
    ctx.fill();
    drawDecal(ctx, o.decal, 0, -56, 56, 26, o.accentColor, o.initial);
    ctx.fillStyle = o.bodyColor;
    ctx.beginPath();
    ctx.roundRect(-34, -112, 68, 36, 10); // cab
    ctx.fill();
    ctx.fillStyle = "#bae6fd";
    ctx.beginPath();
    ctx.roundRect(-26, -106, 52, 24, 6);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.rect(-26, -106, 52, 24);
    ctx.clip();
    riderHead(ctx, -88, Object.assign({}, o, { helmetEmoji: "" }), 13);
    ctx.restore();
    if (o.helmetEmoji) {
      ctx.font = "15px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(o.helmetEmoji, 0, -118);
    }
    ctx.fillStyle = o.accentColor;
    ctx.fillRect(-40, -116, 80, 6); // light bar
    nameTag(ctx, o.label, -138);
    ctx.restore();
  }

  function drawTractor(ctx, o) {
    beginVehicle(ctx, o, 60, 0.08);
    tyre(ctx, -46, 6, 30, 58, o.timeSec);
    tyre(ctx, 46, 6, 30, 58, o.timeSec);
    ctx.fillStyle = o.bodyColor;
    ctx.beginPath();
    ctx.roundRect(-32, -48, 64, 36, 8);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    drawDecal(ctx, o.decal, 0, -30, 50, 24, o.accentColor, o.initial);
    // Cab frame & roof
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-28, -48);
    ctx.lineTo(-28, -104);
    ctx.moveTo(28, -48);
    ctx.lineTo(28, -104);
    ctx.stroke();
    ctx.fillStyle = o.accentColor;
    ctx.beginPath();
    ctx.roundRect(-38, -112, 76, 10, 4);
    ctx.fill();
    torso(ctx, -82, 28, 30, Object.assign({}, o, { bodyColor: "#2563eb" }));
    riderHead(ctx, -90, Object.assign({}, o, { helmetEmoji: "" }), 13);
    // Exhaust stack with puffs
    ctx.fillStyle = "#475569";
    ctx.fillRect(18, -128, 7, 30);
    const puff = ((o.timeSec || 0) * 2) % 1;
    ctx.fillStyle = `rgba(226,232,240,${1 - puff})`;
    ctx.beginPath();
    ctx.arc(22 + puff * 10, -134 - puff * 20, 6 + puff * 8, 0, Math.PI * 2);
    ctx.fill();
    if (o.turbo) flames(ctx, [21], -128, o.flameColor, o.timeSec, -26, 6);
    if (o.helmetEmoji) {
      ctx.font = "15px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(o.helmetEmoji, 0, -118);
    }
    nameTag(ctx, o.label, -150);
    ctx.restore();
  }

  function drawRocketCar(ctx, o) {
    beginVehicle(ctx, o, 54, 0.14);
    // Rocket always burns a little — a lot more in turbo
    flames(ctx, [0], -54, o.flameColor, o.timeSec, o.turbo ? 70 : 26, o.turbo ? 16 : 9);
    tyre(ctx, -44, 2, 20, 32, o.timeSec);
    tyre(ctx, 44, 2, 20, 32, o.timeSec);
    ctx.fillStyle = o.bodyColor;
    ctx.beginPath();
    ctx.moveTo(-40, -12);
    ctx.lineTo(-34, -44);
    ctx.lineTo(34, -44);
    ctx.lineTo(40, -12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    drawDecal(ctx, o.decal, 0, -28, 62, 26, o.accentColor, o.initial);
    // Rocket tube
    ctx.fillStyle = o.accentColor;
    ctx.beginPath();
    ctx.roundRect(-14, -96, 28, 50, 12);
    ctx.fill();
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.moveTo(-14, -60);
    ctx.lineTo(-26, -46);
    ctx.lineTo(-14, -48);
    ctx.moveTo(14, -60);
    ctx.lineTo(26, -46);
    ctx.lineTo(14, -48);
    ctx.fill();
    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(0, -54, 9, 0, Math.PI * 2);
    ctx.fill();
    // Driver peeks out beside the rocket
    ctx.save();
    ctx.translate(-26, 0);
    riderHead(ctx, -56, Object.assign({}, o, { helmetEmoji: "" }), 12);
    ctx.restore();
    if (o.helmetEmoji) {
      ctx.font = "15px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(o.helmetEmoji, -26, -76);
    }
    nameTag(ctx, o.label, -116);
    ctx.restore();
  }

  function drawHoverboard(ctx, o) {
    const float = 10 + Math.sin((o.timeSec || 0) * 5) * 4;
    beginVehicle(ctx, Object.assign({}, o, { jumpOffset: (o.jumpOffset || 0) + float }), 40, 0.3);
    // Glow underneath
    ctx.fillStyle = o.turbo ? "rgba(56,189,248,0.7)" : "rgba(192,132,252,0.55)";
    ctx.beginPath();
    ctx.ellipse(0, 8, 44, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    if (o.turbo) flames(ctx, [-20, 20], 0, o.flameColor, o.timeSec, 26, 6);
    ctx.fillStyle = o.bodyColor;
    ctx.beginPath();
    ctx.roundRect(-46, -6, 92, 12, 6);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    drawDecal(ctx, o.decal, 0, 0, 70, 10, o.accentColor, o.initial);
    // Legs & rider standing
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-12, -6);
    ctx.lineTo(-8, -36);
    ctx.moveTo(12, -6);
    ctx.lineTo(8, -36);
    ctx.stroke();
    torso(ctx, -70, 32, 36, Object.assign({}, o, { bodyColor: o.accentColor }));
    ctx.strokeStyle = o.accentColor;
    ctx.lineWidth = 7;
    ctx.beginPath(); // arms out for balance
    ctx.moveTo(-16, -62);
    ctx.lineTo(-38, -52 + Math.sin((o.timeSec || 0) * 6) * 4);
    ctx.moveTo(16, -62);
    ctx.lineTo(38, -52 - Math.sin((o.timeSec || 0) * 6) * 4);
    ctx.stroke();
    riderHead(ctx, -84, o, 16);
    nameTag(ctx, o.label, -118);
    ctx.restore();
  }

  const DRAWERS = {
    car: drawCar,
    bike: drawBike,
    bicycle: drawBicycle,
    scooter: drawScooter,
    kart: drawKart,
    quad: drawQuad,
    truck: drawTruck,
    tractor: drawTractor,
    rocketcar: drawRocketCar,
    hover: drawHoverboard
  };

  function drawVehicle(ctx, options) {
    (DRAWERS[options.kind] || drawBike)(ctx, options);
    if (options.pet) drawPet(ctx, options);
  }

  // Ride-along pet: perched beside the rider, bouncing happily (and leaping during turbo)
  function drawPet(ctx, o) {
    const s = o.scale || 1;
    const t = o.timeSec || 0;
    const hop = Math.abs(Math.sin(t * (o.turbo ? 9 : 5))) * (o.turbo ? 16 : 8);
    ctx.save();
    ctx.translate(o.x + 46 * s, o.y - ((o.jumpOffset || 0) + 72 + hop) * s);
    ctx.rotate(Math.sin(t * 4) * 0.15);
    ctx.font = `${Math.round(34 * s)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(o.pet, 0, 0);
    ctx.restore();
  }

  // Small garage preview of a look on any canvas
  function drawPreview(canvas, look, timeSec = 0) {
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, "#e0f2fe");
    grad.addColorStop(1, "#cbd5e1");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#64748b";
    ctx.fillRect(0, canvas.height * 0.78, canvas.width, canvas.height * 0.22);
    const scale = canvas.height / (look.vehicle.kind === "truck" || look.vehicle.kind === "tractor" ? 175 : 150);
    drawVehicle(ctx, Object.assign(lookToOptions(look, timeSec), {
      x: canvas.width / 2,
      y: canvas.height * 0.86,
      scale,
      timeSec,
      turbo: false
    }));
  }

  window.BRP.Renderer = {
    projectZ,
    laneX,
    drawWorldBackdrop,
    drawVehicle,
    drawRoadItem,
    drawTrail,
    drawPreview,
    lookToOptions,
    TRACK_THEMES
  };
})();
