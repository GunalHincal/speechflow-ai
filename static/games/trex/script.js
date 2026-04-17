// ===== T-Rex Koşu Oyunu =====
(function () {
  const canvas = document.getElementById("trexCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const W = canvas.width;   // 800
  const H = canvas.height;  // 280
  const GROUND = H - 32;

  let state = "idle";
  let score = 0;
  let highScore = 0;
  let speed = 3;
  let frameCount = 0;
  let animId;

  // Dino boyutları güncellendi — piksel başına 3px
  const PX = 3;
  const DINO_W = 18 * PX;  // 54
  const DINO_H = 20 * PX;  // 60

  const dino = {
    x: 70,
    y: GROUND - DINO_H,
    w: DINO_W,
    h: DINO_H,
    vy: 0,
    jumping: false,
    legPhase: 0,
    frame: 0
  };

  let obstacles = [];
  let clouds = [];
  let stars = [];

  const scoreEl = document.getElementById("trexScore");
  const highEl  = document.getElementById("trexHigh");
  const hintEl  = document.getElementById("trexHint");

  // ---- Pixel art dino ----
  // 18x20 grid, 1=body, 2=eye, 3=leg
  const DINO_BODY = [
    [0,0,0,0,0,0,1,1,1,1,1,1,0,0,0,0,0,0],
    [0,0,0,0,0,1,1,1,1,1,1,1,1,0,0,0,0,0],
    [0,0,0,0,0,1,1,1,2,1,1,1,1,0,0,0,0,0],
    [0,0,0,0,0,1,1,1,1,1,1,1,1,1,0,0,0,0],
    [0,0,0,0,0,1,1,1,1,1,1,1,1,1,0,0,0,0],
    [0,0,0,0,0,1,1,1,1,1,0,0,0,0,0,0,0,0],
    [0,0,0,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0],
    [0,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0],
    [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0],
    [0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0],
    [0,0,0,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0],
    [0,0,0,1,1,1,0,0,0,1,1,1,0,0,0,0,0,0],
    [0,0,0,1,1,1,0,0,0,1,1,1,0,0,0,0,0,0],
  ];

  // Bacak animasyon frame'leri
  const LEGS_A = [
    [0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0],
    [0,0,0,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0],
  ];

  const LEGS_B = [
    [0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0],
    [0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0],
  ];

  const LEGS_JUMP = [
    [0,0,0,1,1,1,0,0,1,1,1,0,0,0,0,0,0,0],
    [0,0,0,0,1,1,0,0,1,1,0,0,0,0,0,0,0,0],
    [0,0,0,0,1,1,1,1,1,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  ];

  function drawDino() {
    const ox = dino.x;
    const oy = dino.y;
    const legs = dino.jumping ? LEGS_JUMP
               : (dino.legPhase % 2 < 1 ? LEGS_A : LEGS_B);

    // Gövde
    for (let row = 0; row < DINO_BODY.length; row++) {
      for (let col = 0; col < DINO_BODY[row].length; col++) {
        const v = DINO_BODY[row][col];
        if (v === 0) continue;
        if (v === 2) {
          ctx.fillStyle = "#fff";
          ctx.fillRect(ox + col * PX, oy + row * PX, PX, PX);
          ctx.fillStyle = "#111";
          ctx.fillRect(ox + col * PX + 1, oy + row * PX + 1, PX - 1, PX - 1);
        } else {
          ctx.fillStyle = "#535353";
          ctx.fillRect(ox + col * PX, oy + row * PX, PX, PX);
        }
      }
    }

    // Bacaklar
    const legOffset = DINO_BODY.length;
    for (let row = 0; row < legs.length; row++) {
      for (let col = 0; col < legs[row].length; col++) {
        if (!legs[row][col]) continue;
        ctx.fillStyle = "#535353";
        ctx.fillRect(ox + col * PX, oy + (legOffset + row) * PX, PX, PX);
      }
    }
  }

  function drawCactus(obs) {
    const { x, y, w, h } = obs;
    ctx.fillStyle = "#2d6a4f";
    const sw = Math.floor(w * 0.28);
    const sx = x + Math.floor((w - sw) / 2);
    ctx.fillRect(sx, y, sw, h);
    // Sol kol
    ctx.fillRect(x, y + h * 0.25, w * 0.36, h * 0.2);
    ctx.fillRect(x, y + h * 0.08, w * 0.12, h * 0.2);
    // Sağ kol
    ctx.fillRect(x + w * 0.64, y + h * 0.3, w * 0.36, h * 0.2);
    ctx.fillRect(x + w * 0.88, y + h * 0.12, w * 0.12, h * 0.2);
    // Koyu gölge
    ctx.fillStyle = "#1a4a33";
    ctx.fillRect(sx + sw * 0.6, y, sw * 0.4, h);
  }

  function drawGround() {
    ctx.fillStyle = "#888";
    ctx.fillRect(0, GROUND, W, 2);
    ctx.fillStyle = "#bbb";
    for (let i = 0; i < 8; i++) {
      const rx = ((frameCount * speed * 0.4 + i * 120) % (W + 20));
      const rw = 4 + (i % 3) * 2;
      ctx.fillRect(rx, GROUND + 5, rw, 2);
    }
    // İkinci kum çizgisi
    ctx.fillStyle = "#ccc";
    for (let i = 0; i < 5; i++) {
      const rx = ((frameCount * speed * 0.25 + i * 190 + 60) % (W + 20));
      ctx.fillRect(rx, GROUND + 10, 6, 1);
    }
  }

  function drawCloud(c) {
    ctx.fillStyle = "#d1d5db";
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, c.rw, c.rh, 0, 0, Math.PI * 2);
    ctx.ellipse(c.x + c.rw * 0.7, c.y - 4, c.rw * 0.65, c.rh * 0.75, 0, 0, Math.PI * 2);
    ctx.ellipse(c.x - c.rw * 0.5, c.y - 2, c.rw * 0.5, c.rh * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawBackground() {
    ctx.fillStyle = "#f5f5f5";
    ctx.fillRect(0, 0, W, H);
  }

  function drawScoreOnCanvas() {
    ctx.fillStyle = "#9ca3af";
    ctx.font = "bold 14px 'Courier New', monospace";
    ctx.textAlign = "right";
    ctx.fillText(String(score).padStart(5, "0"), W - 12, 20);
    if (highScore > 0) {
      ctx.fillStyle = "#c4b5fd";
      ctx.fillText("HI " + String(highScore).padStart(5, "0"), W - 100, 20);
    }
    ctx.textAlign = "left";
  }

  // ---- Oyun mantığı ----

  function spawnObstacle() {
    const h = 28 + Math.random() * 36;
    const w = 20 + Math.random() * 16;
    const twin = score > 400 && Math.random() < 0.28;
    obstacles.push({ x: W + 10, y: GROUND - h, w, h });
    if (twin) {
      obstacles.push({ x: W + 10 + w + 20 + Math.random() * 10, y: GROUND - h * 0.8, w: w * 0.75, h: h * 0.8 });
    }
  }

  function spawnCloud() {
    clouds.push({ x: W + 60, y: 18 + Math.random() * 50, rw: 28 + Math.random() * 22, rh: 10 + Math.random() * 7 });
  }

  function collides(a, obs) {
    const mg = 9;
    return a.x + mg < obs.x + obs.w &&
           a.x + a.w - mg > obs.x &&
           a.y + mg < obs.y + obs.h &&
           a.y + a.h - mg > obs.y;
  }

  function loop() {
    if (state !== "running") return;
    animId = requestAnimationFrame(loop);
    frameCount++;

    // Hız: yavaş başla, yavaş artar
    speed = 3 + Math.floor(score / 200) * 0.5;
    if (speed > 9) speed = 9;

    drawBackground();

    if (frameCount % 110 === 0) spawnCloud();
    clouds.forEach(c => { c.x -= 1.0; });
    clouds = clouds.filter(c => c.x + c.rw * 2 > 0);
    clouds.forEach(drawCloud);

    drawGround();

    // Kaktüs spawn — seyrek başlar
    const minGap = Math.max(280, 520 - Math.floor(score / 100) * 15);
    if (obstacles.length === 0 ||
        obstacles[obstacles.length - 1].x < W - (minGap + Math.random() * 300)) {
      spawnObstacle();
    }

    obstacles.forEach(o => { o.x -= speed; });
    obstacles = obstacles.filter(o => o.x + o.w > 0);
    obstacles.forEach(drawCactus);

    // Dinozor fiziği
    dino.vy += 0.58;   // düşük yerçekimi = daha uzun zıplama
    dino.y  += dino.vy;
    const groundY = GROUND - dino.h;
    if (dino.y >= groundY) {
      dino.y = groundY;
      dino.vy = 0;
      dino.jumping = false;
    }
    if (!dino.jumping) dino.legPhase += 0.18;

    for (const obs of obstacles) {
      if (collides(dino, obs)) { killDino(); return; }
    }

    drawDino();
    drawScoreOnCanvas();

    score++;
    scoreEl.textContent = score;
  }

  function jump() {
    if (state === "idle" || state === "dead") { startGame(); return; }
    if (!dino.jumping) {
      dino.vy = -14;   // daha güçlü zıplama
      dino.jumping = true;
    }
  }

  function startGame() {
    if (animId) cancelAnimationFrame(animId);
    state = "running";
    score = 0; speed = 3; frameCount = 0;
    obstacles = []; clouds = [];
    dino.y = GROUND - dino.h;
    dino.vy = 0; dino.jumping = false; dino.legPhase = 0;
    scoreEl.textContent = 0;
    if (hintEl) hintEl.textContent = window.T ? window.T.trexRunHint : "SPACE veya ↑ zıpla  |  Mobil: dokun";
    animId = requestAnimationFrame(loop);
  }

  function killDino() {
    state = "dead";
    cancelAnimationFrame(animId);
    if (score > highScore) { highScore = score; if (highEl) highEl.textContent = highScore; }
    drawBackground();
    clouds.forEach(drawCloud);
    drawGround();
    obstacles.forEach(drawCactus);
    drawDino();
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#ef4444";
    ctx.font = "bold 20px Arial";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", W / 2, H / 2 - 12);
    ctx.fillStyle = "#4ade80";
    ctx.font = "13px Arial";
    ctx.fillText("Skor: " + score + "  —  SPACE veya dokun", W / 2, H / 2 + 12);
    ctx.textAlign = "left";
    if (hintEl) hintEl.textContent = window.T ? window.T.trexRestartHint : "SPACE veya ekrana dokun — yeniden başla";
  }

  function drawIdleScreen() {
    drawBackground();
    drawGround();
    dino.y = GROUND - dino.h;
    drawDino();
    ctx.fillStyle = "#6b7280";
    ctx.font = "14px Arial";
    ctx.textAlign = "center";
    ctx.fillText("SPACE veya ↑ — başlamak için  |  Mobil: ekrana dokun", W / 2, 32);
    ctx.textAlign = "left";
  }

  document.addEventListener("keydown", (e) => {
    if (window.activeGame !== "trex") return;
    if (e.code === "Space" || e.code === "ArrowUp") { e.preventDefault(); jump(); }
  });
  canvas.addEventListener("click", jump);
  canvas.addEventListener("touchstart", (e) => { e.preventDefault(); jump(); }, { passive: false });

  window._trexStop = function () {
    state = "idle";
    cancelAnimationFrame(animId);
    score = 0; obstacles = []; clouds = [];
    scoreEl.textContent = 0;
    if (hintEl) hintEl.textContent = window.T ? window.T.trexStartHint : "SPACE veya ↑ tuşuna bas — başlamak için  |  Mobil: ekrana dokun";
    drawIdleScreen();
  };

  drawIdleScreen();
})();
