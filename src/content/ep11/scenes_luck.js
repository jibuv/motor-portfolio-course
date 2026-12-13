/**
 * scenes_luck.js — Episode 11, scene 7 and decision 2: reading the price test. Each group's
 * conversion wobbles by its standard error, the gap's error combines both (square, add, square
 * root), and the rule of about 2 standard errors; then the learner reads the small test, and a
 * larger test settles it.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbPct } from "../shared/tiny_book_draw.js";
import { fRow, fNum, fOp, fText, fSqrt, fSup } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaHide, formulaBuild } from "../../interfaces/formula/formula_draw.js";
import { ep11Backdrop } from "./ep11_world.js";

const ep11S = bibleFigures.ep11.small_test;
const ep11B = bibleFigures.ep11.big_test;
const ep11LineX = 260;
const ep11LineW = 1000;
const ep11Pts = (v) => ep11LineX + v * ep11LineW;
const ep11P = tbNum(ep11S.control_pct / 100, 2);
const ep11Q = tbNum(1 - ep11S.control_pct / 100, 2);
const ep11LuckState = { bars: null, f: [], line: null, band: null, bandText: null, marker: null };

/** The number line of the gap in points, with a 2-standard-error band (hidden). */
function ep11GapLine(ctx, se) {
  const g = ctx.el("g", { style: "opacity: 0" });
  ep11LuckState.band = ctx.el("rect", { x: ep11Pts(0), y: 560, width: 2 * se * ep11LineW, height: 50, style: "fill: var(--tone-noise)" }, g);
  ep11LuckState.bandText = sceneText(ctx, g, `luck can reach here: 2 × ${tbNum(se, 2)} = ${tbNum(2 * se, 2)}`, ep11Pts(0) + 12, 548, { size: 22, cls: "scene-note" });
  ctx.el("line", { x1: ep11Pts(0), y1: 610, x2: ep11Pts(1.2), y2: 610, class: "tb-axis" }, g);
  for (const v of [0, 0.4, 0.8, 1.2]) sceneText(ctx, g, tbNum(v, 1), ep11Pts(v), 640, { anchor: "middle", size: 22 });
  sceneText(ctx, g, "gap, points", ep11Pts(1.2), 590, { anchor: "end", size: 22, cls: "scene-note" });
  ep11LuckState.marker = ctx.el("g", { style: "opacity: 0" }, g);
  return g;
}

/** Put the gap marker on the line. */
function ep11Mark(ctx, gap) {
  ep11LuckState.marker.replaceChildren();
  ctx.el("line", { x1: ep11Pts(gap), y1: 556, x2: ep11Pts(gap), y2: 615, style: "stroke: var(--colour-amber); stroke-width: 6" }, ep11LuckState.marker);
  sceneText(ctx, ep11LuckState.marker, `gap ${tbNum(gap, 2)}`, ep11Pts(gap) + 12, 600, { size: 24 }).style.fill = "var(--colour-amber)";
}

/** Two conversion bars, control (teal) and treated (plum). */
function ep11TestBars(ctx, t) {
  const g = ctx.el("g", { style: "opacity: 0" });
  [["Control", t.control_pct, t.control_sales, 120, "teal"], ["Treated", t.treated_pct, t.treated_sales, 330, "plum"]].forEach(([label, v, n, x, tone]) => {
    const h = v * 90;
    ctx.el("rect", { x, y: 420 - h, width: 150, height: h, rx: 10, style: `fill: var(--colour-${tone})` }, g);
    sceneText(ctx, g, `${tbMoney(n)} · ${tbPct(v, 2)}`, x + 75, 406 - h, { anchor: "middle", size: 26 });
    sceneText(ctx, g, label, x + 75, 456, { anchor: "middle", size: 26 }).style.fill = `var(--colour-${tone})`;
  });
  sceneText(ctx, g, `sales from ${tbMoney(t.n)} quotes each`, 80, 100, { size: 24, cls: "scene-note" });
  return g;
}

/** Scene 7 picture: the small test's bars, three formulas and the gap line. */
function ep11LuckSetup(ctx) {
  ep11Backdrop(ctx);
  ep11LuckState.bars = ep11TestBars(ctx, ep11S);
  const trees = [
    fRow([fText("error", { id: "a0" }), fOp("=", { id: "a1" }), fSqrt(fRow([fText("p × (1 − p) ÷ n")]), { id: "a2" })]),
    fRow([fText("control", { id: "b0" }), fOp("=", { id: "b1" }), fSqrt(fRow([fNum(`${ep11P} × ${ep11Q} ÷ ${tbMoney(ep11S.n)}`)]), { id: "b2" }), fOp("=", { id: "b3" }), fNum(`${tbNum(ep11S.control_se, 2)} points`, { id: "b4", tone: "profit" })]),
    fRow([fText("treated", { id: "c0" }), fOp("=", { id: "c1" }), fNum(`${tbNum(ep11S.treated_se, 2)} points`, { id: "c2", tone: "profit" })]),
    fRow([fText("gap", { id: "d0" }), fOp("=", { id: "d1" }), fSqrt(fRow([fSup(fNum(tbNum(ep11S.control_se, 2)), fNum("2")), fOp("+"), fSup(fNum(tbNum(ep11S.treated_se, 2)), fNum("2"))]), { id: "d2" }), fOp("=", { id: "d3" }), fNum(`${tbNum(ep11S.se, 2)} points`, { id: "d4", tone: "profit" })]),
  ];
  ep11LuckState.f = trees.map((tree, i) => {
    const drawing = formulaDraw(ctx, tree, { x: 620, y: 140 + i * 100, size: 34 });
    const ids = [...drawing.parts.keys()];
    formulaHide(drawing, ids);
    return { drawing, ids };
  });
  ep11LuckState.line = ep11GapLine(ctx, ep11S.se);
}

const ep11Build = (ctx, i) => formulaBuild(ctx, ep11LuckState.f[i].drawing, ep11LuckState.f[i].ids, { each: 260 });

/** Episode 11, scene 7. */
export const ep11Scene7 = {
  id: "ep11-s7",
  title: "Real, or luck?",
  kind: "film",
  setup: ep11LuckSetup,
  beats: [
    {
      caption: `After ${tbMoney(ep11S.n)} quotes each, the control group bought ${tbMoney(ep11S.control_sales)} policies (${tbPct(ep11S.control_pct, 2)}), the treated group ${tbMoney(ep11S.treated_sales)} (${tbPct(ep11S.treated_pct, 2)}). A gap of ${tbNum(ep11S.gap_pts, 2)} points. Real, or luck?`,
      run: (ctx) => sceneFadeIn(ctx, ep11LuckState.bars, 600),
    },
    {
      caption: `A rate from n quotes wobbles by its standard error: the square root of p × (1 − p) ÷ n. For the control group that is ${tbNum(ep11S.control_se, 2)} points.`,
      run: async (ctx) => { await ep11Build(ctx, 0); await ep11Build(ctx, 1); },
      more: [
        "Think of each quote as a coin that lands \"buy\" with chance p. Count many and the share that buys wobbles around p; the wobble shrinks as you count more. Its typical size, the standard error, is the square root of p × (1 − p) ÷ n.",
        `Control: p = ${ep11P}, so 1 − p = ${ep11Q}. ${ep11P} × ${ep11Q} = ${tbNum((ep11S.control_pct / 100) * (1 - ep11S.control_pct / 100), 4)}; ÷ ${tbMoney(ep11S.n)} = ${tbNum(((ep11S.control_pct / 100) * (1 - ep11S.control_pct / 100)) / ep11S.n, 8)}; square root = ${tbNum(Math.sqrt(((ep11S.control_pct / 100) * (1 - ep11S.control_pct / 100)) / ep11S.n), 4)}, that is ${tbNum(ep11S.control_se, 2)} percentage points.`,
      ].join("\n\n"),
    },
    {
      caption: `Treated: ${tbNum(ep11S.treated_se, 2)} points. The gap wobbles by both together, like Pythagoras: square, add, square root. √(${tbNum(ep11S.control_se, 2)}² + ${tbNum(ep11S.treated_se, 2)}²) = ${tbNum(ep11S.se, 2)} points.`,
      run: async (ctx) => { await ep11Build(ctx, 2); await ep11Build(ctx, 3); },
      more: `Treated: p = ${tbNum(ep11S.treated_pct / 100, 3)}, so √(${tbNum(ep11S.treated_pct / 100, 3)} × ${tbNum(1 - ep11S.treated_pct / 100, 3)} ÷ ${tbMoney(ep11S.n)}) = ${tbNum(ep11S.treated_se, 2)} points. The two groups wobble independently, so their errors combine like the sides of a right-angled triangle: ${tbNum(ep11S.control_se, 2)}² + ${tbNum(ep11S.treated_se, 2)}² = ${tbNum(ep11S.control_se ** 2, 4)} + ${tbNum(ep11S.treated_se ** 2, 4)} = ${tbNum(ep11S.control_se ** 2 + ep11S.treated_se ** 2, 4)}, and its square root is ${tbNum(ep11S.se, 2)}. The gap's error is bigger than either group's, but less than their sum.`,
    },
    {
      caption: `The rule: a gap beyond about 2 standard errors is rarely luck, roughly 1 time in 20. Remember the month of ${bibleFigures.scenarios.noise.high_month} claims, ${tbNum(bibleFigures.ep11.noise_sds, 2)} standard deviations high.`,
      run: (ctx) => sceneFadeIn(ctx, ep11LuckState.line, 600),
      more: `Chance alone pushes a gap beyond 2 standard errors only about 1 time in 20. So divide the gap by its standard error: below about 2, luck could have done it; above, the effect is probably real. Here luck reaches about 2 × ${tbNum(ep11S.se, 2)} = ${tbNum(2 * ep11S.se, 2)} points, the shaded band. In Episode 3 the young drivers' month of ${bibleFigures.scenarios.noise.high_month} claims was ${tbNum(bibleFigures.ep11.noise_sds, 2)} standard deviations high: right at the edge.`,
    },
  ],
};

const ep11D2Options = [
  { id: "yes", label: "Roll out: the treated group bought less", x: 200, y: 250, width: 1200, height: 76 },
  { id: "notyet", label: "Not yet: the gap is about 1 standard error", x: 200, y: 340, width: 1200, height: 76 },
  { id: "drop", label: "Drop the rise: price made no difference", x: 200, y: 430, width: 1200, height: 76 },
];
const ep11D2Hints = {
  yes: `Compare the gap with its wobble: ${tbNum(ep11S.gap_pts, 2)} ÷ ${tbNum(ep11S.se, 2)}. Is that beyond about 2?`,
  drop: "A gap inside the noise does not prove no effect either: this test is too small to tell.",
};
const ep11D2State = { group: null, head: null };

/** Decision 2: the small test's figures, the gap line and three choices. */
function ep11D2Setup(ctx) {
  ep11Backdrop(ctx);
  ep11D2State.head = sceneText(ctx, ctx.root, `Gap ${tbNum(ep11S.gap_pts, 2)} points · standard error ${tbNum(ep11S.se, 2)} points · ${tbMoney(ep11S.n)} quotes each`, 800, 150, { anchor: "middle", size: 34 });
  ep11GapLine(ctx, ep11S.se).style.opacity = "1";
  ep11D2State.group = ctx.el("g", {});
}

/** Ask until the learner reads the small test as inconclusive. */
async function ep11D2Ask(ctx) {
  for (;;) {
    ep11D2State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep11D2State.group, prompt: "Roll out on this evidence?", options: ep11D2Options, answer: "notyet" });
    if (chosen === "notyet") return;
    ctx.hint(ep11D2Hints[chosen], 4500);
    await ctx.wait(4500);
  }
}

/** Episode 11, decision 2. */
export const ep11Decision2 = {
  id: "ep11-d2",
  title: "Reading the test",
  kind: "decision",
  setup: ep11D2Setup,
  beats: [
    {
      caption: `The test so far: a gap of ${tbNum(ep11S.gap_pts, 2)} points, with a standard error of ${tbNum(ep11S.se, 2)} points. Do you roll out on this evidence?`,
      run: (ctx) => ep11D2Ask(ctx),
    },
    {
      caption: `${tbNum(ep11S.gap_pts, 2)} ÷ ${tbNum(ep11S.se, 2)} = ${tbNum(ep11S.ses, 1)} standard errors: inside the band, where luck easily reaches. Keep the test running.`,
      run: async (ctx) => { ep11D2State.group.replaceChildren(); ep11Mark(ctx, ep11S.gap_pts); await sceneFadeIn(ctx, ep11LuckState.marker, 500); },
    },
    {
      caption: `At ${tbMoney(ep11B.n)} quotes each: ${tbPct(ep11B.control_pct, 2)} against ${tbPct(ep11B.treated_pct, 2)}. Gap ${tbNum(ep11B.gap_pts, 2)}, error ${tbNum(ep11B.se, 2)}: ${tbNum(ep11B.ses, 1)} standard errors. Real, and just what elasticity ${tbNum(bibleFigures.ep11.impact.nb_elasticity, 0)} predicted.`,
      run: async (ctx) => {
        ep11D2State.head.textContent = `Gap ${tbNum(ep11B.gap_pts, 2)} points · standard error ${tbNum(ep11B.se, 2)} points · ${tbMoney(ep11B.n)} quotes each`;
        await ctx.animate(ep11LuckState.band, [{ width: `${2 * ep11S.se * ep11LineW}px` }, { width: `${2 * ep11B.se * ep11LineW}px` }], { duration: 900 });
        ep11LuckState.band.setAttribute("width", 2 * ep11B.se * ep11LineW);
        ep11LuckState.bandText.textContent = `luck can reach here: 2 × ${tbNum(ep11B.se, 2)} = ${tbNum(2 * ep11B.se, 2)}`;
        ep11Mark(ctx, ep11B.gap_pts);
      },
      more: `Five times the quotes makes each error √5 ≈ 2.2 times smaller: control √(${tbNum(ep11B.control_pct / 100, 2)} × ${tbNum(1 - ep11B.control_pct / 100, 2)} ÷ ${tbMoney(ep11B.n)}) = ${tbNum(ep11B.control_se, 2)} points, treated ${tbNum(ep11B.treated_se, 2)}, gap √(${tbNum(ep11B.control_se, 2)}² + ${tbNum(ep11B.treated_se, 2)}²) = ${tbNum(ep11B.se, 2)}. ${tbNum(ep11B.gap_pts, 2)} ÷ ${tbNum(ep11B.se, 2)} = ${tbNum(ep11B.ses, 1)}, beyond 2. The treated group's ${tbPct(ep11B.treated_pct, 2)} matches elasticity ${tbNum(bibleFigures.ep11.impact.nb_elasticity, 0)}'s prediction (${tbPct(bibleFigures.scenarios.elasticity.base_conversion_pct, 2)} → ${tbPct(bibleFigures.ep11.predicted_conversion_pct, 2)}), so the impact assessment holds and the rise can go to everyone.`,
    },
  ],
};
