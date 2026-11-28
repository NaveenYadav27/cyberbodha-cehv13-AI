# CyberBodha CEH v13 AI Academy — Shared Learning Framework Contract (Modules 01–20)

> **Status:** Frozen Reusable Standard (Validated on Module 01 Reference Pilot & Module 02 Sections 01–02)  
> **Core Component:** `src/components/shared/AcademyThreePanelWorkspace.tsx`  
> **Type Contract:** `src/types/academyFramework.ts`  
> **Right-Panel Experience:** `src/components/m01/InstructorAudioPanel.tsx`

---

## 1. Architectural Principle: One Framework, All 20 Modules

Every CEH v13 AI module (`Module 01` through `Module 20`) MUST render through **`AcademyThreePanelWorkspace`** rather than duplicating 3-panel layout markup or creating module-specific learning templates.

- **Modules supply:** Domain-authentic syllabus trees, interactive SVG visualizations, animated walkthroughs, decision checkpoints, guided practicals, troubleshooting tickets, interview banks, assessments, and bilingual (English + Telugu) narration/hint data.
- **The framework supplies:** Identical 3-panel ergonomics, Guided/Explore mode rules, 9-Stage Learning Journey indicator, expandable `Sections → Subtopics` syllabus roadmap, subtopic-synchronized Right Panel (`InstructorAudioPanel`), responsive Desktop/Tablet/Mobile layout, and public student-build isolation.

---

## 2. Mandatory 9-Stage CyberBodha Learning Journey

Every active official syllabus subtopic maps across the 9 mandatory stages (`CYBERBODHA_LEARNING_JOURNEY` in `src/types/academyFramework.ts`):

| # | Stage ID | Learning Purpose | Required Experience |
| :-: | :--- | :--- | :--- |
| 1 | `understand` | Objectives, prerequisites & daily-life analogy | Beginner explanation + real-world analogy |
| 2 | `visualize` | Interactive diagrams & system relationships | Interactive SVG topology / conceptual map (not plain text cards) |
| 3 | `watch` | Animated step-by-step concept walkthrough | Play / Step / Replay animated pipeline showing cause & boundary |
| 4 | `learn` | Instructor narration, explanation & transcript | Bilingual English / తెలుగు Right Panel + real voice slot (honest missing-audio notice; zero synthetic replacement) |
| 5 | `practice` | Guided interactive practical | Hands-on deterministic lab + Student Decision Checkpoints |
| 6 | `explore` | Independent experimentation & troubleshooting | Free exploration + progressive 3-tier Adaptive Hints + troubleshooting |
| 7 | `apply` | Industry scenario, evidence & reporting | Reusable org presets + shared mission Evidence Portfolio |
| 8 | `interview` | Role-relevant interview readiness | Beginner / Intermediate / Scenario-based Q&A with answer reveal & practiced counter |
| 9 | `assess` | Quiz, feedback, retry & mastery | Graded validation (80% pass mark), explanation, scene revise link, retry & mastery summary |

---

## 3. Mandatory Framework Rules

### Rule A — Subtopic Is the Learning Unit
- Selecting any active subtopic in the Left Roadmap **OR** switching subtopic tabs inside a practical MUST synchronize:
  1. `activeSubtopicId` (persisted across browser refresh in `schemaVersion: 1` state).
  2. Centre Workspace (`activeSubtopicPill` + subtopic objective/visual/practical canvas).
  3. Right Panel (`FrameworkRightPanelContext`: `contextKey`, `activeSubtopicLabel`, bilingual `explanation`, `transcript`, `guidedPausePrompt`, `interactionInstruction`, and progressive 3-tier `adaptiveHints`).
- Never kick learners out of the 3-panel environment when navigating active aligned subtopics.

### Rule B — Truthful Activity & Simulation Labeling
Every scene MUST declare `truthLevel: 'Conceptual' | 'Simulated' | 'Real execution'`.
- Simulated datasets (GHDB, Shodan, SIEM alerts, WHOIS/DNS fixtures) and illustrative metrics (e.g. `Illustrative Teaching Metric (Simulated)` VPN gauge, in-app mastery percentages) MUST be explicitly labeled as simulated teaching tools — never presented as live production scans or external certifications.
- Unbuilt syllabus topics MUST be honestly marked `status: 'planned'` and display the locked Planned Topic card — never empty placeholders marked complete.

### Rule C — Progressive Adaptive Hints
- Hints (`FrameworkAdaptiveHint[]`, Tiers `1 → 2 → 3`) are hidden by default and revealed one tier at a time by learner request, resetting automatically whenever `contextKey` changes.

### Rule D — Student-Safe Public Build Boundary (`VITE_APP_MODE=student`)
- Public student builds (`npm run build:student` → `dist-student/`) MUST strip Instructor Studio code, PINs, and authoring controls at compile time (`FORBIDDEN_HITS=0`).
- `onOpenInstructorStudio` is passed ONLY when `instructorModeUnlocked === true` (always `false` in public student builds).

---

## 4. Checklist for Adding Modules 03–20 (and Module 02 Sections 03–10)

1. Define typed subtopic teaching specs (`FrameworkRightPanelContext` + bilingual English/Telugu + 3-tier `adaptiveHints` + objectives + daily-life analogy + animated pipeline stages).
2. Wire expandable `FrameworkSyllabusSection[]` (`Sections → Subtopics`) into `AcademyThreePanelWorkspace`.
3. Provide domain-authentic SVG visual diagrams, animated walkthroughs, Student Decision Checkpoints, and deterministic practicals connected to the module's shared Evidence Portfolio.
4. Persist new state fields with backward-compatible hydration defaults in `AppContext.tsx` (`loadStudentState` and `importAllDataJson`).
5. Run all 3 builds (`build`, `build:student`, `build:standalone`), verify `FORBIDDEN_HITS=0` on `dist-student/`, and run live browser regression QA across Desktop (`1280×800`), Tablet (`800×900`), and Mobile (`390×844`) with `0` console/page errors before any preview deploy.
