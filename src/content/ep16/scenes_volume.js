/**
 * scenes_volume.js — Episode 16, decisions 1 and 3: two repair tickets about growth.
 * Ticket 1: premium up, margin thin (chasing volume into the wrong segment; Episodes 1, 6, 14).
 * Ticket 6: a rival cut and we matched (matching competitors into losses; Episode 8).
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbNum, tbSegments } from "../shared/tiny_book_draw.js";
import { formulaBuild } from "../../interfaces/formula/formula_draw.js";
import { ep16Eq, ep16Tiles, ep16Late } from "./ep16_world.js";
import { ep16TicketScene } from "./ep16_ticket.js";

const ep16Ms = bibleFigures.scenarios.mix_shift;
const ep16V = bibleFigures.ep16.volume;
const ep16Hold = bibleFigures.ep08.matching.hold;
const ep16Match = bibleFigures.ep08.matching.match;
const ep16Rank = bibleFigures.ep08.ranking;
const ep16Young = bibleFigures.tiny_book.segments.young;

/** Two stacked bars of policies by segment, before and after the growth. */
function ep16PolicyBars(ctx) {
  const scale = 1100 / ep16Ms.after.pif;
  return [["Before", 0], ["After", 1]].map(([label, k]) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    const y = 270 + k * 62;
    sceneText(ctx, g, label, 230, y + 34, { anchor: "end", size: 26 });
    let x = 260;
    for (const seg of tbSegments()) {
      const n = k && seg.key === "young" ? ep16Ms.young_pif_after : seg.pif;
      ctx.el("rect", { x, y, width: n * scale - 3, height: 48, rx: 8, style: `fill: var(--tone-${seg.tone})` }, g);
      if (seg.key === "young") sceneText(ctx, g, tbMoney(n), x + (n * scale) / 2, y + 33, { anchor: "middle", size: 24 }).style.fill = "#14232B";
      x += n * scale;
    }
    sceneText(ctx, g, `${tbMoney(k ? ep16Ms.after.pif : ep16Ms.before.pif)} policies`, x + 14, y + 33, { size: 24 });
    return g;
  });
}

/** Ticket 1: the symptom, as tiles and two bars. */
function ep16T1Draw(ctx) {
  const tiles = ep16Tiles(ctx, [
    { label: `Premium (up ${tbPct(ep16V.premium_change_pct)})`, value: `+${tbMoney(ep16V.extra_premium)}`, tone: "premium" },
    { label: "Policies", value: `+${tbMoney(ep16V.extra_pif)}` },
    { label: "Underwriting result", value: `+${tbMoney(ep16V.extra_result)}`, tone: "profit" },
    { label: "Loss ratio", value: `${tbNum(ep16Ms.before.loss_ratio_pct, 1)}% → ${tbPct(ep16Ms.after.loss_ratio_pct)}`, tone: "claims", size: 34 },
  ], { y: 96, w: 350, gap: 30, size: 42 });
  return { show: [...tiles, ...ep16PolicyBars(ctx)] };
}

/** Ticket 1: the measured cause. */
async function ep16T1Play(ctx) {
  const one = ep16Eq(ctx, ctx.root, [[tbMoney(ep16Young.premium), "premium"], "−", [tbMoney(ep16Young.loss_cost), "claims"], "−", [tbMoney(ep16Hold.costs), "expense"], "=", [tbMoney(ep16V.result_per_policy), "profit"]],
    { x: 450, y: 510, size: 44, prefix: "a" });
  const all = ep16Eq(ctx, ctx.root, [tbMoney(ep16V.extra_pif), "×", [tbMoney(ep16V.result_per_policy), "profit"], "=", [tbMoney(ep16V.extra_result), "profit"]], { x: 1190, y: 510, size: 44, prefix: "b" });
  await formulaBuild(ctx, one.drawing, one.ids, { each: 300 });
  await formulaBuild(ctx, all.drawing, all.ids, { each: 300 });
  const rows = [["the whole book", ep16V.roc_book_pct, "profit"], ["the 500 added policies", ep16V.roc_extra_pct, "claims"]];
  for (const [i, [label, v, tone]] of rows.entries()) {
    const y = 560 + i * 54;
    ep16Late(ctx, sceneText(ctx, ctx.root, `Return on capital: ${label}`, 700, y + 26, { anchor: "end", size: 24 }), 200);
    const bar = ctx.el("rect", { x: 720, y, width: 0, height: 34, rx: 8, style: `fill: var(--tone-${tone})` });
    await ctx.animate(bar, [{ width: "0px" }, { width: `${v * 20}px` }], { duration: 700 });
    bar.setAttribute("width", v * 20);
    await ep16Late(ctx, sceneText(ctx, ctx.root, tbPct(v), 740 + v * 20, y + 26, { size: 26, tone }), 250);
  }
}

/** Episode 16, decision 1: the volume ticket. */
export const ep16Decision1 = ep16TicketScene({
  id: "ep16-d1", title: "Ticket 1: growth", badge: "TICKET 1", heading: "Premium is up, but the margin is thin",
  ask: `Policies up ${tbMoney(ep16V.extra_pif)}, premium up ${tbMoney(ep16V.extra_premium)}, result up only ${tbMoney(ep16V.extra_result)}, and the loss ratio rose. The new policies are young drivers. What is the cause?`,
  prompt: "Diagnose the ticket",
  draw: ep16T1Draw,
  options: [{ id: "healthy", label: "Healthy growth: premium and result both went up" },
    { id: "segment", label: "Growth bought in the weakest segment" },
    { id: "cheap", label: "The new policies were priced too low" }],
  answer: "segment",
  hints: { healthy: `Compare the result gained, ${tbMoney(ep16V.extra_result)}, with the premium taken on, ${tbMoney(ep16V.extra_premium)}. Is that a good return for the risk added?`,
    cheap: "Young drivers pay the same premium per policy as before. Look at where the new policies came from." },
  reveal: `The ${tbMoney(ep16V.extra_pif)} new young-driver policies each leave ${tbMoney(ep16V.result_per_policy)}: ${tbMoney(ep16V.extra_pif)} × ${tbMoney(ep16V.result_per_policy)} = ${tbMoney(ep16V.extra_result)}. On ${tbMoney(ep16V.extra_capital)} more capital that is ${tbPct(ep16V.roc_extra_pct)}, against ${tbPct(ep16V.roc_book_pct)} for the book.`,
  play: ep16T1Play,
  revealMore: [
    `Each young-driver policy brings ${tbMoney(ep16Young.premium)}, costs ${tbMoney(ep16Young.loss_cost)} in claims and ${tbMoney(ep16Hold.costs)} to run (30%): ${tbMoney(ep16Young.premium)} − ${tbMoney(ep16Young.loss_cost)} − ${tbMoney(ep16Hold.costs)} = ${tbMoney(ep16V.result_per_policy)}. For ${tbMoney(ep16V.extra_pif)} policies: ${tbMoney(ep16V.extra_result)}, only ${tbPct(ep16V.margin_pct)} of the ${tbMoney(ep16V.extra_premium)} of new premium.`,
    `Young drivers also need the most capital (episode 14): the book's capital rises by ${tbMoney(ep16V.extra_capital)}. ${tbMoney(ep16V.extra_result)} ÷ ${tbMoney(ep16V.extra_capital)} = ${tbPct(ep16V.roc_extra_pct)}, far below the ${tbPct(ep16V.roc_book_pct)} the book earned before. Premium growth is not the goal; return is.`,
  ],
});

/** Ticket 6: the symptom, as a hold-or-match table. */
function ep16T6Draw(ctx) {
  const head = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, head, "Hold the price", 790, 120, { anchor: "middle", size: 28, tone: "plan" });
  sceneText(ctx, head, "Match the 5% cut", 1170, 120, { anchor: "middle", size: 28, tone: "claims" });
  const rows = [["Price", tbMoney(ep16Hold.price), tbMoney(ep16Match.price)], ["Sales (hold = 100)", tbNum(ep16Hold.sales, 0), tbNum(ep16Match.sales, 1)],
    ["Margin per policy", tbMoney(ep16Hold.margin), tbMoney(ep16Match.margin)], ["Total margin", tbMoney(ep16Hold.total_margin), tbMoney(ep16Match.total_margin)],
    ["Rank on the comparison site", tbNum(ep16Rank.rank_after, 0), tbNum(ep16Rank.rank_match, 0)]].map(([label, a, b], i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    sceneText(ctx, g, label, 130, 180 + i * 52, { size: 28 });
    sceneText(ctx, g, a, 790, 180 + i * 52, { anchor: "middle", size: 30 });
    sceneText(ctx, g, b, 1170, 180 + i * 52, { anchor: "middle", size: 30, tone: i === 2 || i === 3 ? "claims" : undefined });
    return g;
  });
  return { show: [head, ...rows] };
}

/** Ticket 6: why matching loses. */
async function ep16T6Play(ctx) {
  const cost = ep16Eq(ctx, ctx.root, [[tbMoney(ep16Match.price), "premium"], "−", [tbMoney(ep16Young.loss_cost), "claims"], "−", [tbMoney(ep16Match.costs), "expense"], "=", [tbMoney(ep16Match.margin), "claims"]],
    { x: 450, y: 510, size: 44, prefix: "a" });
  const total = ep16Eq(ctx, ctx.root, [tbNum(ep16Match.sales, 1), "×", [tbMoney(ep16Match.margin), "claims"], "=", [tbMoney(ep16Match.total_margin), "claims"]], { x: 1190, y: 510, size: 44, prefix: "b" });
  await formulaBuild(ctx, cost.drawing, cost.ids, { each: 300 });
  await formulaBuild(ctx, total.drawing, total.ids, { each: 300 });
  await ep16Late(ctx, sceneText(ctx, ctx.root, "No amount of extra volume rescues a negative margin: there is no break-even.", 800, 610, { anchor: "middle", size: 28, tone: "plan" }));
}

/** Episode 16, decision 3: the matching ticket. */
export const ep16Decision3 = ep16TicketScene({
  id: "ep16-d3", title: "Ticket 6: matching a rival", badge: "TICKET 6", heading: "We matched a rival's cut and sales rose",
  ask: `A rival cut young-driver prices 5% and we matched. Sales are up ${tbNum(ep16Match.predicted_gain_pct, 1)}%, and we rank first, but the margin has gone. What is the cause?`,
  prompt: "Diagnose the ticket",
  draw: ep16T6Draw,
  options: [{ id: "works", label: "Matching worked: sales rose and we rank first" },
    { id: "loses", label: "We sold more of a policy that now loses money" },
    { id: "small", label: "The rival's cut was too small to matter" }],
  answer: "loses",
  hints: { works: "Look at the margin per policy after matching, then at what the extra sales add up to.",
    small: `The margin was only ${tbMoney(ep16Hold.margin)} on a price of ${tbMoney(ep16Hold.price)}. How much margin does a 5% cut give away?` },
  reveal: `Matching leaves ${tbMoney(ep16Match.margin)} a policy: ${tbMoney(ep16Match.price)} − ${tbMoney(ep16Young.loss_cost)} − ${tbMoney(ep16Match.costs)}. Sales rise, but each extra sale loses, so total margin falls from ${tbMoney(ep16Hold.total_margin)} to ${tbMoney(ep16Match.total_margin)}.`,
  play: ep16T6Play,
  revealMore: [
    `A 5% cut takes ${tbMoney(ep16Match.given_up)} off a price of ${tbMoney(ep16Hold.price)}, but the margin was only ${tbMoney(ep16Hold.margin)}. Costs also fall with the price (30% of ${tbMoney(ep16Match.price)} is ${tbMoney(ep16Match.costs)}), so the margin per policy becomes ${tbMoney(ep16Match.price)} − ${tbMoney(ep16Young.loss_cost)} − ${tbMoney(ep16Match.costs)} = ${tbMoney(ep16Match.margin)}.`,
    `With elasticity −3 sales rise ${tbNum(ep16Match.predicted_gain_pct, 1)}% to ${tbNum(ep16Match.sales, 1)}. ${tbNum(ep16Match.sales, 1)} × ${tbMoney(ep16Match.margin)} = ${tbMoney(ep16Match.total_margin)}, against ${tbMoney(ep16Hold.sales)} × ${tbMoney(ep16Hold.margin)} = ${tbMoney(ep16Hold.total_margin)} if we hold. Rank is not profit: work out break-even volume before you follow.`,
  ],
});
