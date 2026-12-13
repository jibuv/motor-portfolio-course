/**
 * questions_noise.js — Episode 3 quiz, signal and noise: the Poisson standard deviation, how
 * many sd a month is from expected, its RAG status, the 3 sd control limit, and a table of
 * control limits. Fresh figures every sitting.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

/** School rounding to `places` decimals (matches the course bible). */
export function ep03R(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}
export const ep03F = (v, p) => formatFixed(v, p);

/** A random expected monthly count with two decimals, from policies and frequency. */
function ep03Expected(rng) {
  const pif = rng.int(6, 40) * 100;
  const freq = rng.pick([0.06, 0.08, 0.1, 0.12, 0.15, 0.2]);
  const perMonth = ep03R(pif / 12, 2);
  return { pif, freq, perMonth, expected: ep03R(perMonth * freq, 2) };
}

/** Q1. Standard deviation of a monthly claim count. */
export function ep03Q01(rng) {
  const e = ep03Expected(rng);
  const answer = ep03R(Math.sqrt(e.expected), 2);
  return { id: "ep03-q01", concept: "Poisson standard deviation", fromEpisode: 3, format: "numeric",
    prompt: `A segment of ${formatThousands(e.pif)} policies has a claim frequency of ${ep03F(e.freq, 2)}. It expects ${ep03F(e.expected, 2)} claims a month. What is the standard deviation of its monthly claim count, to two decimals?`,
    answer, tolerance: 0.01,
    explain: `Claim counts are Poisson, so the standard deviation is the square root of the expected count: √${ep03F(e.expected, 2)} = ${ep03F(answer, 2)}.` };
}

/** Q2. How many standard deviations is this month from expected? */
export function ep03Q02(rng) {
  const expected = ep03R(rng.int(800, 4000) / 100, 2);
  const sd = ep03R(Math.sqrt(expected), 2);
  const actual = Math.round(expected + sd * rng.int(-25, 35) / 10);
  const answer = ep03R((actual - expected) / sd, 2);
  return { id: "ep03-q02", concept: "Distance from expected in standard deviations", fromEpisode: 3, format: "numeric",
    prompt: `Expected claims this month: ${ep03F(expected, 2)} (standard deviation ${ep03F(sd, 2)}). Actual: ${actual}. How many standard deviations from expected is the month, to two decimals? (Negative if below.)`,
    answer, tolerance: 0.01, unit: "sd",
    explain: `(${actual} − ${ep03F(expected, 2)}) ÷ ${ep03F(sd, 2)} = ${ep03F(ep03R(actual - expected, 2), 2)} ÷ ${ep03F(sd, 2)} = ${ep03F(answer, 2)} sd.` };
}

/** Q3. RAG status of a claim count against 2 and 3 sd limits. */
export function ep03Q03(rng) {
  const expected = ep03R(rng.int(900, 3600) / 100, 2);
  const sd = ep03R(Math.sqrt(expected), 2);
  const z = rng.pick([1.2, 1.6, 2.3, 2.7, 3.4]);
  const actual = Math.round(expected + z * sd);
  const dist = ep03R((actual - expected) / sd, 2);
  const rag = Math.abs(dist) <= 2 ? "green" : Math.abs(dist) <= 3 ? "amber" : "red";
  const up2 = ep03R(expected + 2 * sd, 2);
  const up3 = ep03R(expected + 3 * sd, 2);
  const words = { green: "Green", amber: "Amber", red: "Red" };
  const why = { green: "inside the 2 sd limit: noise", amber: "beyond 2 sd but inside 3 sd: a warning", red: "beyond 3 sd: a signal" };
  return { id: "ep03-q03", concept: "RAG status from control limits", fromEpisode: 3, format: "choice",
    prompt: `Expected ${ep03F(expected, 2)} claims, sd ${ep03F(sd, 2)}; this month ${actual}. The tile is green within 2 sd, amber to 3 sd, red beyond. What status does it show?`,
    picture: { kind: "line", title: "Claims this month", min: Math.floor(expected - sd), max: Math.ceil(Math.max(up3, actual) + 2), places: 2,
      ticks: [expected, up2, up3], marks: [{ value: actual, label: `this month ${actual}`, tone: "sun" }] },
    options: ["green", "amber", "red"].map((id) => ({ id, text: words[id], why: id === rag ? `Right: ${ep03F(dist, 2)} sd is ${why[id]}.` : `Not ${words[id]}: ${ep03F(dist, 2)} sd is ${why[rag]}.` })),
    answer: rag,
    explain: `(${actual} − ${ep03F(expected, 2)}) ÷ ${ep03F(sd, 2)} = ${ep03F(dist, 2)} sd. The 2 sd limit is ${ep03F(up2, 2)} and the 3 sd limit ${ep03F(up3, 2)}, so the tile is ${words[rag].toLowerCase()}.` };
}

/** Q4. The upper 3 sd control limit. */
export function ep03Q04(rng) {
  const e = ep03Expected(rng);
  const sd = ep03R(Math.sqrt(e.expected), 2);
  const three = ep03R(3 * sd, 2);
  const answer = ep03R(e.expected + three, 2);
  return { id: "ep03-q04", concept: "Control limits", fromEpisode: 3, format: "numeric",
    prompt: `A segment expects ${ep03F(e.expected, 2)} claims a month. Where is the upper 3 sd control limit, to two decimals?`,
    answer, tolerance: 0.02,
    explain: `sd = √${ep03F(e.expected, 2)} = ${ep03F(sd, 2)}; 3 sd = ${ep03F(three, 2)}; upper limit ${ep03F(e.expected, 2)} + ${ep03F(three, 2)} = ${ep03F(answer, 2)}.` };
}

/** Q5. Fill in both 2 sd control limits. */
export function ep03Q05(rng) {
  const expected = ep03R(rng.int(1600, 6400) / 100, 2);
  const sd = ep03R(Math.sqrt(expected), 2);
  const two = ep03R(2 * sd, 2);
  const lower = ep03R(expected - two, 2);
  const upper = ep03R(expected + two, 2);
  return { id: "ep03-q05", concept: "Control limits", fromEpisode: 3, format: "table",
    prompt: `A segment expects ${ep03F(expected, 2)} claims a month (Poisson). Fill in its 2 sd control limits, to two decimals.`,
    rows: [{ id: "sd", label: "Standard deviation", value: null }, { id: "lower", label: "Lower 2 sd limit", value: null }, { id: "upper", label: "Upper 2 sd limit", value: null }],
    answer: { sd, lower, upper }, tolerance: 0.02,
    explain: `sd = √${ep03F(expected, 2)} = ${ep03F(sd, 2)}; 2 sd = ${ep03F(two, 2)}; limits ${ep03F(expected, 2)} − ${ep03F(two, 2)} = ${ep03F(lower, 2)} and ${ep03F(expected, 2)} + ${ep03F(two, 2)} = ${ep03F(upper, 2)}.` };
}
