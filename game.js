/* =========================================================
   FOLD TIDE CLOCKS
   Horological tide-folding puzzle game built on HTML5 Canvas
   ========================================================= */

(() => {
  "use strict";

  const CANVAS_WIDTH = 1000;
  const CANVAS_HEIGHT = 620;
  const GRID_COLUMNS = 7;
  const GRID_ROWS = 5;
  const TILE_SIZE = 112;
  const GRID_X = 108;
  const GRID_Y = 35;
  const TILE_NORTH = 1;
  const TILE_EAST = 2;
  const TILE_SOUTH = 4;
  const TILE_WEST = 8;
  const TILE_DIRECTIONS = [
    { dc: 0, dr: -1, bit: TILE_NORTH, opposite: TILE_SOUTH },
    { dc: 1, dr: 0, bit: TILE_EAST, opposite: TILE_WEST },
    { dc: 0, dr: 1, bit: TILE_SOUTH, opposite: TILE_NORTH },
    { dc: -1, dr: 0, bit: TILE_WEST, opposite: TILE_EAST },
  ];
  const CANVAS_THEMES = {
    village: {
      inner: "#35513b",
      middle: "#183326",
      outer: "#0a1710",
      wave: "#b77953",
      accent: "#f0d793",
      detail: "#8ec6a0",
    },
    lighthouse: {
      inner: "#1d4655",
      middle: "#102c3b",
      outer: "#071522",
      wave: "#3d9b9e",
      accent: "#f2c56f",
      detail: "#83d9d3",
    },
    forest: {
      inner: "#24513b",
      middle: "#123326",
      outer: "#07150f",
      wave: "#4b8a60",
      accent: "#b6dc88",
      detail: "#e6c579",
    },
    meridian: {
      inner: "#303e70",
      middle: "#19284c",
      outer: "#0a1128",
      wave: "#6485bd",
      accent: "#f0cd7a",
      detail: "#91c7e6",
    },
    springTide: {
      inner: "#24616a",
      middle: "#123c47",
      outer: "#081b29",
      wave: "#4cabb0",
      accent: "#f2ae83",
      detail: "#9ce5d2",
    },
  };

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  // UI Elements
  const hudTop = document.getElementById("hud-top");
  const hudBottom = document.getElementById("hud-bottom");
  const hudChapterTag = document.getElementById("hud-chapter-tag");
  const hudLevelName = document.getElementById("hud-level-name");
  const hudLives = document.getElementById("hud-lives");
  const hudDeliveries = document.getElementById("hud-deliveries");
  const hudCourierPill = document.getElementById("hud-courier-pill");
  const hudCourierProgress = document.getElementById("hud-courier-progress");
  const hudScore = document.getElementById("hud-score");
  const hudTideClock = document.getElementById("hud-tide-clock");
  const hudTideFill = document.getElementById("hud-tide-fill");
  const hudRoutePill = document.getElementById("hud-route-pill");
  const hudRouteStatus = document.getElementById("hud-route-status");
  const hintPill = document.getElementById("hint-pill");

  const axisToggle = document.getElementById("axis-toggle");
  const btnAxisV = document.getElementById("btn-axis-v");
  const btnAxisH = document.getElementById("btn-axis-h");
  const btnFold = document.getElementById("btn-fold");
  const foldLabel = document.getElementById("fold-label");
  const btnCheckRoute = document.getElementById("btn-check-route");
  const btnPause = document.getElementById("btn-pause");
  const btnMenu = document.getElementById("btn-menu");
  const btnMute = document.getElementById("btn-mute");
  const muteIcon = document.getElementById("mute-icon");
  const btnRestart = document.getElementById("btn-restart");
  const btnAtlas = document.getElementById("btn-atlas");

  const overlayTitle = document.getElementById("overlay-title");
  const overlayHowTo = document.getElementById("overlay-howto");
  const overlayAtlas = document.getElementById("overlay-atlas");
  const overlayPause = document.getElementById("overlay-pause");
  const overlayClear = document.getElementById("overlay-clear");
  const overlayVictory = document.getElementById("overlay-victory");
  const overlayOver = document.getElementById("overlay-over");
  const pauseSubtitle = document.getElementById("pause-subtitle");
  const btnResume = document.getElementById("btn-resume");
  const btnOpenAtlasPause = document.getElementById("btn-open-atlas-pause");
  const btnRestartPause = document.getElementById("btn-restart-pause");
  const btnMenuPause = document.getElementById("btn-menu-pause");
  const btnHelpPause = document.getElementById("btn-help-pause");
  const atlasGrid = document.getElementById("atlas-grid");
  const atlasProgressText = document.getElementById("atlas-progress-text");
  const btnCloseAtlas = document.getElementById("btn-close-atlas");
  const btnAtlasReset = document.getElementById("btn-atlas-reset");
  const btnOpenAtlasTitle = document.getElementById("btn-open-atlas-title");
  const btnHelpTitle = document.getElementById("btn-help-title");
  const btnOpenAtlasClear = document.getElementById("btn-open-atlas-clear");
  const btnMenuClear = document.getElementById("btn-menu-clear");
  const btnNewVoyage = document.getElementById("btn-new-voyage");
  const btnOpenAtlasVictory = document.getElementById("btn-open-atlas-victory");
  const btnMenuVictory = document.getElementById("btn-menu-victory");
  const victoryScore = document.getElementById("victory-score");
  const btnHelp = document.getElementById("btn-help");
  const btnCloseHowTo = document.getElementById("btn-close-howto");
  const btnOpenAtlasOver = document.getElementById("btn-open-atlas-over");
  const btnMenuOver = document.getElementById("btn-menu-over");
  const clearTitle = document.getElementById("clear-title");
  const clearScore = document.getElementById("clear-score");
  const clearBonus = document.getElementById("clear-bonus");
  const clearFolds = document.getElementById("clear-folds");
  const overLevel = document.getElementById("over-level");
  const overScore = document.getElementById("over-score");

  const btnPlay = document.getElementById("btn-play");
  const btnNext = document.getElementById("btn-next");
  const btnRetryLevel = document.getElementById("btn-retry-level");
  const btnRestartGame = document.getElementById("btn-restart-game");

  // ---------------------------------------------------------
  // Constants & Helpers
  // ---------------------------------------------------------
  const TAU = Math.PI * 2;
  const PENTATONIC = [392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

  function normalizeAngle(a) {
    let r = a % TAU;
    if (r < 0) r += TAU;
    return r;
  }

  function angleDiff(a, b) {
    let d = normalizeAngle(a) - normalizeAngle(b);
    if (d > Math.PI) d -= TAU;
    if (d < -Math.PI) d += TAU;
    return Math.abs(d);
  }

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function toRoman(num) {
    const map = [
      [10, "X"],
      [9, "IX"],
      [5, "V"],
      [4, "IV"],
      [1, "I"],
    ];
    let n = num;
    let out = "";
    for (const [v, s] of map) {
      while (n >= v) {
        out += s;
        n -= v;
      }
    }
    return out || String(num);
  }

  // ---------------------------------------------------------
  // Procedural Web Audio Engine
  // ---------------------------------------------------------
  const audio = {
    ctx: null,
    muted: false,
    ensure() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },
    playChime(stepIndex = 0, doubled = false) {
      const ac = this.ensure();
      if (!ac) return;
      const now = ac.currentTime;
      const baseFreq = PENTATONIC[stepIndex % PENTATONIC.length];
      const freqs = doubled ? [baseFreq, baseFreq * 1.5] : [baseFreq];

      freqs.forEach((f, idx) => {
        const osc = ac.createOscillator();
        const overtone = ac.createOscillator();
        const gain = ac.createGain();
        const overGain = ac.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now + idx * 0.045);

        overtone.type = "triangle";
        overtone.frequency.setValueAtTime(f * 2.003, now + idx * 0.045);

        gain.gain.setValueAtTime(0.001, now + idx * 0.045);
        gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.045 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.045 + 1.15);

        overGain.gain.setValueAtTime(0.001, now + idx * 0.045);
        overGain.gain.exponentialRampToValueAtTime(0.055, now + idx * 0.045 + 0.01);
        overGain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.045 + 0.55);

        osc.connect(gain).connect(ac.destination);
        overtone.connect(overGain).connect(ac.destination);

        osc.start(now + idx * 0.045);
        overtone.start(now + idx * 0.045);
        osc.stop(now + idx * 0.045 + 1.2);
        overtone.stop(now + idx * 0.045 + 0.6);
      });
    },
    playFold(closing) {
      const ac = this.ensure();
      if (!ac) return;
      const now = ac.currentTime;
      const dur = 0.24;
      const bufferSize = Math.floor(ac.sampleRate * dur);
      const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
      }
      const noise = ac.createBufferSource();
      noise.buffer = buffer;

      const filter = ac.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = 1.6;
      filter.frequency.setValueAtTime(closing ? 650 : 1200, now);
      filter.frequency.exponentialRampToValueAtTime(closing ? 1350 : 520, now + dur);

      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      noise.connect(filter).connect(gain).connect(ac.destination);
      noise.start(now);
    },
    playTear() {
      const ac = this.ensure();
      if (!ac) return;
      const now = ac.currentTime;
      const dur = 0.34;
      const bufferSize = Math.floor(ac.sampleRate * dur);
      const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const envelope = Math.pow(1 - i / bufferSize, 1.8);
        data[i] = (Math.random() * 2 - 1) * envelope;
      }

      const noise = ac.createBufferSource();
      noise.buffer = buffer;
      const filter = ac.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = 0.8;
      filter.frequency.setValueAtTime(1700, now);
      filter.frequency.exponentialRampToValueAtTime(420, now + dur);
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      noise.connect(filter).connect(gain).connect(ac.destination);
      noise.start(now);
    },
    playTransfer() {
      const ac = this.ensure();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.22);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.09, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain).connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.32);
    },
    playMiss() {
      const ac = this.ensure();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(92, now + 0.14);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain).connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    },
    playLevelClear() {
      const ac = this.ensure();
      if (!ac) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        const now = ac.currentTime + i * 0.09;
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(n, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.14, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.9);
        osc.connect(gain).connect(ac.destination);
        osc.start(now);
        osc.stop(now + 0.95);
      });
    },
  };

  // ---------------------------------------------------------
  // Handcrafted Chart Definitions (normalized board coords -1..1)
  // ---------------------------------------------------------
  const DELIVERY_ROUTE = [
    [0, 2],
    [1, 2],
    [2, 2],
    [2, 1],
    [3, 1],
    [4, 1],
    [4, 2],
    [5, 2],
    [6, 2],
  ];

  const CHARTS = [
    {
      name: "The First Fold",
      subtitle: "Quiet Paper Village",
      theme: "village",
      deliveries: 1,
      axes: ["v"],
      timeLimit: 38,
      gridCols: 7,
      gridRows: 5,
      route: [
        [0, 2],
        [1, 2],
        [2, 2],
        [2, 1],
        [3, 1],
        [4, 1],
        [4, 2],
        [5, 2],
        [6, 2],
      ],
      hint: "Quiet Paper Village · Fold the chart (SPACE) to flood the dry clock, then chime 1 delivery.",
      clocks: [
        { nx: -0.52, ny: 0.0, filled: true, speed: 0.9, arcWidth: 1.1, targetAngle: -Math.PI / 2, startAngle: 0.6 },
        { nx: 0.52, ny: 0.0, filled: false, speed: -0.9, arcWidth: 1.1, targetAngle: -Math.PI / 2, startAngle: -2.0 },
      ],
    },
    {
      name: "The Reversing Passage",
      subtitle: "Lighthouse Islands",
      theme: "lighthouse",
      deliveries: 2,
      axes: ["v"],
      timeLimit: 34,
      gridCols: 7,
      gridRows: 5,
      routes: [
        [
          [0, 2],
          [1, 2],
          [1, 1],
          [2, 1],
          [3, 1],
          [3, 2],
          [4, 2],
          [5, 2],
          [6, 2],
        ],
        [
          [0, 2],
          [1, 2],
          [2, 2],
          [3, 2],
          [3, 3],
          [3, 4],
          [5, 2],
          [6, 2],
        ],
      ],
      hint: "Lighthouse Islands · Ride the reversing tide (SPACE) to flood & chime 2 deliveries.",
      clocks: [
        { nx: -0.55, ny: -0.45, filled: true, speed: 1.18, arcWidth: 0.96, targetAngle: -Math.PI / 3, startAngle: 1.4 },
        { nx: 0.55, ny: -0.45, filled: false, speed: -1.18, arcWidth: 0.96, targetAngle: (-2 * Math.PI) / 3, startAngle: 0.2 },
        { nx: -0.55, ny: 0.45, filled: false, speed: -1.08, arcWidth: 0.96, targetAngle: Math.PI / 3, startAngle: -1.2 },
        { nx: 0.55, ny: 0.45, filled: true, speed: 1.08, arcWidth: 0.96, targetAngle: (2 * Math.PI) / 3, startAngle: -2.4 },
      ],
    },
    {
      name: "The Twisted Current",
      subtitle: "Enchanted Paper Forest",
      theme: "forest",
      deliveries: 3,
      rotateArcs: true,
      axes: ["h"],
      timeLimit: 31,
      gridCols: 7,
      gridRows: 5,
      routes: [
        DELIVERY_ROUTE,
        DELIVERY_ROUTE,
        DELIVERY_ROUTE,
      ],
      hint: "Enchanted Paper Forest · Watch the rotating golden arcs and fold (SPACE) to chime 3 deliveries.",
      clocks: [
        { nx: -0.48, ny: -0.48, filled: true, speed: 1.25, arcWidth: 0.92, targetAngle: 0, startAngle: 2.3 },
        { nx: 0.48, ny: -0.48, filled: false, speed: -1.25, arcWidth: 0.92, targetAngle: Math.PI, startAngle: -0.8 },
        { nx: -0.48, ny: 0.48, filled: false, speed: -1.12, arcWidth: 0.92, targetAngle: 0, startAngle: -2.1 },
        { nx: 0.48, ny: 0.48, filled: true, speed: 1.12, arcWidth: 0.92, targetAngle: Math.PI, startAngle: 0.7 },
      ],
    },
    {
      name: "Meridian Fold",
      subtitle: "Master vertical and horizontal folds to flood every quadrant.",
      theme: "meridian",
      deliveries: 3,
      axes: ["v", "h"],
      timeLimit: 75,
      gridCols: 7,
      gridRows: 5,
      routes: [DELIVERY_ROUTE, DELIVERY_ROUTE, DELIVERY_ROUTE],
      hint: "Switch between Vertical (V) and Horizontal (H) folds to flood every quadrant.",
      clocks: [
        { nx: -0.52, ny: -0.46, filled: true, speed: 1.3, arcWidth: 0.86, targetAngle: -Math.PI / 2, startAngle: 1.1 },
        { nx: 0.52, ny: -0.46, filled: false, speed: -1.2, arcWidth: 0.86, targetAngle: Math.PI / 4, startAngle: -1.4 },
        { nx: -0.52, ny: 0.46, filled: false, speed: 1.2, arcWidth: 0.86, targetAngle: (3 * Math.PI) / 4, startAngle: 0.4 },
        { nx: 0.52, ny: 0.46, filled: false, speed: -1.35, arcWidth: 0.86, targetAngle: Math.PI / 2, startAngle: -2.6 },
      ],
    },
    {
      name: "Spring Tide",
      subtitle: "Overlap lit dials to strike a 2× resonance chime across six clocks.",
      theme: "springTide",
      deliveries: 3,
      axes: ["v", "h"],
      timeLimit: 80,
      gridCols: 7,
      gridRows: 5,
      routes: [DELIVERY_ROUTE, DELIVERY_ROUTE, DELIVERY_ROUTE],
      hint: "Overlapping two lit clocks lets you lock both with one 2× Resonance Chime.",
      clocks: [
        { nx: -0.68, ny: -0.46, filled: true, speed: 1.38, arcWidth: 0.82, targetAngle: -Math.PI / 2, startAngle: 0.1 },
        { nx: -0.24, ny: -0.46, filled: false, speed: -1.3, arcWidth: 0.82, targetAngle: 0, startAngle: 1.9 },
        { nx: 0.24, ny: -0.46, filled: true, speed: 1.3, arcWidth: 0.82, targetAngle: Math.PI, startAngle: -1.1 },
        { nx: 0.68, ny: -0.46, filled: false, speed: -1.38, arcWidth: 0.82, targetAngle: -Math.PI / 2, startAngle: 2.6 },
        { nx: -0.68, ny: 0.46, filled: false, speed: -1.25, arcWidth: 0.82, targetAngle: Math.PI / 2, startAngle: -0.5 },
        { nx: 0.68, ny: 0.46, filled: true, speed: 1.25, arcWidth: 0.82, targetAngle: Math.PI / 2, startAngle: 1.3 },
      ],
    },
    {
      name: "Equinox Orrery",
      axes: ["v", "h"],
      timeLimit: 92,
      hint: "Master both creases as the tide quickens. Chime folded pairs for huge bonuses!",
      clocks: [
        { nx: -0.7, ny: -0.48, filled: true, speed: 1.48, arcWidth: 0.78, targetAngle: -Math.PI / 2, startAngle: 0.8 },
        { nx: -0.25, ny: -0.48, filled: false, speed: -1.35, arcWidth: 0.78, targetAngle: 0.4, startAngle: -1.9 },
        { nx: 0.25, ny: -0.48, filled: false, speed: 1.35, arcWidth: 0.78, targetAngle: Math.PI - 0.4, startAngle: 2.2 },
        { nx: 0.7, ny: -0.48, filled: false, speed: -1.48, arcWidth: 0.78, targetAngle: -Math.PI / 2, startAngle: -0.6 },
        { nx: -0.7, ny: 0.48, filled: false, speed: -1.4, arcWidth: 0.78, targetAngle: Math.PI / 2, startAngle: 1.7 },
        { nx: -0.25, ny: 0.48, filled: true, speed: 1.32, arcWidth: 0.78, targetAngle: -0.5, startAngle: 0.2 },
        { nx: 0.25, ny: 0.48, filled: false, speed: -1.32, arcWidth: 0.78, targetAngle: Math.PI + 0.5, startAngle: -2.4 },
        { nx: 0.7, ny: 0.48, filled: true, speed: 1.4, arcWidth: 0.78, targetAngle: Math.PI / 2, startAngle: 2.9 },
      ],
    },
  ];

  function buildChart(levelNumber) {
    if (levelNumber <= CHARTS.length) {
      return CHARTS[levelNumber - 1];
    }
    // Endless symmetrical procedural charts
    const extra = levelNumber - CHARTS.length;
    const cols = 4;
    const rows = 2;
    const xs = [-0.72, -0.25, 0.25, 0.72];
    const ys = [-0.48, 0.48];
    const speedBase = Math.min(2.25, 1.45 + extra * 0.12);
    const arcW = Math.max(0.56, 0.76 - extra * 0.03);
    const clocks = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const filled = (r === 0 && c === 0) || (r === 1 && c === cols - 1);
        const dir = (r + c) % 2 === 0 ? 1 : -1;
        clocks.push({
          nx: xs[c],
          ny: ys[r],
          filled,
          speed: dir * (speedBase + ((r * 3 + c) % 3) * 0.1),
          arcWidth: arcW,
          targetAngle: ((c * Math.PI) / 2 + (r === 1 ? Math.PI / 2 : 0)) % TAU,
          startAngle: (c * 1.15 + r * 2.1 + extra * 0.7) % TAU,
        });
      }
    }
    return {
      name: `Endless Tide ${extra}`,
      axes: ["v", "h"],
      timeLimit: Math.max(55, 88 - extra * 3),
      hint: "Endless cycle — fold to flood dry dials and chain resonance chimes!",
      clocks,
    };
  }

  // ---------------------------------------------------------
  // Paper Atlas Progression (5 Chapters, persisted locally)
  // ---------------------------------------------------------
  const ATLAS_COUNT = 5;
  const ATLAS_STORAGE_KEY = "fold_tide_clocks_atlas_v1";

  let howToReturnMode = "title";
  let howToReturnFocus = null;

  const atlas = {
    unlockedMax: 1, // Chapter 1 is unlocked initially
    completed: new Set(),
    returnMode: "title",
  };

  function loadAtlasProgress() {
    try {
      const raw = localStorage.getItem(ATLAS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      const completedArr = Array.isArray(parsed.completed) ? parsed.completed : [];
      atlas.completed = new Set(
        completedArr.filter((n) => Number.isInteger(n) && n >= 1 && n <= ATLAS_COUNT)
      );
      let maxUnlocked = 1;
      for (let i = 1; i <= ATLAS_COUNT; i++) {
        if (atlas.completed.has(i) && i < ATLAS_COUNT) {
          maxUnlocked = Math.max(maxUnlocked, i + 1);
        }
      }
      atlas.unlockedMax = maxUnlocked;
    } catch {
      atlas.unlockedMax = 1;
      atlas.completed = new Set();
    }
  }

  function saveAtlasProgress() {
    try {
      localStorage.setItem(
        ATLAS_STORAGE_KEY,
        JSON.stringify({
          completed: [...atlas.completed].sort((a, b) => a - b),
          unlockedMax: atlas.unlockedMax,
        })
      );
    } catch {
      // ignore storage errors
    }
  }

  function markChapterCompleted(levelNum) {
    if (levelNum >= 1 && levelNum <= ATLAS_COUNT) {
      atlas.completed.add(levelNum);
      if (levelNum < ATLAS_COUNT) {
        atlas.unlockedMax = Math.max(atlas.unlockedMax, levelNum + 1);
      }
      saveAtlasProgress();
    }
  }

  function resetAtlasProgress() {
    atlas.completed.clear();
    atlas.unlockedMax = 1;
    saveAtlasProgress();
    renderAtlasCards();
    audio.playFold(false);
  }

  function renderAtlasCards() {
    atlasGrid.innerHTML = "";
    atlasProgressText.textContent = `${atlas.completed.size} / ${ATLAS_COUNT} Chartered`;

    for (let i = 1; i <= ATLAS_COUNT; i++) {
      const def = CHARTS[i - 1];
      const isCompleted = atlas.completed.has(i);
      const isLocked = i > atlas.unlockedMax;

      const card = document.createElement("button");
      card.type = "button";
      card.className = "atlas-card";
      card.setAttribute("role", "listitem");
      if (isCompleted) card.classList.add("completed");
      if (isLocked) {
        card.classList.add("locked");
        card.setAttribute("aria-disabled", "true");
      }

      const sealClass = isCompleted ? "done" : isLocked ? "lock" : "open";
      const sealGlyph = isCompleted ? "&#10003;" : isLocked ? "&#128274;" : "&#9670;";
      const statusText = isCompleted
        ? "Completed"
        : isLocked
          ? `Clear Ch. ${toRoman(i - 1)}`
          : "Unlocked";
      const axisText = def.axes.length > 1 ? "V + H Fold" : def.axes[0] === "v" ? "Vertical" : "Horizontal";

      card.innerHTML = `
        <div class="atlas-card-top">
          <span class="atlas-chapter-num">CHAPTER ${toRoman(i)}</span>
          <span class="atlas-seal ${sealClass}" aria-hidden="true">${sealGlyph}</span>
        </div>
        <h3 class="atlas-card-name">${def.name}</h3>
        <p class="atlas-card-subtitle">${def.subtitle}</p>
        <div class="atlas-card-meta">
          <span>${isLocked ? statusText : axisText}</span>
          <span>${isLocked ? "LOCKED" : statusText}</span>
        </div>
      `;

      card.addEventListener("click", () => {
        audio.ensure();
        if (isLocked) {
          audio.playMiss();
          card.classList.remove("shake");
          void card.offsetWidth;
          card.classList.add("shake");
          return;
        }
        startChapter(i);
      });

      atlasGrid.appendChild(card);
    }
  }

  function openAtlas(fromMode) {
    atlas.returnMode = fromMode || state.mode;
    state.mode = "atlas";
    renderAtlasCards();
    overlayTitle.classList.add("hidden");
    overlayClear.classList.add("hidden");
    overlayVictory.classList.add("hidden");
    overlayOver.classList.add("hidden");
    overlayAtlas.classList.remove("hidden");
    audio.playFold(false);
  }

  function openHowTo(trigger) {
    howToReturnMode = state.mode;
    howToReturnFocus = trigger || document.activeElement;
    state.mode = "help";
    overlayTitle.classList.add("hidden");
    overlayAtlas.classList.add("hidden");
    overlayPause.classList.add("hidden");
    overlayClear.classList.add("hidden");
    overlayVictory.classList.add("hidden");
    overlayOver.classList.add("hidden");
    overlayHowTo.classList.remove("hidden");
    btnCloseHowTo.focus();
  }

  function closeHowTo() {
    overlayHowTo.classList.add("hidden");
    state.mode = howToReturnMode;

    if (state.mode === "title") {
      overlayTitle.classList.remove("hidden");
    } else if (state.mode === "paused") {
      overlayPause.classList.remove("hidden");
    } else if (state.mode === "clear") {
      overlayClear.classList.remove("hidden");
    } else if (state.mode === "victory") {
      overlayVictory.classList.remove("hidden");
    } else if (state.mode === "over") {
      overlayOver.classList.remove("hidden");
    } else if (state.mode === "playing") {
      hudTop.classList.remove("hidden");
      hudBottom.classList.remove("hidden");
    }

    if (howToReturnFocus && typeof howToReturnFocus.focus === "function") {
      howToReturnFocus.focus();
    }
  }

  function closeAtlas() {
    overlayAtlas.classList.add("hidden");
    const target = atlas.returnMode === "atlas" ? "title" : atlas.returnMode;
    state.mode = target;
    if (target === "title") {
      overlayTitle.classList.remove("hidden");
    } else if (target === "clear") {
      overlayClear.classList.remove("hidden");
    } else if (target === "victory") {
      overlayVictory.classList.remove("hidden");
    } else if (target === "over") {
      overlayOver.classList.remove("hidden");
    } else if (target === "paused") {
      overlayPause.classList.remove("hidden");
    }
  }

  function startChapter(levelNum) {
    audio.ensure();
    state.score = 0;
    state.mode = "playing";
    loadLevel(levelNum);
    overlayTitle.classList.add("hidden");
    overlayAtlas.classList.add("hidden");
    overlayClear.classList.add("hidden");
    overlayVictory.classList.add("hidden");
    overlayOver.classList.add("hidden");
    hudTop.classList.remove("hidden");
    hudBottom.classList.remove("hidden");
    audio.playFold(true);
  }

  // ---------------------------------------------------------
  // Game State
  // ---------------------------------------------------------
  const state = {
    mode: "title", // 'title' | 'atlas' | 'paused' | 'playing' | 'clear' | 'victory' | 'over'
    level: 1,
    lives: 3,
    maxLives: 3,
    routeCheckNote: "",
    routeCheckTone: "", // '' | 'ready' | 'verified' | 'warn'
    routeCheckTimer: 0,
    score: 0,
    foldsThisLevel: 0,
    timeLeft: 60,
    timeLimit: 60,
    axis: "v", // 'v' | 'h'
    allowedAxes: ["v"],
    folded: false,
    foldProgress: 0, // 0 = open, 1 = folded
    targetFoldProgress: 0,
    foldTransferDone: false,
    clocks: [],
    particles: [],
    ripples: [],
    floats: [],
    ambientBubbles: [],
    elapsed: 0,
    screenShake: 0,
    combo: 0,
    hoveredClockId: -1,
    chartName: "",
    deliveryTiles: [],
    deliveryGoalCount: 0,
    connectedDeliveryCount: 0,
    deliveryRouteComplete: false,
    validDeliveryPath: [],
    deliveryRouteIndex: 0,
    routeDeliveriesCompleted: 0,
    courier: { active: false, path: [], distance: 0 },
    clockworkElapsed: 0,
  };

  // Layout metrics calculated on resize
  const layout = {
    w: CANVAS_WIDTH,
    h: CANVAS_HEIGHT,
    dpr: 1,
    cx: CANVAS_WIDTH / 2,
    cy: GRID_Y + (GRID_ROWS * TILE_SIZE) / 2,
    boardW: (GRID_COLUMNS * TILE_SIZE) / 1.12,
    boardH: (GRID_ROWS * TILE_SIZE) / 1.12,
    clockRadius: 68,
  };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const scale = Math.min(
      window.innerWidth / CANVAS_WIDTH,
      window.innerHeight / CANVAS_HEIGHT
    );
    canvas.width = Math.floor(CANVAS_WIDTH * dpr);
    canvas.height = Math.floor(CANVAS_HEIGHT * dpr);
    canvas.style.width = `${CANVAS_WIDTH * scale}px`;
    canvas.style.height = `${CANVAS_HEIGHT * scale}px`;

    layout.dpr = dpr;

    // Compute clock radius cleanly based on current clock count
    const count = state.clocks.length || 2;
    const baseR = Math.min(layout.boardW / (count >= 6 ? 7.2 : 5.1), layout.boardH / 3.4);
    layout.clockRadius = clamp(baseR, 38, 78);

    positionClocks();
  }

  function positionClocks() {
    for (const c of state.clocks) {
      c.homeX = layout.cx + c.nx * (layout.boardW * 0.46);
      c.homeY = layout.cy + c.ny * (layout.boardH * 0.44);
    }
  }

  function buildDeliveryBoard(route, deliveryCount, levelNumber) {
    if (!Array.isArray(route) || route.length < 2) return [];

    const decorativeConnections = [
      TILE_NORTH | TILE_SOUTH,
      TILE_EAST | TILE_WEST,
      TILE_NORTH | TILE_EAST,
      TILE_EAST | TILE_SOUTH,
      TILE_SOUTH | TILE_WEST,
      TILE_WEST | TILE_NORTH,
      TILE_NORTH | TILE_EAST | TILE_SOUTH,
      TILE_EAST | TILE_SOUTH | TILE_WEST,
      TILE_SOUTH | TILE_WEST | TILE_NORTH,
      TILE_WEST | TILE_NORTH | TILE_EAST,
      TILE_NORTH | TILE_EAST | TILE_SOUTH | TILE_WEST,
    ];
    const feature =
      levelNumber === 4 ? "fragile" : levelNumber === 5 ? "clockwork" : "rotating";
    const tiles = Array.from({ length: GRID_COLUMNS * GRID_ROWS }, (_, index) => {
      const col = index % GRID_COLUMNS;
      const row = Math.floor(index / GRID_COLUMNS);
      return {
        col,
        row,
        kind: "decorative",
        feature,
        connections: decorativeConnections[(col * 3 + row * 5) % decorativeConnections.length],
        connected: false,
        deliveryCount: 0,
        rotationCount: 0,
        broken: false,
      };
    });
    const getTile = (col, row) => tiles[row * GRID_COLUMNS + col];

    route.forEach(([col, row], index) => {
      const tile = getTile(col, row);
      if (!tile) return;
      tile.kind = index === 0 ? "start" : index === route.length - 1 ? "delivery" : "decorative";
      tile.deliveryCount = tile.kind === "delivery" ? deliveryCount : 0;
      if (tile.kind !== "decorative") tile.feature = "";
      tile.connections = 0;

      for (const neighborIndex of [index - 1, index + 1]) {
        if (neighborIndex < 0 || neighborIndex >= route.length) continue;
        const [neighborCol, neighborRow] = route[neighborIndex];
        const dc = neighborCol - col;
        const dr = neighborRow - row;
        const direction = TILE_DIRECTIONS.find(
          (candidate) => candidate.dc === dc && candidate.dr === dr
        );
        if (direction) tile.connections |= direction.bit;
      }
    });

    return tiles;
  }

  function rotateTileConnections(connections, direction) {
    return direction > 0
      ? ((connections << 1) & 0b1111) | ((connections >> 3) & 1)
      : (connections >> 1) | ((connections & 1) << 3);
  }

  function updateDeliveryConnections() {
    state.connectedDeliveryCount = 0;
    state.validDeliveryPath = [];
    state.deliveryTiles.forEach((tile) => {
      tile.connected = false;
    });

    const start = state.deliveryTiles.find((tile) => tile.kind === "start" && !tile.broken);
    if (!start) return false;

    const startIndex = state.deliveryTiles.indexOf(start);
    const previous = new Array(state.deliveryTiles.length).fill(-1);
    const queue = [startIndex];
    start.connected = true;
    for (let index = 0; index < queue.length; index++) {
      const tileIndex = queue[index];
      const tile = state.deliveryTiles[tileIndex];
      for (const direction of TILE_DIRECTIONS) {
        if (tile.broken || (tile.connections & direction.bit) === 0) continue;

        const neighborCol = tile.col + direction.dc;
        const neighborRow = tile.row + direction.dr;
        if (
          neighborCol < 0 ||
          neighborCol >= GRID_COLUMNS ||
          neighborRow < 0 ||
          neighborRow >= GRID_ROWS
        ) {
          continue;
        }

        const neighborIndex = neighborRow * GRID_COLUMNS + neighborCol;
        const neighbor = state.deliveryTiles[neighborIndex];
        if (
          neighbor.broken ||
          neighbor.connected ||
          (neighbor.connections & direction.opposite) === 0
        ) {
          continue;
        }
        neighbor.connected = true;
        previous[neighborIndex] = tileIndex;
        queue.push(neighborIndex);
      }
    }

    const deliveryIndex = state.deliveryTiles.findIndex(
      (tile) => tile.kind === "delivery" && tile.connected
    );
    if (deliveryIndex >= 0) {
      for (let tileIndex = deliveryIndex; tileIndex >= 0; tileIndex = previous[tileIndex]) {
        state.validDeliveryPath.unshift(state.deliveryTiles[tileIndex]);
        if (tileIndex === startIndex) break;
      }
    }

    state.connectedDeliveryCount = state.deliveryTiles.reduce(
      (count, tile) =>
        count + (tile.kind === "delivery" && tile.connected ? tile.deliveryCount : 0),
      0
    );
    return state.connectedDeliveryCount > 0;
  }

  function getDeliveryTileAt(x, y) {
    if (
      x < GRID_X ||
      x >= GRID_X + GRID_COLUMNS * TILE_SIZE ||
      y < GRID_Y ||
      y >= GRID_Y + GRID_ROWS * TILE_SIZE
    ) {
      return null;
    }
    const col = Math.floor((x - GRID_X) / TILE_SIZE);
    const row = Math.floor((y - GRID_Y) / TILE_SIZE);
    return state.deliveryTiles[row * GRID_COLUMNS + col] || null;
  }

  function getDeliveryTileCenter(tile) {
    return {
      x: GRID_X + (tile.col + 0.5) * TILE_SIZE,
      y: GRID_Y + (tile.row + 0.5) * TILE_SIZE,
    };
  }

  function getCourierPosition() {
    if (!state.courier.active || state.courier.path.length < 2) return null;
    const distance = state.courier.distance;
    const segment = Math.min(Math.floor(distance), state.courier.path.length - 2);
    const progress = clamp(distance - segment, 0, 1);
    const from = state.courier.path[segment];
    const to = state.courier.path[segment + 1];
    return {
      x: GRID_X + (from.col + 0.5 + (to.col - from.col) * progress) * TILE_SIZE,
      y: GRID_Y + (from.row + 0.5 + (to.row - from.row) * progress) * TILE_SIZE,
      angle: Math.atan2(to.row - from.row, to.col - from.col),
    };
  }

  function dispatchCourier() {
    if (
      state.mode !== "playing" ||
      state.courier.active ||
      state.routeDeliveriesCompleted >= state.deliveryGoalCount
    ) {
      return;
    }

    state.deliveryRouteComplete = updateDeliveryConnections();
    if (!state.deliveryRouteComplete || state.validDeliveryPath.length < 2) {
      const delivery = state.deliveryTiles.find((tile) => tile.kind === "delivery");
      if (delivery) {
        const point = getDeliveryTileCenter(delivery);
        addFloat(point.x, point.y - 20, "ROUTE BROKEN", "#f09f6d");
      }
      audio.playMiss();
      return;
    }

    audio.ensure();
    state.courier = {
      active: true,
      path: state.validDeliveryPath.map(({ col, row }) => ({ col, row })),
      distance: 0,
      trailElapsed: 0,
    };
    audio.playTransfer();
  }

  function completeCourierDelivery() {
    state.courier.active = false;
    state.routeDeliveriesCompleted += 1;
    state.score += 250;
    updateHUD();

    const delivery = state.deliveryTiles.find((tile) => tile.kind === "delivery");
    if (!delivery) return;
    const point = getDeliveryTileCenter(delivery);
    addRipple(point.x, point.y, "rgba(111, 211, 189, 0.9)");
    addFloat(point.x, point.y - 22, "+250 DELIVERY", "#f0d793");
    spawnConfetti(point.x, point.y);
    audio.playChime(state.routeDeliveriesCompleted - 1, state.routeDeliveriesCompleted === state.deliveryGoalCount);

    if (state.routeDeliveriesCompleted < state.deliveryGoalCount) {
      state.deliveryRouteIndex = state.routeDeliveriesCompleted;
      state.deliveryTiles = buildDeliveryBoard(
        state.routes[state.deliveryRouteIndex],
        1,
        state.level
      );
      state.deliveryRouteComplete = updateDeliveryConnections();
      state.clockworkElapsed = 0;
    }
  }

  function rotateDeliveryTileAt(x, y, direction) {
    if (state.mode !== "playing" || state.deliveryTiles.length === 0) return false;
    const tile = getDeliveryTileAt(x, y);
    if (!tile) return false;
    if (state.courier.active) return true;
    if (!tile.broken) {
      tile.rotationCount += 1;
      let tore = false;
      if (tile.feature === "fragile" && tile.rotationCount >= 2) {
        tile.broken = true;
        tile.connections = 0;
        const point = getDeliveryTileCenter(tile);
        addRipple(point.x, point.y, "rgba(240, 130, 95, 0.8)");
        spawnPaperShreds(point.x, point.y);
        audio.playTear();
        tore = true;
      } else {
        tile.connections = rotateTileConnections(tile.connections, direction);
      }
      state.deliveryRouteComplete = updateDeliveryConnections();
      if (!tore) audio.playFold(direction > 0);
    }
    return true;
  }

  // Seed subtle floating sea motes
  function seedBubbles() {
    state.ambientBubbles = [];
    for (let i = 0; i < 34; i++) {
      state.ambientBubbles.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.2 + Math.random() * 2.8,
        speed: 0.008 + Math.random() * 0.018,
        drift: Math.random() * TAU,
        alpha: 0.08 + Math.random() * 0.2,
      });
    }
  }

  // ---------------------------------------------------------
  // Level Lifecycle
  // ---------------------------------------------------------
  function loadLevel(levelNum) {
    const def = buildChart(levelNum);
    state.level = levelNum;
    state.chartName = def.name;
    state.theme = def.theme || "default";
    state.rotateArcs = Boolean(def.rotateArcs);
    state.targetDeliveries = def.deliveries || def.clocks.length;
    state.routes = Array.isArray(def.routes)
      ? def.routes
      : Array.isArray(def.route)
        ? [def.route]
        : [];
    state.deliveryTiles =
      levelNum >= 3 && levelNum <= 5
        ? buildDeliveryBoard(state.routes[0], 1, levelNum)
        : [];
    state.deliveryGoalCount = state.deliveryTiles.length ? state.routes.length : 0;
    state.deliveryRouteIndex = 0;
    state.routeDeliveriesCompleted = 0;
    state.courier = { active: false, path: [], distance: 0 };
    state.deliveryRouteComplete = updateDeliveryConnections();
    state.clockworkElapsed = 0;
    state.gridCols = def.gridCols || 7;
    state.gridRows = def.gridRows || 5;
    state.lives = state.maxLives;
    state.routeCheckNote = "";
    state.routeCheckTone = "";
    state.routeCheckTimer = 0;
    state.allowedAxes = [...def.axes];
    state.axis = def.axes[0];
    state.folded = false;
    state.foldProgress = 0;
    state.targetFoldProgress = 0;
    state.foldTransferDone = false;
    state.foldsThisLevel = 0;
    state.combo = 0;
    state.timeLimit = def.timeLimit;
    state.timeLeft = def.timeLimit;
    state.ripples = [];
    state.particles = [];
    state.floats = [];

    state.clocks = def.clocks.map((c, idx) => ({
      id: idx,
      nx: c.nx,
      ny: c.ny,
      homeX: 0,
      homeY: 0,
      angle: c.startAngle,
      speed: c.speed,
      targetAngle: c.targetAngle,
      arcWidth: c.arcWidth,
      filled: c.filled,
      fillLevel: c.filled ? 1 : 0, // animated 0..1 water height
      locked: false,
      lockPulse: 0,
      missFlash: 0,
      transferFlash: 0,
      wavePhase: idx * 1.37,
    }));

    resize();
    updateHUD();
    const tileHint =
      levelNum === 3
        ? "Rotate tiles clockwise or counterclockwise. Click DELIVERY to dispatch the courier."
        : levelNum === 4
          ? "Fragile tiles break after two turns. Click DELIVERY to dispatch the courier."
          : "Clockwork tiles auto-rotate every 3 seconds. Click DELIVERY to dispatch the courier.";
    hintPill.textContent = state.deliveryTiles.length ? `${def.hint} ${tileHint}` : def.hint;
    syncAxisUI();
    syncFoldButtonUI();
  }

  function startNewGame() {
    audio.ensure();
    state.score = 0;
    state.mode = "playing";
    loadLevel(1);
    overlayTitle.classList.add("hidden");
    overlayPause.classList.add("hidden");
    overlayClear.classList.add("hidden");
    overlayVictory.classList.add("hidden");
    overlayOver.classList.add("hidden");
    hudTop.classList.remove("hidden");
    hudBottom.classList.remove("hidden");
  }

  function returnToTitle() {
    state.mode = "title";
    state.courier.active = false;
    overlayTitle.classList.remove("hidden");
    overlayHowTo.classList.add("hidden");
    overlayAtlas.classList.add("hidden");
    overlayPause.classList.add("hidden");
    overlayClear.classList.add("hidden");
    overlayVictory.classList.add("hidden");
    overlayOver.classList.add("hidden");
    hudTop.classList.add("hidden");
    hudBottom.classList.add("hidden");
  }

  function retryCurrentLevel() {
    audio.ensure();
    state.mode = "playing";
    loadLevel(state.level);
    overlayPause.classList.add("hidden");
    overlayClear.classList.add("hidden");
    overlayVictory.classList.add("hidden");
    overlayOver.classList.add("hidden");
    hudTop.classList.remove("hidden");
    hudBottom.classList.remove("hidden");
  }

  function togglePause() {
    if (state.mode === "playing") {
      state.mode = "paused";
      pauseSubtitle.textContent = `Chapter ${toRoman(state.level)} · ${state.chartName}`;
      overlayPause.classList.remove("hidden");
    } else if (state.mode === "paused") {
      state.mode = "playing";
      overlayPause.classList.add("hidden");
    }
  }

  function formatClock(sec) {
    const total = Math.max(0, Math.ceil(sec));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function checkRoute() {
    if (state.mode !== "playing") return;
    audio.ensure();
    const dryClocks = state.clocks.filter((c) => !c.filled);
    const unlockedClocks = state.clocks.filter((c) => c.filled && !c.locked);

    if (dryClocks.length === 0 && unlockedClocks.length === 0) {
      state.routeCheckNote = "Verified!";
      state.routeCheckTone = "verified";
      state.routeCheckTimer = 3.2;
      updateHUD();
      triggerLevelClear();
      return;
    }

    if (dryClocks.length > 0) {
      state.routeCheckNote = `${dryClocks.length} Dry · Fold`;
      state.routeCheckTone = "warn";
      state.routeCheckTimer = 2.8;
      audio.playMiss();
      for (const c of dryClocks) {
        const tc = getClockTransform(c);
        addRipple(tc.x, tc.y, "rgba(240, 159, 109, 0.85)");
        addFloat(tc.x, tc.y - layout.clockRadius * 0.72, "DRY", "#f4a472");
      }
    } else {
      state.routeCheckNote = `${unlockedClocks.length} Ready to Chime`;
      state.routeCheckTone = "ready";
      state.routeCheckTimer = 2.8;
      audio.playTransfer();
      for (const c of unlockedClocks) {
        const tc = getClockTransform(c);
        addRipple(tc.x, tc.y, "rgba(77, 224, 216, 0.85)");
      }
    }
    updateHUD();
  }

  function nextLevel() {
    audio.ensure();
    state.mode = "playing";
    loadLevel(state.level + 1);
    overlayClear.classList.add("hidden");
    overlayVictory.classList.add("hidden");
    hudTop.classList.remove("hidden");
    hudBottom.classList.remove("hidden");
  }

  function triggerLevelClear() {
    const finalChart = state.level >= ATLAS_COUNT;
    state.mode = finalChart ? "victory" : "clear";
    markChapterCompleted(state.level);
    const tideBonus = Math.round(state.timeLeft * 12);
    const foldBonus = Math.max(0, 150 - state.foldsThisLevel * 18);
    state.score += tideBonus + foldBonus;

    clearTitle.textContent = `Chart ${toRoman(state.level)} Cleared`;
    clearScore.textContent = String(state.score);
    clearBonus.textContent = `+${tideBonus + foldBonus}`;
    clearFolds.textContent = String(state.foldsThisLevel);
    victoryScore.textContent = state.score.toLocaleString();

    audio.playLevelClear();
    updateHUD();
    setTimeout(() => {
      if (state.mode === "clear") {
        overlayClear.classList.remove("hidden");
      } else if (state.mode === "victory") {
        overlayVictory.classList.remove("hidden");
      }
    }, 450);
  }

  function triggerGameOver() {
    state.mode = "over";
    overlayPause.classList.add("hidden");
    overlayClear.classList.add("hidden");
    overlayVictory.classList.add("hidden");
    overLevel.textContent = String(state.level);
    overScore.textContent = String(state.score);
    overlayOver.classList.remove("hidden");
  }

  // ---------------------------------------------------------
  // Fold Mechanics & Tide Transfer
  // ---------------------------------------------------------
  function toggleFold() {
    if (state.mode !== "playing") return;
    state.folded = !state.folded;
    state.targetFoldProgress = state.folded ? 1 : 0;
    state.foldTransferDone = false;
    if (state.folded) {
      state.foldsThisLevel += 1;
    }
    audio.playFold(state.folded);
    syncFoldButtonUI();
  }

  function setAxis(axis) {
    if (state.mode !== "playing") return;
    if (!state.allowedAxes.includes(axis)) return;
    if (state.axis === axis) return;
    // Unfold smoothly before switching axes
    if (state.folded) {
      state.folded = false;
      state.targetFoldProgress = 0;
      state.foldProgress = 0;
      syncFoldButtonUI();
    }
    state.axis = axis;
    syncAxisUI();
    audio.playFold(false);
  }

  function syncAxisUI() {
    if (state.allowedAxes.length > 1) {
      axisToggle.classList.remove("hidden");
    } else {
      axisToggle.classList.add("hidden");
    }
    btnAxisV.classList.toggle("active", state.axis === "v");
    btnAxisH.classList.toggle("active", state.axis === "h");
  }

  function syncFoldButtonUI() {
    btnFold.classList.toggle("folded", state.folded);
    foldLabel.textContent = state.folded ? "UNFOLD CHART" : "FOLD CHART";
  }

  // Returns screen coordinates & scale for a clock given foldProgress (0..1)
  function getClockTransform(clock, progress = state.foldProgress) {
    const theta = progress * Math.PI; // 0 -> PI
    const cosT = Math.cos(theta);
    let x = clock.homeX;
    let y = clock.homeY;
    let scaleX = 1;
    let scaleY = 1;
    let isMovingFlap = false;
    let backSide = false;

    if (state.axis === "v") {
      // Left half folds over onto Right half
      if (clock.nx < 0) {
        isMovingFlap = true;
        const dx = clock.homeX - layout.cx;
        x = layout.cx + dx * cosT;
        scaleX = Math.max(0.06, Math.abs(cosT));
        backSide = cosT > 0 ? false : true;
      }
    } else {
      // Top half folds down onto Bottom half
      if (clock.ny < 0) {
        isMovingFlap = true;
        const dy = clock.homeY - layout.cy;
        y = layout.cy + dy * cosT;
        scaleY = Math.max(0.06, Math.abs(cosT));
        backSide = cosT > 0 ? false : true;
      }
    }

    return { x, y, scaleX, scaleY, isMovingFlap, backSide, sinT: Math.sin(theta) };
  }

  // Check overlapping pairs once fold lands
  function resolveFoldTransfer() {
    const threshold = layout.clockRadius * 0.95;
    let transferred = 0;

    for (let i = 0; i < state.clocks.length; i++) {
      for (let j = i + 1; j < state.clocks.length; j++) {
        const a = state.clocks[i];
        const b = state.clocks[j];
        const ta = getClockTransform(a, 1);
        const tb = getClockTransform(b, 1);
        const dist = Math.hypot(ta.x - tb.x, ta.y - tb.y);
        if (dist <= threshold) {
          if (a.filled && !b.filled) {
            b.filled = true;
            b.transferFlash = 1;
            a.transferFlash = 0.65;
            spawnBurst(tb.x, tb.y, "#4de0d8", 18);
            addFloat(tb.x, tb.y - layout.clockRadius * 0.7, "FLOODED", "#4de0d8");
            transferred++;
          } else if (b.filled && !a.filled) {
            a.filled = true;
            a.transferFlash = 1;
            b.transferFlash = 0.65;
            spawnBurst(ta.x, ta.y, "#4de0d8", 18);
            addFloat(ta.x, ta.y - layout.clockRadius * 0.7, "FLOODED", "#4de0d8");
            transferred++;
          }
        }
      }
    }

    if (transferred > 0) {
      audio.playTransfer();
      state.screenShake = Math.min(8, 3 + transferred * 1.5);
    }
  }

  // Check if a clock hand is inside its golden arc
  function isInTargetArc(clock) {
    return angleDiff(clock.angle, clock.targetAngle) <= clock.arcWidth * 0.54;
  }

  // Check if a clock is overlapped with another clock right now
  function getOverlappingClocks(targetClock) {
    const tt = getClockTransform(targetClock);
    const hits = [];
    for (const c of state.clocks) {
      const tc = getClockTransform(c);
      if (Math.hypot(tc.x - tt.x, tc.y - tt.y) <= layout.clockRadius * 0.92) {
        hits.push(c);
      }
    }
    return hits;
  }

  // ---------------------------------------------------------
  // Particle / FX Helpers
  // ---------------------------------------------------------
  function spawnBurst(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const ang = (TAU * i) / count + (Math.random() - 0.5) * 0.35;
      const spd = 65 + Math.random() * 140;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2 + Math.random() * 3.2,
        life: 0.48 + Math.random() * 0.36,
        maxLife: 0.84,
        color,
      });
    }
  }

  function spawnConfetti(x, y, count = 32) {
    const colors = ["#f0d793", "#6fd3bd", "#f6efe0", "#e5a976"];
    for (let i = 0; i < count; i++) {
      const angle = (TAU * i) / count + (Math.random() - 0.5) * 0.3;
      const speed = 80 + Math.random() * 150;
      const life = 1.1 + Math.random() * 0.55;
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 65,
        w: 4 + Math.random() * 5,
        h: 6 + Math.random() * 7,
        rotation: Math.random() * TAU,
        spin: (Math.random() - 0.5) * 12,
        life,
        maxLife: life,
        color: colors[i % colors.length],
        confetti: true,
      });
    }
  }

  function spawnPaperShreds(x, y, count = 18) {
    const colors = ["#f6efe0", "#eadcc0", "#d9c69e"];
    for (let i = 0; i < count; i++) {
      const angle = (TAU * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = 45 + Math.random() * 125;
      const life = 0.65 + Math.random() * 0.45;
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        w: 4 + Math.random() * 8,
        h: 5 + Math.random() * 9,
        rotation: Math.random() * TAU,
        spin: (Math.random() - 0.5) * 15,
        life,
        maxLife: life,
        color: colors[i % colors.length],
        paper: true,
      });
    }
  }

  function addRipple(x, y, color) {
    state.ripples.push({
      x,
      y,
      r: layout.clockRadius * 0.55,
      maxR: layout.clockRadius * 1.85,
      alpha: 0.85,
      color,
    });
  }

  function addFloat(x, y, text, color) {
    state.floats.push({
      x,
      y,
      vy: -48,
      text,
      color,
      life: 0.95,
      maxLife: 0.95,
    });
  }

  // ---------------------------------------------------------
  // Input Handling (Mouse / Touch / Keyboard)
  // ---------------------------------------------------------
  function findClockAt(px, py) {
    const hitR = layout.clockRadius * 1.06;
    // Check top-most clocks first (moving flap renders on top when folding/folded)
    const ordered = [...state.clocks].sort((a, b) => {
      const ta = getClockTransform(a);
      const tb = getClockTransform(b);
      if (ta.isMovingFlap !== tb.isMovingFlap) return ta.isMovingFlap ? -1 : 1;
      return 0;
    });
    for (const c of ordered) {
      const tc = getClockTransform(c);
      const dx = (px - tc.x) / Math.max(0.45, tc.scaleX);
      const dy = (py - tc.y) / Math.max(0.45, tc.scaleY);
      if (Math.hypot(dx, dy) <= hitR) {
        return c;
      }
    }
    return null;
  }

  function handleCanvasClick(px, py) {
    if (state.mode !== "playing") return;
    audio.ensure();

    const clicked = findClockAt(px, py);
    if (!clicked) {
      // Allow clicking near the crease seam to fold/unfold
      const nearCrease =
        state.axis === "v"
          ? Math.abs(px - layout.cx) < 28 && Math.abs(py - layout.cy) < layout.boardH * 0.58
          : Math.abs(py - layout.cy) < 28 && Math.abs(px - layout.cx) < layout.boardW * 0.58;
      if (nearCrease) {
        toggleFold();
      }
      return;
    }

    const tc = getClockTransform(clicked);
    const group = getOverlappingClocks(clicked);

    // Filter actionable (filled & unlocked) clocks under the click
    const candidates = group.filter((c) => c.filled && !c.locked);
    if (candidates.length === 0) {
      if (group.some((c) => !c.filled)) {
        clicked.missFlash = 0.7;
        audio.playMiss();
        addFloat(tc.x, tc.y - layout.clockRadius * 0.75, "FOLD TO FLOOD", "#9cb4be");
      }
      return;
    }

    // Lock any candidate whose hand is inside the target arc
    const inArc = candidates.filter((c) => isInTargetArc(c));
    if (inArc.length > 0) {
      const doubled = inArc.length >= 2;
      const lockedBefore = state.clocks.filter((c) => c.locked).length;
      for (const c of inArc) {
        c.locked = true;
        c.angle = c.targetAngle;
        c.lockPulse = 1;
      }

      state.combo += inArc.length;
      const pts = inArc.length * 100 * (doubled ? 2 : 1) + Math.min(state.combo, 8) * 15;
      state.score += pts;
      state.screenShake = doubled ? 7 : 3.5;

      audio.playChime(lockedBefore, doubled);
      spawnBurst(tc.x, tc.y, doubled ? "#4de0d8" : "#f7dfa0", doubled ? 26 : 16);
      addRipple(tc.x, tc.y, doubled ? "#4de0d8" : "#f7dfa0");
      addFloat(
        tc.x,
        tc.y - layout.clockRadius * 0.85,
        doubled ? `2× RESONANCE +${pts}` : `+${pts}`,
        doubled ? "#4de0d8" : "#f7dfa0"
      );

      updateHUD();

      // Check chart clear
      const lockedNow = state.clocks.filter((c) => c.locked).length;
      if (lockedNow >= state.targetDeliveries) {
        triggerLevelClear();
      }
    } else {
      // Missed the golden window — costs 1 life
      for (const c of candidates) {
        c.missFlash = 0.85;
      }
      state.combo = 0;
      state.lives = Math.max(0, state.lives - 1);
      state.timeLeft = Math.max(0, state.timeLeft - 1.5);
      state.screenShake = 5;
      audio.playMiss();
      addRipple(tc.x, tc.y, "rgba(240, 130, 95, 0.78)");
      addFloat(
        tc.x,
        tc.y - layout.clockRadius * 0.75,
        state.lives > 0 ? "-1 LIFE · WAIT" : "OUT OF LIVES",
        "#f09f6d"
      );
      updateHUD();
      if (state.lives <= 0) {
        triggerGameOver();
      }
    }
  }

  function getCanvasPoint(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
    };
  }

  canvas.addEventListener("pointerdown", (e) => {
    const point = getCanvasPoint(e);
    if (e.button === 2) {
      rotateDeliveryTileAt(point.x, point.y, -1);
      return;
    }

    if (state.deliveryTiles.length > 0) {
      const tile = getDeliveryTileAt(point.x, point.y);
      if (e.button === 0 && !e.shiftKey && tile && tile.kind === "delivery") {
        dispatchCourier();
        return;
      }
      if (e.shiftKey && rotateDeliveryTileAt(point.x, point.y, 1)) return;
      if (!findClockAt(point.x, point.y) && rotateDeliveryTileAt(point.x, point.y, 1)) return;
    }
    handleCanvasClick(point.x, point.y);
  });

  canvas.addEventListener("contextmenu", (e) => {
    if (state.deliveryTiles.length > 0) e.preventDefault();
  });

  canvas.addEventListener("pointermove", (e) => {
    const point = getCanvasPoint(e);
    const hit = findClockAt(point.x, point.y);
    state.hoveredClockId = hit ? hit.id : -1;
    const overTile =
      state.deliveryTiles.length > 0 &&
      point.x >= GRID_X &&
      point.x < GRID_X + GRID_COLUMNS * TILE_SIZE &&
      point.y >= GRID_Y &&
      point.y < GRID_Y + GRID_ROWS * TILE_SIZE;
    canvas.style.cursor = hit || overTile ? "pointer" : "default";
  });

  window.addEventListener("keydown", (e) => {
    if (e.code === "Space" || e.key === "f" || e.key === "F") {
      if (state.mode === "playing") {
        e.preventDefault();
        toggleFold();
      } else if (state.mode === "title" && e.code === "Space") {
        e.preventDefault();
        startNewGame();
      } else if (state.mode === "clear" && e.code === "Space") {
        e.preventDefault();
        nextLevel();
      }
    } else if (e.key === "v" || e.key === "V") {
      setAxis("v");
    } else if (e.key === "h" || e.key === "H") {
      setAxis("h");
    } else if (e.key === "r" || e.key === "R") {
      if (state.mode === "playing" || state.mode === "over") {
        retryCurrentLevel();
      }
    } else if (e.key === "m" || e.key === "M") {
      toggleMute();
    } else if (e.key === "a" || e.key === "A") {
      if (state.mode === "atlas") closeAtlas();
      else openAtlas(state.mode);
    } else if (e.key === "p" || e.key === "P") {
      togglePause();
    } else if (e.key === "c" || e.key === "C") {
      checkRoute();
    } else if (e.key === "Escape") {
      if (state.mode === "help") closeHowTo();
      else if (state.mode === "atlas") closeAtlas();
      else if (state.mode === "playing" || state.mode === "paused") togglePause();
    }
  });

  function toggleMute() {
    audio.muted = !audio.muted;
    muteIcon.innerHTML = audio.muted ? "&#128263;" : "&#128266;";
  }

  btnPlay.addEventListener("click", startNewGame);
  btnNext.addEventListener("click", nextLevel);
  btnRetryLevel.addEventListener("click", retryCurrentLevel);
  btnRestartGame.addEventListener("click", startNewGame);
  btnPause.addEventListener("click", togglePause);
  btnResume.addEventListener("click", togglePause);
  btnHelp.addEventListener("click", () => openHowTo(btnHelp));
  btnHelpTitle.addEventListener("click", () => openHowTo(btnHelpTitle));
  btnHelpPause.addEventListener("click", () => openHowTo(btnHelpPause));
  btnCloseHowTo.addEventListener("click", closeHowTo);
  btnMenu.addEventListener("click", returnToTitle);
  btnMenuPause.addEventListener("click", returnToTitle);
  btnMenuClear.addEventListener("click", returnToTitle);
  btnMenuOver.addEventListener("click", returnToTitle);
  btnOpenAtlasPause.addEventListener("click", () => {
    overlayPause.classList.add("hidden");
    openAtlas("paused");
  });
  btnRestartPause.addEventListener("click", retryCurrentLevel);
  btnCheckRoute.addEventListener("click", checkRoute);
  btnAtlas.addEventListener("click", () => openAtlas(state.mode === "paused" ? "paused" : "playing"));
  btnOpenAtlasTitle.addEventListener("click", () => openAtlas("title"));
  btnOpenAtlasClear.addEventListener("click", () => openAtlas("clear"));
  btnOpenAtlasOver.addEventListener("click", () => openAtlas("over"));
  btnNewVoyage.addEventListener("click", startNewGame);
  btnOpenAtlasVictory.addEventListener("click", () => openAtlas("victory"));
  btnMenuVictory.addEventListener("click", returnToTitle);
  btnCloseAtlas.addEventListener("click", closeAtlas);
  btnAtlasReset.addEventListener("click", resetAtlasProgress);
  btnFold.addEventListener("click", toggleFold);
  btnAxisV.addEventListener("click", () => setAxis("v"));
  btnAxisH.addEventListener("click", () => setAxis("h"));
  btnMute.addEventListener("click", toggleMute);
  btnRestart.addEventListener("click", retryCurrentLevel);
  window.addEventListener("resize", resize);

  // ---------------------------------------------------------
  // HUD Sync
  // ---------------------------------------------------------
  function updateHUD() {
    const lockedCount = state.clocks.filter((c) => c.locked).length;
    const goalCount = state.targetDeliveries || state.clocks.length;
    const dryCount = state.clocks.filter((c) => !c.filled).length;

    hudChapterTag.textContent = `CHAPTER ${toRoman(state.level)}`;
    hudLevelName.textContent = state.chartName || `Chart ${state.level}`;
    hudDeliveries.textContent = `${Math.min(lockedCount, goalCount)} / ${goalCount}`;
    hudCourierProgress.textContent = `${state.routeDeliveriesCompleted} / ${state.deliveryGoalCount}`;
    hudCourierPill.classList.toggle("hidden", state.deliveryGoalCount === 0);
    hudScore.textContent = state.score.toLocaleString();
    hudTideClock.textContent = formatClock(state.timeLeft);

    const pips = hudLives.querySelectorAll(".life-pip");
    pips.forEach((pip, idx) => {
      pip.classList.toggle("active", idx < state.lives);
    });
    hudLives.setAttribute("aria-label", `${state.lives} lives remaining`);

    const pct = clamp((state.timeLeft / Math.max(1, state.timeLimit)) * 100, 0, 100);
    hudTideFill.style.width = `${pct}%`;
    hudTideFill.classList.toggle("low", pct < 25);

    // Route status indicator
    let routeText = "Needs Fold";
    let routeTone = "warn";
    if (state.routeCheckTimer > 0 && state.routeCheckNote) {
      routeText = state.routeCheckNote;
      routeTone = state.routeCheckTone;
    } else if (lockedCount >= goalCount && goalCount > 0) {
      routeText = "Verified!";
      routeTone = "verified";
    } else if (dryCount === 0) {
      routeText = "Route Flooded";
      routeTone = "ready";
    } else {
      routeText = `${dryCount} Dry · Fold`;
      routeTone = "warn";
    }

    hudRouteStatus.textContent = routeText;
    hudRoutePill.classList.toggle("status-ready", routeTone === "ready");
    hudRoutePill.classList.toggle("status-verified", routeTone === "verified");
    hudRoutePill.classList.toggle("status-warn", routeTone === "warn");
  }

  // ---------------------------------------------------------
  // Update Loop
  // ---------------------------------------------------------
  let lastTime = performance.now();

  function update(dt) {
    if (state.mode === "paused" || state.mode === "help") {
      return;
    }

    state.elapsed += dt;
    if (state.routeCheckTimer > 0) {
      state.routeCheckTimer = Math.max(0, state.routeCheckTimer - dt);
    }

    if (state.mode === "playing" && state.level === 5 && !state.courier.active) {
      state.clockworkElapsed += dt;
      while (state.clockworkElapsed >= 3) {
        state.clockworkElapsed -= 3;
        state.deliveryTiles.forEach((tile) => {
          if (tile.feature === "clockwork" && !tile.broken) {
            tile.connections = rotateTileConnections(tile.connections, 1);
          }
        });
        state.deliveryRouteComplete = updateDeliveryConnections();
      }
    }

    if (state.courier.active) {
      state.courier.distance += dt * 4;
      state.courier.trailElapsed += dt;
      if (state.courier.trailElapsed >= 0.1) {
        state.courier.trailElapsed -= 0.1;
        const position = getCourierPosition();
        if (position) spawnBurst(position.x, position.y, "#6fd3bd", 3);
      }
      if (state.courier.distance >= state.courier.path.length - 1) {
        completeCourierDelivery();
      }
    }

    // Smooth fold animation
    const prevFold = state.foldProgress;
    state.foldProgress = lerp(state.foldProgress, state.targetFoldProgress, Math.min(1, dt * 8.5));
    if (Math.abs(state.foldProgress - state.targetFoldProgress) < 0.004) {
      state.foldProgress = state.targetFoldProgress;
    }

    // Trigger water transfer as the fold lands
    if (state.folded && !state.foldTransferDone && state.foldProgress >= 0.92 && prevFold < 0.98) {
      state.foldTransferDone = true;
      resolveFoldTransfer();
    }

    // Screen shake decay
    state.screenShake = Math.max(0, state.screenShake - dt * 26);

    // Update tide countdown during play
    if (state.mode === "playing") {
      state.timeLeft = Math.max(0, state.timeLeft - dt);
      updateHUD();
      if (state.timeLeft <= 0) {
        triggerGameOver();
      }
    }

    // Update clocks
    for (const c of state.clocks) {
      if (!c.locked) {
        // Slight slow-motion grace while folded so double chimes feel great
        const tempo = state.folded ? 0.84 : 1.0;
        c.angle = normalizeAngle(c.angle + c.speed * tempo * dt);
        if (state.rotateArcs) {
          c.targetAngle = normalizeAngle(c.targetAngle - c.speed * 0.22 * tempo * dt);
        }
      }
      c.wavePhase += dt * (c.filled ? 2.4 : 1.0);
      c.fillLevel = lerp(c.fillLevel, c.filled ? 1 : 0, Math.min(1, dt * 5.2));
      c.lockPulse = Math.max(0, c.lockPulse - dt * 1.6);
      c.missFlash = Math.max(0, c.missFlash - dt * 2.8);
      c.transferFlash = Math.max(0, c.transferFlash - dt * 1.9);
    }

    // Particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.confetti || p.paper) {
        p.vy += 220 * dt;
        p.vx *= 0.99;
        p.rotation += p.spin * dt;
      } else {
        p.vx *= 0.94;
        p.vy *= 0.94;
      }
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }

    // Ripples
    for (let i = state.ripples.length - 1; i >= 0; i--) {
      const r = state.ripples[i];
      r.r = lerp(r.r, r.maxR, Math.min(1, dt * 4.5));
      r.alpha -= dt * 1.25;
      if (r.alpha <= 0) state.ripples.splice(i, 1);
    }

    // Floating labels
    for (let i = state.floats.length - 1; i >= 0; i--) {
      const f = state.floats[i];
      f.y += f.vy * dt;
      f.vy *= 0.96;
      f.life -= dt;
      if (f.life <= 0) state.floats.splice(i, 1);
    }

    // Ambient ocean motes
    for (const b of state.ambientBubbles) {
      b.y -= b.speed * dt;
      b.drift += dt * 0.7;
      if (b.y < -0.05) {
        b.y = 1.05;
        b.x = Math.random();
      }
    }
  }

  // ---------------------------------------------------------
  // Canvas Rendering
  // ---------------------------------------------------------
  function drawBackground() {
    const { w, h, cx, cy } = layout;
    const theme = CANVAS_THEMES[state.theme] || CANVAS_THEMES.forest;

    const bg = ctx.createRadialGradient(cx, cy * 0.9, 40, cx, cy, Math.max(w, h) * 0.78);
    bg.addColorStop(0, theme.inner);
    bg.addColorStop(0.5, theme.middle);
    bg.addColorStop(1, theme.outer);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalAlpha = 0.085;
    for (let band = 0; band < 3; band++) {
      ctx.beginPath();
      const baseY = h * (0.76 + band * 0.08);
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 28) {
        const y =
          baseY +
          Math.sin(x * 0.008 + state.elapsed * (0.65 + band * 0.18) + band * 1.4) * (14 + band * 4);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = band === 0 ? theme.accent : theme.wave;
      ctx.fill();
    }
    ctx.restore();

    drawThemeDecorations(theme);

    ctx.save();
    ctx.translate(cx, cy);
    const roseR = Math.min(layout.boardW, layout.boardH) * 0.62;
    ctx.strokeStyle = theme.accent;
    ctx.globalAlpha = 0.16;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, roseR, 0, TAU);
    ctx.stroke();

    ctx.setLineDash([4, 9]);
    ctx.beginPath();
    ctx.arc(0, 0, roseR * 1.24, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < 16; i++) {
      const a = (TAU * i) / 16 + state.elapsed * 0.012;
      const inner = i % 4 === 0 ? roseR * 0.86 : roseR * 0.94;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      ctx.lineTo(Math.cos(a) * (roseR * 1.04), Math.sin(a) * (roseR * 1.04));
      ctx.stroke();
    }
    ctx.restore();

    for (const b of state.ambientBubbles) {
      const bx = b.x * w + Math.sin(b.drift) * 14;
      const by = b.y * h;
      ctx.globalAlpha = b.alpha * 0.8;
      ctx.fillStyle = theme.detail;
      ctx.beginPath();
      ctx.arc(bx, by, b.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawThemeDecorations(theme) {
    ctx.save();
    ctx.globalAlpha = 0.56;

    if (state.theme === "village") {
      for (const x of [18, 916]) {
        const y = x < 100 ? 475 : 430;
        ctx.fillStyle = theme.detail;
        ctx.fillRect(x + 10, y + 20, 54, 34);
        ctx.beginPath();
        ctx.moveTo(x, y + 21);
        ctx.lineTo(x + 37, y - 5);
        ctx.lineTo(x + 74, y + 21);
        ctx.closePath();
        ctx.fillStyle = theme.accent;
        ctx.fill();
        ctx.fillStyle = theme.outer;
        ctx.fillRect(x + 33, y + 35, 10, 19);
        ctx.fillRect(x + 18, y + 28, 8, 8);
        ctx.fillRect(x + 49, y + 28, 8, 8);
      }
    } else if (state.theme === "lighthouse") {
      ctx.fillStyle = theme.accent;
      ctx.beginPath();
      ctx.moveTo(942, 304);
      ctx.lineTo(585, 178);
      ctx.lineTo(885, 366);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = theme.detail;
      ctx.fillRect(929, 318, 38, 132);
      ctx.beginPath();
      ctx.moveTo(924, 320);
      ctx.lineTo(948, 283);
      ctx.lineTo(972, 320);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = theme.accent;
      ctx.fillRect(937, 294, 22, 18);
      ctx.fillStyle = theme.outer;
      ctx.fillRect(936, 350, 8, 16);
      ctx.fillRect(952, 350, 8, 16);
    } else if (state.theme === "forest") {
      for (const [x, y, height] of [[48, 480, 100], [950, 510, 120]]) {
        ctx.fillStyle = theme.detail;
        ctx.fillRect(x - 5, y + height * 0.45, 10, height * 0.55);
        ctx.fillStyle = theme.wave;
        for (let layer = 0; layer < 3; layer++) {
          const top = y + layer * height * 0.25;
          ctx.beginPath();
          ctx.moveTo(x, top);
          ctx.lineTo(x - height * (0.32 - layer * 0.06), top + height * 0.42);
          ctx.lineTo(x + height * (0.32 - layer * 0.06), top + height * 0.42);
          ctx.closePath();
          ctx.fill();
        }
      }
    } else if (state.theme === "meridian") {
      for (const x of [52, 948]) {
        ctx.strokeStyle = theme.detail;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, 310, 29, 0, TAU);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, 270);
        ctx.lineTo(x, 350);
        ctx.moveTo(x - 40, 310);
        ctx.lineTo(x + 40, 310);
        ctx.moveTo(x - 24, 282);
        ctx.lineTo(x + 24, 338);
        ctx.moveTo(x + 24, 282);
        ctx.lineTo(x - 24, 338);
        ctx.stroke();
        ctx.fillStyle = theme.accent;
        ctx.beginPath();
        ctx.arc(x, 310, 4, 0, TAU);
        ctx.fill();
      }
    } else if (state.theme === "springTide") {
      for (const x of [48, 952]) {
        ctx.strokeStyle = theme.detail;
        ctx.lineWidth = 2;
        for (let ring = 0; ring < 4; ring++) {
          ctx.beginPath();
          ctx.arc(x, 310, 16 + ring * 10, -1.15, 1.15);
          ctx.stroke();
        }
        ctx.fillStyle = theme.accent;
        ctx.beginPath();
        ctx.arc(x, 310, 7, 0, TAU);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function drawChartBoard() {
    const { cx, cy, boardW, boardH } = layout;
    const hw = boardW * 0.56;
    const hh = boardH * 0.56;
    const p = state.foldProgress;
    const cosT = Math.cos(p * Math.PI);

    ctx.save();

    // Stationary cream-paper half of the chart
    ctx.beginPath();
    if (state.axis === "v") {
      roundRectPath(ctx, cx, cy - hh, hw, hh * 2, 22, [0, 22, 22, 0]);
    } else {
      roundRectPath(ctx, cx - hw, cy, hw * 2, hh, 22, [0, 0, 22, 22]);
    }
    ctx.fillStyle = "rgba(245, 237, 217, 0.14)";
    ctx.fill();
    ctx.strokeStyle = "rgba(210, 173, 90, 0.45)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Folding paper flap half of the chart (with 3D foreshortening)
    ctx.save();
    ctx.beginPath();
    if (state.axis === "v") {
      const flapW = hw * cosT;
      const xStart = Math.min(cx, cx - flapW);
      roundRectPath(
        ctx,
        xStart,
        cy - hh,
        Math.abs(flapW),
        hh * 2,
        22,
        cosT >= 0 ? [22, 0, 0, 22] : [0, 22, 22, 0]
      );
    } else {
      const flapH = hh * cosT;
      const yStart = Math.min(cy, cy - flapH);
      roundRectPath(
        ctx,
        cx - hw,
        yStart,
        hw * 2,
        Math.abs(flapH),
        22,
        cosT >= 0 ? [22, 22, 0, 0] : [0, 0, 22, 22]
      );
    }
    const shade = Math.sin(p * Math.PI);
    ctx.fillStyle =
      cosT >= 0
        ? `rgba(245, 237, 217, ${0.15 + shade * 0.08})`
        : `rgba(210, 173, 90, ${0.18 + shade * 0.12})`;
    ctx.fill();
    ctx.strokeStyle =
      p > 0.1 ? "rgba(240, 215, 147, 0.78)" : "rgba(210, 173, 90, 0.45)";
    ctx.lineWidth = p > 0.1 ? 2.2 : 1.6;
    ctx.stroke();
    ctx.restore();

    drawPaperTexture(cx - hw, cy - hh, hw * 2, hh * 2);

    // Subtle grid route path overlay (when defined for the chart)
    if (state.routes && state.routes.length > 0) {
      drawRoutePath();
    }

    // Subtle fold-pairing guide arcs between dry & full twins when unfolded
    if (p < 0.25 && state.mode === "playing") {
      drawPairingGuides();
    }

    // Glowing brass fold crease seam
    ctx.save();
    ctx.strokeStyle = state.folded ? "rgba(77, 224, 216, 0.9)" : "rgba(247, 223, 160, 0.65)";
    ctx.lineWidth = state.folded ? 3 : 2;
    ctx.setLineDash([10, 9]);
    ctx.beginPath();
    if (state.axis === "v") {
      ctx.moveTo(cx, cy - hh - 10);
      ctx.lineTo(cx, cy + hh + 10);
    } else {
      ctx.moveTo(cx - hw - 10, cy);
      ctx.lineTo(cx + hw + 10, cy);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Brass hinge medallions at crease ends
    const endPoints =
      state.axis === "v"
        ? [
            [cx, cy - hh],
            [cx, cy + hh],
          ]
        : [
            [cx - hw, cy],
            [cx + hw, cy],
          ];
    for (const [ex, ey] of endPoints) {
      ctx.fillStyle = state.folded ? "#4de0d8" : "#e0b86b";
      ctx.beginPath();
      ctx.arc(ex, ey, 5.5, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "#08161e";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
  }

  function drawPaperTexture(x, y, width, height) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, width, height);
    ctx.clip();
    ctx.strokeStyle = "rgba(255, 248, 224, 0.09)";
    ctx.lineWidth = 0.7;

    for (let i = 0; i < 72; i++) {
      const grainX = x + ((i * 137) % width);
      const grainY = y + ((i * 83) % height);
      const grainLength = 6 + (i % 5) * 3;
      ctx.beginPath();
      ctx.moveTo(grainX, grainY);
      ctx.lineTo(grainX + grainLength, grainY + Math.sin(i * 1.7) * 1.3);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(255, 248, 224, 0.11)";
    for (let i = 0; i < 45; i++) {
      const dotX = x + ((i * 59 + 17) % width);
      const dotY = y + ((i * 97 + 31) % height);
      ctx.fillRect(dotX, dotY, 1.2, 1.2);
    }
    ctx.restore();
  }

  function drawRoutePath() {
    if (state.deliveryTiles.length > 0) {
      drawDeliveryBoard();
      return;
    }

    const cols = state.gridCols || GRID_COLUMNS;
    const rows = state.gridRows || GRID_ROWS;

    const toXY = (col, row) => [
      GRID_X + (col + 0.5) * TILE_SIZE,
      GRID_Y + (row + 0.5) * TILE_SIZE,
    ];

    const routeColors = [
      "rgba(240, 215, 147, 0.56)",
      "rgba(111, 211, 189, 0.52)",
      "rgba(229, 169, 118, 0.5)",
    ];

    ctx.save();

    // Subtle 7×5 tile grid
    ctx.strokeStyle = "rgba(245, 237, 217, 0.14)";
    ctx.lineWidth = 1;
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const x = GRID_X + c * TILE_SIZE;
        const y = GRID_Y + r * TILE_SIZE;
        const [gx, gy] = toXY(c, r);
        ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = "rgba(245, 237, 217, 0.14)";
        ctx.beginPath();
        ctx.arc(gx, gy, 2.1, 0, TAU);
        ctx.fill();
      }
    }

    // Draw each delivery route with its own tint
    state.routes.forEach((route, rIdx) => {
      if (!route || route.length < 2) return;
      ctx.strokeStyle = routeColors[rIdx % routeColors.length];
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      route.forEach(([c, r], idx) => {
        const [px, py] = toXY(c, r);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      // Waypoint nodes with start/end seals
      route.forEach(([c, r], idx) => {
        const [px, py] = toXY(c, r);
        const isStart = idx === 0;
        const isEnd = idx === route.length - 1;
        ctx.beginPath();
        ctx.arc(px, py, isStart || isEnd ? 5.5 : 3.2, 0, TAU);
        ctx.fillStyle = isEnd ? "#6fd3bd" : isStart ? "#f0d793" : "rgba(245, 237, 217, 0.65)";
        ctx.fill();
        if (isStart || isEnd) {
          ctx.strokeStyle = "#10261e";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      });
    });

    ctx.restore();
  }

  function drawDeliveryBoard() {
    ctx.save();
    ctx.lineWidth = 1.5;

    for (const tile of state.deliveryTiles) {
      const x = GRID_X + tile.col * TILE_SIZE;
      const y = GRID_Y + tile.row * TILE_SIZE;
      const centerX = x + TILE_SIZE / 2;
      const centerY = y + TILE_SIZE / 2;

      ctx.fillStyle = tile.broken
        ? "rgba(104, 55, 45, 0.35)"
        : tile.kind === "start"
          ? "rgba(77, 224, 216, 0.18)"
          : tile.kind === "delivery"
            ? "rgba(240, 215, 147, 0.22)"
            : tile.feature === "fragile"
              ? "rgba(240, 130, 95, 0.12)"
              : "rgba(245, 237, 217, 0.1)";
      ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
      ctx.strokeStyle = "rgba(245, 237, 217, 0.24)";
      ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);

      if (tile.broken) {
        ctx.strokeStyle = "rgba(240, 130, 95, 0.9)";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(x + 24, y + 24);
        ctx.lineTo(x + TILE_SIZE - 24, y + TILE_SIZE - 24);
        ctx.moveTo(x + TILE_SIZE - 24, y + 24);
        ctx.lineTo(x + 24, y + TILE_SIZE - 24);
        ctx.stroke();
      } else {
        ctx.strokeStyle = tile.connected
          ? "rgba(77, 224, 216, 0.92)"
          : "rgba(210, 173, 90, 0.86)";
        ctx.lineWidth = 7;
        ctx.lineCap = "round";
        for (const direction of TILE_DIRECTIONS) {
          if (!(tile.connections & direction.bit)) continue;
          ctx.beginPath();
          ctx.moveTo(centerX, centerY);
          ctx.lineTo(
            centerX + direction.dc * (TILE_SIZE / 2),
            centerY + direction.dr * (TILE_SIZE / 2)
          );
          ctx.stroke();
        }

        if (tile.feature === "clockwork") {
          ctx.beginPath();
          ctx.arc(centerX, centerY, 13, 0, TAU);
          ctx.strokeStyle = "rgba(240, 215, 147, 0.9)";
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(centerX, centerY, 8, 0, TAU);
        ctx.fillStyle = tile.connected ? "#4de0d8" : "#d2ad5a";
        ctx.fill();
      }

      if (tile.kind !== "decorative") {
        const label =
          tile.kind === "start"
            ? "START"
            : `DELIVERY ${state.routeDeliveriesCompleted}/${state.deliveryGoalCount}`;
        ctx.font = '700 10px "Segoe UI", system-ui, sans-serif';
        const labelWidth = ctx.measureText(label).width + 12;
        ctx.fillStyle = "rgba(12, 29, 22, 0.94)";
        ctx.fillRect(centerX - labelWidth / 2, y + 5, labelWidth, 18);
        ctx.fillStyle = tile.connected ? "#8cf0e4" : "#f0d793";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, centerX, y + 14);
      }

      const featureLabel = tile.broken
        ? "BROKEN"
        : tile.feature === "fragile"
          ? "FRAGILE"
          : tile.feature === "clockwork"
            ? "CLOCK"
            : tile.feature === "rotating"
              ? "ROT"
              : "";
      if (featureLabel) {
        ctx.font = '700 8px "Segoe UI", system-ui, sans-serif';
        const badgeWidth = ctx.measureText(featureLabel).width + 8;
        const badgeX = x + TILE_SIZE - badgeWidth - 5;
        const badgeY = y + TILE_SIZE - 20;
        ctx.fillStyle = "rgba(12, 29, 22, 0.9)";
        ctx.fillRect(badgeX, badgeY, badgeWidth, 14);
        ctx.fillStyle = tile.broken ? "#f09f6d" : "#f0d793";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(featureLabel, badgeX + badgeWidth / 2, badgeY + 7);
      }
    }

    ctx.restore();
  }

  function drawCourier() {
    const position = getCourierPosition();
    if (!position) return;

    ctx.save();
    ctx.translate(position.x, position.y);
    ctx.rotate(position.angle + Math.sin(state.elapsed * 8) * 0.06);
    ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
    ctx.shadowBlur = 10;
    ctx.fillStyle = "#f0d793";
    ctx.fillRect(-13, -10, 26, 20);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#10261e";
    ctx.lineWidth = 2;
    ctx.strokeRect(-13, -10, 26, 20);
    ctx.beginPath();
    ctx.moveTo(-13, -10);
    ctx.lineTo(0, 1);
    ctx.lineTo(13, -10);
    ctx.stroke();
    ctx.restore();
  }

  function drawPairingGuides() {
    ctx.save();
    ctx.setLineDash([4, 7]);
    ctx.lineWidth = 1.25;
    for (const a of state.clocks) {
      if (!a.filled || a.locked) continue;
      for (const b of state.clocks) {
        if (b.filled || b.locked) continue;
        const mirrors =
          state.axis === "v"
            ? Math.abs(a.nx + b.nx) < 0.08 && Math.abs(a.ny - b.ny) < 0.08
            : Math.abs(a.ny + b.ny) < 0.08 && Math.abs(a.nx - b.nx) < 0.08;
        if (mirrors) {
          ctx.strokeStyle = `rgba(77, 224, 216, ${0.22 + Math.sin(state.elapsed * 3) * 0.1})`;
          ctx.beginPath();
          ctx.moveTo(a.homeX, a.homeY);
          const midX = (a.homeX + b.homeX) * 0.5;
          const midY = (a.homeY + b.homeY) * 0.5;
          if (state.axis === "v") {
            ctx.quadraticCurveTo(midX, midY - 28, b.homeX, b.homeY);
          } else {
            ctx.quadraticCurveTo(midX - 28, midY, b.homeX, b.homeY);
          }
          ctx.stroke();
        }
      }
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  function roundRectPath(c, x, y, w, h, r, radii) {
    const [tl, tr, br, bl] = radii || [r, r, r, r];
    const rx = Math.min(r, w / 2, h / 2);
    const rtl = Math.min(tl, rx);
    const rtr = Math.min(tr, rx);
    const rbr = Math.min(br, rx);
    const rbl = Math.min(bl, rx);
    c.moveTo(x + rtl, y);
    c.lineTo(x + w - rtr, y);
    c.quadraticCurveTo(x + w, y, x + w, y + rtr);
    c.lineTo(x + w, y + h - rbr);
    c.quadraticCurveTo(x + w, y + h, x + w - rbr, y + h);
    c.lineTo(x + rbl, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - rbl);
    c.lineTo(x, y + rtl);
    c.quadraticCurveTo(x, y, x + rtl, y);
    c.closePath();
  }

  function drawClock(clock) {
    const t = getClockTransform(clock);
    const r = layout.clockRadius;
    const isHovered = state.hoveredClockId === clock.id && state.mode === "playing";
    const inArc = clock.filled && !clock.locked && isInTargetArc(clock);

    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.scale(t.scaleX, t.scaleY);

    // Subtle lift shadow during fold
    if (t.isMovingFlap && t.sinT > 0.05) {
      ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
      ctx.shadowBlur = 18 * t.sinT;
      ctx.shadowOffsetY = 10 * t.sinT;
    }

    // Hover / locked / in-arc glow ring
    if (clock.locked) {
      const g = ctx.createRadialGradient(0, 0, r * 0.7, 0, 0, r * (1.28 + clock.lockPulse * 0.25));
      g.addColorStop(0, "rgba(247, 223, 160, 0.45)");
      g.addColorStop(1, "rgba(247, 223, 160, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r * (1.28 + clock.lockPulse * 0.25), 0, TAU);
      ctx.fill();
    } else if (inArc) {
      const g = ctx.createRadialGradient(0, 0, r * 0.78, 0, 0, r * 1.24);
      g.addColorStop(0, "rgba(77, 224, 216, 0.42)");
      g.addColorStop(1, "rgba(77, 224, 216, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.24, 0, TAU);
      ctx.fill();
    }

    // Clock glass face fill
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = clock.filled
      ? clock.locked
        ? "rgba(28, 56, 62, 0.92)"
        : "rgba(9, 28, 39, 0.88)"
      : "rgba(10, 22, 30, 0.58)";
    ctx.fill();

    // Animated tide water inside clock dial
    if (clock.fillLevel > 0.02) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r - 4, 0, TAU);
      ctx.clip();

      const waterY = r - clock.fillLevel * r * 1.16;
      const waterGrad = ctx.createLinearGradient(0, waterY - 12, 0, r);
      if (clock.locked) {
        waterGrad.addColorStop(0, "rgba(247, 223, 160, 0.58)");
        waterGrad.addColorStop(1, "rgba(196, 146, 60, 0.42)");
      } else {
        waterGrad.addColorStop(0, "rgba(77, 224, 216, 0.55)");
        waterGrad.addColorStop(1, "rgba(18, 96, 118, 0.65)");
      }

      ctx.beginPath();
      ctx.moveTo(-r, r);
      for (let x = -r; x <= r; x += 6) {
        const y = waterY + Math.sin(x * 0.09 + clock.wavePhase) * (clock.locked ? 2.5 : 5);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(r, r);
      ctx.closePath();
      ctx.fillStyle = waterGrad;
      ctx.fill();

      // Crest highlight line
      ctx.beginPath();
      for (let x = -r; x <= r; x += 6) {
        const y = waterY + Math.sin(x * 0.09 + clock.wavePhase) * (clock.locked ? 2.5 : 5);
        if (x === -r) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = clock.locked ? "rgba(255, 244, 204, 0.85)" : "rgba(182, 255, 247, 0.82)";
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.restore();
    }

    // Outer brass bezel (dashed if dry!)
    ctx.shadowColor = "transparent";
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    if (!clock.filled) {
      ctx.setLineDash([7, 6]);
      ctx.strokeStyle = "rgba(156, 180, 190, 0.55)";
      ctx.lineWidth = 2.5;
    } else if (clock.locked) {
      ctx.strokeStyle = "#f7dfa0";
      ctx.lineWidth = 4.2;
    } else if (clock.missFlash > 0) {
      ctx.strokeStyle = `rgba(240, 128, 90, ${0.55 + clock.missFlash * 0.45})`;
      ctx.lineWidth = 3.8;
    } else if (inArc) {
      ctx.strokeStyle = "#4de0d8";
      ctx.lineWidth = 4;
    } else {
      ctx.strokeStyle = isHovered ? "#f7dfa0" : "#cfa457";
      ctx.lineWidth = isHovered ? 3.8 : 3.2;
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Inner filigree ring
    ctx.beginPath();
    ctx.arc(0, 0, r - 9, 0, TAU);
    ctx.strokeStyle = clock.filled ? "rgba(224, 184, 107, 0.35)" : "rgba(156, 180, 190, 0.2)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // 12 dial tick marks
    for (let i = 0; i < 12; i++) {
      const a = (TAU * i) / 12;
      const major = i % 3 === 0;
      const r1 = r - (major ? 14 : 10);
      const r2 = r - 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
      ctx.strokeStyle = clock.filled
        ? major
          ? "rgba(247, 223, 160, 0.9)"
          : "rgba(224, 184, 107, 0.45)"
        : "rgba(156, 180, 190, 0.3)";
      ctx.lineWidth = major ? 2.2 : 1.1;
      ctx.stroke();
    }

    // Target golden tide arc on bezel
    const arcR = r - 3;
    const half = clock.arcWidth * 0.5;
    ctx.beginPath();
    ctx.arc(0, 0, arcR, clock.targetAngle - half, clock.targetAngle + half);
    if (!clock.filled) {
      ctx.strokeStyle = "rgba(156, 180, 190, 0.28)";
      ctx.lineWidth = 5;
    } else if (clock.locked) {
      ctx.strokeStyle = "#f7dfa0";
      ctx.lineWidth = 7.5;
    } else if (inArc) {
      ctx.strokeStyle = "#4de0d8";
      ctx.lineWidth = 9;
    } else {
      ctx.strokeStyle = "#e8c06c";
      ctx.lineWidth = 7.5;
    }
    ctx.lineCap = "round";
    ctx.stroke();

    // Clock tide hand
    const handLen = r - 12;
    ctx.save();
    ctx.rotate(clock.angle);
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(handLen, 0);
    ctx.strokeStyle = !clock.filled
      ? "rgba(156, 180, 190, 0.55)"
      : clock.locked
        ? "#f7dfa0"
        : inArc
          ? "#e6fffd"
          : "#f4f1e6";
    ctx.lineWidth = clock.locked ? 4 : 3.2;
    ctx.lineCap = "round";
    ctx.stroke();

    // Arrowhead pearl tip on the hand
    ctx.fillStyle = clock.locked ? "#f7dfa0" : inArc ? "#4de0d8" : "#f4f1e6";
    ctx.beginPath();
    ctx.arc(handLen - 2, 0, clock.filled ? 4.2 : 2.8, 0, TAU);
    ctx.fill();
    ctx.restore();

    // Center brass pivot pin
    ctx.fillStyle = clock.locked ? "#f7dfa0" : clock.filled ? "#e0b86b" : "#7e96a1";
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "#08161e";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Tiny status glyph for dry or locked clocks
    if (!clock.filled) {
      ctx.font = `700 ${Math.max(9, Math.round(r * 0.17))}px "Segoe UI", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(176, 204, 214, 0.78)";
      ctx.fillText("DRY", 0, r * 0.42);
    } else if (clock.locked) {
      ctx.font = `700 ${Math.max(10, Math.round(r * 0.18))}px "Segoe UI", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#fff4d1";
      ctx.fillText("✦", 0, r * 0.42);
    }

    // Flood flash overlay
    if (clock.transferFlash > 0) {
      ctx.beginPath();
      ctx.arc(0, 0, r + 4, 0, TAU);
      ctx.strokeStyle = `rgba(77, 224, 216, ${clock.transferFlash})`;
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawFX() {
    // Ripples
    for (const rp of state.ripples) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, rp.alpha);
      ctx.strokeStyle = rp.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }

    // Particles
    for (const p of state.particles) {
      ctx.save();
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      if (p.confetti || p.paper) {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        if (p.paper) {
          ctx.beginPath();
          ctx.moveTo(-p.w / 2, -p.h / 2);
          ctx.lineTo(p.w / 2, 0);
          ctx.lineTo(-p.w / 2, p.h / 2);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }

    // Floating score/status labels
    for (const f of state.floats) {
      const a = clamp(f.life / f.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = '700 13px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0, 0, 0, 0.7)";
      ctx.shadowBlur = 8;
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }
  }

  function render() {
    ctx.save();
    ctx.setTransform(layout.dpr, 0, 0, layout.dpr, 0, 0);

    if (state.screenShake > 0.1) {
      const sx = (Math.random() - 0.5) * state.screenShake * 1.4;
      const sy = (Math.random() - 0.5) * state.screenShake * 1.4;
      ctx.translate(sx, sy);
    }

    drawBackground();
    drawChartBoard();

    // Draw stationary half clocks first, moving flap clocks on top
    const stationary = [];
    const moving = [];
    for (const c of state.clocks) {
      const t = getClockTransform(c);
      if (t.isMovingFlap) moving.push(c);
      else stationary.push(c);
    }
    for (const c of stationary) drawClock(c);
    for (const c of moving) drawClock(c);

    drawCourier();
    drawFX();
    ctx.restore();
  }

  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // Boot live animated title screen
  loadAtlasProgress();
  seedBubbles();
  loadLevel(1);
  requestAnimationFrame(loop);
})();
