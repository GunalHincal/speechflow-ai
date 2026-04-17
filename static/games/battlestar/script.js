// ===== BattleStar Oyunu =====
(function () {
  const canvas = document.getElementById("battlestarCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const IMG = "/static/games/battlestar/images/";

  const bg        = new Image(); bg.src        = IMG + "arkaplan.png";
  const playerImg = new Image(); playerImg.src = IMG + "player.png";
  const enemyImg  = new Image(); enemyImg.src  = IMG + "enemy.png";
  const bulletImg = new Image(); bulletImg.src = IMG + "player_mermi.png";

  let player, bullets, enemies, score, isPlaying, keys, canShoot, spawnTimer, animId;
  let explosions = [];

  const scoreEl  = document.getElementById("score");
  const startBtn = document.getElementById("battlestarStartBtn");

  function reset() {
    player = {
      x: canvas.width / 2 - 20,
      y: canvas.height - 65,
      w: 40, h: 40,
      speed: 2        // milimetrik hareket için düşük
    };
    bullets    = [];
    enemies    = [];
    explosions = [];
    score      = 0;
    isPlaying  = true;
    keys       = {};
    canShoot   = true;
    scoreEl.textContent = 0;

    if (spawnTimer) clearInterval(spawnTimer);
    spawnTimer = setInterval(spawnEnemy, 1600);

    if (animId) cancelAnimationFrame(animId);
    animId = requestAnimationFrame(loop);
  }

  function spawnEnemy() {
    if (!isPlaying) return;
    const w = 40, h = 40;
    // Düşman tam oyuncunun sola/sağa kayabileceği bölgede spawn olsun
    enemies.push({
      x: w + Math.random() * (canvas.width - w * 2),
      y: -h, w, h,
      speed: 1.0 + score * 0.008   // hız skora göre artar ama yavaş
    });
  }

  function spawnExplosion(x, y) {
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 / 8) * i;
      explosions.push({
        x, y,
        vx: Math.cos(angle) * (2 + Math.random() * 2),
        vy: Math.sin(angle) * (2 + Math.random() * 2),
        life: 20,
        color: ["#ff9800","#f44336","#ffeb3b","#ff5722"][Math.floor(Math.random() * 4)]
      });
    }
  }

  function loop() {
    if (!isPlaying) return;
    animId = requestAnimationFrame(loop);

    // Arka plan
    if (bg.complete && bg.naturalWidth > 0) {
      ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);
    } else {
      // Görsel yüklenmediyse uzay arka planı çiz
      ctx.fillStyle = "#000010";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Oyuncu hareketi — daha hızlı ve akıcı
    if (keys["ArrowLeft"])  player.x -= player.speed;
    if (keys["ArrowRight"]) player.x += player.speed;
    player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));

    // Oyuncu çiz
    if (playerImg.complete && playerImg.naturalWidth > 0) {
      ctx.drawImage(playerImg, player.x, player.y, player.w, player.h);
    } else {
      drawShip(player.x, player.y, player.w, player.h);
    }

    // Mermiler
    bullets = bullets.filter(b => b.y > -20);
    bullets.forEach(b => {
      b.y -= 7;
      if (bulletImg.complete && bulletImg.naturalWidth > 0) {
        ctx.drawImage(bulletImg, b.x, b.y, b.w, b.h);
      } else {
        ctx.fillStyle = "#4ade80";
        ctx.fillRect(b.x, b.y, b.w, b.h);
      }
    });

    // Düşmanlar
    enemies.forEach(e => {
      e.y += e.speed;
      if (enemyImg.complete && enemyImg.naturalWidth > 0) {
        ctx.drawImage(enemyImg, e.x, e.y, e.w, e.h);
      } else {
        drawEnemy(e.x, e.y, e.w, e.h);
      }

      // Mermi çarpışması — margin kaldırıldı, tam hitbox
      bullets.forEach((b, bi) => {
        if (b.x < e.x + e.w &&
            b.x + b.w > e.x &&
            b.y < e.y + e.h &&
            b.y + b.h > e.y) {
          spawnExplosion(e.x + e.w / 2, e.y + e.h / 2);
          bullets.splice(bi, 1);
          e.hit = true;
          score++;
          scoreEl.textContent = score;
        }
      });

      // Oyuncuya çarpma
      if (!e.hit &&
          player.x < e.x + e.w &&
          player.x + player.w > e.x &&
          player.y < e.y + e.h &&
          player.y + player.h > e.y) {
        gameOver();
      }
    });
    enemies = enemies.filter(e => !e.hit && e.y < canvas.height);

    // Patlama efektleri
    explosions.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.life--;
      ctx.globalAlpha = p.life / 20;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
      ctx.globalAlpha = 1;
    });
    explosions = explosions.filter(p => p.life > 0);
  }

  // Görsel yoksa çizilen gemi
  function drawShip(x, y, w, h) {
    ctx.fillStyle = "#4ade80";
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(x + w * 0.4, y + h * 0.6, w * 0.2, h * 0.4);
  }

  function drawEnemy(x, y, w, h) {
    ctx.fillStyle = "#f87171";
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + h);
    ctx.lineTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.closePath();
    ctx.fill();
  }

  function gameOver() {
    isPlaying = false;
    clearInterval(spawnTimer);
    cancelAnimationFrame(animId);

    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#f87171";
    ctx.font = "bold 26px Arial";
    ctx.textAlign = "center";
    ctx.fillText("💥 OYUN BİTTİ", canvas.width / 2, canvas.height / 2 - 24);
    ctx.fillStyle = "#4ade80";
    ctx.font = "18px Arial";
    ctx.fillText("Skor: " + score, canvas.width / 2, canvas.height / 2 + 10);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "13px Arial";
    ctx.fillText("Tekrar oynamak için Başla'ya bas", canvas.width / 2, canvas.height / 2 + 38);
    ctx.textAlign = "left";
    startBtn.style.display = "inline-block";
  }

  document.addEventListener("keydown", (e) => {
    if (window.activeGame !== "battlestar") return;
    if (["ArrowLeft","ArrowRight"," "].includes(e.key)) e.preventDefault();
    keys[e.key] = true;

    if (e.key === " " && canShoot && isPlaying) {
      // Mermi tam ortadan çıksın
      bullets.push({
        x: player.x + player.w / 2 - 5,
        y: player.y,
        w: 10, h: 20
      });
      canShoot = false;
      setTimeout(() => { canShoot = true; }, 250);
    }
  });
  document.addEventListener("keyup", (e) => { keys[e.key] = false; });

  startBtn.addEventListener("click", () => {
    startBtn.style.display = "none";
    reset();
  });

  window._battlestarStop = function () {
    isPlaying = false;
    clearInterval(spawnTimer);
    cancelAnimationFrame(animId);
    keys = {};
    startBtn.style.display = "inline-block";
    ctx.fillStyle = "#000010";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#4ade80";
    ctx.font = "bold 16px Arial";
    ctx.textAlign = "center";
    ctx.fillText("▶ Başla butonuna bas", canvas.width / 2, canvas.height / 2);
    ctx.textAlign = "left";
  };

  // İlk idle ekranı
  bg.onload = () => {
    ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#4ade80";
    ctx.font = "bold 16px Arial";
    ctx.textAlign = "center";
    ctx.fillText("▶ Başla butonuna bas", canvas.width / 2, canvas.height / 2);
    ctx.textAlign = "left";
  };
  bg.onerror = () => {
    ctx.fillStyle = "#000010";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#4ade80";
    ctx.font = "bold 16px Arial";
    ctx.textAlign = "center";
    ctx.fillText("▶ Başla butonuna bas", canvas.width / 2, canvas.height / 2);
    ctx.textAlign = "left";
  };
})();
