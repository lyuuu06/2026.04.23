let seaweeds = []; // 儲存海草實例的陣列
let navBubbles = []; // 儲存導覽氣泡的陣列
let fishes = []; // 儲存小魚實例的陣列
let bgBubbles = []; // 儲存裝飾用小氣泡的陣列
let iframe;
let closeBtn; // 儲存關閉作品按鈕

function setup() {
  // 建立全螢幕畫布作為背景
  createCanvas(windowWidth, windowHeight);
  
  // 【技術結合點】：Class & 陣列
  // 增加海草數量，使其更茂密
  for (let i = 0; i < 60; i++) {
    // 隨機位置、隨機高度的海草
    seaweeds.push(new Seaweed(random(width), random(150, 400)));
  }

  // 初始化一些小魚
  for (let i = 0; i < 15; i++) {
    fishes.push(new Fish());
  }

  // 【技術結合點】：使用 Class 建立導覽氣泡
  // 參數：x, y, 半徑, 標籤, 作品路徑
  navBubbles.push(new NavBubble(width / 2 - 450, 150, 140, '第一週作品', 'week1/index.html'));
  navBubbles.push(new NavBubble(width / 2 - 150, 150, 140, '第二週作品', 'week2/index.html'));
  navBubbles.push(new NavBubble(width / 2 + 150, 150, 140, '第三週作品', 'week3/index.html'));
  navBubbles.push(new NavBubble(width / 2 + 450, 150, 140, '第四週作品', 'week4/index.html'));

  // 建立 iframe 用於在網頁上直接展示作品內容
  iframe = createElement('iframe');
  iframe.style('border', '5px solid rgba(255, 255, 255, 0.5)');
  iframe.style('background', 'white'); // 確保內容清晰
  iframe.style('z-index', '20');
  iframe.attribute('src', ''); // 預設初始為空
  iframe.hide(); // 初始隱藏

  // 建立右上角的關閉按鈕 (X)
  closeBtn = createButton('×');
  closeBtn.style('background', '#ff4d4d');
  closeBtn.style('color', 'white');
  closeBtn.style('border', 'none');
  closeBtn.style('font-size', '20px');
  closeBtn.style('font-weight', 'bold');
  closeBtn.style('width', '30px');
  closeBtn.style('height', '30px');
  closeBtn.style('cursor', 'pointer');
  closeBtn.style('z-index', '30');
  closeBtn.hide();
  
  closeBtn.mousePressed(() => {
    iframe.hide();
    closeBtn.hide();
    iframe.attribute('src', ''); // 清空內容
  });

  updateProjectLayout();
}

function draw() {
  // 水底世界的深藍色背景
  background(10, 40, 80);

  // 【技術結合點】：利用 for 迴圈與陣列控制海草的搖擺
  for (let s of seaweeds) {
    s.display();
  }

  // 更新並顯示小魚
  for (let f of fishes) {
    f.update();
    f.display();
  }
  
  // 隨機在底部產生裝飾用小氣泡
  if (random(1) < 0.1) {
    bgBubbles.push(new BackgroundBubble());
  }

  // 更新並顯示裝飾用小氣泡
  for (let i = bgBubbles.length - 1; i >= 0; i--) {
    bgBubbles[i].update();
    bgBubbles[i].display();
    if (bgBubbles[i].isDead()) {
      bgBubbles.splice(i, 1); // 氣泡破掉後從陣列移除
    }
  }

  // 更新並顯示導覽氣泡
  for (let b of navBubbles) {
    b.update();
    b.display();
  }
}

// 定義導覽氣泡類別 (NavBubble)
class NavBubble {
  constructor(x, y, r, label, url) {
    this.baseX = x; // 紀錄初始 X 中心
    this.baseY = y; // 紀錄初始 Y 中心
    this.x = x;
    this.y = y;
    this.r = r;
    this.label = label;
    this.url = url;
    this.noiseOffset = random(1000); // 用於 noise 運動的隨機偏移
    this.highlightRot = random(TWO_PI); // 隨機光澤旋轉角度
    this.highlightLen = random(0.5, 1.5); // 隨機光澤長度

    // 建立 DOM 按鈕
    this.btn = createButton(this.label);
    this.btn.mousePressed(() => {
      iframe.attribute('src', this.url);
      iframe.show();
      closeBtn.show();
    });
    
    // 美化按鈕樣式，使其看起來像在氣泡內
    this.btn.style('background', 'transparent');
    this.btn.style('border', 'none');
    this.btn.style('color', 'white');
    this.btn.style('font-weight', 'bold');
    this.btn.style('font-size', '18px');
    this.btn.style('cursor', 'pointer');
    this.btn.style('text-shadow', '2px 2px 4px rgba(0,0,0,0.5)');
  }

  update() {
    // 降低偏移量增加速度，讓動作更緩慢平滑
    this.noiseOffset += 0.005;
    
    // 使用 noise 產生有機的水平與垂直位移，範圍設定在 50 像素內
    this.x = this.baseX + map(noise(this.noiseOffset), 0, 1, -50, 50);
    this.y = this.baseY + map(noise(this.noiseOffset + 1000), 0, 1, -50, 50);
    
    // 額外加上一個 sin 波，產生規律的上下浮動感（模擬水中浮力）
    this.y += sin(frameCount * 0.03 + this.noiseOffset * 10) * 12;
  }

  display() {
    // 繪製氣泡視覺
    push();
    translate(this.x, this.y);
    noFill();
    stroke(255, 255, 255, 150);
    strokeWeight(2);
    circle(0, 0, this.r);
    
    // 繪製隨機的高光
    rotate(this.highlightRot);
    stroke(255, 255, 255, 200);
    strokeWeight(3);
    arc(0, 0, this.r * 0.8, this.r * 0.8, 0, this.highlightLen);
    pop();
    
    // 將 DOM 按鈕位置與氣泡中心同步（考慮到按鈕自身寬度進行位移補償）
    this.btn.position(this.x - 50, this.y - 15);
  }
}

// 新增裝飾用小氣泡類別 (BackgroundBubble)
class BackgroundBubble {
  constructor() {
    this.x = random(width);
    this.y = height + 10;
    this.r = random(8, 20); // 氣泡變大一些
    this.speed = random(1, 3); // 上升速度
    this.maxHeight = random(100, 400); // 往上飄移的最大距離
    this.distanceTraveled = 0;
    this.noiseOffset = random(1000);
    this.alpha = 200;
    this.popping = false; // 是否正在破裂
    this.popTimer = 0;    // 破裂動畫計時器
    this.highlightRot = random(TWO_PI); // 隨機光澤旋轉角度
    this.highlightSize = random(0.3, 1.0); // 隨機光澤大小
  }

  update() {
    if (!this.popping) {
      this.y -= this.speed;
      this.distanceTraveled += this.speed;
      // 加上一點左右晃動感
      this.x += sin(frameCount * 0.05 + this.noiseOffset) * 0.5;

      // 達到高度或接近頂部時觸發破裂
      if (this.distanceTraveled >= this.maxHeight || this.y < 50) {
        this.popping = true;
      }
    } else {
      this.popTimer += 1;
    }
  }

  display() {
    if (!this.popping) {
      // 繪製正常氣泡
      push();
      translate(this.x, this.y);
      rotate(this.highlightRot);
      stroke(255, 255, 255, this.alpha);
      strokeWeight(1);
      noFill();
      circle(0, 0, this.r);
      
      // 繪製主高光與對側的小反光點
      strokeWeight(this.r * 0.1);
      arc(0, 0, this.r * 0.7, this.r * 0.7, 0, this.highlightSize);
      strokeWeight(1);
      point(this.r * 0.2, this.r * 0.2); 
      pop();
    } else {
      // 繪製破裂效果 (快速擴張的圓圈與碎片)
      push();
      translate(this.x, this.y);
      let fade = map(this.popTimer, 0, 10, 150, 0); // 降低初始透明度
      stroke(255, 255, 255, fade);
      noFill();
      strokeWeight(0.5); // 使用更細的線條
      let burstSize = this.r + this.popTimer * 1.5; // 縮小擴張幅度
      circle(0, 0, burstSize); 
      pop();
    }
  }

  isDead() {
    // 當破裂動畫執行約 10 幀後正式移除
    return this.popTimer > 10 || this.y < -20;
  }
}

// 定義海草類別 (Class)
class Seaweed {
  constructor(x, h) {
    this.x = x;
    this.h = h;
    this.offset = random(100); // 隨機初始相位，讓每株海草搖擺不同步
  }

  display() {
    stroke(50, 160, 90, 200); // 海草綠色（帶透明度）
    strokeWeight(10);
    noFill();
    
    beginShape();
    // 使用 curveVertex 繪製平滑的曲線
    for (let i = -1; i <= 11; i++) {
      let step = constrain(i, 0, 10);
      let yPos = height - (step * this.h / 10);
      // 利用 sin 函數隨時間 (frameCount) 改變偏移量，模擬水流搖擺
      let xSway = sin(frameCount * 0.03 + this.offset + step * 0.3) * (step * 4);
      curveVertex(this.x + xSway, yPos);
    }
    endShape();
  }
}

// 新增小魚類別 (Fish)
class Fish {
  constructor() {
    this.reset();
    this.x = random(width); // 初始隨機分散在畫面上
  }

  reset() {
    this.y = random(height * 0.1, height * 0.9);
    this.size = random(10, 25);
    this.speed = random(1, 3);
    this.c = color(random(150, 255), random(100, 200), random(100, 255), 180);
    this.direction = random() > 0.5 ? 1 : -1;
    this.x = this.direction === 1 ? -this.size : width + this.size;
  }

  update() {
    this.x += this.speed * this.direction;
    // 加上一點垂直的波浪運動
    this.y += sin(frameCount * 0.05 + this.x * 0.01) * 0.5;
    
    // 當魚游出畫面後重置位置
    if (this.direction === 1 && this.x > width + this.size) this.reset();
    if (this.direction === -1 && this.x < -this.size) this.reset();
  }

  display() {
    push();
    translate(this.x, this.y);
    if (this.direction === -1) scale(-1, 1); // 如果向左游，翻轉圖像
    fill(this.c);
    noStroke();
    // 畫魚身
    ellipse(0, 0, this.size, this.size * 0.6);
    // 畫魚尾
    triangle(-this.size/2, 0, -this.size * 0.8, -this.size * 0.3, -this.size * 0.8, this.size * 0.3);
    pop();
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  updateProjectLayout();

  // 重新排列氣泡位置
  if (navBubbles.length >= 4) {
    navBubbles[0].baseX = width / 2 - 450;
    navBubbles[1].baseX = width / 2 - 150;
    navBubbles[2].baseX = width / 2 + 150;
    navBubbles[3].baseX = width / 2 + 450;
    for(let b of navBubbles) b.baseY = 150;
  }
}

function updateProjectLayout() {
  // 設定作品視窗大小與位置（約佔畫面一半）
  let w = width * 0.6; 
  let h = height * 0.6;
  let x = (width - w) / 2;
  let y = (height - h) / 2 + 50; 
  
  iframe.position(x, y);
  iframe.size(w, h);
  
  // 關閉按鈕定位在 iframe 的右上角
  closeBtn.position(x + w - 30, y);
}
