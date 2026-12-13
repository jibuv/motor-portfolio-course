/**
 * scenes_layers.js — Episode 14, scenes 1-2: the vault and a 2.5m bodily-injury
 * claim (a periodic payment order behind it), then the showpiece: the claim falls through an
 * excess-of-loss tower, retention first, then the layer, then back to you; a second layer catches
 * the rest.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut, sceneWord } from "../shared/scene_draw.js";
import { tbMoney } from "../shared/tiny_book_draw.js";
import { ep14Backdrop, ep14Mil, ep14LayerName, ep14Tone, ep14Tower, ep14Column, ep14Drop, ep14Paint } from "./ep14_world.js";

const ep14Re = bibleFigures.scenarios.reinsurance;
const ep14Ppo = bibleFigures.ep14.ppo;
const ep14TowerF = bibleFigures.ep14.tower;
const ep14Result = bibleFigures.tiny_book.book.underwriting_result;
const ep14Layer1 = ep14LayerName(ep14Re.limit, ep14Re.retention);
const ep14Layer2 = ep14LayerName(ep14TowerF.second_limit, ep14TowerF.second_retention);
const ep14Times = sceneWord(Math.round(ep14Re.claim / ep14Result));

const ep14OpenState = { door: null, boxes: [], card: null, count: null, ppo: null, cols: [], compare: null };

/** Scene 1: a vault door, three boxes behind it, a claim card, a payment timeline and a comparison. */
function ep14OpenSetup(ctx) {
  ep14Backdrop(ctx);
  ep14OpenState.boxes = ["Largest loss", "Money held back", "Risks allowed"].map((label, i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    ctx.el("rect", { x: 260 + i * 380, y: 230, width: 320, height: 180, rx: 16, style: "fill: rgba(255,255,255,0.06); stroke: var(--colour-teal); stroke-width: 3" }, g);
    ctx.el("circle", { cx: 420 + i * 380, cy: 290, r: 14, style: "fill: var(--colour-amber)" }, g);
    sceneText(ctx, g, label, 420 + i * 380, 370, { anchor: "middle", size: 30 });
    return g;
  });
  const door = ctx.el("g", { style: "transform-origin: 800px 320px" });
  ctx.el("circle", { cx: 800, cy: 320, r: 230, style: "fill: #2A3A4E; stroke: var(--colour-teal); stroke-width: 8" }, door);
  ctx.el("circle", { cx: 800, cy: 320, r: 70, style: "fill: none; stroke: var(--colour-amber); stroke-width: 10" }, door);
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3;
    ctx.el("line", { x1: 800 + Math.cos(a) * 70, y1: 320 + Math.sin(a) * 70, x2: 800 + Math.cos(a) * 150, y2: 320 + Math.sin(a) * 150,
      style: "stroke: var(--colour-amber); stroke-width: 10; stroke-linecap: round" }, door);
  }
  ep14OpenState.door = door;
  const card = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: 120, y: 130, width: 560, height: 250, rx: 18, style: "fill: rgba(255,255,255,0.06); stroke: var(--tone-claims); stroke-width: 3" }, card);
  sceneText(ctx, card, "Third-party bodily injury", 400, 190, { anchor: "middle", size: 32 });
  sceneText(ctx, card, "estimated cost", 400, 240, { anchor: "middle", size: 24, cls: "scene-note" });
  ep14OpenState.count = sceneText(ctx, card, "0", 400, 330, { anchor: "middle", size: 72, tone: "claims" });
  ep14OpenState.card = card;
  ep14OpenState.ppo = ep14PpoDraw(ctx);
  const compare = ctx.el("g", { style: "opacity: 0" });
  const w = (v) => (v / ep14Re.claim) * 560;
  sceneText(ctx, compare, `This one claim: ${tbMoney(ep14Re.claim)}`, 120, 455, { size: 26, tone: "claims" });
  ctx.el("rect", { x: 120, y: 470, width: w(ep14Re.claim), height: 44, rx: 8, style: "fill: var(--tone-claims)" }, compare);
  sceneText(ctx, compare, `The whole book's underwriting result: ${tbMoney(ep14Result)}`, 120, 565, { size: 26, tone: "profit" });
  ctx.el("rect", { x: 120, y: 580, width: w(ep14Result), height: 44, rx: 8, style: "fill: var(--tone-profit)" }, compare);
  ep14OpenState.compare = compare;
}

/** The payment timeline: a lump sum, then one column per year, each the running total. */
function ep14PpoDraw(ctx) {
  const g = ctx.el("g", { style: "opacity: 0" });
  const base = 560;
  const scale = 300 / ep14Ppo.total;
  ctx.el("line", { x1: 800, y1: base, x2: 1520, y2: base, style: "stroke: var(--colour-paper); stroke-width: 2" }, g);
  ep14OpenState.cols = [];
  for (let k = 0; k <= ep14Ppo.years; k += 1) {
    const total = ep14Ppo.lump_sum + k * ep14Ppo.yearly;
    const h = total * scale;
    const col = ctx.el("rect", { x: 820 + k * 22, y: base - h, width: 16, height: h, rx: 3,
      style: `fill: ${k === 0 ? "var(--tone-claims)" : "var(--colour-amber)"}; opacity: 0` }, g);
    ep14OpenState.cols.push(col);
  }
  sceneText(ctx, g, `↑ lump sum ${tbMoney(ep14Ppo.lump_sum)}`, 816, base + 34, { size: 22, tone: "claims" });
  sceneText(ctx, g, `then ${tbMoney(ep14Ppo.yearly)} a year for ${ep14Ppo.years} years`, 1500, base - ep14Ppo.total * scale - 60, { anchor: "end", size: 22 });
  sceneText(ctx, g, `running total ${tbMoney(ep14Ppo.total)}`, 1500, base - ep14Ppo.total * scale - 24, { anchor: "end", size: 22, cls: "scene-note" });
  sceneText(ctx, g, "years after the court order →", 1500, base + 34, { anchor: "end", size: 22, cls: "scene-note" });
  return g;
}

/** Episode 14, scene 1. */
export const ep14Scene1 = {
  id: "ep14-s1",
  title: "The Vault",
  kind: "film",
  setup: ep14OpenSetup,
  beats: [
    {
      caption: "November: the reinsurance renewal. Every book works inside limits: how large a loss it can bear, how much money it must hold back, which risks it may take.",
      run: async (ctx) => {
        await ctx.animate(ep14OpenState.door, [{ transform: "rotate(0deg) scale(1)", opacity: 1 }, { transform: "rotate(120deg) scale(0.2)", opacity: 0 }], { duration: 1100, easing: "ease-in" });
        ep14OpenState.door.style.opacity = "0";
        for (const box of ep14OpenState.boxes) await sceneFadeIn(ctx, box, 300);
      },
      more: "Reinsurance is insurance for insurers: another company takes part of the book's claims in return for a premium. Its renewal comes once a year, and with it the questions this episode answers: how large a single loss the book can bear, how much money the company must hold back against bad years, and which risks the book may take at all.",
    },
    {
      caption: `In October the claims team reserved a third-party bodily injury claim at ${ep14Mil(ep14Re.claim)}: a crash left a pedestrian needing care for life.`,
      run: async (ctx) => {
        await Promise.all(ep14OpenState.boxes.map((b) => sceneFadeOut(ctx, b, 300)));
        await sceneFadeIn(ctx, ep14OpenState.card, 400);
        await ctx.countTo(ep14OpenState.count, 0, ep14Re.claim, 1400, (v) => tbMoney(v));
      },
      more: `Amounts in this episode are often written in millions: ${ep14Mil(ep14Re.claim)} means ${tbMoney(ep14Re.claim)}. Bodily-injury claims are the motor book's largest: lost earnings, care, adapted housing and medical costs for someone who may live for decades after the crash.`,
    },
    {
      caption: "In some markets a court can order regular payments for life instead of one lump sum: a periodic payment order. The cost then runs for decades.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep14OpenState.ppo, 300);
        for (const col of ep14OpenState.cols) {
          await ctx.animate(col, [{ opacity: 0 }, { opacity: 1 }], { duration: 60 });
          col.style.opacity = "1";
        }
      },
      more: {
        title: "A periodic payment order, as an illustration",
        text: [
          `Here the claim is a lump sum of ${tbMoney(ep14Ppo.lump_sum)} plus ${tbMoney(ep14Ppo.yearly)} a year for ${ep14Ppo.years} years: ${tbMoney(ep14Ppo.yearly)} × ${ep14Ppo.years} = ${tbMoney(ep14Ppo.payments)}, and ${tbMoney(ep14Ppo.lump_sum)} + ${tbMoney(ep14Ppo.payments)} = ${tbMoney(ep14Ppo.total)}.`,
          "Real payment orders usually rise each year with an index of wages or prices and last as long as the injured person lives, so the final cost is uncertain for decades. Reserving holds the estimate; the portfolio manager feels it in the book's large claims and in the price of reinsurance.",
        ],
      },
    },
    {
      caption: `That one claim, ${tbMoney(ep14Re.claim)}, is ${ep14Times} times the whole book's underwriting result of ${tbMoney(ep14Result)}. Without protection, one injury wipes out the year.`,
      run: (ctx) => sceneFadeIn(ctx, ep14OpenState.compare, 600),
      more: `The Tiny Book's underwriting result is ${tbMoney(bibleFigures.tiny_book.book.gwp)} premium − ${tbMoney(bibleFigures.ep01.book_costs)} costs − ${tbMoney(bibleFigures.tiny_book.book.claims)} claims = ${tbMoney(ep14Result)}. One claim of ${tbMoney(ep14Re.claim)} is ${tbMoney(ep14Re.claim)} ÷ ${tbMoney(ep14Result)}, about ${ep14Times} times that. The book's prices include an allowance for large claims on average, but one this size in a small book turns a profitable year into a heavy loss.`,
    },
  ],
};

const ep14TowerState = { tower: null, column: null, tally: [], above: null, caught: null };

/** Scene 2: the tower (axis to 5m), its bands, a falling claim and the tally. */
function ep14TowerSetup(ctx) {
  ep14Backdrop(ctx);
  const o = { x: 330, base: 620, w: 320, scale: 100, max: 5e6, ticks: [0, 1e6, 2e6, 3e6, 4e6, 5e6], labelX: 690 };
  ep14TowerState.tower = ep14Tower(ctx, ctx.root, { ...o, bands: [
    { from: 0, to: ep14Re.retention, label: `Retention ${ep14Mil(ep14Re.retention, 0)}: you pay`, tone: ep14Tone.you },
    { from: ep14Re.retention, to: ep14Re.retention + ep14Re.limit, label: `Layer ${ep14Layer1}: reinsurer`, tone: ep14Tone.re },
    { from: ep14TowerF.second_retention, to: ep14TowerF.second_retention + ep14TowerF.second_limit, label: `Layer ${ep14Layer2}`, tone: ep14Tone.re },
  ] });
  ep14TowerState.column = ep14Column(ctx, ctx.root, { x: 400, base: 620, w: 180, scale: 100, claim: ep14Re.claim,
    cuts: [ep14Re.retention, ep14Re.retention + ep14Re.limit] });
  ep14TowerState.column.group.style.opacity = "0";
  const y = ep14TowerState.tower.y;
  ep14TowerState.above = sceneText(ctx, ctx.root, `${ep14Mil(ep14Re.above_layer)} above: back to you`, 690, (y(2e6) + y(ep14Re.claim)) / 2 + 9, { size: 26, tone: "you" });
  ep14TowerState.caught = sceneText(ctx, ctx.root, `${ep14Mil(ep14TowerF.second_recovery)} caught by layer 2`, 690, (y(2e6) + y(ep14Re.claim)) / 2 + 9, { size: 26, tone: "re" });
  ep14TowerState.tally = [
    [`Claim ${ep14Mil(ep14Re.claim)}`, "claims"], [`Reinsurer pays ${ep14Mil(ep14Re.recovery)}`, "re"], [`You pay ${ep14Mil(ep14Re.net)}`, "you"],
    [`With layer 2: you pay ${ep14Mil(ep14TowerF.net)}`, "you"],
  ].map(([text, tone], i) => sceneText(ctx, ctx.root, text, 1130, 200 + i * 70 + (i === 3 ? 60 : 0), { size: 32, tone }));
  for (const node of [ep14TowerState.above, ep14TowerState.caught, ...ep14TowerState.tally]) node.style.opacity = "0";
}

/** Episode 14, scene 2: the showpiece. */
export const ep14Scene2 = {
  id: "ep14-s2",
  title: "Layers of protection",
  kind: "film",
  setup: ep14TowerSetup,
  beats: [
    {
      caption: `Excess of loss reinsurance pays the part of each claim above a threshold. You keep everything up to it: the retention, here ${ep14Mil(ep14Re.retention, 0)}.`,
      run: (ctx) => sceneFadeIn(ctx, ep14TowerState.tower.bands[0], 600),
      more: "The retention is the amount of each claim the insurer keeps for itself before the reinsurer pays anything. A higher retention means the insurer keeps more of every large claim and pays the reinsurer less premium; a lower one means the opposite.",
    },
    {
      caption: `Above it sits a layer: the reinsurer pays the next ${ep14Mil(ep14Re.limit, 0)}. It is written ${ep14Layer1}: ${tbMoney(ep14Re.limit)} in excess of ${tbMoney(ep14Re.retention)}.`,
      run: (ctx) => sceneFadeIn(ctx, ep14TowerState.tower.bands[1], 600),
      more: `A layer has a bottom (where it starts paying) and a size (the most it pays). "${ep14Layer1}" says: pay up to ${tbMoney(ep14Re.limit)} of the part of a claim above ${tbMoney(ep14Re.retention)}. So the layer covers each claim from ${tbMoney(ep14Re.retention)} to ${tbMoney(ep14Re.retention + ep14Re.limit)}.`,
    },
    {
      caption: `Now the ${ep14Mil(ep14Re.claim)} claim falls in. The first ${ep14Mil(ep14Re.retention, 0)} stays with you; the layer catches the next ${ep14Mil(ep14Re.limit, 0)}.`,
      run: async (ctx) => {
        const { slices } = ep14TowerState.column;
        await ep14Drop(ctx, ep14TowerState.column);
        await sceneFadeIn(ctx, ep14TowerState.tally[0], 250);
        await ep14Paint(ctx, slices[0], ep14Tone.you);
        await ep14Paint(ctx, slices[1], ep14Tone.re);
        await sceneFadeIn(ctx, ep14TowerState.tally[1], 300);
      },
    },
    {
      caption: `The last ${ep14Mil(ep14Re.above_layer)} is above the layer, so it comes back to you. Recovery ${ep14Mil(ep14Re.recovery)}; your net cost ${ep14Mil(ep14Re.claim)} − ${ep14Mil(ep14Re.recovery)} = ${ep14Mil(ep14Re.net)}.`,
      run: async (ctx) => {
        await ep14Paint(ctx, ep14TowerState.column.slices[2], ep14Tone.you);
        await sceneFadeIn(ctx, ep14TowerState.above, 300);
        await sceneFadeIn(ctx, ep14TowerState.tally[2], 300);
      },
      more: {
        title: "The claim, slice by slice",
        text: [
          `Retention: the first ${tbMoney(ep14Re.retention)} is yours.`,
          `Layer: the next ${tbMoney(ep14Re.limit)} (from ${tbMoney(ep14Re.retention)} to ${tbMoney(ep14Re.retention + ep14Re.limit)}) is the reinsurer's: the recovery.`,
          `Above the layer: ${tbMoney(ep14Re.claim)} − ${tbMoney(ep14Re.retention)} − ${tbMoney(ep14Re.limit)} = ${tbMoney(ep14Re.above_layer)} comes back to you.`,
          `Net cost to you: ${tbMoney(ep14Re.retention)} + ${tbMoney(ep14Re.above_layer)} = ${tbMoney(ep14Re.net)}, the same as ${tbMoney(ep14Re.claim)} − ${tbMoney(ep14Re.recovery)}.`,
        ],
      },
    },
    {
      caption: `A second layer, ${ep14Layer2}, would catch that ${ep14Mil(ep14Re.above_layer)} too. Insurers stack layers into a tower: each costs premium, and each catches one slice.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep14TowerState.tower.bands[2], 500);
        await sceneFadeOut(ctx, ep14TowerState.above, 250);
        await ep14Paint(ctx, ep14TowerState.column.slices[2], ep14Tone.re);
        await sceneFadeIn(ctx, ep14TowerState.caught, 300);
        await sceneFadeIn(ctx, ep14TowerState.tally[3], 300);
      },
      more: `The second layer pays the part of a claim from ${tbMoney(ep14TowerF.second_retention)} up to ${tbMoney(ep14TowerF.second_retention + ep14TowerF.second_limit)}. On this claim it pays ${tbMoney(ep14Re.claim)} − ${tbMoney(ep14TowerF.second_retention)} = ${tbMoney(ep14TowerF.second_recovery)}. Total recovery ${tbMoney(ep14Re.recovery)} + ${tbMoney(ep14TowerF.second_recovery)} = ${tbMoney(ep14TowerF.total_recovery)}, so you pay ${tbMoney(ep14Re.claim)} − ${tbMoney(ep14TowerF.total_recovery)} = ${tbMoney(ep14TowerF.net)}, just your retention. The higher layers are hit rarely, so they cost less per million of cover.`,
    },
  ],
};
