function createSnowflakes() {
    const snowContainer = document.getElementById('snow');
    const numberOfSnowflakes = 50;

    for (let i = 0; i < numberOfSnowflakes; i++) {
        const snowflake = document.createElement('div');
        snowflake.classList.add('snowflake');
        
        const size = Math.random() * 50 + 10;
        snowflake.style.width = `${size}px`;
        snowflake.style.height = `${size}px`;
        
        snowflake.style.left = `${Math.random() * 100}%`;
        snowflake.style.top = `${Math.random() * 150 - 50}%`; 
        
        snowflake.style.animationDuration = `${Math.random() * 8 + 10}s`;
        snowflake.style.animationDelay = `${Math.random() * 8}s`;
        
        snowContainer.appendChild(snowflake);
    }
}

createSnowflakes();

const cartouches = document.querySelectorAll('.cartouche');
const modal = document.getElementById('previewModal');
const modalVideo = modal.querySelector('.tv-screen video');
const modalTitle = modal.querySelector('.modal-text h2');
const modalDescription = modal.querySelector('.modal-text p');
const modalSkillsContainer = modal.querySelector('.modal-skills .skills-container');
const modalTasksList = modal.querySelector('.tasks-list');
const modalGalleryContainer = modal.querySelector('.gallery-container');
const modalClose = modal.querySelector('.modal-close');
const modalPdfSection = modal.querySelector('.modal-pdf-section');
const modalPdfLink = modalPdfSection.querySelector('.pdf-open-btn');

const imageModal = document.getElementById('imageModal');
const fullScreenImage = imageModal.querySelector('.full-screen-image');
const imageModalClose = imageModal.querySelector('.modal-close-photo');
const leftArrow = imageModal.querySelector('.left-arrow');
const rightArrow = imageModal.querySelector('.right-arrow');

let currentGalleryPhotos = [];
let currentPhotoIndex = 0;

const skillIcons = {
    'Godot': 'assets/icons/godot-icon.png',
    'Unity': 'assets/icons/unity-icon.png',
    'Unreal': 'assets/icons/unreal-icon.png',
    'Csharp': 'assets/icons/csharp-icon.png',
    'English': 'assets/icons/english-icon.png',
    'HTML': 'assets/icons/html-icon.png',
    'Blender': 'assets/icons/blender-icon.png',
    'Git': 'assets/icons/git-icon.png'
};

const skillLabels = {
    'Csharp': 'C#',
    'English': 'English',
    'Godot': 'Godot',
    'Unity': 'Unity',
    'Blender': 'Blender',
    'Git': 'Git',
    'Unreal': 'Unreal',
    'GroupProject': 'Group Project',
    'SoloProject': 'Solo Project'
};

cartouches.forEach(cartouche => {
    cartouche.addEventListener('click', (e) => {
        e.stopPropagation();
        
        const title = cartouche.dataset.title;
        const description = cartouche.dataset.description;
        const videoSrc = cartouche.dataset.videosrc || ''; 
        const skills = JSON.parse(cartouche.dataset.skills || '[]');
        const tasks = JSON.parse(cartouche.dataset.tasks || '[]');
        const photos = JSON.parse(cartouche.dataset.photos || '[]');
        
        modalTitle.textContent = title;
        modalDescription.textContent = description;
        modalVideo.src = videoSrc;
        modalVideo.muted = true;
        modalVideo.playsInline = true; 
        modalVideo.load();

        modalVideo.play().then(() => {
        }).catch(error => {
            console.error(error);
        });
        
        modalSkillsContainer.innerHTML = '';
        skills.forEach(skill => {
            const skillBox = document.createElement('div');
            skillBox.className = 'skill-box';
            
            const iconPath = skillIcons[skill];
            if (iconPath) {
                const icon = document.createElement('img');
                icon.src = iconPath;
                icon.alt = skill;
                icon.className = 'skill-icon';
                skillBox.appendChild(icon);
            }
            
            const label = document.createElement('span');
            label.textContent = skillLabels[skill] || skill;
            skillBox.appendChild(label);
            
            modalSkillsContainer.appendChild(skillBox);
        });
        
        modalTasksList.innerHTML = '';
        if (tasks.length > 0) {
            tasks.forEach(task => {
                const li = document.createElement('li');
                li.textContent = task;
                modalTasksList.appendChild(li);
            });
            modal.querySelector('.modal-text h3').style.display = 'block';
        } else {
            modal.querySelector('.modal-text h3').style.display = 'none';
        }
        
        modalGalleryContainer.innerHTML = '';
        currentGalleryPhotos = photos;
        
        if (photos.length > 0) {
            modal.querySelector('.modal-gallery-section').style.display = 'block';
            photos.forEach((photoSrc, index) => {
                const galleryItem = document.createElement('div');
                galleryItem.className = 'gallery-item';
                
                const img = document.createElement('img');
                img.src = photoSrc;
                img.alt = `${title} screenshot ${index + 1}`;
                img.loading = 'lazy';
                
                galleryItem.appendChild(img);
                galleryItem.addEventListener('click', (e) => {
                    e.stopPropagation();
                    openImageModal(index);
                });
                
                modalGalleryContainer.appendChild(galleryItem);
            });
        } else {
            modal.querySelector('.modal-gallery-section').style.display = 'none';
        }
        
        const linkHref = cartouche.dataset.linkHref || '';
        if (linkHref) {
            modalPdfSection.style.display = 'block';
            modalPdfLink.href = linkHref;
            modalPdfSection.querySelector('.link-heading').textContent = cartouche.dataset.linkHeading || '';
            modalPdfSection.querySelector('.pdf-note').textContent = cartouche.dataset.linkNote || '';
            modalPdfSection.querySelector('.link-label').textContent = cartouche.dataset.linkLabel || 'Open';
            const icon = modalPdfSection.querySelector('.link-icon');
            if (cartouche.dataset.linkIcon) {
                icon.src = cartouche.dataset.linkIcon;
                icon.style.display = '';
            } else {
                icon.removeAttribute('src');
                icon.style.display = 'none';
            }
        } else {
            modalPdfSection.style.display = 'none';
        }
        
        if (cartouche.id) {
            window.history.replaceState(null, null, '#' + cartouche.id);
        }
        
        modal.classList.add('show');
        modal.setAttribute('aria-hidden', 'false');
    });
});

modalClose.addEventListener('click', () => {
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');
    modalVideo.pause();
    modalVideo.src = '';
    window.history.replaceState(null, null, window.location.pathname);
});

modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.remove('show');
        modal.setAttribute('aria-hidden', 'true');
        modalVideo.pause();
        modalVideo.src = '';
        window.history.replaceState(null, null, window.location.pathname);
    }
});

function openImageModal(index) {
    currentPhotoIndex = index;
    updateFullScreenImage();
    imageModal.classList.add('show');
    imageModal.setAttribute('aria-hidden', 'false');
}

function updateFullScreenImage() {
    if (currentGalleryPhotos.length > 0) {
        fullScreenImage.src = currentGalleryPhotos[currentPhotoIndex];
    }
}

imageModalClose.addEventListener('click', () => {
    imageModal.classList.remove('show');
    imageModal.setAttribute('aria-hidden', 'true');
});

imageModal.addEventListener('click', (e) => {
    if (e.target === imageModal || e.target === imageModal.querySelector('.modal-content-photo')) {
        imageModal.classList.remove('show');
        imageModal.setAttribute('aria-hidden', 'true');
    }
});

leftArrow.addEventListener('click', (e) => {
    e.stopPropagation();
    currentPhotoIndex = (currentPhotoIndex - 1 + currentGalleryPhotos.length) % currentGalleryPhotos.length;
    updateFullScreenImage();
});

rightArrow.addEventListener('click', (e) => {
    e.stopPropagation();
    currentPhotoIndex = (currentPhotoIndex + 1) % currentGalleryPhotos.length;
    updateFullScreenImage();
});

const filterButtons = document.querySelectorAll('.filter-btn');
const allCartouches = document.querySelectorAll('.cartouche');

filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        filterButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        const filter = button.dataset.filter;
        
        allCartouches.forEach(cartouche => {
            const tags = cartouche.dataset.tags || '';
            
            if (filter === 'all') {
                cartouche.classList.remove('hidden');
            } else {
                if (tags.includes(filter)) {
                    cartouche.classList.remove('hidden');
                } else {
                    cartouche.classList.add('hidden');
                }
            }
        });
    });
});

window.addEventListener('DOMContentLoaded', () => {
    if (window.location.hash) {
        const targetId = window.location.hash.substring(1); 
        const targetCartouche = document.getElementById(targetId);
        
        if (targetCartouche && !targetCartouche.classList.contains('project-off')) {
            targetCartouche.click();
            document.getElementById('projects').scrollIntoView({ behavior: 'smooth' });
        }
    }
});

/* ---------- Header: solid background once the page is scrolled ---------- */
const siteHeader = document.querySelector('header');
let lastScrollY = window.scrollY;
function updateHeader() {
    const y = window.scrollY;
    siteHeader.classList.toggle('scrolled', y > 20);

    // Hide while scrolling down, come back as soon as the visitor scrolls up
    if (document.documentElement.classList.contains('modal-open')) return;
    if (y < 120 || siteHeader.contains(document.activeElement)) {
        siteHeader.classList.remove('tucked');
    } else if (y > lastScrollY + 6) {
        siteHeader.classList.add('tucked');
    } else if (y < lastScrollY - 6) {
        siteHeader.classList.remove('tucked');
    }
    if (Math.abs(y - lastScrollY) > 6) lastScrollY = y;
}
// Keyboard users tabbing into the menu always see it
siteHeader.addEventListener('focusin', () => siteHeader.classList.remove('tucked'));
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

/* ---------- Pop-up TV player controls ---------- */
const tvPlay = modal.querySelector('.tv-play');
const tvSound = modal.querySelector('.tv-sound');
const tvFull = modal.querySelector('.tv-full');
const tvProgress = modal.querySelector('.tv-progress');

function refreshTvButtons() {
    tvPlay.textContent = modalVideo.paused ? '▶' : '❚❚';
    tvSound.textContent = modalVideo.muted ? 'SOUND OFF' : 'SOUND ON';
}

function togglePlay() {
    if (modalVideo.paused) modalVideo.play().catch(() => {});
    else modalVideo.pause();
}

tvPlay.addEventListener('click', (e) => { e.stopPropagation(); togglePlay(); });
modal.querySelector('.tv-screen').addEventListener('click', (e) => { e.stopPropagation(); togglePlay(); });
tvSound.addEventListener('click', (e) => {
    e.stopPropagation();
    modalVideo.muted = !modalVideo.muted;
    refreshTvButtons();
});
tvFull.addEventListener('click', (e) => {
    e.stopPropagation();
    if (modalVideo.requestFullscreen) modalVideo.requestFullscreen();
    else if (modalVideo.webkitEnterFullscreen) modalVideo.webkitEnterFullscreen();
});
['play', 'pause', 'volumechange', 'loadeddata'].forEach(evt => modalVideo.addEventListener(evt, refreshTvButtons));
const tvTimeline = modal.querySelector('.tv-timeline');
let scrubbing = false;
function seekFromEvent(e) {
    if (!modalVideo.duration) return;
    const rect = tvTimeline.getBoundingClientRect();
    const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    modalVideo.currentTime = ratio * modalVideo.duration;
    tvProgress.style.width = (ratio * 100) + '%';
}
tvTimeline.addEventListener('click', (e) => e.stopPropagation());
tvTimeline.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    scrubbing = true;
    tvTimeline.setPointerCapture(e.pointerId);
    seekFromEvent(e);
});
tvTimeline.addEventListener('pointermove', (e) => { if (scrubbing) seekFromEvent(e); });
tvTimeline.addEventListener('pointerup', () => { scrubbing = false; });

modalVideo.addEventListener('timeupdate', () => {
    if (scrubbing) return;
    const pct = modalVideo.duration ? (modalVideo.currentTime / modalVideo.duration) * 100 : 0;
    tvProgress.style.width = pct + '%';
});

/* ---------- Talking bird ---------- */
const birdImg = document.querySelector('.bird-character');
const bubble = document.querySelector('.bubble-text');
const birdLines = [
    'Looking for an internship!\n- Feb-Apr 2027\n- 1 to 3 months\n- Full time\n- Game programming\n- Game design\n- QA testing',
    'Click a cartridge to see the game, the video and what Jacob did on it.',
    'Soko 1977 was his internship in Berlin. 4 months, all in English!',
    'You can find his resume (PDF) at the very bottom of the page.',
    'Want to hire him? His email is in the footer too. Tweet!'
];
let birdIndex = 0;
let typingTimer = null;

function sayLine(text) {
    clearInterval(typingTimer);
    bubble.textContent = '';
    bubble.classList.add('typing');
    let i = 0;
    typingTimer = setInterval(() => {
        bubble.textContent = text.slice(0, ++i);
        if (i >= text.length) {
            clearInterval(typingTimer);
            typingTimer = null;
            bubble.classList.remove('typing');
        }
    }, 28);
}

function nextBirdLine() {
    if (typingTimer) {
        // Click while typing: show the whole line at once
        clearInterval(typingTimer);
        typingTimer = null;
        bubble.textContent = birdLines[birdIndex];
        bubble.classList.remove('typing');
        return;
    }
    birdIndex = (birdIndex + 1) % birdLines.length;
    sayLine(birdLines[birdIndex]);
}

if (birdImg && bubble) {
    birdImg.addEventListener('click', nextBirdLine);
    bubble.addEventListener('click', nextBirdLine);
    sayLine(birdLines[0]);
}


/* ---------- Back of the cartridges: list the skills used ---------- */
document.querySelectorAll('.cartouche').forEach(cartouche => {
    const container = cartouche.querySelector('.back-skills');
    if (!container) return;
    JSON.parse(cartouche.dataset.skills || '[]').forEach(skill => {
        // Same badge as the "skills" list at the top of the page
        const tag = document.createElement('div');
        tag.className = 'skill-box';
        if (skillIcons[skill]) {
            const icon = document.createElement('img');
            icon.src = skillIcons[skill];
            icon.alt = '';
            icon.className = 'skill-icon';
            tag.appendChild(icon);
        }
        const label = document.createElement('span');
        label.textContent = skillLabels[skill] || skill;
        tag.appendChild(label);
        container.appendChild(tag);
    });
});

/* ---------- Pop-up: scroll lock, wheel & keyboard focus ---------- */
const modalContent = modal.querySelector('.modal-content');
modalContent.setAttribute('tabindex', '-1'); // focusable, so arrows / space / PageDown scroll the pop-up

function isOpen(m) { return m.classList.contains('show'); }

function syncModalState() {
    const anyOpen = isOpen(modal) || isOpen(imageModal);
    document.documentElement.classList.toggle('modal-open', anyOpen);
}

// React to every open/close, whichever code path toggles the "show" class
let previewWasOpen = false;
let photoWasOpen = false;
new MutationObserver(() => {
    const previewOpen = isOpen(modal);
    if (previewOpen && !previewWasOpen) {
        modalContent.scrollTop = 0;
        modalContent.focus({ preventScroll: true });
    }
    previewWasOpen = previewOpen;
    syncModalState();
}).observe(modal, { attributes: true, attributeFilter: ['class'] });

new MutationObserver(() => {
    const photoOpen = isOpen(imageModal);
    if (!photoOpen && photoWasOpen && isOpen(modal)) {
        modalContent.focus({ preventScroll: true });
    }
    photoWasOpen = photoOpen;
    syncModalState();
}).observe(imageModal, { attributes: true, attributeFilter: ['class'] });

// Wheel over the dark overlay (outside the pop-up box) scrolls the pop-up, never the page
modal.addEventListener('wheel', (e) => {
    if (modalContent.contains(e.target)) return; // native scrolling inside the box
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? modalContent.clientHeight : 1;
    modalContent.scrollTop += e.deltaY * unit;
}, { passive: false });

// The photo viewer has nothing to scroll: swallow the wheel
imageModal.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });

// Escape closes the top-most pop-up
document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (isOpen(imageModal)) imageModalClose.click();
    else if (isOpen(modal)) modalClose.click();
});


/* =====================================================================
   Creative pass: dawn sky, project colours,
   click sparks and snowflakes that dodge the mouse.
   ===================================================================== */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Sky: pixel-art bands from night (top of the page) to dawn (footer) ----------
   The sky is painted along the whole page, so scrolling down "climbs" towards the dawn.
   Flat colour bands with a 4px checkerboard dither on every edge, like a 16-bit game. */
const sky = document.querySelector('.sky');
const snowBank = document.querySelector('.snow-bank');
const dawnSun = document.querySelector('.dawn-sun');
const mountainLayers = Array.from(document.querySelectorAll('.mountains > div'));

const skyBands = [
    [10, 25, 53], [12, 27, 61], [15, 30, 70], [19, 33, 79], [24, 36, 88], [31, 40, 96],
    [40, 44, 104], [54, 49, 111], [76, 57, 117], [106, 70, 121], [140, 86, 124], [176, 106, 124]
];
const rgb = c => `rgb(${c.join(',')})`;
let bandHeight = 1;

const smooth = (a, b, x) => {
    const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
    return t * t * (3 - 2 * t);
};

function paintSky() {
    // body height, not scrollHeight: the sky itself must never keep the page taller than its content
    const pageHeight = Math.max(document.body.offsetHeight, window.innerHeight);
    const n = skyBands.length;
    bandHeight = Math.max(4, Math.round(pageHeight / n / 4) * 4);     // stay on the 4px pixel grid
    const stops = skyBands.map((c, i) => `${rgb(c)} ${i * bandHeight}px ${(i + 1) * bandHeight}px`);
    const dither = [];
    for (let i = 1; i < n; i++) {
        const y = i * bandHeight;
        dither.push(`repeating-conic-gradient(${rgb(skyBands[i])} 0 25%, transparent 0 50%) 0 ${y - 8}px / 8px 8px repeat-x`);
        dither.push(`repeating-conic-gradient(${rgb(skyBands[i - 1])} 0 25%, transparent 0 50%) 4px ${y}px / 8px 8px repeat-x`);
    }
    sky.style.height = pageHeight + 'px';
    sky.style.background = dither.join(', ') +
        `, linear-gradient(180deg, ${stops.join(', ')}, ${rgb(skyBands[n - 1])} ${n * bandHeight}px)`;
}

const reduceParallax = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let skyQueued = false;
function updateSky() {
    skyQueued = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;

    // the header takes the colour of the band currently at the top of the screen
    const band = skyBands[Math.min(skyBands.length - 1, Math.floor(window.scrollY / bandHeight))];
    document.documentElement.style.setProperty('--sky-top', rgb(band));

    snowBank.style.setProperty('--bank', smooth(0.05, 0.6, p).toFixed(3));
    dawnSun.style.setProperty('--sunrise', smooth(0.8, 1, p).toFixed(3));

    // parallax: the mountains sink as you climb, the nearest ones faster
    if (!reduceParallax) {
        mountainLayers.forEach(layer => {
            const sink = Math.round(p * 140 * Number(layer.dataset.depth) / 4) * 4;
            layer.style.transform = `translateY(${sink}px)`;
        });
    }
}
function queueSky() {
    if (!skyQueued) { skyQueued = true; requestAnimationFrame(updateSky); }
}

let skyPaintQueued = false;
function queuePaint() {
    if (skyPaintQueued) return;
    skyPaintQueued = true;
    requestAnimationFrame(() => { skyPaintQueued = false; paintSky(); updateSky(); });
}

window.addEventListener('scroll', queueSky, { passive: true });
window.addEventListener('resize', queuePaint);
// page height changes (filters, images loading) -> repaint the bands
new ResizeObserver(queuePaint).observe(document.body);
paintSky();
updateSky();


/* ---------- One colour per project (cartridge glow + pop-up) ---------- */
document.querySelectorAll('.cartouche').forEach(cartouche => {
    cartouche.addEventListener('click', () => {
        const c = cartouche.dataset.color || '#ff4f6d';
        modal.style.setProperty('--accent', c);
        modal.style.setProperty('--accent-dark', `color-mix(in srgb, ${c} 55%, #000)`);
        modal.style.setProperty('--frame', `color-mix(in srgb, ${c} 45%, #061a2b)`);
    });
});

/* ---------- Click "dash" sparks ---------- */
const sparkColors = ['#ffffff', '#9be7ff', '#ff4f6d'];

function burst(x, y, colors = sparkColors, count = 8, dist = 34) {
    if (reduceMotion) return;
    for (let i = 0; i < count; i++) {
        const spark = document.createElement('span');
        spark.className = 'dash-spark';
        spark.style.left = (x - 3) + 'px';
        spark.style.top = (y - 3) + 'px';
        spark.style.background = colors[i % colors.length];
        document.body.appendChild(spark);
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const d = dist * (0.7 + Math.random() * 0.6);
        // snap to a 3px grid so the sparks stay "pixel"
        const dx = Math.round(Math.cos(angle) * d / 3) * 3;
        const dy = Math.round(Math.sin(angle) * d / 3) * 3;
        spark.animate(
            [{ transform: 'translate(0, 0) scale(1)', opacity: 1 },
             { transform: `translate(${dx}px, ${dy}px) scale(0.5)`, opacity: 0 }],
            { duration: 420, easing: 'steps(6)' }
        ).onfinish = () => spark.remove();
    }
}

document.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest('video, .tv-timeline')) return;
    burst(e.clientX, e.clientY);
});

/* ---------- Snowflakes dodge the mouse ---------- */
if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    const flakes = Array.from(document.querySelectorAll('.snowflake'));
    flakes.forEach(f => { f.style.transition = 'translate 0.6s ease-out'; });
    let mouse = null;
    let dodgeQueued = false;

    function dodge() {
        dodgeQueued = false;
        if (!mouse) return;
        const radius = 130;
        flakes.forEach(f => {
            const r = f.getBoundingClientRect();
            // position without our own offset
            const [ox, oy] = (f.dataset.offset || '0,0').split(',').map(Number);
            const cx = r.left + r.width / 2 - ox;
            const cy = r.top + r.height / 2 - oy;
            const dx = cx - mouse.x;
            const dy = cy - mouse.y;
            const dist = Math.hypot(dx, dy);
            let nx = 0, ny = 0;
            if (dist < radius && dist > 0.1) {
                const push = (1 - dist / radius) * 70;
                nx = Math.round(dx / dist * push);
                ny = Math.round(dy / dist * push);
            }
            if (f.dataset.offset !== `${nx},${ny}`) {
                f.dataset.offset = `${nx},${ny}`;
                f.style.translate = `${nx}px ${ny}px`;
            }
        });
    }

    window.addEventListener('pointermove', (e) => {
        mouse = { x: e.clientX, y: e.clientY };
        if (!dodgeQueued) { dodgeQueued = true; requestAnimationFrame(dodge); }
    }, { passive: true });
    document.addEventListener('pointerleave', () => {
        mouse = null;
        flakes.forEach(f => { f.dataset.offset = '0,0'; f.style.translate = '0px 0px'; });
    });
}
