/**
 * questions_impact.js — Episode 11 quiz, estimating impact: new sales through elasticity, a
 * table of policies after a rate change, premium change, the loss ratio after a rate change, and
 * a worked impact assessment with one wrong line. Fresh figures every sitting.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

/** School rounding to `places` decimals (matches the course bible). */
function ep11R(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}
const ep11M = (v) => formatThousands(v);
const ep11N = (v, p) => formatFixed(v, p);

/** Q1. New sales after a rate change, through elasticity. */
export function ep11Q01(rng) {
  const rate = rng.pick([3, 4, 5, 6, 8]);
  const e = rng.pick([-2, -2.5, -3]);
  const sales = rng.int(15, 40) * 10;
  const factor = ep11R((1 + rate / 100) ** e, 3);
  const answer = ep11R(sales * factor, 0);
  return { id: "ep11-q01", concept: "New sales after a rate change (elasticity)", fromEpisode: 11, format: "numeric",
    prompt: `A segment expects ${ep11M(sales)} new sales a year. Pricing proposes +${rate}% and new business has an elasticity of ${ep11N(e, 1)}. How many new sales should you expect, to the nearest whole sale?`,
    answer, tolerance: 1, unit: "sales",
    explain: `Sales move by the price factor to the power of the elasticity: ${ep11N(1 + rate / 100, 2)} to the power ${ep11N(e, 1)} = ${ep11N(factor, 3)}. ${ep11M(sales)} × ${ep11N(factor, 3)} = ${ep11M(answer)} sales.` };
}

/** Q2. Fill the policy table after a rate change: new sales, renewals, total. */
export function ep11Q02(rng) {
  const pif = rng.int(8, 30) * 100;
  const retention = rng.pick([75, 80, 85]);
  const renewals = ep11R(pif * retention / 100, 0);
  const fresh = pif - renewals;
  const nbFactor = rng.pick([0.864, 0.889, 0.915, 0.942]);
  const renFactor = rng.pick([0.952, 0.962, 0.971]);
  const nb = ep11R(fresh * nbFactor, 0);
  const ren = ep11R(renewals * renFactor, 0);
  return { id: "ep11-q02", concept: "Policies after a rate change", fromEpisode: 11, format: "table",
    prompt: `${ep11M(pif)} policies stand still: ${ep11M(renewals)} renewals and ${ep11M(fresh)} new sales. After a rate rise, new sales move by × ${ep11N(nbFactor, 3)} and renewals by × ${ep11N(renFactor, 3)}. Fill in each figure, to the nearest whole policy.`,
    rows: [{ id: "nb", label: "New sales after", value: null }, { id: "ren", label: "Renewals after", value: null }, { id: "total", label: "Policies after", value: null }],
    answer: { nb, ren, total: nb + ren }, tolerance: 0.5,
    explain: `New sales ${ep11M(fresh)} × ${ep11N(nbFactor, 3)} = ${ep11M(nb)}. Renewals ${ep11M(renewals)} × ${ep11N(renFactor, 3)} = ${ep11M(ren)}. Policies ${ep11M(nb)} + ${ep11M(ren)} = ${ep11M(nb + ren)}, down ${ep11M(pif - nb - ren)} from ${ep11M(pif)}.` };
}

/** Q3. Premium change after a rate rise that loses policies (can be negative). */
export function ep11Q03(rng) {
  const prem = rng.int(50, 130) * 10;
  const rate = rng.pick([3, 4, 5, 6]);
  const before = rng.int(8, 20) * 100;
  const after = before - rng.int(Math.round(before * 0.02), Math.round(before * 0.09));
  const newPrem = ep11R(prem * (1 + rate / 100), 2);
  const gwpAfter = ep11R(after * newPrem, 0);
  const answer = gwpAfter - before * prem;
  return { id: "ep11-q03", concept: "Premium change after a rate change", fromEpisode: 11, format: "numeric",
    prompt: `Using the figures shown, by how much does the segment's premium change? Give a fall as a negative number.`,
    picture: { kind: "table", title: "The impact assessment", header: ["Item", "Figure"], rows: [["Policies before", ep11M(before)], ["Average premium before", ep11M(prem)], ["Rate change", `+${rate}%`], ["Policies after", ep11M(after)]] },
    answer, tolerance: 0.5,
    explain: `New average premium ${ep11M(prem)} × ${ep11N(1 + rate / 100, 2)} = ${ep11N(newPrem, 2)}. Premium after ${ep11M(after)} × ${ep11N(newPrem, 2)} = ${ep11M(gwpAfter)}; before ${ep11M(before)} × ${ep11M(prem)} = ${ep11M(before * prem)}. Change ${ep11M(answer)}. ${answer < 0 ? "A rate rise, yet less premium: the policies lost outweigh the higher price." : "The higher price outweighs the policies lost."}` };
}

/** Q4. The loss ratio after a rate change, claims per policy unchanged. */
export function ep11Q04(rng) {
  const prem = rng.int(60, 130) * 10;
  const cost = ep11R(prem * rng.int(60, 75) / 100 / 10, 0) * 10;
  const rate = rng.pick([3, 4, 5, 6, 8]);
  const newPrem = ep11R(prem * (1 + rate / 100), 2);
  const answer = ep11R((cost / newPrem) * 100, 1);
  return { id: "ep11-q04", concept: "Loss ratio after a rate change", fromEpisode: 11, format: "numeric",
    prompt: `A segment's average premium is ${ep11M(prem)} and its loss cost ${ep11M(cost)}. After a +${rate}% rate change, with the loss cost per policy unchanged, what is its loss ratio, to one decimal?`,
    answer, tolerance: 0.05, unit: "%",
    explain: `New premium ${ep11M(prem)} × ${ep11N(1 + rate / 100, 2)} = ${ep11N(newPrem, 2)}. Loss ratio ${ep11M(cost)} ÷ ${ep11N(newPrem, 2)} = ${ep11N(answer, 1)}%, from ${ep11N(ep11R((cost / prem) * 100, 1), 1)}% before. If the customers who leave were the lower risks, the true figure would be a little higher (a second-order effect).` };
}

/** Q5. Spot the wrong line in an impact assessment. */
export function ep11Q05(rng) {
  const prem = rng.int(80, 130) * 10;
  const pif = rng.int(8, 15) * 100;
  const factor = rng.pick([0.94, 0.95, 0.96]);
  const cost = ep11R(prem * 0.65 / 10, 0) * 10;
  const newPrem = ep11R(prem * 1.05, 2);
  const after = ep11R(pif * factor, 0);
  const gwp = ep11R(after * newPrem, 0);
  const lr = ep11R((cost / newPrem) * 100, 1);
  const wrong = rng.pick(["prem", "pol", "gwp", "lr"]);
  const lines = [
    { id: "prem", text: `New average premium = ${ep11M(prem)} × 1.05 = ${ep11N(wrong === "prem" ? prem + 50 : newPrem, 2)}` },
    { id: "pol", text: `Policies after = ${ep11M(pif)} × ${ep11N(factor, 2)} = ${ep11M(wrong === "pol" ? after + 60 : after)}` },
    { id: "gwp", text: `Premium after = ${ep11M(after)} × ${ep11N(newPrem, 2)} = ${ep11M(wrong === "gwp" ? ep11R(pif * newPrem, 0) : gwp)}` },
    { id: "lr", text: `Loss ratio after = ${ep11M(cost)} ÷ ${ep11N(newPrem, 2)} = ${ep11N(wrong === "lr" ? ep11R((cost / prem) * 100, 1) : lr, 1)}%` },
  ];
  const fix = { prem: `${ep11M(prem)} × 1.05 = ${ep11N(newPrem, 2)}`, pol: `${ep11M(pif)} × ${ep11N(factor, 2)} = ${ep11M(after)}`,
    gwp: `${ep11M(after)} × ${ep11N(newPrem, 2)} = ${ep11M(gwp)} (policies after, not before)`, lr: `${ep11M(cost)} ÷ ${ep11N(newPrem, 2)} = ${ep11N(lr, 1)}% (the new premium, not the old)` }[wrong];
  return { id: "ep11-q05", concept: "Checking an impact assessment", fromEpisode: 11, format: "spotError",
    prompt: `A colleague assessed +5% on a segment of ${ep11M(pif)} policies at ${ep11M(prem)}, loss cost ${ep11M(cost)}. Which line is wrong?`,
    lines, answer: wrong, explain: `The wrong line should read ${fix}. Each line uses the figures from the line before it.` };
}
