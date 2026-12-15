(function () {
  window.BRP = window.BRP || {};

  const NOVELTY_VOICE_BLOCKLIST = [
    "albert", "bad news", "bahh", "bells", "boing", "bubbles", "cellos",
    "deranged", "eddy", "flo", "fred", "good news", "grandma", "grandpa",
    "hysterical", "jester", "junior", "organ", "ralph", "reed", "rocko",
    "sandy", "shelley", "superstar", "trinoids", "whisper", "wobble", "zarvox"
  ];

  const PREFERRED_VOICES = [
    "samantha", "ava", "allison", "nicky", "siri", "google us english",
    "google uk english female", "karen", "moira", "daniel", "rishi",
    "tessa", "natural", "enhanced", "premium", "serena", "kate"
  ];

  const PERSONAS = {
    zoom: {
      id: "zoom",
      name: "Captain Zoom",
      avatar: "🦸‍♂️",
      pitchDelta: 0.04,
      rateDelta: 0.03,
      intro: "Vroom vroom! Pick a game and let's zoom into learning!",
      cheers: [
        "Super turbo awesome! You nailed it!",
        "Boom! Rocket brain power activated!",
        "Zoom zoom! That was lightning fast and super smart!",
        "High five, champion! Full speed ahead!"
      ]
    },
    owl: {
      id: "owl",
      name: "Prof. Owl",
      avatar: "🦉",
      pitchDelta: -0.02,
      rateDelta: -0.04,
      intro: "Hoo-hoo! Welcome, young explorer! Let's race and discover new wonders!",
      cheers: [
        "Hoo-hoo! Brilliant thinking, my wise friend!",
        "Magnificent answer! Your brain shines like a star!",
        "Splendid job! Onward to the finish line!",
        "Remarkable! Every great explorer learns just like you!"
      ]
    },
    sunny: {
      id: "sunny",
      name: "Sunny",
      avatar: "🌟",
      pitchDelta: 0.08,
      rateDelta: 0.0,
      intro: "Yay! Hi super rider! Ready for a fun, happy, turbo adventure?",
      cheers: [
        "Yay! You did it! Big gold star for you!",
        "Woo-hoo! That was so smart and kind!",
        "Sparkle power! Keep shining, superstar!",
        "Amazing job! Look at you zooming ahead!"
      ]
    }
  };

  class VoiceAndSoundEngine {
    constructor() {
      this.ctx = null;
      this.voices = [];
      this.selectedVoiceName = null;
      this.personaId = "zoom";
      this.baseRate = 0.94;
      this.basePitch = 1.08;
      this.voiceEnabled = true;
      this.sfxEnabled = true;
      this.musicEnabled = true;
      this.musicTimer = null;
      this.musicStep = 0;
      this.isSpeaking = false;
      this.subtitleTimer = null;
      this.seqTimer = null;
      this.seqToken = 0;
      this.activeRecognition = null;

      this._initSpeech();
    }

    _initSpeech() {
      if (!("speechSynthesis" in window)) return;
      const load = () => {
        const all = window.speechSynthesis.getVoices() || [];
        const english = all.filter((v) => v.lang && v.lang.toLowerCase().startsWith("en"));
        const filtered = english.filter((v) => {
          const lower = v.name.toLowerCase();
          return !NOVELTY_VOICE_BLOCKLIST.some((bad) => lower.includes(bad));
        });
        const pool = filtered.length ? filtered : (english.length ? english : all);

        pool.sort((a, b) => this._scoreVoice(b) - this._scoreVoice(a));
        this.voices = pool;
        if (!this.selectedVoiceName && pool.length) {
          this.selectedVoiceName = pool[0].name;
        }
      };

      load();
      if (typeof window.speechSynthesis.onvoiceschanged !== "undefined") {
        window.speechSynthesis.onvoiceschanged = load;
      }
    }

    _scoreVoice(voice) {
      const name = (voice.name || "").toLowerCase();
      let score = 0;
      if (voice.lang === "en-US") score += 20;
      else if (voice.lang === "en-GB" || voice.lang === "en-IN" || voice.lang === "en-AU") score += 14;
      if (!voice.localService) score += 8;
      PREFERRED_VOICES.forEach((pref, idx) => {
        if (name.includes(pref)) score += 60 - idx * 2;
      });
      return score;
    }

    resetSettings() {
      this.baseRate = 0.94;
      this.basePitch = 1.08;
      this.personaId = "zoom";
      this.selectedVoiceName = this.voices.length ? this.voices[0].name : null;
    }

    getAvailableVoices() {
      return this.voices;
    }

    getPersona() {
      return PERSONAS[this.personaId] || PERSONAS.zoom;
    }

    setPersona(id) {
      if (PERSONAS[id]) {
        this.personaId = id;
      }
    }

    setVoiceName(name) {
      this.selectedVoiceName = name;
    }

    _cleanForSpeech(text) {
      if (!text) return "";
      return text
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, " ")
        .replace(/\+/g, " plus ")
        .replace(/=/g, " equals ")
        .replace(/\s+/g, " ")
        .trim();
    }

    showSubtitle(text, durationMs = 4500) {
      const box = document.getElementById("voice-subtitle");
      const avatar = document.getElementById("voice-subtitle-avatar");
      const span = document.getElementById("voice-subtitle-text");
      if (!box || !span) return;
      const persona = this.getPersona();
      if (avatar) avatar.textContent = persona.avatar;
      span.textContent = text;
      box.classList.remove("hidden");
      clearTimeout(this.subtitleTimer);
      this.subtitleTimer = setTimeout(() => {
        box.classList.add("hidden");
      }, durationMs);
    }

    stopSpeaking() {
      this._cancelSequence();
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      this.isSpeaking = false;
    }

    speak(text, options = {}) {
      const { showSub = false, onEnd = null, queue = false } = options;
      if (showSub && text) {
        this.showSubtitle(text, Math.max(3200, text.length * 68));
      }
      if (!this.voiceEnabled || !("speechSynthesis" in window)) {
        if (onEnd) setTimeout(onEnd, 150);
        return;
      }

      const clean = this._cleanForSpeech(text);
      if (!clean) {
        if (onEnd) onEnd();
        return;
      }

      if (!queue) {
        this._cancelSequence();
        window.speechSynthesis.cancel();
      }

      const utter = new SpeechSynthesisUtterance(clean);
      const voiceObj = this.voices.find((v) => v.name === this.selectedVoiceName) || this.voices[0];
      if (voiceObj) utter.voice = voiceObj;

      const persona = this.getPersona();
      utter.rate = Math.min(1.2, Math.max(0.72, this.baseRate + persona.rateDelta));
      utter.pitch = Math.min(1.35, Math.max(0.8, this.basePitch + persona.pitchDelta));
      utter.volume = 1.0;

      let finished = false;
      const finishOnce = () => {
        if (finished) return;
        finished = true;
        this.isSpeaking = false;
        if (onEnd) onEnd();
      };

      let started = false;
      utter.onstart = () => {
        started = true;
        this.isSpeaking = true;
      };
      utter.onend = finishOnce;
      utter.onerror = finishOnce;

      // Safety fallback in case browser speech engine stalls or has no audio backend
      const fallbackMs = Math.max(3000, clean.length * 95 + 1500);
      setTimeout(finishOnce, fallbackMs);
      setTimeout(() => {
        if (!started && !window.speechSynthesis.speaking) {
          finishOnce();
        }
      }, 1100);

      this.isSpeaking = true;
      window.speechSynthesis.speak(utter);
    }

    speakCheer() {
      const cheers = this.getPersona().cheers;
      const line = cheers[Math.floor(Math.random() * cheers.length)];
      this.speak(line, { showSub: true });
      return line;
    }

    /* ==================== READING & SPELLING TOOLS ==================== */
    _makeUtter(text, rateMul = 1) {
      const utter = new SpeechSynthesisUtterance(text);
      const voiceObj = this.voices.find((v) => v.name === this.selectedVoiceName) || this.voices[0];
      if (voiceObj) utter.voice = voiceObj;
      const persona = this.getPersona();
      utter.rate = Math.min(1.2, Math.max(0.6, (this.baseRate + persona.rateDelta) * rateMul));
      utter.pitch = Math.min(1.35, Math.max(0.8, this.basePitch + persona.pitchDelta));
      return utter;
    }

    // Speak one tapped word slowly (respects the Voice toggle)
    speakWord(word) {
      if (!this.voiceEnabled || !("speechSynthesis" in window)) return;
      const cleaned = String(word || "").replace(/[^a-zA-Z0-9'-]/g, "").trim();
      if (!cleaned) return;
      this._cancelSequence();
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(this._makeUtter(cleaned, 0.85));
    }

    _cancelSequence() {
      if (this.seqTimer) {
        clearTimeout(this.seqTimer);
        this.seqTimer = null;
      }
      this.seqToken = (this.seqToken || 0) + 1;
    }

    // Speak a list of chunks one at a time, calling onStep(idx) before each (used for word-by-word & letter-by-letter)
    speakSequence(chunks, { onStep = null, onDone = null, gapMs = 140, rateMul = 0.84 } = {}) {
      this._cancelSequence();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      const token = this.seqToken;
      let idx = 0;
      const next = () => {
        if (token !== this.seqToken) return;
        if (idx >= chunks.length) {
          if (onStep) onStep(-1);
          this.isSpeaking = false;
          if (onDone) onDone();
          return;
        }
        if (onStep) onStep(idx);
        const text = String(chunks[idx]).replace(/[^a-zA-Z0-9' -]/g, "").trim();
        const advance = (delay) => {
          if (token !== this.seqToken) return;
          idx += 1;
          this.seqTimer = setTimeout(next, delay);
        };
        if (!text || !this.voiceEnabled || !("speechSynthesis" in window)) {
          advance(420);
          return;
        }
        const utter = this._makeUtter(text, rateMul);
        let done = false;
        const fin = () => { if (!done) { done = true; advance(gapMs); } };
        utter.onend = fin;
        utter.onerror = fin;
        setTimeout(fin, Math.max(1400, text.length * 160 + 900)); // stall guard
        this.isSpeaking = true;
        window.speechSynthesis.speak(utter);
      };
      next();
    }

    speakSlowWordByWord(words, onHighlight, onDone) {
      this.speakSequence(words, { onStep: onHighlight, onDone, gapMs: 130, rateMul: 0.84 });
    }

    // "L - I - O - N ... lion!"
    spellOut(word, onLetter, onDone) {
      const letters = String(word).toUpperCase().split("");
      this.speakSequence(letters.concat([String(word).toLowerCase()]), {
        onStep: (i) => { if (onLetter) onLetter(i < letters.length ? i : -1); },
        onDone,
        gapMs: 90,
        rateMul: 0.8
      });
    }

    supportsSpeechRecognition() {
      return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
    }

    stopListening() {
      if (this.activeRecognition) {
        try { this.activeRecognition.stop(); } catch (_e) { /* ignore */ }
        this.activeRecognition = null;
      }
    }

    // Mic read-aloud checker: callbacks { onTranscript, onError, onUnsupported, onEnd }
    startReadAloudCheck(callbacks) {
      const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!Rec) {
        if (callbacks.onUnsupported) callbacks.onUnsupported();
        return false;
      }
      this.stopSpeaking();
      this.stopListening();
      try {
        const rec = new Rec();
        rec.lang = "en-US";
        rec.interimResults = true;
        rec.continuous = false;
        rec.maxAlternatives = 1;
        rec.onresult = (event) => {
          let transcript = "";
          for (let i = 0; i < event.results.length; i++) transcript += " " + event.results[i][0].transcript;
          if (callbacks.onTranscript) callbacks.onTranscript(transcript.trim());
        };
        rec.onerror = (err) => {
          this.activeRecognition = null;
          if (callbacks.onError) callbacks.onError(err && err.error ? err.error : "error");
        };
        rec.onend = () => {
          this.activeRecognition = null;
          if (callbacks.onEnd) callbacks.onEnd();
        };
        this.activeRecognition = rec;
        rec.start();
        return true;
      } catch (_err) {
        if (callbacks.onUnsupported) callbacks.onUnsupported();
        return false;
      }
    }

    sfxClick() {
      this._playTone(540, 0.06, "triangle", 0.09);
    }

    sfxDrop() {
      this._playTone(620, 0.09, "sine", 0.11);
      this._playTone(780, 0.1, "sine", 0.09, 0.05);
    }

    sfxCoin() {
      this._playTone(988, 0.08, "square", 0.08);
      this._playTone(1318.5, 0.16, "square", 0.08, 0.07);
    }

    /* ==================== WEB AUDIO SYNTHESIZER ==================== */
    _ensureAudio() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    unlockAudio() {
      this._ensureAudio();
    }

    _playTone(freq, duration, type = "sine", vol = 0.14, delay = 0) {
      if (!this.sfxEnabled) return;
      const ctx = this._ensureAudio();
      if (!ctx) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    sfxStar() {
      this._playTone(880, 0.11, "triangle", 0.15, 0);
      this._playTone(1318.5, 0.18, "triangle", 0.16, 0.07);
    }

    sfxJump() {
      if (!this.sfxEnabled) return;
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.18);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    }

    sfxTurbo() {
      this._playTone(392, 0.12, "sawtooth", 0.08, 0);
      this._playTone(523.25, 0.12, "sawtooth", 0.08, 0.08);
      this._playTone(659.25, 0.15, "sawtooth", 0.09, 0.16);
      this._playTone(783.99, 0.28, "triangle", 0.16, 0.24);
    }

    sfxBump() {
      this._playTone(170, 0.12, "triangle", 0.16, 0);
      this._playTone(130, 0.14, "sine", 0.14, 0.07);
    }

    sfxCrash() {
      this._playTone(140, 0.16, "sawtooth", 0.16, 0);
      this._playTone(95, 0.24, "square", 0.14, 0.05);
      this._playTone(72, 0.3, "sawtooth", 0.15, 0.12);
    }

    sfxSmash() {
      this._playTone(220, 0.09, "square", 0.12, 0);
      this._playTone(587.33, 0.13, "triangle", 0.16, 0.05);
      this._playTone(880, 0.16, "triangle", 0.16, 0.11);
    }

    sfxRamp() {
      if (!this.sfxEnabled) return;
      const ctx = this._ensureAudio();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.32);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.37);
    }

    sfxBeep(high = false) {
      this._playTone(high ? 880 : 440, high ? 0.32 : 0.16, "triangle", 0.18, 0);
    }

    sfxCorrect() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => this._playTone(n, 0.18, "triangle", 0.17, idx * 0.08));
    }

    sfxWrong() {
      this._playTone(310, 0.14, "sine", 0.12, 0);
      this._playTone(255, 0.18, "sine", 0.12, 0.11);
    }

    sfxWin() {
      const fanfare = [
        [523.25, 0.14, 0],
        [523.25, 0.14, 0.14],
        [659.25, 0.14, 0.28],
        [783.99, 0.22, 0.42],
        [659.25, 0.14, 0.65],
        [1046.5, 0.48, 0.8]
      ];
      fanfare.forEach(([f, d, t]) => this._playTone(f, d, "triangle", 0.18, t));
    }

    startMusic() {
      this.stopMusic();
      if (!this.musicEnabled) return;
      this._ensureAudio();

      // Cheerful kid-friendly pentatonic groove (C5, D5, E5, G5, A5)
      const melody = [523.25, 659.25, 783.99, 659.25, 880, 783.99, 659.25, 587.33];
      this.musicStep = 0;

      this.musicTimer = setInterval(() => {
        if (!this.musicEnabled || this.isSpeaking) return;
        const ctx = this.ctx;
        if (!ctx || ctx.state !== "running") return;

        const freq = melody[this.musicStep % melody.length];
        this.musicStep++;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.032, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.26);
      }, 310);
    }

    stopMusic() {
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }
  }

  window.BRP.Voice = new VoiceAndSoundEngine();
})();
