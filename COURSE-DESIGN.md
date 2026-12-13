# Course design

The owner's standing decisions about how a course looks and teaches. Part 1 applies to every
course built with this kit. Part 2 is filled in for this course, with the owner. If anything
here is unclear, ask the owner.

# Part 1: standing decisions (every course)

## The feel

**In the owner's words:** "modern, new age, highly visual, proper animations, colourful,
people shouldnt feel they are training, it should be like they are watching a movie,
interpersed with quizes and learning. dont follow the traditional style of layouts, go out of
the box." Proper animations explain each concept, and the maths is covered wherever needed.

## Decided by the owner

- **Self-study.** No trainer view, no logins, no shared score tracking.
- **As visual as possible.** The animation is the explanation, not decoration beside text.
- **Quiz-based, with application-level questions,** to confirm understanding, not recall.
- **Free navigation.** Any episode can be opened at any time. No pre-test, no locked episodes.
- **Completion tracking:** not started, studied, quiz passed.
- **A comprehensive quiz after each episode** (its finale): about 15 questions, roughly a third
  from earlier episodes, pass mark 80%, unlimited retries, fresh figures on every attempt. Each
  wrong answer shows why it is wrong and names the episode it came from.
- **Episodes build on each other.** One depth only, the deeper one: derivations and edge cases
  included; episodes are as long as the content needs.
- **No voice for now.** Captions only, written so a voice could be added later.
- **Fonts available on most PCs.** Nothing downloaded or embedded. One offline file.
- **Progress stored in the browser,** with export and import.

## Reading at the learner's pace (owner, after the first course)

- **Step mode is the default.** Autoplay moved on before learners had understood. Every page
  waits until the learner presses → (or the Next button); ← goes back a page. Autoplay is an
  option the learner can switch on.
- **Page numbers.** Every caption change is a page, numbered scene.beat (2.1, 2.2, …) and shown
  at all times, so the learner knows where they are and can move back and forth.
- **More info notes.** Captions are short (≤ 32 words), so some concepts are not covered in
  depth on the page. Wherever that is the case, the page carries a More info note (ⓘ button,
  key I): a fuller explanation in plain words, with the arithmetic shown step by step using
  the page's own numbers. Review every page for this before release.
- **Nothing over the picture.** No titles or controls over the scene; text never overlaps text.
- **Clicking an answer must not trap the keyboard:** after a choice, the film's keys work at once.
- **Introduce every named thing before using it** (the first course used its toy model's name
  before saying what it was).

## Teaching methods

- **Predict before reveal:** the learner commits to an answer before the visual plays.
- **Visuals that can be manipulated** (sliders, dials, editable numbers); some questions are
  answered by using the visual.
- **Varied question formats:** numeric entry, spot the error, rank or order, fill in a table,
  read a chart, short scenarios. Multiple choice is the minority. No free-text answers.
- **Judgement questions with incomplete information** ("what else would you need to know?").
- **One running case:** a small worked example that can be calculated by hand, reused in every
  episode, plus real-world material for practice.
- **The maths is animated.** Formulas build on screen term by term, with real numbers.
- **Each episode ends with a one-page cheat sheet.**
- **A traps and failures episode:** classic mistakes as cases to diagnose.

## Beyond the episodes

- **The Lab:** build-from-scratch exercises on the running case, and hands-on guides.
- **The Forum:** a graded case bank of 15–20 real cases with model answers (short real quotes
  with links, never invented), and a capstone that applies everything to one real situation.
- **The Index:** a searchable glossary, every term linked to its episode.
- **Results:** weak topics, and spaced review (missed questions return after a week and a month).

## The film concept

- **Full-screen scenes, no course chrome** beyond a slim bar at the bottom. Each episode is a
  film of animated scenes with captions.
- **A story for the course;** the home screen is a place in that story (a journey map), not a menu.
- **Quizzes are part of the film:** a scene stops at a decision, the learner acts on the picture
  itself, and the consequence plays out. Decisions must not be guessing games.
- **Each episode has its own colour world;** colour means the same thing throughout an episode.
- **Quality floor:** captions always on screen, full keyboard control, a reduced-motion setting.

## Dropped (do not bring back without asking)

Role-specific tracks; a diagnostic pre-test; locked episodes; explain-it-back written
answers; two depths per episode; a limit on episode length.

# Part 2: this course (fill in with the owner)

- **Subject and goal:** Motor insurance portfolio management (private car, insurer side). The
  learner can own a motor book's results: read its numbers at every cadence, explain every
  movement as volume, price, mix or claims, tell signal from noise, choose and implement the
  right lever, measure its effect, and report to management and committees (`SYLLABUS.md`).
- **Learner and starting level:** analysts and actuaries moving into portfolio, product or
  trading roles; pricing, reserving, underwriting and product staff. They have taken the pricing
  and reserving courses: those terms are used freely and not re-taught.
- **The running example (small, hand-calculable, reused everywhere):** the Tiny Book: four
  segments (young drivers, mature drivers, families, prestige cars), 8,500 policies, premium
  5,150,000, expected claims 3,114,000, expenses and commission 30%. Amounts in neutral
  "currency units". Computed by `tools/bible/` from the owner's `tiny_book.py`.
- **The story / home-screen journey:** a year in the life of the Tiny Book's portfolio manager;
  the home screen is a calendar map of that trading year with 16 stations on the trading floor
  (The Desk, The Ledger, ... The Horizon).
- **Real-world material for the Lab and the Forum, and who supplies it:** public sources only
  (insurers' annual reports and results presentations, regulator publications, industry
  statistics, inflation and repair-cost indices), found and logged with URL and date by the
  builder; the public French motor datasets (`freMTPL2freq`, `freMTPL2sev`) for trend work;
  simulated trading data (labelled "simulated") and a simulated capstone year.
- **Anything the owner adds or overrides from Part 1:** market-neutral (no market-specific
  material added; existing dated examples kept and labelled); Python notebooks optional and
  light; 16 episodes (owner decisions 2026-12-13).
