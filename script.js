// --- 1. GİRİŞ KONTROLÜ (Aynı kaldı) ---
document.addEventListener('DOMContentLoaded', () => {
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const loginButton = document.getElementById('login-button');
    const loginMessage = document.getElementById('login-message');
    const loginContainer = document.getElementById('login-container');
    const contentContainer = document.getElementById('content-container');

    const CORRECT_USERNAME = 'virrak';
    const CORRECT_PASSWORD = '120124';

    const attemptLogin = () => {
        const enteredUsername = usernameInput.value.trim();
        const enteredPassword = passwordInput.value.trim();

        if (enteredUsername === CORRECT_USERNAME && enteredPassword === CORRECT_PASSWORD) {
            loginMessage.textContent = 'GIRIS BASARILI! Terminal erisimi saglandi.';
            loginMessage.style.color = '#00ff00';
            
            setTimeout(() => {
                loginContainer.classList.add('hidden');
                contentContainer.classList.remove('hidden');
                initializeGame();
            }, 800); 
        } else {
            loginMessage.textContent = 'HATA: Kullanici adi veya sifre yanlis. Erisim reddedildi.';
            loginMessage.style.color = '#ff0000';
            setTimeout(() => {
                loginMessage.textContent = '';
            }, 3000);
        }
    };

    loginButton.addEventListener('click', attemptLogin);

    document.addEventListener('keydown', (e) => {
        if (!loginContainer.classList.contains('hidden') && e.key === 'Enter') {
            e.preventDefault();
            attemptLogin();
        }
    });
});

// --- 2. 5 SEVİYELİ SUPER MARIO BENZERİ OYUN MANTİĞI ---
const initializeGame = () => {
    const gameArea = document.getElementById('game-area');
    const player = document.getElementById('player');
    const star = document.getElementById('star');
    const portal = document.getElementById('portal');
    const gameInfo = document.getElementById('game-info');
    
    // Platform Yapısı: {x: soldan uzaklık, w: genişlik, b: zeminden yükseklik (bottom)}
    const GAME_LEVELS = [
        { platforms: [{x: 200, w: 150, b: 100}, {x: 600, w: 100, b: 150}], starPos: {x: 630, b: 180} },
        { platforms: [{x: 100, w: 100, b: 80}, {x: 350, w: 120, b: 150}, {x: 600, w: 150, b: 220}], starPos: {x: 640, b: 250} },
        { platforms: [{x: 100, w: 80, b: 120}, {x: 450, w: 100, b: 120}], starPos: {x: 480, b: 150} },
        { platforms: [{x: 200, w: 60, b: 100}, {x: 400, w: 60, b: 200}, {x: 600, w: 60, b: 300}], starPos: {x: 615, b: 330} },
        { platforms: [{x: 150, w: 200, b: 100}, {x: 550, w: 100, b: 180}], starPos: {x: 600, b: 210} }
    ];
    const TOTAL_LEVELS = GAME_LEVELS.length;

    let currentLevel = 0;
    let starsCollected = 0;
    let isGameActive = true;
    let hasEnteredPortal = false;
    
    let playerX = 50;
    let playerY = 0;
    const playerWidth = 30; 
    const playerHeight = 40; 
    
    const gravity = 1;
    const jumpVelocity = -20;
    const moveSpeed = 5;

    let velocityY = 0;
    let isJumping = false;
    let keys = {};
    
    let currentObstacles = []; 

    // --- SEVİYE YÜKLEME ---
    function loadLevel(levelIndex) {
        if (levelIndex >= TOTAL_LEVELS) return; 

        document.querySelectorAll('.platform').forEach(p => p.remove());

        const levelData = GAME_LEVELS[levelIndex];
        currentObstacles = [];

        levelData.platforms.forEach((pData) => {
            const platform = document.createElement('div');
            platform.className = 'platform';
            platform.style.left = `${pData.x}px`;
            platform.style.width = `${pData.w}px`;
            platform.style.bottom = `${pData.b}px`;
            gameArea.appendChild(platform);
            
            currentObstacles.push({
                el: platform,
                x: pData.x,
                y: pData.b,
                width: pData.w,
                height: 30
            });
        });
        
        currentObstacles.push({ el: null, x: 0, y: 0, width: gameArea.clientWidth, height: 0 });

        playerX = 50;
        playerY = 0;
        isJumping = false;
        velocityY = 0;
        player.style.left = `${playerX}px`;
        player.style.bottom = `${playerY}px`;

        star.style.left = `${levelData.starPos.x}px`;
        star.style.bottom = `${levelData.starPos.b}px`;
        star.classList.remove('hidden');

        portal.classList.add('hidden');
        portal.classList.remove('active');
        // Portal pozisyonunu son seviyede ayarlayalım, böylece çarpışma kontrolü doğru çalışır
        portal.style.left = `${gameArea.clientWidth - 100}px`;
        portal.style.bottom = `0px`;

        gameInfo.textContent = `LEVEL ${levelIndex + 1}/${TOTAL_LEVELS} - ${starsCollected} yildiz toplandi.`;
    }

    // --- OYUN DÖNGÜSÜ ---
    function gameLoop() {
        if (!isGameActive) return;

        // **!!! KESİN ÇÖZÜM: EN YÜKSEK ÖNCELİKLİ PORTAL GEÇİŞ KONTROLÜ !!!**
        if (starsCollected === TOTAL_LEVELS && isPortalActive() && !hasEnteredPortal) {
            if (isCollidingWithPortal()) {
                hasEnteredPortal = true;
                isGameActive = false; // Oyunu durdur
                gameInfo.textContent = "Icinizdeki guc sizi sevgilinizin kalbine goturuyor...";
                
                // Anında yönlendirme
                setTimeout(() => {
                    window.location.href = 'letter.html'; 
                }, 100); 
                return; // Döngüyü burada sonlandır
            }
        }
        
        // Yatay Hareket
        if (keys['a'] || keys['arrowleft']) {
            playerX -= moveSpeed;
        }
        if (keys['d'] || keys['arrowright']) {
            playerX += moveSpeed;
        }

        // Oyun Alanı Sınırları
        if (playerX < 0) playerX = 0;
        if (playerX > gameArea.clientWidth - playerWidth) playerX = gameArea.clientWidth - playerWidth;

        // Yerçekimi ve Dikey Hareket
        velocityY += gravity;
        playerY -= velocityY;

        // Çarpışma Kontrolü
        let onGround = false;
        let minPlayerY = 0; 

        currentObstacles.forEach(obstacle => {
            if (
                playerX < obstacle.x + obstacle.width &&
                playerX + playerWidth > obstacle.x &&
                playerY <= obstacle.y && 
                playerY + velocityY * 1.5 > obstacle.y
            ) {
                if (velocityY >= 0) {
                    onGround = true;
                    minPlayerY = Math.max(minPlayerY, obstacle.y);
                }
            }
        });
        
        if (onGround) {
            playerY = minPlayerY;
            velocityY = 0;
            isJumping = false;
        }
        
        if (playerY < 0) {
            playerY = 0;
            velocityY = 0;
            isJumping = false;
        }

        // Yıldız Çarpışması
        if (!isStarCollected() && checkStarCollision()) {
            collectStar();
        }

        // Karakter Pozisyonunu Güncelle
        player.style.left = `${playerX}px`;
        player.style.bottom = `${playerY}px`;
        
        requestAnimationFrame(gameLoop);
    }
    
    // --- YARDIMCI FONKSİYONLAR ---

    function isStarCollected() {
        return star.classList.contains('hidden');
    }

    function checkStarCollision() {
        const starX = parseFloat(star.style.left);
        const starY = parseFloat(star.style.bottom);
        const starSize = 35; 

        return (
            playerX < starX + starSize * 0.7 && 
            playerX + playerWidth > starX &&
            playerY < starY + starSize * 0.7 && 
            playerY + playerHeight > starY
        );
    }

    function collectStar() {
        star.classList.add('hidden');
        starsCollected++;
        
        if (starsCollected < TOTAL_LEVELS) {
            currentLevel++;
            gameInfo.textContent = `TEBRIKLER! Level ${currentLevel + 1}/${TOTAL_LEVELS} Yüklendi.`;
            setTimeout(() => {
                loadLevel(currentLevel);
            }, 1000); 
        } else {
            isGameActive = true; // Oyunu aktif tut ki portal çarpışmasını kontrol edebilsin
            portal.classList.remove('hidden');
            portal.classList.add('active');
            portal.style.left = `${gameArea.clientWidth - 100}px`; 
            portal.style.bottom = `0px`;
            gameInfo.textContent = 'Tebrikler, tum yildizlari topladin! Simdi portaldan gec ve gizli mesaja ulas!';
        }
    }
    
    function isPortalActive() {
        return portal.classList.contains('active');
    }

    // Portal ile çarpışma kontrolü (Basit ve sağlam)
    function isCollidingWithPortal() {
        const portalX = parseFloat(portal.style.left);
        const portalY = parseFloat(portal.style.bottom);
        const portalWidth = 50;
        const portalHeight = 70;

        return (
            playerX < portalX + portalWidth && 
            playerX + playerWidth > portalX &&
            playerY < portalY + portalHeight && 
            playerY + playerHeight * 0.5 > portalY // Karakterin yarısı portal içine girsin yeter
        );
    }

    // --- TUŞ DİNLEYİCİLERİ ---
    document.addEventListener('keydown', (e) => {
        if (!isGameActive) return;
        
        if ((e.key === ' ' || e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') && !isJumping) {
            isJumping = true;
            velocityY = jumpVelocity;
            e.preventDefault();
        }
        
        keys[e.key.toLowerCase()] = true;
    });

    document.addEventListener('keyup', (e) => {
        keys[e.key.toLowerCase()] = false;
    });

    // --- OYUN BAŞLATMA ---
    loadLevel(currentLevel);
    gameLoop();
};