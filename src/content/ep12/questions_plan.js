/**
 * questions_plan.js — Episode 12 quiz, building a plan: exposure from the funnel, planned claims
 * from loss cost and inflation, the planned result, the volume variance and the loss-ratio
 * effect. Fresh figures every sitting.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

/** School rounding to `places` decimals (matches the course bible). */
function ep12R(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}
const ep12M = (v) => formatThousands(v);
const ep12N = (v, p) => formatFixed(v, p);

/** Q1. Exposure as the average in force, from renewals and new sales. */
export function ep12Q01(rng) {
  const start = rng.int(40, 120) * 100;
  const retention = rng.pick([75, 78, 80, 82, 85]);
  const renewals = ep12R(start * retention / 100, 0);
  const sales = rng.int(15, 35) * start / 100;
  const end = renewals + sales;
  const answer = ep12R((start + end) / 2, 0);
  return { id: "ep12-q01", concept: "Exposure for a plan", fromEpisode: 12, format: "numeric",
    prompt: `A book starts the year with ${ep12M(start)} policies. ${ep12M(renewals)} are expected to renew and ${ep12M(sales)} new customers to join. Taking exposure as the average in force, how many vehicle-years should the plan use?`,
    answer, tolerance: 0.5, unit: "vehicle-years",
    explain: `Year end: ${ep12M(renewals)} + ${ep12M(sales)} = ${ep12M(end)}. Average in force: (${ep12M(start)} + ${ep12M(end)}) ÷ 2 = ${ep12M(answer)} vehicle-years.` };
}

/** Q2. Planned claims = exposure × loss cost × (1 + inflation). */
export function ep12Q02(rng) {
  const exposure = rng.int(50, 120) * 100;
  const cost = rng.int(3000, 4500) / 10;
  const infl = rng.pick([6, 7, 8, 9, 10, 12]);
  const next = ep12R(cost * (1 + infl / 100), 2);
  const answer = ep12R(exposure * next, 0);
  return { id: "ep12-q02", concept: "Planned claims", fromEpisode: 12, format: "numeric",
    prompt: `This year's loss cost is ${ep12N(cost, 2)} per vehicle-year and pricing's claims trend is ${infl}%. With ${ep12M(exposure)} vehicle-years planned, what are next year's planned claims? (Round the loss cost to two decimals first.)`,
    answer, tolerance: 0.5,
    explain: `Loss cost next year: ${ep12N(cost, 2)} × ${ep12N(1 + infl / 100, 2)} = ${ep12N(next, 2)}. Claims: ${ep12M(exposure)} × ${ep12N(next, 2)} = ${ep12M(answer)}.` };
}

/** Q3. The planned result from premium and claims (picture: the plan's lines). */
export function ep12Q03(rng) {
  const exposure = rng.int(50, 120) * 100;
  const prem = rng.int(5500, 7500) / 10;
  const cost = ep12R(prem * rng.int(58, 68) / 100, 2);
  const premium = ep12R(exposure * prem, 0);
  const claims = ep12R(exposure * cost, 0);
  const costs = ep12R(premium * 0.3, 0);
  const answer = premium - costs - claims;
  return { id: "ep12-q03", concept: "The planned result", fromEpisode: 12, format: "numeric",
    prompt: "Using the plan's lines shown, with expenses and commission at 30% of premium, what is the planned result?",
    picture: { kind: "table", title: "Next year's plan", header: ["Line", "Figure"], rows: [["Vehicle-years", ep12M(exposure)], ["Premium per vehicle-year", ep12N(prem, 2)], ["Loss cost per vehicle-year", ep12N(cost, 2)], ["Expenses and commission", "30% of premium"]] },
    answer, tolerance: 0.5,
    explain: `Premium ${ep12M(exposure)} × ${ep12N(prem, 2)} = ${ep12M(premium)}. Claims ${ep12M(exposure)} × ${ep12N(cost, 2)} = ${ep12M(claims)}. Costs 30% = ${ep12M(costs)}. Result ${ep12M(premium)} − ${ep12M(costs)} − ${ep12M(claims)} = ${ep12M(answer)}.` };
}

/** Q4. Volume variance = premium gap × planned margin. */
export function ep12Q04(rng) {
  const plan = rng.int(30, 60) * 10000;
  const gap = -rng.int(1, 6) * 5000;
  const planLr = rng.pick([60, 61, 62, 63, 64, 65]);
  const margin = 100 - planLr - 30;
  const answer = ep12R(gap * margin / 100, 0);
  return { id: "ep12-q04", concept: "Volume variance", fromEpisode: 12, format: "numeric",
    prompt: `Planned premium for the month was ${ep12M(plan)}; actual premium was ${ep12M(plan + gap)}. The plan's loss ratio is ${planLr}% and expenses take 30%. What is the volume variance on the result? (Adverse as a negative number.)`,
    answer, tolerance: 0.5,
    explain: `Planned margin 100 − ${planLr} − 30 = ${margin}%. Volume variance = premium missed × planned margin = ${ep12M(gap)} × ${margin}% = ${ep12M(answer)}.` };
}

/** Q5. Loss-ratio effect = − actual premium × extra points. */
export function ep12Q05(rng) {
  const actual = rng.int(30, 60) * 10000;
  const planLr = rng.pick([60, 61, 62, 63]);
  const pts = rng.pick([1.5, 2, 2.5, 3, 3.5, 4]);
  const answer = ep12R(-actual * pts / 100, 0);
  return { id: "ep12-q05", concept: "Loss-ratio effect on the result", fromEpisode: 12, format: "numeric",
    prompt: `The month's premium was ${ep12M(actual)}. The loss ratio was ${ep12N(planLr + pts, 1)}% against a plan of ${ep12N(planLr, 1)}%. What does the higher loss ratio cost the result? (As a negative number.)`,
    answer, tolerance: 0.5,
    explain: `${ep12N(planLr + pts, 1)} − ${ep12N(planLr, 1)} = ${ep12N(pts, 1)} extra points, each costing 1% of the premium written: −${ep12M(actual)} × ${ep12N(pts, 1)}% = ${ep12M(answer)}.` };
}
