/**
 * scenes_variance.js — Episode 12, scene 5 and decision 2: September against plan, what a
 * variance is, the two effects that explain the result's shortfall (volume at the planned margin,
 * the loss ratio on the premium written), and a prediction of which is larger before the reveal.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbPct } from "../shared/tiny_book_draw.js";
import { ep12Backdrop, ep12Sum } from "./ep12_world.js";

const ep12B = bibleFigures.ep12.bridge;
const ep12VarState = { table: null, varCol: null, rules: null, sums: [] };

/** The month's table: plan, actual and (hidden) variance columns. */
function ep12VarTable(ctx) {
  const g = ctx.el("g", { style: "opacity: 0" });
  const cols = [380, 640, 900];
  ["Plan", "Actual"].forEach((h, i) => sceneText(ctx, g, h, cols[i], 110, { anchor: "middle", size: 26, tone: i === 0 ? "plan" : "premium" }));
  const rows = [["Premium", tbMoney(ep12B.plan_gwp), tbMoney(ep12B.actual_gwp), `${tbMoney(ep12B.gwp_gap)} (${tbNum(ep12B.gwp_gap_pct, 1)}%)`],
    ["Loss ratio", tbPct(ep12B.plan_lr_pct), tbPct(ep12B.actual_lr_pct), `+${tbNum(ep12B.lr_gap_pts, 1)} points`],
    ["Result", tbMoney(ep12B.plan_result), tbMoney(ep12B.actual_result), tbMoney(ep12B.shortfall)]];
  rows.forEach(([name, p, a], r) => {
    const y = 170 + r * 62;
    sceneText(ctx, g, name, 80, y, { size: 28 });
    sceneText(ctx, g, p, cols[0], y, { anchor: "middle", size: 28, tone: "plan" });
    sceneText(ctx, g, a, cols[1], y, { anchor: "middle", size: 28, tone: "premium" });
  });
  const v = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, v, "Variance", cols[2], 110, { anchor: "middle", size: 26, tone: "claims" });
  rows.forEach((row, r) => sceneText(ctx, v, row[3], cols[2], 170 + r * 62, { anchor: "middle", size: 28, tone: "claims" }));
  return { g, v };
}

/** Scene 5 picture: the table, the two rules in words, and two sums (hidden until d2's reveal). */
function ep12VarSetup(ctx) {
  ep12Backdrop(ctx);
  const t = ep12VarTable(ctx);
  ep12VarState.table = t.g;
  ep12VarState.varCol = t.v;
  ep12VarState.rules = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, ep12VarState.rules, `Planned margin: 100 − ${tbNum(ep12B.plan_lr_pct, 1)} − 30 = ${tbNum(ep12B.plan_margin_pct, 1)}%`, 80, 400, { size: 28, tone: "plan" });
  sceneText(ctx, ep12VarState.rules, "Volume variance = premium missed × planned margin", 80, 470, { size: 30 });
  sceneText(ctx, ep12VarState.rules, "Loss-ratio effect = − premium written × extra loss-ratio points", 80, 530, { size: 30 });
}

/** Episode 12, scene 5. */
export const ep12Scene5 = {
  id: "ep12-s5",
  title: "The month against plan",
  kind: "film",
  setup: ep12VarSetup,
  beats: [
    {
      caption: `September against plan. Premium ${tbMoney(ep12B.actual_gwp)} against ${tbMoney(ep12B.plan_gwp)}. Loss ratio ${tbPct(ep12B.actual_lr_pct)} against ${tbPct(ep12B.plan_lr_pct)}. Result ${tbMoney(ep12B.actual_result)} against ${tbMoney(ep12B.plan_result)}.`,
      run: (ctx) => sceneFadeIn(ctx, ep12VarState.table, 600),
      more: `Result = premium × (1 − loss ratio − 30%). Plan: ${tbMoney(ep12B.plan_gwp)} × (1 − ${tbNum(ep12B.plan_lr_pct / 100, 3)} − 0.30) = ${tbMoney(ep12B.plan_gwp)} × ${tbNum(ep12B.plan_margin_pct / 100, 3)} = ${tbMoney(ep12B.plan_result)}. Actual: ${tbMoney(ep12B.actual_gwp)} × (1 − ${tbNum(ep12B.actual_lr_pct / 100, 3)} − 0.30) = ${tbMoney(ep12B.actual_gwp)} × ${tbNum(1 - ep12B.actual_lr_pct / 100 - 0.3, 3)} = ${tbMoney(ep12B.actual_result)}.`,
    },
    {
      caption: `A variance is actual minus plan. The result's is ${tbMoney(ep12B.actual_result)} − ${tbMoney(ep12B.plan_result)} = ${tbMoney(ep12B.shortfall)}. The job is to explain all of it, in parts that add up exactly.`,
      run: (ctx) => sceneFadeIn(ctx, ep12VarState.varCol, 600),
      more: `Premium: ${tbMoney(ep12B.actual_gwp)} − ${tbMoney(ep12B.plan_gwp)} = ${tbMoney(ep12B.gwp_gap)}, which is ${tbMoney(ep12B.gwp_gap)} ÷ ${tbMoney(ep12B.plan_gwp)} = ${tbNum(ep12B.gwp_gap_pct, 1)}%. Loss ratio: ${tbPct(ep12B.actual_lr_pct)} − ${tbPct(ep12B.plan_lr_pct)} = ${tbNum(ep12B.lr_gap_pts, 1)} points higher, which is adverse. A negative variance on the result means it fell short. The explanation must sum to the whole ${tbMoney(ep12B.shortfall)}, or something is hiding.`,
    },
    {
      caption: `Two effects. The volume variance: premium missed, times the planned margin of ${tbNum(ep12B.plan_margin_pct, 1)}%. The loss-ratio effect: premium written, times the extra loss-ratio points.`,
      run: (ctx) => sceneFadeIn(ctx, ep12VarState.rules, 600),
      more: "Taking them in this order makes them add up exactly. First, had the loss ratio been on plan, the missing premium would have lost only its planned margin: that is the volume variance. Second, on the premium actually written, every extra loss-ratio point costs 1% of that premium: that is the loss-ratio effect. Swap the order and the parts change slightly, so the order is agreed once and kept.",
    },
  ],
};

const ep12D2Options = [
  { id: "volume", label: "The premium shortfall", x: 200, y: 400, width: 1200, height: 76 },
  { id: "lr", label: "The higher loss ratio", x: 200, y: 490, width: 1200, height: 76 },
  { id: "half", label: "About half each", x: 200, y: 580, width: 1200, height: 76 },
];
const ep12D2Hints = {
  volume: `Premium missed × the planned margin: ${tbMoney(-ep12B.gwp_gap)} × ${tbNum(ep12B.plan_margin_pct, 1)}%. How big is that?`,
  half: `Work each out: ${tbMoney(-ep12B.gwp_gap)} × ${tbNum(ep12B.plan_margin_pct, 1)}%, and ${tbMoney(ep12B.actual_gwp)} × ${tbNum(ep12B.lr_gap_pts, 1)}%.`,
};
const ep12D2State = { group: null, sums: [] };

/** Decision 2 picture: the month's table with variances, and two sums for the reveal. */
function ep12D2Setup(ctx) {
  ep12Backdrop(ctx);
  const t = ep12VarTable(ctx);
  t.g.style.opacity = "1";
  t.v.style.opacity = "1";
  ep12D2State.group = ctx.el("g", {});
  ep12D2State.sums = [
    ep12Sum(ctx, "ep12dv", [tbMoney(ep12B.gwp_gap), "×", tbPct(ep12B.plan_margin_pct), "=", tbMoney(ep12B.volume_effect)], { x: 420, y: 440, size: 36, tone: "claims", label: "Volume" }),
    ep12Sum(ctx, "ep12dl", [`− ${tbMoney(ep12B.actual_gwp)}`, "×", tbPct(ep12B.lr_gap_pts), "=", tbMoney(ep12B.loss_ratio_effect)], { x: 420, y: 520, size: 36, tone: "claims", label: "Loss ratio" }),
    ep12Sum(ctx, "ep12dt", [tbMoney(ep12B.volume_effect), "+", `(${tbMoney(ep12B.loss_ratio_effect)})`, "=", tbMoney(ep12B.shortfall)], { x: 420, y: 600, size: 36, tone: "claims", label: "Together" }),
  ];
}

/** Ask until the learner sees that the loss ratio explains most of the shortfall. */
async function ep12D2Ask(ctx) {
  for (;;) {
    ep12D2State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep12D2State.group, prompt: "Which explains more?", options: ep12D2Options, answer: "lr" });
    if (chosen === "lr") return;
    ctx.hint(ep12D2Hints[chosen], 5000);
    await ctx.wait(5000);
  }
}

/** Episode 12, decision 2. */
export const ep12Decision2 = {
  id: "ep12-d2",
  title: "Which explains more?",
  kind: "decision",
  setup: ep12D2Setup,
  beats: [
    {
      caption: `Premium is ${tbNum(-ep12B.gwp_gap_pct, 1)}% short and the loss ratio ${tbNum(ep12B.lr_gap_pts, 1)} points up. Which explains more of the ${tbMoney(ep12B.shortfall)}?`,
      run: (ctx) => ep12D2Ask(ctx),
    },
    {
      caption: `Volume: ${tbMoney(ep12B.volume_effect)}. Loss ratio: ${tbMoney(ep12B.loss_ratio_effect)}. Together ${tbMoney(ep12B.shortfall)}, exactly. The headline premium miss is the small part; the loss ratio is the story.`,
      run: async (ctx) => {
        ep12D2State.group.replaceChildren();
        for (const s of ep12D2State.sums) await s.build(ctx);
      },
      more: `Volume variance: ${tbMoney(ep12B.gwp_gap)} × ${tbNum(ep12B.plan_margin_pct, 1)}% = ${tbMoney(ep12B.volume_effect)}. Loss-ratio effect: −${tbMoney(ep12B.actual_gwp)} × ${tbNum(ep12B.lr_gap_pts, 1)}% = ${tbMoney(ep12B.loss_ratio_effect)}. Sum: ${tbMoney(ep12B.volume_effect)} + (${tbMoney(ep12B.loss_ratio_effect)}) = ${tbMoney(ep12B.shortfall)}, which is the whole variance, ${tbMoney(ep12B.actual_result)} − ${tbMoney(ep12B.plan_result)}. A missed premium target grabs attention, but at an ${tbNum(ep12B.plan_margin_pct, 1)}% margin it costs little; the loss ratio costs nine times as much.`,
    },
  ],
};
