// ===== Book Open =====
const openBookBtn = document.getElementById('openBook');
const bookContainer = document.querySelector('.book-container');

openBookBtn.addEventListener('click', () => {
    bookContainer.classList.add('open');
    openBookBtn.textContent = '♥';
    openBookBtn.style.pointerEvents = 'none';
});

// ===== Page Navigation =====
const pages = document.querySelectorAll('.page');
const prevBtn = document.getElementById('prevPage');
const nextBtn = document.getElementById('nextPage');
const currentPageEl = document.getElementById('currentPage');
const totalPagesEl = document.getElementById('totalPages');

let currentPage = 1;
const totalPages = pages.length;
totalPagesEl.textContent = totalPages;

function showPage(pageNum) {
    currentPage = Math.max(1, Math.min(pageNum, totalPages));
    currentPageEl.textContent = currentPage;
    
    pages.forEach((page, i) => {
        page.classList.toggle('active', parseInt(page.dataset.page) === currentPage);
    });
    
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages;
}

prevBtn.addEventListener('click', () => {
    if (currentPage > 1) {
        showPage(currentPage - 1);
        prevBtn.style.transform = 'scale(0.9)';
        setTimeout(() => prevBtn.style.transform = '', 150);
    }
});

nextBtn.addEventListener('click', () => {
    if (currentPage < totalPages) {
        showPage(currentPage + 1);
        nextBtn.style.transform = 'scale(0.9)';
        setTimeout(() => nextBtn.style.transform = '', 150);
    }
});

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    if (!bookContainer.classList.contains('open')) return;
    if (e.key === 'ArrowLeft') showPage(currentPage - 1);
    if (e.key === 'ArrowRight') showPage(currentPage + 1);
});

// ===== Table of Contents =====
const tocBtn = document.getElementById('tocBtn');
const tocModal = document.getElementById('tocModal');
const tocClose = document.getElementById('tocClose');
const tocItems = document.querySelectorAll('.toc-item');

tocBtn.addEventListener('click', () => {
    tocModal.classList.add('open');
});

tocClose.addEventListener('click', () => {
    tocModal.classList.remove('open');
});

tocModal.addEventListener('click', (e) => {
    if (e.target === tocModal) tocModal.classList.remove('open');
});

tocItems.forEach(item => {
    item.addEventListener('click', () => {
        showPage(parseInt(item.dataset.page));
        tocModal.classList.remove('open');
    });
});

// ===== Sticker Clicks =====
const stickerMessages = [
    "You're so sweet! 💕",
    "I love you! 💗",
    "You're amazing! ✨",
    "So cute! 🌸",
    "Best forever! 💖",
    "My favorite! ⭐",
    "XOXO 💋",
    "You make me smile! 😊",
    "Heart you! ❤️",
    "Adorable! 🌷",
    "Sweet like you! 🍬",
    "My sunshine! ☀️",
    "Precious! 💎",
    "Lovely! 💜",
    "Hugs! 🤗"
];

const stickerPopup = document.getElementById('stickerPopup');
const popupSticker = document.getElementById('popupSticker');
const popupText = document.getElementById('popupText');

function showStickerPopup(sticker, text) {
    popupSticker.textContent = sticker;
    popupText.textContent = text;
    stickerPopup.classList.add('show');
    
    setTimeout(() => {
        stickerPopup.classList.remove('show');
    }, 1500);
}

function spawnClickHearts(x, y) {
    const hearts = ['💕', '💗', '💖', '💓', '❤️'];
    for (let i = 0; i < 5; i++) {
        const heart = document.createElement('span');
        heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
        heart.className = 'floating-click-heart';
        heart.style.cssText = `
            position: fixed;
            left: ${x}px;
            top: ${y}px;
            font-size: 1.5rem;
            pointer-events: none;
            z-index: 9999;
            transform: translate(-50%, -50%);
        `;
        document.body.appendChild(heart);
        
        requestAnimationFrame(() => {
            const angle = (i / 5) * 120 - 60;
            const dx = Math.cos(angle * Math.PI / 180) * 60;
            const dy = -90 - Math.random() * 50;
            heart.style.transition = 'all 1s ease-out';
            heart.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.5)`;
            heart.style.opacity = '0';
        });
        
        setTimeout(() => heart.remove(), 1100);
    }
}

document.querySelectorAll('.sticker').forEach(sticker => {
    sticker.addEventListener('click', (e) => {
        if (sticker.wasDragging) return;
        e.stopPropagation();
        sticker.classList.add('clicked');
        setTimeout(() => sticker.classList.remove('clicked'), 500);
        
        const msg = stickerMessages[Math.floor(Math.random() * stickerMessages.length)];
        const displaySticker = sticker.dataset.sticker || '💕';
        showStickerPopup(displaySticker, msg);
        spawnClickHearts(e.clientX, e.clientY);
    });
});

// ===== Trait Cards =====
document.querySelectorAll('.trait-card').forEach(card => {
    card.addEventListener('click', () => {
        card.style.transform = 'scale(0.95)';
        setTimeout(() => {
            card.style.transform = '';
            card.style.animation = 'cardPulse 0.5s ease';
            setTimeout(() => card.style.animation = '', 500);
        }, 100);
        
        showStickerPopup('💕', "That's one of the things I love most!");
    });
});

// ===== Draggable Stickers =====
document.querySelectorAll('.page .sticker').forEach(sticker => {
    let isDragging = false;
    let hasMoved = false;
    let pos = { x: 0, y: 0 };
    
    sticker.addEventListener('pointerdown', (e) => {
        if (!sticker.contains(e.target)) return;
        e.preventDefault();
        isDragging = true;
        hasMoved = false;
        sticker.wasDragging = false;
        const rect = sticker.getBoundingClientRect();
        pos.x = e.clientX - rect.left;
        pos.y = e.clientY - rect.top;
        sticker.style.cursor = 'grabbing';
        sticker.classList.add('dragging');
        
        const moveHandler = (moveE) => {
            if (!isDragging) return;
            const dx = Math.abs(moveE.clientX - (rect.left + pos.x));
            const dy = Math.abs(moveE.clientY - (rect.top + pos.y));
            if (dx > 5 || dy > 5) hasMoved = true;
            
            const parent = sticker.closest('.page-paper');
            if (parent) {
                const parentRect = parent.getBoundingClientRect();
                const newLeft = moveE.clientX - parentRect.left - pos.x;
                const newTop = moveE.clientY - parentRect.top - pos.y;
                sticker.style.left = newLeft + 'px';
                sticker.style.top = newTop + 'px';
                sticker.style.right = 'auto';
                sticker.style.bottom = 'auto';
            }
        };
        
        const upHandler = () => {
            sticker.wasDragging = hasMoved;
            isDragging = false;
            sticker.style.cursor = 'grab';
            sticker.classList.remove('dragging');
            document.removeEventListener('pointermove', moveHandler);
            document.removeEventListener('pointerup', upHandler);
        };
        
        document.addEventListener('pointermove', moveHandler);
        document.addEventListener('pointerup', upHandler);
    });
});

// ===== Swipe support for mobile (page navigation) =====
let touchStartX = 0;
let touchStartY = 0;
let touchEndX = 0;
let touchEndY = 0;

const pagesContainer = document.querySelector('.pages-container');
const bookPages = document.querySelector('.book-pages');

function initSwipePageNav(element) {
    if (!element) return;
    
    element.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    }, { passive: true });

    element.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].clientX;
        touchEndY = e.changedTouches[0].clientY;
        handlePageSwipe();
    }, { passive: true });
}

function handlePageSwipe() {
    const swipeThreshold = 50;
    const diffX = touchStartX - touchEndX;
    const diffY = Math.abs(touchStartY - touchEndY);
    
    // Only trigger on horizontal swipe (not vertical scroll)
    if (Math.abs(diffX) > swipeThreshold && Math.abs(diffX) > diffY) {
        if (diffX > 0) showPage(currentPage + 1);
        else showPage(currentPage - 1);
    }
}

initSwipePageNav(pagesContainer);
initSwipePageNav(bookPages);

// ===== Swipe to open book (on cover) =====
const bookCover = document.querySelector('.book-cover');
if (bookCover) {
    bookCover.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
    }, { passive: true });

    bookCover.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].clientX;
        const diff = touchStartX - touchEndX;
        if (diff > 80 && !bookContainer.classList.contains('open')) {
            bookContainer.classList.add('open');
            openBookBtn.textContent = '♥';
            openBookBtn.style.pointerEvents = 'none';
        }
    }, { passive: true });
}

// ===== Cover sticker clicks (before opening) =====
document.querySelectorAll('.cover-stickers .sticker').forEach(sticker => {
    sticker.addEventListener('click', (e) => {
        e.stopPropagation();
        sticker.style.transform = 'scale(1.5) rotate(15deg)';
        setTimeout(() => sticker.style.transform = '', 300);
        showStickerPopup(sticker.dataset.sticker || '💕', "Click 'Open Book' to read our story! 📖");
    });
});

// ===== Page turn sound effect (visual feedback) =====
pages.forEach(page => {
    page.addEventListener('click', (e) => {
        // Click on page edges could flip - but we use nav buttons. Keep for future
    });
});
