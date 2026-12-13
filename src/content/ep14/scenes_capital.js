/**
 * scenes_capital.js — Episode 14, scene 5: capital and return on capital. Each segment's premium
 * column gets a capital column beside it (60 per 100 of premium for young drivers, 35 for the
 * rest: stated assumptions); return on capital builds as a fraction, then the mix shift grows the
 * young-driver columns and the return falls although the result rises.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbSegments } from "../shared/tiny_book_draw.js";
import { fRow, fNum, fOp, fFrac } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep14Backdrop, ep14Tone } from "./ep14_world.js";

const ep14Cap = bibleFigures.ep14.capital;
const ep14CapBase = 560;
const ep14CapScale = 300 / ep14Cap.after.rows[0].premium;
const ep14CapState = { cols: [], legend: null, total: null, totalLabel: null, before: null, after: null, labels: [] };

/** A column standing on the base line, hidden (height 0) until grown. */
function ep14CapColumn(ctx, parent, x, fill) {
  return ctx.el("rect", { x, y: ep14CapBase, width: 70, height: 0, rx: 6, style: `fill: ${fill}` }, parent);
}

/** Grow a column to a value. */
async function ep14CapGrow(ctx, rect, from, to, ms = 700) {
  const h0 = from * ep14CapScale;
  const h1 = to * ep14CapScale;
  await ctx.animate(rect, [{ height: `${h0}px`, y: `${ep14CapBase - h0}px` }, { height: `${h1}px`, y: `${ep14CapBase - h1}px` }], { duration: ms, easing: "ease-out" });
  rect.setAttribute("height", h1);
  rect.setAttribute("y", ep14CapBase - h1);
}

/** A fraction "result ÷ capital = return", hidden part by part. */
function ep14CapFormula(ctx, c, y, id) {
  const drawing = formulaDraw(ctx, fRow([
    fFrac(fNum(tbMoney(c.result), { tone: "profit" }), fNum(tbMoney(c.capital), { tone: "capital" }), { id: `${id}f` }),
    fOp("=", { id: `${id}e` }), fNum(tbPct(c.roc_pct), { id: `${id}r` }),
  ]), { x: 1080, y, size: 40 });
  formulaHide(drawing, [`${id}f`, `${id}e`, `${id}r`]);
  return drawing;
}

/** Scene 5: premium and capital columns per segment, a running total and two formulas. */
function ep14CapSetup(ctx) {
  ep14Backdrop(ctx);
  ctx.el("line", { x1: 90, y1: ep14CapBase, x2: 1000, y2: ep14CapBase, class: "tb-axis" });
  ep14CapState.cols = tbSegments().map((seg, i) => {
    const x = 120 + i * 230;
    const g = ctx.el("g", {});
    const premium = ep14CapColumn(ctx, g, x, "var(--tone-premium)");
    const capital = ep14CapColumn(ctx, g, x + 80, ep14Tone.capital);
    sceneText(ctx, g, seg.name, x + 75, ep14CapBase + 36, { anchor: "middle", size: 24, tone: seg.tone });
    const row = ep14Cap.before.rows[i];
    const label = sceneText(ctx, g, tbMoney(row.capital), x + 80, ep14CapBase - row.capital * ep14CapScale - 14, { size: 22, tone: "capital" });
    label.style.opacity = "0";
    return { premium, capital, label };
  });
  ep14CapState.legend = ctx.el("g", { style: "opacity: 0" });
  [["premium", "var(--tone-premium)"], ["capital needed", ep14Tone.capital]].forEach(([text, fill], i) => {
    ctx.el("rect", { x: 120 + i * 230, y: 112, width: 26, height: 26, rx: 5, style: `fill: ${fill}` }, ep14CapState.legend);
    sceneText(ctx, ep14CapState.legend, text, 158 + i * 230, 134, { size: 24 });
  });
  ep14CapState.totalLabel = sceneText(ctx, ctx.root, "Capital needed", 1080, 140, { size: 26 });
  ep14CapState.totalLabel.style.opacity = "0";
  ep14CapState.total = sceneText(ctx, ctx.root, "", 1080, 200, { size: 48, tone: "capital" });
  ep14CapState.labels = ["The Tiny Book", `After the mix shift (${tbMoney(ep14Cap.young_pif_after)} young drivers)`].map((t, i) => {
    const node = sceneText(ctx, ctx.root, t, 1080, 290 + i * 190, { size: 24, cls: "scene-note" });
    node.style.opacity = "0";
    return node;
  });
  ep14CapState.before = ep14CapFormula(ctx, ep14Cap.before, 370, "b");
  ep14CapState.after = ep14CapFormula(ctx, ep14Cap.after, 560, "a");
}

/** Episode 14, scene 5. */
export const ep14Scene5 = {
  id: "ep14-s5",
  title: "Capital",
  kind: "film",
  setup: ep14CapSetup,
  beats: [
    {
      caption: "Capital is money the insurer must hold back to absorb bad years. The regulator and the board require it, and its owners expect a return on it.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep14CapState.legend, 300);
        await Promise.all(ep14CapState.cols.map((c, i) => ep14CapGrow(ctx, c.premium, 0, ep14Cap.before.rows[i].premium)));
      },
      more: "Premium arrives before claims are paid, but a bad year (a run of large claims, a hailstorm, claims inflation) can cost more than the premium. Capital is the cushion that pays for that without the insurer failing. Money locked up as capital cannot be used elsewhere, so the owners who provide it expect the book to earn a return on it.",
    },
    {
      caption: `Assume each 100 of premium needs ${ep14Cap.before.rows[1].per_100} of capital, but ${ep14Cap.before.rows[0].per_100} for young drivers, whose results swing most. The Tiny Book needs ${tbMoney(ep14Cap.before.capital)}.`,
      run: async (ctx) => {
        await Promise.all(ep14CapState.cols.map((c, i) => ep14CapGrow(ctx, c.capital, 0, ep14Cap.before.rows[i].capital)));
        for (const c of ep14CapState.cols) await sceneFadeIn(ctx, c.label, 200);
        await sceneFadeIn(ctx, ep14CapState.totalLabel, 200);
        await ctx.countTo(ep14CapState.total, 0, ep14Cap.before.capital, 900, (v) => tbMoney(v));
      },
      more: {
        title: "Capital, segment by segment (an illustration)",
        text: [
          "Real capital models are large and owned by the risk and actuarial teams; the portfolio manager uses their output. Here a simple rule stands in for it:",
          ...ep14Cap.before.rows.map((r) => `${r.name}: ${tbMoney(r.premium)} × ${r.per_100} ÷ 100 = ${tbMoney(r.capital)}.`),
          `Total: ${ep14Cap.before.rows.map((r) => tbMoney(r.capital)).join(" + ")} = ${tbMoney(ep14Cap.before.capital)}.`,
        ],
      },
    },
    {
      caption: `Return on capital is the result divided by the capital: ${tbMoney(ep14Cap.before.result)} ÷ ${tbMoney(ep14Cap.before.capital)} = ${tbPct(ep14Cap.before.roc_pct)}, before tax and investment income.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep14CapState.labels[0], 250);
        await formulaBuild(ctx, ep14CapState.before, ["bf", "be", "br"], { each: 400 });
      },
      more: "Return on capital compares what the book earns with the money it ties up. Owners compare it with what they could earn elsewhere, so the board sets a minimum. A real calculation would add investment income on the money held and subtract tax; this illustration uses the underwriting result alone.",
    },
    {
      caption: `After the mix shift the result rises to ${tbMoney(ep14Cap.after.result)}, but capital rises to ${tbMoney(ep14Cap.after.capital)}: return on capital falls to ${tbPct(ep14Cap.after.roc_pct)}. Volatile growth eats capital.`,
      run: async (ctx) => {
        const young = ep14CapState.cols[0];
        const [b, a] = [ep14Cap.before.rows[0], ep14Cap.after.rows[0]];
        young.label.style.opacity = "0";
        await Promise.all([ep14CapGrow(ctx, young.premium, b.premium, a.premium), ep14CapGrow(ctx, young.capital, b.capital, a.capital)]);
        young.label.textContent = tbMoney(a.capital);
        young.label.setAttribute("y", ep14CapBase - a.capital * ep14CapScale - 14);
        await sceneFadeIn(ctx, young.label, 250);
        await ctx.countTo(ep14CapState.total, ep14Cap.before.capital, ep14Cap.after.capital, 700, (v) => tbMoney(v));
        await sceneFadeIn(ctx, ep14CapState.labels[1], 250);
        await formulaBuild(ctx, ep14CapState.after, ["af", "ae", "ar"], { each: 400 });
      },
      more: {
        title: "More result, lower return",
        text: [
          `Young drivers grow from ${tbMoney(bibleFigures.tiny_book.segments.young.pif)} to ${tbMoney(ep14Cap.young_pif_after)} policies: premium ${tbMoney(ep14Cap.after.rows[0].premium)}, capital ${tbMoney(ep14Cap.after.rows[0].premium)} × ${ep14Cap.after.rows[0].per_100} ÷ 100 = ${tbMoney(ep14Cap.after.rows[0].capital)}.`,
          `The result rises by ${tbMoney(ep14Cap.result_change)} to ${tbMoney(ep14Cap.after.result)}, but capital rises by ${tbMoney(ep14Cap.capital_change)} to ${tbMoney(ep14Cap.after.capital)}. ${tbMoney(ep14Cap.after.result)} ÷ ${tbMoney(ep14Cap.after.capital)} = ${tbPct(ep14Cap.after.roc_pct)}.`,
          "Growth that adds result but adds even more capital can make the book worse for its owners. That is why growth plans are tested on return on capital, not on premium or result alone.",
        ],
      },
    },
  ],
};
