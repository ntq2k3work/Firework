const canvas = document.getElementById('fireworksCanvas');
const ctx = canvas.getContext('2d');

// Set canvas to full screen
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Color palette for fireworks
const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
    '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
    '#F8B500', '#FF6F61', '#6B5B95', '#88B04B', '#F7CAC9',
    '#92A8D1', '#955251', '#B565A7', '#009B77', '#DD4124'
];

// Arrays to store active fireworks and particles
let fireworks = [];
let particles = [];

// Firework class
class Firework {
    constructor(targetX, targetY) {
        this.x = Math.random() * canvas.width;
        this.y = canvas.height;
        this.targetX = targetX;
        this.targetY = targetY;
        this.speed = 12;
        this.angle = Math.atan2(targetY - this.y, targetX - this.x);
        this.velocity = {
            x: Math.cos(this.angle) * this.speed,
            y: Math.sin(this.angle) * this.speed
        };
        this.trail = [];
        this.trailLength = 15;
        this.exploded = false;
        this.color = colors[Math.floor(Math.random() * colors.length)];
    }

    update() {
        // Add current position to trail
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > this.trailLength) {
            this.trail.shift();
        }

        // Move towards target
        this.x += this.velocity.x;
        this.y += this.velocity.y;

        // Check if reached target or close enough
        const distance = Math.hypot(this.targetX - this.x, this.targetY - this.y);
        if (distance < 30 || this.y < this.targetY) {
            this.exploded = true;
            return true;
        }
        return false;
    }

    draw() {
        // Draw trail
        for (let i = 0; i < this.trail.length; i++) {
            const alpha = i / this.trail.length;
            ctx.beginPath();
            ctx.arc(this.trail[i].x, this.trail[i].y, 2, 0, Math.PI * 2);
            ctx.fillStyle = this.color + Math.floor(alpha * 255).toString(16).padStart(2, '0');
            ctx.fill();
        }

        // Draw firework head with glow
        ctx.beginPath();
        ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.fill();
        ctx.shadowBlur = 0;
    }
}

// Particle class for explosion
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.angle = Math.random() * Math.PI * 2;
        this.speed = Math.random() * 8 + 2;
        this.velocity = {
            x: Math.cos(this.angle) * this.speed,
            y: Math.sin(this.angle) * this.speed
        };
        this.gravity = 0.15;
        this.friction = 0.97;
        this.alpha = 1;
        this.decay = Math.random() * 0.015 + 0.008;
        this.trail = [];
        this.trailLength = 8;
    }

    update() {
        // Add current position to trail
        this.trail.push({ x: this.x, y: this.y, alpha: this.alpha });
        if (this.trail.length > this.trailLength) {
            this.trail.shift();
        }

        // Apply physics
        this.velocity.x *= this.friction;
        this.velocity.y *= this.friction;
        this.velocity.y += this.gravity;
        this.x += this.velocity.x;
        this.y += this.velocity.y;
        this.alpha -= this.decay;

        return this.alpha <= 0;
    }

    draw() {
        // Draw trail
        for (let i = 0; i < this.trail.length; i++) {
            const trailAlpha = (i / this.trail.length) * this.trail[i].alpha * 0.5;
            ctx.beginPath();
            ctx.arc(this.trail[i].x, this.trail[i].y, 1.5, 0, Math.PI * 2);
            ctx.fillStyle = this.color + Math.floor(trailAlpha * 255).toString(16).padStart(2, '0');
            ctx.fill();
        }

        // Draw particle with glow
        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = this.color + Math.floor(this.alpha * 255).toString(16).padStart(2, '0');
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.fill();
        ctx.shadowBlur = 0;
    }
}

// Create explosion particles
function createExplosion(x, y, color) {
    const particleCount = 80;
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle(x, y, color));
    }
}

// Launch firework from bottom to target
function launchFirework(targetX, targetY) {
    fireworks.push(new Firework(targetX, targetY));
}

// Auto-launch fireworks
let lastAutoLaunch = 0;
const autoLaunchInterval = 1500;

function autoLaunch(timestamp) {
    if (timestamp - lastAutoLaunch > autoLaunchInterval) {
        const targetX = Math.random() * canvas.width * 0.8 + canvas.width * 0.1;
        const targetY = Math.random() * canvas.height * 0.5 + canvas.height * 0.1;
        launchFirework(targetX, targetY);
        lastAutoLaunch = timestamp;
    }
}

// Click handler
canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    launchFirework(x, y);
});

// Touch handler for mobile
canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    launchFirework(x, y);
});

// Animation loop
function animate(timestamp) {
    // Create trail effect with semi-transparent background
    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Auto launch fireworks
    autoLaunch(timestamp);

    // Update and draw fireworks
    for (let i = fireworks.length - 1; i >= 0; i--) {
        const firework = fireworks[i];
        const exploded = firework.update();
        firework.draw();

        if (exploded) {
            createExplosion(firework.targetX, firework.targetY, firework.color);
            fireworks.splice(i, 1);
        }
    }

    // Update and draw particles
    for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i];
        const dead = particle.update();
        particle.draw();

        if (dead) {
            particles.splice(i, 1);
        }
    }

    requestAnimationFrame(animate);
}

// Start animation
requestAnimationFrame(animate);
