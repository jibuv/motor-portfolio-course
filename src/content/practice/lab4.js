/**
 * lab4.js — Exercise 4: build next year's plan for the Tiny Book from the funnel, 8% rate and
 * 10% claims inflation, and see why the result barely moves; then a month's variance.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbPct } from "../shared/tiny_book_draw.js";
import { formatFixed } from "../../domain/format.js";
import { labAsk, labOptions, labR } from "./lab_draw.js";

const lab4P = bibleFigures.lab.plan;
const lab4Earned = bibleFigures.ep12 ? bibleFigures.ep12.plan : null;
const lab4Book = bibleFigures.tiny_book.book;
const lab4State = { lines: [], group: null };

function lab4Setup(ctx) {
  const lines = [
    ["Policies (renewed + new)", tbMoney(lab4P.pif)],
    ["Average premium", `${tbNum(lab4P.avg_now, 2)} × 1.08 = ${tbNum(lab4P.avg_premium, 2)}`],
    ["Premium", `${tbMoney(lab4P.pif)} × ${tbNum(lab4P.avg_premium, 2)} = ${tbMoney(lab4P.gwp)}`],
    ["Loss cost per policy", `${tbNum(lab4P.loss_cost_now, 2)} × 1.10 = ${tbNum(lab4P.loss_cost, 2)}`],
    ["Claims", `${tbMoney(lab4P.pif)} × ${tbNum(lab4P.loss_cost, 2)} = ${tbMoney(lab4P.claims)}`],
    ["Costs (30%)", tbMoney(lab4P.costs)],
    ["Result", `${tbMoney(lab4P.gwp)} − ${tbMoney(lab4P.costs)} − ${tbMoney(lab4P.claims)} = ${tbMoney(lab4P.result)}`],
  ];
  lab4State.lines = lines.map(([label, value], i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    sceneText(ctx, g, label, 160, 130 + i * 72, { size: 28 });
    sceneText(ctx, g, value, 640, 130 + i * 72, { size: 28, tone: i === 6 ? "profit" : i === 4 ? "claims" : "premium" });
    return g;
  });
  lab4State.group = ctx.el("g", {});
}

export const lab4Scene1 = {
  id: "lab4-s1", title: "Next year's plan, written view", kind: "film", setup: lab4Setup,
  beats: [
    { caption: `A quick written view: ${tbMoney(bibleFigures.scenarios.funnel.renewed)} renewed plus ${tbMoney(bibleFigures.scenarios.funnel.sales)} new policies, each at the full 8% rate, mix unchanged.`,
      more: lab4Earned ? `This exercise is the quick written view: every policy at the full new price, counted at the year-end policy count. Episode 12 builds the careful earned plan: only half of the 8% earns in the first year (×${tbNum(lab4Earned.earned_factor, 2)}), and claims and premium follow the average ${tbMoney(lab4Earned.exposure)} policies over the year. That plan's result is ${tbMoney(lab4Earned.result)}. Both views agree on the message: rate below claims inflation squeezes the margin.` : "This exercise is the quick written view: every policy at the full new price.",
      run: async (ctx) => { for (const l of lab4State.lines.slice(0, 3)) await sceneFadeIn(ctx, l, 300); } },
    { caption: "Claims: this year's loss cost per policy, up 10% for claims inflation, times next year's policies.",
      run: async (ctx) => { for (const l of lab4State.lines.slice(3, 5)) await sceneFadeIn(ctx, l, 300); },
      more: `This year's loss cost per policy = ${tbMoney(lab4Book.claims)} ÷ ${tbMoney(lab4Book.pif)} = ${tbNum(lab4P.loss_cost_now, 2)}. Up 10%: ${tbNum(lab4P.loss_cost, 2)}. Claims: ${tbMoney(lab4P.pif)} × ${tbNum(lab4P.loss_cost, 2)} = ${tbMoney(lab4P.claims)}.` },
    { caption: `The planned result is ${tbMoney(lab4P.result)}: slightly below this year's ${tbMoney(bibleFigures.ep01.book_left)}, despite 8% rate and more policies.`,
      run: async (ctx) => { for (const l of lab4State.lines.slice(5)) await sceneFadeIn(ctx, l, 300); },
      more: `Loss ratio next year: ${tbMoney(lab4P.claims)} ÷ ${tbMoney(lab4P.gwp)} = ${tbPct(lab4P.loss_ratio_pct)}, up from ${tbPct(lab4Book.loss_ratio_pct)}. Claims grow by 1.10 a policy, premium by 1.08: 1.10 ÷ 1.08 = 1.0185, so the loss ratio rises about 1.85%. The extra policies add premium, but each one is slightly less profitable.` },
  ],
};

export const lab4Decision1 = {
  id: "lab4-d1", title: "Why so flat?", kind: "decision",
  setup: (ctx) => {
    sceneText(ctx, ctx.root, `Plan: +8% rate, ${tbMoney(lab4P.pif)} policies, result ${tbMoney(lab4P.result)} (this year ${tbMoney(bibleFigures.ep01.book_left)}).`, 800, 190, { anchor: "middle", size: 30 });
    lab4State.group = ctx.el("g", {});
  },
  beats: [
    { caption: "Finance asks why 8% rate does not lift the result. What is the main reason?",
      run: (ctx) => labAsk(ctx, lab4State.group, { prompt: "Main reason?", answer: "inflation",
        options: labOptions([["inflation", "Claims inflation of 10% outruns the 8% rate"], ["volume", "The extra policies lose money"], ["costs", "Running costs rise faster than premium"]]),
        hints: { volume: "Each extra policy still leaves a margin; the problem is the margin on every policy.", costs: "Costs stay at 30% of premium in this plan." } }) },
    { caption: "Rate below claims inflation squeezes every policy's margin. The plan should say so plainly, with the rate needed: 10%.",
      run: (ctx) => ctx.wait(500) },
  ],
};

export function lab4Q1(rng) {
  const ren = rng.int(60, 75) * 100;
  const sales = rng.int(15, 25) * 100;
  return { id: "lab4-q1", concept: "Policies in the plan", fromEpisode: 4, format: "numeric",
    prompt: `${tbMoney(ren)} customers are expected to renew and ${tbMoney(sales)} new ones to buy. How many policies does the plan use?`,
    answer: ren + sales, tolerance: 0.5, explain: `${tbMoney(ren)} + ${tbMoney(sales)} = ${tbMoney(ren + sales)}.` };
}
export function lab4Q2(rng) {
  const avg = rng.int(500, 700);
  const rate = rng.pick([0.04, 0.06, 0.08]);
  const answer = labR(avg * (1 + rate), 2);
  return { id: "lab4-q2", concept: "Planned average premium", fromEpisode: 5, format: "numeric",
    prompt: `Average premium ${avg}, planned rate +${formatFixed(rate * 100, 0)}%, mix unchanged. What is the planned average premium?`,
    answer, tolerance: 0.01, explain: `${avg} × ${formatFixed(1 + rate, 2)} = ${formatFixed(answer, 2)}.` };
}
export function lab4Q3(rng) {
  const lr = rng.pick([58, 60, 62]);
  const infl = rng.pick([1.06, 1.08, 1.1]);
  const rate = rng.pick([1.04, 1.05, 1.08]);
  const answer = labR((lr * infl) / rate, 1);
  return { id: "lab4-q3", concept: "Planned loss ratio", fromEpisode: 5, format: "numeric",
    prompt: `Loss ratio now ${lr}%. Claims inflation ×${formatFixed(infl, 2)}, rate ×${formatFixed(rate, 2)}. Planned loss ratio, to one decimal?`,
    answer, tolerance: 0.05, unit: "%", explain: `${lr} × ${formatFixed(infl, 2)} ÷ ${formatFixed(rate, 2)} = ${formatFixed(answer, 1)}%.` };
}
export function lab4Q4(rng) {
  const vol = -rng.int(1, 5) * 1000;
  const lrEff = -rng.int(5, 20) * 1000;
  return { id: "lab4-q4", concept: "Variance parts add up", fromEpisode: 12, format: "numeric",
    prompt: `A month's result missed plan: volume effect ${tbMoney(vol)}, loss-ratio effect ${tbMoney(lrEff)}. What is the total shortfall?`,
    answer: vol + lrEff, tolerance: 0.5, explain: `${tbMoney(vol)} + ${tbMoney(lrEff)} = ${tbMoney(vol + lrEff)}.` };
}
export function lab4Q5(rng) {
  return { id: "lab4-q5", concept: "A plan built on hope", fromEpisode: 12, format: "choice",
    prompt: "Which plan assumption most deserves challenge?",
    options: rng.shuffle([
      { id: "infl", text: "Claims inflation of 4% when recent trend is 10%", why: "Right: an assumption far from the evidence flatters the plan." },
      { id: "costs", text: "Costs at 30% of premium, as this year", why: "Reasonable: it matches this year." },
      { id: "renew", text: "Retention of 80%, as this year", why: "Reasonable if nothing has changed." },
    ]), answer: "infl", explain: "Challenge assumptions that differ from recent evidence without a reason; that is how plans built on hope are caught." };
}

export const lab4Exercise = {
  id: "lab4", number: 4, title: "Build next year's plan", world: "ep12", background: "#123D3A",
  kicker: "Exercise 4", blurb: "Policies, premium and claims for next year, and why 8% rate is not enough.", quizHeading: "The check",
  scenes: [lab4Scene1, lab4Decision1], quiz: [lab4Q1, lab4Q2, lab4Q3, lab4Q4, lab4Q5], sheet: { lines: [], terms: [] },
};
