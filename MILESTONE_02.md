# Milestone 02 — Basic Gallery Blockout & Architecture

> Companion milestone notes to [PLAN.md](file:///d:/Project/Portfolio/New/PLAN.md), [TECH_STACK.md](file:///d:/Project/Portfolio/New/TECH_STACK.md), and [ACCEPTANCE_CRITERIA.md](file:///d:/Project/Portfolio/New/ACCEPTANCE_CRITERIA.md).

## Objective
Transform the basic 3D environment from Milestone 1 into an explorable architectural blockout of **The Grand Gallery**.

At this stage, focus strictly on **structure, proportions, and spatial layout** — keeping the existing marble/gold placeholder styling rather than adding detailed decorations or new textures.

---

## 1. Confirmed Decisions
1. **Dimensions:** Refactored to Milestone 2's provisional targets as a single source of truth in [galleryLayout.js](file:///d:/Project/Portfolio/New/src/scene/galleryLayout.js).
2. **Side staircases:** Replaced straight side flights with **curved placeholder geometry** and added basic placeholder handrails on the central and side staircases.
3. **Wing labels:** Updated to match Milestone 2 (`Left Wing`: Academic, Certifications & Awards; `Right Wing`: Projects, Technical Skills & Experience).
4. **Materials:** No change — kept existing marble/gold placeholder styling.

---

## 2. Implemented Architectural Dimensions

| Component | Target | Implemented (`galleryLayout.js`) | Coordinates |
| --- | --- | --- | --- |
| Main hall | 30 × 20 units (refined: **30 × 32**) | `30 × 32` | `X: -15..+15`, `Z: -16..+16` (lengthened for spacious entry before fountain) |
| Ceiling height | 12 units | `12` | `Y: 0..12` |
| Main entrance | 6 × 5 units | `6 × 5` | `X: -3..+3`, `Y: 0..5`, `Z = +16` |
| Left gallery wing | 12 × 18 units | `12 × 18` | `X: -27..-15`, `Z: -9..+9` |
| Right gallery wing | 12 × 18 units | `12 × 18` | `X: +15..+27`, `Z: -9..+9` |
| Central staircase width | 8 units | `8` | `X: -4..+4`, lower (`Z: -0.8..-5.2`), mid-landing (`Z: -5.2..-7.8`, `Y=2.2`), upper (`Z: -7.8..-12.0`), merged curved arcs (`X: ±5.2..±12.0`) |
| Rear window | 12 × 8 units | `12 × 8` | `X: -6..+6`, `Y: 2.0..10.0`, `Z = -16` |
| Balcony depth | 4 units | `4` | `X: -15..+15`, `Z: -16..-12`, `Y = 4.4` |

### Top-Down Spatial Layout
```text
                  [ Outdoor Plane / Future Sky ]
                +---------[ Rear Window ]---------+
                |     Upper Landing & Balcony     |
                |  [L-Curve] [Grand Stair] [R-Curve]
+---------------+                                 +---------------+
|               |                                 |               |
|  Left Wing    |                                 |  Right Wing   |
|  (Academic,   <         Main Central Hall       >  (Projects,   |
|   Certs,      |       (Pillars & Fountain)      |   Skills,     |
|   Awards)     |                                 |   Experience) |
|               |                                 |               |
+---------------+---------[ Main Entrance ]-------+---------------+
```

---

## 3. Development Tasks (Completed)

### Task 1 — Establish gallery dimensions
- [x] Standardized coordinate-based architectural constants (`HALL`, `ENTRANCE`, `WING`, `REAR_WINDOW`, `BALCONY`, `STAIRCASE`, `PILLAR_POSITIONS`) in [galleryLayout.js](file:///d:/Project/Portfolio/New/src/scene/galleryLayout.js).
- [x] Aligned AABB/radial colliders, stair height queries, spawn coordinates, and quick locations.

### Task 2 — Build the main hall
- [x] `30 × 20` floor, `12`-unit ceiling with beams/skylight, left/right divider walls with archways (`Z: -4.2..+4.2`), rear wall, `6 × 5` entrance opening, and 4 structural pillars in [GalleryArchitecture.jsx](file:///d:/Project/Portfolio/New/src/scene/GalleryArchitecture.jsx).

### Task 3 — Build the grand staircase
- [x] `8`-unit central straight staircase (16 repeated box steps, runner strip, basic handrails & posts).
- [x] Left and right curved side staircase placeholders (`CurvedSideStaircase`) with stepped arc treads, posts, and sweeping handrail segments.
- [x] Connected central staircase directly to the upper landing/balcony at `Z = -6.0`, `Y = 4.4`.

### Task 4 — Build the gallery wings
- [x] Left wing (`12 × 18`) labeled `Academic, Certifications & Awards`.
- [x] Right wing (`12 × 18`) labeled `Projects, Skills & Experience`.
- [x] Repositioned all 12 paintings in [paintings.js](file:///d:/Project/Portfolio/New/src/data/paintings.js) to match the new walls and wing categories.

### Task 5 — Build the rear window
- [x] `12 × 8` rear wall window opening (`Z = -10`), frame, mullions, glass placeholder, and outdoor ground plane/garden behind it in [LivingWindow.jsx](file:///d:/Project/Portfolio/New/src/scene/LivingWindow.jsx).

### Task 6 — Create the upper-floor structure
- [x] `30 × 4` balcony slab (`Y = 4.4`, `Z: -10..-6`), side railing placeholders leaving the `8`-unit central stair arrival open, and smooth walkable height query up to the balcony.

---

## 4. Tech Stack (Milestone 2)

| Technology | Purpose | Workspace Version |
| --- | --- | --- |
| **React Three Fiber** (`@react-three/fiber`) | Reusable 3D architectural components | `^8.17.10` |
| **Three.js** (`three`) | Geometry, meshes, and materials | `^0.169.0` |
| **Drei** (`@react-three/drei`) | Helpers, controls, and future model loading | `^9.117.3` |
| **React** (`react`, `react-dom`) | Component organization and composition | `^18.3.1` |
| **Blender** *(optional)* | Custom modelling for later milestones | External tool |

---

## 5. Completion Criteria (Milestone 2 Goal)

- [x] Main hall is constructed (`30 × 32 × 12`, lengthened from 20 to 32 for entry sightline).
- [x] Entrance opening is accessible (`6 × 5` on `Z = +16`).
- [x] Main staircase is visually positioned at the centre (`width = 8`).
- [x] Both side staircases are present (curved placeholder geometry + railings).
- [x] Left and right gallery wings exist (`12 × 18` each).
- [x] Rear window opening is present (`12 × 8` on `Z = -10`).
- [x] Upper landing and balcony structure exist (`depth = 4`, `Y = 4.4`).
- [x] Architectural proportions follow Milestone 2 targets.
- [x] Production build succeeds cleanly (`npm run build` passed, exit code 0).
- [ ] Visual walk-through check in browser: confirm zero unintended gaps/overlaps and smooth runtime FPS.
- [ ] Confirm curved side staircase visual angle and balcony landing alignment in browser.
