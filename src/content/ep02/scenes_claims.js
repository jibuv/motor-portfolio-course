/**
 * scenes_claims.js — Episode 2, scene 2: claims stacking. The year's incurred claims build as
 * a tower by stage (paid, case reserves, IBNR), then the same total as a second tower by type
 * (attritional, large, catastrophe).
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney } from "../shared/tiny_book_draw.js";
import { formulaBuild } from "../../interfaces/formula/formula_draw.js";
import { ep02Ledger, ep02Formula } from "./ep02_world.js";

const ep02Cs = bibleFigures.ep02.claims_split;
const ep02TowerBase = 600;
const ep02TowerScale = 440 / ep02Cs.total;

/**
 * One tower: blocks stacked from the base, each with a label joined by a short leader line.
 *
 * @param {Object} ctx The scene context.
 * @param {number} x Left edge of the tower.
 * @param {string} title Heading above it.
 * @param {Array<{amount: number, name: string, style: string, labelY?: number}>} blocks Bottom first.
 * @returns {{title: Element, blocks: Object[]}} Handles; everything starts hidden.
 */
function ep02Tower(ctx, x, title, blocks) {
  const head = sceneText(ctx, ctx.root, title, x + 110, 120, { anchor: "middle", size: 28 });
  head.style.opacity = "0";
  let top = ep02TowerBase;
  const out = blocks.map((b) => {
    const h = b.amount * ep02TowerScale;
    top -= h;
    const rect = ctx.el("rect", { x, y: top + h, width: 220, height: 0, style: b.style });
    const label = ctx.el("g", { style: "opacity: 0" });
    const ly = b.labelY ?? top + h / 2;
    ctx.el("line", { x1: x + 228, y1: top + h / 2, x2: x + 262, y2: ly - 8, class: "scene-line" }, label);
    sceneText(ctx, label, b.name, x + 272, ly, { size: 26 });
    sceneText(ctx, label, tbMoney(b.amount), x + 272, ly + 32, { size: 26, tone: "claims" });
    return { rect, label, top, h };
  });
  return { title: head, blocks: out };
}

/** Grow one block up from its bottom edge, then show its label. */
async function ep02Grow(ctx, block, ms = 700) {
  await ctx.animate(block.rect, [{ y: `${block.top + block.h}px`, height: "0px" }, { y: `${block.top}px`, height: `${block.h}px` }],
    { duration: ms, easing: "ease-out" });
  block.rect.setAttribute("y", block.top);
  block.rect.setAttribute("height", block.h);
  await sceneFadeIn(ctx, block.label, 300);
}

const ep02ClaimsState = { stage: null, type: null, sum: null, steady: null };

/** Scene 2 picture: two empty towers and a hidden sum. */
function ep02ClaimsSetup(ctx) {
  ep02Ledger(ctx);
  const fill = (opacity) => `fill: var(--tone-claims); opacity: ${opacity}; stroke: #0F3B2E; stroke-width: 2`;
  ep02ClaimsState.stage = ep02Tower(ctx, 200, "By stage", [
    { amount: ep02Cs.paid, name: "Paid", style: fill(1) },
    { amount: ep02Cs.case_reserves, name: "Case reserves", style: fill(0.7) },
    { amount: ep02Cs.ibnr, name: "IBNR", style: "fill: rgba(255, 79, 109, 0.25); stroke: var(--tone-claims); stroke-width: 3; stroke-dasharray: 9 6" },
  ]);
  ep02ClaimsState.type = ep02Tower(ctx, 900, "By type", [
    { amount: ep02Cs.attritional, name: "Attritional", style: fill(0.55), labelY: 430 },
    { amount: ep02Cs.large, name: "Large", style: fill(0.85), labelY: 262 },
    { amount: ep02Cs.catastrophe, name: "Catastrophe", style: fill(1), labelY: 172 },
  ]);
  ep02ClaimsState.sum = ep02Formula(ctx, ctx.root, [[tbMoney(ep02Cs.paid), "claims"], ["+"], [tbMoney(ep02Cs.case_reserves), "claims"], ["+"],
    [tbMoney(ep02Cs.ibnr), "claims"], ["="], [tbMoney(ep02Cs.total), "claims"]], { x: 560, y: 652, size: 38 });
  ep02ClaimsState.steady = ctx.el("g", { style: "opacity: 0" });
  const brace = (y1, y2, text, tone) => {
    const style = `fill: none; stroke: ${tone}; stroke-width: 4; stroke-linecap: round`;
    ctx.el("polyline", { points: `${876},${y1 + 2} ${862},${y1 + 2} ${862},${y2 - 2} ${876},${y2 - 2}`, style }, ep02ClaimsState.steady);
    const node = sceneText(ctx, ep02ClaimsState.steady, text, 848, (y1 + y2) / 2 + 9, { anchor: "end", size: 26 });
    node.style.fill = tone;
  };
  const topAttritional = ep02TowerBase - ep02Cs.attritional * ep02TowerScale;
  brace(ep02TowerBase - ep02Cs.total * ep02TowerScale, topAttritional, "swing year to year", "var(--colour-amber)");
  brace(topAttritional, ep02TowerBase, "the steady signal", "var(--colour-lime-gold)");
}

/** Episode 2, scene 2. */
export const ep02Scene2 = {
  id: "ep02-s2",
  title: "Claims stacking",
  kind: "film",
  setup: ep02ClaimsSetup,
  beats: [
    {
      caption: `Incurred claims are the year's full claims cost as best known today. They start with what has already been paid: ${tbMoney(ep02Cs.paid)}.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep02ClaimsState.stage.title, 300); await ep02Grow(ctx, ep02ClaimsState.stage.blocks[0], 900); },
    },
    {
      caption: `Then case reserves, the claims team's estimates for known claims still open: ${tbMoney(ep02Cs.case_reserves)}. Then IBNR from reserving, for claims not yet reported: ${tbMoney(ep02Cs.ibnr)}.`,
      run: async (ctx) => { await ep02Grow(ctx, ep02ClaimsState.stage.blocks[1]); await ep02Grow(ctx, ep02ClaimsState.stage.blocks[2]); },
      more: "Paid claims are money already sent. A case reserve is the claims handler's estimate of what an open claim will still cost. IBNR (incurred but not reported) is reserving's estimate for accidents that have happened but that nobody has told the insurer about yet. Only the paid part is certain; the other two are estimates that will change as claims settle.",
    },
    {
      caption: `Paid plus case reserves plus IBNR gives incurred claims: ${tbMoney(ep02Cs.paid)} + ${tbMoney(ep02Cs.case_reserves)} + ${tbMoney(ep02Cs.ibnr)} = ${tbMoney(ep02Cs.total)}, the Tiny Book's claims for the year.`,
      run: (ctx) => formulaBuild(ctx, ep02ClaimsState.sum.drawing, ep02ClaimsState.sum.ids, { each: 320 }),
    },
    {
      caption: "The same total by type. Attritional claims are the many everyday ones; large claims are rare and costly; catastrophe claims come from one event damaging many cars.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep02ClaimsState.type.title, 300);
        for (const block of ep02ClaimsState.type.blocks) await ep02Grow(ctx, block, 600);
      },
      more: { text: [
        `Attritional claims: ${tbMoney(ep02Cs.attritional)}, the many small and medium claims of an ordinary year. Large claims: ${tbMoney(ep02Cs.large)}, a handful of very costly claims, often serious injuries, above a size the book agrees in advance. Catastrophe claims: ${tbMoney(ep02Cs.catastrophe)}, many cars damaged by one event such as a flood or a hailstorm.`,
        `Check: ${tbMoney(ep02Cs.attritional)} + ${tbMoney(ep02Cs.large)} + ${tbMoney(ep02Cs.catastrophe)} = ${tbMoney(ep02Cs.total)}, the same incurred total as the first tower.`,
      ] },
    },
    {
      caption: "Large and catastrophe claims swing from year to year, so they are reported apart. Attritional claims are the steady signal to watch.",
      run: (ctx) => sceneFadeIn(ctx, ep02ClaimsState.steady, 500),
      more: "Two large claims more or fewer can move a small book's loss ratio by several points, so a manager reads the attritional loss ratio for the trend and the large and catastrophe claims as separate lines. Claims handling costs (the claims team, lawyers, loss adjusters) are part of the claims cost too: say whether a loss ratio includes them.",
    },
  ],
};
