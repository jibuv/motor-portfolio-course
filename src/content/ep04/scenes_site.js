/**
 * scenes_site.js — Episode 4, scene 4 and decision 2: the comparison-site page. Six prices
 * sorted cheapest first; two rivals cut 5% and our row slides down the page while the share of
 * clicks falls (simulated); the week's rank line. Decision: the smallest cut that wins first place.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbPct, tbTile, tbLineChart } from "../shared/tiny_book_draw.js";
import { ep04Say, ep04Bar, ep04Sum } from "./ep04_world.js";

const ep04Si = bibleFigures.ep04.site;
const ep04StState = { rows: {}, bars: [], panel: null, gap: null, line: null, note: null };
const ep04StY = (rank) => 100 + (rank - 1) * 78;
const ep04StMoves = ep04Si.before.map((b) => ({ ...b, after: ep04Si.after.find((a) => a.name === b.name) }));

/** Put a row group at a rank (instantly). */
const ep04StPlace = (g, rank) => { g.style.transform = `translate(120px, ${ep04StY(rank)}px)`; };

/** Scene 4 picture: six rows (hidden), the click-share bars (hidden), the gap line and the rank line. */
function ep04StSetup(ctx) {
  for (const m of ep04StMoves) {
    const mine = m.name === "You";
    const g = ctx.el("g", { style: "opacity: 0" });
    ep04StPlace(g, m.rank);
    ctx.el("rect", { x: 0, y: 0, width: 780, height: 64, rx: 12, class: "tb-panel", style: mine ? "stroke: var(--colour-amber); stroke-width: 4" : undefined }, g);
    const rank = ep04Say(ctx, g, String(m.rank), 40, 44, { size: 34, anchor: "middle", colour: mine ? "amber" : undefined });
    ep04Say(ctx, g, m.name, 90, 44, { size: 32, colour: mine ? "amber" : undefined });
    const price = ep04Say(ctx, g, tbMoney(m.price), 740, 44, { size: 32, anchor: "end", colour: mine ? "amber" : undefined });
    ep04StState.rows[m.name] = { g, rank, price, m };
  }
  const panel = ctx.el("g", { style: "opacity: 0" });
  ep04Say(ctx, panel, "share of clicks, by rank", 1250, 105, { size: 26, anchor: "middle" });
  ctx.el("line", { class: "tb-axis", x1: 1000, y1: 470, x2: 1500, y2: 470 }, panel);
  ep04StState.bars = ep04Si.click_share.map((v, i) => {
    const bar = ep04Bar(ctx, panel, { x: 1010 + i * 80, base: 470, w: 60, fill: "var(--tone-premium)", label: String(i + 1) });
    bar.set(v * 7, `${tbNum(v, 0)}%`);
    bar.value.style.fontSize = "26px";
    return bar;
  });
  ep04Say(ctx, panel, "simulated figures", 1250, 560, { size: 20, anchor: "middle", cls: "scene-note" });
  ep04StState.panel = panel;
  ep04StState.gap = ctx.el("g", { style: "opacity: 0" });
  ep04Say(ctx, ep04StState.gap, `gap to first: ${tbMoney(ep04Si.our_price)} − ${tbMoney(ep04Si.leader_price)} = ${tbMoney(ep04Si.gap_to_first)}, under 2%`, 510, 640, { size: 30, anchor: "middle", colour: "amber" });
  const days = ep04Si.days.map((d, i) => [i, d]);
  ep04StState.line = tbLineChart(ctx, ctx.root, { x: 1060, y: 150, w: 420, h: 320, xMin: 0, xMax: 6, yMin: 1, yMax: 6,
    xLabels: days, yLabels: [1, 2, 3, 4, 5, 6].map((r) => [7 - r, String(r)]),
    series: [{ points: ep04Si.rank_by_day.map((r, i) => [i, 7 - r]), tone: "plan" }] });
  ep04StState.line.group.style.opacity = "0";
  ep04StState.note = ep04Say(ctx, ctx.root, "your rank position, by day", 1270, 105, { size: 26, anchor: "middle" });
  ep04StState.note.style.opacity = "0";
}

/** Highlight one click-share bar in amber, the others in blue. */
function ep04StMark(rank) {
  ep04StState.bars.forEach((bar, i) => { bar.rect.style.fill = i + 1 === rank ? "var(--colour-amber)" : "var(--tone-premium)"; });
}

/** Slide the rows to their places after the rivals' cut. */
async function ep04StCut(ctx) {
  const jobs = ep04StMoves.map(async (m) => {
    const row = ep04StState.rows[m.name];
    const cut = ep04Si.cutters.includes(m.name);
    if (cut) { row.price.textContent = tbMoney(m.after.price); row.price.style.fill = "var(--colour-ember)"; }
    row.rank.textContent = String(m.after.rank);
    await ctx.animate(row.g, [{ transform: `translate(120px, ${ep04StY(m.rank)}px)` }, { transform: `translate(120px, ${ep04StY(m.after.rank)}px)` }], { duration: 1100, easing: "ease-in-out" });
    ep04StPlace(row.g, m.after.rank);
  });
  await Promise.all(jobs);
  ep04StMark(ep04Si.rank_after);
}

/** Episode 4, scene 4. */
export const ep04Scene4 = {
  id: "ep04-s4",
  title: "The comparison page",
  kind: "film",
  setup: ep04StSetup,
  beats: [
    {
      caption: "A price-comparison site, or aggregator, lists many insurers' prices for one customer, cheapest first. Here is one young driver's page.",
      run: async (ctx) => { for (const m of ep04StMoves) await sceneFadeIn(ctx, ep04StState.rows[m.name].g, 260); },
      more: "Customers type their details once and the site asks many insurers for a quote, then lists the answers, usually cheapest first, with a link to buy. A price-comparison site and an aggregator are the same thing. Because the customer sees every price at once, a small price difference can mean a different place on the page.",
    },
    {
      caption: `Your price is ${tbMoney(ep04Si.our_price)}, second on the list: your rank position is ${ep04Si.rank_before}. Clicks fall away fast down the page; second place gets ${tbMoney(ep04Si.share_before)}% of them.`,
      run: async (ctx) => { ep04StMark(ep04Si.rank_before); await sceneFadeIn(ctx, ep04StState.panel, 500); },
      more: `The bars are simulated for this course, not real data: ${ep04Si.click_share.map((v) => `${tbNum(v, 0)}%`).join(", ")} of clicks for ranks 1 to ${ep04Si.click_share.length}, adding to 100%. The shape is what matters: visibility drops quickly with every place lost, so a customer who never scrolls never sees a lower price.`,
    },
    {
      caption: `Two rivals cut their price ${tbNum(ep04Si.cut_pct, 0)}%, to ${tbMoney(ep04StMoves[3].after.price)} and ${tbMoney(ep04StMoves[4].after.price)}. Your price has not moved, but you drop from rank ${ep04Si.rank_before} to rank ${ep04Si.rank_after}.`,
      run: (ctx) => ep04StCut(ctx),
    },
    {
      caption: `Clicks follow rank: your share falls from ${tbNum(ep04Si.share_before, 0)}% to ${tbNum(ep04Si.share_after, 0)}%, with your own price unchanged. First place is only ${tbMoney(ep04Si.gap_to_first)} away, under 2%.`,
      run: (ctx) => sceneFadeIn(ctx, ep04StState.gap, 500),
      more: `Rivals' cuts: ${tbMoney(ep04StMoves[3].price)} × 0.95 = ${tbMoney(ep04StMoves[3].after.price)} and ${tbMoney(ep04StMoves[4].price)} × 0.95 = ${tbMoney(ep04StMoves[4].after.price)}, each rounded to a whole number. The gap to first: ${tbMoney(ep04Si.our_price)} − ${tbMoney(ep04Si.leader_price)} = ${tbMoney(ep04Si.gap_to_first)}, which is ${tbMoney(ep04Si.gap_to_first)} ÷ ${tbMoney(ep04Si.our_price)} = ${tbPct(ep04Si.gap_to_first / ep04Si.our_price * 100)} of your price.`,
    },
    {
      caption: `Across the week your rank slips: ${ep04Si.rank_by_day.join(", ")}. Rank position moves before sales do, so it is worth watching every day.`,
      run: async (ctx) => {
        await Promise.all([sceneFadeOut(ctx, ep04StState.panel, 400), sceneFadeOut(ctx, ep04StState.gap, 400)]);
        ep04StState.note.style.opacity = "1";
        ep04StState.line.group.style.opacity = "1";
        await ep04StState.line.draw(0, 1400);
      },
    },
  ],
};

const ep04D2State = { group: null, sum: null };
const ep04D2Mid = Math.round((ep04Si.our_price + ep04Si.leader_price) / 2);
const ep04D2Big = (ep04Si.our_price * (100 - ep04Si.cut_pct)) / 100;
const ep04D2Options = [
  { id: "high", label: `${tbMoney(ep04D2Mid)}`, x: 200, y: 440, width: 1200, height: 66 },
  { id: "first", label: `${tbMoney(ep04Si.first_price)}`, x: 200, y: 520, width: 1200, height: 66 },
  { id: "big", label: `${tbMoney(ep04D2Big)}`, x: 200, y: 600, width: 1200, height: 66 },
];
const ep04D2Hints = {
  high: `${tbMoney(ep04D2Mid)} is still above Rival C's ${tbMoney(ep04Si.leader_price)}. To be first you must be below the leader.`,
  big: `${tbMoney(ep04D2Big)} does win first place, but it is a cut of ${tbMoney(ep04Si.our_price - ep04D2Big)}. Look for the smallest cut that does the job.`,
};

/** Decision 2 picture: three tiles; the margin sum is hidden. */
function ep04D2Setup(ctx) {
  const tiles = [["Your price", tbMoney(ep04Si.our_price), "premium", 140], ["Rival C, first", tbMoney(ep04Si.leader_price), "premium", 600], ["Your rank", String(ep04Si.rank_after), "claims", 1060]];
  for (const [label, value, tone, x] of tiles) tbTile(ctx, ctx.root, { x, y: 110, w: 400, h: 140, label, value, tone, size: 54 });
  ep04D2State.sum = ep04Sum(ctx, "ep04d2", ["margin", "=", tbMoney(ep04Si.first_price), "−", tbMoney(ep04Si.costs_first), "−", tbMoney(ep04Si.loss_cost), "=", tbMoney(ep04Si.margin_first)], { x: 800, y: 340, size: 44 });
  ep04D2State.group = ctx.el("g", {});
}

/** Episode 4, decision 2. */
export const ep04Decision2 = {
  id: "ep04-d2",
  title: "Back to first place",
  kind: "decision",
  setup: ep04D2Setup,
  beats: [
    {
      caption: `Rival C leads at ${tbMoney(ep04Si.leader_price)} and you are at rank ${ep04Si.rank_after}. Which price is the smallest cut, in whole units, that puts you first?`,
      run: async (ctx) => {
        for (;;) {
          ep04D2State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep04D2State.group, prompt: "Smallest price that is first", options: ep04D2Options, answer: "first" });
          if (chosen === "first") return;
          ctx.hint(ep04D2Hints[chosen], 4500);
          await ctx.wait(4500);
        }
      },
    },
    {
      caption: `${tbMoney(ep04Si.first_price)} is a cut of ${tbMoney(ep04Si.first_cut)}, ${tbPct(ep04Si.first_cut_pct)}, and takes first place. But young drivers' margin falls from ${tbMoney(ep04Si.margin_now)} to ${tbMoney(ep04Si.margin_first)} per policy.`,
      run: async (ctx) => { ep04D2State.group.replaceChildren(); await ep04D2State.sum.build(ctx); },
      more: `Young drivers pay ${tbMoney(ep04Si.our_price)}, claims cost ${tbMoney(ep04Si.loss_cost)} per policy, and running costs take 30% of the price. Now: ${tbMoney(ep04Si.our_price)} − ${tbMoney(ep04Si.costs_now)} − ${tbMoney(ep04Si.loss_cost)} = ${tbMoney(ep04Si.margin_now)}. At ${tbMoney(ep04Si.first_price)}: costs are 30% × ${tbMoney(ep04Si.first_price)} = ${tbMoney(ep04Si.costs_first)}, so ${tbMoney(ep04Si.first_price)} − ${tbMoney(ep04Si.costs_first)} − ${tbMoney(ep04Si.loss_cost)} = ${tbMoney(ep04Si.margin_first)}. First place is bought with margin, so it is worth buying only if the extra sales pay for it.`,
    },
  ],
};
