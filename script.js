const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game config
const playerSize = 40;
const baseSpeed = 4;
const boostSpeed = 7;
const pointSize = 24;
const gameDuration = 60; // seconds

// Player objects
const players = [
  {
    x: 60,
    y: 60,
    color: '#00FFD2',
    up: false,
    down: false,
    left: false,
    right: false,
    score: 0,
    speed: baseSpeed,
    boostTimer: 0
  },
  {
    x: canvas.width - 100,
    y: canvas.height - 100,
    color: '#FF3366',
    up: false,
    down: false,
    left: false,
    right: false,
    score: 0,
    speed: baseSpeed,
    boostTimer: 0
  }
];

// Item types
const ITEM_NORMAL = 0;
const ITEM_SPEED = 1;
const ITEM_PUNISH = 2;

// Points/items array
function randomItem() {
    const type = Math.floor(Math.random()*3); // 0,1,2
    let color = "#FFD600"; // normal point: gold
    if(type === ITEM_SPEED) color = "#00aaff"; // boost: blue
    if(type === ITEM_PUNISH) color = "#ff0040"; // punish: red
    return {
        x: Math.random() * (canvas.width - pointSize),
        y: Math.random() * (canvas.height - pointSize),
        color,
        type
    };
}
let items = [randomItem(), randomItem(), randomItem()];

// Input handling
document.addEventListener('keydown', function(e) {
  // Player 1 - WASD
  if (e.key === 'w') players[0].up = true;
  if (e.key === 's') players[0].down = true;
  if (e.key === 'a') players[0].left = true;
  if (e.key === 'd') players[0].right = true;
  // Player 2 - Arrow keys
  if (e.key === 'ArrowUp') players[1].up = true;
  if (e.key === 'ArrowDown') players[1].down = true;
  if (e.key === 'ArrowLeft') players[1].left = true;
  if (e.key === 'ArrowRight') players[1].right = true;
});
document.addEventListener('keyup', function(e) {
  // Player 1 - WASD
  if (e.key === 'w') players[0].up = false;
  if (e.key === 's') players[0].down = false;
  if (e.key === 'a') players[0].left = false;
  if (e.key === 'd') players[0].right = false;
  // Player 2 - Arrow keys
  if (e.key === 'ArrowUp') players[1].up = false;
  if (e.key === 'ArrowDown') players[1].down = false;
  if (e.key === 'ArrowLeft') players[1].left = false;
  if (e.key === 'ArrowRight') players[1].right = false;
});

let startTime = Date.now();
let timeLeft = gameDuration;
let ended = false;

// Main game loop
function update() {
  // Handle time
  if (!ended) {
    let now = Date.now();
    timeLeft = Math.max(0, gameDuration - Math.floor((now - startTime)/1000));
    document.getElementById('timer').textContent = "Time left: " + timeLeft + "s";
    if (timeLeft === 0) {
      ended = true;
      showEndGame();
    }
  }

  // Move players
  players.forEach(player => {
    let curSpd = player.speed;

    if (player.boostTimer > 0) {
      player.boostTimer--;
      if (player.boostTimer === 0) player.speed = baseSpeed;
    }

    if (ended) return;
    if (player.up) player.y -= curSpd;
    if (player.down) player.y += curSpd;
    if (player.left) player.x -= curSpd;
    if (player.right) player.x += curSpd;
    // Keep inside canvas
    player.x = Math.max(0, Math.min(canvas.width - playerSize, player.x));
    player.y = Math.max(0, Math.min(canvas.height - playerSize, player.y));
  });

  // Item collsion
  if (!ended)
  players.forEach((player, idx) => {
      items.forEach((item, ii) => {
        if(rectsCollide(player.x, player.y, playerSize, playerSize, item.x, item.y, pointSize, pointSize)) {
            // Item collected!
            if(item.type === ITEM_NORMAL) {
              player.score += 1;
              // Sound/effect có thể chèn thêm
            }
            if(item.type === ITEM_SPEED) {
              player.boostTimer = 60; // 60 frames = ~1s
              player.speed = boostSpeed;
            }
            if(item.type === ITEM_PUNISH) {
              player.score = Math.max(0, player.score-2);
            }
            document.getElementById(`score${idx+1}`).textContent = `Player ${idx+1}: ${player.score}`;
            items[ii] = randomItem();
        }
      });
  });
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // Draw Players (rounded rectangle)
  players.forEach(player => {
    ctx.save();
    ctx.fillStyle = player.color;
    ctx.shadowColor = "#333";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(player.x + 10, player.y);
    ctx.lineTo(player.x + playerSize - 10, player.y);
    ctx.quadraticCurveTo(player.x + playerSize, player.y, player.x + playerSize, player.y + 10);
    ctx.lineTo(player.x + playerSize, player.y + playerSize - 10);
    ctx.quadraticCurveTo(player.x + playerSize, player.y + playerSize, player.x + playerSize - 10, player.y + playerSize);
    ctx.lineTo(player.x + 10, player.y + playerSize);
    ctx.quadraticCurveTo(player.x, player.y + playerSize, player.x, player.y + playerSize - 10);
    ctx.lineTo(player.x, player.y + 10);
    ctx.quadraticCurveTo(player.x, player.y, player.x + 10, player.y);
    ctx.fill();
    ctx.restore();
  });
  // Draw Items
  items.forEach(item => {
      ctx.save();
      ctx.fillStyle = item.color;
      if(item.type === ITEM_NORMAL){
        ctx.beginPath();
        ctx.arc(item.x + pointSize/2, item.y + pointSize/2, pointSize/2, 0, 2*Math.PI);
        ctx.fill();
      } else if(item.type === ITEM_SPEED){
        ctx.beginPath();
        ctx.moveTo(item.x + pointSize/2, item.y);
        ctx.lineTo(item.x + pointSize, item.y + pointSize);
        ctx.lineTo(item.x, item.y + pointSize);
        ctx.closePath();
        ctx.fill();
      } else if(item.type === ITEM_PUNISH){
        ctx.beginPath();
        ctx.rect(item.x, item.y, pointSize, pointSize);
        ctx.fill();
      }
      ctx.restore();
  });
}

function rectsCollide(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw &&
         ax + aw > bx &&
         ay < by + bh &&
         ay + ah > by;
}

function showEndGame(){
    let txt = "Time's up! ";
    if(players[0].score > players[1].score)
      txt += "Player 1 (Green) wins!";
    else if(players[1].score > players[0].score)
      txt += "Player 2 (Pink) wins!";
    else
      txt += "It's a DRAW!";
    document.getElementById('endgame').textContent = txt;
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

// Start game
gameLoop();