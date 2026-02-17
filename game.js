// ==============================
// Canvas Setup
// ==============================

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;


// ==============================
// Input
// ==============================

const keys = {};

window.addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;
});

window.addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
});


// ==============================
// Map (0 = floor, 1 = wall)
// ==============================

const tileSize = 32;

const map = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
];

const mapWidth = map[0].length * tileSize;
const mapHeight = map.length * tileSize;


// ==============================
// Player
// ==============================

const player = {
  x: 100,
  y: 100,
  w: 28,
  h: 28,
  speed: 2,
  color: "cyan"
};


// ==============================
// NPC
// ==============================

const npc = {
  x: 300,
  y: 200,
  w: 28,
  h: 28,
  color: "orange",
  text: "Hello, hero. This world is unfinished."
};


// ==============================
// Camera
// ==============================

const camera = {
  x: 0,
  y: 0
};


// ==============================
// Dialogue System
// ==============================

let dialogActive = false;
let dialogText = "";

function showDialog(text) {
  dialogActive = true;
  dialogText = text;
}

function closeDialog() {
  dialogActive = false;
}


// ==============================
// Utilities
// ==============================

function isWall(x, y) {

  const left = Math.floor(x / tileSize);
  const right = Math.floor((x + player.w) / tileSize);
  const top = Math.floor(y / tileSize);
  const bottom = Math.floor((y + player.h) / tileSize);

  if (
    map[top]?.[left] === 1 ||
    map[top]?.[right] === 1 ||
    map[bottom]?.[left] === 1 ||
    map[bottom]?.[right] === 1
  ) {
    return true;
  }

  return false;
}


function rectsCollide(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}


// ==============================
// Update
// ==============================

function updatePlayer() {

  let newX = player.x;
  let newY = player.y;

  if (keys["w"]) newY -= player.speed;
  if (keys["s"]) newY += player.speed;
  if (keys["a"]) newX -= player.speed;
  if (keys["d"]) newX += player.speed;

  if (!isWall(newX, player.y)) {
    player.x = newX;
  }

  if (!isWall(player.x, newY)) {
    player.y = newY;
  }
}


function updateCamera() {

  camera.x = player.x - WIDTH / 2 + player.w / 2;
  camera.y = player.y - HEIGHT / 2 + player.h / 2;

  camera.x = Math.max(0, Math.min(camera.x, mapWidth - WIDTH));
  camera.y = Math.max(0, Math.min(camera.y, mapHeight - HEIGHT));
}


function updateNPC() {

  if (rectsCollide(player, npc)) {

    if (keys["e"] && !dialogActive) {
      showDialog(npc.text);
    }
  }
}


function update() {

  if (!dialogActive) {
    updatePlayer();
  }

  updateCamera();
  updateNPC();

  if (dialogActive && keys["escape"]) {
    closeDialog();
  }
}


// ==============================
// Draw
// ==============================

function drawMap() {

  for (let y = 0; y < map.length; y++) {
    for (let x = 0; x < map[y].length; x++) {

      if (map[y][x] === 1) {
        ctx.fillStyle = "#333";
      } else {
        ctx.fillStyle = "#777";
      }

      ctx.fillRect(
        x * tileSize - camera.x,
        y * tileSize - camera.y,
        tileSize,
        tileSize
      );
    }
  }
}


function drawPlayer() {

  ctx.fillStyle = player.color;

  ctx.fillRect(
    player.x - camera.x,
    player.y - camera.y,
    player.w,
    player.h
  );
}


function drawNPC() {

  ctx.fillStyle = npc.color;

  ctx.fillRect(
    npc.x - camera.x,
    npc.y - camera.y,
    npc.w,
    npc.h
  );
}


function drawDialog() {

  if (!dialogActive) return;

  ctx.fillStyle = "rgba(0,0,0,0.8)";
  ctx.fillRect(40, HEIGHT - 140, WIDTH - 80, 100);

  ctx.strokeStyle = "white";
  ctx.strokeRect(40, HEIGHT - 140, WIDTH - 80, 100);

  ctx.fillStyle = "white";
  ctx.font = "16px monospace";

  wrapText(
    dialogText,
    60,
    HEIGHT - 110,
    WIDTH - 120,
    20
  );
}


function wrapText(text, x, y, maxWidth, lineHeight) {

  const words = text.split(" ");
  let line = "";

  for (let i = 0; i < words.length; i++) {

    const test = line + words[i] + " ";
    const width = ctx.measureText(test).width;

    if (width > maxWidth && i > 0) {
      ctx.fillText(line, x, y);
      line = words[i] + " ";
      y += lineHeight;
    } else {
      line = test;
    }
  }

  ctx.fillText(line, x, y);
}


function draw() {

  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  drawMap();
  drawNPC();
  drawPlayer();
  drawDialog();
}


// ==============================
// Game Loop
// ==============================

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

loop();
