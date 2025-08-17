class FlappyBird {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.startButton = document.getElementById('startButton');
        this.restartButton = document.getElementById('restartButton');
        this.gameOverlay = document.getElementById('gameOverlay');
        this.scoreElement = document.getElementById('score');
        this.finalScoreElement = document.getElementById('finalScore');
        
        this.gameState = 'menu'; // menu, countdown, playing, gameOver
        this.score = 0;
        this.highScore = localStorage.getItem('flappyHighScore') || 0;
        this.countdown = 3;
        
        this.bird = {
            x: 150,
            y: 300,
            velocity: 0,
            gravity: 0.6,
            size: 20,
            flapPower: -10
        };
        
        this.pipes = [];
        this.pipeWidth = 80;
        this.pipeGap = 200;
        this.pipeSpeed = 2;
        this.pipeSpawnRate = 150;
        this.pipeTimer = 0;
        
        this.background = {
            stars: [],
            nebula: []
        };
        
        this.particles = [];
        
        this.setupEventListeners();
        this.initBackground();
        this.gameLoop();
    }
    
    setupEventListeners() {
        this.startButton.addEventListener('click', () => this.startGame());
        this.restartButton.addEventListener('click', () => this.restartGame());
        
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                if (this.gameState === 'playing') {
                    this.flap();
                } else if (this.gameState === 'menu') {
                    this.startGame();
                }
            }
        });
    }
    
    initBackground() {
        // Create stars
        for (let i = 0; i < 100; i++) {
            this.background.stars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 2 + 1,
                speed: Math.random() * 0.5 + 0.1
            });
        }
        
        // Create nebula clouds
        for (let i = 0; i < 5; i++) {
            this.background.nebula.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 200 + 100,
                opacity: Math.random() * 0.3 + 0.1
            });
        }
    }
    
    startGame() {
        this.gameState = 'countdown';
        this.score = 0;
        this.bird.y = 300;
        this.bird.velocity = 0;
        this.pipes = [];
        this.pipeTimer = 0;
        this.particles = [];
        this.updateScore();
        this.startButton.style.display = 'none';
        this.startCountdown();
    }
    
    startCountdown() {
        this.countdown = 3;
        const countdownInterval = setInterval(() => {
            this.countdown--;
            if (this.countdown <= 0) {
                clearInterval(countdownInterval);
                this.gameState = 'playing';
            }
        }, 1000);
    }
    
    restartGame() {
        this.gameOverlay.style.display = 'none';
        this.startButton.style.display = 'inline-block';
        this.gameState = 'menu';
        this.countdown = 3;
    }
    
    flap() {
        this.bird.velocity = this.bird.flapPower;
        
        // Create flap particles
        for (let i = 0; i < 8; i++) {
            this.particles.push({
                x: this.bird.x - 10,
                y: this.bird.y + 10,
                vx: (Math.random() - 0.5) * 4,
                vy: Math.random() * 2 + 1,
                life: 30,
                color: '#00ffff'
            });
        }
    }
    
    update() {
        if (this.gameState !== 'playing') return;
        
        // Update bird
        this.bird.velocity += this.bird.gravity;
        this.bird.y += this.bird.velocity;
        
        // Update pipes
        this.pipeTimer++;
        if (this.pipeTimer >= this.pipeSpawnRate) {
            this.spawnPipe();
            this.pipeTimer = 0;
        }
        
        this.pipes.forEach(pipe => {
            pipe.x -= this.pipeSpeed;
        });
        
        // Remove off-screen pipes
        this.pipes = this.pipes.filter(pipe => pipe.x > -this.pipeWidth);
        
        // Update particles
        this.particles.forEach(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life--;
        });
        this.particles = this.particles.filter(particle => particle.life > 0);
        
        // Check collisions
        this.checkCollisions();
        
        // Update score
        this.pipes.forEach(pipe => {
            if (pipe.x + this.pipeWidth < this.bird.x && !pipe.passed) {
                pipe.passed = true;
                this.score++;
                this.updateScore();
                this.addScoreParticles();
            }
        });
    }
    
    spawnPipe() {
        const gapY = Math.random() * (this.canvas.height - this.pipeGap - 100) + 50;
        this.pipes.push({
            x: this.canvas.width,
            gapY: gapY,
            passed: false
        });
    }
    
    checkCollisions() {
        // Ground collision
        if (this.bird.y + this.bird.size > this.canvas.height || this.bird.y < 0) {
            this.gameOver();
            return;
        }
        
        // Pipe collision
        this.pipes.forEach(pipe => {
            if (this.bird.x + this.bird.size > pipe.x && 
                this.bird.x < pipe.x + this.pipeWidth) {
                if (this.bird.y < pipe.gapY || 
                    this.bird.y + this.bird.size > pipe.gapY + this.pipeGap) {
                    this.gameOver();
                    return;
                }
            }
        });
    }
    
    gameOver() {
        this.gameState = 'gameOver';
        this.finalScoreElement.textContent = this.score;
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('flappyHighScore', this.highScore);
        }
        
        this.gameOverlay.style.display = 'flex';
    }
    
    updateScore() {
        this.scoreElement.textContent = this.score;
        this.scoreElement.classList.add('score-pulse');
        setTimeout(() => {
            this.scoreElement.classList.remove('score-pulse');
        }, 300);
    }
    
    addScoreParticles() {
        for (let i = 0; i < 5; i++) {
            this.particles.push({
                x: this.canvas.width / 2,
                y: 100,
                vx: (Math.random() - 0.5) * 6,
                vy: -Math.random() * 3 - 2,
                life: 60,
                color: '#00ff88'
            });
        }
    }
    
    draw() {
        // Clear canvas
        this.ctx.fillStyle = '#0a0a0a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw background
        this.drawBackground();
        
        if (this.gameState === 'playing') {
            // Draw pipes
            this.drawPipes();
            
            // Draw bird
            this.drawBird();
            
            // Draw particles
            this.drawParticles();
        } else if (this.gameState === 'countdown') {
            // Draw countdown
            this.drawCountdown();
        }
    }
    
    drawBackground() {
        // Draw nebula
        this.background.nebula.forEach(nebula => {
            const gradient = this.ctx.createRadialGradient(
                nebula.x, nebula.y, 0,
                nebula.x, nebula.y, nebula.size
            );
            gradient.addColorStop(0, `rgba(0, 255, 255, ${nebula.opacity})`);
            gradient.addColorStop(1, 'rgba(0, 255, 255, 0)');
            
            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.arc(nebula.x, nebula.y, nebula.size, 0, Math.PI * 2);
            this.ctx.fill();
        });
        
        // Draw stars
        this.background.stars.forEach(star => {
            this.ctx.fillStyle = '#ffffff';
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Move stars
            star.x -= star.speed;
            if (star.x < 0) {
                star.x = this.canvas.width;
                star.y = Math.random() * this.canvas.height;
            }
        });
    }
    
    drawPipes() {
        this.pipes.forEach(pipe => {
            // Top pipe
            const topGradient = this.ctx.createLinearGradient(
                pipe.x, 0, pipe.x + this.pipeWidth, 0
            );
            topGradient.addColorStop(0, '#00ffff');
            topGradient.addColorStop(1, '#00ff88');
            
            this.ctx.fillStyle = topGradient;
            this.ctx.fillRect(pipe.x, 0, this.pipeWidth, pipe.gapY);
            
            // Bottom pipe
            const bottomGradient = this.ctx.createLinearGradient(
                pipe.x, pipe.gapY + this.pipeGap, pipe.x + this.pipeWidth, pipe.gapY + this.pipeGap
            );
            bottomGradient.addColorStop(0, '#00ff88');
            bottomGradient.addColorStop(1, '#00ffff');
            
            this.ctx.fillStyle = bottomGradient;
            this.ctx.fillRect(
                pipe.x, 
                pipe.gapY + this.pipeGap, 
                this.pipeWidth, 
                this.canvas.height - pipe.gapY - this.pipeGap
            );
            
            // Pipe borders with glow
            this.ctx.strokeStyle = '#00ffff';
            this.ctx.lineWidth = 3;
            this.ctx.shadowColor = '#00ffff';
            this.ctx.shadowBlur = 10;
            
            // Top pipe border
            this.ctx.strokeRect(pipe.x, 0, this.pipeWidth, pipe.gapY);
            
            // Bottom pipe border
            this.ctx.strokeRect(
                pipe.x, 
                pipe.gapY + this.pipeGap, 
                this.pipeWidth, 
                this.canvas.height - pipe.gapY - this.pipeGap
            );
            
            this.ctx.shadowBlur = 0;
        });
    }
    
    drawBird() {
        // Bird glow
        this.ctx.shadowColor = '#00ffff';
        this.ctx.shadowBlur = 20;
        
        // Bird body
        const birdGradient = this.ctx.createRadialGradient(
            this.bird.x + 10, this.bird.y + 10, 0,
            this.bird.x + 10, this.bird.y + 10, this.bird.size
        );
        birdGradient.addColorStop(0, '#00ffff');
        birdGradient.addColorStop(1, '#00ff88');
        
        this.ctx.fillStyle = birdGradient;
        this.ctx.beginPath();
        this.ctx.arc(this.bird.x + 10, this.bird.y + 10, this.bird.size, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Bird eye
        this.ctx.fillStyle = '#ffffff';
        this.ctx.beginPath();
        this.ctx.arc(this.bird.x + 15, this.bird.y + 5, 4, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.shadowBlur = 0;
    }
    
    drawParticles() {
        this.particles.forEach(particle => {
            this.ctx.globalAlpha = particle.life / 30;
            this.ctx.fillStyle = particle.color;
            this.ctx.shadowColor = particle.color;
            this.ctx.shadowBlur = 10;
            
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, 3, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.shadowBlur = 0;
        });
        this.ctx.globalAlpha = 1;
    }
    
    drawCountdown() {
        // Draw countdown number
        this.ctx.fillStyle = '#00ffff';
        this.ctx.font = 'bold 120px Courier New';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        
        // Add glow effect
        this.ctx.shadowColor = '#00ffff';
        this.ctx.shadowBlur = 30;
        
        this.ctx.fillText(this.countdown, this.canvas.width / 2, this.canvas.height / 2);
        
        // Reset shadow
        this.ctx.shadowBlur = 0;
        
        // Draw "GET READY!" text
        this.ctx.fillStyle = '#00ff88';
        this.ctx.font = 'bold 40px Courier New';
        this.ctx.fillText('GET READY!', this.canvas.width / 2, this.canvas.height / 2 + 100);
    }
    
    gameLoop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    new FlappyBird();
});
