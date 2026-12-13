/**
 * scenes_diagnose.js — Episode 7, decisions 1-2. Decision 1: the average claim jumped in a
 * quarter (inflation, a mix of vehicles, or a few large claims?); the evidence is on screen
 * (segment shares unchanged, 211 claims together and one tower) and the reveal removes the
 * large claim. Decision 2: a spike of claims in one month (a trend, a weather event or a
 * change in counting?).
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbBars, tbTile, tbArrow } from "../shared/tiny_book_draw.js";
import { ep07F, ep07SetTones, ep07Sign, ep07Days } from "./ep07_world.js";

const ep07Q = ep07F.quarter;
const ep07Shares = ep07Q.segment_share_pct;
const ep07D1State = { tiles: [], tower: null, group: null, extra: null, evidence: null };
const ep07D1Options = [
  { id: "inflation", label: "Claims inflation", x: 110, y: 560, width: 440, height: 90 },
  { id: "mix", label: "Mix of vehicles", x: 580, y: 560, width: 440, height: 90 },
  { id: "large", label: "A few large claims", x: 1050, y: 560, width: 440, height: 90 },
];
const ep07D1Hints = {
  inflation: `Inflation would lift most claims. In the strip, ${ep07Q.others} of ${ep07Q.claims} claims sit together and one stands far above them.`,
  mix: `Segments' shares of claims are the same in both quarters (young ${tbNum(ep07Shares.young, 1)}%, mature ${tbNum(ep07Shares.mature, 1)}%). A vehicle shift would spread claims out, not leave one tower.`,
};

/** Decision 1 picture: two tiles, segment shares, the claim-size strip and a hidden third tile. */
function ep07D1Setup(ctx) {
  ep07SetTones(ctx);
  const s = ep07D1State;
  s.tiles = [["Average claim, last quarter", "plan", ep07Q.last_severity, 110], ["Average claim, this quarter", "claims", ep07Q.this_severity, 280]].map(([label, tone, v, y]) =>
    tbTile(ctx, ctx.root, { x: 100, y, w: 400, h: 140, label, value: tbMoney(v), tone, size: 54 }));
  tbArrow(ctx, ctx.root, 300, 252, 300, 278);
  sceneText(ctx, ctx.root, `${ep07Q.claims} claims in each quarter`, 100, 462, { size: 24, cls: "scene-note" });
  s.extra = tbTile(ctx, ctx.root, { x: 100, y: 485, w: 400, h: 140, label: "Without the large claim", value: tbMoney(ep07Q.others_severity), tone: "profit", size: 54 });
  s.extra.group.style.opacity = "0";
  sceneText(ctx, ctx.root, "share of claims, by segment", 540, 128, { size: 24, cls: "scene-note" });
  const seg = ["young", "mature", "families", "prestige"];
  tbBars(ctx, ctx.root, { x: 540, y: 150, w: 440, h: 250, max: 45, gap: 0.3, bars: seg.map((k, i) => ({ label: ["Young", "Mature", "Families", "Prestige"][i], value: ep07Shares[k], tone: k, text: `${tbNum(ep07Shares[k], 1)}%` })) }).grow(1);
  sceneText(ctx, ctx.root, "the same in both quarters", 760, 480, { anchor: "middle", size: 24, cls: "scene-note" });
  sceneText(ctx, ctx.root, "this quarter's claims, by size", 1030, 128, { size: 24, cls: "scene-note" });
  ctx.el("line", { class: "tb-axis", x1: 1020, y1: 400, x2: 1500, y2: 400 });
  for (let i = 0; i < ep07Q.others; i += 1) ctx.el("rect", { x: 1030 + i * 1.9, y: 400 - (12 + ((i * 7) % 11)), width: 1.3, height: 12 + ((i * 7) % 11), style: "fill: var(--tone-claims)" });
  s.tower = ctx.el("rect", { x: 1450, y: 150, width: 40, height: 250, rx: 4, style: "fill: var(--tone-claims)" });
  sceneText(ctx, ctx.root, tbMoney(ep07Q.large), 1470, 132, { anchor: "middle", size: 26 });
  sceneText(ctx, ctx.root, `${ep07Q.others} claims`, 1230, 440, { anchor: "middle", size: 24 });
  sceneText(ctx, ctx.root, "1 claim", 1470, 440, { anchor: "middle", size: 24 });
  sceneText(ctx, ctx.root, "heights not to scale", 1030, 480, { size: 22, cls: "scene-note" });
  s.group = ctx.el("g", {});
}

/** Episode 7, decision 1. */
export const ep07Decision1 = {
  id: "ep07-d1",
  title: "Severity jumped this quarter",
  kind: "decision",
  setup: ep07D1Setup,
  beats: [
    {
      caption: `The quarterly pack: the average claim jumped from ${tbMoney(ep07Q.last_severity)} to ${tbMoney(ep07Q.this_severity)}. Claims inflation, a mix of vehicles, or a few large claims?`,
      run: async (ctx) => {
        for (;;) {
          ep07D1State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep07D1State.group, prompt: "What lifted the average claim?", options: ep07D1Options, answer: "large" });
          if (chosen === "large") return;
          ctx.hint(ep07D1Hints[chosen], 5000);
          await ctx.wait(5000);
        }
      },
    },
    {
      caption: `A few large claims, here one. Without the ${tbMoney(ep07Q.large)} claim, ${ep07Q.others} claims average ${tbMoney(ep07Q.others_severity)}, ${ep07Sign(ep07Q.others_change_pct, 1)} on ${tbMoney(ep07Q.last_severity)}: a steady drift.`,
      run: async (ctx) => {
        const s = ep07D1State;
        s.group.replaceChildren();
        s.tower.style.fill = "var(--colour-amber)";
        await ctx.animate(s.tower, [{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], { duration: 600 });
        await sceneFadeIn(ctx, s.extra.group, 500);
      },
      more: `Take the large claim out: ${tbMoney(ep07Q.this_total)} − ${tbMoney(ep07Q.large)} = ${tbMoney(ep07Q.others_total)}, spread over ${ep07Q.others} claims: ${tbMoney(ep07Q.others_total)} ÷ ${ep07Q.others} = ${tbMoney(ep07Q.others_severity)}. Against ${tbMoney(ep07Q.last_severity)}, that is ${tbMoney(ep07Q.others_severity)} ÷ ${tbMoney(ep07Q.last_severity)} = ${tbNum(ep07Q.others_severity / ep07Q.last_severity, 4)}, so ${ep07Sign(ep07Q.others_change_pct, 1)}. Segment shares did not move, so mix is ruled out too.`,
    },
    {
      caption: `The trap: reading one large claim as a trend. List it on the large-loss watch-list; price and reserve on the other ${ep07Q.others}. Their ${tbNum(ep07Q.others_change_pct, 1)}% drift is real, if modest.`,
      run: async (ctx) => { await ctx.wait(300); },
      more: "A large claim is a single event with its own handling: the claims team follows it, reserving sets its own reserve, and reinsurance may recover part of it. A trend repeats, so it belongs in prices and in the expected loss ratio. Mixing the two makes a quarter look worse than the underlying business, or hides a real drift behind one big number.",
    },
  ],
};

const ep07W = ep07F.weather;
const ep07D2State = { days: null, group: null, notes: null, sum: null, label: null };
const ep07D2Options = [
  { id: "trend", label: "A new claims trend", x: 110, y: 560, width: 440, height: 90 },
  { id: "weather", label: "A weather event", x: 580, y: 560, width: 440, height: 90 },
  { id: "counting", label: "A change in counting", x: 1050, y: 560, width: 440, height: 90 },
];
const ep07D2Hints = {
  trend: `A trend would stay up. Here the count is back to ${ep07W.normal_min} or ${ep07W.normal_max} a day within a week.`,
  counting: "The note says claims were counted the same way all month, and a hail warning came the day before.",
};
const ep07EventClaims = ep07W.days[ep07W.storm_day - 1] + ep07W.days[ep07W.storm_day] + ep07W.days[ep07W.storm_day + 1];

/** Decision 2 picture: a month of daily claims, with two notes, and a hidden sum. */
function ep07D2Setup(ctx) {
  ep07SetTones(ctx);
  const s = ep07D2State;
  s.days = ep07Days(ctx, ctx.root, { x: 150, base: 430, w: 1200, h: 250 });
  s.days.bars.forEach((r) => { r.style.opacity = "1"; });
  s.days.label.style.opacity = "1";
  sceneText(ctx, ctx.root, "claims a day, one month · simulated", 150, 130, { size: 24, cls: "scene-note" });
  sceneText(ctx, ctx.root, `hail warning issued, day ${ep07W.storm_day - 1}`, Number(s.days.storm.getAttribute("x")) - 20, 215, { anchor: "end", size: 24, tone: "cv1" });
  sceneText(ctx, ctx.root, "claims counted the same way all month", 1350, 130, { anchor: "end", size: 24, cls: "scene-note" });
  s.sum = sceneText(ctx, ctx.root, `storm days: ${ep07W.days[ep07W.storm_day - 1]} + ${ep07W.days[ep07W.storm_day]} + ${ep07W.days[ep07W.storm_day + 1]} = ${ep07EventClaims} of ${ep07W.total} claims this month`, 750, 540, { anchor: "middle", size: 32 });
  s.sum.style.opacity = "0";
  s.label = sceneText(ctx, ctx.root, "weather event", Number(s.days.storm.getAttribute("x")) + 60, 190, { size: 28, tone: "cv1" });
  s.label.style.opacity = "0";
  s.group = ctx.el("g", {});
}

/** Episode 7, decision 2. */
export const ep07Decision2 = {
  id: "ep07-d2",
  title: "A spike in claims",
  kind: "decision",
  setup: ep07D2Setup,
  beats: [
    {
      caption: `Claims spiked this month: ${ep07W.peak} on day ${ep07W.storm_day}, then ${ep07W.days[ep07W.storm_day]}, then ${ep07W.days[ep07W.storm_day + 1]}. A new frequency trend, a weather event, or a change in counting?`,
      run: async (ctx) => {
        for (;;) {
          ep07D2State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep07D2State.group, prompt: "What is this spike?", options: ep07D2Options, answer: "weather" });
          if (chosen === "weather") return;
          ctx.hint(ep07D2Hints[chosen], 5000);
          await ctx.wait(5000);
        }
      },
    },
    {
      caption: `A weather event: ${ep07W.peak} claims in a day, a tail of ${ep07W.days[ep07W.storm_day]} and ${ep07W.days[ep07W.storm_day + 1]}, then normal again. Tag them to the event and keep them out of the frequency trend.`,
      run: async (ctx) => {
        const s = ep07D2State;
        s.group.replaceChildren();
        for (const r of [s.days.storm, ...s.days.tail]) { await ctx.animate(r, [{ opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }], { duration: 400 }); r.style.fill = "var(--colour-amber)"; }
        await sceneFadeIn(ctx, s.label, 400);
        await sceneFadeIn(ctx, s.sum, 500);
      },
      more: `Three days carry ${ep07W.days[ep07W.storm_day - 1]} + ${ep07W.days[ep07W.storm_day]} + ${ep07W.days[ep07W.storm_day + 1]} = ${ep07EventClaims} of the month's ${ep07W.total} claims. The other ${ep07W.days.length - 3} days run at ${ep07W.normal_min} to ${ep07W.normal_max} a day. A spike with a cause, a quick fade and a return to normal is an event; a rise that stays is a trend.`,
    },
    {
      caption: `Tell reserving: the claims are real and will be paid. Read the frequency trend without them. If ${ep07W.days[ep07W.storm_day + 1]} a day became normal for months, that would be a trend.`,
      run: async (ctx) => { await sceneFadeOut(ctx, ep07D2State.sum, 300); await ctx.wait(200); },
      more: "The event claims still cost money this year, so the loss ratio and the reserve carry them, and reinsurance may respond if the event is large enough. What changes is what you learn from them: a one-off event says nothing about next year's frequency, so it stays out of the trend that pricing uses. Weather events are also a reason to watch how many policies sit in one area.",
    },
  ],
};
