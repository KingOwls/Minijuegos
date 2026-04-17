const suits = ["♠", "♥", "♦", "♣"];
const ranks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];

const gameState = {
  deck: [],
  playerHand: [],
  dealerHand: [],
  roundOver: true,
  dealerHidden: true,
  wins: 0,
  losses: 0,
  draws: 0
};

const dealerHandEl = document.getElementById("dealer-hand");
const playerHandEl = document.getElementById("player-hand");
const dealerScoreEl = document.getElementById("dealer-score");
const playerScoreEl = document.getElementById("player-score");
const statusMessageEl = document.getElementById("status-message");
const winsEl = document.getElementById("wins");
const lossesEl = document.getElementById("losses");
const drawsEl = document.getElementById("draws");

const newGameBtn = document.getElementById("new-game-btn");
const hitBtn = document.getElementById("hit-btn");
const standBtn = document.getElementById("stand-btn");

function createDeck() {
  const deck = [];

  for (const suit of suits) {
    for (const rank of ranks) {
      deck.push({
        suit,
        rank,
        value: getCardValue(rank)
      });
    }
  }

  return deck;
}

function getCardValue(rank) {
  if (rank === "A") return 11;
  if (["J", "Q", "K"].includes(rank)) return 10;
  return Number(rank);
}

function shuffleDeck(deck) {
  for (let i = deck.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[randomIndex]] = [deck[randomIndex], deck[i]];
  }
}

function drawCard() {
  if (gameState.deck.length === 0) {
    gameState.deck = createDeck();
    shuffleDeck(gameState.deck);
  }

  return gameState.deck.pop();
}

function calculateScore(hand) {
  let total = 0;
  let aceCount = 0;

  for (const card of hand) {
    total += card.value;
    if (card.rank === "A") aceCount++;
  }

  while (total > 21 && aceCount > 0) {
    total -= 10;
    aceCount--;
  }

  return total;
}

function getVisibleDealerScore() {
  if (!gameState.dealerHidden) {
    return calculateScore(gameState.dealerHand);
  }

  if (gameState.dealerHand.length === 0) {
    return 0;
  }

  return gameState.dealerHand[0].value;
}

function getCardColor(suit) {
  return suit === "♥" || suit === "♦" ? "red" : "black";
}

function createCardElement(card) {
  const cardEl = document.createElement("div");
  cardEl.classList.add("card", getCardColor(card.suit));

  cardEl.innerHTML = `
    <div class="card-top">
      <span class="card-rank">${card.rank}</span>
      <span class="card-suit-small">${card.suit}</span>
    </div>
    <div class="card-center">${card.suit}</div>
    <div class="card-bottom">
      <span class="card-rank">${card.rank}</span>
      <span class="card-suit-small">${card.suit}</span>
    </div>
  `;

  return cardEl;
}

function createHiddenCardElement() {
  const cardEl = document.createElement("div");
  cardEl.classList.add("card", "card-back");

  cardEl.innerHTML = `<div class="back-pattern">★</div>`;

  return cardEl;
}

function renderHands() {
  dealerHandEl.innerHTML = "";
  playerHandEl.innerHTML = "";

  gameState.dealerHand.forEach((card, index) => {
    if (gameState.dealerHidden && index === 1) {
      dealerHandEl.appendChild(createHiddenCardElement());
    } else {
      dealerHandEl.appendChild(createCardElement(card));
    }
  });

  gameState.playerHand.forEach(card => {
    playerHandEl.appendChild(createCardElement(card));
  });

  const playerScore = calculateScore(gameState.playerHand);
  playerScoreEl.textContent = `Puntos: ${playerScore}`;

  if (gameState.dealerHidden) {
    dealerScoreEl.textContent = `Puntos: ?`;
  } else {
    const dealerScore = calculateScore(gameState.dealerHand);
    dealerScoreEl.textContent = `Puntos: ${dealerScore}`;
  }
}

function updateScoreboard() {
  winsEl.textContent = gameState.wins;
  lossesEl.textContent = gameState.losses;
  drawsEl.textContent = gameState.draws;
}

function setMessage(message, resultType = "") {
  statusMessageEl.textContent = message;
  statusMessageEl.classList.remove("result-win", "result-lose", "result-draw");

  if (resultType) {
    statusMessageEl.classList.add(resultType);
  }
}

function enablePlayerControls(enabled) {
  hitBtn.disabled = !enabled;
  standBtn.disabled = !enabled;
}

function startNewRound() {
  gameState.deck = createDeck();
  shuffleDeck(gameState.deck);

  gameState.playerHand = [];
  gameState.dealerHand = [];
  gameState.roundOver = false;
  gameState.dealerHidden = true;

  gameState.playerHand.push(drawCard());
  gameState.dealerHand.push(drawCard());
  gameState.playerHand.push(drawCard());
  gameState.dealerHand.push(drawCard());

  enablePlayerControls(true);
  setMessage("Tu turno. Puedes pedir o plantarte.");
  renderHands();

  checkInitialBlackjack();
}

function checkInitialBlackjack() {
  const playerScore = calculateScore(gameState.playerHand);
  const dealerScore = calculateScore(gameState.dealerHand);

  if (playerScore === 21 || dealerScore === 21) {
    gameState.dealerHidden = false;
    renderHands();

    if (playerScore === 21 && dealerScore === 21) {
      gameState.draws++;
      updateScoreboard();
      endRound("¡Empate! Ambos tienen 21.", "result-draw");
      return;
    }

    if (playerScore === 21) {
      gameState.wins++;
      updateScoreboard();
      endRound("¡Blackjack! Ganaste la ronda.", "result-win");
      return;
    }

    if (dealerScore === 21) {
      gameState.losses++;
      updateScoreboard();
      endRound("La banca tiene 21. Perdiste la ronda.", "result-lose");
    }
  }
}

function playerHit() {
  if (gameState.roundOver) return;

  gameState.playerHand.push(drawCard());
  renderHands();

  const playerScore = calculateScore(gameState.playerHand);

  if (playerScore > 21) {
    gameState.losses++;
    updateScoreboard();
    gameState.dealerHidden = false;
    renderHands();
    endRound("Te pasaste de 21. Pierdes la ronda.", "result-lose");
  } else if (playerScore === 21) {
    setMessage("Tienes 21. Turno de la banca...");
    playerStand();
  } else {
    setMessage("Has pedido una carta. Puedes seguir o plantarte.");
  }
}

function playerStand() {
  if (gameState.roundOver) return;

  enablePlayerControls(false);
  gameState.dealerHidden = false;
  renderHands();
  setMessage("La banca está jugando...");
  dealerTurn();
}

function dealerTurn() {
  let dealerScore = calculateScore(gameState.dealerHand);

  while (dealerScore < 17) {
    gameState.dealerHand.push(drawCard());
    dealerScore = calculateScore(gameState.dealerHand);
  }

  renderHands();
  determineWinner();
}

function determineWinner() {
  const playerScore = calculateScore(gameState.playerHand);
  const dealerScore = calculateScore(gameState.dealerHand);

  if (dealerScore > 21) {
    gameState.wins++;
    updateScoreboard();
    endRound("La banca se pasó de 21. ¡Ganaste!", "result-win");
    return;
  }

  if (playerScore > dealerScore) {
    gameState.wins++;
    updateScoreboard();
    endRound("¡Ganaste la ronda!", "result-win");
    return;
  }

  if (dealerScore > playerScore) {
    gameState.losses++;
    updateScoreboard();
    endRound("La banca gana la ronda.", "result-lose");
    return;
  }

  gameState.draws++;
  updateScoreboard();
  endRound("Empate. Ambos tienen el mismo puntaje.", "result-draw");
}

function endRound(message, resultType) {
  gameState.roundOver = true;
  enablePlayerControls(false);
  setMessage(message, resultType);
}

newGameBtn.addEventListener("click", startNewRound);
hitBtn.addEventListener("click", playerHit);
standBtn.addEventListener("click", playerStand);

updateScoreboard();
renderHands();