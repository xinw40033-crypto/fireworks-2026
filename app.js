const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const video = document.getElementById('video');
const toggleCameraBtn = document.getElementById('toggleCamera');
const gestureStatus = document.getElementById('gestureStatus');
const statusDiv = document.getElementById('status');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const COLORS = {
    kleinBlue: '#002FA7',
    magenta: '#FF2E9F',
    silverWhite: '#F0F8FF'
};

let particles = [];
let fireworks = [];
let cameraActive = false;
let currentGesture = 'none';
let patternFormed = false;
let patternTimer = null;
let surroundingFireworks = [];

class Particle {
    constructor(x, y, color, targetX = null, targetY = null) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.size = Math.random() * 3 + 1;
        this.speedX = (Math.random() - 0.5) * 8;
        this.speedY = (Math.random() - 0.5) * 8;
        this.gravity = 0.05;
        this.friction = 0.98;
        this.life = 1;
        this.decay = Math.random() * 0.01 + 0.005;
        this.targetX = targetX;
        this.targetY = targetY;
        this.inPattern = false;
        this.originalX = x;
        this.originalY = y;
    }

    update() {
        if (currentGesture === 'fist' || (patternFormed && currentGesture !== 'open')) {
            this.moveToTarget();
        } else {
            this.explode();
        }

        this.life -= this.decay;
        return this.life > 0;
    }

    moveToTarget() {
        if (this.targetX !== null && this.targetY !== null) {
            const dx = this.targetX - this.x;
            const dy = this.targetY - this.y;
            this.x += dx * 0.08;
            this.y += dy * 0.08;
            this.inPattern = true;
        }
    }

    explode() {
        this.speedY += this.gravity;
        this.speedX *= this.friction;
        this.speedY *= this.friction;
        this.x += this.speedX;
        this.y += this.speedY;
        this.inPattern = false;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.fill();
        ctx.restore();
    }
}

class Firework {
    constructor(x, y, size, color) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.color = color;
        this.particles = [];
        this.createParticles();
    }

    createParticles() {
        const particleCount = Math.floor(this.size * 50);
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount;
            const speed = Math.random() * this.size * 2 + 1;
            const particle = new Particle(this.x, this.y, this.color);
            particle.speedX = Math.cos(angle) * speed;
            particle.speedY = Math.sin(angle) * speed;
            this.particles.push(particle);
        }
    }

    update() {
        this.particles = this.particles.filter(p => p.update());
        return this.particles.length > 0;
    }

    draw() {
        this.particles.forEach(p => p.draw());
    }
}

function createFireworks() {
    const positions = [
        { x: canvas.width * 0.2, y: canvas.height * 0.3, size: 1.2 },
        { x: canvas.width * 0.4, y: canvas.height * 0.25, size: 1.5 },
        { x: canvas.width * 0.5, y: canvas.height * 0.2, size: 1.8 },
        { x: canvas.width * 0.6, y: canvas.height * 0.25, size: 1.4 },
        { x: canvas.width * 0.8, y: canvas.height * 0.3, size: 1.3 }
    ];

    const colorOptions = [COLORS.kleinBlue, COLORS.magenta, COLORS.silverWhite];

    positions.forEach(pos => {
        const color = colorOptions[Math.floor(Math.random() * colorOptions.length)];
        fireworks.push(new Firework(pos.x, pos.y, pos.size, color));
    });
}

function getPatternPoints() {
    const points = [];
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const scale = Math.min(canvas.width, canvas.height) / 1000;

    const text = '2026';
    const text2 = 'Happy New Year';
    
    ctx.font = `bold ${80 * scale}px Arial`;
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    const textWidth1 = ctx.measureText(text).width;
    const textWidth2 = ctx.measureText(text2).width;
    
    const startX1 = centerX - textWidth1 / 2;
    const startY1 = centerY - 50 * scale;
    const startX2 = centerX - textWidth2 / 2;
    const startY2 = centerY + 50 * scale;

    for (let i = 0; i < 800; i++) {
        const isYear = i < 400;
        const textStr = isYear ? text : text2;
        const startX = isYear ? startX1 : startX2;
        const startY = isYear ? startY1 : startY2;
        
        const charIndex = (i % (isYear ? 4 : 14));
        const char = textStr[charIndex];
        
        const charWidth = ctx.measureText(char).width;
        const charX = startX + (isYear ? charIndex * (textWidth1 / 4) : charIndex * (textWidth2 / 14));
        const charY = startY + (Math.random() - 0.5) * 40 * scale;
        
        const offsetX = (Math.random() - 0.5) * charWidth * 0.8;
        const offsetY = (Math.random() - 0.5) * 60 * scale;
        
        points.push({
            x: charX + offsetX,
            y: charY + offsetY,
            color: [COLORS.kleinBlue, COLORS.magenta, COLORS.silverWhite][Math.floor(Math.random() * 3)]
        });
    }

    return points;
}

function createPatternParticles() {
    const patternPoints = getPatternPoints();
    particles = [];
    
    patternPoints.forEach(point => {
        const particle = new Particle(
            Math.random() * canvas.width,
            Math.random() * canvas.height,
            point.color,
            point.x,
            point.y
        );
        particles.push(particle);
    });
}

function createSurroundingFireworks() {
    const positions = [
        { x: 100, y: 100 },
        { x: canvas.width - 100, y: 100 },
        { x: 100, y: canvas.height - 100 },
        { x: canvas.width - 100, y: canvas.height - 100 },
        { x: canvas.width / 2, y: 50 },
        { x: canvas.width / 2, y: canvas.height - 50 }
    ];

    positions.forEach(pos => {
        const color = [COLORS.kleinBlue, COLORS.magenta, COLORS.silverWhite][Math.floor(Math.random() * 3)];
        surroundingFireworks.push(new Firework(pos.x, pos.y, 1, color));
    });
}

function detectGesture(landmarks) {
    const fingerTips = [8, 12, 16, 20];
    const fingerBases = [5, 9, 13, 17];
    const thumbTip = 4;
    const thumbBase = 2;

    let extendedFingers = 0;

    fingerTips.forEach((tip, i) => {
        if (landmarks[tip].y < landmarks[fingerBases[i]].y) {
            extendedFingers++;
        }
    });

    if (landmarks[thumbTip].x < landmarks[thumbBase].x) {
        extendedFingers++;
    }

    if (extendedFingers >= 4) {
        return 'open';
    } else if (extendedFingers <= 1) {
        return 'fist';
    }
    return 'none';
}

function onResults(results) {
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const gesture = detectGesture(results.multiHandLandmarks[0]);
        
        if (gesture !== currentGesture) {
            currentGesture = gesture;
            
            if (gesture === 'fist') {
                gestureStatus.textContent = '手势：握住手 - 汇聚粒子';
                statusDiv.textContent = '正在汇聚成图案...';
                createPatternParticles();
                patternFormed = true;
                
                if (patternTimer) clearTimeout(patternTimer);
                patternTimer = setTimeout(() => {
                    createSurroundingFireworks();
                    statusDiv.textContent = '2026 Happy New Year!';
                }, 2000);
            } else if (gesture === 'open') {
                gestureStatus.textContent = '手势：打开手 - 打散粒子';
                statusDiv.textContent = '粒子正在散开...';
                patternFormed = false;
                surroundingFireworks = [];
                
                if (patternTimer) clearTimeout(patternTimer);
            } else {
                gestureStatus.textContent = '手势：未识别';
            }
        }
    }
}

async function setupCamera() {
    const hands = new Hands({
        locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/${file}`;
        }
    });

    hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.7,
        minTrackingConfidence: 0.5
    });

    hands.onResults(onResults);

    const camera = new Camera(video, {
        onFrame: async () => {
            await hands.send({ image: video });
        },
        width: 320,
        height: 240
    });

    await camera.start();
}

toggleCameraBtn.addEventListener('click', async () => {
    if (!cameraActive) {
        try {
            await setupCamera();
            video.style.display = 'block';
            gestureStatus.style.display = 'block';
            toggleCameraBtn.textContent = '关闭摄像头';
            cameraActive = true;
            statusDiv.textContent = '摄像头已打开，请使用手势控制';
        } catch (error) {
            console.error('摄像头启动失败:', error);
            statusDiv.textContent = '摄像头启动失败，请检查权限';
        }
    } else {
        video.style.display = 'none';
        gestureStatus.style.display = 'none';
        toggleCameraBtn.textContent = '打开摄像头';
        cameraActive = false;
        currentGesture = 'none';
        patternFormed = false;
        surroundingFireworks = [];
        statusDiv.textContent = '5朵烟花绽放中...';
    }
});

function animate() {
    ctx.fillStyle = 'rgba(0, 0, 17, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    fireworks = fireworks.filter(fw => {
        fw.update();
        fw.draw();
        return fw.particles.length > 0;
    });

    if (fireworks.length === 0 && !patternFormed) {
        createFireworks();
    }

    particles = particles.filter(p => {
        p.update();
        p.draw();
        return p.life > 0;
    });

    surroundingFireworks = surroundingFireworks.filter(fw => {
        fw.update();
        fw.draw();
        return fw.particles.length > 0;
    });

    if (patternFormed && surroundingFireworks.length === 0) {
        createSurroundingFireworks();
    }

    requestAnimationFrame(animate);
}

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

createFireworks();
animate();