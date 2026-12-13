/**
 * scenes_rule.js — Episode 9, scenes 3-4: a proposed decline rule (3% of quotes at a 110% loss
 * ratio) applied to the Tiny Book. Per 100 of their premium the declined risks lose 40; a 3%
 * slice slides out of the book's premium bar; formulas build the new loss ratio and result.
 * Then mix (each segment's loss ratio steps down), conversion, and the result if costs are fixed.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbNum, tbTile } from "../shared/tiny_book_draw.js";
import { formulaBuild } from "../../interfaces/formula/formula_draw.js";
import { ep09Eq } from "./ep09_world.js";

const ep09R = bibleFigures.ep09.rule;
const ep09C = bibleFigures.ep09.conversion;
const ep09Unit = 4;
const ep09S3State = { per100: [], book: null, slice: null, sliceLabel: null, eqs: [], bars: [] };

/** A labelled bar part for the "per 100" picture. */
function ep09Part(ctx, x, y, value, tone, label) {
  const g = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x, y, width: value * ep09Unit - 3, height: 56, rx: 8, style: `fill: var(--tone-${tone})` }, g);
  sceneText(ctx, g, label, x + (value * ep09Unit) / 2, y + 37, { anchor: "middle", size: 24 }).style.fill = "#14232B";
  return g;
}

/** Scene 3 picture: per-100 bars (left), the book's premium bar (right), formulas, result bars. */
function ep09S3Setup(ctx) {
  sceneText(ctx, ctx.root, "every 100 of their premium", 100, 110, { size: 24, cls: "scene-note" });
  ep09S3State.per100 = [
    ep09Part(ctx, 100, 130, 100, "premium", "premium 100"),
    ep09Part(ctx, 100, 200, ep09R.per_100_claims, "claims", `claims ${ep09R.per_100_claims}`),
    ep09Part(ctx, 100 + ep09R.per_100_claims * ep09Unit, 200, ep09R.per_100_costs, "expense", `${ep09R.per_100_costs}`),
  ];
  const loss = sceneText(ctx, ctx.root, `${tbNum(ep09R.per_100_result, 0)} on every 100`, 100 + 100 * ep09Unit + 20, 172, { size: 28, tone: "claims" });
  loss.style.opacity = "0";
  ep09S3State.per100.push(loss);
  const w = 560;
  const x0 = 900;
  ep09S3State.book = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, ep09S3State.book, `the book's premium ${tbMoney(ep09R.premium)}`, x0, 110, { size: 24, cls: "scene-note" });
  ctx.el("rect", { x: x0, y: 130, width: w * (1 - ep09R.share_pct / 100) - 2, height: 56, rx: 8, style: "fill: var(--tone-premium)" }, ep09S3State.book);
  ep09S3State.slice = ctx.el("rect", { x: x0 + w * (1 - ep09R.share_pct / 100), y: 130, width: (w * ep09R.share_pct) / 100, height: 56, rx: 4, style: "fill: var(--colour-ember)" });
  ep09S3State.sliceLabel = sceneText(ctx, ctx.root, `${ep09R.share_pct}%: ${tbMoney(ep09R.cut_pif)} policies, ${tbMoney(ep09R.cut_premium)}`, x0 + w, 306, { anchor: "end", size: 26 });
  ep09S3State.sliceLabel.style.opacity = "0";
  ep09S3State.slice.style.opacity = "0";
  const lines = [
    ["their claims", "=", tbMoney(ep09R.cut_premium), "×", "1.10", "=", [tbMoney(ep09R.cut_claims), "claims"]],
    ["loss ratio", "=", tbMoney(ep09R.left_claims), "÷", tbMoney(ep09R.left_premium), "=", [tbPct(ep09R.left_lr_pct), "profit"]],
    ["result", "=", tbMoney(ep09R.left_premium), "−", tbMoney(ep09R.left_costs), "−", tbMoney(ep09R.left_claims), "=", [tbMoney(ep09R.result_after), "profit"]],
  ];
  ep09S3State.bars = [[ep09R.result, "before", "expense"], [ep09R.result_after, "after", "profit"]].map(([v, label, tone], i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    const h = (v / ep09R.result_after) * 200;
    ctx.el("rect", { x: 1200 + i * 160, y: 620 - h, width: 110, height: h, rx: 8, style: `fill: var(--tone-${tone})` }, g);
    sceneText(ctx, g, tbMoney(v), 1255 + i * 160, 606 - h, { anchor: "middle", size: 26, tone });
    sceneText(ctx, g, label, 1255 + i * 160, 652, { anchor: "middle", size: 22 });
    return g;
  });
  ep09S3State.eqs = lines.map((pieces, i) => ep09Eq(ctx, ctx.root, pieces, { x: 100, y: 400 + i * 80, size: 38, prefix: `r${i}-` }));
}

/** Episode 9, scene 3. */
export const ep09Scene3 = {
  id: "ep09-s3",
  title: "A new decline rule",
  kind: "film",
  setup: ep09S3Setup,
  beats: [
    {
      caption: `A proposed rule would decline ${ep09R.share_pct}% of quotes. Their risks run at a ${ep09R.rule_lr_pct}% loss ratio: every 100 of premium pays 110 in claims and 30 in costs.`,
      run: async (ctx) => { for (const part of ep09S3State.per100) await sceneFadeIn(ctx, part, 350); },
    },
    {
      caption: `Apply it to the Tiny Book as if it had run all year: ${ep09R.share_pct}% of policies is ${tbMoney(ep09R.cut_pif)}; of premium, ${tbMoney(ep09R.cut_premium)}. Their claims come to ${tbMoney(ep09R.cut_claims)}.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep09S3State.book, 400);
        await sceneFadeIn(ctx, ep09S3State.slice, 300);
        await ctx.animate(ep09S3State.slice, [{ transform: "translateY(0px)" }, { transform: "translateY(70px)" }], { duration: 700, easing: "ease-in-out" });
        ep09S3State.slice.style.transform = "translateY(70px)";
        await sceneFadeIn(ctx, ep09S3State.sliceLabel, 300);
        await formulaBuild(ctx, ep09S3State.eqs[0].drawing, ep09S3State.eqs[0].ids, { each: 180 });
      },
      more: {
        title: "How the rule is applied",
        text: [
          `The sums take the rule as if it had applied all year: ${ep09R.share_pct}% of quotes declined means ${ep09R.share_pct}% of the book's policies and premium never written, taken equally from every segment. ${tbMoney(ep09R.pif)} × ${ep09R.share_pct}% = ${tbMoney(ep09R.cut_pif)} policies; ${tbMoney(ep09R.premium)} × ${ep09R.share_pct}% = ${tbMoney(ep09R.cut_premium)} of premium.`,
          `Those risks run at ${ep09R.rule_lr_pct}%, so their claims are ${tbMoney(ep09R.cut_premium)} × 1.10 = ${tbMoney(ep09R.cut_claims)}. Running costs stay at 30% of whatever premium remains.`,
        ],
      },
    },
    {
      caption: `What remains: premium ${tbMoney(ep09R.left_premium)}, claims ${tbMoney(ep09R.left_claims)}. The loss ratio moves from ${tbPct(ep09R.lr_pct)} to ${tbPct(ep09R.left_lr_pct)}, ${tbNum(-ep09R.lr_change_pts, 1)} points better.`,
      run: (ctx) => formulaBuild(ctx, ep09S3State.eqs[1].drawing, ep09S3State.eqs[1].ids, { each: 180 }),
      more: `Premium ${tbMoney(ep09R.premium)} − ${tbMoney(ep09R.cut_premium)} = ${tbMoney(ep09R.left_premium)}. Claims ${tbMoney(ep09R.claims)} − ${tbMoney(ep09R.cut_claims)} = ${tbMoney(ep09R.left_claims)}. Loss ratio ${tbMoney(ep09R.left_claims)} ÷ ${tbMoney(ep09R.left_premium)} = ${tbPct(ep09R.left_lr_pct)}, against ${tbPct(ep09R.lr_pct)} before.`,
    },
    {
      caption: `The result rises from ${tbMoney(ep09R.result)} to ${tbMoney(ep09R.result_after)}: the ${tbMoney(ep09R.result_gain)} those risks were losing. Volume fell ${tbNum(-ep09R.pif_change_pct, 1)}%; profit rose.`,
      run: async (ctx) => {
        await formulaBuild(ctx, ep09S3State.eqs[2].drawing, ep09S3State.eqs[2].ids, { each: 160 });
        for (const bar of ep09S3State.bars) await sceneFadeIn(ctx, bar, 400);
      },
      more: `Costs on the remaining premium: 30% × ${tbMoney(ep09R.left_premium)} = ${tbMoney(ep09R.left_costs)}. Result ${tbMoney(ep09R.left_premium)} − ${tbMoney(ep09R.left_costs)} − ${tbMoney(ep09R.left_claims)} = ${tbMoney(ep09R.result_after)}. Check: the declined business made ${tbMoney(ep09R.cut_premium)} − ${tbMoney(ep09R.cut_costs)} − ${tbMoney(ep09R.cut_claims)} = ${tbNum(ep09R.cut_result, 0)}, and ${tbMoney(ep09R.result)} + ${tbMoney(ep09R.result_gain)} = ${tbMoney(ep09R.result_after)}.`,
    },
  ],
};

const ep09S4State = { rows: [], conv: null, tiles: null };
const ep09LrX = (lr) => 560 + (lr - 50) * 26;

/** Scene 4 picture: a loss-ratio track per segment with a marker; conversion; two result tiles. */
function ep09S4Setup(ctx) {
  sceneText(ctx, ctx.root, "loss ratio", ep09LrX(50), 96, { size: 22, cls: "scene-note" });
  ep09S4State.rows = ep09R.rows.map((row, i) => {
    const y = 140 + i * 66;
    sceneText(ctx, ctx.root, row.name, 500, y + 9, { anchor: "end", size: 28, tone: row.key });
    ctx.el("line", { x1: ep09LrX(50), y1: y, x2: ep09LrX(70), y2: y, class: "tb-grid", style: "stroke-width: 3" });
    const dot = ctx.el("circle", { cx: 0, cy: y, r: 14, style: `fill: var(--tone-${row.key}); transform: translateX(${ep09LrX(row.lr_pct)}px)` });
    const text = sceneText(ctx, ctx.root, tbPct(row.lr_pct), 1440, y + 9, { anchor: "end", size: 28 });
    return { row, dot, text };
  });
  for (const v of [50, 60, 70]) sceneText(ctx, ctx.root, `${v}%`, ep09LrX(v), 420, { anchor: "middle", size: 22 });
  ep09S4State.conv = ep09Eq(ctx, ctx.root, ["conversion", "=", tbMoney(ep09C.sales_after), "÷", tbMoney(ep09C.quotes), "=", [tbPct(ep09C.after_pct), "plan"]], { x: 800, y: 490, size: 38, align: "centre", prefix: "c" });
  ep09S4State.tiles = ctx.el("g", { style: "opacity: 0" });
  tbTile(ctx, ep09S4State.tiles, { x: 260, y: 520, w: 520, h: 140, size: 46, label: "gain if costs fall with premium", value: `+${tbMoney(ep09R.result_gain)}`, tone: "profit" });
  tbTile(ctx, ep09S4State.tiles, { x: 820, y: 520, w: 520, h: 140, size: 46, label: "gain if costs stay fixed", value: `+${tbMoney(ep09R.gain_fixed_costs)}`, tone: "expense" });
}

/** Episode 9, scene 4. */
export const ep09Scene4 = {
  id: "ep09-s4",
  title: "Volume, mix and conversion",
  kind: "film",
  setup: ep09S4Setup,
  beats: [
    {
      caption: `Mix shifts inside every segment: the worst risks leave. Young drivers move from ${tbPct(ep09R.rows[0].lr_pct)} to ${tbPct(ep09R.rows[0].left_lr_pct)}; prestige cars from ${tbPct(ep09R.rows[3].lr_pct)} to ${tbPct(ep09R.rows[3].left_lr_pct)}.`,
      run: async (ctx) => {
        await Promise.all(ep09S4State.rows.map(async ({ row, dot, text }) => {
          const to = `translateX(${ep09LrX(row.left_lr_pct)}px)`;
          dot.style.transform = to;
          await ctx.animate(dot, [{ transform: `translateX(${ep09LrX(row.lr_pct)}px)` }, { transform: to }], { duration: 900, easing: "ease-in-out" });
          text.textContent = `${tbPct(row.lr_pct)} → ${tbPct(row.left_lr_pct)}`;
        }));
      },
      more: ep09R.rows.map((r) => `${r.name}: ${tbMoney(r.left_claims)} ÷ ${tbMoney(r.left_premium)} = ${tbPct(r.left_lr_pct)} (was ${tbPct(r.lr_pct)}).`).join("\n\n"),
    },
    {
      caption: `Conversion dips too: ${tbMoney(ep09C.sales_after)} sales from ${tbMoney(ep09C.quotes)} quotes is ${tbPct(ep09C.after_pct)}, not ${tbPct(ep09C.before_pct)}. That dip is the rule working, not a pricing problem.`,
      run: (ctx) => formulaBuild(ctx, ep09S4State.conv.drawing, ep09S4State.conv.ids, { each: 160 }),
      more: `The rule declines ${tbMoney(ep09C.declined)} of the ${tbMoney(ep09C.quotes)} quotes. If they would have bought like everyone else, ${ep09R.share_pct}% of the ${tbMoney(ep09C.sales_before)} sales are lost: ${tbMoney(ep09C.lost_sales)}, leaving ${tbMoney(ep09C.sales_after)}. Measured on the quotes we actually priced, ${tbMoney(ep09C.sales_after)} ÷ ${tbMoney(ep09C.accepted_quotes)} = ${tbPct(ep09C.on_accepted_pct)}: nothing changed for them. Explain a rule change in the MI before someone tries to fix the price.`,
    },
    {
      caption: `The gain depends on costs. If they fall with premium, ${tbMoney(ep09R.result_gain)}; if every cost stays, only ${tbMoney(ep09R.gain_fixed_costs)}. State the basis beside the number.`,
      run: (ctx) => sceneFadeIn(ctx, ep09S4State.tiles, 500),
      more: `With costs fixed at ${tbMoney(ep09R.costs)}: ${tbMoney(ep09R.left_premium)} − ${tbMoney(ep09R.costs)} − ${tbMoney(ep09R.left_claims)} = ${tbMoney(ep09R.result_fixed_costs)}, a gain of ${tbMoney(ep09R.gain_fixed_costs)}. The truth usually lies between: commission falls with premium, staff and systems do not. The loss-ratio gain of ${tbNum(-ep09R.lr_change_pts, 1)} points holds either way.`,
    },
  ],
};
