const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const gameOverElement = document.getElementById('gameOver');

// Game State
let score = 0;
let isGameOver = false;
let frameCount = 0;

// Player
const player = {
    x: canvas.width / 2 - 15,
    y: canvas.height - 50,
    width: 30,
    height: 30,
    speed: 5,
    color: '#00ff00',
    dx: 0
};

// Arrays
let bullets = [];
let enemies = [];

// Input Handling
const keys = {
    ArrowLeft: false,
    ArrowRight: false,
    Space: false
};

document.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft') keys.ArrowLeft = true;
    if (e.code === 'ArrowRight') keys.ArrowRight = true;
    if (e.code === 'Space') {
        if (!keys.Space && !isGameOver) shoot();
        keys.Space = true;
    }
    if (e.code === 'KeyR' && isGameOver) resetGame();
});

document.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft') keys.ArrowLeft = false;
    if (e.code === 'ArrowRight') keys.ArrowRight = false;
    if (e.code === 'Space') keys.Space = false;
});

function shoot() {
    bullets.push({
        x: player.x + player.width / 2 - 2,
        y: player.y,
        width: 4,
        height: 10,
        speed: 7,
        color: '#ffff00'
    });
}

function spawnEnemy() {
    const size = 30;
    const x = Math.random() * (canvas.width - size);
    enemies.push({
        x: x,
        y: -size,
        width: size,
        height: size,
        speed: 2 + Math.random() * 2, // Random speed
        color: '#ff0000'
    });
}

function resetGame() {
    score = 0;
    isGameOver = false;
    bullets = [];
    enemies = [];
    player.x = canvas.width / 2 - 15;
    scoreElement.innerText = `Score: ${score}`;
    gameOverElement.style.display = 'none';
    gameLoop();
}

function update() {
    if (isGameOver) return;

    // Player Movement
    if (keys.ArrowLeft && player.x > 0) player.x -= player.speed;
    if (keys.ArrowRight && player.x < canvas.width - player.width) player.x += player.speed;

    // Bullets
    for (let i = bullets.length - 1; i >= 0; i--) {
        bullets[i].y -= bullets[i].speed;
        if (bullets[i].y < 0) bullets.splice(i, 1);
    }

    // Enemies
    if (frameCount % 60 === 0) spawnEnemy(); // Spawn every ~1 second (assuming 60fps)

    for (let i = enemies.length - 1; i >= 0; i--) {
        enemies[i].y += enemies[i].speed;

        // Collision: Enemy vs Player
        if (rectIntersect(player, enemies[i])) {
            isGameOver = true;
            gameOverElement.style.display = 'block';
        }

        // Remove if off screen
        if (enemies[i].y > canvas.height) {
            enemies.splice(i, 1);
        }
    }

    // Collision: Bullet vs Enemy
    for (let i = bullets.length - 1; i >= 0; i--) {
        for (let j = enemies.length - 1; j >= 0; j--) {
            if (rectIntersect(bullets[i], enemies[j])) {
                score += 10;
                scoreElement.innerText = `Score: ${score}`;
                bullets.splice(i, 1);
                enemies.splice(j, 1);
                break; // Bullet hits only one enemy
            }
        }
    }

    frameCount++;
}

function draw() {
    // Clear
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Player
    ctx.fillStyle = player.color;
    // Draw simple triangle for plane
    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2, player.y);
    ctx.lineTo(player.x + player.width, player.y + player.height);
    ctx.lineTo(player.x, player.y + player.height);
    ctx.fill();

    // Bullets
    ctx.fillStyle = '#ffff00';
    bullets.forEach(b => ctx.fillRect(b.x, b.y, b.width, b.height));

    // Enemies
    ctx.fillStyle = '#ff0000';
    enemies.forEach(e => ctx.fillRect(e.x, e.y, e.width, e.height));
}

function rectIntersect(r1, r2) {
    return !(r2.x > r1.x + r1.width || 
             r2.x + r2.width < r1.x || 
             r2.y > r1.y + r1.height || 
             r2.y + r2.height < r1.y);
}

function gameLoop() {
    if (!isGameOver) {
        update();
        draw();
        requestAnimationFrame(gameLoop);
    }
}

// Start
gameLoop();
