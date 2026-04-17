const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const messageEl = document.getElementById("message");
const restartBtn = document.getElementById("restartBtn");

const game = {
  running: false,
  gameOver: false,
  win: false,
  score: 0,
  lives: 3
};

const paddle = {
  width: 140,
  height: 16,
  x: canvas.width / 2 - 70,
  y: canvas.height - 40,
  speed: 8,
  moveLeft: false,
  moveRight: false
};

const ball = {
  radius: 10,
  x: canvas.width / 2,
  y: canvas.height - 60,
  dx: 4,
  dy: -4
};

const brickConfig = {
  rows: 5,
  cols: 10,
  width: 76,
  height: 24,
  padding: 10,
  offsetTop: 70,
  offsetLeft: 35
};

let bricks = [];

function createBricks() {
  bricks = [];
  for (let r = 0; r < brickConfig.rows; r++) {
    bricks[r] = [];
    for (let c = 0; c < brickConfig.cols; c++) {
      bricks[r][c] = {
        x: 0,
        y: 0,
        visible: true
      };
    }
  }
}

function resetBallAndPaddle() {
  paddle.x = canvas.width / 2 - paddle.width / 2;

  ball.x = canvas.width / 2;
  ball.y = canvas.height - 60;

  const horizontalDirection = Math.random() > 0.5 ? 1 : -1;
  ball.dx = 4 * horizontalDirection;
  ball.dy = -4;
}

function resetGame() {
  game.running = false;
  game.gameOver = false;
  game.win = false;
  game.score = 0;
  game.lives = 3;

  createBricks();
  resetBallAndPaddle();
  updateHUD();
  setMessage("Presiona una flecha para comenzar.");
}

function updateHUD() {
  scoreEl.textContent = game.score;
  livesEl.textContent = game.lives;
}

function setMessage(text) {
  messageEl.textContent = text;
}

function startGameIfNeeded() {
  if (!game.running && !game.gameOver) {
    game.running = true;
    setMessage("¡Rompe todos los ladrillos!");
  }
}

function drawPaddle() {
  ctx.fillStyle = "#9ed0ff";
  ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);

  ctx.fillStyle = "#dff1ff";
  ctx.fillRect(paddle.x + 8, paddle.y + 3, paddle.width - 16, 4);
}

function drawBall() {
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fillStyle = "#ffd166";
  ctx.fill();
  ctx.closePath();

  ctx.beginPath();
  ctx.arc(ball.x - 3, ball.y - 3, ball.radius / 3, 0, Math.PI * 2);
  ctx.fillStyle = "#fff2bf";
  ctx.fill();
  ctx.closePath();
}

function getBrickColor(row) {
  const colors = ["#ff6b6b", "#f7b267", "#ffd166", "#7bd389", "#70a1ff"];
  return colors[row % colors.length];
}

function drawBricks() {
  for (let r = 0; r < brickConfig.rows; r++) {
    for (let c = 0; c < brickConfig.cols; c++) {
      const brick = bricks[r][c];
      if (!brick.visible) continue;

      const brickX = c * (brickConfig.width + brickConfig.padding) + brickConfig.offsetLeft;
      const brickY = r * (brickConfig.height + brickConfig.padding) + brickConfig.offsetTop;

      brick.x = brickX;
      brick.y = brickY;

      ctx.fillStyle = getBrickColor(r);
      ctx.fillRect(brickX, brickY, brickConfig.width, brickConfig.height);

      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.fillRect(brickX + 4, brickY + 4, brickConfig.width - 8, 5);
    }
  }
}

function drawBackgroundGrid() {
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.05)";
  ctx.lineWidth = 1;

  for (let x = 0; x <= canvas.width; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  for (let y = 0; y <= canvas.height; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  ctx.restore();
}

function movePaddle() {
  if (paddle.moveLeft) {
    paddle.x -= paddle.speed;
  }

  if (paddle.moveRight) {
    paddle.x += paddle.speed;
  }

  if (paddle.x < 0) paddle.x = 0;
  if (paddle.x + paddle.width > canvas.width) {
    paddle.x = canvas.width - paddle.width;
  }
}

function moveBall() {
  if (!game.running || game.gameOver) return;

  ball.x += ball.dx;
  ball.y += ball.dy;

  if (ball.x - ball.radius < 0 || ball.x + ball.radius > canvas.width) {
    ball.dx *= -1;
  }

  if (ball.y - ball.radius < 0) {
    ball.dy *= -1;
  }

  const paddleTop = paddle.y;
  const paddleBottom = paddle.y + paddle.height;
  const paddleLeft = paddle.x;
  const paddleRight = paddle.x + paddle.width;

  if (
    ball.y + ball.radius >= paddleTop &&
    ball.y - ball.radius <= paddleBottom &&
    ball.x >= paddleLeft &&
    ball.x <= paddleRight &&
    ball.dy > 0
  ) {
    const hitPoint = ball.x - (paddle.x + paddle.width / 2);
    const normalizedHit = hitPoint / (paddle.width / 2);

    ball.dx = normalizedHit * 6;
    ball.dy = -Math.abs(ball.dy);
  }

  if (ball.y - ball.radius > canvas.height) {
    game.lives--;
    updateHUD();

    if (game.lives <= 0) {
      endGame(false);
    } else {
      game.running = false;
      resetBallAndPaddle();
      setMessage("Perdiste una vida. Presiona una flecha para continuar.");
    }
  }
}

function collisionDetection() {
  for (let r = 0; r < brickConfig.rows; r++) {
    for (let c = 0; c < brickConfig.cols; c++) {
      const brick = bricks[r][c];

      if (!brick.visible) continue;

      if (
        ball.x + ball.radius > brick.x &&
        ball.x - ball.radius < brick.x + brickConfig.width &&
        ball.y + ball.radius > brick.y &&
        ball.y - ball.radius < brick.y + brickConfig.height
      ) {
        brick.visible = false;
        ball.dy *= -1;
        game.score += 10;
        updateHUD();

        if (checkWin()) {
          endGame(true);
        }

        return;
      }
    }
  }
}

function checkWin() {
  for (let r = 0; r < brickConfig.rows; r++) {
    for (let c = 0; c < brickConfig.cols; c++) {
      if (bricks[r][c].visible) {
        return false;
      }
    }
  }
  return true;
}

function endGame(didWin) {
  game.running = false;
  game.gameOver = true;
  game.win = didWin;

  if (didWin) {
    setMessage("¡Ganaste! Rompiste todos los ladrillos.");
  } else {
    setMessage("Fin de la partida. La pelota escapó demasiadas veces.");
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawBackgroundGrid();
  drawBricks();
  drawPaddle();
  drawBall();

  movePaddle();
  moveBall();
  collisionDetection();

  requestAnimationFrame(draw);
}

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") {
    paddle.moveLeft = true;
    startGameIfNeeded();
  }

  if (event.key === "ArrowRight") {
    paddle.moveRight = true;
    startGameIfNeeded();
  }
});

document.addEventListener("keyup", (event) => {
  if (event.key === "ArrowLeft") {
    paddle.moveLeft = false;
  }

  if (event.key === "ArrowRight") {
    paddle.moveRight = false;
  }
});

restartBtn.addEventListener("click", resetGame);

resetGame();
draw();