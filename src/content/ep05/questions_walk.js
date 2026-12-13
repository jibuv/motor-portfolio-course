/**
 * questions_walk.js — Episode 5 quiz, the arithmetic of rate: the price walk (multiply, never
 * add), a walk with one wrong line, earned rate by year, the year-1 loss ratio under claims
 * inflation, and the adequacy gap. Fresh figures every sitting.
 */

import { formatFixed } from "../../domain/format.js";

/** School rounding to `places` decimals (matches the course bible). */
function ep05WalkR(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}
const ep05WalkF = (v, p) => formatFixed(v, p);

/** Q1. Total change in average premium from rate and mix: multiply the factors. */
export function ep05Q01(rng) {
  const rate = rng.int(3, 10);
  const mix = rng.int(150, 700) / 100;
  const factor = ep05WalkR((1 + rate / 100) * (1 + mix / 100), 5);
  const answer = ep05WalkR((factor - 1) * 100, 2);
  return { id: "ep05-q01", concept: "The price walk multiplies", fromEpisode: 5, format: "numeric",
    prompt: `Mix lifted average premium by ${ep05WalkF(mix, 2)}%, risk change was nil, and the rate change was ${rate}%. By how much did average premium change in total, in %, to two decimals?`,
    answer, tolerance: 0.011, unit: "%",
    explain: `Multiply the factors: ${ep05WalkF(1 + mix / 100, 4)} × ${ep05WalkF(1 + rate / 100, 2)} = ${ep05WalkF(factor, 5)}, so +${ep05WalkF(answer, 2)}%. Adding (${ep05WalkF(mix, 2)} + ${rate} = ${ep05WalkF(mix + rate, 2)}%) misses the rate charged on the extra mix premium.` };
}

/** Q2. Spot the wrong line in a price walk. */
export function ep05Q02(rng) {
  const before = rng.int(50000, 80000) / 100;
  const mix = rng.int(200, 700) / 100;
  const rate = rng.pick([5, 6, 7, 8, 9, 10]);
  const mf = 1 + mix / 100;
  const afterMix = ep05WalkR(before * mf, 2);
  const after = ep05WalkR(afterMix * (1 + rate / 100), 2);
  const total = ep05WalkR(after / before, 5);
  const pct = ep05WalkR((total - 1) * 100, 2);
  const wrong = rng.pick(["mix", "total", "report"]);
  const lines = [
    { id: "mix", text: `After mix: ${ep05WalkF(before, 2)} × ${ep05WalkF(mf, 4)} = ${ep05WalkF(wrong === "mix" ? afterMix + 12 : afterMix, 2)}` },
    { id: "rate", text: `After rate: ${ep05WalkF(afterMix, 2)} × ${ep05WalkF(1 + rate / 100, 2)} = ${ep05WalkF(after, 2)}` },
    { id: "total", text: wrong === "total" ? `Total change: ${ep05WalkF(mix, 2)}% + ${rate}% = ${ep05WalkF(mix + rate, 2)}%` : `Total change: ${ep05WalkF(after, 2)} ÷ ${ep05WalkF(before, 2)} = ${ep05WalkF(total, 5)}, so +${ep05WalkF(pct, 2)}%` },
    { id: "report", text: `Rate taken this year: ${wrong === "report" ? ep05WalkF(pct, 2) : rate}%` },
  ];
  const fix = {
    mix: `${ep05WalkF(before, 2)} × ${ep05WalkF(mf, 4)} = ${ep05WalkF(afterMix, 2)}`,
    total: `${ep05WalkF(after, 2)} ÷ ${ep05WalkF(before, 2)} = ${ep05WalkF(total, 5)}, so +${ep05WalkF(pct, 2)}%: the steps multiply, they do not add`,
    report: `rate ${rate}%: the ${ep05WalkF(pct, 2)}% is premium change, which includes mix`,
  }[wrong];
  return { id: "ep05-q02", concept: "Checking a price walk", fromEpisode: 5, format: "spotError",
    prompt: `A colleague walked last year's average premium of ${ep05WalkF(before, 2)} to this year's, with mix +${ep05WalkF(mix, 2)}% and rate +${rate}%. Which line is wrong?`,
    lines, answer: wrong, explain: `The wrong line should read: ${fix}.` };
}

/** Q3. Earned rate in years 1 and 2 for a rate written evenly from 1 January. */
export function ep05Q03(rng) {
  const rate = rng.pick([4, 5, 6, 7, 9, 10, 12]);
  return { id: "ep05-q03", concept: "Written against earned rate", fromEpisode: 5, format: "table",
    prompt: `A ${rate}% rate goes live on 1 January; annual policies are written evenly, no further rate. Fill in the earned rate (%) each year.`,
    rows: [{ id: "year1", label: "Year 1", value: null }, { id: "year2", label: "Year 2", value: null }],
    answer: { year1: ep05WalkR(rate / 2, 1), year2: rate }, tolerance: 0.05,
    explain: `The average policy is written on 1 July and earns half its year by 31 December, so year 1 earns ${rate}% × ½ = ${ep05WalkF(rate / 2, 1)}%. In year 2 every policy earning was written on the new rates: ${rate}%.` };
}

/** Q4. Year-1 loss ratio: inflate claims, divide by the earned rate. */
export function ep05Q04(rng) {
  const lr = rng.int(550, 700) / 10;
  const infl = rng.int(5, 12);
  const written = rng.pick([4, 6, 8, 10, 12]);
  const earned = written / 2;
  const answer = ep05WalkR((lr * (1 + infl / 100)) / (1 + earned / 100), 1);
  return { id: "ep05-q04", concept: "Loss ratio under claims inflation", fromEpisode: 5, format: "numeric",
    prompt: "Annual policies are written evenly through the year, and the new rate goes live on 1 January. Using the table, what is the year-1 loss ratio, in %, to one decimal?",
    picture: { kind: "table", title: "The book", header: ["Item", "Figure"], rows: [["Loss ratio now", `${ep05WalkF(lr, 1)}%`], ["Claims inflation", `${infl}% a year`], ["Rate written from 1 January", `${written}%`]] },
    answer, tolerance: 0.1, unit: "%",
    explain: `Only half the written rate is earned in year 1: ${written}% × ½ = ${ep05WalkF(earned, 0)}%. Loss ratio = ${ep05WalkF(lr, 1)}% × ${ep05WalkF(1 + infl / 100, 2)} ÷ ${ep05WalkF(1 + earned / 100, 2)} = ${ep05WalkF(answer, 1)}%.` };
}

/** Q5. The adequacy gap: (1 + inflation) ÷ (1 + rate) − 1, not a subtraction. */
export function ep05Q05(rng) {
  const infl = rng.int(6, 12);
  const rate = infl - rng.int(1, 5);
  const factor = ep05WalkR((1 + infl / 100) / (1 + rate / 100), 4);
  const answer = ep05WalkR((factor - 1) * 100, 2);
  return { id: "ep05-q05", concept: "The rate adequacy gap", fromEpisode: 5, format: "numeric",
    prompt: `Claims inflation is ${infl}% a year. The book takes ${rate}% of rate, fully earned. By how much do claims outrun premium each year, in %, to two decimals?`,
    answer, tolerance: 0.011, unit: "% a year",
    explain: `${ep05WalkF(1 + infl / 100, 2)} ÷ ${ep05WalkF(1 + rate / 100, 2)} = ${ep05WalkF(factor, 4)}: a gap of ${ep05WalkF(answer, 2)}% a year. Close to ${infl} − ${rate} = ${infl - rate}, but the factors divide. Holding the loss ratio needs ${infl}% of rate, earned.` };
}
