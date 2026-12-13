/**
 * scenes_first.js — Episode 11, decision 3: month-end, the loss ratio 4 points above plan.
 * The picture splits the gap by segment and names the cause (young-driver claim frequency up
 * in both channels); the learner picks the lever to pull first; the reveal is the narrowest
 * lever that reaches the cause, run through the whole action cycle.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbPct } from "../shared/tiny_book_draw.js";
import { ep11Backdrop, ep11Tag } from "./ep11_world.js";

const ep11Ap = bibleFigures.ep11.above_plan;
const ep11Yg = bibleFigures.tiny_book.segments.young;
const ep11ApUnit = 1000 / ep11Ap.gap_pts;
const ep11D3Options = [
  { id: "base", label: `Base rate +${tbNum(ep11Ap.gap_pts, 0)}% for every segment`, x: 200, y: 372, width: 1200, height: 66 },
  { id: "young", label: "Young-driver rate, through pricing", x: 200, y: 446, width: 1200, height: 66 },
  { id: "marketing", label: "Cut marketing spend", x: 200, y: 520, width: 1200, height: 66 },
  { id: "all", label: "Pull four levers at once", x: 200, y: 594, width: 1200, height: 66 },
];
const ep11D3Hints = {
  base: "The gap sits mostly in one segment. A rise for everyone overcharges the three that are close to plan.",
  marketing: "Volume is not the problem: claims per young driver are.",
  all: "Then nobody could tell which lever worked, or which one hurt.",
};
const ep11D3State = { group: null, young: null, plan: null };

/** The gap bar, split into young drivers and the other three, and the cause underneath. */
function ep11D3Setup(ctx) {
  ep11Backdrop(ctx);
  sceneText(ctx, ctx.root, `Loss ratio ${tbPct(ep11Ap.actual_lr_pct)}  ·  plan ${tbPct(ep11Ap.plan_lr_pct)}  ·  ${tbNum(ep11Ap.gap_pts, 1)} points above`, 800, 110, { anchor: "middle", size: 34 });
  ep11D3State.young = ctx.el("rect", { x: 300, y: 150, width: ep11Ap.young_pts * ep11ApUnit - 4, height: 60, rx: 8, style: "fill: var(--tone-young)" });
  ctx.el("rect", { x: 300 + ep11Ap.young_pts * ep11ApUnit, y: 150, width: ep11Ap.other_pts * ep11ApUnit, height: 60, rx: 8, style: "fill: var(--tone-plan); opacity: 0.6" });
  sceneText(ctx, ctx.root, `Young drivers +${tbNum(ep11Ap.young_pts, 1)}`, 300 + (ep11Ap.young_pts * ep11ApUnit) / 2, 245, { anchor: "middle", size: 26, tone: "young" });
  sceneText(ctx, ctx.root, `Other three +${tbNum(ep11Ap.other_pts, 1)}`, 1300 - (ep11Ap.other_pts * ep11ApUnit) / 2, 245, { anchor: "middle", size: 26, tone: "plan" });
  sceneText(ctx, ctx.root, `Young drivers: claim frequency ${tbNum(ep11Ap.young_freq_before, 2)} → ${tbNum(ep11Ap.young_freq_now, 2)} in both channels; average claim unchanged`, 800, 310, { anchor: "middle", size: 26, cls: "scene-note" });
  ep11D3State.group = ctx.el("g", {});
  ep11D3State.plan = ctx.el("g", { style: "opacity: 0" });
  [["Impact assessment", 399], ["Change control", 747], ["Price test", 1040], ["Measure", 1278]].forEach(([step, x], i, all) => {
    ep11Tag(ctx, ep11D3State.plan, step, x, 450, { size: 28, tone: "plan" });
    const half = (t) => (t.length * 28 * 0.56 + 28 * 1.6) / 2;
    if (i < all.length - 1) ctx.el("circle", { cx: (x + half(step) + all[i + 1][1] - half(all[i + 1][0])) / 2, cy: 450, r: 6, style: "fill: var(--tone-plan)" }, ep11D3State.plan);
  });
  sceneText(ctx, ep11D3State.plan, `Other three segments: +${tbNum(ep11Ap.other_pts, 1)} points, watched next month`, 800, 560, { anchor: "middle", size: 26, cls: "scene-note" });
}

/** Ask until the learner picks the narrowest lever that reaches the cause. */
async function ep11D3Ask(ctx) {
  for (;;) {
    ep11D3State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep11D3State.group, prompt: "Which lever first?", options: ep11D3Options, answer: "young" });
    if (chosen === "young") return;
    ctx.hint(ep11D3Hints[chosen], 4500);
    await ctx.wait(4500);
  }
}

/** Episode 11, decision 3. */
export const ep11Decision3 = {
  id: "ep11-d3",
  title: "Four points above plan",
  kind: "decision",
  setup: ep11D3Setup,
  beats: [
    {
      caption: `Month-end: the loss ratio is ${tbNum(ep11Ap.gap_pts, 1)} points above plan, ${tbNum(ep11Ap.young_pts, 1)} of them from young drivers, whose claim frequency rose. Which lever first?`,
      run: (ctx) => ep11D3Ask(ctx),
    },
    {
      caption: "The narrowest lever that reaches the cause: the young-driver rate. Then the whole cycle: impact assessment, change control, a price test, and measurement.",
      run: async (ctx) => {
        ep11D3State.group.replaceChildren();
        await sceneFadeIn(ctx, ep11D3State.plan, 600);
        await ctx.animate(ep11D3State.young, [{ opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }], { duration: 900 });
      },
      more: [
        `Young drivers' loss cost is now ${tbNum(ep11Ap.young_freq_now, 2)} × ${tbMoney(ep11Yg.severity)} = ${tbMoney(ep11Ap.young_cost_now)}, ${tbMoney(ep11Ap.young_cost_now - ep11Ap.young_cost_before)} more per policy: ${tbMoney(ep11Ap.young_extra)} on ${tbMoney(ep11Yg.pif)} policies, which is ${tbMoney(ep11Ap.young_extra)} ÷ ${tbMoney(ep11Ap.gwp)} = ${tbNum(ep11Ap.young_pts, 1)} points of the book's loss ratio.`,
        `Their loss ratio is ${tbMoney(ep11Ap.young_cost_now)} ÷ ${tbMoney(ep11Yg.premium)} = ${tbPct(ep11Ap.young_lr_now_pct)}. +${bibleFigures.ep11.impact.rate_pct}% alone gives ${tbMoney(ep11Ap.young_cost_now)} ÷ ${tbMoney(ep11Ap.young_premium_plus5)} = ${tbPct(ep11Ap.young_lr_plus5_pct)}: the impact assessment will size the full change. Ask claims and underwriting why frequency rose too; that may add a second lever later, measured separately.`,
      ].join("\n\n"),
    },
  ],
};
