/**
 * scenes_years.js — Episode 2, scene 6 and decision 3: accident year versus calendar year.
 * Last year's accidents are re-estimated lower; the released 150,000 flies into this year's
 * accounts. The decision: this year's calendar result improved; is the business better?
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbNum, tbTile, tbArrow } from "../shared/tiny_book_draw.js";
import { formulaBuild } from "../../interfaces/formula/formula_draw.js";
import { ep02Ledger, ep02Formula } from "./ep02_world.js";

const ep02Y = bibleFigures.ep02.years;
const ep02YBase = 590;
const ep02YH = (amount) => amount * (380 / ep02Y.this_ay_claims);

/** A column: a bar (height 0) at x, two value lines above its top and a name below. */
function ep02YColumn(ctx, x, name, view) {
  const rect = ctx.el("rect", { x, y: ep02YBase, width: 200, height: 0, style: "fill: var(--tone-claims)" });
  const amount = sceneText(ctx, ctx.root, "", x + 100, 0, { anchor: "middle", size: 28 });
  const ratio = sceneText(ctx, ctx.root, "", x + 100, 0, { anchor: "middle", size: 26, tone: "claims" });
  sceneText(ctx, ctx.root, name, x + 100, 626, { anchor: "middle", size: 24 });
  sceneText(ctx, ctx.root, view, x + 100, 656, { anchor: "middle", size: 20, cls: "scene-note" });
  return { x, rect, amount, ratio };
}

/** Grow (or shrink) a column to an amount and write its two value lines above. */
async function ep02YSet(ctx, col, from, to, lr, labelTop = to) {
  await ctx.animate(col.rect, [{ y: `${ep02YBase - ep02YH(from)}px`, height: `${ep02YH(from)}px` }, { y: `${ep02YBase - ep02YH(to)}px`, height: `${ep02YH(to)}px` }],
    { duration: 800, easing: "ease-out" });
  col.rect.setAttribute("y", ep02YBase - ep02YH(to));
  col.rect.setAttribute("height", ep02YH(to));
  const top = ep02YBase - ep02YH(labelTop);
  col.amount.setAttribute("y", top - 48);
  col.ratio.setAttribute("y", top - 16);
  col.amount.textContent = tbMoney(to);
  col.ratio.textContent = tbPct(lr);
}

const ep02YearsState = { last: null, now: null, cal: null, chip: null, chipRect: null, chipLabel: null, calLabel: null, sum: null };

/** Scene 6 picture: three empty columns, the release chip and the calendar-year sum. */
function ep02YearsSetup(ctx) {
  ep02Ledger(ctx);
  ep02YearsState.last = ep02YColumn(ctx, 220, "last year's accidents", "accident-year view");
  ep02YearsState.now = ep02YColumn(ctx, 620, "this year's accidents", "accident-year view");
  ep02YearsState.cal = ep02YColumn(ctx, 1100, "this year's accounts", "calendar-year view");
  const chip = ctx.el("g", { style: "opacity: 0" });
  const h = ep02YH(ep02Y.release);
  ep02YearsState.chipRect = ctx.el("rect", { x: 220, y: ep02YBase - ep02YH(ep02Y.last_booked), width: 200, height: h, style: "fill: var(--colour-plum)" }, chip);
  const top = ep02YBase - ep02YH(ep02Y.last_booked);
  ep02YearsState.chipLabel = sceneText(ctx, chip, `release ${tbMoney(ep02Y.release)}`, 320, top - 14, { anchor: "middle", size: 26 });
  ep02YearsState.chipLabel.style.cssText += "; fill: var(--colour-plum); opacity: 0";
  ep02YearsState.calLabel = sceneText(ctx, ctx.root, `release ${tbMoney(ep02Y.release)}`, 1312, ep02YBase - ep02YH(ep02Y.this_ay_claims) + h / 2 + 9, { size: 26 });
  ep02YearsState.calLabel.style.cssText += "; fill: var(--colour-plum); opacity: 0";
  ep02YearsState.chip = chip;
  ep02YearsState.sum = ep02Formula(ctx, ctx.root, [[tbMoney(ep02Y.this_ay_claims), "claims"], ["−"], [tbMoney(ep02Y.release), "plum"], ["="], [tbMoney(ep02Y.calendar_claims), "claims"]], { x: 1000, y: 96, size: 36 });
  ep02YearsState.sum.drawing.parts.get("t2").style.setProperty("--tone-plum", "var(--colour-plum)");
}

/** Move the chip by (dx, dy) from where it started, and keep it there. */
async function ep02YChipTo(ctx, from, to) {
  const t = ([dx, dy]) => `translate(${dx}px, ${dy}px)`;
  await ctx.animate(ep02YearsState.chip, [{ transform: t(from) }, { transform: t(to) }], { duration: 900, easing: "ease-in-out" });
  ep02YearsState.chip.style.transform = t(to);
}

const ep02ChipStop1 = [660, 300 - (ep02YBase - ep02YH(ep02Y.last_booked))];
const ep02ChipStop2 = [880, ep02YH(ep02Y.last_booked) - ep02YH(ep02Y.this_ay_claims)];

/** Episode 2, scene 6. */
export const ep02Scene6 = {
  id: "ep02-s6",
  title: "Accident year, calendar year",
  kind: "film",
  setup: ep02YearsSetup,
  beats: [
    {
      caption: `The accident-year view puts each claim in the year its accident happened. Last year's accidents were booked at ${tbMoney(ep02Y.last_booked)}: a loss ratio of ${tbPct(ep02Y.last_lr_pct)}.`,
      run: (ctx) => ep02YSet(ctx, ep02YearsState.last, 0, ep02Y.last_booked, ep02Y.last_lr_pct),
      more: `Premium was ${tbMoney(ep02Y.premium)} in both years, to keep the comparison simple. Last year's loss ratio as first booked: ${tbMoney(ep02Y.last_booked)} ÷ ${tbMoney(ep02Y.premium)} = ${tbPct(ep02Y.last_lr_pct)}. Each accident year keeps collecting its own claims, payments and reserve changes for years, however late they arrive.`,
    },
    {
      caption: `This year's accidents are estimated at ${tbMoney(ep02Y.this_ay_claims)}, a loss ratio of ${tbPct(ep02Y.this_ay_lr_pct)}.`,
      run: (ctx) => ep02YSet(ctx, ep02YearsState.now, 0, ep02Y.this_ay_claims, ep02Y.this_ay_lr_pct),
    },
    {
      caption: `Estimates change. This year reserving lowered last year's figure to ${tbMoney(ep02Y.last_restated)}. That ${tbMoney(ep02Y.release)} release is prior-year development.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep02YearsState.chip, 300);
        ep02YearsState.last.rect.setAttribute("y", ep02YBase - ep02YH(ep02Y.last_restated));
        ep02YearsState.last.rect.setAttribute("height", ep02YH(ep02Y.last_restated));
        await ep02YChipTo(ctx, [0, 0], ep02ChipStop1);
        await sceneFadeIn(ctx, ep02YearsState.chipLabel, 300);
        await ep02YSet(ctx, ep02YearsState.last, ep02Y.last_restated, ep02Y.last_restated, ep02Y.last_restated_lr_pct);
      },
      more: `Prior-year development is any change this year to the estimates for earlier accident years. Claims settled for less than their case reserves, or IBNR proved too cautious, so last year's total fell from ${tbMoney(ep02Y.last_booked)} to ${tbMoney(ep02Y.last_restated)}: ${tbMoney(ep02Y.last_booked)} − ${tbMoney(ep02Y.last_restated)} = ${tbMoney(ep02Y.release)} released. Development can go the other way too, when old claims turn out worse.`,
    },
    {
      caption: `The calendar-year view books everything that happened in this year's accounts: ${tbMoney(ep02Y.this_ay_claims)} − ${tbMoney(ep02Y.release)} = ${tbMoney(ep02Y.calendar_claims)}, a loss ratio of ${tbPct(ep02Y.calendar_lr_pct)}.`,
      run: async (ctx) => {
        const cal = ep02YearsState.cal;
        await ep02YSet(ctx, cal, 0, ep02Y.this_ay_claims, ep02Y.this_ay_lr_pct);
        await sceneFadeOut(ctx, ep02YearsState.chipLabel, 200);
        await ep02YChipTo(ctx, ep02ChipStop1, ep02ChipStop2);
        await sceneFadeIn(ctx, ep02YearsState.calLabel, 300);
        ep02YearsState.chipRect.style.cssText = "fill: none; stroke: var(--colour-plum); stroke-width: 3; stroke-dasharray: 8 5";
        await ep02YSet(ctx, cal, ep02Y.this_ay_claims, ep02Y.calendar_claims, ep02Y.calendar_lr_pct, ep02Y.this_ay_claims);
        await formulaBuild(ctx, ep02YearsState.sum.drawing, ep02YearsState.sum.ids, { each: 280 });
      },
      more: `This year's accounts hold this year's accidents plus every change to older years: ${tbMoney(ep02Y.this_ay_claims)} − ${tbMoney(ep02Y.release)} = ${tbMoney(ep02Y.calendar_claims)}. Divided by premium: ${tbMoney(ep02Y.calendar_claims)} ÷ ${tbMoney(ep02Y.premium)} = ${tbPct(ep02Y.calendar_lr_pct)}. The company's published results are on this calendar-year basis; the underwriting result rises by the release, to ${tbMoney(ep02Y.calendar_result)}.`,
    },
  ],
};

/** Decision 3: the calendar result improved. */
const ep02D3Answer = "worse";
const ep02D3Options = [
  { id: "better", label: `Yes: the loss ratio fell ${tbNum(-ep02Y.calendar_change_pts, 1)} points`, x: 200, y: 370, width: 1200, height: 76 },
  { id: "worse", label: "No: this year's accidents cost more; a release flatters it", x: 200, y: 460, width: 1200, height: 76 },
  { id: "safer", label: "Yes: lower reserves show the drivers are safer", x: 200, y: 550, width: 1200, height: 76 },
];
const ep02D3Hints = {
  better: `That is the calendar year, and it includes ${tbMoney(ep02Y.release)} released from last year's accidents. Compare accident years.`,
  safer: "A lower estimate for old claims says nothing about this year's drivers. Look at this year's accidents.",
};
const ep02D3State = { group: null, reveal: null, split: null };

/** Two calendar-year tiles, a reminder line, the choice, and the accident-year reveal (hidden). */
function ep02D3Setup(ctx) {
  ep02Ledger(ctx);
  const pair = (y, a, b, change, labels, parent) => {
    tbTile(ctx, parent, { x: 230, y, w: 440, h: 150, label: labels[0], value: tbPct(a), tone: "claims", size: 56 });
    tbTile(ctx, parent, { x: 930, y, w: 440, h: 150, label: labels[1], value: tbPct(b), tone: "claims", size: 56 });
    tbArrow(ctx, parent, 690, y + 95, 910, y + 95, "plan");
    sceneText(ctx, parent, `${change > 0 ? "+" : "−"}${tbNum(Math.abs(change), 1)} points`, 800, y + 70, { anchor: "middle", size: 26, tone: "plan" });
  };
  pair(100, ep02Y.last_lr_pct, ep02Y.calendar_lr_pct, ep02Y.calendar_change_pts, ["Calendar year: last year", "Calendar year: this year"], ctx.root);
  sceneText(ctx, ctx.root, `This year: accidents ${tbMoney(ep02Y.this_ay_claims)}, and last year's estimate lowered by ${tbMoney(ep02Y.release)}.`, 800, 318, { anchor: "middle", size: 26 });
  ep02D3State.reveal = ctx.el("g", { style: "opacity: 0" });
  pair(380, ep02Y.last_lr_pct, ep02Y.this_ay_lr_pct, ep02Y.ay_change_pts, ["Last year's accidents", "This year's accidents"], ep02D3State.reveal);
  sceneText(ctx, ep02D3State.reveal, `restated now: ${tbPct(ep02Y.last_restated_lr_pct)}`, 450, 568, { anchor: "middle", size: 24, cls: "scene-note" });
  ep02D3State.split = ep02Formula(ctx, ctx.root, [[`−${tbNum(-ep02Y.calendar_change_pts, 1)}`, "plan"], ["="], [`+${tbNum(ep02Y.ay_change_pts, 1)}`, "claims"], ["−"], [tbNum(ep02Y.release_pts, 1)], ["\u00a0points"]], { x: 800, y: 640, size: 40 });
  ep02D3State.group = ctx.el("g", { class: "ep02-d3-choice" });
}

/** Ask until the learner sees through the release. */
async function ep02D3Ask(ctx) {
  for (;;) {
    ep02D3State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep02D3State.group, prompt: "Is the business better?",
      options: ep02D3Options, answer: ep02D3Answer });
    if (chosen === ep02D3Answer) return;
    ctx.hint(ep02D3Hints[chosen], 4500);
    await ctx.wait(4500);
  }
}

/** Episode 2, decision 3. */
export const ep02Decision3 = {
  id: "ep02-d3",
  title: "A better year?",
  kind: "decision",
  setup: ep02D3Setup,
  beats: [
    {
      caption: `This year's calendar loss ratio is ${tbPct(ep02Y.calendar_lr_pct)}, down from ${tbPct(ep02Y.last_lr_pct)}. The board is pleased. Is the business better?`,
      run: (ctx) => ep02D3Ask(ctx),
    },
    {
      caption: `Accident years tell the truth: ${tbPct(ep02Y.last_lr_pct)} last year, ${tbPct(ep02Y.this_ay_lr_pct)} this year, worse by ${tbNum(ep02Y.ay_change_pts, 1)} points. Restated, last year is ${tbPct(ep02Y.last_restated_lr_pct)}, so the gap is wider still.`,
      run: async (ctx) => { ep02D3State.group.replaceChildren(); await sceneFadeIn(ctx, ep02D3State.reveal, 600); },
    },
    {
      caption: `The calendar year fell ${tbNum(-ep02Y.calendar_change_pts, 1)} points: this year's accidents added ${tbNum(ep02Y.ay_change_pts, 1)}, the release took off ${tbNum(ep02Y.release_pts, 1)}. Judge the business on accident years; explain the calendar year.`,
      run: (ctx) => formulaBuild(ctx, ep02D3State.split.drawing, ep02D3State.split.ids, { each: 300 }),
      more: `The release is worth ${tbMoney(ep02Y.release)} ÷ ${tbMoney(ep02Y.premium)} = ${tbPct(ep02Y.release_pts)} of premium. Calendar change = accident-year change − release: ${tbNum(ep02Y.ay_change_pts, 1)} − ${tbNum(ep02Y.release_pts, 1)} = −${tbNum(-ep02Y.calendar_change_pts, 1)} points. The release is real money, but it belongs to old years and will not repeat by itself. Reading it as better underwriting is a classic mistake: the business written this year costs more.`,
    },
  ],
};
