# Brief for episode builders (Episodes 2-16)

You build complete episodes of a film-style self-study course, **Motor Insurance Portfolio
Management**, on an existing engine. Episodes 1, 2, 3, 5, 6, 8, 9, 11, 12, 14 and 15 are built, reviewed and registered: they are your
references (Episode 1 is the cleanest small example; Episodes 5, 6 and 12 show sliders and
showpieces). Copy their structure, quality and conventions exactly, and reuse their figures
(`bibleFigures.epNN`) where your episode refers back to them.

## Read first (in this order)
1. `SYLLABUS.md` section 8: your episodes' purpose, topics, numbers, showpiece, decisions, quiz
   focus, traps and terms. Section 14 is the concept spine; section 4 is the Tiny Book.
2. `COURSE-DESIGN.md` Part 1 (how the course looks and teaches) and `design/00-course-bible.md`
   (rules, the story, figures by episode, plants and payoffs).
3. `ENGINE.md` (scene contract, widgets, quiz formats, More info, cheat sheet).
4. Episode 1, all of it: `src/content/ep01/*.js`, `tools/bible/figures_ep01.py`,
   `tests/unit/content/ep01/episode.test.js`, `tests/unit/tools/bible/test_figures_ep01.py`.
5. Shared helpers: `src/content/shared/tiny_book_draw.js` (tbMoney, tbPct, tbNum, tbSegments,
   tbTile, tbBars, tbStack, tbLineChart, tbArrow), `src/content/shared/scene_draw.js`
   (sceneText, sceneFadeIn, sceneFadeOut, scenePill), formulas in `src/domain/formula/` and
   `src/interfaces/formula/formula_draw.js` (formulaDraw, formulaHide, formulaBuild, formulaReveal).
6. Figures: `tools/bible/tiny_book_model.py`, `tiny_book_scenarios.py`, `tiny_book_more.py`
   (shared channels and claims by cover: USE these, do not invent other channel or cover figures),
   and `design/bible-figures.json` (keys `tiny_book`, `scenarios`, `tiny_more`, `ep01`).
7. `LEARNINGS.md` (engine and SVG pitfalls).

## What to produce, per episode NN (files you own; touch nothing else)
- `design/modules/NN-<slug>.md`: a short module design (purpose, outcomes, colour meanings,
  scenes with captions, decisions, quiz plan, sheet). Template: `design/modules/00-TEMPLATE.md`.
- `tools/bible/figures_epNN.py` with `extra() -> dict`: every new figure the episode shows,
  computed from the Tiny Book modules (import from tiny_book_model / tiny_book_scenarios /
  tiny_book_more). Then `python3 tools/bible/make_figures.py` (it merges plug-ins into key `epNN`).
- `tests/unit/tools/bible/test_figures_epNN.py`: reconcile tests (parts sum to totals; derived
  figures equal the arithmetic on the rounded numbers shown beside them).
- `src/content/epNN/`: `epNN_world.js` (pictures shared by its scenes), 3-5 scene files of 2-4
  scenes each, `questions_*.js` + `questions.js`, `sheet.js`, `episode.js`.
- `tests/unit/content/epNN/episode.test.js`:
  ```js
  import { epNNEpisode } from "../../../../src/content/epNN/episode.js";
  import { epNNQuestions } from "../../../../src/content/epNN/questions.js";
  import { episodeChecks } from "../episode_checks.js";
  episodeChecks(epNNEpisode, { ownQuestions: epNNQuestions, minOwn: 10 });
  ```
The colour world CSS already exists (`src/interfaces/styles/epNN.css`, see `design/worlds.json`).

## Episode contract
- `episode.js` exports `epNNEpisode = { id: "epNN", number: N, title: <as in episodes.js>,
  world: "epNN", background: <bg from design/worlds.json>, scenes, quiz, sheet }` with
  `quiz: [...epNNQuestions, ...courseReviewGenerators(N)]`, importing
  `courseReviewGenerators` from `../course/review_picks.js` (the integrator registers banks there).
- `questions.js` exports `epNNQuestions`: exactly **10** own generators, ids `epNN-q01`...
- `sheet.js` exports the cheat lines, the six sheet terms and `epNNGlossary` (every term the
  episode introduces per the spine, each `{ term, definition }`), as Episode 1 does.

## Rules (tests enforce most; the rest you check by looking)
- **Scenes:** at least 7 scenes including at least **3 decisions** (kind "decision"); 25-40 pages
  per episode. Scene ids `epNN-s1`, `epNN-d1`... Every top-level JS name prefixed `epNN`
  (`ep05PriceWalkState`), unique across the project. Files under ~200 lines.
- **The animation is the explanation:** each page shows something moving that carries the idea
  (bars growing, blocks reshuffling, formulas building term by term with real numbers, lines
  drawing). Use the episode's showpiece from the syllabus. Not text slides.
- **Captions:** at most 32 words, plain British English, no "module", "lesson", "slide",
  "next episode/scene". Every named thing introduced before it is used.
- **Figures:** every number shown comes from `bibleFigures` via template strings, never typed by
  hand (structural constants such as 100, or the 30% cost ratio, are fine). Shown arithmetic must
  check with the rounded numbers on screen (bible rule 2 and section 1 rule 5).
- **Course-wide colours:** segments `--tone-young`, `--tone-mature`, `--tone-families`,
  `--tone-prestige`; money `--tone-premium`, `--tone-claims`, `--tone-expense`, `--tone-profit`;
  `--tone-plan` reference lines; `--tone-noise` bands. World accents via `var(--colour-teal)`,
  `--colour-amber`, `--colour-ember`, `--colour-plum`, `--colour-lime-gold`.
- **Layout:** stage 1600 x 900; all artwork above y = 680 (captions sit below); nothing overlaps
  anything; text never runs off the stage. Font size through `style` (sceneText does it).
- **Rebuildable pages:** `setup(ctx)` draws the starting picture and resets the scene's state
  object; beats draw only through `ctx`. Going back replays earlier beats instantly, so a beat must
  not depend on timing. Animations keep their end state (fill forwards).
- **Decisions:** "diagnose, then reveal". The learner has seen everything needed; a wrong answer
  shows a hint (`ctx.hint`) and asks again (loop as in `ep01/scenes_book.js`). Choice options:
  `{id, label, x, y, width, height}`; keep labels short enough for their box (about 30 px per
  character at the default size: 1200 wide fits about 60 characters). Drag tokens use a large
  fixed font: labels at most 16 characters, token width about 420, items placed by centre,
  targets by top-left (see `ep01/scenes_people.js`). Sliders, dials and marker widgets are in
  ENGINE.md: use at least one manipulable visual in a showpiece episode (4, 5, 6, 7, 11, 12).
- **More info:** on a third to two thirds of pages; 15-260 words; plain words with the arithmetic
  step by step using the page's own numbers (from bibleFigures).
- **Quiz:** 10 own generators `(rng) => Question`, fresh numbers each sitting, varied formats
  (numeric, choice, multiSelect, order, table, spotError; multiple choice a minority), at least
  two application or judgement questions, at least **two with a `picture`** (pictures allowed only
  on numeric, choice and multiSelect; a numeric picture must not print the answer). Every choice
  option has a `why`; every question has an `explain` with the worked arithmetic. Each question
  must mark its own `answer` correct (compute the answer rounded to what the tolerance expects).
- **Cheat sheet:** exactly 6 lines and 6 terms (more overflows).
- **Term order:** `python3 tools/checks/term_order.py` must report 0 early terms. Your files may
  only use spine terms introduced in your episode or earlier. Watch common words that are spine
  terms: cut, trigger, tolerance (in prose), quote, sales, decline, referral, retention rate,
  elasticity, mix (ep2+), commission (ep2+), loading, override, recovery, theft, windscreen, budget,
  forecast, assumption, scenario, sensitivity, variance, tenure, cohort, add-on, capital, layer,
  concentration, complaint, sign-off, telematics. Terms assumed from earlier courses (loss ratio,
  frequency, severity, loss cost, IBNR, ultimate loss ratio, claims inflation, excess, GLM,
  credibility, relativity, base rate, rating factor) may be used anywhere.
- **Real world:** market-neutral. Only the dated examples already in the syllabus (for example the
  UK's 2022 rule that renewal prices may not exceed the equivalent new-business price; the EU's 2012
  ban on gender-based pricing; the UK's 2023 Consumer Duty), each labelled with market and date.
  No invented statistics, no company or product names in scenes ("a rival", "a partner").
- **No new dependencies.** Python standard library, plain ES modules.

## Extra check: the overlap scanner
`node tools/probes/overlap_scan.cjs <your build> <dir> <every scene id>` reports text that overlaps,
runs off the stage or reaches the caption zone, page by page (writes issues.tsv and screenshots of
flagged pages). Run it on every scene; fix everything real (a hidden title under an opaque shape is
a known false alarm).

## Checking your work (do all of it, for every episode, before reporting)
1. `node --test tests/unit/content/epNN/` and `sh tools/run_python_tests.sh` pass.
2. `python3 tools/checks/term_order.py` reports 0 early terms.
3. **Private build** (other builders work in the same tree at the same time; never edit shared
   registration files): copy `src` to your scratch folder, register your episodes in the COPY
   (`content/course/catalogue.js` coursePlayableEpisodes, `episodes.js` courseBuiltIds,
   `review_picks.js` banks), then
   `python3 build/build.py --src <copy> --out <scratch>/index.html`, then
   `node tools/probes/page_shots.cjs <scratch>/index.html <shots dir> <every scene id>`.
4. **Look at every page screenshot** (Read the PNGs). Fix every overlap, clipped label, empty or
   static page, text over the caption zone, and any picture that disagrees with its caption.
   `pages.tsv` lists anything off the stage. Re-shoot after fixing.
5. Also screenshot the cheat sheet (`#sheet=epNN`) and a few quiz questions in the copy build.

## Do not touch
`src/content/course/*`, `src/content/shared/*`, `src/interfaces/**` (except reading),
`tests/unit/content/episode_checks.js`, `tools/checks/*`, other episodes' folders, `TODO.md`,
`LEARNINGS.md`, `SYLLABUS.md`, the bible document, git (no commits). If you think a shared file
needs a change, say so in your report instead.

## Report back
Per episode: files written, scene ids in order, page count, decisions, question formats, figures
added (keys), anything you could not resolve, and suggested lines for `LEARNINGS.md`.
