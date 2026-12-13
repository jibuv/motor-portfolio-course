/**
 * scenes_lead.js — Episode 3, scene 3 and decision 1: leading and lagging indicators on a time
 * line (a pulse runs from this week's new policies to the loss ratio a year later), then a
 * choice: which indicator warns first that riskier customers are arriving.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { ep03Wall, ep03Chip } from "./ep03_world.js";

/**
 * The time line: an arrow, three time marks, leading chips (teal) and lagging chips (plum).
 *
 * @param {Object} ctx The scene context.
 * @returns {{line: Element, lead: Element[], mid: Element, lag: Element[], heads: Element[], pulse: Element}} Hidden parts.
 */
function ep03Timeline(ctx) {
  const line = ctx.el("g", { style: "opacity: 0" });
  ctx.el("line", { x1: 120, y1: 420, x2: 1470, y2: 420, style: "stroke: var(--colour-paper); stroke-width: 4; opacity: 0.7" }, line);
  ctx.el("polyline", { points: "1450,406 1474,420 1450,434", style: "fill: none; stroke: var(--colour-paper); stroke-width: 4; opacity: 0.7" }, line);
  [["this week", 330], ["months later", 800], ["a year or more", 1270]].forEach(([t, x]) => {
    ctx.el("line", { x1: x, y1: 408, x2: x, y2: 432, style: "stroke: var(--colour-paper); stroke-width: 3" }, line);
    sceneText(ctx, line, t, x, 470, { anchor: "middle", size: 24, cls: "scene-note" });
  });
  const lead = [["new policies by segment", 220], ["prices this week", 300]].map(([t, y]) => ep03Chip(ctx, ctx.root, t, 330, y, "var(--colour-teal)", 380));
  const mid = ep03Chip(ctx, ctx.root, "claims reported", 800, 300, "var(--tone-claims)", 300);
  const lag = [["loss ratio settles", 220], ["final claims cost", 300]].map(([t, y]) => ep03Chip(ctx, ctx.root, t, 1270, y, "var(--colour-plum)", 340));
  const heads = [["Leading", 330, "var(--colour-teal)"], ["Lagging", 1270, "var(--colour-plum)"]].map(([t, x, c]) => {
    const node = sceneText(ctx, ctx.root, t, x, 150, { anchor: "middle", size: 40 });
    node.style.cssText += `; fill: ${c}; opacity: 0`;
    return node;
  });
  const pulse = ctx.el("circle", { cx: 120, cy: 420, r: 16, style: "fill: var(--colour-amber); opacity: 0" });
  return { line, lead, mid, lag, heads, pulse };
}

const ep03LeadState = { t: null, note: null };

/** Episode 3, scene 3. */
export const ep03Scene3 = {
  id: "ep03-s3",
  title: "Leading and lagging",
  kind: "film",
  setup: (ctx) => {
    ep03Wall(ctx);
    ep03LeadState.t = ep03Timeline(ctx);
    ep03LeadState.note = sceneText(ctx, ctx.root, "act early on leading indicators · prove with lagging ones", 800, 580, { anchor: "middle", size: 30 });
    ep03LeadState.note.style.opacity = "0";
  },
  beats: [
    {
      caption: "A leading indicator moves early: who is buying this week, in which segment, at what price. It warns you before the results change.",
      run: async (ctx) => {
        const t = ep03LeadState.t;
        await sceneFadeIn(ctx, t.line, 400);
        await sceneFadeIn(ctx, t.heads[0], 300);
        for (const c of t.lead) await sceneFadeIn(ctx, c, 300);
      },
      more: "New policies by segment show the customers the book is winning now. If a cheaper price has started to attract more young drivers, it shows in this week's new policies, long before their claims arrive. Prices and the mix of new customers are the classic leading indicators.",
    },
    {
      caption: "A lagging indicator confirms later. Loss ratios settle only as claims arrive and are paid, months or years after the policy is sold.",
      run: async (ctx) => {
        const t = ep03LeadState.t;
        t.pulse.style.opacity = "1";
        await ctx.animate(t.pulse, [{ transform: "translateX(0px)" }, { transform: "translateX(680px)" }], { duration: 1100, easing: "linear" });
        await sceneFadeIn(ctx, t.mid, 300);
        await ctx.animate(t.pulse, [{ transform: "translateX(680px)" }, { transform: "translateX(1150px)" }], { duration: 900, easing: "linear" });
        t.pulse.style.transform = "translateX(1150px)";
        await sceneFadeIn(ctx, t.heads[1], 300);
        for (const c of t.lag) await sceneFadeIn(ctx, c, 300);
      },
      more: "A policy sold today can have an accident at any time in the next year, the claim may be reported weeks later, and an injury claim can take years to settle. So a loss ratio is only firm long after the event: it tells you what happened, not what is happening.",
    },
    {
      caption: "Watch both. Leading indicators let you act early; lagging indicators prove what really happened. A dashboard with only one kind is half blind.",
      run: (ctx) => sceneFadeIn(ctx, ep03LeadState.note, 500),
    },
  ],
};

const ep03D1Answer = "mix";
const ep03D1Options = [
  { id: "lr", label: "This quarter's loss ratio for the book", x: 200, y: 300, width: 1200, height: 80 },
  { id: "mix", label: "This week's new policies, by segment", x: 200, y: 400, width: 1200, height: 80 },
  { id: "paid", label: "Claims paid so far this year", x: 200, y: 500, width: 1200, height: 80 },
];
const ep03D1Hints = {
  lr: "The loss ratio lags: new customers' claims take months to arrive, and longer to settle.",
  paid: "Paid claims lag even more than incurred ones. Look for what moves the week customers buy.",
};
const ep03D1State = { group: null, t: null };

/** Ask until the learner picks the leading indicator. */
async function ep03D1Ask(ctx) {
  for (;;) {
    ep03D1State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep03D1State.group, prompt: "Which warns you first?", options: ep03D1Options, answer: ep03D1Answer });
    if (chosen === ep03D1Answer) return;
    ctx.hint(ep03D1Hints[chosen], 4500);
    await ctx.wait(4500);
  }
}

/** Episode 3, decision 1. */
export const ep03Decision1 = {
  id: "ep03-d1",
  title: "The first warning",
  kind: "decision",
  setup: (ctx) => {
    ep03Wall(ctx);
    sceneText(ctx, ctx.root, "A rival raised young-driver prices. Riskier customers may now be choosing you.", 800, 200, { anchor: "middle", size: 32 });
    ep03D1State.group = ctx.el("g", {});
  },
  beats: [
    {
      caption: "A rival has raised young-driver prices, so riskier customers may start choosing your book. Which indicator warns you first?",
      run: (ctx) => ep03D1Ask(ctx),
    },
    {
      caption: "New policies by segment lead: a shift towards young drivers shows this week. Their claims reach the loss ratio months later, when the price is long set.",
      run: async (ctx) => {
        ep03D1State.group.replaceChildren();
        ctx.el("rect", { x: 196, y: 396, width: 1208, height: 88, rx: 18, style: "fill: none; stroke: var(--colour-teal); stroke-width: 6" });
        sceneText(ctx, ctx.root, "This week's new policies, by segment", 800, 452, { anchor: "middle", size: 34 }).style.fill = "var(--colour-teal)";
        await ctx.wait(500);
      },
      more: "Mix is the share of each segment in the book. If young drivers become a bigger share of this week's new business, the book's future loss ratio has already moved, though no claim has arrived. That is why the trading dashboard shows new business by segment every day or week, and the loss ratio monthly.",
    },
  ],
};
