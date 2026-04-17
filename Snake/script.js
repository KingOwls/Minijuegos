const BOARD_SIZE = 8;
const INITIAL_SPEED = 260;
const MIN_SPEED = 100;
const SPEED_STEP = 8;

const boardEl = document.getElementById("board");
const scoreEl = document.getElementById("score");
const bestScoreEl = document.getElementById("best-score");
const stateEl = document.getElementById("state");
const messageBox = document.getElementById("message-box");
const startBtn = document.getElementById("start-btn");
const restartBtn = document.getElementById("restart-btn");

const gameState = {
  snake: [],
  direction: "right",
  nextDirection: "right",
  food: null,
  score: 0,
  bestScore: 0,
  running: false,
  gameOver: false,
  intervalId: null,
  speed: INITIAL_SPEED
};

function setMessage(text, type = "") {
  messageBox.textContent = text;
  messageBox.classList.remove("good", "bad");
  if (type) {
    messageBox.classList.add(type);
  }
}

function updateStats() {
  scoreEl.textContent = gameState.score;
  bestScoreEl.textContent = gameState.bestScore;
  stateEl.textContent = gameState.gameOver
    ? "Perdiste"
    : gameState.running
      ? "Jugando"
      : "Listo";
}

function createBoard() {
  boardEl.innerHTML = "";

  for (let i = 0; i < BOARD_SIZE * BOARD_SIZE; i++) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.dataset.index = i;
    boardEl.appendChild(cell);
  }
}

function getCellIndex(x, y) {
  return y * BOARD_SIZE + x;
}

function renderBoard() {
  const cells = document.querySelectorAll(".cell");
  cells.forEach(cell => {
    cell.className = "cell";
  });

  if (gameState.food) {
    const foodIndex = getCellIndex(gameState.food.x, gameState.food.y);
    cells[foodIndex].classList.add("food");
  }

  gameState.snake.forEach((segment, index) => {
    const cellIndex = getCellIndex(segment.x, segment.y);
    cells[cellIndex].classList.add("snake");
    if (index === 0) {
      cells[cellIndex].classList.add("head");
    }
  });
}

function getRandomEmptyCell() {
  const emptyCells = [];

  for (let y = 0; y < BOARD_SIZE; y++) {
    for (let x = 0; x < BOARD_SIZE; x++) {
      const occupied = gameState.snake.some(segment => segment.x === x && segment.y === y);
      if (!occupied) {
        emptyCells.push({ x, y });
      }
    }
  }

  if (emptyCells.length === 0) return null;
  return emptyCells[Math.floor(Math.random() * emptyCells.length)];
}

function spawnFood() {
  gameState.food = getRandomEmptyCell();
}

function getNextHeadPosition() {
  const head = gameState.snake[0];
  const next = { x: head.x, y: head.y };

  switch (gameState.direction) {
    case "up":
      next.y--;
      break;
    case "down":
      next.y++;
      break;
    case "left":
      next.x--;
      break;
    case "right":
      next.x++;
      break;
  }

  return next;
}

function isOppositeDirection(current, next) {
  return (
    (current === "up" && next === "down") ||
    (current === "down" && next === "up") ||
    (current === "left" && next === "right") ||
    (current === "right" && next === "left")
  );
}

function moveSnake() {
  if (!gameState.running || gameState.gameOver) return;

  if (!isOppositeDirection(gameState.direction, gameState.nextDirection)) {
    gameState.direction = gameState.nextDirection;
  }

  const nextHead = getNextHeadPosition();

  if (
    nextHead.x < 0 ||
    nextHead.x >= BOARD_SIZE ||
    nextHead.y < 0 ||
    nextHead.y >= BOARD_SIZE
  ) {
    endGame("La serpiente chocó con el borde.");
    return;
  }

  const hitsSelf = gameState.snake.some(segment => segment.x === nextHead.x && segment.y === nextHead.y);
  if (hitsSelf) {
    endGame("La serpiente chocó consigo misma.");
    return;
  }

  gameState.snake.unshift(nextHead);

  const ateFood =
    gameState.food &&
    nextHead.x === gameState.food.x &&
    nextHead.y === gameState.food.y;

  if (ateFood) {
    gameState.score++;
    gameState.bestScore = Math.max(gameState.bestScore, gameState.score);
    setMessage("¡Comiste una fruta!", "good");
    spawnFood();

    if (gameState.speed > MIN_SPEED) {
      gameState.speed = Math.max(MIN_SPEED, gameState.speed - SPEED_STEP);
      restartLoop();
    }
  } else {
    gameState.snake.pop();
  }

  if (!gameState.food) {
    endGame("¡Ganaste! Llenaste todo el tablero.");
    return;
  }

  updateStats();
  renderBoard();
}

function restartLoop() {
  clearInterval(gameState.intervalId);
  gameState.intervalId = setInterval(moveSnake, gameState.speed);
}

function startGame() {
  if (gameState.running && !gameState.gameOver) return;

  gameState.snake = [
    { x: 3, y: 4 },
    { x: 2, y: 4 },
    { x: 1, y: 4 }
  ];
  gameState.direction = "right";
  gameState.nextDirection = "right";
  gameState.score = 0;
  gameState.speed = INITIAL_SPEED;
  gameState.gameOver = false;
  gameState.running = true;

  spawnFood();
  updateStats();
  renderBoard();
  setMessage("Partida iniciada. Usa las flechas para moverte.");

  restartLoop();
}

function endGame(reason) {
  gameState.running = false;
  gameState.gameOver = true;
  clearInterval(gameState.intervalId);
  gameState.bestScore = Math.max(gameState.bestScore, gameState.score);
  updateStats();
  setMessage(`${reason} Puntaje final: ${gameState.score}`, "bad");
}

function resetGame() {
  clearInterval(gameState.intervalId);
  gameState.snake = [];
  gameState.direction = "right";
  gameState.nextDirection = "right";
  gameState.food = null;
  gameState.score = 0;
  gameState.running = false;
  gameState.gameOver = false;
  gameState.speed = INITIAL_SPEED;

  updateStats();
  createBoard();
  setMessage('Pulsa "Iniciar partida" y usa las flechas para mover la serpiente.');
}

function handleKeydown(event) {
  const key = event.key;

  if (!gameState.running || gameState.gameOver) return;

  if (key === "ArrowUp") gameState.nextDirection = "up";
  if (key === "ArrowDown") gameState.nextDirection = "down";
  if (key === "ArrowLeft") gameState.nextDirection = "left";
  if (key === "ArrowRight") gameState.nextDirection = "right";
}

document.addEventListener("keydown", handleKeydown);
startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", resetGame);

createBoard();
updateStats();
setMessage('Pulsa "Iniciar partida" y usa las flechas para mover la serpiente.');