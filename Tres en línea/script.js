const WIN_PATTERNS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
];

const modeLabel = document.getElementById("mode-label");
const turnLabel = document.getElementById("turn-label");
const stateLabel = document.getElementById("state-label");
const messageBox = document.getElementById("message-box");

const pvpBtn = document.getElementById("pvp-btn");
const aiBtn = document.getElementById("ai-btn");

const scoreXName = document.getElementById("score-x-name");
const scoreOName = document.getElementById("score-o-name");
const scoreXEl = document.getElementById("score-x");
const scoreOEl = document.getElementById("score-o");
const scoreDrawEl = document.getElementById("score-draw");

const restartRoundBtn = document.getElementById("restart-round-btn");
const resetAllBtn = document.getElementById("reset-all-btn");

const cells = document.querySelectorAll(".cell");

const gameState = {
  board: Array(9).fill(""),
  currentPlayer: "X",
  gameOver: false,
  mode: "pvp",
  scores: {
    X: 0,
    O: 0,
    draw: 0
  }
};

function setMessage(text) {
  messageBox.textContent = text;
}

function updateLabels() {
  modeLabel.textContent =
    gameState.mode === "pvp" ? "Jugador vs Jugador" : "Jugador vs IA";

  turnLabel.textContent = gameState.gameOver ? "-" : gameState.currentPlayer;
  stateLabel.textContent = gameState.gameOver ? "Finalizado" : "Activo";

  scoreXName.textContent = "Jugador X";
  scoreOName.textContent = gameState.mode === "pvp" ? "Jugador O" : "IA";

  scoreXEl.textContent = gameState.scores.X;
  scoreOEl.textContent = gameState.scores.O;
  scoreDrawEl.textContent = gameState.scores.draw;
}

function renderBoard() {
  cells.forEach((cell, index) => {
    const value = gameState.board[index];
    cell.textContent = value;
    cell.classList.remove("x", "o", "winner");

    if (value === "X") cell.classList.add("x");
    if (value === "O") cell.classList.add("o");

    cell.disabled = gameState.gameOver || value !== "";
  });
}

function highlightWinner(pattern) {
  pattern.forEach(index => {
    cells[index].classList.add("winner");
  });
}

function checkWinner(board) {
  for (const pattern of WIN_PATTERNS) {
    const [a, b, c] = pattern;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return {
        winner: board[a],
        pattern
      };
    }
  }

  if (board.every(cell => cell !== "")) {
    return {
      winner: "draw",
      pattern: []
    };
  }

  return null;
}

function switchPlayer() {
  gameState.currentPlayer = gameState.currentPlayer === "X" ? "O" : "X";
}

function makeMove(index, player) {
  if (gameState.board[index] !== "" || gameState.gameOver) return false;

  gameState.board[index] = player;
  renderBoard();

  const result = checkWinner(gameState.board);

  if (result) {
    gameState.gameOver = true;

    if (result.winner === "draw") {
      gameState.scores.draw++;
      setMessage("Empate. Nadie gana esta ronda.");
    } else {
      gameState.scores[result.winner]++;
      highlightWinner(result.pattern);

      if (gameState.mode === "ai" && result.winner === "O") {
        setMessage("La IA gana esta ronda.");
      } else if (gameState.mode === "ai" && result.winner === "X") {
        setMessage("¡Ganaste la ronda!");
      } else {
        setMessage(`El jugador ${result.winner} gana la ronda.`);
      }
    }

    updateLabels();
    return true;
  }

  switchPlayer();
  updateLabels();

  if (gameState.mode === "ai") {
    if (gameState.currentPlayer === "O") {
      setMessage("Turno de la IA...");
    } else {
      setMessage("Tu turno. Elige una casilla.");
    }
  } else {
    setMessage(`Turno del jugador ${gameState.currentPlayer}.`);
  }

  return true;
}

function getAvailableMoves(board) {
  return board
    .map((value, index) => (value === "" ? index : null))
    .filter(value => value !== null);
}

function getWinningMove(player) {
  const availableMoves = getAvailableMoves(gameState.board);

  for (const move of availableMoves) {
    const testBoard = [...gameState.board];
    testBoard[move] = player;
    const result = checkWinner(testBoard);

    if (result && result.winner === player) {
      return move;
    }
  }

  return null;
}

function getAiMove() {
  const winningMove = getWinningMove("O");
  if (winningMove !== null) return winningMove;

  const blockingMove = getWinningMove("X");
  if (blockingMove !== null) return blockingMove;

  if (gameState.board[4] === "") return 4;

  const corners = [0, 2, 6, 8].filter(index => gameState.board[index] === "");
  if (corners.length > 0) {
    return corners[Math.floor(Math.random() * corners.length)];
  }

  const availableMoves = getAvailableMoves(gameState.board);
  return availableMoves[Math.floor(Math.random() * availableMoves.length)];
}

function aiTurn() {
  if (gameState.gameOver || gameState.currentPlayer !== "O") return;

  const aiMove = getAiMove();

  setTimeout(() => {
    makeMove(aiMove, "O");
  }, 500);
}

function handleCellClick(index) {
  if (gameState.gameOver) return;

  if (gameState.mode === "ai" && gameState.currentPlayer === "O") return;

  const moved = makeMove(index, gameState.currentPlayer);

  if (moved && gameState.mode === "ai" && !gameState.gameOver && gameState.currentPlayer === "O") {
    aiTurn();
  }
}

function resetRound() {
  gameState.board = Array(9).fill("");
  gameState.currentPlayer = "X";
  gameState.gameOver = false;

  renderBoard();
  updateLabels();

  if (gameState.mode === "ai") {
    setMessage("Tu turno. Elige una casilla.");
  } else {
    setMessage("Turno del jugador X.");
  }
}

function resetAll() {
  gameState.scores = {
    X: 0,
    O: 0,
    draw: 0
  };
  resetRound();
}

function setMode(mode) {
  gameState.mode = mode;

  pvpBtn.classList.toggle("active", mode === "pvp");
  aiBtn.classList.toggle("active", mode === "ai");

  resetAll();
}

cells.forEach(cell => {
  cell.addEventListener("click", () => {
    const index = Number(cell.dataset.index);
    handleCellClick(index);
  });
});

pvpBtn.addEventListener("click", () => setMode("pvp"));
aiBtn.addEventListener("click", () => setMode("ai"));
restartRoundBtn.addEventListener("click", resetRound);
resetAllBtn.addEventListener("click", resetAll);

renderBoard();
updateLabels();
setMessage("Elige un modo y comienza la partida.");