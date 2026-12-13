/**
 * scenes_share.js — Episode 10, scenes 6-7 and decisions 2-3: profit share (and the basis that
 * decides whom it rewards), then the partner scorecard, where volume and result rank the
 * partners in opposite orders.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbNum } from "../shared/tiny_book_draw.js";
import { ep10Backdrop, ep10Table, ep10FadeAll } from "./ep10_world.js";

const ep10Ps = bibleFigures.ep10.profit_share;
const ep10Card = bibleFigures.ep10.scorecard;
const ep10Sc = bibleFigures.ep10.scheme;
const ep10Pr = (k) => ep10Card.rows.find((r) => r.key === k);
const ep10ShState = { slice: null, bars: [], rows: [], group: null, note: null, idea: [] };

/** Paid and unpaid parts of the year's claims, drawn into `parent` at row y. */
function ep10ClaimBars(ctx, parent, y) {
  const unit = 900 / ep10Ps.incurred;
  const make = (label, row, paidOnly) => {
    const g = ctx.el("g", { style: "opacity: 0" }, parent);
    sceneText(ctx, g, label, 60, row + 40, { size: 26 });
    ctx.el("rect", { x: 340, y: row, width: ep10Ps.paid * unit - 3, height: 56, rx: 8, style: "fill: var(--tone-claims)" }, g);
    sceneText(ctx, g, tbMoney(ep10Ps.paid), 340 + ep10Ps.paid * unit / 2, row + 38, { anchor: "middle", size: 26 }).style.fill = "#14232B";
    ctx.el("rect", { x: 340 + ep10Ps.paid * unit, y: row, width: ep10Ps.unpaid * unit, height: 56, rx: 8, style: `fill: ${paidOnly ? "none" : "rgba(242,88,63,0.35)"}; stroke: var(--tone-claims); stroke-width: 3; stroke-dasharray: 8 6` }, g);
    sceneText(ctx, g, paidOnly ? "ignored" : `${tbMoney(ep10Ps.unpaid)} to come`, 340 + (ep10Ps.paid + ep10Ps.unpaid / 2) * unit, row + 38, { anchor: "middle", size: 24 });
    sceneText(ctx, g, paidOnly ? `loss ratio ${tbNum(ep10Ps.paid_loss_ratio_pct, 1)}%` : `loss ratio ${tbNum(ep10Sc.loss_ratio_pct, 0)}%`, 340, row + 96, { size: 26, tone: "claims" });
    return g;
  };
  return [make("All claims incurred", y, false), make("Counted if only paid", y + 130, true)];
}

/** Scene 6: a profit and its slice, then the paid and incurred claims bars. */
function ep10ShareSetup(ctx) {
  ep10Backdrop(ctx);
  const idea = ctx.el("g", { style: "opacity: 0" });
  const w = 900;
  ctx.el("rect", { x: 340, y: 230, width: w * (100 - ep10Ps.share_pct) / 100 - 3, height: 90, rx: 10, style: "fill: var(--tone-profit)" }, idea);
  ep10ShState.slice = ctx.el("rect", { x: 340 + w * (100 - ep10Ps.share_pct) / 100, y: 230, width: w * ep10Ps.share_pct / 100, height: 90, rx: 10, style: "fill: var(--colour-amber)" }, idea);
  sceneText(ctx, idea, "profit", 60, 285, { size: 30 });
  sceneText(ctx, idea, tbMoney(ep10Ps.profit_incurred), 340 + w * (100 - ep10Ps.share_pct) / 200, 285, { anchor: "middle", size: 34 }).style.fill = "#14232B";
  sceneText(ctx, idea, tbPct(ep10Ps.share_pct, 0), 340 + w * (100 - ep10Ps.share_pct / 2) / 100, 285, { anchor: "middle", size: 34 }).style.fill = "#14232B";
  sceneText(ctx, idea, `partner's share ${tbMoney(ep10Ps.share_incurred)}`, 340 + w, 370, { anchor: "end", size: 28, tone: "sun" });
  ep10ShState.idea = [idea];
  ep10ShState.bars = ep10ClaimBars(ctx, ctx.root, 230);
}

/** Episode 10, scene 6. */
export const ep10Scene6 = {
  id: "ep10-s6",
  title: "A share of the profit",
  kind: "film",
  setup: ep10ShareSetup,
  beats: [
    {
      caption: `A profit share pays the partner a slice of the profit, here ${tbPct(ep10Ps.share_pct, 0)} of ${tbMoney(ep10Ps.profit_incurred)} = ${tbMoney(ep10Ps.share_incurred)}. The idea: the partner wants what you want.`,
      run: (ctx) => ep10FadeAll(ctx, ep10ShState.idea, 500),
    },
    {
      caption: `Profit depends on which claims count. The scheme has paid ${tbMoney(ep10Ps.paid)} of ${tbMoney(ep10Ps.incurred)} so far. Count only those and the loss ratio looks like ${tbNum(ep10Ps.paid_loss_ratio_pct, 1)}%, not ${tbNum(ep10Sc.loss_ratio_pct, 0)}%.`,
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep10ShState.idea[0], 300);
        await ep10FadeAll(ctx, ep10ShState.bars, 500);
      },
      more: `Claims incurred are every claim that has happened, paid or not yet paid: ${tbMoney(ep10Ps.paid)} + ${tbMoney(ep10Ps.unpaid)} = ${tbMoney(ep10Ps.incurred)}, which is ${tbNum(ep10Sc.loss_ratio_pct, 0)}% of ${tbMoney(ep10Sc.now.premium)}. Claims paid so far are ${tbMoney(ep10Ps.paid)}, ${tbNum(ep10Ps.paid_loss_ratio_pct, 1)}% of premium. The unpaid claims are real; they are simply late.`,
    },
  ],
};

const ep10D2Options = [
  { id: "bonus", label: `${tbPct(ep10Ps.volume_bonus_pct, 0)} of the premium the partner writes`, x: 200, y: 420, width: 1200, height: 76 },
  { id: "paid", label: `${tbPct(ep10Ps.share_pct, 0)} of profit, counting the claims paid so far`, x: 200, y: 510, width: 1200, height: 76 },
  { id: "incurred", label: `${tbPct(ep10Ps.share_pct, 0)} of profit, counting every claim, settled up later`, x: 200, y: 600, width: 1200, height: 76 },
];
const ep10D2Hints = {
  bonus: "A share of premium is paid whatever the claims turn out to be. What does the partner gain from writing poor business?",
  paid: `The scheme's unpaid claims are ${tbMoney(ep10Ps.unpaid)}. What does the partner gain by paying claims slowly, or not at all?`,
};

/** Decision 2: the claims bars on show, the choice group, and one row per basis for the reveal. */
function ep10D2Setup(ctx) {
  ep10Backdrop(ctx);
  ep10ShState.bars = ep10ClaimBars(ctx, ctx.root, 120);
  for (const g of ep10ShState.bars) g.style.opacity = "1";
  ep10ShState.group = ctx.el("g", {});
  const unit = 560 / ep10Ps.profit_incurred;
  ep10ShState.rows = [["Premium bonus", ep10Ps.bonus, ep10Ps.left_bonus], ["Profit, paid claims", ep10Ps.share_paid, ep10Ps.left_paid], ["Profit, all claims", ep10Ps.share_incurred, ep10Ps.left_incurred]].map(([name, share, left], i) => {
    const y = 150 + i * 110;
    const g = ctx.el("g", { style: "opacity: 0" });
    sceneText(ctx, g, name, 60, y + 40, { size: 26 });
    ctx.el("rect", { x: 400, y, width: share * unit - 3, height: 56, rx: 8, style: "fill: var(--colour-amber)" }, g);
    ctx.el("rect", { x: 400 + share * unit, y, width: left * unit - 3, height: 56, rx: 8, style: "fill: var(--tone-profit)" }, g);
    sceneText(ctx, g, `partner ${tbMoney(share)} · book keeps ${tbMoney(left)}`, 400 + ep10Ps.profit_incurred * unit + 24, y + 38, { size: 26 });
    return g;
  });
  const key = ctx.el("g", { style: "opacity: 0" });
  [["partner's share", "var(--colour-amber)", 400], ["what the book keeps", "var(--tone-profit)", 680]].forEach(([text, fill, x]) => {
    ctx.el("circle", { cx: x + 12, cy: 112, r: 11, style: `fill: ${fill}` }, key);
    sceneText(ctx, key, text, x + 32, 121, { size: 24 });
  });
  ep10ShState.rows.unshift(key);
  ep10ShState.note = sceneText(ctx, ctx.root, `real profit ${tbMoney(ep10Ps.profit_incurred)}; settled up as the unpaid claims arrive`, 400, 500, { size: 26, tone: "profit" });
  ep10ShState.note.style.opacity = "0";
}

/** Ask until the learner picks the basis that counts every claim. */
async function ep10D2Ask(ctx) {
  for (;;) {
    ep10ShState.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep10ShState.group, prompt: "Which profit-share basis?", options: ep10D2Options, answer: "incurred" });
    if (chosen === "incurred") return;
    ctx.hint(ep10D2Hints[chosen], 5000);
    await ctx.wait(5000);
  }
}

/** Episode 10, decision 2. */
export const ep10Decision2 = {
  id: "ep10-d2",
  title: "What the share rewards",
  kind: "decision",
  setup: ep10D2Setup,
  beats: [
    {
      caption: "The scheme wants a reward on top of commission. Which basis for the reward makes the partner care about the same things you do?",
      run: (ctx) => ep10D2Ask(ctx),
    },
    {
      caption: `The premium bonus pays ${tbMoney(ep10Ps.bonus)} whatever the claims. Counting paid claims pays ${tbMoney(ep10Ps.share_paid)} of a ${tbMoney(ep10Ps.profit_incurred)} profit. Counting every claim pays ${tbMoney(ep10Ps.share_incurred)}.`,
      run: async (ctx) => {
        ep10ShState.group.replaceChildren();
        for (const g of ep10ShState.bars) await sceneFadeOut(ctx, g, 250);
        await ep10FadeAll(ctx, ep10ShState.rows, 450);
      },
      more: `Premium bonus: ${tbPct(ep10Ps.volume_bonus_pct, 0)} × ${tbMoney(ep10Sc.now.premium)} = ${tbMoney(ep10Ps.bonus)}, paid even if every policy loses money. Paid-claims basis: premium ${tbMoney(ep10Sc.now.premium)} − paid ${tbMoney(ep10Ps.paid)} − commission ${tbMoney(ep10Sc.now.commission)} − other costs ${tbMoney(ep10Sc.now.other)} = ${tbMoney(ep10Ps.profit_paid_basis)}; ${tbPct(ep10Ps.share_pct, 0)} of that is ${tbMoney(ep10Ps.share_paid)}. All-claims basis: profit ${tbMoney(ep10Ps.profit_incurred)} × ${tbPct(ep10Ps.share_pct, 0)} = ${tbMoney(ep10Ps.share_incurred)}.`,
    },
    {
      caption: "Terms reward what they measure. A premium bonus rewards volume; paid claims reward slow settlement. Measure profit on every claim, and settle up as claims develop.",
      run: (ctx) => sceneFadeIn(ctx, ep10ShState.note, 500),
      more: `On the paid-claims basis the partner collects ${tbMoney(ep10Ps.share_paid)}, so the book keeps ${tbMoney(ep10Ps.profit_incurred)} − ${tbMoney(ep10Ps.share_paid)} = ${tbMoney(ep10Ps.left_paid)}, and the ${tbMoney(ep10Ps.unpaid)} of claims still to come is the book's alone. Counting every claim and settling up later (taking back an overpaid share if claims turn out worse) keeps the partner's reward tied to the real result.`,
    },
  ],
};

const ep10TbState = { table: null, bars: null };

/** A scorecard table, rows in the given order. */
function ep10TableSetup(ctx, order, top, step) {
  ep10Backdrop(ctx);
  ep10TbState.table = ep10Table(ctx, ctx.root, order.map(ep10Pr), { top, step });
}

/** Episode 10, scene 7. */
export const ep10Scene7 = {
  id: "ep10-s7",
  title: "The partner scorecard",
  kind: "film",
  setup: (ctx) => {
    ep10TableSetup(ctx, ep10Card.by_volume, 170, 100);
    const bars = ctx.el("g", { style: "opacity: 0" });
    ep10Card.by_volume.map(ep10Pr).forEach((r, i) => {
      ctx.el("rect", { x: 720, y: 196 + i * 100, width: r.premium / ep10Pr("b").premium * 700, height: 44, rx: 8, style: "fill: var(--tone-premium)" }, bars);
    });
    ep10TbState.bars = bars;
  },
  beats: [
    {
      caption: `Rank three partners by premium, the volume league: ${ep10Pr("b").name} first with ${tbMoney(ep10Pr("b").premium)}, then ${ep10Pr("a").name} with ${tbMoney(ep10Pr("a").premium)}, then ${ep10Pr("c").name} with ${tbMoney(ep10Pr("c").premium)}.`,
      run: async (ctx) => { await ep10FadeAll(ctx, ep10TbState.table.cols.premium, 300); await sceneFadeIn(ctx, ep10TbState.bars, 600); },
    },
    {
      caption: `A partner scorecard puts loss ratio, commission and combined ratio beside volume: ${tbNum(ep10Pr("b").combined_pct, 1)}, ${tbNum(ep10Pr("a").combined_pct, 1)} and ${tbNum(ep10Pr("c").combined_pct, 1)}. Over 100 means the partner costs the book money.`,
      run: async (ctx) => { await sceneFadeOut(ctx, ep10TbState.bars, 250); for (const k of ["lr", "comm", "cr"]) await ep10FadeAll(ctx, ep10TbState.table.cols[k], 150); },
      more: `Combined ratio = loss ratio + commission + other costs (${ep10Sc.other_pct}). ${ep10Pr("b").name}: ${ep10Pr("b").loss_ratio_pct} + ${ep10Pr("b").commission_pct} + ${ep10Sc.other_pct} = ${tbNum(ep10Pr("b").combined_pct, 1)}. ${ep10Pr("a").name}: ${ep10Pr("a").loss_ratio_pct} + ${ep10Pr("a").commission_pct} + ${ep10Sc.other_pct} = ${tbNum(ep10Pr("a").combined_pct, 1)}. ${ep10Pr("c").name}: ${ep10Pr("c").loss_ratio_pct} + ${ep10Pr("c").commission_pct} + ${ep10Sc.other_pct} = ${tbNum(ep10Pr("c").combined_pct, 1)}. A scorecard keeps a few measures in one row for every partner, so none is judged on one number.`,
    },
    {
      caption: `In money: ${ep10Pr("b").name} loses ${tbMoney(-ep10Pr("b").result)}, ${ep10Pr("a").name} earns ${tbMoney(ep10Pr("a").result)}, ${ep10Pr("c").name} ${tbMoney(ep10Pr("c").result)}. Ranked by result the order reverses: the smallest partner is the best.`,
      run: async (ctx) => {
        await ep10FadeAll(ctx, ep10TbState.table.cols.result, 250);
        await ep10TbState.table.reorder(ep10Card.by_result);
      },
      more: `Result = premium × (100 − combined ratio) ÷ 100. ${ep10Pr("c").name}: ${tbMoney(ep10Pr("c").premium)} × ${tbNum(100 - ep10Pr("c").combined_pct, 1)}% = ${tbMoney(ep10Pr("c").result)}. ${ep10Pr("a").name}: ${tbMoney(ep10Pr("a").premium)} × ${tbNum(100 - ep10Pr("a").combined_pct, 1)}% = ${tbMoney(ep10Pr("a").result)}. ${ep10Pr("b").name}: ${tbMoney(ep10Pr("b").premium)} × ${tbNum(100 - ep10Pr("b").combined_pct, 1)}% = ${tbMoney(ep10Pr("b").result)}. Together the three leave ${tbMoney(ep10Card.total_result)}.`,
    },
  ],
};

const ep10D3Options = [
  { id: "reward", label: `Reward ${ep10Pr("b").name}: the biggest volume earns the best terms`, x: 200, y: 400, width: 1200, height: 76 },
  { id: "review", label: `Put ${ep10Pr("b").name} on review: most premium, biggest loss`, x: 200, y: 490, width: 1200, height: 76 },
  { id: "drop", label: `Drop ${ep10Pr("c").name}: it is the smallest partner`, x: 200, y: 580, width: 1200, height: 76 },
];
const ep10D3Hints = {
  reward: `${ep10Pr("b").name}'s combined ratio is ${tbNum(ep10Pr("b").combined_pct, 1)}: each 100 of its premium costs the book ${tbNum(ep10Pr("b").combined_pct, 1)}. More volume at that ratio loses more.`,
  drop: `${ep10Pr("c").name} leaves the book ${tbMoney(ep10Pr("c").result)}, the most of the three. What does ranking by size ignore?`,
};

/** Decision 3: the scorecard compact at the top, ranked by volume, with the choice below. */
function ep10D3Setup(ctx) {
  ep10TableSetup(ctx, ep10Card.by_volume, 100, 70);
  for (const col of Object.values(ep10TbState.table.cols)) for (const n of col) n.style.opacity = "1";
  ep10ShState.group = ctx.el("g", {});
}

/** Ask until the learner puts the biggest, loss-making partner on review. */
async function ep10D3Ask(ctx) {
  for (;;) {
    ep10ShState.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep10ShState.group, prompt: "What do you do?", options: ep10D3Options, answer: "review" });
    if (chosen === "review") return;
    ctx.hint(ep10D3Hints[chosen], 5000);
    await ctx.wait(5000);
  }
}

/** Episode 10, decision 3. */
export const ep10Decision3 = {
  id: "ep10-d3",
  title: "The top of the league",
  kind: "decision",
  setup: ep10D3Setup,
  beats: [
    {
      caption: `${ep10Pr("b").name} tops the volume league and asks for better terms as a reward. The scorecard is on the table. What do you do?`,
      run: (ctx) => ep10D3Ask(ctx),
    },
    {
      caption: `Volume said ${ep10Pr("b").name}; the result says it loses ${tbMoney(-ep10Pr("b").result)}. Judge partners on what they leave after claims and costs, not on what they sell. Review ${ep10Pr("b").name}'s prices and claims.`,
      run: async (ctx) => {
        ep10ShState.group.replaceChildren();
        const box = ep10TbState.table.rows.b.box;
        box.style.stroke = "var(--tone-claims)";
        await sceneFadeIn(ctx, box, 400);
        const c = ep10TbState.table.rows.c.box;
        c.style.stroke = "var(--tone-profit)";
        await sceneFadeIn(ctx, c, 400);
      },
    },
  ],
};
