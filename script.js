document.addEventListener("DOMContentLoaded", () => {

    /* ==========================================================================
       HOME VIDEO EXPLORATION INTERACTION
       ========================================================================== */

    const home = document.querySelector(".home-section");
    const invitation = document.querySelector(".hero-invitation");
    const invitationLink = document.querySelector(".invitation-link");
    const video = document.querySelector(".hero-background-video");

    if (home && invitation && invitationLink && video) {

        // IMPORTANT:
        // Replace these paths with your actual video filenames.
        // Keep the videos inside your project's videos folder.

        const travelVideos = [
            "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
        ];

        let previousVideo = -1;
        let hideTimer;
        let cleanupTimer;
        let isActive = false;

        const isTouchDevice = window.matchMedia(
            "(hover: none), (pointer: coarse)"
        );

        invitation.classList.remove("invitation-lit");
        invitationLink.setAttribute("aria-expanded", "false");

        // RANDOM VIDEO SELECTION
        // Avoid showing the same video twice in a row.

        function getRandomVideo() {
            if (travelVideos.length === 1) {
                previousVideo = 0;
                return travelVideos[0];
            }

            let nextVideo;

            do {
                nextVideo = Math.floor(
                    Math.random() * travelVideos.length
                );
            } while (nextVideo === previousVideo);

            previousVideo = nextVideo;
            return travelVideos[nextVideo];
        }

        // ACTIVATE EXPERIENCE

        function showVideo() {
            clearTimeout(hideTimer);
            clearTimeout(cleanupTimer);

            if (isActive) return;

            isActive = true;

            const selectedVideo = getRandomVideo();

            video.pause();
            video.src = selectedVideo;
            video.load();

            home.classList.add("video-active");
            invitation.classList.add("invitation-lit");

            invitationLink.setAttribute("aria-expanded", "true");

            const playPromise = video.play();

            if (playPromise !== undefined) {
                playPromise.catch(error => {
                    console.error(
                        "Video playback failed. Check the video path:",
                        selectedVideo,
                        error
                    );
                });
            }
        }

        // DEACTIVATE EXPERIENCE

        function hideVideo() {
            clearTimeout(hideTimer);

            hideTimer = setTimeout(() => {
                isActive = false;

                home.classList.remove("video-active");
                invitation.classList.remove("invitation-lit");

                invitationLink.setAttribute("aria-expanded", "false");

                // Allow background transition to finish
                // before stopping and unloading the video.

                clearTimeout(cleanupTimer);

                cleanupTimer = setTimeout(() => {
                    if (!isActive) {
                        video.pause();
                        video.removeAttribute("src");
                        video.load();
                    }
                }, 1600);

            }, 180);
        }

        // DESKTOP HOVER

        invitation.addEventListener("pointerenter", event => {
            if (event.pointerType === "mouse") {
                showVideo();
            }
        });

        invitation.addEventListener("pointerleave", event => {
            if (event.pointerType === "mouse") {
                hideVideo();
            }
        });

        // KEYBOARD ACCESSIBILITY

        invitation.addEventListener("focusin", showVideo);

        invitation.addEventListener("focusout", event => {
            if (!invitation.contains(event.relatedTarget)) {
                hideVideo();
            }
        });

        // MOBILE TAP TO TOGGLE

        invitation.addEventListener("click", event => {
            if (!isTouchDevice.matches) return;

            event.preventDefault();

            if (isActive) {
                hideVideo();
            } else {
                showVideo();
            }
        });

        // ESCAPE KEY CLOSES EXPERIENCE

        document.addEventListener("keydown", event => {
            if (event.key === "Escape" && isActive) {
                hideVideo();
            }
        });

        // CLEAN UP IF PAGE IS LEFT

        window.addEventListener("pagehide", () => {
            clearTimeout(hideTimer);
            clearTimeout(cleanupTimer);

            video.pause();
            video.removeAttribute("src");
        });
    }


    /* ==========================================================================
       GLOBAL KINETIC TYPOGRAPHY LINK ANIMATION
       ========================================================================== */

    function createCharacterLayer(text, className, hidden = false) {
        const layer = document.createElement("span");

        layer.className = className;

        if (hidden) {
            layer.setAttribute("aria-hidden", "true");
        }

        const characters = Array.from(text);
        const totalChars = characters.length;

        characters.forEach((character, index) => {
            const char = document.createElement("span");

            char.className = "kinetic-char";
            char.textContent = character;

            char.style.setProperty("--char-index", index);
            char.style.setProperty("--total-chars", totalChars);

            layer.appendChild(char);
        });

        return layer;
    }

    function initializeKineticLinks() {
        const links = document.querySelectorAll(
            "a:not([data-no-kinetic])"
        );

        links.forEach(link => {
            if (link.dataset.kineticInitialized) return;

            link.dataset.kineticInitialized = "true";
            link.classList.add("kinetic-link");

            const walker = document.createTreeWalker(
                link,
                NodeFilter.SHOW_TEXT
            );

            const textNodes = [];

            while (walker.nextNode()) {
                const node = walker.currentNode;

                if (node.textContent.trim().length > 0) {
                    textNodes.push(node);
                }
            }

            textNodes.forEach(node => {
                const text = node.textContent;
                const wrapper = document.createElement("span");

                wrapper.className = "kinetic-fragment";

                const original = createCharacterLayer(
                    text,
                    "kinetic-original"
                );

                const duplicate = createCharacterLayer(
                    text,
                    "kinetic-duplicate",
                    true
                );

                wrapper.appendChild(original);
                wrapper.appendChild(duplicate);

                node.parentNode.replaceChild(wrapper, node);
            });
        });
    }

    initializeKineticLinks();


    /* ==========================================================================
       HOME PAGE FADE-IN
       ========================================================================== */

    const heroText = document.querySelector(".hero-content");

    if (heroText) {
        setTimeout(() => {
            heroText.style.transition =
                "opacity 1.2s ease-out, transform 1.2s ease-out";

            heroText.style.opacity = "1";
            heroText.style.transform = "translateY(0)";
        }, 800);   // waits for the nav and SCROLL DOWN to appear first
    }


    /* ==========================================================================
       MOBILE HAMBURGER TOGGLE
       ========================================================================== */

    const menuToggle = document.querySelector(
        ".mobile-menu-toggle"
    );

    if (menuToggle) {
        menuToggle.addEventListener("click", () => {
            console.log("Hamburger menu button clicked!");
        });
    }
});


/* ==========================================================================
   FLUID SPRING CURSOR GLOW
   GLOW REMAINS VISIBLE BEHIND ALL TEXT
   ========================================================================== */
/* ==========================================================================
   FLUID SPRING CURSOR (the magnifier lens follows this position)
   ========================================================================== */

const cursorGlowEl = document.querySelector(".cursor-glow");

let pointerX = -500;
let pointerY = -500;
let glowX = -500;
let glowY = -500;
let velX = 0;
let velY = 0;
let hasMoved = false;
let animFrameId = null;

// Spring physics

const stiffness = 0.028;
const damping = 0.84;

// THE LENS HIDES WHENEVER ANY PART OF IT WOULD BE OVER A LINK OR A BUTTON
// const LENS_AVOID = "a, button";   // what the lens stays away from. To allow it over the work cards, use "a:not(.work-card), button"
const LENS_AVOID = "a:not(.work-card), button";   // what the lens stays away from: every link and button except the work cards
const LENS_RADIUS = 20;           // half of --lens-size in the CSS (48px / 2). Change both together
const LENS_MARGIN = 2;           // extra px around the lens, so it is already hidden just before it touches
let lensTargets = null;

function updateLensVisibility() {
    if (!cursorGlowEl) return;

    // the links and buttons never change, so they are collected once
    lensTargets = lensTargets || [...document.querySelectorAll(LENS_AVOID)];

    const reach = LENS_RADIUS + LENS_MARGIN;

    const overLink = lensTargets.some(el => {
        const box = el.getBoundingClientRect();

        if (!box.width || !box.height) return false;

        // the point of the link's box that is closest to the lens center
        const nearX = Math.max(box.left, Math.min(glowX, box.right));
        const nearY = Math.max(box.top, Math.min(glowY, box.bottom));

        return (glowX - nearX) ** 2 + (glowY - nearY) ** 2 < reach * reach;
    });

    cursorGlowEl.classList.toggle("is-over-link", overLink);
}

function animateGlow() {
    const forceX = (pointerX - glowX) * stiffness;
    const forceY = (pointerY - glowY) * stiffness;

    velX = (velX + forceX) * damping;
    velY = (velY + forceY) * damping;

    glowX += velX;
    glowY += velY;

    updateLensVisibility();   // before the CSS variables change, so the page layout is still clean

    document.documentElement.style.setProperty(
        "--glow-x",
        `${glowX.toFixed(1)}px`
    );

    document.documentElement.style.setProperty(
        "--glow-y",
        `${glowY.toFixed(1)}px`
    );

    const distance = Math.hypot(
        pointerX - glowX,
        pointerY - glowY
    );

    const speed = Math.hypot(velX, velY);

    if (distance > 0.2 || speed > 0.1) {
        animFrameId = requestAnimationFrame(animateGlow);
    } else {
        animFrameId = null;
    }
}

function startGlowLoop() {
    if (!animFrameId) {
        animFrameId = requestAnimationFrame(animateGlow);
    }
}

window.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse") return;

    pointerX = event.clientX;
    pointerY = event.clientY;

    if (!hasMoved) {
        glowX = pointerX;
        glowY = pointerY;
        hasMoved = true;
    }

    startGlowLoop();
});

window.addEventListener("scroll", startGlowLoop, {
    passive: true
});

document.addEventListener("pointerleave", () => {
    pointerX = -500;
    pointerY = -500;
    hasMoved = false;

    startGlowLoop();
});


/* ==========================================================================
   CONTACT WORDMARK — FITS "CONNECT" EDGE TO EDGE BETWEEN THE PAGE PADDING
   ========================================================================== */

function fitContactWordmark() {
    const wordmark = document.querySelector(".contact-wordmark");

    if (!wordmark) return;

        // on phones the CSS sets the size and position (the canvas measuring is unreliable there)
    if (window.matchMedia("(max-width: 760px)").matches) {
        wordmark.style.fontSize = "";
        wordmark.style.transform = "";
        return;
    }

    const ctx = document.createElement("canvas").getContext("2d");

    const section = wordmark.closest(".contact-section");
    const padding = parseFloat(getComputedStyle(section).paddingLeft);
    const targetWidth = section.clientWidth - padding * 2;

    const style = getComputedStyle(wordmark);
    const testSize = 200;
    const text = wordmark.textContent.trim();
    const spacingEm =
        parseFloat(style.letterSpacing) / parseFloat(style.fontSize);

    ctx.font = `${style.fontWeight} ${testSize}px ${style.fontFamily}`;

    // Measures the visible ink of the letters, not the text box.
    // The letter spacing is added by hand, because some phones' canvas ignores it.
    const metrics = ctx.measureText(text);
    const gaps = Array.from(text).length - 1;
    const inkWidth =
        metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight +
        spacingEm * testSize * gaps;
    const scale = targetWidth / inkWidth;

    wordmark.style.fontSize = `${testSize * scale}px`;
    wordmark.style.transform =
        `translateX(${metrics.actualBoundingBoxLeft * scale}px)`;
}


/* ==========================================================================
   WORK SECTION: HORIZONTAL SCROLL
   - the first card starts where the hero's "designer" text starts (desktop)
   - the cards slide sideways as you scroll down
   - the last card stops at the right edge (same padding as the nav)
   ========================================================================== */
(() => {

    const section = document.querySelector(".experience-section");
    const sticky = document.querySelector(".experience-sticky");
    const track = document.querySelector(".experience-track");
    const home = document.querySelector(".home-section");
    const heroHeading = document.querySelector(".main-heading");
    const workSection = document.querySelector(".work-section");
    const workGrid = document.querySelector(".work-grid");

    if (!section || !sticky || !track || !home || !workSection || !workGrid) return;

    const desktop = window.matchMedia("(min-width: 761px)");

    const LEAD = 80;           // desktop: px. A piece of text is completely invisible once the first card is this close to its right end (bigger = more empty space in front of the card)
    const LEAD_MOBILE = 40;    // mobile: same idea, smaller because the screen is narrower
    const TITLE_TOP_OFFSET = 0;   // px: fine-tune the alignment. Positive moves the project images down, negative moves them up
    const HOLD = 50;           // px of extra scrolling after the works finish sliding: the last cards stay in place for this long before the page moves down to About (0 = no pause)
    const SLOW = 1.2;          // how much you scroll for every 1px the works slide. 1 = exactly as before, 1.2 = a little slower, 1.5 = much slower

    // Wrap every word (or every letter) in a span, so each one can fade on its own.
    // Spaces stay as normal text between the spans, so this doesn't change how the text looks or wraps.
    function splitText(el, byLetter) {

        if (!el) return;

        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const nodes = [];

        while (walker.nextNode()) nodes.push(walker.currentNode);

        nodes.forEach(node => {

            if (!node.textContent.trim()) return;

            const fragment = document.createDocumentFragment();

            // letters: split into single characters. words: split into words and spaces.
            const parts = byLetter
                ? Array.from(node.textContent)
                : node.textContent.split(/(\s+)/);

            parts.forEach(part => {

                if (!part) return;

                if (/^\s+$/.test(part)) {
                    fragment.appendChild(document.createTextNode(part));
                    return;
                }

                const span = document.createElement("span");

                span.className = "fade-word";
                span.textContent = part;

                fragment.appendChild(span);

            });

            node.parentNode.replaceChild(fragment, node);

        });

    }

    splitText(home.querySelector(".main-heading"), true);           // the big title fades letter by letter
    splitText(home.querySelector(".hero-description"), false);      // the description fades word by word
    splitText(home.querySelector(".hero-location span"), true);     // the coordinates fade letter by letter

    // Where the top of the title's letters is, measured from the top of the scrolling area.
    // This is the real top of the tallest letters in the first line (like the "l" and "d"),
    // not the top of the invisible text box around them.
    function getTitleInkTop() {

        const stickyTop = sticky.getBoundingClientRect().top;

        // The title block slides up 15px and is slightly enlarged by the entrance animation.
        // Undo both, so the result is the same at any moment.
        const content = home.querySelector(".hero-content");
        const contentStyle = content ? getComputedStyle(content) : null;
        const slide = content ? new DOMMatrixReadOnly(contentStyle.transform).m42 : 0;
        const scale = content ? parseFloat(contentStyle.scale) || 1 : 1;
        const box = content ? content.getBoundingClientRect() : null;
        const mid = box ? box.top + box.height / 2 : 0;
        const flat = y => content ? mid + (y - mid) / scale - scale * slide : y;

        const letters = [...heroHeading.querySelectorAll(".fade-word")];

        if (!letters.length) return flat(heroHeading.getBoundingClientRect().top) - stickyTop;

        // The letters of the first line (they all sit at the same height)
        const firstTop = letters[0].getBoundingClientRect().top;

        const firstLine = letters
            .filter(el => Math.abs(el.getBoundingClientRect().top - firstTop) < 2)
            .map(el => el.textContent)
            .join("");

        // How far the tallest letter reaches above the top of the letter box
        const style = getComputedStyle(heroHeading);
        const ctx = document.createElement("canvas").getContext("2d");

        ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;

        const metrics = ctx.measureText(firstLine.toLowerCase());

        const emptySpace = metrics.fontBoundingBoxAscent !== undefined
            ? metrics.fontBoundingBoxAscent - metrics.actualBoundingBoxAscent
            : 0;

        return flat(firstTop) + emptySpace - stickyTop;

    }

    // Everything that fades, as a list of pieces. Each piece has the element(s) that get the opacity,
    // the element used to measure where it ends on the right, and (optionally) a link that can't be clicked once it's invisible.
    // This runs again every time the page is measured, because the hover animation script
    // creates the letters of the location link after this script first runs.
    function collectPieces() {

        const pieces = [];

        // every letter and word of the title, the description and the coordinates
        home.querySelectorAll(".fade-word").forEach(el => {
            pieces.push({ els: [el], measure: el });
        });

        // the location link: every letter, together with its twin in the hover animation
        const locationLink = home.querySelector(".hero-location a");

        if (locationLink) {

            locationLink.querySelectorAll(".kinetic-fragment").forEach(fragment => {

                const originals = fragment.querySelectorAll(".kinetic-original .kinetic-char");
                const twins = fragment.querySelectorAll(".kinetic-duplicate .kinetic-char");

                originals.forEach((el, i) => {
                    pieces.push({
                        els: twins[i] ? [el, twins[i]] : [el],
                        measure: el,
                        gate: i === 0 ? locationLink : null   // the first letter is the last to fade, so it decides when the link stops being clickable
                    });
                });

            });

        }

        // the button fades as a single piece
        const button = home.querySelector(".email-button");

        if (button) {
            button.style.transition = "none";   // it had a slow opacity transition, and the fade is driven by the scroll
            pieces.push({ els: [button], measure: button, gate: button });
        }

        return pieces;

    }

    let units = [];       // each fading piece and how far the cards slide before it is invisible
    let travel = 0;       // how far the work cards slide sideways
    let workLanding = 0;  // how far the cards have slid when the first card reaches the left edge (where the "Work" nav link lands)

    const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

    function update() {

        // The pinned screen must never be scrolled sideways by the browser (anchor links, focus, Safari).
        // If it ever is, put it back.
        if (sticky.scrollLeft || sticky.scrollTop) sticky.scrollTo(0, 0);

        // How far the page has scrolled into this section (not limited, so it keeps counting after the works are done)
        const rawScroll = -section.getBoundingClientRect().top;

        // How far the cards have slid. You scroll SLOW px for every 1px of sliding.
        // Only the work cards slide. The home content stays where it is (desktop and mobile).
        const scrolled = clamp(rawScroll / SLOW, 0, travel);

        workGrid.style.transform = `translate3d(${-scrolled}px, 0, 0)`;

        // The work cards are at full brightness only while you're scrolling through the works.
        // Before you start, and once you've scrolled past them (after the pause), they rest at the dimmed opacity.
        workSection.classList.toggle("is-scrolled", rawScroll > 2 && rawScroll < travel * SLOW + HOLD);

        // Every piece starts fading as soon as you scroll. Pieces on the right have less distance to go,
        // so they fade first, and pieces on the left stay visible longer.
        units.forEach(unit => {

            const alpha = clamp(1 - scrolled / unit.distance, 0, 1);
            const opacity = alpha.toFixed(3);

            unit.els.forEach(el => { el.style.opacity = opacity; });

            if (unit.gate) unit.gate.style.pointerEvents = alpha < 0.05 ? "none" : "";

        });

    }

    function measure() {

        // Start from the real position: nothing scrolled sideways, no slide applied.
        sticky.scrollTo(0, 0);
        workSection.style.height = "";
        track.style.transform = "";
        workGrid.style.transform = "";

        // Align the top of the project images with the top of the title's letters.

        if (heroHeading) {

            workGrid.style.setProperty("--work-top", `${getTitleInkTop() + TITLE_TOP_OFFSET}px`);

        }

        // How far the cards slide: the last card must end exactly one page padding from the right edge.
        // So measure where the last card really ends (without any slide), add the padding on the right,
        // and subtract the width of the visible page (clientWidth, which doesn't count the scrollbar).
        // The work section itself never slides, only the cards inside it, so its left edge is the starting point.

        const lastCard = workGrid.querySelector(".work-card:last-child");
        const rightPadding = parseFloat(getComputedStyle(workGrid).paddingRight) || 0;
        const pageWidth = document.documentElement.clientWidth;

        const lastRight = lastCard
            ? workSection.getBoundingClientRect().left + lastCard.offsetLeft + lastCard.offsetWidth
            : track.offsetWidth - rightPadding;

        travel = Math.max(0, lastRight + rightPadding - pageWidth);

        // The section is as long as the scrolling for the slide (travel x SLOW) plus the pause (HOLD). The screen stays pinned for that whole length.
        section.style.height = `calc(100svh + ${travel * SLOW + HOLD}px)`;

        // Where every piece of the home content ends on the right.

        const pieces = collectPieces();
        const rights = pieces.map(piece => piece.measure.getBoundingClientRect().right);
        const homeRight = Math.max(...rights);

        // The gap between the right end of the home content and the first card.

        const firstCard = workGrid.querySelector(".work-card");

        const cardLeftRest = firstCard
            ? workSection.getBoundingClientRect().left + firstCard.offsetLeft
            : homeRight + 1;

        const gap = Math.max(1, cardLeftRest - homeRight);

        // The "Work" nav link lands where the first card has slid to the left edge of the page.
        workLanding = clamp(cardLeftRest - (parseFloat(getComputedStyle(home).paddingLeft) || 0), 0, travel);

        // How far the cards slide before each piece is completely invisible: the piece at the far right
        // takes the whole gap, and every piece further left takes proportionally longer
        // (minus the lead, so it's already gone when the card gets close to it).

        const lead = desktop.matches ? LEAD : LEAD_MOBILE;

        units = pieces.map((piece, i) => ({
            ...piece,
            distance: Math.max(gap + (homeRight - rights[i]) - lead, gap)
        }));

        update();

    }

    // Measuring several times in a row (resize, fonts, images, scrollbar) is combined into one measurement per frame.
    let measureQueued = false;

    function queueMeasure() {

        if (measureQueued) return;

        measureQueued = true;

        requestAnimationFrame(() => {
            measureQueued = false;
            measure();
        });

    }

    // NAV LINKS: SCROLL SMOOTHLY TO THE SECTION INSTEAD OF JUMPING.
    // The browser's own jump doesn't know that the works slide sideways, so the script works out where to scroll.
    document.addEventListener("click", event => {

        const link = event.target.closest('a[href^="#"]');

        if (!link) return;

        const hash = link.getAttribute("href");

        if (hash === "#") return;   // the project cards use "#" as a placeholder

        let top;

        if (hash === "#home") {

            top = 0;

        } else if (hash === "#work") {

            top = section.getBoundingClientRect().top + window.scrollY + workLanding * SLOW;

        } else {

            const target = document.querySelector(hash);

            if (!target) return;

            top = target.getBoundingClientRect().top + window.scrollY;

        }

        event.preventDefault();

        window.scrollTo({ top, behavior: "smooth" });

    });

    window.addEventListener("scroll", update, {
        passive: true
    });

    window.addEventListener("resize", queueMeasure);

    window.addEventListener("load", queueMeasure);

    document.fonts.ready.then(queueMeasure);

    // Measure again whenever the page or the row of cards changes size (Safari window resizes, the scrollbar appearing, images loading)
    if ("ResizeObserver" in window) {

        const observer = new ResizeObserver(queueMeasure);

        observer.observe(document.documentElement);
        observer.observe(track);

    }

    measure();

})();

/* ==========================================================================
   ABOUT: THE STATEMENT BRIGHTENS WORD BY WORD AS YOU SCROLL
   ========================================================================== */

(() => {

    const statement = document.querySelector(".about-statement");

    if (!statement) return;

    const DIM = 0.22;   // how dim the words are before they light up (0 = invisible, 1 = fully lit)

    const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

    // wrap every word in a span
    const words = statement.textContent.trim().split(/\s+/);

    statement.textContent = "";

    const spans = words.map(word => {

        const span = document.createElement("span");

        span.textContent = word;
        statement.append(span, " ");

        return span;

    });

    function update() {

        const top = statement.getBoundingClientRect().top;
        const height = window.innerHeight;

        // 0 when the statement enters at the bottom of the screen, 1 once it has reached the upper middle
        const progress = clamp((height * 0.85 - top) / (height * 0.61), 0, 1);

        spans.forEach((span, i) => {

            // each word lights up one after another
            const lit = clamp(progress * spans.length - i, 0, 1);

            span.style.opacity = (DIM + (1 - DIM) * lit).toFixed(3);

        });

    }

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("load", update);

    update();

})();


/* ==========================================================================
   ABOUT: THE PROFESSIONAL / BACKGROUND TABS
   ========================================================================== */

const aboutTabs = document.querySelectorAll(".about-tab");
const aboutPanels = document.querySelectorAll(".about-panel, .about-photos");   // the descriptions and the stacks of pictures

aboutTabs.forEach(tab => {

    tab.addEventListener("click", () => {

        aboutTabs.forEach(other => {
            other.classList.toggle("is-active", other === tab);
            other.setAttribute("aria-selected", other === tab);
        });

        aboutPanels.forEach(panel => {
            panel.classList.toggle("is-active", panel.dataset.panel === tab.dataset.tab);
        });

    });

});


/* ==========================================================================
   ABOUT: THE PICTURE STACKS. CLICK THE TOP PICTURE TO SEE THE NEXT ONE
   ========================================================================== */

document.querySelectorAll(".about-photos").forEach(stack => {

    let order = [...stack.querySelectorAll("img")];   // order[0] is the top picture
    let busy = false;

    const place = () => order.forEach((img, i) => { img.dataset.pos = i; });

    place();

    stack.addEventListener("click", event => {

        // only the top picture reacts, and not during the nudge
        if (busy || event.target !== order[0]) return;

        busy = true;

        order[0].classList.add("is-leaving");   // a small nudge

        setTimeout(() => {

            // The pictures change places. Each one only moves to the next spot in the stack, a few pixels away.
            order[0].classList.remove("is-leaving");

            order.push(order.shift());
            place();

            busy = false;

        }, 140);

    });

});


/* ==========================================================================
   CURSOR: A ROUND MAGNIFYING LENS
   The lens holds a second copy of the page (an iframe), enlarged, that follows
   the main page's scroll. The glow spring above moves it.
   ========================================================================== */

(() => {

    const isLens = new URLSearchParams(location.search).has("lens");

    // INSIDE THE LENS: this copy of the page just follows the main page's scroll
    if (isLens) {

        document.documentElement.classList.add("is-lens");

        window.addEventListener("message", event => {
            if (event.data && typeof event.data.lensScroll === "number") {
                window.scrollTo(0, event.data.lensScroll);
            }
        });

        return;
    }

    // ON TOUCH SCREENS THERE IS NO MOUSE, SO NO LENS
    if (!window.matchMedia("(hover: hover)").matches) return;

    const cursor = document.querySelector(".cursor-glow");

    if (!cursor) return;

    const lens = document.createElement("div");
    lens.className = "cursor-lens";

    const frame = document.createElement("iframe");
    frame.className = "cursor-lens-frame";
    frame.src = location.href.split("#")[0].split("?")[0] + "?lens";   // the same page, flagged as the lens copy
    frame.tabIndex = -1;
    frame.setAttribute("aria-hidden", "true");
    frame.setAttribute("scrolling", "no");

    lens.appendChild(frame);
    cursor.appendChild(lens);

    // the copy has the same size as the visible page, so everything lines up
    function size() {
        frame.style.width = `${document.documentElement.clientWidth}px`;
        frame.style.height = `${window.innerHeight}px`;
    }

    function sync() {
        if (frame.contentWindow) frame.contentWindow.postMessage({ lensScroll: window.scrollY }, "*");
    }

    size();

    frame.addEventListener("load", sync);
    window.addEventListener("scroll", sync, { passive: true });

    window.addEventListener("resize", () => {
        size();
        sync();
    });

})();


/* ==========================================================================
   CONTACT: LIVE CLOCK
   ========================================================================== */

(() => {

    const clock = document.querySelector(".contact-clock");

    if (!clock) return;

    // the zone and the label in brackets come from the data attributes in the HTML
    const zone = clock.dataset.timezone;
    const timeFormat = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: zone });
    const dateFormat = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: zone });

    const tick = () => {
        const now = new Date();
        clock.querySelector(".contact-clock-time").textContent = `${timeFormat.format(now)} [${clock.dataset.label}]`;
        clock.querySelector(".contact-clock-date").textContent = dateFormat.format(now);
    };

    tick();
    setInterval(tick, 20000);   // updates every 20 seconds

})();


/* ==========================================================================
   MOBILE MENU: THE = TURNS INTO AN X, THE BACKGROUND DROPS DOWN, THE LINKS FADE IN
   ========================================================================== */

(() => {

    const header = document.querySelector(".site-navbar");
    const toggle = document.querySelector(".mobile-menu-toggle");
    const equals = toggle && toggle.querySelector(".menu-equals");

    if (!header || !toggle || !equals) return;

    // the "=" character becomes two lines, which can rotate into an X
    const icon = document.createElement("span");

    icon.className = "menu-icon";
    icon.innerHTML = '<span class="menu-bar"></span><span class="menu-bar"></span>';

    equals.replaceWith(icon);

    // the full-screen background that drops down
    const overlay = document.createElement("div");

    overlay.className = "menu-overlay";
    header.prepend(overlay);

    toggle.setAttribute("aria-expanded", "false");

    function setOpen(open) {
        header.classList.toggle("menu-open", open);
        toggle.setAttribute("aria-expanded", String(open));
    }

    toggle.addEventListener("click", () => setOpen(!header.classList.contains("menu-open")));

    // choosing a link, or tapping the name, closes the menu
    header.addEventListener("click", event => {
        if (event.target.closest("a")) setOpen(false);
    });

    window.addEventListener("keydown", event => {
        if (event.key === "Escape") setOpen(false);
    });

    // if the window grows to desktop size, the menu closes
    window.matchMedia("(max-width: 760px)").addEventListener("change", () => setOpen(false));

    // the page behind can't be scrolled while the menu is open
    header.addEventListener("touchmove", event => {
        if (header.classList.contains("menu-open")) event.preventDefault();
    }, { passive: false });

})();


/* turns transitions off while the window is being resized, so nothing fades at the 760px switch */
(function () {
    let resizeTimer;
    window.addEventListener('resize', () => {
        document.documentElement.classList.add('is-resizing');
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            document.documentElement.classList.remove('is-resizing');
        }, 150);
    });
})();



/* NAV PROGRESS (desktop only): fills each nav link with blue as you scroll through its section */
(function () {
    const desktop = window.matchMedia('(min-width: 761px)');

    const items = [...document.querySelectorAll('.nav-links a')].map(link => {
        const target = document.querySelector(link.getAttribute('href'));
        if (!target) return null;

        // Work lives inside the pinned sideways-scroll section, so it uses that whole section
        const pinned = target.closest('.experience-section');
        return { link, section: pinned || target, isPinned: !!pinned, value: -1 };
    }).filter(Boolean);

    let ticking = false;

    function update() {
        ticking = false;

        items.forEach(item => {
            let p = 0;

            if (desktop.matches) {
                const vh = window.innerHeight;
                const top = item.section.getBoundingClientRect().top + window.scrollY;
                const height = item.section.offsetHeight;

                p = item.isPinned
                    ? (window.scrollY - top) / Math.max(height - vh, 1)   // Work: how far the sideways scroll has gone
                    : (window.scrollY + vh - top) / height;               // About and Contact: how much of the section has come through
                p = Math.min(1, Math.max(0, p));
            }

            p = Math.round(p * 1000) / 1000;
            if (p !== item.value) {
                item.value = p;
                item.link.style.setProperty('--p', p);
            }
        });
    }

    function request() {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(update);
        }
    }

    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    desktop.addEventListener('change', request);
    update();
})();


/* CONTACT: THE CONNECT WORDMARK FADES UP WHEN THE SECTION COMES INTO VIEW */
(function () {
    const wordmark = document.querySelector('.contact-wordmark');
    const section = document.querySelector('.contact-section');

    if (!wordmark || !section) return;
    if (document.documentElement.classList.contains('is-lens')) return;   // the magnifier's copy of the page skips it
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    wordmark.classList.add('is-hidden');

    const observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;

        wordmark.classList.remove('is-hidden');
        wordmark.classList.add('is-in');
        observer.disconnect();   // it only plays once
    }, { threshold: 0.3 });   // 0.3 = it starts when 30% of the Contact section is on screen. Lower it to start earlier

    observer.observe(section);
})();




/* CASE STUDY: highlights the current section in the index while you scroll */
;(() => {
    const links = [...document.querySelectorAll('.case-index-links a')];
    if (!links.length) return;
    const sections = links.map((l) => document.querySelector(l.hash)).filter(Boolean);
    if (!sections.length) return;
    const update = () => {
        const line = window.innerHeight * 0.35;
        let current = sections[0];
        sections.forEach((s) => { if (s.getBoundingClientRect().top <= line) current = s; });
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = sections[sections.length - 1];
        links.forEach((l) => l.classList.toggle('is-active', l.hash === '#' + current.id));
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
})();

;/* CASE STUDY: balance the lines of the titles and the intro (for Safari) */
(function () {
    const items = document.querySelectorAll('.case-context-title, .case-context-intro, .case-section-title, .case-box-title');
    if (!items.length) return;

    function balance(el) {
        const role = el.querySelectorAll('.case-context-role');
        role.forEach(r => (r.style.display = 'none'));   // measure only the text, not the "Owned the..." line
        el.style.maxWidth = '';

        const full = el.getBoundingClientRect().width;
        const height = el.getBoundingClientRect().height;
        let low = 0;
        let high = full;

        while (high - low > 1) {
            const mid = (low + high) / 2;
            el.style.maxWidth = mid + 'px';
            if (el.getBoundingClientRect().height > height + 1) low = mid;
            else high = mid;
        }

        el.style.maxWidth = Math.ceil(high) + 'px';
        role.forEach(r => (r.style.display = ''));
    }

    function run() {
        if (window.matchMedia('(max-width: 760px)').matches) {
            items.forEach(el => (el.style.maxWidth = ''));   // phones: leave it to the CSS
            return;
        }
        items.forEach(balance);
    }

    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(run);
    window.addEventListener('resize', run);
})();