/**
 * questions_map.js — Episode 6 quiz, using segmentation: signs of adverse selection, which cell
 * to grow, the mix effect on underwriting result, ranking segments by margin per policy, and
 * reading a channel gap that is partly mix.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

/** School rounding to `places` decimals (matches the course bible). */
function ep06MapR(value, places) {
  const f = 10 ** places;
  return Math.round(value * f + Math.sign(value) * 1e-9) / f;
}
const ep06MapF = (v, p) => formatFixed(v, p);
const ep06MapM = (v) => formatThousands(v);

const ep06SelectYes = [
  ["share", "One profile's share of new business jumps after a price cut"],
  ["early", "New customers' early claims run above their segment's"],
  ["sites", "Sales rise only on comparison sites, where price decides"],
  ["cheap", "Your price for a risky group falls well below other insurers'"],
];
const ep06SelectNo = [
  ["season", "Renewals dip in a quiet month, as every year"],
  ["mature", "Mature drivers' loss ratio is steady and below plan"],
  ["rate", "Every segment's rate rises in line with claims inflation"],
];

/** Q6. Which are signs of adverse selection? */
export function ep06Q06(rng) {
  const yes = rng.shuffle(ep06SelectYes).slice(0, 3);
  const no = rng.shuffle(ep06SelectNo).slice(0, 2);
  return { id: "ep06-q06", concept: "Spotting adverse selection", fromEpisode: 6, format: "multiSelect",
    prompt: "Which of these are signs of adverse selection? Select all that apply.",
    options: rng.shuffle([...yes.map(([id, text]) => ({ id, text, why: "A sign: the book is winning the risks others price higher, for a reason." })),
      ...no.map(([id, text]) => ({ id, text, why: "Not a sign: nothing here says worse risks are arriving because the price is low." }))]),
    answer: yes.map(([id]) => id),
    explain: "Adverse selection is being cheapest where the risk is worst. It shows in new business first: a profile's share jumping after a price change, growth only where customers compare prices, early claims above the segment's own." };
}

/** Q7. Which cell would you grow? Cool and credible, not thin, not hot. */
export function ep06Q07(rng) {
  const thin = { lr: rng.int(440, 500) / 10, claims: rng.int(8, 20) };
  const good = { lr: rng.int(520, 560) / 10, claims: rng.int(150, 300) };
  const hot = { lr: rng.int(680, 740) / 10, claims: rng.int(120, 200) };
  return { id: "ep06-q07", concept: "Choosing a target segment", fromEpisode: 6, format: "choice",
    prompt: "Using the profitability map's cells in the table, which would you make the target segment for growth?",
    picture: { kind: "table", title: "Three cells", header: ["Cell", "Loss ratio", "Claims"], rows: [["A", `${ep06MapF(thin.lr, 1)}%`, String(thin.claims)], ["B", `${ep06MapF(good.lr, 1)}%`, String(good.claims)], ["C", `${ep06MapF(hot.lr, 1)}%`, String(hot.claims)]] },
    options: rng.shuffle([
      { id: "a", text: "Cell A", why: `Too thin: ${thin.claims} claims cannot support a ${ep06MapF(thin.lr, 1)}% reading. Blend it with credibility first.` },
      { id: "b", text: "Cell B", why: `Right: cool at ${ep06MapF(good.lr, 1)}% and credible on ${good.claims} claims.` },
      { id: "c", text: "Cell C", why: `The hottest cell, ${ep06MapF(hot.lr, 1)}%: growing it adds claims faster than margin.` },
    ]),
    answer: "b",
    explain: `Grow where margin is proven: cell B, ${ep06MapF(good.lr, 1)}% on ${good.claims} claims. Cell A looks best but rests on ${thin.claims} claims; cell C is the hottest.` };
}

/** Q8. The mix effect on underwriting result: the change less the volume effect. */
export function ep06Q08(rng) {
  const n0 = rng.int(60, 120) * 100;
  const dn = rng.int(3, 10) * 100;
  const r0 = rng.int(30, 60) * 10000;
  const r1 = r0 + rng.int(-2, 4) * 5000;
  const volume = ep06MapR((r0 * dn) / n0, 0);
  const answer = r1 - r0 - volume;
  return { id: "ep06-q08", concept: "Mix in the underwriting result", fromEpisode: 6, format: "numeric",
    prompt: `Underwriting result went from ${ep06MapM(r0)} on ${ep06MapM(n0)} policies to ${ep06MapM(r1)} on ${ep06MapM(n0 + dn)}. What is the mix effect (negative if it reduced the result)?`,
    answer, tolerance: 1,
    explain: `Volume at the old blend: ${ep06MapM(r0)} × ${ep06MapM(dn)} ÷ ${ep06MapM(n0)} = ${ep06MapM(volume)}. Mix = ${ep06MapM(r1)} − ${ep06MapM(r0)} − ${ep06MapM(volume)} = ${ep06MapM(answer)}. ${answer < 0 ? "The new policies leave less than the average: growth in thinner business." : "The new policies leave more than the average."}` };
}

/** Q9. Rank segments by what each new policy leaves after claims and running costs (30%). */
export function ep06Q09(rng) {
  const make = () => [["young", "Young drivers"], ["mature", "Mature drivers"], ["families", "Families"], ["prestige", "Prestige cars"]].map(([id, name]) => {
    const prem = rng.int(40, 120) * 10;
    const cost = rng.int(Math.round(prem * 0.045), Math.round(prem * 0.068)) * 10;
    return { id, name, prem, cost, left: ep06MapR(prem * 0.7 - cost, 0) };
  });
  let segs = make();
  for (let tries = 0; tries < 50 && new Set(segs.map((x) => x.left)).size < segs.length; tries += 1) segs = make();
  const order = [...segs].sort((a, b) => b.left - a.left || a.id.localeCompare(b.id));
  let shown = rng.shuffle(segs);
  for (let tries = 0; tries < 20 && shown.every((x, i) => x.id === order[i].id); tries += 1) shown = rng.shuffle(segs);
  return { id: "ep06-q09", concept: "Margin per new policy", fromEpisode: 6, format: "order",
    prompt: "Running costs are 30% of premium. Rank the segments by what one more policy leaves after claims and costs, most first.",
    items: shown.map((s) => ({ id: s.id, text: `${s.name}: premium ${ep06MapM(s.prem)}, loss cost ${ep06MapM(s.cost)}` })),
    answer: order.map((s) => s.id),
    explain: order.map((s) => `${s.name}: ${ep06MapM(s.prem)} × 70% − ${ep06MapM(s.cost)} = ${ep06MapM(s.left)}`).join("; ") + ". The highest premium is not always the most margin." };
}

/** Q10. A channel looks worse: is it the channel, or its mix? */
export function ep06Q10(rng) {
  const d = rng.int(530, 570) / 10;
  const p = ep06MapR(d + rng.int(70, 120) / 10, 1);
  return { id: "ep06-q10", concept: "Mix inside a channel", fromEpisode: 6, format: "choice",
    prompt: `Comparison sites run at ${ep06MapF(p, 1)}% against ${ep06MapF(d, 1)}% direct, and they carry most of the young drivers. What do you check before blaming the channel?`,
    options: rng.shuffle([
      { id: "within", text: "Compare the channels segment by segment", why: "Right: part of the gap may be mix, more young drivers on the sites, not the channel itself." },
      { id: "close", text: "Nothing: stop selling on comparison sites", why: "Too fast: the gap may be mostly mix, and the sites may be profitable for some segments." },
      { id: "rate", text: "Raise every price on comparison sites", why: "Not yet: first find which cells are hot; a blanket rise hits the good cells too." },
    ]),
    answer: "within",
    explain: `A channel's loss ratio is a weighted average of its segments. If the sites carry most young drivers, their ${ep06MapF(p, 1)}% is partly mix. Compare like with like, segment by segment, before acting on the channel.` };
}
