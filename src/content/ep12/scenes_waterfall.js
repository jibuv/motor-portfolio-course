/**
 * scenes_waterfall.js — Episode 12, scene 6 and decision 3: the waterfall chart from plan to
 * actual, bar by bar (volume, price, mix and claims variances), read biggest bar first; then
 * the quarter's question: reforecast now, or hold the plan and act?
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbNum } from "../shared/tiny_book_draw.js";
import { ep12Backdrop, ep12Tag, ep12Waterfall } from "./ep12_world.js";

const ep12Wb = bibleFigures.ep12.bridge;
const ep12Wy = bibleFigures.ep12.year;
const ep12WState = { fall: null, sum: null, marks: null, ring: null };

/** Scene 6 picture: the waterfall (bars hidden), its closing sum and the three-month marks. */
function ep12WSetup(ctx) {
  ep12Backdrop(ctx);
  ep12WState.fall = ep12Waterfall(ctx, ctx.root, { x: 140, base: 560, slot: 220, unit: 400 / ep12Wb.plan_result, bars: ep12Wb.bars });
  const steps = ep12Wb.bars.filter((b) => b.kind === "step").map((b) => tbMoney(-b.value));
  ep12WState.sum = sceneText(ctx, ctx.root, `${tbMoney(ep12Wb.plan_result)} − ${steps.join(" − ")} = ${tbMoney(ep12Wb.actual_result)}`, 800, 640, { anchor: "middle", size: 30, tone: "plan" });
  ep12WState.sum.style.opacity = "0";
  const claims = ep12WState.fall.nodes[4];
  ep12WState.ring = ctx.el("rect", { x: claims.x - 12, y: claims.top - 50, width: claims.w + 24, height: claims.h + 62, rx: 12, style: "fill: none; stroke: var(--colour-amber); stroke-width: 4; opacity: 0" });
  ep12WState.marks = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, ep12WState.marks, "Claims variance, last three months:", 760, 94, { anchor: "end", size: 24, cls: "scene-note" });
  ep12Wy.claims_months.forEach((v, i) => ep12Tag(ctx, ep12WState.marks, `${["Jul", "Aug", "Sep"][i]} ${tbMoney(v)}`, 880 + i * 200, 86, { size: 22, tone: "claims" }));
}

/** Episode 12, scene 6. */
export const ep12Scene6 = {
  id: "ep12-s6",
  title: "The waterfall",
  kind: "film",
  setup: ep12WSetup,
  beats: [
    {
      caption: `A waterfall chart bridges plan to actual, bar by bar. Start from the planned ${tbMoney(ep12Wb.plan_result)}; the volume variance steps down ${tbMoney(-ep12Wb.volume_effect)}.`,
      run: async (ctx) => { await ep12WState.fall.show(ctx, 0); await ep12WState.fall.show(ctx, 1); },
    },
    {
      caption: `The price variance: rate earned ${tbNum(ep12Wb.split_pts.price, 1)} point below plan, ${tbMoney(ep12Wb.parts.price)}. The mix variance: ${tbNum(ep12Wb.split_pts.mix, 1)} points from more young drivers, ${tbMoney(ep12Wb.parts.mix)}.`,
      run: async (ctx) => { await ep12WState.fall.show(ctx, 2); await ep12WState.fall.show(ctx, 3); },
      more: [
        `Pricing and claims analysis split the ${tbNum(ep12Wb.lr_gap_pts, 1)} extra loss-ratio points three ways: rate came in below plan (${tbNum(ep12Wb.split_pts.price, 1)} point), the mix tilted towards young drivers (${tbNum(ep12Wb.split_pts.mix, 1)} points) and claims ran higher (${tbNum(ep12Wb.split_pts.claims, 1)} points).`,
        `Each costs its points on the premium written: price −${tbMoney(ep12Wb.actual_gwp)} × ${tbNum(ep12Wb.split_pts.price, 1)}% = ${tbMoney(ep12Wb.parts.price)}; mix −${tbMoney(ep12Wb.actual_gwp)} × ${tbNum(ep12Wb.split_pts.mix, 1)}% = ${tbMoney(ep12Wb.parts.mix)}.`,
      ].join("\n\n"),
    },
    {
      caption: `The claims variance: ${tbNum(ep12Wb.split_pts.claims, 1)} points, ${tbMoney(ep12Wb.parts.claims)}. Then the actual, ${tbMoney(ep12Wb.actual_result)}. Every bar adds up, exactly.`,
      run: async (ctx) => { await ep12WState.fall.show(ctx, 4); await ep12WState.fall.show(ctx, 5); await sceneFadeIn(ctx, ep12WState.sum, 500); },
      more: `Claims: −${tbMoney(ep12Wb.actual_gwp)} × ${tbNum(ep12Wb.split_pts.claims, 1)}% = ${tbMoney(ep12Wb.parts.claims)}. The three loss-ratio parts add back to the loss-ratio effect: ${tbMoney(ep12Wb.parts.price)} + ${tbMoney(ep12Wb.parts.mix)} + ${tbMoney(ep12Wb.parts.claims)} = ${tbMoney(ep12Wb.loss_ratio_effect)}. With volume: ${tbMoney(ep12Wb.volume_effect)} + ${tbMoney(ep12Wb.loss_ratio_effect)} = ${tbMoney(ep12Wb.shortfall)}, the whole variance. A bridge that does not sum is hiding a bar.`,
    },
    {
      caption: `Read it biggest bar first. Claims is the largest, and it is the third month running at ${tbMoney(ep12Wb.parts.claims)}: a trend, not a blip.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep12WState.ring, 400); await sceneFadeIn(ctx, ep12WState.marks, 500); },
    },
  ],
};

const ep12D3Options = [
  { id: "rewrite", label: "Rewrite the plan to match the reforecast", x: 200, y: 400, width: 1200, height: 76 },
  { id: "hold", label: "Hold the plan; reforecast the year and act", x: 200, y: 490, width: 1200, height: 76 },
  { id: "wait", label: "Change nothing: it may be noise", x: 200, y: 580, width: 1200, height: 76 },
];
const ep12D3Hints = {
  rewrite: "Then the miss vanishes from view. The plan is the yardstick; changing it to hide a miss is the classic trap.",
  wait: `Three months at the same ${tbMoney(ep12Wb.parts.claims)} is a trend. Waiting costs about that much again every month.`,
};
const ep12D3State = { group: null, reveal: null };

/** Decision 3 picture: the evidence in three tags, and the reveal's three lines. */
function ep12D3Setup(ctx) {
  ep12Backdrop(ctx);
  ep12Tag(ctx, ctx.root, `Claims variance ${tbMoney(ep12Wb.parts.claims)} in each of the last three months`, 800, 110, { size: 28, tone: "claims" });
  ep12Tag(ctx, ctx.root, `Year to date ${tbMoney(ep12Wy.ytd)}, plan ${tbMoney(ep12Wy.plan_ytd)}`, 800, 200, { size: 28, tone: "premium" });
  ep12Tag(ctx, ctx.root, `If nothing changes: ${tbMoney(ep12Wy.reforecast)}, against ${tbMoney(ep12Wy.plan_year)}`, 800, 290, { size: 28, tone: "plan" });
  ep12D3State.group = ctx.el("g", {});
  ep12D3State.reveal = ctx.el("g", { style: "opacity: 0" });
  [["Plan", `kept at ${tbMoney(ep12Wy.plan_year)}: the yardstick`, "plan"], ["Reforecast", `${tbMoney(ep12Wy.reforecast)}: what finance should expect`, "premium"],
    ["Act", "claims trend to pricing and claims, with an action plan", "profit"]].forEach(([k, v, tone], i) => {
    sceneText(ctx, ep12D3State.reveal, k, 260, 440 + i * 70, { anchor: "end", size: 32, tone });
    sceneText(ctx, ep12D3State.reveal, v, 290, 440 + i * 70, { size: 32 });
  });
}

/** Ask until the learner holds the plan, reforecasts and acts. */
async function ep12D3Ask(ctx) {
  for (;;) {
    ep12D3State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep12D3State.group, prompt: "Reforecast now, or hold the plan and act?", options: ep12D3Options, answer: "hold" });
    if (chosen === "hold") return;
    ctx.hint(ep12D3Hints[chosen], 4500);
    await ctx.wait(4500);
  }
}

/** Episode 12, decision 3. */
export const ep12Decision3 = {
  id: "ep12-d3",
  title: "Reforecast, or hold?",
  kind: "decision",
  setup: ep12D3Setup,
  beats: [
    {
      caption: "The quarterly review. The claims variance has repeated for three months and the year is drifting. Reforecast now, or hold the plan and act?",
      run: (ctx) => ep12D3Ask(ctx),
    },
    {
      caption: `Both, in their places: keep the plan so the miss stays visible, reforecast to ${tbMoney(ep12Wy.reforecast)} so nobody is surprised, and act on the claims trend now.`,
      run: async (ctx) => { ep12D3State.group.replaceChildren(); await sceneFadeIn(ctx, ep12D3State.reveal, 600); },
      more: `The plan and the reforecast answer different questions. The plan asks "how are we doing against what we agreed?", so it must not move: rewritten plans hide misses and teach nothing. The reforecast asks "where will we really end?", so it must move: ${tbMoney(ep12Wy.ytd)} so far plus three months at ${tbMoney(ep12Wy.months[8])} gives ${tbMoney(ep12Wy.reforecast)}. Then act: the claims variance goes to pricing and claims with an action plan, and next month's waterfall shows whether it worked.`,
    },
  ],
};
