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
  if (rect.width === 0 || rect.height === 0) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.round(rect.width * dpr));
  canvas.height = Math.max(1, Math.round(rect.height * dpr));
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// ─── Background & Environment ─────────────────────────────────────────────────
function drawSky(t) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 420);
  skyGrad.addColorStop(0, "#0ea5e9");
  skyGrad.addColorStop(0.55, "#7dd3fc");
  skyGrad.addColorStop(1, "#fef3c7");
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, VIRTUAL_W, 430);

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

  ctx.fillStyle = "#92400e";
  ctx.fillRect(-8, -32, 16, 40);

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

  drawTree(76, 362, 1.05);
  drawTree(150, 365, 0.78);
  drawTree(884, 360, 1.1);
  drawTree(810, 364, 0.75);

  ctx.fillStyle = "#94a3b8";
  ctx.beginPath();
  ctx.ellipse(210, 425, 16, 9, -0.1, 0, Math.PI * 2);
  ctx.ellipse(755, 428, 18, 10, 0.1, 0, Math.PI * 2);
  ctx.fill();

  leftFlowers.forEach((f) => drawFlower(f.x, f.y, f.color, t));
  rightFlowers.forEach((f) => drawFlower(f.x, f.y, f.color, t));
}

// ─── Tiles & Levels ───────────────────────────────────────────────────────────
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
  selected: false,
  visited: false,
  blocked: false,
  disappears: false,
  visible: true,
  alpha: 1,
  phase: i * 1.9,
  press: 0,
  glow: 0,
}));

const LEVELS = [
  {
    level: 1,
    title: "Level 1",
    difficulty: "Medium",
    timeLimit: 60,
    targets: [9],
    requiredSteps: [2],
    blockedTiles: [3, 6],
    disappearingTiles: [],
    movingObstacles: [],
    hint: "Pick 2 tiles that add up to 9 (crates block 3 & 6)",
  },
  {
    level: 2,
    title: "Level 2",
    difficulty: "Hard",
    timeLimit: 75,
    targets: [8, 12],
    requiredSteps: [2, 2],
    blockedTiles: [],
    disappearingTiles: [],
    movingObstacles: [
      { x: 360, minX: 250, maxX: 480, speed: 95, dir: 1, radius: 14 },
      { x: 600, minX: 495, maxX: 705, speed: 115, dir: -1, radius: 14 },
    ],
    hint: "Solve both 2-tile targets & dodge rolling barriers",
  },
  {
    level: 3,
    title: "Level 3",
    difficulty: "Expert",
    timeLimit: 90,
    targets: [9, 12, 15],
    requiredSteps: [2, 3, 3],
    blockedTiles: [],
    disappearingTiles: [2, 5],
    movingObstacles: [
      { x: 290, minX: 235, maxX: 410, speed: 135, dir: 1, radius: 15 },
      { x: 480, minX: 390, maxX: 590, speed: 145, dir: -1, radius: 15 },
      { x: 670, minX: 575, maxX: 720, speed: 125, dir: 1, radius: 15 },
    ],
    hint: "Solve all 3 targets — watch disappearing tiles 2 & 5",
  },
];

// ─── Player State ─────────────────────────────────────────────────────────────
const PLAYER_HALF_WIDTH = 16;
const MIN_X = BRIDGE_START_X + PLAYER_HALF_WIDTH;
const MAX_X = BRIDGE_END_X - PLAYER_HALF_WIDTH;

const player = {
  x: MIN_X,
  y: getBridgeArchY(MIN_X) - 6,
  vx: 0,
  vy: 0,
  jumpOffset: 0,   // height above the bridge surface (>= 0)
  onGround: true,
  jumpSpeed: 490,
  gravity: 1350,
  maxSpeed: 195,
  accel: 1250,
  friction: 1150,
  facing: 1,
  isWalking: false,
  walkTime: 0,
  hitEdge: 0,
};

const keys = { left: false, right: false };

// ─── Game State ───────────────────────────────────────────────────────────────
let activeTileIndex = -1;
const particles = [];
const scorePopups = [];

let currentLevelIndex = 0;
let activeTargetIndex = 0;
let solvedTargets = [];
let targetNumber = 9;
let selectedTiles = [];
let currentSum = 0;
let roundWon = false;
let movingObstacles = [];
let obstacleHitCooldown = 0;
let score = 0;
let levelStartScore = 0;
let timeRemaining = LEVELS[0].timeLimit;
let isGameOver = false;
let gameStarted = false;
let isPaused = false;
let statusMessage = "";
let statusMessageTimer = 0;

// ─── DOM References ───────────────────────────────────────────────────────────
const menuOverlay = document.getElementById("menuOverlay");
const instructionsOverlay = document.getElementById("instructionsOverlay");
const pauseOverlay = document.getElementById("pauseOverlay");
const levelCompleteOverlay = document.getElementById("levelCompleteOverlay");
const gameOverOverlay = document.getElementById("gameOverOverlay");

const startBtn = document.getElementById("startBtn");
const instructionsBtn = document.getElementById("instructionsBtn");
const backToMenuBtn = document.getElementById("backToMenuBtn");
const startFromInstructionsBtn = document.getElementById("startFromInstructionsBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resumeBtn = document.getElementById("resumeBtn");
const pauseRestartBtn = document.getElementById("pauseRestartBtn");
const soundToggleBtn = document.getElementById("soundToggleBtn");

const completeTitle = document.getElementById("completeTitle");
const completeSubtitle = document.getElementById("completeSubtitle");
const completeBonus = document.getElementById("completeBonus");
const completeScore = document.getElementById("completeScore");
const completeTime = document.getElementById("completeTime");
const replayLevelBtn = document.getElementById("replayLevelBtn");
const nextLevelBtn = document.getElementById("nextLevelBtn");

const finalScoreValue = document.getElementById("finalScoreValue");
const restartLevelBtn = document.getElementById("restartLevelBtn");

const hudLevel = document.getElementById("hudLevel");
const hudTarget = document.getElementById("hudTarget");
const hudSum = document.getElementById("hudSum");
const hudScore = document.getElementById("hudScore");
const hudTime = document.getElementById("hudTime");

const touchLeftBtn = document.getElementById("touchLeftBtn");
const touchJumpBtn = document.getElementById("touchJumpBtn");
const touchRightBtn = document.getElementById("touchRightBtn");
const touchSelectBtn = document.getElementById("touchSelectBtn");
const touchResetBtn = document.getElementById("touchResetBtn");

// ─── Audio (Web Audio API) ────────────────────────────────────────────────────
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
const playJumpSound = () => {
  playTone(320, 0.08, "sine", 0.08);
  setTimeout(() => playTone(520, 0.1, "sine", 0.06), 45);
};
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
    if (soundEnabled && gameStarted && !isPaused && !roundWon && !isGameOver) {
      playTone(melody[idx % melody.length], 0.22, "sine", 0.025);
      idx++;
    }
  }, 420);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatTime(sec) {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function showStatusMessage(text, duration = 1.4) {
  statusMessage = text;
  statusMessageTimer = duration;
}

function hideAllOverlays() {
  if (menuOverlay) menuOverlay.classList.add("hidden");
  if (instructionsOverlay) instructionsOverlay.classList.add("hidden");
  if (pauseOverlay) pauseOverlay.classList.add("hidden");
  if (levelCompleteOverlay) levelCompleteOverlay.classList.add("hidden");
  if (gameOverOverlay) gameOverOverlay.classList.add("hidden");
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

// ─── Level Management ─────────────────────────────────────────────────────────
function loadLevel(idx, keepScore = true) {
  currentLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, idx));
  const lvl = LEVELS[currentLevelIndex];

  if (!keepScore) {
    score = 0;
  }
  levelStartScore = score;

  activeTargetIndex = 0;
  solvedTargets = lvl.targets.map(() => false);
  targetNumber = lvl.targets[0];
  selectedTiles = [];
  currentSum = 0;
  roundWon = false;
  isGameOver = false;
  isPaused = false;
  timeRemaining = lvl.timeLimit;
  obstacleHitCooldown = 0;
  activeTileIndex = -1;
  particles.length = 0;
  scorePopups.length = 0;
  statusMessage = "";
  statusMessageTimer = 0;

  if (pauseBtn) pauseBtn.textContent = "Pause";
  if (gameStarted) hideAllOverlays();

  movingObstacles = lvl.movingObstacles.map((o) => ({ ...o, dodgeCooldown: 0 }));

  tiles.forEach((t, i) => {
    t.selected = false;
    t.visited = false;
    t.active = false;
    t.press = 0;
    t.glow = 0;
    t.blocked = lvl.blockedTiles.includes(t.number);
    t.disappears = (lvl.disappearingTiles || []).includes(t.number);
    t.visible = true;
    t.alpha = 1;
    t.phase = i * 1.9;
  });

  player.x = MIN_X;
  player.y = getBridgeArchY(MIN_X) - 6;
  player.vx = 0;
  player.vy = 0;
  player.jumpOffset = 0;
  player.onGround = true;
  player.facing = 1;
  player.isWalking = false;
  player.walkTime = 0;
  player.hitEdge = 0;
  keys.left = false;
  keys.right = false;

  syncHtmlHud();
}

function restartCurrentLevel() {
  score = levelStartScore;
  loadLevel(currentLevelIndex, true);
}

function goToNextLevel() {
  if (currentLevelIndex < LEVELS.length - 1) {
    loadLevel(currentLevelIndex + 1, true);
  } else {
    loadLevel(0, false);
  }
}

function openLevelCompleteOverlay(bonus) {
  const lvl = LEVELS[currentLevelIndex];
  const isFinalLevel = currentLevelIndex === LEVELS.length - 1;

  if (completeTitle) {
    completeTitle.textContent = isFinalLevel
      ? "🎉 You Beat Number Bridge!"
      : `${lvl.title} Complete!`;
  }
  if (completeSubtitle) {
    completeSubtitle.textContent = isFinalLevel
      ? "Incredible job conquering all three levels!"
      : `Ready for ${LEVELS[currentLevelIndex + 1].title} (${LEVELS[currentLevelIndex + 1].difficulty})?`;
  }
  if (completeBonus) completeBonus.textContent = `+${bonus}`;
  if (completeScore) completeScore.textContent = String(score);
  if (completeTime) completeTime.textContent = formatTime(timeRemaining);
  if (nextLevelBtn) {
    nextLevelBtn.textContent = isFinalLevel ? "Play Again ↺" : "Next Level →";
  }
  if (levelCompleteOverlay) levelCompleteOverlay.classList.remove("hidden");
}

function startGame() {
  gameStarted = true;
  ensureAudio();
  startBgmLoop();
  resizeCanvas();
  hideAllOverlays();
  loadLevel(0, false);
}

function togglePause() {
  if (!gameStarted || roundWon || isGameOver) return;
  isPaused = !isPaused;
  keys.left = false;
  keys.right = false;
  if (pauseBtn) pauseBtn.textContent = isPaused ? "Resume" : "Pause";
  if (pauseOverlay) pauseOverlay.classList.toggle("hidden", !isPaused);
}

// ─── Event Wiring ─────────────────────────────────────────────────────────────
if (startBtn) startBtn.addEventListener("click", (e) => { e.currentTarget.blur(); startGame(); });
if (startFromInstructionsBtn) startFromInstructionsBtn.addEventListener("click", (e) => { e.currentTarget.blur(); startGame(); });
if (instructionsBtn) {
  instructionsBtn.addEventListener("click", (e) => {
    e.currentTarget.blur();
    if (menuOverlay) menuOverlay.classList.add("hidden");
    if (instructionsOverlay) instructionsOverlay.classList.remove("hidden");
  });
}
if (backToMenuBtn) {
  backToMenuBtn.addEventListener("click", (e) => {
    e.currentTarget.blur();
    if (instructionsOverlay) instructionsOverlay.classList.add("hidden");
    if (menuOverlay) menuOverlay.classList.remove("hidden");
  });
}
if (pauseBtn) pauseBtn.addEventListener("click", (e) => { e.currentTarget.blur(); togglePause(); });
if (resumeBtn) resumeBtn.addEventListener("click", (e) => { e.currentTarget.blur(); togglePause(); });
if (pauseRestartBtn) pauseRestartBtn.addEventListener("click", (e) => { e.currentTarget.blur(); restartCurrentLevel(); });
if (restartLevelBtn) restartLevelBtn.addEventListener("click", (e) => { e.currentTarget.blur(); restartCurrentLevel(); });
if (replayLevelBtn) replayLevelBtn.addEventListener("click", (e) => { e.currentTarget.blur(); restartCurrentLevel(); });
if (nextLevelBtn) nextLevelBtn.addEventListener("click", (e) => { e.currentTarget.blur(); goToNextLevel(); });

if (soundToggleBtn) {
  soundToggleBtn.addEventListener("click", (e) => {
    e.currentTarget.blur();
    soundEnabled = !soundEnabled;
    soundToggleBtn.textContent = soundEnabled ? "Sound: ON" : "Sound: OFF";
    if (soundEnabled) {
      ensureAudio();
      startBgmLoop();
    }
  });
}

function bindHoldButton(btn, keyName) {
  if (!btn) return;
  const press = (e) => {
    e.preventDefault();
    if (gameStarted && !isPaused && !roundWon && !isGameOver) {
      keys[keyName] = true;
    }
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
if (touchJumpBtn) {
  touchJumpBtn.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    tryJump();
  });
}
if (touchSelectBtn) {
  touchSelectBtn.addEventListener("click", (e) => {
    e.currentTarget.blur();
    if (gameStarted && !isPaused && !roundWon && !isGameOver) {
      toggleSelectTile(activeTileIndex);
    }
  });
}
if (touchResetBtn) {
  touchResetBtn.addEventListener("click", (e) => {
    e.currentTarget.blur();
    if (gameStarted) restartCurrentLevel();
  });
}

function tryJump() {
  if (!gameStarted || isPaused || roundWon || isGameOver) return;
  if (player.onGround) {
    player.vy = player.jumpSpeed;
    player.onGround = false;
    playJumpSound();
    spawnTileBurst(player.x, player.y - 2, "rgba(255, 255, 255, 0.75)");
  }
}

window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === " ") {
    e.preventDefault();
  }

  // Handle Enter / Space on overlays
  if (roundWon && (e.key === "Enter" || e.key === " " || e.key === "n" || e.key === "N")) {
    goToNextLevel();
    return;
  }
  if (isGameOver && (e.key === "Enter" || e.key === " " || e.key === "r" || e.key === "R")) {
    restartCurrentLevel();
    return;
  }
  if (!gameStarted) return;

  if (e.key === "p" || e.key === "P") {
    togglePause();
    return;
  }
  if (e.key === "r" || e.key === "R") {
    restartCurrentLevel();
    return;
  }
  if (e.key === "1") { loadLevel(0, true); return; }
  if (e.key === "2") { loadLevel(1, true); return; }
  if (e.key === "3") { loadLevel(2, true); return; }

  if (isPaused || roundWon || isGameOver) return;

  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = true;
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = true;
  if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") tryJump();
  if (e.key === " " || e.key === "Enter") {
    toggleSelectTile(activeTileIndex);
  }
});

window.addEventListener("keyup", (e) => {
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
});

canvas.addEventListener("click", (e) => {
  if (!gameStarted || isPaused || roundWon || isGameOver) return;
  const rect = canvas.getBoundingClientRect();
  const mx = ((e.clientX - rect.left) / rect.width) * VIRTUAL_W;
  const my = ((e.clientY - rect.top) / rect.height) * VIRTUAL_H;

  for (let i = 0; i < tiles.length; i++) {
    const t = tiles[i];
    const left = t.cx - PLANK_W / 2 + 4;
    const right = t.cx + PLANK_W / 2 - 4;
    const top = t.cy - 12;
    const bottom = t.cy + 36;
    if (mx >= left && mx <= right && my >= top && my <= bottom) {
      toggleSelectTile(i);
      break;
    }
  }
});

// ─── Tile Selection Logic ─────────────────────────────────────────────────────
function toggleSelectTile(index) {
  if (!gameStarted || isPaused || roundWon || isGameOver) return;
  if (index < 0 || index >= tiles.length) return;

  const tile = tiles[index];
  const lvl = LEVELS[currentLevelIndex];
  const reqSteps = lvl.requiredSteps[activeTargetIndex] || 2;

  if (tile.blocked) {
    tile.press = 0.6;
    playWrongSound();
    spawnTileBurst(tile.cx, tile.cy - 6, "#ef4444");
    showStatusMessage(`Tile ${tile.number} is blocked!`);
    return;
  }

  if (!tile.visible) {
    tile.press = 0.4;
    playWrongSound();
    spawnTileBurst(tile.cx, tile.cy - 6, "#ef4444");
    showStatusMessage(`Wait for Tile ${tile.number} to reappear!`);
    return;
  }

  if (tile.selected) {
    tile.selected = false;
    selectedTiles = selectedTiles.filter((n) => n !== tile.number);
    currentSum = selectedTiles.reduce((a, b) => a + b, 0);
    return;
  }

  if (selectedTiles.length >= reqSteps) {
    tile.press = 0.8;
    playWrongSound();
    spawnTileBurst(tile.cx, tile.cy - 4, "#ef4444");
    showStatusMessage(`Pick only ${reqSteps} tiles for this target! Deselect one first.`);
    return;
  }

  if (currentSum + tile.number > targetNumber) {
    tile.press = 1;
    playWrongSound();
    spawnTileBurst(tile.cx, tile.cy - 4, "#ef4444");
    showStatusMessage(`Too high! ${currentSum} + ${tile.number} > ${targetNumber}`);
    return;
  }

  tile.selected = true;
  tile.visited = true;
  tile.press = 1;
  tile.glow = 1;
  selectedTiles.push(tile.number);
  currentSum = selectedTiles.reduce((a, b) => a + b, 0);

  addScore(10, tile.cx, tile.cy - 22, "#4ade80");
  playCorrectSound();
  spawnTileBurst(tile.cx, tile.cy - 4, tile.palette.glow);

  // Check target solved (must use required number of tiles & match exact target)
  if (selectedTiles.length === reqSteps && currentSum === targetNumber) {
    solvedTargets[activeTargetIndex] = true;
    addScore(50, VIRTUAL_W / 2, 150, "#facc15");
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
      showStatusMessage(`Target matched! Next target: ${targetNumber}`, 1.8);
    } else {
      roundWon = true;
      keys.left = false;
      keys.right = false;
      const levelBonus = 100 * lvl.level;
      addScore(levelBonus, VIRTUAL_W / 2, 118, "#38bdf8");
      playLevelCompleteSound();
      spawnTileBurst(VIRTUAL_W / 2 - 110, 210, "#4ade80");
      spawnTileBurst(VIRTUAL_W / 2 + 110, 210, "#38bdf8");
      openLevelCompleteOverlay(levelBonus);
    }
  } else if (selectedTiles.length === reqSteps && currentSum < targetNumber) {
    playWrongSound();
    showStatusMessage(`Sum is ${currentSum} (need ${targetNumber}) — deselect a tile!`);
  }
}

// ─── Simulation Updates ───────────────────────────────────────────────────────
function updateMovingObstacles(dt) {
  if (obstacleHitCooldown > 0) {
    obstacleHitCooldown = Math.max(0, obstacleHitCooldown - dt);
  }

  movingObstacles.forEach((obs) => {
    if (obs.dodgeCooldown > 0) {
      obs.dodgeCooldown = Math.max(0, obs.dodgeCooldown - dt);
    }

    obs.x += obs.speed * obs.dir * dt;
    if (obs.x <= obs.minX) {
      obs.x = obs.minX;
      obs.dir = 1;
    } else if (obs.x >= obs.maxX) {
      obs.x = obs.maxX;
      obs.dir = -1;
    }

    const dx = Math.abs(player.x - obs.x);
    const horizontalOverlap = dx < obs.radius + 13;

    // Obstacle sits roughly from bridge surface up to ~30px high
    const obstacleTop = obs.radius * 2 - 4;
    if (horizontalOverlap) {
      if (player.jumpOffset >= obstacleTop) {
        // Player cleanly jumped over and dodged the obstacle!
        if (obs.dodgeCooldown <= 0) {
          obs.dodgeCooldown = 0.8;
          addScore(5, player.x, player.y - player.jumpOffset - 68, "#38bdf8");
          showStatusMessage("Dodged! +5", 0.75);
        }
      } else if (obstacleHitCooldown <= 0) {
        obstacleHitCooldown = 0.7;
        const knock = player.x >= obs.x ? 1 : -1;
        player.vx = knock * 210;
        playWrongSound();
        spawnTileBurst(player.x, player.y - player.jumpOffset - 24, "#ef4444");
        showStatusMessage("Jump (↑ / W) to dodge obstacles!", 1.1);
      }
    }
  });
}

function updateTiles(dt, t) {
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
    const targetGlow = tile.selected ? 1 : tile.active ? 0.9 : tile.visited ? 0.3 : 0;
    tile.glow += (targetGlow - tile.glow) * Math.min(1, dt * 8);

    if (tile.disappears && !tile.selected) {
      const cycle = Math.sin(t * 0.95 + tile.phase);
      tile.visible = cycle > -0.5;
      tile.alpha = tile.visible ? (cycle < -0.25 ? 0.6 : 1) : 0.16;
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

  if (statusMessageTimer > 0) {
    statusMessageTimer = Math.max(0, statusMessageTimer - dt);
    if (statusMessageTimer === 0) statusMessage = "";
  }
}

function updatePlayer(dt) {
  const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);

  if (dir !== 0) {
    player.vx += dir * player.accel * dt;
    player.vx = Math.max(-player.maxSpeed, Math.min(player.maxSpeed, player.vx));
    player.facing = dir;
  } else if (Math.abs(player.vx) <= player.friction * dt) {
    player.vx = 0;
  } else {
    player.vx -= Math.sign(player.vx) * player.friction * dt;
  }

  player.x += player.vx * dt;

  // Bridge boundary collision detection
  if (player.x < MIN_X) {
    player.x = MIN_X;
    if (player.vx < -25) player.hitEdge = 1;
    player.vx = 0;
  } else if (player.x > MAX_X) {
    player.x = MAX_X;
    if (player.vx > 25) player.hitEdge = 1;
    player.vx = 0;
  }

  const underIdx = Math.min(
    PLANK_COUNT - 1,
    Math.max(0, Math.floor((player.x - BRIDGE_START_X) / PLANK_W))
  );
  // Only slow down on static crates when running on the bridge (jumping clears them!)
  if (tiles[underIdx] && tiles[underIdx].blocked && player.jumpOffset < 10 && Math.abs(player.vx) > 95) {
    player.vx = Math.sign(player.vx) * 95;
  }

  // Vertical jump physics
  if (!player.onGround || player.vy > 0) {
    player.jumpOffset += player.vy * dt;
    player.vy -= player.gravity * dt;
    if (player.jumpOffset <= 0) {
      player.jumpOffset = 0;
      player.vy = 0;
      player.onGround = true;
    }
  }

  if (player.hitEdge > 0) {
    player.hitEdge = Math.max(0, player.hitEdge - dt * 3.5);
  }

  const speedAbs = Math.abs(player.vx);
  player.isWalking = player.onGround && speedAbs > 8;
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

  const pressOffset = tiles[underIdx] ? tiles[underIdx].press * 6 : 0;
  player.y = getBridgeArchY(player.x) - 6 + pressOffset;
}

// ─── Rendering ────────────────────────────────────────────────────────────────
function drawMovingObstacles(t) {
  const isExpert = currentLevelIndex === 2;
  movingObstacles.forEach((obs) => {
    const hover = isExpert ? Math.sin(t * 7 + obs.x * 0.03) * 4 : Math.sin(t * 5) * 1.5;
    const oy = getBridgeArchY(obs.x) - 16 + hover;
    ctx.save();
    ctx.translate(obs.x, oy);

    ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 14 - hover * 0.4, obs.radius, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isExpert) {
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
  const span = BRIDGE_SPAN;

  ctx.fillStyle = "rgba(12, 74, 110, 0.28)";
  ctx.beginPath();
  ctx.ellipse(VIRTUAL_W / 2, 466, span * 0.48, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#78350f";
  ctx.fillRect(236, 372, 16, 86);
  ctx.fillRect(708, 372, 16, 86);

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

  tiles.forEach((tile) => {
    const pressOffset = tile.press * 6;
    ctx.save();
    ctx.translate(tile.cx, tile.cy + pressOffset);

    if (tile.disappears && !tile.visible) {
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-PLANK_W / 2 + 4, -7, PLANK_W - 8, 33, 8);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.globalAlpha = tile.alpha;

    if (tile.glow > 0.05) {
      ctx.shadowColor = tile.selected ? "#facc15" : tile.palette.glow;
      ctx.shadowBlur = 18 * tile.glow;
    }

    ctx.fillStyle = tile.blocked ? "#334155" : tile.palette.dark;
    ctx.beginPath();
    ctx.roundRect(-PLANK_W / 2 + 4, 4, PLANK_W - 8, 28, 8);
    ctx.fill();

    ctx.fillStyle = tile.blocked ? "#475569" : tile.palette.main;
    ctx.strokeStyle = tile.selected ? "#facc15" : tile.active ? "#fef08a" : tile.blocked ? "#94a3b8" : "#ffffff";
    ctx.lineWidth = tile.selected ? 4.5 : tile.active ? 4 : 3;
    ctx.beginPath();
    ctx.roundRect(-PLANK_W / 2 + 4, -7, PLANK_W - 8, 33, 8);
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;

    ctx.fillStyle = tile.blocked ? "rgba(255, 255, 255, 0.12)" : "rgba(255, 255, 255, 0.35)";
    ctx.beginPath();
    ctx.roundRect(-PLANK_W / 2 + 9, -3, PLANK_W - 18, 9, 4);
    ctx.fill();

    ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
    ctx.font = "900 22px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(tile.number), 0, 12);

    ctx.fillStyle = tile.blocked ? "#cbd5e1" : tile.active || tile.selected ? "#ffffff" : "#0f172a";
    ctx.fillText(String(tile.number), 0, 10);

    if (tile.blocked) {
      ctx.fillStyle = "#b45309";
      ctx.strokeStyle = "#451a03";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-14, -29, 28, 22, 4);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-9, -24);
      ctx.lineTo(9, -12);
      ctx.moveTo(9, -24);
      ctx.lineTo(-9, -12);
      ctx.stroke();
    }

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

  drawTargetBanner();
}

function drawTargetBanner() {
  const lvl = LEVELS[currentLevelIndex];
  const reqSteps = lvl.requiredSteps[activeTargetIndex] || 2;
  ctx.save();

  // Compact top expression & targets pill
  ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
  ctx.strokeStyle = roundWon ? "#4ade80" : "#38bdf8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(VIRTUAL_W / 2 - 260, 16, 520, 52, 16);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Target chips summary
  const targetsSummary = lvl.targets
    .map((val, i) => (solvedTargets[i] ? `✓${val}` : i === activeTargetIndex ? `[${val}]` : `${val}`))
    .join("  ");
  ctx.fillStyle = "#facc15";
  ctx.font = "bold 14px system-ui, sans-serif";
  ctx.fillText(`Targets: ${targetsSummary}   •   Pick ${reqSteps} tiles`, VIRTUAL_W / 2 - 105, 42);

  // Divider
  ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(VIRTUAL_W / 2 + 55, 26);
  ctx.lineTo(VIRTUAL_W / 2 + 55, 58);
  ctx.stroke();

  // Selected tiles equation
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 16px system-ui, sans-serif";
  const expr = selectedTiles.length ? `${selectedTiles.join(" + ")} = ${currentSum}` : `Sum: 0 / ${targetNumber}`;
  ctx.fillText(expr, VIRTUAL_W / 2 + 158, 42);

  // Hint or feedback message pill
  const msg = statusMessage || lvl.hint;
  const isGoodMsg = statusMessage.startsWith("Dodged!") || statusMessage.startsWith("Target matched");
  ctx.fillStyle = statusMessage
    ? (isGoodMsg ? "rgba(21, 128, 61, 0.88)" : "rgba(153, 27, 27, 0.88)")
    : "rgba(15, 23, 42, 0.72)";
  ctx.beginPath();
  ctx.roundRect(VIRTUAL_W / 2 - 245, 76, 490, 28, 14);
  ctx.fill();
  ctx.fillStyle = statusMessage ? (isGoodMsg ? "#bbf7d0" : "#fecaca") : "#bae6fd";
  ctx.font = "bold 12.5px system-ui, sans-serif";
  ctx.fillText(msg, VIRTUAL_W / 2, 90);

  ctx.restore();
}

function drawControlsHint() {
  ctx.save();
  ctx.fillStyle = "rgba(15, 23, 42, 0.68)";
  ctx.beginPath();
  ctx.roundRect(VIRTUAL_W / 2 - 275, VIRTUAL_H - 44, 550, 28, 14);
  ctx.fill();

  ctx.fillStyle = "#e2e8f0";
  ctx.font = "600 12.5px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Move: ←/→ or A/D  •  Jump: ↑/W  •  Select: Space/Click  •  Pause: P  •  Reset: R", VIRTUAL_W / 2, VIRTUAL_H - 30);
  ctx.restore();
}

function drawPlayer(t) {
  const { x, y, facing, isWalking, walkTime, jumpOffset, onGround } = player;

  const stride = isWalking ? Math.sin(walkTime) : 0;
  const bob = onGround
    ? (isWalking ? Math.abs(Math.sin(walkTime)) * 4 : Math.sin(t * 2.6) * 1.5)
    : 0;
  const legSwing = onGround ? stride * 12 : 16;
  const armSwing = onGround ? stride * 14 : -26;
  const isBlinking = Math.sin(t * 1.7) > 0.96;

  ctx.save();
  ctx.translate(x, y);

  // Brief flicker when knocked by an obstacle
  if (obstacleHitCooldown > 0 && Math.floor(t * 18) % 2 === 0) {
    ctx.globalAlpha = 0.55;
  }

  // Ground shadow stays on the bridge and shrinks as the player jumps higher
  const shadowScale = Math.max(0.4, 1 - jumpOffset / 120);
  ctx.fillStyle = `rgba(15, 23, 42, ${0.25 * shadowScale})`;
  ctx.beginPath();
  ctx.ellipse(0, 2, 16 * shadowScale, 5 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -bob - jumpOffset);
  ctx.scale(facing, 1);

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

  ctx.fillStyle = "#0ea5e9";
  ctx.strokeStyle = "#0369a1";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-18, -38, 12, 20, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fb923c";
  ctx.strokeStyle = "#c2410c";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-10, -40, 20, 24, 7);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#451a03";
  ctx.fillRect(-10, -21, 20, 4);
  ctx.fillStyle = "#facc15";
  ctx.fillRect(-3, -22, 6, 6);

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

  ctx.fillStyle = "#fed7aa";
  ctx.strokeStyle = "#ea580c";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -54, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "rgba(251, 113, 133, 0.45)";
  ctx.beginPath();
  ctx.ellipse(8, -51, 3.5, 2, 0, 0, Math.PI * 2);
  ctx.fill();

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

  ctx.strokeStyle = "#9a3412";
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(4, -49, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  ctx.fillStyle = "#2563eb";
  ctx.beginPath();
  ctx.arc(0, -58, 15.5, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = "#1d4ed8";
  ctx.beginPath();
  ctx.roundRect(2, -61, 18, 5, 2.5);
  ctx.fill();
  ctx.fillStyle = "#facc15";
  ctx.beginPath();
  ctx.arc(0, -73, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function syncHtmlHud() {
  if (!hudLevel) return;
  const lvl = LEVELS[currentLevelIndex];
  hudLevel.textContent = `${lvl.level} (${lvl.difficulty})`;
  hudTarget.textContent = String(targetNumber);
  hudSum.textContent = String(currentSum);
  hudScore.textContent = String(score);
  hudTime.textContent = formatTime(timeRemaining);
  hudTime.parentElement.classList.toggle("low-time", timeRemaining <= 10);
}

// ─── Main Loop ────────────────────────────────────────────────────────────────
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
      keys.left = false;
      keys.right = false;
      playWrongSound();
      if (finalScoreValue) finalScoreValue.textContent = String(score);
      if (gameOverOverlay) gameOverOverlay.classList.remove("hidden");
      return;
    }
    updatePlayer(dt);
    updateTiles(dt, t);
    updateMovingObstacles(dt);
  }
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

loadLevel(0, false);
requestAnimationFrame(loop);
