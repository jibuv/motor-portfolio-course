/**
 * scenes_net.js — Episode 14, scenes 3-4: gross to net. A 30% quota share on the Tiny Book
 * (each bar loses its ceded slice to the reinsurer; the result shrinks to 70%), then what the
 * excess-of-loss layer costs: a waterfall from the gross result to the net result.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbPct } from "../shared/tiny_book_draw.js";
import { fRow, fNum, fOp } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep14Backdrop, ep14Tone, ep14LayerName } from "./ep14_world.js";

const ep14Qs = bibleFigures.ep14.quota_share;
const ep14QsScale = 700 / ep14Qs.gross_premium;
const ep14QsRows = [
  ["Premium", "premium", ep14Qs.gross_premium, ep14Qs.ceded_premium, ep14Qs.net_premium],
  ["Claims", "claims", ep14Qs.gross_claims, ep14Qs.ceded_claims, ep14Qs.net_claims],
  ["Costs", "expense", ep14Qs.gross_costs, ep14Qs.commission, ep14Qs.net_costs],
  ["Result", "profit", ep14Qs.gross_result, ep14Qs.ceded_result, ep14Qs.net_result],
];
const ep14QsState = { rows: [], heads: null, formula: null };
const ep14QsColumn = 1120;

/** One row: name, the kept part and the ceded part of the gross bar, and their amounts. */
function ep14QsRow(ctx, [name, tone, gross, ceded, net], i) {
  const y = 136 + i * 110;
  const g = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, g, name, 60, y + 38, { size: 30, tone });
  const keep = ctx.el("rect", { x: 300, y, width: net * ep14QsScale - 4, height: 54, rx: 8, style: `fill: var(--tone-${tone})` }, g);
  const grossText = sceneText(ctx, g, `gross ${tbMoney(gross)}`, 300 + gross * ep14QsScale + 16, y + 38, { size: 24 });
  const slide = ctx.el("g", {}, g);
  const piece = ctx.el("rect", { x: 300 + net * ep14QsScale, y, width: ceded * ep14QsScale, height: 54, rx: 8, style: `fill: var(--tone-${tone})` }, slide);
  const shift = ep14QsColumn - (300 + net * ep14QsScale);
  const cededText = sceneText(ctx, slide, tbMoney(ceded), 300 + net * ep14QsScale, y + 84, { size: 24, tone: "re" });
  const netText = sceneText(ctx, g, `net ${tbMoney(net)}`, 300, y + 84, { size: 24, tone: "you" });
  cededText.style.opacity = "0";
  netText.style.opacity = "0";
  return { g, keep, slide, piece, grossText, cededText, netText, shift };
}

/** Scene 3: four gross bars (premium, claims, costs, result) and two column heads. */
function ep14QsSetup(ctx) {
  ep14Backdrop(ctx);
  ep14QsState.rows = ep14QsRows.map((row, i) => ep14QsRow(ctx, row, i));
  ep14QsState.heads = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, ep14QsState.heads, `You keep ${ep14Qs.kept_pct}%`, 300, 100, { size: 28, tone: "you" });
  sceneText(ctx, ep14QsState.heads, `Reinsurer ${ep14Qs.share_pct}%`, ep14QsColumn, 100, { size: 28, tone: "re" });
  ep14QsState.formula = formulaDraw(ctx, fRow([
    fNum(tbMoney(ep14Qs.net_premium), { id: "p", tone: "premium" }), fOp("−", { id: "m1" }),
    fNum(tbMoney(ep14Qs.net_claims), { id: "c", tone: "claims" }), fOp("−", { id: "m2" }),
    fNum(tbMoney(ep14Qs.net_costs), { id: "x", tone: "expense" }), fOp("=", { id: "eq" }),
    fNum(tbMoney(ep14Qs.net_result), { id: "r", tone: "profit" }),
  ]), { x: 800, y: 622, size: 40, align: "centre" });
  formulaHide(ep14QsState.formula, ["p", "m1", "c", "m2", "x", "eq", "r"]);
}

/** Slide the ceded slices of the given rows across to the reinsurer, and show the amounts. */
async function ep14QsCede(ctx, from, to) {
  for (const row of ep14QsState.rows.slice(from, to)) {
    const to = `translateX(${row.shift}px)`;
    await ctx.animate(row.slide, [{ transform: "translateX(0px)" }, { transform: to }], { duration: 700, easing: "ease-in-out" });
    row.slide.style.transform = to;
    row.piece.style.fill = ep14Tone.re;
    row.grossText.style.opacity = "0";
    await sceneFadeIn(ctx, row.cededText, 250);
    await sceneFadeIn(ctx, row.netText, 250);
  }
}

/** Episode 14, scene 3. */
export const ep14Scene3 = {
  id: "ep14-s3",
  title: "Quota share: gross to net",
  kind: "film",
  setup: ep14QsSetup,
  beats: [
    {
      caption: `Quota share is the other main kind: the reinsurer takes a fixed share of every policy. Here ${ep14Qs.share_pct}%: ${ep14Qs.share_pct}% of the premium and ${ep14Qs.share_pct}% of every claim.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep14QsState.rows[0].g, 350);
        await sceneFadeIn(ctx, ep14QsState.rows[1].g, 350);
        await sceneFadeIn(ctx, ep14QsState.heads, 350);
      },
      more: "Excess of loss pays only the large part of large claims. Quota share is proportional: the reinsurer takes the same share of every policy's premium and of every claim, large or small. The book's results are simply split between the two, before and after the split.",
    },
    {
      caption: `Of ${tbMoney(ep14Qs.gross_premium)} premium, ${tbMoney(ep14Qs.ceded_premium)} goes to the reinsurer. Of ${tbMoney(ep14Qs.gross_claims)} claims, the reinsurer pays ${tbMoney(ep14Qs.ceded_claims)}.`,
      run: (ctx) => ep14QsCede(ctx, 0, 2),
      more: `Premium: ${ep14Qs.share_pct}% of ${tbMoney(ep14Qs.gross_premium)} = ${tbMoney(ep14Qs.ceded_premium)} goes to the reinsurer, leaving you ${tbMoney(ep14Qs.net_premium)}. Claims: ${ep14Qs.share_pct}% of ${tbMoney(ep14Qs.gross_claims)} = ${tbMoney(ep14Qs.ceded_claims)} is paid by the reinsurer, leaving you ${tbMoney(ep14Qs.net_claims)}. Every claim is shared the same way, the small ones as well as the large.`,
    },
    {
      caption: `The reinsurer also pays you a commission, ${tbMoney(ep14Qs.commission)}, toward the costs of selling and running those policies. Your net costs fall to ${tbMoney(ep14Qs.net_costs)}.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep14QsState.rows[2].g, 350); await ep14QsCede(ctx, 2, 3); },
      more: `You still sell and run every policy, so the reinsurer pays a reinsurance commission on the premium it receives. Here it is ${ep14Qs.commission_pct}% of ${tbMoney(ep14Qs.ceded_premium)} = ${tbMoney(ep14Qs.commission)}, matching the book's ${ep14Qs.commission_pct}% cost ratio. Net costs: ${tbMoney(ep14Qs.gross_costs)} − ${tbMoney(ep14Qs.commission)} = ${tbMoney(ep14Qs.net_costs)}.`,
    },
    {
      caption: `Gross-to-net: the net result is ${tbMoney(ep14Qs.net_result)}, exactly ${ep14Qs.kept_pct}% of the gross ${tbMoney(ep14Qs.gross_result)}. Quota share gives away profit along with risk.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep14QsState.rows[3].g, 350);
        await ep14QsCede(ctx, 3, 4);
        await formulaBuild(ctx, ep14QsState.formula, ["p", "m1", "c", "m2", "x", "eq", "r"], { each: 300 });
      },
      more: {
        title: "Gross-to-net, line by line",
        text: [
          `Gross: ${tbMoney(ep14Qs.gross_premium)} − ${tbMoney(ep14Qs.gross_claims)} − ${tbMoney(ep14Qs.gross_costs)} = ${tbMoney(ep14Qs.gross_result)}.`,
          `Net: ${tbMoney(ep14Qs.net_premium)} − ${tbMoney(ep14Qs.net_claims)} − ${tbMoney(ep14Qs.net_costs)} = ${tbMoney(ep14Qs.net_result)}. The reinsurer's share: ${tbMoney(ep14Qs.gross_result)} − ${tbMoney(ep14Qs.net_result)} = ${tbMoney(ep14Qs.ceded_result)}.`,
          "Why buy it, then? A smaller net book needs less money held back against bad years, so quota share helps a book grow or survive a shortage of that money. Excess of loss, by contrast, protects against single large claims.",
        ],
      },
    },
  ],
};

const ep14Xl = bibleFigures.ep14.xl_cost;
const ep14XlLayer = ep14LayerName(bibleFigures.scenarios.reinsurance.limit, bibleFigures.scenarios.reinsurance.retention);
const ep14XlScale = 380 / ep14Xl.gross_result;
const ep14XlBase = 600;
const ep14XlState = { steps: [] };

/** A waterfall: gross result, minus the price, plus expected recoveries, equals the net result. */
function ep14XlSetup(ctx) {
  ep14Backdrop(ctx);
  const top = (v) => ep14XlBase - v * ep14XlScale;
  const g = ep14Xl.gross_result;
  const after = g - ep14Xl.price;
  const steps = [
    ["Gross result", 0, g, "var(--tone-profit)", tbMoney(g)],
    ["Layer's price", after, g, ep14Tone.breach, `−${tbMoney(ep14Xl.price)}`],
    ["Expected recoveries", after, after + ep14Xl.expected_recoveries, ep14Tone.re, `+${tbMoney(ep14Xl.expected_recoveries)}`],
    ["Net result", 0, ep14Xl.net_result, "var(--tone-profit)", tbMoney(ep14Xl.net_result)],
  ];
  ctx.el("line", { x1: 180, y1: ep14XlBase, x2: 1420, y2: ep14XlBase, class: "tb-axis" });
  ep14XlState.steps = steps.map(([label, from, to, fill, text], i) => {
    const x = 220 + i * 310;
    const grp = ctx.el("g", { style: "opacity: 0" });
    ctx.el("rect", { x, y: top(to), width: 220, height: top(from) - top(to), rx: 8, style: `fill: ${fill}` }, grp);
    sceneText(ctx, grp, text, x + 110, top(to) - 16, { anchor: "middle", size: 28 });
    sceneText(ctx, grp, label, x + 110, ep14XlBase + 38, { anchor: "middle", size: 24 });
    return grp;
  });
}

/** Episode 14, scene 4. */
export const ep14Scene4 = {
  id: "ep14-s4",
  title: "What protection costs",
  kind: "film",
  setup: ep14XlSetup,
  beats: [
    {
      caption: `Protection is not free. Assume the ${ep14XlLayer} layer costs ${tbMoney(ep14Xl.price)} a year: ${tbPct(ep14Xl.price_pct)} of the book's premium, taken straight off the gross result.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep14XlState.steps[0], 400); await sceneFadeIn(ctx, ep14XlState.steps[1], 500); },
      more: `The price is an illustration: ${tbMoney(ep14Xl.price)} ÷ ${tbMoney(bibleFigures.tiny_book.book.gwp)} = ${tbPct(ep14Xl.price_pct)} of premium. Real prices depend on the book's large-claim history, its exposures and the reinsurance market of the year.`,
    },
    {
      caption: `In an average year the layer is expected to pay back ${tbMoney(ep14Xl.expected_recoveries)}, so its net cost is ${tbMoney(ep14Xl.price)} − ${tbMoney(ep14Xl.expected_recoveries)} = ${tbMoney(ep14Xl.net_cost)}: the reinsurer's price for taking the swings.`,
      run: (ctx) => sceneFadeIn(ctx, ep14XlState.steps[2], 500),
      more: `Some years the layer pays nothing; a year with the ${tbMoney(bibleFigures.scenarios.reinsurance.claim)} claim it pays ${tbMoney(bibleFigures.scenarios.reinsurance.recovery)}. Averaged over many years the expected recovery is assumed to be ${tbMoney(ep14Xl.expected_recoveries)}. The difference, ${tbMoney(ep14Xl.net_cost)} or ${tbPct(ep14Xl.net_cost_pct)} of premium, pays for the reinsurer's costs, profit and the money it must hold back.`,
    },
    {
      caption: `Net of reinsurance the result is ${tbMoney(ep14Xl.gross_result)} − ${tbMoney(ep14Xl.net_cost)} = ${tbMoney(ep14Xl.net_result)}. Manage the net result, and charge the cost to the segments whose large claims need the cover.`,
      run: (ctx) => sceneFadeIn(ctx, ep14XlState.steps[3], 500),
      more: "A trap: judging segments on gross results only. Large bodily-injury claims come mostly from some segments (young drivers' crashes cause more of them), so those segments use more of the cover. Charging them their share of its cost shows their true margin.",
    },
  ],
};
