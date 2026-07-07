# Detailed Implementation Plan: Voxel3D Redesign (AI Instruction Manual)

> **CONTEXT FOR THE IMPLEMENTING AI**
> You are tasked with completely redesigning an existing Vite + Vanilla JS website (`Voxel3D`) to achieve a high-end, "Awwwards-winning" dark industrial 3D aesthetic. You have no external 3D models available. You must achieve a 3D feel using CSS Glassmorphism, Parallax mouse tracking, and by embedding a free Spline scene via iframe/web-component. The deployment target is Vercel.

## 1. Global CSS & Design System (`src/style.css`)

**Action:** Completely overhaul `src/style.css`.
- **Imports:** Add Google Fonts `Inter` (sans-serif for body) and `Space Grotesk` (for headings/technical details).
- **CSS Variables (`:root`):**
  - `--bg-base`: `#050505`
  - `--bg-surface`: `rgba(20, 20, 25, 0.6)`
  - `--neon-cyan`: `#00f2fe`
  - `--neon-purple`: `#4facfe`
  - `--text-main`: `#ffffff`
  - `--text-muted`: `#8892b0`
  - `--border-glass`: `rgba(255, 255, 255, 0.08)`
- **Base Styles:** Set `body` to `background-color: var(--bg-base); color: var(--text-main); font-family: 'Inter', sans-serif; overflow-x: hidden;`
- **Background Grid Pattern:** Create a class `.bg-grid` applied to a fixed fullscreen `div`. Use `background-image: linear-gradient(var(--border-glass) 1px, transparent 1px), linear-gradient(90deg, var(--border-glass) 1px, transparent 1px); background-size: 50px 50px;` to create a 3D software blueprint feel.
- **Glassmorphism Component (`.glass-panel`):**
  - `background: var(--bg-surface);`
  - `backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);`
  - `border: 1px solid var(--border-glass);`
  - `border-radius: 16px;`
  - `box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.3);`
- **Typography:**
  - `h1, h2, h3, .technical-text` must use `font-family: 'Space Grotesk', sans-serif;`
  - Create `.gradient-text` utility using `background: linear-gradient(90deg, var(--neon-cyan), var(--neon-purple)); -webkit-background-clip: text; -webkit-text-fill-color: transparent;`
- **Animations:**
  - Define `@keyframes float { 0% { transform: translateY(0px); } 50% { transform: translateY(-10px); } 100% { transform: translateY(0px); } }`
  - Define `@keyframes pulse-glow { 0% { opacity: 0.5; } 50% { opacity: 0.8; box-shadow: 0 0 20px var(--neon-cyan); } 100% { opacity: 0.5; } }`

## 2. Hero Section & 3D Embed (`index.html`)

**Action:** Rewrite the `.hero` section in `index.html`.
- **Remove:** The existing `.hero-video-bg` and video placeholders.
- **Inject Spline Viewer:** 
  - Add to `<head>`: `<script type="module" src="https://unpkg.com/@splinetool/viewer@1.0.94/build/spline-viewer.js"></script>`
  - Add inside the Hero background container: `<spline-viewer url="https://prod.spline.design/6Wq1Q7YGyUk1U1v6/scene.splinecode"></spline-viewer>` (Note: this is a placeholder URL for a free dark-tech Spline scene. It covers the full width/height behind the text).
- **Hero Content:** 
  - Wrap the `<h1>` and `<p>` in a `.glass-panel` or let them float with a `text-shadow: 0 4px 20px rgba(0,0,0,0.8);` so they remain legible over the 3D scene.
  - Apply the `float` animation to the CTA buttons.

## 3. Dynamic Interactive Backgrounds (`index.html` & `src/main.js`)

**Action:** Create a mouse-tracking ambient glow.
- **HTML:** Add `<div id="ambient-glow"></div>` fixed to the background.
- **CSS:**
  - `#ambient-glow` needs `position: fixed; width: 600px; height: 600px; border-radius: 50%; background: radial-gradient(circle, rgba(0, 242, 254, 0.15) 0%, transparent 70%); filter: blur(80px); pointer-events: none; z-index: -1; transition: opacity 0.3s;`
- **JS (`src/main.js`):**
  - Add a `mousemove` event listener to `window`.
  - Update the `left` and `top` style properties of `#ambient-glow` to smoothly follow the `e.clientX` and `e.clientY` (use `requestAnimationFrame` or a slight CSS `transition` for smoothness).

## 4. Product Cards Redesign (`index.html` & `products.html`)

**Action:** Update the `.tilt-card` elements to be premium Glassmorphism cards.
- **HTML:** Replace standard wrappers with `<div class="card glass-panel tilt-card">`.
- **CSS:**
  - Inside the card, the `.gallery-placeholder` should be replaced with a sleek gradient or a `.glass-panel` inner container.
  - Hover state: `transform: translateY(-5px) scale(1.02); border-color: var(--neon-cyan); box-shadow: 0 10px 40px rgba(0, 242, 254, 0.2);`
- **JS (`src/main.js`):**
  - Implement a true 3D tilt effect in Vanilla JS. 
  - Select all `.tilt-card`. On `mousemove` over a card, calculate the cursor's position relative to the card's center.
  - Apply `transform: perspective(1000px) rotateX(${xValue}deg) rotateY(${yValue}deg)` to the card.
  - On `mouseleave`, reset `transform` to `rotateX(0) rotateY(0)`.

## 5. Scroll Animations (`src/main.js`)

**Action:** Add intersection observers for smooth reveals.
- **CSS:** Define a `.reveal` class with `opacity: 0; transform: translateY(30px); transition: all 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);`. Add `.reveal.visible` with `opacity: 1; transform: translateY(0);`.
- **JS:** 
  - Create a new `IntersectionObserver`.
  - Observe all elements with `.reveal`.
  - When `isIntersecting` is true, add the `.visible` class and unobserve the element.
  - Apply `.reveal` to all section headers, product cards, and stat grid items in the HTML.

## 6. Execution Order for the AI

1. **Step 1: Cleanup & Setup.** Open `src/style.css` and establish the new variables, fonts, and base resets.
2. **Step 2: Core Components.** Build the `.glass-panel`, `.bg-grid`, and `.gradient-text` utilities in CSS.
3. **Step 3: Index HTML Rewrite.** Replace the Hero section with the Spline viewer tag. Update all layout classes to use the new glass and typography utilities.
4. **Step 4: JS Logic.** Open `src/main.js`. Implement the Ambient Glow tracker, the 3D Card Tilt math, and the Scroll Reveal observer.
5. **Step 5: Propagation.** Copy the updated card structures and layout logic to `products.html`, `admin.html`, `product-3d-map.html`, etc.
6. **Step 6: Verification.** Run `npm run dev` or build to ensure no visual regressions and that the Vercel-ready structure remains intact.
