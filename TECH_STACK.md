# The Grand Gallery — Technology Stack & Architecture

> Companion doc to [PLAN.md](file:///d:/Project/Portfolio/New/PLAN.md).  
> **Principle:** Keep the stack small. No backend or database is needed for the MVP — use static JavaScript data files for achievements.

---

## A. Core Technology Stack

| Technology | Role | Tier |
| --- | --- | --- |
| **React + Vite** | Main frontend framework and development environment | Core |
| **Three.js** | 3D rendering engine for the browser | Core |
| **React Three Fiber (R3F)** | React-based development of the 3D environment | Core |
| **Drei** | Reusable helpers for 3D models, controls, lighting, and HTML overlays | Core |
| **Blender** | Architectural modelling, statues, decorative assets, and scene preparation (exported as GLB) | Asset Pipeline |
| **Zustand** | Global application state and interaction management | State |
| **GSAP** | Smooth camera transitions and UI animations *(optional for MVP; add when building cinematic transitions)* | Optional |
| **Open-Meteo API** | Weather and environmental information | External API |
| **Cloudflare Pages** | Deployment and hosting | Hosting |

### Libraries & Tools to Investigate
- [React Three Fiber](https://github.com/pmndrs/react-three-fiber)
- [Drei](https://github.com/pmndrs/drei)
- [React Three Rapier](https://github.com/pmndrs/react-three-rapier) — physics and collision detection
- [Blender](https://www.blender.org/)
- [Open-Meteo](https://open-meteo.com/)

---

## B. Technology-to-Module Mapping

| Module / Area | Technology | Purpose |
| --- | --- | --- |
| Exterior | React Three Fiber | 3D exterior scene |
| Architecture | Blender + GLB | Palace modelling |
| 3D Rendering | Three.js | Rendering environment |
| Movement | Three.js + R3F | Camera and player controls |
| Collision | Three.js Raycaster / collider library (e.g. Rapier) | Prevent walking through objects |
| Paintings | R3F + React | Reusable painting components |
| Proximity | Three.js distance calculation | Detect nearby paintings |
| Floating Panels | React HTML overlays / Drei `Html` | Display achievement details |
| Statues | Blender + GLB | 3D models |
| Fountain | Three.js shaders / animation | Water effects |
| Window | Three.js Sky / custom environment | Outdoor environment |
| Location | Browser Geolocation API | Obtain visitor location with permission |
| Weather | Open-Meteo | Weather data |
| State | Zustand | Shared application state |
| Deployment | Cloudflare Pages | Publish website |

---

## C. Development Environment Setup

- **OS:** Windows 11
- **Editor:** VS Code
- **Runtime & Packages:** Node.js and npm
- **Version Control:** Git and GitHub
- **3D Modelling:** Blender
- **Testing Browsers:** Chrome or Edge
- **Later addition:** GSAP (when developing cinematic transitions)

---

## D. Application Architecture

```mermaid
flowchart TD
    Browser["Visitor's Browser\n(Keyboard • Mouse • Location permission)"]
    React["React Application\n(UI • Welcome screen • Info panels • Contact)"]
    R3F["React Three Fiber / Three.js\n(3D scene • Camera • Architecture • Lighting • Interactions)"]
    Assets["Local Assets\n(GLB • Textures • Paintings • Audio)"]
    Data["Static JS Data Files\n(Achievements • Links • Config)"]
    External["External Services\n(Open-Meteo Weather • Browser Geolocation)"]

    Browser --> React
    React --> R3F
    React --> Data
    R3F --> Assets
    R3F --> Data
    React --> External
    R3F --> External
```

**Data strategy for MVP:** Use static JavaScript data files for achievements and portfolio content instead of a backend/database.
