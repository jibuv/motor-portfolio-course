/**
 * questions_book.js — Episode 1 quiz, the arithmetic of a book: loss cost, loss ratio, what
 * is left of every 100, a segment's money result, the book's average premium, expected claims,
 * a table to fill and a worked check with one wrong line. Fresh figures every sitting.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

/** School rounding to `places` decimals (matches the course bible). */
function ep01R(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}
const ep01M = (v) => formatThousands(v);
const ep01F = (v, p) => formatFixed(v, p);

/** Q1. Loss cost = frequency × average claim. */
export function ep01Q01(rng) {
  const freq = rng.pick([0.05, 0.06, 0.08, 0.10, 0.12, 0.15, 0.18, 0.22]);
  const sev = rng.int(20, 60) * 100;
  const answer = ep01R(freq * sev, 0);
  return { id: "ep01-q01", concept: "Loss cost from frequency and average claim", fromEpisode: 1, format: "numeric",
    prompt: `A segment has a claim frequency of ${ep01F(freq, 2)} and an average claim of ${ep01M(sev)}. What is its loss cost per policy?`,
    answer, tolerance: 0.5, unit: "per policy",
    explain: `Loss cost = frequency × average claim = ${ep01F(freq, 2)} × ${ep01M(sev)} = ${ep01M(answer)} per policy.` };
}

/** Q2. Loss ratio = loss cost ÷ average premium. */
export function ep01Q02(rng) {
  const prem = rng.int(30, 140) * 10;
  const cost = rng.int(Math.round(prem * 0.04), Math.round(prem * 0.08)) * 10;
  const answer = ep01R((cost / prem) * 100, 1);
  return { id: "ep01-q02", concept: "Loss ratio from loss cost and premium", fromEpisode: 1, format: "numeric",
    prompt: `Policies in a segment cost ${ep01M(prem)} on average and their loss cost is ${ep01M(cost)}. What is the segment's loss ratio, to one decimal?`,
    answer, tolerance: 0.05, unit: "%",
    explain: `Loss ratio = loss cost ÷ premium = ${ep01M(cost)} ÷ ${ep01M(prem)} = ${ep01F(answer, 1)}%.` };
}

/** Q3. What is left of every 100 after claims and running costs. */
export function ep01Q03(rng) {
  const lr = ep01R(rng.int(520, 690) / 10, 1);
  const costs = rng.pick([25, 28, 30, 32]);
  const answer = ep01R(100 - lr - costs, 1);
  return { id: "ep01-q03", concept: "What is left of every 100 of premium", fromEpisode: 1, format: "numeric",
    prompt: `A segment's loss ratio is ${ep01F(lr, 1)}% and running costs take ${costs} of every 100 of premium. How much of every 100 is left?`,
    answer, tolerance: 0.05, unit: "of every 100",
    explain: `100 − ${ep01F(lr, 1)} − ${costs} = ${ep01F(answer, 1)}. ${answer < 5 ? "That is a thin margin: little room for a bad year." : "Claims and costs are covered with room to spare."}` };
}

/** Q4. A segment's result in money: premium − costs − claims. */
export function ep01Q04(rng) {
  const pif = rng.int(5, 40) * 100;
  const prem = rng.int(40, 120) * 10;
  const lossCost = rng.int(Math.round(prem * 0.05), Math.round(prem * 0.068)) * 10;
  const gwp = pif * prem;
  const costs = gwp * 0.3;
  const claims = pif * lossCost;
  const answer = gwp - costs - claims;
  return { id: "ep01-q04", concept: "A segment's result in money", fromEpisode: 1, format: "numeric",
    prompt: `${ep01M(pif)} policies at an average premium of ${ep01M(prem)}, loss cost ${ep01M(lossCost)} per policy, running costs 30% of premium. What does the segment leave after claims and costs?`,
    picture: { kind: "table", title: "The segment", header: ["Item", "Figure"], rows: [["Policies", ep01M(pif)], ["Average premium", ep01M(prem)], ["Loss cost per policy", ep01M(lossCost)], ["Running costs", "30% of premium"]] },
    answer, tolerance: 0.5,
    explain: `Premium ${ep01M(pif)} × ${ep01M(prem)} = ${ep01M(gwp)}. Costs 30% = ${ep01M(costs)}. Claims ${ep01M(pif)} × ${ep01M(lossCost)} = ${ep01M(claims)}. Left: ${ep01M(gwp)} − ${ep01M(costs)} − ${ep01M(claims)} = ${ep01M(answer)}.` };
}

/** Q5. The book's average premium is total premium ÷ total policies (weighted, not a plain average). */
export function ep01Q05(rng) {
  const a = { pif: rng.int(5, 20) * 100, prem: rng.int(90, 140) * 10 };
  const b = { pif: rng.int(20, 50) * 100, prem: rng.int(35, 60) * 10 };
  const total = a.pif * a.prem + b.pif * b.prem;
  const answer = ep01R(total / (a.pif + b.pif), 2);
  return { id: "ep01-q05", concept: "A book's average premium", fromEpisode: 1, format: "numeric",
    prompt: `A book has ${ep01M(a.pif)} young-driver policies at ${ep01M(a.prem)} and ${ep01M(b.pif)} mature-driver policies at ${ep01M(b.prem)}. What is its average premium, to two decimals?`,
    picture: { kind: "bars", title: "Policies in each segment", rows: [
      { label: "Young drivers", value: a.pif, text: ep01M(a.pif), tone: "young" },
      { label: "Mature drivers", value: b.pif, text: ep01M(b.pif), tone: "mature" }] },
    answer, tolerance: 0.01,
    explain: `Total premium ${ep01M(a.pif * a.prem)} + ${ep01M(b.pif * b.prem)} = ${ep01M(total)}, over ${ep01M(a.pif + b.pif)} policies = ${ep01F(answer, 2)}. Not the plain average of the two prices: each price counts by its number of policies.` };
}

/** Q6. Expected claim count = policies × frequency. */
export function ep01Q06(rng) {
  const pif = rng.int(10, 60) * 100;
  const freq = rng.pick([0.06, 0.08, 0.09, 0.10, 0.12, 0.20]);
  const answer = ep01R(pif * freq, 0);
  return { id: "ep01-q06", concept: "Expected number of claims", fromEpisode: 1, format: "numeric",
    prompt: `How many claims should a year bring from ${ep01M(pif)} policies with a claim frequency of ${ep01F(freq, 2)}?`,
    answer, tolerance: 0.5, unit: "claims",
    explain: `Claims expected = policies × frequency = ${ep01M(pif)} × ${ep01F(freq, 2)} = ${ep01M(answer)}.` };
}

/** Q7. Fill a small table of loss ratios. */
export function ep01Q07(rng) {
  const rows = [["young", "Young drivers"], ["families", "Families"]].map(([id, name]) => {
    const prem = rng.int(50, 130) * 10;
    const cost = rng.int(Math.round(prem * 0.05), Math.round(prem * 0.07)) * 10;
    return { id, name, prem, cost, lr: ep01R((cost / prem) * 100, 1) };
  });
  return { id: "ep01-q07", concept: "Loss ratios by segment", fromEpisode: 1, format: "table",
    prompt: "Fill in each segment's loss ratio (%), to one decimal.",
    rows: rows.map((r) => ({ id: r.id, label: `${r.name}: loss cost ${ep01M(r.cost)}, premium ${ep01M(r.prem)}`, value: null })),
    answer: Object.fromEntries(rows.map((r) => [r.id, r.lr])), tolerance: 0.05,
    explain: rows.map((r) => `${r.name}: ${ep01M(r.cost)} ÷ ${ep01M(r.prem)} = ${ep01F(r.lr, 1)}%.`).join(" ") };
}

/** Q8. Spot the wrong line in a worked check of one segment. */
export function ep01Q08(rng) {
  const freq = rng.pick([0.08, 0.10, 0.12]);
  const sev = rng.int(30, 45) * 100;
  const prem = rng.int(55, 75) * 10;
  const cost = ep01R(freq * sev, 0);
  const lr = ep01R((cost / prem) * 100, 1);
  const left = ep01R(100 - lr - 30, 1);
  const wrong = rng.pick(["cost", "lr", "left"]);
  const lines = [
    { id: "cost", text: `Loss cost = ${ep01F(freq, 2)} × ${ep01M(sev)} = ${ep01M(wrong === "cost" ? cost + 40 : cost)}` },
    { id: "lr", text: `Loss ratio = ${ep01M(cost)} ÷ ${ep01M(prem)} = ${ep01F(wrong === "lr" ? lr + 4 : lr, 1)}%` },
    { id: "left", text: `Left of every 100 = 100 − ${ep01F(lr, 1)} − 30 = ${ep01F(wrong === "left" ? left + 30 : left, 1)}` },
  ];
  const fix = { cost: `${ep01F(freq, 2)} × ${ep01M(sev)} = ${ep01M(cost)}`, lr: `${ep01M(cost)} ÷ ${ep01M(prem)} = ${ep01F(lr, 1)}%`, left: `100 − ${ep01F(lr, 1)} − 30 = ${ep01F(left, 1)}` }[wrong];
  return { id: "ep01-q08", concept: "Checking a segment's arithmetic", fromEpisode: 1, format: "spotError",
    prompt: `A colleague checked a segment with premium ${ep01M(prem)} and running costs of 30%. Which line is wrong?`,
    lines, answer: wrong, explain: `The wrong line should read ${fix}. Check each step with the figures on the line before.` };
}
