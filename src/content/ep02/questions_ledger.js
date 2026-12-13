/**
 * questions_ledger.js — Episode 2 quiz, the P&L itself: earned premium of one policy, the order
 * of a P&L, incurred claims, the ratios and the combined ratio, the underwriting result.
 * Fresh figures every sitting.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

/** School rounding to `places` decimals (matches the course bible). */
export function ep02R(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}
export const ep02M = (v) => formatThousands(v);
/** Round to the nearest thousand. */
export const ep02K = (v) => Math.round(v / 1000) * 1000;
export const ep02F = (v, p) => formatFixed(v, p);
const ep02Months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** Q1. Earned premium of one annual policy by 31 December. */
export function ep02Q01(rng) {
  const premium = rng.int(4, 12) * 120;
  const month = rng.int(2, 11);
  const months = 13 - month;
  const answer = (premium * months) / 12;
  return { id: "ep02-q01", concept: "Earned premium of one policy", fromEpisode: 2, format: "numeric",
    prompt: `An annual policy costing ${ep02M(premium)} is written on 1 ${ep02Months[month - 1]}. How much of its premium is earned by 31 December?`,
    answer, tolerance: 0.5,
    explain: `From 1 ${ep02Months[month - 1]} to 31 December is ${months} months of cover. Earned = ${months} ÷ 12 × ${ep02M(premium)} = ${ep02M(answer)}. The other ${ep02M(premium - answer)} is unearned: it pays for cover next year.` };
}

/** Q2. The order of a P&L, top to bottom. */
export function ep02Q02() {
  const items = [["gwp", "Gross written premium"], ["earned", "Earned premium (written, less the change in unearned premium)"],
    ["claims", "Less claims incurred"], ["costs", "Less commission and other expenses"], ["result", "Equals the underwriting result"]];
  return { id: "ep02-q02", concept: "The order of a P&L", fromEpisode: 2, format: "order",
    prompt: "Put these lines of a book's P&L in order, from the top to the bottom.",
    items: items.map(([id, text]) => ({ id, text })), answer: items.map(([id]) => id),
    explain: "Premium written becomes premium earned as cover is given; claims incurred, then commission and other expenses, come off earned premium; what is left is the underwriting result." };
}

/** Q3. Incurred claims = paid + case reserves + IBNR. */
export function ep02Q03(rng) {
  const paid = rng.int(80, 200) * 10000;
  const cases = rng.int(30, 90) * 10000;
  const ibnr = rng.int(15, 60) * 10000;
  const answer = paid + cases + ibnr;
  return { id: "ep02-q03", concept: "Claims incurred", fromEpisode: 2, format: "numeric",
    prompt: "At year end a book's claims for the year stand as in the table. What are its claims incurred?",
    picture: { kind: "table", title: "This year's claims", header: ["Part", "Amount"], rows: [["Paid", ep02M(paid)], ["Case reserves", ep02M(cases)], ["IBNR", ep02M(ibnr)]] },
    answer, tolerance: 0.5,
    explain: `Incurred = paid + case reserves + IBNR = ${ep02M(paid)} + ${ep02M(cases)} + ${ep02M(ibnr)} = ${ep02M(answer)}. Only the paid part is certain; the rest are estimates that will develop.` };
}

/** Q4. Fill in the ratios and the combined ratio. */
export function ep02Q04(rng) {
  const premium = rng.int(30, 90) * 100000;
  const claims = ep02K(premium * rng.int(550, 700) / 1000);
  const commission = ep02R(premium * rng.pick([8, 10, 12, 15]) / 100, 0);
  const other = ep02R(premium * rng.pick([14, 16, 18, 20]) / 100, 0);
  const lr = ep02R((claims / premium) * 100, 1);
  const cr = ep02R((commission / premium) * 100, 1);
  const er = ep02R((other / premium) * 100, 1);
  const combined = ep02R(lr + cr + er, 1);
  return { id: "ep02-q04", concept: "Loss, commission, expense and combined ratios", fromEpisode: 2, format: "table",
    prompt: `Earned premium ${ep02M(premium)}; claims incurred ${ep02M(claims)}; commission ${ep02M(commission)}; other expenses ${ep02M(other)}. Fill in each ratio (%), to one decimal.`,
    rows: [{ id: "lr", label: "Loss ratio", value: null }, { id: "cr", label: "Commission ratio", value: null },
      { id: "er", label: "Expense ratio", value: null }, { id: "combined", label: "Combined ratio", value: null }],
    answer: { lr, cr, er, combined }, tolerance: 0.05,
    explain: `Loss ratio ${ep02M(claims)} ÷ ${ep02M(premium)} = ${ep02F(lr, 1)}%. Commission ratio ${ep02M(commission)} ÷ ${ep02M(premium)} = ${ep02F(cr, 1)}%. Expense ratio ${ep02M(other)} ÷ ${ep02M(premium)} = ${ep02F(er, 1)}%. Combined ${ep02F(lr, 1)} + ${ep02F(cr, 1)} + ${ep02F(er, 1)} = ${ep02F(combined, 1)}%.` };
}

/** Q5. The underwriting result as a subtraction. */
export function ep02Q05(rng) {
  const premium = rng.int(20, 80) * 100000;
  const claims = ep02K(premium * rng.int(560, 680) / 1000);
  const commission = ep02R(premium * rng.pick([10, 12, 14]) / 100, 0);
  const other = ep02R(premium * rng.pick([15, 17, 19]) / 100, 0);
  const answer = premium - claims - commission - other;
  return { id: "ep02-q05", concept: "The underwriting result", fromEpisode: 2, format: "numeric",
    prompt: "From the P&L lines shown, what is the book's underwriting result?",
    picture: { kind: "bars", title: "This year's P&L", max: premium, rows: [
      { label: "Earned premium", value: premium, text: ep02M(premium), tone: "premium" },
      { label: "Claims incurred", value: claims, text: ep02M(claims), tone: "claims" },
      { label: "Commission", value: commission, text: ep02M(commission), tone: "expense" },
      { label: "Other expenses", value: other, text: ep02M(other), tone: "expense" }] },
    answer, tolerance: 0.5,
    explain: `Underwriting result = premium − claims − commission − other expenses = ${ep02M(premium)} − ${ep02M(claims)} − ${ep02M(commission)} − ${ep02M(other)} = ${ep02M(answer)}${answer < 0 ? ": a loss" : ""}.` };
}
