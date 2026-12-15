(function () {
  window.BRP = window.BRP || {};

  const DIST_PER_SPEED = 0.21; // track units per second per km/h-ish speed unit

  class RaceEngine {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.cb = callbacks; // { onChallenge(gateIndex), onFinish(result), onHudUpdate(hud) }

      this.rafId = null;
      this.timers = [];
      this.running = false;
      this.paused = false;
      this.inChallenge = false;
      this.inCountdown = false;

      this.gateDistances = [170, 340, 510, 680, 850];
      this.finishDistance = 1000;
      this.items = [];
      this.particles = [];
      this.popups = [];
      this.trailDots = [];
      this.rivals = [];
    }

    /* ---------- timers that are always cancelled by stop() (fixes leftover countdown timers) ---------- */
    _later(fn, ms) {
      const id = setTimeout(() => {
        this.timers = this.timers.filter((t) => t !== id);
        fn();
      }, ms);
      this.timers.push(id);
      return id;
    }

    _clearTimers() {
      this.timers.forEach((t) => clearTimeout(t));
      this.timers = [];
    }

    /* ---------- single animation loop guard (fixes the double-loop / double-speed bug) ---------- */
    _startLoop() {
      if (this.rafId !== null) return;
      this.lastTs = performance.now();
      this.rafId = requestAnimationFrame((t) => this._loop(t));
    }

    _stopLoop() {
      if (this.rafId !== null) cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    _loop(ts) {
      this.rafId = null;
      if (!this.running || this.paused || this.inChallenge) return;
      const dt = Math.min(0.05, Math.max(0, (ts - this.lastTs) / 1000));
      this.lastTs = ts;
      this._update(dt);
      this._drawFrame();
      if (this.running && !this.paused && !this.inChallenge) {
        this.rafId = requestAnimationFrame((t) => this._loop(t));
      }
    }

    /**
     * look = { vehicle, stats, params, helmet, paint, decal, trail, riderInitial }
     */
    start(track, deckSize, look, difficulty) {
      this.stop();
      this.track = track;
      this.look = look;
      this.params = look.params;
      this.perk = look.vehicle.perk || null;
      this.difficulty = difficulty;
      this.gateCount = deckSize;

      this.gateIdx = 0;
      this.distance = 0;
      this.speed = 0;
      this.turboTimer = 0;
      this.bumpTimer = 0;
      this.crashTimer = 0;
      this.shakeTimer = 0;
      this.flashTimer = 0;
      this.spinAngle = 0;
      this.playerLane = 0;
      this.laneFloat = 0;
      this.lean = 0;
      this.jumpHeight = 0;
      this.jumpVel = 0;
      this.raceStars = 0;
      this.scroll = 0;
      this.timeSec = 0;
      this.trailTimer = 0;
      this.inChallenge = false;
      this.paused = false;

      this.items = [];
      this.gateDistances.slice(0, deckSize).forEach((gd, i) => {
        this.items.push({ type: "gate", lane: 0, dist: gd, gateIndex: i, hit: false });
      });
      this.items.push({ type: "finish", lane: 0, dist: this.finishDistance, hit: false });

      for (let d = 55; d < this.finishDistance - 35; d += 30) {
        if (this.gateDistances.some((gd) => Math.abs(gd - d) < 26)) continue;
        const lane = [-1, 0, 1][Math.floor(Math.random() * 3)];
        const roll = Math.random();
        const type = roll < 0.48 ? "star" : roll < 0.62 ? "boost" : roll < 0.74 ? "ramp" : roll < 0.84 ? "crate" : roll < 0.93 ? "barrel" : "cone";
        this.items.push({ type, lane, dist: d, hit: false });
      }

      // Rivals scale partly with your vehicle, so upgrades help but 1st place still needs good answers
      const playerMax = this.params.maxSpeed;
      const base = 93 + 0.7 * (playerMax - 93) + (difficulty === "starter" ? -5 : difficulty === "brainiac" ? 4 : 0);
      this.rivals = [
        { name: "Speedy Mia", kind: "car", lane: -1, dist: 32, baseSpeed: base * 0.97, body: "#ec4899", accent: "#fbcfe8", helmet: "#db2777", bumpCooldown: 0 },
        { name: "Robo-Rex", kind: "bike", lane: 1, dist: 54, baseSpeed: base * 1.08, body: "#8b5cf6", accent: "#ddd6fe", helmet: "#4f46e5", bumpCooldown: 0 }
      ];

      this.particles = [];
      this.popups = [];
      this.trailDots = [];
      this.running = true;
      this._runCountdown();
    }

    _runCountdown() {
      const overlay = document.getElementById("countdown-overlay");
      const textEl = document.getElementById("countdown-text");
      const Voice = window.BRP.Voice;
      this.inCountdown = true;
      this._drawFrame();
      overlay.classList.remove("hidden");
      const steps = ["3", "2", "1", "GO!"];
      let idx = 0;
      const tick = () => {
        if (!this.running) return;
        const val = steps[idx];
        textEl.textContent = val;
        if (val === "GO!") {
          Voice.sfxBeep(true);
          Voice.speak("Go! Let's race!", { showSub: true });
          this._later(() => {
            if (!this.running) return;
            overlay.classList.add("hidden");
            this.inCountdown = false;
            this.paused = false;
            this.speed = 64;
            Voice.startMusic();
            this._startLoop();
          }, 520);
        } else {
          Voice.sfxBeep(false);
          idx++;
          this._later(tick, 700);
        }
      };
      tick();
    }

    stop() {
      this.running = false;
      this.inCountdown = false;
      this._clearTimers();
      this._stopLoop();
      window.BRP.Voice.stopMusic();
      const overlay = document.getElementById("countdown-overlay");
      if (overlay) overlay.classList.add("hidden");
      const banner = document.getElementById("turbo-banner");
      if (banner) banner.classList.add("hidden");
    }

    canPause() {
      return this.running && !this.inCountdown && !this.inChallenge;
    }

    setPaused(flag) {
      if (!this.canPause() && flag) return false;
      if (this.inCountdown || this.inChallenge) return false;
      this.paused = flag;
      if (flag) {
        this._stopLoop();
        window.BRP.Voice.stopMusic();
      } else if (this.running) {
        window.BRP.Voice.startMusic();
        this._startLoop();
      }
      return true;
    }

    _controllable() {
      return this.running && !this.paused && !this.inChallenge && !this.inCountdown;
    }

    steer(delta) {
      if (!this._controllable()) return;
      this.playerLane = Math.max(-1, Math.min(1, this.playerLane + delta));
    }

    jump() {
      if (!this._controllable()) return;
      if (this.jumpHeight <= 1) {
        this.jumpVel = this.params.jumpVel;
        window.BRP.Voice.sfxJump();
      }
    }

    // Called by the app when the gate closes. turboSec depends on misses (5★/4.2s, 3★/2.5s, 1★/1.2s)
    resumeFromChallenge(turboSec, bonusStars) {
      this.inChallenge = false;
      this.raceStars += bonusStars;
      this.activateTurbo(turboSec);
      window.BRP.Voice.startMusic();
      this._startLoop();
    }

    activateTurbo(seconds) {
      this.turboTimer = Math.max(this.turboTimer, seconds * this.params.turboTimeMul);
      window.BRP.Voice.sfxTurbo();
      const banner = document.getElementById("turbo-banner");
      if (banner) banner.classList.remove("hidden");
    }

    _spawnSparkles(x, y, color, count = 12, size = 7) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 80 + Math.random() * 230;
        this.particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 90, color, size, life: 0.7 });
      }
    }

    _spawnPopup(x, y, text, color = "#fde047") {
      this.popups.push({ x, y, text, color, life: 1.0 });
    }

    _update(dt) {
      const Voice = window.BRP.Voice;
      const R = window.BRP.Renderer;
      const w = this.canvas.width;
      const h = this.canvas.height;
      this.timeSec += dt;

      // Speed physics (top speed comes from the vehicle's Speed stat)
      let targetSpeed = this.params.maxSpeed;
      if (this.turboTimer > 0) {
        this.turboTimer -= dt;
        targetSpeed = this.params.maxSpeed + this.params.turboSpeedBonus;
        if (this.turboTimer <= 0) {
          const banner = document.getElementById("turbo-banner");
          if (banner) banner.classList.add("hidden");
        }
      } else if (this.crashTimer > 0) {
        this.crashTimer -= dt;
        targetSpeed = 32;
        this.spinAngle += dt * 16;
        if (this.crashTimer <= 0) this.spinAngle = 0;
      } else if (this.bumpTimer > 0) {
        this.bumpTimer -= dt;
        targetSpeed = 52;
      }
      if (this.shakeTimer > 0) this.shakeTimer -= dt;
      if (this.flashTimer > 0) this.flashTimer -= dt;

      this.speed += (targetSpeed - this.speed) * Math.min(1, dt * 4.8);
      const distStep = this.speed * DIST_PER_SPEED * dt;
      this.distance += distStep;
      this.scroll += distStep * 0.045;

      // Steering snap comes from the Handling stat
      const diff = this.playerLane - this.laneFloat;
      this.laneFloat += diff * Math.min(1, dt * this.params.steerLerp);
      this.lean = Math.max(-1, Math.min(1, diff * 1.9));

      // Jump physics
      if (this.jumpHeight > 0 || this.jumpVel > 0) {
        this.jumpHeight += this.jumpVel * dt;
        this.jumpVel -= 820 * dt;
        if (this.jumpHeight <= 0) {
          this.jumpHeight = 0;
          this.jumpVel = 0;
        }
      }

      const playerDist = this.distance + 8;
      const px = R.laneX(this.laneFloat, 0.85, w, h);

      // Trail particles behind the vehicle
      if (this.look.trail && this.look.trail.colors) {
        this.trailTimer -= dt;
        if (this.trailTimer <= 0) {
          this.trailTimer = 0.03;
          const colors = this.look.trail.colors;
          const p = R.projectZ(0.85, w, h);
          this.trailDots.push({
            x: px + (Math.random() - 0.5) * 30,
            y: p.y - this.jumpHeight * p.scale - 4,
            vy: 120 + Math.random() * 80,
            color: colors[Math.floor(Math.random() * colors.length)],
            kind: this.look.trail.id,
            life: 0.6,
            size: 5 + Math.random() * 5
          });
        }
      }

      // Rivals: lane changes are time-based now (same on 60 Hz and 120 Hz screens)
      this.rivals.forEach((r) => {
        if (r.bumpCooldown > 0) r.bumpCooldown -= dt;
        r.dist += r.baseSpeed * DIST_PER_SPEED * dt;
        if (Math.random() < 0.9 * dt) r.lane = [-1, 0, 1][Math.floor(Math.random() * 3)];
        if (r.bumpCooldown <= 0 && this.jumpHeight < 24 && Math.abs(r.dist - playerDist) < 4.5 && Math.abs(r.lane - this.laneFloat) < 0.48) {
          r.bumpCooldown = 1.6;
          this._spawnSparkles(px, 430, "#fb923c", 14, 8);
          this.shakeTimer = 0.28;
          if (this.turboTimer > 0 || this.perk === "smash") {
            Voice.sfxSmash();
            this._spawnPopup(px, 340, "⚡ ZOOM BUMP!", "#38bdf8");
            r.lane = r.lane <= 0 ? 1 : -1;
          } else {
            this.bumpTimer = 0.65;
            Voice.sfxBump();
            this._spawnPopup(px, 340, "💥 BUMP!", "#fb923c");
            this.playerLane = Math.max(-1, Math.min(1, this.playerLane + (this.playerLane <= 0 ? 1 : -1)));
          }
        }
      });

      for (const item of this.items) {
        if (item.hit) continue;

        if (item.type === "gate" && playerDist >= item.dist) {
          item.hit = true;
          this.inChallenge = true;
          Voice.stopMusic();
          this.cb.onHudUpdate(this._hud());
          this.cb.onChallenge(item.gateIndex);
          return;
        }

        if (item.type === "finish" && playerDist >= item.dist) {
          item.hit = true;
          const rank = this._computePosition();
          this.running = false;
          Voice.stopMusic();
          Voice.sfxWin();
          this.cb.onFinish({ track: this.track, raceStars: this.raceStars, rank });
          return;
        }

        if (Math.abs(item.dist - playerDist) < 5.5 && Math.abs(item.lane - this.laneFloat) < 0.55) {
          if (item.type === "star") {
            item.hit = true;
            this.raceStars += 1;
            Voice.sfxStar();
            this._spawnSparkles(px, 440, "#facc15", 10);
          } else if (item.type === "boost") {
            item.hit = true;
            this.activateTurbo(2.0);
            this._spawnSparkles(px, 460, "#38bdf8", 16);
            this._spawnPopup(px, 340, "⚡ NITRO BOOST!", "#38bdf8");
          } else if (item.type === "ramp") {
            item.hit = true;
            this.jumpVel = this.params.rampVel;
            this.raceStars += 2;
            Voice.sfxRamp();
            this._spawnSparkles(px, 450, "#f97316", 16);
            this._spawnPopup(px, 320, "🚀 MEGA JUMP! +2⭐", "#fde047");
          } else if (item.type === "cone" || item.type === "crate" || item.type === "barrel") {
            if (this.jumpHeight >= 26) continue; // cleared in mid-air
            item.hit = true;
            if (this.perk === "float") {
              this.raceStars += 1;
              Voice.sfxStar();
              this._spawnSparkles(px, 440, "#c084fc", 12);
              this._spawnPopup(px, 330, "🛹 FLOAT OVER! +1⭐", "#f0abfc");
            } else if (this.turboTimer > 0 || this.perk === "smash") {
              this.raceStars += 2;
              Voice.sfxSmash();
              this.shakeTimer = 0.22;
              this._spawnSparkles(px, 440, "#f59e0b", 20, 9);
              this._spawnPopup(px, 330, "🔥 SMASH! +2⭐", "#fde047");
            } else {
              this.crashTimer = 0.72;
              this.shakeTimer = 0.45;
              this.flashTimer = 0.24;
              this.jumpVel = 195;
              Voice.sfxCrash();
              this._spawnSparkles(px, 440, "#ef4444", 22, 10);
              this._spawnSparkles(px, 430, "#facc15", 14, 7);
              this._spawnPopup(px, 320, "💥 CRASH! Jump next time!", "#ef4444");
            }
          }
        }
      }

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 360 * dt;
        pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.trailDots.length - 1; i >= 0; i--) {
        const td = this.trailDots[i];
        td.y += td.vy * dt;
        td.life -= dt;
        if (td.life <= 0) this.trailDots.splice(i, 1);
      }
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.y -= 55 * dt;
        pop.life -= dt;
        if (pop.life <= 0) this.popups.splice(i, 1);
      }

      this.cb.onHudUpdate(this._hud());
    }

    _hud() {
      return {
        progressPct: Math.min(100, Math.max(0, (this.distance / this.finishDistance) * 100)),
        stars: this.raceStars,
        speed: Math.round(this.speed),
        position: this._computePosition()
      };
    }

    _computePosition() {
      let rank = 1;
      for (const r of this.rivals) if (r.dist > this.distance + 8) rank++;
      return rank;
    }

    _drawFrame() {
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      const R = window.BRP.Renderer;

      ctx.clearRect(0, 0, w, h);
      ctx.save();
      if (this.shakeTimer > 0) {
        const mag = Math.min(14, this.shakeTimer * 32);
        ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
      }
      R.drawWorldBackdrop(ctx, this.track, this.timeSec, w, h, this.scroll);

      const viewRange = 90;
      const playerDist = this.distance + 8;
      const drawables = [];
      for (const item of this.items) {
        if (item.hit) continue;
        const rel = item.dist - playerDist;
        if (rel > -4 && rel < viewRange) {
          drawables.push({ kind: "item", z: Math.max(0.02, Math.min(0.96, 0.85 * (1 - rel / viewRange))), item });
        }
      }
      for (const r of this.rivals) {
        const rel = r.dist - playerDist;
        if (rel > -5 && rel < viewRange) {
          drawables.push({ kind: "rival", z: Math.max(0.03, Math.min(0.95, 0.85 * (1 - rel / viewRange))), rival: r });
        }
      }
      drawables.push({ kind: "player", z: 0.85 });
      drawables.sort((a, b) => a.z - b.z);

      // Trail dots sit on the road behind the player
      R.drawTrail(ctx, this.trailDots);

      for (const d of drawables) {
        if (d.kind === "item") {
          d.item.z = d.z;
          R.drawRoadItem(ctx, d.item, w, h, this.timeSec);
        } else if (d.kind === "rival") {
          const p = R.projectZ(d.z, w, h);
          R.drawVehicle(ctx, {
            kind: d.rival.kind,
            x: R.laneX(d.rival.lane, d.z, w, h),
            y: p.y,
            scale: p.scale * 0.92,
            bodyColor: d.rival.body,
            accentColor: d.rival.accent,
            helmetColor: d.rival.helmet,
            label: d.rival.name,
            turbo: true,
            flameColor: "#38bdf8",
            timeSec: this.timeSec
          });
        } else {
          const p = R.projectZ(0.85, w, h);
          R.drawVehicle(ctx, Object.assign(R.lookToOptions(this.look, this.timeSec), {
            x: R.laneX(this.laneFloat, 0.85, w, h),
            y: p.y,
            scale: p.scale * 1.05,
            lean: this.lean,
            jumpOffset: this.jumpHeight,
            spinAngle: this.spinAngle,
            turbo: this.turboTimer > 0,
            timeSec: this.timeSec
          }));
        }
      }

      if (this.turboTimer > 0) {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
        ctx.lineWidth = 3;
        for (let i = 0; i < 8; i++) {
          const sx = (i * 155 + ((this.timeSec * 300) % 155)) % w;
          const sy = 240 + ((i * 97) % 300);
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + (sx < w / 2 ? -55 : 55), sy + 45);
          ctx.stroke();
        }
      }

      for (const pt of this.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / 0.7);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size || 7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      for (const pop of this.popups) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, pop.life * 1.4);
        ctx.font = "900 30px sans-serif";
        ctx.textAlign = "center";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 6;
        ctx.strokeText(pop.text, pop.x, pop.y);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      }

      if (this.flashTimer > 0) {
        ctx.fillStyle = `rgba(239, 68, 68, ${Math.min(0.35, this.flashTimer)})`;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.restore();
    }
  }

  window.BRP.RaceEngine = RaceEngine;
})();
