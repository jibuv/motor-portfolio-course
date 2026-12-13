/**
 * scenes_margin.js — Episode 8, scenes 3-4: what matching costs one young-driver policy (the
 * price bar shrinks, claims do not, the margin vanishes), and the live ranking: a slider for
 * our own cut moves our card up the comparison site while the margin per policy drains away.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbNum } from "../shared/tiny_book_draw.js";
import { formulaBuild } from "../../interfaces/formula/formula_draw.js";
import { ep08Board, ep08Eq, ep08Split } from "./ep08_world.js";

const ep08M = bibleFigures.ep08.matching;
const ep08Steps = bibleFigures.ep08.steps;
const ep08RankRows = bibleFigures.ep08.ranking.rows;
const ep08Scale = 0.8;
const ep08BarX = 320;
const ep08S3State = { price: null, priceLabel: null, parts: [], matched: [], eqs: [] };

/** Scene 3 picture: the price bar, its split, and four formula lines (all hidden). */
function ep08S3Setup(ctx) {
  sceneText(ctx, ctx.root, "One young-driver policy", 800, 90, { anchor: "middle", size: 30, tone: "young" });
  sceneText(ctx, ctx.root, "price", ep08BarX - 24, 182, { anchor: "end", size: 26, tone: "premium" });
  ep08S3State.price = ctx.el("rect", { x: ep08BarX, y: 140, width: ep08M.premium * ep08Scale, height: 64, rx: 8, style: "fill: var(--tone-premium)" });
  ep08S3State.priceLabel = sceneText(ctx, ctx.root, tbMoney(ep08M.premium), ep08BarX + 20, 182, { size: 28 });
  ep08S3State.priceLabel.style.fill = "#14232B";
  sceneText(ctx, ctx.root, "pays for", ep08BarX - 24, 262, { anchor: "end", size: 26 });
  ep08S3State.parts = ep08Split(ctx, ctx.root, { x: ep08BarX, y: 220, scale: ep08Scale, parts: [
    { value: ep08M.loss_cost, tone: "claims", label: `loss cost ${tbMoney(ep08M.loss_cost)}` },
    { value: ep08M.costs, tone: "expense", label: `costs ${tbMoney(ep08M.costs)}` },
    { value: ep08M.margin, tone: "profit", label: "" }] });
  const marginLabel = sceneText(ctx, ep08S3State.parts[2], tbMoney(ep08M.margin), ep08BarX + (ep08M.premium - ep08M.margin / 2) * ep08Scale, 320, { anchor: "middle", size: 26, tone: "profit" });
  marginLabel.style.opacity = "1";
  const mt0 = ep08M.match;
  const newCosts = ep08Split(ctx, ctx.root, { x: ep08BarX + ep08M.loss_cost * ep08Scale, y: 220, scale: ep08Scale, parts: [
    { value: mt0.costs, tone: "expense", label: `costs ${tbMoney(mt0.costs)}` }] })[0];
  const cutStrip = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: ep08BarX + mt0.price * ep08Scale, y: 140, width: (ep08M.premium - mt0.price) * ep08Scale, height: 64, rx: 8,
    style: "fill: none; stroke: var(--tone-premium); stroke-width: 3; stroke-dasharray: 8 6" }, cutStrip);
  sceneText(ctx, cutStrip, `cut ${tbMoney(ep08M.premium - mt0.price)}`, ep08BarX + ep08M.premium * ep08Scale + 16, 182, { size: 26, tone: "premium" });
  sceneText(ctx, cutStrip, `short by ${tbMoney(-mt0.margin)}`, ep08BarX + (ep08M.loss_cost + mt0.costs) * ep08Scale + 16, 262, { size: 26, tone: "claims" });
  ep08S3State.matched = [newCosts, cutStrip];
  const mt = ep08M.match;
  const lines = [
    ["now", "=", tbMoney(ep08M.premium), "−", tbMoney(ep08M.loss_cost), "−", tbMoney(ep08M.costs), "=", [tbMoney(ep08M.margin), "profit"]],
    ["matched", "=", tbMoney(mt.price), "−", tbMoney(ep08M.loss_cost), "−", tbMoney(mt.costs), "=", [tbNum(mt.margin, 0), "claims"]],
    ["given up", "=", "5%", "×", tbMoney(ep08M.premium), "×", "0.70", "=", [tbMoney(mt.given_up), "claims"]],
    ["loss ratio", "=", tbMoney(ep08M.loss_cost), "÷", tbMoney(mt.price), "=", [tbPct(mt.loss_ratio_pct), "claims"]],
  ];
  ep08S3State.eqs = lines.map((pieces, i) => ep08Eq(ctx, ctx.root, pieces, { x: ep08BarX, y: 420 + i * 72, size: 40, align: "left", prefix: `m${i}-` }));
}

/** Episode 8, scene 3. */
export const ep08Scene3 = {
  id: "ep08-s3",
  title: "What matching costs",
  kind: "film",
  setup: ep08S3Setup,
  beats: [
    {
      caption: `One young-driver policy: a price of ${tbMoney(ep08M.premium)} pays a loss cost of ${tbMoney(ep08M.loss_cost)} and running costs of ${tbMoney(ep08M.costs)} (30%), leaving a margin of ${tbMoney(ep08M.margin)}.`,
      run: async (ctx) => {
        for (const part of ep08S3State.parts) await sceneFadeIn(ctx, part, 350);
        await formulaBuild(ctx, ep08S3State.eqs[0].drawing, ep08S3State.eqs[0].ids, { each: 160 });
      },
    },
    {
      caption: `Match the rival: price ${tbMoney(ep08M.match.price)}. Claims do not fall with the price, and costs shrink only to ${tbMoney(ep08M.match.costs)}. The margin becomes ${tbNum(ep08M.match.margin, 0)}.`,
      run: async (ctx) => {
        const to = ep08M.match.price * ep08Scale;
        await ctx.animate(ep08S3State.price, [{ width: `${ep08M.premium * ep08Scale}px` }, { width: `${to}px` }], { duration: 900, easing: "ease-in-out" });
        ep08S3State.price.setAttribute("width", to);
        ep08S3State.priceLabel.textContent = tbMoney(ep08M.match.price);
        await Promise.all([sceneFadeOut(ctx, ep08S3State.parts[1], 300), sceneFadeOut(ctx, ep08S3State.parts[2], 300)]);
        for (const node of ep08S3State.matched) await sceneFadeIn(ctx, node, 350);
        await formulaBuild(ctx, ep08S3State.eqs[1].drawing, ep08S3State.eqs[1].ids, { each: 160 });
      },
      more: `Running costs are 30% of premium, so they fall a little with the price: 30% of ${tbMoney(ep08M.match.price)} is ${tbMoney(ep08M.match.costs)}. The loss cost of ${tbMoney(ep08M.loss_cost)} is what young drivers' claims cost; a lower price does not make them crash less. ${tbMoney(ep08M.match.price)} − ${tbMoney(ep08M.loss_cost)} − ${tbMoney(ep08M.match.costs)} = ${tbNum(ep08M.match.margin, 0)}: each matched policy loses money.`,
    },
    {
      caption: `Matching gives up ${tbMoney(ep08M.match.given_up)} a policy: the 5% cut, less the 30% that costs would have taken. That is more than the whole margin of ${tbMoney(ep08M.margin)}.`,
      run: (ctx) => formulaBuild(ctx, ep08S3State.eqs[2].drawing, ep08S3State.eqs[2].ids, { each: 160 }),
      more: `5% of ${tbMoney(ep08M.premium)} is ${tbMoney(ep08M.premium * 0.05)}. Costs take 30% of every unit of price, so only ${ep08M.keep_share_pct}% of the cut comes out of the margin: ${tbMoney(ep08M.premium * 0.05)} × 0.70 = ${tbMoney(ep08M.match.given_up)}. Check: ${tbMoney(ep08M.margin)} − (${tbNum(ep08M.match.margin, 0)}) = ${tbMoney(ep08M.match.given_up)}. The margin was only ${tbNum(ep08M.margin_pct, 2)}% of the price, so any cut above ${tbNum((ep08M.margin / (ep08M.premium * 0.7)) * 100, 1)}% wipes it out.`,
    },
    {
      caption: `At ${tbMoney(ep08M.match.price)} the loss ratio would be ${tbPct(ep08M.match.loss_ratio_pct)}, a combined ratio of ${tbNum(ep08M.match.combined_ratio_pct, 1)}. Is the rival mispricing, or does it expect cheaper claims?`,
      run: (ctx) => formulaBuild(ctx, ep08S3State.eqs[3].drawing, ep08S3State.eqs[3].ids, { each: 180 }),
      more: `${tbMoney(ep08M.loss_cost)} ÷ ${tbMoney(ep08M.match.price)} = ${tbPct(ep08M.match.loss_ratio_pct)}; add the 30 of costs and the combined ratio is ${tbNum(ep08M.match.combined_ratio_pct, 1)}, above 100. If the rival's young drivers cost what ours do, it is now losing money on them: a rival may simply be wrong, or buying growth. If it has better data and lower claims, we need to learn why, not copy its price.`,
    },
  ],
};

const ep08S4State = { board: null, rows: {}, bar: null };
const ep08S4Max = 600;

/** Show one step of our cut: card positions, readouts and the total-margin bar. */
function ep08S4Show(ctx, step, slow) {
  const s = ep08Steps[step];
  const rows = ep08S4State.rows;
  rows.price.textContent = tbMoney(s.price);
  rows.rank.textContent = `${s.rank}`;
  rows.margin.textContent = tbNum(s.margin, 0);
  rows.margin.style.fill = s.margin < 0 ? "var(--tone-claims)" : "var(--tone-profit)";
  rows.sales.textContent = tbNum(s.sales, 1);
  rows.total.textContent = tbNum(s.total_margin, 0);
  rows.total.style.fill = s.total_margin < 0 ? "var(--tone-claims)" : "var(--tone-profit)";
  rows.cut.textContent = s.cut_pct === 0 ? "0%" : `−${tbNum(s.cut_pct, 1)}%`;
  const width = Math.max(4, (Math.abs(s.total_margin) / ep08Steps[0].total_margin) * ep08S4Max);
  ep08S4State.bar.setAttribute("width", width);
  ep08S4State.bar.style.fill = s.total_margin < 0 ? "var(--tone-claims)" : "var(--tone-profit)";
  return ep08S4State.board.place({ us: s.price }, slow);
}

/** Scene 4 picture: the board after the rival's cut, five readouts and a margin bar. */
function ep08S4Setup(ctx) {
  ep08S4State.board = ep08Board(ctx, ctx.root, { x: 150, y: 120, w: 560, h: 70, gap: 14,
    rows: ep08RankRows.map((r) => ({ key: r.key, name: r.name, price: r.after })) });
  const labels = [["cut", "our cut"], ["price", "our price"], ["rank", "our rank"], ["margin", "margin per policy"], ["sales", "sales per 100 held"], ["total", "total margin"]];
  labels.forEach(([key, label], i) => {
    sceneText(ctx, ctx.root, label, 860, 150 + i * 54, { size: 28 });
    ep08S4State.rows[key] = sceneText(ctx, ctx.root, "", 1500, 150 + i * 54, { anchor: "end", size: 34, tone: key === "total" ? "profit" : undefined });
  });
  ep08S4State.bar = ctx.el("rect", { x: 860, y: 450, width: ep08S4Max, height: 30, rx: 6, style: "fill: var(--tone-profit)" });
  ep08S4Show(ctx, 0, false);
}

/** Episode 8, scene 4. */
export const ep08Scene4 = {
  id: "ep08-s4",
  title: "The live ranking",
  kind: "film",
  setup: ep08S4Setup,
  beats: [
    {
      caption: "Try it: drag our own cut from 0% to 5% and back. Watch the rank climb while the margin per policy drains away.",
      run: async (ctx) => {
        const group = ctx.el("g", {});
        await ctx.ask({ type: "slider", root: group, prompt: "Our own price cut", x1: 900, x2: 1460, y: 590, min: 0, max: 5, step: 0.5, value: 0,
          stops: [{ value: 0, label: "hold" }, { value: 2.5, label: "half" }, { value: 5, label: "match" }],
          format: (v) => (v === 0 ? "0%" : `−${tbNum(v, 1)}%`),
          onChange: (v) => { ep08S4Show(ctx, Math.round(v * 2), false); },
          until: (v, visited) => visited.has(0) && visited.has(5), answer: 5 });
        group.remove();
      },
      more: `Each half point of cut moves our price down by ${tbMoney(ep08Steps[0].price - ep08Steps[1].price)}. Sales per 100 come from episode 4's elasticity of ${tbNum(ep08M.elasticity, 0)}: price factor to the power ${tbNum(ep08M.elasticity, 0)}. Total margin is sales times margin per policy. The rank is for this one sample customer; the sales figure is for all young drivers.`,
    },
    {
      caption: `At a 5% cut we rank first and sell ${tbNum(ep08M.match.sales, 1)} for every 100, but each policy loses ${tbMoney(-ep08M.match.margin)}. Rank is not profit.`,
      run: (ctx) => ep08S4Show(ctx, ep08Steps.length - 1, true),
    },
  ],
};
