/**
 * scenes_breakeven.js — Episode 8, scene 5 and decision 2: break-even volume drawn as areas
 * (width = sales, height = margin per policy, area = total margin): holding, the area a 2.5%
 * cut would need, the area the elasticity actually gives, and matching's sliver below zero.
 * Then the decision: follow, partly follow, or hold, with the totals revealed as bars.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, scenePill } from "../shared/scene_draw.js";
import { tbMoney, tbNum } from "../shared/tiny_book_draw.js";

const ep08B = bibleFigures.ep08.matching;
const ep08Cutter = bibleFigures.ep08.ranking.cutter_after;
const ep08AreaX = 200;
const ep08AreaBase = 520;
const ep08PerSale = 5;
const ep08PerUnit = 6;
const ep08S5State = { hold: null, ghost: null, half: null, match: null };

/** A rectangle of `sales` wide and `margin` tall from the origin, with its label. */
function ep08Area(ctx, sales, margin, style, label, labelAt) {
  const g = ctx.el("g", { style: "opacity: 0" });
  const w = sales * ep08PerSale;
  const h = Math.abs(margin) * ep08PerUnit;
  const rect = ctx.el("rect", { x: ep08AreaX, y: margin >= 0 ? ep08AreaBase - h : ep08AreaBase, width: w, height: Math.max(4, h), style }, g);
  const text = sceneText(ctx, g, label, labelAt[0], labelAt[1], { anchor: "middle", size: 28 });
  return { g, rect, text, w };
}

/** Scene 5 picture: axes and four hidden areas. */
function ep08S5Setup(ctx) {
  const h = ep08B.half;
  const m = ep08B.match;
  ctx.el("line", { class: "tb-axis", x1: ep08AreaX, y1: 200, x2: ep08AreaX, y2: 600 });
  ctx.el("line", { class: "tb-axis", x1: ep08AreaX, y1: ep08AreaBase, x2: 1360, y2: ep08AreaBase });
  sceneText(ctx, ctx.root, "margin per policy", ep08AreaX - 16, 190, { size: 22, cls: "scene-note" });
  sceneText(ctx, ctx.root, "sales, per 100 we would make by holding", 1360, 640, { anchor: "end", size: 22, cls: "scene-note" });
  for (const v of [100, 200]) sceneText(ctx, ctx.root, `${v}`, ep08AreaX + v * ep08PerSale, ep08AreaBase + 46, { anchor: "middle", size: 22 });
  ep08S5State.hold = ep08Area(ctx, 100, ep08B.margin, "fill: var(--tone-profit); fill-opacity: 0.25; stroke: var(--tone-profit); stroke-width: 3",
    `holding: 100 × ${tbMoney(ep08B.margin)} = ${tbMoney(ep08B.hold.total_margin)}`, [ep08AreaX + 250, ep08AreaBase - ep08B.margin * ep08PerUnit - 16]);
  ep08S5State.ghost = ep08Area(ctx, h.breakeven_sales, h.margin, "fill: none; stroke: var(--tone-plan); stroke-width: 3; stroke-dasharray: 12 8",
    `needed: ${tbNum(h.breakeven_sales, 1)} × ${tbMoney(h.margin)} = ${tbMoney(ep08B.hold.total_margin)}`, [ep08AreaX + 820, ep08AreaBase - h.margin * ep08PerUnit - 16]);
  ep08S5State.half = ep08Area(ctx, h.sales, h.margin, "fill: var(--tone-young)",
    `${tbNum(h.sales, 1)} × ${tbMoney(h.margin)} = ${tbMoney(h.total_margin)}`, [ep08AreaX + (h.sales * ep08PerSale) / 2, ep08AreaBase - 40]);
  ep08S5State.half.text.style.fill = "#14232B";
  ep08S5State.match = ep08Area(ctx, m.sales, m.margin, "fill: var(--tone-claims)",
    `matching: ${tbNum(m.sales, 1)} × (${tbNum(m.margin, 0)}) = ${tbNum(m.total_margin, 0)}`, [ep08AreaX + 300, ep08AreaBase + 92]);
}

/** Episode 8, scene 5. */
export const ep08Scene5 = {
  id: "ep08-s5",
  title: "Break-even volume",
  kind: "film",
  setup: ep08S5Setup,
  beats: [
    {
      caption: `Break-even volume is the sales a price cut needs just to keep the same total margin. Holding: 100 sales × ${tbMoney(ep08B.margin)} = ${tbMoney(ep08B.hold.total_margin)}.`,
      run: (ctx) => sceneFadeIn(ctx, ep08S5State.hold.g, 600),
      more: "Picture total margin as an area: the width is the number of sales, the height is the margin on each. A price cut makes the rectangle shorter, so it must get wider to keep the same area. Break-even volume is the width that brings the area back. We measure sales per 100 we would make by holding, so the answers read as percentages.",
    },
    {
      caption: `Follow half way, 2.5%: the margin falls to ${tbMoney(ep08B.half.margin)}. Making ${tbMoney(ep08B.hold.total_margin)} again needs ${tbNum(ep08B.half.breakeven_sales, 1)} sales: ${tbNum(ep08B.half.breakeven_gain_pct, 1)}% more than holding.`,
      run: (ctx) => sceneFadeIn(ctx, ep08S5State.ghost.g, 700),
      more: `Price ${tbMoney(ep08B.half.price)}, costs ${tbMoney(ep08B.half.costs)}, margin ${tbMoney(ep08B.half.price)} − ${tbMoney(ep08B.loss_cost)} − ${tbMoney(ep08B.half.costs)} = ${tbMoney(ep08B.half.margin)}. Break-even sales = ${tbMoney(ep08B.hold.total_margin)} ÷ ${tbMoney(ep08B.half.margin)} = ${tbNum(ep08B.half.breakeven_sales, 1)}, so ${tbNum(ep08B.half.breakeven_sales, 1)} − 100 = ${tbNum(ep08B.half.breakeven_gain_pct, 1)}% more sales just to stand still.`,
    },
    {
      caption: `Episode 4's elasticity of ${tbNum(ep08B.elasticity, 0)} says a 2.5% cut lifts sales by a factor of ${tbNum(ep08B.half.factor, 3)}: ${tbNum(ep08B.half.sales, 1)} sales, worth ${tbMoney(ep08B.half.total_margin)}. Far short.`,
      run: async (ctx) => {
        const r = ep08S5State.half.rect;
        await sceneFadeIn(ctx, ep08S5State.half.g, 200);
        await ctx.animate(r, [{ width: "0px" }, { width: `${ep08S5State.half.w}px` }], { duration: 900, easing: "ease-out" });
      },
      more: `The factor is the new price relative to the old, to the power of the elasticity: 0.975 to the power ${tbNum(ep08B.elasticity, 0)} = ${tbNum(ep08B.half.factor, 3)}. So 100 sales become ${tbNum(ep08B.half.sales, 1)}, a gain of ${tbNum(ep08B.half.predicted_gain_pct, 1)}% against the ${tbNum(ep08B.half.breakeven_gain_pct, 1)}% needed. Total margin ${tbNum(ep08B.half.sales, 1)} × ${tbMoney(ep08B.half.margin)} = ${tbMoney(ep08B.half.total_margin)}, rounded.`,
    },
    {
      caption: `Matching sells ${tbNum(ep08B.match.sales, 1)}, episode 4's factor of ${tbNum(ep08B.match.factor, 3)}, but loses ${tbMoney(-ep08B.match.margin)} on each. When the cut exceeds the margin, no volume can pay for it.`,
      run: (ctx) => sceneFadeIn(ctx, ep08S5State.match.g, 600),
      more: `Episode 4 found a 5% lower price lifts conversion from ${tbNum(ep08B.base_conversion_pct, 2)}% to ${tbNum(ep08B.match_conversion_pct, 2)}%, a factor of ${tbNum(ep08B.match.factor, 3)}. With a margin of ${tbNum(ep08B.match.margin, 0)} per policy, ${tbNum(ep08B.match.sales, 1)} × (${tbNum(ep08B.match.margin, 0)}) = ${tbNum(ep08B.match.total_margin, 0)}. Every extra sale makes the loss bigger, so there is no break-even volume at all.`,
    },
  ],
};

const ep08D2Cols = [
  ["Hold", ep08B.hold.price, ep08B.margin, 100, ep08B.hold.total_margin],
  ["Partly follow", ep08B.half.price, ep08B.half.margin, ep08B.half.sales, ep08B.half.total_margin],
  ["Follow", ep08B.match.price, ep08B.match.margin, ep08B.match.sales, ep08B.match.total_margin],
];
const ep08D2Options = [
  { id: "match", label: "Follow: cut young-driver prices 5%", x: 200, y: 340, width: 1200, height: 76 },
  { id: "half", label: "Partly follow: cut 2.5%", x: 200, y: 432, width: 1200, height: 76 },
  { id: "hold", label: "Hold, and watch rank, sales and the rival", x: 200, y: 524, width: 1200, height: 76 },
];
const ep08D2Hints = {
  match: `Each matched policy loses ${tbMoney(-ep08B.match.margin)}: more sales only add to the loss.`,
  half: `Half way needs ${tbNum(ep08B.half.breakeven_gain_pct, 1)}% more sales to break even; the elasticity promises ${tbNum(ep08B.half.predicted_gain_pct, 1)}%.`,
};
const ep08D2State = { group: null, bars: [], watch: [] };

/** Three cards of inputs, then a group for the choice and three hidden result bars. */
function ep08D2Setup(ctx) {
  ep08D2Cols.forEach(([name, price, margin, sales], i) => {
    const x = 200 + i * 420;
    ctx.el("rect", { x, y: 120, width: 380, height: 190, rx: 16, class: "tb-panel" });
    sceneText(ctx, ctx.root, name, x + 190, 164, { anchor: "middle", size: 30, tone: "plan" });
    sceneText(ctx, ctx.root, `price ${tbMoney(price)}`, x + 190, 210, { anchor: "middle", size: 26 });
    sceneText(ctx, ctx.root, `margin ${tbNum(margin, 0)}`, x + 190, 248, { anchor: "middle", size: 26, tone: margin < 0 ? "claims" : "profit" });
    sceneText(ctx, ctx.root, `sales ${tbNum(sales, 1)}`, x + 190, 286, { anchor: "middle", size: 26 });
  });
  ep08D2State.group = ctx.el("g", {});
  ep08D2State.bars = ep08D2Cols.map(([, , , , total], i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    const x = 200 + i * 420;
    const h = Math.max(6, (Math.abs(total) / ep08B.hold.total_margin) * 200);
    const base = 560;
    const rect = ctx.el("rect", { x: x + 90, y: total >= 0 ? base - h : base, width: 200, height: h, rx: 6, style: `fill: var(--tone-${total >= 0 ? "profit" : "claims"})` }, g);
    g.grow = (c) => c.animate(rect, [{ height: "0px", y: `${base}px` }, { height: `${h}px`, y: `${total >= 0 ? base - h : base}px` }], { duration: 700, easing: "ease-out" });
    sceneText(ctx, g, `total ${tbNum(total, 0)}`, x + 190, total >= 0 ? base - h - 14 : base + h + 40, { anchor: "middle", size: 30, tone: total >= 0 ? "profit" : "claims" });
    return g;
  });
  ep08D2State.watch = ["rank, daily", "sales, daily", "rival's price vs its claims"].map((text, i) => {
    const pill = scenePill(ctx, ctx.root, text, [300, 520, 900][i], 648, { size: 22, tone: "plan" });
    pill.style.opacity = "0";
    return pill;
  });
}

/** Ask until the learner holds. */
async function ep08D2Ask(ctx) {
  for (;;) {
    ep08D2State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep08D2State.group, prompt: "Follow, partly follow, or hold?", options: ep08D2Options, answer: "hold" });
    if (chosen === "hold") return;
    ctx.hint(ep08D2Hints[chosen], 4500);
    await ctx.wait(4500);
  }
}

/** Episode 8, decision 2. */
export const ep08Decision2 = {
  id: "ep08-d2",
  title: "Follow, partly follow, or hold?",
  kind: "decision",
  setup: ep08D2Setup,
  beats: [
    {
      caption: "A rival cut prices 5% for young drivers: follow, partly follow, or hold? Margins and sales per 100 are on the cards.",
      run: (ctx) => ep08D2Ask(ctx),
    },
    {
      caption: `Holding keeps ${tbMoney(ep08B.hold.total_margin)} for every 100 sales; half way earns ${tbMoney(ep08B.half.total_margin)}; following loses ${tbMoney(-ep08B.match.total_margin)}. The extra volume never closes the gap.`,
      run: async (ctx) => {
        ep08D2State.group.replaceChildren();
        for (const bar of ep08D2State.bars) { bar.style.opacity = "1"; await bar.grow(ctx); }
      },
    },
    {
      caption: `Holding is not doing nothing: watch rank and sales daily, ask whether the rival's ${tbMoney(ep08Cutter)} can pay for its claims, and decide again within weeks.`,
      run: async (ctx) => { for (const pill of ep08D2State.watch) await sceneFadeIn(ctx, pill, 300); },
      more: "Following every move starts a race to the bottom: each insurer cuts to keep its place, until the whole market prices below its claims. Holding means watching closely: if the rival's cut is a short promotion it ends; if it reflects claims we have missed, our own pricing must look again; if the whole market follows, the market index falls and our relative price rises, and the sums are redone with the new figures.",
    },
  ],
};
