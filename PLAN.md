# The Grand Gallery — Interactive 3D Portfolio

## Project Overview
- **Project Name:** The Grand Gallery — Interactive 3D Portfolio
- **Project Type:** Web-based interactive 3D portfolio
- **Core Concept:** A visitor enters a majestic virtual art gallery where the walls display the developer's academic achievements, technical skills, projects, certifications, and professional journey. Instead of navigating through traditional website sections, visitors physically explore the gallery using keyboard and mouse controls. When they approach a painting, the relevant achievement appears in a floating information panel.
- **Guiding Principle:** Build a complete, functional experience with limited content before attempting to build a massive, highly detailed palace.

---

## V1 Goals
1. Enter the gallery from an exterior entrance.
2. Explore the main hall in 3D.
3. Walk around using keyboard and mouse.
4. Discover achievements displayed as paintings.
5. Approach paintings to reveal information.
6. Explore projects and professional accomplishments.
7. Experience a basic living environment with statues, a fountain, and an outdoor window.
8. Access contact and professional links.

---

## MVP Development Plan (8 Modules)

### Module 1: Exterior Entrance and Welcome Scene
**What to build:**
- [ ] A simple but beautiful exterior of the gallery.
- [ ] Developer's name displayed prominently.
- [ ] A welcome message.
- [ ] An entrance door.
- [ ] An `Enter Gallery` button.
- [ ] A camera transition from the exterior to the interior.

**Expected behaviour:**
When someone opens the website, they first see the exterior. They can read the developer's name and enter the gallery.

---

### Module 2: Main Gallery Architecture
**What to build:**
- [ ] Main hall with a high ceiling.
- [ ] Central grand staircase inspired by the reference image.
- [ ] Two side staircases.
- [ ] White marble floor.
- [ ] Golden decorative pillars.
- [ ] Walls for displaying paintings.
- [ ] Large rear glass window.
- [ ] Two side gallery areas.

**Scope note:** For the MVP, the upper floor can be visually represented but does not need to be fully explorable.

**Expected behaviour:**
The visitor can move through the main hall and enter both side galleries without encountering blocked or inaccessible paths.

---

### Module 3: Player Movement and Navigation
**What to build:**
- [ ] First-person camera.
- [ ] WASD movement.
- [ ] Mouse-controlled camera rotation.
- [ ] Walking and sprinting.
- [ ] Collision detection (walls, paintings, statues, furniture).
- [ ] Staircase navigation.
- [ ] Basic navigation instructions.
- [ ] Reset / return-to-entrance control.

**Expected behaviour:**
The visitor can freely explore the gallery without walking through walls, paintings, statues, or furniture.

---

### Module 4: Achievement Painting System *(Most Important Module)*
**What to build:**
- [ ] Reusable painting component.
- [ ] Display approximately 8–12 paintings.
- [ ] Unique data record for each painting.
- [ ] Visual frames for paintings.
- [ ] Identification system for each painting.
- [ ] Subtle highlight triggered when approaching a painting.
- [ ] Proximity trigger to show/hide the floating info panel.
- [ ] Click handler to open detailed information.

**Suggested Gallery Sections:**
| Gallery Section | Painting Content |
| --- | --- |
| Academic Gallery | Education, academic achievements |
| Project Gallery | LabZero, MindBloom, other projects |
| Technical Gallery | Programming languages, AI/ML, web development |
| Certification Gallery | Courses and certifications |
| Experience Gallery | Hackathons, competitions, and activities |
| Vision Gallery | Career ambitions and future goals |

**Expected behaviour:**
- Every painting has its own data.
- Paintings are visually framed.
- Each painting has an identification system.
- Approaching a painting triggers a subtle highlight.
- A floating panel appears when the visitor gets close.
- Moving away hides the panel.
- Clicking the painting opens its detailed information.

---

### Module 5: Floating Achievement Information Panel
**What to build:**
An HTML-based overlay displaying:
- [ ] Achievement title.
- [ ] Category.
- [ ] Description.
- [ ] Date or duration, where relevant.
- [ ] Technologies or skills involved.
- [ ] Project image or certificate preview.
- [ ] Relevant external link.

**Expected behaviour:**
The information panel should appear near the selected painting without obstructing the visitor's view. It should be readable on different screen sizes.

---

### Module 6: Statues and Fountain
**What to build:**
- [ ] Three decorative statues.
- [ ] One animated fountain.
- [ ] Basic water animation (simple looping animation).
- [ ] Subtle lighting effects.
- [ ] Optional background water sound.

**Scope note:** For the MVP, statues can be static models. The fountain should have a simple looping animation.

---

### Module 7: Living Window and Environment
**What to build:**
- [ ] One large transparent glass window.
- [ ] An outdoor 3D garden scene.
- [ ] Sky and environmental lighting.
- [ ] Location permission request.
- [ ] Weather API integration.
- [ ] Day/night environment changes.
- [ ] Weather-responsive sky.

**Scope note:** For the MVP, an actual camera feed of the visitor's surroundings is not required.

**Expected behaviour:**
The outside environment adapts to the visitor's approximate location and local time. If location permission is denied, show a default environment.

---

### Module 8: Contact and Exit Section
**What to build:**
A dedicated contact area containing:
- [ ] GitHub.
- [ ] LinkedIn.
- [ ] Email.
- [ ] Resume download.
- [ ] Other professional profiles.

**Expected behaviour:**
Visitors can access professional information without having to search through the entire gallery.
