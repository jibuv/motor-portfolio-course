/**
 * scenes_count.js — Episode 4, scene 3 and decision 1. Scene 3: policy-count arithmetic (next
 * year = renewed + new), growth against today, and the sales needed to stand still. Decision 1:
 * a count that ignores mid-term cancellations.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbPct, tbTile } from "../shared/tiny_book_draw.js";
import { ep04Say, ep04Sum } from "./ep04_world.js";

const ep04Cf = bibleFigures.ep04.funnel;
const ep04CtState = { parts: {}, sums: {}, lapse: null, needed: null };
const ep04CtScale = 1100 / ep04Cf.pif_next;
const ep04CtBar = (ctx, x, y, w, fill, parent) => ctx.el("rect", { x, y, width: w, height: 60, rx: 8, style: `fill: ${fill}; opacity: 0` }, parent);

/** Scene 3 picture: today's bar, next year's two-part bar, sums and the stand-still bars, all hidden. */
function ep04CtSetup(ctx) {
  const blue = "var(--tone-premium)";
  const p = ep04CtState.parts;
  ep04Say(ctx, ctx.root, "Today", 80, 160, { size: 30 });
  ep04Say(ctx, ctx.root, "Next year", 80, 310, { size: 30 });
  p.today = ep04CtBar(ctx, 250, 120, ep04Cf.invited * ep04CtScale, blue);
  p.renewed = ep04CtBar(ctx, 250, 270, ep04Cf.renewed * ep04CtScale, blue);
  p.sales = ep04CtBar(ctx, 250 + ep04Cf.renewed * ep04CtScale, 270, ep04Cf.sales * ep04CtScale, "var(--colour-amber)");
  p.lapse = ep04CtBar(ctx, 250 + (ep04Cf.invited - ep04Cf.lapsed) * ep04CtScale, 120, ep04Cf.lapsed * ep04CtScale, "var(--colour-ember)");
  const note = (text, x, y, colour, anchor = "middle") => {
    const node = ep04Say(ctx, ctx.root, text, x, y, { size: 28, anchor, colour });
    node.style.opacity = "0";
    return node;
  };
  p.todayNote = note(`${tbMoney(ep04Cf.invited)} policies`, 250 + (ep04Cf.invited * ep04CtScale) / 2, 215);
  p.renewedNote = note(`${tbMoney(ep04Cf.renewed)} renewed`, 250 + (ep04Cf.renewed * ep04CtScale) / 2, 365);
  p.salesNote = note(`${tbMoney(ep04Cf.sales)} new`, 250 + (ep04Cf.renewed + ep04Cf.sales / 2) * ep04CtScale, 365, "amber");
  p.lapseNote = note(`${tbMoney(ep04Cf.lapsed)} lapsed`, 250 + (ep04Cf.invited - ep04Cf.lapsed / 2) * ep04CtScale, 100, "ember");
  const s = ep04CtState.sums;
  s.add = ep04Sum(ctx, "ep04ad", ["next year", "=", tbMoney(ep04Cf.renewed), "+", tbMoney(ep04Cf.sales), "=", tbMoney(ep04Cf.pif_next)], { x: 800, y: 450, size: 42 });
  s.grow = ep04Sum(ctx, "ep04gr", [tbMoney(ep04Cf.pif_next), "÷", tbMoney(ep04Cf.invited), "−", "1", "=", `+${tbPct(ep04Cf.pif_change_pct)}`], { x: 800, y: 450, size: 42 });
  s.still = ep04Sum(ctx, "ep04st", [tbMoney(ep04Cf.standstill_sales), "÷", tbMoney(ep04Cf.quotes), "=", tbPct(ep04Cf.standstill_conversion_pct)], { x: 800, y: 450, size: 42, tone: "claims" });
  const g = ctx.el("g", { style: "opacity: 0" });
  const row = (label, y, value, fill) => {
    ep04Say(ctx, g, label, 650, y + 34, { size: 28, anchor: "end" });
    ctx.el("rect", { x: 680, y, width: value * 150, height: 46, rx: 8, style: `fill: ${fill}` }, g);
    ep04Say(ctx, g, tbPct(value), 680 + value * 150 + 16, y + 34, { size: 30 });
  };
  row("needed to stand still", 495, ep04Cf.standstill_conversion_pct, "var(--colour-ember)");
  row("actual conversion", 565, ep04Cf.conversion_pct, "var(--colour-amber)");
  ep04CtState.needed = g;
}

/** Show a list of nodes at once with a fade. */
const ep04CtFade = (ctx, nodes, ms = 450) => Promise.all(nodes.map((n) => sceneFadeIn(ctx, n, ms)));

/** Episode 4, scene 3. */
export const ep04Scene3 = {
  id: "ep04-s3",
  title: "Next year's count",
  kind: "film",
  setup: ep04CtSetup,
  beats: [
    {
      caption: `Next year's policies = renewed policies + new sales: ${tbMoney(ep04Cf.renewed)} + ${tbMoney(ep04Cf.sales)} = ${tbMoney(ep04Cf.pif_next)}. Today's book has ${tbMoney(ep04Cf.invited)}.`,
      run: async (ctx) => {
        const p = ep04CtState.parts;
        await ep04CtFade(ctx, [p.today, p.todayNote]);
        await ep04CtFade(ctx, [p.renewed, p.renewedNote]);
        await ep04CtFade(ctx, [p.sales, p.salesNote]);
        await ep04CtState.sums.add.build(ctx);
      },
    },
    {
      caption: `Growth is next year against today: ${tbMoney(ep04Cf.pif_next)} ÷ ${tbMoney(ep04Cf.invited)} − 1 = ${tbPct(ep04Cf.pif_change_pct)}. Renewals kept most of the book, and sales added more.`,
      run: async (ctx) => {
        ep04CtState.sums.add.drawing.group.style.opacity = "0";
        await ep04CtState.sums.grow.build(ctx);
      },
      more: `${tbMoney(ep04Cf.pif_next)} ÷ ${tbMoney(ep04Cf.invited)} = ${tbNum(ep04Cf.pif_next / ep04Cf.invited, 4)}. Taking away the 1 (today's book) leaves ${tbNum(ep04Cf.pif_next / ep04Cf.invited - 1, 4)}, which is ${tbPct(ep04Cf.pif_change_pct)}. The same change can be found by adding up: ${tbMoney(ep04Cf.pif_next - ep04Cf.invited)} more policies on ${tbMoney(ep04Cf.invited)}.`,
    },
    {
      caption: `To stand still, sales must replace every lapse: ${tbMoney(ep04Cf.standstill_sales)}. On ${tbMoney(ep04Cf.quotes)} quotes that needs ${tbMoney(ep04Cf.standstill_sales)} ÷ ${tbMoney(ep04Cf.quotes)} = ${tbPct(ep04Cf.standstill_conversion_pct)} conversion.`,
      run: async (ctx) => {
        ep04CtState.sums.grow.drawing.group.style.opacity = "0";
        await ep04CtFade(ctx, [ep04CtState.parts.lapse, ep04CtState.parts.lapseNote]);
        await ep04CtState.sums.still.build(ctx);
      },
      more: `Standing still means next year's count equals today's: ${tbMoney(ep04Cf.invited)}. Renewals bring ${tbMoney(ep04Cf.renewed)}, so sales must bring ${tbMoney(ep04Cf.invited)} − ${tbMoney(ep04Cf.renewed)} = ${tbMoney(ep04Cf.standstill_sales)}, exactly the lapses. As a conversion rate on ${tbMoney(ep04Cf.quotes)} quotes: ${tbMoney(ep04Cf.standstill_sales)} ÷ ${tbMoney(ep04Cf.quotes)} = 0.0243, which is ${tbPct(ep04Cf.standstill_conversion_pct)}.`,
    },
    {
      caption: `Actual conversion, ${tbPct(ep04Cf.conversion_pct)}, beats the ${tbPct(ep04Cf.standstill_conversion_pct)} needed, so the book grows. If retention falls, the conversion needed to stand still rises.`,
      run: (ctx) => sceneFadeIn(ctx, ep04CtState.needed, 500),
    },
  ],
};

const ep04D1State = { group: null, reveal: null };
const ep04D1Options = [
  { id: "same", label: `${tbMoney(ep04Cf.pif_next)}: renewed plus sales is the count`, x: 200, y: 440, width: 1200, height: 66 },
  { id: "less", label: `${tbMoney(ep04Cf.pif_after_mid_term)}: take off the ${tbMoney(ep04Cf.mid_term)} who cancelled`, x: 200, y: 520, width: 1200, height: 66 },
  { id: "flat", label: `${tbMoney(ep04Cf.invited)}: sales only replace the lapses`, x: 200, y: 600, width: 1200, height: 66 },
];
const ep04D1Hints = {
  same: `${tbMoney(ep04Cf.pif_next)} adds renewals and sales. The ${tbMoney(ep04Cf.mid_term)} who cancelled mid-term have already left.`,
  flat: `Sales (${tbMoney(ep04Cf.sales)}) are more than the lapses (${tbMoney(ep04Cf.lapsed)}), so the count did rise before any cancellations. Subtract only the ${tbMoney(ep04Cf.mid_term)}.`,
};

/** Decision 1 picture: four tiles of the report, the reveal tile hidden. */
function ep04D1Setup(ctx) {
  const tiles = [["Renewed", tbMoney(ep04Cf.renewed), "premium", 100, 300], ["New sales", tbMoney(ep04Cf.sales), "premium", 430, 300],
    ["Cancelled mid-term", tbMoney(ep04Cf.mid_term), "claims", 760, 330], ["Reported count", tbMoney(ep04Cf.pif_next), "premium", 1120, 380]];
  for (const [label, value, tone, x, w] of tiles) tbTile(ctx, ctx.root, { x, y: 110, w, h: 140, label, value, tone, size: 54 });
  ep04D1State.reveal = tbTile(ctx, ctx.root, { x: 570, y: 290, w: 460, h: 140, label: "True count, after the cancellations", value: `${tbMoney(ep04Cf.pif_after_mid_term)}`, tone: "profit", size: 54 }).group;
  ep04D1State.reveal.style.opacity = "0";
  ep04D1State.group = ctx.el("g", {});
}

/** Episode 4, decision 1. */
export const ep04Decision1 = {
  id: "ep04-d1",
  title: "A count that grows",
  kind: "decision",
  setup: ep04D1Setup,
  beats: [
    {
      caption: `Finance reports ${tbMoney(ep04Cf.pif_next)} policies next year, +${tbPct(ep04Cf.pif_change_pct)}. But ${tbMoney(ep04Cf.mid_term)} customers cancelled mid-term. How many policies will reach renewal?`,
      run: async (ctx) => {
        for (;;) {
          ep04D1State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep04D1State.group, prompt: "How many policies reach renewal?", options: ep04D1Options, answer: "less" });
          if (chosen === "less") return;
          ctx.hint(ep04D1Hints[chosen], 4500);
          await ctx.wait(4500);
        }
      },
    },
    {
      caption: `${tbMoney(ep04Cf.pif_next)} − ${tbMoney(ep04Cf.mid_term)} = ${tbMoney(ep04Cf.pif_after_mid_term)}, which is +${tbPct(ep04Cf.after_mid_term_change_pct)} on ${tbMoney(ep04Cf.invited)}, not +${tbPct(ep04Cf.pif_change_pct)}. Track mid-term cancellations beside retention.`,
      run: async (ctx) => { ep04D1State.group.replaceChildren(); await sceneFadeIn(ctx, ep04D1State.reveal, 500); },
      more: `Renewed ${tbMoney(ep04Cf.renewed)} + new ${tbMoney(ep04Cf.sales)} = ${tbMoney(ep04Cf.pif_next)}, as before. Take off the ${tbMoney(ep04Cf.mid_term)} who cancelled mid-term (an illustration): ${tbMoney(ep04Cf.pif_next)} − ${tbMoney(ep04Cf.mid_term)} = ${tbMoney(ep04Cf.pif_after_mid_term)}. Growth: ${tbMoney(ep04Cf.pif_after_mid_term)} ÷ ${tbMoney(ep04Cf.invited)} − 1 = ${tbPct(ep04Cf.after_mid_term_change_pct)}. So ${tbMoney(ep04Cf.mid_term)} of the ${tbMoney(ep04Cf.pif_next - ep04Cf.invited)} extra policies reported were never there.`,
    },
  ],
};
