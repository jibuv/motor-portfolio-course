/**
 * scenes_tools.js — Episode 9, scene 5 and decisions 1-2: three tools at the gate (a loading
 * that grows the price, an excess that trims small claims, a decline that turns the risk away),
 * the choice for the 110% group, and matching three cases to the right tool by drag.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbPct, tbNum } from "../shared/tiny_book_draw.js";
import { formulaBuild } from "../../interfaces/formula/formula_draw.js";
import { ep09Eq, ep09Gate, ep09Risk } from "./ep09_world.js";

const ep09T = bibleFigures.ep09.tools;
const ep09Claims = [120, 260, 90, 420, 180, 60, 300, 150];
const ep09S5State = { panels: [], price: null, eq: null, excess: [], line: null, gate: null, risk: null };

/** Scene 5 picture: three panels with their titles; parts hidden. */
function ep09S5Setup(ctx) {
  ep09S5State.panels = [["Loading", "amber"], ["Excess change", "teal"], ["Decline", "ember"]].map(([name, colour], i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    const x = 70 + i * 495;
    ctx.el("rect", { x, y: 90, width: 470, height: 560, rx: 18, style: `fill: rgba(255,255,255,0.04); stroke: var(--colour-${colour}); stroke-width: 3` }, g);
    sceneText(ctx, g, name, x + 235, 140, { anchor: "middle", size: 32 }).style.fill = `var(--colour-${colour})`;
    return g;
  });
  const p0 = ep09S5State.panels[0];
  ctx.el("rect", { x: 120, y: 420, width: 110, height: 200, rx: 8, style: "fill: var(--tone-premium)" }, p0);
  sceneText(ctx, p0, "price", 175, 405, { anchor: "middle", size: 22 });
  ep09S5State.price = ctx.el("rect", { x: 300, y: 620 - 200 * ep09T.breakeven_factor, width: 110, height: 200 * ep09T.breakeven_factor, rx: 8, style: "fill: var(--colour-amber); opacity: 0" }, p0);
  sceneText(ctx, p0, `+${tbNum(ep09T.breakeven_loading_pct, 1)}%`, 355, 620 - 200 * ep09T.breakeven_factor - 14, { anchor: "middle", size: 24 }).style.fill = "var(--colour-amber)";
  ep09S5State.eq = ep09Eq(ctx, p0, [`${ep09T.rule_lr_pct}`, "÷", `${ep09T.target_lr_pct}`, "=", [tbNum(ep09T.breakeven_factor, 3), "families"]], { x: 305, y: 220, size: 40, align: "centre", prefix: "l" });
  const p1 = ep09S5State.panels[1];
  ep09S5State.excess = ep09Claims.map((v, i) => {
    const h = v * 0.6;
    ctx.el("rect", { x: 600 + i * 52, y: 600 - h, width: 40, height: h, rx: 4, style: "fill: var(--tone-claims)" }, p1);
    return ctx.el("rect", { x: 600 + i * 52, y: 600 - Math.min(h, 90), width: 40, height: Math.min(h, 90), rx: 4, style: "fill: var(--colour-teal); opacity: 0" }, p1);
  });
  ep09S5State.line = ctx.el("g", { style: "opacity: 0" }, p1);
  ctx.el("line", { x1: 585, y1: 510, x2: 1025, y2: 510, style: "stroke: var(--colour-teal); stroke-width: 3; stroke-dasharray: 10 6" }, ep09S5State.line);
  sceneText(ctx, ep09S5State.line, "excess: the customer pays this part", 805, 230, { anchor: "middle", size: 22 });
  sceneText(ctx, ep09S5State.line, "of each claim (illustrative)", 805, 260, { anchor: "middle", size: 22 });
  const p2 = ep09S5State.panels[2];
  ep09S5State.gate = ep09Gate(ctx, p2, { x: 1300, top: 330, bottom: 500 });
  ep09S5State.risk = ep09Risk(ctx, p2, { x: 1110, y: 415, tone: "young" });
  sceneText(ctx, p2, "no premium, no claims", 1295, 600, { anchor: "middle", size: 24 }).style.fill = "var(--colour-ember)";
}

/** Episode 9, scene 5. */
export const ep09Scene5 = {
  id: "ep09-s5",
  title: "Three tools",
  kind: "film",
  setup: ep09S5Setup,
  beats: [
    {
      caption: `A loading prices the risk instead of refusing it. To break even at ${ep09T.rule_lr_pct}%, claims must fall to ${ep09T.target_lr_pct}% of the price: ${ep09T.rule_lr_pct} ÷ ${ep09T.target_lr_pct} = ${tbNum(ep09T.breakeven_factor, 3)}, a loading of ${tbNum(ep09T.breakeven_loading_pct, 1)}%.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep09S5State.panels[0], 400);
        await formulaBuild(ctx, ep09S5State.eq.drawing, ep09S5State.eq.ids, { each: 200 });
        await sceneFadeIn(ctx, ep09S5State.price, 500);
      },
      more: `Break even means claims plus the 30 of running costs use up the whole price, so claims may be ${ep09T.target_lr_pct}% of it. Today claims are ${ep09T.rule_lr_pct} for every 100 of price; the price must become ${ep09T.rule_lr_pct} ÷ 0.${ep09T.target_lr_pct} = ${tbNum(ep09T.breakeven_factor * 100, 1)}, which is ${tbNum(ep09T.breakeven_loading_pct, 1)}% more. Even then the book only breaks even on these risks, and many customers would leave at that price.`,
    },
    {
      caption: "An excess change makes customers pay the first part of every claim. It trims many small claims away; it barely touches the large ones.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep09S5State.panels[1], 400);
        await sceneFadeIn(ctx, ep09S5State.line, 400);
        for (const part of ep09S5State.excess) await sceneFadeIn(ctx, part, 120);
      },
      more: "The teal part of each claim is what a higher excess moves to the customer. A small claim may vanish altogether, because a customer rarely claims for less than the excess; a large claim loses only the same fixed amount. So an excess works on groups whose problem is many small claims, and does little for a group with expensive ones.",
    },
    {
      caption: "A decline refuses the risk outright: no premium, no claims. It suits risks outside the appetite, or risks no fair, sellable price can carry.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep09S5State.panels[2], 400);
        await ep09S5State.gate.set(ctx, "closed");
        await ep09S5State.risk.move(ctx, 1225, 415, 500);
        await ep09S5State.risk.move(ctx, 1120, 560, 500);
      },
    },
  ],
};

const ep09D1Options = [
  { id: "loading", label: `Load their price by ${tbNum(ep09T.breakeven_loading_pct, 1)}%`, x: 200, y: 330, width: 1200, height: 80 },
  { id: "excess", label: "Raise their excess", x: 200, y: 430, width: 1200, height: 80 },
  { id: "decline", label: "Add the decline rule", x: 200, y: 530, width: 1200, height: 80 },
];
const ep09D1Hints = {
  loading: `A ${tbNum(ep09T.breakeven_loading_pct, 1)}% loading only breaks even, and would drive most of them away. Is there a fair, sellable price at all?`,
  excess: `An excess trims small claims. It cannot close a gap of ${ep09T.gap_pts} points on a loss ratio of ${ep09T.rule_lr_pct}%.`,
};
const ep09D1State = { group: null };

/** Ask until the learner chooses the decline. */
async function ep09D1Ask(ctx) {
  for (;;) {
    ep09D1State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep09D1State.group, prompt: "Decline, loading or excess?", options: ep09D1Options, answer: "decline" });
    if (chosen === "decline") return;
    ctx.hint(ep09D1Hints[chosen], 5000);
    await ctx.wait(5000);
  }
}

/** Episode 9, decision 1. */
export const ep09Decision1 = {
  id: "ep09-d1",
  title: "Decline, loading or excess?",
  kind: "decision",
  setup: (ctx) => {
    sceneText(ctx, ctx.root, `The ${bibleFigures.ep09.rule.share_pct}% group: loss ratio ${tbPct(ep09T.rule_lr_pct, 0)}, ${ep09T.gap_pts} points above break-even`, 800, 170, { anchor: "middle", size: 32 });
    sceneText(ctx, ctx.root, `break-even loading +${tbNum(ep09T.breakeven_loading_pct, 1)}%; its claims are not mostly small ones`, 800, 230, { anchor: "middle", size: 28, tone: "plan" });
    ep09D1State.group = ctx.el("g", {});
  },
  beats: [
    {
      caption: `The ${bibleFigures.ep09.rule.share_pct}% group runs at ${ep09T.rule_lr_pct}%. Add a decline rule, a loading, or an excess change?`,
      run: (ctx) => ep09D1Ask(ctx),
    },
    {
      caption: "Decline: no fair price carries these risks, and an excess cannot close the gap. Write down why, and review the rule's results every quarter.",
      run: async (ctx) => {
        ep09D1State.group.replaceChildren();
        const gate = ep09Gate(ctx, ctx.root, { x: 800, top: 300, bottom: 470 });
        const risk = ep09Risk(ctx, ctx.root, { x: 420, y: 385, r: 24, tone: "claims" });
        sceneText(ctx, risk.g, `${ep09T.rule_lr_pct}%`, 0, -38, { anchor: "middle", size: 26, tone: "claims" });
        const stamp = sceneText(ctx, ctx.root, "Decline rule added, with its reason and a review date", 800, 600, { anchor: "middle", size: 36 });
        stamp.style.fill = "var(--colour-ember)";
        stamp.style.opacity = "0";
        await gate.set(ctx, "closed");
        await risk.move(ctx, 730, 385, 600);
        await risk.move(ctx, 560, 470, 500);
        await sceneFadeIn(ctx, stamp, 500);
      },
      more: "A decline is the right tool when no price that customers would accept, and that would be fair to them, covers the risk. It must still be justified in writing (which feature, which evidence) and checked later: data improves, claims change, and a rule written for last year's problem can quietly turn away good customers this year.",
    },
  ],
};

const ep09D2Items = [
  { id: "big", label: `Needs +${tbNum(ep09T.breakeven_loading_pct, 0)}%`, x: 300, y: 205, width: 420, height: 64 },
  { id: "small", label: `Needs +${tbNum(ep09T.small_loading_pct, 0)}%`, x: 300, y: 335, width: 420, height: 64 },
  { id: "claims", label: "Many small claims", x: 300, y: 465, width: 420, height: 64 },
];
const ep09D2Targets = [
  { id: "decline", label: "Decline rule", colour: "var(--colour-ember)", x: 760, y: 160, width: 760, height: 90 },
  { id: "loading", label: "Loading", colour: "var(--colour-amber)", x: 760, y: 290, width: 760, height: 90 },
  { id: "excess", label: "Excess change", colour: "var(--colour-teal)", x: 760, y: 420, width: 760, height: 90 },
];
const ep09D2Pairs = { big: "decline", small: "loading", claims: "excess" };
const ep09D2Hints = {
  big: "A loading that large only breaks even and few would pay it: no sellable price exists.",
  small: `A ${tbNum(ep09T.small_loading_pct, 1)}% loading (${ep09T.small_lr_pct} ÷ ${ep09T.target_lr_pct}) is a modest, fair price for the extra risk. Declining would lose good customers.`,
  claims: "Many small claims is exactly what a higher excess trims.",
};
const ep09D2State = { group: null };

/** Episode 9, decision 2. */
export const ep09Decision2 = {
  id: "ep09-d2",
  title: "The right tool",
  kind: "decision",
  setup: (ctx) => { ep09D2State.group = ctx.el("g", {}); },
  beats: [
    {
      caption: `Three groups, three problems. Drag each to the tool that fits: one needs +${tbNum(ep09T.breakeven_loading_pct, 0)}% to break even, one +${tbNum(ep09T.small_loading_pct, 0)}%, one has many small claims.`,
      run: (ctx) => ctx.ask({ type: "drag", root: ep09D2State.group, prompt: "Which tool fits?", items: ep09D2Items, targets: ep09D2Targets,
        pairs: ep09D2Pairs, answer: ep09D2Pairs, hintFor: (id) => ep09D2Hints[id] }),
    },
    {
      caption: `Decline only where no fair price exists. A group needing +${tbNum(ep09T.small_loading_pct, 0)}% wants a loading; declining it, or a whole segment, throws good customers away.`,
      run: (ctx) => ctx.wait(600),
      more: `The group at ${ep09T.small_lr_pct}% needs ${ep09T.small_lr_pct} ÷ ${ep09T.target_lr_pct} = ${tbNum(ep09T.small_factor, 3)}, a ${tbNum(ep09T.small_loading_pct, 1)}% loading, to break even: a price most of its customers would still accept. Declining it would cut volume and could treat whole groups of customers unfairly when a price change would do. Rules that decline whole segments are the classic overreaction.`,
    },
  ],
};
