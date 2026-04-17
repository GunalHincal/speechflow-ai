document.addEventListener("DOMContentLoaded", () => {
  const cells      = document.querySelectorAll(".cell");
  const statusText = document.getElementById("gameStatus");
  const resetBtn   = document.getElementById("resetButton");
  const levelSel   = document.getElementById("levelSelect");

  const HUMAN = "O";
  const AI    = "X";
  const WINS  = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

  let board, gameOver, firstPlayer, currentTurn;

  // ---- Minimax ----
  function checkWinB(b, p) {
    return WINS.some(line => line.every(i => b[i] === p));
  }

  function minimax(b, depth, isMax) {
    if (checkWinB(b, AI))    return 10 - depth;
    if (checkWinB(b, HUMAN)) return depth - 10;
    const empty = b.reduce((a, v, i) => (v === "" ? [...a, i] : a), []);
    if (empty.length === 0)  return 0;

    if (isMax) {
      let best = -Infinity;
      for (const i of empty) {
        b[i] = AI;
        best = Math.max(best, minimax(b, depth + 1, false));
        b[i] = "";
      }
      return best;
    } else {
      let best = Infinity;
      for (const i of empty) {
        b[i] = HUMAN;
        best = Math.min(best, minimax(b, depth + 1, true));
        b[i] = "";
      }
      return best;
    }
  }

  function getBestMinimax() {
    const empty = board.reduce((a, v, i) => (v === "" ? [...a, i] : a), []);
    let bestScore = -Infinity, bestMove = empty[0];
    for (const i of empty) {
      board[i] = AI;
      const s = minimax(board, 0, false);
      board[i] = "";
      if (s > bestScore) { bestScore = s; bestMove = i; }
    }
    return bestMove;
  }

  function getMove(level) {
    const empty = board.reduce((a, v, i) => (v === "" ? [...a, i] : a), []);
    if (level === "easy")   return empty[Math.floor(Math.random() * empty.length)];
    if (level === "medium") return Math.random() < 0.65 ? getBestMinimax() : empty[Math.floor(Math.random() * empty.length)];
    return getBestMinimax(); // hard — tam minimax
  }

  // ---- UI ----
  function updateBoard() {
    board.forEach((val, idx) => {
      const cell = cells[idx];
      cell.textContent = val;
      cell.classList.remove("green", "blue");
      if (val === AI)    cell.classList.add("green");
      if (val === HUMAN) cell.classList.add("blue");
    });
  }

  function highlightWin(player) {
    const line = WINS.find(l => l.every(i => board[i] === player));
    if (!line) return;
    line.forEach(i => cells[i].classList.add("win-cell"));
  }

  function showVictory() {
    statusText.classList.add("win");
    statusText.innerHTML = window.T ? window.T.xoxWin  || "Kazandınız!! 🎉" : "Kazandınız!! 🎉";
    highlightWin(HUMAN);
    const end = Date.now() + 3000;
    (function frame() {
      confetti({ particleCount: 3, angle: 90, spread: 55, origin: { x: 0.1, y: 0 } });
      confetti({ particleCount: 3, angle: 90, spread: 55, origin: { x: 0.9, y: 0 } });
      confetti({ particleCount: 10, spread: 360, origin: { x: 0.5, y: 0 } });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  }

  function showDefeat() {
    statusText.classList.add("lose");
    statusText.innerHTML = window.T ? window.T.xoxLose || "Kaybettiniz.. 😢" : "Kaybettiniz.. 😢";
    highlightWin(AI);
    const end = Date.now() + 2000;
    (function rain() {
      confetti({ particleCount: 8, angle: 90, spread: 60, origin: { x: Math.random(), y: 0 }, colors: ["#ff0000","#ff1744"] });
      if (Date.now() < end) requestAnimationFrame(rain);
    })();
  }

  function showDraw() {
    statusText.classList.add("draw");
    statusText.innerHTML = window.T ? window.T.xoxDraw || "Berabere 😐" : "Berabere 😐";
  }

  function aiMove() {
    if (gameOver) return;
    const move = getMove(levelSel.value);
    board[move] = AI;
    updateBoard();
    if (checkWinB(board, AI)) {
      showDefeat(); gameOver = true; firstPlayer = AI;
    } else if (!board.includes("")) {
      showDraw(); gameOver = true;
    } else {
      currentTurn = HUMAN;
    }
  }

  cells.forEach(cell => {
    cell.addEventListener("click", () => {
      const idx = parseInt(cell.dataset.index);
      if (board[idx] !== "" || gameOver || currentTurn !== HUMAN) return;
      board[idx] = HUMAN;
      updateBoard();
      if (checkWinB(board, HUMAN)) {
        showVictory(); gameOver = true; firstPlayer = HUMAN;
      } else if (!board.includes("")) {
        showDraw(); gameOver = true;
      } else {
        currentTurn = AI;
        setTimeout(aiMove, 450);
      }
    });
  });

  function resetGame() {
    board = Array(9).fill("");
    gameOver = false;
    currentTurn = firstPlayer;
    statusText.textContent = "";
    statusText.className = "";
    cells.forEach(c => c.classList.remove("win-cell"));
    updateBoard();
    if (currentTurn === AI) setTimeout(aiMove, 450);
  }

  resetBtn.addEventListener("click", resetGame);

  firstPlayer  = HUMAN;
  currentTurn  = HUMAN;
  board        = Array(9).fill("");
  gameOver     = false;
  resetGame();
});
