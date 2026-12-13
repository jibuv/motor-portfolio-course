/**
 * scenes_doors.js — Episode 13, scenes 1 and 2. The showpiece: one customer's premium splits
 * into claims, costs and margin; a hundred customers walk through six renewal doors, one in
 * five leaving at each, while value piles up. Then why expected years are 1 ÷ (1 − r): the
 * years add as a geometric series.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbStack, tbLineChart, tbTile } from "../shared/tiny_book_draw.js";
import { ep13Backdrop, ep13Door, ep13Dots, ep13Plum, ep13Sum } from "./ep13_world.js";

const ep13DCv = bibleFigures.ep13.customer_value;
const ep13D = bibleFigures.ep13.doors;
const ep13Ser = bibleFigures.ep13.series;
const ep13Ser85 = bibleFigures.ep13.series_85;
const ep13Lim80 = ep13DCv.cases[0];
const ep13Lim85 = ep13DCv.cases[1];
const ep13Cx = (i) => 215 + i * 234;
const ep13Tracks = 200;
const ep13S1 = { one: null, stack: null, acq: null, sum: null, cols: [], title: null, foot: null };

/** Scene 1 picture: the one-customer split and the six hidden door columns. */
function ep13S1Setup(ctx) {
  ep13Backdrop(ctx);
  ep13S1.one = ctx.el("g", {});
  sceneText(ctx, ep13S1.one, `One customer pays ${tbMoney(ep13DCv.premium)} a year`, 800, 150, { anchor: "middle", size: 40 });
  ep13S1.stack = tbStack(ctx, ep13S1.one, { x: 250, y: 230, w: 1100, h: 80, parts: [
    { label: `Claims ${ep13DCv.loss_ratio_pct}%`, value: bibleFigures.ep13.claims, tone: "claims" },
    { label: `Running costs ${ep13DCv.expense_ratio_pct}%`, value: bibleFigures.ep13.costs, tone: "expense" },
    { label: "Left: the margin", value: ep13DCv.margin, tone: "profit" }] });
  ep13S1.acq = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: 250, y: 440, width: (ep13DCv.acquisition_cost / ep13DCv.premium) * 1100, height: 56, rx: 10, style: ep13Plum }, ep13S1.acq);
  sceneText(ctx, ep13S1.acq, `Winning her cost ${tbMoney(ep13DCv.acquisition_cost)}, once`, 250 + (ep13DCv.acquisition_cost / ep13DCv.premium) * 1100 + 24, 482, { size: 30 });
  ep13S1.sum = ep13Sum(ctx, "s1a", [String(ep13DCv.margin), "−", String(ep13DCv.acquisition_cost), "=", String(ep13DCv.margin - ep13DCv.acquisition_cost)], { x: 640, y: 600, size: 48 });
  ep13S1.title = sceneText(ctx, ctx.root, `${ep13D.n} customers join. Each year, one in five leaves.`, 800, 80, { anchor: "middle", size: 36 });
  ep13S1.title.style.opacity = "0";
  ep13S1.cols = ep13D.rows.map((row, i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    const cx = ep13Cx(i);
    sceneText(ctx, g, `Year ${row.tenure}`, cx, 135, { anchor: "middle", size: 28 });
    ep13Door(ctx, g, cx, 150);
    const prev = i ? ep13D.rows[i - 1].customers : 0;
    const dots = ep13Dots(ctx, g, cx, 335, 0, row.customers, false);
    const ghosts = ep13Dots(ctx, g, cx, 335, row.customers, prev, true);
    ghosts.style.opacity = "0";
    const count = sceneText(ctx, g, `${row.customers}`, cx, 530, { anchor: "middle", size: 36, tone: "premium" });
    const left = sceneText(ctx, g, i ? `${prev - row.customers} left` : "joined", cx, 558, { anchor: "middle", size: 24, tone: i ? "claims" : "plan" });
    const value = ctx.el("g", { style: "opacity: 0" }, g);
    sceneText(ctx, value, tbMoney(row.net_per_customer), cx, 598, { anchor: "middle", size: 34, tone: "profit" });
    ctx.el("rect", { x: cx - ep13Tracks / 2, y: 610, width: ep13Tracks, height: 14, rx: 7, style: "fill: rgba(255,255,255,0.12)" }, value);
    ctx.el("rect", { x: cx - ep13Tracks / 2, y: 610, width: (row.net_per_customer / ep13Lim80.value) * ep13Tracks, height: 14, rx: 7, style: "fill: var(--tone-profit)" }, value);
    return { g, dots, ghosts, count, left, value };
  });
  ep13S1.foot = sceneText(ctx, ctx.root, `Banked so far for each customer who joined, after the ${tbMoney(ep13DCv.acquisition_cost)} to win them (full bar = ${tbMoney(ep13Lim80.value)})`, 800, 652, { anchor: "middle", size: 22, cls: "scene-note" });
  ep13S1.foot.style.opacity = "0";
}

/** Bring door column i in: the customers walk through, then those who left show as outlines. */
async function ep13S1Walk(ctx, i) {
  const c = ep13S1.cols[i];
  c.g.style.opacity = "1";
  await ctx.animate(c.dots, [{ opacity: 0, transform: "translateX(-90px)" }, { opacity: 1, transform: "translateX(0px)" }], { duration: 650, easing: "ease-out" });
  await sceneFadeIn(ctx, c.ghosts, 300);
}

/** Episode 13, scene 1. */
export const ep13Scene1 = {
  id: "ep13-s1",
  title: "Renewal doors",
  kind: "film",
  setup: ep13S1Setup,
  beats: [
    {
      caption: `A customer pays ${tbMoney(ep13DCv.premium)} a year. Claims take ${ep13DCv.loss_ratio_pct}% and running costs ${ep13DCv.expense_ratio_pct}%, which leaves ${tbMoney(ep13DCv.margin)} a year: the margin.`,
      run: (ctx) => ep13S1.stack.show(500),
      more: `Premium ${tbMoney(ep13DCv.premium)}, less claims ${ep13DCv.loss_ratio_pct}% = ${tbMoney(bibleFigures.ep13.claims)}, less running costs ${ep13DCv.expense_ratio_pct}% = ${tbMoney(bibleFigures.ep13.costs)}. What is left is ${tbMoney(ep13DCv.premium)} − ${tbMoney(bibleFigures.ep13.claims)} − ${tbMoney(bibleFigures.ep13.costs)} = ${tbMoney(ep13DCv.margin)}. We assume it stays level from year to year, so the picture stays simple.`,
    },
    {
      caption: `Winning her cost ${tbMoney(ep13DCv.acquisition_cost)} first. Year one leaves ${tbMoney(ep13DCv.margin)} − ${tbMoney(ep13DCv.acquisition_cost)} = ${tbMoney(ep13DCv.margin - ep13DCv.acquisition_cost)}. The real value comes only if she renews.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep13S1.acq, 500); await ep13S1.sum.build(ctx); },
    },
    {
      caption: `Follow ${ep13D.n} customers. At each renewal door one in five walks away: ${ep13D.rows[0].customers}, then ${ep13D.rows[1].customers}, then ${ep13D.rows[2].customers} come through.`,
      run: async (ctx) => {
        await Promise.all([sceneFadeOut(ctx, ep13S1.one, 400), sceneFadeOut(ctx, ep13S1.acq, 400), sceneFadeOut(ctx, ep13S1.sum.drawing.group, 400)]);
        await sceneFadeIn(ctx, ep13S1.title, 300);
        for (let i = 0; i < 3; i += 1) await ep13S1Walk(ctx, i);
      },
      more: `Retention of 80% means four in five customers renew. Each count is 80% of the one before, rounded to whole people: ${ep13D.rows.slice(0, 5).map((r) => r.customers).join(" × 0.80 → ")} × 0.80 → ${ep13D.rows[5].customers}. The dashed outlines mark who left at that door.`,
    },
    {
      caption: `Margin keeps arriving from those who stay. After six years each customer who joined has banked ${tbMoney(ep13D.rows[5].net_per_customer)}, after paying to win them, on the way to ${tbMoney(ep13Lim80.value)}.`,
      run: async (ctx) => {
        for (let i = 3; i < 6; i += 1) await ep13S1Walk(ctx, i);
        await sceneFadeIn(ctx, ep13S1.foot, 300);
        for (const c of ep13S1.cols) await sceneFadeIn(ctx, c.value, 350);
      },
      more: `Each column's figure is the margin earned so far, less the cost of winning everyone, divided by the ${ep13D.n} who joined. After year six: ${tbMoney(ep13D.rows[5].cumulative)} − ${tbMoney(ep13D.acquisition_total)} = ${tbMoney(ep13D.rows[5].net)}, and ${tbMoney(ep13D.rows[5].net)} ÷ ${ep13D.n} ≈ ${tbMoney(ep13D.rows[5].net_per_customer)} each. That is ${ep13D.share_pct}% of the full ${tbMoney(ep13Lim80.value)}; the rest comes from the ${ep13D.rows[5].customers} still here, and those who follow them.`,
    },
  ],
};

const ep13S2 = { bars: null, sum: null, chart: null, derive: null, tiles: [], rows: [] };
const ep13N2 = (v) => tbNum(v, 2);

/** Scene 2 picture: the term bars and their sum, the running-total chart, the derivation, tiles. */
function ep13S2Setup(ctx) {
  ep13Backdrop(ctx);
  const bars = ctx.el("g", {});
  const unit = 200;
  sceneText(ctx, bars, "How much of a year each year is worth", 110, 120, { size: 26, cls: "scene-note" });
  ctx.el("line", { class: "tb-axis", x1: 100, y1: 400, x2: 880, y2: 400 }, bars);
  ep13S2.rows = ep13Ser.terms.map((t, k) => {
    const g = ctx.el("g", { style: "opacity: 0" }, bars);
    const x = 120 + k * 94;
    ctx.el("rect", { x, y: 400 - t * unit, width: 70, height: t * unit, rx: 8, style: "fill: var(--tone-premium)" }, g);
    sceneText(ctx, g, ep13N2(t), x + 35, 400 - t * unit - 12, { anchor: "middle", size: 24 });
    sceneText(ctx, g, `Yr ${k + 1}`, x + 35, 436, { anchor: "middle", size: 22 });
    return g;
  });
  ep13S2.bars = bars;
  const pieces = [];
  ep13Ser.terms.forEach((t, k) => { if (k) pieces.push("+"); pieces.push(ep13N2(t)); });
  pieces.push("+", "…");
  ep13S2.sum = ep13Sum(ctx, "s2a", pieces, { x: 110, y: 540, size: 32, tone: "premium" });
  const chart = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, chart, "Running total, in years", 1240, 120, { anchor: "middle", size: 26, cls: "scene-note" });
  ep13S2.chart = tbLineChart(ctx, chart, { x: 1020, y: 150, w: 440, h: 330, xMin: 1, xMax: ep13Ser.terms.length, yMin: 0, yMax: 5.5,
    series: [{ points: ep13Ser.partial_sums.map((v, k) => [k + 1, v]), tone: "premium", width: 6 }, { points: [[1, ep13Ser.limit], [ep13Ser.terms.length, ep13Ser.limit]], tone: "plan", width: 3, dash: "12 9" }],
    xLabels: [[1, "1"], [4, "4"], [8, "8"]], yLabels: [[1, "1"], [3, "3"], [5, "5"]] });
  sceneText(ctx, chart, `limit ${tbNum(ep13Ser.limit, 0)}`, 1240, ep13S2.chart.py(ep13Ser.limit) - 14, { anchor: "middle", size: 24, tone: "plan" });
  ep13S2.chartGroup = chart;
  const d = ctx.el("g", { style: "opacity: 0" });
  const rows = [
    ["S =", ["1", "+ r", "+ r²", "+ r³", "+ …"], 160], ["rS =", ["", "r", "+ r²", "+ r³", "+ …"], 240]];
  ep13S2.derive = { g: d, lines: [], cancel: [] };
  rows.forEach(([label, terms, y], n) => {
    const line = ctx.el("g", { style: "opacity: 0" }, d);
    sceneText(ctx, line, label, 520, y, { anchor: "end", size: 44 });
    terms.forEach((t, k) => {
      const node = sceneText(ctx, line, t, 560 + k * 180, y, { size: 44 });
      if (k) ep13S2.derive.cancel.push(node);
    });
    ep13S2.derive.lines.push(line);
  });
  ctx.el("line", { x1: 330, y1: 280, x2: 1300, y2: 280, style: "stroke: var(--colour-paper); stroke-width: 3; opacity: 0.6" }, d);
  const later = [["S − rS = 1", 340], [`S × (1 − r) = 1,  so  S = 1 ÷ (1 − r)`, 420], [`r = ${ep13N2(ep13Ser.r)}:  S = 1 ÷ ${ep13N2(ep13Ser.one_minus_r)} = ${tbNum(ep13Ser.limit, 0)} years`, 510]];
  ep13S2.derive.later = later.map(([t, y], n) => {
    const node = sceneText(ctx, d, t, 800, y, { anchor: "middle", size: n === 0 ? 48 : 42, tone: n === 2 ? "profit" : undefined });
    node.style.opacity = "0";
    return node;
  });
  ep13S2.tiles = [[ep13Lim80, ep13Ser], [ep13Lim85, ep13Ser85]].map(([c, s], i) => {
    const t = tbTile(ctx, ctx.root, { x: 330 + i * 500, y: 200, w: 440, h: 190, size: 62, label: `Retention ${c.retention_pct}%: 1 ÷ ${ep13N2(1 - s.r)}`, value: `${ep13N2(c.expected_years)} years`, tone: i ? "profit" : "premium" });
    t.group.style.opacity = "0";
    return t.group;
  });
  ep13S2.gain = sceneText(ctx, ctx.root, `Five more points of retention add ${ep13N2(ep13Lim85.expected_years - ep13Lim80.expected_years)} years`, 800, 480, { anchor: "middle", size: 36 });
  ep13S2.gain.style.opacity = "0";
}

/** Episode 13, scene 2. */
export const ep13Scene2 = {
  id: "ep13-s2",
  title: "Expected years",
  kind: "film",
  setup: ep13S2Setup,
  beats: [
    {
      caption: `A customer's first year is certain. Each later year counts only if she stays: ${ep13N2(ep13Ser.terms[1])} of a year, then ${ep13N2(ep13Ser.terms[2])}, then ${ep13N2(ep13Ser.terms[3])}. Each is ${ep13N2(ep13Ser.r)} times the one before.`,
      run: async (ctx) => { for (const g of ep13S2.rows) await sceneFadeIn(ctx, g, 260); await ep13S2.sum.build(ctx); },
      more: `Year 1 is a whole year. Year 2 happens only with probability ${ep13N2(ep13Ser.r)}, so it adds ${ep13N2(ep13Ser.r)} of a year on average. Year 3 needs two renewals in a row: ${ep13N2(ep13Ser.r)} × ${ep13N2(ep13Ser.r)} = ${ep13N2(ep13Ser.terms[2])}. Adding these chances together gives the expected number of years the customer stays.`,
    },
    {
      caption: `Add them up. The total climbs to ${ep13N2(ep13Ser.partial_sums[7])} after eight years and closes on a limit it never passes. What is the limit?`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep13S2.chartGroup, 300); await ep13S2.chart.draw(0, 1400); await ep13S2.chart.draw(1, 700); },
    },
    {
      caption: "Call the total S. Multiply it by r and subtract. Nearly every term cancels, leaving S − rS = 1, so S = 1 ÷ (1 − r).",
      run: async (ctx) => {
        await Promise.all([sceneFadeOut(ctx, ep13S2.bars, 300), sceneFadeOut(ctx, ep13S2.sum.drawing.group, 300), sceneFadeOut(ctx, ep13S2.chartGroup, 300)]);
        await sceneFadeIn(ctx, ep13S2.derive.g, 200);
        for (const l of ep13S2.derive.lines) await sceneFadeIn(ctx, l, 500);
        for (const n of ep13S2.derive.cancel) await ctx.animate(n, [{ opacity: 1 }, { opacity: 0.25 }], { duration: 200 }).then(() => { n.style.opacity = "0.25"; });
        for (const n of ep13S2.derive.later) await sceneFadeIn(ctx, n, 500);
      },
      more: `Write S = 1 + r + r² + r³ + … . Multiply every term by r: rS = r + r² + r³ + … . The two lists are the same from r onwards, so subtracting leaves only the 1: S − rS = 1. Take S out as a common factor: S × (1 − r) = 1. Divide by (1 − r): S = 1 ÷ (1 − r). With r = ${ep13N2(ep13Ser.r)} that is 1 ÷ ${ep13N2(ep13Ser.one_minus_r)} = ${tbNum(ep13Ser.limit, 0)}.`,
    },
    {
      caption: `At ${ep13Lim80.retention_pct}% retention a customer stays ${ep13N2(ep13Lim80.expected_years)} years on average; at ${ep13Lim85.retention_pct}%, ${ep13N2(ep13Lim85.expected_years)}. Five more points of retention add ${ep13N2(ep13Lim85.expected_years - ep13Lim80.expected_years)} years.`,
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep13S2.derive.g, 300);
        for (const t of ep13S2.tiles) await sceneFadeIn(ctx, t, 500);
        await sceneFadeIn(ctx, ep13S2.gain, 400);
      },
      more: `At 85%: 1 ÷ (1 − ${ep13N2(ep13Ser85.r)}) = 1 ÷ ${ep13N2(ep13Ser85.one_minus_r)} = ${ep13N2(ep13Lim85.expected_years)} years. The gain is ${ep13N2(ep13Lim85.expected_years)} − ${ep13N2(ep13Lim80.expected_years)} = ${ep13N2(ep13Lim85.expected_years - ep13Lim80.expected_years)} years from five points. The closer retention gets to 100%, the faster the expected years grow, because (1 − r) shrinks towards zero.`,
    },
  ],
};
