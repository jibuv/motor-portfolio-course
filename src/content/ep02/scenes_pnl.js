/**
 * scenes_pnl.js — Episode 2, scene 3 and decision 2: the P&L. A premium bar splits into
 * claims, commission, other expenses and what is left; the ratios build into the combined
 * ratio; the underwriting result is shown as a subtraction. The decision: four items dragged
 * to their line of the P&L.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbNum } from "../shared/tiny_book_draw.js";
import { formulaBuild } from "../../interfaces/formula/formula_draw.js";
import { ep02Ledger, ep02MoneyBar, ep02Formula } from "./ep02_world.js";

const ep02P = bibleFigures.ep02.pnl;
const ep02PnlScale = 1400 / ep02P.premium;

const ep02PnlState = { premium: null, parts: [], names: [], terms: [], result: null };

/** Scene 3 picture: the premium bar, its four parts with names and ratios, all hidden. */
function ep02PnlSetup(ctx) {
  ep02Ledger(ctx);
  ep02PnlState.premium = ep02MoneyBar(ctx, ctx.root, { x: 100, y: 110, amount: ep02P.premium, scale: ep02PnlScale, h: 80, tone: "premium", label: `Premium ${tbMoney(ep02P.premium)}` });
  let x = 100;
  const rows = [
    [ep02P.claims, "claims", "claims", tbPct(ep02P.loss_ratio_pct)],
    [ep02P.commission, "expense", "commission", tbPct(ep02P.commission_ratio_pct)],
    [ep02P.other_expenses, "expense", "other expenses", tbPct(ep02P.expense_ratio_pct)],
    [ep02P.result, "profit", "result", ""],
  ];
  ep02PnlState.parts = [];
  ep02PnlState.names = [];
  rows.forEach(([amount, tone, name, ratio], i) => {
    const label = i === 0 ? `Claims ${tbMoney(amount)}` : tbMoney(amount);
    const bar = ep02MoneyBar(ctx, ctx.root, { x, y: 210, amount, scale: ep02PnlScale, h: 80, tone, label });
    if (i === 2) bar.rect.style.opacity = "0.75";
    const cx = x + bar.width / 2;
    const g = ctx.el("g", { style: "opacity: 0" });
    sceneText(ctx, g, name, cx, 326, { anchor: "middle", size: 22 });
    if (ratio) sceneText(ctx, g, ratio, cx, 356, { anchor: "middle", size: 24, tone: tone === "claims" ? "claims" : undefined });
    ep02PnlState.parts.push(bar);
    ep02PnlState.names.push(g);
    x += bar.width;
  });
  const line = [[tbPct(ep02P.loss_ratio_pct), "loss ratio", "claims"], ["+"], [tbPct(ep02P.commission_ratio_pct), "commission ratio", "expense"], ["+"],
    [tbPct(ep02P.expense_ratio_pct), "expense ratio", "expense"], ["="], [tbPct(ep02P.combined_ratio_pct), "combined ratio", "plan"]];
  ep02PnlState.terms = line.map(([text, name, tone], i) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    const cx = 330 + i * 140;
    sceneText(ctx, g, text, cx, 470, { anchor: "middle", size: 48, tone });
    if (name) sceneText(ctx, g, name, cx, 512, { anchor: "middle", size: 22, cls: "scene-note" });
    return g;
  });
  ep02PnlState.result = ep02Formula(ctx, ctx.root, [[tbMoney(ep02P.premium), "premium"], ["−"], [tbMoney(ep02P.claims), "claims"], ["−"],
    [tbMoney(ep02P.commission), "expense"], ["−"], [tbMoney(ep02P.other_expenses), "expense"], ["="], [tbMoney(ep02P.result), "profit"]], { x: 800, y: 620, size: 40 });
}

/** Show one part of the bar and its name. */
async function ep02PnlPart(ctx, i) {
  await sceneFadeIn(ctx, ep02PnlState.parts[i].group, 500);
  await sceneFadeIn(ctx, ep02PnlState.names[i], 300);
}

/** Episode 2, scene 3. */
export const ep02Scene3 = {
  id: "ep02-s3",
  title: "The P&L",
  kind: "film",
  setup: ep02PnlSetup,
  beats: [
    {
      caption: `The P&L starts with premium. The Tiny Book writes the same each year, so this year's earned premium equals its written premium: ${tbMoney(ep02P.premium)}.`,
      run: async (ctx) => {
        const bar = ep02PnlState.premium;
        bar.group.style.opacity = "1";
        await ctx.animate(bar.group, [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 1000, easing: "ease-out" });
      },
      more: "A P&L (profit and loss account) for a book runs from premium at the top to the result at the bottom. Its ratios are on earned premium, because earned premium pays for the same cover the claims came from. In the steady Tiny Book, earned and written premium are equal, which keeps the arithmetic simple.",
    },
    {
      caption: `Claims incurred take ${tbMoney(ep02P.claims)}. Claims divided by earned premium is the loss ratio: ${tbMoney(ep02P.claims)} ÷ ${tbMoney(ep02P.premium)} = ${tbPct(ep02P.loss_ratio_pct)}.`,
      run: (ctx) => ep02PnlPart(ctx, 0),
    },
    {
      caption: `The 30 of running costs splits in two. Commission is what the book pays the firms that sell its policies: ${ep02P.commission_pct}% of premium, ${tbMoney(ep02P.commission)}.`,
      run: (ctx) => ep02PnlPart(ctx, 1),
      more: `Commission is paid to the firms that sell policies for the book, usually a share of each premium. In the Tiny Book it is ${ep02P.commission_pct}% of premium: ${ep02P.commission_pct} ÷ 100 × ${tbMoney(ep02P.premium)} = ${tbMoney(ep02P.commission)}. Policies sold on the book's own website or phone line pay none, so the average depends on the channels used.`,
    },
    {
      caption: `Every other cost (staff, systems, marketing) is ${ep02P.other_expense_pct}%: ${tbMoney(ep02P.other_expenses)}. Commission over premium is the commission ratio; other costs over premium, the expense ratio.`,
      run: (ctx) => ep02PnlPart(ctx, 2),
      more: `Commission ratio = ${tbMoney(ep02P.commission)} ÷ ${tbMoney(ep02P.premium)} = ${tbPct(ep02P.commission_ratio_pct)}. Expense ratio = ${tbMoney(ep02P.other_expenses)} ÷ ${tbMoney(ep02P.premium)} = ${tbPct(ep02P.expense_ratio_pct)}. Some firms fold commission into the expense ratio (${tbPct(ep02P.commission_ratio_pct + ep02P.expense_ratio_pct)} here); always say which you mean, because two reports can disagree on this alone.`,
    },
    {
      caption: `Add the three ratios for the combined ratio: ${tbPct(ep02P.loss_ratio_pct)} + ${tbPct(ep02P.commission_ratio_pct)} + ${tbPct(ep02P.expense_ratio_pct)} = ${tbPct(ep02P.combined_ratio_pct)}. Below 100%, premium covers claims and costs.`,
      run: async (ctx) => { for (const t of ep02PnlState.terms) await sceneFadeIn(ctx, t, 300); },
      more: `The combined ratio is everything paid out as a share of earned premium. ${tbPct(ep02P.combined_ratio_pct)} means that of every 100 of premium, ${tbNum(ep02P.loss_ratio_pct, 1)} goes on claims, ${tbNum(ep02P.commission_ratio_pct, 1)} on commission and ${tbNum(ep02P.expense_ratio_pct, 1)} on other costs. Above 100%, the book pays out more than it earns before any investment income.`,
    },
    {
      caption: `What is left is the underwriting result: ${tbMoney(ep02P.premium)} − ${tbMoney(ep02P.claims)} − ${tbMoney(ep02P.commission)} − ${tbMoney(ep02P.other_expenses)} = ${tbMoney(ep02P.result)}, before any investment income.`,
      run: async (ctx) => { await ep02PnlPart(ctx, 3); await formulaBuild(ctx, ep02PnlState.result.drawing, ep02PnlState.result.ids, { each: 260 }); },
      more: `The underwriting result is premium less claims, commission and other expenses, worked out in money: ${tbMoney(ep02P.result)}. It is not the combined ratio's leftover times premium, because the ratios are rounded. On top of it the insurer earns investment income on premium it holds before claims are paid; that belongs to the company's accounts rather than the book's trading result.`,
    },
  ],
};

/** Decision 2: four items, four lines of the P&L. */
const ep02D2Items = [
  { id: "ibnr", label: "IBNR estimate", x: 300, y: 185, width: 420, height: 64 },
  { id: "fee", label: "Seller's fee", x: 300, y: 295, width: 420, height: 64 },
  { id: "staff", label: "Staff salaries", x: 300, y: 405, width: 420, height: 64 },
  { id: "unearned", label: "Unearned premium", x: 300, y: 515, width: 420, height: 64 },
];
const ep02D2Targets = [
  { id: "claims", label: "Claims incurred", colour: "var(--tone-claims)", x: 760, y: 140, width: 760, height: 90 },
  { id: "commission", label: "Commission", colour: "var(--colour-amber)", x: 760, y: 250, width: 760, height: 90 },
  { id: "expenses", label: "Other expenses", colour: "var(--colour-teal)", x: 760, y: 360, width: 760, height: 90 },
  { id: "later", label: "Not in this year's P&L", colour: "var(--colour-plum)", x: 760, y: 470, width: 760, height: 90 },
];
const ep02D2Pairs = { ibnr: "claims", fee: "commission", staff: "expenses", unearned: "later" };
const ep02D2Hints = {
  ibnr: "IBNR is reserving's estimate for claims not yet reported: part of the year's claims cost.",
  fee: "What the book pays a firm for selling its policies is commission.",
  staff: "Running costs other than commission are other expenses.",
  unearned: "Unearned premium pays for cover still to come, so it is not this year's income.",
};
const ep02D2State = { group: null };

/** Episode 2, decision 2. */
export const ep02Decision2 = {
  id: "ep02-d2",
  title: "Line by line",
  kind: "decision",
  setup: (ctx) => { ep02D2State.group = ctx.el("g", { class: "ep02-d2" }); },
  beats: [
    {
      caption: "Four items reach the ledger. Drag each to the line of this year's P&L where it belongs, or out of it.",
      run: (ctx) => ctx.ask({ type: "drag", root: ep02D2State.group, prompt: "Where does each item go?",
        items: ep02D2Items, targets: ep02D2Targets, pairs: ep02D2Pairs, answer: ep02D2Pairs,
        hintFor: (id) => ep02D2Hints[id] }),
    },
    {
      caption: "IBNR is a claims cost, the seller's fee is commission, salaries are other expenses, and unearned premium waits for next year.",
      run: (ctx) => ctx.wait(600),
      more: "Each line feeds one ratio: claims incurred (paid, case reserves and IBNR) the loss ratio; commission the commission ratio; other expenses the expense ratio. Unearned premium is on the balance sheet, not in the P&L: it becomes earned premium as the cover is given, mostly next year.",
    },
  ],
};
