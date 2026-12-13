/**
 * scenes_work.js — Episode 7, scene 7 and decision 3: the journey of a claim and the levers on
 * it (cycle time, repair network, total-loss decision, recovery, suspected fraud) with one lever
 * sized on the book; then matching four problems to four levers.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbNum, tbPct } from "../shared/tiny_book_draw.js";
import { formulaBuild } from "../../interfaces/formula/formula_draw.js";
import { ep07F, ep07Covers, ep07SetTones, ep07Eq, ep07Stack } from "./ep07_world.js";

const ep07Lv = ep07F.lever;
const ep07WkLr = bibleFigures.tiny_book.book.loss_ratio_pct;
const ep07AdShare = ep07Covers[0].share_pct;
const ep07NodeX = [250, 600, 950, 1300];
const ep07Steps = ["Reported", "Assessed", "Repaired or paid", "Closed"];
const ep07LeverText = [["suspected fraud", "investigated first"], ["total-loss decision", "repair or write off"], ["repair network", "agreed prices"], ["recovery", "money won back"]];
const ep07S7State = { journey: null, bracket: null, levers: [], eqs: [], notes: [], stack: null };

/** Scene 7 picture: four steps of a claim, the cycle-time bracket, four levers and two formulas (hidden). */
function ep07S7Setup(ctx) {
  ep07SetTones(ctx);
  const s = ep07S7State;
  s.journey = ctx.el("g", {});
  ctx.el("line", { x1: ep07NodeX[0], y1: 200, x2: ep07NodeX[3], y2: 200, style: "stroke: var(--tone-plan); stroke-width: 4; opacity: 0.5" }, s.journey);
  ep07NodeX.forEach((x, i) => {
    const g = ctx.el("g", { style: "opacity: 0" }, s.journey);
    ctx.el("circle", { cx: x, cy: 200, r: 34, style: "fill: var(--colour-deep-water); stroke: var(--colour-teal); stroke-width: 5" }, g);
    sceneText(ctx, g, String(i + 1), x, 213, { anchor: "middle", size: 36 });
    sceneText(ctx, g, ep07Steps[i], x, 282, { anchor: "middle", size: 28 });
  });
  s.bracket = ctx.el("g", { style: "opacity: 0" }, s.journey);
  ctx.el("path", { d: `M ${ep07NodeX[0]} 330 v 20 H ${ep07NodeX[3]} v -20`, style: "stroke: var(--colour-amber); stroke-width: 4; fill: none" }, s.bracket);
  sceneText(ctx, s.bracket, "cycle time: days from report to closing", 775, 392, { anchor: "middle", size: 30 }).style.fill = "var(--colour-amber)";
  sceneText(ctx, s.bracket, "a hire car runs the whole time", 775, 432, { anchor: "middle", size: 24, cls: "scene-note" });
  s.levers = ep07LeverText.map(([a, b], i) => {
    const g = ctx.el("g", { style: "opacity: 0" }, s.journey);
    ctx.el("rect", { x: ep07NodeX[i] - 150, y: 500, width: 300, height: 110, rx: 18, style: "fill: rgba(255,255,255,0.07); stroke: var(--tone-cv1); stroke-width: 3" }, g);
    sceneText(ctx, g, a, ep07NodeX[i], 548, { anchor: "middle", size: 28, tone: "cv1" });
    sceneText(ctx, g, b, ep07NodeX[i], 588, { anchor: "middle", size: 24, cls: "scene-note" });
    return g;
  });
  const cut = ep07Lv.claims_change_pct;
  s.eqs = [
    ep07Eq(ctx, ctx.root, [`${ep07AdShare}%`, "×", `${ep07Lv.cut_pct}%`, "=", `${tbNum(-cut, 1)}%`], { x: 200, y: 330, size: 48, prefix: "l1-" }),
    ep07Eq(ctx, ctx.root, [tbPct(ep07WkLr), "×", tbNum(1 + cut / 100, 3), "=", tbPct(ep07Lv.loss_ratio_pct)], { x: 200, y: 520, size: 48, prefix: "l2-" }),
  ];
  s.notes = ["accidental damage's share of claims × the cut in its severity = the cut in the book's claims", "today's loss ratio × (1 − the cut) = the loss ratio after"].map((t, i) => {
    const n = sceneText(ctx, ctx.root, t, 200, 385 + i * 190, { size: 26, cls: "scene-note" });
    n.style.opacity = "0";
    return n;
  });
  s.stack = ep07Stack(ctx, ctx.root, { x: 150, y: 100, w: 1300, h: 56, legend: false });
  s.stack.showSplit();
  s.stack.focus(0);
  s.stack.group.style.opacity = "0";
}

/** Episode 7, scene 7. */
export const ep07Scene7 = {
  id: "ep07-s7",
  title: "Working the claim",
  kind: "film",
  setup: ep07S7Setup,
  beats: [
    {
      caption: "A claim's journey: reported, assessed, repaired or paid, closed. Cycle time is the days from report to closing; the longer it runs, the more hire-car days and cost.",
      run: async (ctx) => {
        const nodes = [...ep07S7State.journey.children].filter((n) => n.tagName === "g" && n !== ep07S7State.bracket && !ep07S7State.levers.includes(n));
        for (const n of nodes) await sceneFadeIn(ctx, n, 350);
        await sceneFadeIn(ctx, ep07S7State.bracket, 600);
      },
      more: "Cycle time is measured per claim and per cover: a windscreen is closed in days, a bodily-injury claim in years, so compare like with like. A shorter cycle time on repairs cuts hire-car days and often the repair bill; but speed bought by skipping checks can raise what is paid, so it is watched with quality and complaints.",
    },
    {
      caption: "Two levers on the repair: a repair network, garages the insurer directs claims to at agreed prices and quality; and the total-loss decision, repair cost against the car's value.",
      run: async (ctx) => { await sceneFadeIn(ctx, ep07S7State.levers[1], 450); await sceneFadeIn(ctx, ep07S7State.levers[2], 450); },
    },
    {
      caption: "Recovery is money won back after payment: from the at-fault driver's insurer, or from selling a written-off car. Suspected fraud is investigated before anything is paid.",
      run: async (ctx) => { await sceneFadeIn(ctx, ep07S7State.levers[0], 450); await sceneFadeIn(ctx, ep07S7State.levers[3], 450); },
    },
    {
      caption: `Claims initiatives are levers on the book. A repair network that cuts accidental-damage severity ${ep07Lv.cut_pct}% cuts book claims ${tbNum(-ep07Lv.claims_change_pct, 1)}% and the loss ratio from ${tbPct(ep07WkLr)} to ${tbPct(ep07Lv.loss_ratio_pct)}.`,
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep07S7State.journey, 350);
        await sceneFadeIn(ctx, ep07S7State.stack.group, 400);
        await formulaBuild(ctx, ep07S7State.eqs[0].drawing, ep07S7State.eqs[0].ids, { each: 170 });
        await sceneFadeIn(ctx, ep07S7State.notes[0], 300);
        await formulaBuild(ctx, ep07S7State.eqs[1].drawing, ep07S7State.eqs[1].ids, { each: 170 });
        await sceneFadeIn(ctx, ep07S7State.notes[1], 300);
      },
      more: `Accidental damage is ${ep07AdShare}% of claims, so ${ep07AdShare}% × ${ep07Lv.cut_pct}% = ${tbNum(-ep07Lv.claims_change_pct, 1)}% of the book's claims. Then ${tbPct(ep07WkLr)} × (1 − ${tbNum(-ep07Lv.claims_change_pct / 100, 3)}) = ${tbPct(ep07WkLr)} × ${tbNum(1 + ep07Lv.claims_change_pct / 100, 3)} = ${tbPct(ep07Lv.loss_ratio_pct)}. That is a lever worth a rate rise of about the same size, but it takes effect as claims are handled, and it is owned by claims, not by you.`,
    },
  ],
};

const ep07D3Items = [
  { id: "hire", label: "Long hire days", x: 300, y: 185, width: 420, height: 64 },
  { id: "paint", label: "Dear paint rates", x: 300, y: 295, width: 420, height: 64 },
  { id: "fault", label: "Not-our-fault", x: 300, y: 405, width: 420, height: 64 },
  { id: "value", label: "Repair > value", x: 300, y: 515, width: 420, height: 64 },
];
const ep07D3Targets = [
  { id: "cycle", label: "Faster cycle time", colour: "var(--colour-teal)", x: 760, y: 140, width: 760, height: 90 },
  { id: "network", label: "Repair network", colour: "var(--colour-amber)", x: 760, y: 250, width: 760, height: 90 },
  { id: "recovery", label: "Recovery", colour: "var(--colour-ember)", x: 760, y: 360, width: 760, height: 90 },
  { id: "total", label: "Total-loss decision", colour: "var(--colour-plum)", x: 760, y: 470, width: 760, height: 90 },
];
const ep07D3Pairs = { hire: "cycle", paint: "network", fault: "recovery", value: "total" };
const ep07D3Hints = {
  hire: "Hire cars are paid by the day while the claim is open. The lever that shortens the days is the claim's cycle time.",
  paint: "Rates for paint and labour are agreed with garages in advance: that is what a repair network is for.",
  fault: "When the other driver caused the crash, their insurer should repay the claim: that is recovery.",
  value: "If the repair would cost more than the car is worth, the choice is write-off: the total-loss decision.",
};
const ep07D3State = { group: null };

/** Episode 7, decision 3. */
export const ep07Decision3 = {
  id: "ep07-d3",
  title: "Which lever?",
  kind: "decision",
  setup: (ctx) => { ep07D3State.group = ctx.el("g", {}); },
  beats: [
    {
      caption: "Four problems from the monthly claims review. Drag each to the claims lever that fits it.",
      run: (ctx) => ctx.ask({ type: "drag", root: ep07D3State.group, prompt: "Match each problem to its lever", items: ep07D3Items, targets: ep07D3Targets,
        pairs: ep07D3Pairs, answer: ep07D3Pairs, hintFor: (id) => ep07D3Hints[id] }),
    },
    {
      caption: "A faster cycle time cuts hire days; a repair network holds paint and labour rates; recovery wins back not-our-fault claims; a total-loss decision stops repairs dearer than the car.",
      run: (ctx) => ctx.wait(600),
      more: `Each lever acts on one part of the cost, so the size of the prize differs: a repair network acts on accidental damage and third-party property, ${ep07AdShare + ep07Covers[1].share_pct}% of claims between them; a bodily-injury lever acts on ${ep07Covers[2].share_pct}%. Ask the claims team for the effect on the average claim of each cover, then use the same share arithmetic as before to put it on the book's loss ratio.`,
    },
  ],
};
