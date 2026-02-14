'use strict';

const CONFIG = {
    videoId: 'CLSj1-1fDmU',
    videoStopTime: 45,
    checkInterval: 100,
    confettiCount: 150,
    confettiColors: ['#e63946', '#f1c6c9', '#ffd93d', '#a8dadc', '#06ffa5']
};

const state = {
    player: null,
    checkInterval: null,
    noBtnClickCount: 0
};

const elements = {
    apologySection: document.getElementById('apologySection'),
    mainContent: document.getElementById('mainContent'),
    questionSection: document.getElementById('questionSection'),
    successSection: document.getElementById('successSection'),
    continueBtn: document.getElementById('continueBtn'),
    yesBtn: document.getElementById('yesBtn'),
    noBtn: document.getElementById('noBtn'),
    restartBtn: document.getElementById('restartBtn'),
    videoPlaceholder: document.getElementById('videoPlaceholder'),
    actualVideo: document.getElementById('actualVideo'),
    confettiCanvas: document.getElementById('confettiCanvas'),
    timelineItems: document.querySelectorAll('.timeline-item'),
    timelineImages: document.querySelectorAll('.timeline-img'),
    heroImage: document.querySelector('.hero-img')
};

window.onYouTubeIframeAPIReady = function() {
    state.player = new YT.Player('player', {
        height: '100%',
        width: '100%',
        videoId: CONFIG.videoId,
        playerVars: {
            'playsinline': 1,
            'rel': 0,
            'modestbranding': 1
        },
        events: {
            'onStateChange': handlePlayerStateChange,
            'onError': handlePlayerError
        }
    });
};

function handlePlayerStateChange(event) {
    if (event.data === YT.PlayerState.PLAYING) {
        startVideoTimeCheck();
    } else {
        stopVideoTimeCheck();
    }
}

function handlePlayerError(event) {
    console.error('YouTube Player Error:', event.data);
    alert('Sorry, there was an error loading the video. Please refresh the page.');
}

function startVideoTimeCheck() {
    state.checkInterval = setInterval(() => {
        if (state.player && state.player.getCurrentTime) {
            const currentTime = state.player.getCurrentTime();
            if (currentTime >= CONFIG.videoStopTime) {
                state.player.pauseVideo();
                stopVideoTimeCheck();
            }
        }
    }, CONFIG.checkInterval);
}

function stopVideoTimeCheck() {
    if (state.checkInterval) {
        clearInterval(state.checkInterval);
        state.checkInterval = null;
    }
}

function playVideo() {
    elements.videoPlaceholder.style.display = 'none';
    elements.actualVideo.classList.add('show');
    
    const playAttempt = setInterval(() => {
        if (state.player && state.player.playVideo) {
            state.player.playVideo();
            clearInterval(playAttempt);
        }
    }, 100);
    
    setTimeout(() => clearInterval(playAttempt), 5000);
}

function startExperience() {
    elements.apologySection.style.opacity = '0';
    
    setTimeout(() => {
        elements.apologySection.style.display = 'none';
        elements.mainContent.classList.add('show');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 600);
}

function restart() {
    elements.successSection.classList.remove('show');
    elements.questionSection.style.display = 'flex';
    
    resetNoButton();
    
    elements.yesBtn.style.transform = 'scale(1)';
    
    setTimeout(() => {
        const questionTop = elements.questionSection.offsetTop;
        window.scrollTo({ top: questionTop, behavior: 'smooth' });
    }, 100);
}

function handleYes() {
    createConfetti();
    
    setTimeout(() => {
        elements.questionSection.style.opacity = '0';
        
        setTimeout(() => {
            elements.questionSection.style.display = 'none';
            elements.successSection.classList.add('show');
            
            const successTop = elements.successSection.offsetTop;
            window.scrollTo({ top: successTop, behavior: 'smooth' });
            
            elements.questionSection.style.opacity = '1';
        }, 600);
    }, 1000);
}

function handleNoButton() {
    state.noBtnClickCount++;
    
    const maxX = window.innerWidth - elements.noBtn.offsetWidth - 40;
    const maxY = window.innerHeight - elements.noBtn.offsetHeight - 40;
    
    const randomX = Math.max(40, Math.random() * maxX);
    const randomY = Math.max(40, Math.random() * maxY);
    
    elements.noBtn.style.position = 'fixed';
    elements.noBtn.style.left = `${randomX}px`;
    elements.noBtn.style.top = `${randomY}px`;
    elements.noBtn.style.transition = 'all 0.3s ease';
    
    const currentScale = parseFloat(
        elements.yesBtn.style.transform.replace(/[^0-9.]/g, '') || 1
    );
    const newScale = Math.min(currentScale + 0.1, 1.5);
    elements.yesBtn.style.transform = `scale(${newScale})`;
    elements.yesBtn.style.transition = 'transform 0.3s ease';
}

function resetNoButton() {
    elements.noBtn.style.position = 'relative';
    elements.noBtn.style.left = '0';
    elements.noBtn.style.top = '0';
    elements.noBtn.style.transform = 'none';
    state.noBtnClickCount = 0;
}

function createConfetti() {
    const canvas = elements.confettiCanvas;
    const ctx = canvas.getContext('2d');
    
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const confetti = [];
    
    for (let i = 0; i < CONFIG.confettiCount; i++) {
        confetti.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            size: Math.random() * 8 + 4,
            speedY: Math.random() * 3 + 2,
            speedX: Math.random() * 2 - 1,
            rotation: Math.random() * 360,
            rotationSpeed: Math.random() * 10 - 5,
            color: CONFIG.confettiColors[Math.floor(Math.random() * CONFIG.confettiColors.length)],
            opacity: 1
        });
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        let activeConfetti = 0;
        
        confetti.forEach(piece => {
            if (piece.opacity > 0) {
                activeConfetti++;
                
                piece.y += piece.speedY;
                piece.x += piece.speedX;
                piece.rotation += piece.rotationSpeed;
                
                if (piece.y > canvas.height * 0.8) {
                    piece.opacity -= 0.02;
                }
                
                ctx.save();
                ctx.translate(piece.x, piece.y);
                ctx.rotate((piece.rotation * Math.PI) / 180);
                ctx.globalAlpha = piece.opacity;
                ctx.fillStyle = piece.color;
                ctx.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size);
                ctx.restore();
            }
        });
        
        if (activeConfetti > 0) {
            requestAnimationFrame(animate);
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }
    
    animate();
}

function setupIntersectionObserver() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.2,
        rootMargin: '0px 0px -100px 0px'
    });
    
    elements.timelineItems.forEach(item => observer.observe(item));
}

function setupImageLoading() {
    if (elements.heroImage) {
        if (elements.heroImage.complete) {
            elements.heroImage.classList.add('loaded');
        } else {
            elements.heroImage.addEventListener('load', () => {
                elements.heroImage.classList.add('loaded');
            });
            
            elements.heroImage.addEventListener('error', () => {
                console.warn('Failed to load hero image');
            });
        }
    }
    
    elements.timelineImages.forEach(img => {
        if (img.complete) {
            img.classList.add('loaded');
        } else {
            img.addEventListener('load', () => {
                img.classList.add('loaded');
            });
            
            img.addEventListener('error', () => {
                console.warn('Failed to load image:', img.src);
            });
        }
    });
}

function setupEventListeners() {
    elements.videoPlaceholder.addEventListener('click', playVideo);
    elements.continueBtn.addEventListener('click', startExperience);
    elements.yesBtn.addEventListener('click', handleYes);
    elements.restartBtn.addEventListener('click', restart);
    
    elements.noBtn.addEventListener('mouseenter', handleNoButton);
    elements.noBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        handleNoButton();
    });
    
    window.addEventListener('resize', () => {
        if (elements.confettiCanvas.width > 0) {
            elements.confettiCanvas.width = window.innerWidth;
            elements.confettiCanvas.height = window.innerHeight;
        }
    });
}

function init() {
    setupEventListeners();
    setupIntersectionObserver();
    setupImageLoading();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}