/**
 * scenes_product.js — Episode 15, scene 4: product governance in four pictures, each replacing the
 * last: the target market (customers inside and outside the rings), a fair-value assessment (claims
 * paid back per 100 of premium, core cover against an add-on), complaints by theme over six months
 * (one theme triples) and data use (factors passing a gate or stopped at it).
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbLineChart, tbNum } from "../shared/tiny_book_draw.js";
import { ep15Backdrop, ep15Tone, ep15Pill } from "./ep15_world.js";

const ep15Fv = bibleFigures.ep15.fair_value;
const ep15Cp = bibleFigures.ep15.complaints;
const ep15Eu = bibleFigures.ep15.dated[0];
const ep15ProdState = { panels: [], dots: [], chart: null, chips: [] };

/** Panel 1: the product card and a target with customers in and out. */
function ep15TargetPanel(ctx) {
  const g = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: 120, y: 150, width: 460, height: 260, rx: 16, style: "fill: #F7EBD3; stroke: var(--colour-amber); stroke-width: 3" }, g);
  [["Private car cover", 34, "#5A2A12"], ["For: people driving their own car", 24, "#2A1A12"], ["Not for: business fleets", 24, "#2A1A12"], ["Not for: courier work", 24, "#2A1A12"]]
    .forEach(([text, size, fill], i) => { sceneText(ctx, g, text, 150, 205 + i * 56, { size }).style.fill = fill; });
  for (const r of [200, 130, 60]) ctx.el("circle", { cx: 1050, cy: 340, r, style: "fill: none; stroke: var(--colour-lime-gold); stroke-width: 3; opacity: 0.7" }, g);
  sceneText(ctx, g, "target market", 1320, 350, { size: 26, tone: "approved" });
  ep15ProdState.dots = [];
  for (let i = 0; i < 14; i += 1) {
    const a = i * 2.4;
    const inside = i % 4 !== 3;
    const r = inside ? 40 + (i % 3) * 50 : 235 + (i % 2) * 20;
    const dot = ctx.el("circle", { cx: 1050 + Math.cos(a) * r, cy: 340 + Math.sin(a) * r * 0.95, r: 13,
      style: `fill: ${inside ? ep15Tone.approved : ep15Tone.challenge}; opacity: 0` }, g);
    ep15ProdState.dots.push(dot);
  }
  return g;
}

/** Panel 2: two bars of 100, the claims part of each filled. */
function ep15ValuePanel(ctx) {
  const g = ctx.el("g", { style: "opacity: 0" });
  [["Core cover", ep15Fv.core_claims_per_100, 220], [`An add-on at ${tbNum(ep15Fv.addon_price)} a year`, ep15Fv.addon_claims_per_100, 420]].forEach(([name, part, y]) => {
    sceneText(ctx, g, name, 200, y - 20, { size: 30 });
    ctx.el("rect", { x: 200, y, width: 1000, height: 70, rx: 10, style: "fill: rgba(255,255,255,0.08); stroke: var(--colour-paper); stroke-width: 2" }, g);
    ctx.el("rect", { x: 200, y, width: part * 10, height: 70, rx: 10, style: "fill: var(--tone-claims)" }, g);
    sceneText(ctx, g, `${tbNum(part, 1)} of every 100 paid back in claims`, 200, y + 110, { size: 26, tone: "claims" });
  });
  return g;
}

/** Panel 3: complaints per month by theme, a line each. */
function ep15ComplaintPanel(ctx) {
  const g = ctx.el("g", { style: "opacity: 0" });
  const tones = ["challenge", "premium", "plan"];
  ep15ProdState.chart = tbLineChart(ctx, g, { x: 200, y: 130, w: 860, h: 400, xMin: 0, xMax: 5, yMin: 0, yMax: 30,
    xLabels: ep15Cp.months.map((m, i) => [i, m]), yLabels: [[0, "0"], [10, "10"], [20, "20"], [30, "30"]],
    series: ep15Cp.rows.map((row, i) => ({ points: row.counts.map((c, m) => [m, c]), tone: tones[i] })) });
  ep15Cp.rows.forEach((row, i) => sceneText(ctx, g, row.name, 1110, 200 + i * 60, { size: 28, tone: tones[i] }));
  sceneText(ctx, g, "complaints a month (simulated)", 200, 110, { size: 22, cls: "scene-note" });
  return g;
}

/** Panel 4: five factors heading for a gate; three pass to the price, two are stopped. */
function ep15DataPanel(ctx) {
  const g = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: 780, y: 130, width: 16, height: 480, rx: 8, style: "fill: var(--colour-amber)" }, g);
  sceneText(ctx, g, "lawful, expected, not a stand-in?", 788, 112, { anchor: "middle", size: 24, tone: "proposal" });
  ctx.el("rect", { x: 1220, y: 250, width: 260, height: 120, rx: 16, style: "fill: none; stroke: var(--colour-lime-gold); stroke-width: 3" }, g);
  sceneText(ctx, g, "Price", 1350, 322, { anchor: "middle", size: 34, tone: "approved" });
  const chips = [["The car and its use", true], ["Claims history", true], ["Where the car is kept", true], ["Gender, where banned", false], ["A stand-in for gender", false]];
  ep15ProdState.chips = chips.map(([text, ok], i) => ({ pill: ep15Pill(ctx, g, text, 400, 170 + i * 100, ok ? ep15Tone.approved : ep15Tone.challenge), ok, i }));
  return g;
}

/** Scene 4: the four panels, built once and shown in turn. */
function ep15ProdSetup(ctx) {
  ep15Backdrop(ctx);
  ep15ProdState.panels = [ep15TargetPanel(ctx), ep15ValuePanel(ctx), ep15ComplaintPanel(ctx), ep15DataPanel(ctx)];
}

/** Replace the panel on show with panel `i`. */
async function ep15ProdShow(ctx, i) {
  if (i > 0) await sceneFadeOut(ctx, ep15ProdState.panels[i - 1], 300);
  await sceneFadeIn(ctx, ep15ProdState.panels[i], 400);
}

/** Episode 15, scene 4. */
export const ep15Scene4 = {
  id: "ep15-s4",
  title: "Product governance",
  kind: "film",
  setup: ep15ProdSetup,
  beats: [
    {
      caption: "Product governance is how a product is designed, approved and reviewed. It starts with the target market: who the product is for, and who it is not for.",
      run: async (ctx) => {
        await ep15ProdShow(ctx, 0);
        for (const dot of ep15ProdState.dots) { await ctx.animate(dot, [{ opacity: 0 }, { opacity: 1 }], { duration: 120 }); dot.style.opacity = "1"; }
      },
      more: "Every product has an owner, a written description of who it is for and how it is sold, and a review on a regular cycle. Sales outside the target market (red dots) are a warning: the product may not meet those customers' needs, and complaints or poor claims outcomes often follow.",
    },
    {
      caption: `A fair-value assessment asks whether customers get reasonable value. The core cover pays back ${tbNum(ep15Fv.core_claims_per_100, 1)} of every 100 in claims; this add-on only ${tbNum(ep15Fv.addon_claims_per_100, 1)}.`,
      run: (ctx) => ep15ProdShow(ctx, 1),
      more: `Claims paid back per 100 of premium is one fair-value measure among several (cover, service, cancellation terms, costs and commission). The add-on: ${tbNum(ep15Fv.addon_sold)} sold at ${tbNum(ep15Fv.addon_price)} = ${tbNum(ep15Fv.addon_premium)} premium; claims paid ${tbNum(ep15Fv.addon_claims)}; ${tbNum(ep15Fv.addon_claims)} ÷ ${tbNum(ep15Fv.addon_premium)} = ${tbNum(ep15Fv.addon_claims_per_100, 1)} per 100. A number that low asks why: are customers unaware of the cover, is it hard to claim, or is most of the price commission?`,
    },
    {
      caption: `A complaint is a customer saying something went wrong. Renewal-price complaints went from ${ep15Cp.price_first} to ${ep15Cp.price_last} a month: a signal before the results show anything.`,
      run: async (ctx) => {
        await ep15ProdShow(ctx, 2);
        for (let i = 0; i < ep15Cp.rows.length; i += 1) await ep15ProdState.chart.draw(i, 700);
      },
      more: `Complaints are conduct MI: count them by theme every month, as you count claims. Renewal-price complaints rose from ${ep15Cp.price_first} to ${ep15Cp.price_last}, ${tbNum(ep15Cp.price_multiple, 1)} times as many, while the other themes stayed flat, so something changed in renewal pricing. Read a sample of them, find the cause, and report what you did.`,
    },
    {
      caption: "Data use: only data customers would expect, used lawfully. No banned factor, and no stand-in that rebuilds one, such as a job title that tracks gender.",
      run: async (ctx) => {
        await ep15ProdShow(ctx, 3);
        for (const chip of ep15ProdState.chips) {
          const y = 170 + chip.i * 100;
          const to = `translate(${chip.ok ? 1000 : 590}px, ${y}px)`;
          await ctx.animate(chip.pill, [{ transform: `translate(400px, ${y}px)` }, { transform: to }], { duration: 500, easing: "ease-in-out" });
          chip.pill.style.transform = to;
          if (!chip.ok) chip.pill.style.opacity = "0.45";
        }
      },
      more: `Pricing and underwriting may use only data collected lawfully and for a purpose customers were told about. A factor that is banned in a market (gender in the ${ep15Eu.market} since ${ep15Eu.year}) must not return through a proxy: a variable that mostly tracks it. Pricing teams test for this, and the committee asks to see the test.`,
    },
  ],
};
