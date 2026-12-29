const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const VIRTUAL_W = 960;
const VIRTUAL_H = 600;

const BRIDGE_START_X = 216;
const BRIDGE_END_X = 744;
const BRIDGE_SPAN = BRIDGE_END_X - BRIDGE_START_X;

function getBridgeArchY(x) {
  const clamped = Math.max(BRIDGE_START_X, Math.min(BRIDGE_END_X, x));
  const p = (clamped - BRIDGE_START_X) / BRIDGE_SPAN;
  return 372 - Math.sin(p * Math.PI) * 58;
}

const clouds = [
  { x: 110, y: 92, scale: 1.0, speed: 12 },
  { x: 420, y: 68, scale: 1.25, speed: 8 },
  { x: 740, y: 115, scale: 0.85, speed: 15 },
  { x: 910, y: 62, scale: 0.7, speed: 10 },
];

const birds = [
  { x: 220, y: 150, speed: 28, phase: 0.0, size: 1.0 },
  { x: 260, y: 138, speed: 28, phase: 1.1, size: 0.8 },
  { x: 650, y: 125, speed: 22, phase: 2.3, size: 0.9 },
];

const leftFlowers = [
  { x: 48, y: 382, color: "#fb7185" },
  { x: 96, y: 404, color: "#facc15" },
  { x: 142, y: 386, color: "#f472b6" },
  { x: 184, y: 412, color: "#fde047" },
];

const rightFlowers = [
  { x: 786, y: 392, color: "#facc15" },
  { x: 834, y: 412, color: "#fb7185" },
  { x: 888, y: 384, color: "#c084fc" },
  { x: 922, y: 408, color: "#fde047" },
];

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.round(rect.width * dpr));
  canvas.height = Math.max(1, Math.round(rect.height * dpr));
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function drawSky(t) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 420);
  skyGrad.addColorStop(0, "#0ea5e9");
  skyGrad.addColorStop(0.55, "#7dd3fc");
  skyGrad.addColorStop(1, "#fef3c7");
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, VIRTUAL_W, 430);

  // Glowing sun
  const sunX = 165;
  const sunY = 98;
  const pulse = 1 + Math.sin(t * 1.4) * 0.06;

  const halo = ctx.createRadialGradient(sunX, sunY, 20, sunX, sunY, 125 * pulse);
  halo.addColorStop(0, "rgba(254, 240, 138, 0.95)");
  halo.addColorStop(0.35, "rgba(253, 224, 71, 0.35)");
  halo.addColorStop(1, "rgba(253, 224, 71, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 125 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#fde047";
  ctx.beginPath();
  ctx.arc(sunX, sunY, 42, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#fef9c3";
  ctx.beginPath();
  ctx.arc(sunX - 10, sunY - 10, 16, 0, Math.PI * 2);
  ctx.fill();
}

function drawCloud(x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.arc(24, -10, 26, 0, Math.PI * 2);
  ctx.arc(54, -2, 20, 0, Math.PI * 2);
  ctx.arc(32, 10, 22, 0, Math.PI * 2);
  ctx.arc(10, 10, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(186, 230, 253, 0.45)";
  ctx.beginPath();
  ctx.ellipse(27, 16, 40, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawBird(bird, t) {
  const flap = Math.sin(t * 7 + bird.phase) * 5;
  ctx.save();
  ctx.translate(bird.x, bird.y + Math.sin(t * 2 + bird.phase) * 4);
  ctx.scale(bird.size, bird.size);
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(-12, flap);
  ctx.quadraticCurveTo(-5, -6, 0, 0);
  ctx.quadraticCurveTo(5, -6, 12, flap);
  ctx.stroke();

  ctx.restore();
}

function drawHills() {
  // Distant mountains
  ctx.fillStyle = "#60a5fa";
  ctx.beginPath();
  ctx.moveTo(0, 390);
  ctx.quadraticCurveTo(140, 235, 310, 350);
  ctx.quadraticCurveTo(480, 210, 670, 340);
  ctx.quadraticCurveTo(820, 225, VIRTUAL_W, 330);
  ctx.lineTo(VIRTUAL_W, 430);
  ctx.lineTo(0, 430);
  ctx.closePath();
  ctx.fill();

  // Midground green hills
  ctx.fillStyle = "#34d399";
  ctx.beginPath();
  ctx.moveTo(0, 400);
  ctx.quadraticCurveTo(180, 285, 380, 395);
  ctx.quadraticCurveTo(560, 315, 760, 375);
  ctx.quadraticCurveTo(870, 310, VIRTUAL_W, 355);
  ctx.lineTo(VIRTUAL_W, 440);
  ctx.lineTo(0, 440);
  ctx.closePath();
  ctx.fill();
}

function drawWater(t) {
  const waterGrad = ctx.createLinearGradient(0, 420, 0, VIRTUAL_H);
  waterGrad.addColorStop(0, "#0284c7");
  waterGrad.addColorStop(0.5, "#0ea5e9");
  waterGrad.addColorStop(1, "#0369a1");
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, 420, VIRTUAL_W, VIRTUAL_H - 420);

  // Shimmering water ripples
  ctx.strokeStyle = "rgba(224, 242, 254, 0.55)";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";

  for (let row = 0; row < 6; row++) {
    const y = 442 + row * 25;
    const waveLen = 36 + (row % 2) * 18;
    for (let i = 0; i < 6; i++) {
      const x = ((i * 185 + row * 47 + t * (16 + row * 3)) % (VIRTUAL_W + 100)) - 50;
      const offset = Math.sin(t * 2.2 + i + row) * 3;
      ctx.beginPath();
      ctx.moveTo(x, y + offset);
      ctx.quadraticCurveTo(x + waveLen / 2, y - 4 + offset, x + waveLen, y + offset);
      ctx.stroke();
    }
  }
}

function drawTree(x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Trunk
  ctx.fillStyle = "#92400e";
  ctx.fillRect(-8, -32, 16, 40);

  // Foliage
  ctx.fillStyle = "#15803d";
  ctx.beginPath();
  ctx.arc(0, -56, 30, 0, Math.PI * 2);
  ctx.arc(-20, -40, 22, 0, Math.PI * 2);
  ctx.arc(20, -40, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#22c55e";
  ctx.beginPath();
  ctx.arc(-6, -64, 18, 0, Math.PI * 2);
  ctx.arc(14, -48, 13, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawFlower(x, y, color, t) {
  const sway = Math.sin(t * 2.5 + x * 0.05) * 2;
  ctx.strokeStyle = "#15803d";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x, y + 12);
  ctx.lineTo(x + sway, y);
  ctx.stroke();

  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const angle = (i * Math.PI * 2) / 5;
    ctx.beginPath();
    ctx.arc(x + sway + Math.cos(angle) * 5, y + Math.sin(angle) * 5, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#fef08a";
  ctx.beginPath();
  ctx.arc(x + sway, y, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawBanks(t) {
  // Left grassy bank
  ctx.fillStyle = "#78350f";
  ctx.beginPath();
  ctx.moveTo(0, 390);
  ctx.lineTo(228, 390);
  ctx.quadraticCurveTo(255, 460, 210, VIRTUAL_H);
  ctx.lineTo(0, VIRTUAL_H);
  ctx.closePath();
  ctx.fill();

  const leftGrass = ctx.createLinearGradient(0, 345, 0, 445);
  leftGrass.addColorStop(0, "#4ade80");
  leftGrass.addColorStop(1, "#16a34a");
  ctx.fillStyle = leftGrass;
  ctx.beginPath();
  ctx.moveTo(0, 355);
  ctx.quadraticCurveTo(135, 340, 232, 368);
  ctx.quadraticCurveTo(246, 392, 224, 412);
  ctx.quadraticCurveTo(110, 435, 0, 422);
  ctx.closePath();
  ctx.fill();

  // Right grassy bank
  ctx.fillStyle = "#78350f";
  ctx.beginPath();
  ctx.moveTo(VIRTUAL_W, 390);
  ctx.lineTo(732, 390);
  ctx.quadraticCurveTo(705, 460, 750, VIRTUAL_H);
  ctx.lineTo(VIRTUAL_W, VIRTUAL_H);
  ctx.closePath();
  ctx.fill();

  const rightGrass = ctx.createLinearGradient(0, 345, 0, 445);
  rightGrass.addColorStop(0, "#4ade80");
  rightGrass.addColorStop(1, "#16a34a");
  ctx.fillStyle = rightGrass;
  ctx.beginPath();
  ctx.moveTo(VIRTUAL_W, 355);
  ctx.quadraticCurveTo(825, 340, 728, 368);
  ctx.quadraticCurveTo(714, 392, 736, 412);
  ctx.quadraticCurveTo(850, 435, VIRTUAL_W, 422);
  ctx.closePath();
  ctx.fill();

  // Decorative trees
  drawTree(76, 362, 1.05);
  drawTree(150, 365, 0.78);
  drawTree(884, 360, 1.1);
  drawTree(810, 364, 0.75);

  // Decorative rocks
  ctx.fillStyle = "#94a3b8";
  ctx.beginPath();
  ctx.ellipse(210, 425, 16, 9, -0.1, 0, Math.PI * 2);
  ctx.ellipse(755, 428, 18, 10, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Swaying flowers
  leftFlowers.forEach((f) => drawFlower(f.x, f.y, f.color, t));
  rightFlowers.forEach((f) => drawFlower(f.x, f.y, f.color, t));
}

const PLANK_COUNT = 7;
const PLANK_W = BRIDGE_SPAN / PLANK_COUNT;
const TILE_COLORS = [
  { main: "#f87171", dark: "#b91c1c", glow: "#fca5a5" },
  { main: "#fb923c", dark: "#c2410c", glow: "#fdba74" },
  { main: "#facc15", dark: "#a16207", glow: "#fef08a" },
  { main: "#4ade80", dark: "#15803d", glow: "#86efac" },
  { main: "#38bdf8", dark: "#0369a1", glow: "#7dd3fc" },
  { main: "#818cf8", dark: "#4338ca", glow: "#a5b4fc" },
  { main: "#e879f9", dark: "#a21caf", glow: "#f0abfc" },
];

const tiles = Array.from({ length: PLANK_COUNT }, (_, i) => ({
  number: i + 1,
  cx: BRIDGE_START_X + i * PLANK_W + PLANK_W / 2,
  cy: getBridgeArchY(BRIDGE_START_X + i * PLANK_W + PLANK_W / 2),
  palette: TILE_COLORS[i % TILE_COLORS.length],
  active: false,
  visited: false,
  press: 0, // 0..1 downward press animation
  glow: 0,  // 0..1 glow intensity
}));

let activeTileIndex = -1;
const particles = [];

const LEVELS = [
  {
    level: 1,
    title: "Level 1",
    difficulty: "Medium",
    targets: [9],
    requiredSteps: [2],
    blockedTiles: [3, 6],
    movingObstacles: [],
    hint: "LEVEL 1 (MEDIUM) • PICK 2 TILES TO MATCH 9",
  },
  {
    level: 2,
    title: "Level 2",
    difficulty: "Hard",
    targets: [8, 12],
    requiredSteps: [2, 2],
    blockedTiles: [],
    disappearingTiles: [],
    movingObstacles: [
      { x: 360, minX: 250, maxX: 480, speed: 95, dir: 1, radius: 14 },
      { x: 600, minX: 495, maxX: 705, speed: 115, dir: -1, radius: 14 },
    ],
    hint: "LEVEL 2 (HARD) • SOLVE BOTH TARGETS • PRESS 1/2/3 TO SWITCH",
  },
  {
    level: 3,
    title: "Level 3",
    difficulty: "Expert",
    targets: [9, 12, 15],
    requiredSteps: [2, 3, 3],
    blockedTiles: [],
    disappearingTiles: [2, 5], // tiles that periodically fade and disappear
    movingObstacles: [
      { x: 290, minX: 235, maxX: 410, speed: 135, dir: 1, radius: 15 },
      { x: 480, minX: 390, maxX: 590, speed: 145, dir: -1, radius: 15 },
      { x: 670, minX: 575, maxX: 720, speed: 125, dir: 1, radius: 15 },
    ],
    hint: "LEVEL 3 (EXPERT) • 3 TARGETS • WATCH DISAPPEARING TILES • 1/2/3",
  },
];

let currentLevelIndex = 2; // Default to Level 3 so Phase 9 is immediately visible
let activeTargetIndex = 0;
let solvedTargets = [];
let targetNumber = 0;
let selectedTiles = [];
let currentSum = 0;
let roundWon = false;
let movingObstacles = [];
let obstacleHitCooldown = 0;
let score = 0;
const scorePopups = [];
let timeRemaining = 60;
let isGameOver = false;
let gameStarted = false;
let isPaused = false;
const LEVEL_TIME_LIMITS = [60, 75, 90];

const pauseBtn = document.getElementById("pauseBtn");
const pauseOverlay = document.getElementById("pauseOverlay");
const resumeBtn = document.getElementById("resumeBtn");
const gameOverOverlay = document.getElementById("gameOverOverlay");
const finalScoreValue = document.getElementById("finalScoreValue");
const restartLevelBtn = document.getElementById("restartLevelBtn");

function restartCurrentLevel() {
  isGameOver = false;
  isPaused = false;
  if (pauseBtn) pauseBtn.textContent = "Pause";
  if (pauseOverlay) pauseOverlay.classList.add("hidden");
  if (gameOverOverlay) gameOverOverlay.classList.add("hidden");
  loadLevel(currentLevelIndex);
}

if (restartLevelBtn) restartLevelBtn.addEventListener("click", restartCurrentLevel);

// Mobile touch controls
const touchLeftBtn = document.getElementById("touchLeftBtn");
const touchRightBtn = document.getElementById("touchRightBtn");
const touchSelectBtn = document.getElementById("touchSelectBtn");
const touchResetBtn = document.getElementById("touchResetBtn");

function bindHoldButton(btn, keyName) {
  if (!btn) return;
  const press = (e) => {
    e.preventDefault();
    keys[keyName] = true;
  };
  const release = (e) => {
    e.preventDefault();
    keys[keyName] = false;
  };
  btn.addEventListener("pointerdown", press);
  btn.addEventListener("pointerup", release);
  btn.addEventListener("pointerleave", release);
  btn.addEventListener("pointercancel", release);
}

bindHoldButton(touchLeftBtn, "left");
bindHoldButton(touchRightBtn, "right");
if (touchSelectBtn) {
  touchSelectBtn.addEventListener("click", () => {
    if (gameStarted && !isPaused && !isGameOver) toggleSelectTile(activeTileIndex);
  });
}
if (touchResetBtn) {
  touchResetBtn.addEventListener("click", restartCurrentLevel);
}

function togglePause() {
  if (!gameStarted || roundWon || isGameOver) return;
  isPaused = !isPaused;
  if (pauseBtn) pauseBtn.textContent = isPaused ? "Resume" : "Pause";
  if (pauseOverlay) pauseOverlay.classList.toggle("hidden", !isPaused);
}

if (pauseBtn) pauseBtn.addEventListener("click", togglePause);
if (resumeBtn) resumeBtn.addEventListener("click", togglePause);

const menuOverlay = document.getElementById("menuOverlay");
const instructionsOverlay = document.getElementById("instructionsOverlay");
const startBtn = document.getElementById("startBtn");
const instructionsBtn = document.getElementById("instructionsBtn");
const backToMenuBtn = document.getElementById("backToMenuBtn");
const startFromInstructionsBtn = document.getElementById("startFromInstructionsBtn");

const soundToggleBtn = document.getElementById("soundToggleBtn");
let soundEnabled = true;
let audioCtx = null;
let bgmTimer = null;
let stepSoundCooldown = 0;

function ensureAudio() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
}

function playTone(freq, duration = 0.12, type = "sine", volume = 0.08) {
  if (!soundEnabled || !audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(volume, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

const playMoveSound = () => playTone(210, 0.05, "triangle", 0.03);
const playCorrectSound = () => {
  playTone(523.25, 0.1, "sine", 0.09);
  setTimeout(() => playTone(659.25, 0.14, "sine", 0.09), 70);
};
const playWrongSound = () => playTone(165, 0.18, "sawtooth", 0.07);
const playLevelCompleteSound = () => {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    setTimeout(() => playTone(f, 0.18, "triangle", 0.09), i * 95);
  });
};

function startBgmLoop() {
  if (bgmTimer) return;
  const melody = [261.63, 329.63, 392.0, 329.63, 293.66, 349.23, 440.0, 392.0];
  let idx = 0;
  bgmTimer = setInterval(() => {
    if (soundEnabled && gameStarted && !roundWon && !isGameOver) {
      playTone(melody[idx % melody.length], 0.22, "sine", 0.025);
      idx++;
    }
  }, 420);
}

if (soundToggleBtn) {
  soundToggleBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundToggleBtn.textContent = soundEnabled ? "Sound: ON" : "Sound: OFF";
    if (soundEnabled) {
      ensureAudio();
      startBgmLoop();
    }
  });
}

function startGame() {
  gameStarted = true;
  ensureAudio();
  startBgmLoop();
  if (menuOverlay) menuOverlay.classList.add("hidden");
  if (instructionsOverlay) instructionsOverlay.classList.add("hidden");
  loadLevel(currentLevelIndex);
}

if (startBtn) startBtn.addEventListener("click", startGame);
if (startFromInstructionsBtn) startFromInstructionsBtn.addEventListener("click", startGame);
if (instructionsBtn) {
  instructionsBtn.addEventListener("click", () => {
    if (menuOverlay) menuOverlay.classList.add("hidden");
    if (instructionsOverlay) instructionsOverlay.classList.remove("hidden");
  });
}
if (backToMenuBtn) {
  backToMenuBtn.addEventListener("click", () => {
    if (instructionsOverlay) instructionsOverlay.classList.add("hidden");
    if (menuOverlay) menuOverlay.classList.remove("hidden");
  });
}

function addScore(points, x, y, color = "#facc15") {
  score += points;
  scorePopups.push({
    text: `+${points}`,
    x,
    y,
    vy: -42,
    life: 0.9,
    maxLife: 0.9,
    color,
  });
}

function loadLevel(idx) {
  currentLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, idx));
  const lvl = LEVELS[currentLevelIndex];
  activeTargetIndex = 0;
  solvedTargets = lvl.targets.map(() => false);
  targetNumber = lvl.targets[0];
  selectedTiles = [];
  currentSum = 0;
  roundWon = false;
  isGameOver = false;
  timeRemaining = LEVEL_TIME_LIMITS[currentLevelIndex] || 60;
  obstacleHitCooldown = 0;
  movingObstacles = lvl.movingObstacles.map((o) => ({ ...o }));

  tiles.forEach((t, i) => {
    t.selected = false;
    t.visited = false;
    t.blocked = lvl.blockedTiles.includes(t.number);
    t.disappears = (lvl.disappearingTiles || []).includes(t.number);
    t.visible = true;
    t.alpha = 1;
    t.phase = i * 1.9;
  });

  player.x = MIN_X;
  player.vx = 0;
  player.facing = 1;
}

function updateMovingObstacles(dt) {
  if (obstacleHitCooldown > 0) {
    obstacleHitCooldown = Math.max(0, obstacleHitCooldown - dt);
  }

  movingObstacles.forEach((obs) => {
    obs.x += obs.speed * obs.dir * dt;
    if (obs.x <= obs.minX) {
      obs.x = obs.minX;
      obs.dir = 1;
    } else if (obs.x >= obs.maxX) {
      obs.x = obs.maxX;
      obs.dir = -1;
    }

    const oy = getBridgeArchY(obs.x) - 16;
    const dx = player.x - obs.x;
    const dy = (player.y - 20) - oy;
    if (Math.hypot(dx, dy) < obs.radius + 14 && obstacleHitCooldown <= 0) {
      obstacleHitCooldown = 0.6;
      const knock = dx >= 0 ? 1 : -1;
      player.vx = knock * 200;
      spawnTileBurst(player.x, player.y - 24, "#ef4444");
    }
  });
}

function drawMovingObstacles(t) {
  const isExpert = currentLevelIndex === 2;
  movingObstacles.forEach((obs) => {
    const hover = isExpert ? Math.sin(t * 7 + obs.x * 0.03) * 4 : Math.sin(t * 5) * 1.5;
    const oy = getBridgeArchY(obs.x) - 16 + hover;
    ctx.save();
    ctx.translate(obs.x, oy);

    // Shadow
    ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 14 - hover * 0.4, obs.radius, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isExpert) {
      // Level 3: Glowing spike hazard drone
      ctx.shadowColor = "#ef4444";
      ctx.shadowBlur = 12;
      ctx.fillStyle = "#991b1b";
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = t * 3 + (i * Math.PI) / 4;
        const r = i % 2 === 0 ? obs.radius + 4 : obs.radius - 4;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Level 2: Rotating striped roller barrier
      ctx.rotate(t * 4 * obs.dir);
      ctx.fillStyle = "#f97316";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, obs.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#451a03";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-obs.radius + 3, 0);
      ctx.lineTo(obs.radius - 3, 0);
      ctx.moveTo(0, -obs.radius + 3);
      ctx.lineTo(0, obs.radius - 3);
      ctx.stroke();
    }

    ctx.restore();
  });
}

function toggleSelectTile(index) {
  if (index < 0 || index >= tiles.length || roundWon || isGameOver) return;
  const tile = tiles[index];
  const lvl = LEVELS[currentLevelIndex];
  const reqSteps = lvl.requiredSteps[activeTargetIndex] || 2;

  if (tile.blocked || tile.visible === false) {
    tile.press = 0.6;
    playWrongSound();
    spawnTileBurst(tile.cx, tile.cy - 6, "#ef4444");
    return;
  }

  if (tile.selected) {
    tile.selected = false;
    selectedTiles = selectedTiles.filter((n) => n !== tile.number);
  } else {
    if (selectedTiles.length >= reqSteps || currentSum + tile.number > targetNumber) {
      tile.press = 1;
      playWrongSound();
      spawnTileBurst(tile.cx, tile.cy - 4, "#ef4444");
      return;
    }
    tile.selected = true;
    tile.visited = true;
    tile.press = 1;
    tile.glow = 1;
    selectedTiles.push(tile.number);
    addScore(10, tile.cx, tile.cy - 22, "#4ade80");
    playCorrectSound();
    spawnTileBurst(tile.cx, tile.cy - 4, tile.palette.glow);
  }

  currentSum = selectedTiles.reduce((a, b) => a + b, 0);

  if (selectedTiles.length === reqSteps && currentSum === targetNumber) {
    solvedTargets[activeTargetIndex] = true;
    addScore(50, VIRTUAL_W / 2, 140, "#facc15");
    playCorrectSound();
    spawnTileBurst(VIRTUAL_W / 2, 160, "#facc15");

    const nextUnsolved = solvedTargets.findIndex((done) => !done);
    if (nextUnsolved !== -1) {
      activeTargetIndex = nextUnsolved;
      targetNumber = lvl.targets[activeTargetIndex];
      selectedTiles = [];
      currentSum = 0;
      tiles.forEach((t) => {
        t.selected = false;
      });
    } else {
      roundWon = true;
      addScore(100 * lvl.level, VIRTUAL_W / 2, 118, "#38bdf8");
      playLevelCompleteSound();
      spawnTileBurst(VIRTUAL_W / 2 - 110, 210, "#4ade80");
      spawnTileBurst(VIRTUAL_W / 2 + 110, 210, "#38bdf8");
    }
  }
}

loadLevel(1);

function spawnTileBurst(x, y, color) {
  for (let i = 0; i < 12; i++) {
    const angle = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.4;
    const speed = 55 + Math.random() * 85;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      life: 0.65 + Math.random() * 0.25,
      maxLife: 0.9,
      size: 3.5 + Math.random() * 3.5,
      color,
    });
  }
}

function updateTiles(dt, t = 0) {
  let newIndex = -1;
  if (player.x >= BRIDGE_START_X && player.x <= BRIDGE_END_X) {
    newIndex = Math.min(
      PLANK_COUNT - 1,
      Math.max(0, Math.floor((player.x - BRIDGE_START_X) / PLANK_W))
    );
  }

  if (newIndex !== -1 && newIndex !== activeTileIndex) {
    const tile = tiles[newIndex];
    tile.visited = true;
    tile.press = 1;
    tile.glow = 1;
    spawnTileBurst(tile.cx, tile.cy - 4, tile.palette.glow);
  }
  activeTileIndex = newIndex;

  tiles.forEach((tile, idx) => {
    tile.active = idx === activeTileIndex;
    const targetPress = tile.active ? 0.55 : 0;
    tile.press += (targetPress - tile.press) * Math.min(1, dt * 14);
    const targetGlow = tile.active ? 1 : tile.visited ? 0.3 : 0;
    tile.glow += (targetGlow - tile.glow) * Math.min(1, dt * 8);

    // Disappearing tiles cycle smoothly on Expert Level 3
    if (tile.disappears && !tile.selected) {
      const cycle = Math.sin(t * 1.1 + tile.phase);
      tile.visible = cycle > -0.35;
      tile.alpha = tile.visible ? 1 : 0.18;
    } else {
      tile.visible = true;
      tile.alpha = 1;
    }
  });

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 220 * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }

  for (let i = scorePopups.length - 1; i >= 0; i--) {
    const sp = scorePopups[i];
    sp.y += sp.vy * dt;
    sp.life -= dt;
    if (sp.life <= 0) scorePopups.splice(i, 1);
  }
}

function drawParticles() {
  particles.forEach((p) => {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * alpha + 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  scorePopups.forEach((sp) => {
    const alpha = Math.max(0, sp.life / sp.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = "900 18px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#0f172a";
    ctx.fillText(sp.text, sp.x + 1, sp.y + 1);
    ctx.fillStyle = sp.color;
    ctx.fillText(sp.text, sp.x, sp.y);
    ctx.restore();
  });
}

function drawNumberBridge() {
  const startX = BRIDGE_START_X;
  const endX = BRIDGE_END_X;
  const span = BRIDGE_SPAN;

  // Water reflection / shadow under bridge
  ctx.fillStyle = "rgba(12, 74, 110, 0.28)";
  ctx.beginPath();
  ctx.ellipse(VIRTUAL_W / 2, 466, span * 0.48, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Support pillars
  ctx.fillStyle = "#78350f";
  ctx.fillRect(236, 372, 16, 86);
  ctx.fillRect(708, 372, 16, 86);

  // Handrail rope (curved)
  ctx.strokeStyle = "#fde68a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let i = 0; i <= 30; i++) {
    const x = startX + (span * i) / 30;
    const y = getBridgeArchY(x) - 34;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Posts along bridge
  for (let i = 0; i <= PLANK_COUNT; i++) {
    const x = startX + i * PLANK_W;
    const y = getBridgeArchY(x);
    ctx.fillStyle = "#92400e";
    ctx.fillRect(x - 4, y - 38, 8, 44);
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(x, y - 40, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Interactive numbered tiles
  tiles.forEach((tile) => {
    const pressOffset = tile.press * 6;
    ctx.save();
    ctx.globalAlpha = tile.alpha !== undefined ? tile.alpha : 1;
    ctx.translate(tile.cx, tile.cy + pressOffset);

    // Glow halo when stepped on or visited
    if (tile.glow > 0.05) {
      ctx.shadowColor = tile.palette.glow;
      ctx.shadowBlur = 18 * tile.glow;
    }

    // 3D dark base
    ctx.fillStyle = tile.palette.dark;
    ctx.beginPath();
    ctx.roundRect(-PLANK_W / 2 + 4, 4, PLANK_W - 8, 28, 8);
    ctx.fill();

    // Main tile face
    ctx.fillStyle = tile.blocked ? "#475569" : tile.palette.main;
    ctx.strokeStyle = tile.active ? "#fef08a" : tile.blocked ? "#94a3b8" : "#ffffff";
    ctx.lineWidth = tile.active ? 4 : 3;
    ctx.beginPath();
    ctx.roundRect(-PLANK_W / 2 + 4, -7, PLANK_W - 8, 33, 8);
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;

    // Glossy top highlight strip
    ctx.fillStyle = tile.blocked ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 0.35)";
    ctx.beginPath();
    ctx.roundRect(-PLANK_W / 2 + 9, -3, PLANK_W - 18, 9, 4);
    ctx.fill();

    // Bold number label
    ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
    ctx.font = "900 22px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(tile.number), 0, 12);

    ctx.fillStyle = tile.blocked ? "#cbd5e1" : tile.active ? "#ffffff" : "#0f172a";
    ctx.fillText(String(tile.number), 0, 10);

    // Static obstacle crate on blocked tiles
    if (tile.blocked) {
      ctx.fillStyle = "#b45309";
      ctx.strokeStyle = "#451a03";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-14, -29, 28, 22, 4);
      ctx.fill();
      ctx.stroke();

      // Diagonal warning cross on crate
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-9, -24);
      ctx.lineTo(9, -12);
      ctx.moveTo(9, -24);
      ctx.lineTo(-9, -12);
      ctx.stroke();
    }

    // Visited / selected indicator
    if (tile.selected) {
      ctx.fillStyle = "#facc15";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(PLANK_W / 2 - 14, -1, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (tile.visited) {
      ctx.fillStyle = tile.active ? "#fef08a" : "#15803d";
      ctx.beginPath();
      ctx.arc(PLANK_W / 2 - 14, -1, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  });

  // Target Sum HUD at the top
  drawTargetHud();
}

function drawTargetHud() {
  ctx.save();

  // Score badge (top-left)
  ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
  ctx.strokeStyle = "#facc15";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(18, 16, 150, 56, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#facc15";
  ctx.font = "bold 12px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("SCORE", 93, 32);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 22px system-ui, sans-serif";
  ctx.fillText(String(score), 93, 54);

  // Timer badge (top-right)
  const lowTime = timeRemaining <= 10;
  ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
  ctx.strokeStyle = lowTime ? "#ef4444" : "#38bdf8";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(VIRTUAL_W - 168, 16, 150, 56, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = lowTime ? "#f87171" : "#38bdf8";
  ctx.font = "bold 12px system-ui, sans-serif";
  ctx.fillText("TIME LEFT", VIRTUAL_W - 93, 32);
  ctx.fillStyle = lowTime ? "#fecaca" : "#ffffff";
  ctx.font = "900 22px system-ui, sans-serif";
  const mins = Math.floor(Math.max(0, timeRemaining) / 60);
  const secs = Math.floor(Math.max(0, timeRemaining) % 60);
  ctx.fillText(`${mins}:${String(secs).padStart(2, "0")}`, VIRTUAL_W - 93, 54);

  // Main HUD panel
  ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
  ctx.strokeStyle = roundWon ? "#4ade80" : "#38bdf8";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(VIRTUAL_W / 2 - 225, 16, 450, 62, 16);
  ctx.fill();
  ctx.stroke();

  // Target pill
  ctx.fillStyle = "#facc15";
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("TARGET", VIRTUAL_W / 2 - 145, 34);
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 24px system-ui, sans-serif";
  ctx.fillText(String(targetNumber), VIRTUAL_W / 2 - 145, 57);

  // Divider 1
  ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(VIRTUAL_W / 2 - 78, 28);
  ctx.lineTo(VIRTUAL_W / 2 - 78, 66);
  ctx.stroke();

  // Current Sum
  ctx.fillStyle = roundWon ? "#4ade80" : "#38bdf8";
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.fillText("CURRENT SUM", VIRTUAL_W / 2, 34);
  ctx.fillStyle = roundWon ? "#86efac" : "#ffffff";
  ctx.font = "900 24px system-ui, sans-serif";
  ctx.fillText(String(currentSum), VIRTUAL_W / 2, 57);

  // Divider 2
  ctx.beginPath();
  ctx.moveTo(VIRTUAL_W / 2 + 78, 28);
  ctx.lineTo(VIRTUAL_W / 2 + 78, 66);
  ctx.stroke();

  // Selected tiles expression
  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.fillText("SELECTED", VIRTUAL_W / 2 + 152, 34);
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 16px system-ui, sans-serif";
  const expr = selectedTiles.length ? selectedTiles.join(" + ") : "—";
  ctx.fillText(expr, VIRTUAL_W / 2 + 152, 56);

  if (roundWon) {
    ctx.fillStyle = "rgba(21, 128, 61, 0.94)";
    ctx.strokeStyle = "#86efac";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(VIRTUAL_W / 2 - 185, 88, 370, 40, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px system-ui, sans-serif";
    ctx.fillText(`${LEVELS[currentLevelIndex].title} Complete! Press R to Replay`, VIRTUAL_W / 2, 108);
  } else {
    const lvl = LEVELS[currentLevelIndex];
    const progressLabel =
      lvl.targets.length > 1
        ? `TARGET ${activeTargetIndex + 1}/${lvl.targets.length} (${solvedTargets.filter(Boolean).length} DONE) • ${lvl.hint}`
        : lvl.hint;
    ctx.fillStyle = "rgba(15, 23, 42, 0.75)";
    ctx.beginPath();
    ctx.roundRect(VIRTUAL_W / 2 - 220, 86, 440, 26, 13);
    ctx.fill();
    ctx.fillStyle = "#bae6fd";
    ctx.font = "bold 11.5px system-ui, sans-serif";
    ctx.fillText(progressLabel, VIRTUAL_W / 2, 99);
  }

  ctx.restore();
}

const PLAYER_HALF_WIDTH = 16;
const MIN_X = BRIDGE_START_X + PLAYER_HALF_WIDTH;
const MAX_X = BRIDGE_END_X - PLAYER_HALF_WIDTH;

const player = {
  x: MIN_X,
  y: getBridgeArchY(MIN_X) - 6,
  vx: 0,
  maxSpeed: 190,
  accel: 1200,
  friction: 1100,
  facing: 1, // 1 = right, -1 = left
  isWalking: false,
  walkTime: 0,
  hitEdge: 0, // visual bump pulse when colliding with bridge edge
};

const keys = { left: false, right: false };

window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
    keys.left = true;
    e.preventDefault();
  }
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
    keys.right = true;
    e.preventDefault();
  }
  if (e.key === " " || e.key === "Enter") {
    toggleSelectTile(activeTileIndex);
    e.preventDefault();
  }
  if (e.key === "r" || e.key === "R") {
    restartCurrentLevel();
  }
  if (e.key === "p" || e.key === "P") togglePause();
  if (e.key === "1") loadLevel(0);
  if (e.key === "2") loadLevel(1);
  if (e.key === "3") loadLevel(2);
});

canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const mx = ((e.clientX - rect.left) / rect.width) * VIRTUAL_W;
  const my = ((e.clientY - rect.top) / rect.height) * VIRTUAL_H;

  for (let i = 0; i < tiles.length; i++) {
    const t = tiles[i];
    const left = t.cx - PLANK_W / 2 + 4;
    const right = t.cx + PLANK_W / 2 - 4;
    const top = t.cy - 10;
    const bottom = t.cy + 34;
    if (mx >= left && mx <= right && my >= top && my <= bottom) {
      toggleSelectTile(i);
      break;
    }
  }
});

window.addEventListener("keyup", (e) => {
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
});

function updatePlayer(dt) {
  const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);

  if (dir !== 0) {
    player.vx += dir * player.accel * dt;
    player.vx = Math.max(-player.maxSpeed, Math.min(player.maxSpeed, player.vx));
    player.facing = dir;
  } else {
    if (Math.abs(player.vx) <= player.friction * dt) {
      player.vx = 0;
    } else {
      player.vx -= Math.sign(player.vx) * player.friction * dt;
    }
  }

  player.x += player.vx * dt;

  // Bridge boundary collision detection (prevents moving outside the bridge)
  if (player.x < MIN_X) {
    player.x = MIN_X;
    if (player.vx < -25) player.hitEdge = 1;
    player.vx = 0;
  } else if (player.x > MAX_X) {
    player.x = MAX_X;
    if (player.vx > 25) player.hitEdge = 1;
    player.vx = 0;
  }

  // Slow down player slightly when passing over static obstacle crates (Level 1)
  const underIdx = Math.min(
    PLANK_COUNT - 1,
    Math.max(0, Math.floor((player.x - BRIDGE_START_X) / PLANK_W))
  );
  if (tiles[underIdx] && tiles[underIdx].blocked && Math.abs(player.vx) > 95) {
    player.vx = Math.sign(player.vx) * 95;
  }

  if (player.hitEdge > 0) {
    player.hitEdge = Math.max(0, player.hitEdge - dt * 3.5);
  }

  const speedAbs = Math.abs(player.vx);
  player.isWalking = speedAbs > 8;
  stepSoundCooldown = Math.max(0, stepSoundCooldown - dt);
  if (player.isWalking) {
    player.walkTime += dt * (4 + (speedAbs / player.maxSpeed) * 9);
    if (stepSoundCooldown <= 0) {
      playMoveSound();
      stepSoundCooldown = 0.24;
    }
  } else {
    player.walkTime = 0;
  }

  // Ground positioning synced to the arched bridge tile surface + press offset
  const tileIdx = Math.min(
    PLANK_COUNT - 1,
    Math.max(0, Math.floor((player.x - BRIDGE_START_X) / PLANK_W))
  );
  const pressOffset = tiles[tileIdx] ? tiles[tileIdx].press * 6 : 0;
  player.y = getBridgeArchY(player.x) - 6 + pressOffset;
}

function drawControlsHint() {
  ctx.save();
  ctx.fillStyle = "rgba(15, 23, 42, 0.68)";
  ctx.beginPath();
  ctx.roundRect(VIRTUAL_W / 2 - 205, VIRTUAL_H - 46, 410, 30, 15);
  ctx.fill();

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "600 13px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Move: ← / → or A / D   •   Select: Space / Click   •   Reset: R", VIRTUAL_W / 2, VIRTUAL_H - 31);
  ctx.restore();
}

function drawPlayer(t) {
  const { x, y, facing, isWalking, walkTime } = player;

  const stride = isWalking ? Math.sin(walkTime) : 0;
  const bob = isWalking ? Math.abs(Math.sin(walkTime)) * 4 : Math.sin(t * 2.6) * 1.5;
  const legSwing = stride * 12;
  const armSwing = stride * 14;
  const isBlinking = Math.sin(t * 1.7) > 0.96;

  ctx.save();
  ctx.translate(x, y);

  // Soft ground shadow
  ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
  ctx.beginPath();
  ctx.ellipse(0, 2, 16 - bob * 0.4, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -bob);
  ctx.scale(facing, 1);

  // Back arm
  ctx.save();
  ctx.translate(-3, -34);
  ctx.rotate((armSwing * Math.PI) / 180);
  ctx.strokeStyle = "#f97316";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-4, 15);
  ctx.stroke();
  ctx.fillStyle = "#fed7aa";
  ctx.beginPath();
  ctx.arc(-4, 17, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Back leg
  ctx.save();
  ctx.translate(-4, -18);
  ctx.rotate((-legSwing * Math.PI) / 180);
  ctx.strokeStyle = "#1e3a8a";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-2, 14);
  ctx.stroke();
  ctx.fillStyle = "#ef4444";
  ctx.beginPath();
  ctx.ellipse(1, 16, 7, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Explorer backpack
  ctx.fillStyle = "#0ea5e9";
  ctx.strokeStyle = "#0369a1";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-18, -38, 12, 20, 5);
  ctx.fill();
  ctx.stroke();

  // Torso / shirt
  ctx.fillStyle = "#fb923c";
  ctx.strokeStyle = "#c2410c";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-10, -40, 20, 24, 7);
  ctx.fill();
  ctx.stroke();

  // Belt
  ctx.fillStyle = "#451a03";
  ctx.fillRect(-10, -21, 20, 4);
  ctx.fillStyle = "#facc15";
  ctx.fillRect(-3, -22, 6, 6);

  // Front leg
  ctx.save();
  ctx.translate(4, -18);
  ctx.rotate((legSwing * Math.PI) / 180);
  ctx.strokeStyle = "#2563eb";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(2, 14);
  ctx.stroke();
  ctx.fillStyle = "#ef4444";
  ctx.beginPath();
  ctx.ellipse(5, 16, 7, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Front arm
  ctx.save();
  ctx.translate(4, -34);
  ctx.rotate((-armSwing * Math.PI) / 180);
  ctx.strokeStyle = "#fb923c";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(4, 15);
  ctx.stroke();
  ctx.fillStyle = "#fed7aa";
  ctx.beginPath();
  ctx.arc(4, 17, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Head
  ctx.fillStyle = "#fed7aa";
  ctx.strokeStyle = "#ea580c";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -54, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cheek blush
  ctx.fillStyle = "rgba(251, 113, 133, 0.45)";
  ctx.beginPath();
  ctx.ellipse(8, -51, 3.5, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eye
  if (isBlinking) {
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(3, -55);
    ctx.lineTo(9, -55);
    ctx.stroke();
  } else {
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(6, -55, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(7, -56, 1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Smile
  ctx.strokeStyle = "#9a3412";
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(4, -49, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Cap
  ctx.fillStyle = "#2563eb";
  ctx.beginPath();
  ctx.arc(0, -58, 15.5, Math.PI, 0);
  ctx.fill();
  // Cap brim
  ctx.fillStyle = "#1d4ed8";
  ctx.beginPath();
  ctx.roundRect(2, -61, 18, 5, 2.5);
  ctx.fill();
  // Cap highlight
  ctx.fillStyle = "#facc15";
  ctx.beginPath();
  ctx.arc(0, -73, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

let lastTime = 0;

function update(dt, t) {
  clouds.forEach((c) => {
    c.x += c.speed * dt;
    if (c.x > VIRTUAL_W + 90) c.x = -90;
  });

  birds.forEach((b) => {
    b.x += b.speed * dt;
    if (b.x > VIRTUAL_W + 40) b.x = -40;
  });

  if (gameStarted && !isPaused && !roundWon && !isGameOver) {
    timeRemaining -= dt;
    if (timeRemaining <= 0) {
      timeRemaining = 0;
      isGameOver = true;
      if (finalScoreValue) finalScoreValue.textContent = String(score);
      if (gameOverOverlay) gameOverOverlay.classList.remove("hidden");
    }
    updatePlayer(dt);
    updateTiles(dt, t);
    updateMovingObstacles(dt);
  }
}

function drawGameOverOverlay() {
  if (!isGameOver) return;
  ctx.save();
  ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
  ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);

  ctx.fillStyle = "#1e293b";
  ctx.strokeStyle = "#ef4444";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(VIRTUAL_W / 2 - 200, VIRTUAL_H / 2 - 90, 400, 180, 20);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f87171";
  ctx.font = "900 32px system-ui, sans-serif";
  ctx.fillText("TIME'S UP!", VIRTUAL_W / 2, VIRTUAL_H / 2 - 36);

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 18px system-ui, sans-serif";
  ctx.fillText(`Final Score: ${score}`, VIRTUAL_W / 2, VIRTUAL_H / 2 + 12);

  ctx.fillStyle = "#facc15";
  ctx.font = "bold 15px system-ui, sans-serif";
  ctx.fillText("Press R to Restart Level", VIRTUAL_W / 2, VIRTUAL_H / 2 + 52);
  ctx.restore();
}

const hudLevel = document.getElementById("hudLevel");
const hudTarget = document.getElementById("hudTarget");
const hudSum = document.getElementById("hudSum");
const hudScore = document.getElementById("hudScore");
const hudTime = document.getElementById("hudTime");

function syncHtmlHud() {
  if (!hudLevel) return;
  const lvl = LEVELS[currentLevelIndex];
  hudLevel.textContent = `${lvl.level} (${lvl.difficulty})`;
  hudTarget.textContent = String(targetNumber);
  hudSum.textContent = String(currentSum);
  hudScore.textContent = String(score);
  const mins = Math.floor(Math.max(0, timeRemaining) / 60);
  const secs = Math.floor(Math.max(0, timeRemaining) % 60);
  hudTime.textContent = `${mins}:${String(secs).padStart(2, "0")}`;
  hudTime.parentElement.classList.toggle("low-time", timeRemaining <= 10);
}

function render(t) {
  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.scale(canvas.width / VIRTUAL_W, canvas.height / VIRTUAL_H);

  drawSky(t);
  clouds.forEach((c) => drawCloud(c.x, c.y, c.scale));
  birds.forEach((b) => drawBird(b, t));
  drawHills();
  drawWater(t);
  drawBanks(t);
  drawNumberBridge();
  drawMovingObstacles(t);
  drawParticles();
  drawPlayer(t);
  drawControlsHint();
  drawGameOverOverlay();

  ctx.restore();
}

function loop(timestamp) {
  const t = timestamp / 1000;
  const dt = lastTime ? Math.min(t - lastTime, 0.05) : 0;
  lastTime = t;

  update(dt, t);
  syncHtmlHud();
  render(t);
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
