/**
 * questions_market.js — Episode 8 quiz, the arithmetic of a rival's cut: relative price, the
 * margin given up by matching, the margin left, break-even volume, the volume the elasticity
 * predicts, and a follow-or-hold judgement. Fresh figures every sitting.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

/** School rounding to `places` decimals (matches the course bible). */
export function ep08R(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}
const ep08Qm = (v) => formatThousands(v);
const ep08Qf = (v, p) => formatFixed(v, p);

/** A segment with a price, loss cost and 30% costs; margin = price − loss cost − costs. */
function ep08Policy(rng, lowLr = 52, highLr = 66) {
  const price = rng.int(60, 150) * 10;
  const lossCost = ep08R((price * rng.int(lowLr, highLr)) / 100, 0);
  const costs = ep08R(price * 0.3, 0);
  return { price, lossCost, costs, margin: price - lossCost - costs };
}

/** Q1. Relative price index. */
export function ep08Q01(rng) {
  const market = rng.int(40, 140) * 10;
  const ours = ep08R(market * (rng.int(88, 112) / 100), 0);
  const answer = ep08R((ours / market) * 100, 1);
  return { id: "ep08-q01", concept: "Relative price", fromEpisode: 8, format: "numeric",
    prompt: `Our price for a segment is ${ep08Qm(ours)}; the market's average for similar customers is ${ep08Qm(market)}. What is our relative price index (market = 100), to one decimal?`,
    answer, tolerance: 0.05,
    explain: `Relative price = ours ÷ market × 100 = ${ep08Qm(ours)} ÷ ${ep08Qm(market)} × 100 = ${ep08Qf(answer, 1)}. ${answer > 100 ? "Above 100: we are dearer than the market." : "Below 100: we are cheaper than the market."}` };
}

/** Q2. Margin given up by matching a cut, when costs are 30% of price. */
export function ep08Q02(rng) {
  const price = rng.int(60, 150) * 10;
  const cut = rng.pick([2, 3, 4, 5, 6]);
  const answer = ep08R(price * (cut / 100) * 0.7, 0);
  return { id: "ep08-q02", concept: "Margin given up by matching", fromEpisode: 8, format: "numeric",
    prompt: `A rival cuts ${cut}%. Our price is ${ep08Qm(price)} and running costs are 30% of price. How much margin per policy do we give up by matching?`,
    answer, tolerance: 0.5, unit: "per policy",
    explain: `The cut is ${cut}% × ${ep08Qm(price)} = ${ep08Qf(price * cut / 100, 0)}. Costs fall with the price, so only 70% of the cut comes out of the margin: ${ep08Qf(price * cut / 100, 0)} × 0.70 = ${ep08Qm(answer)}. The loss cost does not change.` };
}

/** Q3. Margin left after matching. */
export function ep08Q03(rng) {
  const p = ep08Policy(rng);
  const cut = rng.pick([2, 3, 4, 5]);
  const newPrice = ep08R(p.price * (1 - cut / 100), 0);
  const newCosts = ep08R(newPrice * 0.3, 0);
  const answer = newPrice - p.lossCost - newCosts;
  return { id: "ep08-q03", concept: "Margin after matching", fromEpisode: 8, format: "numeric",
    prompt: `Price ${ep08Qm(p.price)}, loss cost ${ep08Qm(p.lossCost)}, running costs 30% of price. We match a rival's ${cut}% cut. What margin per policy is left (round costs to whole units)?`,
    picture: { kind: "table", title: "One policy", header: ["Item", "Before"], rows: [["Price", ep08Qm(p.price)], ["Loss cost", ep08Qm(p.lossCost)], ["Costs (30%)", ep08Qm(p.costs)], ["Margin", ep08Qm(p.margin)]] },
    answer, tolerance: 0.5,
    explain: `New price ${ep08Qm(p.price)} × ${ep08Qf(1 - cut / 100, 2)} = ${ep08Qm(newPrice)}. Costs 30% = ${ep08Qm(newCosts)}. Margin ${ep08Qm(newPrice)} − ${ep08Qm(p.lossCost)} − ${ep08Qm(newCosts)} = ${ep08Qm(answer)}.${answer <= 0 ? " The cut is bigger than the margin: every matched policy loses money." : ""}` };
}

/** Q4. Break-even volume gain. */
export function ep08Q04(rng) {
  let now;
  let after;
  do {
    now = rng.int(30, 120);
    after = rng.int(Math.max(5, Math.round(now * 0.3)), Math.round(now * 0.85));
  } while (after >= now);
  const answer = ep08R((now / after - 1) * 100, 1);
  return { id: "ep08-q04", concept: "Break-even volume", fromEpisode: 8, format: "numeric",
    prompt: `Our margin is ${now} per policy. After a price cut it would be ${after}. By what percentage must sales rise just to keep the same total margin? One decimal.`,
    picture: { kind: "bars", title: "Margin per policy", rows: [{ label: "Now", value: now, text: `${now}`, tone: "profit" }, { label: "After the cut", value: after, text: `${after}`, tone: "young" }] },
    answer, tolerance: 0.1, unit: "%",
    explain: `Total margin = sales × margin. To keep it, sales must rise by ${now} ÷ ${after} = ${ep08Qf(now / after, 4)}, so (${now} ÷ ${after} − 1) × 100 = ${ep08Qf(answer, 1)}% more sales: the break-even volume.` };
}

/** Q5. The volume an elasticity predicts. */
export function ep08Q05(rng) {
  const cut = rng.pick([1, 2, 2.5, 3, 4, 5]);
  const e = rng.pick([-2, -3, -4]);
  const factor = ep08R((1 - cut / 100) ** e, 3);
  const answer = ep08R(100 * factor, 1);
  return { id: "ep08-q05", concept: "Volume predicted by elasticity", fromEpisode: 8, format: "numeric",
    prompt: `With an elasticity of ${ep08Qf(e, 0)}, sales move with (new price ÷ old price) to the power ${ep08Qf(e, 0)}. We cut ${ep08Qf(cut, cut % 1 ? 1 : 0)}%. How many sales do we make for every 100 before? One decimal (use the factor to three decimals).`,
    answer, tolerance: 0.1, unit: "sales",
    explain: `Factor = ${ep08Qf(1 - cut / 100, 3)} to the power ${ep08Qf(e, 0)} = ${ep08Qf(factor, 3)}. Sales: 100 × ${ep08Qf(factor, 3)} = ${ep08Qf(answer, 1)}.` };
}

/** Q6. Follow or hold: compare the break-even gain with the predicted gain. */
export function ep08Q06(rng) {
  let p;
  let cut;
  let newMargin;
  let needed;
  let predicted;
  for (;;) {
    p = ep08Policy(rng, 35, 66);
    cut = rng.pick([2, 3, 4, 5]);
    const newPrice = ep08R(p.price * (1 - cut / 100), 0);
    newMargin = newPrice - p.lossCost - ep08R(newPrice * 0.3, 0);
    predicted = ep08R(((1 - cut / 100) ** -3 - 1) * 100, 1);
    needed = newMargin > 0 ? ep08R((p.margin / newMargin - 1) * 100, 1) : null;
    if (needed === null || Math.abs(needed - predicted) >= 1) break;
  }
  const follow = needed !== null && predicted > needed;
  const answer = follow ? "follow" : "hold";
  const facts = needed === null ? `Matching leaves a margin of ${ep08Qm(newMargin)}: no volume can pay for it.` : `Break-even needs ${ep08Qf(needed, 1)}% more sales; the elasticity of −3 predicts ${ep08Qf(predicted, 1)}%.`;
  return { id: "ep08-q06", concept: "Follow or hold", fromEpisode: 8, format: "choice",
    prompt: `A rival cuts ${cut}% in a segment priced ${ep08Qm(p.price)} with a margin of ${ep08Qm(p.margin)} per policy. Matching leaves ${ep08Qm(newMargin)}. Elasticity −3. What do the numbers say?`,
    picture: { kind: "table", title: "The sums", header: ["Figure", "Value"], rows: [["Margin now", ep08Qm(p.margin)], ["Margin if matched", ep08Qm(newMargin)], ["Break-even sales gain", needed === null ? "none possible" : `${ep08Qf(needed, 1)}%`], ["Predicted sales gain", `${ep08Qf(predicted, 1)}%`]] },
    options: rng.shuffle([
      { id: "follow", text: "Follow: the extra volume pays for the cut", why: follow ? `Right: ${facts}` : `Not here: ${facts}` },
      { id: "hold", text: "Hold: the extra volume does not pay for the cut", why: follow ? `Not here: ${facts}` : `Right: ${facts}` },
      { id: "rank", text: "Follow anyway: rank matters more than margin", why: "No: rank wins customers, and a cut that loses margin wins them at a loss." },
    ]), answer,
    explain: `${facts} Follow only when the predicted gain beats the break-even gain; even then, check that the rival is not simply mispricing.` };
}
