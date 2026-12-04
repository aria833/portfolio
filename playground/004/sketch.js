// 彩虹玻璃基底色
let rainbowPalette = [
  "#fff07c", // 透光亮黃
  "#ffbe0b", // 濃金黃
  "#fb8500", // 亮琥珀橘
  "#ff4d00", // 鮮橙紅
  "#e61c24", // 寶石紅
  "#c9184a", // 深玫紅
  "#9b2226", // 暗酒紅
  "#8338ec", // 紫羅蘭
  "#3a0ca3", // 深靛紫
  "#1d4ed8", // 鈷藍
  "#0077b6", // 深海藍
  "#00b4d8", // 亮水藍
  "#00a896", // 翠綠青
  "#2b9348", // 葉綠
];

let tiles = [];
let globalLight = {};
let glassGrain = []; // 儲存細微玻璃氣泡

function setup() {
  let canvas = createCanvas(windowWidth, windowHeight);
  canvas.parent("canvas-container");

  colorMode(RGB, 255);
  noLoop();

  // 建立玻璃形狀
  buildStainedGlass();
  // 做出玻璃小氣泡
  buildGlassGrain();
  // 設定最初的光線
  setInitialGlobalLight();
}

function buildStainedGlass() {
  tiles = [];
  let step = 65;
  let cols = ceil(width / step) + 2;
  let rows = ceil(height / step) + 2;

  let pts = [];
  for (let r = 0; r <= rows; r++) {
    let rowPts = [];
    for (let c = 0; c <= cols; c++) {
      let baseX = c * step;
      let baseY = r * step;
      let isEdge = r === 0 || r === rows || c === 0 || c === cols;
      let jx = isEdge ? 0 : random(-step * 0.36, step * 0.36);
      let jy = isEdge ? 0 : random(-step * 0.36, step * 0.36);
      rowPts.push({ x: baseX + jx, y: baseY + jy });
    }
    pts.push(rowPts);
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let p00 = pts[r][c];
      let p10 = pts[r][c + 1];
      let p11 = pts[r + 1][c + 1];
      let p01 = pts[r + 1][c];

      if (random() < 0.45) {
        addTile([p00, p10, p11]);
        addTile([p00, p11, p01]);
      } else {
        addTile([p00, p10, p11, p01]);
      }
    }
  }
}

function addTile(vertices) {
  let cx = 0;
  let cy = 0;
  for (let v of vertices) {
    cx += v.x;
    cy += v.y;
  }
  cx /= vertices.length;
  cy /= vertices.length;

  tiles.push({
    vertices: vertices,
    cx: cx,
    cy: cy,
    baseColor: color(random(rainbowPalette)),
    baseAlpha: random(135, 190),
    glassVariance: random(0.94, 1.06),
    gradAngle: random(TWO_PI),
    highlightStrength: random(0.2, 0.75),
  });
}

// 建立手工玻璃內部的細微氣泡
function buildGlassGrain() {
  glassGrain = [];
  let count = floor((width * height) / 900);
  count = constrain(count, 400, 2400);

  for (let i = 0; i < count; i++) {
    glassGrain.push({
      x: random(width),
      y: random(height),
      r: random(0.8, 2.2),
      isBright: random() < 0.65, // 亮氣泡或暗雜質
      alpha: random(14, 42),
    });
  }
}

function setInitialGlobalLight() {
  globalLight = {
    color: color(255, 252, 242),
    intensity: 1.25,
    tintAmount: 0.08,
    alphaScale: 0.9,
    washAlpha: 20,
    glareAngle: -PI / 4,
  };
}
function randomizeGlobalLight() {
  let lightPresets = [
    color(255, 250, 230), // 暖光
    color(255, 205, 145), // 暖橘光
    color(195, 235, 255), // 藍光
    color(240, 205, 255), // 淡紫光
    color(255, 255, 255), // 純白光
  ];

  globalLight = {
    color: random(lightPresets),
    intensity: random(0.95, 1.55),
    tintAmount: random(0.12, 0.3),
    alphaScale: random(0.62, 0.95),
    washAlpha: random(22, 62),
    glareAngle: random(-PI / 2.5, -PI / 6),
  };
}

function draw() {
  let lr = red(globalLight.color);
  let lg = green(globalLight.color);
  let lb = blue(globalLight.color);

  // 1. 改成明亮的背光底色
  background(
    min(255, lr * 0.72 + 45),
    min(255, lg * 0.72 + 45),
    min(255, lb * 0.72 + 45),
  );

  let ctx = drawingContext;

  // 2. 每一片玻璃用漸層填色，保留透明度並讓色彩更明亮通透
  noStroke();
  for (let tile of tiles) {
    let tinted = lerpColor(
      tile.baseColor,
      globalLight.color,
      globalLight.tintAmount * 0.65,
    );
    let factor = globalLight.intensity * tile.glassVariance * 1.12;

    let r = constrain(red(tinted) * factor, 0, 255);
    let g = constrain(green(tinted) * factor, 0, 255);
    let b = constrain(blue(tinted) * factor, 0, 255);
    let a = constrain(tile.baseAlpha * globalLight.alphaScale, 110, 230);

    // 用徑向漸層讓每塊玻璃中心較透亮、邊緣略帶深色厚度
    let rad = 42;
    let grad = ctx.createRadialGradient(
      tile.cx,
      tile.cy,
      2,
      tile.cx,
      tile.cy,
      rad,
    );
    grad.addColorStop(
      0,
      `rgba(${min(255, r + 55)}, ${min(255, g + 55)}, ${min(255, b + 45)}, ${min(1, (a + 20) / 255)})`,
    );
    grad.addColorStop(0.65, `rgba(${r}, ${g}, ${b}, ${a / 255})`);
    grad.addColorStop(
      1,
      `rgba(${max(0, r - 45)}, ${max(0, g - 45)}, ${max(0, b - 45)}, ${min(1, (a + 25) / 255)})`,
    );

    ctx.fillStyle = grad;
    ctx.beginPath();
    tile.vertices.forEach((v, idx) => {
      if (idx === 0) ctx.moveTo(v.x, v.y);
      else ctx.lineTo(v.x, v.y);
    });
    ctx.closePath();
    ctx.fill();
  }

  // 3. 玻璃表面斜向反光帶
  push();
  stroke(255, 255, 255, 28 * globalLight.intensity);
  strokeWeight(18);
  let diag = max(width, height);
  for (let offset = -diag; offset < diag * 1.5; offset += 160) {
    let gx1 = offset;
    let gy1 = 0;
    let gx2 = offset + cos(globalLight.glareAngle) * diag * 1.4;
    let gy2 = sin(globalLight.glareAngle) * diag * 1.4;
    line(gx1, gy1, gx2, gy2);
  }
  pop();

  // 4. 細微玻璃氣泡與雜質紋理
  noStroke();
  for (let g of glassGrain) {
    if (g.isBright) {
      fill(255, 255, 250, g.alpha * globalLight.intensity);
    } else {
      fill(40, 40, 45, g.alpha * 0.7);
    }
    ellipse(g.x, g.y, g.r, g.r);
  }

  // 5. 整面均勻透光疊加
  push();
  blendMode(ADD);
  fill(lr, lg, lb, globalLight.washAlpha * 0.65);
  rect(0, 0, width, height);
  pop();

  // 6. 鉛條邊框
  noFill();
  strokeJoin(ROUND);

  stroke(150, 154, 162, 85);
  strokeWeight(4.2);
  for (let tile of tiles) {
    beginShape();
    for (let v of tile.vertices) {
      vertex(v.x - 0.8, v.y - 0.8);
    }
    endShape(CLOSE);
  }

  stroke(38, 40, 45, 235);
  strokeWeight(3);
  for (let tile of tiles) {
    beginShape();
    for (let v of tile.vertices) {
      vertex(v.x, v.y);
    }
    endShape(CLOSE);
  }
}

function mousePressed() {
  randomizeGlobalLight();
  redraw();
}

function keyPressed() {
  if (key == "s" || key == "S") {
    save("stained glass.jpg");
  } else if (key == "r" || key == "R") {
    buildStainedGlass();
    redraw();
  }
}
