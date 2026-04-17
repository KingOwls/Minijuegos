const INGREDIENTS = {
  herb: { icon: "🌿", name: "Hierba" },
  mushroom: { icon: "🍄", name: "Hongo" },
  crystal: { icon: "💎", name: "Cristal" },
  flower: { icon: "🌸", name: "Flor" },
  ember: { icon: "🔥", name: "Brasa" },
  essence: { icon: "💧", name: "Esencia" }
};

const INGREDIENT_KEYS = Object.keys(INGREDIENTS);
const MIN_LENGTH = 3;
const MAX_LENGTH = 8;
const MIN_SHOW_SPEED = 280;
const START_SHOW_SPEED = 900;
const SPEED_STEP = 70;

const roundValueEl = document.getElementById("round-value");
const lengthValueEl = document.getElementById("length-value");
const bestStreakValueEl = document.getElementById("best-streak-value");
const messageBox = document.getElementById("message-box");
const recipePreview = document.getElementById("recipe-preview");
const startBtn = document.getElementById("start-btn");
const restartBtn = document.getElementById("restart-btn");
const ingredientButtons = document.querySelectorAll(".ingredient-btn");

const gameState = {
  round: 1,
  sequenceLength: MIN_LENGTH,
  bestStreak: 0,
  currentSequence: [],
  playerSequence: [],
  showingSequence: false,
  acceptingInput: false,
  gameStarted: false,
  showSpeed: START_SHOW_SPEED
};

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function randomIngredient() {
  return INGREDIENT_KEYS[Math.floor(Math.random() * INGREDIENT_KEYS.length)];
}

function setMessage(text, type = "") {
  messageBox.textContent = text;
  messageBox.classList.remove("good", "bad");
  if (type) {
    messageBox.classList.add(type);
  }
}

function updateStats() {
  roundValueEl.textContent = gameState.round;
  lengthValueEl.textContent = gameState.sequenceLength;
  bestStreakValueEl.textContent = gameState.bestStreak;
}

function clearPreview() {
  recipePreview.textContent = "?";
}

function renderIngredientPreview(key) {
  recipePreview.textContent = INGREDIENTS[key].icon;
}

function setButtonState(enabled) {
  ingredientButtons.forEach(btn => {
    btn.disabled = !enabled;
  });
}

function highlightButton(key) {
  const btn = document.querySelector(`.ingredient-btn[data-key="${key}"]`);
  if (btn) btn.classList.add("active");
}

function unhighlightButton(key) {
  const btn = document.querySelector(`.ingredient-btn[data-key="${key}"]`);
  if (btn) btn.classList.remove("active");
}

function generateSequence() {
  const sequence = [];
  for (let i = 0; i < gameState.sequenceLength; i++) {
    sequence.push(randomIngredient());
  }
  return sequence;
}

async function showSequence() {
  gameState.showingSequence = true;
  gameState.acceptingInput = false;
  setButtonState(false);

  setMessage("Memoriza la receta...");
  clearPreview();

  await sleep(500);

  for (const key of gameState.currentSequence) {
    renderIngredientPreview(key);
    highlightButton(key);
    await sleep(gameState.showSpeed);
    unhighlightButton(key);
    clearPreview();
    await sleep(Math.max(140, gameState.showSpeed * 0.35));
  }

  setMessage("Ahora repite la receta en el orden correcto.");
  gameState.showingSequence = false;
  gameState.acceptingInput = true;
  setButtonState(true);
}

function updateDifficulty() {
  if (gameState.sequenceLength < MAX_LENGTH) {
    gameState.sequenceLength++;
  } else {
    gameState.showSpeed = Math.max(MIN_SHOW_SPEED, gameState.showSpeed - SPEED_STEP);
  }
}

async function nextRound() {
  gameState.playerSequence = [];
  gameState.currentSequence = generateSequence();
  updateStats();
  await showSequence();
}

function endGame() {
  gameState.acceptingInput = false;
  gameState.showingSequence = false;
  gameState.gameStarted = false;
  setButtonState(false);

  const reachedRound = gameState.round - 1;
  gameState.bestStreak = Math.max(gameState.bestStreak, reachedRound);
  updateStats();

  setMessage(
    `Fallaste la receta. Tu mayor racha fue de ${gameState.bestStreak}.`,
    "bad"
  );
  clearPreview();
}

async function handlePlayerInput(key) {
  if (!gameState.acceptingInput || gameState.showingSequence) return;

  gameState.playerSequence.push(key);
  renderIngredientPreview(key);
  highlightButton(key);

  setTimeout(() => {
    unhighlightButton(key);
    if (gameState.acceptingInput) {
      clearPreview();
    }
  }, 220);

  const currentIndex = gameState.playerSequence.length - 1;

  if (gameState.playerSequence[currentIndex] !== gameState.currentSequence[currentIndex]) {
    endGame();
    return;
  }

  if (gameState.playerSequence.length === gameState.currentSequence.length) {
    gameState.acceptingInput = false;
    setButtonState(false);
    setMessage("¡Receta correcta! Preparando la siguiente...", "good");

    gameState.bestStreak = Math.max(gameState.bestStreak, gameState.round);
    updateStats();

    await sleep(900);
    gameState.round++;
    updateDifficulty();
    await nextRound();
  }
}

async function startGame() {
  gameState.round = 1;
  gameState.sequenceLength = MIN_LENGTH;
  gameState.currentSequence = [];
  gameState.playerSequence = [];
  gameState.showingSequence = false;
  gameState.acceptingInput = false;
  gameState.gameStarted = true;
  gameState.showSpeed = START_SHOW_SPEED;

  updateStats();
  clearPreview();
  await nextRound();
}

ingredientButtons.forEach(button => {
  button.addEventListener("click", () => {
    const key = button.dataset.key;
    handlePlayerInput(key);
  });
});

startBtn.addEventListener("click", () => {
  startGame();
});

restartBtn.addEventListener("click", () => {
  gameState.bestStreak = 0;
  updateStats();
  setMessage("Marcador reiniciado. Pulsa \"Iniciar partida\" para comenzar.");
  clearPreview();
  setButtonState(false);
  gameState.gameStarted = false;
  gameState.acceptingInput = false;
  gameState.showingSequence = false;
  gameState.round = 1;
  gameState.sequenceLength = MIN_LENGTH;
  gameState.showSpeed = START_SHOW_SPEED;
  updateStats();
});

setButtonState(false);
updateStats();
clearPreview();