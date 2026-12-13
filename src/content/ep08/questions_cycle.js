/**
 * questions_cycle.js — Episode 8 quiz, reading the market: legitimate market intelligence, the
 * underwriting cycle in order, market share and quote share, and a matching check with one
 * wrong line. Fresh figures every sitting.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";
import { ep08R } from "./questions_market.js";

/** Q7. Which sources of market intelligence are legitimate? */
export function ep08Q07(rng) {
  const good = rng.shuffle([
    ["site", "Rank reports from the comparison sites"],
    ["quotes", "Test quotes we take ourselves on the sites"],
    ["index", "A published market premium index"],
    ["results", "Rivals' published annual results"],
  ]).slice(0, 3);
  const bad = rng.shuffle([
    ["plan", "A rival's planned price list, from a former employee"],
    ["agree", "A call with a rival to agree young-driver prices"],
    ["supplier", "A shared supplier passing on a rival's next price move"],
  ]).slice(0, 2);
  return { id: "ep08-q07", concept: "Market intelligence and its limits", fromEpisode: 8, format: "multiSelect",
    prompt: "Which of these may a portfolio manager use as market intelligence? Select all that apply.",
    options: rng.shuffle([
      ...good.map(([id, text]) => ({ id, text, why: "Fine: public information, though each source sees only part of the market." })),
      ...bad.map(([id, text]) => ({ id, text, why: "Never: sharing or agreeing prices with a rival, directly or through others, breaks competition law." })),
    ]),
    answer: good.map(([id]) => id),
    explain: "Prices rivals show customers, published indices and published results are public. A rival's private plans, or any agreement about prices, are off limits wherever the book trades." };
}

const ep08Cycle = [
  ["good", "Good results attract insurers chasing growth"],
  ["cut", "Prices are cut to win share: a soft market"],
  ["losses", "Margins thin until claims overtake prices"],
  ["hard", "Losses force prices up: a hard market"],
];

/** Q8. Put the underwriting cycle in order. */
export function ep08Q08(rng) {
  let items = rng.shuffle(ep08Cycle.map(([id, text]) => ({ id, text })));
  while (items.every((item, i) => item.id === ep08Cycle[i][0])) items = rng.shuffle(items);
  return { id: "ep08-q08", concept: "The underwriting cycle", fromEpisode: 8, format: "order",
    prompt: "Put one turn of the underwriting cycle in order, starting from good results.",
    items, answer: ep08Cycle.map(([id]) => id),
    explain: "Good results draw growth; insurers cut prices for share (soft market); margins thin until claims overtake prices; losses force prices back up (hard market), and good results return." };
}

/** Q9. Market share and quote share. */
export function ep08Q09(rng) {
  const premium = rng.int(30, 90) * 100000;
  const market = rng.int(20, 80) * 10000000;
  const quotes = rng.int(30, 90) * 1000;
  const searches = rng.int(8, 20) * 100000;
  const ms = ep08R((premium / market) * 100, 2);
  const qs = ep08R((quotes / searches) * 100, 1);
  return { id: "ep08-q09", concept: "Market share and quote share", fromEpisode: 8, format: "table",
    prompt: `Our premium is ${formatThousands(premium)} in a market of ${formatThousands(market)}. We priced ${formatThousands(quotes)} of ${formatThousands(searches)} searches on the comparison sites. Fill in both shares (%).`,
    rows: [{ id: "market", label: "Market share (%, two decimals)", value: null }, { id: "quote", label: "Quote share (%, one decimal)", value: null }],
    answer: { market: ms, quote: qs }, tolerance: 0.05,
    explain: `Market share = ${formatThousands(premium)} ÷ ${formatThousands(market)} = ${formatFixed(ms, 2)}%. Quote share = ${formatThousands(quotes)} ÷ ${formatThousands(searches)} = ${formatFixed(qs, 1)}%. One measures size; the other how often we are in the race.` };
}

/** Q10. Spot the wrong line in a matching check. */
export function ep08Q10(rng) {
  const price = rng.int(80, 150) * 10;
  const lossCost = ep08R(price * rng.int(55, 66) / 100, 0);
  const cut = rng.pick([3, 4, 5]);
  const newPrice = ep08R(price * (1 - cut / 100), 0);
  const costs = ep08R(newPrice * 0.3, 0);
  const margin = newPrice - lossCost - costs;
  const wrong = rng.pick(["price", "costs", "margin", "lr"]);
  const lr = ep08R((lossCost / newPrice) * 100, 1);
  const m = formatThousands;
  const lines = [
    { id: "price", text: `Matched price = ${m(price)} × ${formatFixed(1 - cut / 100, 2)} = ${m(wrong === "price" ? price - cut * 10 : newPrice)}` },
    { id: "costs", text: `Costs = 30% × ${m(newPrice)} = ${m(wrong === "costs" ? ep08R(price * 0.3, 0) : costs)}` },
    { id: "margin", text: `Margin = ${m(newPrice)} − ${m(lossCost)} − ${m(costs)} = ${m(wrong === "margin" ? margin + 2 * cut * 10 : margin)}` },
    { id: "lr", text: `Loss ratio = ${m(lossCost)} ÷ ${m(newPrice)} = ${formatFixed(wrong === "lr" ? lr - 3 : lr, 1)}%` },
  ];
  const fix = { price: `${m(price)} × ${formatFixed(1 - cut / 100, 2)} = ${m(newPrice)}`, costs: `30% × ${m(newPrice)} = ${m(costs)} (costs follow the new price)`, margin: `${m(newPrice)} − ${m(lossCost)} − ${m(costs)} = ${m(margin)}`, lr: `${m(lossCost)} ÷ ${m(newPrice)} = ${formatFixed(lr, 1)}%` }[wrong];
  return { id: "ep08-q10", concept: "Checking a matching calculation", fromEpisode: 8, format: "spotError",
    prompt: `A colleague worked out what matching a rival's ${cut}% cut does to a policy priced ${m(price)} with loss cost ${m(lossCost)} and costs of 30%. Which line is wrong?`,
    lines, answer: wrong, explain: `The wrong line should read ${fix}. Check each line from the one before it.` };
}
