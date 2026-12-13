/**
 * questions_channels.js — Episode 10 quiz, channel economics: acquisition cost as a share of
 * premium, a channel's first-year combined ratio, how long a customer stays, what a customer
 * is worth over those years and the payback time. Fresh figures every sitting.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

/** School rounding to `places` decimals (matches the course bible). */
function ep10R(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}
const ep10M = (v) => formatThousands(v);
const ep10N = (v, p) => formatFixed(v, p);

/** Q1. Acquisition cost as a share of premium. */
export function ep10Q01(rng) {
  const cost = rng.int(12, 24) * 5;
  const premium = rng.int(40, 80) * 10;
  const answer = ep10R(cost / premium * 100, 1);
  return { id: "ep10-q01", concept: "Acquisition cost as a share of premium", fromEpisode: 10, format: "numeric",
    prompt: `A channel's acquisition cost is ${cost} for each sale, and the average premium is ${premium}. What is acquisition cost as a percentage of premium? (One decimal place.)`,
    answer, tolerance: 0.05, unit: "%",
    explain: `${cost} ÷ ${premium} = ${ep10N(cost / premium, 4)}, which is ${ep10N(answer, 1)}% of premium.` };
}

/** Q2. A channel's first-year combined ratio including acquisition cost (picture: table). */
export function ep10Q02(rng) {
  const lr = rng.int(580, 660) / 10;
  const cost = rng.int(10, 20) * 5;
  const premium = rng.int(45, 75) * 10;
  const acq = ep10R(cost / premium * 100, 1);
  const answer = ep10R(lr + 30 + acq, 1);
  return { id: "ep10-q02", concept: "First-year combined ratio by channel", fromEpisode: 10, format: "numeric",
    prompt: "Using the figures shown, what is this channel's first-year combined ratio once acquisition cost is counted? (Round the acquisition share to one decimal first.)",
    picture: { kind: "table", title: "One channel", header: ["Item", "Figure"], rows: [["Loss ratio", `${ep10N(lr, 1)}%`], ["Running costs", "30% of premium"], ["Acquisition cost per sale", String(cost)], ["Average premium", String(premium)]] },
    answer, tolerance: 0.05,
    explain: `Acquisition cost: ${cost} ÷ ${premium} = ${ep10N(acq, 1)}% of premium. Combined ratio: ${ep10N(lr, 1)} + 30 + ${ep10N(acq, 1)} = ${ep10N(answer, 1)}. ${answer > 100 ? "Over 100: the first year loses money." : "Under 100: the first year makes a small profit."}` };
}

/** Q3. Lifetime margin and net of acquisition cost (a table to fill). */
export function ep10Q03(rng) {
  const margin = rng.int(40, 70);
  const retention = rng.pick([70, 75, 80, 84, 88]);
  const cost = rng.int(10, 20) * 5;
  const years = ep10R(100 / (100 - retention), 1);
  const lifetime = ep10R(margin * years, 0);
  return { id: "ep10-q03", concept: "Lifetime margin net of acquisition cost", fromEpisode: 10, format: "table",
    prompt: `A policy leaves a margin of ${margin} a year. ${retention}% of customers renew each year, and winning a customer costs ${cost}. Fill in the table (years to one decimal; money to the nearest whole number).`,
    rows: [{ id: "years", label: "Average years a customer stays", value: null }, { id: "life", label: "Margin over those years", value: null }, { id: "net", label: "Net of acquisition cost", value: null }],
    answer: { years, life: lifetime, net: lifetime - cost }, tolerance: 0.5,
    explain: `Years: 100 ÷ ${100 - retention} = ${ep10N(years, 1)}. Margin: ${margin} × ${ep10N(years, 1)} = ${ep10M(lifetime)}. Net: ${ep10M(lifetime)} − ${cost} = ${ep10M(lifetime - cost)}.` };
}

/** Q4. Payback time (picture: bars of cost and yearly margin). */
export function ep10Q04(rng) {
  const margin = rng.int(40, 70);
  const cost = rng.int(30, 120);
  const answer = ep10R(cost / margin, 1);
  return { id: "ep10-q04", concept: "Payback on acquisition cost", fromEpisode: 10, format: "numeric",
    prompt: "A customer's acquisition cost is repaid out of the margin the policy leaves each year. How many years does the payback take? (One decimal place.)",
    picture: { kind: "bars", title: "Per customer", rows: [{ label: "Acquisition cost", value: cost, text: String(cost), tone: "expense" }, { label: "Margin a year", value: margin, text: String(margin), tone: "profit" }], max: 130 },
    answer, tolerance: 0.05, unit: "years",
    explain: `Payback = acquisition cost ÷ margin a year = ${cost} ÷ ${margin} = ${ep10N(cost / margin, 3)}, shown as ${ep10N(answer, 1)} years.` };
}
