function setup() {
  let canvas = createCanvas(windowWidth, windowHeight);

  canvas.parent("canvas-container");
  background(20);

  // 切換為 HSB 色彩模式 (色相 0-360, 飽和度 0-100, 亮度 0-100, 透明度 0-100)
  colorMode(HSB, 360, 100, 100, 100);

  // 每秒影格數
  frameRate(10);
}

function draw() {
  //將畫筆移動到滑鼠的位置上
  translate(mouseX, mouseY);

  scale(random(0.2, 0.5));

  // frameCount：p5.js 內建變數，記錄從程式開始到目前為止經過的影格數
  rotate(frameCount * 0.2);
  noFill();

  strokeWeight(2);
  // 讓色相隨 frameCount 循環變化（乘以 2 可調整變色速度），透明度設為 60
  let hueValue = (frameCount * 2) % 360;
  stroke(hueValue, 90, 100, 60);

  if (mouseIsPressed) {
    fill(hueValue, 90, 100, 60);
  }

  rect(50, 50, 200, 200, 0, PI + HALF_PI);
}

// cmd + enter：重新執行
// cmd + / ：註解

// 儲存圖片
function keyPressed() {
  if (key == "s") {
    save("rect arc.jpg");
  }
}
