/**
 * questions_judge.js — Episode 16 quiz, judgement: diagnosing a ticket from its evidence, the signs
 * of a plan built on hope, a matching calculation with one wrong line, and the order of an
 * operating rhythm. Fresh figures every sitting.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

const ep16JM = (v) => formatThousands(v);

/** Q3. Diagnose the ticket from its evidence. */
export function ep16Q03(rng) {
  const rate = rng.int(4, 8);
  const infl = rate + rng.int(2, 5);
  const share = rng.int(20, 25);
  const sds = rng.pick([1.9, 2.1, 2.2]);
  const cases = {
    rate: { evidence: [["Loss ratio", "rising for three quarters"], ["Rate taken", `${rate}%`], ["Claims inflation", `${infl}%`]],
      why: `Right: claims inflation (${infl}%) is above the rate taken (${rate}%), so the margin squeezes every period.` },
    mix: { evidence: [["Average premium", "up, with no rate change"], ["Young drivers' share of premium", `${share}% → ${share + 8}%`], ["Loss ratio", "up a little"]],
      why: "Right: with no price change, an average that moves is mix; the blend of segments shifted." },
    noise: { evidence: [["Claims this month", `${sds} sd above expected`], ["Last five months", "all inside the band"], ["Other measures", "unchanged"]],
      why: "Right: one month about 2 sd out, with the rest in the band, is noise until it repeats." },
    prior: { evidence: [["Calendar-year loss ratio", "improved"], ["Accident-year loss ratio", "unchanged"], ["Reserves for earlier years", "released"]],
      why: "Right: the calendar year improved only because earlier years' reserves were released." },
  };
  const key = rng.pick(Object.keys(cases));
  const labels = { rate: "Rate behind claims inflation", mix: "Mix drift", noise: "Noise", prior: "A prior-year release" };
  return { id: "ep16-q03", concept: "Diagnosing a ticket", fromEpisode: 16, format: "choice",
    prompt: "Diagnose the ticket from the evidence. What is the most likely cause?",
    picture: { kind: "table", title: "The evidence", header: ["Measure", "What it shows"], rows: cases[key].evidence },
    options: Object.keys(cases).map((id) => ({ id, text: labels[id], why: id === key ? cases[id].why : `Not this one: the evidence does not show ${labels[id].toLowerCase()}.` })),
    answer: key,
    explain: `${cases[key].why} Each cause leaves its own fingerprint in rate, mix, noise bands and the accident-year view; check them before acting.` };
}

/** Q6. Signs of a plan built on hope. */
export function ep16Q06(rng) {
  const yes = rng.shuffle([["lower", "Assumes a loss ratio below the recent trend, with no reason given"], ["one", "Shows one outcome and no scenarios"],
    ["blank", "States no assumptions at all"], ["volume", "Assumes volume growth with no price or marketing action behind it"]]).slice(0, 3);
  const no = rng.shuffle([["infl", "States claims inflation and tests it up and down"], ["shock", "Includes an inflation-shock scenario"], ["ay", "Reads results on the accident-year view"]]).slice(0, 2);
  return { id: "ep16-q06", concept: "Plans built on hope", fromEpisode: 16, format: "multiSelect",
    prompt: "Which of these are signs of a plan built on hope? Select all that apply.",
    options: rng.shuffle([...yes.map(([id, text]) => ({ id, text, why: "A sign of hope: the plan relies on something the evidence does not support." })),
      ...no.map(([id, text]) => ({ id, text, why: "Not a sign of hope: it makes the plan's assumptions visible and tested." }))]),
    answer: yes.map(([id]) => id),
    explain: "A plan on hope assumes better than the trend, shows one outcome or hides its assumptions. A sound plan states assumptions, tests them with scenarios and plans for the trend." };
}

/** Q7. Spot the wrong line in a matching calculation. */
export function ep16Q07(rng) {
  const cut = rng.pick([2, 4, 5, 6]);
  const loss = rng.pick([680, 700, 720, 740]);
  const price = 1000 * (1 - cut / 100);
  const costs = price * 0.3;
  const margin = price - loss - costs;
  const wrong = rng.pick(["price", "costs", "margin"]);
  const lines = [
    { id: "price", text: `New price = 1,000 × (1 − ${cut}%) = ${ep16JM(wrong === "price" ? 1000 - cut : price)}` },
    { id: "costs", text: `Running costs = 30% of the new price = ${formatFixed(wrong === "costs" ? 300 : costs, 1)}` },
    { id: "margin", text: `Margin per policy = ${ep16JM(price)} − ${ep16JM(loss)} − ${formatFixed(costs, 1)} = ${formatFixed(wrong === "margin" ? margin + 40 : margin, 1)}` },
  ];
  const fix = { price: `1,000 × ${formatFixed(1 - cut / 100, 2)} = ${ep16JM(price)}`, costs: `30% × ${ep16JM(price)} = ${formatFixed(costs, 1)}`,
    margin: `${ep16JM(price)} − ${ep16JM(loss)} − ${formatFixed(costs, 1)} = ${formatFixed(margin, 1)}` }[wrong];
  return { id: "ep16-q07", concept: "Matching a rival's cut", fromEpisode: 16, format: "spotError",
    prompt: `A rival cuts the price of a 1,000 policy by ${cut}% and we consider matching. The claims cost is ${ep16JM(loss)} a policy. Which line is wrong?`,
    lines, answer: wrong,
    explain: `The wrong line should read ${fix}. Costs fall with the price, so check the margin per policy before asking what volume it brings.` };
}

/** Q9. Order the operating rhythm. */
export function ep16Q09() {
  const steps = [["week", "Trading call: sales, rank, claim counts"], ["month", "MI pack, control charts and triggers"],
    ["quarter", "Reforecast and partner scorecards"], ["year", "Plan, reinsurance renewal and committee papers"]];
  return { id: "ep16-q09", concept: "An operating rhythm", fromEpisode: 16, format: "order",
    prompt: "Put these reviews in order, from the shortest cycle to the longest.",
    items: steps.map(([id, text]) => ({ id, text })), answer: steps.map(([id]) => id),
    explain: "Weekly, monthly, quarterly, yearly: fast signals such as sales and rank at the weekly call, slow drift at the quarterly and yearly reviews." };
}
