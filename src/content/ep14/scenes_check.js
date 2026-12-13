/**
 * scenes_check.js — Episode 14, decision 1: two more claims, 1.4m and 0.6m, stand in the same
 * 1m xs 1m layer. The learner works out the total recovery before the slices are coloured.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney } from "../shared/tiny_book_draw.js";
import { ep14Backdrop, ep14Mil, ep14LayerName, ep14Tone, ep14Tower, ep14Column, ep14Paint } from "./ep14_world.js";

const ep14D1Re = bibleFigures.scenarios.reinsurance;
const ep14D1C = bibleFigures.ep14.claims;
const ep14D1Layer = ep14LayerName(ep14D1Re.limit, ep14D1Re.retention);
const ep14D1Answer = "right";
const ep14D1Options = [
  { id: "right", label: `${ep14Mil(ep14D1C.total_recovery)} in all` },
  { id: "limit", label: `${ep14Mil(ep14D1Re.limit)} in all` },
  { id: "whole", label: `${ep14Mil(ep14D1C.total_claims)} in all` },
  { id: "none", label: "Nothing at all" },
].map((o, i) => ({ ...o, x: 90 + i * 360, y: 584, width: 340, height: 84 }));
const ep14D1Hints = {
  limit: `The layer pays only the part of each claim above ${ep14Mil(ep14D1Re.retention, 0)}. Does the larger claim use all ${ep14Mil(ep14D1Re.limit, 0)} of it?`,
  whole: "The retention comes first on every claim: you keep the first slice of each one.",
  none: `One claim is above the ${ep14Mil(ep14D1Re.retention, 0)} retention. Which part of it is the layer's?`,
};
const ep14D1State = { columns: [], group: null, notes: [], totals: [] };

/** Two towers (retention and layer), each with its claim standing in it, and the notes hidden. */
function ep14D1Setup(ctx) {
  ep14Backdrop(ctx);
  sceneText(ctx, ctx.root, `Two claims this year, the same layer ${ep14D1Layer}`, 800, 90, { anchor: "middle", size: 32 });
  const bands = (labels) => [
    { from: 0, to: ep14D1Re.retention, label: labels ? `Retention ${ep14Mil(ep14D1Re.retention, 0)}` : "", tone: ep14Tone.you },
    { from: ep14D1Re.retention, to: ep14D1Re.retention + ep14D1Re.limit, label: labels ? `Layer ${ep14D1Layer}` : "", tone: ep14Tone.re },
  ];
  ep14D1State.columns = ep14D1C.rows.map((row, i) => {
    const x = 240 + i * 520;
    const tower = ep14Tower(ctx, ctx.root, { x, base: 500, w: 260, scale: 140, max: 2e6, ticks: i === 0 ? [0, 1e6, 2e6] : [],
      bands: bands(i === 0), labelX: x + 290, size: 24 });
    for (const band of tower.bands) band.style.opacity = "1";
    sceneText(ctx, ctx.root, `Claim ${ep14Mil(row.claim)}`, x + 130, tower.y(row.claim) - 18, { anchor: "middle", size: 28, tone: "claims" });
    const column = ep14Column(ctx, ctx.root, { x: x + 50, base: 500, w: 160, scale: 140, claim: row.claim,
      cuts: [ep14D1Re.retention, ep14D1Re.retention + ep14D1Re.limit] });
    const note = sceneText(ctx, ctx.root, `recovery ${ep14Mil(row.recovery)} · you keep ${ep14Mil(row.net)}`, x + 130, 560, { anchor: "middle", size: 26 });
    note.style.opacity = "0";
    ep14D1State.notes[i] = note;
    return column;
  });
  ep14D1State.totals = [
    [`Recovery ${ep14Mil(ep14D1C.total_recovery)}`, "re"], [`You keep ${ep14Mil(ep14D1C.total_net)}`, "you"],
  ].map(([text, tone], i) => {
    const node = sceneText(ctx, ctx.root, text, 1170, 260 + i * 70, { size: 32, tone });
    node.style.opacity = "0";
    return node;
  });
  ep14D1State.group = ctx.el("g", { class: "ep14-d1-choice" });
}

/** Ask until the learner finds the total recovery. */
async function ep14D1Ask(ctx) {
  for (;;) {
    ep14D1State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep14D1State.group, prompt: "How much does the reinsurer pay in total?",
      options: ep14D1Options, answer: ep14D1Answer });
    if (chosen === ep14D1Answer) return;
    ctx.hint(ep14D1Hints[chosen], 4500);
    await ctx.wait(4500);
  }
}

const [ep14D1Big, ep14D1Small] = ep14D1C.rows;

/** Episode 14, decision 1. */
export const ep14Decision1 = {
  id: "ep14-d1",
  title: "Two more claims",
  kind: "decision",
  setup: ep14D1Setup,
  beats: [
    {
      caption: `Two more claims reach the same ${ep14D1Layer} layer: ${ep14Mil(ep14D1Big.claim)} and ${ep14Mil(ep14D1Small.claim)}. How much does the reinsurer pay in total?`,
      run: (ctx) => ep14D1Ask(ctx),
    },
    {
      caption: `${ep14Mil(ep14D1Big.claim)}: the layer pays the ${ep14Mil(ep14D1Big.recovery)} above the retention. ${ep14Mil(ep14D1Small.claim)}: below the retention, so nothing. Recovery ${ep14Mil(ep14D1C.total_recovery)}; you keep ${ep14Mil(ep14D1C.total_net)}.`,
      run: async (ctx) => {
        ep14D1State.group.replaceChildren();
        const [big, small] = ep14D1State.columns;
        await ep14Paint(ctx, big.slices[0], ep14Tone.you);
        await ep14Paint(ctx, big.slices[1], ep14Tone.re);
        await sceneFadeIn(ctx, ep14D1State.notes[0], 300);
        await ep14Paint(ctx, small.slices[0], ep14Tone.you);
        await sceneFadeIn(ctx, ep14D1State.notes[1], 300);
        for (const node of ep14D1State.totals) await sceneFadeIn(ctx, node, 300);
      },
      more: {
        title: "Each claim on its own",
        text: [
          "An excess-of-loss layer looks at each claim separately; small claims never add up to reach it.",
          `${tbMoney(ep14D1Big.claim)} − ${tbMoney(ep14D1Re.retention)} = ${tbMoney(ep14D1Big.recovery)}, less than the ${tbMoney(ep14D1Re.limit)} limit, so the recovery is ${tbMoney(ep14D1Big.recovery)} and you keep ${tbMoney(ep14D1Big.net)}.`,
          `${tbMoney(ep14D1Small.claim)} is below the ${tbMoney(ep14D1Re.retention)} retention: recovery 0, you keep ${tbMoney(ep14D1Small.net)}.`,
          `Together: claims ${tbMoney(ep14D1C.total_claims)}, recovery ${tbMoney(ep14D1C.total_recovery)}, kept ${tbMoney(ep14D1Big.net)} + ${tbMoney(ep14D1Small.net)} = ${tbMoney(ep14D1C.total_net)}.`,
        ],
      },
    },
  ],
};
