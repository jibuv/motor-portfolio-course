/**
 * questions_rules.js — Episode 9 quiz, the arithmetic of rules: a decline rule's effect on the
 * loss ratio and the result, the break-even loading, rule leakage, the monitoring rates, and a
 * rule-impact check with one wrong line. Fresh figures every sitting.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

/** School rounding to `places` decimals (matches the course bible). */
export function ep09Rnd(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}
const ep09Qm = (v) => formatThousands(v);
const ep09Qf = (v, p) => formatFixed(v, p);

/** A book and a rule: premium, loss ratio, share declined, the declined business's loss ratio. */
function ep09Case(rng) {
  const premium = rng.int(20, 90) * 100000;
  const lr = rng.int(55, 72);
  const share = rng.pick([2, 3, 4, 5]);
  const ruleLr = rng.pick([95, 100, 105, 110, 120, 130]);
  const cutPrem = ep09Rnd((premium * share) / 100, 0);
  const claims = ep09Rnd((premium * lr) / 100, 0);
  const cutClaims = ep09Rnd((cutPrem * ruleLr) / 100, 0);
  return { premium, lr, share, ruleLr, cutPrem, claims, cutClaims, leftPrem: premium - cutPrem, leftClaims: claims - cutClaims };
}

/** Q1. The book's loss ratio after a decline rule. */
export function ep09Q01(rng) {
  const c = ep09Case(rng);
  const answer = ep09Rnd((c.leftClaims / c.leftPrem) * 100, 1);
  return { id: "ep09-q01", concept: "A decline rule's effect on the loss ratio", fromEpisode: 9, format: "numeric",
    prompt: `A book writes ${ep09Qm(c.premium)} of premium at a ${c.lr}% loss ratio. A rule would decline ${c.share}% of its premium, business running at ${c.ruleLr}%. What is the book's loss ratio afterwards? One decimal.`,
    picture: { kind: "table", title: "The book and the rule", header: ["Item", "Figure"], rows: [["Premium", ep09Qm(c.premium)], ["Loss ratio", `${c.lr}%`], ["Share declined", `${c.share}%`], ["Declined loss ratio", `${c.ruleLr}%`]] },
    answer, tolerance: 0.05, unit: "%",
    explain: `Declined premium ${ep09Qm(c.premium)} × ${c.share}% = ${ep09Qm(c.cutPrem)}, its claims × ${ep09Qf(c.ruleLr / 100, 2)} = ${ep09Qm(c.cutClaims)}. Left: claims ${ep09Qm(c.claims)} − ${ep09Qm(c.cutClaims)} = ${ep09Qm(c.leftClaims)} over premium ${ep09Qm(c.leftPrem)} = ${ep09Qf(answer, 1)}%.` };
}

/** Q2. The loading that brings a group to break even. */
export function ep09Q02(rng) {
  const lr = rng.int(75, 125);
  const costs = rng.pick([25, 28, 30, 32]);
  const target = 100 - costs;
  const answer = ep09Rnd((lr / target - 1) * 100, 1);
  return { id: "ep09-q02", concept: "Break-even loading", fromEpisode: 9, format: "numeric",
    prompt: `A group of risks runs at a ${lr}% loss ratio; running costs take ${costs}% of premium. What loading brings it to break even? One decimal.`,
    answer, tolerance: 0.1, unit: "%",
    explain: `Break even: claims may be ${100} − ${costs} = ${target}% of the price. The price must rise by ${lr} ÷ ${target} = ${ep09Qf(lr / target, 4)}, a loading of ${ep09Qf(answer, 1)}%.` };
}

/** Q3. Rule leakage. */
export function ep09Q03(rng) {
  const stopped = rng.int(8, 40) * 50;
  const leaked = rng.int(20, 200);
  const answer = ep09Rnd((leaked / (stopped + leaked)) * 100, 1);
  return { id: "ep09-q03", concept: "Rule leakage", fromEpisode: 9, format: "numeric",
    prompt: `A decline rule stopped ${ep09Qm(stopped)} quotes this year. Claims checks later found ${leaked} policies it should have stopped. What is the rule's leakage rate? One decimal.`,
    picture: { kind: "bars", title: "Risks the rule should stop", rows: [{ label: "Stopped", value: stopped, text: ep09Qm(stopped), tone: "teal" }, { label: "Leaked", value: leaked, text: `${leaked}`, tone: "claims" }] },
    answer, tolerance: 0.05, unit: "%",
    explain: `Leakage = leaked ÷ (stopped + leaked) = ${leaked} ÷ ${ep09Qm(stopped + leaked)} = ${ep09Qf(answer, 1)}%. Each leaked policy carries the rule's loss ratio into the book.` };
}

/** Q4. Monitoring rates in a table. */
export function ep09Q04(rng) {
  const quotes = rng.int(30, 90) * 1000;
  const declined = ep09Rnd(quotes * rng.int(15, 50) / 1000, 0);
  const referred = ep09Rnd(quotes * rng.int(10, 40) / 1000, 0);
  const overridden = ep09Rnd(referred * rng.int(20, 80) / 100, 0);
  const a = { decline: ep09Rnd((declined / quotes) * 100, 1), referral: ep09Rnd((referred / quotes) * 100, 1), override: ep09Rnd((overridden / referred) * 100, 1) };
  return { id: "ep09-q04", concept: "Decline, referral and override rates", fromEpisode: 9, format: "table",
    prompt: `In a month: ${ep09Qm(quotes)} quotes, ${ep09Qm(declined)} declined, ${ep09Qm(referred)} referred, and underwriters accepted ${ep09Qm(overridden)} of the referrals. Fill in each rate (%, one decimal).`,
    rows: [{ id: "decline", label: "Decline rate", value: null }, { id: "referral", label: "Referral rate", value: null }, { id: "override", label: "Override rate (of referrals)", value: null }],
    answer: a, tolerance: 0.05,
    explain: `Decline ${ep09Qm(declined)} ÷ ${ep09Qm(quotes)} = ${ep09Qf(a.decline, 1)}%. Referral ${ep09Qm(referred)} ÷ ${ep09Qm(quotes)} = ${ep09Qf(a.referral, 1)}%. Override ${ep09Qm(overridden)} ÷ ${ep09Qm(referred)} = ${ep09Qf(a.override, 1)}%: overrides are measured against referrals, not quotes.` };
}

/** Q5. The result gained by declining loss-making business. */
export function ep09Q05(rng) {
  const cut = rng.int(5, 40) * 10000;
  const ruleLr = rng.pick([105, 110, 115, 120, 125]);
  const answer = ep09Rnd(cut * (ruleLr / 100 + 0.3 - 1), 0);
  return { id: "ep09-q05", concept: "Result gained from a decline rule", fromEpisode: 9, format: "numeric",
    prompt: `A rule declines business with ${ep09Qm(cut)} of premium running at a ${ruleLr}% loss ratio. Running costs are 30% of premium and fall with it. By how much does the underwriting result improve?`,
    answer, tolerance: 0.5,
    explain: `The declined business made ${ep09Qm(cut)} − ${ep09Qm(cut * 0.3)} costs − ${ep09Qm(cut * ruleLr / 100)} claims = ${ep09Qm(-answer)}. Removing it improves the result by ${ep09Qm(answer)}. If the costs did not fall, the gain would be smaller.` };
}
