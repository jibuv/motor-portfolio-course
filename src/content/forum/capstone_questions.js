/**
 * capstone_questions.js — the capstone's year-end review: twelve questions across the course,
 * fresh figures each sitting.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";
import { labR } from "../practice/lab_draw.js";

const capM = (v) => formatThousands(v);
const capF1 = (v) => formatFixed(v, 1);

export function capQ01(rng) {
  const lr = rng.pick([62, 64, 66.7, 68]);
  const cut = rng.pick([0.03, 0.05, 0.08]);
  const answer = labR(lr / (1 - cut), 1);
  return { id: "capstone-q01", concept: "Loss ratio after matching a price cut", fromEpisode: 8, format: "numeric",
    prompt: `A segment's loss ratio is ${capF1(lr)}%. You match a rival's ${formatFixed(cut * 100, 0)}% price cut with no change in claims. New loss ratio, to one decimal?`,
    answer, tolerance: 0.05, unit: "%", explain: `${capF1(lr)} ÷ ${formatFixed(1 - cut, 2)} = ${capF1(answer)}%. Same claims, less premium.` };
}
export function capQ02(rng) {
  const exp = rng.pick([9, 16, 25, 36]);
  const count = exp + Math.round(rng.pick([1.5, 2.5, 3.5]) * Math.sqrt(exp));
  const z = (count - exp) / Math.sqrt(exp);
  const answer = z > 3 ? "investigate" : z > 2 ? "watch" : "nothing";
  return { id: "capstone-q02", concept: "Signal or noise", fromEpisode: 3, format: "choice",
    prompt: `Expected ${exp} claims a month; this month ${count}. Amber beyond 2 standard deviations, red beyond 3. What do you do?`,
    options: rng.shuffle([["nothing", "Nothing special: within normal noise"], ["watch", "Confirm the data and watch another month"], ["investigate", "Investigate now"]].map(([id, text]) => ({ id, text, why: id === answer ? `Right: (${count} − ${exp}) ÷ ${Math.sqrt(exp)} = ${formatFixed(z, 2)}.` : `Compare (${count} − ${exp}) ÷ ${Math.sqrt(exp)} = ${formatFixed(z, 2)} with 2 and 3.` }))),
    answer, explain: `sd = √${exp} = ${Math.sqrt(exp)}; (${count} − ${exp}) ÷ ${Math.sqrt(exp)} = ${formatFixed(z, 2)} standard deviations.` };
}
export function capQ03(rng) {
  const lr = rng.pick([58, 60.5, 63]);
  const share = rng.pick([25, 40]);
  const sev = rng.pick([5, 7, 10]);
  const answer = labR((lr * share * sev) / 10000, 1);
  return { id: "capstone-q03", concept: "One cover's inflation on the book", fromEpisode: 7, format: "numeric",
    prompt: `Loss ratio ${capF1(lr)}%. One cover carries ${share}% of claims and its severity rises ${sev}%. By how many points does the loss ratio rise, to one decimal?`,
    answer, tolerance: 0.05, unit: "points", explain: `${capF1(lr)} × ${share}% × ${sev}% = ${capF1(answer)} points.` };
}
export function capQ04(rng) {
  const rel = rng.int(5, 20) * 10000;
  const gwp = rng.int(40, 60) * 100000;
  const answer = labR((rel / gwp) * 100, 1);
  return { id: "capstone-q04", concept: "A reserve release in the calendar year", fromEpisode: 2, format: "numeric",
    prompt: `Reserving releases ${capM(rel)} from last year's claims. Premium is ${capM(gwp)}. How many points does it take off the calendar-year loss ratio, to one decimal?`,
    answer, tolerance: 0.05, unit: "points", explain: `${capM(rel)} ÷ ${capM(gwp)} = ${capF1(answer)} points. This year's own business is unchanged.` };
}
export function capQ05(rng) {
  const infl = rng.pick([1.06, 1.08, 1.1, 1.12]);
  const rate = rng.pick([1.04, 1.05, 1.06]);
  const answer = labR((infl / rate - 1) * 100, 2);
  return { id: "capstone-q05", concept: "Rate adequacy gap", fromEpisode: 5, format: "numeric",
    prompt: `Claims inflation ${formatFixed((infl - 1) * 100, 0)}%, rate taken ${formatFixed((rate - 1) * 100, 0)}%. By what percentage does the loss ratio rise over the year, to two decimals?`,
    answer, tolerance: 0.011, unit: "%", explain: `${formatFixed(infl, 2)} ÷ ${formatFixed(rate, 2)} = ${formatFixed(infl / rate, 4)}: up ${formatFixed(answer, 2)}%.` };
}
export function capQ06(rng) {
  return { id: "capstone-q06", concept: "Diagnosing a sudden fall in sales", fromEpisode: 4, format: "choice",
    prompt: "Quotes on one channel are normal but its sales fell to almost nothing overnight; other channels are normal. First call?",
    options: rng.shuffle([
      { id: "it", text: "Data and IT: check the rating and the feed", why: "Right: steady quotes with no sales on one channel point to a system fault." },
      { id: "pricing", text: "Pricing: lower prices", why: "Prices did not change and other channels sell normally." },
      { id: "marketing", text: "Marketing: more advertising", why: "Customers are already arriving; they cannot buy." },
    ]), answer: "it", explain: "Quotes steady, sales collapsed on one channel only, overnight: the signature of a system or rating error." };
}
export function capQ07(rng) {
  const v = -rng.int(1, 5) * 1000;
  const l = -rng.int(5, 25) * 1000;
  return { id: "capstone-q07", concept: "Explaining a variance", fromEpisode: 12, format: "numeric",
    prompt: `A month's result missed plan by ${capM(v + l)}. The volume effect was ${capM(v)}. What was the loss-ratio effect?`,
    answer: l, tolerance: 0.5, explain: `${capM(v + l)} − (${capM(v)}) = ${capM(l)}. The parts must sum to the whole.` };
}
export function capQ08(rng) {
  const margin = rng.pick([60, 90, 120]);
  const r = rng.pick([0.75, 0.8, 0.85]);
  const cac = rng.pick([50, 80]);
  const answer = labR(margin / (1 - r) - cac, 0);
  return { id: "capstone-q08", concept: "Customer value", fromEpisode: 13, format: "numeric",
    prompt: `Margin ${margin} a year, retention ${formatFixed(r * 100, 0)}%, acquisition cost ${cac}. Customer value?`,
    answer, tolerance: 0.5, explain: `${margin} ÷ (1 − ${formatFixed(r, 2)}) − ${cac} = ${formatFixed(margin / (1 - r), 0)} − ${cac} = ${answer}.` };
}
export function capQ09(rng) {
  const claim = rng.pick([1.4, 1.8, 2.5, 3.2]);
  const answer = labR(Math.min(Math.max(claim - 1, 0), 1), 1);
  return { id: "capstone-q09", concept: "Reinsurance recovery", fromEpisode: 14, format: "numeric",
    prompt: `An excess-of-loss layer of 1m xs 1m. A bodily-injury claim of ${formatFixed(claim, 1)}m. Recovery, in millions?`,
    answer, tolerance: 0.05, unit: "m", explain: `Recovery = min(max(${formatFixed(claim, 1)} − 1, 0), 1) = ${formatFixed(answer, 1)}m.` };
}
export function capQ10(rng) {
  return { id: "capstone-q10", concept: "What a committee paper needs", fromEpisode: 15, format: "multiSelect",
    prompt: "Which belong in a committee paper for a rate increase? Select all that apply.",
    options: rng.shuffle([
      { id: "evidence", text: "The evidence: claims trend and rate adequacy", why: "Needed: why the change." },
      { id: "impact", text: "Impact by segment and on customers", why: "Needed: who is affected and how." },
      { id: "fair", text: "A fairness check", why: "Needed: conduct is a design input." },
      { id: "measure", text: "What will be measured afterwards", why: "Needed: how you will know it worked." },
      { id: "rival", text: "A rival's internal pricing documents", why: "No: that information should not be obtained or shared." },
    ]), answer: ["evidence", "impact", "fair", "measure"], explain: "Evidence, impact, fairness and measurement; never confidential competitor information." };
}
export function capQ11(rng) {
  return { id: "capstone-q11", concept: "Growth in the wrong place", fromEpisode: 6, format: "choice",
    prompt: "The book grew 6% and the loss ratio rose, though no segment's own loss ratio changed. Why?",
    options: rng.shuffle([
      { id: "mix", text: "Growth came from the segment with the highest loss ratio: mix", why: "Right: the book is a weighted average of its segments." },
      { id: "infl", text: "Claims inflation", why: "Inflation would move the segments' own loss ratios." },
      { id: "noise", text: "Noise", why: "A steady shift in shares is not noise." },
    ]), answer: "mix", explain: "When every segment stands still and the total moves, the weights moved: mix." };
}
export function capQ12() {
  return { id: "capstone-q12", concept: "Order of a portfolio response", fromEpisode: 11, format: "order",
    prompt: "Put the response to a red loss-ratio month in order.",
    items: [["data", "Confirm the data is right"], ["cause", "Diagnose the cause (frequency, severity, mix, large claims)"], ["options", "Estimate the options' impact"], ["agree", "Agree the action with the teams and committee"], ["measure", "Implement and measure"]].map(([id, text]) => ({ id, text })),
    answer: ["data", "cause", "options", "agree", "measure"], explain: "Data, cause, options, agreement, measurement." };
}

export const capQuestions = [capQ01, capQ02, capQ03, capQ04, capQ05, capQ06, capQ07, capQ08, capQ09, capQ10, capQ11, capQ12];
