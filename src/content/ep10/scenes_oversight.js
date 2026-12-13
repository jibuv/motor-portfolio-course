/**
 * scenes_oversight.js — Episode 10, scene 8 and decision 4: delegated authority (a partner who
 * prices, sells or settles claims in the insurer's name within written limits), the four parts of
 * oversight, a file audit of three partners, and what weak oversight costs one of them.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbNum, tbArrow } from "../shared/tiny_book_draw.js";
import { ep10Backdrop, ep10Sum, ep10FadeAll } from "./ep10_world.js";

const ep10Au = bibleFigures.ep10.authority;
const ep10Rows = bibleFigures.ep10.scorecard.rows;
const ep10Outside = { a: [12, 36], b: [3, 9, 14, 22, 27, 31, 38, 44, 47], c: [] };
const ep10OvState = { boxes: [], tools: [], blocks: [], dots: {}, group: null, sums: [], note: null };

/** A framed box with a title and lines of text, hidden. */
function ep10Box(ctx, x, y, w, h, title, lines, tone) {
  const g = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x, y, width: w, height: h, rx: 20, style: `fill: rgba(255,255,255,0.05); stroke: ${tone}; stroke-width: 3` }, g);
  sceneText(ctx, g, title, x + w / 2, y + 52, { anchor: "middle", size: 30 });
  lines.forEach((l, i) => sceneText(ctx, g, l, x + w / 2, y + 104 + i * 38, { anchor: "middle", size: 23 }));
  return g;
}

/** Fifty dots in a block for one partner; the outside ones are drawn teal and turn red later. */
function ep10DotBlock(ctx, parent, key, x, y) {
  const row = ep10Rows.find((r) => r.key === key);
  const g = ctx.el("g", { style: "opacity: 0" }, parent);
  sceneText(ctx, g, row.name, x + 150, y - 28, { anchor: "middle", size: 28 });
  const dots = [];
  for (let i = 0; i < 50; i += 1) {
    dots.push(ctx.el("circle", { cx: x + 17 + (i % 10) * 34, cy: y + 17 + Math.floor(i / 10) * 34, r: 11, style: "fill: var(--colour-teal); opacity: 0.8" }, g));
  }
  const label = sceneText(ctx, g, `${row.audit_outside} of ${ep10Au.sample} outside authority: ${tbPct(row.audit_outside_pct, 0)}`, x + 150, y + 215, { anchor: "middle", size: 24, tone: row.audit_outside > 5 ? "claims" : undefined });
  return { g, dots, key, label };
}

/** Scene 8: the three-box picture, the four tools and the three audited blocks. */
function ep10AuthSetup(ctx) {
  ep10Backdrop(ctx);
  const tone = "var(--colour-teal)";
  ep10OvState.boxes = [ep10Box(ctx, 80, 190, 360, 200, "The insurer", ["still carries the risk", "and the responsibility"], tone),
    ep10Box(ctx, 620, 190, 360, 200, "The partner", ["quotes, sells,", "settles claims"], "var(--colour-amber)"),
    ep10Box(ctx, 1160, 190, 360, 200, "Customers", ["buy and claim", "in the insurer's name"], tone)];
  const frame = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: 596, y: 166, width: 408, height: 248, rx: 28, style: "fill: none; stroke: var(--colour-amber); stroke-width: 3; stroke-dasharray: 10 8" }, frame);
  sceneText(ctx, frame, "within limits written down", 800, 450, { anchor: "middle", size: 28, tone: "sun" });
  tbArrow(ctx, frame, 450, 290, 610, 290, "plan");
  tbArrow(ctx, frame, 990, 290, 1150, 290, "plan");
  sceneText(ctx, frame, "hands over", 530, 262, { anchor: "middle", size: 22, cls: "scene-note" });
  sceneText(ctx, frame, "acts for you", 1070, 262, { anchor: "middle", size: 22, cls: "scene-note" });
  ep10OvState.boxes.push(frame);
  ep10OvState.tools = [["Limits in writing", ["what the partner may", "price, sell or settle"]], ["Regular reports", ["policies, claims and", "prices, every month"]], ["File audits", ["check a sample of", "files against the limits"]], ["Review and act", ["tighten, retrain or", "withdraw authority"]]]
    .map(([t, l], i) => ep10Box(ctx, 60 + i * 380, 280, 340, 220, t, l, "var(--colour-amber)"));
  ep10OvState.blocks = ["a", "b", "c"].map((k, i) => ep10DotBlock(ctx, ctx.root, k, 150 + i * 470, 250));
}

/** Turn the outside dots of a partner red, one by one. */
async function ep10Mark(ctx, block) {
  for (const i of ep10Outside[block.key]) {
    block.dots[i].style.fill = "var(--tone-claims)";
    block.dots[i].style.opacity = "1";
    await ctx.animate(block.dots[i], [{ transform: "scale(1)" }, { transform: "scale(1.5)" }, { transform: "scale(1)" }], { duration: 250 });
  }
}

/** Episode 10, scene 8. */
export const ep10Scene8 = {
  id: "ep10-s8",
  title: "Authority you hand over",
  kind: "film",
  setup: ep10AuthSetup,
  beats: [
    {
      caption: "Delegated authority lets a partner price, sell or settle claims in your name, within written limits. The partner acts; the risk and the responsibility stay with you.",
      run: (ctx) => ep10FadeAll(ctx, ep10OvState.boxes, 450),
      more: "A partner with delegated authority makes decisions you would otherwise make: quoting prices, accepting risks, or paying claims up to an agreed amount. It speeds things up and lowers cost, but every decision binds the insurer. That is why the limits are written down and why the insurer must check that they are kept.",
    },
    {
      caption: "Oversight has four parts: limits in writing, regular reports, audits of a sample of files, and a review that acts on what it finds. Without all four, authority is trust alone.",
      run: async (ctx) => {
        for (const g of ep10OvState.boxes) await sceneFadeOut(ctx, g, 200);
        await ep10FadeAll(ctx, ep10OvState.tools, 400);
      },
    },
    {
      caption: `Audit a sample of ${ep10Au.sample} files from each partner. ${ep10Au.partner} has ${ep10Au.outside} outside its authority, ${tbPct(ep10Au.outside_pct, 0)}. ${ep10Rows[0].name} has ${ep10Rows[0].audit_outside}, ${tbPct(ep10Rows[0].audit_outside_pct, 0)}; ${ep10Rows[2].name} none.`,
      run: async (ctx) => {
        for (const g of ep10OvState.tools) await sceneFadeOut(ctx, g, 200);
        await ep10FadeAll(ctx, ep10OvState.blocks.map((b) => b.g), 350);
        for (const b of ep10OvState.blocks) await ep10Mark(ctx, b);
      },
      more: `Each dot is one file checked against the written limits. Teal passed; red was outside authority. ${ep10Au.partner}: ${ep10Au.outside} ÷ ${ep10Au.sample} = ${tbPct(ep10Au.outside_pct, 0)}. ${ep10Rows[0].name}: ${ep10Rows[0].audit_outside} ÷ ${ep10Au.sample} = ${tbPct(ep10Rows[0].audit_outside_pct, 0)}. A sample is cheaper than checking everything, and it works because a partner that knows files may be pulled keeps to the limits. The audit result becomes one more column on the scorecard.`,
    },
  ],
};

const ep10D4Options = [
  { id: "ignore", label: `Leave it: ${ep10Au.partner}'s volume is high and its quotes are quick`, x: 200, y: 400, width: 1200, height: 76 },
  { id: "cancel", label: "Cancel the agreement today", x: 200, y: 490, width: 1200, height: 76 },
  { id: "fix", label: "Require a fix: tighter limits, monthly reports, a repeat audit", x: 200, y: 580, width: 1200, height: 76 },
];
const ep10D4Hints = {
  ignore: `Those quotes are ${ep10Au.underprice_pct}% under the agreed guide, ${tbMoney(ep10Au.short_each)} short on each policy. What does that do to a combined ratio already at ${tbNum(ep10Rows[1].combined_pct, 1)}?`,
  cancel: `Ending the deal loses all ${tbMoney(ep10Rows[1].premium)} of premium and strands its customers, without a chance to fix the cause. What step comes before that?`,
};

/** Decision 4: Partner B's block with the outside files red, a line of fact, and the sums. */
function ep10D4Setup(ctx) {
  ep10Backdrop(ctx);
  const block = ep10DotBlock(ctx, ctx.root, "b", 150, 150);
  block.g.style.opacity = "1";
  for (const i of ep10Outside.b) block.dots[i].style.fill = "var(--tone-claims)";
  sceneText(ctx, ctx.root, `${ep10Au.partner}'s audit: ${ep10Au.outside} of ${ep10Au.sample} quotes were ${ep10Au.underprice_pct}% under the agreed guide.`, 560, 215, { size: 28 });
  sceneText(ctx, ctx.root, `It prices on its own authority; its scorecard shows a loss of ${tbMoney(-ep10Au.result)}.`, 560, 265, { size: 28 });
  const at = { x: 940, size: 36, tone: "claims" };
  ep10OvState.sums = [
    ep10Sum(ctx, "ep10ua", [tbMoney(ep10Au.policies), "×", tbPct(ep10Au.outside_pct, 0), "=", tbMoney(ep10Au.policies_outside)], { ...at, y: 360, label: "policies priced short" }),
    ep10Sum(ctx, "ep10ub", [tbMoney(ep10Au.policies_outside), "×", tbMoney(ep10Au.short_each), "=", tbMoney(ep10Au.premium_short)], { ...at, y: 430, label: "premium lost" }),
  ];
  ep10OvState.note = sceneText(ctx, ctx.root, "Authority is trust with checking: audit, act, and re-audit.", 800, 560, { anchor: "middle", size: 32, tone: "sun" });
  ep10OvState.note.style.opacity = "0";
  ep10OvState.group = ctx.el("g", {});
}

/** Ask until the learner asks for a fix with a repeat audit. */
async function ep10D4Ask(ctx) {
  for (;;) {
    ep10OvState.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep10OvState.group, prompt: "What do you do?", options: ep10D4Options, answer: "fix" });
    if (chosen === "fix") return;
    ctx.hint(ep10D4Hints[chosen], 5000);
    await ctx.wait(5000);
  }
}

/** Episode 10, decision 4. */
export const ep10Decision4 = {
  id: "ep10-d4",
  title: "The audit finding",
  kind: "decision",
  setup: ep10D4Setup,
  beats: [
    {
      caption: `The audit finds ${ep10Au.outside} of ${ep10Au.sample} of ${ep10Au.partner}'s files, ${tbPct(ep10Au.outside_pct, 0)}, priced ${ep10Au.underprice_pct}% under the agreed guide. What do you do?`,
      run: (ctx) => ep10D4Ask(ctx),
    },
    {
      caption: `${tbPct(ep10Au.outside_pct, 0)} of ${tbMoney(ep10Au.policies)} policies is ${tbMoney(ep10Au.policies_outside)}, each ${tbMoney(ep10Au.short_each)} short: ${tbMoney(ep10Au.premium_short)} of premium lost, most of the ${tbMoney(-ep10Au.result)} loss.`,
      run: async (ctx) => { ep10OvState.group.replaceChildren(); for (const s of ep10OvState.sums) await s.build(ctx); },
      more: `Average premium ${ep10Rows[1].avg_premium} × ${ep10Au.underprice_pct}% = ${tbMoney(ep10Au.short_each)} short on each file outside the guide. Files outside: ${tbMoney(ep10Au.policies)} × ${tbPct(ep10Au.outside_pct, 0)} = ${tbMoney(ep10Au.policies_outside)} policies, taking the sample as typical. ${tbMoney(ep10Au.policies_outside)} × ${tbMoney(ep10Au.short_each)} = ${tbMoney(ep10Au.premium_short)}. Against the loss of ${tbMoney(-ep10Au.result)}, the missing premium explains most of it.`,
    },
    {
      caption: "Set tighter limits, ask for monthly reports and audit again in a few months. If the breaches continue, withdraw the authority. Weak oversight lets the problem run for years.",
      run: (ctx) => sceneFadeIn(ctx, ep10OvState.note, 500),
    },
  ],
};
