const GAME_TIME = 30;
const NORMAL_POINTS = 1;
const GOLDEN_POINTS = 3;
const BAD_POINTS = -1;

const scoreEl = document.getElementById("score");
const timeEl = document.getElementById("time");
const bestScoreEl = document.getElementById("best-score");
const messageBox = document.getElementById("message-box");
const startBtn = document.getElementById("start-btn");
const restartBtn = document.getElementById("restart-btn");
const holes = document.querySelectorAll(".hole");

const gameState = {
  score: 0,
  timeLeft: GAME_TIME,
  bestScore: 0,
  gameRunning: false,
  currentHoleIndex: null,
  currentMoleType: null,
  timerInterval: null,
  moleTimeout: null
};

function randomInt(max) {
  return Math.floor(Math.random() * max);
}

function setMessage(text, type = "") {
  messageBox.textContent = text;
  messageBox.classList.remove("good", "bad");
  if (type) {
    messageBox.classList.add(type);
  }
}

function updateStats() {
  scoreEl.textContent = gameState.score;
  timeEl.textContent = gameState.timeLeft;
  bestScoreEl.textContent = gameState.bestScore;
}

function clearMoles() {
  holes.forEach(hole => {
    const mole = hole.querySelector(".mole");
    mole.classList.remove("active", "normal", "golden", "bad", "hit");
    hole.dataset.clicked = "false";
  });

  gameState.currentHoleIndex = null;
  gameState.currentMoleType = null;
}

function getRandomMoleType() {
  const roll = Math.random();

  if (roll < 0.65) return "normal";
  if (roll < 0.85) return "golden";
  return "bad";
}

function getRandomVisibleTime() {
  return 550 + randomInt(550);
}

function spawnMole() {
  if (!gameState.gameRunning) return;

  clearMoles();

  const holeIndex = randomInt(holes.length);
  const hole = holes[holeIndex];
  const mole = hole.querySelector(".mole");
  const moleType = getRandomMoleType();

  mole.classList.add("active", moleType);
  hole.dataset.clicked = "false";

  gameState.currentHoleIndex = holeIndex;
  gameState.currentMoleType = moleType;

  const visibleTime = getRandomVisibleTime();

  gameState.moleTimeout = setTimeout(() => {
    clearMoles();
    if (gameState.gameRunning) {
      spawnMole();
    }
  }, visibleTime);
}

function handleHoleClick(hole) {
  if (!gameState.gameRunning) return;

  const holeIndex = Number(hole.dataset.index);
  if (holeIndex !== gameState.currentHoleIndex) return;
  if (hole.dataset.clicked === "true") return;

  hole.dataset.clicked = "true";

  const mole = hole.querySelector(".mole");
  mole.classList.add("hit");

  if (gameState.currentMoleType === "normal") {
    gameState.score += NORMAL_POINTS;
    setMessage("¡Topo normal golpeado! +1 punto", "good");
  } else if (gameState.currentMoleType === "golden") {
    gameState.score += GOLDEN_POINTS;
    setMessage("¡Topo dorado golpeado! +3 puntos", "good");
  } else if (gameState.currentMoleType === "bad") {
    gameState.score += BAD_POINTS;
    setMessage("¡Golpeaste un topo trampa! -1 punto", "bad");
  }

  updateStats();

  clearTimeout(gameState.moleTimeout);

  setTimeout(() => {
    clearMoles();
    if (gameState.gameRunning) {
      spawnMole();
    }
  }, 150);
}

function endGame() {
  gameState.gameRunning = false;

  clearInterval(gameState.timerInterval);
  clearTimeout(gameState.moleTimeout);

  clearMoles();

  gameState.bestScore = Math.max(gameState.bestScore, gameState.score);
  updateStats();

  if (gameState.score > 0) {
    setMessage(`¡Tiempo terminado! Puntaje final: ${gameState.score}`, "good");
  } else {
    setMessage(`Partida terminada. Puntaje final: ${gameState.score}`, "bad");
  }

  startBtn.disabled = false;
}

function startGame() {
  clearInterval(gameState.timerInterval);
  clearTimeout(gameState.moleTimeout);

  gameState.score = 0;
  gameState.timeLeft = GAME_TIME;
  gameState.gameRunning = true;
  gameState.currentHoleIndex = null;
  gameState.currentMoleType = null;

  updateStats();
  setMessage("¡Golpea los topos correctos lo más rápido posible!");
  startBtn.disabled = true;

  spawnMole();

  gameState.timerInterval = setInterval(() => {
    gameState.timeLeft--;
    updateStats();

    if (gameState.timeLeft <= 0) {
      endGame();
    }
  }, 1000);
}

function resetGame() {
  clearInterval(gameState.timerInterval);
  clearTimeout(gameState.moleTimeout);

  gameState.score = 0;
  gameState.timeLeft = GAME_TIME;
  gameState.gameRunning = false;
  gameState.currentHoleIndex = null;
  gameState.currentMoleType = null;

  clearMoles();
  updateStats();
  setMessage('Pulsa "Iniciar partida" para comenzar.');
  startBtn.disabled = false;
}

holes.forEach(hole => {
  hole.addEventListener("click", () => handleHoleClick(hole));
});

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", resetGame);

updateStats();
resetGame();