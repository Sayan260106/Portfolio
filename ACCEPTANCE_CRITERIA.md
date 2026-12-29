# The Grand Gallery — MVP Completion & Acceptance Criteria

> Companion doc to [PLAN.md](file:///d:/Project/Portfolio/New/PLAN.md) and [TECH_STACK.md](file:///d:/Project/Portfolio/New/TECH_STACK.md).  
> A feature being visually present does not mean it is completed. Every module must satisfy the functional, performance, UX, and acceptance criteria below.

---

## A. Functional Completion Criteria

| ID | Feature | Completion Condition | Status |
| --- | --- | --- | --- |
| F01 | Welcome scene | Exterior loads and displays the developer's name | [ ] |
| F02 | Enter gallery | Visitor can enter through the entrance | [ ] |
| F03 | 3D architecture | Main hall and two gallery wings are explorable | [ ] |
| F04 | Player movement | WASD and mouse controls work | [ ] |
| F05 | Collision | Player cannot walk through solid objects | [ ] |
| F06 | Paintings | At least 8–12 paintings are displayed | [ ] |
| F07 | Proximity detection | Nearby paintings are detected | [ ] |
| F08 | Information panel | Correct achievement appears for each painting | [ ] |
| F09 | Panel dismissal | Panel disappears when the visitor moves away | [ ] |
| F10 | Statues | Three models are visible in the gallery | [ ] |
| F11 | Fountain | Water animation runs continuously | [ ] |
| F12 | Living window | Outdoor environment responds to local time and weather | [ ] |
| F13 | Fallback | Weather/location failure does not break the gallery | [ ] |
| F14 | Contact | Professional links and resume are accessible | [ ] |
| F15 | Deployment | Portfolio works through a public HTTPS URL | [ ] |

---

## B. Performance Criteria (Initial Quality Gates)

> Measure rather than assume; refine after the first performance benchmark.

| Metric | MVP Target |
| --- | --- |
| Frame rate | 45–60 FPS on agreed test laptop |
| Initial loading | Under 8 seconds on a defined broadband test |
| Initial asset transfer | Target under 10 MB, excluding deferred assets |
| Interaction response | Under 200 ms after proximity detection |
| Weather refresh | Every 10–15 minutes |
| Runtime errors | No recurring critical errors |
| Navigation | No unintended wall/object traversal |
| Responsive design | Usable on desktop and supported mobile devices |

---

## C. User Experience Criteria

A first-time visitor must be able to:
1. Understand that the environment is an interactive portfolio.
2. Enter without needing technical knowledge.
3. Understand the movement controls.
4. Discover the paintings without assistance.
5. Read the achievement information comfortably.
6. Return to the main hall without getting lost.
7. Find the developer's resume and contact information.

**Usability testing target:** Test with at least **5 people** who haven't seen the project before.

---

## D. Final MVP Acceptance Test (0/16)

Run this end-to-end checklist before declaring the MVP complete:

- [ ] Open the deployed website in a fresh browser session.
- [ ] Verify that the exterior entrance and developer's name appear.
- [ ] Enter the gallery successfully.
- [ ] Move forward, backward, and sideways using WASD.
- [ ] Look around using the mouse.
- [ ] Walk through both gallery wings.
- [ ] Approach a painting and verify its information panel.
- [ ] Move away and verify that the panel disappears.
- [ ] Approach a different painting and verify different information.
- [ ] Inspect all three statues.
- [ ] Verify the fountain animation.
- [ ] Allow or deny location permission and test both outcomes.
- [ ] Verify the outdoor environment responds to weather/time data or uses its fallback.
- [ ] Open GitHub, LinkedIn, and resume links.
- [ ] Test the experience on another laptop or browser.
- [ ] Check that the deployed application has no critical errors.
