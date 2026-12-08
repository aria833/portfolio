let particles = [];
let blooms = [];
let petalParticles = [];
let groundPetals = [];
let stemLayer;

const MAX_GEN = 5;
const MAX_PARTICLES = 1800;
const MAX_PETALS = 1500;
const MAX_GROUND_PETALS = 1200;

const stemPalette = [
  "#1b4332",
  "#2d6a4f",
  "#40916c",
  "#52b788",
  "#74c69d",
  "#95d5b2",
  "#6b9080",
];

let gridCols, gridRows;
const GRID_SIZE = 48;
let visitGrid = [];

OPC.slider("flowerSize", 26, 12, 64);
OPC.palette("currentPalette", [
  ["#fef08a", "#38bdf8", "#4ade80", "#fb7185", "#f97316", "#c084fc"],
  ["#f8f9fa", "#e0aaff", "#c77dff", "#9d4edd", "#7b2cbf", "#b8c0ff"],
  ["#ffbe0b", "#fb5607", "#ff006e", "#d90429", "#a4133c", "#ff758f"],
]);

function setup() {
  createCanvas(windowWidth, windowHeight);
  background(0);
  noStroke();

  stemLayer = createGraphics(width, height);
  stemLayer.background(0);
  stemLayer.noStroke();

  initVisitGrid();
  seedAcrossCanvas();
}

function draw() {
  background(0);

  // 1. 更新花莖並畫在 stemLayer 上
  particles.forEach((p) => {
    p.update();
    p.draw(stemLayer);
  });
  particles = particles.filter((p) => p.alive);

  image(stemLayer, 0, 0);

  // 2. 更新並繪製下方堆積的花瓣
  groundPetals.forEach((gp) => {
    gp.update();
    gp.draw();
  });

  // 3. 更新並繪製花朵
  blooms.forEach((b) => {
    b.update();
    b.draw();
  });
  blooms = blooms.filter((b) => b.alive);

  // 4. 更新並繪製空中掉落中的花瓣粒子
  petalParticles.forEach((pt) => {
    pt.update();
    pt.draw();
  });
  petalParticles = petalParticles.filter((pt) => pt.alive);
}

function addGroundPetal(petalData) {
  if (groundPetals.length >= MAX_GROUND_PETALS) {
    groundPetals.shift();
  }
  groundPetals.push(new GroundPetal(petalData));
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  background(0);

  let nextstem = createGraphics(width, height);
  nextstem.background(0);
  nextstem.noStroke();
  nextstem.image(stemLayer, 0, 0);
  stemLayer = nextstem;

  initVisitGrid();
  seedAcrossCanvas();
}

function initVisitGrid() {
  gridCols = max(1, ceil(width / GRID_SIZE));
  gridRows = max(1, ceil(height / GRID_SIZE));
  visitGrid = Array.from({ length: gridCols }, () => Array(gridRows).fill(0));
}

function recordVisit(x, y) {
  let c = constrain(floor(x / GRID_SIZE), 0, gridCols - 1);
  let r = constrain(floor(y / GRID_SIZE), 0, gridRows - 1);
  visitGrid[c][r] += 1;
}

function getLeastVisitedAngle(x, y, currentAngle) {
  let c = constrain(floor(x / GRID_SIZE), 0, gridCols - 1);
  let r = constrain(floor(y / GRID_SIZE), 0, gridRows - 1);

  let bestDir = null;
  let minVisits = Infinity;

  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      if (dx === 0 && dy === 0) continue;
      let nc = c + dx;
      let nr = r + dy;
      if (nc >= 0 && nc < gridCols && nr >= 0 && nr < gridRows) {
        let v = visitGrid[nc][nr];
        if (v < minVisits) {
          minVisits = v;
          bestDir = createVector(dx, dy);
        }
      }
    }
  }

  if (!bestDir) return 0;
  let targetAngle = bestDir.heading();
  return atan2(
    sin(targetAngle - currentAngle),
    cos(targetAngle - currentAngle),
  );
}

function seedAcrossCanvas() {
  let cols = 5;
  let rows = 5;
  let padX = width * 0.14;
  let padY = height * 0.12;
  let stepX = cols > 1 ? (width - padX * 2) / (cols - 1) : 0;
  let stepY = rows > 1 ? (height - padY * 2) / (rows - 1) : 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let x = cols > 1 ? padX + c * stepX + random(-16, 16) : width / 2;
      let y = rows > 1 ? padY + r * stepY + random(-16, 16) : height / 2;
      spawnRadialSeed(x, y, 7, 4.2);
    }
  }
}

function spawnRadialSeed(x, y, count, baseR) {
  let startOffset = random(TWO_PI);
  for (let i = 0; i < count; i++) {
    if (particles.length >= MAX_PARTICLES) break;
    let angle = startOffset + (TWO_PI / count) * i + random(-0.08, 0.08);
    let speed = random(0.75, 1.35);
    let newP = new stemParticle({
      p: createVector(x, y),
      v: p5.Vector.fromAngle(angle).mult(speed),
      color: random(stemPalette),
      r: baseR,
      gen: 0,
      life: random(170, 260),
      noiseSeed: random(1000),
    });
    particles.push(newP);
  }
}

class stemParticle {
  constructor({ p, v, color: col, r, gen = 0, life = 200, noiseSeed = 0 }) {
    this.p = p.copy();
    this.prevP = this.p.copy();
    this.v = v.copy();
    this.color = col;
    this.r = r;
    this.gen = gen;
    this.life = life;
    this.maxLife = life;
    this.noiseSeed = noiseSeed;
    this.hasSplit = false;
    this.alive = true;
  }

  update() {
    this.prevP = this.p.copy();
    recordVisit(this.p.x, this.p.y);

    let exploreDiff = getLeastVisitedAngle(
      this.p.x,
      this.p.y,
      this.v.heading(),
    );
    this.v.rotate(exploreDiff * 0.035);

    let n = noise(this.p.x * 0.005, this.p.y * 0.005, this.noiseSeed);
    let turn = map(n, 0, 1, -0.055, 0.055);
    this.v.rotate(turn);

    let currentSpeed = this.v.mag();
    let targetSpeed = map(this.gen, 0, MAX_GEN, 1.05, 0.55);
    this.v.setMag(lerp(currentSpeed, targetSpeed, 0.05));

    this.p.add(this.v);
    this.life -= 1;
    this.noiseSeed += 0.01;

    if (
      !this.hasSplit &&
      this.gen < MAX_GEN &&
      this.life < this.maxLife * 0.6 &&
      particles.length < MAX_PARTICLES &&
      random() < 0.045
    ) {
      this.split();
    }

    let margin = 12;
    if (this.p.x < margin || this.p.x > width - margin) {
      this.v.x *= -0.85;
      this.p.x = constrain(this.p.x, margin, width - margin);
    }
    if (this.p.y < margin || this.p.y > height - margin) {
      this.v.y *= -0.85;
      this.p.y = constrain(this.p.y, margin, height - margin);
    }

    if (this.life <= 0) {
      if (random() < 0.8) {
        blooms.push(
          new FlowerBloom(
            this.p.x,
            this.p.y,
            random(currentPalette),
            random(0.85, 1.25),
          ),
        );
      }
      this.alive = false;
    }
  }

  split() {
    this.hasSplit = true;
    let dir = random() < 0.5 ? 1 : -1;
    let spread = random(0.45, 0.68);

    let childV = this.v
      .copy()
      .rotate(dir * spread)
      .mult(0.88);
    let child = new stemParticle({
      p: this.p.copy(),
      v: childV,
      color: random(stemPalette),
      r: this.r * 0.62,
      gen: this.gen + 1,
      life: this.maxLife * 0.78,
      noiseSeed: this.noiseSeed + 21.5,
    });
    particles.push(child);

    this.gen += 1;
    this.r *= 0.65;
    this.v.rotate(-dir * (spread * 0.3));

    if (random() < 0.55) {
      blooms.push(
        new FlowerBloom(
          this.p.x,
          this.p.y,
          random(currentPalette),
          random(0.75, 1.15),
        ),
      );
    }
  }

  draw(targetGraphics) {
    let lifeRatio = max(this.life / this.maxLife, 0);
    let c = targetGraphics.color(this.color);
    c.setAlpha(map(lifeRatio, 0, 1, 20, 145));

    let steps = max(1, ceil(p5.Vector.dist(this.prevP, this.p) / 1.5));
    targetGraphics.fill(c);
    for (let i = 1; i <= steps; i++) {
      let t = i / steps;
      let x = lerp(this.prevP.x, this.p.x, t);
      let y = lerp(this.prevP.y, this.p.y, t);
      let currentR = max(0.45, this.r * map(lifeRatio, 0, 1, 0.35, 1));
      targetGraphics.circle(x, y, currentR);
    }
  }
}

class FlowerBloom {
  constructor(x, y, col, sizeScale = 1.0) {
    this.pos = createVector(x, y);
    this.color = col;
    this.sizeScale = sizeScale;
    this.size = 0;
    this.petals = floor(random(5, 8));
    this.angle = random(TWO_PI);

    this.age = 0;
    this.bloomFrames = floor(random(25, 45));
    this.alive = true;
  }

  getTargetMaxSize() {
    return constrain(flowerSize * 1.15 * this.sizeScale, 16, 68);
  }

  update() {
    this.age += 1;
    let targetMax = this.getTargetMaxSize();

    let hoverRadius = max(24, this.size * 0.9);
    if (dist(mouseX, mouseY, this.pos.x, this.pos.y) < hoverRadius) {
      this.scatterPetals();
      this.alive = false;
      return;
    }

    if (this.age <= this.bloomFrames) {
      let t = this.age / this.bloomFrames;
      let ease = 1 - pow(1 - t, 3);
      this.size = targetMax * ease;
    } else {
      this.size = targetMax + sin(this.age * 0.08) * 1.2;
    }
  }

  scatterPetals() {
    let count = floor(random(10, 16));
    let baseRadius = max(12, this.size);

    for (let i = 0; i < count; i++) {
      if (petalParticles.length >= MAX_PETALS) break;

      let theta = (TWO_PI / count) * i + random(-0.35, 0.35);
      let vx = cos(theta) * random(0.4, 1.5) + random(-1.2, 1.8);
      let vy = sin(theta) * random(0.3, 1.1) + random(0.8, 2.2);

      petalParticles.push(
        new PetalParticle({
          x: this.pos.x + cos(theta) * baseRadius * 0.25,
          y: this.pos.y + sin(theta) * baseRadius * 0.25,
          vx,
          vy,
          col: this.color,
          size: baseRadius * random(0.38, 0.58),
          angle: theta,
          life: random(180, 320),
        }),
      );
    }
  }

  draw() {
    if (this.size <= 0.4) return;

    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.angle);

    let petalCol = color(this.color);
    petalCol.setAlpha(185);
    fill(petalCol);

    for (let i = 0; i < this.petals; i++) {
      rotate(TWO_PI / this.petals);
      ellipse(this.size * 0.48, 0, this.size * 0.72, this.size * 0.4);
    }

    let centerCol = color(currentPalette[0] || "#fff");
    centerCol.setAlpha(220);
    fill(centerCol);
    circle(0, 0, this.size * 0.24);
    pop();
  }
}

class PetalParticle {
  constructor({ x, y, vx, vy, col, size, angle, life }) {
    this.pos = createVector(x, y);
    this.vel = createVector(vx, vy);
    this.color = col;
    this.size = size;
    this.angle = angle;
    this.spin = random(-0.12, 0.12) * (random() < 0.5 ? 1 : -1);
    this.life = life;
    this.maxLife = life;
    this.swaySeed = random(1000);
    this.groundY = height - random(4, 24);
    this.alive = true;
  }

  update() {
    this.life -= 1;

    this.vel.y += 0.055;
    this.vel.x += sin(frameCount * 0.1 + this.swaySeed) * 0.05;
    this.vel.x *= 0.98;
    this.vel.y = min(this.vel.y, 4.5);

    this.pos.add(this.vel);
    this.pos.x = constrain(this.pos.x, 0, width);
    this.angle += this.spin;

    if (this.pos.y >= this.groundY) {
      this.pos.y = this.groundY;
      addGroundPetal({
        x: this.pos.x,
        y: this.pos.y,
        col: this.color,
        size: this.size,
        angle: this.angle,
      });
      this.alive = false;
      return;
    }

    if (this.life <= 0) {
      this.alive = false;
    }
  }

  draw() {
    let t = constrain(this.life / this.maxLife, 0, 1);
    let alpha = pow(t, 0.7) * 210;

    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.angle);

    let c = color(this.color);
    c.setAlpha(alpha);
    fill(c);
    ellipse(0, 0, this.size * 1.3, this.size * 0.52);
    pop();
  }
}

class GroundPetal {
  constructor({ x, y, col, size, angle }) {
    this.restX = x;
    this.restY = y;
    this.pos = createVector(x, y);
    this.vel = createVector(0, 0);
    this.color = col;
    this.size = size;
    this.restAngle = angle;
    this.angle = angle;
    this.spin = 0;
    this.swaySeed = random(1000);
  }

  update() {
    let mouseSpeed = abs(mouseX - pmouseX) + abs(mouseY - pmouseY);
    let liftRadius = 42;

    // 滑鼠揮動靠近堆積花瓣時，讓花瓣微微揚起
    if (
      mouseSpeed > 0.5 &&
      dist(mouseX, mouseY, this.pos.x, this.pos.y) < liftRadius
    ) {
      let pushDir = this.pos.x >= mouseX ? 1 : -1;
      let strength = constrain(mouseSpeed * 0.08, 0.6, 2.6);
      this.vel.y = min(this.vel.y, -random(1.2, 2.4) * strength);
      this.vel.x += pushDir * random(0.4, 1.1) * strength;
      this.spin = pushDir * random(0.05, 0.14);
    }

    // 若已揚起或有速度，受輕微重力拉回地面
    let isLifted =
      this.pos.y < this.restY - 0.2 ||
      abs(this.vel.y) > 0.01 ||
      abs(this.vel.x) > 0.01;
    if (isLifted) {
      this.vel.y += 0.065;
      this.vel.x += sin(frameCount * 0.12 + this.swaySeed) * 0.03;
      this.vel.x *= 0.94;

      this.pos.add(this.vel);
      this.pos.x = constrain(this.pos.x, 0, width);
      this.angle += this.spin;
      this.spin *= 0.95;

      // 落回地面高度時停穩
      if (this.pos.y >= this.restY) {
        this.pos.y = this.restY;
        this.vel.set(0, 0);
        this.spin = 0;
      }
    }
  }

  draw() {
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.angle);

    let c = color(this.color);
    c.setAlpha(175);
    fill(c);
    ellipse(0, 0, this.size * 1.3, this.size * 0.52);
    pop();
  }
}

// ========================================
// OPC COLLAPSIBLE PANEL
// ========================================

function initOPCPanel() {
  const panel = document.getElementById("opc-control-panel");

  if (!panel) return false;

  // Get all OPC controls
  const wrappers = panel.querySelectorAll(".opc-control-wrapper");

  // Wait until both controls are created
  if (wrappers.length < 2) return false;

  // Prevent duplicate initialization
  if (panel.dataset.initialized === "true") return true;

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

  // Move controls into content
  wrappers.forEach((wrapper) => {
    content.appendChild(wrapper);
  });

  // Assemble panel
  panel.prepend(toggle);
  panel.appendChild(content);

  // Default collapsed
  panel.classList.add("is-collapsed");

  panel.dataset.initialized = "true";

  // Toggle panel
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

if (initOPCPanel()) {
  opcObserver.disconnect();
}
