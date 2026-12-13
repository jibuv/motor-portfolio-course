# TODO - Motor Insurance Portfolio Management course

## Goal
Build the 16-episode, film-style, self-study course "Motor Insurance Portfolio Management" on
the course kit: every figure from the Tiny Book script, no term before its episode, step mode,
More info notes, a 15-question quiz and cheat sheet per episode, plus The Index, The Lab, The
Forum (case bank + capstone) and Results. One offline file: `dist/index.html`.

## Owner decisions (2026-12-13)
1. **Market:** market-neutral. Owner (2026-12-13): "no need to add indian or uae material".
   The syllabus's existing dated examples (UK, EU) stay, labelled with market and date.
2. **Products:** private cars only (no fleet, commercial vehicles, motorcycles or two-wheelers;
   these are mentioned only as "out of scope" where a learner would wonder).
3. **Role:** insurer-side portfolio manager.
4. **Case bank:** real public sources (annual reports, results presentations, regulator
   publications, industry statistics); the capstone uses simulated data.
5. **Python:** notebooks optional and light (pandas, matplotlib), not assessed.
6. **Syllabus:** the owner's 16-episode syllabus is the base, with the term-order fixes below.
7. **Currency:** the Tiny Book stays in neutral "currency units" (not AED or INR), so it fits
   any market (approved 2026-12-13).

## Environment lock
- **Python:** 3 (standard library only); no virtual environment needed or found.
- **Node:** 22.23 (built-in test runner). Chromium + Playwright for page screenshots.
- **Entry points:** `python3 build/build.py`, `npm test`, `sh tools/run_python_tests.sh`,
  `python3 tools/checks/term_order.py`, `node tools/probes/page_shots.cjs`.
- **Status:** the engine builds and all tests pass (checked 2026-12-13).
- No new dependencies without the owner's approval.

## Project layout
As delivered by the kit (see `ENGINE.md`): `src/{domain,application,infrastructure,interfaces,
schemas,content}`, `tests/` mirroring `src/`, `tools/{bible,checks,probes}`, `design/`,
`dist/` (generated). Episode content in `src/content/epNN/`; per-episode figures in
`tools/bible/figures_epNN.py`. Files kept under ~200 lines.

## Tasks

### 0. Keeping the work safe
- [x] GitHub repository (owner's choice): set it up, commit and push after each task.
  - [x] Local git repository and first commit.
  - [x] Owner created `jibuv/motor-portfolio-course`; attached and pushed 2026-12-13.
        Note: each push needs the owner's permission in this session.

### 1. Decisions and syllabus
- [x] Fill `COURSE-DESIGN.md` Part 2 with the decisions above.
- [x] Replace the template `SYLLABUS.md` with the owner's syllabus, then apply the fixes:
  - [x] Term order: introduce **segment** and **channel** (basic meaning) in Ep 1-2; add a
        short **mix** introduction in Ep 2 (Ep 6 keeps the depth: price-volume-mix,
        adverse selection); move **claims inflation** to "assumed from pricing"; reword Ep 1's
        numbers so **combined ratio** is named in Ep 2; reword **conversion** in Ep 3.
  - [x] Spine gaps: add sales (4), growth strategy (6), assumption (12).
  - [x] Section 16 open questions marked as answered.
- [x] Owner approves the revised syllabus (checkpoint).

### 2. Course bible
- [x] Move `tiny_book.py` into `tools/bible/` as modules (book model, scenarios), each <200 lines.
- [x] Wire it into `make_figures.py`; generate `bible-figures.json` and `figures.js`.
- [x] Reconcile tests (`tests/unit/tools/bible/`): segment sums equal book totals, price walk
      multiplies exactly, rounding rule (figures shown are computed from the rounded numbers beside them),
      scenes say which book (before or after the mix shift) they use.
- [x] Fill `tools/checks/spine.py` from the revised spine; write the spine table into the bible.
- [ ] Dated real-world data (`design/real-world-data.md`): moved to each episode that uses it
      (Eps 5, 7, 8, 13, 15, 16), so sources are found when the scene that needs them is designed.
- [x] Bible document: story and map (16 stations), running example, plants and payoffs.

### 3. Look and feel
- [x] Visual design plan: a colour world for each of the 16 episodes, the trading-floor calendar map, motion rules.
- [x] Engineering brief: shared scene parts for the Tiny Book (segment blocks, funnel, gauges).

### 4. Pilot (checkpoint)
- [x] Episode 1 (The Desk) end to end, including the Tiny Book introduction page and the home map.
- [x] Screenshots of every page reviewed; owner reviews the look before the rest is built.

### 5. Episodes 2-16, one at a time (each: design → scenes → More info → 15 questions →
cheat sheet → register → tests, term check, build, page screenshots → status to owner)
- [x] Ep 2 The Ledger   - [x] Ep 3 The Control Room   - [x] Ep 4 The Funnel
- [x] Ep 5 The Price Board   - [x] Ep 6 The Mixing Room   - [x] Ep 7 The Claims Floor
- [x] Ep 8 The Window   - [x] Ep 9 The Gate   - [x] Ep 10 The Partners' Room
- [x] Ep 11 The Lever Room   - [x] Ep 12 The Planning Table   - [x] Ep 13 The Customer Lounge
- [x] Ep 14 The Vault   - [x] Ep 15 The Committee Room   - [x] Ep 16 The Horizon

### 6. Beyond the episodes
- [x] The Index (glossary from every sheet plus dated extra terms).
- [x] The Lab: 4 build-from-scratch exercises, 4 guides (commands checked against official docs).
- [x] The Forum: 15-20 real cases, every quote logged with URL and date.
- [x] Capstone: a year of simulated Tiny Book trading, released month by month.

### 7. Release
- [ ] Page-by-page review of the whole course by eye (automated overlap scan done on every scene; sampled by eye).
- [x] Full checks; `CHANGELOG.md`; `LEARNINGS.md`.
- [ ] Push to GitHub when the owner says.

## Discovered Tasks
- [x] Term check found 6 more early terms in the syllabus (commission, customer outcomes, excess,
      add-on): reworded or moved; checker now reports 0 early terms on all 16 episodes.
- [x] Rounding rule corrections: year-2 loss ratio 67.8% (not 67.7%); mix factor shown as 1.05448.
- [x] Kit's term-order test pointed at real spine terms.

## Notes & Risks
- **Market facts must be verified:** nothing real-world goes on screen without a dated source;
  this needs web access from this environment (to be checked in task 2).
- **Scale:** 16 episodes is large. Episodes are built one at a time; running several agents
  side by side (PLAYBOOK) only if the owner asks for it.
- **Temporary container:** everything is pushed to GitHub after each task (task 0).
- **Rule note:** before this plan, only the kit's own unpack, build, test and figure scripts
  were run (as its README instructs); nothing else was changed.
