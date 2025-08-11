
/* Simple HTML5 canvas runner with SVG assets.
   Controls: SPACE or click/tap to jump.
*/
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const w = canvas.width = 900;
const h = canvas.height = 220;

let scoreEl = document.getElementById('score');
let restartBtn = document.getElementById('restart');

let running = true;
let score = 0;
let speed = 3.5;
let gravity = 0.9;

const assets = {};
const assetList = [
  'assets/dragon.svg',
  'assets/cloud.svg',
  'assets/ground.svg',
  'assets/rock.svg'
];

// preload images
let loaded = 0;
for(let path of assetList){
  const img = new Image();
  img.src = path;
  img.onload = ()=>{ loaded++; if(loaded===assetList.length) init(); };
  assets[path] = img;
}

// game objects
const player = {
  x: 60, y: 0, w: 64, h: 48,
  vy: 0, onGround: true,
  draw(){
    // draw dragon image
    const img = assets['assets/dragon.svg'];
    ctx.drawImage(img, this.x, this.y, this.w, this.h);
  },
  update(){
    this.vy += gravity*0.6;
    this.y += this.vy;
    if(this.y + this.h >= groundY){
      this.y = groundY - this.h;
      this.vy = 0;
      this.onGround = true;
    } else this.onGround = false;
  },
  jump(){
    if(this.onGround){
      this.vy = -12.8;
      this.onGround = false;
    }
  }
};

const clouds = [];
const obstacles = [];
const rocks = []; // small visual

const groundY = h - 34;

// helpers
function rand(min,max){ return Math.random()*(max-min)+min; }

function spawnCloud(){
  clouds.push({x:w + rand(10,200), y: rand(18,80), speed: rand(0.4,1.0), img: assets['assets/cloud.svg'], scale: rand(0.7,1.2)});
}

function spawnObstacle(){
  const size = rand(28,56);
  obstacles.push({x:w+20, y:groundY-size, w:size, h:size, speed: speed, img: assets['assets/rock.svg']});
}

function init(){
  // initial positions
  player.y = groundY - player.h;
  for(let i=0;i<3;i++) spawnCloud();
  setInterval(()=>spawnCloud(), 2500);
  setInterval(()=>spawnObstacle(), 1700);
  requestAnimationFrame(loop);
}

// input
window.addEventListener('keydown', e=>{ if(e.code==='Space'){ e.preventDefault(); player.jump(); if(!running){ reset(); } } });
canvas.addEventListener('click', ()=>{ player.jump(); if(!running){ reset(); } });
restartBtn.addEventListener('click', ()=> reset());

// main loop
let lastTime = 0;
function loop(t){
  const dt = t - lastTime;
  lastTime = t;
  // clear
  ctx.clearRect(0,0,w,h);

  // background sky subtle gradient (already CSS canvas bg, but draw clouds)
  // draw clouds
  for(let c of clouds){
    c.x -= c.speed * (speed/2);
    if(c.x + 180 < 0){ c.x = w + rand(10,200); c.y = rand(18,80); }
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.drawImage(c.img, c.x, c.y, 140*c.scale, 60*c.scale);
    ctx.restore();
  }

  // parallax mountains (simple shapes)
  drawMountains();

  // ground
  const gimg = assets['assets/ground.svg'];
  ctx.drawImage(gimg, 0, groundY, w, 60);

  // obstacles
  for(let i=obstacles.length-1;i>=0;i--){
    let ob = obstacles[i];
    ob.x -= ob.speed * (speed/3 + 0.5);
    ctx.drawImage(ob.img, ob.x, ob.y, ob.w, ob.h);
    // collision
    if(ob.x < player.x + player.w - 10 && ob.x + ob.w - 8 > player.x && player.y + player.h - 6 > ob.y){
      // hit
      gameOver();
    }
    if(ob.x + ob.w < -50) obstacles.splice(i,1);
  }

  // player
  player.update();
  player.draw();

  // score & speed up
  if(running){
    score += 0.02 * (speed/2);
    if(Math.floor(score) % 100 === 0 && Math.floor(score) !== 0){
      speed += 0.01;
    }
  }
  scoreEl.textContent = Math.floor(score);

  if(running) requestAnimationFrame(loop);
}

function drawMountains(){
  // simple stylized mountains for depth
  ctx.save();
  ctx.translate(0,0);
  const g = ctx.createLinearGradient(0,0,0,groundY);
  g.addColorStop(0,'#7fb3d5');
  g.addColorStop(1,'#6aa1c7');
  ctx.fillStyle = g;
  // left mountain
  ctx.beginPath();
  ctx.moveTo(90, groundY - 10);
  ctx.lineTo(190, groundY - 120);
  ctx.lineTo(300, groundY - 10);
  ctx.closePath();
  ctx.globalAlpha = 0.22;
  ctx.fill();
  // right mountain
  ctx.beginPath();
  ctx.moveTo(420, groundY - 10);
  ctx.lineTo(540, groundY - 150);
  ctx.lineTo(720, groundY - 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function gameOver(){
  running = false;
  // draw overlay
  ctx.save();
  ctx.fillStyle = 'rgba(5,10,10,0.4)';
  ctx.fillRect(0,0,w,h);
  ctx.fillStyle = '#fff';
  ctx.font = '26px Inter, Arial';
  ctx.textAlign = 'center';
  ctx.fillText('MẤT MẠNG — GAME OVER', w/2, h/2 - 8);
  ctx.font = '14px Inter, Arial';
  ctx.fillText('Nhấn CHƠI LẠI để thử nữa', w/2, h/2 + 18);
  ctx.restore();
}

function reset(){
  score = 0;
  speed = 3.5;
  obstacles.length = 0;
  running = true;
  lastTime = 0;
  requestAnimationFrame(loop);
}
