// 深海夜店
let oavReady = false;
let oavInitStarted = false;

const oavScript = document.createElement('script');
oavScript.src = 'https://openaudiovisual.com/p5/oav-p5.js';
oavScript.onload = () => {
  oavReady = true;
  tryInitOAV();
};
document.head.prepend(oavScript);

let baseCorals = [];       // 原生珊瑚礁叢
let baseSeaweeds = [];     // 原生飄帶海草
let gardenEels = [];       // 海底花園鰻
let baseCritters = [];     // 既有海馬、蝦、魚
let spawnedCreatures = []; // 音符召喚出來的生物
let ripples = [];          // 擴散波紋
let bubbles = [];          // 氣泡
let floatingGlyphs = [];   // 花園鰻吐出的音符與英文字母
let speechQueue = [];      // 吐出的字串佇列
let lightRays = [];        // 背景斜向水下光束

let drumGlow = 0.25;       // 鼓聲控制的發光度（0.18 ~ 1.0）
let lastSpeechTriggerFrame = -999;
let lastQueueEmitFrame = -999;

// 生物數量上限（超過時，最早的生物會慢慢變透明消失）
const MAX_SPAWNED_CREATURES = 30;

// MIDI 波紋觸發區上限
const RIPPLE_MAX_NOTE = 45;

// 偵測說話的麥克風音量門檻與冷卻幀數
const SPEECH_THRESHOLD = 0.08;
const SPEECH_TRIGGER_COOLDOWN = 28;
const QUEUE_CHAR_INTERVAL = 4; // 每個字母間隔 4 幀吐出，形成密集的一串話

const NOTE_SYMBOLS = ['♪', '♫', '♬'];
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const SPEECH_WORDS = [
  'HELLO',
  'DANCE',
  'NEON',
  'FLOW',
  'ART',
  'BASS',
  'GLOW',
  'VIBE',
  'OCEAN',
  'ECHO'
];

// 花園鰻色票組（每組 [主亮色, 次亮色/對比色]）
const eelBrightPalettes = [
  ['#FF2A85', '#FEE440'],
  ['#00F5D4', '#FF6B35'],
  ['#FEE440', '#FF2A85'],
  ['#00BBF9', '#FEE440'],
  ['#FF6B35', '#00F5D4'],
  ['#FF85A1', '#00F5D4']
];

// 7 個音符對應的 7 種生物名稱
const CREATURE_TYPES = [
  'jellyfish', // 1. 水母
  'angler',    // 2. 燈籠魚
  'seahorse',  // 3. 海馬
  'shrimp',    // 4. 蝦子
  'fish',      // 5. 小魚
  'wisp',      // 6. 發光精靈
  'turtle'     // 7. 海龜
];

// 霓虹色票
const neonPalette = [
  '#FF2A85',
  '#00F5D4',
  '#FEE440',
  '#9B5DE5',
  '#00BBF9',
  '#FF6B35',
  '#FF85A1'
];

// 原生珊瑚與海草色票
const coralPalette = ['#3A86FF', '#4EA8DE', '#48BFE3', '#5E60CE', '#64DFDF'];
const seaweedPalette = ['#1B9AAA', '#2EC4B6', '#38A3A5', '#57CC99'];

function tryInitOAV() {
  if (oavInitStarted || !oavReady) return;
  oavInitStarted = true;

  setTimeout(() => {
    try {
      if (typeof startSound === 'function') {
        startSound('piano');
      }
    } catch (e) {
      console.log('startSound 略過或延後：', e);
    }

    setTimeout(() => {
      try {
        if (typeof startDrums === 'function') {
          startDrums('bd*4, [~ sd]*2', 112);
        }
      } catch (e) {
        console.log('startDrums 略過或延後：', e);
      }
    }, 250);
  }, 250);
}

function setSoftBlur(px) {
  if (drawingContext && 'filter' in drawingContext) {
    drawingContext.filter = px > 0 ? `blur(${px}px)` : 'none';
  }
}

function withAlpha(col, a) {
  let c = color(col);
  c.setAlpha(Math.max(0, Math.min(255, a)));
  return c;
}

// 海馬繪製函式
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

function setup() {
  createCanvas(windowWidth, windowHeight);
  initBaseScene();

  if (oavReady) {
    tryInitOAV();
  }
}

function draw() {
  drumGlow = Math.max(0.18, drumGlow - 0.035);

  let vol = typeof micLevel === 'number' ? micLevel : 0;
  let micBoost = map(vol, 0, 0.5, 0, 1, true);

  // 偵測到說話時，排入一串英文字母/單字，讓花園鰻吐出
  if (
    vol >= SPEECH_THRESHOLD &&
    frameCount - lastSpeechTriggerFrame >= SPEECH_TRIGGER_COOLDOWN &&
    gardenEels.length > 0
  ) {
    lastSpeechTriggerFrame = frameCount;
    enqueueSpeechPhrase(micBoost);
  }

  // 依序吐出佇列中的字母，形成「像一串話」的效果
  processSpeechQueue();

  spawnBubbles(micBoost);

  // 1. 垂直深海漸層 + 斜向水下光束 + 底部青光與礁石基座
  drawAmbientField(micBoost);

  // 2. 飄帶狀海草（後景與前景交錯）
  for (let sw of baseSeaweeds) {
    if (sw.layer === 'back') drawSeaweed(sw, micBoost);
  }

  // 3. 原生珊瑚礁叢與分段鮮豔花園鰻
  for (let c of baseCorals) {
    drawCoral(c, micBoost);
  }

  for (let eel of gardenEels) {
    drawGardenReel(eel, micBoost);
  }

  for (let sw of baseSeaweeds) {
    if (sw.layer === 'front') drawSeaweed(sw, micBoost);
  }

  // 4. 既有海馬、蝦、魚
  for (let m of baseCritters) {
    updateBaseCritter(m, micBoost);
    drawBaseCritter(m);
  }

  // 5. MIDI 召喚的 7 種生物（含上限漸隱消失）
  for (let i = spawnedCreatures.length - 1; i >= 0; i--) {
    let cr = spawnedCreatures[i];
    updateSpawnedCreature(cr, micBoost);
    if (cr.alpha <= 0) {
      spawnedCreatures.splice(i, 1);
    } else {
      drawSpawnedCreature(cr);
    }
  }

  // 6. 擴散波紋
  updateAndDrawRipples();

  // 7. 氣泡與花園鰻吐出的音符/密集英文字母（無氣泡圈）
  updateAndDrawBubbles();
  updateAndDrawFloatingGlyphs();

  // 8. 提示文字
  drawHUD(vol, micBoost);
}

function drawAmbientField(micBoost) {
  push();
  noStroke();

  // 由上而下的垂直深海漸層
  if (drawingContext && typeof drawingContext.createLinearGradient === 'function') {
    let grad = drawingContext.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#122038');
    grad.addColorStop(0.55, '#0A0C16');
    grad.addColorStop(1, '#070B14');
    drawingContext.fillStyle = grad;
    rect(0, 0, width, height);
  } else {
    background(10, 12, 22);
  }

  // 斜向柔和光束（2 倍寬，隨時間微擺與鼓聲/麥克風輕微呼吸）
  setSoftBlur(24);
  for (let ray of lightRays) {
    let driftX = sin(frameCount * ray.speed + ray.phase) * 28;
    let pulseAlpha =
      ray.baseAlpha +
      sin(frameCount * 0.02 + ray.phase) * 3 +
      drumGlow * 8 +
      micBoost * 6;

    let topX = ray.topX + driftX;
    let botX = topX + ray.tilt * height;
    let topHalfW = ray.topWidth * 0.5;
    let botHalfW = ray.botWidth * 0.5;

    fill(90, 215, 245, Math.max(0, pulseAlpha));
    beginShape();
    vertex(topX - topHalfW, -20);
    vertex(topX + topHalfW, -20);
    vertex(botX + botHalfW, height);
    vertex(botX - botHalfW, height);
    endShape(CLOSE);
  }
  setSoftBlur(0);

  // 底部柔和青色微光
  setSoftBlur(28);
  fill(0, 245, 212, 16 + drumGlow * 34 + micBoost * 26);
  ellipse(width * 0.5, height - 10, width * 0.92, 85);
  setSoftBlur(0);

  // 底部礁石基座
  fill(15, 22, 38);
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

function getGardenReelHeadPos(eel, micBoost) {
  let swayBase = sin(frameCount * 0.035 + eel.phase) * (5 + micBoost * 9 + drumGlow * 4);
  let headX = eel.x + swayBase * 1.25;
  let headY = eel.y - eel.height * (0.92 + drumGlow * 0.08 + micBoost * 0.08);
  return { x: headX, y: headY, dir: swayBase >= 0 ? 1 : -1 };
}

function enqueueSpeechPhrase(micBoost) {
  let eel = gardenEels[floor(random(gardenEels.length))];
  let col = eel.palette[0];
  let phrase = '';

  if (random() < 0.65) {
    phrase = SPEECH_WORDS[floor(random(SPEECH_WORDS.length))];
  } else {
    let len = floor(random(5, 9));
    for (let i = 0; i < len; i++) {
      phrase += ALPHABET[floor(random(ALPHABET.length))];
    }
  }

  for (let i = 0; i < phrase.length; i++) {
    speechQueue.push({
      char: phrase[i],
      eel: eel,
      color: col,
      indexInPhrase: i,
      micBoost: micBoost
    });
  }
}

function processSpeechQueue() {
  if (speechQueue.length === 0) return;
  if (frameCount - lastQueueEmitFrame < QUEUE_CHAR_INTERVAL) return;

  lastQueueEmitFrame = frameCount;
  let item = speechQueue.shift();
  let head = getGardenReelHeadPos(item.eel, item.micBoost);

  floatingGlyphs.push({
    mode: 'letter',
    char: item.char,
    x: head.x + head.dir * (4 + item.indexInPhrase * 2),
    y: head.y - 4 - item.indexInPhrase * 2,
    vx: head.dir * 0.95,
    vy: 1.35,
    size: 15,
    alpha: 245,
    color: item.color,
    wobble: item.indexInPhrase * 0.45
  });
}

function emitNotesFromGardenEels(micBoost = 0) {
  if (gardenEels.length === 0) return;

  let count = random([1, 2]);
  for (let k = 0; k < count; k++) {
    let eel = gardenEels[floor(random(gardenEels.length))];
    let head = getGardenReelHeadPos(eel, micBoost);
    let sym = NOTE_SYMBOLS[floor(random(NOTE_SYMBOLS.length))];
    let col = eel.palette[k % eel.palette.length];

    floatingGlyphs.push({
      mode: 'note',
      char: sym,
      x: head.x + head.dir * 5,
      y: head.y - 4,
      vx: head.dir * random(0.25, 0.65),
      vy: random(1.1, 1.85),
      size: random(16, 21),
      alpha: 245,
      color: col,
      wobble: random(TWO_PI)
    });
  }

  if (floatingGlyphs.length > 90) {
    floatingGlyphs.splice(0, floatingGlyphs.length - 90);
  }
}

function updateAndDrawFloatingGlyphs() {
  for (let i = floatingGlyphs.length - 1; i >= 0; i--) {
    let g = floatingGlyphs[i];
    g.y -= g.vy;
    g.x += g.vx + sin(frameCount * 0.055 + g.wobble) * 0.45;
    g.vx *= 0.97;
    g.alpha -= 2.1;

    if (g.alpha <= 0 || g.y < -25) {
      floatingGlyphs.splice(i, 1);
      continue;
    }

    push();
    translate(g.x, g.y);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(g.size);
    textStyle(g.mode === 'letter' ? BOLD : NORMAL);
    fill(withAlpha(g.color, g.alpha));
    text(g.char, 0, 0);
    pop();
  }
}

function kickDetected() {
  drumGlow = Math.min(1.0, drumGlow + 0.55);
  emitNotesFromGardenEels(0.2);
}

function snareDetected() {
  drumGlow = Math.min(1.0, drumGlow + 0.35);
  emitNotesFromGardenEels(0.15);
  addRipple(
    random(width * 0.1, width * 0.9),
    random(height * 0.12, height * 0.85),
    '#00BBF9',
    0.6
  );
}

function markOldestCreaturesForFade() {
  let activeCount = 0;
  for (let cr of spawnedCreatures) {
    if (!cr.fading) activeCount++;
  }
  let overflow = activeCount - MAX_SPAWNED_CREATURES;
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

function notePressed(note, velocity) {
  if (note <= RIPPLE_MAX_NOTE) {
    let rx = map(note % 12, 0, 11, width * 0.08, width * 0.92);
    let ry = random(height * 0.12, height * 0.85);
    let col = neonPalette[note % neonPalette.length];
    addRipple(rx, ry, col, 1.0);
    return;
  }

  let typeIdx = ((note - 60) % 7 + 7) % 7;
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
    fading: false
  });

  markOldestCreaturesForFade();
}

function addRipple(x, y, col, strength = 1) {
  ripples.push({
    x: x,
    y: y,
    r: 12,
    maxR: random(90, 170) * strength,
    alpha: 210,
    color: col
  });
}

function updateAndDrawRipples() {
  for (let i = ripples.length - 1; i >= 0; i--) {
    let rp = ripples[i];
    rp.r += 2.6;
    rp.alpha -= 3.5;

    push();
    noFill();
    let c = color(rp.color);

    setSoftBlur(10);
    c.setAlpha(Math.max(0, rp.alpha * 0.55));
    stroke(c);
    strokeWeight(4);
    circle(rp.x, rp.y, rp.r * 2);
    setSoftBlur(0);

    c.setAlpha(Math.max(0, rp.alpha));
    stroke(c);
    strokeWeight(2);
    circle(rp.x, rp.y, rp.r * 2);

    if (rp.r > 24) {
      c.setAlpha(Math.max(0, rp.alpha * 0.55));
      stroke(c);
      strokeWeight(1);
      circle(rp.x, rp.y, rp.r * 1.3);
    }
    pop();

    if (rp.alpha <= 0 || rp.r > rp.maxR) {
      ripples.splice(i, 1);
    }
  }
}

function getBubbleAnchorForCreature(kind, x, y, vx, sc) {
  let dir = vx >= 0 ? 1 : -1;

  if (kind === 'fish') {
    return {
      bx: x + dir * 16 * sc,
      by: y - 2 * sc,
      vxDrift: dir * 0.65 * sc,
      vyUp: -random(0.9, 2.0) * (0.85 + sc * 0.15)
    };
  }

  if (kind === 'angler') {
    return {
      bx: x + dir * 15 * sc,
      by: y + 1 * sc,
      vxDrift: dir * 0.55 * sc,
      vyUp: -random(0.85, 1.9) * (0.85 + sc * 0.15)
    };
  }

  if (kind === 'shrimp') {
    return {
      bx: x + dir * 14 * sc,
      by: y - 2 * sc,
      vxDrift: dir * 0.6 * sc,
      vyUp: -random(0.85, 1.85) * (0.85 + sc * 0.15)
    };
  }

  if (kind === 'seahorse') {
    return {
      bx: x + dir * 9 * sc,
      by: y - 12 * sc,
      vxDrift: dir * 0.5 * sc,
      vyUp: -random(1.0, 2.1) * (0.85 + sc * 0.15)
    };
  }

  if (kind === 'turtle') {
    return {
      bx: x + dir * 18 * sc,
      by: y - 1 * sc,
      vxDrift: dir * 0.6 * sc,
      vyUp: -random(0.85, 1.9) * (0.85 + sc * 0.15)
    };
  }

  let ang = random(TWO_PI);
  let rad = random(8, 16) * sc;
  return {
    bx: x + cos(ang) * rad,
    by: y + sin(ang) * rad,
    vxDrift: cos(ang) * 0.25,
    vyUp: -random(0.8, 1.8)
  };
}

function spawnBubbles(micBoost) {
  let chance = 0.22 + micBoost * 0.45;
  if (random() >= chance) return;

  let candidates = [];
  for (let m of baseCritters) {
    candidates.push({
      kind: m.kind,
      x: m.x,
      y: m.y,
      vx: m.vx,
      sc: m.scale || 1
    });
  }
  for (let cr of spawnedCreatures) {
    if (cr.alpha > 40) {
      candidates.push({
        kind: cr.type,
        x: cr.x,
        y: cr.y,
        vx: cr.vx,
        sc: (cr.size || 24) / 24
      });
    }
  }

  if (candidates.length === 0) return;

  let chosen = candidates[floor(random(candidates.length))];
  let anchor = getBubbleAnchorForCreature(chosen.kind, chosen.x, chosen.y, chosen.vx, chosen.sc);

  bubbles.push({
    x: anchor.bx,
    y: anchor.by,
    r: random(2.2, 5.2) * (1 + micBoost * 0.45),
    vx: anchor.vxDrift,
    speed: Math.abs(anchor.vyUp) * (1 + micBoost * 0.45),
    wobble: random(TWO_PI)
  });
}

function updateAndDrawBubbles() {
  for (let i = bubbles.length - 1; i >= 0; i--) {
    let b = bubbles[i];
    b.y -= b.speed;
    b.x += b.vx + sin(frameCount * 0.06 + b.wobble) * 0.55;
    b.vx *= 0.96;

    push();
    noFill();
    stroke(180, 240, 255, 95 + drumGlow * 90);
    strokeWeight(1.2);
    circle(b.x, b.y, b.r * 2);
    pop();

    if (b.y < -15 || b.x < -20 || b.x > width + 20) {
      bubbles.splice(i, 1);
    }
  }
}

function initBaseScene() {
  baseCorals = [];
  baseSeaweeds = [];
  gardenEels = [];
  baseCritters = [];
  spawnedCreatures = [];
  ripples = [];
  bubbles = [];
  floatingGlyphs = [];
  speechQueue = [];
  lightRays = [];

  // 初始化斜向水下光束
  let rayCount = Math.max(3, Math.min(5, floor(width / 320)));
  for (let i = 0; i < rayCount; i++) {
    let topX = lerp(width * 0.12, width * 0.88, (i + 0.5) / rayCount) + random(-45, 45);
    let topW = random(72, 144);
    lightRays.push({
      topX: topX,
      topWidth: topW,
      botWidth: topW * random(3.6, 5.2),
      tilt: random(-0.22, 0.22),
      baseAlpha: random(5, 10),
      speed: random(0.008, 0.016),
      phase: random(TWO_PI)
    });
  }

  const coralKinds = ['staghorn', 'fan', 'anemone'];
  let coralCount = Math.max(12, floor(width / 105));
  for (let i = 0; i < coralCount; i++) {
    let baseX = lerp(width * 0.04, width * 0.96, i / Math.max(1, coralCount - 1)) + random(-18, 18);
    baseCorals.push({
      x: constrain(baseX, 24, width - 24),
      y: height - 16 + random(-4, 6),
      h: random(55, 125),
      kind: coralKinds[i % coralKinds.length],
      color: coralPalette[i % coralPalette.length],
      phase: random(TWO_PI)
    });
  }

  let weedCount = Math.max(20, floor(width / 62));
  for (let i = 0; i < weedCount; i++) {
    baseSeaweeds.push({
      x: random(width * 0.02, width * 0.98),
      y: height - 14 + random(-4, 5),
      height: random(75, 165),
      ribbonWidth: random(9, 16),
      waveAmp: random(8, 16),
      layer: i % 3 === 0 ? 'front' : 'back',
      color: seaweedPalette[i % seaweedPalette.length],
      phase: random(TWO_PI)
    });
  }

  let eelCount = Math.max(7, floor(width / 170));
  for (let i = 0; i < eelCount; i++) {
    let ex = lerp(width * 0.1, width * 0.9, i / Math.max(1, eelCount - 1)) + random(-20, 20);
    gardenEels.push({
      x: constrain(ex, 30, width - 30),
      y: height - 15 + random(-3, 4),
      height: random(52, 92),
      thickness: random(6, 8),
      palette: eelBrightPalettes[i % eelBrightPalettes.length],
      phase: random(TWO_PI)
    });
  }

  const kinds = ['fish', 'fish', 'seahorse', 'shrimp'];
  let critterCount = Math.max(7, floor(width / 155));
  for (let i = 0; i < critterCount; i++) {
    let k = kinds[i % kinds.length];
    let glowHex = k === 'fish' ? '#48CAE4' : (k === 'seahorse' ? '#FF8FAB' : '#FF9F68');
    baseCritters.push({
      kind: k,
      glowColor: glowHex,
      x: random(width * 0.08, width * 0.92),
      y: random(height * 0.14, height * 0.78),
      vx: random(-1.2, 1.2) || 0.8,
      vy: random(-0.6, 0.6),
      scale: random(0.95, 1.2),
      phase: random(TWO_PI)
    });
  }
}

function drawSeaweed(sw, micBoost) {
  let col = lerpColor(color(sw.color), color(190, 255, 238), drumGlow * 0.22);
  let veinCol = lerpColor(col, color(255), 0.32);
  let steps = 14;
  let amp = sw.waveAmp * (1 + micBoost * 0.65);

  push();
  noStroke();
  fill(withAlpha(col, 215));

  let leftPts = [];
  let rightPts = [];
  let midPts = [];

  for (let i = 0; i <= steps; i++) {
    let t = i / steps;
    let py = sw.y - t * sw.height;
    let wave = sin(frameCount * 0.032 + sw.phase - t * 3.4) * amp * Math.pow(t, 0.75);
    let cx = sw.x + wave;
    let halfW = sw.ribbonWidth * 0.5 * sin(PI * (0.15 + 0.85 * (1 - t * 0.75))) * (1 - t * 0.55);

    midPts.push({ x: cx, y: py });
    leftPts.push({ x: cx - halfW, y: py });
    rightPts.push({ x: cx + halfW, y: py });
  }

  beginShape();
  for (let p of leftPts) vertex(p.x, p.y);
  for (let i = rightPts.length - 1; i >= 0; i--) {
    vertex(rightPts[i].x, rightPts[i].y);
  }
  endShape(CLOSE);

  stroke(withAlpha(veinCol, 120 + drumGlow * 70));
  strokeWeight(1.1);
  noFill();
  beginShape();
  for (let p of midPts) vertex(p.x, p.y);
  endShape();

  pop();
}

function drawGardenReel(eel, micBoost) {
  let stretch = eel.height * (0.92 + drumGlow * 0.1 + micBoost * 0.1);
  let sway = sin(frameCount * 0.035 + eel.phase) * (5 + micBoost * 9 + drumGlow * 4);
  let colA = lerpColor(color(eel.palette[0]), color(255), drumGlow * 0.2);
  let colB = lerpColor(color(eel.palette[1]), color(255), drumGlow * 0.2);
  let segs = 8;

  push();
  noFill();
  strokeCap(ROUND);

  let tipX = eel.x;
  let tipY = eel.y;

  for (let i = 0; i < segs; i++) {
    let t0 = i / segs;
    let t1 = (i + 1) / segs;
    let p0x = eel.x + sin(frameCount * 0.04 + eel.phase + i * 0.5) * sway * t0;
    let p0y = eel.y - t0 * stretch;
    let p1x = eel.x + sin(frameCount * 0.04 + eel.phase + (i + 1) * 0.5) * sway * t1;
    let p1y = eel.y - t1 * stretch;

    let segCol = i % 2 === 0 ? colA : colB;
    stroke(withAlpha(segCol, 245));
    strokeWeight(eel.thickness);
    line(p0x, p0y, p1x, p1y);

    tipX = p1x;
    tipY = p1y;
  }

  let headTilt = sway >= 0 ? 1 : -1;
  noStroke();
  fill(withAlpha(colA, 255));
  ellipse(tipX + headTilt * 2, tipY, eel.thickness * 1.25, eel.thickness * 0.9);
  fill(15, 22, 38);
  circle(tipX + headTilt * 3.6, tipY - 1.2, 2.3);

  pop();
}

function drawCoral(c, micBoost) {
  let sway = sin(frameCount * 0.025 + c.phase) * (2.5 + micBoost * 8);
  let col = lerpColor(color(c.color), color(255), drumGlow * 0.25);
  let tipCol = lerpColor(col, color(255), 0.35);

  push();
  translate(c.x, c.y);
  noFill();
  strokeCap(ROUND);

  if (c.kind === 'staghorn') {
    stroke(col);
    strokeWeight(8);
    line(0, 0, sway * 0.5, -c.h * 0.45);

    strokeWeight(6);
    line(sway * 0.5, -c.h * 0.45, -18 + sway * 0.8, -c.h * 0.75);
    strokeWeight(4);
    line(-18 + sway * 0.8, -c.h * 0.75, -28 + sway, -c.h * 0.92);
    line(-18 + sway * 0.8, -c.h * 0.75, -8 + sway, -c.h * 0.95);

    strokeWeight(6);
    line(sway * 0.5, -c.h * 0.45, 20 + sway * 0.85, -c.h * 0.78);
    strokeWeight(4);
    line(20 + sway * 0.85, -c.h * 0.78, 12 + sway, -c.h * 0.96);
    line(20 + sway * 0.85, -c.h * 0.78, 30 + sway, -c.h * 0.9);

    noStroke();
    fill(tipCol);
    circle(-28 + sway, -c.h * 0.92, 5);
    circle(-8 + sway, -c.h * 0.95, 5);
    circle(12 + sway, -c.h * 0.96, 5);
    circle(30 + sway, -c.h * 0.9, 5);
  } else if (c.kind === 'fan') {
    let ribs = 7;
    stroke(col);
    for (let r = 0; r < ribs; r++) {
      let t = map(r, 0, ribs - 1, -1, 1);
      let ang = -HALF_PI + t * 0.68 + sway * 0.012;
      let len = c.h * (1 - Math.abs(t) * 0.18);
      strokeWeight(r === floor(ribs / 2) ? 3 : 2);
      line(0, 0, cos(ang) * len, sin(ang) * len);
    }
    stroke(tipCol);
    strokeWeight(1.8);
    arc(0, 0, c.h * 1.35, c.h * 1.35, -PI + sway * 0.01, sway * 0.01);
    arc(0, 0, c.h * 0.85, c.h * 0.85, -PI + sway * 0.01, sway * 0.01);
  } else if (c.kind === 'anemone') {
    noStroke();
    fill(col);
    ellipse(0, -4, 34, 14);

    stroke(tipCol);
    strokeWeight(3);
    for (let t = -3; t <= 3; t++) {
      let tx = t * 5 + sway * (0.4 + Math.abs(t) * 0.12);
      let ty = -c.h * (0.55 - Math.abs(t) * 0.06);
      line(t * 3, -6, tx, ty);
      noStroke();
      fill(tipCol);
      circle(tx, ty, 5);
      stroke(tipCol);
      noFill();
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
  push();
  translate(m.x, m.y);
  scale(m.scale || 1);
  let wag = sin(frameCount * 0.14 + m.phase) * 4.5;

  noStroke();
  let halo = color(m.glowColor);
  halo.setAlpha(30 + drumGlow * 75);
  fill(halo);
  setSoftBlur(11 + drumGlow * 8);
  circle(0, 0, 34 + drumGlow * 14);
  setSoftBlur(0);

  if (m.kind === 'fish') {
    let dir = m.vx >= 0 ? 1 : -1;
    scale(dir, 1);
    noStroke();

    fill(72, 202, 228, 200);
    triangle(-1, -7, -10, -16, -12, -6);
    triangle(1, 7, -6, 13, -8, 6);
    triangle(-11, 0, -23, -9 + wag * 0.5, -17, 0);
    triangle(-11, 0, -23, 9 + wag * 0.5, -17, 0);

    fill(144, 224, 239, 235);
    ellipse(1, 0, 27, 15);

    stroke(202, 240, 248, 175);
    strokeWeight(1.1);
    noFill();
    arc(5, 0, 7, 11, -HALF_PI * 0.8, HALF_PI * 0.8);
    line(-10, 0, 3, 0);

    noStroke();
    fill(15, 25, 45);
    circle(8, -2, 3.4);
    fill(255, 245);
    circle(8.9, -2.9, 1.3);
  } else if (m.kind === 'seahorse') {
    let dir = m.vx >= 0 ? 1 : -1;
    scale(dir, 1);
    drawSmoothSeahorse(
      22,
      color(255, 183, 197, 235),
      color(255, 214, 224, 200),
      color(30, 20, 40),
      wag,
      1
    );
  } else if (m.kind === 'shrimp') {
    let dir = m.vx >= 0 ? 1 : -1;
    scale(dir, 1);

    stroke(255, 185, 140, 190);
    strokeWeight(1.1);
    for (let lx = -5; lx <= 4; lx += 3) {
      line(lx, 2, lx - 2.5, 8 + wag * 0.15);
    }

    noStroke();
    fill(255, 159, 104, 230);
    arc(0, 1, 24, 14, PI, TWO_PI, CHORD);
    triangle(-11, -1, -20, -6.5 + wag * 0.2, -18, 3.5);

    stroke(255, 215, 180, 160);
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

  if (cr.fading) {
    cr.alpha = Math.max(0, cr.alpha - 2.5);
  }
}

function drawSpawnedCreature(cr) {
  push();
  translate(cr.x, cr.y);

  let fadeMul = (cr.alpha !== undefined ? cr.alpha : 255) / 255;
  let glowFactor = drumGlow;
  let baseCol = color(cr.color);
  let bodyCol = lerpColor(baseCol, color(255), glowFactor * 0.35);
  let lightCol = lerpColor(bodyCol, color(255), 0.45);
  let s = cr.size;

  noStroke();
  let halo = color(cr.color);
  halo.setAlpha((45 + glowFactor * 145) * fadeMul);
  fill(halo);
  setSoftBlur(14 + glowFactor * 14);
  circle(0, 0, s * (1.65 + glowFactor * 1.6));
  setSoftBlur(0);

  if (cr.type === 'jellyfish') {
    let pulseBell = sin(frameCount * 0.08 + cr.phase) * 2.5;
    fill(withAlpha(bodyCol, 255 * fadeMul));
    arc(0, 0, s * 1.06, s * 0.9 + pulseBell, PI, TWO_PI, CHORD);

    fill(withAlpha(lightCol, 255 * fadeMul));
    arc(0, -1, s * 0.62, s * 0.48, PI, TWO_PI, CHORD);

    stroke(withAlpha(lightCol, 255 * fadeMul));
    strokeWeight(1);
    for (let r = -1; r <= 1; r++) {
      line(r * s * 0.16, -2, r * s * 0.25, -s * 0.35);
    }

    stroke(withAlpha(bodyCol, 255 * fadeMul));
    strokeWeight(1.5);
    noFill();
    for (let t = -2; t <= 2; t++) {
      let tx = t * (s * 0.16);
      let wave = sin(frameCount * 0.09 + cr.phase + t) * 4;
      line(tx, 0, tx + wave, s * 0.45);
      line(tx + wave, s * 0.45, tx - wave * 0.6, s * 0.88);
    }
  } else if (cr.type === 'angler') {
    let dir = cr.vx >= 0 ? 1 : -1;
    scale(dir, 1);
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

    noStroke();
    setSoftBlur(9 + glowFactor * 11);
    fill(255, 252, 185, (95 + glowFactor * 160) * fadeMul);
    circle(s * 0.7, -s * 0.42, 12 + glowFactor * 18);
    setSoftBlur(0);

    fill(255, 254, 215, (130 + glowFactor * 125) * fadeMul);
    circle(s * 0.7, -s * 0.42, 6 + glowFactor * 8);
  } else if (cr.type === 'seahorse') {
    let wag = sin(frameCount * 0.14 + cr.phase) * 3;
    let dir = cr.vx >= 0 ? 1 : -1;
    scale(dir, 1);
    drawSmoothSeahorse(s * 1.05, bodyCol, lightCol, color(20, 20, 35), wag, fadeMul);
  } else if (cr.type === 'shrimp') {
    let dir = cr.vx >= 0 ? 1 : -1;
    scale(dir, 1);

    stroke(withAlpha(lightCol, 255 * fadeMul));
    strokeWeight(1.1);
    for (let lx = -s * 0.22; lx <= s * 0.16; lx += s * 0.13) {
      line(lx, s * 0.08, lx - s * 0.1, s * 0.34);
    }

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
  } else if (cr.type === 'fish') {
    let dir = cr.vx >= 0 ? 1 : -1;
    scale(dir, 1);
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
  } else if (cr.type === 'wisp') {
    noStroke();
    setSoftBlur(8);
    fill(withAlpha(lightCol, 255 * fadeMul));
    circle(0, 0, s * 0.72);
    setSoftBlur(0);

    fill(withAlpha(bodyCol, 255 * fadeMul));
    circle(0, 0, s * 0.54);
    fill(255, 248 * fadeMul);
    circle(0, 0, s * 0.24);

    stroke(withAlpha(lightCol, 255 * fadeMul));
    strokeWeight(1.4);
    noFill();
    for (let i = 0; i < 6; i++) {
      let ang = (TWO_PI / 6) * i + frameCount * 0.03 + cr.phase;
      let ex = cos(ang) * s * 0.8;
      let ey = sin(ang) * s * 0.8;
      line(0, 0, ex, ey);
      noStroke();
      fill(withAlpha(lightCol, 255 * fadeMul));
      circle(ex, ey, 4.5 + glowFactor * 4.5);
      stroke(withAlpha(lightCol, 255 * fadeMul));
      noFill();
    }
  } else if (cr.type === 'turtle') {
    let dir = cr.vx >= 0 ? 1 : -1;
    let flipSwing = sin(frameCount * 0.09 + cr.phase) * 0.25;
    scale(dir, 1);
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
  }

  pop();
}

function drawHUD(vol, micBoost) {
  fill(235);
  noStroke();
  textSize(13);
  textAlign(LEFT, TOP);
  text(
    `鼓→花園鰻音符、光暈 | 說話→花園鰻密集字串 | MIDI低音(<=${RIPPLE_MAX_NOTE})波紋 | MIDI高音→7生物(上限${MAX_SPAWNED_CREATURES}) | [C] 清空 | [P] 存圖`,
    20,
    16
  );
  textSize(12);
  fill(165);
  text(
    `鼓發光度: ${nf(drumGlow, 1, 2)} | 麥克風: ${nf(vol, 1, 2)} (氣泡+${nf(micBoost, 1, 2)}) | 生物數: ${spawnedCreatures.length}/${MAX_SPAWNED_CREATURES} | 音符/字母: ${floatingGlyphs.length}`,
    20,
    36
  );
}

function keyPressed() {
  if (key === 'c' || key === 'C') {
    initBaseScene();
  } else if (key === 'p' || key === 'P') {
    saveCanvas('deep-sea-club', 'png');
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  initBaseScene();
}
