/**
 * scenes_plan.js — Episode 16, decisions 6 and 7: two repair tickets about promises.
 * Ticket 9: aggressive renewal pricing and a rising stream of complaints (Episode 15).
 * Ticket 10: a plan built on a hoped-for loss ratio (Episode 12).
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbNum } from "../shared/tiny_book_draw.js";
import { formulaBuild } from "../../interfaces/formula/formula_draw.js";
import { ep16Eq, ep16Tiles, ep16Chip, ep16Late } from "./ep16_world.js";
import { ep16TicketScene } from "./ep16_ticket.js";

const ep16C = bibleFigures.ep15.complaints;
const ep16L = bibleFigures.ep15.loading;
const ep16Rn = bibleFigures.ep15.renewal;
const ep16Uk = bibleFigures.ep15.dated[1];
const ep16Rc = bibleFigures.ep16.renewal;
const ep16Pv = bibleFigures.scenarios.plan_vs_actual;
const ep16Price = ep16C.rows[0];
const ep16Claims = ep16C.rows[1];

/** Ticket 9: price complaints by month as bars, and tiles for the other theme and the tenure gap. */
function ep16T9Draw(ctx) {
  const g = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, g, "Renewal-price complaints a month", 100, 112, { size: 22, cls: "scene-note" });
  ctx.el("line", { class: "tb-axis", x1: 100, y1: 320, x2: 780, y2: 320 }, g);
  ep16Price.counts.forEach((n, i) => {
    const h = (n / 30) * 170;
    const cx = 100 + 113.3 * i + 56.6;
    ctx.el("rect", { x: cx - 36, y: 320 - h, width: 72, height: h, rx: 8, style: "fill: var(--tone-claims)" }, g);
    sceneText(ctx, g, String(n), cx, 320 - h - 10, { anchor: "middle", size: 24 });
    sceneText(ctx, g, ep16C.months[i], cx, 354, { anchor: "middle", size: 22 });
  });
  const specs = [
    { label: "Price complaints", value: `${ep16C.price_first} → ${ep16C.price_last}`, tone: "claims" },
    { label: "Claims complaints", value: `${ep16Claims.counts[0]} → ${ep16Claims.counts[5]}` },
    { label: "7+ years pay", value: `${ep16Rn.quote} v ${ep16Rn.enbp}`, tone: "premium" },
    { label: "That is", value: `+${tbPct(ep16Rn.over_pct)}`, tone: "claims" },
  ];
  const top = ep16Tiles(ctx, specs.slice(0, 2), { y: 110, w: 330, x0: 860, gap: 20, size: 44 });
  const bottom = ep16Tiles(ctx, specs.slice(2), { y: 270, w: 330, x0: 860, gap: 20, size: 44 });
  return { show: [g, ...top, ...bottom] };
}

/** Ticket 9: what a cap would take, and what a further loading would do. */
async function ep16T9Play(ctx) {
  const a = ep16Eq(ctx, ctx.root, [tbMoney(ep16Rn.quote), "−", tbMoney(ep16Rn.enbp), "=", tbMoney(ep16Rn.over)], { x: 430, y: 520, size: 42, prefix: "a" });
  const b = ep16Eq(ctx, ctx.root, [tbMoney(ep16Rc.pif), "×", tbMoney(ep16Rc.gap), "=", [tbMoney(ep16Rc.cap_cost), "claims"]], { x: 1170, y: 520, size: 42, prefix: "b" });
  await formulaBuild(ctx, a.drawing, a.ids, { each: 300 });
  await formulaBuild(ctx, b.drawing, b.ids, { each: 300 });
  const chip = ep16Chip(ctx, ctx.root, `${ep16Uk.market}, ${ep16Uk.date}: a renewal may not exceed the equivalent new-business price`, { x: 150, y: 560, w: 1300, tone: "change", size: 25 });
  await ep16Late(ctx, chip);
  await ep16Late(ctx, sceneText(ctx, ctx.root, `An extra ${tbNum(ep16L.extra_pct, 0)}% loading would widen the gap to ${tbPct(ep16L.diff_after_pct)}.`, 800, 650, { anchor: "middle", size: 28, tone: "claims" }));
}

/** Episode 16, decision 6: the renewal pricing ticket. */
export const ep16Decision6 = ep16TicketScene({
  id: "ep16-d6", title: "Ticket 9: renewal pricing", badge: "TICKET 9", heading: "Renewal complaints are climbing",
  ask: `Renewal-price complaints went from ${ep16C.price_first} to ${ep16C.price_last} a month; claims complaints stayed flat. Customers of 7+ years pay ${ep16Rn.quote} against ${ep16Rn.enbp} for a new customer. What is the cause?`,
  prompt: "Diagnose the ticket",
  draw: ep16T9Draw,
  options: [{ id: "spike", label: "Complaints always spike after a price change: wait" },
    { id: "gap", label: "Renewal prices run ahead of what a new customer pays" },
    { id: "claims", label: "Claims service has slipped" }],
  answer: "gap",
  hints: { spike: "Price complaints tripled while the other themes stayed flat. That is a pattern, not a wobble.",
    claims: `Look at the claims complaints: ${ep16Claims.counts[0]} → ${ep16Claims.counts[5]}. They have not moved.` },
  reveal: `${ep16Uk.market}, ${ep16Uk.date}: a renewal may not exceed the new-business price. That takes ${ep16Rn.over} off each of ${tbMoney(ep16Rc.pif)} renewals: ${tbMoney(ep16Rc.cap_cost)}. An extra ${tbNum(ep16L.extra_pct, 0)}% loading would widen the gap to ${tbPct(ep16L.diff_after_pct)}.`,
  play: ep16T9Play,
  revealMore: [
    `The equivalent new-business price is what a new customer with the same risk would pay through the same channel. Long-tenure customers pay ${ep16Rn.quote} − ${ep16Rn.enbp} = ${ep16Rn.over} more, ${tbPct(ep16Rn.over_pct)}. Where a rule like the UK's 2022 one applies, ${ep16Rn.quote} would have to come down to ${ep16Rn.cap}.`,
    `${tbMoney(ep16Rc.pif)} renewals × ${ep16Rn.over} = ${tbMoney(ep16Rc.cap_cost)}, ${tbPct(ep16Rc.cap_cost_pct)} of the book's premium. A further ${tbNum(ep16L.extra_pct, 0)}% loading would take the price to ${tbNum(ep16L.loaded, 2)}, a gap of ${tbNum(ep16L.gap_after, 2)} (${tbPct(ep16L.diff_after_pct)}). Customers feel the gap first; the complaints are the early warning.`,
  ],
});

/** Ticket 10: plan against actual, and the trend the plan ignored. */
function ep16T10Draw(ctx) {
  const tiles = ep16Tiles(ctx, [
    { label: "Plan result", value: tbMoney(ep16Pv.plan_result), tone: "plan" },
    { label: "Actual result", value: tbMoney(ep16Pv.actual_result), tone: "profit" },
    { label: "Plan loss ratio", value: tbPct(ep16Pv.plan_lr_pct), tone: "plan" },
    { label: "Actual loss ratio", value: tbPct(ep16Pv.actual_lr_pct), tone: "claims" },
  ], { y: 96, w: 350, size: 44 });
  const note = ctx.el("g", { style: "opacity: 0" });
  ep16Chip(ctx, note, `The claims trend had already pointed to ${tbPct(bibleFigures.scenarios.rate_adequacy.lr1_pct)}`, { x: 400, y: 270, w: 800, tone: "evidence", size: 28 });
  sceneText(ctx, note, `Premium: plan ${tbMoney(ep16Pv.plan_gwp)}, actual ${tbMoney(ep16Pv.actual_gwp)} (${tbPct(ep16Pv.gwp_gap_pct)})`, 800, 365, { anchor: "middle", size: 26 });
  return { show: [...tiles, note] };
}

/** Ticket 10: the waterfall from plan to actual. */
async function ep16T10Play(ctx) {
  const k = 640 / ep16Pv.plan_result;
  const mid = ep16Pv.plan_result + ep16Pv.volume_effect;
  const rows = [["Plan", 0, ep16Pv.plan_result, "plan", tbMoney(ep16Pv.plan_result)], ["Volume", mid, -ep16Pv.volume_effect, "claims", tbMoney(ep16Pv.volume_effect)],
    ["Loss ratio", ep16Pv.actual_result, mid - ep16Pv.actual_result, "claims", tbMoney(ep16Pv.loss_ratio_effect)], ["Actual", 0, ep16Pv.actual_result, "profit", tbMoney(ep16Pv.actual_result)]];
  for (const [i, [label, from, size, tone, text]] of rows.entries()) {
    const y = 450 + i * 52;
    sceneText(ctx, ctx.root, label, 380, y + 30, { anchor: "end", size: 26 });
    const bar = ctx.el("rect", { x: 400 + from * k, y, width: 0, height: 38, rx: 8, style: `fill: var(--tone-${tone})` });
    await ctx.animate(bar, [{ width: "0px" }, { width: `${Math.max(3, size * k)}px` }], { duration: 600 });
    bar.setAttribute("width", Math.max(3, size * k));
    await ep16Late(ctx, sceneText(ctx, ctx.root, text, 416 + (from + size) * k, y + 30, { size: 26, tone }), 200);
  }
}

/** Episode 16, decision 7: the plan-built-on-hope ticket. */
export const ep16Decision7 = ep16TicketScene({
  id: "ep16-d7", title: "Ticket 10: a plan on hope", badge: "TICKET 10", heading: "The month came in well below plan",
  ask: `The result came in at ${tbMoney(ep16Pv.actual_result)} against a plan of ${tbMoney(ep16Pv.plan_result)}. The plan assumed a ${tbPct(ep16Pv.plan_lr_pct)} loss ratio; the actual was ${tbPct(ep16Pv.actual_lr_pct)}. What is the cause?`,
  prompt: "Diagnose the ticket",
  draw: ep16T10Draw,
  options: [{ id: "luck", label: "Bad luck: one noisy month" },
    { id: "hope", label: "A plan assuming a better loss ratio than the trend gave" },
    { id: "sales", label: "The sales team missed its volume target" }],
  answer: "hope",
  hints: { luck: `The trend had already shown ${tbPct(bibleFigures.scenarios.rate_adequacy.lr1_pct)} before the plan assumed ${tbPct(ep16Pv.plan_lr_pct)}. Luck did not set that assumption.`,
    sales: `Premium missed by ${tbPct(Math.abs(ep16Pv.gwp_gap_pct))}, the loss ratio by ${tbNum(ep16Pv.lr_gap_pts, 1)} points. Which hurts the result more?` },
  reveal: `Plan ${tbMoney(ep16Pv.plan_result)} − volume ${tbMoney(-ep16Pv.volume_effect)} − loss ratio ${tbMoney(-ep16Pv.loss_ratio_effect)} = actual ${tbMoney(ep16Pv.actual_result)}. Nearly all the miss came from assuming ${tbPct(ep16Pv.plan_lr_pct)} when the trend said ${tbPct(bibleFigures.scenarios.rate_adequacy.lr1_pct)}.`,
  play: ep16T10Play,
  revealMore: [
    `The variances sum exactly (episode 12): ${tbMoney(ep16Pv.volume_effect)} + ${tbMoney(ep16Pv.loss_ratio_effect)} = ${tbMoney(ep16Pv.shortfall)}, and ${tbMoney(ep16Pv.plan_result)} + ${tbMoney(ep16Pv.shortfall)} = ${tbMoney(ep16Pv.actual_result)}.`,
    `Volume was ${tbPct(Math.abs(ep16Pv.gwp_gap_pct))} short, which costs ${tbMoney(-ep16Pv.volume_effect)}. The loss ratio was ${tbNum(ep16Pv.lr_gap_pts, 1)} points worse than planned on ${tbMoney(ep16Pv.actual_gwp)} of premium, which costs ${tbMoney(-ep16Pv.loss_ratio_effect)}. A plan that sits below its own evidence is hope; state the assumption, test it with scenarios, and plan for the trend.`,
  ],
});
