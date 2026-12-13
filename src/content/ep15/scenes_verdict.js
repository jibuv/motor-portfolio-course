/**
 * scenes_verdict.js — Episode 15, decision 3 and scene 7. The paper's two-part proposal: +8% for
 * everyone, and a further loading on long-tenure renewals. The learner decides what is fair and
 * evidenced; the reveal shows the gap to an equivalent new customer widening. Scene 7: the minutes,
 * and compliance moving from the end of the process to its start.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbPct } from "../shared/tiny_book_draw.js";
import { ep15Backdrop, ep15Card, ep15Tone } from "./ep15_world.js";

const ep15V = bibleFigures.ep15.loading;
const ep15VP = bibleFigures.ep15.paper;
const ep15VUk = bibleFigures.ep15.dated[1];
const ep15VLong = bibleFigures.ep15.tenure.rows[3].name.toLowerCase();
const ep15D3Answer = "split";
const ep15D3Options = [
  { id: "both", label: "Approve both parts: the book needs rate" },
  { id: "split", label: "Approve the rate; reject the loyalty loading" },
  { id: "none", label: "Reject both: price rises harm customers" },
].map((o, i) => ({ ...o, x: 200, y: 420 + i * 88, width: 1200, height: 76 }));
const ep15D3Hints = {
  both: `The ${ep15VP.rate_pct}% is evidenced by claims inflation. What evidence is there for the extra ${ep15V.extra_pct}%, other than that these customers rarely shop around?`,
  none: `Claims inflation of ${tbPct(ep15VP.inflation_pct)} is real: refusing all rate leaves every price below cost, which is not a good outcome either.`,
};
const ep15D3State = { group: null, card: null, verdicts: [], bars: [] };

/** The proposal card, and hidden verdict lines and gap bars. */
function ep15D3Setup(ctx) {
  ep15Backdrop(ctx);
  ep15D3State.card = ep15Card(ctx, { x: 100, y: 70, w: 1400, title: "The proposal", size: 28, gap: 54, lines: [
    `A: +${ep15VP.rate_pct}% rate for every customer (claims inflation ${tbPct(ep15VP.inflation_pct)})`,
    `B: a further +${ep15V.extra_pct}% for renewals of ${ep15VLong}, "who rarely shop around"`,
    `Today they pay ${tbMoney(ep15V.quote)} against ${tbMoney(ep15V.enbp)} for an equivalent new customer`,
  ] });
  ep15D3State.card.g.style.opacity = "1";
  ep15D3State.verdicts = [
    [`A approved: evidenced, and the same for everyone`, "approved"],
    [`B rejected: it charges loyalty, not risk`, "challenge"],
  ].map(([text, tone], i) => {
    const node = sceneText(ctx, ctx.root, text, 140, 400 + i * 56, { size: 32, tone });
    node.style.opacity = "0";
    return node;
  });
  const scale = 500 / ep15V.gap_after;
  ep15D3State.bars = [
    [`gap now ${tbMoney(ep15V.gap_before)} · ${tbPct(ep15V.diff_before_pct)}`, ep15V.gap_before, ep15Tone.proposal],
    [`with B ${tbNum(ep15V.gap_after, 2)} · ${tbPct(ep15V.diff_after_pct)}`, ep15V.gap_after, ep15Tone.challenge],
  ].map(([text, gap, fill], i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    const y = 540 + i * 60;
    ctx.el("rect", { x: 140, y, width: gap * scale, height: 40, rx: 6, style: `fill: ${fill}` }, g);
    sceneText(ctx, g, text, 160 + gap * scale, y + 30, { size: 26 });
    return g;
  });
  ep15D3State.group = ctx.el("g", {});
}

/** Ask until the learner splits the proposal. */
async function ep15D3Ask(ctx) {
  for (;;) {
    ep15D3State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep15D3State.group, prompt: "Is this fair, and evidenced well enough to approve?",
      options: ep15D3Options, answer: ep15D3Answer });
    if (chosen === ep15D3Answer) return;
    ctx.hint(ep15D3Hints[chosen], 5000);
    await ctx.wait(5000);
  }
}

/** Episode 15, decision 3. */
export const ep15Decision3 = {
  id: "ep15-d3",
  title: "Fair, and evidenced?",
  kind: "decision",
  setup: ep15D3Setup,
  beats: [
    {
      caption: "The paper has two parts. Is this proposed change fair, and is it evidenced well enough to approve?",
      run: (ctx) => ep15D3Ask(ctx),
    },
    {
      caption: `Approve A: claims inflation evidences it. Reject B: it charges loyalty, widening the gap to an equivalent new customer from ${tbPct(ep15V.diff_before_pct)} to ${tbPct(ep15V.diff_after_pct)}.`,
      run: async (ctx) => {
        ep15D3State.group.replaceChildren();
        for (const node of ep15D3State.verdicts) await sceneFadeIn(ctx, node, 300);
        for (const bar of ep15D3State.bars) await sceneFadeIn(ctx, bar, 400);
      },
      more: {
        title: "Why the loading fails",
        text: [
          `With B, these renewals would pay ${tbMoney(ep15V.quote)} × ${(1 + ep15V.extra_pct / 100).toFixed(2)} = ${tbNum(ep15V.loaded, 2)} before the general rate (which applies to new customers too, so it does not change the comparison).`,
          `Against an equivalent new customer at ${tbMoney(ep15V.enbp)}: ${tbNum(ep15V.loaded, 2)} − ${tbMoney(ep15V.enbp)} = ${tbNum(ep15V.gap_after, 2)}, and ${tbNum(ep15V.loaded, 2)} ÷ ${tbMoney(ep15V.enbp)} − 1 = ${tbPct(ep15V.diff_after_pct)}, up from ${tbPct(ep15V.diff_before_pct)}.`,
          `The stated reason, that they rarely shop around, is inertia, not risk or cost. Where the ${ep15VUk.market} rule of ${ep15VUk.date} applies, the loading would breach it outright; everywhere else it fails the fair-pricing test, and the committee should say so in the minutes.`,
        ],
      },
    },
  ],
};

const ep15AfterState = { minutes: null, boxes: [], tag: null };
const ep15Steps = ["Design", "Evidence", "Committee", "Change", "Monitor"];

/** Scene 7: the minutes card; five process boxes and a compliance tag. */
function ep15AfterSetup(ctx) {
  ep15Backdrop(ctx);
  ep15AfterState.minutes = ep15Card(ctx, { x: 160, y: 90, w: 1280, title: "Minutes", size: 26, gap: 46, lines: [
    `Rate +${ep15VP.rate_pct}% approved for every customer, on the evidence of claims inflation`,
    `Loading of +${ep15V.extra_pct}% on long-tenure renewals rejected: no risk or cost reason`,
    "Conditions: renewal price checks every month; complaints reported by theme",
  ] });
  for (const line of ep15AfterState.minutes.lines) line.style.opacity = "0";
  ep15AfterState.boxes = ep15Steps.map((name, i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    const x = 160 + i * 265;
    ctx.el("rect", { x, y: 470, width: 220, height: 80, rx: 14, style: "fill: rgba(255,255,255,0.06); stroke: var(--colour-paper); stroke-width: 2" }, g);
    sceneText(ctx, g, name, x + 110, 520, { anchor: "middle", size: 28 });
    if (i < ep15Steps.length - 1) ctx.el("line", { x1: x + 224, y1: 510, x2: x + 261, y2: 510, style: "stroke: var(--colour-paper); stroke-width: 3" }, g);
    return g;
  });
  ep15AfterState.tag = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: 0, y: 0, width: 200, height: 46, rx: 23, style: `fill: ${ep15Tone.rule}` }, ep15AfterState.tag);
  sceneText(ctx, ep15AfterState.tag, "Compliance", 100, 32, { anchor: "middle", size: 24 }).style.fill = "#2A1210";
}

/** Episode 15, scene 7. */
export const ep15Scene7 = {
  id: "ep15-s7",
  title: "After the meeting",
  kind: "film",
  setup: ep15AfterSetup,
  beats: [
    {
      caption: "The minutes record the decision, its reasons and its conditions. They become part of the audit trail, and next year's committee starts from them.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep15AfterState.minutes.g, 300);
        for (const line of ep15AfterState.minutes.lines) await sceneFadeIn(ctx, line, 300);
      },
      more: "Conditions turn a decision into monitoring: the renewal checks and the complaints themes come back to the committee each quarter. If renewal-price complaints keep rising after the change, that is a signal to revisit it, with the minutes showing exactly what was expected.",
    },
    {
      caption: "Compliance is a design input, not a final stamp. Build the fairness checks in from the start, and the committee becomes a check, not a surprise.",
      run: async (ctx) => {
        for (const box of ep15AfterState.boxes) await sceneFadeIn(ctx, box, 200);
        const at = (i) => `translate(${170 + i * 265}px, 400px)`;
        ep15AfterState.tag.style.transform = at(2);
        await sceneFadeIn(ctx, ep15AfterState.tag, 300);
        await ctx.animate(ep15AfterState.tag, [{ transform: at(2) }, { transform: at(0) }], { duration: 900, easing: "ease-in-out" });
        ep15AfterState.tag.style.transform = at(0);
      },
      more: "The trap is to optimise a price first and ask compliance to approve it at the end. By then the work is done and a 'no' is expensive, so the pressure is to say yes. Asking 'is this fair, and how will we show it?' while designing the change makes the evidence part of the work.",
    },
  ],
};
