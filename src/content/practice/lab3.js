/**
 * lab3.js — Exercise 3: assess a proposed action, +5% on families, with elasticity −3 on new
 * business and renewals assumed not to react (an assumption the exercise then challenges).
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbPct } from "../shared/tiny_book_draw.js";
import { formatFixed } from "../../domain/format.js";
import { labAsk, labOptions, labR } from "./lab_draw.js";

const lab3A = bibleFigures.lab.action;
const lab3State = { rows: [], group: null };

/** A before/after table: one row per line, revealed in turn. */
function lab3Setup(ctx) {
  sceneText(ctx, ctx.root, "Families", 520, 110, { anchor: "middle", size: 30, tone: "families" });
  sceneText(ctx, ctx.root, "Now", 900, 110, { anchor: "middle", size: 28 });
  sceneText(ctx, ctx.root, "After +5%", 1240, 110, { anchor: "middle", size: 28, tone: "families" });
  const b = lab3A.before;
  const a = lab3A.after;
  const lines = [
    ["New customers", tbMoney(lab3A.new_before), `${tbMoney(lab3A.new_before)} × ${formatFixed(lab3A.factor, 3)} = ${tbMoney(lab3A.new_after)}`],
    ["Policies", tbMoney(b.pif), `${tbMoney(lab3A.renewals)} + ${tbMoney(lab3A.new_after)} = ${tbMoney(a.pif)}`],
    ["Average premium", tbMoney(b.premium), tbNum(a.premium, 2)],
    ["Premium", tbMoney(b.gwp), tbMoney(a.gwp)],
    ["Claims", tbMoney(b.claims), tbMoney(a.claims)],
    ["Loss ratio", tbPct(b.loss_ratio_pct), tbPct(a.loss_ratio_pct)],
    ["Left after costs", tbMoney(b.left), tbMoney(a.left)],
  ];
  lab3State.rows = lines.map(([label, now, after], i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    const y = 175 + i * 66;
    sceneText(ctx, g, label, 220, y, { size: 28 });
    sceneText(ctx, g, now, 900, y, { anchor: "middle", size: 28 });
    sceneText(ctx, g, after, 1240, y, { anchor: "middle", size: 28, tone: i === 6 ? "profit" : undefined });
    return g;
  });
  lab3State.group = ctx.el("g", {});
}

export const lab3Scene1 = {
  id: "lab3-s1", title: "Families +5%", kind: "film", setup: lab3Setup,
  beats: [
    { caption: `The proposal: +5% for families. Of their ${tbMoney(lab3A.before.pif)} policies, ${tbMoney(lab3A.new_before)} are new each year; ${tbMoney(lab3A.renewals)} renew.`,
      run: (ctx) => sceneFadeIn(ctx, lab3State.rows[0], 300),
      more: `With an elasticity of −3, new customers fall by the factor 1.05 to the power −3 = ${formatFixed(lab3A.factor, 3)}: ${tbMoney(lab3A.new_before)} × ${formatFixed(lab3A.factor, 3)} = ${tbMoney(lab3A.new_after)} (rounded to whole policies). The exercise assumes, for now, that renewing customers do not react.` },
    { caption: "Fewer new customers, each paying more. Premium barely moves, but claims fall with the policies.",
      run: async (ctx) => { for (const r of lab3State.rows.slice(1, 5)) await sceneFadeIn(ctx, r, 250); },
      more: `Premium ${tbMoney(lab3A.after.pif)} × ${tbNum(lab3A.after.premium, 2)} = ${tbMoney(lab3A.after.gwp)}. Claims ${tbMoney(lab3A.after.pif)} × ${tbMoney(lab3A.loss_cost)} = ${tbMoney(lab3A.after.claims)}: the loss cost per policy does not change with price.` },
    { caption: `The loss ratio falls to ${tbPct(lab3A.after.loss_ratio_pct)}, and what is left rises by ${tbMoney(lab3A.left_change)}, if the assumptions hold.`,
      run: async (ctx) => { for (const r of lab3State.rows.slice(5)) await sceneFadeIn(ctx, r, 300); },
      more: `Left = premium − 30% costs − claims. Now: ${tbMoney(lab3A.before.gwp)} − ${tbMoney(lab3A.before.costs)} − ${tbMoney(lab3A.before.claims)} = ${tbMoney(lab3A.before.left)}. After: ${tbMoney(lab3A.after.gwp)} − ${tbMoney(lab3A.after.costs)} − ${tbMoney(lab3A.after.claims)} = ${tbMoney(lab3A.after.left)}.` },
  ],
};

export const lab3Decision1 = {
  id: "lab3-d1", title: "Your recommendation", kind: "decision",
  setup: (ctx) => {
    sceneText(ctx, ctx.root, `Families +5%: an estimated ${tbMoney(lab3A.left_change)} more, if renewals do not react.`, 800, 190, { anchor: "middle", size: 32 });
    lab3State.group = ctx.el("g", {});
  },
  beats: [
    { caption: "What do you recommend to the pricing team?",
      run: (ctx) => labAsk(ctx, lab3State.group, { prompt: "Recommend", answer: "test",
        options: labOptions([["all", "Put +5% on every family policy from Monday"], ["test", "Test it on part of the quotes, and watch renewals"], ["reject", "Reject it: fewer customers is always bad"]]),
        hints: { all: "The estimate rests on an untested assumption: that renewing families will not leave.", reject: "Fewer customers can mean more profit. The question is whether the estimate holds." } }) },
    { caption: "Test, measure, then decide. If renewing families react as new ones do, the gain shrinks fast.",
      run: (ctx) => ctx.wait(500) },
  ],
};

export function lab3Q1(rng) {
  const n = rng.int(5, 15) * 100;
  const change = rng.pick([0.03, 0.05, 0.07]);
  const factor = labR((1 + change) ** -3, 3);
  const answer = labR(n * factor, 0);
  return { id: "lab3-q1", concept: "New customers after a price rise", fromEpisode: 4, format: "numeric",
    prompt: `${tbMoney(n)} new customers a year, elasticity −3, price +${formatFixed(change * 100, 0)}% (factor ${formatFixed(factor, 3)}). How many new customers now, to the nearest whole?`,
    answer, tolerance: 0.5, explain: `${tbMoney(n)} × ${formatFixed(factor, 3)} = ${tbMoney(answer)}.` };
}
export function lab3Q2(rng) {
  const pif = rng.int(20, 40) * 100;
  const prem = rng.int(50, 80) * 10;
  const lc = rng.int(30, 45) * 10;
  const answer = labR((lc / prem) * 100, 1);
  return { id: "lab3-q2", concept: "Loss ratio after a price change", fromEpisode: 1, format: "numeric",
    prompt: `After a change: ${tbMoney(pif)} policies at ${tbMoney(prem)}, loss cost ${tbMoney(lc)}. What is the loss ratio, to one decimal?`,
    answer, tolerance: 0.05, unit: "%", explain: `Claims ÷ premium = (${tbMoney(pif)} × ${lc}) ÷ (${tbMoney(pif)} × ${prem}) = ${lc} ÷ ${prem} = ${formatFixed(answer, 1)}%.` };
}
export function lab3Q3(rng) {
  return { id: "lab3-q3", concept: "The weakest assumption", fromEpisode: 11, format: "choice",
    prompt: "An action estimate assumes renewing customers ignore a price rise. Why test before rolling it out?",
    options: rng.shuffle([
      { id: "renew", text: "Renewals are most of the book; if they react, the estimate is wrong", why: "Right: the untested assumption covers the biggest group." },
      { id: "maths", text: "The arithmetic might be wrong", why: "Arithmetic can be checked on paper; behaviour cannot." },
      { id: "rules", text: "Tests are always legally required", why: "Not always; and the reason here is evidence, not rules." },
    ]), answer: "renew", explain: "Estimates are only as good as their assumptions. A test measures the behaviour you assumed." };
}
export function lab3Q4(rng) {
  const prem = rng.int(150, 200) * 10000;
  const claims = labR(prem * rng.pick([0.55, 0.6, 0.62]), 0);
  const answer = labR(prem - prem * 0.3 - claims, 0);
  return { id: "lab3-q4", concept: "What is left after an action", fromEpisode: 1, format: "numeric",
    prompt: `After an action, premium ${tbMoney(prem)} and claims ${tbMoney(claims)}; costs 30%. What is left?`,
    answer, tolerance: 0.5, explain: `${tbMoney(prem)} − ${tbMoney(prem * 0.3)} − ${tbMoney(claims)} = ${tbMoney(answer)}.` };
}
export function lab3Q5() {
  return { id: "lab3-q5", concept: "Order of an action cycle", fromEpisode: 11, format: "order",
    prompt: "Put the action cycle in order.",
    items: [["diagnose", "Diagnose the cause"], ["estimate", "Estimate the impact of options"], ["decide", "Decide, with the teams involved"], ["implement", "Implement through change control"], ["measure", "Measure what actually happened"]].map(([id, text]) => ({ id, text })),
    answer: ["diagnose", "estimate", "decide", "implement", "measure"], explain: "Diagnose, estimate, decide, implement, measure: then start again with what you learned." };
}

export const lab3Exercise = {
  id: "lab3", number: 3, title: "Assess a proposed action", world: "ep11", background: "#262B33",
  kicker: "Exercise 3", blurb: "Estimate +5% on families, then judge how far to trust the estimate.", quizHeading: "The check",
  scenes: [lab3Scene1, lab3Decision1], quiz: [lab3Q1, lab3Q2, lab3Q3, lab3Q4, lab3Q5], sheet: { lines: [], terms: [] },
};
