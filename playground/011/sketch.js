let oavReady = false;
let oavInitStarted = false;

let baseCorals = []; // 原生珊瑚礁叢
let baseSeaweeds = []; // 原生飄帶海草
let gardenEels = []; // 拐杖糖花園鰻
let baseCritters = []; // 既有海馬、蝦、魚
let spawnedCreatures = []; // 音符召喚出來的生物
let ripples = []; // 柔霧擴散波紋
let floatingWords = []; // 拐杖糖聖誕單詞與音符
let speechQueue = []; // 鼓聲觸發的單詞／音符佇列
let lightRays = []; // 背景多層次水下舞台光束
let bokehOrbs = []; // 柔焦光暈
let ambientParticles = []; // 景深水下粒子（氣泡／發光浮游生物／星塵）
let snowflakes = []; // 發光雪花（背景＋生物飄出）
let treePearls = []; // 掛在海草聖誕樹上的發光珍珠
let treeAnchors = []; // 聖誕樹螺旋錨點
let giftRocks = []; // 底部 4 塊禮物盒礁石
let neonSchool = []; // 背景紅鼻燈魚／霓虹燈魚群
let musicToggleBtn = null; // 右上角音樂開始／停止按鈕
let pearlGlowSprite = null; // 快取柔光貼圖
let lightBeamSprite = null; // 快取漸層光束貼圖（頂亮底消＋左右柔邊）

let drumGlow = 0.08; // 鼓聲控制的發光度
let stageLight = 0.08; // 全場燈光累積亮度（開場暗燈，隨聲音與鼓聲漸漸變亮）
let stageLightTarget = 0.08; // 燈光目標亮度
let kickPulse = 0.0; // 大鼓低頻包絡
let snarePulse = 0.0; // 小鼓中頻包絡
let hatPulse = 0.0; // 踩鈸高頻包絡
let groovePhase = 0; // 隨鼓聲推進的律動相位
let musicEnergy = 0.0; // 內建聖誕音樂能量
let rockBounce = 0; // 禮物盒礁石鼓聲跳動量
let rockVel = 0; // 禮物盒礁石彈簧速度
let lastDrumWordFrame = -999;
let lastQueueEmitFrame = -999;
let spawnedTotalCount = 0; // 累計召喚生物數
let eelEmitToggle = false; // 花園鰻吐出單詞／音符交替開關

// 里程碑與雪花狀態
let milestoneGlowTimer = 0;
let lastMilestoneCount = 0;
let milestoneLabel = "";
let snowStormTimer = 0;
let lastShakeFrame = -999;
let schoolCenter = { x: 0, y: 0, vx: 0.65, vy: 0.12 };

// 內建聖誕音樂（Web Audio API）與 MIDI 狀態
let audioCtx = null;
let musicEnabled = true;
let musicPlaying = false;
let musicBlockedByPolicy = false;
let musicSchedulerId = null;
let musicStep = 0;
let midiStatusText = "MIDI: 偵測中";
let midiInputsCount = 0;
let activeMidiNotes = new Set();

const MAX_STAGE_CREATURES = 30;
const RIPPLE_MAX_NOTE = 45;
const DRUM_WORD_COOLDOWN = 20;
const QUEUE_WORD_INTERVAL = 7;
const SNOW_STORM_DURATION = 60;
const SNOW_STORM_MILESTONE_STEP = 15;
const STAGE_LIGHT_FLOOR = 0.08;

// 快節奏 Jingle Bells（MIDI 音高, 拍數長度, 鼓組類型）
const JINGLE_BELLS_MELODY = [
  [76, 1, "kick"],
  [76, 1, "hat"],
  [76, 2, "snare"],
  [76, 1, "kick"],
  [76, 1, "hat"],
  [76, 2, "snare"],
  [76, 1, "kick"],
  [79, 1, "hat"],
  [72, 1.5, "snare"],
  [74, 0.5, "hat"],
  [76, 4, "kick"],
  [77, 1, "kick"],
  [77, 1, "hat"],
  [77, 1.5, "snare"],
  [77, 0.5, "hat"],
  [77, 1, "kick"],
  [76, 1, "hat"],
  [76, 1, "snare"],
  [76, 0.5, "hat"],
  [76, 0.5, "kick"],
  [76, 1, "kick"],
  [74, 1, "hat"],
  [74, 1, "snare"],
  [76, 1, "hat"],
  [74, 2, "kick"],
  [79, 2, "snare"],
];

const JINGLE_BELLS_BASS = [
  48, 55, 48, 55, 48, 55, 48, 55, 48, 55, 48, 55, 53, 53, 53, 53, 48, 55, 48,
  55, 55, 55, 55, 55,
];

const SPEECH_WORDS = [
  "MERRY",
  "XMAS",
  "BELIEVE",
  "GLOW",
  "HOHOHO",
  "LOVE",
  "WISH",
  "JOY",
  "PEACE",
  "HAPPY",
];

const MUSIC_NOTES = ["♪", "♫", "♩", "♬"];

const eelBrightPalettes = [
  ["#FF4757", "#FFF8E7"],
  ["#2ECC71", "#FFF8E7"],
  ["#FF4757", "#F7D794"],
  ["#F7D794", "#FFF8E7"],
  ["#FF6B81", "#E8F8F5"],
];

const CREATURE_TYPES = [
  "jellyfish",
  "angler",
  "seahorse",
  "shrimp",
  "fish",
  "wisp",
  "turtle",
];

const neonPalette = [
  "#FF4757",
  "#2ECC71",
  "#F7D794",
  "#FFEAA7",
  "#FF6B81",
  "#74B9FF",
  "#55EFC4",
];

const coralPalette = ["#1E6B52", "#2D8A68", "#B83B48", "#D4A359", "#1B4F5C"];
const seaweedPalette = ["#0F4C45", "#176B58", "#1F7A63", "#2B8A6E"];

function tryInitOAV() {
  if (oavInitStarted || !oavReady) return;
  oavInitStarted = true;
}

function loadOAVSafely() {
  if (document.getElementById("oav-p5-script")) return;
  const script = document.createElement("script");
  script.id = "oav-p5-script";
  script.src = "https://openaudiovisual.com/p5/oav-p5.js";
  script.onload = () => {
    oavReady = true;
    tryInitOAV();
  };
  script.onerror = () => {
    oavReady = false;
  };
  document.head.appendChild(script);
}

// 音樂控制按鈕
function syncMusicButtonUI() {
  if (!musicToggleBtn) return;
  if (musicEnabled) {
    musicToggleBtn.textContent = "❚❚ 停止音樂";
    musicToggleBtn.style.background = "rgba(247, 215, 148, 0.16)";
    musicToggleBtn.style.borderColor = "rgba(247, 215, 148, 0.55)";
    musicToggleBtn.style.color = "#FFF4D6";
  } else {
    musicToggleBtn.textContent = "▶ 開始音樂";
    musicToggleBtn.style.background = "rgba(13, 31, 51, 0.78)";
    musicToggleBtn.style.borderColor = "rgba(175, 195, 190, 0.42)";
    musicToggleBtn.style.color = "#DCE8E5";
  }
}

function createMusicToggleButton() {
  if (musicToggleBtn) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.id = "music-toggle-btn";
  btn.style.position = "fixed";
  btn.style.top = "18px";
  btn.style.right = "20px";
  btn.style.zIndex = "9999";
  btn.style.padding = "8px 14px";
  btn.style.borderRadius = "999px";
  btn.style.border = "1px solid rgba(247, 215, 148, 0.55)";
  btn.style.fontSize = "13px";
  btn.style.fontWeight = "600";
  btn.style.letterSpacing = "0.04em";
  btn.style.cursor = "pointer";
  btn.style.backdropFilter = "blur(8px)";
  btn.style.transition = "all 0.18s ease";
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleChristmasMusic();
  });
  document.body.appendChild(btn);
  musicToggleBtn = btn;
  syncMusicButtonUI();
}

// Web Audio 聖誕音樂＋大小鼓引擎
function ensureAudioContext() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    return audioCtx
      .resume()
      .then(() => audioCtx)
      .catch(() => null);
  }
  return Promise.resolve(audioCtx);
}

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function playBellTone(
  midi,
  durationSec = 0.25,
  gainPeak = 0.07,
  isBass = false,
) {
  if (!audioCtx || audioCtx.state !== "running" || !musicEnabled) return;

  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const overtone = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = isBass ? "triangle" : "sine";
  overtone.type = "triangle";

  const freq = midiToFreq(midi);
  osc.frequency.setValueAtTime(freq, now);
  overtone.frequency.setValueAtTime(freq * 2, now);

  const overGain = audioCtx.createGain();
  overGain.gain.setValueAtTime(isBass ? 0.04 : 0.16, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  overtone.connect(overGain);
  overGain.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(now);
  overtone.start(now);
  osc.stop(now + durationSec + 0.03);
  overtone.stop(now + durationSec + 0.03);
}

function playSoftDrum(kind) {
  if (!audioCtx || audioCtx.state !== "running" || !musicEnabled) return;
  const now = audioCtx.currentTime;

  if (kind === "kick") {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.16);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  } else if (kind === "snare") {
    const bufferSize = Math.floor(audioCtx.sampleRate * 0.12);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.36));
    }
    const noiseSource = audioCtx.createBufferSource();
    noiseSource.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1850;
    filter.Q.value = 0.85;

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    noiseSource.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    noiseSource.start(now);
  } else if (kind === "hat") {
    const bufferSize = Math.floor(audioCtx.sampleRate * 0.045);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }
    const noiseSource = audioCtx.createBufferSource();
    noiseSource.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 6500;

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    noiseSource.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    noiseSource.start(now);
  }
}

function scheduleNextMusicStep() {
  if (!musicEnabled) return;

  const tempoBpm = 148;
  const beatMs = 60000 / tempoBpm;
  const noteEntry = JINGLE_BELLS_MELODY[musicStep % JINGLE_BELLS_MELODY.length];
  const [midi, beats, drumKind] = noteEntry;
  const bassMidi = JINGLE_BELLS_BASS[musicStep % JINGLE_BELLS_BASS.length];

  if (audioCtx && audioCtx.state === "running") {
    musicPlaying = true;
    musicBlockedByPolicy = false;

    playBellTone(midi, ((beats * beatMs) / 1000) * 0.85, 0.07, false);
    if (musicStep % 2 === 0) {
      playBellTone(bassMidi, (beatMs * 1.1) / 1000, 0.055, true);
    }

    musicEnergy = Math.min(1.0, musicEnergy + 0.28);
    triggerPianoPearls(midi, 0.78);

    if (drumKind === "kick") {
      playSoftDrum("kick");
      playSoftDrum("hat");
      kickDetected();
    } else if (drumKind === "snare") {
      playSoftDrum("snare");
      playSoftDrum("hat");
      snareDetected();
    } else {
      playSoftDrum("hat");
      hatPulse = Math.min(1.0, hatPulse + 0.48);
      groovePhase += 0.35;
    }

    if (musicStep % 4 === 0) {
      spawnCreatureFromMusic(midi, 0.82);
    }
  } else {
    musicPlaying = false;
    musicBlockedByPolicy = true;
  }

  musicStep++;
  musicSchedulerId = setTimeout(scheduleNextMusicStep, beats * beatMs);
}

function startChristmasMusicAuto() {
  if (musicSchedulerId) clearTimeout(musicSchedulerId);
  musicEnabled = true;
  syncMusicButtonUI();
  ensureAudioContext().then((ctx) => {
    if (ctx && ctx.state === "running") {
      musicPlaying = true;
      musicBlockedByPolicy = false;
    } else {
      musicBlockedByPolicy = true;
    }
    scheduleNextMusicStep();
  });
}

function toggleChristmasMusic() {
  musicEnabled = !musicEnabled;
  syncMusicButtonUI();
  if (musicEnabled) {
    startChristmasMusicAuto();
  } else {
    musicPlaying = false;
    if (musicSchedulerId) {
      clearTimeout(musicSchedulerId);
      musicSchedulerId = null;
    }
  }
}

// Web MIDI 外部鍵盤互動
function initWebMIDI() {
  if (!navigator.requestMIDIAccess) {
    midiStatusText = "MIDI: 瀏覽器不支援";
    return;
  }

  navigator.requestMIDIAccess().then(
    (access) => {
      const bindInputs = () => {
        const inputs = Array.from(access.inputs.values());
        midiInputsCount = inputs.length;
        midiStatusText =
          inputs.length > 0
            ? `MIDI: 已連線 (${inputs[0].name || "裝置"})`
            : "MIDI: 待命（未偵測到鍵盤）";

        inputs.forEach((input) => {
          input.onmidimessage = handleMIDIMessage;
        });
      };

      bindInputs();
      access.onstatechange = bindInputs;
    },
    () => {
      midiStatusText = "MIDI: 權限未開啟";
    },
  );
}

function handleMIDIMessage(event) {
  const [status, data1, data2] = event.data;
  const cmd = status & 0xf0;
  const velocity = (data2 || 0) / 127;

  if (cmd === 0x90 && data2 > 0) {
    activeMidiNotes.add(data1);
    ensureAudioContext().then(() => {
      playBellTone(data1, 0.45, Math.min(0.16, 0.05 + velocity * 0.12), false);
    });
    musicEnergy = Math.min(1.0, musicEnergy + 0.35 * velocity);
    notePressed(data1, velocity);
  } else if (cmd === 0x80 || (cmd === 0x90 && data2 === 0)) {
    activeMidiNotes.delete(data1);
  } else if (cmd === 0xb0 && (data1 === 1 || data1 === 74)) {
    kickPulse = Math.max(kickPulse, 0.25 + velocity * 0.75);
    if (velocity > 0.75) {
      triggerSnowStorm(true);
    }
  }
}

// 視覺輔助
function setSoftBlur(px) {
  if (drawingContext && "filter" in drawingContext) {
    drawingContext.filter = px > 0 ? `blur(${px}px)` : "none";
  }
}

function getPearlGlowSprite() {
  if (pearlGlowSprite) return pearlGlowSprite;
  const size = 128;
  const g = createGraphics(size, size);
  g.pixelDensity(1);
  g.clear();
  const ctx = g.drawingContext;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    2,
    size / 2,
    size / 2,
    size / 2,
  );
  grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
  grad.addColorStop(0.35, "rgba(255, 255, 255, 0.42)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  pearlGlowSprite = g;
  return pearlGlowSprite;
}

function getLightBeamSprite() {
  if (lightBeamSprite) return lightBeamSprite;
  const w = 256;
  const h = 512;
  const g = createGraphics(w, h);
  g.pixelDensity(1);
  g.clear();
  const ctx = g.drawingContext;

  const vGrad = ctx.createLinearGradient(0, 0, 0, h);
  vGrad.addColorStop(0.0, "rgba(255, 255, 255, 0.92)");
  vGrad.addColorStop(0.18, "rgba(255, 255, 255, 0.62)");
  vGrad.addColorStop(0.55, "rgba(255, 255, 255, 0.22)");
  vGrad.addColorStop(0.85, "rgba(255, 255, 255, 0.05)");
  vGrad.addColorStop(1.0, "rgba(255, 255, 255, 0.0)");

  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, w, h);

  ctx.globalCompositeOperation = "destination-in";
  const hGrad = ctx.createLinearGradient(0, 0, w, 0);
  hGrad.addColorStop(0.0, "rgba(0, 0, 0, 0.0)");
  hGrad.addColorStop(0.22, "rgba(0, 0, 0, 0.35)");
  hGrad.addColorStop(0.5, "rgba(0, 0, 0, 1.0)");
  hGrad.addColorStop(0.78, "rgba(0, 0, 0, 0.35)");
  hGrad.addColorStop(1.0, "rgba(0, 0, 0, 0.0)");
  ctx.fillStyle = hGrad;
  ctx.fillRect(0, 0, w, h);

  ctx.globalCompositeOperation = "source-over";
  lightBeamSprite = g;
  return lightBeamSprite;
}

function drawGlowSprite(x, y, diameter, hexOrColor, alphaScale = 1) {
  const sprite = getPearlGlowSprite();
  push();
  imageMode(CENTER);
  const c = color(hexOrColor);
  c.setAlpha(Math.max(0, Math.min(255, 255 * alphaScale)));
  tint(c);
  image(sprite, x, y, diameter, diameter);
  noTint();
  pop();
}

function withAlpha(col, a) {
  let c = color(col);
  c.setAlpha(Math.max(0, Math.min(255, a)));
  return c;
}

function drawQuadCurve(x0, y0, cx, cy, x1, y1, steps = 8) {
  beginShape();
  for (let i = 0; i <= steps; i++) {
    let t = i / steps;
    let inv = 1 - t;
    let x = inv * inv * x0 + 2 * inv * t * cx + t * t * x1;
    let y = inv * inv * y0 + 2 * inv * t * cy + t * t * y1;
    vertex(x, y);
  }
  endShape();
}

function updateDrumGroove(micBoost = 0) {
  kickPulse = lerp(kickPulse, 0.0, 0.11);
  snarePulse = lerp(snarePulse, 0.0, 0.14);
  hatPulse = lerp(hatPulse, 0.0, 0.19);
  musicEnergy = lerp(musicEnergy, 0.0, 0.06);

  const audioDrive = constrain(
    micBoost * 0.75 +
      musicEnergy * 0.75 +
      kickPulse * 0.85 +
      snarePulse * 0.45 +
      hatPulse * 0.3,
    0,
    1.25,
  );

  // 燈光隨聲音與鼓聲慢慢升高，安靜時緩慢暗回底值
  const targetStage = constrain(
    STAGE_LIGHT_FLOOR + audioDrive * 0.92 + (milestoneGlowTimer > 0 ? 0.18 : 0),
    STAGE_LIGHT_FLOOR,
    1.0,
  );
  stageLightTarget = targetStage;
  const lightRate = stageLightTarget > stageLight ? 0.022 : 0.008;
  stageLight = lerp(stageLight, stageLightTarget, lightRate);

  const grooveWave = (sin(groovePhase) * 0.5 + 0.5) * 0.08 * musicEnergy;
  const targetGlow = constrain(
    (0.08 +
      kickPulse * 0.62 +
      snarePulse * 0.26 +
      hatPulse * 0.16 +
      grooveWave) *
      (0.35 + stageLight * 0.75),
    STAGE_LIGHT_FLOOR,
    1.0,
  );
  drumGlow = lerp(drumGlow, targetGlow, 0.18);

  const springK = 0.085;
  const damping = 0.82;
  rockVel = (rockVel + -rockBounce * springK) * damping;
  rockBounce = constrain(rockBounce + rockVel, -0.35, 1.35);
}

function drawSmoothSeahorse(s, bodyCol, finCol, eyeCol, wag, fadeMul = 1) {
  noStroke();

  let fCol = color(finCol);
  fCol.setAlpha(alpha(fCol) * fadeMul);
  fill(fCol);
  beginShape();
  vertex(-s * 0.08, -s * 0.14);
  vertex(-s * 0.34 - wag * 0.15, -s * 0.04);
  vertex(-s * 0.08, s * 0.12);
  endShape(CLOSE);

  let bCol = color(bodyCol);
  bCol.setAlpha(alpha(bCol) * fadeMul);
  fill(bCol);
  beginShape();
  vertex(-s * 0.04, -s * 0.56);
  vertex(-s * 0.15, -s * 0.69);
  vertex(s * 0.02, -s * 0.65);
  vertex(s * 0.22, -s * 0.59);
  vertex(s * 0.35, -s * 0.53);
  vertex(s * 0.22, -s * 0.45);
  vertex(s * 0.08, -s * 0.32);
  vertex(s * 0.15, -s * 0.06);
  vertex(s * 0.1, s * 0.24);
  vertex(s * 0.03, s * 0.52);
  vertex(s * 0.15, s * 0.7);
  vertex(s * 0.05, s * 0.85);
  vertex(-s * 0.12, s * 0.8);
  vertex(-s * 0.15, s * 0.65);
  vertex(-s * 0.05, s * 0.52);
  vertex(-s * 0.06, s * 0.24);
  vertex(-s * 0.13, -s * 0.06);
  vertex(-s * 0.14, -s * 0.34);
  vertex(-s * 0.08, -s * 0.53);
  endShape(CLOSE);

  let eCol = color(eyeCol);
  eCol.setAlpha(alpha(eCol) * fadeMul);
  fill(eCol);
  circle(s * 0.06, -s * 0.54, s * 0.09);
  fill(255, 235 * fadeMul);
  circle(s * 0.085, -s * 0.565, s * 0.032);
}

function drawSantaHat(x, y, s, fadeMul = 1) {
  push();
  translate(x, y);
  rotate(-0.18);
  noStroke();

  fill(255, 71, 87, 245 * fadeMul);
  beginShape();
  vertex(-s * 0.36, 0);
  vertex(s * 0.36, 0);
  vertex(s * 0.08, -s * 0.54);
  vertex(-s * 0.22, -s * 0.38);
  endShape(CLOSE);

  fill(255, 248, 240, 248 * fadeMul);
  rect(-s * 0.42, -s * 0.07, s * 0.84, s * 0.16, s * 0.08);

  circle(s * 0.1, -s * 0.54, s * 0.2);
  pop();
}

function setup() {
  pixelDensity(min(window.devicePixelRatio || 1, 1.5));
  createCanvas(windowWidth, windowHeight);
  getPearlGlowSprite();
  getLightBeamSprite();
  createMusicToggleButton();
  initBaseScene();
  initWebMIDI();
  startChristmasMusicAuto();

  setTimeout(loadOAVSafely, 300);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  initBaseScene();
}

function triggerSnowStorm(force = false) {
  if (!force && frameCount - lastShakeFrame < 20) return;
  lastShakeFrame = frameCount;
  snowStormTimer = SNOW_STORM_DURATION;
}

function mousePressed() {
  if (musicEnabled && (!audioCtx || audioCtx.state !== "running")) {
    startChristmasMusicAuto();
  }
}

function draw() {
  let vol = typeof micLevel === "number" ? micLevel : 0;
  let micBoost = map(vol, 0, 0.5, 0, 1, true);

  updateDrumGroove(micBoost);
  if (milestoneGlowTimer > 0) milestoneGlowTimer--;
  if (snowStormTimer > 0) snowStormTimer--;

  let combinedBoost = Math.min(1.25, micBoost + musicEnergy * 0.5);

  processDrumWordQueue();
  updateAndDrawNeonSchool(combinedBoost);
  spawnSnowFromCreatures(combinedBoost);

  drawAmbientField(combinedBoost);
  // 遠景與中景水下粒子（氣泡／發光浮游生物／星塵）
  updateAndDrawAmbientParticles(combinedBoost, "far");
  updateAndDrawAmbientParticles(combinedBoost, "mid");

  drawNeonSchool(combinedBoost);
  drawUnderwaterChristmasTree(combinedBoost);

  for (let sw of baseSeaweeds) {
    if (sw.layer === "back") drawSeaweed(sw, combinedBoost);
  }

  for (let c of baseCorals) {
    drawCoral(c, combinedBoost);
  }
  drawGiftRocks();

  for (let eel of gardenEels) {
    drawCandyCaneEel(eel, combinedBoost);
  }

  for (let sw of baseSeaweeds) {
    if (sw.layer === "front") drawSeaweed(sw, combinedBoost);
  }

  // 前景柔焦光束疊加
  drawLightRaysLayer(combinedBoost, "near");

  for (let m of baseCritters) {
    updateBaseCritter(m, combinedBoost);
    drawBaseCritter(m);
  }

  for (let i = spawnedCreatures.length - 1; i >= 0; i--) {
    let cr = spawnedCreatures[i];
    updateSpawnedCreature(cr, combinedBoost);
    if (cr.alpha <= 0) {
      spawnedCreatures.splice(i, 1);
    } else {
      drawSpawnedCreature(cr);
    }
  }

  // 近景水下粒子疊加
  updateAndDrawAmbientParticles(combinedBoost, "near");

  updateAndDrawRipples();
  updateAndDrawSnowflakes(combinedBoost);
  updateAndDrawFloatingWords();
  drawHUD(vol, combinedBoost);
}

// ---------------- 景深水下粒子系統 ----------------
function createAmbientParticle(depthTier, spawnAtBottom = false) {
  const depthCfg =
    depthTier === "far"
      ? {
          sizeMin: 1.5,
          sizeMax: 3.4,
          speedScale: 0.48,
          alphaScale: 0.45,
          glowScale: 0.55,
        }
      : depthTier === "mid"
        ? {
            sizeMin: 2.6,
            sizeMax: 6.2,
            speedScale: 0.95,
            alphaScale: 0.78,
            glowScale: 0.9,
          }
        : {
            sizeMin: 4.5,
            sizeMax: 10.5,
            speedScale: 1.55,
            alphaScale: 1.0,
            glowScale: 1.25,
          };

  let roll = random();
  let kind = roll < 0.44 ? "bubble" : roll < 0.76 ? "plankton" : "stardust";

  let palette =
    kind === "bubble"
      ? ["#BCEEFF", "#E8F8F5", "#A6E3E9"]
      : kind === "plankton"
        ? ["#55EFC4", "#74B9FF", "#FFEAA7", "#FF85A1"]
        : ["#FFF3C4", "#F7D794", "#E8F8F5"];

  let baseSpeed =
    kind === "bubble"
      ? random(0.42, 1.15)
      : kind === "plankton"
        ? random(0.14, 0.42)
        : random(0.18, 0.52);

  let vy =
    kind === "bubble"
      ? -baseSpeed * depthCfg.speedScale
      : random(-0.22, 0.28) * depthCfg.speedScale;

  let yPos = spawnAtBottom
    ? kind === "bubble"
      ? height + random(10, 60)
      : random(-20, height + 20)
    : random(-20, height + 20);

  return {
    depth: depthTier,
    kind,
    x: random(-20, width + 20),
    y: yPos,
    size:
      random(depthCfg.sizeMin, depthCfg.sizeMax) *
      (kind === "stardust" ? 0.65 : 1.0),
    vx: random(-0.35, 0.35) * depthCfg.speedScale,
    vy,
    speedMul: random(0.65, 1.55),
    driftAmp: random(0.25, 1.35) * depthCfg.speedScale,
    driftFreq: random(0.012, 0.042),
    phase: random(TWO_PI),
    twinkleFreq: random(0.025, 0.085),
    baseAlpha: random(70, 195) * depthCfg.alphaScale,
    glowScale: depthCfg.glowScale,
    color: palette[floor(random(palette.length))],
  };
}

function updateAndDrawAmbientParticles(micBoost, targetDepth) {
  let stormMul = snowStormTimer > 0 ? 1.85 : 1.0;
  let lightFactor = 0.28 + stageLight * 0.82;

  for (let p of ambientParticles) {
    if (p.depth !== targetDepth) continue;

    let pulseSpeed =
      p.speedMul *
      (1 + micBoost * 0.35) *
      (p.kind === "bubble" ? stormMul : 1 + (stormMul - 1) * 0.5);
    p.x +=
      (p.vx + sin(frameCount * p.driftFreq + p.phase) * p.driftAmp) *
      pulseSpeed;
    p.y +=
      (p.vy +
        cos(frameCount * (p.driftFreq * 0.7) + p.phase) *
          (p.kind === "plankton" ? 0.25 : 0.08)) *
      pulseSpeed;

    if (p.x < -30) p.x = width + 25;
    if (p.x > width + 30) p.x = -25;
    if (p.y < -35) {
      p.y = height + 25;
      p.x = random(width);
    } else if (p.y > height + 35) {
      p.y = -25;
      p.x = random(width);
    }

    let twinkle = 0.55 + 0.45 * sin(frameCount * p.twinkleFreq + p.phase);
    let drumLift =
      p.kind === "stardust"
        ? hatPulse * 48 + musicEnergy * 24
        : p.kind === "plankton"
          ? drumGlow * 36
          : kickPulse * 18;
    let alphaVal = constrain(
      (p.baseAlpha * twinkle + drumLift) * lightFactor,
      12,
      235,
    );

    push();
    translate(p.x, p.y);

    if (p.kind === "bubble") {
      noFill();
      stroke(withAlpha(p.color, alphaVal * 0.85));
      strokeWeight(p.depth === "near" ? 1.35 : 0.95);
      circle(0, 0, p.size);
      noStroke();
      fill(255, 252, 245, alphaVal * 0.65);
      circle(-p.size * 0.24, -p.size * 0.24, max(1.1, p.size * 0.24));
    } else if (p.kind === "plankton") {
      drawGlowSprite(
        0,
        0,
        p.size * 3.6 * p.glowScale,
        p.color,
        (alphaVal / 255) * 0.42,
      );
      noStroke();
      fill(withAlpha(p.color, alphaVal));
      circle(0, 0, p.size * 0.85);
      fill(255, 252, 240, alphaVal * 0.6);
      circle(0, 0, p.size * 0.36);
    } else {
      let r = p.size * (0.85 + twinkle * 0.45 + hatPulse * 0.25);
      drawGlowSprite(0, 0, r * 3.2, p.color, (alphaVal / 255) * 0.32);
      stroke(withAlpha(p.color, alphaVal));
      strokeWeight(1.0);
      line(-r, 0, r, 0);
      line(0, -r, 0, r);
    }
    pop();
  }
}

function updateAndDrawNeonSchool(micBoost) {
  let stormMul = snowStormTimer > 0 ? 1.45 : 1;
  schoolCenter.x += schoolCenter.vx * (1 + micBoost * 0.45) * stormMul;
  schoolCenter.y += schoolCenter.vy + sin(frameCount * 0.02) * 0.25;

  if (schoolCenter.x < width * 0.14 || schoolCenter.x > width * 0.86) {
    schoolCenter.vx *= -1;
    schoolCenter.x = constrain(schoolCenter.x, width * 0.14, width * 0.86);
  }
  if (schoolCenter.y < height * 0.12 || schoolCenter.y > height * 0.56) {
    schoolCenter.vy *= -1;
    schoolCenter.y = constrain(schoolCenter.y, height * 0.12, height * 0.56);
  }
}

function drawNeonSchool(micBoost) {
  let dir = schoolCenter.vx >= 0 ? 1 : -1;
  let lightFactor = 0.22 + stageLight * 0.88;
  for (let f of neonSchool) {
    let fx = schoolCenter.x + f.ox + sin(frameCount * 0.04 + f.phase) * 14;
    let fy = schoolCenter.y + f.oy + cos(frameCount * 0.035 + f.phase) * 9;
    let blink =
      (0.65 +
        sin(frameCount * 0.08 + f.phase) * 0.35 +
        hatPulse * 0.22 +
        micBoost * 0.15) *
      lightFactor;

    push();
    translate(fx, fy);
    scale(dir, 1);
    noStroke();

    drawGlowSprite(0, 0, f.len * 2.2, f.glowCol, 0.18 * blink);

    fill(255, 92, 110, 200 * blink);
    ellipse(f.len * 0.24, 0, f.len * 0.52, f.len * 0.36);
    fill(withAlpha(f.glowCol, 220 * blink));
    ellipse(-f.len * 0.14, 0, f.len * 0.65, f.len * 0.32);

    fill(235, 248, 255, 170 * blink);
    triangle(
      -f.len * 0.42,
      0,
      -f.len * 0.72,
      -f.len * 0.24,
      -f.len * 0.66,
      f.len * 0.22,
    );
    pop();
  }
}

function drawGiftRocks() {
  let lightFactor = 0.35 + stageLight * 0.75;
  for (let g of giftRocks) {
    let pulse = (0.78 + kickPulse * 0.24 + snarePulse * 0.16) * lightFactor;
    let jumpY = -rockBounce * 6.5;
    push();
    translate(g.x, g.y + jumpY);

    fill(74, 96, 114, 248);
    stroke(155, 185, 205, 195 * lightFactor);
    strokeWeight(1.4);
    rect(-g.w * 0.5, -g.h, g.w, g.h, 8);

    noStroke();
    fill(175, 198, 212, 85 * lightFactor);
    rect(-g.w * 0.44, -g.h + 2, g.w * 0.88, 5, 4);

    let ribbonCol = g.style === "gold" ? "#F7D794" : "#2ECC71";
    drawGlowSprite(
      0,
      -g.h * 0.5,
      max(g.w, g.h) * 1.45,
      ribbonCol,
      0.28 * pulse,
    );

    fill(withAlpha(ribbonCol, 235));
    rect(-g.w * 0.08, -g.h, g.w * 0.16, g.h, 2);
    rect(-g.w * 0.5, -g.h * 0.55, g.w, g.h * 0.14, 2);

    noFill();
    stroke(withAlpha(ribbonCol, 245));
    strokeWeight(2);
    ellipse(-6, -g.h - 4, 11, 7);
    ellipse(6, -g.h - 4, 11, 7);
    pop();
  }
}

function drawLightRaysLayer(micBoost, targetDepth) {
  const sprite = getLightBeamSprite();
  let lightScale = 0.08 + stageLight * 1.05;
  push();
  imageMode(CORNER);
  noStroke();

  for (let ray of lightRays) {
    if (ray.depth !== targetDepth) continue;

    let sweep = sin(frameCount * ray.speed + ray.phase) * ray.sweepAmp;
    let drumSweep =
      sin(groovePhase * 0.5 + ray.phase) * (snarePulse * 14 + kickPulse * 8);
    let topX = ray.topX + sweep + drumSweep;
    let tiltShift = ray.tilt * height * 0.65;

    let depthAlphaScale =
      targetDepth === "far" ? 0.65 : targetDepth === "mid" ? 1.0 : 0.48;
    let drumBoost =
      targetDepth === "far"
        ? kickPulse * 0.035
        : targetDepth === "mid"
          ? snarePulse * 0.055 + kickPulse * 0.03
          : hatPulse * 0.045;
    let alphaNorm =
      constrain(
        (ray.baseAlpha + drumBoost + micBoost * 0.025) * lightScale,
        0.004,
        0.24,
      ) * depthAlphaScale;

    let beamW = ray.topWidth * (1 + kickPulse * 0.08);
    let beamH = height * ray.lengthRatio;

    push();
    translate(topX, -24);
    let angle =
      atan2(tiltShift, beamH) +
      sin(frameCount * ray.speed * 0.7 + ray.phase) * 0.035;
    rotate(-angle);

    let c = color(ray.color);
    c.setAlpha(255 * alphaNorm);
    tint(c);
    image(sprite, -beamW * 0.5, 0, beamW, beamH);
    noTint();
    pop();
  }
  pop();
}

function drawAmbientField(micBoost) {
  push();
  noStroke();

  let topCol = lerpColor(color(3, 7, 13), color(14, 36, 59), stageLight);
  let midCol = lerpColor(color(2, 5, 10), color(8, 20, 36), stageLight);
  let botCol = lerpColor(color(1, 3, 6), color(4, 9, 17), stageLight);

  if (
    drawingContext &&
    typeof drawingContext.createLinearGradient === "function"
  ) {
    let grad = drawingContext.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(
      0,
      `rgb(${red(topCol)}, ${green(topCol)}, ${blue(topCol)})`,
    );
    grad.addColorStop(
      0.45,
      `rgb(${red(midCol)}, ${green(midCol)}, ${blue(midCol)})`,
    );
    grad.addColorStop(
      0.85,
      `rgb(${red(botCol)}, ${green(botCol)}, ${blue(botCol)})`,
    );
    grad.addColorStop(
      1,
      `rgb(${red(botCol) * 0.7}, ${green(botCol) * 0.7}, ${blue(botCol) * 0.7})`,
    );
    drawingContext.fillStyle = grad;
    rect(0, 0, width, height);
  } else {
    background(topCol);
  }

  drawLightRaysLayer(micBoost, "far");
  drawLightRaysLayer(micBoost, "mid");

  drawGlowSprite(
    width * 0.5,
    10,
    width * 0.92,
    "#74B9FF",
    (0.015 + kickPulse * 0.05) * (0.2 + stageLight * 1.1),
  );
  drawGlowSprite(
    width * 0.5,
    24,
    width * 0.55,
    "#F7D794",
    (0.012 + snarePulse * 0.05) * (0.2 + stageLight * 1.1),
  );

  setSoftBlur(14);
  for (let b of bokehOrbs) {
    let bx = b.x + sin(frameCount * b.speed + b.phase) * 18;
    let by = b.y + cos(frameCount * b.speed * 0.8 + b.phase) * 12;
    let twinkle = 0.55 + sin(frameCount * 0.022 + b.phase) * 0.3;
    let a = (b.alpha * twinkle + snarePulse * 3.5) * (0.15 + stageLight * 1.05);
    fill(withAlpha(b.color, a));
    circle(bx, by, b.size * 0.82);
  }
  setSoftBlur(0);

  drawGlowSprite(
    width * 0.5,
    height - 12,
    width * 0.72,
    "#2ECC71",
    (0.03 + kickPulse * 0.12) * (0.25 + stageLight * 1.05),
  );

  fill(5, 10, 17);
  beginShape();
  vertex(0, height);
  let steps = Math.max(12, floor(width / 80));
  for (let i = 0; i <= steps; i++) {
    let x = (width / steps) * i;
    let ridge = sin(i * 1.1) * 10 + cos(i * 2.3) * 6;
    vertex(x, height - 22 + ridge);
  }
  vertex(width, height);
  endShape(CLOSE);
  pop();
}

// 樹頂海星
function drawStarfishArm(
  len,
  baseHalfW,
  thickness,
  colBase,
  colLight,
  colShadow,
  pulse,
) {
  const segs = 14;
  let leftEdge = [];
  let rightEdge = [];
  let ridgePts = [];

  for (let i = 0; i <= segs; i++) {
    let t = i / segs;
    let curveBend = sin(t * PI) * 1.6 * sin(frameCount * 0.04 + len);
    let y = -t * len;

    let widthProfile =
      t < 0.78
        ? lerp(baseHalfW * 1.05, baseHalfW * 0.54, pow(t / 0.78, 0.82))
        : baseHalfW * 0.54 * sqrt(max(0, 1 - pow((t - 0.78) / 0.22, 2)));

    let bulge = 1 + 0.06 * sin(t * PI * 2.0);
    let w = max(0.4, widthProfile * bulge);

    leftEdge.push({ x: -w + curveBend * 0.25, y });
    rightEdge.push({ x: w + curveBend * 0.25, y });
    ridgePts.push({ x: curveBend * 0.25, y, t });
  }

  noStroke();
  fill(withAlpha(colShadow, 215));
  beginShape();
  for (let p of leftEdge) vertex(p.x, p.y + thickness * 0.52);
  for (let i = rightEdge.length - 1; i >= 0; i--) {
    let p = rightEdge[i];
    vertex(p.x, p.y + thickness * 0.52);
  }
  endShape(CLOSE);

  let ctx = drawingContext;
  if (ctx && typeof ctx.createLinearGradient === "function") {
    let grad = ctx.createLinearGradient(-baseHalfW, 0, baseHalfW, -len);
    let c0 = color(colShadow);
    let c1 = color(colBase);
    let c2 = color(colLight);
    grad.addColorStop(0.0, `rgba(${red(c0)}, ${green(c0)}, ${blue(c0)}, 0.96)`);
    grad.addColorStop(
      0.55,
      `rgba(${red(c1)}, ${green(c1)}, ${blue(c1)}, 0.98)`,
    );
    grad.addColorStop(1.0, `rgba(${red(c2)}, ${green(c2)}, ${blue(c2)}, 1.0)`);
    ctx.fillStyle = grad;
  } else {
    fill(withAlpha(colBase, 250));
  }

  beginShape();
  for (let p of leftEdge) vertex(p.x, p.y);
  for (let i = rightEdge.length - 1; i >= 0; i--) {
    let p = rightEdge[i];
    vertex(p.x, p.y);
  }
  endShape(CLOSE);

  noFill();
  strokeCap(ROUND);
  stroke(withAlpha(colLight, 185 + pulse * 45));
  strokeWeight(max(1.2, baseHalfW * 0.24));
  beginShape();
  for (let p of ridgePts) {
    if (p.t > 0.08 && p.t < 0.92) vertex(p.x, p.y);
  }
  endShape();

  noStroke();
  for (let i = 2; i < segs - 1; i += 3) {
    let p = ridgePts[i];
    let r = (1 - p.t * 0.45) * 2.1;
    fill(255, 252, 236, 130 + pulse * 60);
    circle(p.x, p.y, r);
  }
}

function drawTreeTopStarfish(x, y, baseSize, isMilestone, micBoost) {
  let breath = 1 + sin(frameCount * 0.048 + groovePhase * 0.14) * 0.065;
  let bobY =
    sin(frameCount * 0.034 + groovePhase * 0.1) * (4.5 + micBoost * 2.5);
  let tiltRot = sin(frameCount * 0.022) * 0.12 + kickPulse * 0.05;
  let glowStrength = clampGlow(
    (0.15 + kickPulse * 0.48 + snarePulse * 0.24 + (isMilestone ? 0.35 : 0)) *
      (0.25 + stageLight * 0.9),
  );

  let s =
    baseSize * breath * (isMilestone ? 1.14 : 1.0) * (1 + kickPulse * 0.09);

  let colShadow = lerpColor(color("#E07A5F"), color("#C94A4A"), 0.35);
  let colBase = lerpColor(
    color("#FF9F68"),
    color("#F7D794"),
    0.42 + kickPulse * 0.22,
  );
  let colLight = color("#FFF7E0");
  let auraCol = isMilestone ? "#FFEAA7" : "#F7D794";

  push();
  translate(x, y + bobY);

  drawGlowSprite(
    0,
    0,
    s * 5.8,
    auraCol,
    (0.08 + glowStrength * 0.22) * (0.2 + stageLight),
  );
  drawGlowSprite(
    0,
    0,
    s * 4.1,
    "#74B9FF",
    (0.04 + snarePulse * 0.09) * (0.2 + stageLight),
  );
  drawGlowSprite(
    0,
    0,
    s * 2.25,
    "#FFFDF2",
    (0.14 + glowStrength * 0.35) * (0.25 + stageLight),
  );

  push();
  rotate(tiltRot);
  let armLen = s * 1.05;
  let armHalfW = s * 0.34;
  let thickness = s * 0.24;

  for (let i = 0; i < 5; i++) {
    push();
    rotate((TWO_PI / 5) * i);
    drawStarfishArm(
      armLen,
      armHalfW,
      thickness,
      colBase,
      colLight,
      colShadow,
      glowStrength,
    );
    pop();
  }

  noStroke();
  fill(withAlpha(colBase, 250));
  circle(0, 0, s * 0.64);
  drawGlowSprite(
    0,
    0,
    s * 0.95,
    "#FFFDF5",
    (0.22 + glowStrength * 0.35) * (0.25 + stageLight),
  );
  fill(255, 253, 244, 235);
  circle(-s * 0.08, -s * 0.08, s * 0.28);
  pop();

  pop();
}

function clampGlow(v) {
  return Math.max(0, Math.min(1, v));
}

function drawUnderwaterChristmasTree(micBoost) {
  let tx = width * 0.5;
  let baseY = height - 26;
  let treeH = min(height * 0.92, 652);
  let maxW = treeH * 0.46;
  let sway = sin(frameCount * 0.015 + groovePhase * 0.12) * (6 + micBoost * 10);
  let lightFactor = 0.24 + stageLight * 0.88;

  push();

  drawGlowSprite(
    tx,
    baseY - treeH * 0.45,
    max(maxW, treeH) * 0.95,
    "#2ECC71",
    (0.06 + kickPulse * 0.16) * lightFactor,
  );

  let turns = 9.5;
  let totalPts = 196;
  let greenPts = [];
  let goldPts = [];
  treeAnchors = [];

  for (let i = 0; i <= totalPts; i++) {
    let t = i / totalPts;
    let y = baseY - t * treeH;
    let radius = (1 - t) * (maxW * 0.52);
    let angle = t * turns * TWO_PI + frameCount * 0.008;
    let drift = sway * Math.pow(t, 1.3);

    let gx = tx + cos(angle) * radius + drift;
    let gDepth = sin(angle);
    let gRipple =
      sin(frameCount * 0.032 - t * 6.5 + i * 0.25) * (2.2 * (1 - t * 0.5));
    let gWidth =
      map(gDepth, -1, 1, 5, 15) * (1 - t * 0.55) * (0.86 + kickPulse * 0.22);
    let pt = { x: gx + gRipple, y, depth: gDepth, w: gWidth, t, i };
    greenPts.push(pt);
    treeAnchors.push(pt);

    let angleGold = angle + PI;
    let yx = tx + cos(angleGold) * (radius * 0.95) + drift;
    let yDepth = sin(angleGold);
    let yRipple =
      cos(frameCount * 0.028 - t * 5.8 + i * 0.2) * (1.8 * (1 - t * 0.5));
    let yWidth =
      map(yDepth, -1, 1, 3, 9.5) * (1 - t * 0.6) * (0.86 + kickPulse * 0.18);
    goldPts.push({ x: yx + yRipple, y, depth: yDepth, w: yWidth, t, i });
  }

  drawKelpSpiralRibbon(goldPts, "#D4A359", "#FFF3C4", 155 * lightFactor);
  drawKelpSpiralRibbon(greenPts, "#1F7A63", "#8AF3C4", 215 * lightFactor);

  noFill();
  strokeCap(ROUND);
  for (let p of greenPts) {
    if (p.i % 14 === 0 && p.t > 0.06 && p.t < 0.94 && p.depth > -0.1) {
      let orbPalette = ["#FF4757", "#FFEAA7", "#F7D794", "#74B9FF"];
      let orbCol = orbPalette[(p.i / 14) % orbPalette.length];
      let wave = sin(frameCount * 0.08 - p.t * 8 + p.i * 0.4) * 0.16;
      let pulse =
        (0.78 + wave + hatPulse * 0.32 + snarePulse * 0.24) * lightFactor;

      if (p.i % 28 === 0 && p.t < 0.8) {
        let dropLen = (14 + (p.i % 3) * 8) * (1 - p.t * 0.4);
        stroke(withAlpha("#FFEAA7", 75 * pulse));
        strokeWeight(1);
        line(p.x, p.y, p.x + sway * 0.15, p.y + dropLen);
      }

      drawGlowSprite(p.x, p.y, 24 * pulse, orbCol, 0.45 * pulse);

      noStroke();
      fill(withAlpha(orbCol, 235));
      circle(p.x, p.y, 5.2 * pulse);
      fill(255, 252, 235, 210 * lightFactor);
      circle(p.x - 1.1, p.y - 1.1, 1.8);
      noFill();
    }
  }

  drawTreePearls();

  let starX = tx + sway;
  let starY = baseY - treeH - 22;
  let isMilestone = milestoneGlowTimer > 0;
  drawTreeTopStarfish(starX, starY, 21, isMilestone, micBoost);
  pop();
}

function drawTreePearls() {
  if (treeAnchors.length === 0) return;
  let lightFactor = 0.22 + stageLight * 0.9;

  for (let pearl of treePearls) {
    let anchorIdx = constrain(pearl.anchorIdx, 0, treeAnchors.length - 1);
    let anchor = treeAnchors[anchorIdx];
    pearl.x = anchor.x;
    pearl.y = anchor.y;

    pearl.pulse = lerp(pearl.pulse, 0, 0.12);
    pearl.glow = lerp(pearl.glow, 0.08, 0.09);

    let drumMix = max(kickPulse * 0.65, snarePulse * 0.8, hatPulse * 0.72);
    let boost = max(pearl.glow, drumMix, musicEnergy * 0.55) * lightFactor;
    let r = pearl.size * (1 + pearl.pulse * 0.34 + kickPulse * 0.11);
    let breathe = sin(frameCount * 0.05 + pearl.phase) * 0.65;

    push();
    translate(pearl.x, pearl.y + breathe);
    noStroke();

    drawGlowSprite(
      0,
      0,
      r * (3.0 + boost * 1.15),
      pearl.color,
      (0.14 + boost * 0.45) * lightFactor,
    );

    let brightCol = lerpColor(
      color(pearl.color),
      color(255, 252, 242),
      min(0.65, boost * 0.55),
    );
    fill(withAlpha(brightCol, 250));
    circle(0, 0, r);

    fill(255, 255, 252, (120 + boost * 90) * lightFactor);
    circle(-r * 0.24, -r * 0.24, r * 0.38);
    pop();
  }
}

function drawKelpSpiralRibbon(pts, baseHex, veinHex, maxAlpha) {
  if (pts.length < 2) return;

  push();
  noStroke();

  for (let i = 0; i < pts.length - 1; i++) {
    let a = pts[i];
    let b = pts[i + 1];
    let depthAvg = (a.depth + b.depth) * 0.5;
    let alpha = map(depthAvg, -1, 1, maxAlpha * 0.32, maxAlpha);
    let col = lerpColor(
      color(baseHex),
      color(veinHex),
      map(depthAvg, -1, 1, 0.05, 0.38) + kickPulse * 0.1,
    );

    let dx = b.x - a.x;
    let dy = b.y - a.y;
    let len = Math.hypot(dx, dy) || 1;
    let nx = -dy / len;
    let ny = dx / len;

    let taperA = sin(PI * (0.12 + 0.88 * (1 - a.t * 0.65)));
    let taperB = sin(PI * (0.12 + 0.88 * (1 - b.t * 0.65)));
    let wA = a.w * 0.5 * taperA;
    let wB = b.w * 0.5 * taperB;

    fill(withAlpha(col, alpha));
    beginShape();
    vertex(a.x + nx * wA, a.y + ny * wA);
    vertex(b.x + nx * wB, b.y + ny * wB);
    vertex(b.x - nx * wB, b.y - ny * wB);
    vertex(a.x - nx * wA, a.y - ny * wA);
    endShape(CLOSE);
  }

  noFill();
  strokeCap(ROUND);
  for (let i = 0; i < pts.length - 1; i += 2) {
    let a = pts[i];
    let b = pts[i + 1];
    let depthAvg = (a.depth + b.depth) * 0.5;
    if (depthAvg > 0.05) {
      stroke(withAlpha(veinHex, map(depthAvg, 0.05, 1, 35, 115)));
      strokeWeight(1.0);
      line(a.x, a.y, b.x, b.y);
    }
  }
  pop();
}

function getCandyCaneHeadPos(eel, micBoost) {
  let stretch = eel.height * (0.94 + kickPulse * 0.06 + micBoost * 0.08);
  let sway =
    sin(frameCount * 0.032 + eel.phase) * (5 + micBoost * 8 + snarePulse * 3.5);
  let dir = eel.hookDir;
  let hookR = eel.thickness * 1.9;
  let tipX = eel.x + sway + dir * (hookR * 2);
  let tipY = eel.y - stretch + hookR * 0.4;
  return { x: tipX, y: tipY, dir: dir };
}

function enqueueDrumWord(micBoost = 0) {
  if (gardenEels.length === 0) return;
  if (frameCount - lastDrumWordFrame < DRUM_WORD_COOLDOWN) return;
  lastDrumWordFrame = frameCount;

  let eel = gardenEels[floor(random(gardenEels.length))];
  let col = eel.palette[0];
  let word = SPEECH_WORDS[floor(random(SPEECH_WORDS.length))];
  let noteGlyph = MUSIC_NOTES[floor(random(MUSIC_NOTES.length))];
  let noteCol = neonPalette[floor(random(neonPalette.length))];

  eelEmitToggle = !eelEmitToggle;
  if (eelEmitToggle) {
    for (let i = 0; i < word.length; i++) {
      speechQueue.push({
        content: word[i],
        kind: "word",
        eel,
        color: col,
        micBoost,
        charIndex: i,
      });
    }
    speechQueue.push({
      content: noteGlyph,
      kind: "note",
      eel,
      color: noteCol,
      micBoost,
      charIndex: 0,
    });
  } else {
    speechQueue.push({
      content: noteGlyph,
      kind: "note",
      eel,
      color: noteCol,
      micBoost,
      charIndex: 0,
    });
    for (let i = 0; i < word.length; i++) {
      speechQueue.push({
        content: word[i],
        kind: "word",
        eel,
        color: col,
        micBoost,
        charIndex: i,
      });
    }
  }
}

function processDrumWordQueue() {
  if (speechQueue.length === 0) return;
  if (frameCount - lastQueueEmitFrame < QUEUE_WORD_INTERVAL) return;

  lastQueueEmitFrame = frameCount;
  let item = speechQueue.shift();
  let head = getCandyCaneHeadPos(item.eel, item.micBoost);
  let isNote = item.kind === "note";

  item.eel.speakTimer = 18;

  floatingWords.push({
    char: item.content,
    kind: item.kind,
    x: head.x + head.dir * (isNote ? -4 : 3),
    y: head.y - (isNote ? 14 : 12),
    vx: head.dir * (isNote ? 0.12 : 0.05),
    vy: isNote ? 1.45 : 1.35,
    size: isNote ? 19 : 14,
    alpha: 252,
    color: item.color,
    wobble: random(TWO_PI),
    charIndex: item.charIndex || 0,
  });
}

function triggerDrumPearls(strength = 0.8) {
  if (treePearls.length === 0) return;
  let pickCount = strength > 0.85 ? 3 : 2;
  for (let i = 0; i < pickCount; i++) {
    let pearl = treePearls[floor(random(treePearls.length))];
    pearl.pulse = min(1.0, pearl.pulse + 0.65 * strength);
    pearl.glow = 1.0;
  }
}

function updateAndDrawFloatingWords() {
  let lightFactor = 0.35 + stageLight * 0.75;
  for (let i = floatingWords.length - 1; i >= 0; i--) {
    let g = floatingWords[i];
    g.y -= g.vy;
    let swayScale = g.kind === "word" ? 0.16 : 0.75;
    g.x += g.vx + sin(frameCount * 0.055 + g.wobble) * swayScale;
    g.vx *= 0.94;
    g.alpha -= g.kind === "word" ? 1.65 : 2.0;

    if (g.alpha <= 0 || g.y < -25) {
      floatingWords.splice(i, 1);
      continue;
    }

    push();
    translate(g.x, g.y);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(g.size);
    textStyle(g.kind === "note" ? NORMAL : BOLD);
    fill(withAlpha(g.color, g.alpha * lightFactor));
    text(g.char, 0, 0);
    pop();
  }
}

function kickDetected() {
  kickPulse = Math.min(1.0, kickPulse + 0.68);
  groovePhase += 0.65;
  rockBounce = Math.max(rockBounce, 0.95);
  rockVel = Math.max(rockVel, 0.08);
  triggerDrumPearls(0.95);
  enqueueDrumWord(0.25);
}

function snareDetected() {
  snarePulse = Math.min(1.0, snarePulse + 0.72);
  hatPulse = Math.min(1.0, hatPulse + 0.35);
  groovePhase += 0.45;
  rockBounce = Math.max(rockBounce, 0.42);
  rockVel += 0.05;
  triggerDrumPearls(0.75);
  enqueueDrumWord(0.15);
}

function triggerPianoPearls(note, velocity = 0.8) {
  if (treePearls.length === 0) return;
  let idx =
    ((note % treePearls.length) + treePearls.length) % treePearls.length;
  let target = treePearls[idx];
  let strength = constrain(velocity || 0.8, 0.35, 1.25);

  target.pulse = min(1.0, target.pulse + 0.65 * strength);
  target.glow = min(1.0, target.glow + 0.78 * strength);
  target.color = neonPalette[note % neonPalette.length];
}

function enforceStageCreatureLimit() {
  let maxSpawnedAllowed = max(0, MAX_STAGE_CREATURES - baseCritters.length);
  let activeCount = 0;
  for (let cr of spawnedCreatures) {
    if (!cr.fading) activeCount++;
  }
  let overflow = activeCount - maxSpawnedAllowed;
  if (overflow > 0) {
    for (let cr of spawnedCreatures) {
      if (!cr.fading) {
        cr.fading = true;
        overflow--;
        if (overflow <= 0) break;
      }
    }
  }
}

function checkMilestoneGlow() {
  if (
    spawnedTotalCount > 0 &&
    spawnedTotalCount % SNOW_STORM_MILESTONE_STEP === 0 &&
    spawnedTotalCount !== lastMilestoneCount
  ) {
    lastMilestoneCount = spawnedTotalCount;
    milestoneGlowTimer = 180;
    milestoneLabel = `${spawnedTotalCount} 隻`;
    triggerSnowStorm(true);
  }
}

function spawnCreatureFromMusic(note, velocity = 0.8) {
  spawnedTotalCount++;
  checkMilestoneGlow();
  let hasSantaHat = spawnedTotalCount % 5 === 0;
  let typeIdx = (((note - 60) % 7) + 7) % 7;
  let cType = CREATURE_TYPES[typeIdx];
  let randomCol = neonPalette[floor(random(neonPalette.length))];
  let sizeScale = map(velocity || 0.8, 0, 1, 0.85, 1.25, true);

  spawnedCreatures.push({
    type: cType,
    color: randomCol,
    x: random(width * 0.08, width * 0.92),
    y: random(height * 0.12, height * 0.82),
    vx: random(-1.1, 1.1) || 0.7,
    vy: random(-0.9, 0.9),
    size: 24 * sizeScale,
    phase: random(TWO_PI),
    alpha: 255,
    fading: false,
    hasSantaHat,
  });

  enforceStageCreatureLimit();
}

function notePressed(note, velocity) {
  triggerPianoPearls(note, velocity);

  if (note <= RIPPLE_MAX_NOTE) {
    let rx = map(note % 12, 0, 11, width * 0.08, width * 0.92);
    let ry = random(height * 0.12, height * 0.85);
    addRipple(rx, ry, neonPalette[note % neonPalette.length], 1.0);
    return;
  }

  spawnCreatureFromMusic(note, velocity);
}

function addRipple(x, y, col, strength = 1) {
  ripples.push({
    x,
    y,
    r: 16,
    maxR: random(110, 195) * strength,
    alpha: 92,
    color: col,
  });
}

function updateAndDrawRipples() {
  let lightFactor = 0.25 + stageLight * 0.85;
  for (let i = ripples.length - 1; i >= 0; i--) {
    let rp = ripples[i];
    rp.r += 2.2;
    rp.alpha -= 1.65;

    drawGlowSprite(
      rp.x,
      rp.y,
      rp.r * 2.3,
      rp.color,
      (rp.alpha / 255) * 0.65 * lightFactor,
    );

    if (rp.alpha <= 0 || rp.r > rp.maxR) ripples.splice(i, 1);
  }
}

function getSnowAnchorForCreature(kind, x, y, vx, sc) {
  let dir = vx >= 0 ? 1 : -1;
  if (kind === "fish")
    return {
      sx: x + dir * 16 * sc,
      sy: y - 2 * sc,
      vxDrift: dir * 0.5 * sc,
      vyDown: random(0.45, 1.1),
    };
  if (kind === "angler")
    return {
      sx: x + dir * 15 * sc,
      sy: y + 1 * sc,
      vxDrift: dir * 0.45 * sc,
      vyDown: random(0.45, 1.1),
    };
  if (kind === "shrimp")
    return {
      sx: x + dir * 14 * sc,
      sy: y - 2 * sc,
      vxDrift: dir * 0.45 * sc,
      vyDown: random(0.45, 1.05),
    };
  if (kind === "seahorse")
    return {
      sx: x + dir * 9 * sc,
      sy: y - 12 * sc,
      vxDrift: dir * 0.4 * sc,
      vyDown: random(0.5, 1.15),
    };
  if (kind === "turtle")
    return {
      sx: x + dir * 18 * sc,
      sy: y - 1 * sc,
      vxDrift: dir * 0.5 * sc,
      vyDown: random(0.45, 1.1),
    };

  let ang = random(TWO_PI),
    rad = random(8, 16) * sc;
  return {
    sx: x + cos(ang) * rad,
    sy: y + sin(ang) * rad,
    vxDrift: cos(ang) * 0.25,
    vyDown: random(0.4, 1.0),
  };
}

function spawnSnowFromCreatures(micBoost) {
  let chance = 0.22 + micBoost * 0.42;
  if (random() >= chance) return;

  let candidates = [];
  for (let m of baseCritters)
    candidates.push({
      kind: m.kind,
      x: m.x,
      y: m.y,
      vx: m.vx,
      sc: m.scale || 1,
    });
  for (let cr of spawnedCreatures) {
    if (cr.alpha > 40)
      candidates.push({
        kind: cr.type,
        x: cr.x,
        y: cr.y,
        vx: cr.vx,
        sc: (cr.size || 24) / 24,
      });
  }
  if (candidates.length === 0) return;

  let chosen = candidates[floor(random(candidates.length))];
  let anchor = getSnowAnchorForCreature(
    chosen.kind,
    chosen.x,
    chosen.y,
    chosen.vx,
    chosen.sc,
  );

  snowflakes.push({
    x: anchor.sx,
    y: anchor.sy,
    size: random(2.4, 5.2) * (1 + micBoost * 0.25),
    speed: anchor.vyDown * (1 + micBoost * 0.25),
    drift: 0.45 + abs(anchor.vxDrift),
    rot: random(TWO_PI),
    rotSpeed: random(-0.03, 0.03),
    phase: random(TWO_PI),
    baseAlpha: random(135, 215),
    isStar: true,
    color: random() < 0.5 ? "#FFEAA7" : "#E8F8F5",
    fromCreature: true,
  });

  if (snowflakes.length > 220) snowflakes.shift();
}

function updateAndDrawSnowflakes(micBoost) {
  let stormRatio =
    snowStormTimer > 0 ? snowStormTimer / SNOW_STORM_DURATION : 0;
  let cx = width * 0.5,
    cy = height * 0.46;
  let lightFactor = 0.28 + stageLight * 0.82;

  for (let i = snowflakes.length - 1; i >= 0; i--) {
    let s = snowflakes[i];
    let speedMul = 1 + micBoost * 0.35 + stormRatio * 2.6;
    s.y += s.speed * speedMul;
    s.x += sin(frameCount * 0.022 + s.phase) * s.drift * (1 + stormRatio * 2.2);

    if (!s.fromCreature && stormRatio > 0) {
      let dx = s.x - cx,
        dy = s.y - cy,
        dist = Math.hypot(dx, dy) || 1;
      let swirl = stormRatio * 4.4;
      s.x += (-dy / dist) * swirl;
      s.y += (dx / dist) * swirl * 0.45;
    }

    s.rot += s.rotSpeed * (1 + stormRatio * 4.5);

    if (s.y > height + 20 || s.x < -30 || s.x > width + 30) {
      if (s.fromCreature) {
        snowflakes.splice(i, 1);
        continue;
      }
      s.y = -15;
      s.x = random(width);
    }

    let alpha =
      (s.baseAlpha +
        drumGlow * 65 +
        stormRatio * 55 +
        sin(frameCount * 0.05 + s.phase) * 28) *
      lightFactor;
    push();
    translate(s.x, s.y);
    rotate(s.rot);
    if (s.isStar) {
      stroke(withAlpha(s.color, alpha));
      strokeWeight(1.25);
      line(-s.size, 0, s.size, 0);
      line(0, -s.size, 0, s.size);
      let d = s.size * 0.65;
      line(-d, -d, d, d);
      line(-d, d, d, -d);
    } else {
      noStroke();
      fill(withAlpha(s.color, alpha));
      circle(0, 0, s.size * 1.4);
    }
    pop();
  }
}

function initBaseScene() {
  baseCorals = [];
  baseSeaweeds = [];
  gardenEels = [];
  baseCritters = [];
  spawnedCreatures = [];
  ripples = [];
  floatingWords = [];
  speechQueue = [];
  lightRays = [];
  bokehOrbs = [];
  ambientParticles = [];
  snowflakes = [];
  treePearls = [];
  treeAnchors = [];
  giftRocks = [];
  neonSchool = [];
  spawnedTotalCount = 0;
  lastMilestoneCount = 0;
  milestoneGlowTimer = 0;
  milestoneLabel = "";
  snowStormTimer = 0;
  rockBounce = 0;
  rockVel = 0;
  eelEmitToggle = false;
  stageLight = STAGE_LIGHT_FLOOR;
  stageLightTarget = STAGE_LIGHT_FLOOR;
  drumGlow = STAGE_LIGHT_FLOOR;

  const farPalette = ["#74B9FF", "#55EFC4", "#82CCDD"];
  const midPalette = ["#F7D794", "#74B9FF", "#55EFC4", "#FF85A1"];
  const nearPalette = ["#FFEAA7", "#A6E3E9", "#F8EFBA"];

  let farCount = 3;
  for (let i = 0; i < farCount; i++) {
    let topX =
      lerp(width * 0.16, width * 0.84, (i + 0.5) / farCount) + random(-24, 24);
    lightRays.push({
      depth: "far",
      topX,
      topWidth: random(210, 320),
      lengthRatio: random(0.96, 1.12),
      tilt: random(-0.08, 0.08),
      sweepAmp: random(16, 28),
      baseAlpha: random(0.055, 0.085),
      speed: random(0.004, 0.007),
      phase: random(TWO_PI),
      color: farPalette[i % farPalette.length],
    });
  }

  let midCount = Math.max(4, Math.min(6, floor(width / 260)));
  for (let i = 0; i < midCount; i++) {
    let topX =
      lerp(width * 0.1, width * 0.9, (i + 0.5) / midCount) + random(-32, 32);
    lightRays.push({
      depth: "mid",
      topX,
      topWidth: random(120, 210),
      lengthRatio: random(0.76, 0.98),
      tilt: random(-0.22, 0.22),
      sweepAmp: random(28, 48),
      baseAlpha: random(0.06, 0.105),
      speed: random(0.008, 0.014),
      phase: random(TWO_PI),
      color: midPalette[i % midPalette.length],
    });
  }

  let nearCount = 2;
  for (let i = 0; i < nearCount; i++) {
    let topX = i === 0 ? width * 0.26 : width * 0.74;
    lightRays.push({
      depth: "near",
      topX: topX + random(-25, 25),
      topWidth: random(75, 125),
      lengthRatio: random(0.62, 0.78),
      tilt: i === 0 ? 0.14 : -0.14,
      sweepAmp: random(22, 36),
      baseAlpha: random(0.04, 0.068),
      speed: random(0.012, 0.018),
      phase: random(TWO_PI),
      color: nearPalette[i % nearPalette.length],
    });
  }

  let scaleFactor = constrain(width / 1200, 0.65, 1.5);
  let farParticles = Math.round(36 * scaleFactor);
  let midParticles = Math.round(34 * scaleFactor);
  let nearParticles = Math.round(18 * scaleFactor);
  for (let i = 0; i < farParticles; i++)
    ambientParticles.push(createAmbientParticle("far"));
  for (let i = 0; i < midParticles; i++)
    ambientParticles.push(createAmbientParticle("mid"));
  for (let i = 0; i < nearParticles; i++)
    ambientParticles.push(createAmbientParticle("near"));

  let bokehPalette = ["#F7D794", "#FFEAA7", "#74B9FF", "#55EFC4"];
  let bokehCount = Math.max(7, Math.floor(width / 190));
  for (let i = 0; i < bokehCount; i++) {
    bokehOrbs.push({
      x: random(width),
      y: random(height * 0.1, height * 0.78),
      size: random(24, 58),
      color: bokehPalette[i % bokehPalette.length],
      alpha: random(6, 14),
      speed: random(0.004, 0.009),
      phase: random(TWO_PI),
    });
  }

  let snowCount = Math.max(45, floor(width / 22));
  for (let i = 0; i < snowCount; i++) {
    snowflakes.push({
      x: random(width),
      y: random(height),
      size: random(2, 5.5),
      speed: random(0.35, 1.05),
      drift: random(0.3, 0.9),
      rot: random(TWO_PI),
      rotSpeed: random(-0.02, 0.02),
      phase: random(TWO_PI),
      baseAlpha: random(85, 175),
      isStar: random() < 0.35,
      color: random() < 0.45 ? "#FFEAA7" : "#E8F8F5",
      fromCreature: false,
    });
  }

  const coralKinds = ["staghorn", "fan", "anemone"];
  let coralCount = Math.max(12, floor(width / 105));
  for (let i = 0; i < coralCount; i++) {
    let baseX =
      lerp(width * 0.04, width * 0.96, i / Math.max(1, coralCount - 1)) +
      random(-18, 18);
    baseCorals.push({
      x: constrain(baseX, 24, width - 24),
      y: height - 16 + random(-4, 6),
      h: random(55, 125),
      kind: coralKinds[i % coralKinds.length],
      color: coralPalette[i % coralPalette.length],
      phase: random(TWO_PI),
      lean: random(-0.22, 0.22),
      branchSeed: random(100),
    });
  }

  giftRocks = [
    { x: width * 0.14, y: height - 16, w: 44, h: 28, style: "gold" },
    { x: width * 0.25, y: height - 16, w: 40, h: 25, style: "pine" },
    { x: width * 0.75, y: height - 16, w: 42, h: 27, style: "gold" },
    { x: width * 0.86, y: height - 16, w: 46, h: 30, style: "pine" },
  ];

  schoolCenter = { x: width * 0.26, y: height * 0.26, vx: 0.7, vy: 0.1 };
  let schoolPalette = ["#55EFC4", "#74B9FF", "#FFEAA7"];
  for (let i = 0; i < 18; i++) {
    neonSchool.push({
      ox: random(-78, 78),
      oy: random(-34, 34),
      len: random(9, 14),
      glowCol: schoolPalette[i % schoolPalette.length],
      phase: random(TWO_PI),
    });
  }

  let weedCount = Math.max(10, floor(width / 124));
  for (let i = 0; i < weedCount; i++) {
    let layer = i % 3 === 0 ? "front" : "back";
    baseSeaweeds.push({
      x: random(width * 0.04, width * 0.96),
      y: height - 14 + random(-4, 5),
      height: layer === "front" ? random(95, 185) : random(70, 145),
      ribbonWidth: layer === "front" ? random(12, 20) : random(8, 14),
      waveAmp: random(10, 20),
      layer,
      color: seaweedPalette[i % seaweedPalette.length],
      phase: random(TWO_PI),
      notchSeed: random(50),
    });
  }

  let eelCount = Math.max(7, floor(width / 170));
  for (let i = 0; i < eelCount; i++) {
    let ex =
      lerp(width * 0.08, width * 0.92, i / Math.max(1, eelCount - 1)) +
      random(-18, 18);
    gardenEels.push({
      x: constrain(ex, 35, width - 35),
      y: height - 15 + random(-3, 4),
      height: random(58, 98),
      thickness: random(7, 9),
      hookDir: i % 2 === 0 ? 1 : -1,
      palette: eelBrightPalettes[i % eelBrightPalettes.length],
      phase: random(TWO_PI),
      speakTimer: 0,
    });
  }

  const kinds = ["fish", "fish", "seahorse", "shrimp"];
  let critterCount = Math.min(8, Math.max(5, floor(width / 220)));
  for (let i = 0; i < critterCount; i++) {
    let k = kinds[i % kinds.length];
    let glowHex =
      k === "fish" ? "#74B9FF" : k === "seahorse" ? "#FF7675" : "#F7D794";
    baseCritters.push({
      kind: k,
      glowColor: glowHex,
      x: random(width * 0.08, width * 0.92),
      y: random(height * 0.14, height * 0.78),
      vx: random(-1.2, 1.2) || 0.8,
      vy: random(-0.6, 0.6),
      scale: random(0.95, 1.2),
      phase: random(TWO_PI),
    });
  }

  let pearlColors = [
    "#FFF8E7",
    "#FFEAA7",
    "#F7D794",
    "#FF85A1",
    "#74B9FF",
    "#55EFC4",
    "#FF6B81",
    "#F8EFBA",
    "#A29BFE",
    "#FFEAA7",
  ];
  let totalPts = 196;
  for (let i = 0; i < 10; i++) {
    let startIdx = floor((i / 10) * (totalPts - 28)) + 12;
    let anchorIdx = constrain(
      startIdx + floor(random(-5, 7)),
      10,
      totalPts - 5,
    );
    treePearls.push({
      anchorIdx,
      x: width * 0.5,
      y: height - 120,
      size: random(8.5, 12.5),
      pulse: 0,
      color: pearlColors[i % pearlColors.length],
      glow: 0.08,
      phase: random(TWO_PI),
    });
  }
}

function drawSeaweed(sw, micBoost) {
  let isFront = sw.layer === "front";
  let lightFactor = 0.25 + stageLight * 0.85;
  let baseCol = color(sw.color);
  let col = lerpColor(baseCol, color(210, 245, 225), kickPulse * 0.16);
  let outlineCol = lerpColor(baseCol, color(4, 10, 16), isFront ? 0.55 : 0.4);
  let veinCol = lerpColor(col, color(255, 240, 200), isFront ? 0.34 : 0.22);

  let steps = 18;
  let amp = sw.waveAmp * (1 + micBoost * 0.65 + kickPulse * 0.14);

  push();
  stroke(withAlpha(outlineCol, (isFront ? 210 : 145) * lightFactor));
  strokeWeight(isFront ? 1.5 : 1.0);
  fill(withAlpha(col, (isFront ? 236 : 196) * lightFactor));

  let leftPts = [];
  let rightPts = [];
  let midPts = [];

  for (let i = 0; i <= steps; i++) {
    let t = i / steps;
    let py = sw.y - t * sw.height;
    let wave =
      sin(frameCount * 0.03 + sw.phase - t * 3.8) * amp * Math.pow(t, 0.72);
    let secondaryWave =
      cos(frameCount * 0.048 + sw.phase * 1.4 - t * 7.2) * (amp * 0.22) * t;
    let cx = sw.x + wave + secondaryWave;

    let taper = sin(PI * (0.14 + 0.86 * (1 - t * 0.78))) * (1 - t * 0.52);
    let notchL = sin(t * 24 + sw.notchSeed + frameCount * 0.02) * 0.18 + 0.92;
    let notchR =
      cos(t * 21 + sw.notchSeed * 1.3 - frameCount * 0.018) * 0.18 + 0.92;
    let halfW = sw.ribbonWidth * 0.5 * taper;

    midPts.push({ x: cx, y: py });
    leftPts.push({ x: cx - halfW * notchL, y: py });
    rightPts.push({ x: cx + halfW * notchR, y: py });
  }

  beginShape();
  for (let p of leftPts) vertex(p.x, p.y);
  let tip = midPts[midPts.length - 1];
  let tipCurl = sin(frameCount * 0.05 + sw.phase) * 5;
  vertex(tip.x + tipCurl * 0.6, tip.y - 10);
  vertex(tip.x + tipCurl, tip.y - 12);
  vertex(tip.x + 2, tip.y - 4);
  for (let i = rightPts.length - 1; i >= 0; i--)
    vertex(rightPts[i].x, rightPts[i].y);
  endShape(CLOSE);

  noFill();
  stroke(withAlpha(veinCol, (isFront ? 145 : 95) * lightFactor));
  strokeWeight(1.1);
  beginShape();
  for (let p of midPts) vertex(p.x, p.y);
  endShape();

  stroke(withAlpha(veinCol, (isFront ? 90 : 55) * lightFactor));
  strokeWeight(0.8);
  for (let i = 3; i < steps - 1; i += 3) {
    let m = midPts[i];
    let l = leftPts[i];
    let r = rightPts[i];
    let dir = i % 6 === 0 ? -1 : 1;
    let target = dir < 0 ? l : r;
    line(m.x, m.y, lerp(m.x, target.x, 0.85), m.y - 5 * dir);
  }
  pop();
}

function drawCandyCaneEel(eel, micBoost) {
  if (eel.speakTimer > 0) eel.speakTimer--;
  let mouthOpen =
    eel.speakTimer > 0 ? sin((eel.speakTimer / 18) * PI) * 2.2 : 0;
  let lightFactor = 0.35 + stageLight * 0.75;

  let stretch = eel.height * (0.94 + kickPulse * 0.06 + micBoost * 0.08);
  let sway =
    sin(frameCount * 0.032 + eel.phase) * (5 + micBoost * 8 + snarePulse * 3.5);
  let colA = lerpColor(color(eel.palette[0]), color(255), drumGlow * 0.14);
  let colB = lerpColor(color(eel.palette[1]), color(255), drumGlow * 0.1);
  let dir = eel.hookDir;
  let hookR = eel.thickness * 1.9;

  let pts = [];
  for (let i = 0; i <= 8; i++) {
    let t = i / 8;
    pts.push({
      x: eel.x + sin(frameCount * 0.038 + eel.phase + t * 2.2) * sway * t,
      y: eel.y - t * stretch,
    });
  }
  let topPt = pts[pts.length - 1];
  let cx = topPt.x + dir * hookR,
    cy = topPt.y;
  for (let i = 1; i <= 6; i++) {
    let a = map(i, 0, 6, dir > 0 ? PI : 0, dir > 0 ? -0.15 : PI + 0.15);
    pts.push({
      x: cx + cos(a) * hookR,
      y: cy - Math.abs(sin(a)) * hookR * 1.05,
    });
  }

  let headPt = pts[pts.length - 1];
  let headX = headPt.x + dir * (eel.thickness * 0.35);
  let headY = headPt.y + mouthOpen * 0.8;

  push();
  noFill();
  strokeCap(ROUND);
  drawGlowSprite(
    cx,
    cy + stretch * 0.45,
    stretch * 0.9,
    colA,
    (0.06 + snarePulse * 0.14) * lightFactor,
  );
  for (let i = 0; i < pts.length - 1; i++) {
    stroke(withAlpha(i % 2 === 0 ? colA : colB, 245 * lightFactor));
    strokeWeight(eel.thickness);
    line(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y);
  }

  noStroke();
  fill(255, 250, 240, 245 * lightFactor);
  circle(headX - dir * 1.5, headY - eel.thickness * 0.55, eel.thickness * 0.72);
  fill(18, 24, 38, 255);
  circle(headX - dir * 0.7, headY - eel.thickness * 0.55, eel.thickness * 0.38);
  fill(255, 255, 255, 235 * lightFactor);
  circle(headX - dir * 0.1, headY - eel.thickness * 0.72, eel.thickness * 0.16);
  pop();
}

function drawCurvedBranch(x0, y0, x1, y1, bend, weight, col, outlineCol) {
  let mx = (x0 + x1) * 0.5 + bend;
  let my = (y0 + y1) * 0.5 - Math.abs(bend) * 0.25;

  stroke(outlineCol);
  strokeWeight(weight + 2.2);
  drawQuadCurve(x0, y0, mx, my, x1, y1, 8);

  stroke(col);
  strokeWeight(weight);
  drawQuadCurve(x0, y0, mx, my, x1, y1, 8);
}

function drawCoral(c, micBoost) {
  let lightFactor = 0.25 + stageLight * 0.85;
  let sway =
    sin(frameCount * 0.024 + c.phase) * (3.2 + micBoost * 8 + kickPulse * 2);
  let baseCol = color(c.color);
  let col = lerpColor(baseCol, color(255, 240, 200), kickPulse * 0.16);
  let tipCol = lerpColor(col, color(255, 246, 220), 0.42);
  let outlineCol = lerpColor(baseCol, color(4, 10, 16), 0.55);
  let tintedCol = lerpColor(color(6, 12, 18), col, lightFactor);
  let tintedTip = lerpColor(color(10, 18, 26), tipCol, lightFactor);

  push();
  translate(c.x, c.y);
  rotate(c.lean + sway * 0.004);
  noFill();
  strokeCap(ROUND);
  strokeJoin(ROUND);

  if (c.kind === "staghorn") {
    let trunkX = sway * 0.45;
    let trunkY = -c.h * 0.48;
    drawCurvedBranch(
      0,
      2,
      trunkX,
      trunkY,
      sway * 0.2,
      8.5,
      tintedCol,
      outlineCol,
    );

    let lx = trunkX - 18 + sway * 0.35;
    let ly = -c.h * 0.76;
    drawCurvedBranch(trunkX, trunkY, lx, ly, -7, 6.2, tintedCol, outlineCol);

    let l1x = lx - 13 + sway * 0.25;
    let l1y = -c.h * 0.94;
    drawCurvedBranch(lx, ly, l1x, l1y, -4, 4.1, tintedCol, outlineCol);
    drawCurvedBranch(
      lx + 4,
      ly + 4,
      lx + 4 + sway * 0.2,
      -c.h * 0.97,
      3,
      3.6,
      tintedCol,
      outlineCol,
    );

    let rx = trunkX + 20 + sway * 0.4;
    let ry = -c.h * 0.79;
    drawCurvedBranch(trunkX, trunkY, rx, ry, 8, 6.4, tintedCol, outlineCol);

    let r1x = rx - 6 + sway * 0.25;
    let r1y = -c.h * 0.98;
    drawCurvedBranch(rx, ry, r1x, r1y, -3, 3.9, tintedCol, outlineCol);
    drawCurvedBranch(
      rx + 2,
      ry + 2,
      rx + 14 + sway * 0.3,
      -c.h * 0.91,
      5,
      4.2,
      tintedCol,
      outlineCol,
    );

    noStroke();
    fill(tintedTip);
    for (let pt of [
      [l1x, l1y],
      [lx + 4 + sway * 0.2, -c.h * 0.97],
      [r1x, r1y],
      [rx + 14 + sway * 0.3, -c.h * 0.91],
    ]) {
      ellipse(pt[0], pt[1], 7.5, 5.5);
    }
  } else if (c.kind === "fan") {
    let ribCount = 9;
    let ribTips = [];
    for (let r = 0; r < ribCount; r++) {
      let t = map(r, 0, ribCount - 1, -1, 1);
      let ang = -HALF_PI + t * 0.76 + sway * 0.01;
      let len =
        c.h *
        (1 - Math.abs(t) * 0.22) *
        (0.92 + 0.08 * sin(c.branchSeed + r * 1.7));
      let tx = cos(ang) * len;
      let ty = sin(ang) * len;
      let ctrlX = cos(ang + 0.14 * t) * len * 0.55 + sway * 0.25;
      let ctrlY = sin(ang + 0.14 * t) * len * 0.55;

      noFill();
      stroke(outlineCol);
      strokeWeight(r === 4 ? 4.4 : 3.2);
      drawQuadCurve(0, 2, ctrlX, ctrlY, tx, ty, 7);

      stroke(lerpColor(tintedCol, tintedTip, Math.abs(t) * 0.35));
      strokeWeight(r === 4 ? 2.6 : 1.8);
      drawQuadCurve(0, 2, ctrlX, ctrlY, tx, ty, 7);

      ribTips.push({ x: tx, y: ty });
    }

    stroke(withAlpha(tintedTip, 195 * lightFactor));
    strokeWeight(1.5);
    for (let ring = 0.45; ring <= 0.85; ring += 0.4) {
      beginShape();
      for (let r = 0; r < ribCount; r++) {
        let t = map(r, 0, ribCount - 1, -1, 1);
        let ang = -HALF_PI + t * 0.76 + sway * 0.01;
        let len = c.h * ring * (1 - Math.abs(t) * 0.18);
        vertex(cos(ang) * len, sin(ang) * len);
      }
      endShape();
    }

    noStroke();
    fill(tintedTip);
    for (let pt of ribTips) circle(pt.x, pt.y, 4.2);
  } else {
    noStroke();
    fill(outlineCol);
    ellipse(0, 0, 40, 17);
    fill(tintedCol);
    ellipse(0, -2, 36, 14);

    let tentCount = 9;
    for (let t = 0; t < tentCount; t++) {
      let u = map(t, 0, tentCount - 1, -1, 1);
      let bx = u * 13;
      let by = -4;
      let tipWave =
        sin(frameCount * 0.045 + c.phase + t * 0.9) * (6 + micBoost * 6);
      let tx = u * (c.h * 0.38) + sway * 0.55 + tipWave;
      let ty =
        -c.h * (0.58 - Math.abs(u) * 0.24) + cos(frameCount * 0.04 + t) * 3;
      let cx = (bx + tx) * 0.5 + tipWave * 0.5;
      let cy = (by + ty) * 0.5 - 6;

      noFill();
      stroke(outlineCol);
      strokeWeight(5.4);
      drawQuadCurve(bx, by, cx, cy, tx, ty, 7);

      stroke(lerpColor(tintedCol, tintedTip, 0.45));
      strokeWeight(3.1);
      drawQuadCurve(bx, by, cx, cy, tx, ty, 7);

      noStroke();
      fill(tintedTip);
      circle(tx, ty, 6.2);
    }
  }
  pop();
}

function updateBaseCritter(m, micBoost) {
  let speedMul = 1 + micBoost * 0.7;
  m.x += m.vx * speedMul;
  m.y += m.vy * speedMul + sin(frameCount * 0.04 + m.phase) * 0.35;
  if (m.x < 30 || m.x > width - 30) {
    m.vx *= -1;
    m.x = constrain(m.x, 30, width - 30);
  }
  if (m.y < 45 || m.y > height - 42) {
    m.vy *= -1;
    m.y = constrain(m.y, 45, height - 42);
  }
}

function drawBaseCritter(m) {
  let lightFactor = 0.3 + stageLight * 0.8;
  push();
  translate(m.x, m.y);
  scale(m.scale || 1);
  let wag = sin(frameCount * 0.14 + m.phase) * 4.5;

  drawGlowSprite(
    0,
    0,
    74 + drumGlow * 28,
    m.glowColor,
    (0.22 + drumGlow * 0.48) * min(1.25, lightFactor * 1.15),
  );

  if (m.kind === "fish") {
    scale(m.vx >= 0 ? 1 : -1, 1);
    noStroke();
    fill(116, 185, 255, 200 * lightFactor);
    triangle(-1, -7, -10, -16, -12, -6);
    triangle(1, 7, -6, 13, -8, 6);
    triangle(-11, 0, -23, -9 + wag * 0.5, -17, 0);
    triangle(-11, 0, -23, 9 + wag * 0.5, -17, 0);
    fill(180, 224, 248, 235 * lightFactor);
    ellipse(1, 0, 27, 15);
    stroke(230, 245, 255, 175 * lightFactor);
    strokeWeight(1.1);
    noFill();
    arc(5, 0, 7, 11, -HALF_PI * 0.8, HALF_PI * 0.8);
    line(-10, 0, 3, 0);
    noStroke();
    fill(15, 25, 45);
    circle(8, -2, 3.4);
    fill(255, 245 * lightFactor);
    circle(8.9, -2.9, 1.3);
  } else if (m.kind === "seahorse") {
    scale(m.vx >= 0 ? 1 : -1, 1);
    drawSmoothSeahorse(
      22,
      color(255, 140, 140, 235),
      color(255, 210, 210, 200),
      color(30, 20, 40),
      wag,
      lightFactor,
    );
  } else {
    scale(m.vx >= 0 ? 1 : -1, 1);
    stroke(247, 215, 148, 190 * lightFactor);
    strokeWeight(1.1);
    for (let lx = -5; lx <= 4; lx += 3) line(lx, 2, lx - 2.5, 8 + wag * 0.15);
    noStroke();
    fill(247, 200, 120, 230 * lightFactor);
    arc(0, 1, 24, 14, PI, TWO_PI, CHORD);
    triangle(-11, -1, -20, -6.5 + wag * 0.2, -18, 3.5);
    stroke(255, 230, 190, 160 * lightFactor);
    strokeWeight(1);
    noFill();
    line(11, 0, 23, -7.5 + wag * 0.25);
    line(11, 1, 22, 5.5);
    noStroke();
    fill(20, 20, 35);
    circle(8, -3, 2.2);
  }
  pop();
}

function updateSpawnedCreature(cr, micBoost) {
  let speedMul = 1 + micBoost * 0.8;
  cr.x += cr.vx * speedMul + sin(frameCount * 0.03 + cr.phase) * 0.4;
  cr.y += cr.vy * speedMul + cos(frameCount * 0.03 + cr.phase) * 0.4;
  if (cr.x < 35 || cr.x > width - 35) cr.vx *= -1;
  if (cr.y < 45 || cr.y > height - 42) cr.vy *= -1;
  cr.x = constrain(cr.x, 35, width - 35);
  cr.y = constrain(cr.y, 45, height - 42);
  if (cr.fading) cr.alpha = Math.max(0, cr.alpha - 3.5);
}

function drawSpawnedCreature(cr) {
  push();
  translate(cr.x, cr.y);

  let lightFactor = 0.3 + stageLight * 0.8;
  let fadeMul = ((cr.alpha !== undefined ? cr.alpha : 255) / 255) * lightFactor;
  let glowFactor = drumGlow;
  let baseCol = color(cr.color);
  let bodyCol = lerpColor(baseCol, color(255), glowFactor * 0.35);
  let lightCol = lerpColor(bodyCol, color(255), 0.45);
  let s = cr.size;

  drawGlowSprite(
    0,
    0,
    s * (3.2 + glowFactor * 2.1),
    cr.color,
    (0.26 + glowFactor * 0.58) * min(1.25, fadeMul * 1.15),
  );

  let hatX = 0,
    hatY = -s * 0.45;

  if (cr.type === "jellyfish") {
    let pulseBell = sin(frameCount * 0.08 + cr.phase) * 2.5;
    noStroke();
    fill(withAlpha(bodyCol, 255 * fadeMul));
    arc(0, 0, s * 1.06, s * 0.9 + pulseBell, PI, TWO_PI, CHORD);
    fill(withAlpha(lightCol, 255 * fadeMul));
    arc(0, -1, s * 0.62, s * 0.48, PI, TWO_PI, CHORD);
    stroke(withAlpha(lightCol, 255 * fadeMul));
    strokeWeight(1);
    for (let r = -1; r <= 1; r++)
      line(r * s * 0.16, -2, r * s * 0.25, -s * 0.35);
    stroke(withAlpha(bodyCol, 255 * fadeMul));
    strokeWeight(1.5);
    noFill();
    for (let t = -2; t <= 2; t++) {
      let tx = t * (s * 0.16),
        wave = sin(frameCount * 0.09 + cr.phase + t) * 4;
      line(tx, 0, tx + wave, s * 0.45);
      line(tx + wave, s * 0.45, tx - wave * 0.6, s * 0.88);
    }
    hatY = -s * 0.42;
  } else if (cr.type === "angler") {
    scale(cr.vx >= 0 ? 1 : -1, 1);
    noStroke();
    fill(withAlpha(lightCol, 255 * fadeMul));
    triangle(-s * 0.48, 0, -s * 0.92, -s * 0.34, -s * 0.84, 0);
    triangle(-s * 0.48, 0, -s * 0.92, s * 0.34, -s * 0.84, 0);
    triangle(-s * 0.05, -s * 0.4, -s * 0.3, -s * 0.68, -s * 0.36, -s * 0.34);
    fill(withAlpha(bodyCol, 255 * fadeMul));
    ellipse(0, 0, s * 1.12, s * 0.88);
    fill(18, 22, 36, 255 * fadeMul);
    triangle(s * 0.54, -s * 0.04, s * 0.28, s * 0.05, s * 0.52, s * 0.16);
    stroke(255, 230 * fadeMul);
    strokeWeight(1);
    line(s * 0.36, s * 0.02, s * 0.4, s * 0.06);
    line(s * 0.43, s * 0.04, s * 0.47, s * 0.08);
    noStroke();
    fill(15, 20, 35, 255 * fadeMul);
    circle(s * 0.24, -s * 0.14, s * 0.14);
    fill(255, 255 * fadeMul);
    circle(s * 0.27, -s * 0.17, s * 0.05);
    stroke(withAlpha(lightCol, 255 * fadeMul));
    strokeWeight(1.5);
    noFill();
    arc(s * 0.28, -s * 0.32, s * 0.85, s * 0.75, -PI * 0.85, -PI * 0.05);
    drawGlowSprite(
      s * 0.7,
      -s * 0.42,
      34 + glowFactor * 24,
      "#FFEAA7",
      (0.65 + glowFactor * 0.55) * fadeMul,
    );
    noStroke();
    fill(255, 250, 215, (180 + glowFactor * 75) * fadeMul);
    circle(s * 0.7, -s * 0.42, 6 + glowFactor * 8);
    hatX = -s * 0.06;
    hatY = -s * 0.42;
  } else if (cr.type === "seahorse") {
    let wag = sin(frameCount * 0.14 + cr.phase) * 3;
    scale(cr.vx >= 0 ? 1 : -1, 1);
    drawSmoothSeahorse(
      s * 1.05,
      bodyCol,
      lightCol,
      color(20, 20, 35),
      wag,
      fadeMul,
    );
    hatX = s * 0.04;
    hatY = -s * 0.66;
  } else if (cr.type === "shrimp") {
    scale(cr.vx >= 0 ? 1 : -1, 1);
    stroke(withAlpha(lightCol, 255 * fadeMul));
    strokeWeight(1.1);
    for (let lx = -s * 0.22; lx <= s * 0.16; lx += s * 0.13)
      line(lx, s * 0.08, lx - s * 0.1, s * 0.34);
    noStroke();
    fill(withAlpha(bodyCol, 255 * fadeMul));
    arc(0, s * 0.05, s * 1.05, s * 0.62, PI, TWO_PI, CHORD);
    triangle(-s * 0.48, -s * 0.04, -s * 0.86, -s * 0.28, -s * 0.8, s * 0.14);
    stroke(withAlpha(lightCol, 255 * fadeMul));
    strokeWeight(1.3);
    noFill();
    line(s * 0.5, 0, s * 0.92, -s * 0.3);
    line(s * 0.5, s * 0.05, s * 0.88, s * 0.22);
    noStroke();
    fill(20, 20, 35, 255 * fadeMul);
    circle(s * 0.34, -s * 0.12, s * 0.09);
    hatX = s * 0.16;
    hatY = -s * 0.26;
  } else if (cr.type === "fish") {
    scale(cr.vx >= 0 ? 1 : -1, 1);
    noStroke();
    fill(withAlpha(lightCol, 255 * fadeMul));
    triangle(-s * 0.04, -s * 0.3, -s * 0.34, -s * 0.64, -s * 0.4, -s * 0.26);
    triangle(-s * 0.02, s * 0.3, -s * 0.24, s * 0.52, -s * 0.3, s * 0.25);
    triangle(-s * 0.48, 0, -s * 0.92, -s * 0.36, -s * 0.72, 0);
    triangle(-s * 0.48, 0, -s * 0.92, s * 0.36, -s * 0.72, 0);
    fill(withAlpha(bodyCol, 255 * fadeMul));
    ellipse(0, 0, s * 1.15, s * 0.66);
    stroke(withAlpha(lightCol, 255 * fadeMul));
    strokeWeight(1);
    noFill();
    arc(s * 0.18, 0, s * 0.28, s * 0.45, -HALF_PI * 0.8, HALF_PI * 0.8);
    line(-s * 0.42, 0, s * 0.1, 0);
    noStroke();
    fill(15, 22, 40, 255 * fadeMul);
    circle(s * 0.3, -s * 0.08, s * 0.12);
    fill(255, 245 * fadeMul);
    circle(s * 0.33, -s * 0.11, s * 0.045);
    hatX = s * 0.12;
    hatY = -s * 0.3;
  } else if (cr.type === "wisp") {
    noStroke();
    fill(withAlpha(bodyCol, 255 * fadeMul));
    circle(0, 0, s * 0.54);
    fill(255, 248 * fadeMul);
    circle(0, 0, s * 0.24);
    stroke(withAlpha(lightCol, 255 * fadeMul));
    strokeWeight(1.4);
    noFill();
    for (let i = 0; i < 6; i++) {
      let ang = (TWO_PI / 6) * i + frameCount * 0.03 + cr.phase;
      let ex = cos(ang) * s * 0.8,
        ey = sin(ang) * s * 0.8;
      line(0, 0, ex, ey);
      noStroke();
      fill(withAlpha(lightCol, 255 * fadeMul));
      circle(ex, ey, 4.5 + glowFactor * 4.5);
      stroke(withAlpha(lightCol, 255 * fadeMul));
      noFill();
    }
    hatY = -s * 0.28;
  } else {
    let flipSwing = sin(frameCount * 0.09 + cr.phase) * 0.25;
    scale(cr.vx >= 0 ? 1 : -1, 1);
    noStroke();
    fill(withAlpha(lightCol, 255 * fadeMul));
    ellipse(-s * 0.42, s * 0.24, s * 0.34, s * 0.18);
    triangle(-s * 0.54, s * 0.04, -s * 0.76, s * 0.08, -s * 0.54, s * 0.14);
    push();
    translate(s * 0.16, s * 0.16);
    rotate(0.45 + flipSwing);
    fill(withAlpha(lightCol, 255 * fadeMul));
    ellipse(0, s * 0.22, s * 0.22, s * 0.48);
    pop();
    fill(withAlpha(lightCol, 255 * fadeMul));
    ellipse(s * 0.58, -s * 0.04, s * 0.38, s * 0.26);
    fill(15, 22, 40, 255 * fadeMul);
    circle(s * 0.66, -s * 0.08, s * 0.08);
    fill(withAlpha(bodyCol, 255 * fadeMul));
    arc(0, s * 0.08, s * 1.08, s * 0.78, PI, TWO_PI, CHORD);
    stroke(withAlpha(lightCol, 255 * fadeMul));
    strokeWeight(1.1);
    noFill();
    arc(0, s * 0.08, s * 0.68, s * 0.52, PI * 1.15, PI * 1.85);
    line(-s * 0.18, -s * 0.24, -s * 0.28, s * 0.08);
    line(s * 0.18, -s * 0.24, s * 0.28, s * 0.08);
    hatX = s * 0.54;
    hatY = -s * 0.18;
  }

  if (cr.hasSantaHat) {
    drawSantaHat(hatX, hatY, s * 0.95, fadeMul);
  }
  pop();
}

function drawHUD(vol, micBoost) {
  let totalStage = baseCritters.length + spawnedCreatures.length;
  let musicState = !musicEnabled
    ? "音樂: 關"
    : musicPlaying
      ? "Jingle Bells 148BPM"
      : "點擊啟動音樂";
  let stormText = snowStormTimer > 0 ? " | 灑雪花中" : "";
  let mileText = milestoneGlowTimer > 0 ? ` | ★ ${milestoneLabel}` : "";

  fill(240, 235, 220);
  noStroke();
  textSize(13);
  textAlign(LEFT, TOP);
  text(
    `${musicState} | ${midiStatusText} | [M] 音樂 | [C] 清空 | [P] 存圖 | 每15隻灑雪花${stormText}${mileText}`,
    20,
    16,
  );
  textSize(12);
  fill(175, 195, 190);
  text(`場上生物: ${totalStage}/${MAX_STAGE_CREATURES}`, 20, 36);
}

function keyPressed() {
  if (musicEnabled && (!audioCtx || audioCtx.state !== "running")) {
    startChristmasMusicAuto();
  }

  if (key === "m" || key === "M") {
    toggleChristmasMusic();
  } else if (key === "c" || key === "C") {
    initBaseScene();
  } else if (key === "p" || key === "P") {
    saveCanvas("deep-sea-christmas-club", "png");
  } else if (["1", "2", "3", "4", "5", "6"].includes(key)) {
    notePressed(60 + Number(key), 0.95);
  }
}
