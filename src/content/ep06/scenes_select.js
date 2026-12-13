/**
 * scenes_select.js — Episode 6, scene 7: adverse selection. After a young-driver price cut,
 * young drivers' share of new business jumps (a line with the cut marked); the new arrivals'
 * early claim frequency sits above the segment's own (two bars); then the signs to watch tick
 * in one by one. Simulated figures for the Tiny Book.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbNum, tbLineChart } from "../shared/tiny_book_draw.js";
import { ep06Bar } from "./ep06_world.js";

const ep06Sel = bibleFigures.ep06.selection;
const ep06SelState = { chart: null, cut: null, marks: null, bars: [], signs: [] };

/** Scene 7 picture: the share line (hidden), the cut marker, two empty bars, the signs list. */
function ep06SelSetup(ctx) {
  const pts = ep06Sel.months.map((m) => [m.month, m.young_share_pct]);
  ep06SelState.chart = tbLineChart(ctx, ctx.root, { x: 150, y: 110, w: 700, h: 400, xMin: 1, xMax: pts.length, yMin: 0, yMax: 40,
    xLabels: pts.map(([m]) => [m, `month ${m}`]), yLabels: [[0, "0%"], [20, "20%"], [40, "40%"]], series: [{ points: pts, tone: "young", width: 6 }] });
  sceneText(ctx, ctx.root, "young drivers' share of new business", 150, 80, { size: 24, tone: "young" });
  const { px, py } = ep06SelState.chart;
  ep06SelState.cut = ctx.el("g", { style: "opacity: 0" });
  ctx.el("line", { x1: px(ep06Sel.cut_month - 0.5), y1: 110, x2: px(ep06Sel.cut_month - 0.5), y2: 510, style: "stroke: var(--colour-amber); stroke-width: 3; stroke-dasharray: 10 8" }, ep06SelState.cut);
  sceneText(ctx, ep06SelState.cut, "price cut", px(ep06Sel.cut_month - 0.5) + 10, 140, { size: 22 }).style.fill = "var(--colour-amber)";
  ep06SelState.marks = ctx.el("g", { style: "opacity: 0" });
  for (const [m, v] of [[ep06Sel.cut_month - 1, ep06Sel.before_pct], [pts.length, ep06Sel.after_pct]]) {
    sceneText(ctx, ep06SelState.marks, `${v}%`, px(m), py(v) - 18, { anchor: "middle", size: 26, tone: "young" });
  }
  ctx.el("line", { class: "tb-axis", x1: 960, y1: 510, x2: 1300, y2: 510 });
  sceneText(ctx, ctx.root, "early claim frequency", 960, 80, { size: 24 });
  ep06SelState.bars = [["young drivers", ep06Sel.frequency.book, "plan"], ["new since cut", ep06Sel.frequency.new_since_cut, "young"]]
    .map(([label, v, tone], i) => ({ v, bar: ep06Bar(ctx, ctx.root, { x: 990 + i * 160, base: 510, w: 120, tone, label }) }));
  ep06SelState.signs = ["share of new business jumps", "sales rise on comparison sites", "early claims above the segment"].map((text, i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    ctx.el("circle", { cx: 170 + i * 470, cy: 622, r: 13, style: "fill: var(--colour-amber)" }, g);
    sceneText(ctx, g, text, 194 + i * 470, 630, { size: 24 });
    return g;
  });
}

/** Episode 6, scene 7. */
export const ep06Scene7 = {
  id: "ep06-s7",
  title: "Adverse selection",
  kind: "film",
  setup: ep06SelSetup,
  beats: [
    {
      caption: `Adverse selection: being cheapest exactly where the risk is worse. After a young-driver price cut, their share of new business jumps from ${ep06Sel.before_pct}% to ${ep06Sel.after_pct}%.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep06SelState.cut, 400); await ep06SelState.chart.draw(0, 1400); await sceneFadeIn(ctx, ep06SelState.marks, 400); },
      more: "Simulated for the Tiny Book. When your price for a group falls below other insurers', you win more of that group, but the customers who move for price are often the ones other insurers charge more for a reason. You gain volume and lose margin at the same time.",
    },
    {
      caption: `The new arrivals claim more than the segment's own: ${tbNum(ep06Sel.frequency.new_since_cut, 2)} claims a policy in their first months, against ${tbNum(ep06Sel.frequency.book, 2)}. The cut drew in worse risks.`,
      run: async (ctx) => {
        for (const { v, bar } of ep06SelState.bars) await bar.grow(v * 1500, tbNum(v, 2));
      },
      more: `Early claims are few, so check the difference is not noise (Episode 3) before acting. But ${tbNum(ep06Sel.frequency.new_since_cut, 2)} against ${tbNum(ep06Sel.frequency.book, 2)} on a growing share is the classic pattern: the price is now lowest for the drivers whose risk is highest.`,
    },
    {
      caption: "The signs to watch: one profile's share of new business jumping after a price change, sales rising only on comparison sites, early claims above the segment's.",
      run: async (ctx) => { for (const g of ep06SelState.signs) await sceneFadeIn(ctx, g, 400); },
      more: "When the signs appear, compare your prices with the market for that profile, look at the new customers' details (cars, areas, claims history) and take it to pricing and underwriting. Mix in new business moves months before the loss ratio does: it is a leading indicator.",
    },
  ],
};
