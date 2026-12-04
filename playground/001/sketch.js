function setup() {
  let canvas = createCanvas(windowWidth, windowHeight);

  canvas.parent("canvas-container");

  background(30);
  frameRate(10);
}

function draw() {
  // 將畫筆移動到滑鼠的位置上
  translate(mouseX, mouseY);

  scale(0.5);
  rotate(random(0, 2 * PI));

  // 臉
  fill(138 + random(50), random(100, 200), 224);
  rect(0, 0, 200, 200, 50);

  // 眼白
  fill("white");
  circle(50, 50, 60);
  circle(150, 50, 60);

  // 眼球
  let panX = random(-20, 20);

  fill("black");
  circle(50 - panX, 50, 20);
  circle(150 - panX, 50, 20);

  // 嘴巴
  fill("white");
  rect(50, 100, 100, random(10, 80), 20);
}

// 視窗尺寸改變時，重新調整畫布
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
