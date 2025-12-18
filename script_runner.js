const canvas = document.getElementById('runnerCanvas');
const ctx = canvas.getContext('2d');
const scoreBox = document.getElementById('score-val');
const statusBox = document.getElementById('status-val');

let CW, CH, GROUND_Y, player, gameActive = false, score = 0, gameSpeed = 7, frameCount = 0;
let obstacles = [], items = [];

function init() {
    CW = canvas.width = canvas.parentElement.clientWidth;
    CH = canvas.height = canvas.parentElement.clientHeight;
    GROUND_Y = CH - 60;
}

class Player {
    constructor() {
        this.w = 40; this.h = 60; this.x = 80; this.y = GROUND_Y - this.h;
        this.vy = 0; this.gravity = 0.8; this.jumpPower = -16;
        this.isGrounded = true; this.isDucking = false; this.shield = false;
        this.anim = 0;
    }
    jump() {
        if (this.isGrounded && !this.isDucking) {
            this.vy = this.jumpPower; this.isGrounded = false;
            document.getElementById('snd-jump').play().catch(()=>{});
        }
    }
    duck(state) {
        if (this.isGrounded) {
            this.isDucking = state;
            this.h = state ? 30 : 60;
            this.y = GROUND_Y - this.h;
        }
    }
    update() {
        if (!this.isGrounded) {
            this.vy += this.gravity; this.y += this.vy;
            if (this.y + this.h >= GROUND_Y) { this.y = GROUND_Y - this.h; this.vy = 0; this.isGrounded = true; }
        }
        this.anim += 0.2;
    }
    draw() {
        ctx.save();
        // Vẽ nhân vật Pixel vui nhộn
        let px = this.x, py = this.y;
        
        // Hiệu ứng giáp
        if (this.shield) {
            ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 3;
            ctx.strokeRect(px - 5, py - 5, this.w + 10, this.h + 10);
        }

        // Đầu & Thân
        ctx.fillStyle = "#fde047"; // Tóc/Đầu
        ctx.fillRect(px + 5, py, 30, 20);
        ctx.fillStyle = "#fb923c"; // Áo
        ctx.fillRect(px, py + 20, this.w, this.h - 35);
        ctx.fillStyle = "#334155"; // Quần
        ctx.fillRect(px, py + this.h - 15, this.w, 15);

        // Chân chạy
        let legOff = Math.sin(this.anim) * 10;
        ctx.fillStyle = "#000";
        if (this.isGrounded && !this.isDucking) {
            ctx.fillRect(px + 5, py + this.h, 10, 5 + legOff);
            ctx.fillRect(px + 25, py + this.h, 10, 5 - legOff);
        }
        ctx.restore();
    }
}

function startGame() {
    init();
    player = new Player();
    obstacles = []; items = []; score = 0; gameSpeed = 7; frameCount = 0;
    gameActive = true;
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('game-over-screen').classList.add('hidden');
    statusBox.innerText = "BÌNH THƯỜNG";
    requestAnimationFrame(gameLoop);
}

function gameLoop() {
    if (!gameActive) return;
    ctx.clearRect(0, 0, CW, CH);
    frameCount++;

    // Vẽ Đất Pixel
    ctx.fillStyle = "#a16207"; ctx.fillRect(0, GROUND_Y, CW, CH - GROUND_Y);
    ctx.fillStyle = "#4ade80"; ctx.fillRect(0, GROUND_Y, CW, 15);

    // Sinh vật cản ngẫu nhiên
    if (frameCount % 100 === 0) {
        let type = Math.random() > 0.5 ? "AIR" : "GROUND";
        obstacles.push({
            x: CW, y: type === "AIR" ? GROUND_Y - 90 : GROUND_Y - 30,
            w: 40, h: 30, type: type
        });
    }

    // Sinh vật phẩm
    if (frameCount % 450 === 0) {
        items.push({ type: Math.random() > 0.5 ? 'SHIELD' : 'SPEED', x: CW, y: GROUND_Y - 100, w: 30, h: 30 });
    }

    player.update(); player.draw();

    obstacles.forEach((obs, i) => {
        obs.x -= gameSpeed;
        ctx.fillStyle = "#1e293b";
        // Vẽ vật cản hình tệp hồ sơ pixel
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
        ctx.fillStyle = "#fff"; ctx.fillRect(obs.x + 5, obs.y + 5, obs.w - 10, 2);

        if (checkHit(player, obs)) {
            if (player.shield) { player.shield = false; obstacles.splice(i, 1); statusBox.innerText = "BÌNH THƯỜNG"; }
            else endGame();
        }
    });

    items.forEach((itm, i) => {
        itm.x -= gameSpeed;
        ctx.fillStyle = itm.type === 'SHIELD' ? '#38bdf8' : '#fbbf24';
        ctx.fillRect(itm.x, itm.y, itm.w, itm.h);
        if (checkHit(player, itm)) {
            if (itm.type === 'SHIELD') { player.shield = true; statusBox.innerText = "BẢO VỆ"; }
            else { gameSpeed += 3; statusBox.innerText = "TĂNG TỐC"; setTimeout(()=>gameSpeed-=3, 2000); }
            items.splice(i, 1);
            document.getElementById('snd-item').play();
        }
    });

    score++;
    scoreBox.innerText = "SCORE " + Math.floor(score/10);
    gameSpeed += 0.001;
    requestAnimationFrame(gameLoop);
}

function checkHit(p, o) {
    return p.x < o.x + o.w && p.x + p.w > o.x && p.y < o.y + o.h && p.y + p.h > o.y;
}

function endGame() {
    gameActive = false;
    document.getElementById('snd-hit').play();
    document.getElementById('final-score').innerText = Math.floor(score/10);
    document.getElementById('game-over-screen').classList.remove('hidden');
}

// Controls
const jBtn = document.getElementById('btnJump'), dBtn = document.getElementById('btnDuck');
jBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); player.jump(); });
dBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); player.duck(true); });
window.addEventListener('pointerup', () => player.duck(false));

window.onload = init;