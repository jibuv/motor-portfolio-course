/**
 * questions_funnel.js — Episode 4 quiz, the arithmetic of volume: conversion from a funnel,
 * next year's policy count by channel, the conversion needed to stand still, elasticity in
 * numbers and in words. Fresh figures every sitting.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

/** School rounding to `places` decimals (matches the course bible). */
export function ep04QfR(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}
const ep04QfF = formatFixed;
const ep04QfT = formatThousands;

/** Q1. Conversion rate from a funnel: quotes are requests less declines and referrals. */
export function ep04Q01(rng) {
  const quotes = rng.int(40, 90) * 1000;
  const declined = rng.int(15, 45) * 100;
  const referred = rng.int(5, 20) * 100;
  const requests = quotes + declined + referred;
  const conv = rng.int(20, 45) / 10;
  const sales = ep04QfR((quotes * conv) / 100, 0);
  const answer = ep04QfR((sales / quotes) * 100, 1);
  return { id: "ep04-q01", concept: "Conversion rate from a funnel", fromEpisode: 4, format: "numeric",
    prompt: `${ep04QfT(requests)} people asked for a price; ${ep04QfT(declined)} were declined and ${ep04QfT(referred)} referred to an underwriter. ${ep04QfT(sales)} of those quoted bought. What was the conversion rate, in %, to one decimal?`,
    picture: { kind: "bars", title: "Quote requests", rows: [{ label: "Requests", value: requests, text: ep04QfT(requests), tone: "premium" },
      { label: "Declined", value: declined, text: ep04QfT(declined), tone: "claims" }, { label: "Referred", value: referred, text: ep04QfT(referred), tone: "families" }] },
    answer, tolerance: 0.06, unit: "%",
    explain: `Quotes are requests less declines and referrals: ${ep04QfT(requests)} − ${ep04QfT(declined)} − ${ep04QfT(referred)} = ${ep04QfT(quotes)}. Conversion = sales ÷ quotes = ${ep04QfT(sales)} ÷ ${ep04QfT(quotes)} = ${ep04QfF(answer, 1)}%. Dividing by requests would understate it.` };
}

/** Q2. Next year's policy count from two channels' retention and the year's sales. */
export function ep04Q02(rng) {
  const n1 = rng.int(20, 50) * 100;
  const n2 = rng.int(30, 60) * 100;
  const p1 = rng.int(82, 90);
  const p2 = rng.int(70, 78);
  const sales = rng.int(10, 30) * 100;
  const r1 = (n1 * p1) / 100;
  const r2 = (n2 * p2) / 100;
  const answer = r1 + r2 + sales;
  return { id: "ep04-q02", concept: "Retention and the policy count", fromEpisode: 4, format: "numeric",
    prompt: `Using the table, and ${ep04QfT(sales)} new sales this year, how many policies will the book have next year?`,
    picture: { kind: "table", title: "Renewal invitations", header: ["Channel", "Invited", "Retention rate"],
      rows: [["Direct", ep04QfT(n1), `${p1}%`], ["Comparison sites", ep04QfT(n2), `${p2}%`]] },
    answer, tolerance: 0.5,
    explain: `Renewed: ${ep04QfT(n1)} × ${p1}% = ${ep04QfT(r1)} and ${ep04QfT(n2)} × ${p2}% = ${ep04QfT(r2)}. Next year = renewed + new = ${ep04QfT(r1)} + ${ep04QfT(r2)} + ${ep04QfT(sales)} = ${ep04QfT(answer)}. Lapsed policies are simply not in the count.` };
}

/** Q3. Standing still: lapse rate, sales needed and the conversion needed. */
export function ep04Q03(rng) {
  const invited = rng.int(40, 90) * 100;
  const keep = rng.int(70, 88);
  const quotes = rng.int(30, 80) * 1000;
  const lapsed = (invited * (100 - keep)) / 100;
  const conv = ep04QfR((lapsed / quotes) * 100, 1);
  return { id: "ep04-q03", concept: "Sales needed to stand still", fromEpisode: 4, format: "table",
    prompt: `${ep04QfT(invited)} renewal invitations went out, retention rate ${keep}%, and ${ep04QfT(quotes)} quotes will be given. To keep the book the same size, fill in the table.`,
    rows: [{ id: "lapse", label: "Lapse rate (%)", value: null }, { id: "sales", label: "Sales needed", value: null }, { id: "conv", label: "Conversion needed (%)", value: null }],
    answer: { lapse: 100 - keep, sales: lapsed, conv }, tolerance: 0.06,
    explain: `Lapse rate = 100% − ${keep}% = ${100 - keep}%. Lapses = ${ep04QfT(invited)} × ${100 - keep}% = ${ep04QfT(lapsed)}, and sales must replace every one. Conversion needed = ${ep04QfT(lapsed)} ÷ ${ep04QfT(quotes)} = ${ep04QfF(conv, 1)}%.` };
}

/** Q4. Elasticity in numbers: conversion after a price change. */
export function ep04Q04(rng) {
  const base = rng.int(20, 40) / 10;
  const e = rng.pick([-2, -3, -4]);
  const change = rng.pick([-6, -5, -4, -3, 3, 4, 5, 6]);
  const factor = ep04QfR((1 + change / 100) ** e, 3);
  const answer = ep04QfR(base * factor, 2);
  const word = change < 0 ? "cut" : "raised";
  return { id: "ep04-q04", concept: "Elasticity in numbers", fromEpisode: 4, format: "numeric",
    prompt: `Conversion is ${ep04QfF(base, 1)}% and elasticity is ${ep04QfF(e, 0)}. The price is ${word} by ${Math.abs(change)}%. Using conversion × (1 + change) to the power ${ep04QfF(e, 0)}, what is the new conversion rate, in %, to two decimals?`,
    answer, tolerance: 0.02, unit: "%",
    explain: `The factor is (1 ${change < 0 ? "−" : "+"} ${ep04QfF(Math.abs(change) / 100, 2)}) to the power ${ep04QfF(e, 0)} = ${ep04QfF(factor, 3)}. New conversion = ${ep04QfF(base, 1)}% × ${ep04QfF(factor, 3)} = ${ep04QfF(answer, 2)}%. ${change < 0 ? "A cut lifts conversion." : "A rise cuts conversion."}` };
}

/** Q5. Elasticity in words: which way, and by about how much. */
export function ep04Q05(rng) {
  const e = rng.pick([-2, -3, -4]);
  const up = rng.next() < 0.5;
  const size = Math.abs(e);
  const answer = up ? "falls" : "rises";
  return { id: "ep04-q05", concept: "Elasticity in words", fromEpisode: 4, format: "choice",
    prompt: `Elasticity is ${ep04QfF(e, 0)}. The price is ${up ? "raised" : "cut"} by 1%. What happens to conversion?`,
    options: rng.shuffle([
      { id: "falls", text: `It falls by about ${size}%`, why: up ? `Right: the minus sign means price and conversion move in opposite directions, and the ${size} says by about ${size} times as much.` : "Not for a cut: a lower price lifts conversion." },
      { id: "rises", text: `It rises by about ${size}%`, why: up ? "Not for a rise: a higher price cuts conversion." : `Right: a cut lifts conversion, by about ${size}% for each 1% of price.` },
      { id: "one", text: "It changes by about 1%", why: `No: elasticity ${ep04QfF(e, 0)} means about ${size}% for each 1%, not 1%.` },
    ]),
    answer,
    explain: `Elasticity ${ep04QfF(e, 0)}: price and conversion move in opposite directions, by about ${size}% of conversion for each 1% of price. A ${up ? "rise" : "cut"} of 1% therefore ${up ? "cuts" : "lifts"} conversion by about ${size}%.` };
}
