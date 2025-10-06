// Game constants
const GRID_SIZE = 20;
const GAME_SPEED = 100; // milliseconds
const CANVAS_SIZE = 400;
const INITIAL_SNAKE_LENGTH = 3;

// Game variables
let canvas, ctx;
let snake = [];
let food = {};
let direction = 'right';
let nextDirection = 'right';
let gameInterval;
let score = 0;
let gameRunning = false;

// DOM elements
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const scoreDisplay = document.getElementById('score');
const finalScoreDisplay = document.getElementById('final-score');
const gameOverScreen = document.getElementById('game-over');

// Initialize the game
window.onload = function() {
    canvas = document.getElementById('game-board');
    ctx = canvas.getContext('2d');
    
    // Set canvas size
    canvas.width = CANVAS_SIZE;
    canvas.height = CANVAS_SIZE;
    
    // Add event listeners
    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', restartGame);
    document.addEventListener('keydown', handleKeyPress);
    
    // Draw initial board
    drawBoard();
};

// Draw the game board
function drawBoard() {
    ctx.fillStyle = '#e8e8e8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw grid lines
    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 1;
    
    // Draw vertical lines
    for (let x = 0; x <= canvas.width; x += CANVAS_SIZE / GRID_SIZE) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    
    // Draw horizontal lines
    for (let y = 0; y <= canvas.height; y += CANVAS_SIZE / GRID_SIZE) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

// Initialize the snake
function initSnake() {
    snake = [];
    for (let i = INITIAL_SNAKE_LENGTH - 1; i >= 0; i--) {
        snake.push({ x: i, y: 0 });
    }
}

// Generate food at random position
function generateFood() {
    const maxPos = GRID_SIZE - 1;
    
    // Generate random position
    let foodPos;
    do {
        foodPos = {
            x: Math.floor(Math.random() * maxPos),
            y: Math.floor(Math.random() * maxPos)
        };
    } while (isPositionOccupied(foodPos));
    
    food = foodPos;
}

// Check if position is occupied by snake
function isPositionOccupied(pos) {
    return snake.some(segment => segment.x === pos.x && segment.y === pos.y);
}

// Draw the snake
function drawSnake() {
    snake.forEach((segment, index) => {
        // Head is a different color
        if (index === 0) {
            ctx.fillStyle = '#2E7D32'; // Dark green for head
        } else {
            ctx.fillStyle = '#4CAF50'; // Green for body
        }
        
        drawCell(segment.x, segment.y);
    });
}

// Draw the food
function drawFood() {
    ctx.fillStyle = '#F44336'; // Red for food
    drawCell(food.x, food.y);
}

// Draw a cell at given coordinates
function drawCell(x, y) {
    const cellSize = CANVAS_SIZE / GRID_SIZE;
    ctx.fillRect(
        x * cellSize + 1, 
        y * cellSize + 1, 
        cellSize - 2, 
        cellSize - 2
    );
}

// Move the snake
function moveSnake() {
    // Update direction
    direction = nextDirection;
    
    // Calculate new head position
    const head = { ...snake[0] };
    
    switch (direction) {
        case 'up':
            head.y -= 1;
            break;
        case 'down':
            head.y += 1;
            break;
        case 'left':
            head.x -= 1;
            break;
        case 'right':
            head.x += 1;
            break;
    }
    
    // Check for collisions
    if (isCollision(head)) {
        gameOver();
        return;
    }
    
    // Add new head
    snake.unshift(head);
    
    // Check if snake ate food
    if (head.x === food.x && head.y === food.y) {
        // Increase score
        score += 10;
        scoreDisplay.textContent = score;
        
        // Generate new food
        generateFood();
    } else {
        // Remove tail if no food was eaten
        snake.pop();
    }
}

// Check for collisions
function isCollision(position) {
    // Check wall collision
    if (
        position.x < 0 || 
        position.y < 0 || 
        position.x >= GRID_SIZE || 
        position.y >= GRID_SIZE
    ) {
        return true;
    }
    
    // Check self collision (skip the tail as it will move)
    for (let i = 0; i < snake.length - 1; i++) {
        if (snake[i].x === position.x && snake[i].y === position.y) {
            return true;
        }
    }
    
    return false;
}

// Game loop
function gameLoop() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw board
    drawBoard();
    
    // Move snake
    moveSnake();
    
    // Draw food
    drawFood();
    
    // Draw snake
    drawSnake();
}

// Handle keyboard input
function handleKeyPress(event) {
    if (!gameRunning) return;
    
    switch (event.key) {
        case 'ArrowUp':
            if (direction !== 'down') nextDirection = 'up';
            break;
        case 'ArrowDown':
            if (direction !== 'up') nextDirection = 'down';
            break;
        case 'ArrowLeft':
            if (direction !== 'right') nextDirection = 'left';
            break;
        case 'ArrowRight':
            if (direction !== 'left') nextDirection = 'right';
            break;
    }
}

// Start the game
function startGame() {
    if (gameRunning) return;
    
    // Reset game state
    score = 0;
    scoreDisplay.textContent = score;
    direction = 'right';
    nextDirection = 'right';
    
    // Initialize snake and food
    initSnake();
    generateFood();
    
    // Hide/show buttons
    startBtn.classList.add('hidden');
    restartBtn.classList.remove('hidden');
    gameOverScreen.classList.add('hidden');
    
    // Start game loop
    gameRunning = true;
    gameInterval = setInterval(gameLoop, GAME_SPEED);
}

// Restart the game
function restartGame() {
    // Clear previous interval if exists
    if (gameInterval) {
        clearInterval(gameInterval);
    }
    
    // Start a new game
    startGame();
}

// Game over
function gameOver() {
    gameRunning = false;
    clearInterval(gameInterval);
    
    // Update final score
    finalScoreDisplay.textContent = score;
    
    // Show game over screen
    gameOverScreen.classList.remove('hidden');
}