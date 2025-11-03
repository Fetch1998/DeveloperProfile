/**
 * Portfolio Website JavaScript
 * 
 * This script manages interactive functionality and accessibility features
 * for the portfolio website. It includes:
 * 
 * Features:
 * - Responsive navigation with hamburger menu
 * - Keyboard accessibility enhancements
 * - ARIA role management
 * - Interactive element handling
 * 
 * Accessibility:
 * - Keyboard navigation for interactive elements
 * - ARIA state management for dynamic content
 * - Focus management for modal dialogs (planned)
 * - Screen reader compatibility
 * 
 * Browser Support:
 * - Modern browsers (Chrome, Firefox, Safari, Edge)
 * - Progressively enhanced for older browsers
 * - Relies on ES6+ features
 * 
 * @version 1.0.0
 * @lastUpdated 2025-11-01
 */

// Configuration object for centralized selectors and settings
const CONFIG = {
    selectors: {
        header: 'header',
        nav: 'nav',
        main: 'main',
        footer: 'footer',
        menuToggle: '#menu-toggle',
        themeToggle: '#theme-toggle',
        primaryNav: '#primary-nav',
        focusable: 'a, button, input, textarea'
    },
    classes: {
        show: 'show'
    },
    theme: {
        key: 'portfolio-theme',
        values: {
            light: 'light',
            dark: 'dark'
        }
    }
};

/**
 * Initialize all functionality when DOM is ready
 */
/**
 * Initialize theme based on user preference or system setting
 *
 * Behavior:
 *  - If `localStorage` contains a saved theme under `CONFIG.theme.key`, apply it.
 *  - Otherwise apply the system preference via `prefers-color-scheme`.
 *  - The chosen theme is applied via `document.documentElement.dataset.theme`.
 *
 * Notes for maintainers:
 *  - `data-theme="dark"` is used by the CSS to switch variables.
 *  - This function is deliberately simple (no DOM queries) so it can run early.
 */
function initializeTheme() {
    const savedTheme = localStorage.getItem(CONFIG.theme.key);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme) {
        document.documentElement.dataset.theme = savedTheme;
    } else if (prefersDark) {
        document.documentElement.dataset.theme = CONFIG.theme.values.dark;
    } else {
        // Explicitly set a default theme so the state is predictable
        document.documentElement.dataset.theme = CONFIG.theme.values.light;
    }
}

/**
 * Keep a CSS variable in sync with the header's computed height so layouts
 * that rely on --header-height (scroll offsets, main padding) behave correctly
 * across breakpoints and when the header size changes.
 *
 * This sets `--header-height` on the root element and updates it on resize,
 * orientationchange, load, and via ResizeObserver when available.
 *
 * @param {Object} elements - cached elements (expects elements.header)
 */
// Header height updater removed per user request. CSS fallback (--header-height in :root)
// will be used for layout spacing and scroll offsets.

/**
 * Toggle between light and dark themes
 */
function toggleTheme() {
    const currentTheme = document.documentElement.dataset.theme;
    const newTheme = currentTheme === CONFIG.theme.values.dark 
        ? CONFIG.theme.values.light 
        : CONFIG.theme.values.dark;
    
    document.documentElement.dataset.theme = newTheme;
    localStorage.setItem(CONFIG.theme.key, newTheme);
}

/**
 * Minimal header height updater
 * - Sets --header-height on :root on load and keeps it updated on resize (debounced)
 * - Simpler than the previous ResizeObserver version; suitable for most layouts
 * @param {Object} elements - optional cached elements (expects elements.header)
 */
function initializeHeaderHeight(elements) {
    const header = (elements && elements.header) || document.querySelector('header');
    if (!header) return;

    const root = document.documentElement;

    function update() {
        const h = header.offsetHeight || 0;
        root.style.setProperty('--header-height', h + 'px');
    }

    // Debounced resize handler
    let tid = null;
    window.addEventListener('resize', () => {
        clearTimeout(tid);
        tid = setTimeout(update, 120);
    });

    // Also update on load
    window.addEventListener('load', update);

    // Initial set
    update();
}

/* Contrast utilities: computes contrast ratio between two CSS colors and adjusts
 * root variables when they don't meet WCAG AA thresholds for normal text.
 * - Ensures --text vs --bg >= 4.5:1
 * - Ensures --text-muted vs --bg >= 3:1 (large/secondary text fallback)
 */
function runContrastChecks() {
    const root = document.documentElement;
    const style = getComputedStyle(root);
    const bgRaw = style.getPropertyValue('--bg').trim();
    const textRaw = style.getPropertyValue('--text').trim();
    const mutedRaw = style.getPropertyValue('--text-muted').trim();

    function parseHslOrRgb(raw) {
        if (!raw) return null;
        // Normalize spaces and commas
        const r = raw.replace(/\s*,\s*/g, ' ').replace(/\s+/g, ' ').trim();

        // hsl(...) format
        const hsl = r.match(/hsl\(?\s*([\d.]+)\s*[ ,]?[\d.]+%[ ,]?[\d.]+%\)?/i);
        if (hsl) {
            // Extract numbers with a more tolerant regex
            const parts = r.replace(/hsl\(|\)|%/gi, '').split(/[ ,]+/).map(s => s.trim()).filter(Boolean);
            const h = parseFloat(parts[0]);
            const s = parseFloat(parts[1]) / 100;
            const l = parseFloat(parts[2]) / 100;
            return hslToRgb(h, s, l);
        }

        // rgb(...) or rgba(...)
        const rgb = r.match(/rgba?\(([^)]+)\)/i);
        if (rgb) {
            const parts = rgb[1].split(',').map(p => p.trim());
            return {
                r: parseFloat(parts[0]),
                g: parseFloat(parts[1]),
                b: parseFloat(parts[2])
            };
        }

        // hex color
        const hex = r.match(/#([0-9a-f]{3,8})/i);
        if (hex) return hexToRgb(hex[0]);

        return null;
    }

    function hexToRgb(hex) {
        let h = hex.replace('#','');
        if (h.length === 3) h = h.split('').map(c => c + c).join('');
        const bigint = parseInt(h, 16);
        return { r: (bigint >> 16) & 255, g: (bigint >> 8) & 255, b: bigint & 255 };
    }

    function hslToRgb(h, s, l) {
        // h in [0,360], s,l in [0,1]
        const c = (1 - Math.abs(2 * l - 1)) * s;
        const hh = h / 60;
        const x = c * (1 - Math.abs((hh % 2) - 1));
        let r1=0,g1=0,b1=0;
        if (hh >= 0 && hh < 1){ r1=c; g1=x; b1=0; }
        else if (hh >=1 && hh <2){ r1=x; g1=c; b1=0; }
        else if (hh >=2 && hh <3){ r1=0; g1=c; b1=x; }
        else if (hh >=3 && hh <4){ r1=0; g1=x; b1=c; }
        else if (hh >=4 && hh <5){ r1=x; g1=0; b1=c; }
        else { r1=c; g1=0; b1=x; }
        const m = l - c/2;
        return { r: Math.round((r1 + m) * 255), g: Math.round((g1 + m) * 255), b: Math.round((b1 + m) * 255) };
    }

    function srgbToLinear(v) {
        v = v / 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    }

    function luminance(rgb) {
        const r = srgbToLinear(rgb.r);
        const g = srgbToLinear(rgb.g);
        const b = srgbToLinear(rgb.b);
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }

    function contrast(rgbA, rgbB) {
        const L1 = luminance(rgbA);
        const L2 = luminance(rgbB);
        const light = Math.max(L1, L2);
        const dark = Math.min(L1, L2);
        return (light + 0.05) / (dark + 0.05);
    }

    const bg = parseHslOrRgb(bgRaw) || {r:255,g:255,b:255};
    const text = parseHslOrRgb(textRaw) || {r:0,g:0,b:0};
    const muted = parseHslOrRgb(mutedRaw) || {r:120,g:120,b:120};

    const textContrast = contrast(bg, text);
    const mutedContrast = contrast(bg, muted);

    console.info('Contrast check — bg/text:', textContrast.toFixed(2), ' bg/muted:', mutedContrast.toFixed(2));

    const MIN_TEXT = 4.5; // normal text
    const MIN_MUTED = 3.0; // secondary/large text

    let changed = false;

    if (textContrast < MIN_TEXT) {
        // prefer pure white on dark backgrounds
        root.style.setProperty('--text', '#ffffff');
        console.info('Adjusted --text to #ffffff for better contrast');
        changed = true;
    }

    if (mutedContrast < MIN_MUTED) {
        // lighten muted to a readable cool-gray on dark bg
        root.style.setProperty('--text-muted', 'hsl(220 12% 64%)');
        console.info('Adjusted --text-muted to hsl(220 12% 64%) for better contrast');
        changed = true;
    }

    if (!changed) console.info('Contrast thresholds met — no changes applied');
}

document.addEventListener('DOMContentLoaded', function () {
    // Initialize theme before any DOM manipulation
    initializeTheme();
    
    // Cache DOM elements
    const elements = {
        header: document.querySelector(CONFIG.selectors.header),
        nav: document.querySelector(CONFIG.selectors.nav),
        main: document.querySelector(CONFIG.selectors.main),
        footer: document.querySelector(CONFIG.selectors.footer),
        menuToggle: document.querySelector(CONFIG.selectors.menuToggle),
        themeToggle: document.querySelector(CONFIG.selectors.themeToggle),
        primaryNav: document.querySelector(CONFIG.selectors.primaryNav)
    };

    // Initialize features
    initializeARIARoles(elements);
    initializeHamburgerMenu(elements);
    initializeKeyboardAccessibility();
    initializeLightbox(elements);
    initializeContactForm(elements);
    // Minimal header height updater: sets --header-height on load and on resize (debounced)
    initializeHeaderHeight(elements);
    
    // Initialize theme toggle and set ARIA state
    if (elements.themeToggle) {
        // Reflect current theme in the toggle button for assistive tech
        const isDark = document.documentElement.dataset.theme === CONFIG.theme.values.dark;
        elements.themeToggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');

        elements.themeToggle.addEventListener('click', function () {
            toggleTheme();
            const nowDark = document.documentElement.dataset.theme === CONFIG.theme.values.dark;
            this.setAttribute('aria-pressed', nowDark ? 'true' : 'false');
        });
    }
    
    // Listen for system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem(CONFIG.theme.key)) {
            document.documentElement.dataset.theme = e.matches ? CONFIG.theme.values.dark : CONFIG.theme.values.light;
        }
    });

    // Run contrast checks and apply fallbacks if necessary
    runContrastChecks();

    // Smooth internal link handling: compute exact offset, smooth-scroll, focus immediately without visual delay,
    // and add a temporary focus indicator for accessibility.
    // Helper: robustly compute header height (tries element offsetHeight first, then parses CSS var)
    function getHeaderHeight(elementsRef) {
        const hdr = elementsRef && elementsRef.header ? elementsRef.header : document.querySelector('header');
        if (hdr && hdr.offsetHeight) return hdr.offsetHeight;

        const raw = getComputedStyle(document.documentElement).getPropertyValue('--header-height') || '';
        const val = raw.trim();
        if (!val) return 0;
        // px
        if (val.endsWith('px')) return parseFloat(val);
        // rem -> convert using root font-size
        if (val.endsWith('rem')) {
            const rootFont = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
            return parseFloat(val) * rootFont;
        }
        // vh -> percentage of viewport height
        if (val.endsWith('vh')) return (parseFloat(val) / 100) * window.innerHeight;
        // bare number or other units: try parseFloat fallback
        return parseFloat(val) || 0;
    }

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (!href || href === '#') return;
            const id = href.slice(1);
            const target = document.getElementById(id);
            if (!target) return;

            e.preventDefault();

            // If the mobile navigation is open, close it so the anchor target is visible
            if (elements.primaryNav && elements.primaryNav.classList.contains(CONFIG.classes.show)) {
                elements.primaryNav.classList.remove(CONFIG.classes.show);
                if (elements.menuToggle) elements.menuToggle.setAttribute('aria-expanded', 'false');
            }

            // Compute scroll position so the target sits below the fixed header
            const headerHeight = getHeaderHeight(elements) || 0;
            const targetRect = target.getBoundingClientRect();
            const targetY = window.pageYOffset + targetRect.top - headerHeight - 8; // small gap

            // Programmatic smooth scroll (works as a fallback if CSS scroll-behavior unsupported)
            if ('scrollBehavior' in document.documentElement.style) {
                // If CSS supports smooth behavior, still use programmatic scroll for precise offset
                window.scrollTo({ top: targetY, behavior: 'smooth' });
            } else {
                // Fallback for very old browsers: instant scroll
                window.scrollTo(0, targetY);
            }

            // Focus immediately without triggering additional scroll
            try {
                target.focus({ preventScroll: true });
            } catch (err) {
                target.setAttribute('tabindex', '-1');
                target.focus();
            }

            // Add temporary visual focus indicator and remove after a short timeout
            target.classList.add('jump-focus');
            window.setTimeout(() => {
                target.classList.remove('jump-focus');
            }, 1200);
        });
    });
});

/**
 * Set ARIA roles for semantic elements
 * @param {Object} elements - DOM elements
 */
function initializeARIARoles(elements) {
    const roles = {
        header: 'banner',
        nav: 'navigation',
        main: 'main',
        footer: 'contentinfo'
    };

    Object.entries(roles).forEach(([element, role]) => {
        if (elements[element]) {
            elements[element].setAttribute('role', role);
        }
    });
}

/**
 * Initialize hamburger menu functionality
 * @param {Object} elements - DOM elements
 */
function initializeHamburgerMenu({ header, menuToggle, primaryNav }) {
    if (!menuToggle || !primaryNav) return;

    menuToggle.addEventListener('click', () => {
        const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
        menuToggle.setAttribute('aria-expanded', !isExpanded);
        primaryNav.classList.toggle(CONFIG.classes.show);
    });

    // Close menu when clicking outside
    document.addEventListener('click', (event) => {
        if (!header.contains(event.target) && primaryNav.classList.contains(CONFIG.classes.show)) {
            primaryNav.classList.remove(CONFIG.classes.show);
            menuToggle.setAttribute('aria-expanded', 'false');
        }
    });
}

/**
 * Initialize keyboard accessibility features
 */
/**
 * Initialize keyboard accessibility for interactive elements
 * Makes non-native interactive elements keyboard-accessible
 */
function initializeKeyboardAccessibility() {
    // Define which elements are naturally focusable
    const naturallyFocusable = ['A', 'BUTTON', 'INPUT', 'TEXTAREA', 'SELECT'];
    
    // Get all potentially interactive elements
    const nodes = document.querySelectorAll(CONFIG.selectors.focusable);

    nodes.forEach(element => {
        // Skip if element is naturally focusable or already has tabindex
        if (naturallyFocusable.includes(element.tagName) || element.hasAttribute('tabindex')) {
            return;
        }

        // Make interactive elements keyboard-accessible
        if (element.getAttribute('role') === 'button' || element.getAttribute('role') === 'link') {
            element.setAttribute('tabindex', '0');
            element.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    element.click();
                }
            });
        }
    });
}

/**
 * Public API summary (for maintainers):
 *
 * initializeTheme()         - Applies a theme based on saved preference or system setting.
 * toggleTheme()             - Toggles between light/dark and persists choice.
 * initializeARIARoles(el)   - Sets ARIA roles for semantic elements.
 * initializeHamburgerMenu() - Wires up hamburger toggle and outside-click close.
 * initializeKeyboardAccessibility() - Enhances non-native interactive elements for keyboard users.
 *
 * Notes:
 * - The script is intentionally modular; functions are pure where possible and DOM
 *   queries are centralized to a single initialization step to reduce reflows.
 */

/**
 * Handle keyboard interactions for interactive elements
 * @param {KeyboardEvent} event - The keyboard event
 */
function handleKeyboardInteraction(event) {
    const key = event.key;
    const element = event.target;
    const isFormControl = ['INPUT', 'TEXTAREA', 'BUTTON'].includes(element.tagName);

    if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        
        // Avoid synthetic clicks on native form controls
        if (!isFormControl) {
            element.click();
        }
    }
}

/**
 * Lightbox implementation
 * - Finds images with `lightbox-enabled` class and wires click handlers
 * - Creates a single overlay element used to display images
 * - Keyboard: ESC to close, ArrowLeft/ArrowRight to navigate
 */
function initializeLightbox(elements) {
    const imgs = Array.from(document.querySelectorAll('img.lightbox-enabled'));
    if (!imgs.length) return;

    // Create overlay
    const overlay = document.createElement('div');
    overlay.className = 'lightbox-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-hidden', 'true');

    overlay.innerHTML = `
        <div class="lightbox-panel">
            <button class="lightbox-close" aria-label="Close image">✕</button>
            <img class="lightbox-image" alt="" />
            <div class="lightbox-caption" aria-live="polite"></div>
        </div>
    `;

    document.body.appendChild(overlay);

    const panel = overlay.querySelector('.lightbox-panel');
    const panelImg = overlay.querySelector('.lightbox-image');
    const panelCaption = overlay.querySelector('.lightbox-caption');
    const closeBtn = overlay.querySelector('.lightbox-close');

    let currentIndex = -1;
    let lastFocused = null;

    function open(index) {
        const img = imgs[index];
        if (!img) return;
        currentIndex = index;
        lastFocused = document.activeElement;

        const src = img.src;
        const caption = img.getAttribute('data-caption') || img.alt || '';

        panelImg.src = src;
        panelImg.alt = img.alt || '';
        panelCaption.textContent = caption;

        overlay.classList.add('show');
        overlay.setAttribute('aria-hidden', 'false');

        // Focus close button so keyboard users can easily dismiss
        closeBtn.focus();
        document.addEventListener('keydown', onKeyDown);
    }

    function close() {
        overlay.classList.remove('show');
        overlay.setAttribute('aria-hidden', 'true');
        document.removeEventListener('keydown', onKeyDown);
        // restore focus
        if (lastFocused) lastFocused.focus();
    }

    function onKeyDown(e) {
        if (e.key === 'Escape') {
            close();
            return;
        }
        if (e.key === 'ArrowRight') {
            navigate(1);
            return;
        }
        if (e.key === 'ArrowLeft') {
            navigate(-1);
            return;
        }
    }

    function navigate(direction) {
        if (currentIndex < 0) return;
        const next = (currentIndex + direction + imgs.length) % imgs.length;
        open(next);
    }

    // Click handlers on images
    imgs.forEach((img, idx) => {
        img.style.cursor = 'zoom-in';
        img.addEventListener('click', (e) => {
            e.preventDefault();
            open(idx);
        });
        img.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                open(idx);
            }
        });
        // Make sure images are focusable for keyboard users
        if (!img.hasAttribute('tabindex')) img.setAttribute('tabindex', '0');
    });

    // Close when clicking outside the panel
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) close();
    });

    closeBtn.addEventListener('click', close);
}

/**
 * Contact form client-side validation
 * - Validates email and message fields
 * - Shows inline error messages and a form-level status
 * - On successful validation, simulates a send and clears the form
 */
function initializeContactForm(elements) {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const email = form.querySelector('#email');
    const message = form.querySelector('#message');
    const emailError = form.querySelector('#email-error');
    const messageError = form.querySelector('#message-error');
    const status = form.querySelector('#contact-status');

    const MIN_MESSAGE_LENGTH = 10;
    const MAX_MESSAGE_LENGTH = 5000;

    function clearErrors() {
        [emailError, messageError].forEach(el => { if (el) el.textContent = ''; });
        [email, message].forEach(el => { if (el) { el.classList.remove('input-error'); el.removeAttribute('aria-invalid'); } });
        status.textContent = '';
        status.className = 'form-status';
    }

    function showError(inputEl, errorEl, msg) {
        if (inputEl) {
            inputEl.classList.add('input-error');
            inputEl.setAttribute('aria-invalid', 'true');
        }
        if (errorEl) errorEl.textContent = msg;
    }

    function validateEmailValue(val) {
        // Simple but robust-ish email regex (not perfect but adequate for client-side)
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(val);
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        clearErrors();

        let valid = true;

        const emailVal = email.value.trim();
        const messageVal = message.value.trim();

        if (!emailVal) {
            showError(email, emailError, 'Email is required.');
            valid = false;
        } else if (!validateEmailValue(emailVal)) {
            showError(email, emailError, 'Please enter a valid email address.');
            valid = false;
        }

        if (!messageVal) {
            showError(message, messageError, 'Message is required.');
            valid = false;
        } else if (messageVal.length < MIN_MESSAGE_LENGTH) {
            showError(message, messageError, `Message must be at least ${MIN_MESSAGE_LENGTH} characters.`);
            valid = false;
        } else if (messageVal.length > MAX_MESSAGE_LENGTH) {
            showError(message, messageError, `Message must be under ${MAX_MESSAGE_LENGTH} characters.`);
            valid = false;
        }

        if (!valid) {
            // focus first invalid field
            const firstInvalid = form.querySelector('[aria-invalid="true"]');
            if (firstInvalid) firstInvalid.focus();
            status.textContent = 'Please fix the errors above.';
            status.classList.add('error');
            return;
        }

        // Simulate send: show success message and clear fields
        status.textContent = 'Sending...';
        status.classList.add('success');

        // Simulate async send (replace with fetch to your endpoint in production)
        setTimeout(() => {
            status.textContent = 'Message sent — thank you!';
            status.classList.remove('error');
            status.classList.add('success');
            form.reset();
            // remove any lingering aria-invalid/input-error
            clearErrors();
        }, 800);
    });
}

