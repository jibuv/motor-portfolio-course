/**
 * scenes_prices.js — Episode 15, scene 3 and decision 1: a price-differential table of the Tiny
 * Book by tenure (simulated): each group's average premium beside its equivalent new-business
 * price, and the gap growing as a bar. Then one long-tenure renewal checked against the UK's
 * 2022 rule.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbPct } from "../shared/tiny_book_draw.js";
import { ep15Backdrop, ep15Tone } from "./ep15_world.js";

const ep15T = bibleFigures.ep15.tenure;
const ep15Long = ep15T.rows[3];
const ep15GapScale = 250 / ep15Long.gap;
const ep15DiffState = { rows: [], heads: null };

/** Scene 3: a header and one row per tenure group, each part hidden. */
function ep15DiffSetup(ctx) {
  ep15Backdrop(ctx);
  ep15DiffState.heads = ctx.el("g", { style: "opacity: 0" });
  [["Tenure", 80, "start"], ["Policies", 520, "end"], ["Average|premium", 760, "end"], ["New-business|equivalent", 1040, "end"], ["Gap", 1090, "start"]]
    .forEach(([text, x, anchor]) => text.split("|").forEach((line, k, all) =>
      sceneText(ctx, ep15DiffState.heads, line, x, 136 - (all.length - 1 - k) * 28, { anchor, size: 24, cls: "scene-note" })));
  ep15DiffState.rows = ep15T.rows.map((r, i) => {
    const y = 210 + i * 100;
    const part = (text, x, anchor, tone) => {
      const node = sceneText(ctx, ctx.root, text, x, y, { anchor, size: 30, tone });
      node.style.opacity = "0";
      return node;
    };
    const name = part(r.name, 80, "start");
    const pif = part(tbMoney(r.pif), 520, "end");
    const prem = part(tbMoney(r.premium), 760, "end", "premium");
    const enbp = part(tbMoney(r.enbp), 1040, "end", "plan");
    const bar = ctx.el("rect", { x: 1090, y: y - 30, width: 0, height: 38, rx: 6, style: `fill: ${i === 3 ? ep15Tone.challenge : ep15Tone.proposal}` });
    const gap = part(`${tbMoney(r.gap)} · ${tbPct(r.diff_pct)}`, 1100 + r.gap * ep15GapScale, "start");
    gap.style.fontSize = "24px";
    return { name, pif, prem, enbp, bar, gap, r };
  });
}

/** Fade in one column of every row. */
async function ep15DiffShow(ctx, keys) {
  for (const row of ep15DiffState.rows) for (const key of keys) await sceneFadeIn(ctx, row[key], 180);
}

/** Episode 15, scene 3. */
export const ep15Scene3 = {
  id: "ep15-s3",
  title: "Price differentials",
  kind: "film",
  setup: ep15DiffSetup,
  beats: [
    {
      caption: `A price differential is the gap between what two groups pay for the same risk. Here the Tiny Book's ${tbMoney(ep15T.pif)} policies by tenure (simulated figures).`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep15DiffState.heads, 300); await ep15DiffShow(ctx, ["name", "pif"]); },
      more: `Tenure is how long a customer has stayed. The four groups hold ${ep15T.rows.map((r) => tbMoney(r.pif)).join(" + ")} = ${tbMoney(ep15T.pif)} policies, the whole Tiny Book. The split and prices are simulated for this example; together they bring in ${ep15T.rows.map((r) => tbMoney(r.gwp)).join(" + ")} = ${tbMoney(ep15T.gwp)}, the book's premium.`,
    },
    {
      caption: "Beside each average premium sits the equivalent new-business price: what a new customer with the same risk would pay through the same channel.",
      run: (ctx) => ep15DiffShow(ctx, ["prem", "enbp"]),
      more: "The equivalent new-business price strips out differences in risk: the same car, driver, address and claims record, quoted as if new today through the same channel. So a gap between the two is not explained by risk. Groups differ in risk too, which is why the new-business equivalents are not all the same.",
    },
    {
      caption: `The gap grows with tenure: ${ep15T.rows.slice(1).map((r) => tbMoney(r.gap)).join(", ")}. Customers of ${ep15Long.name.toLowerCase()} pay ${tbPct(ep15Long.diff_pct)} more than a new customer with the same risk.`,
      run: async (ctx) => {
        for (const row of ep15DiffState.rows) {
          const w = Math.max(3, row.r.gap * ep15GapScale);
          await ctx.animate(row.bar, [{ width: "0px" }, { width: `${w}px` }], { duration: 500, easing: "ease-out" });
          row.bar.setAttribute("width", w);
          await sceneFadeIn(ctx, row.gap, 200);
        }
      },
      more: {
        title: "Each differential, step by step",
        text: ep15T.rows.map((r) => `${r.name}: ${tbMoney(r.premium)} − ${tbMoney(r.enbp)} = ${tbMoney(r.gap)}; ${tbMoney(r.premium)} ÷ ${tbMoney(r.enbp)} − 1 = ${tbPct(r.diff_pct)}.`),
      },
    },
    {
      caption: "Is it cost, or loyalty being charged? A differential needs a reason in risk or cost. Charging customers more because they do not shop around is not one.",
      run: async (ctx) => {
        const row = ep15DiffState.rows[3];
        await ctx.animate(row.name, [{ opacity: 0.4 }, { opacity: 1 }], { duration: 400 });
        row.name.style.fill = ep15Tone.challenge;
      },
      more: "Some differences by tenure can be justified: a long-standing customer may cost less to serve, or a new customer may have been given a clearly stated introductory offer. The test is whether the reason is real, measured and documented. A gap that exists because loyal customers are less likely to compare prices is exactly what fair-pricing rules target.",
    },
  ],
};

const ep15Ren = bibleFigures.ep15.renewal;
const ep15Uk = bibleFigures.ep15.dated[1];
const ep15D1Answer = "enbp";
const ep15D1Options = [
  { id: "enbp", label: tbMoney(ep15Ren.enbp) }, { id: "quote", label: tbMoney(ep15Ren.quote) },
  { id: "newavg", label: tbMoney(ep15T.rows[0].premium) }, { id: "none", label: "No limit" },
].map((o, i) => ({ ...o, x: 110 + i * 350, y: 584, width: 330, height: 84 }));
const ep15D1Hints = {
  quote: "The quote is above the equivalent new-business price. The rule caps the renewal there.",
  newavg: "That is the average of all new customers, with different risks. Compare like with like: the same risk.",
  none: `In the ${ep15Uk.market} since ${ep15Uk.date} there is a limit: the equivalent new-business price.`,
};
const ep15D1State = { group: null, cut: null };

/** The renewal card, its equivalent new-business price, and a hidden cut. */
function ep15D1Setup(ctx) {
  ep15Backdrop(ctx);
  sceneText(ctx, ctx.root, `Renewal quote, a customer of ${ep15Long.name.toLowerCase()}: ${tbMoney(ep15Ren.quote)}`, 200, 170, { size: 34, tone: "proposal" });
  sceneText(ctx, ctx.root, `Equivalent new-business price (same risk, same channel): ${tbMoney(ep15Ren.enbp)}`, 200, 240, { size: 30, tone: "plan" });
  sceneText(ctx, ctx.root, `New customers' average premium: ${tbMoney(ep15T.rows[0].premium)}`, 200, 300, { size: 26, cls: "scene-note" });
  sceneText(ctx, ctx.root, `Rule in force (${ep15Uk.market}, ${ep15Uk.date}): ${ep15Uk.rule}`, 200, 380, { size: 24, tone: "rule" });
  ep15D1State.cut = sceneText(ctx, ctx.root, `${tbMoney(ep15Ren.quote)} → ${tbMoney(ep15Ren.cap)}: cut by ${tbMoney(ep15Ren.over)}`, 200, 480, { size: 40, tone: "approved" });
  ep15D1State.cut.style.opacity = "0";
  ep15D1State.group = ctx.el("g", {});
}

/** Ask until the learner finds the cap. */
async function ep15D1Ask(ctx) {
  for (;;) {
    ep15D1State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep15D1State.group, prompt: "What is the most this renewal may be?",
      options: ep15D1Options, answer: ep15D1Answer });
    if (chosen === ep15D1Answer) return;
    ctx.hint(ep15D1Hints[chosen], 4500);
    await ctx.wait(4500);
  }
}

/** Episode 15, decision 1. */
export const ep15Decision1 = {
  id: "ep15-d1",
  title: "Check one renewal",
  kind: "decision",
  setup: ep15D1Setup,
  beats: [
    {
      caption: `A customer of ${ep15Long.name.toLowerCase()} is quoted ${tbMoney(ep15Ren.quote)} to renew. Under the ${ep15Uk.market}'s ${ep15Uk.year} rule, what is the most this renewal may cost?`,
      run: (ctx) => ep15D1Ask(ctx),
    },
    {
      caption: `At most ${tbMoney(ep15Ren.cap)}, the equivalent new-business price: the quote comes down by ${tbMoney(ep15Ren.over)}. The rule compares like with like: same risk, same channel.`,
      run: async (ctx) => { ep15D1State.group.replaceChildren(); await sceneFadeIn(ctx, ep15D1State.cut, 500); },
      more: `${tbMoney(ep15Ren.quote)} − ${tbMoney(ep15Ren.enbp)} = ${tbMoney(ep15Ren.over)} too much: the quote was ${tbPct(ep15Ren.over_pct)} above the equivalent new-business price, so it is cut by ${tbMoney(ep15Ren.over)}, which is ${tbPct(ep15Ren.cut_pct)} of the quote. In markets without this rule, the same check is still the evidence a committee asks for when it judges whether renewal prices are fair.`,
    },
  ],
};
