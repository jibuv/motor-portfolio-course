/**
 * scenes_links.js — Episode 7, scene 8: how the cover trends reach pricing (the book's claims
 * trend, the loss ratio with no rate, the rate that holds it) and reserving (the ultimate loss
 * ratio when bodily-injury severity runs higher than allowed for).
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbNum, tbPct, tbBars, tbTile, tbArrow } from "../shared/tiny_book_draw.js";
import { ep07F, ep07Covers, ep07SetTones, ep07Sign } from "./ep07_world.js";

const ep07LnkLr = bibleFigures.tiny_book.book.loss_ratio_pct;
const ep07B = ep07F.book;
const ep07S8State = { boards: [], current: -1, bars: null };
const ep07Rows = ep07F.slider.rows;

/** Scene 8 picture: three hidden boards: trend to two teams, the rate bars, the ultimate loss ratios. */
function ep07S8Setup(ctx) {
  ep07SetTones(ctx);
  const s = ep07S8State;
  s.current = -1;
  const a = ctx.el("g", { style: "opacity: 0" });
  ep07Covers.forEach((c, i) => {
    ctx.el("rect", { x: 100, y: 150 + i * 90 - 14, width: 22, height: 22, rx: 5, style: `fill: var(--tone-${c.tone})` }, a);
    sceneText(ctx, a, c.short, 134, 150 + i * 90 + 6, { size: 26 });
    sceneText(ctx, a, ep07Sign(c.loss_cost_trend_pct, 1), 560, 150 + i * 90 + 6, { anchor: "end", size: 28, tone: c.tone });
    tbArrow(ctx, a, 590, 150 + i * 90, 716, 330);
  });
  tbTile(ctx, a, { x: 720, y: 240, w: 360, h: 170, label: "Book claims trend", value: ep07Sign(ep07B.trend_pct, 1), tone: "plan", size: 64 });
  [["Pricing", "next year's rates", 170], ["Reserving", "ultimate loss ratios", 420]].forEach(([t, sub, y]) => {
    ctx.el("rect", { x: 1230, y, width: 320, height: 130, rx: 18, style: "fill: rgba(255,255,255,0.07); stroke: var(--colour-teal); stroke-width: 3" }, a);
    sceneText(ctx, a, t, 1390, y + 56, { anchor: "middle", size: 34 });
    sceneText(ctx, a, sub, 1390, y + 98, { anchor: "middle", size: 24, cls: "scene-note" });
    tbArrow(ctx, a, 1084, 325, 1226, y + 65);
  });
  const b = ctx.el("g", { style: "opacity: 0" });
  s.bars = tbBars(ctx, b, { x: 250, y: 130, w: 1000, h: 380, max: 70, gap: 0.45, bars: [
    { label: "Today", value: ep07LnkLr, tone: "plan", text: tbPct(ep07LnkLr) },
    { label: "Trend, no rate", value: ep07B.loss_ratio_flat_pct, tone: "claims", text: tbPct(ep07B.loss_ratio_flat_pct) },
    { label: `Trend and ${ep07Sign(ep07B.rate_to_hold_pct, 1)} rate`, value: ep07B.loss_ratio_with_rate_pct, tone: "profit", text: tbPct(ep07B.loss_ratio_with_rate_pct) }] });
  const c = ctx.el("g", { style: "opacity: 0" });
  const x = (v) => 200 + ((v - 60.5) / 2) * 1200;
  ctx.el("line", { class: "tb-axis", x1: x(60.5), y1: 400, x2: x(62.5), y2: 400 }, c);
  for (let v = 60.5; v <= 62.5 + 1e-9; v += 0.5) {
    ctx.el("line", { x1: x(v), y1: 390, x2: x(v), y2: 410, style: "stroke: var(--tone-plan); stroke-width: 2" }, c);
    sceneText(ctx, c, tbPct(v), x(v), 450, { anchor: "middle", size: 22, cls: "scene-note" });
  }
  [[ep07LnkLr, "no trend", "plan", 330], [ep07Rows[8].loss_ratio_pct, `severity ${ep07Rows[8].trend_pct}% higher`, "cv2", 330], [ep07Rows[10].loss_ratio_pct, `${ep07Rows[10].trend_pct}% higher`, "cv2", 520]].forEach(([v, label, tone, ly], k) => {
    ctx.el("circle", { cx: x(v), cy: 400, r: 14, style: `fill: var(--tone-${tone})` }, c);
    sceneText(ctx, c, `${label}: ${tbPct(v)}`, x(v), ly, { anchor: k === 1 ? "end" : "middle", size: 26, tone });
  });
  sceneText(ctx, c, `+${tbNum(ep07Rows[10].loss_ratio_pct - ep07Rows[8].loss_ratio_pct, 1)} points`, x(61.85), 372, { anchor: "middle", size: 24, cls: "scene-note" });
  sceneText(ctx, c, "bodily-injury severity trend, ultimate loss ratio for the year", 800, 620, { anchor: "middle", size: 24, cls: "scene-note" });
  s.boards = [a, b, c];
}

/** Show a board in place of the last. */
async function ep07S8Show(ctx, i) {
  const s = ep07S8State;
  if (s.current >= 0 && s.current !== i) await sceneFadeOut(ctx, s.boards[s.current], 250);
  s.current = i;
  await sceneFadeIn(ctx, s.boards[i], 450);
}

/** Episode 7, scene 8. */
export const ep07Scene8 = {
  id: "ep07-s8",
  title: "Pricing and reserving",
  kind: "film",
  setup: ep07S8Setup,
  beats: [
    {
      caption: `The cover trends add up to the book's claims trend, ${ep07Sign(ep07B.trend_pct, 1)}. It goes to two teams: pricing, which sets next year's rates, and reserving, which estimates what recent months will cost.`,
      run: (ctx) => ep07S8Show(ctx, 0),
    },
    {
      caption: `For pricing: with no rate change, a ${tbNum(ep07B.trend_pct, 1)}% claims trend lifts the loss ratio from ${tbPct(ep07LnkLr)} to ${tbPct(ep07B.loss_ratio_flat_pct)}. A rate rise of about ${tbNum(ep07B.rate_to_hold_pct, 1)}% brings it back to ${tbPct(ep07B.loss_ratio_with_rate_pct)}.`,
      run: async (ctx) => { await ep07S8Show(ctx, 1); await ep07S8State.bars.grow(900); },
      more: `${tbPct(ep07LnkLr)} × ${tbNum(1 + ep07B.trend_pct / 100, 3)} = ${tbPct(ep07B.loss_ratio_flat_pct)}. To undo it, premium per policy must rise by the same factor: ${tbPct(ep07B.loss_ratio_flat_pct)} ÷ ${tbNum(1 + ep07B.rate_to_hold_pct / 100, 3)} = ${tbPct(ep07B.loss_ratio_with_rate_pct)}. The trend is what you tell pricing; the rate is their decision, and a rate change takes a year to earn through (Episode 5), so claims cost keeps running ahead of premium while it does.`,
    },
    {
      caption: `Tell reserving when a cover's trend moves. The ultimate loss ratio, claims finally paid as a share of premium, is ${tbPct(ep07Rows[8].loss_ratio_pct)} if bodily-injury severity runs ${ep07Rows[8].trend_pct}% higher, ${tbPct(ep07Rows[10].loss_ratio_pct)} at ${ep07Rows[10].trend_pct}%.`,
      run: (ctx) => ep07S8Show(ctx, 2),
      more: `Reserving estimates what claims of a period will finally cost, including those not yet reported or settled, and divides by premium. A severity trend that runs above what was allowed for lifts that figure at once. With bodily injury at ${ep07Covers[2].share_pct}% of claims: ${ep07Rows[8].trend_pct}% gives ${tbPct(ep07LnkLr)} × ${tbNum(1 + ep07Rows[8].claims_change_pct / 100, 2)} = ${tbPct(ep07Rows[8].loss_ratio_pct)}; ${ep07Rows[10].trend_pct}% gives ${tbPct(ep07LnkLr)} × ${tbNum(1 + ep07Rows[10].claims_change_pct / 100, 3)} = ${tbPct(ep07Rows[10].loss_ratio_pct)}.`,
    },
  ],
};
