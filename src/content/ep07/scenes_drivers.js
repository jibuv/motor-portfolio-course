/**
 * scenes_drivers.js — Episode 7, scenes 5-6: the claims inflation drivers, each an arrow from a
 * cause to the covers it pushes on (and a vehicle-mix chip that is not inflation); then large
 * losses (one claim far above the rest, the watch-list, one claim against a steady trend) and
 * weather events (a month of daily claim counts with one storm day).
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbPct, tbBars, tbArrow } from "../shared/tiny_book_draw.js";
import { ep07F, ep07Covers, ep07SetTones, ep07Days } from "./ep07_world.js";

const ep07Drivers = [
  [["Repair labour and parts", [0, 1, 4]], ["Paint and materials", [0, 1]], ["ADAS calibration", [0, 4]]],
  [["Electric-vehicle repairs", [0, 1]], ["Total losses", [0, 1, 3]], ["Used-car values", [0, 1, 3]]],
  [["Hire and replacement cars", [0, 1]], ["Bodily-injury awards", [2]]],
  [["Mix of vehicles", [0, 1, 3]]],
];
const ep07S5State = { groups: [], current: -1 };
const ep07CoverY = (i) => 165 + i * 100;

/** Scene 5 picture: the five covers on the left; each page's causes (hidden) on the right. */
function ep07S5Setup(ctx) {
  ep07SetTones(ctx);
  ep07Covers.forEach((c, i) => {
    ctx.el("rect", { x: 120, y: ep07CoverY(i) - 36, width: 440, height: 72, rx: 14, style: `fill: rgba(255,255,255,0.06); stroke: var(--tone-${c.tone}); stroke-width: 3` });
    sceneText(ctx, ctx.root, c.short, 340, ep07CoverY(i) + 9, { anchor: "middle", size: 28, tone: c.tone });
  });
  ep07S5State.current = -1;
  ep07S5State.groups = ep07Drivers.map((chips, g) => {
    const group = ctx.el("g", { style: "opacity: 0" });
    const gap = g === 3 ? 0 : 130;
    chips.forEach(([label, covers], k) => {
      const cy = (g === 3 ? 320 : 200) + k * gap;
      const mix = g === 3;
      ctx.el("rect", { x: 1000, y: cy - 36, width: 480, height: 72, rx: 36,
        style: `fill: rgba(255,255,255,0.08); stroke: ${mix ? "var(--colour-plum)" : "var(--tone-plan)"}; stroke-width: 3${mix ? "; stroke-dasharray: 10 8" : ""}` }, group);
      sceneText(ctx, group, label, 1240, cy + 10, { anchor: "middle", size: 28 });
      for (const i of covers) tbArrow(ctx, group, 996, cy, 566, ep07CoverY(i), `cv${i}`);
    });
    return group;
  });
  const note = sceneText(ctx, ep07S5State.groups[3], "not a price rise: what is claimed on changes", 1240, 410, { anchor: "middle", size: 24, cls: "scene-note" });
  note.style.fill = "var(--colour-plum)";
}

/** Show one page's causes in place of the last. */
async function ep07S5Show(ctx, g) {
  const s = ep07S5State;
  if (s.current >= 0) await sceneFadeOut(ctx, s.groups[s.current], 250);
  s.current = g;
  await sceneFadeIn(ctx, s.groups[g], 500);
}

/** Episode 7, scene 5. */
export const ep07Scene5 = {
  id: "ep07-s5",
  title: "What drives claims inflation",
  kind: "film",
  setup: ep07S5Setup,
  beats: [
    {
      caption: "Claims inflation is not general inflation. It is a bundle of claims inflation drivers, each pushing on certain covers: repair labour and parts, paint and materials, ADAS calibration.",
      run: (ctx) => ep07S5Show(ctx, 0),
      more: "Each arrow says which cover the cause lands on. Garage labour rates, parts prices and paint all feed repair bills, so they push on accidental damage and on third-party property damage, because the other car is repaired the same way. ADAS calibration adds a fixed cost to many repairs and to glass replacement. A shopping-basket index of general prices tells you none of this.",
    },
    {
      caption: "Electric-vehicle repairs are dearer and slower. A total loss is a car written off because repair costs more than it is worth, so used-car values set the payment.",
      run: (ctx) => ep07S5Show(ctx, 1),
      more: "When repairing costs more than the car is worth, the insurer pays the car's value instead: a total loss. Rising used-car values raise those payments on own cars, on third-party cars and on stolen cars. Dearer repairs also push more cars over the line into total loss, so the two drivers feed each other.",
    },
    {
      caption: "Every day a car is off the road costs hire or replacement-car money. Bodily-injury awards are set by courts or rules, which differ by market and change with reform.",
      run: (ctx) => ep07S5Show(ctx, 2),
    },
    {
      caption: "Not inflation: a mix of vehicles. More electric or prestige cars lift the average claim with no price rise at all. Check the mix before calling a jump inflation.",
      run: (ctx) => ep07S5Show(ctx, 3),
      more: "Mix works as it did for segments and channels (Episode 6): if the share of dearer vehicles in the book or in the claims rises, the average claim rises although no price moved. The test is to compare like with like: the same type of vehicle, the same cover, this period against last. If that is flat, it was mix; if that rose, it was inflation.",
    },
  ],
};

const ep07Lg = ep07F.large_claim;
const ep07Base = bibleFigures.tiny_book.book.loss_ratio_pct;
const ep07S6State = { strip: null, bars: null, days: null, band: null, current: -1, boards: [] };
const ep07SmallHeight = (i) => 10 + ((i * 37) % 23);

/** Grow a bar from nothing to its drawn height. */
async function ep07Grow(ctx, rect, ms) {
  const h = Number(rect.getAttribute("height"));
  const y = Number(rect.getAttribute("y"));
  rect.style.opacity = "1";
  await ctx.animate(rect, [{ height: "0px", y: `${y + h}px` }, { height: `${h}px`, y: `${y}px` }], { duration: ms, easing: "ease-out" });
}

/** Scene 6 picture: three hidden boards: the claim sizes, the loss-ratio bars, the month of days. */
function ep07S6Setup(ctx) {
  ep07SetTones(ctx);
  const s = ep07S6State;
  s.current = -1;
  const strip = ctx.el("g", { style: "opacity: 0" });
  ctx.el("line", { class: "tb-axis", x1: 140, y1: 520, x2: 1480, y2: 520 }, strip);
  for (let i = 0; i < 100; i += 1) ctx.el("rect", { x: 150 + i * 10.4, y: 520 - ep07SmallHeight(i), width: 7, height: ep07SmallHeight(i), rx: 2, style: "fill: var(--tone-claims)" }, strip);
  ctx.el("rect", { x: 1300, y: 190, width: 80, height: 330, rx: 8, style: "fill: var(--tone-cv2)" }, strip);
  sceneText(ctx, strip, tbMoney(ep07Lg.claim), 1340, 168, { anchor: "middle", size: 32, tone: "cv2" });
  ctx.el("line", { x1: 150, y1: 440, x2: 1260, y2: 440, style: "stroke: var(--colour-amber); stroke-width: 3; stroke-dasharray: 12 8" }, strip);
  sceneText(ctx, strip, "watch-list threshold, set by the claims team", 150, 420, { size: 24, tone: "cv1" });
  sceneText(ctx, strip, "ordinary claims, one bar each", 700, 570, { anchor: "middle", size: 26 });
  sceneText(ctx, strip, "one large claim", 1340, 570, { anchor: "middle", size: 26, tone: "cv2" });
  sceneText(ctx, strip, "heights illustrative, not to scale", 150, 640, { size: 22, cls: "scene-note" });
  const board = ctx.el("g", { style: "opacity: 0" });
  s.bars = tbBars(ctx, board, { x: 250, y: 130, w: 1000, h: 380, max: 120, gap: 0.45, bars: [
    { label: "Today", value: ep07Base, tone: "plan", text: tbPct(ep07Base) },
    { label: "One 2,500,000 claim", value: ep07Lg.loss_ratio_after_pct, tone: "cv2", text: tbPct(ep07Lg.loss_ratio_after_pct) },
    { label: "A 10% severity trend", value: ep07Lg.trend_loss_ratio_pct, tone: "cv2", text: tbPct(ep07Lg.trend_loss_ratio_pct) }] });
  sceneText(ctx, board, `+${tbNum(ep07Lg.points, 1)} points, once`, 750, 590, { anchor: "middle", size: 30, tone: "cv2" });
  sceneText(ctx, board, `+${tbNum(ep07Lg.trend_points, 1)} points, and again next year`, 1083, 636, { anchor: "middle", size: 28, tone: "cv2" });
  const days = ctx.el("g", { style: "opacity: 0" });
  s.band = ctx.el("rect", { x: 140, y: 500 - (ep07F.weather.normal_max / ep07F.weather.peak) * 330, width: 1220, height: (ep07F.weather.normal_max / ep07F.weather.peak) * 330, style: "fill: var(--tone-noise)" }, days);
  s.days = ep07Days(ctx, days, { x: 150, base: 500, w: 1200, h: 330 });
  sceneText(ctx, days, `normal days: ${ep07F.weather.normal_min} or ${ep07F.weather.normal_max} claims`, 900, 450, { size: 24, cls: "scene-note" });
  s.label = sceneText(ctx, days, "", s.days.storm.getAttribute("x") - 0, 220, { size: 28 });
  s.boards = [strip, board, days];
}

/** Show a board in place of the last. */
async function ep07S6Show(ctx, b) {
  const s = ep07S6State;
  if (s.current >= 0 && s.current !== b) await sceneFadeOut(ctx, s.boards[s.current], 250);
  s.current = b;
  await sceneFadeIn(ctx, s.boards[b], 400);
}

/** Episode 7, scene 6. */
export const ep07Scene6 = {
  id: "ep07-s6",
  title: "Large losses and weather",
  kind: "film",
  setup: ep07S6Setup,
  beats: [
    {
      caption: `A large-loss watch-list names every claim above a set size and follows it one by one. Ours holds a single bodily-injury claim of ${tbMoney(ep07Lg.claim)}.`,
      run: (ctx) => ep07S6Show(ctx, 0),
      more: `The claims team sets a size above which a claim is listed, then tracks each listed claim: what is paid, what is still reserved, whether anything can be recovered. Large claims are few, so they are read one at a time, not averaged into the trend. The ${tbMoney(ep07Lg.claim)} claim is the one used in the reinsurance example of the Tiny Book.`,
    },
    {
      caption: `One ${tbMoney(ep07Lg.claim)} claim lifts the loss ratio from ${tbPct(ep07Base)} to ${tbPct(ep07Lg.loss_ratio_after_pct)}, once. A 10% severity trend on bodily injury lifts it to ${tbPct(ep07Lg.trend_loss_ratio_pct)}, and keeps lifting it.`,
      run: async (ctx) => { await ep07S6Show(ctx, 1); await ep07S6State.bars.grow(1000); },
      more: `The claim: ${tbMoney(ep07Lg.claim)} ÷ ${tbMoney(ep07Lg.premium)} of premium = ${tbNum(ep07Lg.points, 1)} points, so ${tbPct(ep07Base)} + ${tbNum(ep07Lg.points, 1)} = ${tbPct(ep07Lg.loss_ratio_after_pct)}. The trend: ${tbPct(ep07Lg.trend_loss_ratio_pct)} − ${tbPct(ep07Base)} = ${tbNum(ep07Lg.trend_points, 1)} points. The claim is about ${tbNum(ep07Lg.times, 0)} times bigger but does not repeat on a schedule; the trend does.`,
    },
    {
      caption: `A weather event is hail, flood or a storm that brings many claims in a few days. Here ${ep07F.weather.peak} claims arrive on day ${ep07F.weather.storm_day}, against ${ep07F.weather.normal_min} or ${ep07F.weather.normal_max} on a normal day.`,
      run: async (ctx) => {
        await ep07S6Show(ctx, 2);
        await Promise.all(ep07S6State.days.bars.map((r, i) => ep07Grow(ctx, r, 500 + i * 15)));
        await sceneFadeIn(ctx, ep07S6State.days.label, 300);
      },
    },
    {
      caption: "Set the storm days and the large claims aside, then read the trend on what is left. The steady drift is what you price and reserve for.",
      run: async (ctx) => {
        const d = ep07S6State.days;
        for (const r of [d.storm, ...d.tail]) { await ctx.animate(r, [{ opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }], { duration: 400 }); r.style.fill = "var(--colour-amber)"; }
        ep07S6State.label.textContent = "weather event: set apart";
        ep07S6State.label.style.fill = "var(--colour-amber)";
        ep07S6State.label.setAttribute("x", Number(d.storm.getAttribute("x")) + 60);
        await sceneFadeIn(ctx, ep07S6State.label, 400);
      },
      more: `Daily claims run at ${ep07F.weather.normal_min} to ${ep07F.weather.normal_max}, the shaded band. The storm brings ${ep07F.weather.peak} on day ${ep07F.weather.storm_day}, then a tail that fades within days. The month holds ${ep07F.weather.total} claims in all, but most of the excess comes from one event. Claims are tagged to the event so the trend is read without it. If counts stayed at six a day for months, that would be a trend, not a weather event.`,
    },
  ],
};
