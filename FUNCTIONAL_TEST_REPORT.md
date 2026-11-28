# Functional Test Report — CyberBodha CEH v13 AI Module 02

**Test Date:** 2026-11-24  
**Tested Build:** Vite Production Preview (`http://127.0.0.1:4173/`) + Standalone Build (`dist-standalone/index.html`)  
**Build Verification:**
- `npm.cmd run build` (`tsc -b && vite build`): **PASS** (0 TypeScript errors, 1654 modules transformed, `dist/` built cleanly)
- `npm.cmd run build:standalone` (`vite-plugin-singlefile`): **PASS** (`dist-standalone/index.html`, 701.72 kB offline single file)

---

## Live Browser Interaction Verification Summary

Real interactive browser testing was performed against `http://127.0.0.1:4173/` across all 12 navigation routes, all 9 labs, Recon Workspace, Troubleshooting, Guided Mentor, Assessment, Portfolio/Report Builder, Competency/Career, Feedback, and full page reload persistence.

| # | Area Tested | Verified Actions | Status |
|---|---|---|---|
| 1 | **Home / Mission Control** | Fresh load confirmed `0%` real completion baseline, 6 KPI tiles, Official EC-Council TOC Pending banner, interactive miniature SVG mindmap, and crisp non-wrapping sidebar labels (`Recon Workspace` single line). | **PASS** |
| 2 | **Module Mindmap** | Typed `DNS` in search input (highlight confirmed), cleared search, clicked Zoom In (`100% → 115%`), selected `M02.6 DNS Footprinting` from hierarchy list and verified inspector panel updated. | **PASS** |
| 3 | **Learn (7-Stage Cycle)** | Switched to Stage 2 (`UNDERSTAND`), tested `Explain simply` & `Compare with related concept`; switched to Stage 3 (`PERFORM`), submitted correct answer and confirmed green `Checkpoint Passed` feedback. | **PASS** |
| 4 | **Concept Explorer** | Clicked `Step Query Flow`, inspected `MX` and `TXT` DNS records, switched to `Domain & Organization Relationship Map` and confirmed interactive SVG rendered. | **PASS** |
| 5 | **Guided Labs (All 9)** | Executed preset `site:atlasmeridian.example filetype:pdf` in Lab 01 and captured `EV-001`; navigated through Labs 02–09 (ran simulated traceroute in Lab 06); verified all 9 distinct interactive UIs render cleanly. | **PASS** |
| 6 | **Recon Workspace & CB-RECON-01** | Ran `DNS Lookup` (`atlasmeridian.example ANY`) and saved `EV-002`; tested scope guardrail via `Route Analysis` on out-of-scope `203.0.113.50` and confirmed `SCOPE BLOCKED` badge; confirmed scope & Task 1 on Ticket `CB-RECON-01`. | **PASS** |
| 7 | **Troubleshooting Engine** | In `TS-01`, ran apex MX diagnostic test, requested progressive `Hint 1`, selected correct resolution, and confirmed `Verified Recovery` badge (`1/10`). | **PASS** |
| 8 | **AI Mentor (Prototype)** | Confirmed honest `Guided Mentor Prototype` notice, clicked `Explain in Telugu`, and verified Telugu script curriculum explanation rendered in conversation thread. | **PASS** |
| 9 | **Assessment** | Answered Q1, clicked `Grade & Save Knowledge Assessment` (Knowledge Score calculated live to `10%`), verified `Practical Assessment` and `Independent Challenge (CB-IND-02)` tabs rendered cleanly. | **PASS** |
| 10 | **Evidence Portfolio & Report Builder** | Verified `EV-001` & `EV-002` displayed; created a structured Report Finding linked to `EV-002`; switched to `Clean Report Preview & Print` and verified printable output rendered. | **PASS** |
| 11 | **Competency, Career & Sources** | Verified 9-dimension SVG radar chart & horizontal competency bars rendered; switched career role to `Threat Intelligence Analyst Trainee`; verified Knowledge Provenance table separates Official (Pending Import), CyberBodha Supplementary, and External Research. | **PASS** |
| 12 | **Classroom Feedback** | Entered reflection comment and submitted feedback; confirmed entry appeared under `Recorded Feedback Entries (1 Student • 0 Instructor)` and sidebar badge updated to `1`. | **PASS** |
| 13 | **Persistence After Full Reload** | Executed full `page.reload()` of `http://127.0.0.1:4173/`, waited for IndexedDB hydration; confirmed top bar retained `10%` progress (`Saved (IDB)`) and Evidence Portfolio retained `EV-001` & `EV-002`. | **PASS** |
| 14 | **Visual & Console Audit** | `0` console errors and `0` uncaught page errors reported in browser HUD; desktop viewport `1264x664` measured `body` width `1248.67px <= 1264px` (zero horizontal overflow). | **PASS** |

---

## Defects Found During QA Pass 1 & Resolved Before Delivery

1. **Sidebar Badge Wrapping (`Recon Workspace`)**: On QA Pass 1, the `CB-RECON-01` pill wrapped onto two lines and truncated `Recon Workspace` to `Recon Works...`. Fixed by setting `white-space: nowrap; flex-shrink: 0` on `.cb-nav-badge`, switching the sidebar counter badge to `${completedTasks}/14`, and widening `--sidebar-width` to `258px`. Re-verified PASS in QA Pass 2.
2. **Fresh-State Completion Baseline (`1%` vs `0%`)**: On QA Pass 1, pre-filled scope/methodology template text in `reportDraft` caused fresh-load Module Completion to start at `1%`. Fixed `reportCompletionPct` to count only student-authored report sections and findings so a fresh student starts honestly at `0%`. Re-verified PASS in QA Pass 2.
3. **Mindmap SVG Scale & Bottom Scroll Padding**: Tightened Mindmap SVG `viewBox` width from `880` to `680` for crisper node readability and increased `.cb-main` bottom padding to `76px` so the floating `Guided Mentor` button does not obscure bottom controls.
