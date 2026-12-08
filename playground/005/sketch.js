// 滑桿：控制星星數量、煙火大小與施放/運動速度
OPC.slider("starCount", 80, 0, 250, 1);
OPC.slider("fireworkScale", 1.15, 0.7, 1.5, 0.05);
OPC.slider("fireworkSpeed", 0.65, 0.3, 1.2, 0.05);

let stars = [];
let fireworks = [];
let introQueue = [];
let isAutoSequencing = false;
let currentIntroBatchId = 0;
let lastIntroSpawnFrame = 0;
const minIntroIntervalFrames = 48;

let waveLayers = [];
let seaLevel;
let wavePhase = 0;
const waveSpeed = 0.008;
const numWaves = 140;

let skySeaGraphics;

function mousePressed() {
  if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
    spawnFirework(mouseX, mouseY, -1);
    if (keyIsDown(SHIFT)) {
      spawnFirework(mouseX + random(-60, 60), mouseY + random(-40, 20), -1);
    }
  }
}

function lerpRgb(c1, c2, t) {
  return [
    c1[0] + (c2[0] - c1[0]) * t,
    c1[1] + (c2[1] - c1[1]) * t,
    c1[2] + (c2[2] - c1[2]) * t,
  ];
}

function spawnFirework(x, y, batchId = -1) {
  const s = typeof fireworkScale !== "undefined" ? fireworkScale : 1;
  const spd = typeof fireworkSpeed !== "undefined" ? fireworkSpeed : 0.65;

  let themePairs = [
    [
      [255, 95, 165],
      [255, 220, 110],
    ],
    [
      [80, 225, 255],
      [150, 120, 255],
    ],
    [
      [255, 215, 80],
      [255, 110, 60],
    ],
    [
      [110, 255, 195],
      [70, 185, 255],
    ],
    [
      [215, 130, 255],
      [255, 140, 210],
    ],
    [
      [255, 165, 70],
      [255, 250, 215],
    ],
  ];

  let [primaryRgb, secondaryRgb] = random(themePairs);
  let allRgb = [
    [255, 105, 150],
    [255, 215, 90],
    [90, 215, 255],
    [120, 255, 195],
    [205, 130, 255],
    [255, 150, 85],
    [255, 248, 220],
  ];

  let mainCount = 64;
  for (let i = 0; i < mainCount; i++) {
    let angle = (TWO_PI / mainCount) * i + random(-0.07, 0.07);
    let speed = random(1.8, 6.0) * s * spd;
    let useTheme = random() < 0.78;
    let c1 = useTheme ? primaryRgb : random(allRgb);
    let c2 = useTheme ? secondaryRgb : [255, 245, 210];

    fireworks.push({
      x: x,
      y: y,
      vx: cos(angle) * speed,
      vy: sin(angle) * speed,
      c1: c1,
      c2: c2,
      activeRgb: c1,
      trail: [],
      maxTrail: 12,
      size: random(2.8, 5.0) * sqrt(s),
      alpha: 255,
      decay: random(1.2, 2.2) * (0.75 + 0.25 * spd),
      drag: 0.985,
      gravityScale: 0.85 * spd,
      twinkleSpeed: random(0.14, 0.32),
      twinklePhase: random(TWO_PI),
      batchId: batchId,
      kind: "main",
      canSplit: random() < 0.15,
      hasSplit: false,
      splitAge: floor(random(22, 38) / max(0.4, spd)),
      age: 0,
    });
  }

  let outerCount = 32;
  for (let i = 0; i < outerCount; i++) {
    let angle = (TWO_PI / outerCount) * i + random(-0.1, 0.1);
    let speed = random(5.2, 8.2) * s * spd;

    fireworks.push({
      x: x,
      y: y,
      vx: cos(angle) * speed,
      vy: sin(angle) * speed,
      c1: primaryRgb,
      c2: secondaryRgb,
      activeRgb: primaryRgb,
      trail: [],
      maxTrail: 8,
      size: random(1.8, 3.2) * sqrt(s),
      alpha: 245,
      decay: random(1.9, 3.2) * (0.75 + 0.25 * spd),
      drag: 0.965,
      gravityScale: 0.75 * spd,
      twinkleSpeed: random(0.2, 0.4),
      twinklePhase: random(TWO_PI),
      batchId: batchId,
      kind: "outer",
      canSplit: false,
      hasSplit: true,
      splitAge: 999,
      age: 0,
    });
  }

  let willowCount = 24;
  for (let i = 0; i < willowCount; i++) {
    let angle = random(TWO_PI);
    let speed = random(1.0, 4.0) * s * spd;

    fireworks.push({
      x: x,
      y: y,
      vx: cos(angle) * speed,
      vy: sin(angle) * speed,
      c1: [255, 222, 115],
      c2: [255, 145, 75],
      activeRgb: [255, 222, 115],
      trail: [],
      maxTrail: 16,
      size: random(1.8, 2.9) * sqrt(s),
      alpha: 230,
      decay: random(1.0, 1.7) * (0.75 + 0.25 * spd),
      drag: 0.975,
      gravityScale: 1.35 * spd,
      twinkleSpeed: random(0.1, 0.24),
      twinklePhase: random(TWO_PI),
      batchId: batchId,
      kind: "willow",
      canSplit: false,
      hasSplit: true,
      splitAge: 999,
      age: 0,
    });
  }

  // 4. 中心雙層爆裂光暈
  fireworks.push({
    x: x,
    y: y,
    c1: [255, 248, 225],
    activeRgb: [255, 248, 225],
    size: 40 * sqrt(s),
    alpha: 165,
    decay: 10 * (0.7 + 0.3 * spd),
    expandSpeed: 2.0 * spd,
    batchId: batchId,
    kind: "flash",
  });

  fireworks.push({
    x: x,
    y: y,
    c1: primaryRgb,
    activeRgb: primaryRgb,
    size: 22 * sqrt(s),
    alpha: 125,
    decay: 7.5 * (0.7 + 0.3 * spd),
    expandSpeed: 2.6 * spd,
    batchId: batchId,
    kind: "halo",
  });
}

function spawnMiniBurst(x, y, baseRgb, batchId) {
  const spd = typeof fireworkSpeed !== "undefined" ? fireworkSpeed : 0.65;
  let miniCount = 8;
  for (let i = 0; i < miniCount; i++) {
    let angle = (TWO_PI / miniCount) * i + random(-0.2, 0.2);
    let speed = random(1.0, 2.4) * spd;

    fireworks.push({
      x: x,
      y: y,
      vx: cos(angle) * speed,
      vy: sin(angle) * speed,
      c1: [255, 250, 225],
      c2: baseRgb,
      activeRgb: baseRgb,
      trail: [],
      maxTrail: 6,
      size: random(1.6, 2.6),
      alpha: 230,
      decay: random(3.8, 6.2) * (0.75 + 0.25 * spd),
      drag: 0.955,
      gravityScale: 0.65 * spd,
      twinkleSpeed: 0.28,
      twinklePhase: random(TWO_PI),
      batchId: batchId,
      kind: "mini",
      canSplit: false,
      hasSplit: true,
      splitAge: 999,
      age: 0,
    });
  }
}

function triggerNextIntroFirework() {
  let nextSpot = introQueue.shift();
  currentIntroBatchId++;
  lastIntroSpawnFrame = frameCount;
  spawnFirework(nextSpot.x, nextSpot.y, currentIntroBatchId);
}

// 當前煙火接近消散且已達最小間隔時，才接下一朵
function updateIntroFireworks() {
  if (!isAutoSequencing) return;

  if (introQueue.length === 0) {
    isAutoSequencing = false;
    return;
  }

  if (frameCount - lastIntroSpawnFrame < minIntroIntervalFrames) {
    return;
  }

  let activeBatchParticles = fireworks.filter(
    (p) => p.batchId === currentIntroBatchId && p.kind === "main",
  );

  if (activeBatchParticles.length === 0) {
    triggerNextIntroFirework();
    return;
  }

  let maxAlphaInBatch = 0;
  for (let i = 0; i < activeBatchParticles.length; i++) {
    if (activeBatchParticles[i].alpha > maxAlphaInBatch) {
      maxAlphaInBatch = activeBatchParticles[i].alpha;
    }
  }

  if (maxAlphaInBatch <= 65) {
    triggerNextIntroFirework();
  }
}

function drawFireworkReflections() {
  noStroke();

  for (let idx = 0; idx < fireworks.length; idx++) {
    let p = fireworks[idx];
    if (p.y >= seaLevel) continue;

    let distAboveSea = seaLevel - p.y;
    let reflectY = seaLevel + distAboveSea * 0.82;
    if (reflectY > height) continue;

    let heightFade = constrain(map(distAboveSea, 0, seaLevel, 1, 0.25), 0.2, 1);
    let [r, g, b] = p.activeRgb;

    if (p.kind === "flash" || p.kind === "halo") {
      let flashAlpha = p.alpha * 0.24 * heightFade;
      fill(r, g, b, flashAlpha);
      ellipse(p.x, reflectY, p.size * 2.6, p.size * 0.8);
      continue;
    }

    let sparkle = map(
      sin(frameCount * p.twinkleSpeed + p.twinklePhase),
      -1,
      1,
      0.55,
      1.15,
    );
    let baseReflectAlpha =
      constrain(p.alpha * sparkle, 0, 255) * 0.25 * heightFade;

    let waveJitterX =
      sin(reflectY * 0.08 + wavePhase * 3.5) * 6 +
      (noise(p.x * 0.02, reflectY * 0.03, wavePhase * 0.6) - 0.5) * 14;

    let rx = p.x + waveJitterX;

    fill(r, g, b, baseReflectAlpha * 0.35);
    ellipse(rx, reflectY, p.size * 10.5, p.size * 1.5);

    fill(r, g, b, baseReflectAlpha * 0.55);
    ellipse(rx - waveJitterX * 0.3, reflectY + 2, p.size * 5.6, p.size * 1.05);

    fill(r, g, b, baseReflectAlpha * 0.78);
    ellipse(rx + waveJitterX * 0.2, reflectY - 1, p.size * 2.8, p.size * 0.75);
  }
}

function drawFireworks() {
  const gravityY = 0.06;
  const spd = typeof fireworkSpeed !== "undefined" ? fireworkSpeed : 0.65;
  let newMiniBursts = [];

  for (let idx = 0; idx < fireworks.length; idx++) {
    let p = fireworks[idx];

    if (p.kind === "flash" || p.kind === "halo") {
      let [r, g, b] = p.c1;
      noStroke();
      fill(r, g, b, p.alpha);
      circle(p.x, p.y, p.size);
      p.size += p.expandSpeed;
      p.alpha -= p.decay;
      continue;
    }

    p.age++;
    let lifeRatio = constrain(1 - p.alpha / 255, 0, 1);
    let currentRgb = lerpRgb(p.c1, p.c2, pow(lifeRatio, 0.85));
    p.activeRgb = currentRgb;
    let [r, g, b] = currentRgb;

    p.vy = (p.vy + gravityY * p.gravityScale) * p.drag;
    p.vx *= p.drag;
    p.x += p.vx;
    p.y += p.vy;

    if (p.canSplit && !p.hasSplit && p.age >= p.splitAge && p.alpha > 90) {
      p.hasSplit = true;
      newMiniBursts.push({
        x: p.x,
        y: p.y,
        rgb: currentRgb,
        batchId: p.batchId,
      });
    }

    p.trail.push([p.x, p.y]);
    if (p.trail.length > p.maxTrail) {
      p.trail.shift();
    }

    let sparkle = map(
      sin(frameCount * p.twinkleSpeed + p.twinklePhase),
      -1,
      1,
      0.55,
      1.18,
    );
    let currentAlpha = constrain(p.alpha * sparkle, 0, 255);

    for (let i = 0; i < p.trail.length; i++) {
      let [tx, ty] = p.trail[i];
      let ratio = i / p.trail.length;
      let trailAlpha =
        ratio * currentAlpha * (p.kind === "willow" ? 0.65 : 0.78);
      stroke(r, g, b, trailAlpha);
      strokeWeight(p.kind === "willow" ? 1.4 : p.kind === "outer" ? 1.6 : 2.5);
      point(tx, ty);
    }

    noStroke();
    fill(r, g, b, currentAlpha * 0.26);
    circle(p.x, p.y, p.size * 2.5);

    fill(r, g, b, currentAlpha);
    circle(p.x, p.y, p.size);

    if (currentAlpha > 110 && p.kind !== "mini") {
      fill(255, 252, 240, currentAlpha * 0.55);
      circle(p.x, p.y, p.size * 0.45);
    }

    p.alpha -= p.decay;
    if (p.y > seaLevel) {
      p.alpha -= 3.2 * (0.7 + 0.3 * spd);
    }
  }

  for (let i = 0; i < newMiniBursts.length; i++) {
    let b = newMiniBursts[i];
    spawnMiniBurst(b.x, b.y, b.rgb, b.batchId);
  }

  fireworks = fireworks.filter((p) => p.alpha > 0);
}

function buildSkySeaGraphics() {
  skySeaGraphics = createGraphics(width, height);
  let skyTop = skySeaGraphics.color(5, 12, 35);
  let horizonCol = skySeaGraphics.color(20, 44, 72);
  let seaDeep = skySeaGraphics.color(7, 24, 46);
  let blendZone = 55;

  skySeaGraphics.noStroke();
  for (let y = 0; y <= height; y += 2) {
    let c;
    if (y < seaLevel - blendZone) {
      let amt = map(y, 0, seaLevel - blendZone, 0, 1);
      c = skySeaGraphics.lerpColor(skyTop, horizonCol, amt);
    } else if (y <= seaLevel + blendZone) {
      let amt = map(y, seaLevel - blendZone, seaLevel + blendZone, 0, 1);
      c = skySeaGraphics.lerpColor(horizonCol, seaDeep, amt);
    } else {
      c = seaDeep;
    }
    skySeaGraphics.fill(c);
    skySeaGraphics.rect(0, y, width, 2);
  }
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  seaLevel = height * (2 / 3);
  buildSkySeaGraphics();
  createStars();
  initWaveLayers();

  introQueue = [];
  for (let i = 0; i < 6; i++) {
    introQueue.push({
      x: random(width * 0.12, width * 0.88),
      y: random(height * 0.12, seaLevel * 0.76),
    });
  }

  currentIntroBatchId = 1;
  isAutoSequencing = true;
  lastIntroSpawnFrame = frameCount;
  let firstSpot = introQueue.shift();
  spawnFirework(firstSpot.x, firstSpot.y, currentIntroBatchId);
}

function initWaveLayers() {
  waveLayers = [];
  for (let i = 0; i < numWaves; i++) {
    waveLayers.push({
      depthJitter: random(-0.015, 0.015),
      phaseOffset: random(TWO_PI),
      speedMult: random(0.75, 1.35),
      freq1: random(0.0045, 0.0095),
      freq2: random(0.011, 0.024),
      noiseSeedOffset: random(1000),
      ampMult: random(0.7, 1.35),
    });
  }
}

function createStars() {
  while (stars.length < starCount) {
    stars.push({
      x: random(width),
      y: random(max(10, seaLevel - 20)),
      size: random(1, 3),
      speed: random(0.01, 0.04),
      phase: random(TWO_PI),
      triggered: false,
    });
  }
  while (stars.length > starCount) {
    stars.pop();
  }
}

function draw() {
  createStars();
  updateIntroFireworks();
  image(skySeaGraphics, 0, 0);
  drawStars();
  drawOcean();
  drawFireworkReflections();
  drawHorizonBlend();
  drawFireworks();
}

function drawStars() {
  noStroke();
  for (let i = 0; i < stars.length; i++) {
    let star = stars[i];
    let twinkle = sin(frameCount * star.speed + star.phase);
    let brightness = map(twinkle, -1, 1, 80, 255);
    fill(255, 255, 230, brightness);
    circle(star.x, star.y, star.size);
  }
}

function drawOcean() {
  wavePhase += waveSpeed;

  let surge = map(sin(wavePhase * 0.8 - HALF_PI), -1, 1, 0, 1);

  let oceanReach = height - seaLevel;

  for (let i = 0; i < numWaves; i++) {
    let cfg = waveLayers[i];
    let depth = constrain(i / (numWaves - 1) + cfg.depthJitter, 0, 1);

    let layerPhase =
      wavePhase * (0.85 + depth * 0.8) * cfg.speedMult + cfg.phaseOffset;

    let baseY =
      seaLevel +
      4 +
      depth * (oceanReach - 4) +
      sin(layerPhase * 1.1) * (4 + depth * 22) +
      surge * depth * 24;

    let amp = (3.5 + depth * 22) * cfg.ampMult;

    let waveColor = lerpColor(
      color(24, 78, 114),
      color(190, 232, 244),
      pow(depth, 1.3),
    );

    let alpha = map(pow(depth, 1.2), 0, 1, 0.6, 18);

    noFill();
    stroke(red(waveColor), green(waveColor), blue(waveColor), alpha);
    strokeWeight(0.45 + depth * 1.1);

    beginShape();
    for (let x = 0; x <= width; x += 24) {
      let sineWave = sin(x * cfg.freq1 + layerPhase) * 0.65;
      let cosineWave =
        cos(x * cfg.freq2 - layerPhase * 0.85 + cfg.phaseOffset) * 0.45;
      let n = noise(
        x * 0.012 + cfg.noiseSeedOffset,
        i * 0.12,
        wavePhase * 0.22,
      );
      let noiseWave = (n - 0.5) * 2.2;

      let yOffset = (sineWave + cosineWave + noiseWave) * amp;
      vertex(x, baseY + yOffset);
    }
    endShape();

    if (depth > 0.25 && i % 6 === 0) {
      let foamAlpha = map(depth, 0.25, 1, 6, 115) * (0.45 + 0.55 * surge);
      noStroke();
      fill(230, 248, 252, foamAlpha);

      for (let x = 0; x <= width; x += 26) {
        let foamNoise = noise(
          x * 0.04 + cfg.noiseSeedOffset,
          i * 0.35,
          wavePhase * 0.4,
        );

        if (foamNoise > 0.57) {
          let sineWave = sin(x * cfg.freq1 + layerPhase) * 0.65;
          let cosineWave =
            cos(x * cfg.freq2 - layerPhase * 0.85 + cfg.phaseOffset) * 0.45;
          let n = noise(
            x * 0.012 + cfg.noiseSeedOffset,
            i * 0.12,
            wavePhase * 0.22,
          );
          let y = baseY + (sineWave + cosineWave + (n - 0.5) * 2.2) * amp;
          let dotSize =
            map(foamNoise, 0.57, 1, 1.2, 3.6) * (0.65 + depth * 0.8);

          circle(x, y, dotSize);
        }
      }
    }
  }
}

function drawHorizonBlend() {
  let blendHeight = 45;
  noStroke();

  for (let offset = -blendHeight; offset <= blendHeight; offset += 2) {
    let y = seaLevel + offset;
    let distRatio = abs(offset) / blendHeight;
    let mistAlpha = pow(1 - distRatio, 1.5) * 28;
    fill(16, 38, 64, mistAlpha);
    rect(0, y, width, 2);
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  seaLevel = height * (2 / 3);
  buildSkySeaGraphics();
}

function keyPressed() {
  if (key == "s" || key == "S") {
    save("ocean fireworks.jpg");
  }
}

// ========================================
// OPC COLLAPSIBLE PANEL
// ========================================

function initOPCPanel() {
  const panel = document.getElementById("opc-control-panel");

  if (!panel) return false;

  // Wait until all three controls are created
  const wrappers = panel.querySelectorAll(":scope > .opc-control-wrapper");

  if (wrappers.length < 3) return false;

  // Remove previous elements if they exist
  panel.querySelector("#opc-toggle")?.remove();
  panel.querySelector("#opc-content")?.remove();

  // Create toggle button
  const toggle = document.createElement("button");

  toggle.id = "opc-toggle";
  toggle.type = "button";
  toggle.setAttribute("aria-expanded", "false");

  toggle.innerHTML = `
    <span>SETTINGS</span>
    <span class="opc-toggle-icon">⌄</span>
  `;

  // Create content container
  const content = document.createElement("div");
  content.id = "opc-content";

  // Move all controls into content
  wrappers.forEach((wrapper) => {
    content.appendChild(wrapper);
  });

  // Assemble panel
  panel.prepend(toggle);
  panel.appendChild(content);

  // Default collapsed
  panel.classList.add("is-collapsed");

  // Toggle
  toggle.addEventListener("click", () => {
    const isCollapsed = panel.classList.toggle("is-collapsed");

    toggle.setAttribute("aria-expanded", String(!isCollapsed));
  });

  console.log("OPC Panel initialized:", wrappers.length, "controls");

  return true;
}

// ========================================
// WAIT FOR OPC CONTROLS
// ========================================

const opcObserver = new MutationObserver(() => {
  if (initOPCPanel()) {
    opcObserver.disconnect();
  }
});

opcObserver.observe(document.body, {
  childList: true,
  subtree: true,
});

// Initial check
if (initOPCPanel()) {
  opcObserver.disconnect();
}
