/**
 * scenes_recon.js — Episode 3, scene 5 and decision 3: reconciliation. January's MI premium
 * agrees with the finance ledger; February's does not. The decision: premium is amber, 5.5%
 * short of plan; act, or reconcile first? Late-loaded policies close the gap and the tile turns
 * green.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbNum } from "../shared/tiny_book_draw.js";
import { ep03Wall, ep03Tile, ep03Chip } from "./ep03_world.js";
import { ep03Signed } from "./scenes_pack.js";

const ep03D = bibleFigures.ep03.dashboard;
const ep03RBase = 560;
const ep03RY = (v) => ep03RBase - ((v - 300000) / 150000) * 380;

/**
 * One bar on the truncated axis, its amount above and its source below. Starts hidden.
 *
 * @returns {{group: Element, rect: Element, amount: Element}} The bar.
 */
function ep03RBar(ctx, x, amount, source, colour) {
  const group = ctx.el("g", { style: "opacity: 0" });
  const rect = ctx.el("rect", { x, y: ep03RY(amount), width: 120, height: ep03RBase - ep03RY(amount), rx: 6, style: `fill: ${colour}` }, group);
  const text = sceneText(ctx, group, tbMoney(amount), x + 60, ep03RY(amount) + 34, { anchor: "middle", size: 22 });
  text.style.fill = "#0B1E2D";
  sceneText(ctx, group, source, x + 60, ep03RBase + 30, { anchor: "middle", size: 22 });
  return { group, rect, amount: text };
}

/** The axis, January's two bars and February's two bars (all hidden), and the plan line. */
function ep03RBars(ctx) {
  ctx.el("line", { class: "tb-axis", x1: 120, y1: ep03RBase, x2: 840, y2: ep03RBase });
  sceneText(ctx, ctx.root, "premium; axis starts at 300,000", 120, 120, { size: 22, cls: "scene-note" });
  sceneText(ctx, ctx.root, "January", 300, ep03RBase + 66, { anchor: "middle", size: 26 });
  sceneText(ctx, ctx.root, "February", 680, ep03RBase + 66, { anchor: "middle", size: 26 });
  const jan = [ep03RBar(ctx, 170, ep03D.january_premium, "MI", "var(--tone-premium)"), ep03RBar(ctx, 310, ep03D.january_premium, "finance", "var(--colour-teal)")];
  const feb = [ep03RBar(ctx, 550, ep03D.mi_premium, "MI", "var(--tone-premium)"), ep03RBar(ctx, 690, ep03D.finance_premium, "finance", "var(--colour-teal)")];
  const agree = sceneText(ctx, ctx.root, "✓ agree", 300, ep03RY(ep03D.january_premium) - 54, { anchor: "middle", size: 28 });
  agree.style.cssText += "; fill: var(--colour-lime-gold); opacity: 0";
  const plan = ctx.el("g", { style: "opacity: 0" });
  ctx.el("line", { x1: 530, y1: ep03RY(ep03D.plan_premium), x2: 830, y2: ep03RY(ep03D.plan_premium), style: "stroke: var(--tone-plan); stroke-width: 3; stroke-dasharray: 10 7" }, plan);
  sceneText(ctx, plan, `plan ${tbMoney(ep03D.plan_premium)}`, 840, ep03RY(ep03D.plan_premium) + 8, { size: 22, tone: "plan" });
  return { jan, feb, agree, plan };
}

const ep03ReconState = { bars: null, chips: [] };

/** Episode 3, scene 5. */
export const ep03Scene5 = {
  id: "ep03-s5",
  title: "Reconciliation",
  kind: "film",
  setup: (ctx) => {
    ep03Wall(ctx);
    ep03ReconState.bars = ep03RBars(ctx);
    ep03ReconState.chips = ["data loaded late", "a definition that differs", "a period restated"].map((t, i) => ep03Chip(ctx, ctx.root, t, 1220, 240 + i * 110, "var(--colour-amber)", 460));
  },
  beats: [
    {
      caption: `Reconciliation checks the MI against another source, usually the finance ledger. In January both say ${tbMoney(ep03D.january_premium)}, so the MI can be trusted.`,
      run: async (ctx) => {
        for (const b of ep03ReconState.bars.jan) await sceneFadeIn(ctx, b.group, 400);
        await sceneFadeIn(ctx, ep03ReconState.bars.agree, 400);
      },
      more: "The finance ledger is the company's official record of premium and claims; the MI is built from policy and claims systems for speed and detail. They are built differently, so they drift apart unless someone checks every month that the totals agree, or explains exactly why they do not.",
    },
    {
      caption: "Gaps come from data loaded late, a definition that differs, or a period restated after the event. Each one moves a tile with nothing real changing.",
      run: async (ctx) => { for (const c of ep03ReconState.chips) await sceneFadeIn(ctx, c, 350); },
      more: "Late data: policies sold at the month end but loaded into the systems days later. A different definition: one source counts premium when the policy starts, the other when it is sold. A restated period: last month's figures corrected after the pack went out, so the trend line you remember has changed. Each makes a tile move although no customer did anything different.",
    },
  ],
};

const ep03D3Answer = "reconcile";
const ep03D3Options = [
  { id: "price", label: "Lower prices to win volume", x: 960, y: 360, width: 560, height: 76 },
  { id: "reconcile", label: "Reconcile MI with finance", x: 960, y: 450, width: 560, height: 76 },
  { id: "plan", label: "Lower the plan to match", x: 960, y: 540, width: 560, height: 76 },
];
const ep03D3Hints = {
  price: "Never act on a number that does not reconcile: the gap may be data, not customers.",
  plan: "Moving the plan hides the question. First find out why the two sources disagree.",
};
const ep03D3State = { bars: null, tile: null, group: null, fill: null };

/** Ask until the learner reconciles first. */
async function ep03D3Ask(ctx) {
  for (;;) {
    ep03D3State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep03D3State.group, prompt: "What do you do first?", options: ep03D3Options, answer: ep03D3Answer });
    if (chosen === ep03D3Answer) return;
    ctx.hint(ep03D3Hints[chosen], 4500);
    await ctx.wait(4500);
  }
}

/** Episode 3, decision 3. */
export const ep03Decision3 = {
  id: "ep03-d3",
  title: "Premium short of plan",
  kind: "decision",
  setup: (ctx) => {
    ep03Wall(ctx);
    const bars = ep03RBars(ctx);
    for (const b of [...bars.jan, ...bars.feb]) b.group.style.opacity = "1";
    bars.agree.style.opacity = "1";
    bars.plan.style.opacity = "1";
    const mi = bars.feb[0];
    ep03D3State.fill = ctx.el("rect", { x: 550, y: ep03RY(ep03D.mi_premium), width: 120, height: 0, rx: 6, style: "fill: var(--colour-lime-gold)" });
    ep03D3State.bars = bars;
    ep03D3State.tile = ep03Tile(ctx, ctx.root, { x: 1000, y: 110, w: 480, h: 200, label: "Written premium", value: tbMoney(ep03D.mi_premium), sub: `plan ${tbMoney(ep03D.plan_premium)} · ${ep03Signed(ep03D.mi_change_pct, 1)}%` });
    ep03D3State.tile.set("amber");
    ep03D3State.group = ctx.el("g", {});
  },
  beats: [
    {
      caption: `February's MI shows premium ${tbNum(-ep03D.mi_change_pct, 1)}% short of plan: amber. The finance ledger says ${tbMoney(ep03D.finance_premium)}, the MI ${tbMoney(ep03D.mi_premium)}. What do you do first?`,
      run: (ctx) => ep03D3Ask(ctx),
    },
    {
      caption: `${tbMoney(ep03D.gap)} of policies were sold but loaded after the MI ran. Restated, premium is ${tbMoney(ep03D.finance_premium)}: ${tbNum(-ep03D.finance_change_pct, 1)}% short, inside tolerance. The tile turns green.`,
      run: async (ctx) => {
        ep03D3State.group.replaceChildren();
        const top = ep03RY(ep03D.finance_premium);
        const from = ep03RY(ep03D.mi_premium);
        await ctx.animate(ep03D3State.fill, [{ y: `${from}px`, height: "0px" }, { y: `${top}px`, height: `${from - top}px` }], { duration: 900, easing: "ease-out" });
        ep03D3State.fill.setAttribute("y", top);
        ep03D3State.fill.setAttribute("height", from - top);
        const mi = ep03D3State.bars.feb[0].amount;
        mi.setAttribute("y", from + 34);
        await Promise.all([ctx.countTo(mi, ep03D.mi_premium, ep03D.finance_premium, 900, (v) => tbMoney(v)),
          ctx.countTo(ep03D3State.tile.value, ep03D.mi_premium, ep03D.finance_premium, 900, (v) => tbMoney(v))]);
        ep03D3State.tile.sub.textContent = `plan ${tbMoney(ep03D.plan_premium)} · ${ep03Signed(ep03D.finance_change_pct, 1)}%`;
        ep03D3State.tile.set(ep03D.restated_rag);
      },
      more: `Finance ${tbMoney(ep03D.finance_premium)} − MI ${tbMoney(ep03D.mi_premium)} = ${tbMoney(ep03D.gap)}, all from policies sold in the last days of February and loaded in March. Restated premium against plan: ${tbMoney(ep03D.finance_premium)} ÷ ${tbMoney(ep03D.plan_premium)} − 1 = ${ep03Signed(ep03D.finance_change_pct, 1)}%, inside the ±${ep03D.tolerance_pct}% tolerance. A price change made on the amber tile would have answered a problem that did not exist.`,
    },
    {
      caption: "A trigger is a reason to look, not an answer. Check the data first, then whether the move is beyond noise, then find the cause and act.",
      run: async (ctx) => {
        const steps = ["1 · check the data", "2 · beyond noise?", "3 · find the cause, act"];
        for (const [i, t] of steps.entries()) await sceneFadeIn(ctx, ep03Chip(ctx, ctx.root, t, 1240, 400 + i * 90, i === 0 ? "var(--colour-lime-gold)" : "var(--colour-teal)", 480), 350);
      },
    },
  ],
};
