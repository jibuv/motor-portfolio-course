# Motor Insurance Portfolio Management

A film-style, self-study course on running a motor insurance book: sixteen animated episodes
following one portfolio manager through a trading year with **the Tiny Book**, a small motor
book of 8,500 policies in four segments that you can check by hand.

Open `dist/index.html` in a browser (one offline file, nothing to install). Use → to step
through pages, ← to go back, and I for the More info note on any page.

## What is inside

| Part | What it holds |
|---|---|
| 16 episodes | From The Desk (the job) to The Horizon (what is changing, and the classic failures). Each has animated scenes, at least three decisions, More info notes, a 15-question quiz with fresh figures every attempt (pass mark 80%) and a cheat sheet. |
| The Lab | Four build-from-scratch exercises on the Tiny Book, and four hands-on Python guides (pandas, Matplotlib, JupyterLab, the public French motor dataset). |
| The Forum | A case bank quoting real public sources, and a capstone: a simulated year of six events to diagnose. |
| The Index | A searchable glossary; every term links to the episode that introduces it. |
| Results | Scores, weak topics and spaced review. |

## For maintainers

- Build: `python3 build/build.py` writes `dist/index.html`.
- Tests: `npm test` (Node 20 or 22) and `sh tools/run_python_tests.sh`.
- Figures: `python3 tools/bible/make_figures.py`. Every number on screen comes from
  `tools/bible/` (the Tiny Book model, its scenarios, per-episode plug-ins); none is typed by hand.
- Term order: `python3 tools/checks/term_order.py` (no term before the episode that teaches it).
- Design documents: `SYLLABUS.md`, `COURSE-DESIGN.md`, `design/00-course-bible.md`,
  `design/modules/`, `ENGINE.md`. The original kit handover is in `KIT-HANDOVER.md`.
