const GRID_SIZE = 10;
const MAX_VERTICAL = 6;
const MAX_HORIZONTAL = 6;
const TREASURE_COUNT = 12;

const boardEl = document.getElementById("board");
const columnButtonsEl = document.getElementById("column-buttons");
const rowButtonsEl = document.getElementById("row-buttons");
const columnLabelsEl = document.getElementById("column-labels");
const rowLabelsEl = document.getElementById("row-labels");

const verticalCountEl = document.getElementById("vertical-count");
const horizontalCountEl = document.getElementById("horizontal-count");
const treasuresFoundEl = document.getElementById("treasures-found");
const messageEl = document.getElementById("message");
const restartBtn = document.getElementById("restart-btn");

const gameState = {
  board: [],
  revealedRows: new Set(),
  revealedCols: new Set(),
  remainingVertical: MAX_VERTICAL,
  remainingHorizontal: MAX_HORIZONTAL,
  treasuresFound: 0,
  gameOver: false
};

function createBoard() {
  const board = [];

  for (let row = 0; row < GRID_SIZE; row++) {
    const rowData = [];
    for (let col = 0; col < GRID_SIZE; col++) {
      rowData.push({
        content: "empty",
        found: false
      });
    }
    board.push(rowData);
  }

  placeRandomTreasures(board, TREASURE_COUNT);
  placeRandomRocks(board, 14);

  return board;
}

function placeRandomTreasures(board, count) {
  let placed = 0;

  while (placed < count) {
    const row = Math.floor(Math.random() * GRID_SIZE);
    const col = Math.floor(Math.random() * GRID_SIZE);

    if (board[row][col].content === "empty") {
      board[row][col].content = "treasure";
      placed++;
    }
  }
}

function placeRandomRocks(board, count) {
  let placed = 0;

  while (placed < count) {
    const row = Math.floor(Math.random() * GRID_SIZE);
    const col = Math.floor(Math.random() * GRID_SIZE);

    if (board[row][col].content === "empty") {
      board[row][col].content = "rock";
      placed++;
    }
  }
}

function initLabels() {
  columnLabelsEl.innerHTML = "";
  rowLabelsEl.innerHTML = "";

  for (let i = 0; i < GRID_SIZE; i++) {
    const colLabel = document.createElement("div");
    colLabel.className = "axis-label";
    colLabel.textContent = i + 1;
    columnLabelsEl.appendChild(colLabel);

    const rowLabel = document.createElement("div");
    rowLabel.className = "row-label";
    rowLabel.textContent = i + 1;
    rowLabelsEl.appendChild(rowLabel);
  }
}

function renderButtons() {
  columnButtonsEl.innerHTML = "";
  rowButtonsEl.innerHTML = "";

  for (let col = 0; col < GRID_SIZE; col++) {
    const button = document.createElement("button");
    button.className = "line-btn";
    button.textContent = `Col ${col + 1}`;
    button.disabled =
      gameState.gameOver ||
      gameState.remainingVertical <= 0 ||
      gameState.revealedCols.has(col);

    button.addEventListener("click", () => revealColumn(col));
    columnButtonsEl.appendChild(button);
  }

  for (let row = 0; row < GRID_SIZE; row++) {
    const button = document.createElement("button");
    button.className = "line-btn";
    button.textContent = `Fila ${row + 1}`;
    button.disabled =
      gameState.gameOver ||
      gameState.remainingHorizontal <= 0 ||
      gameState.revealedRows.has(row);

    button.addEventListener("click", () => revealRow(row));
    rowButtonsEl.appendChild(button);
  }
}

function renderBoard() {
  boardEl.innerHTML = "";

  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      const cell = document.createElement("div");
      const data = gameState.board[row][col];

      const rowRevealed = gameState.revealedRows.has(row);
      const colRevealed = gameState.revealedCols.has(col);
      const isFullyRevealed = rowRevealed && colRevealed;
      const isPartiallyRevealed = (rowRevealed || colRevealed) && !isFullyRevealed;

      cell.classList.add("cell");

      if (isFullyRevealed) {
        if (data.content === "treasure") {
          cell.classList.add("revealed-treasure");
          cell.textContent = "💎";
        } else if (data.content === "rock") {
          cell.classList.add("revealed-rock");
          cell.textContent = "🪨";
        } else {
          cell.classList.add("revealed-empty");
          cell.textContent = "";
        }
      } else if (isPartiallyRevealed) {
        cell.classList.add("partial");
        cell.textContent = "";
      } else {
        cell.classList.add("covered");
        cell.textContent = "";
      }

      boardEl.appendChild(cell);
    }
  }
}

function revealColumn(col) {
  if (gameState.gameOver) return;
  if (gameState.remainingVertical <= 0) return;
  if (gameState.revealedCols.has(col)) return;

  gameState.revealedCols.add(col);
  gameState.remainingVertical--;

  setMessage(`Excavaste la columna ${col + 1}.`);
  processRevealedTreasures();
  updateUI();
  checkGameEnd();
}

function revealRow(row) {
  if (gameState.gameOver) return;
  if (gameState.remainingHorizontal <= 0) return;
  if (gameState.revealedRows.has(row)) return;

  gameState.revealedRows.add(row);
  gameState.remainingHorizontal--;

  setMessage(`Excavaste la fila ${row + 1}.`);
  processRevealedTreasures();
  updateUI();
  checkGameEnd();
}

function processRevealedTreasures() {
  let newlyFound = 0;

  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      const cell = gameState.board[row][col];
      const isRevealed =
        gameState.revealedRows.has(row) && gameState.revealedCols.has(col);

      if (isRevealed && cell.content === "treasure" && !cell.found) {
        cell.found = true;
        gameState.treasuresFound++;
        newlyFound++;
      }
    }
  }

  if (newlyFound > 0) {
    setMessage(`¡Encontraste ${newlyFound} tesoro(s)!`);
  }
}

function checkGameEnd() {
  const noMovesLeft =
    gameState.remainingVertical === 0 && gameState.remainingHorizontal === 0;

  if (!noMovesLeft) return;

  gameState.gameOver = true;

  if (gameState.treasuresFound > 0) {
    setMessage(
      `Partida terminada. Encontraste ${gameState.treasuresFound} tesoro(s) de ${TREASURE_COUNT}.`
    );
  } else {
    setMessage("Partida terminada. No encontraste tesoros esta vez.");
  }

  updateUI();
}

function updateStats() {
  verticalCountEl.textContent = gameState.remainingVertical;
  horizontalCountEl.textContent = gameState.remainingHorizontal;
  treasuresFoundEl.textContent = gameState.treasuresFound;
}

function updateUI() {
  updateStats();
  renderButtons();
  renderBoard();
}

function setMessage(text) {
  messageEl.textContent = text;
}

function startGame() {
  gameState.board = createBoard();
  gameState.revealedRows = new Set();
  gameState.revealedCols = new Set();
  gameState.remainingVertical = MAX_VERTICAL;
  gameState.remainingHorizontal = MAX_HORIZONTAL;
  gameState.treasuresFound = 0;
  gameState.gameOver = false;

  initLabels();
  setMessage("Elige filas y columnas para quitar la arena.");
  updateUI();
}

restartBtn.addEventListener("click", startGame);

startGame();