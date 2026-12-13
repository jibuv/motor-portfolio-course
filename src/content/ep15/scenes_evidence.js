/**
 * scenes_evidence.js — Episode 15, scene 6: the evidence on the table, one panel at a time: why
 * +8% (rate adequacy: the loss ratio path under 10% inflation, the Episode 5 gap), what it will do
 * (premium at constant volume, built as a formula), who checked it (sign-offs stamped, the audit
 * trail written) and model risk (three checks on the pricing model).
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbLineChart, tbMoney, tbPct } from "../shared/tiny_book_draw.js";
import { fRow, fNum, fOp } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep15Backdrop, ep15Tone } from "./ep15_world.js";

const ep15E = bibleFigures.ep15.paper;
const ep15Er = bibleFigures.scenarios.earned_rate;
const ep15Ra = bibleFigures.scenarios.rate_adequacy;
const ep15F2 = (v) => v.toFixed(2);
const ep15RateF = ep15F2(bibleFigures.scenarios.price_walk.rate_factor);
const ep15EvState = { panels: [], chart: null, formula: null, bar: null, stamps: [], log: [], lamps: [] };

/** Panel 1: the loss ratio path with the starting level as a reference line. */
function ep15WhyPanel(ctx) {
  const g = ctx.el("g", { style: "opacity: 0" });
  const pts = [[0, ep15E.lr0_pct], [1, ep15E.lr1_pct], [2, ep15E.lr2_pct]];
  ep15EvState.chart = tbLineChart(ctx, g, { x: 200, y: 140, w: 640, h: 400, xMin: 0, xMax: 2, yMin: 58, yMax: 70,
    xLabels: [[0, "this year"], [1, "next year"], [2, "the year after"]], yLabels: [[60, "60%"], [65, "65%"], [70, "70%"]],
    series: [{ points: [[0, ep15E.lr0_pct], [2, ep15E.lr0_pct]], tone: "plan", width: 3, dash: "10 8" }, { points: pts, tone: "claims" }] });
  pts.forEach(([x, v]) => sceneText(ctx, g, tbPct(v), ep15EvState.chart.px(x) + (x === 0 ? 44 : 0), ep15EvState.chart.py(v) - 18, { anchor: "middle", size: 26, tone: "claims" }));
  [[`Claims inflation ${tbPct(ep15E.inflation_pct)} a year`, "claims"], [`Rate +${ep15E.rate_pct}%, earned ${tbPct(ep15Er.year1_pct)} next year`, "premium"],
    [`Rate still trails by ${tbPct(ep15E.gap_pct, 2)} a year`, "challenge"]].forEach(([text, tone], i) => sceneText(ctx, g, text, 940, 230 + i * 80, { size: 30, tone }));
  return g;
}

/** Panel 2: premium now, plus the rate's effect if every customer stayed, as a bar and a formula. */
function ep15WhatPanel(ctx) {
  const g = ctx.el("g", { style: "opacity: 0" });
  const scale = 900 / (ep15E.premium + ep15E.premium_impact);
  ctx.el("rect", { x: 200, y: 220, width: ep15E.premium * scale - 4, height: 80, rx: 10, style: "fill: var(--tone-premium)" }, g);
  sceneText(ctx, g, `premium ${tbMoney(ep15E.premium)}`, 220, 272, { size: 28 }).style.fill = "#14232B";
  ep15EvState.bar = ctx.el("rect", { x: 200 + ep15E.premium * scale, y: 220, width: ep15E.premium_impact * scale, height: 80, rx: 10,
    style: `fill: ${ep15Tone.proposal}; opacity: 0` }, g);
  ep15EvState.formula = formulaDraw(ctx, fRow([fNum(tbMoney(ep15E.premium), { id: "p", tone: "premium" }), fOp("×", { id: "x" }),
    fNum(`${ep15E.rate_pct}%`, { id: "r", tone: "proposal" }), fOp("=", { id: "e" }), fNum(tbMoney(ep15E.premium_impact), { id: "i", tone: "proposal" })]),
  { x: 200, y: 420, size: 48, parent: g });
  formulaHide(ep15EvState.formula, ["p", "x", "r", "e", "i"]);
  sceneText(ctx, g, "if every customer stayed; the impact assessment then subtracts those expected to leave", 200, 520, { size: 24, cls: "scene-note" });
  return g;
}

/** Panel 3: four sign-off boxes waiting for a stamp, and an audit-trail log. */
function ep15WhoPanel(ctx) {
  const g = ctx.el("g", { style: "opacity: 0" });
  ep15EvState.stamps = ["Pricing", "Actuarial review", "Compliance", "Risk"].map((name, i) => {
    const x = 160 + i * 330;
    ctx.el("rect", { x, y: 140, width: 290, height: 170, rx: 14, style: "fill: rgba(255,255,255,0.05); stroke: var(--colour-paper); stroke-width: 2" }, g);
    sceneText(ctx, g, name, x + 145, 190, { anchor: "middle", size: 28 });
    const stamp = ctx.el("g", { style: "opacity: 0" }, g);
    ctx.el("rect", { x: x + 45, y: 220, width: 200, height: 60, rx: 8, style: `fill: none; stroke: ${ep15Tone.approved}; stroke-width: 4` }, stamp);
    sceneText(ctx, stamp, "SIGNED", x + 145, 262, { anchor: "middle", size: 28, tone: "approved" });
    return stamp;
  });
  ep15EvState.log = ["Pricing: analysis, prices and the data used", "Actuarial review: the method and the numbers",
    "Compliance: the fairness checks", "Risk: what could go wrong, and the controls"].map((text, i) => {
    const node = sceneText(ctx, g, `✓ ${text}`, 200, 400 + i * 52, { size: 26, tone: "evidence" });
    node.style.opacity = "0";
    return node;
  });
  sceneText(ctx, g, "audit trail", 200, 365, { size: 24, cls: "scene-note" });
  return g;
}

/** Panel 4: the pricing model and three checks on it. */
function ep15ModelPanel(ctx) {
  const g = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: 200, y: 200, width: 360, height: 240, rx: 18, style: "fill: rgba(255,255,255,0.06); stroke: var(--colour-amber); stroke-width: 3" }, g);
  sceneText(ctx, g, "Pricing model", 380, 330, { anchor: "middle", size: 36, tone: "proposal" });
  ep15EvState.lamps = ["Independently validated", "Monitored against actual claims", "Limits on its use written down"].map((text, i) => {
    const lamp = ctx.el("circle", { cx: 720, cy: 230 + i * 90, r: 18, style: "fill: rgba(255,255,255,0.15)" }, g);
    sceneText(ctx, g, text, 760, 240 + i * 90, { size: 32 });
    return lamp;
  });
  return g;
}

/** Scene 6: the four panels. */
function ep15EvSetup(ctx) {
  ep15Backdrop(ctx);
  ep15EvState.panels = [ep15WhyPanel(ctx), ep15WhatPanel(ctx), ep15WhoPanel(ctx), ep15ModelPanel(ctx)];
}

/** Replace the panel on show with panel `i`. */
async function ep15EvShow(ctx, i) {
  if (i > 0) await sceneFadeOut(ctx, ep15EvState.panels[i - 1], 300);
  await sceneFadeIn(ctx, ep15EvState.panels[i], 400);
}

/** Episode 15, scene 6. */
export const ep15Scene6 = {
  id: "ep15-s6",
  title: "Evidence on the table",
  kind: "film",
  setup: ep15EvSetup,
  beats: [
    {
      caption: `Why +${ep15E.rate_pct}%? Claims inflation runs at ${tbPct(ep15E.inflation_pct)}. Even with the rate, the loss ratio goes ${tbPct(ep15E.lr0_pct)} → ${tbPct(ep15E.lr1_pct)} → ${tbPct(ep15E.lr2_pct)}: the rate trails inflation by ${tbPct(ep15E.gap_pct, 2)} a year.`,
      run: async (ctx) => { await ep15EvShow(ctx, 0); await ep15EvState.chart.draw(0, 500); await ep15EvState.chart.draw(1, 1000); },
      more: {
        title: "The rate case, from the Price Board",
        text: [
          `Next year: ${tbPct(ep15E.lr0_pct)} × ${ep15F2(ep15Ra.inflation_factor)} ÷ ${ep15F2(ep15Ra.earned_factor_y1)} = ${tbPct(ep15E.lr1_pct)}, because claims rise ${tbPct(ep15E.inflation_pct)} while only ${tbPct(ep15Er.year1_pct)} of the rate is earned.`,
          `The year after, with no further rate: ${tbPct(ep15E.lr0_pct)} × ${ep15F2(ep15Ra.inflation_factor)}² ÷ ${ep15RateF} = ${tbPct(ep15E.lr2_pct)}. Rate of ${ep15E.rate_pct}% against inflation of ${tbPct(ep15E.inflation_pct)} leaves ${ep15F2(ep15Ra.inflation_factor)} ÷ ${ep15RateF} − 1 = ${tbPct(ep15E.gap_pct, 2)} a year uncovered.`,
          "So the evidence supports the rise, and shows it is not enough on its own: the paper should say what else is planned.",
        ],
      },
    },
    {
      caption: `What will it do? If every customer stayed, premium would rise by ${tbMoney(ep15E.premium)} × ${ep15E.rate_pct}% = ${tbMoney(ep15E.premium_impact)}. The impact assessment then counts those expected to leave.`,
      run: async (ctx) => {
        await ep15EvShow(ctx, 1);
        await sceneFadeIn(ctx, ep15EvState.bar, 500);
        await formulaBuild(ctx, ep15EvState.formula, ["p", "x", "r", "e", "i"], { each: 300 });
      },
      more: "The committee wants the effect on premium, policy count, loss ratio and result, by segment, and the number of customers whose price rises by more than a threshold. Those large individual rises are where complaints and lapses come from, so the paper should say who they are and why.",
    },
    {
      caption: "Who checked it? A sign-off is a named person approving their part. The audit trail records who decided what, when and on which evidence.",
      run: async (ctx) => {
        await ep15EvShow(ctx, 2);
        for (const [i, stamp] of ep15EvState.stamps.entries()) {
          await ctx.animate(stamp, [{ opacity: 0, transform: "translateY(-30px)" }, { opacity: 1, transform: "translateY(0px)" }], { duration: 300, easing: "ease-in" });
          stamp.style.opacity = "1";
          await sceneFadeIn(ctx, ep15EvState.log[i], 200);
        }
      },
      more: "Undocumented decisions are a classic failure: a year later nobody can say why a price was set, on what data, or who agreed. The audit trail (the paper, the data and code versions, the sign-offs, the minutes) answers those questions for a regulator, an auditor or the next portfolio manager.",
    },
    {
      caption: "Model risk: a model can be wrong, out of date or used for something it was not built for. The committee asks how the pricing model is validated and watched.",
      run: async (ctx) => {
        await ep15EvShow(ctx, 3);
        for (const lamp of ep15EvState.lamps) {
          await ctx.animate(lamp, [{ opacity: 0.3 }, { opacity: 1 }], { duration: 300 });
          lamp.style.fill = ep15Tone.approved;
        }
      },
      more: "Model risk is managed with independent validation before use, monitoring of predictions against actual claims after, an inventory of models with their owners, and written limits on what each model may be used for. A new GLM or a new data source in the rating engine is a model change and comes to committee like a price change.",
    },
  ],
};
