// ===== Snake Oyunu =====
(function () {
  const canvas = document.getElementById("snakeCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const BOX  = 20;
  const COLS = canvas.width  / BOX;   // 20
  const ROWS = canvas.height / BOX;   // 28

  // Yeşil tonları — baştan sona soluklaşan spectrum
  const GREENS = [
    "#00ff88","#00e676","#4ade80","#22c55e","#16a34a",
    "#86efac","#34d399","#10b981","#6ee7b7","#a7f3d0",
    "#bbf7d0","#69f0ae","#1de9b6","#64ffda","#b9f6ca",
    "#c8e6c9","#a5d6a7","#81c784","#66bb6a","#43a047"
  ];

  function pickGreen() {
    return GREENS[Math.floor(Math.random() * GREENS.length)];
  }

  function randomFood(snakeBody) {
    let pos;
    do {
      pos = {
        x: Math.floor(Math.random() * (COLS - 2) + 1) * BOX,
        y: Math.floor(Math.random() * (ROWS - 2) + 1) * BOX,
        color: GREENS[Math.floor(Math.random() * 5)]  // parçıl yemek rengi
      };
    } while (snakeBody.some(s => s.x === pos.x && s.y === pos.y));
    return pos;
  }

  let score, snake, direction, food, gameLoop, running, animTick;

  const scoreEl    = document.getElementById("snakeScore");
  const startBtn   = document.getElementById("snakeStartBtn");
  const restartBtn = document.getElementById("snakeRestartBtn");

  function init() {
    score     = 0;
    direction = "RIGHT";
    snake     = [{ x: 9 * BOX, y: 14 * BOX, color: "#4ade80" }];
    food      = randomFood(snake);
    running   = false;
    animTick  = 0;
    scoreEl.textContent = 0;
    drawIdle();
  }

  function drawGrid() {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? "#000a18" : "#001030";
        ctx.fillRect(c * BOX, r * BOX, BOX, BOX);
        ctx.strokeStyle = "rgba(0,200,100,0.07)";
        ctx.lineWidth = 0.4;
        ctx.strokeRect(c * BOX, r * BOX, BOX, BOX);
      }
    }
  }

  function drawFood() {
    const { x, y, color } = food;
    const now = Date.now() / 300;
    const glow = Math.abs(Math.sin(now)) * 0.6 + 0.4;

    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur  = 10 * glow;
    ctx.fillStyle   = color;
    ctx.fillRect(x + 3, y + 3, BOX - 6, BOX - 6);
    ctx.restore();

    // Parlak köşe
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.fillRect(x + 4, y + 4, 4, 4);
  }

  function draw() {
    animTick++;
    drawGrid();

    // Yılan — her segment farklı yeşil tonu
    snake.forEach((seg, i) => {
      ctx.save();
      ctx.shadowColor = seg.color;
      ctx.shadowBlur  = i === 0 ? 8 : 3;
      ctx.fillStyle   = seg.color;
      ctx.fillRect(seg.x + 1, seg.y + 1, BOX - 2, BOX - 2);
      ctx.restore();

      // Baş için göz
      if (i === 0) {
        ctx.fillStyle = "#000";
        const ex = direction === "LEFT"  ? seg.x + 3  :
                   direction === "RIGHT" ? seg.x + 13 :
                   direction === "UP"    ? seg.x + 13 : seg.x + 3;
        const ey = direction === "UP"    ? seg.y + 3  :
                   direction === "DOWN"  ? seg.y + 13 : seg.y + 7;
        ctx.fillRect(ex, ey, 4, 4);
        ctx.fillStyle = "#fff";
        ctx.fillRect(ex + 1, ey + 1, 2, 2);
      } else {
        // Segment parlama
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        ctx.fillRect(seg.x + 2, seg.y + 2, BOX * 0.35, BOX * 0.35);
      }
    });

    drawFood();

    // Hareket
    const head = {
      x: snake[0].x, y: snake[0].y,
      color: GREENS[animTick % GREENS.length]
    };
    if (direction === "LEFT")  head.x -= BOX;
    if (direction === "RIGHT") head.x += BOX;
    if (direction === "UP")    head.y -= BOX;
    if (direction === "DOWN")  head.y += BOX;

    if (head.x < 0 || head.x >= canvas.width ||
        head.y < 0 || head.y >= canvas.height ||
        snake.some(s => s.x === head.x && s.y === head.y)) {
      clearInterval(gameLoop);
      running = false;
      startBtn.style.display = "none";
      restartBtn.style.display = "block";
      drawGameOver();
      return;
    }

    if (head.x === food.x && head.y === food.y) {
      score++;
      scoreEl.textContent = score;
      food = randomFood(snake);
    } else {
      snake.pop();
    }
    snake.unshift(head);
  }

  function drawGameOver() {
    ctx.fillStyle = "rgba(0,0,0,0.6)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#f87171";
    ctx.font = "bold 22px Arial";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 12);
    ctx.fillStyle = "#4ade80";
    ctx.font = "15px Arial";
    ctx.fillText("Skor: " + score, canvas.width / 2, canvas.height / 2 + 14);
    ctx.textAlign = "left";
  }

  function drawIdle() {
    drawGrid();
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#4ade80";
    ctx.font = "bold 15px Arial";
    ctx.textAlign = "center";
    ctx.fillText("▶ Başla butonuna bas", canvas.width / 2, canvas.height / 2);
    ctx.textAlign = "left";
  }

  startBtn.addEventListener("click", () => {
    startBtn.style.display = "none";
    restartBtn.style.display = "none";
    running = true;
    gameLoop = setInterval(draw, 195);
  });

  restartBtn.addEventListener("click", () => {
    clearInterval(gameLoop);
    init();
    startBtn.style.display = "none";
    restartBtn.style.display = "none";
    running = true;
    gameLoop = setInterval(draw, 195);
  });

  document.addEventListener("keydown", (e) => {
    if (window.activeGame !== "snake") return;
    if (["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)) e.preventDefault();
    if (e.key === "ArrowLeft"  && direction !== "RIGHT") direction = "LEFT";
    if (e.key === "ArrowRight" && direction !== "LEFT")  direction = "RIGHT";
    if (e.key === "ArrowUp"    && direction !== "DOWN")  direction = "UP";
    if (e.key === "ArrowDown"  && direction !== "UP")    direction = "DOWN";
  });

  window._snakeStop = function () {
    clearInterval(gameLoop);
    running = false;
    startBtn.style.display = "block";
    restartBtn.style.display = "none";
    init();
  };

  init();
})();
