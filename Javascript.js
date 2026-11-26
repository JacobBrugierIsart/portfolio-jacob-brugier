/* =====================================================================
   Jacob Brugier - portfolio

   1. Background: falling snow, pixel sky
   2. Skill badges (shared helpers)
   3. Project cartridges: back side, keyboard, filters
   4. Project pop-up: open / close, retro TV player
   5. Photo viewer
   6. Talking bird
   7. Small interactions: click sparks, snowflakes dodging the mouse
   ===================================================================== */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ---------- 1. Background ---------- */

/* Falling snowflakes */
(function createSnowflakes() {
    const container = document.getElementById('snow');
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < 50; i++) {
        const flake = document.createElement('div');
        const size = Math.random() * 50 + 10;
        flake.className = 'snowflake';
        flake.style.cssText =
            `width:${size}px;height:${size}px;` +
            `left:${Math.random() * 100}%;top:${Math.random() * 150 - 50}%;` +
            `animation-duration:${Math.random() * 8 + 10}s;animation-delay:${Math.random() * 8}s`;
        fragment.appendChild(flake);
    }
    container.appendChild(fragment);
})();

/* Pixel sky: flat colour bands from night (top of the page) to dawn (footer), with a
   4px checkerboard dither on every edge. Painted along the whole page, so scrolling down
   "climbs" towards the dawn. The header takes the colour of the band at the top of the screen. */
const sky = document.querySelector('.sky');
const siteHeader = document.querySelector('header');
const skyBands = [
    [10, 25, 53], [12, 27, 61], [15, 30, 70], [19, 33, 79], [24, 36, 88], [31, 40, 96],
    [40, 44, 104], [54, 49, 111], [76, 57, 117], [106, 70, 121], [140, 86, 124], [176, 106, 124]
];
const rgb = c => `rgb(${c.join(',')})`;
let bandHeight = 1;
let headerBand = -1;

function paintSky() {
    // body height, not scrollHeight: the sky must never keep the page taller than its content
    const pageHeight = Math.max(document.body.offsetHeight, window.innerHeight);
    const n = skyBands.length;
    bandHeight = Math.max(4, Math.round(pageHeight / n / 4) * 4);   // stay on the 4px pixel grid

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

function tintHeader() {
    const band = Math.min(skyBands.length - 1, Math.floor(window.scrollY / bandHeight));
    if (band === headerBand) return;            // only touch the style when the band changes
    headerBand = band;
    siteHeader.style.setProperty('--sky-top', rgb(skyBands[band]));
}

let tintQueued = false;
window.addEventListener('scroll', () => {
    if (tintQueued) return;
    tintQueued = true;
    requestAnimationFrame(() => { tintQueued = false; tintHeader(); });
}, { passive: true });

// The page height changes with the filters, images loading, resizing: repaint the bands
let paintQueued = false;
new ResizeObserver(() => {
    if (paintQueued) return;
    paintQueued = true;
    requestAnimationFrame(() => {
        paintQueued = false;
        paintSky();
        headerBand = -1;
        tintHeader();
    });
}).observe(document.body);

paintSky();
tintHeader();


/* ---------- 2. Skill badges ---------- */
const skillIcons = {
    Godot: 'assets/icons/godot-icon.png',
    Unity: 'assets/icons/unity-icon.png',
    Unreal: 'assets/icons/unreal-icon.png',
    Csharp: 'assets/icons/csharp-icon.png',
    English: 'assets/icons/english-icon.png',
    HTML: 'assets/icons/html-icon.png',
    Blender: 'assets/icons/blender-icon.png',
    Git: 'assets/icons/git-icon.png'
};

const skillLabels = {
    Csharp: 'C#',
    GroupProject: 'Group Project',
    SoloProject: 'Solo Project'
};

function makeSkillBadge(skill) {
    const badge = document.createElement('div');
    badge.className = 'skill-box';
    if (skillIcons[skill]) {
        const icon = document.createElement('img');
        icon.src = skillIcons[skill];
        icon.alt = '';                          // the label next to it says it already
        icon.className = 'skill-icon';
        badge.appendChild(icon);
    }
    const label = document.createElement('span');
    label.textContent = skillLabels[skill] || skill;
    badge.appendChild(label);
    return badge;
}

const readList = (cartouche, key) => JSON.parse(cartouche.dataset[key] || '[]');


/* ---------- 3. Project cartridges ---------- */
const cartouches = document.querySelectorAll('.cartouche');

cartouches.forEach(cartouche => {
    // Back side: skills used on the project
    const backSkills = cartouche.querySelector('.back-skills');
    readList(cartouche, 'skills').forEach(skill => backSkills.appendChild(makeSkillBadge(skill)));

    // Click, or Enter / Space with the keyboard, opens the pop-up
    cartouche.tabIndex = 0;
    cartouche.setAttribute('role', 'button');
    cartouche.setAttribute('aria-label', `${cartouche.dataset.title}: open the project`);
    cartouche.addEventListener('click', () => openProject(cartouche));
    cartouche.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openProject(cartouche);
        }
    });
});

/* Filters */
const filterButtons = document.querySelectorAll('.filter-btn');

filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        const filter = button.dataset.filter;
        filterButtons.forEach(btn => btn.classList.toggle('active', btn === button));
        cartouches.forEach(cartouche => {
            const tags = (cartouche.dataset.tags || '').split(',');
            cartouche.classList.toggle('hidden', filter !== 'all' && !tags.includes(filter));
        });
    });
});


/* ---------- 4. Project pop-up ---------- */
const modal = document.getElementById('previewModal');
const modalContent = modal.querySelector('.modal-content');
const modalClose = modal.querySelector('.modal-close');
const modalVideo = modal.querySelector('.tv-screen video');
const modalTitle = modal.querySelector('.modal-text h2');
const modalDescription = modal.querySelector('.modal-text p');
const modalTasksHeading = modal.querySelector('.modal-text h3');
const modalTasksList = modal.querySelector('.tasks-list');
const modalSkills = modal.querySelector('.modal-skills .skills-container');
const gallerySection = modal.querySelector('.modal-gallery-section');
const galleryContainer = modal.querySelector('.gallery-container');
const linkSection = modal.querySelector('.modal-pdf-section');
const linkButton = linkSection.querySelector('.pdf-open-btn');
const linkIcon = linkSection.querySelector('.link-icon');

let galleryPhotos = [];
let lastFocused = null;

function lockPage() {
    document.documentElement.classList.toggle('modal-open',
        modal.classList.contains('show') || photoViewer.classList.contains('show'));
}

function openProject(cartouche) {
    const data = cartouche.dataset;
    const color = data.color || '#ff4f6d';

    // the pop-up takes the colour of the project
    modal.style.setProperty('--accent', color);
    modal.style.setProperty('--accent-dark', `color-mix(in srgb, ${color} 55%, #000)`);
    modal.style.setProperty('--frame', `color-mix(in srgb, ${color} 45%, #061a2b)`);

    modalTitle.textContent = data.title;
    modalDescription.textContent = data.description;

    modalVideo.src = data.videosrc || '';
    modalVideo.muted = true;
    modalVideo.play().catch(() => {});         // autoplay can be refused: the play button is there

    modalSkills.replaceChildren(...readList(cartouche, 'skills').map(makeSkillBadge));

    const tasks = readList(cartouche, 'tasks');
    modalTasksHeading.hidden = tasks.length === 0;
    modalTasksList.replaceChildren(...tasks.map(task => {
        const li = document.createElement('li');
        li.textContent = task;
        return li;
    }));

    galleryPhotos = readList(cartouche, 'photos');
    gallerySection.hidden = galleryPhotos.length === 0;
    galleryContainer.replaceChildren(...galleryPhotos.map((src, index) => {
        const item = document.createElement('div');
        item.className = 'gallery-item';
        item.dataset.index = index;
        const img = document.createElement('img');
        img.src = src;
        img.alt = `${data.title} screenshot ${index + 1}`;
        img.loading = 'lazy';
        item.appendChild(img);
        return item;
    }));

    linkSection.hidden = !data.linkHref;
    if (data.linkHref) {
        linkButton.href = data.linkHref;
        linkSection.querySelector('.link-heading').textContent = data.linkHeading || '';
        linkSection.querySelector('.pdf-note').textContent = data.linkNote || '';
        linkSection.querySelector('.link-label').textContent = data.linkLabel || 'Open';
        linkIcon.hidden = !data.linkIcon;
        if (data.linkIcon) linkIcon.src = data.linkIcon;
    }

    if (cartouche.id) history.replaceState(null, '', '#' + cartouche.id);

    lastFocused = document.activeElement;
    modal.classList.add('show');
    modal.setAttribute('aria-hidden', 'false');
    lockPage();
    modalContent.scrollTop = 0;
    modalContent.focus({ preventScroll: true });   // arrows / space / PageDown scroll the pop-up
}

function closeProject() {
    modal.classList.remove('show');
    modal.setAttribute('aria-hidden', 'true');
    modalVideo.pause();
    modalVideo.removeAttribute('src');
    modalVideo.load();                             // stops downloading the video
    history.replaceState(null, '', location.pathname);
    lockPage();
    if (lastFocused) lastFocused.focus({ preventScroll: true });
}

modalContent.tabIndex = -1;
modalClose.addEventListener('click', closeProject);
modal.addEventListener('click', (e) => { if (e.target === modal) closeProject(); });

// Wheel over the dark overlay (outside the box) scrolls the pop-up, never the page
modal.addEventListener('wheel', (e) => {
    if (modalContent.contains(e.target)) return;   // native scrolling inside the box
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? modalContent.clientHeight : 1;
    modalContent.scrollTop += e.deltaY * unit;
}, { passive: false });

galleryContainer.addEventListener('click', (e) => {
    const item = e.target.closest('.gallery-item');
    if (item) openPhoto(Number(item.dataset.index));
});

/* Retro TV player */
const tvPlay = modal.querySelector('.tv-play');
const tvSound = modal.querySelector('.tv-sound');
const tvFull = modal.querySelector('.tv-full');
const tvTimeline = modal.querySelector('.tv-timeline');
const tvProgress = modal.querySelector('.tv-progress');
let scrubbing = false;

function refreshTvButtons() {
    tvPlay.textContent = modalVideo.paused ? '▶' : '❚❚';
    tvSound.textContent = modalVideo.muted ? 'SOUND OFF' : 'SOUND ON';
}

function togglePlay() {
    if (modalVideo.paused) modalVideo.play().catch(() => {});
    else modalVideo.pause();
}

function seekFromEvent(e) {
    if (!modalVideo.duration) return;
    const rect = tvTimeline.getBoundingClientRect();
    const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    modalVideo.currentTime = ratio * modalVideo.duration;
    tvProgress.style.width = (ratio * 100) + '%';
}

tvPlay.addEventListener('click', togglePlay);
modal.querySelector('.tv-screen').addEventListener('click', (e) => {
    if (!tvTimeline.contains(e.target)) togglePlay();
});
tvSound.addEventListener('click', () => {
    modalVideo.muted = !modalVideo.muted;
    refreshTvButtons();
});
tvFull.addEventListener('click', () => {
    if (modalVideo.requestFullscreen) modalVideo.requestFullscreen();
    else if (modalVideo.webkitEnterFullscreen) modalVideo.webkitEnterFullscreen();
});
['play', 'pause', 'volumechange', 'loadeddata'].forEach(evt => modalVideo.addEventListener(evt, refreshTvButtons));

tvTimeline.addEventListener('pointerdown', (e) => {
    scrubbing = true;
    tvTimeline.setPointerCapture(e.pointerId);
    seekFromEvent(e);
});
tvTimeline.addEventListener('pointermove', (e) => { if (scrubbing) seekFromEvent(e); });
tvTimeline.addEventListener('pointerup', () => { scrubbing = false; });

modalVideo.addEventListener('timeupdate', () => {
    if (scrubbing || !modalVideo.duration) return;
    tvProgress.style.width = (modalVideo.currentTime / modalVideo.duration * 100) + '%';
});


/* ---------- 5. Photo viewer ---------- */
const photoViewer = document.getElementById('imageModal');
const photoImage = photoViewer.querySelector('.full-screen-image');
const photoClose = photoViewer.querySelector('.modal-close-photo');
let photoIndex = 0;

function showPhoto(index) {
    photoIndex = (index + galleryPhotos.length) % galleryPhotos.length;
    photoImage.src = galleryPhotos[photoIndex];
}

function openPhoto(index) {
    showPhoto(index);
    photoViewer.classList.add('show');
    photoViewer.setAttribute('aria-hidden', 'false');
    lockPage();
}

function closePhoto() {
    photoViewer.classList.remove('show');
    photoViewer.setAttribute('aria-hidden', 'true');
    lockPage();
    modalContent.focus({ preventScroll: true });   // back to the project pop-up
}

photoClose.addEventListener('click', closePhoto);
photoViewer.addEventListener('click', (e) => {
    if (e.target === photoViewer || e.target.classList.contains('modal-content-photo')) closePhoto();
});
photoViewer.querySelector('.left-arrow').addEventListener('click', () => showPhoto(photoIndex - 1));
photoViewer.querySelector('.right-arrow').addEventListener('click', () => showPhoto(photoIndex + 1));
photoViewer.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });   // nothing to scroll

// Keyboard: Escape closes the top-most pop-up, arrows browse the photos
document.addEventListener('keydown', (e) => {
    if (photoViewer.classList.contains('show')) {
        if (e.key === 'Escape') closePhoto();
        else if (e.key === 'ArrowLeft') showPhoto(photoIndex - 1);
        else if (e.key === 'ArrowRight') showPhoto(photoIndex + 1);
    } else if (e.key === 'Escape' && modal.classList.contains('show')) {
        closeProject();
    }
});

// Shared link to a project (…/#tokotem) opens its pop-up
const linkedProject = location.hash && document.getElementById(location.hash.slice(1));
if (linkedProject && linkedProject.classList.contains('cartouche') && !linkedProject.classList.contains('project-off')) {
    document.getElementById('projects').scrollIntoView();
    openProject(linkedProject);
}


/* ---------- 6. Talking bird ---------- */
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
        // clicked while typing: show the whole line at once
        clearInterval(typingTimer);
        typingTimer = null;
        bubble.textContent = birdLines[birdIndex];
        bubble.classList.remove('typing');
        return;
    }
    birdIndex = (birdIndex + 1) % birdLines.length;
    sayLine(birdLines[birdIndex]);
}

birdImg.addEventListener('click', nextBirdLine);
bubble.addEventListener('click', nextBirdLine);
sayLine(birdLines[0]);


/* ---------- 7. Small interactions ---------- */

/* Click "dash" sparks */
const sparkColors = ['#ffffff', '#9be7ff', '#ff4f6d'];

function burst(x, y) {
    const count = 8;
    for (let i = 0; i < count; i++) {
        const spark = document.createElement('span');
        spark.className = 'dash-spark';
        spark.style.cssText = `left:${x - 3}px;top:${y - 3}px;background:${sparkColors[i % sparkColors.length]}`;
        document.body.appendChild(spark);
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const dist = 34 * (0.7 + Math.random() * 0.6);
        // snapped to a 3px grid so the sparks stay "pixel"
        const dx = Math.round(Math.cos(angle) * dist / 3) * 3;
        const dy = Math.round(Math.sin(angle) * dist / 3) * 3;
        spark.animate(
            [{ transform: 'translate(0, 0) scale(1)', opacity: 1 },
             { transform: `translate(${dx}px, ${dy}px) scale(0.5)`, opacity: 0 }],
            { duration: 420, easing: 'steps(6)' }
        ).onfinish = () => spark.remove();
    }
}

if (!reduceMotion) {
    document.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        if (e.target.closest('video, .tv-timeline')) return;
        burst(e.clientX, e.clientY);
    });
}

/* Snowflakes dodge the mouse (desktop only). All positions are read first, then all
   offsets are written, so the browser computes the layout once per frame. */
if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    const flakes = Array.from(document.querySelectorAll('.snowflake'));
    const offsets = flakes.map(() => [0, 0]);
    const RADIUS = 130;
    let mouse = null;
    let dodgeQueued = false;

    flakes.forEach(f => { f.style.transition = 'translate 0.6s ease-out'; });

    function dodge() {
        dodgeQueued = false;
        if (!mouse) return;
        const rects = flakes.map(f => f.getBoundingClientRect());      // read
        rects.forEach((r, i) => {                                      // then write
            const [ox, oy] = offsets[i];
            const dx = r.left + r.width / 2 - ox - mouse.x;
            const dy = r.top + r.height / 2 - oy - mouse.y;
            const dist = Math.hypot(dx, dy);
            let nx = 0, ny = 0;
            if (dist < RADIUS && dist > 0.1) {
                const push = (1 - dist / RADIUS) * 70;
                nx = Math.round(dx / dist * push);
                ny = Math.round(dy / dist * push);
            }
            if (nx !== ox || ny !== oy) {
                offsets[i] = [nx, ny];
                flakes[i].style.translate = `${nx}px ${ny}px`;
            }
        });
    }

    window.addEventListener('pointermove', (e) => {
        mouse = { x: e.clientX, y: e.clientY };
        if (!dodgeQueued) {
            dodgeQueued = true;
            requestAnimationFrame(dodge);
        }
    }, { passive: true });

    document.addEventListener('pointerleave', () => {
        mouse = null;
        flakes.forEach((f, i) => { offsets[i] = [0, 0]; f.style.translate = ''; });
    });
}
