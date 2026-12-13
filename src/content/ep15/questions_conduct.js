/**
 * questions_conduct.js — Episode 15 quiz, the arithmetic of fair pricing: a price differential, a
 * renewal against its equivalent new-business price, a differential table, an add-on's claims per
 * 100 of premium, and checking a committee paper's numbers. Fresh figures every sitting.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

const ep15QM = (v) => formatThousands(v);

/** School rounding to `places` decimals (matches the course bible). */
function ep15Round(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}

/** Q1. A price differential against the equivalent new-business price. */
export function ep15Q01(rng) {
  const enbp = rng.int(40, 90) * 10;
  const prem = enbp + rng.int(2, 12) * 5;
  const answer = ep15Round((prem / enbp - 1) * 100, 1);
  return { id: "ep15-q01", concept: "A price differential", fromEpisode: 15, format: "numeric",
    prompt: `Customers of long tenure pay ${ep15QM(prem)} on average; a new customer with the same risk, through the same channel, would pay ${ep15QM(enbp)}. What is the price differential (%), to one decimal?`,
    answer, tolerance: 0.05, unit: "%",
    explain: `Differential = premium ÷ equivalent new-business price − 1 = ${ep15QM(prem)} ÷ ${ep15QM(enbp)} − 1 = ${formatFixed(answer, 1)}%. The gap in money is ${ep15QM(prem - enbp)}.` };
}

/** Q2. How far a renewal quote must come down under a renewal-price cap. */
export function ep15Q02(rng) {
  const enbp = rng.int(45, 95) * 10;
  const quote = enbp + rng.pick([-20, 15, 30, 45, 60, 75]);
  const answer = Math.max(0, quote - enbp);
  return { id: "ep15-q02", concept: "Renewal against the equivalent new-business price", fromEpisode: 15, format: "numeric",
    prompt: "In a market where a renewal may not exceed the equivalent new-business price (the UK since January 2022), by how much must this renewal quote come down? Enter 0 if it may stand.",
    picture: { kind: "table", title: "The renewal", header: ["Item", "Price"], rows: [["Renewal quote", ep15QM(quote)], ["Equivalent new-business price", ep15QM(enbp)]] },
    answer, tolerance: 0.5,
    explain: answer > 0 ? `The quote ${ep15QM(quote)} is above ${ep15QM(enbp)}: it must come down by ${ep15QM(quote)} − ${ep15QM(enbp)} = ${ep15QM(answer)}.` : `The quote ${ep15QM(quote)} is already at or below ${ep15QM(enbp)}, so it may stand: 0.` };
}

/** Q3. Fill a differential table by tenure. */
export function ep15Q03(rng) {
  const groups = [["t2", "2 to 3 years"], ["t4", "4 to 6 years"], ["t7", "7 years or more"]];
  let step = 0;
  const rows = groups.map(([id, name]) => {
    step += rng.int(2, 5);
    const enbp = rng.int(55, 62) * 10;
    const prem = enbp + step * 5;
    return { id, name, enbp, prem, diff: ep15Round((prem / enbp - 1) * 100, 1) };
  });
  return { id: "ep15-q03", concept: "Reading a tenure differential table", fromEpisode: 15, format: "table",
    prompt: "Fill in each tenure group's differential against its equivalent new-business price (%), to one decimal.",
    rows: rows.map((r) => ({ id: r.id, label: `${r.name}: pays ${ep15QM(r.prem)}, new-business equivalent ${ep15QM(r.enbp)}`, value: null })),
    answer: Object.fromEntries(rows.map((r) => [r.id, r.diff])), tolerance: 0.05,
    explain: rows.map((r) => `${r.name}: ${ep15QM(r.prem)} ÷ ${ep15QM(r.enbp)} − 1 = ${formatFixed(r.diff, 1)}%.`).join(" ") + " A gap that grows with tenure needs a reason in risk or cost." };
}

/** Q4. An add-on's claims paid back per 100 of premium. */
export function ep15Q04(rng) {
  const sold = rng.int(10, 40) * 100;
  const price = rng.pick([20, 25, 30, 40, 50]);
  const claims = rng.int(3, 30) * 1000;
  const answer = ep15Round((claims / (sold * price)) * 100, 1);
  return { id: "ep15-q04", concept: "Fair value: claims paid back", fromEpisode: 15, format: "numeric",
    prompt: `An add-on was sold to ${ep15QM(sold)} customers at ${ep15QM(price)} each and paid ${ep15QM(claims)} in claims. How much of every 100 of premium came back in claims, to one decimal?`,
    answer, tolerance: 0.05, unit: "of every 100",
    explain: `Premium ${ep15QM(sold)} × ${ep15QM(price)} = ${ep15QM(sold * price)}. Claims per 100 = ${ep15QM(claims)} ÷ ${ep15QM(sold * price)} × 100 = ${formatFixed(answer, 1)}. ${answer < 30 ? "That is low: the fair-value assessment must ask why." : "Not alarming on its own; look at cover, service and costs too."}` };
}

/** Q5. Spot the wrong line in a committee paper's numbers. */
export function ep15Q05(rng) {
  const premium = rng.int(40, 70) * 100000;
  const rate = rng.pick([5, 6, 7, 8, 9]);
  const enbp = rng.int(50, 70) * 10;
  const prem = enbp + rng.int(4, 12) * 5;
  const wrong = rng.pick(["impact", "diff", "cap"]);
  const impact = premium * rate / 100;
  const diff = ep15Round((prem / enbp - 1) * 100, 1);
  const lines = [
    { id: "impact", text: `Premium effect if all stay = ${ep15QM(premium)} × ${rate}% = ${ep15QM(wrong === "impact" ? impact * 10 : impact)}` },
    { id: "diff", text: `Long-tenure differential = ${ep15QM(prem)} ÷ ${ep15QM(enbp)} − 1 = ${formatFixed(wrong === "diff" ? diff + 3 : diff, 1)}%` },
    { id: "cap", text: `Most a long-tenure renewal may cost (cap rule) = ${ep15QM(wrong === "cap" ? prem : enbp)}` },
  ];
  const fix = { impact: `${ep15QM(premium)} × ${rate}% = ${ep15QM(impact)}`, diff: `${ep15QM(prem)} ÷ ${ep15QM(enbp)} − 1 = ${formatFixed(diff, 1)}%`, cap: `the equivalent new-business price, ${ep15QM(enbp)}` }[wrong];
  return { id: "ep15-q05", concept: "Checking a committee paper", fromEpisode: 15, format: "spotError",
    prompt: `A paper proposes ${rate}% rate on a book with premium ${ep15QM(premium)}. Long-tenure customers pay ${ep15QM(prem)} against an equivalent new-business price of ${ep15QM(enbp)}. Which line is wrong?`,
    lines, answer: wrong, explain: `The wrong line should read ${fix}. A committee checks each figure against its inputs.` };
}
