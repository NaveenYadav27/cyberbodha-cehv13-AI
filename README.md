# CyberBodha — CEH v13 AI | Module 02: Footprinting & Reconnaissance

An interactive, offline-capable classroom learning application built with **React, TypeScript, Vite, SVG visualizations, and IndexedDB persistence**.

> **Official Syllabus Integrity Notice:** No official EC-Council CEH v13 Module 02 courseware TOC file was present in the project workspace (only third-party IP-Specialist exam-prep lab documents were present under `../CEHv13---Hands-on-Labs/`). In strict compliance with syllabus integrity rules, **no official EC-Council TOC has been invented or fabricated**. The default map and all 9 guided labs are explicitly labeled **CyberBodha Supplementary**, and instructors can import their authorized Official EC-Council Module 02 TOC verbatim inside **Module Mindmap → Import Official EC-Council TOC**.

---

## 1. Exact Commands to Launch & Build

Run from `c:\Users\navee\Downloads\CEHv13\cyberbodha-cehv13-m02` (use `npm.cmd` on Windows PowerShell if `.ps1` script execution is restricted):

```powershell
# 1. Install dependencies (already installed in this workspace)
npm.cmd install

# 2. Run local development server (hot reload)
npm.cmd run dev

# 3. Type-check & build standard production static site (outputs to dist/)
npm.cmd run build

# 4. Preview production build locally (http://127.0.0.1:4173/)
npm.cmd run preview -- --port 4173 --host 127.0.0.1

# 5. Build standalone single-file offline HTML bundle (outputs to dist-standalone/index.html)
npm.cmd run build:standalone
```

---

## 2. Classroom Deployment Instructions

This application requires **zero backend servers, zero paid API keys, zero cloud subscriptions, and zero student accounts**. It operates 100% offline.

### Option A — Zero-Server Standalone File (Fastest Classroom Rollout)
1. Copy `dist-standalone/index.html` (~702 KB) onto a USB drive, LMS portal, or shared classroom folder.
2. Students double-click `index.html` to open directly in Chrome, Edge, or Firefox.
3. Progress saves locally in that browser's IndexedDB (`localStorage` fallback).

### Option B — Local Classroom LAN Server (Recommended for Multi-Student Labs)
1. Run `npm.cmd run preview -- --host 0.0.0.0 --port 4173` on the instructor workstation.
2. Students open `http://<instructor-lan-ip>:4173/` in their browser.
3. Each student's progress remains isolated in their own browser's IndexedDB.

### Option C — Static Web Hosting
Deploy the contents of `dist/` to any static host (Netlify, Cloudflare Pages, GitHub Pages, Nginx, S3, or internal LMS).

### Importing the Official EC-Council Module 02 TOC (Instructor Step)
1. Open **Module Mindmap** in the sidebar.
2. Click **Import Official EC-Council TOC**.
3. Paste your authorized EC-Council Module 02 Table of Contents as indented Markdown bullets or structured JSON.
4. Click **Import Verbatim**. The hierarchy, order, and terminology are stored untouched in IndexedDB alongside the CyberBodha Supplementary Map.

---

## 3. Student Usage Instructions

Follow the integrated Module 02 learner journey:

1. **Mission Control (`Home`)**: Check your real completion metrics and click **Today's Recommended Mission**.
2. **Module Mindmap**: Explore the full interactive topic tree—zoom, pan, search, expand/collapse, and click any node to start learning.
3. **Learn (7-Stage Cycle)**: Progress through `1. LEARN → 2. UNDERSTAND (6 explanation styles + interactive diagrams) → 3. PERFORM → 4. TROUBLESHOOT → 5. UPSKILL → 6. PROVE → 7. EMPLOY`.
4. **Concept Explorer**: Interact with all 8 live visual simulations (DNS Resolution Architecture + 7 record types, Organization Relationship Map, 8-Stage Workflow, Network Hop Topology, Email Header Flow, WHOIS/RDAP Timeline, Search Operator Builder, AI Verification Gate).
5. **Guided Labs (9 Supplementary CyberBodha Labs)**: Complete Labs 01–09 on fictional target **Atlas Meridian Systems (`atlasmeridian.example`)** and click **Capture Evidence** to populate your real portfolio.
6. **Recon Workspace & Ticket `CB-RECON-01`**: Confirm written scope authorization, operate all 7 simulated analyst tools (note the live scope guardrail if you probe out-of-scope `203.0.113.50`), and complete all 14 workplace tasks.
7. **Troubleshooting**: Resolve 10 realistic failure states using diagnostic tests and 4-tier progressive hints.
8. **Contextual Guided Mentor**: Click **Mentor Help** (top bar) or **Guided Mentor** (bottom-right) for 12 contextual study modes including **Explain in Telugu**.
9. **Assessment**: Complete the 10-question Knowledge Assessment (5 question types), review your auto-verified Practical Assessment, and tackle the minimal-guidance Independent Challenge (`CB-IND-02` on `meridian-cloud.example`).
10. **Evidence Portfolio & Report Builder**: Assemble your 15-section Reconnaissance Report with linked `EV-###` Evidence IDs, preview/print to PDF, and export a JSON backup before switching machines.
11. **Competency & Career**: Inspect your 9-dimension radar chart, evidence-backed competency statuses, and honest career role mapping.
12. **Classroom Feedback**: Submit end-of-session ratings and reflections.

---

## 4. Instructor Feedback Collection Instructions

1. At the end of class, instruct students to open **Classroom Feedback** in the sidebar.
2. Students complete the 7 quantitative ratings (1–5) and 8 reflection questions, then click **Submit Student Classroom Feedback**.
3. Students click **Export JSON** or **Export CSV** and upload the file to your LMS/shared drop folder (or export their entire work package via **Evidence Portfolio → Student Identity, Backup & Reset → Export All Student Data**).
4. Instructors switch to the **Instructor-Only Observations** tab to log common confusions, assistance counts, timing, lab failure points, and technical issues, then export as **CSV/JSON** for curriculum iteration.

---

## 5. Features Actually Implemented

- **Complete 12-Route Single-Page Application** with persistent adaptive sidebar, responsive mobile drawer, global top bar, real-time progress bar, and live IndexedDB/localStorage autosave indicator.
- **Mission Control Dashboard** with real calculated KPIs (0% baseline on fresh load), Today's Mission recommender, Resume button, interactive miniature SVG mindmap, 6-stage skill progression, Portfolio preview, Classroom panel, and 11-step interactive pathway.
- **Interactive Module Mindmap** with SVG zoom/pan, expand/collapse, live search highlighting, status badges (`Not started`, `Learning`, `Practiced`, `Completed`, `Verified`), dashed pedagogical relationship links, branch progress bars, "You are here" marker, and a working **Official EC-Council TOC Verbatim Importer**.
- **7-Stage Learning System** across all 10 Module 02 supplementary domains, including all 6 explanation buttons (`Explain simply`, `Explain technically`, `Show real-world example`, `Show diagram`, `Compare with related concept`, `Teach me again differently`), clickable diagram nodes, Perform/Troubleshoot checkpoints, Prove portfolio logging, and Employ career/interview cards.
- **Visual Concept Explorer** with 8 interactive diagrams, including clickable DNS Resolution Architecture (Client → Resolver → Root → TLD → Authoritative NS → Zone Records) with step-through query flow and all 7 DNS record types (`A`, `AAAA`, `CNAME`, `MX`, `NS`, `TXT`, `SOA`).
- **All 9 CyberBodha Supplementary Labs** (Search Engine Intel, Internet Research & Atlas Correlation Board, Fictional Social/People OSINT, WHOIS/RDAP Intel, DNS Footprinting, Network Route & CIDR Analysis, Email Header & SPF/DKIM/DMARC Analysis, 8-Stage Recon Workflow, AI-Assisted Footprinting & Hallucination Audit).
- **Simulated Recon Workspace (7 Deterministic Tools)** with scope guardrail enforcement (`SCOPE BLOCKED`), structured Evidence Capture (`EV-###`), session query audit trail, and full **CB-RECON-01 Workplace Ticket** (14 required tasks + scope confirmation + Manager Brief).
- **Troubleshooting Engine** with 10 realistic failure scenarios, interactive Decision Tree SVG, diagnostic test execution, and 4-tier progressive hint tracking.
- **Contextual Guided Mentor Prototype** (explicitly labeled offline rule-based — no fake LLM claims) with all 12 modes including **Explain in Telugu**, live context snapshot, and global modal drawer.
- **3-Part Classroom Assessment** (10 Knowledge questions across 5 types, 6 auto-verified Practical criteria, minimal-guidance Independent Challenge `CB-IND-02`) with live calculated scores & hint dependency tracking.
- **Evidence Portfolio & 15-Section Report Builder** with tag filtering, manual evidence capture, dynamic Add/Edit/Delete structured findings linked to Evidence IDs, printable preview (`window.print()`), standalone HTML report export, JSON portfolio export, and full student backup import/export/confirmed reset.
- **9-Dimension Competency Dashboard** (interactive SVG Radar + Bar Chart, evidence-based status rules), **Interactive Career Skill Map** (6 roles with honest disclaimers), and **Knowledge Provenance & Source Reference Panel**.
- **Classroom Feedback System** (Student ratings + 8 questions + Instructor-Only Observations + offline JSON & CSV export).

---

## 6. Features Not Implemented (Explicit Disclosure)

1. **Pre-Loaded Official EC-Council CEH v13 Module 02 TOC**: Not bundled because no official EC-Council source document exists in this repository. Supported via the built-in verbatim instructor TOC importer.
2. **Live External LLM / AI API Backend**: Not connected in this offline classroom MVP. The Guided Mentor is explicitly labeled a deterministic rule-based prototype designed for future local-backend proxy integration (e.g., Ollama on a local server—never a browser API key).
3. **Live Internet OSINT / Active Network Probing**: Intentionally omitted so classroom labs remain 100% offline, safe, legal, and deterministic using RFC 2606/5737 fictional targets.
4. **Multi-User Cloud Sync / Instructor Real-Time Dashboard Server**: Not implemented because the MVP is designed to run serverless/offline. Student work and feedback are transferred via local JSON/CSV/HTML exports.
5. **Automated Screenshot Capture Inside Browser**: Students save structured outputs, raw terminal logs, and notes as evidence records rather than capturing OS-level PNG screenshots via browser APIs.

---

## 7. Known Limitations

- **Local Browser Storage Scope**: IndexedDB and `localStorage` data live strictly inside the student's current browser profile. Clearing browser site data or switching lab computers loses unsaved local progress unless the student exports a JSON backup first.
- **Standalone File (`file://`) Persistence**: Some browsers restrict or isolate IndexedDB across `file://` URLs; the app automatically falls back to `localStorage`, and hosting via `npm.cmd run preview` over `http://` provides the most reliable IndexedDB behavior.
- **Static Bundle Chunk Size**: Vite emits a standard >500 kB chunk-size notice because all 9 interactive labs, 10 curriculum topics, and 10 troubleshooting scenarios are bundled eagerly for single-file offline portability.
