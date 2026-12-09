// ==============================================================================
// VectorSelect — AAA Gamified Physics Mini-Games & Live Preview Engine
// 60fps Hi-DPI Canvas Rendering, Spring Physics, Procedural Avatars & Web Audio
// Games Supported:
//   1. Tug of War (Beach Duel: Catenary Rope Physics, Bouncy Click Barrels)
//   2. Mastery Peak (Alpine Summit Ascent: Particle Snow, Altitude Waypoints)
// ==============================================================================

(function(window) {
  'use strict';

  // Safari < 16 CanvasRenderingContext2D.roundRect polyfill
  if (typeof CanvasRenderingContext2D !== "undefined" && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, radii) {
      let r = 0;
      if (typeof radii === "number") r = radii;
      else if (Array.isArray(radii) && radii.length) r = Number(radii[0]) || 0;
      r = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
      this.beginPath();
      this.moveTo(x + r, y);
      this.arcTo(x + w, y, x + w, y + h, r);
      this.arcTo(x + w, y + h, x, y + h, r);
      this.arcTo(x, y + h, x, y, r);
      this.arcTo(x, y, x + w, y, r);
      this.closePath();
      return this;
    };
  }

  // ----------------------------------------------------------------------------
  // Web Audio Procedural Sound Synthesizer (Zero asset loading, 100% offline)
  // ----------------------------------------------------------------------------
  let audioCtx = null;
  let soundEnabled = true;

  function getAudioContext() {
    if (!audioCtx && typeof window !== 'undefined') {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  const SoundFX = {
    toggle(enabled) {
      soundEnabled = enabled !== undefined ? enabled : !soundEnabled;
      return soundEnabled;
    },
    isEnabled() {
      return soundEnabled;
    },
    click() {
      if (!soundEnabled) return;
      const ctx = getAudioContext();
      if (!ctx) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.04);
        gain.gain.setValueAtTime(0.18, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.045);
      } catch (e) {}
    },
    tug() {
      if (!soundEnabled) return;
      const ctx = getAudioContext();
      if (!ctx) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(140, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(65, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.28, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.13);
      } catch (e) {}
    },
    correct() {
      if (!soundEnabled) return;
      const ctx = getAudioContext();
      if (!ctx) return;
      try {
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const start = ctx.currentTime + idx * 0.065;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0.15, start);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 0.2);
        });
      } catch (e) {}
    },
    wrong() {
      if (!soundEnabled) return;
      const ctx = getAudioContext();
      if (!ctx) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(110, ctx.currentTime + 0.22);
        gain.gain.setValueAtTime(0.16, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.23);
      } catch (e) {}
    },
    powerup() {
      if (!soundEnabled) return;
      const ctx = getAudioContext();
      if (!ctx) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(320, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.26);
      } catch (e) {}
    },
    victory() {
      if (!soundEnabled) return;
      const ctx = getAudioContext();
      if (!ctx) return;
      try {
        const fanfare = [
          { f: 523.25, t: 0.0, d: 0.14 },
          { f: 659.25, t: 0.14, d: 0.14 },
          { f: 783.99, t: 0.28, d: 0.14 },
          { f: 1046.50, t: 0.44, d: 0.4 }
        ];
        fanfare.forEach(item => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const start = ctx.currentTime + item.t;
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(item.f, start);
          gain.gain.setValueAtTime(0.25, start);
          gain.gain.exponentialRampToValueAtTime(0.001, start + item.d);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + item.d + 0.02);
        });
      } catch (e) {}
    },
    laser() {
      if (!soundEnabled) return;
      const ctx = getAudioContext();
      if (!ctx) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(950, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.18, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.085);
      } catch (e) {}
    },
    hit() {
      if (!soundEnabled) return;
      const ctx = getAudioContext();
      if (!ctx) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(260, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.22, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.085);
      } catch (e) {}
    },
    explosion() {
      if (!soundEnabled) return;
      const ctx = getAudioContext();
      if (!ctx) return;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(35, ctx.currentTime + 0.32);
        gain.gain.setValueAtTime(0.32, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.33);
      } catch (e) {}
    },
    powerupCollect() {
      if (!soundEnabled) return;
      const ctx = getAudioContext();
      if (!ctx) return;
      try {
        const notes = [440, 554.37, 659.25, 880];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const start = ctx.currentTime + idx * 0.045;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0.18, start);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.12);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 0.13);
        });
      } catch (e) {}
    }
  };

  // ----------------------------------------------------------------------------
  // Hi-DPI Canvas Setup Helper
  // ----------------------------------------------------------------------------
  function setupHiDpi(canvas) {
    const dpr = Math.min(2.5, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(280, Math.floor(rect.width || canvas.clientWidth || 600));
    const h = Math.max(160, Math.floor(rect.height || canvas.clientHeight || 280));
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h, dpr };
  }

  // ----------------------------------------------------------------------------
  // Procedural Avatar Drawing (Cute Helmets, backpacks, expressive eyes)
  // ----------------------------------------------------------------------------
  function drawChibiAvatar(ctx, x, y, scale = 1, opts = {}) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    const helmetColor = opts.helmetColor || '#38bdf8'; // Blue by default
    const bodyColor = opts.bodyColor || '#f97316'; // Orange hoodie
    const pantsColor = opts.pantsColor || '#1e3a8a';
    const angle = opts.tilt || 0;
    const pulling = opts.pulling || false;
    const expression = opts.expression || 'normal'; // 'normal', 'strain', 'happy'

    ctx.rotate(angle);

    // Shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 42, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Backpack
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.roundRect(-22, 8, 11, 20, 4);
    ctx.fill();

    // Legs / Pants
    ctx.fillStyle = pantsColor;
    ctx.beginPath();
    ctx.roundRect(-10, 26, 8, 14, 3);
    ctx.roundRect(2, 26, 8, 14, 3);
    ctx.fill();

    // Shoes
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.roundRect(-12, 37, 10, 6, 2);
    ctx.roundRect(2, 37, 10, 6, 2);
    ctx.fill();

    // Body (Hoodie / Coat)
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.roundRect(-15, 4, 30, 26, 8);
    ctx.fill();

    // Cute scarf / collar
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.roundRect(-12, 2, 24, 7, 3);
    ctx.fill();

    // Arms
    ctx.fillStyle = bodyColor;
    if (pulling) {
      // Arms reaching forward gripping rope
      ctx.beginPath();
      ctx.roundRect(opts.dir === -1 ? -24 : 6, 12, 18, 7, 3);
      ctx.fill();
      // Hands (white mittens)
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(opts.dir === -1 ? -24 : 24, 15, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.roundRect(-17, 10, 7, 14, 3);
      ctx.roundRect(10, 10, 7, 14, 3);
      ctx.fill();
      // Hands
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(-13.5, 24, 3.5, 0, Math.PI * 2);
      ctx.arc(13.5, 24, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Head / Face (Round white helmet base)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -12, 19, 0, Math.PI * 2);
    ctx.fill();

    // Helmet Dome
    ctx.fillStyle = helmetColor;
    ctx.beginPath();
    ctx.arc(0, -14, 19, Math.PI, Math.PI * 2);
    ctx.fill();

    // Helmet stripe / visor accent
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.beginPath();
    ctx.arc(-6, -20, 5, 0, Math.PI * 2);
    ctx.fill();

    // Helmet Rim
    ctx.strokeStyle = helmetColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -12, 19, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // Eyes
    ctx.fillStyle = '#0f172a';
    if (expression === 'strain') {
      // Determined squint
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(-10, -12); ctx.lineTo(-4, -10);
      ctx.moveTo(4, -10); ctx.lineTo(10, -12);
      ctx.stroke();
    } else if (expression === 'happy') {
      // Upward arches ^ ^
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-7, -10, 4, Math.PI, 0);
      ctx.arc(7, -10, 4, Math.PI, 0);
      ctx.stroke();
    } else {
      // Cute black dots with white highlight
      ctx.beginPath();
      ctx.arc(-7, -11, 3.2, 0, Math.PI * 2);
      ctx.arc(7, -11, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-6, -12, 1.2, 0, Math.PI * 2);
      ctx.arc(8, -12, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cute blush cheeks
    ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
    ctx.beginPath();
    ctx.ellipse(-11, -6, 3.5, 2, 0, 0, Math.PI * 2);
    ctx.ellipse(11, -6, 3.5, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mouth
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    if (expression === 'happy') {
      ctx.arc(0, -5, 4, 0, Math.PI);
    } else if (expression === 'strain') {
      ctx.ellipse(0, -5, 3.5, 2.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
    } else {
      ctx.arc(0, -7, 2.8, 0.2, Math.PI - 0.2);
    }
    ctx.stroke();

    ctx.restore();
  }

  // ----------------------------------------------------------------------------
  // Particle System (Sand dust, water splashes, sparkles, confetti)
  // ----------------------------------------------------------------------------
  class ParticleEmitter {
    constructor() {
      this.particles = [];
    }
    emit(x, y, count, type = 'dust') {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (Math.random() * 3 + 1);
        let color = '#fef08a';
        let size = Math.random() * 4 + 2;
        let life = 1.0;
        let decay = Math.random() * 0.03 + 0.02;

        if (type === 'dust') {
          color = 'rgba(254, 240, 138, 0.7)';
        } else if (type === 'splash') {
          color = 'rgba(56, 189, 248, 0.85)';
        } else if (type === 'sparkle') {
          color = ['#f43f5e', '#ec4899', '#38bdf8', '#fbbf24', '#a855f7'][Math.floor(Math.random() * 5)];
          size = Math.random() * 5 + 3;
        }

        this.particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (type === 'dust' ? 1.5 : 2),
          size,
          color,
          life,
          decay,
          type
        });
      }
    }
    updateAndDraw(ctx) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08; // gravity
        p.life -= p.decay;

        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        if (p.type === 'sparkle') {
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        } else {
          ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.restore();
      }
    }
  }

  // ----------------------------------------------------------------------------
  // Floating Combat & Reward Text Emitter (Juicy arcade damage and buff feedback)
  // ----------------------------------------------------------------------------
  class FloatingTextEmitter {
    constructor() {
      this.items = [];
    }
    emit(x, y, text, color = '#ffffff', size = 12) {
      this.items.push({
        x,
        y,
        text,
        color,
        size,
        life: 55,
        vy: -1.1
      });
    }
    updateAndDraw(ctx) {
      for (let i = this.items.length - 1; i >= 0; i--) {
        const item = this.items[i];
        item.y += item.vy;
        item.life--;

        if (item.life <= 0) {
          this.items.splice(i, 1);
          continue;
        }

        const alpha = Math.min(1, item.life / 20);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = `900 ${item.size}px monospace, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
        ctx.shadowBlur = 4;
        ctx.fillStyle = item.color;
        ctx.fillText(item.text, item.x, item.y);
        ctx.restore();
      }
    }
  }

  // ----------------------------------------------------------------------------
  // Shared Rival / Contingency Helper
  // ----------------------------------------------------------------------------
  const DEFAULT_AI_PHYSICISTS = [
    { name: 'Newton AI', characterType: 'newton', helmetColor: '#06b6d4', coatColor: '#dc2626', accuracyPct: 86 },
    { name: 'Curie AI', characterType: 'curie', helmetColor: '#ec4899', coatColor: '#9333ea', accuracyPct: 76 },
    { name: 'Galileo AI', characterType: 'galileo', helmetColor: '#f59e0b', coatColor: '#4f46e5', accuracyPct: 68 },
    { name: 'Kepler AI', characterType: 'kepler', helmetColor: '#10b981', coatColor: '#059669', accuracyPct: 58 },
    { name: 'Feynman AI', characterType: 'newton', helmetColor: '#a855f7', coatColor: '#7c3aed', accuracyPct: 72 },
    { name: 'Noether AI', characterType: 'curie', helmetColor: '#38bdf8', coatColor: '#0284c7', accuracyPct: 80 }
  ];

  function resolveArenaRivals(explicitRivals, minCount = 4) {
    const cleaned = [];
    const seen = new Set();
    const list = Array.isArray(explicitRivals) ? explicitRivals : [];
    for (let i = 0; i < list.length; i++) {
      const r = list[i];
      if (!r || !r.name) continue;
      const key = String(r.name).trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      const aiTemplate = DEFAULT_AI_PHYSICISTS[cleaned.length % DEFAULT_AI_PHYSICISTS.length];
      cleaned.push({
        name: String(r.name).trim(),
        displayTag: r.displayTag || (r.isGhost ? '👻' : ''),
        characterType: r.characterType || aiTemplate.characterType,
        helmetColor: r.helmetColor || aiTemplate.helmetColor,
        coatColor: r.coatColor || aiTemplate.coatColor,
        accuracyPct: Math.max(25, Math.min(100, Number(r.accuracyPct ?? r.points ?? aiTemplate.accuracyPct) || 65)),
        points: Number(r.points) || 0,
        isGhost: Boolean(r.isGhost),
        isAI: Boolean(r.isAI)
      });
    }
    let aiIdx = 0;
    while (cleaned.length < minCount && aiIdx < DEFAULT_AI_PHYSICISTS.length * 2) {
      const tpl = DEFAULT_AI_PHYSICISTS[aiIdx % DEFAULT_AI_PHYSICISTS.length];
      aiIdx++;
      const candidateName = tpl.name;
      if (seen.has(candidateName.toLowerCase())) continue;
      seen.add(candidateName.toLowerCase());
      cleaned.push({
        name: candidateName,
        displayTag: '🤖',
        characterType: tpl.characterType,
        helmetColor: tpl.helmetColor,
        coatColor: tpl.coatColor,
        accuracyPct: tpl.accuracyPct,
        points: tpl.accuracyPct,
        isGhost: false,
        isAI: true
      });
    }
    return cleaned;
  }

  function hashNameSeed(name) {
    const str = String(name || 'Alpha');
    let h = 0;
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    }
    return Math.abs(h);
  }

  // ----------------------------------------------------------------------------
  // Game 1: TUG OF WAR 2.0 (Resonance Timing Meter + Class Squad Sync)
  // ----------------------------------------------------------------------------
  class TugOfWarArena {
    constructor(canvas, isPreview = false, options = {}) {
      this.canvas = canvas;
      this.isPreview = isPreview;
      this.options = options || {};
      this.animId = null;
      this.time = 0;

      // Persistent rope position: -100 (player/Alpha wins) to +100 (Beta wins)
      this.ropePosition = (this.options.initialRopePosition !== undefined) ? this.options.initialRopePosition : 0;
      this.targetRopePosition = this.ropePosition;
      this.currentRound = this.options.currentRound || 1;
      this.totalRounds = this.options.totalRounds || 3;
      this.isFinalRound = Boolean(this.options.isFinalRound);
      this.powerMultiplier = this.options.powerMultiplier || 1.0;
      this.correctCount = this.options.correctCount || 0;
      this.studentName = this.options.studentName || 'You';
      this.contingencyMode = this.options.contingencyMode || 'solo_ai';

      // Build Alpha & Beta Squads from live peers / async ghosts / solo AI contingency
      const resolvedRivals = resolveArenaRivals(this.options.rivals, 5);
      this.alphaSquad = [{ name: this.studentName, isPlayer: true, isGhost: false, isAI: false, points: 70 + this.correctCount * 10 }];
      this.betaSquad = [];
      resolvedRivals.forEach((r, idx) => {
        if (idx % 2 === 1 && this.alphaSquad.length < 4) {
          this.alphaSquad.push(r);
        } else if (this.betaSquad.length < 4) {
          this.betaSquad.push(r);
        } else {
          this.alphaSquad.push(r);
        }
      });
      if (this.betaSquad.length === 0) {
        this.betaSquad.push({ name: 'Newton AI', isAI: true, accuracyPct: 75, points: 75 });
      }

      // Resonance Timing Meter state (sweet spot = center [-0.22, +0.22])
      this.needlePhase = Math.random() * Math.PI * 2;
      this.needlePos = 0;
      this.needleSpeed = 0.052 + Math.min(0.025, (this.currentRound - 1) * 0.008);
      this.overheatTimer = 0;
      this.critCombo = 0;
      this.critHits = 0;
      this.totalTugs = 0;
      this.ropePulseWave = 0;

      this.barrelLeftBounce = 1;
      this.barrelRightBounce = 1;
      this.particles = new ParticleEmitter();
      this.floatingTexts = new FloatingTextEmitter();

      // Opponent Special Power states
      this.specialPowerTimer = 0;
      this.specialPowerCooldown = 200 + Math.floor(Math.random() * 110);
      this.specialPowerName = "";
      this.specialPowerColor = "#ef4444";
      this.statusBannerText = "";
      this.statusBannerTimer = 0;

      this.onClick = this.onClick.bind(this);
      this.onKeyDown = this.onKeyDown.bind(this);
      if (!this.isPreview) {
        this.canvas.addEventListener('click', this.onClick);
        this.canvas.addEventListener('touchstart', this.onClick, { passive: true });
        window.addEventListener('keydown', this.onKeyDown);
      }
    }

    onKeyDown(e) {
      if (this.isPreview) return;
      if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        this.executeResonanceTug();
      }
    }

    onClick(e) {
      if (this.isPreview) return;
      this.executeResonanceTug();
    }

    executeResonanceTug() {
      const rect = this.canvas.getBoundingClientRect ? this.canvas.getBoundingClientRect() : { width: 600, height: 360 };
      const w = Math.max(280, rect.width || 600);
      const h = Math.max(160, rect.height || 360);

      if (this.overheatTimer > 0) {
        this.floatingTexts.emit(w * 0.5, h * 0.84, '⚠️ GRIP SLIPPED! WAIT...', '#f43f5e', 11);
        SoundFX.wrong();
        return;
      }

      const absNeedle = Math.abs(this.needlePos);
      this.totalTugs++;
      if (absNeedle <= 0.24) {
        // Sweet spot: 2.5x CRIT IMPULSE!
        this.critCombo++;
        this.critHits++;
        this.ropePulseWave = 1.0;
        const comboFactor = Math.min(0.6, (this.critCombo - 1) * 0.15);
        this.pullLeft(1.8 * (2.5 + comboFactor));
        this.floatingTexts.emit(w * 0.36, h * 0.62, `⚡ 2.5x CRIT IMPULSE!${this.critCombo > 1 ? ' x' + this.critCombo : ''}`, '#4ade80', 13);
        this.particles.emit(w * 0.5, h * 0.76, 14, 'sparkle');
        SoundFX.powerup();
      } else if (absNeedle <= 0.64) {
        // Standard zone
        this.critCombo = 0;
        this.pullLeft(1.65);
        this.floatingTexts.emit(w * 0.38, h * 0.65, 'GOOD PULL!', '#38bdf8', 11);
      } else {
        // Red outer slip zone
        this.critCombo = 0;
        this.overheatTimer = 26;
        this.pullLeft(0.35);
        this.floatingTexts.emit(w * 0.5, h * 0.84, '🛑 OVER-TORQUE SLIP!', '#f87171', 12);
        SoundFX.wrong();
      }
    }

    pullLeft(amount = 1.8) {
      const mult = Math.max(1.0, this.powerMultiplier);
      const accBonus = 1.0 + (this.correctCount * 0.12);
      const squadBonus = 1.0 + Math.max(0, (this.alphaSquad.length - 1) * 0.04);
      const force = amount * mult * accBonus * squadBonus;

      let nextPos = this.targetRopePosition - force;

      if (!this.isFinalRound) {
        const roundFraction = Math.min(1.0, this.currentRound / Math.max(1, this.totalRounds));
        const maxProgressThisRound = -1 * Math.min(85, Math.round(roundFraction * 85));

        if (nextPos <= maxProgressThisRound) {
          nextPos = maxProgressThisRound;
          this.statusBannerText = `📍 ROUND ${this.currentRound} CHECKPOINT REACHED! Beta Squad Digs In!`;
          this.statusBannerTimer = 50;
        }
      } else {
        nextPos = Math.max(-100, nextPos);
      }

      this.targetRopePosition = nextPos;
      this.barrelLeftBounce = 1.35;
      const rect = this.canvas.getBoundingClientRect ? this.canvas.getBoundingClientRect() : { width: 600, height: 360 };
      this.particles.emit((rect.width || 600) * 0.32, (rect.height || 360) * 0.76, 8, 'dust');
      SoundFX.tug();
    }

    pullRight(amount = 2.0) {
      this.targetRopePosition = Math.min(100, this.targetRopePosition + amount);
      this.barrelRightBounce = 1.35;
      const rect = this.canvas.getBoundingClientRect ? this.canvas.getBoundingClientRect() : { width: 600, height: 360 };
      this.particles.emit((rect.width || 600) * 0.68, (rect.height || 360) * 0.76, 8, 'dust');
      SoundFX.tug();
    }

    triggerOpponentSpecialPower() {
      const powers = [
        { name: "⚡ TITAN RAGE SURGE!", pull: 7.5, color: '#f97316' },
        { name: "🌪️ SANDSTORM COUNTER-PULL!", pull: 9.0, color: '#eab308' },
        { name: "⚓ MEGA ANCHOR STAMPEDE!", pull: 10.5, color: '#ef4444' }
      ];
      const p = powers[Math.floor(Math.random() * powers.length)];
      this.specialPowerName = p.name;
      this.specialPowerColor = p.color;
      this.specialPowerTimer = 70;
      this.barrelRightBounce = 1.45;
      this.targetRopePosition = Math.min(65, this.targetRopePosition + p.pull);

      const rect = this.canvas.getBoundingClientRect ? this.canvas.getBoundingClientRect() : { width: 600, height: 360 };
      this.particles.emit((rect.width || 600) * 0.68, (rect.height || 360) * 0.76, 16, 'dust');
      SoundFX.wrong();
    }

    getStandings() {
      const alphaAdv = Math.max(0, Math.round(-this.ropePosition));
      const betaAdv = Math.max(0, Math.round(this.ropePosition));
      const list = [];
      this.alphaSquad.forEach((m, i) => {
        const contrib = m.isPlayer
          ? Math.max(0, Math.round(alphaAdv + this.critHits * 6 + this.correctCount * 10))
          : Math.max(0, Math.round((m.accuracyPct || 65) * 0.8 + alphaAdv * 0.4 - i * 4));
        list.push({
          name: m.isPlayer ? this.studentName : `${m.name}${m.displayTag ? ' ' + m.displayTag : ''}`,
          isPlayer: Boolean(m.isPlayer),
          isAI: Boolean(m.isAI),
          isGhost: Boolean(m.isGhost),
          team: 'Alpha',
          metric: contrib,
          statText: `Alpha +${contrib}m`
        });
      });
      this.betaSquad.forEach((m, i) => {
        const contrib = Math.max(0, Math.round((m.accuracyPct || 65) * 0.78 + betaAdv * 0.5 - i * 3));
        list.push({
          name: `${m.name}${m.displayTag ? ' ' + m.displayTag : ''}`,
          isPlayer: false,
          isAI: Boolean(m.isAI),
          isGhost: Boolean(m.isGhost),
          team: 'Beta',
          metric: contrib,
          statText: `Beta +${contrib}m`
        });
      });
      list.sort((a, b) => b.metric - a.metric);
      return list;
    }

    start() {
      if (this.animId) cancelAnimationFrame(this.animId);
      const loop = () => {
        this.render();
        this.animId = requestAnimationFrame(loop);
      };
      this.animId = requestAnimationFrame(loop);
    }

    stop() {
      if (this.animId) {
        cancelAnimationFrame(this.animId);
        this.animId = null;
      }
      this.canvas.removeEventListener('click', this.onClick);
      this.canvas.removeEventListener('touchstart', this.onClick);
      window.removeEventListener('keydown', this.onKeyDown);
    }

    render() {
      const { ctx, w, h } = setupHiDpi(this.canvas);
      this.time += 0.025;
      this.needlePhase += this.needleSpeed;
      this.needlePos = Math.sin(this.needlePhase);
      if (this.overheatTimer > 0) this.overheatTimer--;
      if (this.ropePulseWave > 0) this.ropePulseWave = Math.max(0, this.ropePulseWave - 0.045);

      // Smooth rope spring physics
      this.ropePosition += (this.targetRopePosition - this.ropePosition) * 0.12;

      if (this.isPreview) {
        this.targetRopePosition = Math.sin(this.time * 1.5) * 22;
        if (Math.sin(this.time * 3) > 0.95) this.barrelLeftBounce = 1.25;
        if (Math.cos(this.time * 3) > 0.95) this.barrelRightBounce = 1.25;
      } else {
        // Active gameplay opponent counter-pulls weighted slightly by Beta squad accuracy
        const betaAvgAcc = this.betaSquad.reduce((s, m) => s + (m.accuracyPct || 65), 0) / Math.max(1, this.betaSquad.length);
        const pullResistance = 0.032 + (betaAvgAcc / 100) * 0.025;
        if (this.ropePosition < 45) {
          this.targetRopePosition += pullResistance;
        }

        this.specialPowerCooldown--;
        if (this.specialPowerCooldown <= 0) {
          this.specialPowerCooldown = 190 + Math.floor(Math.random() * 130);
          this.triggerOpponentSpecialPower();
        }

        if (this.specialPowerTimer > 0) this.specialPowerTimer--;
        if (this.statusBannerTimer > 0) this.statusBannerTimer--;
      }

      this.barrelLeftBounce += (1 - this.barrelLeftBounce) * 0.14;
      this.barrelRightBounce += (1 - this.barrelRightBounce) * 0.14;

      // 1. Sky & Tropical Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.65);
      skyGrad.addColorStop(0, '#38bdf8');
      skyGrad.addColorStop(0.6, '#bae6fd');
      skyGrad.addColorStop(1, '#fef08a');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Fluffy Clouds
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      const cloud1X = ((this.time * 12) % (w + 140)) - 70;
      this.drawCloud(ctx, cloud1X, h * 0.14, 0.7);
      const cloud2X = (((this.time * 8) + w * 0.5) % (w + 140)) - 70;
      this.drawCloud(ctx, cloud2X, h * 0.22, 0.5);

      // Distant Island Silhouette
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.5, w * 0.2, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // 2. Turquoise Ocean with Sine Waves
      const seaY = h * 0.52;
      const seaGrad = ctx.createLinearGradient(0, seaY, 0, h * 0.75);
      seaGrad.addColorStop(0, '#0ea5e9');
      seaGrad.addColorStop(1, '#0284c7');
      ctx.fillStyle = seaGrad;
      ctx.beginPath();
      ctx.moveTo(0, seaY);
      for (let x = 0; x <= w; x += 15) {
        const wave = Math.sin((x * 0.03) + this.time * 3) * 3;
        ctx.lineTo(x, seaY + wave);
      }
      ctx.lineTo(w, h * 0.72);
      ctx.lineTo(0, h * 0.72);
      ctx.closePath();
      ctx.fill();

      // White Wave Foam
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 15) {
        const wave = Math.sin((x * 0.03) + this.time * 3) * 3;
        if (x === 0) ctx.moveTo(x, seaY + wave);
        else ctx.lineTo(x, seaY + wave);
      }
      ctx.stroke();

      // 3. Golden Sand Beach Dunes
      const sandGrad = ctx.createLinearGradient(0, h * 0.66, 0, h);
      sandGrad.addColorStop(0, '#fef08a');
      sandGrad.addColorStop(0.3, '#fde047');
      sandGrad.addColorStop(1, '#eab308');
      ctx.fillStyle = sandGrad;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.66);
      ctx.bezierCurveTo(w * 0.3, h * 0.62, w * 0.7, h * 0.70, w, h * 0.66);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Center Line on Sand
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.5)';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.67);
      ctx.lineTo(w * 0.5, h * 0.90);
      ctx.stroke();
      ctx.setLineDash([]);

      // 4. Wooden Barrels + Squad Headers
      this.drawWoodenBarrel(ctx, w * 0.18, h * 0.28, this.barrelLeftBounce, Math.abs(this.needlePos) <= 0.24 ? 'CRIT!' : 'PULL!');
      this.drawWoodenBarrel(ctx, w * 0.82, h * 0.28, this.barrelRightBounce, this.specialPowerTimer > 0 ? 'SURGE!' : 'BETA');

      this.drawSquadBadge(ctx, 12, 12, 'ALPHA SQUAD (YOU)', this.alphaSquad, '#8b5cf6', 'left');
      this.drawSquadBadge(ctx, w - 12, 12, 'BETA SQUAD', this.betaSquad, '#06b6d4', 'right');

      // 5. Rope & Squad Physicist Avatars
      const ropeShiftX = (this.ropePosition / 100) * (w * 0.16);
      const groundY = h * 0.74;
      const avatarScale = Math.min(0.95, w / 580);

      // Alpha Squad pullers (Hero + up to 2 teammates behind)
      const leftAnchorX = (w * 0.34) + ropeShiftX;
      const leftStraining = this.ropePosition > -10;
      const alphaDisplay = this.alphaSquad.slice(0, 3);
      for (let i = alphaDisplay.length - 1; i >= 0; i--) {
        const m = alphaDisplay[i];
        const ax = leftAnchorX - i * 38;
        drawChibiAvatar(ctx, ax, groundY, avatarScale * (i === 0 ? 1 : 0.78), {
          helmetColor: i === 0 ? '#8b5cf6' : (m.helmetColor || '#a855f7'),
          bodyColor: i === 0 ? '#f97316' : (m.coatColor || '#7c3aed'),
          pantsColor: '#1e3a8a',
          tilt: -0.18 + (Math.sin(this.time * 6 + i) * 0.04),
          pulling: true,
          dir: 1,
          expression: leftStraining ? 'strain' : 'happy'
        });
      }

      // Beta Squad pullers
      const rightAnchorX = (w * 0.66) + ropeShiftX;
      const rightStraining = this.ropePosition < 10;
      if (this.specialPowerTimer > 0) {
        ctx.save();
        ctx.strokeStyle = this.specialPowerColor || '#ef4444';
        ctx.lineWidth = 5;
        ctx.shadowColor = this.specialPowerColor || '#ef4444';
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(rightAnchorX, groundY - 22, 38, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const betaDisplay = this.betaSquad.slice(0, 3);
      for (let i = betaDisplay.length - 1; i >= 0; i--) {
        const m = betaDisplay[i];
        const bx = rightAnchorX + i * 38;
        drawChibiAvatar(ctx, bx, groundY, avatarScale * (i === 0 ? 1 : 0.78), {
          helmetColor: (this.specialPowerTimer > 0 && i === 0) ? '#ef4444' : (m.helmetColor || '#06b6d4'),
          bodyColor: (this.specialPowerTimer > 0 && i === 0) ? '#dc2626' : (m.coatColor || '#10b981'),
          pantsColor: '#0f172a',
          tilt: 0.18 - (Math.sin(this.time * 6 + i) * 0.04),
          pulling: true,
          dir: -1,
          expression: rightStraining ? 'strain' : 'happy'
        });
      }

      // Dynamic Catenary Rope with Crit Pulse Wave
      const ropeStartX = leftAnchorX - Math.min(2, alphaDisplay.length - 1) * 34 + 16;
      const ropeEndX = rightAnchorX + Math.min(2, betaDisplay.length - 1) * 34 - 16;
      const ropeMidX = (ropeStartX + ropeEndX) / 2;
      const ropeSag = 11 + Math.sin(this.time * 8) * 3;
      const ropeMidY = groundY - 14 + ropeSag;

      ctx.save();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(ropeStartX, groundY - 14);
      ctx.quadraticCurveTo(ropeMidX, ropeMidY, ropeEndX, groundY - 14);
      ctx.stroke();

      ctx.strokeStyle = this.ropePulseWave > 0.1 ? '#4ade80' : '#d97706';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Center Red Ribbon Marker
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(ropeMidX, ropeMidY, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineWidth = 3;
      ctx.strokeStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(ropeMidX, ropeMidY);
      ctx.lineTo(ropeMidX - 4 + Math.sin(this.time * 5) * 3, ropeMidY + 12);
      ctx.moveTo(ropeMidX, ropeMidY);
      ctx.lineTo(ropeMidX + 4 + Math.cos(this.time * 5) * 3, ropeMidY + 12);
      ctx.stroke();
      ctx.restore();

      // 6. Particles & Floating Combat Text
      this.particles.updateAndDraw(ctx);
      this.floatingTexts.updateAndDraw(ctx);

      // 7. Special Power & Status Banners
      if (this.specialPowerTimer > 0) {
        ctx.save();
        ctx.font = '900 14px "Inter", "Segoe UI", sans-serif';
        ctx.fillStyle = this.specialPowerColor || '#ef4444';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0,0,0,0.85)';
        ctx.shadowBlur = 6;
        ctx.fillText(`⚠️ BETA SPECIAL POWER: ${this.specialPowerName} ⚠️`, w * 0.5, h * 0.21);
        ctx.restore();
      } else if (this.statusBannerTimer > 0) {
        ctx.save();
        ctx.font = '900 13px "Inter", "Segoe UI", sans-serif';
        ctx.fillStyle = '#38bdf8';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0,0,0,0.85)';
        ctx.shadowBlur = 6;
        ctx.fillText(this.statusBannerText, w * 0.5, h * 0.21);
        ctx.restore();
      }

      // 8. Top Pull Indicator Pill & Bottom Resonance Timing Meter
      this.drawTugPill(ctx, w, h);
      if (!this.isPreview) {
        this.drawResonanceMeter(ctx, w, h);
      }
    }

    drawSquadBadge(ctx, anchorX, y, title, squad, accent, align) {
      const boxW = 148;
      const x = align === 'right' ? anchorX - boxW : anchorX;
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.beginPath();
      ctx.roundRect(x, y, boxW, 44, 10);
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.font = '900 9px monospace';
      ctx.fillStyle = accent;
      ctx.textAlign = 'left';
      ctx.fillText(title, x + 8, y + 13);

      const names = squad.slice(0, 3).map(s => (s.name || '').split(' ')[0]).join(', ');
      ctx.font = 'bold 9px system-ui';
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(names.slice(0, 22), x + 8, y + 27);

      const modeTag = this.contingencyMode === 'live_class' ? '🟢 LIVE' : (this.contingencyMode === 'async_ghosts' ? '👻 GHOSTS' : '🤖 AI SQUAD');
      ctx.font = 'bold 8px monospace';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(`${squad.length} Pullers • ${modeTag}`, x + 8, y + 39);
      ctx.restore();
    }

    drawResonanceMeter(ctx, w, h) {
      const barW = Math.min(340, w * 0.72);
      const barH = 20;
      const barX = (w - barW) / 2;
      const barY = h - 38;

      ctx.save();
      // Frame
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.beginPath();
      ctx.roundRect(barX - 8, barY - 16, barW + 16, barH + 24, 12);
      ctx.fill();
      ctx.strokeStyle = this.overheatTimer > 0 ? '#ef4444' : '#38bdf8';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Label
      ctx.font = '900 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = this.overheatTimer > 0 ? '#f87171' : '#e2e8f0';
      const msg = this.overheatTimer > 0
        ? '⚠️ GRIP OVERHEATED — TIME THE GREEN RESONANCE ZONE!'
        : `⚡ RESONANCE TIMING BAR — TAP/SPACE IN GREEN FOR 2.5x CRIT${this.critCombo > 1 ? ' (COMBO x' + this.critCombo + ')' : ''}`;
      ctx.fillText(msg, w * 0.5, barY - 4);

      // Red outer slip zones
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, barH, 8);
      ctx.fill();

      // Cyan good zone (-0.64 to +0.64 => 64% of barW)
      const goodW = barW * 0.64;
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(barX + (barW - goodW) * 0.5, barY + 2, goodW, barH - 4);

      // Green Resonance Sweet-Spot (-0.24 to +0.24 => 24% of barW)
      const critW = barW * 0.24;
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(barX + (barW - critW) * 0.5, barY + 2, critW, barH - 4);

      // Moving Needle
      const needleX = barX + ((this.needlePos + 1) * 0.5) * barW;
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.roundRect(needleX - 3, barY - 2, 6, barH + 4, 3);
      ctx.fill();
      ctx.restore();
    }

    drawCloud(ctx, x, y, scale = 1) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.arc(16, -6, 22, 0, Math.PI * 2);
      ctx.arc(36, 0, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    drawWoodenBarrel(ctx, x, y, bounce = 1, text = 'PULL!') {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(bounce, bounce);

      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = '900 12px "Inter", "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 4;
      ctx.fillText(text, 0, 0);

      ctx.restore();
    }

    drawTugPill(ctx, w, h) {
      const pillW = Math.min(250, w * 0.44);
      const pillH = 22;
      const pillX = (w - pillW) / 2;
      const pillY = 10;

      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 11);
      ctx.fill();

      const fillPercent = Math.max(0, Math.min(1, (this.ropePosition + 100) / 200));
      const fillW = (pillW - 8) * fillPercent;

      const barGrad = ctx.createLinearGradient(pillX + 4, 0, pillX + pillW - 4, 0);
      barGrad.addColorStop(0, '#8b5cf6');
      barGrad.addColorStop(1, '#06b6d4');

      ctx.fillStyle = barGrad;
      ctx.beginPath();
      ctx.roundRect(pillX + 4, pillY + 4, fillW, pillH - 8, 7);
      ctx.fill();

      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(w * 0.5 - 1, pillY + 2, 2, pillH - 4);

      if (!this.isFinalRound) {
        const roundFraction = Math.min(1.0, this.currentRound / Math.max(1, this.totalRounds));
        const maxProgressThisRound = Math.min(85, Math.round(roundFraction * 85));
        const checkPct = (100 - maxProgressThisRound) / 200;
        const checkX = pillX + 4 + (pillW - 8) * checkPct;
        ctx.fillStyle = '#fde047';
        ctx.fillRect(checkX - 1.5, pillY + 1, 3, pillH - 2);
      }

      ctx.font = '800 10px "Inter", "Segoe UI", sans-serif';
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      const roundLabel = this.isFinalRound
        ? '🏆 FINAL ROUND — CLINCH VICTORY!'
        : `Round ${this.currentRound} of ${this.totalRounds} • Checkpoint Goal`;
      ctx.fillText(roundLabel, w * 0.5, pillY + pillH + 12);

      ctx.restore();
    }
  }

  // ----------------------------------------------------------------------------
  // Game 2: MASTERY PEAK 2.0 (3-Lane Dodge + Thermal Updrafts + Real Rivals)
  // ----------------------------------------------------------------------------
  class MasteryPeakArena {
    constructor(canvas, isPreview = false, options = {}) {
      this.canvas = canvas;
      this.isPreview = isPreview;
      this.options = options || {};
      this.animId = null;
      this.time = 0;

      this.initialProgress = (typeof this.options.initialProgress === 'number') ? Math.max(0, Math.min(1.0, this.options.initialProgress)) : 0.0;
      this.progress = this.initialProgress;
      this.targetProgress = this.initialProgress;
      this.currentRound = this.options.currentRound || 1;
      this.totalRounds = this.options.totalRounds || 3;
      this.isFinalRound = Boolean(this.options.isFinalRound);
      this.powerMultiplier = this.options.powerMultiplier || 1.0;
      this.correctCount = this.options.correctCount || 0;
      this.loadout = this.options.loadout || {};
      this.studentName = this.options.studentName || 'YOU';
      this.contingencyMode = this.options.contingencyMode || 'solo_ai';
      this.hazardsPaused = false;

      // Interactive lateral trail offset (-1 left lane, 0 center lane, +1 right lane)
      this.lateralX = 0;
      this.targetLateralX = 0;
      this.boulders = [];
      this.updrafts = [];
      this.boulderSpawnTimer = 75;
      this.updraftSpawnTimer = 110;
      this.dodgedCount = 0;
      this.updraftsCaught = 0;

      this.particles = new ParticleEmitter();
      this.floatingTexts = new FloatingTextEmitter();
      this.climberBounce = 1;
      this.shake = 0;

      this.snowParticles = [];
      for (let i = 0; i < 50; i++) {
        this.snowParticles.push({
          x: Math.random() * 800,
          y: Math.random() * 500,
          speed: Math.random() * 1.8 + 0.8,
          size: Math.random() * 2.8 + 1.0,
          drift: Math.random() * 1.5 - 0.75
        });
      }

      this.hazardTimer = 0;
      this.hazardCooldown = 210 + Math.floor(Math.random() * 120);
      this.activeHazardName = "";
      this.activeHazardColor = "#38bdf8";
      this.activeHazardDuration = 0;
      this.statusBannerText = "";
      this.statusBannerTimer = 0;

      this.hasReachedSummit = (this.progress >= 0.98);
      this.celebrationTimer = 0;

      // FIXED (>5 Students Bug Removed): ALWAYS populate 4-6 active rivals
      // Prioritize real classmates & async ghosts, fill remainder with Adaptive Physicist AI
      const rivalSource = resolveArenaRivals(this.options.rivals, 4);
      this.rivals = rivalSource.slice(0, 6).map((r, idx) => {
        const targetCap = Math.max(0.18, Math.min(0.97, ((r.accuracyPct || 65) / 100) * 0.96));
        const baseSeed = Math.max(0.02, Math.min(targetCap, this.initialProgress * (0.85 + idx * 0.05) + (idx - 1.5) * 0.03));
        return {
          name: r.displayTag ? `${r.name.split(' ')[0]} ${r.displayTag}` : r.name,
          rawName: r.name,
          isGhost: Boolean(r.isGhost),
          isAI: Boolean(r.isAI),
          helmet: r.helmetColor || '#f59e0b',
          body: r.coatColor || '#d97706',
          lane: ((idx % 3) - 1) * 0.65,
          progress: Math.max(0, baseSeed),
          targetProgress: Math.max(0, baseSeed),
          targetCap,
          climbSpeed: 0.0003 + ((r.accuracyPct || 65) / 100) * 0.00045,
          decisionTimer: Math.floor(Math.random() * 30)
        };
      });

      this.onClick = this.onClick.bind(this);
      this.onKeyDown = this.onKeyDown.bind(this);
      if (!this.isPreview) {
        this.canvas.addEventListener('click', this.onClick);
        this.canvas.addEventListener('touchstart', this.onClick, { passive: true });
        window.addEventListener('keydown', this.onKeyDown);
      }
    }

    start() {
      if (this.animId) cancelAnimationFrame(this.animId);
      const loop = () => {
        this.render();
        this.animId = requestAnimationFrame(loop);
      };
      this.animId = requestAnimationFrame(loop);
    }

    stop() {
      if (this.animId) {
        cancelAnimationFrame(this.animId);
        this.animId = null;
      }
      this.canvas.removeEventListener('click', this.onClick);
      this.canvas.removeEventListener('touchstart', this.onClick);
      window.removeEventListener('keydown', this.onKeyDown);
    }

    pauseHazards(paused) {
      this.hazardsPaused = Boolean(paused);
    }

    setLane(laneValue) {
      this.targetLateralX = Math.max(-1, Math.min(1, Number(laneValue) || 0));
    }

    applyMasteryBoost(step = 0.14) {
      this.climb(step);
      this.statusBannerText = '🪝 REMEDIATION MASTERY! +600m GRAPPLING SURGE!';
      this.statusBannerTimer = 85;
      const rect = this.canvas.getBoundingClientRect ? this.canvas.getBoundingClientRect() : { width: 600, height: 360 };
      const coords = this.getTrailCoords(this.progress, rect.width || 600, rect.height || 360, this.lateralX);
      this.particles.emit(coords.x, coords.y - 16, 22, 'sparkle');
      SoundFX.victory();
    }

    onKeyDown(e) {
      if (this.isPreview || this.hazardsPaused) return;
      const k = e.key.toLowerCase();
      if (k === 'a' || e.key === 'ArrowLeft') {
        e.preventDefault();
        this.setLane(this.targetLateralX - 1);
      } else if (k === 'd' || e.key === 'ArrowRight') {
        e.preventDefault();
        this.setLane(this.targetLateralX + 1);
      } else if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        if (!this.hasReachedSummit || !this.isFinalRound) this.climb(0.017);
      }
    }

    onClick(e) {
      if (this.hazardsPaused) return;
      if (this.hasReachedSummit && this.isFinalRound) return;
      if (e && e.clientX !== undefined && this.canvas.getBoundingClientRect) {
        const rect = this.canvas.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
        const coords = this.getTrailCoords(this.progress, rect.width || 600, rect.height || 360, 0);
        const trailRelX = coords.x / Math.max(1, rect.width);
        if (relX < trailRelX - 0.12) this.setLane(-1);
        else if (relX > trailRelX + 0.12) this.setLane(1);
        else this.setLane(0);
      }
      this.climb(0.015);
    }

    climb(step = 0.015) {
      const mult = Math.max(1.0, this.powerMultiplier);
      const accBonus = 1.0 + (this.correctCount * 0.1);
      const perkBoost = (this.loadout && this.loadout.threeWay) ? 1.25 : 1.0;
      const force = step * mult * accBonus * perkBoost;

      let nextProgress = this.targetProgress + force;

      if (!this.isFinalRound) {
        const roundFraction = Math.min(1.0, this.currentRound / Math.max(1, this.totalRounds));
        const maxProgressThisRound = Math.min(0.88, Math.max(0.28, roundFraction * 0.88));

        if (nextProgress >= maxProgressThisRound) {
          nextProgress = maxProgressThisRound;
          this.statusBannerText = `⛺ CAMP ${this.currentRound} CHECKPOINT REACHED! Rest for next sprint!`;
          this.statusBannerTimer = 55;
        }
      } else {
        if (nextProgress >= 0.98) {
          nextProgress = 1.0;
          if (!this.hasReachedSummit) {
            this.hasReachedSummit = true;
            this.celebrationTimer = 180;
            SoundFX.victory();
          }
        }
      }

      this.targetProgress = nextProgress;
      this.climberBounce = 1.35;

      const { w, h } = setupHiDpi(this.canvas);
      const coords = this.getTrailCoords(this.progress, w, h, this.lateralX);
      this.particles.emit(coords.x, coords.y - 12, 6, 'dust');
      SoundFX.click();
    }

    triggerArcticHazard() {
      const hazards = [
        { name: "🌪️ ARCTIC GALE PULLBACK!", push: 0.032, color: '#38bdf8', shake: 3 },
        { name: "❄️ WHITE-OUT FREEZE SURGE!", push: 0.044, color: '#06b6d4', shake: 5 },
        { name: "🏔️ ICE SHELF TREMOR!", push: 0.055, color: '#f43f5e', shake: 7 }
      ];
      const h = hazards[Math.floor(Math.random() * hazards.length)];
      this.activeHazardName = h.name;
      this.activeHazardColor = h.color;
      this.activeHazardDuration = 65;
      this.shake = h.shake;

      const aegisShield = (this.loadout && this.loadout.shield > 0) ? 0.5 : 1.0;
      const netPush = h.push * aegisShield;
      this.targetProgress = Math.max(this.initialProgress, this.targetProgress - netPush);

      const { w, h: canvasH } = setupHiDpi(this.canvas);
      const coords = this.getTrailCoords(this.progress, w, canvasH, this.lateralX);
      this.particles.emit(coords.x, coords.y, 14, 'splash');
      SoundFX.wrong();
    }

    getTrailCoords(progress, w, h, laneOffset = 0) {
      const pt0 = { x: w * 0.18, y: h * 0.88 };
      const pt1 = { x: w * 0.36, y: h * 0.68 };
      const pt2 = { x: w * 0.64, y: h * 0.46 };
      const pt3 = { x: w * 0.50, y: h * 0.20 };

      const p = Math.max(0, Math.min(1.0, progress));
      let bx, by;
      if (p < 0.33) {
        const t = p / 0.33;
        bx = pt0.x + (pt1.x - pt0.x) * t;
        by = pt0.y + (pt1.y - pt0.y) * t;
      } else if (p < 0.66) {
        const t = (p - 0.33) / 0.33;
        bx = pt1.x + (pt2.x - pt1.x) * t;
        by = pt1.y + (pt2.y - pt1.y) * t;
      } else {
        const t = (p - 0.66) / 0.34;
        bx = pt2.x + (pt3.x - pt2.x) * t;
        by = pt2.y + (pt3.y - pt2.y) * t;
      }
      return { x: bx + (laneOffset * Math.min(34, w * 0.055)), y: by };
    }

    getStandings() {
      const playerAlt = Math.min(4200, Math.round(this.progress * 4200));
      const list = [{
        name: this.studentName,
        isPlayer: true,
        isAI: false,
        isGhost: false,
        metric: playerAlt,
        statText: `${playerAlt}m`
      }];
      this.rivals.forEach(r => {
        const rAlt = Math.min(4200, Math.round(r.progress * 4200));
        list.push({
          name: r.name,
          isPlayer: false,
          isAI: Boolean(r.isAI),
          isGhost: Boolean(r.isGhost),
          metric: rAlt,
          statText: `${rAlt}m`
        });
      });
      list.sort((a, b) => b.metric - a.metric);
      return list;
    }

    render() {
      const { ctx, w, h } = setupHiDpi(this.canvas);
      this.time += 0.025;

      this.progress += (this.targetProgress - this.progress) * 0.10;
      this.lateralX += (this.targetLateralX - this.lateralX) * 0.22;

      if (!this.isPreview && !this.hasReachedSummit && !this.hazardsPaused) {
        this.targetProgress = Math.max(this.initialProgress, this.targetProgress - 0.00022);
      }

      if (this.isPreview) {
        this.targetProgress = 0.35 + Math.sin(this.time * 0.8) * 0.22;
        this.targetLateralX = Math.sin(this.time * 1.4) * 0.8;
      }

      // Avalanche Boulders & Thermal Updraft Rings (Live mode only)
      if (!this.isPreview && !this.hasReachedSummit && !this.hazardsPaused) {
        this.boulderSpawnTimer--;
        if (this.boulderSpawnTimer <= 0) {
          this.boulderSpawnTimer = 85 + Math.floor(Math.random() * 55);
          const lane = [-1, 0, 1][Math.floor(Math.random() * 3)];
          this.boulders.push({ lane, progress: Math.min(0.99, this.progress + 0.28), telegraph: 28 });
        }

        this.updraftSpawnTimer--;
        if (this.updraftSpawnTimer <= 0) {
          this.updraftSpawnTimer = 140 + Math.floor(Math.random() * 60);
          const lane = [-1, 0, 1][Math.floor(Math.random() * 3)];
          this.updrafts.push({ lane, progress: Math.min(0.96, this.progress + 0.24), collected: false });
        }

        // Update boulders
        for (let i = this.boulders.length - 1; i >= 0; i--) {
          const b = this.boulders[i];
          if (b.telegraph > 0) {
            b.telegraph--;
            continue;
          }
          b.progress -= 0.0055;
          if (Math.abs(b.progress - this.progress) < 0.032 && Math.abs(b.lane - this.lateralX) < 0.55) {
            this.boulders.splice(i, 1);
            const shieldMit = (this.loadout && this.loadout.shield > 0) ? 0.45 : 1.0;
            this.targetProgress = Math.max(this.initialProgress, this.targetProgress - 0.045 * shieldMit);
            this.shake = 7;
            const pC = this.getTrailCoords(this.progress, w, h, this.lateralX);
            this.floatingTexts.emit(pC.x, pC.y - 24, '🪨 BOULDER HIT!', '#fb7185', 11);
            SoundFX.wrong();
            continue;
          }
          if (b.progress < Math.max(0, this.progress - 0.14)) {
            this.dodgedCount++;
            this.boulders.splice(i, 1);
          }
        }

        // Update thermal updrafts
        for (let i = this.updrafts.length - 1; i >= 0; i--) {
          const u = this.updrafts[i];
          u.progress -= 0.0022;
          if (Math.abs(u.progress - this.progress) < 0.036 && Math.abs(u.lane - this.lateralX) < 0.62) {
            this.updrafts.splice(i, 1);
            this.updraftsCaught++;
            this.climb(0.035);
            const pC = this.getTrailCoords(this.progress, w, h, this.lateralX);
            this.floatingTexts.emit(pC.x, pC.y - 28, '🦅 THERMAL UPDRAFT +150m!', '#22d3ee', 12);
            SoundFX.powerupCollect();
            continue;
          }
          if (u.progress < Math.max(0, this.progress - 0.12)) {
            this.updrafts.splice(i, 1);
          }
        }

        this.hazardTimer++;
        if (this.hazardTimer >= this.hazardCooldown) {
          this.hazardTimer = 0;
          this.hazardCooldown = 210 + Math.floor(Math.random() * 120);
          this.triggerArcticHazard();
        }
      }

      if (this.activeHazardDuration > 0) this.activeHazardDuration--;
      if (this.statusBannerTimer > 0) this.statusBannerTimer--;
      if (this.climberBounce > 1.0) this.climberBounce -= 0.04;
      if (this.shake > 0) this.shake *= 0.85;

      ctx.save();
      if (this.shake > 0.4) {
        ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
      }

      // 1. Alpine Sky Gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      if (this.progress < 0.4) {
        skyGrad.addColorStop(0, '#0284c7');
        skyGrad.addColorStop(0.5, '#0d9488');
        skyGrad.addColorStop(1, '#115e59');
      } else if (this.progress < 0.75) {
        skyGrad.addColorStop(0, '#0369a1');
        skyGrad.addColorStop(0.5, '#0f766e');
        skyGrad.addColorStop(1, '#1e1b4b');
      } else {
        skyGrad.addColorStop(0, '#0f172a');
        skyGrad.addColorStop(0.4, '#1e1b4b');
        skyGrad.addColorStop(1, '#020617');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      if (this.progress > 0.6) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        for (let i = 0; i < 20; i++) {
          const sx = (i * 47) % w;
          const sy = (i * 29) % (h * 0.4);
          ctx.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(this.time * 2 + i));
          ctx.fillRect(sx, sy, 1.8, 1.8);
        }
        ctx.globalAlpha = 1.0;
      }

      // 2. Mountain Ridge & Peaks
      const peakX = w * 0.5;
      const peakY = h * 0.20;
      ctx.fillStyle = '#042f2e';
      ctx.beginPath();
      ctx.moveTo(w * 0.1, h);
      ctx.lineTo(w * 0.38, h * 0.35);
      ctx.lineTo(w * 0.85, h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#0f766e';
      ctx.beginPath();
      ctx.moveTo(w * 0.05, h);
      ctx.lineTo(peakX, peakY);
      ctx.lineTo(w * 0.95, h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(peakX, peakY);
      ctx.lineTo(peakX + (w * 0.14), peakY + (h * 0.22));
      ctx.lineTo(peakX + (w * 0.05), peakY + (h * 0.18));
      ctx.lineTo(peakX - (w * 0.02), peakY + (h * 0.24));
      ctx.lineTo(peakX - (w * 0.14), peakY + (h * 0.22));
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(peakX, peakY);
      ctx.lineTo(peakX, peakY - 26);
      ctx.stroke();

      ctx.fillStyle = this.hasReachedSummit ? '#f59e0b' : '#ef4444';
      ctx.beginPath();
      ctx.moveTo(peakX, peakY - 26);
      ctx.lineTo(peakX + 20 + Math.sin(this.time * 6) * 3, peakY - 18);
      ctx.lineTo(peakX, peakY - 11);
      ctx.closePath();
      ctx.fill();

      // 3. Three-Lane Climbing Trail
      const pt0 = { x: w * 0.18, y: h * 0.88 };
      const pt1 = { x: w * 0.36, y: h * 0.68 };
      const pt2 = { x: w * 0.64, y: h * 0.46 };
      const pt3 = { x: peakX, y: peakY + 4 };

      [-1, 0, 1].forEach(lane => {
        const dx = lane * Math.min(34, w * 0.055);
        ctx.strokeStyle = lane === 0 ? 'rgba(254, 240, 138, 0.7)' : 'rgba(148, 163, 184, 0.32)';
        ctx.lineWidth = lane === 0 ? 3 : 1.5;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(pt0.x + dx, pt0.y);
        ctx.lineTo(pt1.x + dx, pt1.y);
        ctx.lineTo(pt2.x + dx, pt2.y);
        ctx.lineTo(pt3.x + dx * 0.5, pt3.y);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      const waypoints = [
        { pt: pt0, name: "Basecamp", alt: "0m", passed: this.progress >= 0.05 },
        { pt: pt1, name: "Camp 1", alt: "1,400m", passed: this.progress >= 0.33 },
        { pt: pt2, name: "Camp 2", alt: "2,800m", passed: this.progress >= 0.66 }
      ];
      waypoints.forEach((wp) => {
        ctx.fillStyle = wp.passed ? '#10b981' : '#f59e0b';
        ctx.beginPath();
        ctx.arc(wp.pt.x, wp.pt.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = wp.passed ? '#6ee7b7' : '#fde68a';
        ctx.font = 'bold 9px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText(`${wp.name} (${wp.alt})`, wp.pt.x, wp.pt.y + 14);
      });

      // Render Thermal Updraft Rings
      this.updrafts.forEach(u => {
        const uC = this.getTrailCoords(u.progress, w, h, u.lane);
        ctx.save();
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#06b6d4';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.ellipse(uC.x, uC.y, 14, 7 + Math.sin(this.time * 8) * 2, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#a5f3fc';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('▲ BOOST', uC.x, uC.y - 12);
        ctx.restore();
      });

      // Render Avalanche Boulders + Telegraphs
      this.boulders.forEach(b => {
        const bC = this.getTrailCoords(b.progress, w, h, b.lane);
        ctx.save();
        if (b.telegraph > 0) {
          ctx.fillStyle = '#f43f5e';
          ctx.font = '900 13px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('⚠️', bC.x, bC.y);
        } else {
          ctx.fillStyle = '#64748b';
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(bC.x, bC.y, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      });

      // 4. Rival Climbers (Real Classmates / Ghosts / Physicist AI)
      if (this.rivals && this.rivals.length > 0) {
        this.rivals.forEach((bot) => {
          bot.decisionTimer++;
          if (bot.decisionTimer >= 35) {
            bot.decisionTimer = 0;
            const roundCap = this.isFinalRound ? bot.targetCap : Math.min(0.86, (this.currentRound / this.totalRounds) * 0.86);
            bot.targetProgress = Math.min(roundCap, bot.targetProgress + bot.climbSpeed * 12);
          }
          bot.progress += (bot.targetProgress - bot.progress) * 0.08;

          const bCoords = this.getTrailCoords(bot.progress, w, h, bot.lane || 0);
          drawChibiAvatar(ctx, bCoords.x, bCoords.y - 12, Math.min(0.72, w / 680), {
            helmetColor: bot.helmet,
            bodyColor: bot.body,
            tilt: Math.sin(this.time * 4) * 0.06,
            pulling: false,
            expression: 'happy'
          });

          ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
          ctx.beginPath();
          ctx.roundRect(bCoords.x - 32, bCoords.y - 32, 64, 12, 6);
          ctx.fill();
          ctx.fillStyle = bot.isGhost ? '#c084fc' : '#cbd5e1';
          ctx.font = 'bold 8px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(bot.name.slice(0, 11), bCoords.x, bCoords.y - 23);
        });
      }

      // 5. Player Climber Avatar
      const pCoords = this.getTrailCoords(this.progress, w, h, this.lateralX);
      const climberScale = Math.min(0.92, w / 580) * this.climberBounce;

      drawChibiAvatar(ctx, pCoords.x, pCoords.y - 14, climberScale, {
        helmetColor: '#0ea5e9',
        bodyColor: '#e11d48',
        tilt: Math.sin(this.time * 6) * 0.09,
        pulling: false,
        expression: this.hasReachedSummit ? 'happy' : (this.activeHazardDuration > 0 ? 'strain' : 'happy')
      });

      ctx.fillStyle = 'rgba(14, 165, 233, 0.92)';
      ctx.beginPath();
      ctx.roundRect(pCoords.x - 30, pCoords.y - 40, 60, 14, 7);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('YOU 🧗', pCoords.x, pCoords.y - 30);

      // 6. Particles & Snow
      this.particles.updateAndDraw(ctx);
      this.floatingTexts.updateAndDraw(ctx);

      const isBlizzard = this.activeHazardDuration > 0;
      ctx.fillStyle = isBlizzard ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.75)';
      this.snowParticles.forEach(p => {
        p.y += isBlizzard ? p.speed * 2.5 : p.speed;
        p.x += isBlizzard ? (p.drift - 4.5) : p.drift;
        if (p.y > h) { p.y = 0; p.x = Math.random() * w; }
        if (p.x < 0) p.x = w;
        ctx.beginPath();
        ctx.arc(p.x, p.y, isBlizzard ? p.size * 1.4 : p.size, 0, Math.PI * 2);
        ctx.fill();
      });

      if (this.activeHazardDuration > 0) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.lineWidth = 10;
        ctx.strokeRect(0, 0, w, h);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.beginPath();
        ctx.roundRect(w * 0.15, h * 0.42, w * 0.7, 36, 18);
        ctx.fill();
        ctx.strokeStyle = this.activeHazardColor;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = this.activeHazardColor;
        ctx.font = '900 13px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText(this.activeHazardName, w * 0.5, h * 0.42 + 23);
      }

      if (this.statusBannerTimer > 0 && this.activeHazardDuration === 0) {
        ctx.fillStyle = 'rgba(16, 185, 129, 0.92)';
        ctx.beginPath();
        ctx.roundRect(w * 0.12, h * 0.42, w * 0.76, 34, 17);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText(this.statusBannerText, w * 0.5, h * 0.42 + 21);
      }

      // 8. HUD
      const currentAltMeters = Math.min(4200, Math.round(this.progress * 4200));
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath();
      ctx.roundRect(14, 12, 175, 30, 15);
      ctx.fill();
      ctx.strokeStyle = '#0d9488';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#5eead4';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`⛰️ ALT: ${currentAltMeters}m / 4,200m`, 24, 31);

      const aheadCount = this.rivals.filter(r => r.progress > this.progress).length;
      const rankNum = aheadCount + 1;
      ctx.fillStyle = rankNum === 1 ? 'rgba(16, 185, 129, 0.88)' : 'rgba(245, 158, 11, 0.88)';
      ctx.beginPath();
      ctx.roundRect(w * 0.5 - 70, 14, 140, 22, 11);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(rankNum === 1 ? '🏆 #1 LEAD CLIMBER!' : `🧗 #${rankNum} OF ${this.rivals.length + 1} CLIMBERS`, w * 0.5, 29);

      if (!this.isPreview && !this.hasReachedSummit) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.beginPath();
        ctx.roundRect(w * 0.5 - 165, h - 36, 330, 24, 12);
        ctx.fill();
        ctx.fillStyle = '#cbd5e1';
        ctx.font = 'bold 10px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText('A/D or Left/Right Side: Dodge Boulders • Space/Tap: Climb!', w * 0.5, h - 20);
      } else if (this.hasReachedSummit) {
        ctx.fillStyle = 'rgba(245, 158, 11, 0.95)';
        ctx.beginPath();
        ctx.roundRect(w * 0.5 - 150, h - 42, 300, 32, 16);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.font = '900 13px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText('🏆 SUMMIT CONQUERED! 4,200m PEAK WON!', w * 0.5, h - 22);
      }

      ctx.restore();
    }
  }

  // ----------------------------------------------------------------------------
  // Game 3: WAYARENA 2.0 — VECTOR ARENA (3 Physics Biomes, Dash, Smart AI, Dual-Touch)
  // ----------------------------------------------------------------------------
  const MAZE_MAP = [
    // 0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], // 0 Top Wall
    [1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1], // 1 Alpha Outpost (NW) & Beta Outpost (NE)
    [1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1], // 2
    [1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1], // 3 Double-wide connector
    [1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1], // 4
    [1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1], // 5
    [1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1], // 6 Tactical Pillars
    [1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1], // 7 Central Core Plaza
    [1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1], // 8 Central Core Arena
    [1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1], // 9 Central Core Plaza
    [1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1], // 10 Tactical Pillars
    [1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1], // 11
    [1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1], // 12 Double-wide connector
    [1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1], // 13
    [1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1], // 14 Gamma Outpost (SW) & Delta Outpost (SE)
    [1, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1], // 15
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]  // 16 Bottom Wall
  ];

  const WAYARENA_BIOMES = [
    {
      id: 'quantum_lab',
      label: '⚡ QUANTUM MIRROR LAB',
      bg: '#050811',
      grid: 'rgba(56, 189, 248, 0.06)',
      wallFill: '#0f172a',
      wallStroke: '#6366f1',
      wallAccent: 'rgba(99, 102, 241, 0.14)',
      bounces: 2,
      friction: 0,
      gravityWell: false
    },
    {
      id: 'cryo_ice',
      label: '❄️ CRYO INERTIA ICE',
      bg: '#041322',
      grid: 'rgba(125, 211, 252, 0.10)',
      wallFill: '#0c2742',
      wallStroke: '#38bdf8',
      wallAccent: 'rgba(186, 230, 253, 0.16)',
      bounces: 1,
      friction: 0.93,
      gravityWell: false
    },
    {
      id: 'singularity_core',
      label: '🕳️ SINGULARITY GRAVITY WELL',
      bg: '#0d0618',
      grid: 'rgba(192, 132, 252, 0.07)',
      wallFill: '#1a1033',
      wallStroke: '#a855f7',
      wallAccent: 'rgba(236, 72, 153, 0.14)',
      bounces: 1,
      friction: 0,
      gravityWell: true
    }
  ];

  class MazeBattleArena {
    constructor(canvas, isPreview = false, loadout = null) {
      this.canvas = canvas;
      this.isPreview = isPreview;
      this.loadout = loadout || {};
      this.animId = null;
      this.time = 0;
      this.shake = 0;
      this.particles = new ParticleEmitter();
      this.floatingTexts = new FloatingTextEmitter();
      this.lasers = [];
      this.killFeed = [];
      this.cols = MAZE_MAP[0].length;
      this.rows = MAZE_MAP.length;

      const rawBiomeIdx = Number(this.loadout.biomeIndex);
      this.biomeIndex = Number.isFinite(rawBiomeIdx) ? ((rawBiomeIdx % WAYARENA_BIOMES.length) + WAYARENA_BIOMES.length) % WAYARENA_BIOMES.length : 0;
      this.biome = WAYARENA_BIOMES[this.biomeIndex];
      this.contingencyMode = this.loadout.contingencyMode || 'solo_ai';
      this.studentName = this.loadout.studentName || 'You';

      this.player = {
        x: 0, y: 0,
        vx: 0, vy: 0,
        angle: 0,
        radius: 10,
        speed: 2.5,
        health: 3,
        maxHealth: 3,
        shield: 1,
        kills: 0,
        ammo: 10,
        maxAmmo: 10,
        rechargeTimer: 0,
        powerup: null,
        powerupTimer: 0,
        dashTimer: 0,
        dashCooldown: 0,
        respawnTimer: 0,
        invulnerableTimer: 180,
        phaseRipple: 0,
        helmetColor: '#8b5cf6',
        coatColor: '#4f46e5',
        characterType: 'player',
        name: this.studentName,
        walkCycle: 0,
        isMoving: false,
        muzzleFlash: 0
      };

      // FIXED (>5 Students Bug Removed): ALWAYS spawn 4 active opponents!
      // Populate from real classmates & async ghosts first, then Adaptive Physicist AI
      const rivalRoster = resolveArenaRivals(this.loadout.rivals, 4).slice(0, 4);
      this.bots = rivalRoster.map((r, idx) => {
        const acc = Math.max(30, Math.min(100, Number(r.accuracyPct) || 68));
        return {
          id: idx + 1,
          name: r.displayTag && !r.isAI ? `${r.name.split(' ')[0]} ${r.displayTag}` : r.name,
          rawName: r.name,
          isGhost: Boolean(r.isGhost),
          isAI: Boolean(r.isAI),
          accuracyPct: acc,
          characterType: r.characterType || 'newton',
          x: 0, y: 0,
          vx: 0, vy: 0,
          angle: idx * (Math.PI / 2),
          radius: 10,
          speed: 1.55 + (acc / 100) * 0.45,
          health: 3,
          maxHealth: 3,
          shield: acc >= 82 ? 1 : 0,
          kills: 0,
          invulnerableTimer: 120,
          phaseRipple: 0,
          helmetColor: r.helmetColor || '#06b6d4',
          coatColor: r.coatColor || '#dc2626',
          shootCooldown: 55 + idx * 12,
          respawnTimer: 0,
          walkCycle: 0,
          isMoving: false,
          muzzleFlash: 0,
          wanderAngle: idx * 1.4
        };
      });

      this.powerups = [
        { gridX: 3, gridY: 2, type: 'shield', name: 'Kinetic Shield 🛡️', color: '#00f2fe', active: true, respawnTimer: 0 },
        { gridX: 21, gridY: 2, type: 'speed', name: 'Quantum Dash ⚡', color: '#eab308', active: true, respawnTimer: 0 },
        { gridX: 3, gridY: 14, type: 'triple', name: 'Triple Laser 💥', color: '#ec4899', active: true, respawnTimer: 0 },
        { gridX: 21, gridY: 14, type: 'emp', name: 'Graviton EMP 💣', color: '#a855f7', active: true, respawnTimer: 0 },
        { gridX: 12, gridY: 8, type: 'triple', name: 'Plasma Overcharge ⭐', color: '#38bdf8', active: true, respawnTimer: 0 }
      ];

      this.getSpawnCoordinates = (sectorIndex) => {
        const rect = this.canvas.getBoundingClientRect ? this.canvas.getBoundingClientRect() : { width: 600, height: 360 };
        const w = Math.max(280, rect.width || 600);
        const h = Math.max(160, rect.height || 360);
        const cellW = w / this.cols;
        const cellH = h / this.rows;
        const spawnGridTiles = [
          { col: 3, row: 2 },
          { col: 21, row: 2 },
          { col: 3, row: 14 },
          { col: 21, row: 14 },
          { col: 12, row: 8 }
        ];
        const t = spawnGridTiles[sectorIndex % spawnGridTiles.length];
        return { x: (t.col + 0.5) * cellW, y: (t.row + 0.5) * cellH };
      };

      // Key, Mouse & Multi-Pointer Twin-Stick states
      this.keys = {};
      this.touchPointers = new Map();
      this.moveStick = { active: false, pointerId: null, originX: 0, originY: 0, currX: 0, currY: 0 };
      this.touchMove = { active: false, x: 0, y: 0 };
      this.mousePos = { x: 0, y: 0, active: false };

      this.onKeyDown = this.onKeyDown.bind(this);
      this.onKeyUp = this.onKeyUp.bind(this);
      this.onPointerDown = this.onPointerDown.bind(this);
      this.onPointerMove = this.onPointerMove.bind(this);
      this.onPointerUp = this.onPointerUp.bind(this);
      this.onPointerLeave = this.onPointerLeave.bind(this);
      this.onContextMenu = this.onContextMenu.bind(this);

      if (!this.isPreview) {
        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('keyup', this.onKeyUp);
        this.canvas.addEventListener('pointerdown', this.onPointerDown);
        this.canvas.addEventListener('pointermove', this.onPointerMove);
        window.addEventListener('pointerup', this.onPointerUp);
        this.canvas.addEventListener('pointerleave', this.onPointerLeave);
        this.canvas.addEventListener('contextmenu', this.onContextMenu);
      }
    }

    onContextMenu(e) {
      e.preventDefault();
      this.triggerPlayerDash();
    }

    onKeyDown(e) {
      this.keys[e.key.toLowerCase()] = true;
      if (e.key === ' ' || e.code === 'Space' || e.code === 'KeyE') {
        e.preventDefault();
        this.firePlayerLaser();
      } else if (e.key === 'Shift') {
        e.preventDefault();
        this.triggerPlayerDash();
      }
    }

    onKeyUp(e) {
      this.keys[e.key.toLowerCase()] = false;
    }

    getButtonCoords(w, h) {
      return {
        fireX: w - 48,
        fireY: h - 48,
        fireR: 28,
        dashX: w - 114,
        dashY: h - 44,
        dashR: 22
      };
    }

    triggerPlayerDash() {
      if (this.player.respawnTimer > 0 || this.player.dashCooldown > 0) return false;
      this.player.dashTimer = 11; // ~0.18s burst
      this.player.dashCooldown = 180; // 3s cooldown
      this.particles.emit(this.player.x, this.player.y, 12, 'sparkle');
      this.floatingTexts.emit(this.player.x, this.player.y - 18, '💨 DASH!', '#38bdf8', 11);
      SoundFX.powerup();
      return true;
    }

    onPointerDown(e) {
      const rect = this.canvas.getBoundingClientRect ? this.canvas.getBoundingClientRect() : { left: 0, top: 0, width: 600, height: 360 };
      const w = Math.max(280, rect.width || 600);
      const h = Math.max(160, rect.height || 360);
      const x = (e.clientX || 0) - (rect.left || 0);
      const y = (e.clientY || 0) - (rect.top || 0);
      const btns = this.getButtonCoords(w, h);

      if (e.pointerType === 'touch') {
        const pid = e.pointerId !== undefined ? e.pointerId : 'touch0';
        this.touchPointers.set(pid, { x, y });

        if (Math.hypot(x - btns.fireX, y - btns.fireY) <= btns.fireR + 12) {
          this.firePlayerLaser();
          return;
        }
        if (Math.hypot(x - btns.dashX, y - btns.dashY) <= btns.dashR + 10) {
          this.triggerPlayerDash();
          return;
        }

        if (x < w * 0.45 && !this.moveStick.active) {
          this.moveStick = { active: true, pointerId: pid, originX: x, originY: y, currX: x, currY: y };
        } else {
          const dx = x - this.player.x;
          const dy = y - this.player.y;
          this.player.angle = Math.atan2(dy, dx);
          this.firePlayerLaser();
        }
        return;
      }

      // Desktop pointer
      this.mousePos.x = x;
      this.mousePos.y = y;
      this.mousePos.active = true;

      if (e.button === 2) {
        this.triggerPlayerDash();
        return;
      }
      if (Math.hypot(x - btns.fireX, y - btns.fireY) <= btns.fireR + 10) {
        this.firePlayerLaser();
        return;
      }
      if (Math.hypot(x - btns.dashX, y - btns.dashY) <= btns.dashR + 8) {
        this.triggerPlayerDash();
        return;
      }

      const dx = x - this.player.x;
      const dy = y - this.player.y;
      this.player.angle = Math.atan2(dy, dx);
      this.firePlayerLaser();
    }

    onPointerMove(e) {
      const rect = this.canvas.getBoundingClientRect ? this.canvas.getBoundingClientRect() : { left: 0, top: 0, width: 600, height: 360 };
      const x = (e.clientX || 0) - (rect.left || 0);
      const y = (e.clientY || 0) - (rect.top || 0);

      if (e.pointerType === 'touch') {
        const pid = e.pointerId !== undefined ? e.pointerId : 'touch0';
        this.touchPointers.set(pid, { x, y });
        if (this.moveStick.active && this.moveStick.pointerId === pid) {
          this.moveStick.currX = x;
          this.moveStick.currY = y;
        } else {
          const dx = x - this.player.x;
          const dy = y - this.player.y;
          if (Math.hypot(dx, dy) > 8) this.player.angle = Math.atan2(dy, dx);
        }
        return;
      }

      this.mousePos.x = x;
      this.mousePos.y = y;
      this.mousePos.active = true;
      const dx = x - this.player.x;
      const dy = y - this.player.y;
      this.player.angle = Math.atan2(dy, dx);
    }

    onPointerUp(e) {
      if (e.pointerType === 'touch') {
        const pid = e.pointerId !== undefined ? e.pointerId : 'touch0';
        this.touchPointers.delete(pid);
        if (this.moveStick.active && this.moveStick.pointerId === pid) {
          this.moveStick.active = false;
          this.moveStick.pointerId = null;
        }
        if (this.touchPointers.size === 0) {
          this.touchMove.active = false;
        }
      }
    }

    onPointerLeave() {
      this.mousePos.active = false;
      if (this.touchPointers.size === 0) {
        this.moveStick.active = false;
      }
    }

    start() {
      if (this.animId) cancelAnimationFrame(this.animId);

      const pSpawn = this.getSpawnCoordinates(0);
      this.player.x = pSpawn.x;
      this.player.y = pSpawn.y;
      this.player.invulnerableTimer = 180;

      this.bots.forEach((bot, idx) => {
        const bSpawn = this.getSpawnCoordinates(idx + 1);
        bot.x = bSpawn.x;
        bot.y = bSpawn.y;
        bot.invulnerableTimer = 120;
      });

      // Properly wire healthBonus, shield (capped <= 4!), threeWay, speedBoost, ammo
      if (this.loadout) {
        const bonusHearts = Math.min(3, Math.max(0, Number(this.loadout.healthBonus) || 0));
        if (this.loadout.health !== undefined) {
          this.player.health = this.loadout.health;
          this.player.maxHealth = Math.max(this.player.maxHealth, this.loadout.health);
        } else if (bonusHearts > 0) {
          this.player.maxHealth = 3 + bonusHearts;
          this.player.health = this.player.maxHealth;
        }
        if (this.loadout.shield !== undefined) {
          this.player.shield = Math.min(4, Math.max(0, Number(this.loadout.shield) || 0));
        }
        if (this.loadout.ammo !== undefined) {
          this.player.ammo = this.loadout.ammo;
          this.player.maxAmmo = Math.max(this.player.maxAmmo, this.loadout.ammo);
        }
        if (this.loadout.threeWay) {
          this.player.powerup = 'triple';
          this.player.powerupTimer = 540;
        } else if (this.loadout.powerup) {
          this.player.powerup = this.loadout.powerup;
          this.player.powerupTimer = this.loadout.powerupTimer || 360;
        }
        if (this.loadout.speedBoost) {
          this.player.speed = +(2.5 * (1 + Math.min(0.4, Number(this.loadout.speedBoost) || 0))).toFixed(2);
        }
        if (this.loadout.bonusText) {
          setTimeout(() => {
            this.floatingTexts.emit(this.player.x, this.player.y - 25, this.loadout.bonusText, '#fbbf24', 12);
          }, 300);
        }
      }

      const loop = () => {
        this.update();
        this.render();
        this.animId = requestAnimationFrame(loop);
      };
      this.animId = requestAnimationFrame(loop);
    }

    stop() {
      if (this.animId) {
        cancelAnimationFrame(this.animId);
        this.animId = null;
      }
      window.removeEventListener('keydown', this.onKeyDown);
      window.removeEventListener('keyup', this.onKeyUp);
      this.canvas.removeEventListener('pointerdown', this.onPointerDown);
      this.canvas.removeEventListener('pointermove', this.onPointerMove);
      window.removeEventListener('pointerup', this.onPointerUp);
      this.canvas.removeEventListener('pointerleave', this.onPointerLeave);
      this.canvas.removeEventListener('contextmenu', this.onContextMenu);
    }

    isWall(x, y, radius = 8) {
      const rect = this.canvas.getBoundingClientRect ? this.canvas.getBoundingClientRect() : { width: 600, height: 360 };
      const w = Math.max(280, rect.width || 600);
      const h = Math.max(160, rect.height || 360);
      const cellW = w / this.cols;
      const cellH = h / this.rows;

      if (x - radius < cellW || x + radius > w - cellW || y - radius < cellH || y + radius > h - cellH) {
        return true;
      }

      const minC = Math.max(0, Math.floor((x - radius) / cellW));
      const maxC = Math.min(this.cols - 1, Math.floor((x + radius) / cellW));
      const minR = Math.max(0, Math.floor((y - radius) / cellH));
      const maxR = Math.min(this.rows - 1, Math.floor((y + radius) / cellH));

      for (let r = minR; r <= maxR; r++) {
        for (let c = minC; c <= maxC; c++) {
          if (MAZE_MAP[r][c] === 1) {
            const nearestX = Math.max(c * cellW, Math.min(x, (c + 1) * cellW));
            const nearestY = Math.max(r * cellH, Math.min(y, (r + 1) * cellH));
            const distSq = (x - nearestX) * (x - nearestX) + (y - nearestY) * (y - nearestY);
            if (distSq < radius * radius - 0.05) return true;
          }
        }
      }
      return false;
    }

    hasLineOfSight(x1, y1, x2, y2) {
      const dist = Math.hypot(x2 - x1, y2 - y1);
      const steps = Math.max(2, Math.ceil(dist / 14));
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        if (this.isWall(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 3)) return false;
      }
      return true;
    }

    unstickEntity(entity) {
      if (!this.isWall(entity.x, entity.y, entity.radius * 0.6)) return;
      const rect = this.canvas.getBoundingClientRect ? this.canvas.getBoundingClientRect() : { width: 600, height: 360 };
      const w = Math.max(280, rect.width || 600);
      const h = Math.max(160, rect.height || 360);
      const cellW = w / this.cols;
      const cellH = h / this.rows;
      const c = Math.floor(entity.x / cellW);
      const r = Math.floor(entity.y / cellH);

      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 1 && nr < this.rows - 1 && nc >= 1 && nc < this.cols - 1 && MAZE_MAP[nr][nc] === 0) {
            entity.x = (nc + 0.5) * cellW;
            entity.y = (nr + 0.5) * cellH;
            return;
          }
        }
      }
    }

    firePlayerLaser() {
      if (this.player.respawnTimer > 0) return;
      if (this.player.ammo <= 0) {
        SoundFX.wrong();
        return;
      }
      this.player.ammo--;
      this.player.muzzleFlash = 4;
      SoundFX.laser();

      // Cryo Ice recoil impulse
      if (this.biome.friction > 0) {
        this.player.vx -= Math.cos(this.player.angle) * 0.45;
        this.player.vy -= Math.sin(this.player.angle) * 0.45;
      }

      const speed = 7.6;
      const bounces = this.biome.bounces || 1;
      if (this.player.powerup === 'triple') {
        [-0.20, 0, 0.20].forEach(offset => {
          const a = this.player.angle + offset;
          this.lasers.push({
            x: this.player.x + Math.cos(a) * 16,
            y: this.player.y + Math.sin(a) * 16,
            vx: Math.cos(a) * speed,
            vy: Math.sin(a) * speed,
            owner: 'player',
            color: '#ec4899',
            life: 70,
            bounces
          });
        });
      } else {
        this.lasers.push({
          x: this.player.x + Math.cos(this.player.angle) * 16,
          y: this.player.y + Math.sin(this.player.angle) * 16,
          vx: Math.cos(this.player.angle) * speed,
          vy: Math.sin(this.player.angle) * speed,
          owner: 'player',
          color: '#38bdf8',
          life: 70,
          bounces
        });
      }
    }

    fireBotLaser(bot) {
      if (bot.respawnTimer > 0) return;
      const speed = 6.2;
      bot.muzzleFlash = 4;
      this.lasers.push({
        x: bot.x + Math.cos(bot.angle) * 16,
        y: bot.y + Math.sin(bot.angle) * 16,
        vx: Math.cos(bot.angle) * speed,
        vy: Math.sin(bot.angle) * speed,
        owner: bot.id,
        color: bot.helmetColor,
        life: 60,
        bounces: this.biome.bounces || 1
      });
      if (!this.isPreview) SoundFX.laser();
    }

    addKillFeed(text) {
      this.killFeed.unshift({ text, timer: 180 });
      if (this.killFeed.length > 3) this.killFeed.pop();
    }

    getStandings() {
      const list = [{
        name: this.studentName,
        isPlayer: true,
        isAI: false,
        isGhost: false,
        kills: this.player.kills,
        metric: this.player.kills,
        statText: `${this.player.kills} KOs`
      }];
      this.bots.forEach(b => {
        list.push({
          name: b.name,
          isPlayer: false,
          isAI: Boolean(b.isAI),
          isGhost: Boolean(b.isGhost),
          kills: b.kills || 0,
          metric: b.kills || 0,
          statText: `${b.kills || 0} KOs`
        });
      });
      list.sort((a, b) => b.metric - a.metric);
      return list;
    }

    update() {
      this.time += 0.03;
      const rect = this.canvas.getBoundingClientRect ? this.canvas.getBoundingClientRect() : { width: 600, height: 360 };
      const w = Math.max(280, rect.width || 600);
      const h = Math.max(160, rect.height || 360);
      const cellW = w / this.cols;
      const cellH = h / this.rows;

      const dynamicRadius = Math.max(6, Math.min(cellW, cellH) * 0.35);
      this.player.radius = dynamicRadius;
      this.bots.forEach(b => { b.radius = dynamicRadius; });

      this.unstickEntity(this.player);
      this.bots.forEach(b => this.unstickEntity(b));

      // 1. Player Movement (with Biome Physics + Dash)
      if (this.player.invulnerableTimer > 0) this.player.invulnerableTimer--;
      if (this.player.phaseRipple > 0) this.player.phaseRipple--;
      if (this.player.dashCooldown > 0) this.player.dashCooldown--;
      if (this.player.dashTimer > 0) {
        this.player.dashTimer--;
        if (this.player.dashTimer % 2 === 0) this.particles.emit(this.player.x, this.player.y, 2, 'splash');
      }

      if (this.player.respawnTimer > 0) {
        this.player.respawnTimer--;
      } else {
        let moveX = 0;
        let moveY = 0;

        if (this.isPreview) {
          moveX = Math.cos(this.time * 2);
          moveY = Math.sin(this.time * 1.5);
          this.player.angle = Math.atan2(moveY, moveX);
          if (Math.sin(this.time * 4) > 0.96) this.firePlayerLaser();
        } else {
          if (this.keys['arrowleft'] || this.keys['a']) moveX -= 1;
          if (this.keys['arrowright'] || this.keys['d']) moveX += 1;
          if (this.keys['arrowup'] || this.keys['w']) moveY -= 1;
          if (this.keys['arrowdown'] || this.keys['s']) moveY += 1;

          if (this.moveStick.active) {
            const sdx = this.moveStick.currX - this.moveStick.originX;
            const sdy = this.moveStick.currY - this.moveStick.originY;
            if (Math.hypot(sdx, sdy) > 6) {
              moveX = sdx;
              moveY = sdy;
            }
          }

          if (!this.mousePos.active && (moveX !== 0 || moveY !== 0)) {
            this.player.angle = Math.atan2(moveY, moveX);
          }
        }

        const len = Math.hypot(moveX, moveY);
        const dashMult = this.player.dashTimer > 0 ? 2.55 : 1.0;
        const speedPowerMult = this.player.powerup === 'speed' ? 1.55 : 1.0;
        const spd = this.player.speed * speedPowerMult * dashMult;

        if (this.biome.friction > 0) {
          // Cryo-Ice Inertia: accumulate acceleration + low friction slide
          if (len > 0) {
            this.player.vx += (moveX / len) * 0.34 * speedPowerMult;
            this.player.vy += (moveY / len) * 0.34 * speedPowerMult;
            this.player.isMoving = true;
            this.player.walkCycle += 0.25;
          } else {
            this.player.isMoving = Math.hypot(this.player.vx, this.player.vy) > 0.25;
          }
          if (this.player.dashTimer > 0 && len > 0) {
            this.player.vx = (moveX / len) * spd;
            this.player.vy = (moveY / len) * spd;
          }
          this.player.vx *= this.biome.friction;
          this.player.vy *= this.biome.friction;
          const nextX = this.player.x + this.player.vx;
          const nextY = this.player.y + this.player.vy;
          if (!this.isWall(nextX, this.player.y, this.player.radius)) this.player.x = nextX;
          else this.player.vx = -this.player.vx * 0.3;
          if (!this.isWall(this.player.x, nextY, this.player.radius)) this.player.y = nextY;
          else this.player.vy = -this.player.vy * 0.3;
        } else {
          if (len > 0) {
            this.player.isMoving = true;
            this.player.walkCycle = (this.player.walkCycle || 0) + 0.25;
            const nextX = this.player.x + (moveX / len) * spd;
            const nextY = this.player.y + (moveY / len) * spd;
            if (!this.isWall(nextX, this.player.y, this.player.radius)) this.player.x = nextX;
            if (!this.isWall(this.player.x, nextY, this.player.radius)) this.player.y = nextY;
          } else {
            this.player.isMoving = false;
          }
        }

        // Singularity Gravity Well gentle inward pull near center
        if (this.biome.gravityWell && this.player.dashTimer <= 0) {
          const gdx = w * 0.5 - this.player.x;
          const gdy = h * 0.5 - this.player.y;
          const gdist = Math.hypot(gdx, gdy);
          if (gdist > 28 && gdist < Math.min(w, h) * 0.42) {
            const pull = 0.28 * (1 - gdist / (Math.min(w, h) * 0.42));
            const gx = this.player.x + (gdx / gdist) * pull;
            const gy = this.player.y + (gdy / gdist) * pull;
            if (!this.isWall(gx, this.player.y, this.player.radius)) this.player.x = gx;
            if (!this.isWall(this.player.x, gy, this.player.radius)) this.player.y = gy;
          }
        }

        if (this.player.muzzleFlash > 0) this.player.muzzleFlash--;
        this.player.rechargeTimer++;
        if (this.player.rechargeTimer > 32 && this.player.ammo < this.player.maxAmmo) {
          this.player.ammo++;
          this.player.rechargeTimer = 0;
        }
        if (this.player.powerupTimer > 0) {
          this.player.powerupTimer--;
          if (this.player.powerupTimer <= 0) this.player.powerup = null;
        }
      }

      // 2. Smart Corridor-Steering & LOS Bots
      this.bots.forEach(bot => {
        if (bot.invulnerableTimer > 0) bot.invulnerableTimer--;
        if (bot.phaseRipple > 0) bot.phaseRipple--;
        if (bot.respawnTimer > 0) { bot.respawnTimer--; return; }

        const distToPlayer = Math.hypot(this.player.x - bot.x, this.player.y - bot.y);
        const canSeePlayer = distToPlayer < 260 && this.player.respawnTimer <= 0 && this.hasLineOfSight(bot.x, bot.y, this.player.x, this.player.y);

        let desiredAngle = canSeePlayer
          ? Math.atan2(this.player.y - bot.y, this.player.x - bot.x)
          : bot.wanderAngle;

        // 5-ray feeler steering to avoid walking straight into maze walls
        const feelers = [0, 0.55, -0.55, 1.15, -1.15];
        let bestAngle = desiredAngle;
        let foundClear = false;
        for (let f = 0; f < feelers.length; f++) {
          const testA = desiredAngle + feelers[f];
          const probeX = bot.x + Math.cos(testA) * 20;
          const probeY = bot.y + Math.sin(testA) * 20;
          if (!this.isWall(probeX, probeY, bot.radius)) {
            bestAngle = testA;
            foundClear = true;
            break;
          }
        }
        if (!foundClear) {
          bot.wanderAngle += Math.PI * 0.72;
          bestAngle = bot.wanderAngle;
        } else if (!canSeePlayer && Math.random() < 0.03) {
          bot.wanderAngle = bestAngle + (Math.random() - 0.5) * 0.6;
        }

        bot.angle = canSeePlayer
          ? Math.atan2(this.player.y - bot.y, this.player.x - bot.x)
          : bestAngle;

        bot.isMoving = true;
        bot.walkCycle = (bot.walkCycle || 0) + 0.22;
        const nextBX = bot.x + Math.cos(bestAngle) * bot.speed;
        const nextBY = bot.y + Math.sin(bestAngle) * bot.speed;
        if (!this.isWall(nextBX, bot.y, bot.radius)) bot.x = nextBX;
        if (!this.isWall(bot.x, nextBY, bot.radius)) bot.y = nextBY;

        if (bot.muzzleFlash > 0) bot.muzzleFlash--;

        bot.shootCooldown--;
        if (bot.shootCooldown <= 0 && (canSeePlayer || (distToPlayer < 190 && this.biome.bounces >= 2)) && this.player.respawnTimer <= 0) {
          this.fireBotLaser(bot);
          bot.shootCooldown = Math.floor(Math.random() * 45 + 52);
        }
      });

      // 3. Soft Phase-Ghosting Repulsion
      const allEntities = [this.player, ...this.bots];
      for (let i = 0; i < allEntities.length; i++) {
        const e1 = allEntities[i];
        if (e1.respawnTimer > 0) continue;
        for (let j = i + 1; j < allEntities.length; j++) {
          const e2 = allEntities[j];
          if (e2.respawnTimer > 0) continue;
          let edx = e2.x - e1.x;
          let edy = e2.y - e1.y;
          let edist = Math.hypot(edx, edy);
          if (edist < 0.01) {
            edx = (Math.random() - 0.5) || 0.1;
            edy = (Math.random() - 0.5) || 0.1;
            edist = Math.hypot(edx, edy);
          }
          const minSep = e1.radius + e2.radius + 2;
          if (edist < minSep) {
            const overlap = (minSep - edist) * 0.18;
            const nx = edx / edist;
            const ny = edy / edist;
            if (!this.isWall(e1.x - nx * overlap, e1.y, e1.radius)) e1.x -= nx * overlap;
            if (!this.isWall(e1.x, e1.y - ny * overlap, e1.radius)) e1.y -= ny * overlap;
            if (!this.isWall(e2.x + nx * overlap, e2.y, e2.radius)) e2.x += nx * overlap;
            if (!this.isWall(e2.x, e2.y + ny * overlap, e2.radius)) e2.y += ny * overlap;
            e1.phaseRipple = 6;
            e2.phaseRipple = 6;
          }
        }
      }

      // 4. Powerups Pickup & Respawns
      this.powerups.forEach(pw => {
        if (!pw.active) {
          pw.respawnTimer--;
          if (pw.respawnTimer <= 0) pw.active = true;
          return;
        }
        const pwX = pw.gridX * cellW + cellW * 0.5;
        const pwY = pw.gridY * cellH + cellH * 0.5;

        if (this.player.respawnTimer <= 0 && Math.hypot(this.player.x - pwX, this.player.y - pwY) < 22) {
          pw.active = false;
          pw.respawnTimer = 400;
          this.applyPowerup(this.player, pw.type);
          SoundFX.powerupCollect();
          this.particles.emit(pwX, pwY, 14, 'sparkle');
        }
        this.bots.forEach(bot => {
          if (pw.active && bot.respawnTimer <= 0 && Math.hypot(bot.x - pwX, bot.y - pwY) < 22) {
            pw.active = false;
            pw.respawnTimer = 400;
            if (pw.type === 'shield') bot.shield = Math.min(2, bot.shield + 1);
            this.particles.emit(pwX, pwY, 8, 'sparkle');
          }
        });
      });

      // 5. Laser Simulation (with Singularity Gravity Bending + Wall Mirror Reflection!)
      for (let i = this.lasers.length - 1; i >= 0; i--) {
        const l = this.lasers[i];

        // Singularity Core gravitational deflection on laser bolts
        if (this.biome.gravityWell) {
          const gdx = w * 0.5 - l.x;
          const gdy = h * 0.5 - l.y;
          const r2 = Math.max(900, gdx * gdx + gdy * gdy);
          const dist = Math.sqrt(r2);
          const accel = 420 / r2;
          l.vx += (gdx / dist) * accel;
          l.vy += (gdy / dist) * accel;
        }

        const nextLX = l.x + l.vx;
        const nextLY = l.y + l.vy;
        l.life--;

        if (l.life <= 0) {
          this.lasers.splice(i, 1);
          continue;
        }

        // Specular axis-aware reflection against walls
        const hitX = this.isWall(nextLX, l.y, 4);
        const hitY = this.isWall(l.x, nextLY, 4);
        if (hitX || hitY || this.isWall(nextLX, nextLY, 4)) {
          if (l.bounces > 0) {
            l.bounces--;
            if (hitX) l.vx = -l.vx * 0.94;
            if (hitY) l.vy = -l.vy * 0.94;
            if (!hitX && !hitY) { l.vx = -l.vx * 0.94; l.vy = -l.vy * 0.94; }
            this.particles.emit(l.x, l.y, 4, 'dust');
          } else {
            this.particles.emit(l.x, l.y, 6, 'dust');
            this.lasers.splice(i, 1);
            continue;
          }
        } else {
          l.x = nextLX;
          l.y = nextLY;
        }

        if (l.owner !== 'player' && this.player.respawnTimer <= 0) {
          if (Math.hypot(this.player.x - l.x, this.player.y - l.y) < this.player.radius + 4) {
            this.lasers.splice(i, 1);
            this.hitEntity(this.player, 'player', l.owner);
            continue;
          }
        }

        for (const bot of this.bots) {
          if (l.owner !== bot.id && bot.respawnTimer <= 0) {
            if (Math.hypot(bot.x - l.x, bot.y - l.y) < bot.radius + 4) {
              this.lasers.splice(i, 1);
              this.hitEntity(bot, 'bot', l.owner);
              break;
            }
          }
        }
      }

      for (let i = this.killFeed.length - 1; i >= 0; i--) {
        this.killFeed[i].timer--;
        if (this.killFeed[i].timer <= 0) this.killFeed.splice(i, 1);
      }
    }

    applyPowerup(entity, type) {
      if (type === 'speed') {
        entity.powerup = 'speed';
        entity.powerupTimer = 320;
        this.floatingTexts.emit(entity.x, entity.y - 18, '⚡ SPEED BOOST!', '#eab308', 12);
      } else if (type === 'shield') {
        entity.shield = Math.min(3, entity.shield + 1);
        this.floatingTexts.emit(entity.x, entity.y - 18, '🛡️ KINETIC SHIELD!', '#00f2fe', 12);
      } else if (type === 'triple') {
        entity.powerup = 'triple';
        entity.powerupTimer = 320;
        this.floatingTexts.emit(entity.x, entity.y - 18, '💥 3-WAY BLASTER!', '#ec4899', 12);
      } else if (type === 'emp') {
        SoundFX.explosion();
        this.particles.emit(entity.x, entity.y, 25, 'sparkle');
        this.floatingTexts.emit(entity.x, entity.y - 18, '💣 GRAVITON EMP BLAST!', '#a855f7', 13);
        this.shake = 10;
        this.bots.forEach(bot => {
          if (Math.hypot(bot.x - entity.x, bot.y - entity.y) < 150) {
            this.hitEntity(bot, 'bot', 'player');
          }
        });
      }
    }

    hitEntity(entity, type, attackerId = null) {
      if (entity.invulnerableTimer > 0) {
        this.floatingTexts.emit(entity.x, entity.y - 16, '🛡️ IMMUNE!', '#fbbf24', 11);
        return;
      }

      if (entity.shield > 0) {
        entity.shield--;
        SoundFX.hit();
        this.particles.emit(entity.x, entity.y, 10, 'sparkle');
        this.floatingTexts.emit(entity.x, entity.y - 16, '🛡️ BLOCKED!', '#00f2fe', 11);
        return;
      }

      entity.health--;
      SoundFX.hit();
      this.particles.emit(entity.x, entity.y, 12, 'sparkle');
      this.floatingTexts.emit(entity.x, entity.y - 16, '-1 HP 💥', '#ef4444', 12);

      if (entity.health <= 0) {
        SoundFX.explosion();
        this.particles.emit(entity.x, entity.y, 30, 'sparkle');
        this.shake = 8;
        entity.respawnTimer = 180;
        entity.health = entity.maxHealth || 3;

        if (type === 'player') {
          const pSpawn = this.getSpawnCoordinates(Math.floor(Math.random() * 4));
          entity.x = pSpawn.x;
          entity.y = pSpawn.y;
          entity.shield = 1;
          entity.invulnerableTimer = 180;
          const killerBot = this.bots.find(b => b.id === attackerId);
          if (killerBot) killerBot.kills = (killerBot.kills || 0) + 1;
          this.addKillFeed(killerBot ? `💀 Tagged by ${killerBot.name}!` : `💀 You were tagged!`);
          this.floatingTexts.emit(entity.x, entity.y - 20, '🔄 RESPAWNING...', '#f87171', 12);
        } else {
          const bSpawn = this.getSpawnCoordinates((entity.id + Math.floor(Math.random() * 3)) % 4);
          entity.x = bSpawn.x;
          entity.y = bSpawn.y;
          entity.invulnerableTimer = 120;

          if (attackerId === 'player') {
            this.player.kills++;
            this.addKillFeed(`💥 Blasted ${entity.name}! (+150 PTS)`);
            this.floatingTexts.emit(this.player.x, this.player.y - 20, '👑 ELIMINATED! +150 PTS', '#fbbf24', 13);
            SoundFX.victory();
          } else {
            const killerBot = this.bots.find(b => b.id === attackerId);
            if (killerBot) killerBot.kills = (killerBot.kills || 0) + 1;
            this.addKillFeed(`⚡ ${entity.name} was tagged!`);
          }
        }
      }
    }

    render() {
      const { ctx, w, h } = setupHiDpi(this.canvas);
      const cellW = w / this.cols;
      const cellH = h / this.rows;

      ctx.save();
      if (this.shake > 0) {
        ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
        this.shake *= 0.85;
        if (this.shake < 0.5) this.shake = 0;
      }

      // 1. Biome Background & Grid
      ctx.fillStyle = this.biome.bg;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = this.biome.grid;
      ctx.lineWidth = 1;
      for (let c = 0; c <= this.cols; c++) {
        ctx.beginPath(); ctx.moveTo(c * cellW, 0); ctx.lineTo(c * cellW, h); ctx.stroke();
      }
      for (let r = 0; r <= this.rows; r++) {
        ctx.beginPath(); ctx.moveTo(0, r * cellH); ctx.lineTo(w, r * cellH); ctx.stroke();
      }

      // Singularity Gravity Well Visual Vortex
      if (this.biome.gravityWell) {
        ctx.save();
        const cx = w * 0.5, cy = h * 0.5;
        const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 78);
        grad.addColorStop(0, 'rgba(168, 85, 247, 0.55)');
        grad.addColorStop(0.5, 'rgba(236, 72, 153, 0.16)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, 78, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(216, 180, 254, 0.5)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 34, 16, this.time * 2.5, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#020617';
        ctx.beginPath();
        ctx.arc(cx, cy, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 2. Render Maze Walls with Biome Style
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (MAZE_MAP[r][c] === 1) {
            const wx = c * cellW;
            const wy = r * cellH;
            ctx.fillStyle = this.biome.wallFill;
            ctx.beginPath();
            ctx.roundRect(wx + 1, wy + 1, cellW - 2, cellH - 2, 4);
            ctx.fill();
            ctx.strokeStyle = this.biome.wallStroke;
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.fillStyle = this.biome.wallAccent;
            ctx.fillRect(wx + 3, wy + 3, cellW - 6, cellH - 6);
          }
        }
      }

      // 3. Render Powerup Supply Crates
      this.powerups.forEach(pw => {
        if (!pw.active) return;
        const pwX = pw.gridX * cellW + cellW * 0.5;
        const pwY = pw.gridY * cellH + cellH * 0.5 + Math.sin(this.time * 4) * 3;
        ctx.save();
        ctx.fillStyle = pw.color;
        ctx.globalAlpha = 0.25;
        ctx.beginPath();
        ctx.ellipse(pwX, pwY + 12, 14, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;

        ctx.shadowColor = pw.color;
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = pw.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(pwX - 11, pwY - 11, 22, 22, 5);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = pw.color;
        ctx.beginPath();
        ctx.arc(pwX, pwY, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        const label = pw.type === 'speed' ? '⚡ SPEED' :
                      pw.type === 'shield' ? '🛡️ SHIELD' :
                      pw.type === 'triple' ? '💥 3-WAY' : '💣 EMP';
        ctx.fillText(label, pwX, pwY - 16);
        ctx.restore();
      });

      // 4. Render Lasers
      this.lasers.forEach(l => {
        ctx.save();
        ctx.shadowColor = l.color;
        ctx.shadowBlur = 8;
        ctx.strokeStyle = l.color;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(l.x, l.y);
        ctx.lineTo(l.x - l.vx * 1.5, l.y - l.vy * 1.5);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(l.x, l.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 5. Render Bots / Classmates
      this.bots.forEach(bot => {
        if (bot.respawnTimer > 0) return;
        this.drawBattleAvatar(ctx, bot, false);
      });

      // 6. Render Player
      if (this.player.respawnTimer <= 0) {
        this.drawBattleAvatar(ctx, this.player, true);

        if (!this.isPreview && this.mousePos.active) {
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(this.player.x + Math.cos(this.player.angle) * 16, this.player.y + Math.sin(this.player.angle) * 16);
          ctx.lineTo(this.mousePos.x, this.mousePos.y);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(this.mousePos.x, this.mousePos.y, 8, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(this.mousePos.x, this.mousePos.y, 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 7. Particles & Floating Combat Text
      this.particles.updateAndDraw(ctx);
      this.floatingTexts.updateAndDraw(ctx);
      ctx.restore();

      // 8. HUD & Multi-Touch Dual-Stick Controls
      this.drawBattleHUD(ctx, w, h);
      if (!this.isPreview) {
        this.drawVirtualControls(ctx, w, h);
      }
    }

    drawBattleAvatar(ctx, entity, isPlayer = false) {
      const {
        x, y, angle, name, health, maxHealth = 3, shield,
        characterType, helmetColor, coatColor,
        walkCycle = 0, isMoving = false, muzzleFlash = 0,
        invulnerableTimer = 0, phaseRipple = 0
      } = entity;

      ctx.save();
      ctx.translate(x, y);

      if (phaseRipple > 0) {
        ctx.save();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, (entity.radius || 10) + 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.beginPath();
      ctx.ellipse(0, 11, 14, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      const legOffset = isMoving ? Math.sin(walkCycle) * 4 : 0;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.roundRect(-8, 6 + legOffset, 6, 9, 3); ctx.fill();
      ctx.fillStyle = helmetColor;
      ctx.fillRect(-8, 12 + legOffset, 6, 3);

      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.roundRect(2, 6 - legOffset, 6, 9, 3); ctx.fill();
      ctx.fillStyle = helmetColor;
      ctx.fillRect(2, 12 - legOffset, 6, 3);

      const bodyBaseColor = coatColor || helmetColor;
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.roundRect(-10, -4, 20, 14, 5); ctx.fill();
      ctx.fillStyle = bodyBaseColor;
      ctx.beginPath(); ctx.roundRect(-8, -2, 16, 9, 3); ctx.fill();

      ctx.fillStyle = isPlayer ? '#38bdf8' : helmetColor;
      ctx.beginPath(); ctx.arc(0, 2, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(0, 2, 1.2, 0, Math.PI * 2); ctx.fill();

      // Blaster Rifle
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.roundRect(6, 4, 15, 6, 2); ctx.fill();
      ctx.fillStyle = isPlayer ? '#38bdf8' : helmetColor;
      ctx.fillRect(10, 5, 8, 2);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(18, 5, 7, 4);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.arc(8, 4, 3, 0, Math.PI * 2); ctx.arc(15, 6, 2.5, 0, Math.PI * 2); ctx.fill();

      if (muzzleFlash > 0) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(26, 7, 5 + muzzleFlash, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // Chibi Head
      ctx.fillStyle = '#fed7aa';
      ctx.beginPath(); ctx.arc(0, -9, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(244, 63, 94, 0.45)';
      ctx.beginPath();
      ctx.ellipse(-8, -6, 2.8, 1.6, 0, 0, Math.PI * 2);
      ctx.ellipse(8, -6, 2.8, 1.6, 0, 0, Math.PI * 2);
      ctx.fill();

      const eyeLookX = Math.cos(angle) * 1.5;
      const eyeLookY = Math.sin(angle) * 1.0;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-5 + eyeLookX, -10 + eyeLookY, 3, 0, Math.PI * 2);
      ctx.arc(5 + eyeLookX, -10 + eyeLookY, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isPlayer ? '#0284c7' : helmetColor;
      ctx.beginPath();
      ctx.arc(-5 + eyeLookX, -9.5 + eyeLookY, 2, 0, Math.PI * 2);
      ctx.arc(5 + eyeLookX, -9.5 + eyeLookY, 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-6 + eyeLookX, -11 + eyeLookY, 1.2, 0, Math.PI * 2);
      ctx.arc(4 + eyeLookX, -11 + eyeLookY, 1.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-8, -14); ctx.lineTo(-2, -13);
      ctx.moveTo(8, -14); ctx.lineTo(2, -13);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -5, 2.5, 0.1, Math.PI - 0.1);
      ctx.stroke();

      if (characterType === 'player' || isPlayer) {
        ctx.fillStyle = '#4f46e5';
        ctx.beginPath();
        ctx.moveTo(-13, -13); ctx.lineTo(-16, -21); ctx.lineTo(-8, -19); ctx.lineTo(-3, -24);
        ctx.lineTo(3, -20); ctx.lineTo(10, -23); ctx.lineTo(13, -15); ctx.lineTo(13, -9);
        ctx.lineTo(10, -14); ctx.lineTo(-10, -14); ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#00f2fe';
        ctx.lineWidth = 1.6;
        ctx.fillStyle = 'rgba(0, 242, 254, 0.35)';
        ctx.beginPath(); ctx.roundRect(2, -13, 8, 7, 2); ctx.fill(); ctx.stroke();
      } else if (characterType === 'newton') {
        ctx.fillStyle = '#f1f5f9';
        [[-13, -11, 4.5], [13, -11, 4.5], [-5, -20, 5], [5, -20, 5], [0, -21, 5]].forEach(c => {
          ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, Math.PI * 2); ctx.fill();
        });
      } else if (characterType === 'galileo') {
        ctx.fillStyle = '#78350f';
        ctx.beginPath(); ctx.arc(0, -15, 12, Math.PI, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(0, -4, 6, 0, Math.PI); ctx.fill();
      } else if (characterType === 'kepler') {
        ctx.fillStyle = 'rgba(16, 185, 129, 0.25)';
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(0, -9, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (characterType === 'curie') {
        ctx.fillStyle = '#a855f7';
        ctx.beginPath(); ctx.arc(0, -14, 12, Math.PI, Math.PI * 2); ctx.fill();
        ctx.fillRect(-12, -14, 4, 9);
        ctx.fillRect(8, -14, 4, 9);
      }

      if (shield > 0) {
        ctx.save();
        const shieldPulse = Math.sin(this.time * 6) * 1.5;
        ctx.strokeStyle = '#00f2fe';
        ctx.lineWidth = 2.5;
        ctx.fillStyle = 'rgba(0, 242, 254, 0.18)';
        ctx.beginPath(); ctx.arc(0, 0, 21 + shieldPulse, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      if (invulnerableTimer > 0) {
        ctx.save();
        const pulse = Math.sin(this.time * 8) * 2;
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.2;
        ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
        ctx.beginPath(); ctx.arc(0, 0, 22 + pulse, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath(); ctx.roundRect(-15, -28, 30, 5, 2.5); ctx.fill();
      const healthPct = Math.max(0, health / maxHealth);
      ctx.fillStyle = healthPct > 0.5 ? '#10b981' : healthPct > 0.25 ? '#f59e0b' : '#ef4444';
      ctx.beginPath(); ctx.roundRect(-14, -27, 28 * healthPct, 3, 1.5); ctx.fill();

      ctx.font = 'bold 9px monospace';
      ctx.fillStyle = isPlayer ? '#38bdf8' : (entity.isGhost ? '#d8b4fe' : '#e2e8f0');
      ctx.textAlign = 'center';
      ctx.fillText(String(name || '').slice(0, 14), 0, -32);
      ctx.restore();
    }

    drawBattleHUD(ctx, w, h) {
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.beginPath();
      ctx.roundRect(10, 10, 185, 32, 10);
      ctx.fill();

      let hearts = '';
      for (let i = 0; i < Math.min(6, this.player.health); i++) hearts += '❤️';
      ctx.font = '11px system-ui';
      ctx.textAlign = 'left';
      ctx.fillText(hearts || '💀', 16, 29);

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(`⚡${this.player.ammo}  🛡️${this.player.shield}`, 96, 29);

      // Center Kills + Active Biome Badge
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.beginPath();
      ctx.roundRect(w * 0.5 - 105, 8, 210, 32, 9);
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`🏆 KILLS: ${this.player.kills}`, w * 0.5, 20);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 8px monospace';
      ctx.fillText(this.biome.label, w * 0.5, 33);

      // Kill Feed (Top Right)
      ctx.textAlign = 'right';
      this.killFeed.forEach((item, idx) => {
        ctx.fillStyle = `rgba(15, 23, 42, ${Math.min(1, item.timer / 40)})`;
        ctx.beginPath();
        ctx.roundRect(w - 225, 10 + idx * 24, 215, 20, 6);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(item.text, w - 16, 24 + idx * 24);
      });

      // Radar
      const radarW = 84;
      const radarH = 54;
      const radarX = w - radarW - 12;
      const radarY = h - radarH - 82;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(radarX, radarY, radarW, radarH, 6);
      ctx.fill();
      ctx.stroke();

      const scaleX = radarW / w;
      const scaleY = radarH / h;
      this.bots.forEach(b => {
        if (b.respawnTimer > 0) return;
        ctx.fillStyle = b.helmetColor || '#ef4444';
        ctx.beginPath();
        ctx.arc(radarX + b.x * scaleX, radarY + b.y * scaleY, 2.3, 0, Math.PI * 2);
        ctx.fill();
      });
      if (this.player.respawnTimer <= 0) {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(radarX + this.player.x * scaleX, radarY + this.player.y * scaleY, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.font = 'bold 7px monospace';
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'left';
      ctx.fillText('📡 RADAR', radarX + 4, radarY + 9);

      if (!this.isPreview) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
        ctx.beginPath();
        ctx.roundRect(w * 0.5 - 165, h - 26, 330, 20, 6);
        ctx.fill();
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('WASD: Move • Click/Space: Fire • Shift/Right-Click: Dash', w * 0.5, h - 16);
      }
      ctx.restore();
    }

    drawVirtualControls(ctx, w, h) {
      ctx.save();
      const btns = this.getButtonCoords(w, h);

      // Virtual FIRE button (exact hit-test coords)
      ctx.fillStyle = 'rgba(236, 72, 153, 0.8)';
      ctx.beginPath();
      ctx.arc(btns.fireX, btns.fireY, btns.fireR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px system-ui';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('FIRE ⚡', btns.fireX, btns.fireY);

      // Virtual DASH button
      const dashReady = this.player.dashCooldown <= 0;
      ctx.fillStyle = dashReady ? 'rgba(56, 189, 248, 0.8)' : 'rgba(51, 65, 85, 0.75)';
      ctx.beginPath();
      ctx.arc(btns.dashX, btns.dashY, btns.dashR, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = dashReady ? '#e0f2fe' : '#64748b';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 9px system-ui';
      ctx.fillText(dashReady ? 'DASH 💨' : `${Math.ceil(this.player.dashCooldown / 60)}s`, btns.dashX, btns.dashY);

      // Active Left Virtual Thumbstick Visual (Touch)
      if (this.moveStick.active) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.moveStick.originX, this.moveStick.originY, 34, 0, Math.PI * 2);
        ctx.stroke();
        const dx = this.moveStick.currX - this.moveStick.originX;
        const dy = this.moveStick.currY - this.moveStick.originY;
        const dist = Math.min(28, Math.hypot(dx, dy));
        const ang = Math.atan2(dy, dx);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
        ctx.beginPath();
        ctx.arc(this.moveStick.originX + Math.cos(ang) * dist, this.moveStick.originY + Math.sin(ang) * dist, 14, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // ----------------------------------------------------------------------------
  // Game 4: VECTOR SIEGE (Strike & Shield 2D Kinematics Artillery Duel)
  // ----------------------------------------------------------------------------
  class VectorSiegeArena {
    constructor(canvas, isPreview = false, options = {}) {
      this.canvas = canvas;
      this.isPreview = isPreview;
      this.options = options || {};
      this.animId = null;
      this.time = 0;
      this.shake = 0;

      this.currentRound = this.options.currentRound || 1;
      this.correctCount = this.options.correctCount || 0;
      this.studentName = this.options.studentName || 'You';
      this.contingencyMode = this.options.contingencyMode || 'solo_ai';

      this.shields = Math.min(4, Math.max(1, 1 + Math.floor(this.correctCount / 2)));
      this.clusterUnlocked = this.correctCount >= 3;
      this.ammo = 10 + this.correctCount * 3;
      this.siegeScore = 0;
      this.hits = 0;
      this.parries = 0;

      // Launch Angle (deg) & Velocity (m/s scaled to canvas)
      this.angleDeg = 46;
      this.launchSpeed = 66;
      this.wind = +((Math.sin(this.currentRound * 1.7) * 2.8)).toFixed(1);
      this.gravity = 0.24;

      this.projectiles = [];
      this.enemyProjectiles = [];
      this.particles = new ParticleEmitter();
      this.floatingTexts = new FloatingTextEmitter();
      this.fireCooldown = 0;
      this.pulseShieldTimer = 0;
      this.pulseShieldCooldown = 0;
      this.enemyAttackTimer = 170;
      this.aimDrag = { active: false, startX: 0, startY: 0 };

      // Populate 3 Rival Fortresses (Classmates / Ghosts / Adaptive Physicist AI)
      const rivals = resolveArenaRivals(this.options.rivals, 3).slice(0, 3);
      this.fortresses = rivals.map((r, idx) => ({
        id: idx + 1,
        name: r.displayTag && !r.isAI ? `${r.name.split(' ')[0]} ${r.displayTag}` : r.name,
        isGhost: Boolean(r.isGhost),
        isAI: Boolean(r.isAI),
        color: r.helmetColor || ['#06b6d4', '#ec4899', '#f59e0b'][idx % 3],
        hp: 3,
        maxHp: 3,
        shield: r.accuracyPct >= 78 ? 1 : 0,
        respawnTimer: 0,
        xFrac: 0.62 + idx * 0.14,
        yFrac: [0.70, 0.56, 0.74][idx % 3],
        score: Math.round((r.accuracyPct || 65) * 4)
      }));

      this.onKeyDown = this.onKeyDown.bind(this);
      this.onPointerDown = this.onPointerDown.bind(this);
      this.onPointerMove = this.onPointerMove.bind(this);
      this.onPointerUp = this.onPointerUp.bind(this);
      if (!this.isPreview) {
        window.addEventListener('keydown', this.onKeyDown);
        this.canvas.addEventListener('pointerdown', this.onPointerDown);
        window.addEventListener('pointermove', this.onPointerMove);
        window.addEventListener('pointerup', this.onPointerUp);
      }
    }

    onKeyDown(e) {
      if (this.isPreview) return;
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') {
        e.preventDefault();
        this.angleDeg = Math.min(78, this.angleDeg + 3);
      } else if (k === 's' || e.key === 'ArrowDown') {
        e.preventDefault();
        this.angleDeg = Math.max(15, this.angleDeg - 3);
      } else if (k === 'd' || e.key === 'ArrowRight') {
        e.preventDefault();
        this.launchSpeed = Math.min(95, this.launchSpeed + 3);
      } else if (k === 'a' || e.key === 'ArrowLeft') {
        e.preventDefault();
        this.launchSpeed = Math.max(35, this.launchSpeed - 3);
      } else if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        this.fireShell();
      } else if (k === 'e' || e.key === 'Shift') {
        e.preventDefault();
        this.triggerPulseShield();
      }
    }

    getVirtualButtons(w, h) {
      return {
        fireX: w - 50, fireY: h - 46, fireR: 27,
        shieldX: w - 118, shieldY: h - 44, shieldR: 22
      };
    }

    onPointerDown(e) {
      const rect = this.canvas.getBoundingClientRect ? this.canvas.getBoundingClientRect() : { left: 0, top: 0, width: 600, height: 360 };
      const w = Math.max(280, rect.width || 600);
      const h = Math.max(160, rect.height || 360);
      const x = (e.clientX || 0) - (rect.left || 0);
      const y = (e.clientY || 0) - (rect.top || 0);
      const btns = this.getVirtualButtons(w, h);

      if (Math.hypot(x - btns.fireX, y - btns.fireY) <= btns.fireR + 10) {
        this.fireShell();
        return;
      }
      if (Math.hypot(x - btns.shieldX, y - btns.shieldY) <= btns.shieldR + 10) {
        this.triggerPulseShield();
        return;
      }
      this.aimDrag = { active: true, startX: x, startY: y };
      this.updateAimFromPoint(x, y, w, h);
    }

    onPointerMove(e) {
      if (!this.aimDrag.active) return;
      const rect = this.canvas.getBoundingClientRect ? this.canvas.getBoundingClientRect() : { left: 0, top: 0, width: 600, height: 360 };
      const w = Math.max(280, rect.width || 600);
      const h = Math.max(160, rect.height || 360);
      const x = (e.clientX || 0) - (rect.left || 0);
      const y = (e.clientY || 0) - (rect.top || 0);
      this.updateAimFromPoint(x, y, w, h);
    }

    onPointerUp() {
      if (this.aimDrag.active) {
        this.aimDrag.active = false;
        this.fireShell();
      }
    }

    updateAimFromPoint(x, y, w, h) {
      const originX = w * 0.12;
      const originY = h * 0.72;
      const dx = Math.max(20, x - originX);
      const dy = Math.max(10, originY - y);
      const deg = Math.round((Math.atan2(dy, dx) * 180) / Math.PI);
      this.angleDeg = Math.max(15, Math.min(78, deg));
      const mag = Math.hypot(x - originX, y - originY);
      this.launchSpeed = Math.max(35, Math.min(95, Math.round((mag / Math.max(180, w * 0.65)) * 65 + 35)));
    }

    triggerPulseShield() {
      if (this.pulseShieldCooldown > 0) return false;
      this.pulseShieldTimer = 45;
      this.pulseShieldCooldown = 140;
      SoundFX.powerup();
      const rect = this.canvas.getBoundingClientRect ? this.canvas.getBoundingClientRect() : { width: 600, height: 360 };
      this.floatingTexts.emit((rect.width || 600) * 0.14, (rect.height || 360) * 0.56, '🛡️ FARADAY PULSE!', '#22d3ee', 12);
      return true;
    }

    fireShell() {
      if (this.fireCooldown > 0 || this.ammo <= 0) return false;
      const rect = this.canvas.getBoundingClientRect ? this.canvas.getBoundingClientRect() : { width: 600, height: 360 };
      const w = Math.max(280, rect.width || 600);
      const h = Math.max(160, rect.height || 360);
      const ox = w * 0.12 + 12;
      const oy = h * 0.72 - 14;

      this.ammo--;
      this.fireCooldown = 28;
      const rad = (this.angleDeg * Math.PI) / 180;
      const vScale = (this.launchSpeed / 100) * Math.max(8.8, w * 0.0145);
      const offsets = this.clusterUnlocked ? [-0.07, 0, 0.07] : [0];
      offsets.forEach((off, idx) => {
        this.projectiles.push({
          x: ox, y: oy,
          vx: Math.cos(rad + off) * vScale,
          vy: -Math.sin(rad + off) * vScale,
          color: this.clusterUnlocked ? '#f472b6' : '#38bdf8',
          radius: idx === 1 || !this.clusterUnlocked ? 5 : 4,
          life: 220
        });
      });
      SoundFX.laser();
      return true;
    }

    getStandings() {
      const list = [{
        name: this.studentName,
        isPlayer: true,
        isAI: false,
        isGhost: false,
        metric: this.siegeScore,
        statText: `${this.siegeScore} Siege Pts`
      }];
      this.fortresses.forEach(f => {
        list.push({
          name: f.name,
          isPlayer: false,
          isAI: f.isAI,
          isGhost: f.isGhost,
          metric: f.score,
          statText: `${f.score} Siege Pts`
        });
      });
      list.sort((a, b) => b.metric - a.metric);
      return list;
    }

    start() {
      if (this.animId) cancelAnimationFrame(this.animId);
      const loop = () => {
        this.update();
        this.render();
        this.animId = requestAnimationFrame(loop);
      };
      this.animId = requestAnimationFrame(loop);
    }

    stop() {
      if (this.animId) {
        cancelAnimationFrame(this.animId);
        this.animId = null;
      }
      window.removeEventListener('keydown', this.onKeyDown);
      this.canvas.removeEventListener('pointerdown', this.onPointerDown);
      window.removeEventListener('pointermove', this.onPointerMove);
      window.removeEventListener('pointerup', this.onPointerUp);
    }

    update() {
      this.time += 0.03;
      const rect = this.canvas.getBoundingClientRect ? this.canvas.getBoundingClientRect() : { width: 600, height: 360 };
      const w = Math.max(280, rect.width || 600);
      const h = Math.max(160, rect.height || 360);

      if (this.fireCooldown > 0) this.fireCooldown--;
      if (this.pulseShieldTimer > 0) this.pulseShieldTimer--;
      if (this.pulseShieldCooldown > 0) this.pulseShieldCooldown--;
      if (this.shake > 0) this.shake *= 0.85;

      if (this.isPreview) {
        this.angleDeg = 42 + Math.sin(this.time * 1.4) * 14;
        if (Math.sin(this.time * 2.2) > 0.96) this.fireShell();
      }

      this.fortresses.forEach(f => {
        if (f.respawnTimer > 0) {
          f.respawnTimer--;
          if (f.respawnTimer === 0) f.hp = f.maxHp;
        }
      });

      // Rival counter-strike mortar
      if (!this.isPreview) {
        this.enemyAttackTimer--;
        if (this.enemyAttackTimer <= 0) {
          this.enemyAttackTimer = 230 + Math.floor(Math.random() * 100);
          const activeForts = this.fortresses.filter(f => f.respawnTimer <= 0);
          if (activeForts.length > 0) {
            const shooter = activeForts[Math.floor(Math.random() * activeForts.length)];
            const fx = w * shooter.xFrac;
            const fy = h * shooter.yFrac - 12;
            const tx = w * 0.12;
            const ty = h * 0.72;
            const flight = 85;
            this.enemyProjectiles.push({
              x: fx, y: fy,
              vx: (tx - fx) / flight,
              vy: ((ty - fy) - 0.5 * this.gravity * flight * flight) / flight,
              color: shooter.color,
              life: 160
            });
          }
        }
      }

      // Player projectiles kinematics
      for (let i = this.projectiles.length - 1; i >= 0; i--) {
        const p = this.projectiles[i];
        p.vx += this.wind * 0.008;
        p.vy += this.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.life--;

        let hit = false;
        for (const f of this.fortresses) {
          if (f.respawnTimer > 0) continue;
          const fx = w * f.xFrac;
          const fy = h * f.yFrac;
          const dist = Math.hypot(p.x - fx, p.y - fy);
          if (dist < 24) {
            hit = true;
            if (f.shield > 0) {
              f.shield--;
              this.siegeScore += 80;
              this.floatingTexts.emit(fx, fy - 24, '🛡️ SHIELD CRACKED! +80', '#38bdf8', 11);
            } else {
              const bullseye = dist < 12;
              const pts = bullseye ? 250 : 150;
              this.siegeScore += pts;
              this.hits++;
              f.hp--;
              this.shake = 6;
              this.particles.emit(fx, fy, 18, 'sparkle');
              this.floatingTexts.emit(fx, fy - 24, bullseye ? `💥 BULLSEYE +${pts}` : `🔥 HIT +${pts}`, '#fbbf24', 12);
              SoundFX.explosion();
              if (f.hp <= 0) {
                f.respawnTimer = 180;
                this.siegeScore += 100;
                this.floatingTexts.emit(fx, fy - 40, `🏰 ${f.name} DESTROYED! +100`, '#4ade80', 12);
              }
            }
            break;
          }
        }

        if (hit || p.y > h * 0.86 || p.x > w + 20 || p.x < -20 || p.life <= 0) {
          if (!hit && p.y > h * 0.82) this.particles.emit(p.x, h * 0.82, 5, 'dust');
          this.projectiles.splice(i, 1);
        }
      }

      // Enemy counter-strikes
      const px = w * 0.12;
      const py = h * 0.72;
      for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
        const ep = this.enemyProjectiles[i];
        ep.vy += this.gravity;
        ep.x += ep.vx;
        ep.y += ep.vy;
        ep.life--;

        if (Math.hypot(ep.x - px, ep.y - py) < 28) {
          this.enemyProjectiles.splice(i, 1);
          if (this.pulseShieldTimer > 0) {
            this.parries++;
            this.siegeScore += 75;
            this.floatingTexts.emit(px + 20, py - 28, '🛡️ PARRY +75!', '#4ade80', 13);
            this.particles.emit(px, py - 10, 14, 'sparkle');
            SoundFX.powerupCollect();
          } else if (this.shields > 0) {
            this.shields--;
            this.floatingTexts.emit(px + 18, py - 28, '🛡️ SHIELD ABSORBED!', '#38bdf8', 11);
            SoundFX.hit();
          } else {
            this.siegeScore = Math.max(0, this.siegeScore - 40);
            this.shake = 5;
            this.floatingTexts.emit(px + 18, py - 28, '💥 -40 PTS HIT!', '#fb7185', 11);
            SoundFX.wrong();
          }
          continue;
        }
        if (ep.y > h * 0.88 || ep.life <= 0) this.enemyProjectiles.splice(i, 1);
      }
    }

    render() {
      const { ctx, w, h } = setupHiDpi(this.canvas);
      ctx.save();
      if (this.shake > 0.4) {
        ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
      }

      // Sky & Twilight Battlefield Gradient
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#090d1e');
      sky.addColorStop(0.55, '#1e1b4b');
      sky.addColorStop(1, '#0f172a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Terrain Ridge
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.74);
      ctx.lineTo(w * 0.25, h * 0.74);
      ctx.quadraticCurveTo(w * 0.44, h * 0.88, w * 0.56, h * 0.78);
      ctx.lineTo(w * 0.76, h * 0.58);
      ctx.lineTo(w, h * 0.76);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Player Bastion (Left)
      const px = w * 0.12;
      const py = h * 0.72;
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(px - 22, py - 14, 44, 24, 6);
      ctx.fill();
      ctx.stroke();

      // Cannon Barrel
      const rad = (this.angleDeg * Math.PI) / 180;
      ctx.save();
      ctx.translate(px, py - 10);
      ctx.rotate(-rad);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.roundRect(0, -4, 24, 8, 3);
      ctx.fill();
      ctx.restore();

      // Active Faraday Shield Arc
      if (this.shields > 0 || this.pulseShieldTimer > 0) {
        ctx.save();
        ctx.strokeStyle = this.pulseShieldTimer > 0 ? '#4ade80' : '#22d3ee';
        ctx.lineWidth = this.pulseShieldTimer > 0 ? 4 : 2.2;
        ctx.beginPath();
        ctx.arc(px, py - 6, 34, -Math.PI * 0.75, Math.PI * 0.1);
        ctx.stroke();
        ctx.restore();
      }

      // Short initial tangent preview arc (25% of flight so wind/gravity still matter!)
      if (!this.isPreview) {
        const vScale = (this.launchSpeed / 100) * Math.max(8.8, w * 0.0145);
        let sx = px + 12, sy = py - 14;
        let svx = Math.cos(rad) * vScale, svy = -Math.sin(rad) * vScale;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.7)';
        for (let step = 0; step < 8; step++) {
          svx += this.wind * 0.008;
          svy += this.gravity;
          sx += svx * 2;
          sy += svy * 2;
          ctx.beginPath();
          ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Rival Fortresses
      this.fortresses.forEach(f => {
        const fx = w * f.xFrac;
        const fy = h * f.yFrac;
        ctx.save();
        if (f.respawnTimer > 0) ctx.globalAlpha = 0.3;
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = f.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(fx - 18, fy - 14, 36, 26, 5);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(fx, fy - 4, 6, 0, Math.PI * 2);
        ctx.fill();

        if (f.shield > 0) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(fx, fy - 2, 24, Math.PI * 0.85, Math.PI * 1.9);
          ctx.stroke();
        }

        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(f.name.slice(0, 12), fx, fy - 22);
        ctx.restore();
      });

      // Projectiles
      this.projectiles.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2); ctx.fill();
      });
      this.enemyProjectiles.forEach(ep => {
        ctx.fillStyle = '#fb7185';
        ctx.beginPath(); ctx.arc(ep.x, ep.y, 5, 0, Math.PI * 2); ctx.fill();
      });

      this.particles.updateAndDraw(ctx);
      this.floatingTexts.updateAndDraw(ctx);

      // Top HUD: Score, Shields, Wind Vector, Kinematics Telemetry
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.beginPath(); ctx.roundRect(10, 10, 215, 34, 10); ctx.fill();
      ctx.fillStyle = '#f472b6';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`🎯 ${this.siegeScore} PTS  🛡️ ${this.shields}  🔋 ${this.ammo}`, 20, 31);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.beginPath(); ctx.roundRect(w * 0.5 - 95, 10, 190, 32, 10); ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.textAlign = 'center';
      const windDir = this.wind >= 0 ? '→' : '←';
      ctx.fillText(`🌬️ Wind: ${this.wind >= 0 ? '+' : ''}${this.wind} m/s ${windDir}`, w * 0.5, 30);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.beginPath(); ctx.roundRect(w - 175, 10, 165, 32, 10); ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.fillText(`θ=${this.angleDeg}° • v₀=${this.launchSpeed}m/s`, w - 92, 30);

      if (!this.isPreview) {
        const btns = this.getVirtualButtons(w, h);
        ctx.fillStyle = 'rgba(236, 72, 153, 0.85)';
        ctx.beginPath(); ctx.arc(btns.fireX, btns.fireY, btns.fireR, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 10px system-ui'; ctx.textBaseline = 'middle';
        ctx.fillText('FIRE ⚡', btns.fireX, btns.fireY);

        ctx.fillStyle = this.pulseShieldCooldown <= 0 ? 'rgba(34, 211, 238, 0.85)' : 'rgba(51, 65, 85, 0.75)';
        ctx.beginPath(); ctx.arc(btns.shieldX, btns.shieldY, btns.shieldR, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 9px system-ui';
        ctx.fillText('SHIELD', btns.shieldX, btns.shieldY);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
        ctx.beginPath(); ctx.roundRect(12, h - 28, Math.min(340, w - 165), 20, 6); ctx.fill();
        ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'left';
        ctx.fillText('Drag/WASD: Aim Angle & Speed • Space: Fire • E: Parry', 20, h - 18);
      }
      ctx.restore();
    }
  }

  // ----------------------------------------------------------------------------
  // Teacher Projector Spectator Board (Real-Time Class View + 0-Student AI Standby)
  // ----------------------------------------------------------------------------
  class ClassProjectorBoard {
    constructor(canvas, gameMode = 'tug_of_war', initialState = {}) {
      this.canvas = canvas;
      this.gameMode = gameMode || 'tug_of_war';
      this.telemetry = {
        gameMode: this.gameMode,
        joinCode: initialState.joinCode || '',
        students: Array.isArray(initialState.students) ? initialState.students : []
      };
      this.animId = null;
      this.time = 0;
    }

    setTelemetry(nextState) {
      if (!nextState) return;
      if (nextState.gameMode) this.gameMode = nextState.gameMode;
      this.telemetry = {
        gameMode: this.gameMode,
        joinCode: nextState.joinCode || this.telemetry.joinCode || '',
        students: Array.isArray(nextState.students) ? nextState.students : []
      };
    }

    start() {
      if (this.animId) cancelAnimationFrame(this.animId);
      const loop = () => {
        this.render();
        this.animId = requestAnimationFrame(loop);
      };
      this.animId = requestAnimationFrame(loop);
    }

    stop() {
      if (this.animId) {
        cancelAnimationFrame(this.animId);
        this.animId = null;
      }
    }

    render() {
      const { ctx, w, h } = setupHiDpi(this.canvas);
      this.time += 0.025;
      const students = Array.isArray(this.telemetry.students) ? this.telemetry.students : [];
      const isStandby = students.length === 0;
      const roster = isStandby
        ? [
            { name: 'Newton AI (Demo)', pctDone: Math.round(45 + Math.sin(this.time) * 20), points: 72, streak: 3 },
            { name: 'Curie AI (Demo)', pctDone: Math.round(52 + Math.cos(this.time * 0.9) * 20), points: 84, streak: 4 },
            { name: 'Galileo AI (Demo)', pctDone: Math.round(38 + Math.sin(this.time * 1.3) * 18), points: 61, streak: 2 },
            { name: 'Kepler AI (Demo)', pctDone: Math.round(48 + Math.cos(this.time * 1.1) * 18), points: 76, streak: 2 }
          ]
        : students;

      // Backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#090d1e');
      bg.addColorStop(1, '#0f172a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      if (this.gameMode === 'tug_of_war') {
        const alpha = [];
        const beta = [];
        roster.forEach((s, i) => ((hashNameSeed(s.name) + i) % 2 === 0 ? alpha : beta).push(s));
        const aScore = alpha.reduce((sum, s) => sum + (Number(s.points) || Number(s.pctDone) || 10), 0);
        const bScore = beta.reduce((sum, s) => sum + (Number(s.points) || Number(s.pctDone) || 10), 0);
        const diff = Math.max(-75, Math.min(75, (bScore - aScore) * 0.35));
        const shiftX = (diff / 100) * (w * 0.22);

        // Sand & horizon
        ctx.fillStyle = 'rgba(234, 179, 8, 0.14)';
        ctx.fillRect(0, h * 0.62, w, h * 0.38);
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.6)';
        ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.52); ctx.lineTo(w * 0.5, h * 0.92); ctx.stroke();
        ctx.setLineDash([]);

        // Rope & Ribbon
        const lx = w * 0.30 + shiftX;
        const rx = w * 0.70 + shiftX;
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(lx, h * 0.72); ctx.lineTo(rx, h * 0.72); ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc((lx + rx) * 0.5, h * 0.72, 7, 0, Math.PI * 2); ctx.fill();

        alpha.slice(0, 3).forEach((s, idx) => {
          drawChibiAvatar(ctx, lx - idx * 36, h * 0.72, 0.72, { helmetColor: '#8b5cf6', bodyColor: '#f97316', pulling: true, dir: 1, tilt: -0.15 });
        });
        beta.slice(0, 3).forEach((s, idx) => {
          drawChibiAvatar(ctx, rx + idx * 36, h * 0.72, 0.72, { helmetColor: '#06b6d4', bodyColor: '#10b981', pulling: true, dir: -1, tilt: 0.15 });
        });
      } else if (this.gameMode === 'mastery_peak') {
        const peakX = w * 0.5, peakY = h * 0.22;
        ctx.fillStyle = '#0f766e';
        ctx.beginPath(); ctx.moveTo(w * 0.08, h * 0.92); ctx.lineTo(peakX, peakY); ctx.lineTo(w * 0.92, h * 0.92); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.moveTo(peakX, peakY); ctx.lineTo(peakX + 55, peakY + 46); ctx.lineTo(peakX - 55, peakY + 46); ctx.closePath(); ctx.fill();

        const sorted = roster.slice().sort((a, b) => (b.pctDone || 0) - (a.pctDone || 0)).slice(0, 8);
        sorted.forEach((s, idx) => {
          const prog = Math.max(0.05, Math.min(1, (Number(s.pctDone) || 10) / 100));
          const spread = ((idx % 3) - 1) * 28;
          const cx = w * 0.22 + (peakX - w * 0.22) * prog + spread;
          const cy = h * 0.86 + (peakY - h * 0.86) * prog;
          drawChibiAvatar(ctx, cx, cy, 0.58, { helmetColor: idx === 0 ? '#fbbf24' : '#38bdf8', bodyColor: idx === 0 ? '#f97316' : '#6366f1' });
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`${String(s.name || '').split(' ')[0]} ${prog * 100 | 0}%`, cx, cy - 26);
        });
      } else {
        // Wayarena / Vector Siege Live Classroom Leaderboard Arena View
        const top = roster.slice().sort((a, b) => (b.points || b.pctDone || 0) - (a.points || a.pctDone || 0)).slice(0, 5);
        top.forEach((s, idx) => {
          const ax = w * 0.16 + idx * (w * 0.17);
          const ay = h * 0.56 + Math.sin(this.time * 2 + idx) * 14;
          drawChibiAvatar(ctx, ax, ay, 0.82, {
            helmetColor: ['#f59e0b', '#38bdf8', '#ec4899', '#10b981', '#a855f7'][idx % 5],
            bodyColor: '#4f46e5',
            expression: 'happy'
          });
          ctx.fillStyle = '#f8fafc';
          ctx.font = 'bold 10px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`#${idx + 1} ${String(s.name || '').split(' ')[0]}`, ax, ay - 30);
          ctx.fillStyle = '#fbbf24';
          ctx.fillText(`${Math.round(Number(s.points) || Number(s.pctDone) || 0)} pts`, ax, ay + 46);
        });
      }

      // Header Banner (Honest Standby vs Live Status)
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.beginPath(); ctx.roundRect(12, 10, w - 24, 30, 10); ctx.fill();
      ctx.strokeStyle = isStandby ? '#f59e0b' : '#22c55e';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.fillStyle = isStandby ? '#fbbf24' : '#4ade80';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        isStandby
          ? `📽️ PROJECTOR STANDBY (AI DEMO) • Waiting for 1st Student${this.telemetry.joinCode ? ' (' + this.telemetry.joinCode + ')' : ''}`
          : `🟢 LIVE CLASS PROJECTOR • ${students.length} Students Active (${this.gameMode.toUpperCase()})`,
        w * 0.5,
        29
      );
    }
  }

  // ----------------------------------------------------------------------------
  // Public Global API
  // ----------------------------------------------------------------------------
  window.GameArena = {
    SoundFX,
    WAYARENA_BIOMES,
    resolveArenaRivals,

    createTugOfWarPreview(canvas) {
      const arena = new TugOfWarArena(canvas, true);
      arena.start();
      return arena;
    },

    createMasteryPeakPreview(canvas) {
      const arena = new MasteryPeakArena(canvas, true);
      arena.start();
      return arena;
    },

    createMazeBattlePreview(canvas) {
      const arena = new MazeBattleArena(canvas, true);
      arena.start();
      return arena;
    },

    createVectorSiegePreview(canvas) {
      const arena = new VectorSiegeArena(canvas, true);
      arena.start();
      return arena;
    },

    createTugOfWarGame(canvas, options = {}) {
      const arena = new TugOfWarArena(canvas, false, options);
      arena.start();
      return arena;
    },

    createMasteryPeakGame(canvas, options = {}) {
      const arena = new MasteryPeakArena(canvas, false, options);
      arena.start();
      return arena;
    },

    createMazeBattleGame(canvas, loadout = null) {
      const arena = new MazeBattleArena(canvas, false, loadout);
      arena.start();
      return arena;
    },

    createVectorSiegeGame(canvas, options = {}) {
      const arena = new VectorSiegeArena(canvas, false, options);
      arena.start();
      return arena;
    },

    createClassProjectorBoard(canvas, gameMode = 'tug_of_war', initialState = {}) {
      const board = new ClassProjectorBoard(canvas, gameMode, initialState);
      board.start();
      return board;
    }
  };

})(typeof window !== 'undefined' ? window : this);
