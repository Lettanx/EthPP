document.addEventListener('DOMContentLoaded', () => { 
    const translations = {
        'tr': {
            'app_title': 'Retro Profil Fotoğrafı Oluşturucu',
            'start_button': 'Başlat',
            'profile_photo_creator': 'Profil Fotoğrafı Oluşturucu',
            'ethereum_game': 'Ethereum Oyunu',
            'contact': 'İletişim',
            'main_window_text': 'Bir fotoğraf yükleyerek EthOS profil fotoğrafınızı oluşturun.',
            'upload_photo_label': '1. Fotoğraf Yükle:',
            'download_button': '2. İndir',
            'score_label': 'Skor',
            'game_over': 'Oyun Bitti!',
            'download_filename': 'EthOS-profil-fotografi.png'
        },
        'en': {
            'app_title': 'Retro Profile Photo Creator',
            'start_button': 'Start',
            'profile_photo_creator': 'Profile Photo Creator',
            'ethereum_game': 'Ethereum Game',
            'contact': 'Contact',
            'main_window_text': 'Create your EthOS profile photo by uploading a picture.',
            'upload_photo_label': '1. Upload Picture:',
            'download_button': '2. Download',
            'score_label': 'Score',
            'game_over': 'Game Over!',
            'download_filename': 'EthOS-profile-photo.png'
        }
    };
    let currentLanguage = localStorage.getItem('language') || 'tr';

    function setLanguage(lang) {
        document.querySelectorAll('[data-key]').forEach(element => {
            const key = element.getAttribute('data-key');
            if (translations[lang] && translations[lang][key]) {
                element.textContent = translations[lang][key];
            }
        });
        localStorage.setItem('language', lang);
        currentLanguage = lang;
    }
    const languageSelector = document.getElementById('language-selector');
    languageSelector.addEventListener('change', (e) => {
        setLanguage(e.target.value);
    });
    languageSelector.value = currentLanguage;
    setLanguage(currentLanguage);
    
    // --- BAŞLANGIÇ EKRANI VE BAŞLAT MENÜSÜ MANTIĞI ---
    const introScreen = document.getElementById('intro-screen');
    const startBtnIcon = document.getElementById('start-btn-icon');
    const desktop = document.querySelector('.desktop');
    const startSound = document.getElementById('start-sound'); 
    startBtnIcon.addEventListener('click', () => {
        startSound.play();
        introScreen.style.opacity = '0';
        setTimeout(() => {
            introScreen.classList.add('hidden');
            desktop.classList.remove('hidden');
        }, 500);
    });
    const startMenuButton = document.getElementById('start-menu-button');
    const startMenuPanel = document.getElementById('start-menu-panel');
    startMenuButton.addEventListener('click', (event) => {
        event.stopPropagation();
        startMenuPanel.classList.toggle('hidden');
        if (!startMenuPanel.classList.contains('hidden')) {
            const taskbarHeight = document.querySelector('.taskbar').offsetHeight;
            startMenuPanel.style.bottom = `${taskbarHeight + 4}px`;
            startMenuPanel.style.left = '3px';
        }
    });
    document.addEventListener('click', (event) => {
        if (!startMenuPanel.classList.contains('hidden') && !startMenuPanel.contains(event.target) && !startMenuButton.contains(event.target)) {
            startMenuPanel.classList.add('hidden');
        }
    });
    // --- PENCERE KONTROLLERİ VE SÜRÜKLEME ---
    const mainWindow = document.getElementById('main-window');
    const toggleWindowBtn = document.getElementById('toggle-window-btn');
    const closeWindowBtn = document.getElementById('close-window-btn');
    const gameWindow = document.getElementById('game-window');
    const toggleGameBtn = document.getElementById('toggle-game-btn');
    const closeGameBtn = document.getElementById('close-game-btn');
    
    toggleWindowBtn.addEventListener('click', () => {
        gameWindow.classList.add('hidden');
        mainWindow.classList.remove('hidden');
        startMenuPanel.classList.add('hidden');
    });
    closeWindowBtn.addEventListener('click', () => {
        mainWindow.classList.add('hidden');
    });
    toggleGameBtn.addEventListener('click', () => {
        mainWindow.classList.add('hidden');
        gameWindow.classList.remove('hidden');
        startMenuPanel.classList.add('hidden');
        startGame();
    });
    closeGameBtn.addEventListener('click', () => {
        gameWindow.classList.add('hidden');
        stopGame();
    });
    const titleBar = mainWindow.querySelector('.title-bar');
    let isWindowDragging = false;
    let windowXOffset = 0, windowYOffset = 0;
    titleBar.addEventListener('mousedown', (e) => {
        isWindowDragging = true;
        windowXOffset = e.clientX - mainWindow.offsetLeft;
        windowYOffset = e.clientY - mainWindow.offsetTop;
    });
    document.addEventListener('mousemove', (e) => {
        if (isWindowDragging) {
            mainWindow.style.left = (e.clientX - windowXOffset) + 'px';
            mainWindow.style.top = (e.clientY - windowYOffset) + 'px';
        }
    });
    document.addEventListener('mouseup', () => {
        if (isWindowDragging) isWindowDragging = false;
    });
    // --- INTERAKTİF FOTOĞRAF OLUŞTURUCU MANTIĞI ---
    const fileInput = document.getElementById('file-upload');
    const downloadBtn = document.getElementById('download-btn');
    const imageContainer = document.getElementById('image-container');
    const uploadedPhoto = document.getElementById('uploaded-photo');
    const logoContainer = document.getElementById('logo-container');
    const logoOverlay = document.getElementById('logo-overlay');
    const handles = document.querySelectorAll('.resize-handle, .rotate-handle');
    let isDragging = false;
    let isResizing = false;
    let isRotating = false;
    let dragStartX, dragStartY;
    let initialX, initialY, initialWidth, initialHeight, initialAngle;
    logoContainer.classList.add('hidden');
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                uploadedPhoto.src = event.target.result;
                uploadedPhoto.style.display = 'block';
                uploadedPhoto.onload = () => {
                    const previewArea = document.querySelector('.preview-area');
                    const imageContainer = document.getElementById('image-container');
                    const previewWidth = previewArea.clientWidth;
                    const previewHeight = previewArea.clientHeight;
                    const photoRatio = uploadedPhoto.naturalWidth / uploadedPhoto.naturalHeight;
                    let newWidth, newHeight;
                    if (uploadedPhoto.naturalWidth > previewWidth || uploadedPhoto.naturalHeight > previewHeight) {
                        if (photoRatio > 1) {
                            newWidth = previewWidth;
                            newHeight = previewWidth / photoRatio;
                        } else {
                            newHeight = previewHeight;
                            newWidth = previewHeight * photoRatio;
                        }
                    } else {
                        newWidth = uploadedPhoto.naturalWidth;
                        newHeight = uploadedPhoto.naturalHeight;
                    }
                    imageContainer.style.width = `${newWidth}px`;
                    imageContainer.style.height = `${newHeight}px`;
                    logoContainer.classList.remove('hidden');
                    downloadBtn.disabled = false;
                    const photoDisplayRect = uploadedPhoto.getBoundingClientRect();
                    const containerRect = imageContainer.getBoundingClientRect();
                    logoContainer.style.left = `${photoDisplayRect.width / 2}px`;
                    logoContainer.style.top = `${photoDisplayRect.height / 2}px`;
                    logoContainer.style.width = '100px';
                    logoContainer.style.height = '100px';
                    logoContainer.style.transform = 'translate(-50%, -50%) rotate(0deg)';
                };
            };
            reader.readAsDataURL(file);
        }
    });
    logoContainer.addEventListener('mousedown', (e) => {
        if (e.target.classList.contains('resize-handle') || e.target.classList.contains('rotate-handle')) {
            return;
        }
        isDragging = true;
        logoContainer.style.cursor = 'grabbing';
        dragStartX = e.clientX - logoContainer.offsetLeft;
        dragStartY = e.clientY - logoContainer.offsetTop;
        e.preventDefault(); 
        e.stopPropagation();
    });
    handles.forEach(handle => {
        handle.addEventListener('mousedown', (e) => {
            e.stopPropagation();
            e.preventDefault();
            if (e.target.classList.contains('resize-handle')) {
                isResizing = true;
                initialX = e.clientX;
                initialY = e.clientY;
                initialWidth = logoContainer.offsetWidth;
                initialHeight = logoContainer.offsetHeight;
            } else if (e.target.classList.contains('rotate-handle')) {
                isRotating = true;
                const rect = logoContainer.getBoundingClientRect();
                const centerX = rect.left + rect.width / 2;
                const centerY = rect.top + rect.height / 2;
                const angle = Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI);
                initialAngle = angle - getRotationAngle();
            }
        });
    });
    document.addEventListener('mousemove', (e) => {
        if (isDragging) {
            let newLeft = e.clientX - dragStartX;
            let newTop = e.clientY - dragStartY;
            logoContainer.style.left = `${newLeft}px`;
            logoContainer.style.top = `${newTop}px`;
        } else if (isResizing) {
            const dx = e.clientX - initialX;
            const dy = e.clientY - initialY;
            const handle = document.querySelector('.resize-handle:active');
            let newWidth = initialWidth;
            let newHeight = initialHeight;
            let newLeft = logoContainer.offsetLeft;
            let newTop = logoContainer.offsetTop;
            const aspectRatio = initialWidth / initialHeight;
            const delta = handle.classList.contains('top-left') || handle.classList.contains('bottom-right') ?
                          Math.min(dx, dy) :
                          Math.max(dx, -dy);
            if (handle.classList.contains('top-left')) {
                newWidth = initialWidth - delta;
                newHeight = initialHeight - (delta / aspectRatio);
                newLeft = logoContainer.offsetLeft + delta;
                newTop = logoContainer.offsetTop + (delta / aspectRatio);
            } else if (handle.classList.contains('bottom-right')) {
                newWidth = initialWidth + delta;
                newHeight = initialHeight + (delta / aspectRatio);
            } else if (handle.classList.contains('top-right')) {
                newWidth = initialWidth + dx;
                newHeight = initialHeight - (dx / aspectRatio);
                newTop = logoContainer.offsetTop - (dx / aspectRatio);
            } else if (handle.classList.contains('bottom-left')) {
                newWidth = initialWidth - dx;
                newHeight = initialHeight + (dx / aspectRatio);
                newLeft = logoContainer.offsetLeft + dx;
            }
            newWidth = Math.max(50, newWidth);
            newHeight = newWidth / aspectRatio;
            logoContainer.style.width = `${newWidth}px`;
            logoContainer.style.height = `${newHeight}px`;
            logoContainer.style.left = `${newLeft}px`;
            logoContainer.style.top = `${newTop}px`;
        } else if (isRotating) {
            const rect = logoContainer.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            const angle = Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI);
            const rotation = angle - initialAngle;
            logoContainer.style.transform = `translate(-50%, -50%) rotate(${rotation}deg)`;
        }
    });
    document.addEventListener('mouseup', () => {
        isDragging = false;
        isResizing = false;
        isRotating = false;
        logoContainer.style.cursor = 'grab';
    });
    function getRotationAngle() {
        const style = window.getComputedStyle(logoContainer);
        const transform = style.getPropertyValue('transform');
        if (transform === 'none') return 0;
        const matrix = new DOMMatrix(transform);
        const angle = Math.round(Math.atan2(matrix.m21, matrix.m11) * (180 / Math.PI));
        return angle;
    }
    // 4. Birleştirilmiş Resmi İndirme
    downloadBtn.addEventListener('click', () => {
        if (!uploadedPhoto.src) return;
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();
        img.src = uploadedPhoto.src;
        img.onload = () => {
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            ctx.drawImage(img, 0, 0); 
            const photoDisplayRect = uploadedPhoto.getBoundingClientRect();
            const containerRect = imageContainer.getBoundingClientRect();
            const scaleRatioX = img.naturalWidth / photoDisplayRect.width;
            const scaleRatioY = img.naturalHeight / photoDisplayRect.height;
            const logoDisplayRect = logoContainer.getBoundingClientRect();
            const logoX = (logoDisplayRect.left + logoDisplayRect.width / 2 - photoDisplayRect.left) * scaleRatioX;
            const logoY = (logoDisplayRect.top + logoDisplayRect.height / 2 - photoDisplayRect.top) * scaleRatioY;
            const logoWidth = logoDisplayRect.width * scaleRatioX;
            const logoHeight = logoDisplayRect.height * scaleRatioY;
            const logoRotation = getRotationAngle();
            const logoImg = new Image();
            logoImg.src = logoOverlay.src;
            logoImg.onload = () => {
                ctx.save();
                ctx.translate(logoX, logoY);
                ctx.rotate(logoRotation * Math.PI / 180);
                ctx.drawImage(logoImg, -logoWidth / 2, -logoHeight / 2, logoWidth, logoHeight);
                ctx.restore();
                const link = document.createElement('a');
                link.download = translations[currentLanguage].download_filename;
                link.href = canvas.toDataURL('image/png');
                link.click();
            };
        };
    });
    // --- OYUN MANTIĞI ---
    const gameCanvas = document.getElementById('game-canvas');
    const gameCtx = gameCanvas.getContext('2d');
    let dino, cacti, score, gameOver, gameFrame, gameSpeed;
    const gravity = 0.5;
    const jumpPower = 10;
    const groundHeight = 20;
    const dinoSize = 40; 
    const cactusVisualSize = 50; 
    const cactusHitboxWidth = 25; 
    const cactusHitboxHeight = 40;
    
    // Görselleri yükle
    const dinozorImg = new Image();
    dinozorImg.src = 'images/dinozor.png';
    const kaktusImg = new Image();
    kaktusImg.src = 'images/kaktus.png';
    
    function startGame() {
        dino = { x: 50, y: gameCanvas.height - groundHeight - dinoSize, width: dinoSize, height: dinoSize, velY: 0, isGrounded: true };
        cacti = [];
        score = 0;
        gameOver = false;
        gameSpeed = 3;
        
        createCactus(); 
        document.addEventListener('keydown', handleKeyDown);
        gameLoop();
    }
    
    function stopGame() {
        cancelAnimationFrame(gameFrame);
        document.removeEventListener('keydown', handleKeyDown);
    }
    
    function createCactus() {
        cacti.push({ x: gameCanvas.width, y: gameCanvas.height - groundHeight - cactusVisualSize, width: cactusVisualSize, height: cactusVisualSize });
    }
    
    function handleKeyDown(e) {
        if (e.code === 'Space' && dino.isGrounded) {
            dino.isGrounded = false;
            dino.velY = -jumpPower;
        }
    }
    
    function update() {
        if (gameOver) return;
        score++;
        // Hızı zamanla artır
        gameSpeed += 0.001;
        // Dinozor güncellemesi
        dino.velY += gravity;
        dino.y += dino.velY;
        if (dino.y >= gameCanvas.height - groundHeight - dinoSize) {
            dino.y = gameCanvas.height - groundHeight - dinoSize;
            dino.velY = 0;
            dino.isGrounded = true;
        }
        // Kaktüs güncellemesi ve yeni kaktüs oluşturma
        if (cacti.length === 0 || (cacti[cacti.length - 1].x < gameCanvas.width - (Math.random() * 500 + 300))) {
            createCactus();
        }
        cacti = cacti.filter(c => c.x + c.width > 0); 
        cacti.forEach(c => {
            c.x -= gameSpeed;
            // Çarpışma kontrolü
            const dinoHitbox = {
                x: dino.x,
                y: dino.y,
                width: dino.width,
                height: dino.height
            };
            const cactusHitbox = {
                x: c.x + (c.width - cactusHitboxWidth) / 2,
                y: c.y + (c.height - cactusHitboxHeight),
                width: cactusHitboxWidth,
                height: cactusHitboxHeight
            };
            
            if (
                dinoHitbox.x < cactusHitbox.x + cactusHitbox.width &&
                dinoHitbox.x + dinoHitbox.width > cactusHitbox.x &&
                dinoHitbox.y < cactusHitbox.y + cactusHitbox.height &&
                dinoHitbox.y + dinoHitbox.height > cactusHitbox.y
            ) {
                gameOver = true;
            }
        });
    }
    
    function draw() {
        gameCtx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);
        // Zemin
        gameCtx.fillStyle = '#808080';
        gameCtx.fillRect(0, gameCanvas.height - groundHeight, gameCanvas.width, groundHeight);
        // Dinozor
        gameCtx.drawImage(dinozorImg, dino.x, dino.y, dino.width, dino.height);
        // Kaktüsler
        cacti.forEach(c => {
            gameCtx.drawImage(kaktusImg, c.x, c.y, c.width, c.height);
        });
        // Skor
        gameCtx.fillStyle = '#000';
        gameCtx.font = '12px "Courier New"';
        gameCtx.fillText(`${translations[currentLanguage].score_label}: ${Math.floor(score / 10)}`, 10, 20);
        if (gameOver) {
            gameCtx.fillStyle = 'red';
            gameCtx.font = '24px "Courier New"';
            gameCtx.fillText(translations[currentLanguage].game_over, gameCanvas.width / 2 - 80, gameCanvas.height / 2);
        }
    }
    
    function gameLoop() {
        update();
        draw();
        if (!gameOver) {
            gameFrame = requestAnimationFrame(gameLoop);
        }
    }
});