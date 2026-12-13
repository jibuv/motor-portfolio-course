/**
 * questions_mix.js — Episode 6 quiz, the arithmetic of mix: the book as a weighted average, a
 * mix shift's new loss ratio, an exact price-volume-mix split, a split with one wrong line,
 * and diagnosing a rise as mix or segment deterioration. Fresh figures every sitting.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";
import { bibleFigures } from "../bible/figures.js";

/** School rounding to `places` decimals (matches the course bible). */
function ep06MixR(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}
const ep06MixF = (v, p) => formatFixed(v, p);
const ep06MixM = (v) => formatThousands(v);

/** Q1. The book's loss ratio is the premium-weighted average of its segments'. */
export function ep06Q01(rng) {
  const share = rng.int(15, 45);
  const a = rng.int(620, 720) / 10;
  const b = rng.int(500, 600) / 10;
  const answer = ep06MixR((share * a + (100 - share) * b) / 100, 1);
  return { id: "ep06-q01", concept: "The book as a weighted average", fromEpisode: 6, format: "numeric",
    prompt: "Using the table, what is the book's loss ratio, in %, to one decimal?",
    picture: { kind: "table", title: "Two segments", header: ["Segment", "Share of premium", "Loss ratio"], rows: [["Young drivers", `${share}%`, `${ep06MixF(a, 1)}%`], ["Everyone else", `${100 - share}%`, `${ep06MixF(b, 1)}%`]] },
    answer, tolerance: 0.1, unit: "%",
    explain: `Weight each loss ratio by its share of premium: ${share}% × ${ep06MixF(a, 1)} + ${100 - share}% × ${ep06MixF(b, 1)} = ${ep06MixF(answer, 1)}%. Not the plain average (${ep06MixF((a + b) / 2, 2)}%): the weights are the mix.` };
}

/** Q2. A mix shift moves the book's loss ratio though no segment changes. */
export function ep06Q02(rng) {
  const youngPif = rng.int(8, 15) * 100;
  const grow = rng.pick([20, 30, 40, 50]);
  const after = ep06MixR(youngPif * (1 + grow / 100), 0);
  const tb = bibleFigures.tiny_book;
  const yp = tb.segments.young.premium; const yc = tb.segments.young.loss_cost;
  const op = tb.book.gwp - tb.segments.young.gwp; const oc = tb.book.claims - tb.segments.young.claims;
  const answer = ep06MixR(((oc + after * yc) / (op + after * yp)) * 100, 1);
  return { id: "ep06-q02", concept: "A mix shift's new loss ratio", fromEpisode: 6, format: "numeric",
    prompt: `The rest of a book has premium ${ep06MixM(op)} and claims ${ep06MixM(oc)}. Young drivers (premium ${ep06MixM(yp)}, loss cost ${ep06MixM(yc)} each) grow ${grow}% from ${ep06MixM(youngPif)} policies. What is the book's loss ratio now, in %, to one decimal?`,
    answer, tolerance: 0.1, unit: "%",
    explain: `Young drivers now ${ep06MixM(after)}: premium ${ep06MixM(after * yp)}, claims ${ep06MixM(after * yc)}. Book: (${ep06MixM(oc)} + ${ep06MixM(after * yc)}) ÷ (${ep06MixM(op)} + ${ep06MixM(after * yp)}) = ${ep06MixF(answer, 1)}%. No segment's loss ratio changed: the rise is all mix.` };
}

/** Q3. Fill in an exact price-volume-mix split of premium. */
export function ep06Q03(rng) {
  const n0 = rng.int(60, 120) * 100;
  const dn = rng.int(3, 12) * 100;
  const p0 = n0 * rng.int(50, 70) * 10;
  const p1 = p0 + rng.int(40, 90) * 10000;
  const rate = rng.pick([3, 4, 5, 6, 7, 8]);
  const volume = ep06MixR((p0 * dn) / n0, 0);
  const mix = p1 - p0 - volume;
  const price = ep06MixR((p1 * rate) / 100, 0);
  return { id: "ep06-q03", concept: "An exact price-volume-mix split", fromEpisode: 6, format: "table",
    prompt: `Premium ${ep06MixM(p0)} on ${ep06MixM(n0)} policies becomes ${ep06MixM(p1)} on ${ep06MixM(n0 + dn)} at old prices, then a ${rate}% rate is taken. Fill in the split.`,
    rows: [{ id: "volume", label: "Volume", value: null }, { id: "mix", label: "Mix", value: null }, { id: "price", label: "Price", value: null }],
    answer: { volume, mix, price }, tolerance: 1,
    explain: `Volume = ${ep06MixM(p0)} × ${ep06MixM(dn)} ÷ ${ep06MixM(n0)} = ${ep06MixM(volume)}. Mix = ${ep06MixM(p1)} − ${ep06MixM(p0)} − ${ep06MixM(volume)} = ${ep06MixM(mix)}. Price = ${ep06MixM(p1)} × ${rate}% = ${ep06MixM(price)}. Total ${ep06MixM(volume + mix + price)} = ${ep06MixM(p1 + price)} − ${ep06MixM(p0)}.` };
}

/** Q4. Spot the wrong line in a price-volume-mix split. */
export function ep06Q04(rng) {
  const n0 = rng.int(50, 90) * 100;
  const dn = rng.int(4, 10) * 100;
  const p0 = n0 * rng.int(50, 65) * 10;
  const p1 = p0 + rng.int(40, 80) * 10000;
  const rate = rng.pick([4, 5, 6, 8]);
  const volume = ep06MixR((p0 * dn) / n0, 0);
  const mix = p1 - p0 - volume;
  const price = ep06MixR((p1 * rate) / 100, 0);
  const wrong = rng.pick(["volume", "price", "total"]);
  const lines = [
    { id: "volume", text: `Volume: ${ep06MixM(p0)} × ${ep06MixM(dn)} ÷ ${ep06MixM(n0)} = ${ep06MixM(wrong === "volume" ? volume * 2 : volume)}` },
    { id: "mix", text: `Mix: ${ep06MixM(p1)} − ${ep06MixM(p0)} − ${ep06MixM(volume)} = ${ep06MixM(mix)}` },
    { id: "price", text: wrong === "price" ? `Price: ${ep06MixM(p0)} × ${rate}% = ${ep06MixM(ep06MixR((p0 * rate) / 100, 0))}` : `Price: ${ep06MixM(p1)} × ${rate}% = ${ep06MixM(price)}` },
    { id: "total", text: `Total: ${ep06MixM(volume)} + ${ep06MixM(mix)} + ${ep06MixM(price)} = ${ep06MixM(wrong === "total" ? volume + mix + price + 10000 : volume + mix + price)}` },
  ];
  const fix = { volume: `${ep06MixM(volume)}`, price: `the rate applies to the new book: ${ep06MixM(p1)} × ${rate}% = ${ep06MixM(price)}`, total: `${ep06MixM(volume + mix + price)}: the parts must add up exactly` }[wrong];
  return { id: "ep06-q04", concept: "Checking a price-volume-mix split", fromEpisode: 6, format: "spotError",
    prompt: `Premium ${ep06MixM(p0)} on ${ep06MixM(n0)} policies became ${ep06MixM(p1)} on ${ep06MixM(n0 + dn)} at old prices, then +${rate}% rate. Which line is wrong?`,
    lines, answer: wrong, explain: `The wrong line should give ${fix}.` };
}

/** Q5. A rising loss ratio: mix, or a segment getting worse? Read the table. */
export function ep06Q05(rng) {
  const isMix = rng.next() < 0.5;
  const lrA = rng.int(640, 700) / 10;
  const lrB = rng.int(540, 590) / 10;
  const s0 = rng.int(20, 30);
  const s1 = isMix ? s0 + rng.int(5, 10) : s0;
  const worse = isMix ? lrA : ep06MixR(lrA + rng.int(30, 60) / 10, 1);
  const book = (s, a) => ep06MixF((s * a + (100 - s) * lrB) / 100, 1);
  return { id: "ep06-q05", concept: "Mix or deterioration?", fromEpisode: 6, format: "choice",
    prompt: "The book's loss ratio rose this month. Using the table, what changed?",
    picture: { kind: "table", title: "Last month → this month", header: ["", "Last month", "This month"], rows: [["Young drivers' share", `${s0}%`, `${s1}%`], ["Young drivers' LR", `${ep06MixF(lrA, 1)}%`, `${ep06MixF(worse, 1)}%`], ["Others' LR", `${ep06MixF(lrB, 1)}%`, `${ep06MixF(lrB, 1)}%`], ["Book LR", `${book(s0, lrA)}%`, `${book(s1, worse)}%`]] },
    options: rng.shuffle([
      { id: "mix", text: "Mix: more weight on the higher loss ratio", why: isMix ? "Right: no segment moved; the young drivers' share grew." : "Not here: the shares did not move." },
      { id: "worse", text: "Young drivers' own results got worse", why: isMix ? "Not here: their loss ratio is unchanged." : "Right: their own loss ratio rose with shares unchanged." },
      { id: "both", text: "Every segment got worse", why: "No: the others' loss ratio is unchanged." },
    ]),
    answer: isMix ? "mix" : "worse",
    explain: isMix ? `Every segment's loss ratio is unchanged; young drivers' share rose from ${s0}% to ${s1}%, so the weighted average rose. A mix effect: a question of where the book grows.` : `Shares are unchanged at ${s0}%, but young drivers' own loss ratio rose from ${ep06MixF(lrA, 1)}% to ${ep06MixF(worse, 1)}%. Segment deterioration: a claims or pricing question.` };
}
