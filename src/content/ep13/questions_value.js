/**
 * questions_value.js — Episode 13 quiz, valuing a customer: expected years from retention,
 * customer lifetime value, ranking customers by value, a cohort table, and which add-on to review
 * first for fair value. Fresh figures every sitting.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

/** School rounding to `places` decimals (matches the course bible). */
function ep13R(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}
const ep13M = (v) => formatThousands(v);
const ep13N = (v, p) => formatFixed(v, p);
/** Lifetime value from whole-number inputs (percentages as integers). */
const ep13Value = (margin, r, cac) => ep13R(margin * 100 / (100 - r), 0) - cac;

/** Q1. Expected years from a retention rate. */
export function ep13Q01(rng) {
  const r = rng.pick([50, 60, 75, 80, 85, 90, 95]);
  const answer = ep13R(100 / (100 - r), 2);
  return { id: "ep13-q01", concept: "Expected years from retention", fromEpisode: 13, format: "numeric",
    prompt: `A book keeps ${r}% of its customers each year, and a customer's first year is certain. On average, how many years does a customer stay? (Two decimals.)`,
    answer, tolerance: 0.01, unit: "years",
    explain: `The years add as 1 + r + r² + … = 1 ÷ (1 − r). With r = ${ep13N(r / 100, 2)}: 1 ÷ ${ep13N(1 - r / 100, 2)} = ${ep13N(answer, 2)} years.` };
}

/** Q2. Customer lifetime value from premium, ratios, retention and cost to win (picture: table). */
export function ep13Q02(rng) {
  const premium = rng.pick([400, 500, 600, 800]);
  const lr = rng.pick([58, 60, 62, 65, 68]);
  const exp = rng.pick([18, 20, 22, 25]);
  const r = rng.pick([75, 80, 85, 90]);
  const cac = rng.pick([60, 70, 80, 90, 100]);
  const margin = ep13R(premium * (100 - lr - exp) / 100, 0);
  const stream = ep13R(margin * 100 / (100 - r), 0);
  const answer = stream - cac;
  return { id: "ep13-q02", concept: "Customer lifetime value", fromEpisode: 13, format: "numeric",
    prompt: "Using the customer shown, what is the customer lifetime value? Assume the margin stays level each year.",
    picture: { kind: "table", title: "One customer", header: ["Item", "Figure"], rows: [["Premium a year", ep13M(premium)], ["Claims", `${lr}% of premium`], ["Running costs", `${exp}% of premium`], ["Retention rate", `${r}%`], ["Cost to win", ep13M(cac)]] },
    answer, tolerance: 0.5,
    explain: `Margin: ${ep13M(premium)} × (100 − ${lr} − ${exp})% = ${ep13M(margin)}. Margin stream: ${ep13M(margin)} ÷ (1 − ${ep13N(r / 100, 2)}) = ${ep13M(stream)}. Value: ${ep13M(stream)} − ${ep13M(cac)} = ${ep13M(answer)}.` };
}

/** Q3. Rank four customers by lifetime value. */
export function ep13Q03(rng) {
  const margin = rng.pick([60, 80, 90, 100]);
  let items;
  for (;;) {
    const rets = rng.shuffle([70, 75, 80, 85, 90]).slice(0, 4);
    items = rets.map((r, i) => ({ id: `c${i}`, r, cac: rng.pick([50, 80, 120, 200, 300]) }));
    items.forEach((it) => { it.value = ep13Value(margin, it.r, it.cac); });
    const values = items.map((it) => it.value);
    const byRet = [...items].sort((a, b) => b.r - a.r).map((it) => it.id).join();
    const byVal = [...items].sort((a, b) => b.value - a.value).map((it) => it.id).join();
    if (new Set(values).size === 4 && byRet !== byVal) break;
  }
  const sorted = [...items].sort((a, b) => b.value - a.value);
  return { id: "ep13-q03", concept: "Ranking customers by value", fromEpisode: 13, format: "order",
    prompt: `Each customer earns a margin of ${margin} a year. Put the groups in order of customer lifetime value, highest first.`,
    items: items.map((it) => ({ id: it.id, text: `Retention ${it.r}%, cost to win ${it.cac}` })),
    answer: sorted.map((it) => it.id),
    explain: sorted.map((it) => `${it.r}%: ${ep13M(margin)} ÷ ${ep13N(1 - it.r / 100, 2)} − ${it.cac} = ${ep13M(it.value)}`).join("; ") + ". The best retention does not always win once the cost to win is taken off." };
}

/** Q4. A cohort: fill in customers in two tenures and the margin of the third. */
export function ep13Q04(rng) {
  const n = rng.pick([1000, 1500, 2000, 2500, 3000]);
  const r = rng.pick([70, 75, 80, 85]);
  const margin = rng.pick([60, 80, 90, 100]);
  const c2 = ep13R(n * r / 100, 0);
  const c3 = ep13R(c2 * r / 100, 0);
  return { id: "ep13-q04", concept: "Reading a cohort", fromEpisode: 13, format: "table",
    prompt: `${ep13M(n)} customers join in one year, a cohort, and ${r}% of those still here renew each year. Each earns a margin of ${margin} a year. Round customers to whole numbers at each step.`,
    rows: [{ id: "c2", label: "Customers at tenure 2", value: null }, { id: "c3", label: "Customers at tenure 3", value: null }, { id: "m3", label: "Cohort margin in tenure 3", value: null }],
    answer: { c2, c3, m3: c3 * margin }, tolerance: 0.5,
    explain: `Tenure 2: ${ep13M(n)} × ${ep13N(r / 100, 2)} = ${ep13M(c2)}. Tenure 3: ${ep13M(c2)} × ${ep13N(r / 100, 2)} = ${ep13M(c3)}. Margin in tenure 3: ${ep13M(c3)} × ${margin} = ${ep13M(c3 * margin)}.` };
}

/** Q5. Which add-on to review first for fair value (picture: table). */
export function ep13Q05(rng) {
  const names = rng.shuffle(["Breakdown", "Legal expenses", "Courtesy car", "Key cover"]).slice(0, 3);
  const paid = rng.shuffle([20, 30, 45, 55, 60]).slice(0, 3);
  const prices = names.map(() => rng.pick([20, 30, 35, 40]));
  const low = paid.indexOf(Math.min(...paid));
  const high = prices.map((p, i) => i).sort((a, b) => (prices[b] * (100 - paid[b] - 25)) - (prices[a] * (100 - paid[a] - 25)))[0];
  const options = names.map((name, i) => ({ id: `a${i}`, text: name,
    why: i === low ? `Right: it pays back only ${paid[i]} in every 100 of price, the weakest return to customers.`
      : `Not first: it pays back ${paid[i]} in every 100, more than ${names[low]}. A high price or income is not the fair-value test.` }));
  return { id: "ep13-q05", concept: "Add-ons and fair value", fromEpisode: 13, format: "choice",
    prompt: "These add-ons all carry about 25% running costs. Which should be reviewed first for fair value?",
    picture: { kind: "table", title: "Add-ons", header: ["Add-on", "Price a year", "Paid back in claims"], rows: names.map((name, i) => [name, ep13M(prices[i]), `${paid[i]}%`]) },
    options, answer: `a${low}`,
    explain: `Fair value asks whether customers get reasonable value for what they pay. ${names[low]} returns the least: ${paid[low]} in every 100. ${names[high]} earns us the most per sale, but that is about our income, not the customer's value.` };
}
