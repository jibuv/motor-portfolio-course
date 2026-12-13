/**
 * scenes_earned.js — Episode 5, scene 3 and decision 2: written against earned rate. Twelve
 * policies written mid-month through year 1, each earning over twelve months; the part
 * earned before 31 December glows. The decision asks what rate year 1's earned premium
 * carries; the reveal draws the earned-rate line under the written-rate line.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbNum } from "../shared/tiny_book_draw.js";

const ep05Earned = bibleFigures.ep05.earned;
const ep05X0 = 200;
const ep05Month = 53.33;
const ep05YearEnd = ep05X0 + 12 * ep05Month;
const ep05MonthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ep05Rate = (v) => `${tbNum(v, 0)}%`;
/** Rate strip: 0% at y 640, the written rate at y 540. */
const ep05StripY = (v) => 640 - (v / ep05Earned.written_pct) * 100;
const ep05EarnState = { bars: [], early: [], late: [], written: null, earned1: null, earned2: null, avg: null, strip: null, label2: null };

/** The timeline, twelve hidden policy bars, and the rate strip (written line hidden). */
function ep05EarnSetup(ctx) {
  sceneText(ctx, ctx.root, "Year 1", (ep05X0 + ep05YearEnd) / 2, 80, { anchor: "middle", size: 28 });
  sceneText(ctx, ctx.root, "Year 2", ep05YearEnd + 6 * ep05Month, 80, { anchor: "middle", size: 28 });
  const dash = "stroke: var(--tone-plan); stroke-width: 3; stroke-dasharray: 10 8";
  ctx.el("line", { x1: ep05YearEnd, y1: 92, x2: ep05YearEnd, y2: 480, style: dash });
  sceneText(ctx, ctx.root, "31 Dec", ep05YearEnd + 10, 112, { size: 20, cls: "scene-note" });
  ep05EarnState.bars = [];
  ep05EarnState.early = [];
  ep05EarnState.late = [];
  ep05MonthNames.forEach((name, i) => {
    const y = 110 + i * 31;
    const x = ep05X0 + (i + 0.5) * ep05Month;
    const g = ctx.el("g", { style: "opacity: 0" });
    sceneText(ctx, g, name, x - 10, y + 19, { anchor: "end", size: 18 });
    const early = ctx.el("rect", { x, y, width: ep05YearEnd - x, height: 24, rx: 5, style: "fill: var(--tone-premium); opacity: 0.45" }, g);
    const late = ctx.el("rect", { x: ep05YearEnd, y, width: x + 12 * ep05Month - ep05YearEnd, height: 24, rx: 5, style: "fill: var(--tone-premium); opacity: 0.45" }, g);
    ep05EarnState.bars.push(g);
    ep05EarnState.early.push(early);
    ep05EarnState.late.push(late);
  });
  const strip = ctx.el("g", {});
  ctx.el("line", { x1: ep05YearEnd, y1: 500, x2: ep05YearEnd, y2: 650, style: dash }, strip);
  ctx.el("line", { class: "tb-axis", x1: ep05X0, y1: 640, x2: ep05X0 + 24 * ep05Month, y2: 640 }, strip);
  sceneText(ctx, strip, "0%", ep05X0 - 12, 647, { anchor: "end", size: 20 });
  sceneText(ctx, strip, ep05Rate(ep05Earned.written_pct), ep05X0 - 12, ep05StripY(ep05Earned.written_pct) + 7, { anchor: "end", size: 20 });
  const line = (points, style) => ctx.el("polyline", { points: points.map(([m, v]) => `${ep05X0 + m * ep05Month},${ep05StripY(v)}`).join(" "),
    style: `fill: none; stroke-width: 6; stroke-linejoin: round; opacity: 0; ${style}` }, strip);
  ep05EarnState.written = ctx.el("g", { style: "opacity: 0" }, strip);
  ctx.el("line", { x1: ep05X0, y1: ep05StripY(ep05Earned.written_pct), x2: ep05X0 + 24 * ep05Month, y2: ep05StripY(ep05Earned.written_pct),
    style: "stroke: var(--colour-amber); stroke-width: 12" }, ep05EarnState.written);
  sceneText(ctx, ep05EarnState.written, "written rate", ep05X0 + 24 * ep05Month, ep05StripY(ep05Earned.written_pct) - 16, { anchor: "end", size: 22 }).style.fill = "var(--colour-amber)";
  const months = ep05Earned.months.map((r) => [r.month - 0.5, r.earned_pct]);
  ep05EarnState.earned1 = line([[0, 0], ...months.slice(0, 12), [12, ep05Earned.year2_pct]], "stroke: var(--tone-premium)");
  ep05EarnState.earned2 = line([[12, ep05Earned.year2_pct], ...months.slice(12), [24, ep05Earned.year2_pct]], "stroke: var(--tone-premium)");
  ep05EarnState.avg = ctx.el("g", { style: "opacity: 0" }, strip);
  ctx.el("line", { x1: ep05X0, y1: ep05StripY(ep05Earned.year1_pct), x2: ep05YearEnd, y2: ep05StripY(ep05Earned.year1_pct),
    style: "stroke: var(--tone-plan); stroke-width: 2; stroke-dasharray: 8 8" }, ep05EarnState.avg);
  sceneText(ctx, ep05EarnState.avg, `year 1 earned: ${ep05Rate(ep05Earned.year1_pct)}`, ep05X0 + 20, ep05StripY(ep05Earned.year1_pct) - 12, { size: 22, tone: "premium" });
  ep05EarnState.label2 = sceneText(ctx, strip, "earned rate", ep05YearEnd + 30, ep05StripY(ep05Earned.year2_pct) + 34, { size: 22, tone: "premium" });
  ep05EarnState.label2.style.opacity = "0";
  ep05EarnState.strip = strip;
}

/** Light the part of every policy earned in year 1; dim the rest. */
function ep05EarnLight(ctx) {
  return Promise.all(ep05EarnState.early.map((rect, i) => ctx.animate(rect, [{ opacity: 0.45 }, { opacity: 1 }], { duration: 500, delay: i * 60 })
    .then(() => { rect.style.opacity = "1"; ep05EarnState.late[i].style.opacity = "0.18"; })));
}

/** Episode 5, scene 3. */
export const ep05Scene3 = {
  id: "ep05-s3",
  title: "Written and earned",
  kind: "film",
  setup: ep05EarnSetup,
  beats: [
    {
      caption: `On 1 January the ${ep05Rate(ep05Earned.written_pct)} rate goes live. Every policy written from then on carries it: the written rate is ${ep05Rate(ep05Earned.written_pct)} from day one.`,
      run: (ctx) => sceneFadeIn(ctx, ep05EarnState.written, 600),
      more: "The written rate is the rate change carried by the policies written in a period, new and renewed. It moves the day new rates go live, which is why trading meetings watch it weekly.",
    },
    {
      caption: "Policies are written evenly through the year. Each one earns its premium a twelfth a month over the twelve months that follow.",
      run: async (ctx) => { for (const bar of ep05EarnState.bars) await sceneFadeIn(ctx, bar, 160); },
      more: "Each bar is the policies written in one month, drawn from the middle of that month for twelve months. Premium is earned as cover is given, so a policy written in March earns its premium from March to the following March.",
    },
    {
      caption: "By 31 December a January policy has earned almost all its year. A December policy has earned almost none.",
      run: (ctx) => ep05EarnLight(ctx),
    },
  ],
};

const ep05D2Options = [
  { id: "full", label: `${ep05Rate(ep05Earned.written_pct)}: the full rate`, x: 130, y: 540, width: 420, height: 90 },
  { id: "half", label: `${ep05Rate(ep05Earned.year1_pct)}: about half`, x: 590, y: 540, width: 420, height: 90 },
  { id: "none", label: "0%: none yet", x: 1050, y: 540, width: 420, height: 90 },
];
const ep05D2Hints = {
  full: "Earned premium this year includes last year's policies, still earning on the old rates. Look at how much of each bar is lit.",
  none: "Every lit part was written after 1 January, on the new rates. Some of the new rate is earned this year.",
};
const ep05D2State = { group: null };

/** Episode 5, decision 2. */
export const ep05Decision2 = {
  id: "ep05-d2",
  title: "What has been earned?",
  kind: "decision",
  setup: (ctx) => {
    ep05EarnSetup(ctx);
    ep05EarnState.bars.forEach((bar, i) => { bar.style.opacity = "1"; ep05EarnState.early[i].style.opacity = "1"; ep05EarnState.late[i].style.opacity = "0.18"; });
    ep05EarnState.strip.style.opacity = "0";
    ep05EarnState.written.style.opacity = "1";
    ep05D2State.group = ctx.el("g", {});
  },
  beats: [
    {
      caption: `The written rate is ${ep05Rate(ep05Earned.written_pct)} all year. What rate does this year's earned premium carry?`,
      run: async (ctx) => {
        for (;;) {
          ep05D2State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep05D2State.group, prompt: "Earned rate in year 1?", options: ep05D2Options, answer: "half" });
          if (chosen === "half") return;
          ctx.hint(ep05D2Hints[chosen], 4500);
          await ctx.wait(4500);
        }
      },
    },
    {
      caption: `The average policy is written on 1 July and earns half its year by December. So the earned rate this year is ${ep05Rate(ep05Earned.written_pct)} × ½ = ${ep05Rate(ep05Earned.year1_pct)}.`,
      run: async (ctx) => {
        ep05D2State.group.replaceChildren();
        await sceneFadeIn(ctx, ep05EarnState.strip, 400);
        await sceneFadeIn(ctx, ep05EarnState.earned1, 900);
        await sceneFadeIn(ctx, ep05EarnState.avg, 400);
      },
      more: [
        `The earned rate is the rate change carried by the premium earned in a period. In January almost all earned premium comes from last year's policies on old rates; by December almost all comes from policies on new rates. Month by month the earned rate climbs from about 0% to ${ep05Rate(ep05Earned.written_pct)}.`,
        `Averaged over the year, the lit parts of the bars cover half of the policies' twelve months: a policy written in mid-January earns nearly all of its year by December, one written in mid-December hardly any, and the average policy, written on 1 July, earns half. So year 1 earns ${ep05Rate(ep05Earned.written_pct)} × ${ep05Earned.year1_share_pct}% = ${ep05Rate(ep05Earned.year1_pct)}.`,
      ].join("\n\n"),
    },
    {
      caption: `In year 2 every policy earning carries the new rate, so the earned rate reaches ${ep05Rate(ep05Earned.year2_pct)}. This lag is earning-through.`,
      run: async (ctx) => {
        for (const late of ep05EarnState.late) late.style.opacity = "1";
        await sceneFadeIn(ctx, ep05EarnState.earned2, 900);
        await sceneFadeIn(ctx, ep05EarnState.label2, 300);
      },
      more: "Earning-through is the time a written rate change takes to reach earned premium: for annual policies written evenly, two years from the day it goes live. Earned premium is what the loss ratio divides by, so a rate taken in January only half helps this year's loss ratio.",
    },
  ],
};
