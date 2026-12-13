/**
 * questions_judge.js — Episode 4 quiz, judgement: the rank position after rivals cut, the
 * order of a customer's year, which findings point away from our own price, a count with one
 * wrong line, and where a price cut would lose money per policy.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";
import { ep04QfR } from "./questions_funnel.js";

const ep04QjF = formatFixed;
const ep04QjT = formatThousands;

/** Q6. Rank position on a comparison site after two rivals cut and we do not. */
export function ep04Q06(rng) {
  const ours = rng.int(90, 140) * 10;
  for (let tries = 0; tries < 50; tries += 1) {
    const prices = { A: ours - rng.int(1, 4) * 10, B: ours + rng.int(1, 3) * 10, C: ours + rng.int(4, 7) * 10, D: ours + rng.int(8, 11) * 10, E: ours + rng.int(12, 16) * 10 };
    const cut = rng.int(3, 6);
    const cutters = rng.shuffle(["B", "C", "D", "E"]).slice(0, 2).sort();
    const after = { ...prices };
    for (const k of cutters) after[k] = Math.round(prices[k] * (1 - cut / 100));
    const all = [ours, ...Object.values(after)];
    if (new Set(all).size !== all.length) continue;
    const answer = 1 + Object.values(after).filter((p) => p < ours).length;
    return { id: "ep04-q06", concept: "Rank position after a rival's move", fromEpisode: 4, format: "numeric",
      prompt: `A price-comparison site lists insurers cheapest first. Rivals ${cutters[0]} and ${cutters[1]} each cut their price by ${cut}%; yours stays the same. What is your rank position now (1 = cheapest)?`,
      picture: { kind: "table", title: "Prices before the cut", header: ["Insurer", "Price"], rows: [...Object.entries(prices).map(([k, p]) => [`Rival ${k}`, ep04QjT(p)]), ["You", ep04QjT(ours)]] },
      answer, tolerance: 0,
      explain: `After the cut: ${cutters.map((k) => `Rival ${k} ${ep04QjT(prices[k])} × ${ep04QjF(1 - cut / 100, 2)} = ${ep04QjT(after[k])}`).join(" and ")}. Count the prices below your ${ep04QjT(ours)}: ${answer - 1}. So you are rank ${answer}, with your own price unchanged.` };
  }
  throw new Error("ep04Q06: no tie-free draw");
}

/** Q7. A customer's journey through the funnel and on to renewal, in time order. */
export function ep04Q07(rng) {
  const quotes = rng.int(40, 90) * 1000;
  const sales = rng.int(10, 30) * 100;
  const invited = rng.int(40, 90) * 100;
  const kept = ep04QfR((invited * rng.int(70, 88)) / 100, 0);
  const items = [
    ["ask", "Someone asks for a price: a quote request"],
    ["quote", `A quote is offered, one of ${ep04QjT(quotes)} this year`],
    ["sale", `The customer buys: one of ${ep04QjT(sales)} sales`],
    ["invite", `A year on, a renewal invitation arrives, one of ${ep04QjT(invited)}`],
    ["renew", `The customer renews, one of ${ep04QjT(kept)} renewals`],
  ];
  let shown = rng.shuffle(items);
  while (shown.every((item, i) => item[0] === items[i][0])) shown = rng.shuffle(items);
  return { id: "ep04-q07", concept: "The funnel and the renewal in order", fromEpisode: 4, format: "order",
    prompt: "Put one customer's path in time order, earliest first.",
    items: shown.map(([id, text]) => ({ id, text })), answer: items.map(([id]) => id),
    explain: "A request comes first, then a quote, then a sale if the customer accepts. A year later the renewal invitation arrives, and a renewal follows if the customer stays. Conversion counts quotes to sales; retention counts invitations to renewals." };
}

const ep04QjAway = [
  ["all", "Requests to all insurers fell by a similar share"],
  ["rank", "Our rank on the comparison site has not changed"],
  ["conv", "Our conversion rate is unchanged"],
  ["season", "Quotes are down on last month, as they are every year"],
];
const ep04QjOwn = [
  ["slide", "Our rank slid from 2 to 5 while our price stood still"],
  ["rate", "Quotes per request dropped from 95 to 40 overnight"],
  ["conv2", "Our conversion fell while requests to all insurers held"],
];

/** Q8. Which findings point away from our own price when volumes fall. */
export function ep04Q08(rng) {
  const yes = rng.shuffle(ep04QjAway).slice(0, 3);
  const no = rng.shuffle(ep04QjOwn).slice(0, 2);
  return { id: "ep04-q08", concept: "Price, market or system?", fromEpisode: 4, format: "multiSelect",
    prompt: "Volumes fell this week. Which findings point away from a problem with our own price? Select all that apply.",
    options: rng.shuffle([...yes.map(([id, text]) => ({ id, text, why: "This points to the market or the calendar: our own position against rivals has not moved." })),
      ...no.map(([id, text]) => ({ id, text, why: "This is our own problem: our price against rivals, or our system, changed." }))]),
    answer: yes.map(([id]) => id),
    explain: "A fall in volume has three usual causes. Price shows in rank and conversion; the market shows in requests to all insurers and in the calendar; a system fault shows in quotes per request. Findings that leave our rank and conversion alone point away from our own price." };
}

/** Q9. Spot the wrong line in a policy-count calculation. */
export function ep04Q09(rng) {
  const invited = rng.int(40, 90) * 100;
  const keep = rng.int(72, 88);
  const sales = rng.int(10, 30) * 100;
  const renewed = (invited * keep) / 100;
  const next = renewed + sales;
  const growth = ep04QfR((next / invited - 1) * 100, 1);
  const wrong = rng.pick(["renewed", "next", "growth", "still"]);
  const lapsed = invited - renewed;
  const lines = [
    { id: "renewed", text: wrong === "renewed" ? `Renewed = ${ep04QjT(invited)} × ${100 - keep}% = ${ep04QjT(lapsed)}` : `Renewed = ${ep04QjT(invited)} × ${keep}% = ${ep04QjT(renewed)}` },
    { id: "next", text: wrong === "next" ? `Next year = ${ep04QjT(invited)} + ${ep04QjT(sales)} = ${ep04QjT(invited + sales)}` : `Next year = ${ep04QjT(renewed)} + ${ep04QjT(sales)} = ${ep04QjT(next)}` },
    { id: "growth", text: wrong === "growth" ? `Growth = ${ep04QjT(next)} ÷ ${ep04QjT(renewed)} − 1 = +${ep04QjF(ep04QfR((next / renewed - 1) * 100, 1), 1)}%` : `Growth = ${ep04QjT(next)} ÷ ${ep04QjT(invited)} − 1 = ${growth < 0 ? "" : "+"}${ep04QjF(growth, 1)}%` },
    { id: "still", text: wrong === "still" ? `Sales to stand still = ${ep04QjT(renewed)}` : `Sales to stand still = ${ep04QjT(invited)} − ${ep04QjT(renewed)} = ${ep04QjT(lapsed)}` },
  ];
  const fix = {
    renewed: `Renewed = ${ep04QjT(invited)} × ${keep}% = ${ep04QjT(renewed)}; the ${100 - keep}% is the lapse rate`,
    next: `Next year = renewed + sales = ${ep04QjT(renewed)} + ${ep04QjT(sales)} = ${ep04QjT(next)}; the lapses are not in the count`,
    growth: `Growth is measured against today's ${ep04QjT(invited)}: ${ep04QjT(next)} ÷ ${ep04QjT(invited)} − 1 = ${ep04QjF(growth, 1)}%`,
    still: `Sales to stand still = ${ep04QjT(invited)} − ${ep04QjT(renewed)} = ${ep04QjT(lapsed)}, exactly the lapses`,
  }[wrong];
  return { id: "ep04-q09", concept: "Checking a policy count", fromEpisode: 4, format: "spotError",
    prompt: `A book has ${ep04QjT(invited)} renewal invitations, retention rate ${keep}% and ${ep04QjT(sales)} new sales. Which line of the count is wrong?`,
    lines, answer: wrong, explain: `The wrong line should read: ${fix}.` };
}

/** Q10. Where a price cut would leave a policy losing money, so chasing volume there is a trap. */
export function ep04Q10(rng) {
  const cut = rng.int(4, 8);
  const names = ["Segment A", "Segment B", "Segment C"];
  const bad = rng.int(0, 2);
  const rows = names.map((name, i) => {
    const price = rng.int(40, 130) * 10;
    const after = ep04QfR(price * (1 - cut / 100), 0);
    const costs = ep04QfR(after * 0.3, 0);
    const slack = i === bad ? -rng.int(4, 15) : rng.int(25, 70);
    return { name, price, after, costs, loss: after - costs - slack, slack };
  });
  const answer = names[bad];
  const margin = (r) => r.after - r.costs - r.loss;
  return { id: "ep04-q10", concept: "Price cuts in unprofitable segments", fromEpisode: 4, format: "choice",
    prompt: `A ${cut}% price cut would win a lot more sales in every segment. Running costs are 30% of price. Using the table, in which segment would each policy lose money after the cut?`,
    picture: { kind: "table", title: "Per policy, today", header: ["Segment", "Price", "Claims"], rows: rows.map((r) => [r.name, ep04QjT(r.price), ep04QjT(r.loss)]) },
    options: rng.shuffle(names.map((name, i) => ({ id: name, text: name, why: i === bad
      ? `Right: after the cut, ${ep04QjT(rows[i].after)} − ${ep04QjT(rows[i].costs)} − ${ep04QjT(rows[i].loss)} = ${ep04QjF(margin(rows[i]), 0)}. More sales here mean a bigger loss.`
      : `No: ${ep04QjT(rows[i].after)} − ${ep04QjT(rows[i].costs)} − ${ep04QjT(rows[i].loss)} = ${ep04QjF(margin(rows[i]), 0)}, still a margin.` }))),
    answer,
    explain: `After a ${cut}% cut each price is ${100 - cut}% of today's; costs are 30% of the new price; margin = new price − costs − claims. ${rows.map((r) => `${r.name}: ${ep04QjT(r.after)} − ${ep04QjT(r.costs)} − ${ep04QjT(r.loss)} = ${ep04QjF(margin(r), 0)}`).join("; ")}. Cutting price to chase volume where no margin is left makes every extra sale lose money.` };
}
