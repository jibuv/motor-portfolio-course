/**
 * scenes_rules.js — Episode 16, decisions 4 and 5: two repair tickets about terms nobody revisited.
 * Ticket 7: an acceptance-rule loading that was never reviewed while claims inflated (Episode 9).
 * Ticket 8: a partner paid per sale, not for how long customers stay (Episodes 10 and 13).
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbNum, tbBars } from "../shared/tiny_book_draw.js";
import { formulaBuild } from "../../interfaces/formula/formula_draw.js";
import { ep16Eq, ep16Tiles, ep16Late } from "./ep16_world.js";
import { ep16TicketScene } from "./ep16_ticket.js";

const ep16R = bibleFigures.ep16.rules;
const ep16Pa = bibleFigures.ep16.partner;
const ep16Cv = bibleFigures.scenarios.customer_value;
const ep16RY = ep16R.rows;

/** Ticket 7: the rule and its history as tiles and a card. */
function ep16T7Draw(ctx) {
  const tiles = ep16Tiles(ctx, [
    { label: "Loading in the rule", value: `+${tbNum(ep16R.loading_pct, 0)}%`, tone: "premium" },
    { label: "Loss ratio when set", value: tbPct(ep16RY[0].loss_ratio_pct), tone: "profit" },
    { label: "Claims inflation since", value: `${tbNum(ep16R.inflation_pct, 0)}% a year`, tone: "claims", size: 38 },
    { label: "Last reviewed", value: "never", tone: "claims" },
  ], { y: 96, w: 350, size: 42 });
  const card = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: 250, y: 270, width: 1100, height: 100, rx: 18, style: "fill: rgba(184,152,255,0.12); stroke: var(--colour-plum); stroke-width: 3" }, card);
  sceneText(ctx, card, `Rule: the flagged group's price is loaded +${tbNum(ep16R.loading_pct, 0)}%`, 800, 322, { anchor: "middle", size: 32 });
  sceneText(ctx, card, "The rule still fires on the same cases. Its price has not moved in two years.", 800, 356, { anchor: "middle", size: 22, cls: "scene-note" });
  return { show: [...tiles, card] };
}

/** Ticket 7: the loss ratio drifting year by year. */
async function ep16T7Play(ctx) {
  const bars = tbBars(ctx, ctx.root, { x: 200, y: 420, w: 640, h: 190, max: 100, bars: ep16RY.map((r, i) => ({
    label: ["Set", "Year 1", "Year 2"][i], value: r.loss_ratio_pct, tone: "claims", text: tbPct(r.loss_ratio_pct) })) });
  await bars.grow(900);
  const a = ep16Eq(ctx, ctx.root, [tbNum(ep16RY[2].claims, 1), "÷", tbMoney(ep16R.premium), "=", [tbPct(ep16RY[2].loss_ratio_pct), "claims"]], { x: 1180, y: 500, size: 40, prefix: "a" });
  const b = ep16Eq(ctx, ctx.root, [tbNum(ep16RY[2].loss_ratio_pct, 1), "+", "30", "=", [tbPct(ep16RY[2].combined_pct), "claims"]], { x: 1180, y: 580, size: 40, prefix: "b" });
  ep16Late(ctx, sceneText(ctx, ctx.root, "year 2: claims ÷ price, then add running costs", 1180, 445, { anchor: "middle", size: 22, cls: "scene-note" }), 300);
  await formulaBuild(ctx, a.drawing, a.ids, { each: 300 });
  await formulaBuild(ctx, b.drawing, b.ids, { each: 300 });
}

/** Episode 16, decision 4: the out-of-date rule ticket. */
export const ep16Decision4 = ep16TicketScene({
  id: "ep16-d4", title: "Ticket 7: an old rule", badge: "TICKET 7", heading: "A rule nobody has reviewed",
  ask: `A rule loads a risk group's price by ${tbNum(ep16R.loading_pct, 0)}%, set to reach a ${tbPct(ep16RY[0].loss_ratio_pct)} loss ratio. Claims have risen ${tbNum(ep16R.inflation_pct, 0)}% a year since; nobody has reviewed it. What is the cause?`,
  prompt: "Diagnose the ticket",
  draw: ep16T7Draw,
  options: [{ id: "fine", label: "The rule is fine: it still fires on the same cases" },
    { id: "stale", label: "Claims have outgrown a loading nobody reviewed" },
    { id: "care", label: "The flagged group has become more careful" }],
  answer: "stale",
  hints: { fine: "A rule that fires is not a rule that works. Check the loss ratio it was set to achieve.",
    care: `Nothing shows better driving. What do two years of ${tbNum(ep16R.inflation_pct, 0)}% claims inflation do to a price that never moved?` },
  reveal: `Claims rise ${tbNum(ep16R.inflation_pct, 0)}% a year while the price stays ${tbMoney(ep16R.premium)}: ${tbNum(ep16RY[0].claims, 1)} → ${tbNum(ep16RY[1].claims, 1)} → ${tbNum(ep16RY[2].claims, 1)} per 100 of base premium. The loss ratio drifts from ${tbPct(ep16RY[0].loss_ratio_pct)} to ${tbPct(ep16RY[2].loss_ratio_pct)}.`,
  play: ep16T7Play,
  revealMore: [
    `Illustration: take 100 of base premium. The group's claims were ${tbNum(ep16R.base_lr_pct, 1)} before the loading, so with the ${tbNum(ep16R.loading_pct, 0)}% loading the price is ${tbMoney(ep16R.premium)} and the loss ratio ${tbNum(ep16R.base_lr_pct, 1)} ÷ ${tbMoney(ep16R.premium)} = ${tbPct(ep16RY[0].loss_ratio_pct)}.`,
    `Claims rise ${tbNum(ep16R.inflation_pct, 0)}% a year: ${tbNum(ep16RY[0].claims, 1)} × 1.10 = ${tbNum(ep16RY[1].claims, 1)}, then ${tbNum(ep16RY[1].claims, 1)} × 1.10 = ${tbNum(ep16RY[2].claims, 1)}. Against an unchanged ${tbMoney(ep16R.premium)} the loss ratio is ${tbPct(ep16RY[1].loss_ratio_pct)}, then ${tbPct(ep16RY[2].loss_ratio_pct)}. With 30 of running costs the combined ratio passes 100%. Give every rule and loading an owner and a review date.`,
  ],
});

/** Ticket 8: fees paid for sales, retention below the usual. */
function ep16T8Draw(ctx) {
  const tiles = ep16Tiles(ctx, [
    { label: "Fee per sale", value: tbMoney(ep16Pa.fee), tone: "expense" },
    { label: "The fee is paid for", value: "each sale", tone: "plan" },
    { label: "Retention, typical", value: `${tbNum(ep16Pa.typical_retention_pct, 0)}%`, tone: "profit" },
    { label: "Retention, partner", value: `${tbNum(ep16Pa.retention_pct, 0)}%`, tone: "claims" },
  ], { y: 96, w: 350, size: 44 });
  const line = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, line, `Both groups earn ${tbMoney(ep16Pa.margin)} a year in margin per customer (Illustration)`, 800, 320, { anchor: "middle", size: 28 });
  return { show: [...tiles, line] };
}

/** Ticket 8: value per customer, typical against the partner's. */
async function ep16T8Play(ctx) {
  const bars = tbBars(ctx, ctx.root, { x: 200, y: 420, w: 500, h: 170, max: 400, bars: [
    { label: "Typical", value: ep16Pa.typical_value, tone: "profit", text: tbMoney(ep16Pa.typical_value) },
    { label: "Partner", value: ep16Pa.value, tone: "claims", text: tbMoney(ep16Pa.value) }] });
  await bars.grow(800);
  const gone = tbNum(1 - ep16Pa.retention_pct / 100, 2);
  const a = ep16Eq(ctx, ctx.root, [tbMoney(ep16Pa.margin), "÷", gone, "=", tbMoney(ep16Pa.margin_stream)], { x: 1130, y: 470, size: 40, prefix: "a" });
  const b = ep16Eq(ctx, ctx.root, [tbMoney(ep16Pa.margin_stream), "−", tbMoney(ep16Pa.fee), "=", [tbMoney(ep16Pa.value), "claims"]], { x: 1130, y: 550, size: 40, prefix: "b" });
  ep16Late(ctx, sceneText(ctx, ctx.root, `margin ÷ (1 − ${tbNum(ep16Pa.retention_pct / 100, 2)}), less the fee`, 1130, 415, { anchor: "middle", size: 22, cls: "scene-note" }), 300);
  await formulaBuild(ctx, a.drawing, a.ids, { each: 300 });
  await formulaBuild(ctx, b.drawing, b.ids, { each: 300 });
  await ep16Late(ctx, sceneText(ctx, ctx.root, `on ${tbMoney(ep16Pa.sales)} sales: ${tbMoney(ep16Pa.shortfall)} less value`, 1130, 620, { anchor: "middle", size: 28, tone: "claims" }));
}

/** Episode 16, decision 5: the partner terms ticket. */
export const ep16Decision5 = ep16TicketScene({
  id: "ep16-d5", title: "Ticket 8: partner terms", badge: "TICKET 8", heading: "A partner's sales rise; its customers leave sooner",
  ask: `A partner is paid ${tbMoney(ep16Pa.fee)} for every sale. Its sales are rising, but its customers stay less often: retention ${tbNum(ep16Pa.retention_pct, 0)}% against ${tbNum(ep16Pa.typical_retention_pct, 0)}%. What is the cause?`,
  prompt: "Diagnose the ticket",
  draw: ep16T8Draw,
  options: [{ id: "fee", label: "The fee of 80 a sale is simply too high" },
    { id: "terms", label: "The terms pay for sales, not for customers who stay" },
    { id: "segment", label: "The partner sells to the wrong segment" }],
  answer: "terms",
  hints: { fee: "The same fee buys a customer of one value or another. Is the size of the fee the problem, or what it is paid for?",
    segment: "The evidence shows nothing about segment. What does it show about how long customers stay?" },
  reveal: `Value per customer: ${tbMoney(ep16Pa.margin)} ÷ ${tbNum(1 - ep16Pa.retention_pct / 100, 2)} = ${tbMoney(ep16Pa.margin_stream)}, less the ${tbMoney(ep16Pa.fee)} fee = ${tbMoney(ep16Pa.value)}, not ${tbMoney(ep16Pa.typical_value)}. On ${tbMoney(ep16Pa.sales)} sales that is ${tbMoney(ep16Pa.shortfall)} less.`,
  play: ep16T8Play,
  revealMore: [
    `Customer value (episode 13) is the margin stream minus the cost of winning the customer. The stream is margin ÷ (1 − retention). A typical customer: ${tbMoney(ep16Cv.margin)} ÷ ${tbNum(1 - ep16Pa.typical_retention_pct / 100, 2)} − ${tbMoney(ep16Cv.acquisition_cost)} = ${tbMoney(ep16Pa.typical_value)}. The partner's: ${tbMoney(ep16Pa.margin)} ÷ ${tbNum(1 - ep16Pa.retention_pct / 100, 2)} − ${tbMoney(ep16Pa.fee)} = ${tbMoney(ep16Pa.value)}.`,
    `${tbMoney(ep16Pa.sales)} × (${tbMoney(ep16Pa.typical_value)} − ${tbMoney(ep16Pa.value)}) = ${tbMoney(ep16Pa.shortfall)}. A per-sale fee pays the partner the same whatever happens next, so volume is all it rewards. Terms that include retention, loss ratio or a profit share (episode 10) share the outcome.`,
  ],
});
