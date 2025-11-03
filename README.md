# Portfolio — Static Landing Page

This repository contains a single static HTML landing page for a developer portfolio. It focuses on accessibility, responsive layout, and light-weight JavaScript for interactivity.

## Features

- Semantic HTML structure (header, nav, main, article, footer)
- Responsive navigation with a hamburger menu for small screens
- Dark mode support (respects system preference and persists user choice)
- Smooth internal link scrolling that accounts for a fixed header
- Keyboard accessibility improvements for interactive elements
- Minimal dependency footprint (external `normalize.css` only)

## Files

- `index.html` — Main HTML document containing page content and markup
- `styles.css` — CSS variables, theming, responsive layout, and accessibility styles
- `script.js` — Small JS module handling:
  - ARIA role initialization
  - Hamburger navigation toggle
  - Dark mode initialization and toggle
  - Keyboard accessibility helpers
  - Smooth-scroll handling for internal links

## How to open

You can open `index.html` directly in a browser (no server required). For local development using a simple HTTP server (recommended for some browser features):

Windows PowerShell example:

```powershell
# serve current directory on port 8000
python -m http.server 8000
# then open http://localhost:8000 in your browser
```

## Testing the main flows

1. Responsive nav
   - Resize the browser to a narrow width (<768px) and open the hamburger menu. Click a nav link — the menu should close and the page should scroll to the section.

2. Smooth scrolling
   - Click on a nav link. The page should animate to the target and the target should receive focus immediately. A short temporary focus indicator appears to confirm the jump.

3. Dark mode
   - Use the theme toggle (sun/moon) to switch themes. The choice is saved in `localStorage`. If no choice exists, the site respects the system `prefers-color-scheme`.

4. Keyboard accessibility
   - Use Tab to navigate the page, then press Enter or Space on interactive non-form elements (if any) to activate them. Links and buttons are natively keyboard-accessible; the script only enhances non-native controls.

## Accessibility considerations

- ARIA roles are set for broad support across assistive technologies. Use a screen reader (NVDA/VoiceOver) to confirm landmark and heading navigation.
- The site provides visible focus states; the temporary jump focus helps users track context after an in-page navigation.
- Contrast has been considered — test with a contrast checker and tweak colors in `styles.css` if needed.

## Browser support notes

- Modern browsers (Chrome, Firefox, Safari, Edge) are fully supported.
- The CSS uses `color-mix` where available; safe fallbacks are provided for unsupported browsers.
- Smooth scrolling uses `scroll-behavior` when available; the JS provides a programmatic fallback and computes exact offsets for the fixed header.

## Extending the project

- Add unit/e2e tests (e.g., Playwright) to cover navigation and focus management.
- Implement contact form submission (server-side or third-party provider).
- Add project modals with proper focus trapping and ARIA attributes.

## Contact

Update the footer/contact section in `index.html` with your email and social links.
