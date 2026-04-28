// STATE VARIABLES
let currentStep = 0;
const totalSteps = 8;

// DOM ELEMENTS
const pages = document.querySelectorAll('.page');
const bgMusic = document.getElementById('bg-music');
const musicToggleBtn = document.getElementById('music-toggle');
const typeWriterElem = document.getElementById('typewriter-text');
const cursorDot = document.querySelector('.cursor-dot');
const cursorOutline = document.querySelector('.cursor-outline');

// --- CUSTOM CURSOR LOGIC ---
window.addEventListener('mousemove', (e) => {
    const posX = e.clientX;
    const posY = e.clientY;

    cursorDot.style.left = `${posX}px`;
    cursorDot.style.top = `${posY}px`;

    setTimeout(() => {
        cursorOutline.style.left = `${posX}px`;
        cursorOutline.style.top = `${posY}px`;
    }, 50);
});

// Enlarge cursor on interactive elements (including videos)
document.querySelectorAll('button, .gift-box, video').forEach(el => {
    el.addEventListener('mouseenter', () => {
        cursorOutline.style.width = '60px';
        cursorOutline.style.height = '60px';
        cursorOutline.style.background = 'rgba(255, 107, 139, 0.1)';
        cursorOutline.style.borderColor = 'rgba(255, 107, 139, 0.8)';
    });
    el.addEventListener('mouseleave', () => {
        cursorOutline.style.width = '40px';
        cursorOutline.style.height = '40px';
        cursorOutline.style.background = 'transparent';
        cursorOutline.style.borderColor = 'var(--primary-light)';
    });
});

// --- 3D TILT EFFECT FOR CARDS ---
const cards = document.querySelectorAll('.tilt-card');
cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        if (window.innerWidth < 768) return; 
        
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const tiltX = ((y - centerY) / centerY) * -8; 
        const tiltY = ((x - centerX) / centerX) * 8;
        
        card.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.02, 1.02, 1.02)`;
    });
    
    card.addEventListener('mouseleave', () => {
        card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
        card.style.transition = 'transform 0.5s ease';
    });
    
    card.addEventListener('mouseenter', () => {
        card.style.transition = 'none'; 
    });
});

// Note: The 'Gallery Card' (id="gallery-card") intentionally does not have the 'tilt-card' class 
// because a 3D tilt combined with a scrollable container makes it very hard to click and scroll the videos.


// --- NAVIGATION LOGIC ---
function startExperience() {
    bgMusic.volume = 0.3;
    bgMusic.play().catch(() => console.log("Audio autoplay prevented by browser"));
    musicToggleBtn.innerHTML = "🔊 Pause Music";
    
    generateFloatingElements();
    nextPage();
}

function nextPage() {
    if (currentStep < totalSteps - 1) {
        pages[currentStep].classList.remove('active');
        currentStep++;
        pages[currentStep].classList.add('active');
        handleTriggers(currentStep);
    }
}

function prevPage() {
    if (currentStep > 1) {
        pages[currentStep].classList.remove('active');
        currentStep--;
        pages[currentStep].classList.add('active');
    }
}

function handleTriggers(step) {
    if (step === 1) {
        typeWriterElem.innerHTML = '';
        typeWriter("I was going to write something really emotional...", 0);
    } else if (step === 7) {
        startFireworks();
    }
}

// --- TYPEWRITER EFFECT ---
function typeWriter(text, i) {
    if (i < text.length) {
        typeWriterElem.innerHTML = text.substring(0, i + 1) + '<span style="color:var(--primary)">|</span>';
        setTimeout(() => typeWriter(text, i + 1), 60);
    } else {
        typeWriterElem.innerHTML = text;
    }
}

// --- FLOATING BACKGROUND EMOJIS ---
function generateFloatingElements() {
    const container = document.getElementById('floating-elements');
    const emojis = ['🌸', '✨', '💖', '👑', '🦋', '🎈'];
    
    setInterval(() => {
        const el = document.createElement('div');
        el.classList.add('floating-shape');
        el.innerText = emojis[Math.floor(Math.random() * emojis.length)];
        el.style.left = Math.random() * 100 + 'vw';
        el.style.animationDuration = (Math.random() * 6 + 6) + 's';
        el.style.fontSize = (Math.random() * 15 + 20) + 'px';
        
        container.appendChild(el);
        setTimeout(() => el.remove(), 12000);
    }, 600);
}

// --- QUIZ LOGIC ---
function checkQuiz() {
    const response = document.getElementById('quiz-response');
    response.classList.remove('hidden');
    response.innerHTML = "Trick question! It's actually all three. But mostly the hidden heart of gold... very hidden though. 🕵️‍♂️💖";
    fireConfetti();
}

// --- GIFT LOGIC ---
function openGift(element, message) {
    if (!element.classList.contains('opened')) {
        element.classList.add('opened');
        element.innerHTML = message;
        fireConfetti();
    }
}

// --- CAKE LOGIC ---
function blowCandles() {
    const flames = document.querySelectorAll('.flame');
    const btn = document.getElementById('blow-btn');
    
    flames.forEach(flame => flame.style.display = 'none');
    
    btn.innerHTML = "Wishes sent to the universe! ✨";
    btn.style.background = "var(--secondary)";
    fireConfetti();
}

// --- MUSIC TOGGLE ---
musicToggleBtn.addEventListener('click', () => {
    if (bgMusic.paused) {
        bgMusic.play();
        musicToggleBtn.innerHTML = "🔊 Pause Music";
    } else {
        bgMusic.pause();
        musicToggleBtn.innerHTML = "🎵 Play Music";
    }
});


// --- CANVAS FIREWORKS & CONFETTI ENGINE ---
const canvas = document.getElementById('fx-canvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

let particles = [];
let isFireworksActive = false;
const colors = ['#ff6b8b', '#ff9aae', '#8c82fc', '#ffcc00', '#fff'];

class Particle {
    constructor(x, y, color, isFirework = false) {
        this.x = x; this.y = y;
        this.color = color;
        this.isFirework = isFirework;
        
        if (isFirework) {
            this.velocity = { x: (Math.random() - 0.5) * 10, y: (Math.random() - 0.5) * 10 };
            this.gravity = 0.05; this.friction = 0.96; this.life = 120;
        } else {
            this.velocity = { x: (Math.random() - 0.5) * 6, y: Math.random() * 3 + 2 };
            this.gravity = 0; this.friction = 1; this.life = 250;
            this.rotation = Math.random() * 360;
            this.rotationSpeed = (Math.random() - 0.5) * 15;
            this.size = Math.random() * 12 + 6;
        }
        this.opacity = 1;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.translate(this.x, this.y);
        
        if (this.isFirework) {
            ctx.beginPath();
            ctx.arc(0, 0, 3, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        } else {
            ctx.rotate((this.rotation * Math.PI) / 180);
            ctx.fillStyle = this.color;
            ctx.fillRect(-this.size/2, -this.size/2, this.size, this.size);
        }
        ctx.restore();
    }

    update() {
        if (this.isFirework) {
            this.velocity.x *= this.friction;
            this.velocity.y *= this.friction;
            this.velocity.y += this.gravity;
        } else {
            this.rotation += this.rotationSpeed;
        }
        
        this.x += this.velocity.x;
        this.y += this.velocity.y;
        this.life--;
        this.opacity = this.life / 100;
        this.draw();
    }
}

function fireConfetti() {
    for (let i = 0; i < 100; i++) {
        const x = window.innerWidth / 2;
        const y = window.innerHeight * 0.2;
        particles.push(new Particle(x, y, colors[Math.floor(Math.random() * colors.length)], false));
    }
    animateParticles();
}

function startFireworks() {
    isFireworksActive = true;
    setInterval(() => {
        if(isFireworksActive) {
            createFireworkBurst(Math.random() * window.innerWidth, Math.random() * (window.innerHeight / 2));
        }
    }, 600);
    animateParticles();
}

function createFireworkBurst(x, y) {
    const burstColor = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 60; i++) {
        particles.push(new Particle(x, y, burstColor, true));
    }
}

let animId;
function animateParticles() {
    cancelAnimationFrame(animId);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p, index) => {
        if (p.opacity <= 0) particles.splice(index, 1);
        else p.update();
    });
    if(particles.length > 0 || isFireworksActive) animId = requestAnimationFrame(animateParticles);
}