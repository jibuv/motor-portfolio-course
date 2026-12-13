/**
 * scenes_checks.js — Episode 5, decision 3, scene 6 and decision 4: is a 14% premium rise
 * adequate pricing (the board, then the loss ratio flipping); renewal price changes behind the
 * average and a dated rule on renewal prices; and an implementation check that finds the
 * segment whose rate was never switched on.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbNum, tbPct, tbMoney, tbSegments } from "../shared/tiny_book_draw.js";
import { ep05Board, ep05Flip, ep05Bar } from "./ep05_world.js";

const ep05W = bibleFigures.ep05.walk;
const ep05E = bibleFigures.ep05.earned;
const ep05Ra = bibleFigures.scenarios.rate_adequacy;
const ep05Ren = bibleFigures.ep05.renewals;
const ep05Chk = bibleFigures.ep05.check;
const ep05D3State = { board: null, group: null };
const ep05D3Options = [
  { id: "beats", label: `Yes: +${tbNum(ep05W.combined_pct, 2)}% beats ${tbNum(ep05Ra.inflation_pct, 0)}% inflation`, x: 200, y: 440, width: 1200, height: 66 },
  { id: "earned", label: `No: rate is ${tbNum(ep05W.rate_pct, 0)}%, and only ${tbNum(ep05E.year1_pct, 0)}% earned this year`, x: 200, y: 520, width: 1200, height: 66 },
  { id: "mix", label: `Yes: the mix shift adds ${tbNum(ep05W.mix_pct, 2)}% of margin`, x: 200, y: 600, width: 1200, height: 66 },
];
const ep05D3Hints = {
  beats: "The 13.88% includes mix. Young drivers bring more premium and more claims. Compare rate with inflation.",
  mix: "Mix is not a price rise on anyone: the extra premium comes with the young drivers' own claims.",
};

/** Episode 5, decision 3. */
export const ep05Decision3 = {
  id: "ep05-d3",
  title: `Premium is up ${tbNum(ep05W.combined_pct, 0)}%`,
  kind: "decision",
  setup: (ctx) => {
    ep05D3State.board = ep05Board(ctx, { x: 330, y: 40, w: 940, gap: 54, size: 30, rows: [
      ["Average premium", `+${tbNum(ep05W.combined_pct, 2)}%`], ["Mix (more young drivers)", `+${tbNum(ep05W.mix_pct, 2)}%`],
      ["Rate written", `+${tbNum(ep05W.rate_pct, 0)}%`], ["Rate earned this year", `+${tbNum(ep05E.year1_pct, 0)}%`],
      ["Claims inflation", `+${tbNum(ep05Ra.inflation_pct, 0)}%`], ["Loss ratio", "------"]] });
    ep05D3State.group = ctx.el("g", {});
  },
  beats: [
    {
      caption: `The finance director: "Premium is up ${tbNum(ep05W.combined_pct, 0)}%, so we are well priced." Is the book adequately priced?`,
      run: async (ctx) => {
        for (;;) {
          ep05D3State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep05D3State.group, prompt: "Adequately priced?", options: ep05D3Options, answer: "earned" });
          if (chosen === "earned") return;
          ctx.hint(ep05D3Hints[chosen], 4500);
          await ctx.wait(4500);
        }
      },
    },
    {
      caption: `Not adequate. Earned rate ${tbNum(ep05E.year1_pct, 0)}% against ${tbNum(ep05Ra.inflation_pct, 0)}% claims inflation: the loss ratio goes ${tbPct(ep05Ra.lr0_pct)} → ${tbPct(ep05Ra.lr1_pct)} this year, ${tbPct(ep05Ra.lr2_pct)} next year without more rate.`,
      run: async (ctx) => {
        ep05D3State.group.replaceChildren();
        const lr = ep05D3State.board.values[5];
        for (const v of [ep05Ra.lr0_pct, ep05Ra.lr1_pct, ep05Ra.lr2_pct]) { await ep05Flip(ctx, lr, tbPct(v)); await ctx.wait(350); }
        lr.style.fill = "var(--tone-claims)";
      },
      more: `Premium change mixes three things. Mix (+${tbNum(ep05W.mix_pct, 2)}%) came from more young drivers, who bring their own claims, so it buys no margin. Rate (+${tbNum(ep05W.rate_pct, 0)}%) is the only price rise, and only ${tbNum(ep05E.year1_pct, 0)}% of it is earned this year. Against ${tbNum(ep05Ra.inflation_pct, 0)}% claims inflation: ${tbPct(ep05Ra.lr0_pct)} × ${tbNum(ep05Ra.inflation_factor, 2)} ÷ ${tbNum(ep05Ra.earned_factor_y1, 2)} = ${tbPct(ep05Ra.lr1_pct)} this year.`,
    },
    {
      caption: "Report premium change, rate change and earned rate separately. Judge adequacy by earned rate against claims inflation, never by average premium.",
      run: async (ctx) => {
        for (const i of [3, 4]) ep05D3State.board.labels[i].style.fill = "var(--colour-amber)";
        const rows = [[`earned rate +${tbNum(ep05E.year1_pct, 0)}%`, ep05E.year1_pct, "premium"], [`claims inflation +${tbNum(ep05Ra.inflation_pct, 0)}%`, ep05Ra.inflation_pct, "claims"]];
        for (const [i, [label, v, tone]] of rows.entries()) {
          const y = 470 + i * 90;
          sceneText(ctx, ctx.root, label, 610, y + 40, { anchor: "end", size: 30, tone });
          const bar = ctx.el("rect", { x: 640, y, width: v * 70, height: 56, rx: 10, style: `fill: var(--tone-${tone})` });
          await ctx.animate(bar, [{ width: "0px" }, { width: `${v * 70}px` }], { duration: 700, easing: "ease-out" });
        }
      },
    },
  ],
};

const ep05RenState = { bars: [], avg: null, notes: null, rule: null, renew: null, cap: null, capText: null };

/** Scene 6 picture: the renewal histogram (empty), notes and the dated rule panel (hidden). */
function ep05RenSetup(ctx) {
  ctx.el("line", { class: "tb-axis", x1: 100, y1: 540, x2: 900, y2: 540 });
  sceneText(ctx, ctx.root, `renewal price change; ${tbMoney(ep05Ren.total)} renewal invitations`, 110, 630, { size: 20, cls: "scene-note" });
  const max = Math.max(...ep05Ren.bands.map((b) => b.customers));
  ep05RenState.bars = ep05Ren.bands.map((b, i) => ({ b, bar: ep05Bar(ctx, ctx.root, { x: 130 + i * 155, base: 540, w: 120, tone: b.change_pct === ep05W.rate_pct ? "premium" : "plan", label: `+${b.change_pct}%` }), h: (b.customers / max) * 330 }));
  ep05RenState.avg = sceneText(ctx, ctx.root, `average +${tbNum(ep05Ren.average_pct, 1)}%`, 500, 150, { anchor: "middle", size: 28, tone: "premium" });
  ep05RenState.avg.style.opacity = "0";
  ep05RenState.notes = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, ep05RenState.notes, "a year older,", 190, 410, { anchor: "middle", size: 20 });
  sceneText(ctx, ep05RenState.notes, "no claims", 190, 436, { anchor: "middle", size: 20 });
  sceneText(ctx, ep05RenState.notes, "a claim,", 810, 410, { anchor: "middle", size: 20 });
  sceneText(ctx, ep05RenState.notes, "a new car", 810, 436, { anchor: "middle", size: 20 });
  const rule = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: 1000, y: 110, width: 540, height: 500, rx: 18, class: "tb-panel" }, rule);
  sceneText(ctx, rule, "Dated example: UK, 2022", 1270, 160, { anchor: "middle", size: 28 }).style.fill = "var(--colour-amber)";
  ctx.el("line", { class: "tb-axis", x1: 1060, y1: 540, x2: 1480, y2: 540 }, rule);
  const nb = ep05Bar(ctx, rule, { x: 1090, base: 540, w: 150, tone: "premium", label: "new customer" });
  nb.set(250, "");
  ep05RenState.renew = ep05Bar(ctx, rule, { x: 1300, base: 540, w: 150, tone: "plan", label: "renewing" });
  ep05RenState.renew.set(320, "");
  ep05RenState.cap = ctx.el("line", { x1: 1070, y1: 290, x2: 1470, y2: 290, style: "stroke: var(--colour-amber); stroke-width: 4; stroke-dasharray: 12 8; opacity: 0" }, rule);
  ep05RenState.capText = sceneText(ctx, rule, "the most a renewal may be", 1270, 272, { anchor: "middle", size: 22 });
  ep05RenState.capText.style.fill = "var(--colour-amber)";
  ep05RenState.capText.style.opacity = "0";
  ep05RenState.rule = rule;
}

/** Episode 5, scene 6. */
export const ep05Scene6 = {
  id: "ep05-s6",
  title: "Renewals, one by one",
  kind: "film",
  setup: ep05RenSetup,
  beats: [
    {
      caption: `A renewal price change is what one customer's price did at renewal. Behind the +${tbNum(ep05W.rate_pct, 0)}% rate, they spread from +${ep05Ren.bands[0].change_pct}% to +${ep05Ren.bands[4].change_pct}%.`,
      run: async (ctx) => {
        await Promise.all(ep05RenState.bars.map(({ b, bar, h }) => bar.grow(h, tbMoney(b.customers))));
        await sceneFadeIn(ctx, ep05RenState.avg, 400);
      },
      more: `Simulated for the Tiny Book: of ${tbMoney(ep05Ren.total)} renewal invitations, ${ep05Ren.bands.map((b) => `${tbMoney(b.customers)} saw +${b.change_pct}%`).join(", ")}. The average is +${tbNum(ep05Ren.average_pct, 1)}%, the rate change, but few customers saw exactly that. Watching the spread shows who is taking the largest rises, and who might leave.`,
    },
    {
      caption: "Each customer's own risk changes too: a year older, a claim, a new car. Same rate change, different renewal price changes.",
      run: (ctx) => sceneFadeIn(ctx, ep05RenState.notes, 500),
      more: "A renewal price change = the rate change combined with that customer's own risk change. A driver with another claim-free year may see less than the rate; one with a claim or a dearer car more. Large rises are where renewing customers leave, so many books cap them.",
    },
    {
      caption: "Rules can limit renewal prices. Dated example, UK, 2022: a renewal price may not exceed the equivalent new-business price for that customer.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep05RenState.rule, 500);
        await sceneFadeIn(ctx, ep05RenState.cap, 300);
        await sceneFadeIn(ctx, ep05RenState.capText, 300);
        await ctx.animate(ep05RenState.renew.rect, [{ height: "320px", y: "220px" }, { height: "250px", y: "290px" }], { duration: 700, easing: "ease-in-out" });
        ep05RenState.renew.set(250, "");
      },
      more: "In the UK, from January 2022, the regulator required that a renewing customer is not charged more than a new customer would be for the same cover through the same channel. Rules like this change how renewal prices can move, so the portfolio manager checks renewal pricing against them every month. Other markets have their own rules.",
    },
  ],
};

const ep05D4Rows = ep05Chk.rows;
const ep05D4Options = tbSegments().map((s, i) => ({ id: s.key, label: s.name, x: 90 + i * 360, y: 580, width: 340, height: 80 }));
const ep05D4State = { group: null, rows: [] };

/** Episode 5, decision 4. */
export const ep05Decision4 = {
  id: "ep05-d4",
  title: "The missing rate",
  kind: "decision",
  setup: (ctx) => {
    ctx.el("line", { class: "tb-axis", x1: 120, y1: 500, x2: 640, y2: 500 });
    ep05Bar(ctx, ctx.root, { x: 160, base: 500, w: 180, tone: "plan", label: "intended" }).set(ep05Chk.intended_pct * 40, tbPct(ep05Chk.intended_pct, 2));
    ep05Bar(ctx, ctx.root, { x: 420, base: 500, w: 180, tone: "premium", label: "achieved" }).set(ep05Chk.achieved_pct * 40, tbPct(ep05Chk.achieved_pct, 2));
    sceneText(ctx, ctx.root, "share of premium", 1460, 122, { anchor: "end", size: 22, cls: "scene-note" });
    ep05D4State.rows = ep05D4Rows.map((r, i) => {
      const g = ctx.el("g", {});
      sceneText(ctx, g, r.name, 800, 170 + i * 85, { size: 32, tone: r.key });
      sceneText(ctx, g, tbPct(r.share_pct), 1460, 170 + i * 85, { anchor: "end", size: 32 });
      return g;
    });
    ep05D4State.group = ctx.el("g", {});
  },
  beats: [
    {
      caption: `Implementation check: measured like-for-like, this month's rate is ${tbPct(ep05Chk.achieved_pct, 2)} against ${tbPct(ep05Chk.intended_pct, 2)} intended. One segment's change was never switched on. Which?`,
      run: async (ctx) => {
        for (;;) {
          ep05D4State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep05D4State.group, prompt: "Which segment was missed?", options: ep05D4Options, answer: ep05Chk.missed });
          if (chosen === ep05Chk.missed) return;
          const row = ep05D4Rows.find((r) => r.key === chosen);
          ctx.hint(`Without ${row.name.toLowerCase()}, achieved = ${tbNum(ep05Chk.intended_pct, 0)}% × (100 − ${tbNum(row.share_pct, 1)})% = ${tbPct(row.achieved_if_missed_pct, 2)}. Try another.`, 4500);
          await ctx.wait(4500);
        }
      },
    },
    {
      caption: `Young drivers: ${tbNum(ep05Chk.intended_pct, 0)}% × (100 − ${tbNum(ep05D4Rows[0].share_pct, 1)})% = ${tbPct(ep05Chk.achieved_pct, 2)}. A rating error caught in the first month costs a month, not a year.`,
      run: async (ctx) => {
        ep05D4State.group.replaceChildren();
        ep05D4State.rows.forEach((g, i) => { g.style.opacity = i === 0 ? "1" : "0.35"; });
        await ctx.animate(ep05D4State.rows[0], [{ opacity: 0.4 }, { opacity: 1 }], { duration: 500 });
      },
      more: `The achieved rate is the premium-weighted average of each segment's rate. If the ${tbNum(ep05Chk.intended_pct, 0)}% went everywhere except one segment, the achieved rate is ${tbNum(ep05Chk.intended_pct, 0)}% × the share of premium that did get it. Young drivers hold ${tbPct(ep05D4Rows[0].share_pct)} of premium (${tbMoney(ep05D4Rows[0].premium)} of ${tbMoney(bibleFigures.tiny_book.book.gwp)}), so ${tbNum(ep05Chk.intended_pct, 0)}% × ${tbNum(100 - ep05D4Rows[0].share_pct, 1)}% = ${tbPct(ep05Chk.achieved_pct, 2)}. Intended against achieved rate is checked weekly for exactly this reason.`,
    },
  ],
};
