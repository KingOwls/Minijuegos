const cupWraps = [
  document.getElementById("cup-wrap-0"),
  document.getElementById("cup-wrap-1"),
  document.getElementById("cup-wrap-2"),
  document.getElementById("cup-wrap-3"),
  document.getElementById("cup-wrap-4"),
  document.getElementById("cup-wrap-5")
];

const hiddenObjects = [
  document.getElementById("object-0"),
  document.getElementById("object-1"),
  document.getElementById("object-2"),
  document.getElementById("object-3"),
  document.getElementById("object-4"),
  document.getElementById("object-5")
];

const cupButtons = document.querySelectorAll(".cup-btn");
const messageBox = document.getElementById("message-box");
const newRoundBtn = document.getElementById("new-round-btn");

const roundCountEl = document.getElementById("round-count");
const winsCountEl = document.getElementById("wins-count");
const lossesCountEl = document.getElementById("losses-count");

const POSITIONS = [
  { x: 60,  y: 20  },   // 0 arriba izquierda
  { x: 370, y: 20  },   // 1 arriba centro
  { x: 680, y: 20  },   // 2 arriba derecha
  { x: 60,  y: 250 },   // 3 abajo izquierda
  { x: 370, y: 250 },   // 4 abajo centro
  { x: 680, y: 250 }    // 5 abajo derecha
];

const gameState = {
  round: 1,
  wins: 0,
  losses: 0,
  objectCupId: 0,
  cupOrder: [0, 1, 2, 3, 4, 5], // visualSlot -> cupId
  acceptingInput: false,
  animating: false
};

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function randomInt(max) {
  return Math.floor(Math.random() * max);
}

function setMessage(text, type = "") {
  messageBox.textContent = text;
  messageBox.classList.remove("win", "lose");
  if (type) messageBox.classList.add(type);
}

function updateStats() {
  roundCountEl.textContent = gameState.round;
  winsCountEl.textContent = gameState.wins;
  lossesCountEl.textContent = gameState.losses;
}

function getVisualSlotOfCup(cupId) {
  return gameState.cupOrder.indexOf(cupId);
}

function applyCupPositions() {
  for (let visualSlot = 0; visualSlot < gameState.cupOrder.length; visualSlot++) {
    const cupId = gameState.cupOrder[visualSlot];
    const pos = POSITIONS[visualSlot];
    cupWraps[cupId].style.transform = `translate(${pos.x}px, ${pos.y}px)`;
  }
}

function hideAllObjects() {
  hiddenObjects.forEach(obj => {
    obj.classList.remove("visible", "revealed");
  });
}

function showObjectUnderCurrentCup() {
  hideAllObjects();
  hiddenObjects[gameState.objectCupId].classList.add("visible");
}

function lowerAllCups() {
  cupWraps.forEach(cup => cup.classList.remove("lift"));
}

function disableCupClicks() {
  cupButtons.forEach(btn => btn.disabled = true);
}

function enableCupClicks() {
  cupButtons.forEach(btn => btn.disabled = false);
}

function swapVisualSlots(slotA, slotB) {
  const temp = gameState.cupOrder[slotA];
  gameState.cupOrder[slotA] = gameState.cupOrder[slotB];
  gameState.cupOrder[slotB] = temp;
  applyCupPositions();
}

function getRandomSwapPair() {
  const pairs = [
    [0, 1], [1, 2], [3, 4], [4, 5], // laterales
    [0, 3], [1, 4], [2, 5],         // verticales
    [0, 4], [1, 3], [1, 5], [2, 4], // diagonales
    [0, 5], [2, 3]                  // cruces largos
  ];

  return pairs[randomInt(pairs.length)];
}

async function previewStart() {
  lowerAllCups();
  hideAllObjects();
  showObjectUnderCurrentCup();
  cupWraps[gameState.objectCupId].classList.add("lift");
  setMessage("Observa dónde está el objeto.");
  await sleep(1500);
  cupWraps[gameState.objectCupId].classList.remove("lift");
  hiddenObjects[gameState.objectCupId].classList.remove("visible");
  await sleep(350);
}

async function mixCups() {
  gameState.animating = true;
  setMessage("Los vasos se están mezclando...");

  const moves = 12 + randomInt(5);

  for (let i = 0; i < moves; i++) {
    const [a, b] = getRandomSwapPair();
    swapVisualSlots(a, b);
    await sleep(650);
  }

  gameState.animating = false;
}

async function handleCupChoice(chosenCupId) {
  if (!gameState.acceptingInput || gameState.animating) return;

  gameState.acceptingInput = false;
  disableCupClicks();
  lowerAllCups();

  cupWraps[chosenCupId].classList.add("lift");
  hiddenObjects[gameState.objectCupId].classList.add("revealed");

  await sleep(250);

  if (chosenCupId === gameState.objectCupId) {
    gameState.wins++;
    setMessage("¡Correcto! Elegiste el vaso adecuado.", "win");
  } else {
    gameState.losses++;
    setMessage("Fallaste. Ese no era el vaso correcto.", "lose");
    cupWraps[gameState.objectCupId].classList.add("lift");
  }

  updateStats();
}

async function startRound(isFirstRound = false) {
  gameState.acceptingInput = false;
  gameState.animating = false;

  disableCupClicks();
  lowerAllCups();
  hideAllObjects();

  gameState.cupOrder = [0, 1, 2, 3, 4, 5];
  applyCupPositions();

  gameState.objectCupId = randomInt(6);

  if (!isFirstRound) {
    setMessage("Nueva ronda iniciada.");
    await sleep(400);
  }

  await previewStart();
  await mixCups();

  gameState.acceptingInput = true;
  enableCupClicks();
  setMessage("Elige un vaso.");
}

cupButtons.forEach(button => {
  button.addEventListener("click", () => {
    const chosenCupId = Number(button.dataset.cup);
    handleCupChoice(chosenCupId);
  });
});

newRoundBtn.addEventListener("click", () => {
  gameState.round++;
  updateStats();
  startRound();
});

function initGame() {
  applyCupPositions();
  updateStats();
  startRound(true);
}

initGame();