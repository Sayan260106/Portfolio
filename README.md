# The Grand Gallery — Interactive 3D Portfolio

An interactive web-based 3D virtual art gallery built according to [PLAN.md](file:///d:/Project/Portfolio/New/PLAN.md), [TECH_STACK.md](file:///d:/Project/Portfolio/New/TECH_STACK.md), and [ACCEPTANCE_CRITERIA.md](file:///d:/Project/Portfolio/New/ACCEPTANCE_CRITERIA.md).

## Tech Stack
- **React + Vite** — Frontend framework and build tool
- **Three.js + React Three Fiber + Drei** — Real-time 3D rendering and scene helpers
- **Zustand** — Global state & interaction management
- **Open-Meteo API + Browser Geolocation** — Weather- and time-responsive outdoor garden sky (with graceful fallback)
- **Cloudflare Pages** — Static deployment target

## Quick Start
```bash
npm install
npm run dev
```

## Production Build
```bash
npm run build
npm run preview
```

## Customizing Your Portfolio
1. **Your identity & links:** Edit [src/data/profile.js](file:///d:/Project/Portfolio/New/src/data/profile.js) to update your name, title, welcome message, GitHub, LinkedIn, email, and resume PDF URL.
2. **Your 12 paintings & achievements:** Edit [src/data/paintings.js](file:///d:/Project/Portfolio/New/src/data/paintings.js). Each painting has its own ID, category, wing placement, description, skills, date, external link, color palette, and artwork motif.
3. **3D assets:** Procedural marble, gilded pillars, statues, and fountain are ready out of the box with zero external loading errors. You can replace the statues or architecture with Blender `.glb` exports inside `src/scene/StatuesAndFountain.jsx` and `src/scene/GalleryArchitecture.jsx` later.

## Controls
- **WASD / Arrow Keys:** Move through the main hall and both gallery wings
- **Shift:** Sprint
- **Mouse Drag (or Pointer Lock):** Look around
- **Approach a painting:** Subtle golden highlight + floating info panel
- **Click a painting:** Open detailed achievement overlay
- **R:** Return to the gallery entrance
