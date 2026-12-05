# Aditya Kumbhar — Portfolio (single page, Netlify-ready)

One-page, fully responsive portfolio: preloader, animated hero, scroll-scrubbed text, stacking project cards,
custom cursor (desktop), full-screen menu, working contact form (Netlify Forms). No build step.

## 1. Set your email (required, 30 seconds)
The contact email is a placeholder: `__CONTACT_EMAIL__`.
In VS Code press **Ctrl+Shift+H** (Find in Files) → find `__CONTACT_EMAIL__` → replace with your email → Replace All.
It appears in `index.html` (5 places) and `js/main.js` (2 places).

## 2. Deploy on Netlify
- **Drag & drop:** netlify.com → Add new site → Deploy manually → drag this whole folder.
- **Or via GitHub:** push the folder to a repo → Add new site → Import from Git → leave build command empty, publish directory `.`
- Contact form: after the first deploy open Netlify → Forms → "contact" to see submissions (enable email notifications there).
- Then set your real domain URL in `index.html` `og:image` (e.g. `https://yourname.netlify.app/assets/og.jpg`) so link previews work.

## 3. Customise
- Photo: replace `assets/aditya-portrait.webp` and `assets/aditya-portrait.jpg` (same names, ~1000px wide).
- Resume: replace `assets/Aditya-Kumbhar-Resume.pdf` (also reachable at `/resume`).
- Colours: edit the variables at the top of `css/main.css` (`--lime` is the accent, `--ink` / `--bone` the dark/light).
- Projects: duplicate a `<article class="pcard">` block in `index.html`.

## Files
index.html · css/main.css · js/main.js · assets/ · netlify.toml · 404.html · robots.txt · favicon.svg
