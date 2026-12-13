/**
 * lab1.js — Exercise 1: build the month's MI pack for the Tiny Book. A control chart of a year
 * of young-driver claim counts (simulated), the month's KPI tiles against plan, and a check.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbLineChart, tbMoney, tbNum, tbPct } from "../shared/tiny_book_draw.js";
import { formatFixed } from "../../domain/format.js";
import { labAsk, labOptions, labTiles, labR } from "./lab_draw.js";

const lab1Mi = bibleFigures.lab.mi;
const lab1Pva = bibleFigures.scenarios.plan_vs_actual;
const lab1State = { chart: null, dots: [], flags: [], group: null, tiles: [] };

function lab1ChartSetup(ctx) {
  lab1State.chart = tbLineChart(ctx, ctx.root, { x: 160, y: 110, w: 1280, h: 470, xMin: 0.5, xMax: 12.5, yMin: 0, yMax: 34,
    band: { from: lab1Mi.lower_2sd, to: lab1Mi.upper_2sd },
    series: [{ points: [[0.5, lab1Mi.expected], [12.5, lab1Mi.expected]], tone: "plan", width: 3 },
      { points: [[0.5, lab1Mi.upper_3sd], [12.5, lab1Mi.upper_3sd]], tone: "claims", width: 3, dash: "12 10" }],
    xLabels: lab1Mi.months.map((m) => [m.month, `M${m.month}`]), yLabels: [[0, "0"], [10, "10"], [20, "20"], [30, "30"]] });
  lab1State.dots = lab1Mi.months.map((m) => ctx.el("circle", { cx: lab1State.chart.px(m.month), cy: lab1State.chart.py(m.claims), r: 13,
    style: "fill: var(--tone-young); opacity: 0" }));
  lab1State.flags = lab1Mi.months.filter((m) => m.status !== "green").map((m) => {
    const node = sceneText(ctx, ctx.root, `${m.claims} claims · ${formatFixed(m.sds, 2)} sd`, lab1State.chart.px(m.month), lab1State.chart.py(m.claims) - 26,
      { anchor: "middle", size: 24, tone: m.status === "red" ? "claims" : "families" });
    node.style.opacity = "0";
    return node;
  });
  lab1State.group = ctx.el("g", {});
}

export const lab1Scene1 = {
  id: "lab1-s1", title: "A year of young-driver claims", kind: "film", setup: lab1ChartSetup,
  beats: [
    { caption: `Expected young-driver claims: ${tbNum(lab1Mi.expected, 2)} a month. The pale band is two standard deviations either side; the dashed line is three above.`,
      run: async (ctx) => { await lab1State.chart.draw(0, 600); await lab1State.chart.draw(1, 600); },
      more: `Claim counts are close to Poisson, so the standard deviation is the square root of the expected count: √${tbNum(lab1Mi.expected, 2)} = ${tbNum(lab1Mi.sd, 2)}. Two standard deviations: ${tbNum(lab1Mi.expected, 2)} ± 2 × ${tbNum(lab1Mi.sd, 2)}, from ${tbNum(lab1Mi.lower_2sd, 2)} to ${tbNum(lab1Mi.upper_2sd, 2)}. Three above: ${tbNum(lab1Mi.upper_3sd, 2)}.` },
    { caption: "Twelve months of claim counts arrive one by one. These are simulated, for practice.",
      run: async (ctx) => { for (const dot of lab1State.dots) { await ctx.animate(dot, [{ opacity: 0 }, { opacity: 1 }], { duration: 160 }); } } },
    { caption: "Two months stand out. Month 7 is just past two standard deviations: amber. Month 11 is past three: red.",
      run: async (ctx) => { for (const flag of lab1State.flags) await sceneFadeIn(ctx, flag, 300); },
      more: "Standard deviations from expected = (count − expected) ÷ standard deviation. " + lab1Mi.months.filter((m) => m.status !== "green").map((m) => `Month ${m.month}: (${m.claims} − ${tbNum(lab1Mi.expected, 2)}) ÷ ${tbNum(lab1Mi.sd, 2)} = ${formatFixed(m.sds, 2)}.`).join(" ") + " Beyond 2 is amber (watch, confirm), beyond 3 is red (investigate now)." },
  ],
};

export const lab1Decision1 = {
  id: "lab1-d1", title: "Month 11", kind: "decision",
  setup: (ctx) => {
    const red = lab1Mi.months.find((m) => m.status === "red");
    sceneText(ctx, ctx.root, `Month ${red.month}: ${red.claims} young-driver claims, ${formatFixed(red.sds, 2)} standard deviations above expected`, 800, 190, { anchor: "middle", size: 32, tone: "claims" });
    lab1State.group = ctx.el("g", {});
  },
  beats: [
    { caption: "Month 11 is red. What is the right first move?",
      run: (ctx) => labAsk(ctx, lab1State.group, { prompt: "What first?", answer: "investigate",
        options: labOptions([["reprice", "Raise young-driver prices tomorrow"], ["investigate", "Check the data and the claims, then act on the cause"], ["ignore", "Ignore it: one month is noise"]]),
        hints: { reprice: "Act on a cause, not a count. Late or duplicated data, or one event, can produce a red month.", ignore: "Past three standard deviations is rarely noise. It needs investigating now." } }) },
    { caption: "Red means investigate now: is the data right, is there one event behind it, or is it a real shift?",
      run: (ctx) => ctx.wait(500) },
  ],
};

function lab1TilesSetup(ctx) {
  lab1State.tiles = labTiles(ctx, [
    { label: "Premium vs plan", value: `${tbMoney(lab1Pva.gwp_gap)}`, tone: "premium" },
    { label: "Loss ratio vs plan", value: `+${tbNum(lab1Pva.lr_gap_pts, 1)} pts`, tone: "claims" },
    { label: "Result vs plan", value: `${tbMoney(lab1Pva.shortfall)}`, tone: "profit" },
  ], 220);
}

export const lab1Scene2 = {
  id: "lab1-s2", title: "The month against plan", kind: "film", setup: lab1TilesSetup,
  beats: [
    { caption: `Premium ${tbMoney(lab1Pva.actual_gwp)} against a plan of ${tbMoney(lab1Pva.plan_gwp)}; loss ratio ${tbPct(lab1Pva.actual_lr_pct)} against ${tbPct(lab1Pva.plan_lr_pct)}.`,
      run: async (ctx) => { await sceneFadeIn(ctx, lab1State.tiles[0], 300); await sceneFadeIn(ctx, lab1State.tiles[1], 300); } },
    { caption: `The result: ${tbMoney(lab1Pva.actual_result)} against ${tbMoney(lab1Pva.plan_result)} planned. Most of the gap comes from the loss ratio, not the volume.`,
      run: (ctx) => sceneFadeIn(ctx, lab1State.tiles[2], 300),
      more: `Result = premium × (1 − loss ratio − 30%). Plan: ${tbMoney(lab1Pva.plan_gwp)} × (1 − 0.62 − 0.30) = ${tbMoney(lab1Pva.plan_result)}. Actual: ${tbMoney(lab1Pva.actual_gwp)} × (1 − 0.655 − 0.30) = ${tbMoney(lab1Pva.actual_result)}. Volume effect ${tbMoney(lab1Pva.volume_effect)}, loss-ratio effect ${tbMoney(lab1Pva.loss_ratio_effect)}, together ${tbMoney(lab1Pva.shortfall)}.` },
  ],
};

export function lab1Q1(rng) {
  const expected = rng.pick([9, 12.5, 16.67, 20.25, 25]);
  const sd = labR(Math.sqrt(expected), 2);
  const count = Math.round(expected + rng.pick([1.5, 2.3, 2.8, 3.4]) * sd);
  const answer = labR((count - expected) / sd, 2);
  return { id: "lab1-q1", concept: "Standard deviations from expected", fromEpisode: 3, format: "numeric",
    prompt: `Expected claims ${formatFixed(expected, 2)} a month, standard deviation ${formatFixed(sd, 2)}. This month: ${count}. How many standard deviations above expected, to two decimals?`,
    answer, tolerance: 0.011, explain: `(${count} − ${formatFixed(expected, 2)}) ÷ ${formatFixed(sd, 2)} = ${formatFixed(answer, 2)}.` };
}
export function lab1Q2(rng) {
  const z = rng.pick([0.8, 1.6, 2.4, 2.9, 3.3, 4.1]);
  const answer = z > 3 ? "red" : z > 2 ? "amber" : "green";
  return { id: "lab1-q2", concept: "Red, amber or green", fromEpisode: 3, format: "choice",
    prompt: `A monthly count sits ${formatFixed(z, 1)} standard deviations above expected. Amber beyond 2, red beyond 3. Its status?`,
    options: [["green", "Green"], ["amber", "Amber"], ["red", "Red"]].map(([id, text]) => ({ id, text, why: id === answer ? "Right for that distance." : "Compare the distance with 2 and 3." })),
    answer, explain: `${formatFixed(z, 1)} is ${answer === "red" ? "beyond 3: red" : answer === "amber" ? "between 2 and 3: amber" : "within 2: green"}.` };
}
export function lab1Q3(rng) {
  const expected = rng.pick([16, 25, 36, 49]);
  const answer = expected + 2 * Math.sqrt(expected);
  return { id: "lab1-q3", concept: "Upper two-standard-deviation limit", fromEpisode: 3, format: "numeric",
    prompt: `Expected claim count ${expected} a month (Poisson). What is the upper two-standard-deviation limit?`,
    answer, tolerance: 0.01, explain: `sd = √${expected} = ${Math.sqrt(expected)}; limit = ${expected} + 2 × ${Math.sqrt(expected)} = ${answer}.` };
}
export function lab1Q4(rng) {
  const plan = rng.int(40, 50) * 10000;
  const actual = plan - rng.int(1, 4) * 10000;
  const lr = rng.pick([0.6, 0.62, 0.64]);
  const answer = labR((actual - plan) * (1 - lr - 0.3), 0);
  return { id: "lab1-q4", concept: "Volume effect on the result", fromEpisode: 12, format: "numeric",
    prompt: `Planned premium ${tbMoney(plan)}, actual ${tbMoney(actual)}, planned loss ratio ${formatFixed(lr * 100, 0)}%, costs 30%. What is the volume effect on the result?`,
    answer, tolerance: 0.5, explain: `(${tbMoney(actual)} − ${tbMoney(plan)}) × (1 − ${formatFixed(lr, 2)} − 0.30) = ${tbMoney(answer)}.` };
}
export function lab1Q5(rng) {
  const prem = rng.int(38, 46) * 10000;
  const lr = rng.pick([0.6, 0.625, 0.65, 0.66]);
  const answer = labR(prem * (1 - lr - 0.3), 0);
  return { id: "lab1-q5", concept: "A month's result", fromEpisode: 2, format: "numeric",
    prompt: `Premium ${tbMoney(prem)}, loss ratio ${formatFixed(lr * 100, 1)}%, costs 30%. What is the month's result?`,
    answer, tolerance: 0.5, explain: `${tbMoney(prem)} × (1 − ${formatFixed(lr, 3)} − 0.30) = ${tbMoney(answer)}.` };
}

export const lab1Exercise = {
  id: "lab1", number: 1, title: "Build the month's MI pack", world: "ep03", background: "#0B1E2D",
  kicker: "Exercise 1", blurb: "Control limits on a year of claim counts, then the month's KPIs against plan.", quizHeading: "The check",
  scenes: [lab1Scene1, lab1Decision1, lab1Scene2], quiz: [lab1Q1, lab1Q2, lab1Q3, lab1Q4, lab1Q5],
  sheet: { lines: [], terms: [] },
};
