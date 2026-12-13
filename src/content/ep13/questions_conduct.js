/**
 * questions_conduct.js — Episode 13 quiz, retention and discounts: retention drivers, the
 * value gap between channels, a lifetime-value calculation with one wrong line, add-on
 * contribution, and a discount that is meant to be priced up later.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

/** School rounding to `places` decimals (matches the course bible). */
function ep13Rc(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}
const ep13Mc = (v) => formatThousands(v);
const ep13Nc = (v, p) => formatFixed(v, p);

const ep13Drives = [["price", "How much the price rises at renewal"], ["claims", "How well the customer's claim was handled"], ["tenure", "How long the customer has been with us"], ["channel", "The channel the customer came through"]];
const ep13NotDrives = [["cost", "What it cost to win the customer"], ["reins", "The reinsurance retention"], ["plan", "Next year's planned premium"]];

/** Q6. Which of these drive retention? */
export function ep13Q06(rng) {
  const yes = rng.shuffle(ep13Drives).slice(0, 3);
  const no = rng.shuffle(ep13NotDrives).slice(0, 2);
  return { id: "ep13-q06", concept: "Retention drivers", fromEpisode: 13, format: "multiSelect",
    prompt: "Which of these move whether a customer renews? Select all that apply.",
    options: rng.shuffle([...yes.map(([id, text]) => ({ id, text, why: "A retention driver: it changes how likely the customer is to renew." })),
      ...no.map(([id, text]) => ({ id, text, why: "Not a driver of renewing: it affects our costs or plans, not the customer's decision." }))]),
    answer: yes.map(([id]) => id),
    explain: "Retention is moved by the renewal price change, claims service, tenure and channel. The cost of winning a customer sets how much value they must repay; it does not change whether they stay." };
}

/** Q7. Value gap between two channels (picture: table). */
export function ep13Q07(rng) {
  const margin = rng.pick([80, 90, 100]);
  const ra = rng.pick([82, 84, 86]);
  const rb = rng.pick([70, 74, 76]);
  const ca = rng.pick([80, 90, 100]);
  const cb = rng.pick([45, 55, 65]);
  const va = ep13Rc(margin * 100 / (100 - ra), 0) - ca;
  const vb = ep13Rc(margin * 100 / (100 - rb), 0) - cb;
  return { id: "ep13-q07", concept: "Channel value gap", fromEpisode: 13, format: "numeric",
    prompt: `Both channels earn a margin of ${margin} a year. How much more is a Direct customer worth than a comparison-site customer?`,
    picture: { kind: "table", title: "Two channels", header: ["Channel", "Retention", "Cost to win"], rows: [["Direct", `${ra}%`, ep13Mc(ca)], ["Comparison sites", `${rb}%`, ep13Mc(cb)]] },
    answer: va - vb, tolerance: 0.5,
    explain: `Direct: ${ep13Mc(margin)} ÷ ${ep13Nc(1 - ra / 100, 2)} − ${ca} = ${ep13Mc(va)}. Comparison sites: ${ep13Mc(margin)} ÷ ${ep13Nc(1 - rb / 100, 2)} − ${cb} = ${ep13Mc(vb)}. Gap: ${ep13Mc(va)} − ${ep13Mc(vb)} = ${ep13Mc(va - vb)}.` };
}

/** Q8. Find the wrong line in a lifetime-value calculation. */
export function ep13Q08(rng) {
  const premium = rng.pick([400, 500, 600]);
  const lr = rng.pick([60, 62, 65]);
  const exp = rng.pick([20, 25]);
  const r = rng.pick([75, 80, 90]);
  const cac = rng.pick([60, 80, 100]);
  const margin = ep13Rc(premium * (100 - lr - exp) / 100, 0);
  const years = ep13Rc(100 / (100 - r), 2);
  const stream = ep13Rc(margin * years, 0);
  const value = stream - cac;
  const wrong = rng.pick(["margin", "years", "stream", "value"]);
  const shown = { margin, years, stream, value };
  shown[wrong] = wrong === "years" ? ep13Rc(years + 1, 2) : shown[wrong] + rng.pick([-20, 20, 30]);
  const lines = [
    { id: "margin", text: `Margin = ${ep13Mc(premium)} × (100% − ${lr}% − ${exp}%) = ${ep13Mc(shown.margin)}` },
    { id: "years", text: `Expected years = 1 ÷ (1 − ${ep13Nc(r / 100, 2)}) = ${ep13Nc(shown.years, 2)}` },
    { id: "stream", text: `Margin stream = ${ep13Mc(margin)} × ${ep13Nc(years, 2)} = ${ep13Mc(shown.stream)}` },
    { id: "value", text: `Value = ${ep13Mc(stream)} − ${ep13Mc(cac)} = ${ep13Mc(shown.value)}` },
  ];
  const fix = { margin: `${ep13Mc(premium)} × ${100 - lr - exp}% = ${ep13Mc(margin)}`, years: `1 ÷ ${ep13Nc(1 - r / 100, 2)} = ${ep13Nc(years, 2)}`,
    stream: `${ep13Mc(margin)} × ${ep13Nc(years, 2)} = ${ep13Mc(stream)}`, value: `${ep13Mc(stream)} − ${ep13Mc(cac)} = ${ep13Mc(value)}` }[wrong];
  return { id: "ep13-q08", concept: "Checking a lifetime-value sum", fromEpisode: 13, format: "spotError",
    prompt: "A customer lifetime value has been worked out in four lines. Which line is wrong?",
    lines, answer: wrong,
    explain: `The wrong line should read ${fix}. Each line must follow from the one before; the final value is ${ep13Mc(value)}.` };
}

/** Q9. Total contribution of an add-on (picture: table). */
export function ep13Q09(rng) {
  const policies = rng.pick([4000, 5000, 8000]);
  const take = rng.pick([10, 20, 25, 30]);
  const price = rng.pick([20, 30, 40, 50]);
  const paid = rng.pick([20, 35, 50, 60]);
  const costs = rng.pick([20, 25]);
  const buyers = ep13Rc(policies * take / 100, 0);
  const income = buyers * price;
  const answer = ep13Rc(income * (100 - paid - costs) / 100, 0);
  return { id: "ep13-q09", concept: "Add-on contribution", fromEpisode: 13, format: "numeric",
    prompt: "What is the add-on's total contribution for the year?",
    picture: { kind: "table", title: "One add-on", header: ["Item", "Figure"], rows: [["Policies in force", ep13Mc(policies)], ["Customers who buy", `${take}%`], ["Price a year", ep13Mc(price)], ["Paid out in claims", `${paid}% of price`], ["Running costs", `${costs}% of price`]] },
    answer, tolerance: 0.5,
    explain: `Buyers: ${ep13Mc(policies)} × ${take}% = ${ep13Mc(buyers)}. Income: ${ep13Mc(buyers)} × ${price} = ${ep13Mc(income)}. Contribution: ${ep13Mc(income)} × (100 − ${paid} − ${costs})% = ${ep13Mc(answer)}.` };
}

/** Q10. Discount to win, price up later (picture: table). */
export function ep13Q10(rng) {
  const premium = rng.pick([500, 600, 800]);
  const disc = rng.pick([10, 15, 20]);
  const margin = ep13Rc(premium * 0.18, 0);
  const cut = ep13Rc(premium * disc / 100, 0);
  return { id: "ep13-q10", concept: "Discounting to win, pricing up later", fromEpisode: 13, format: "choice",
    prompt: `In your market a renewal price may not exceed the equivalent new-business price (as in the UK since 2022). A colleague proposes ${disc}% off to win customers, then raising them to full price. What do you say?`,
    picture: { kind: "table", title: "The proposal", header: ["Item", "Figure"], rows: [["Full price", ep13Mc(premium)], ["New-business price", ep13Mc(premium - cut)], ["Margin at full price", `${ep13Mc(margin)} a year`], ["Margin at the discount", `${ep13Mc(margin - cut)} a year`]] },
    options: rng.shuffle([
      { id: "no", text: "It will not work: the price cannot rise, so the lower margin stays every year", why: `Right: with renewals capped at the new price, margin stays at ${ep13Mc(margin - cut)} a year, far below ${ep13Mc(margin)}.` },
      { id: "yes", text: "Go ahead: the first year's loss is repaid by later price rises", why: "No: the later rise is exactly what the rule prevents, and customers who leave at a jump never repay it." },
      { id: "more", text: "Go ahead, and make the discount bigger to win more customers", why: "No: a bigger discount deepens a loss that cannot be priced back." },
    ]), answer: "no",
    explain: `Full price margin is ${ep13Mc(margin)}; ${disc}% off takes ${ep13Mc(cut)} from it, leaving ${ep13Mc(margin - cut)} a year. If renewals cannot exceed the new price, that stays so for every year the customer remains. Price new and renewing customers on the same footing.` };
}
