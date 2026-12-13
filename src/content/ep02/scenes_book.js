/**
 * scenes_book.js — Episode 2, scenes 4-5: per-policy economics and the segments (the book's
 * combined ratio as a premium-weighted average: mix in one line), then gross versus net of a
 * simple reinsurance cover.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbNum, tbTile, tbArrow } from "../shared/tiny_book_draw.js";
import { formulaBuild } from "../../interfaces/formula/formula_draw.js";
import { ep02Ledger, ep02MoneyBar, ep02Formula } from "./ep02_world.js";

const ep02Pp = bibleFigures.ep02.per_policy;
const ep02Mix = bibleFigures.ep02.mix;
const ep02Book = bibleFigures.tiny_book.book;
const ep02CrList = ep02Mix.rows.map((r) => tbPct(r.combined_ratio_pct));

const ep02UnitState = { tiles: null, cost: null, ratio: null, chart: null, shares: null };
const ep02ChartY = (v) => 600 - (v - 70) * 12;

/** Scene 4 picture: three tiles and two formulas, then a variable-width chart of segments. */
function ep02UnitSetup(ctx) {
  ep02Ledger(ctx);
  ep02UnitState.tiles = ctx.el("g", { style: "opacity: 0" });
  [["Average premium", tbNum(ep02Pp.avg_premium, 2), `${tbMoney(ep02Book.gwp)} ÷ ${tbMoney(ep02Pp.policies)}`, "premium"],
    ["Claim frequency", tbNum(ep02Book.frequency, 4), `${tbMoney(ep02Pp.claim_count)} claims ÷ ${tbMoney(ep02Pp.policies)}`, undefined],
    ["Average claim", tbMoney(ep02Pp.avg_claim), `${tbMoney(ep02Book.claims)} ÷ ${tbMoney(ep02Pp.claim_count)}`, "claims"]]
    .forEach(([label, value, how, tone], i) => {
      tbTile(ctx, ep02UnitState.tiles, { x: 120 + i * 490, y: 80, w: 380, h: 140, label, value, tone, size: 50 });
      sceneText(ctx, ep02UnitState.tiles, how, 310 + i * 490, 262, { anchor: "middle", size: 24, cls: "scene-note" });
    });
  ep02UnitState.cost = ep02Formula(ctx, ctx.root, [["loss cost"], ["="], [tbMoney(ep02Book.claims), "claims"], ["÷"], [tbMoney(ep02Pp.policies)], ["="], [tbNum(ep02Pp.loss_cost, 2), "claims"]], { x: 800, y: 400, size: 44 });
  ep02UnitState.ratio = ep02Formula(ctx, ctx.root, [["loss ratio"], ["="], [tbNum(ep02Pp.loss_cost, 2), "claims"], ["÷"], [tbNum(ep02Pp.avg_premium, 2), "premium"], ["="], [tbPct(ep02Pp.loss_ratio_pct), "claims"]], { x: 800, y: 520, size: 44 });
  ep02UnitState.chart = ctx.el("g", { style: "opacity: 0" });
  ep02UnitState.shares = ctx.el("g", { style: "opacity: 0" });
  const chart = ep02UnitState.chart;
  ctx.el("line", { class: "tb-axis", x1: 160, y1: 600, x2: 1440, y2: 600 }, chart);
  ctx.el("line", { x1: 160, y1: ep02ChartY(100), x2: 1440, y2: ep02ChartY(100), style: "stroke: var(--tone-plan); stroke-width: 2; stroke-dasharray: 10 8; opacity: 0.7" }, chart);
  sceneText(ctx, chart, "100%", 1452, ep02ChartY(100) + 8, { size: 22, tone: "plan" });
  sceneText(ctx, chart, "combined ratio; axis starts at 70%; width = share of premium", 160, 128, { size: 22, cls: "scene-note" });
  let x = 160;
  for (const r of ep02Mix.rows) {
    const w = (r.share_pct / 100) * 1280;
    const top = ep02ChartY(r.combined_ratio_pct);
    ctx.el("rect", { x: x + 2, y: top, width: w - 4, height: 600 - top, rx: 6, style: `fill: var(--tone-${r.key}); opacity: 0.85` }, chart);
    sceneText(ctx, chart, tbPct(r.combined_ratio_pct), x + w / 2, top - 12, { anchor: "middle", size: 26, tone: r.key });
    sceneText(ctx, chart, r.name, x + w / 2, 632, { anchor: "middle", size: 22 });
    sceneText(ctx, ep02UnitState.shares, `${tbPct(r.share_pct)}`, x + w / 2, 580, { anchor: "middle", size: 24 }).style.fill = "#10241C";
    x += w;
  }
  const book = ctx.el("g", {}, ep02UnitState.shares);
  ctx.el("line", { x1: 160, y1: ep02ChartY(ep02Mix.weighted_combined_pct), x2: 1440, y2: ep02ChartY(ep02Mix.weighted_combined_pct), style: "stroke: var(--tone-plan); stroke-width: 5" }, book);
  sceneText(ctx, book, `book ${tbPct(ep02Mix.weighted_combined_pct)}`, 1452, ep02ChartY(ep02Mix.weighted_combined_pct) + 8, { size: 24, tone: "plan" });
}

/** Episode 2, scene 4. */
export const ep02Scene4 = {
  id: "ep02-s4",
  title: "Per policy, per segment",
  kind: "film",
  setup: ep02UnitSetup,
  beats: [
    {
      caption: `Per policy: ${tbMoney(ep02Pp.policies)} policies paid ${tbNum(ep02Pp.avg_premium, 2)} on average, and the year's ${tbMoney(ep02Pp.claim_count)} claims cost ${tbMoney(ep02Pp.avg_claim)} each on average.`,
      run: (ctx) => sceneFadeIn(ctx, ep02UnitState.tiles, 600),
    },
    {
      caption: `Loss cost per policy is ${tbMoney(ep02Book.claims)} ÷ ${tbMoney(ep02Pp.policies)} = ${tbNum(ep02Pp.loss_cost, 2)}. Against the average premium it gives the same loss ratio, ${tbPct(ep02Pp.loss_ratio_pct)}.`,
      run: async (ctx) => {
        await formulaBuild(ctx, ep02UnitState.cost.drawing, ep02UnitState.cost.ids, { each: 260 });
        await formulaBuild(ctx, ep02UnitState.ratio.drawing, ep02UnitState.ratio.ids, { each: 260 });
      },
      more: `The same P&L read per policy. Loss cost per policy = claims ÷ policies = ${tbMoney(ep02Book.claims)} ÷ ${tbMoney(ep02Pp.policies)} = ${tbNum(ep02Pp.loss_cost, 2)}. Loss ratio = loss cost ÷ average premium = ${tbNum(ep02Pp.loss_cost, 2)} ÷ ${tbNum(ep02Pp.avg_premium, 2)} = ${tbPct(ep02Pp.loss_ratio_pct)}. Per-policy figures let you compare a book with last year's even when it has grown or shrunk.`,
    },
    {
      caption: `Each segment has its own combined ratio: ${ep02CrList.slice(0, 3).join(", ")} and ${ep02CrList[3]}. The book's ${tbPct(ep02Mix.weighted_combined_pct)} sits between them.`,
      run: async (ctx) => {
        await Promise.all([sceneFadeOut(ctx, ep02UnitState.tiles, 300), sceneFadeOut(ctx, ep02UnitState.cost.drawing.group, 300), sceneFadeOut(ctx, ep02UnitState.ratio.drawing.group, 300)]);
        await sceneFadeIn(ctx, ep02UnitState.chart, 700);
      },
    },
    {
      caption: "Mix: the book is a weighted average of its segments, weighted by premium. When segment shares move, the book's ratio moves even if no segment changes.",
      run: (ctx) => sceneFadeIn(ctx, ep02UnitState.shares, 600),
      more: { text: [
        "Each bar is as wide as the segment's share of premium. The book's combined ratio is each segment's ratio times its share, added up:",
        ep02Mix.rows.map((r) => `${tbPct(r.share_pct)} × ${tbPct(r.combined_ratio_pct)}`).join(" + ") + ` = ${tbPct(ep02Mix.weighted_combined_pct)}.`,
        "So if a wide, low bar became narrower and a high bar wider, the book would rise with no segment changing at all. Mix is the share of each segment in the book; a later episode takes it apart in full.",
      ] },
    },
  ],
};

const ep02Gn = bibleFigures.ep02.gross_net;
const ep02GnScale = 1200 / ep02Gn.gross_premium;
const ep02GnState = { gross: [], chips: null, net: [] };

/** A premium bar and its three parts beneath, all hidden; returns the groups in order. */
function ep02GnRow(ctx, y, name, premium, claims, result) {
  const label = sceneText(ctx, ctx.root, name, 60, y + 50, { size: 30 });
  label.style.opacity = "0";
  const bars = [label, ep02MoneyBar(ctx, ctx.root, { x: 200, y, amount: premium, scale: ep02GnScale, h: 60, tone: "premium", label: `premium ${tbMoney(premium)}` }).group];
  let x = 200;
  for (const [amount, tone, text] of [[claims, "claims", `claims ${tbMoney(claims)}`], [ep02Gn.costs, "expense", `costs ${tbMoney(ep02Gn.costs)}`], [result, "profit", ""]]) {
    const bar = ep02MoneyBar(ctx, ctx.root, { x, y: y + 76, amount, scale: ep02GnScale, h: 60, tone, label: text });
    if (!text) sceneText(ctx, bar.group, `result ${tbMoney(amount)}`, x + bar.width - 4, y + 168, { anchor: "end", size: 26, tone: "profit" });
    bars.push(bar.group);
    x += bar.width;
  }
  return bars;
}

/** Scene 5 picture: the gross row, two reinsurance chips, the net row. */
function ep02GnSetup(ctx) {
  ep02Ledger(ctx);
  ep02GnState.gross = ep02GnRow(ctx, 90, "Gross", ep02Gn.gross_premium, ep02Gn.gross_claims, ep02Gn.gross_result);
  ep02GnState.chips = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, ep02GnState.chips, `${tbMoney(ep02Gn.reinsurance_premium)} premium paid to the reinsurer`, 520, 330, { anchor: "middle", size: 26, tone: "premium" });
  sceneText(ctx, ep02GnState.chips, `${tbMoney(ep02Gn.reinsurer_pays)} of large claims paid by the reinsurer`, 1130, 330, { anchor: "middle", size: 26, tone: "claims" });
  tbArrow(ctx, ep02GnState.chips, 520, 344, 520, 400, "premium");
  tbArrow(ctx, ep02GnState.chips, 1130, 344, 1130, 400, "claims");
  ep02GnState.net = ep02GnRow(ctx, 420, "Net", ep02Gn.net_premium, ep02Gn.net_claims, ep02Gn.net_result);
}

/** Episode 2, scene 5. */
export const ep02Scene5 = {
  id: "ep02-s5",
  title: "Gross and net",
  kind: "film",
  setup: ep02GnSetup,
  beats: [
    {
      caption: `Gross means before reinsurance: the book's own premium and claims. Gross, the Tiny Book's underwriting result is ${tbMoney(ep02Gn.gross_result)}.`,
      run: async (ctx) => { for (const g of ep02GnState.gross) await sceneFadeIn(ctx, g, 300); },
    },
    {
      caption: `Reinsurance insures the insurer against big claims. The book pays a reinsurer ${tbMoney(ep02Gn.reinsurance_premium)} of premium; this year the reinsurer pays ${tbMoney(ep02Gn.reinsurer_pays)} of large claims.`,
      run: (ctx) => sceneFadeIn(ctx, ep02GnState.chips, 600),
      more: "Reinsurance is insurance bought by the insurer. The book gives up some premium every year; in return the reinsurer pays part of the claims it covers, usually the biggest ones. In a quiet year the book pays more than it gets back; in a year with a very large claim it can get back far more. A later episode looks at the covers in detail.",
    },
    {
      caption: `Net means after reinsurance: premium ${tbMoney(ep02Gn.net_premium)}, claims ${tbMoney(ep02Gn.net_claims)}, result ${tbMoney(ep02Gn.net_result)}. The cover cost ${tbMoney(ep02Gn.reinsurance_cost)} this year: the price of a steadier result.`,
      run: async (ctx) => { for (const g of ep02GnState.net) await sceneFadeIn(ctx, g, 300); },
      more: { text: [
        `Net premium = ${tbMoney(ep02Gn.gross_premium)} − ${tbMoney(ep02Gn.reinsurance_premium)} = ${tbMoney(ep02Gn.net_premium)}. Net claims = ${tbMoney(ep02Gn.gross_claims)} − ${tbMoney(ep02Gn.reinsurer_pays)} = ${tbMoney(ep02Gn.net_claims)}. Costs stay at ${tbMoney(ep02Gn.costs)}.`,
        `Net result = ${tbMoney(ep02Gn.net_premium)} − ${tbMoney(ep02Gn.net_claims)} − ${tbMoney(ep02Gn.costs)} = ${tbMoney(ep02Gn.net_result)}, which is ${tbMoney(ep02Gn.reinsurance_premium)} − ${tbMoney(ep02Gn.reinsurer_pays)} = ${tbMoney(ep02Gn.reinsurance_cost)} below the gross result. The net loss ratio is ${tbMoney(ep02Gn.net_claims)} ÷ ${tbMoney(ep02Gn.net_premium)} = ${tbPct(ep02Gn.net_lr_pct)}: never put gross and net ratios side by side unlabelled.`,
      ] },
    },
  ],
};
