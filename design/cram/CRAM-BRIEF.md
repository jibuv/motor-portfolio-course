# Brief: writing cram sheet episodes

The cram sheet is a Word revision companion to the course, in the style of the owner's template
(Motor Pricing Cram Sheet). The generator and layout are done; you write content files.

## What to write
One file per episode: `design/cram/epNN.json` (NN = 02 ... 16), following
`design/cram/ep01.json` exactly (the finished reference) and the schema at the top of
`tools/cram/build_cram.cjs`. Touch no other file except your own `epNN.json` files.

## Sources (read them; never invent)
- The episode itself: `src/content/epNN/*.js` (captions, More info notes, decisions, questions),
  `src/content/epNN/sheet.js` (cheat lines, the six sheet terms, `epNNGlossary`),
  `design/modules/NN-*.md` where it exists, and `SYLLABUS.md` section 8 for the episode.
- Figures: `design/bible-figures.json` (keys `tiny_book`, `scenarios`, `tiny_more`, `epNN`).
  Every number you write must appear there or follow from numbers there by the arithmetic you show.
  Show arithmetic with the rounded numbers as the course shows them (e.g. 1.08 × 1.05448 = 1.13884).

## Content rules
- **No page limit per episode.** Cover the whole episode: every main idea, formula, worked number,
  decision (as a WORKED EXAMPLE or KEY IDEA: the situation, the right call and why) and trap
  (WATCH OUT). Typically 1.5 to 3 pages: 25 to 45 blocks across the two column lists.
- Explain the maths in plain high-school terms, step by step, without skipping steps.
- Use all five box kinds across the episode: worked, watch, key, remember, try (each try box has an
  `answer`). At least one chart (ids `epNN-name`; types hbar, bar, line, waterfall; colour names
  navy, blue, gold, coral, green, grey, young, mature, families, prestige, premium, claims, expense,
  profit; give `texts` for value labels) and at least one small table where the episode has one.
- `key_terms`: exactly the six terms of the episode's sheet (sheet.js), definitions as in the course.
- `check`: three multiple-choice questions with three options each, and `answers` with reasons.
- `formulas`: every formula or rule the episode teaches, as [idea, formula or rule, example from the
  course with its numbers]. 4 to 10 rows.
- `in_this_chapter`: three short phrases. `subtitle`: one italic line. `station` and `title` as in
  `design/worlds.json`.
- British English, plain sentences, **bold** for key words. Real-world examples only as dated in the
  course (market and date). No company names except those the course itself quotes in a dated way.
- Small tables: at most 6 columns, short headers (abbreviate, e.g. "Pol.", "LR") so nothing wraps
  mid-word in a half-page column.

## Check before reporting
1. Each file parses: `node -e "JSON.parse(require('fs').readFileSync('design/cram/epNN.json','utf8'))"`.
2. Build to your own output so builders do not collide:
   `/tmp/claude-0/s/795608036463/scratchpad/guides/venv/bin/python tools/cram/charts.py`
   then `node tools/cram/build_cram.cjs <your scratch folder>/cram.docx`, then convert to PDF:
   `python3 /root/.claude/skills/synced/34569c5d-7b09-48dd-affc-bbf5547e218d_d72c489b-1741-4743-9590-b5fb8cb3964d/docx/scripts/office/soffice.py --headless --convert-to pdf --outdir <scratch> <scratch>/cram.docx`
   and `pdftoppm -jpeg -r 70 <scratch>/cram.pdf <scratch>/pg`. Look at your episodes' pages
   (combine several pages into one image to save effort) and fix anything clipped, overlapping or
   wrapping badly.
3. Recheck every number against `design/bible-figures.json`.

Report: per episode, the file, pages it takes, charts, and anything you could not verify.
