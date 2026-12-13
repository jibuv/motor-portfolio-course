/**
 * scenes_plan.js — Episode 12, scenes 1-2: what a business plan and a budget are, their building
 * blocks and where the assumptions come from; then next year's plan for the Tiny Book built line
 * by line, from policies to result, and set against this year.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbPct, tbArrow } from "../shared/tiny_book_draw.js";
import { ep12Backdrop, ep12Tag, ep12Sum } from "./ep12_world.js";

const ep12P = bibleFigures.ep12.plan;
const ep12Ra = bibleFigures.scenarios.rate_adequacy;
const ep12Rate = bibleFigures.scenarios.price_walk.rate_pct;
const ep12BlocksState = { rows: [], cards: [], sources: null };

/** Scene 1: an empty plan sheet, two building-block cards and the two sources of assumptions. */
function ep12BlocksSetup(ctx) {
  ep12Backdrop(ctx);
  ctx.el("rect", { x: 70, y: 70, width: 470, height: 560, rx: 18, style: "fill: rgba(255,255,255,0.05); stroke: var(--tone-plan); stroke-width: 3" });
  sceneText(ctx, ctx.root, "Next year", 100, 120, { size: 30, tone: "plan" });
  ep12BlocksState.rows = ["Policies", "Premium", "Claims", "Expenses and commission", "Reinsurance", "Result"].map((name, i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    sceneText(ctx, g, name, 100, 190 + i * 74, { size: 26 });
    ctx.el("line", { x1: 100, y1: 206 + i * 74, x2: 510, y2: 206 + i * 74, style: "stroke: rgba(251,241,220,0.25); stroke-width: 2; stroke-dasharray: 6 6" }, g);
    return g;
  });
  ep12BlocksState.cards = [["policy count × average premium", "premium", 190], ["loss cost × exposure", "claims", 330]].map(([text, tone, y]) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    ctx.el("rect", { x: 640, y: y - 50, width: 560, height: 90, rx: 16, style: `fill: rgba(255,255,255,0.05); stroke: var(--tone-${tone}); stroke-width: 3` }, g);
    sceneText(ctx, g, text, 920, y + 6, { anchor: "middle", size: 32, tone });
    tbArrow(ctx, g, 630, y - 4, 545, tone === "premium" ? 260 : 334, tone);
    return g;
  });
  ep12BlocksState.sources = ctx.el("g", { style: "opacity: 0" });
  ep12Tag(ctx, ep12BlocksState.sources, "Pricing: rate plan, claims trend", 860, 480, { size: 26, tone: "premium" });
  ep12Tag(ctx, ep12BlocksState.sources, "Reserving: what past years will cost", 860, 570, { size: 26, tone: "claims" });
  tbArrow(ctx, ep12BlocksState.sources, 1210, 480, 1300, 515, "plan");
  tbArrow(ctx, ep12BlocksState.sources, 1240, 570, 1300, 540, "plan");
  sceneText(ctx, ep12BlocksState.sources, "assumptions", 1320, 537, { size: 28, tone: "plan" });
}

/** Episode 12, scene 1. */
export const ep12Scene1 = {
  id: "ep12-s1",
  title: "The plan's building blocks",
  kind: "film",
  setup: ep12BlocksSetup,
  beats: [
    {
      caption: "October, at the planning table. A business plan says what the book will write, earn, pay and keep next year. Its money version, line by line, is the budget.",
      run: async (ctx) => { for (const r of ep12BlocksState.rows) await sceneFadeIn(ctx, r, 220); },
      more: "The business plan is the book's agreed target for the year: how many customers, at what prices, with what claims and costs, and what result. The budget is the same plan in money, month by month, line by line, which finance uses to set targets and track spending. Each month the actual figures are set against it.",
    },
    {
      caption: "Premium is built as policy count × average premium; claims as loss cost × exposure. Expenses, commission and reinsurance come off after.",
      run: async (ctx) => { for (const c of ep12BlocksState.cards) await sceneFadeIn(ctx, c, 450); },
      more: "Policy count carries volume (the funnel); average premium carries rate and mix. Exposure is the number of vehicle-years insured, and loss cost per vehicle-year carries frequency, severity and trend. Building the plan from these drivers, instead of adding a percentage to last year, means every line can later be explained by what moved.",
    },
    {
      caption: "Every input is an assumption: a stated, reasoned guess. Pricing supplies the rate plan and claims trend; reserving supplies what past years will finally cost.",
      run: (ctx) => sceneFadeIn(ctx, ep12BlocksState.sources, 600),
    },
  ],
};

const ep12BuildState = { sums: [], bars: null };

/** Scene 2: six lines of arithmetic and a closing pair of bars (this year, next year). */
function ep12BuildSetup(ctx) {
  ep12Backdrop(ctx);
  const lines = [
    ["Policies", [tbMoney(ep12P.renewals), "+", tbMoney(ep12P.sales), "=", tbMoney(ep12P.end)], "plan"],
    ["Exposure", [`(${tbMoney(ep12P.start)} + ${tbMoney(ep12P.end)})`, "÷", "2", "=", tbMoney(ep12P.exposure)], "plan"],
    ["Premium each", [tbNum(ep12P.avg_premium_now, 2), "×", tbNum(ep12P.earned_factor, 2), "=", tbNum(ep12P.premium_vy, 2)], "premium"],
    ["Premium", [tbMoney(ep12P.exposure), "×", tbNum(ep12P.premium_vy, 2), "=", tbMoney(ep12P.premium)], "premium"],
    ["Loss cost each", [tbNum(ep12P.loss_cost_now, 2), "×", tbNum(ep12P.inflation_factor, 2), "=", tbNum(ep12P.loss_cost_vy, 2)], "claims"],
    ["Claims", [tbMoney(ep12P.exposure), "×", tbNum(ep12P.loss_cost_vy, 2), "=", tbMoney(ep12P.claims)], "claims"],
    ["Result", [tbMoney(ep12P.premium), "−", tbMoney(ep12P.costs), "−", tbMoney(ep12P.claims), "=", tbMoney(ep12P.result)], "profit"],
  ];
  ep12BuildState.sums = lines.map(([label, pieces, tone], i) => ep12Sum(ctx, `ep12b${i}`, pieces, { x: 330, y: 100 + i * 72, size: 32, tone, label }));
  ep12BuildState.bars = ctx.el("g", { style: "opacity: 0" });
  const unit = 300 / ep12P.result * 0.62;
  [["This year", bibleFigures.ep12.this_year_result, "plan", 1250], ["Next year's plan", ep12P.result, "profit", 1420]].forEach(([label, v, tone, x]) => {
    const h = v * unit;
    ctx.el("rect", { x: x - 55, y: 600 - h, width: 110, height: h, rx: 8, style: `fill: var(--tone-${tone})` }, ep12BuildState.bars);
    sceneText(ctx, ep12BuildState.bars, tbMoney(v), x, 588 - h, { anchor: "middle", size: 24, tone });
    sceneText(ctx, ep12BuildState.bars, label, x, 634, { anchor: "middle", size: 22 });
  });
}

const ep12Build = (ctx, i) => ep12BuildState.sums[i].build(ctx);

/** Episode 12, scene 2. */
export const ep12Scene2 = {
  id: "ep12-s2",
  title: "Next year's plan",
  kind: "film",
  setup: ep12BuildSetup,
  beats: [
    {
      caption: `Policies first. The funnel says ${tbMoney(ep12P.renewals)} renew and ${tbMoney(ep12P.sales)} new customers join: ${tbMoney(ep12P.end)} by the year end. Exposure is the average in force: ${tbMoney(ep12P.exposure)} vehicle-years.`,
      run: async (ctx) => { await ep12Build(ctx, 0); await ep12Build(ctx, 1); },
      more: `From Episode 4: ${tbNum(bibleFigures.scenarios.funnel.retention_pct, 0)}% of ${tbMoney(ep12P.start)} renew (${tbMoney(ep12P.renewals)}) and conversion of ${tbNum(bibleFigures.scenarios.funnel.conversion_pct, 1)}% on ${tbMoney(bibleFigures.scenarios.funnel.quotes)} quotes brings ${tbMoney(ep12P.sales)} sales: ${tbMoney(ep12P.end)} at the end of the year. Policies arrive and leave through the year, so the average insured is about halfway: (${tbMoney(ep12P.start)} + ${tbMoney(ep12P.end)}) ÷ 2 = ${tbMoney(ep12P.exposure)} vehicle-years. The mix of segments is assumed unchanged.`,
    },
    {
      caption: `Premium per vehicle-year: ${tbNum(ep12P.avg_premium_now, 2)} × ${tbNum(ep12P.earned_factor, 2)} = ${tbNum(ep12P.premium_vy, 2)}. The ${tbNum(ep12Rate, 0)}% rate earns only ${tbNum(bibleFigures.ep12.earned_rate_pct, 0)}% in its first year.`,
      run: (ctx) => ep12Build(ctx, 2),
      more: `From Episode 5: a rate change written evenly through the year on annual policies earns about half in the first year. So the planned rate of +${tbNum(ep12Rate, 0)}% lifts the premium earned per vehicle-year by ${tbNum(bibleFigures.ep12.earned_rate_pct, 0)}% next year: ${tbNum(ep12P.avg_premium_now, 2)} × ${tbNum(ep12P.earned_factor, 2)} = ${tbNum(ep12P.premium_vy, 2)}. The other half arrives the year after.`,
    },
    {
      caption: `Premium: ${tbMoney(ep12P.exposure)} vehicle-years × ${tbNum(ep12P.premium_vy, 2)} = ${tbMoney(ep12P.premium)}. Policy count times average premium, exactly as the building block said.`,
      run: (ctx) => ep12Build(ctx, 3),
    },
    {
      caption: `Loss cost per vehicle-year: ${tbNum(ep12P.loss_cost_now, 2)} today, × ${tbNum(ep12P.inflation_factor, 2)} for claims inflation = ${tbNum(ep12P.loss_cost_vy, 2)}. Claims: ${tbMoney(ep12P.exposure)} × ${tbNum(ep12P.loss_cost_vy, 2)} = ${tbMoney(ep12P.claims)}.`,
      run: async (ctx) => { await ep12Build(ctx, 4); await ep12Build(ctx, 5); },
      more: `Today's loss cost per vehicle-year is this year's claims over this year's policies: ${tbMoney(bibleFigures.tiny_book.book.claims)} ÷ ${tbMoney(ep12P.start)} = ${tbNum(ep12P.loss_cost_now, 2)}. Pricing's claims trend is ${tbNum(ep12Ra.inflation_pct, 0)}% a year, so next year's is ${tbNum(ep12P.loss_cost_now, 2)} × ${tbNum(ep12P.inflation_factor, 2)} = ${tbNum(ep12P.loss_cost_vy, 2)}. Loss cost × exposure: ${tbMoney(ep12P.exposure)} × ${tbNum(ep12P.loss_cost_vy, 2)} = ${tbMoney(ep12P.claims)}.`,
    },
    {
      caption: `Loss ratio ${tbPct(ep12P.loss_ratio_pct)}, the rate-adequacy squeeze from the Price Board. Costs take 30%: ${tbMoney(ep12P.costs)}. Result: ${tbMoney(ep12P.result)}.`,
      run: (ctx) => ep12Build(ctx, 6),
      more: `Loss ratio: ${tbMoney(ep12P.claims)} ÷ ${tbMoney(ep12P.premium)} = ${tbPct(ep12P.loss_ratio_pct)}, the same ${tbPct(bibleFigures.ep12.rate_lr1_pct)} as Episode 5's ${tbPct(ep12Ra.lr0_pct)} × ${tbNum(ep12Ra.inflation_factor, 2)} ÷ ${tbNum(ep12Ra.earned_factor_y1, 2)}. Expenses and commission: 30% × ${tbMoney(ep12P.premium)} = ${tbMoney(ep12P.costs)}. Result: ${tbMoney(ep12P.premium)} − ${tbMoney(ep12P.costs)} − ${tbMoney(ep12P.claims)} = ${tbMoney(ep12P.result)}. Reinsurance costs are left out of this small plan; a full plan takes them off too.`,
    },
    {
      caption: `Next year's plan earns ${tbMoney(ep12P.result)} against this year's ${tbMoney(bibleFigures.ep12.this_year_result)}. Inflation outruns the earned rate, and the plan says so plainly before the year starts.`,
      run: (ctx) => sceneFadeIn(ctx, ep12BuildState.bars, 600),
    },
  ],
};
