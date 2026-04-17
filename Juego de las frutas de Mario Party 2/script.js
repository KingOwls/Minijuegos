const TARGET_FRUITS = 10;

const fruitCountEl = document.getElementById("fruit-count");
const turnPlayerEl = document.getElementById("turn-player");
const gameStateEl = document.getElementById("game-state");
const player1WinsEl = document.getElementById("player-1-wins");
const player2WinsEl = document.getElementById("player-2-wins");
const player1Card = document.getElementById("player-1-card");
const player2Card = document.getElementById("player-2-card");

const messageBox = document.getElementById("message-box");
const diceValueEl = document.getElementById("dice-value");
const rollBtn = document.getElementById("roll-btn");
const stopBtn = document.getElementById("stop-btn");
const restartBtn = document.getElementById("restart-btn");
const trackEl = document.getElementById("track");

const gameState = {
  fruits: 0,
  currentPlayer: 1,
  player1Wins: 0,
  player2Wins: 0,
  rolling: false,
  currentDiceValue: 1,
  rollInterval: null,
  gameOver: false
};

function setMessage(text, type = "") {
  messageBox.textContent = text;
  messageBox.classList.remove("lose", "safe");
  if (type) {
    messageBox.classList.add(type);
  }
}

function updatePlayerCards() {
  player1Card.classList.toggle("active-player", gameState.currentPlayer === 1 && !gameState.gameOver);
  player2Card.classList.toggle("active-player", gameState.currentPlayer === 2 && !gameState.gameOver);
}

function updateStats() {
  fruitCountEl.textContent = gameState.fruits;
  turnPlayerEl.textContent = `Jugador ${gameState.currentPlayer}`;
  gameStateEl.textContent = gameState.gameOver ? "Finalizado" : "Activo";
  player1WinsEl.textContent = gameState.player1Wins;
  player2WinsEl.textContent = gameState.player2Wins;
  updatePlayerCards();
}

function renderTrack() {
  trackEl.innerHTML = "";

  for (let i = 1; i <= TARGET_FRUITS; i++) {
    const cell = document.createElement("div");
    cell.className = "track-cell fruit-cell";

    if (gameState.fruits === i) {
      cell.classList.add("active");
    }

    cell.innerHTML = `
      <div class="track-number">${i}</div>
      <div class="track-icon">🍎</div>
    `;

    trackEl.appendChild(cell);
  }

  const honeyCell = document.createElement("div");
  honeyCell.className = "track-cell honey-cell";

  if (gameState.fruits >= TARGET_FRUITS) {
    honeyCell.classList.add("active");
  }

  honeyCell.innerHTML = `
    <div class="track-number">Panal</div>
    <div class="track-icon">🍯</div>
  `;

  trackEl.appendChild(honeyCell);
}

function switchTurn() {
  gameState.currentPlayer = gameState.currentPlayer === 1 ? 2 : 1;
}

function startRolling() {
  if (gameState.gameOver || gameState.rolling) return;

  gameState.rolling = true;
  rollBtn.disabled = true;
  stopBtn.disabled = false;

  setMessage(`El Jugador ${gameState.currentPlayer} está girando el dado...`);
  gameState.rollInterval = setInterval(() => {
    gameState.currentDiceValue = gameState.currentDiceValue === 1 ? 2 : 1;
    diceValueEl.textContent = gameState.currentDiceValue;
  }, 120);
}

function stopRolling() {
  if (!gameState.rolling || gameState.gameOver) return;

  clearInterval(gameState.rollInterval);
  gameState.rollInterval = null;
  gameState.rolling = false;

  stopBtn.disabled = true;
  rollBtn.disabled = false;

  const result = gameState.currentDiceValue;
  const actingPlayer = gameState.currentPlayer;

  gameState.fruits += result;

  if (gameState.fruits >= TARGET_FRUITS) {
    gameState.gameOver = true;
    rollBtn.disabled = true;

    const winner = actingPlayer === 1 ? 2 : 1;

    if (winner === 1) {
      gameState.player1Wins++;
    } else {
      gameState.player2Wins++;
    }

    setMessage(
      `El Jugador ${actingPlayer} tomó ${result} fruta(s) y cayó en el panal. ¡Gana el Jugador ${winner}!`,
      "lose"
    );
  } else {
    setMessage(
      `El Jugador ${actingPlayer} tomó ${result} fruta(s). Ahora hay ${gameState.fruits} frutas. Turno del Jugador ${actingPlayer === 1 ? 2 : 1}.`,
      "safe"
    );

    switchTurn();
  }

  updateStats();
  renderTrack();
}

function restartGame() {
  if (gameState.rollInterval) {
    clearInterval(gameState.rollInterval);
  }

  gameState.fruits = 0;
  gameState.currentPlayer = 1;
  gameState.rolling = false;
  gameState.currentDiceValue = 1;
  gameState.rollInterval = null;
  gameState.gameOver = false;

  diceValueEl.textContent = "?";
  rollBtn.disabled = false;
  stopBtn.disabled = true;

  setMessage("Turno del Jugador 1. Pulsa \"Girar dado\".");
  updateStats();
  renderTrack();
}

rollBtn.addEventListener("click", startRolling);
stopBtn.addEventListener("click", stopRolling);
restartBtn.addEventListener("click", restartGame);

restartGame();