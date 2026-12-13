/**
 * scenes_chart.js — Episode 3, scene 4 and decision 2: signal or noise. A control chart of
 * young drivers' monthly claim counts (simulated), the Poisson standard deviation, ±2 and ±3 sd
 * bands, February's 25 claims at 2.04 sd, a small segment's noisier count; then the call: act,
 * watch another month, or ignore it.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbNum, tbLineChart } from "../shared/tiny_book_draw.js";
import { fNum, fOp, fRow, fSqrt, fText, fParen } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep03Wall } from "./ep03_world.js";

const ep03C = bibleFigures.ep03.chart;
const ep03S = bibleFigures.ep03.small;
const ep03N2 = (v) => tbNum(v, 2);
const ep03Py = (v) => 560 - (v / 32) * 410;

/**
 * The control chart: a ±3 sd band (own rect, behind), the chart with its ±2 sd band, the
 * expected line and the simulated months, limit labels, February's point and its gap.
 *
 * @param {Object} ctx The scene context.
 * @returns {Object} Handles, all hidden except the axes.
 */
function ep03ChartBuild(ctx) {
  const all = ctx.el("g", {});
  const band3 = ctx.el("rect", { x: 160, y: ep03Py(ep03C.upper_3sd), width: 1100, height: ep03Py(ep03C.lower_3sd) - ep03Py(ep03C.upper_3sd), style: "fill: var(--tone-noise); opacity: 0" }, all);
  const sim = ep03C.simulated.map((v, i) => [i, v]);
  const chart = tbLineChart(ctx, all, { x: 160, y: 150, w: 1100, h: 410, xMin: 0, xMax: 13, yMin: 0, yMax: 32,
    band: { from: ep03C.lower_2sd, to: ep03C.upper_2sd },
    series: [{ points: [[0, ep03C.expected], [13, ep03C.expected]], tone: "plan", width: 3, dash: "12 8" }, { points: sim, tone: "claims", width: 4 },
      { points: [[11, ep03C.simulated[11]], [12, ep03C.high_month], [13, ep03C.next_month]], tone: "claims", width: 4, dash: "6 6" }],
    xLabels: ep03C.months.map((m, i) => [i, m]), yLabels: [[0, "0"], [10, "10"], [20, "20"], [30, "30"]] });
  const band2 = chart.group.querySelector("rect");
  band2.style.opacity = "0";
  const dots = ctx.el("g", { style: "opacity: 0" }, all);
  for (const [i, v] of sim) ctx.el("circle", { cx: chart.px(i), cy: chart.py(v), r: 7, style: "fill: var(--tone-claims)" }, dots);
  const expected = sceneText(ctx, all, `expected ${ep03N2(ep03C.expected)}`, 1272, ep03Py(ep03C.expected) + 8, { size: 22, tone: "plan" });
  expected.style.opacity = "0";
  const limits = ctx.el("g", { style: "opacity: 0" }, all);
  [[ep03C.upper_3sd, "+3 sd"], [ep03C.upper_2sd, "+2 sd"], [ep03C.lower_2sd, "−2 sd"], [ep03C.lower_3sd, "−3 sd"]].forEach(([v, t]) => {
    sceneText(ctx, limits, `${t} ${ep03N2(v)}`, 1272, ep03Py(v) + 8, { size: 22, tone: "premium" });
  });
  sceneText(ctx, all, "young drivers' claims a month (simulated)", 160, 134, { size: 22, cls: "scene-note" });
  const high = ctx.el("g", { style: "opacity: 0" }, all);
  const hx = chart.px(12);
  ctx.el("line", { x1: hx - 22, y1: ep03Py(ep03C.expected), x2: hx - 22, y2: ep03Py(ep03C.high_month), style: "stroke: var(--colour-amber); stroke-width: 3" }, high);
  sceneText(ctx, high, `+${ep03N2(ep03C.excess)} = ${ep03N2(ep03C.high_month_sds)} sd`, hx - 34, ep03Py(29.6), { anchor: "end", size: 24 }).style.fill = "var(--colour-amber)";
  ctx.el("circle", { cx: hx, cy: ep03Py(ep03C.high_month), r: 13, style: "fill: var(--colour-amber)" }, high);
  sceneText(ctx, high, String(ep03C.high_month), hx, ep03Py(ep03C.high_month) - 22, { anchor: "middle", size: 26 }).style.fill = "var(--colour-amber)";
  const next = ctx.el("g", { style: "opacity: 0" }, all);
  ctx.el("circle", { cx: chart.px(13), cy: ep03Py(ep03C.next_month), r: 10, style: "fill: var(--tone-claims)" }, next);
  sceneText(ctx, next, String(ep03C.next_month), chart.px(13) - 18, ep03Py(ep03C.next_month) + 36, { anchor: "end", size: 24, tone: "claims" });
  return { all, chart, band2, band3, dots, expected, limits, high, next };
}

const ep03ChartState = { c: null, sd: null, z: null, small: null };
const ep03ChartIds = ["a", "b", "c", "d", "e"];

/** Draw a five-part formula at the top of the chart, hidden. */
function ep03TopFormula(ctx, items) {
  const drawing = formulaDraw(ctx, fRow(items.map((node, i) => ({ ...node, id: ep03ChartIds[i] }))), { x: 710, y: 80, size: 40, align: "centre" });
  formulaHide(drawing, ep03ChartIds);
  return drawing;
}

/** Two count ranges on one axis: young drivers and prestige cars, each with its 2 sd band. */
function ep03SmallBuild(ctx) {
  const g = ctx.el("g", { style: "opacity: 0" });
  const x = (v) => 260 + (v / 30) * 1050;
  ctx.el("line", { class: "tb-axis", x1: x(0), y1: 560, x2: x(30), y2: 560 }, g);
  for (let v = 0; v <= 30; v += 5) sceneText(ctx, g, String(v), x(v), 594, { anchor: "middle", size: 22 });
  sceneText(ctx, g, "claims in a month", x(30), 630, { anchor: "end", size: 22, cls: "scene-note" });
  [[ep03C, "Young drivers", 250], [ep03S, "Prestige cars", 430]].forEach(([d, name, y]) => {
    const lo = Math.max(0, d.expected - (d.two_sd ?? ep03C.two_sd));
    const hi = d.upper_2sd;
    ctx.el("rect", { x: x(lo), y: y - 30, width: x(hi) - x(lo), height: 60, rx: 8, style: "fill: rgba(127, 200, 255, 0.35)" }, g);
    ctx.el("line", { x1: x(d.expected), y1: y - 40, x2: x(d.expected), y2: y + 40, style: "stroke: var(--tone-plan); stroke-width: 3; stroke-dasharray: 6 5" }, g);
    sceneText(ctx, g, name, 240, y + 9, { anchor: "end", size: 26 });
    sceneText(ctx, g, `expected ${ep03N2(d.expected)}, sd ${ep03N2(d.sd)}`, x(lo), y - 44, { size: 22, cls: "scene-note" });
    ctx.el("circle", { cx: x(d.high_month), cy: y, r: 13, style: "fill: var(--colour-amber)" }, g);
    sceneText(ctx, g, `${d.high_month} = ${ep03N2(d.high_month_sds)} sd`, x(d.high_month) + 24, y + 9, { size: 26 }).style.fill = "var(--colour-amber)";
  });
  return g;
}

/** Episode 3, scene 4. */
export const ep03Scene4 = {
  id: "ep03-s4",
  title: "Signal or noise",
  kind: "film",
  setup: (ctx) => {
    ep03Wall(ctx);
    ep03ChartState.c = ep03ChartBuild(ctx);
    ep03ChartState.sd = ep03TopFormula(ctx, [fText("sd"), fOp("="), fSqrt(fNum(ep03N2(ep03C.expected))), fOp("="), fNum(ep03N2(ep03C.sd), { tone: "premium" })]);
    ep03ChartState.z = ep03TopFormula(ctx, [fParen(fRow([fNum(String(ep03C.high_month)), fOp("−"), fNum(ep03N2(ep03C.expected))])), fOp("÷"), fNum(ep03N2(ep03C.sd)), fOp("="), fNum(ep03N2(ep03C.high_month_sds), { tone: "sun" })]);
    ep03ChartState.small = ep03SmallBuild(ctx);
  },
  beats: [
    {
      caption: `Young drivers expect ${ep03N2(ep03C.expected)} claims a month: 1,000 ÷ 12 = ${ep03N2(ep03C.policies_per_month)} policies × 0.20. Here are twelve months, simulated, around that line.`,
      run: async (ctx) => {
        const c = ep03ChartState.c;
        await c.chart.draw(0, 600);
        await sceneFadeIn(ctx, c.expected, 300);
        await c.chart.draw(1, 1500);
        await sceneFadeIn(ctx, c.dots, 300);
      },
      more: `Expected claims a month = policies ÷ 12 × frequency = ${ep03N2(ep03C.policies_per_month)} × 0.20 = ${ep03N2(ep03C.expected)}. The twelve months are simulated (made up by a fixed list for teaching), as real monthly counts would be: they average ${ep03N2(ep03C.simulated_mean)}, never exactly the expected figure, and they bounce up and down with nothing changing underneath.`,
    },
    {
      caption: `Claim counts follow a Poisson pattern, so the standard deviation is the square root of the expected count: √${ep03N2(ep03C.expected)} = ${ep03N2(ep03C.sd)}.`,
      run: (ctx) => formulaBuild(ctx, ep03ChartState.sd, ep03ChartIds, { each: 300 }),
      more: "For counts of independent events, such as claims from many policies, the Poisson distribution is the natural model, and its spread is fixed by its mean. The standard deviation, the typical size of a month's random wobble, is the square root of the expected count. Bigger counts wobble more in claims but less as a share of the expected figure.",
    },
    {
      caption: `A control chart adds control limits at ±2 sd (${ep03N2(ep03C.lower_2sd)} to ${ep03N2(ep03C.upper_2sd)}) and ±3 sd (${ep03N2(ep03C.lower_3sd)} to ${ep03N2(ep03C.upper_3sd)}). Months inside the band are noise.`,
      run: async (ctx) => {
        const c = ep03ChartState.c;
        await Promise.all([sceneFadeIn(ctx, c.band3, 500), sceneFadeIn(ctx, c.band2, 500)]);
        await sceneFadeIn(ctx, c.limits, 400);
      },
      more: `2 sd = 2 × ${ep03N2(ep03C.sd)} = ${ep03N2(ep03C.two_sd)}, so the 2 sd limits are ${ep03N2(ep03C.expected)} ± ${ep03N2(ep03C.two_sd)} = ${ep03N2(ep03C.lower_2sd)} to ${ep03N2(ep03C.upper_2sd)}. 3 sd = ${ep03N2(ep03C.three_sd)}, giving ${ep03N2(ep03C.lower_3sd)} to ${ep03N2(ep03C.upper_3sd)}. About 95% of noisy months fall inside 2 sd and almost all inside 3 sd, which is why a point beyond 3 sd is treated as a real signal.`,
    },
    {
      caption: `February: ${ep03C.high_month} claims. (${ep03C.high_month} − ${ep03N2(ep03C.expected)}) ÷ ${ep03N2(ep03C.sd)} = ${ep03N2(ep03C.high_month_sds)} standard deviations above expected: just past the 2 sd limit.`,
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep03ChartState.sd.group, 300);
        await sceneFadeIn(ctx, ep03ChartState.c.high, 500);
        await formulaBuild(ctx, ep03ChartState.z, ep03ChartIds, { each: 300 });
      },
    },
    {
      caption: `Small segments are noisier. Prestige cars expect ${ep03N2(ep03S.expected)} claims a month, sd ${ep03N2(ep03S.sd)}. Eight claims, over double, is still only ${ep03N2(ep03S.high_month_sds)} sd.`,
      run: async (ctx) => {
        await Promise.all([sceneFadeOut(ctx, ep03ChartState.c.all, 400), sceneFadeOut(ctx, ep03ChartState.z.group, 400)]);
        await sceneFadeIn(ctx, ep03ChartState.small, 600);
      },
      more: `Prestige cars: ${ep03S.policies} ÷ 12 = ${ep03N2(ep03S.policies_per_month)} policies a month × ${tbNum(ep03S.frequency, 2)} = ${ep03N2(ep03S.expected)} claims; sd √${ep03N2(ep03S.expected)} = ${ep03N2(ep03S.sd)}. A month of ${ep03S.high_month} is ${ep03N2(ep03S.ratio_to_expected)} times the expected count, yet (${ep03S.high_month} − ${ep03N2(ep03S.expected)}) ÷ ${ep03N2(ep03S.sd)} = ${ep03N2(ep03S.high_month_sds)} sd. In a small segment, percentages swing wildly; judge them in standard deviations, or add months together before reading them.`,
    },
  ],
};

const ep03D2Answer = "watch";
const ep03D2Options = [
  { id: "act", label: "Act now: raise prices", x: 60, y: 606, width: 470, height: 70 },
  { id: "watch", label: "Watch, and check data", x: 565, y: 606, width: 470, height: 70 },
  { id: "ignore", label: "Ignore it as noise", x: 1070, y: 606, width: 470, height: 70 },
];
const ep03D2Hints = {
  act: `Noise alone gives a month this high about one month in ${ep03C.chance_one_in}. One point past 2 sd is a warning, not proof.`,
  ignore: "Past 2 sd is a warning worth following: check the data, and see whether next month confirms it.",
};
const ep03D2State = { c: null, group: null, note: null };

/** Ask until the learner chooses to watch and check. */
async function ep03D2Ask(ctx) {
  for (;;) {
    ep03D2State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep03D2State.group, prompt: "What do you do?", options: ep03D2Options, answer: ep03D2Answer });
    if (chosen === ep03D2Answer) return;
    ctx.hint(ep03D2Hints[chosen], 4500);
    await ctx.wait(4500);
  }
}

/** Episode 3, decision 2. */
export const ep03Decision2 = {
  id: "ep03-d2",
  title: "Act, watch or ignore?",
  kind: "decision",
  setup: (ctx) => {
    ep03Wall(ctx);
    const c = ep03ChartBuild(ctx);
    for (const node of [c.band2, c.band3, c.dots, c.expected, c.limits, c.high, ...c.chart.lines.slice(0, 2)]) node.style.opacity = "1";
    ep03D2State.c = c;
    ep03D2State.note = sceneText(ctx, ctx.root, `by chance: about 1 month in ${ep03C.chance_one_in}`, 700, 84, { anchor: "middle", size: 30 });
    ep03D2State.note.style.cssText += "; fill: var(--colour-amber); opacity: 0";
    ep03D2State.group = ctx.el("g", {});
  },
  beats: [
    {
      caption: `${ep03C.high_month} young-driver claims in February: ${ep03N2(ep03C.high_month_sds)} sd above expected, past the 2 sd limit but inside 3 sd. Act now, watch another month, or ignore it?`,
      run: (ctx) => ep03D2Ask(ctx),
    },
    {
      caption: `Watch and check the data. Noise alone gives a month this high about one month in ${ep03C.chance_one_in}: over a year, a ${ep03C.year_chance_pct}% chance of at least one.`,
      run: async (ctx) => { ep03D2State.group.replaceChildren(); await sceneFadeIn(ctx, ep03D2State.note, 400); },
      more: `For a Poisson count with mean ${ep03N2(ep03C.expected)}, the chance of ${ep03C.high_month} or more in one month is about ${tbNum(ep03C.chance_pct, 1)}%, roughly 1 in ${ep03C.chance_one_in}. Over twelve months the chance that at least one month gets there is 1 − (1 − ${tbNum(ep03C.chance_pct / 100, 3)})¹² ≈ ${ep03C.year_chance_pct}%. Watch a dozen such tiles and a 2 sd month turns up most years. So: check the claims data is right, look at which claims they were, and wait for March.`,
    },
    {
      caption: `March arrives, simulated: ${ep03C.next_month} claims, back on expected. February was noise. Act on a point beyond 3 sd, or on repeated points beyond 2 sd.`,
      run: async (ctx) => {
        await ep03D2State.c.chart.draw(2, 900);
        await sceneFadeIn(ctx, ep03D2State.c.next, 400);
      },
    },
  ],
};
