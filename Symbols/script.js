const SYMBOLS = [
  { key: "circle", label: "Círculo" },
  { key: "cross", label: "Cruz" },
  { key: "triangle", label: "Triángulo" },
  { key: "square", label: "Cuadrado" },
  { key: "diamond", label: "Rombo" }
];

const CODE_LENGTH = 4;
const MAX_ATTEMPTS = 8;

const attemptCountEl = document.getElementById("attempt-count");
const maxAttemptsEl = document.getElementById("max-attempts");
const guessSlots = document.querySelectorAll(".guess-slot");
const symbolSelectorEl = document.getElementById("symbol-selector");
const scanBtn = document.getElementById("scan-btn");
const clearBtn = document.getElementById("clear-btn");
const newGameBtn = document.getElementById("new-game-btn");
const messageBox = document.getElementById("message-box");
const historyList = document.getElementById("history-list");

let secretCode = [];
let currentGuess = Array(CODE_LENGTH).fill(null);
let selectedSlotIndex = 0;
let attempts = 0;
let gameWon = false;
let gameLost = false;

function randomSymbolKey() {
  const randomIndex = Math.floor(Math.random() * SYMBOLS.length);
  return SYMBOLS[randomIndex].key;
}

function generateSecretCode() {
  const code = [];
  for (let i = 0; i < CODE_LENGTH; i++) {
    code.push(randomSymbolKey());
  }
  return code;
}

function setMessage(text, type = "") {
  messageBox.textContent = text;
  messageBox.classList.remove("win-message", "error-message", "lose-message");

  if (type) {
    messageBox.classList.add(type);
  }
}

function updateAttemptCounter() {
  attemptCountEl.textContent = attempts;
  maxAttemptsEl.textContent = MAX_ATTEMPTS;
}

function createSymbolMarkup(symbolKey, className = "symbol-inner") {
  return `
    <div class="${className}">
      <div class="symbol-shape symbol-${symbolKey}"></div>
    </div>
  `;
}

function renderGuessSlots() {
  guessSlots.forEach((slot, index) => {
    slot.classList.toggle("active", index === selectedSlotIndex && !gameWon && !gameLost);

    const symbolKey = currentGuess[index];
    if (symbolKey) {
      slot.innerHTML = createSymbolMarkup(symbolKey);
    } else {
      slot.textContent = "?";
    }
  });
}

function renderSymbolSelector() {
  symbolSelectorEl.innerHTML = "";

  SYMBOLS.forEach(symbol => {
    const button = document.createElement("button");
    button.className = "symbol-btn";
    button.setAttribute("aria-label", symbol.label);
    button.innerHTML = createSymbolMarkup(symbol.key);

    button.addEventListener("click", () => {
      if (gameWon || gameLost) return;

      currentGuess[selectedSlotIndex] = symbol.key;
      renderGuessSlots();

      if (selectedSlotIndex < CODE_LENGTH - 1) {
        selectedSlotIndex++;
        renderGuessSlots();
      }

      setMessage(`Símbolo ${symbol.label} asignado. Completa la columna o escanea.`);
    });

    symbolSelectorEl.appendChild(button);
  });
}

function clearCurrentGuess() {
  if (gameWon || gameLost) return;

  currentGuess = Array(CODE_LENGTH).fill(null);
  selectedSlotIndex = 0;
  renderGuessSlots();
  setMessage("Combinación limpiada. Selecciona una ranura y luego un símbolo.");
}

function isGuessComplete() {
  return currentGuess.every(symbol => symbol !== null);
}

function evaluateGuess(guess, code) {
  const feedback = Array(CODE_LENGTH).fill("red");
  const codeUsed = Array(CODE_LENGTH).fill(false);
  const guessUsed = Array(CODE_LENGTH).fill(false);

  // Paso 1: marcar verdes en su posición exacta
  for (let i = 0; i < CODE_LENGTH; i++) {
    if (guess[i] === code[i]) {
      feedback[i] = "green";
      codeUsed[i] = true;
      guessUsed[i] = true;
    }
  }

  // Paso 2: marcar amarillos solo si el símbolo existe en otra posición libre
  for (let i = 0; i < CODE_LENGTH; i++) {
    if (guessUsed[i]) continue;

    for (let j = 0; j < CODE_LENGTH; j++) {
      if (!codeUsed[j] && guess[i] === code[j]) {
        feedback[i] = "yellow";
        codeUsed[j] = true;
        guessUsed[i] = true;
        break;
      }
    }
  }

  return feedback;
}

function createHistoryEntry(guess, feedback, attemptNumber) {
  const entry = document.createElement("div");
  entry.className = "history-entry";

  const scanNumber = document.createElement("div");
  scanNumber.className = "scan-number";
  scanNumber.textContent = `Scan ${attemptNumber}`;

  const symbolsRow = document.createElement("div");
  symbolsRow.className = "history-symbols";

  guess.forEach(symbolKey => {
    const miniSlot = document.createElement("div");
    miniSlot.className = "mini-slot";
    miniSlot.innerHTML = createSymbolMarkup(symbolKey, "mini-symbol");
    symbolsRow.appendChild(miniSlot);
  });

  const lightsRow = document.createElement("div");
  lightsRow.className = "feedback-lights";

  feedback.forEach(color => {
    const light = document.createElement("div");
    light.className = `light ${color}`;
    lightsRow.appendChild(light);
  });

  entry.appendChild(scanNumber);
  entry.appendChild(symbolsRow);
  entry.appendChild(lightsRow);

  historyList.appendChild(entry);
}

function revealCodeInMessage() {
  const labels = secretCode.map(key => {
    const found = SYMBOLS.find(symbol => symbol.key === key);
    return found ? found.label : key;
  });

  return labels.join(" - ");
}

function disableRound() {
  gameWon = true;
  renderGuessSlots();
}

function scanGuess() {
  if (gameWon || gameLost) return;

  if (!isGuessComplete()) {
    setMessage("Debes completar las 4 ranuras antes de escanear.", "error-message");
    return;
  }

  attempts++;
  updateAttemptCounter();

  const guessSnapshot = [...currentGuess];
  const feedback = evaluateGuess(guessSnapshot, secretCode);
  createHistoryEntry(guessSnapshot, feedback, attempts);

  const greenCount = feedback.filter(color => color === "green").length;

  if (greenCount === CODE_LENGTH) {
    gameWon = true;
    renderGuessSlots();
    setMessage(`¡Código descifrado en ${attempts} intento(s)!`, "win-message");
    return;
  }

  if (attempts >= MAX_ATTEMPTS) {
    gameLost = true;
    renderGuessSlots();
    setMessage(`Has perdido. El código era: ${revealCodeInMessage()}`, "lose-message");
    return;
  }

  currentGuess = Array(CODE_LENGTH).fill(null);
  selectedSlotIndex = 0;
  renderGuessSlots();
  setMessage(`Escaneo ${attempts} completado. Te quedan ${MAX_ATTEMPTS - attempts} intento(s).`);
}

function startNewGame() {
  secretCode = generateSecretCode();
  currentGuess = Array(CODE_LENGTH).fill(null);
  selectedSlotIndex = 0;
  attempts = 0;
  gameWon = false;
  gameLost = false;

  historyList.innerHTML = "";
  updateAttemptCounter();
  renderGuessSlots();
  setMessage("Nuevo código generado. Selecciona una ranura y comienza.");
}

guessSlots.forEach(slot => {
  slot.addEventListener("click", () => {
    if (gameWon || gameLost) return;
    selectedSlotIndex = Number(slot.dataset.index);
    renderGuessSlots();
    setMessage(`Ranura ${selectedSlotIndex + 1} seleccionada.`);
  });
});

scanBtn.addEventListener("click", scanGuess);
clearBtn.addEventListener("click", clearCurrentGuess);
newGameBtn.addEventListener("click", startNewGame);

renderSymbolSelector();
startNewGame();