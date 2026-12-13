/**
 * scenes_pipes.js — Episode 10, scenes 1-2: channel pipes feeding the book, each with its own
 * cost tap (acquisition cost), and the combined ratio of each channel once that cost is added.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbNum } from "../shared/tiny_book_draw.js";
import { ep10Backdrop, ep10Pipe, ep10Sum } from "./ep10_world.js";

const ep10Ch = bibleFigures.ep10.channels;
const ep10Dir = ep10Ch.rows.direct;
const ep10Pcw = ep10Ch.rows.pcw;
const ep10Pnl = bibleFigures.ep02.pnl;
const ep10PipeY = { direct: 300, pcw: 500 };
const ep10PipesState = { pipes: {}, notes: {}, counts: {}, tank: null, fill: null, sums: [] };

/** Scene 1: the book as a tank, two pipes, their counts and cost taps, all hidden. */
function ep10PipesSetup(ctx) {
  ep10Backdrop(ctx);
  const tank = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: 1170, y: 160, width: 340, height: 440, rx: 24, style: "fill: rgba(255,255,255,0.05); stroke: var(--colour-teal); stroke-width: 4" }, tank);
  ep10PipesState.fill = ctx.el("rect", { x: 1180, y: 590, width: 320, height: 0, rx: 14, style: "fill: var(--tone-premium); opacity: 0.55" }, tank);
  sceneText(ctx, tank, "The Tiny Book", 1340, 210, { anchor: "middle", size: 34 });
  sceneText(ctx, tank, `${tbMoney(bibleFigures.tiny_book.book.pif)} policies`, 1340, 250, { anchor: "middle", size: 26, cls: "scene-note" });
  ep10PipesState.tank = tank;
  for (const key of ["direct", "pcw"]) {
    const row = ep10Ch.rows[key];
    const y = ep10PipeY[key];
    ep10PipesState.pipes[key] = ep10Pipe(ctx, ctx.root, { x1: 100, x2: 1170, y, tapX: 760, tapText: `${row.cost_per_sale} per sale` });
    const name = sceneText(ctx, ctx.root, row.name, 110, y - 42, { size: 30 });
    const counts = sceneText(ctx, ctx.root, "", 1150, y - 42, { anchor: "end", size: 26, tone: "premium" });
    for (const n of [name, counts]) n.style.opacity = "0";
    ep10PipesState.notes[key] = [name];
    ep10PipesState.counts[key] = counts;
  }
  ep10PipesState.sums = [
    ep10Sum(ctx, "ep10sd", [tbMoney(ep10Dir.sales), "×", tbMoney(ep10Dir.cost_per_sale), "=", tbMoney(ep10Dir.acquisition_total)], { x: 110, y: 385, size: 32, tone: "sun" }),
    ep10Sum(ctx, "ep10sp", [tbMoney(ep10Pcw.sales), "×", tbMoney(ep10Pcw.cost_per_sale), "=", tbMoney(ep10Pcw.acquisition_total)], { x: 110, y: 585, size: 32, tone: "sun" }),
  ];
}

/** Send dots down a pipe. */
async function ep10Flow(ctx, key, n) {
  const y = ep10PipeY[key];
  const dots = Array.from({ length: n }, () => ctx.el("circle", { cx: 130, cy: y, r: 9, style: "fill: var(--tone-premium); opacity: 0" }));
  await Promise.all(dots.map(async (d, i) => {
    await ctx.wait(i * 120);
    await ctx.animate(d, [{ opacity: 1, transform: "translateX(0px)" }, { opacity: 1, transform: "translateX(960px)" }], { duration: 900, easing: "ease-in" });
    d.remove();
  }));
}

/** Episode 10, scene 1. */
export const ep10Scene1 = {
  id: "ep10-s1",
  title: "Pipes into the book",
  kind: "film",
  setup: ep10PipesSetup,
  beats: [
    {
      caption: "A channel is a route by which customers reach the book. Two pipes feed the Tiny Book: your own website and phone line, and price-comparison sites.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep10PipesState.tank, 400);
        for (const key of ["direct", "pcw"]) {
          await sceneFadeIn(ctx, ep10PipesState.pipes[key].pipe, 400);
          await sceneFadeIn(ctx, ep10PipesState.notes[key][0], 300);
        }
      },
    },
    {
      caption: `Direct turns ${tbMoney(ep10Dir.quotes)} quotes into ${ep10Dir.sales} sales, ${tbPct(ep10Dir.conversion_pct)}. The sites turn ${tbMoney(ep10Pcw.quotes)} into ${tbMoney(ep10Pcw.sales)}, ${tbPct(ep10Pcw.conversion_pct, 2)}: far more quotes, far fewer buyers.`,
      run: async (ctx) => {
        for (const key of ["direct", "pcw"]) {
          const row = ep10Ch.rows[key];
          ep10PipesState.counts[key].textContent = `${tbMoney(row.quotes)} quotes → ${tbMoney(row.sales)} sales · ${tbPct(row.conversion_pct, key === "direct" ? 1 : 2)}`;
          await sceneFadeIn(ctx, ep10PipesState.counts[key], 250);
        }
        await Promise.all([ep10Flow(ctx, "direct", 4), ep10Flow(ctx, "pcw", 7)]);
        const level = (ep10Dir.sales + ep10Pcw.sales) / 2100 * 300;
        await ctx.animate(ep10PipesState.fill, [{ height: "0px", y: "590px" }, { height: `${level}px`, y: `${590 - level}px` }], { duration: 700 });
        ep10PipesState.fill.setAttribute("height", level);
        ep10PipesState.fill.setAttribute("y", 590 - level);
      },
      more: `Conversion is sales divided by quotes. Direct: ${ep10Dir.sales} ÷ ${tbMoney(ep10Dir.quotes)} = ${tbPct(ep10Dir.conversion_pct)}. Price-comparison sites: ${tbMoney(ep10Pcw.sales)} ÷ ${tbMoney(ep10Pcw.quotes)} = ${tbPct(ep10Pcw.conversion_pct, 2)}. The sites show your price next to rivals', so most people who get a quote buy elsewhere. They still send the book more customers in all: ${tbMoney(ep10Pcw.sales)} against ${ep10Dir.sales}.`,
    },
    {
      caption: `Each sale costs money to win. Acquisition cost is the spend that wins one customer: ${ep10Dir.cost_per_sale} a sale direct, ${ep10Pcw.cost_per_sale} on the sites. Every pipe has its own cost tap.`,
      run: async (ctx) => {
        for (const key of ["direct", "pcw"]) await sceneFadeIn(ctx, ep10PipesState.pipes[key].tap, 350);
        await Promise.all(["direct", "pcw"].map((k) => ep10PipesState.pipes[k].drip(3)));
      },
      more: "Acquisition cost is everything spent to win a new customer: advertising, the fee a comparison site charges for each sale, and the staff and systems that handle the sale. It is counted per sale, so channels can be compared. It is paid once, at the start, which is why it shapes the first year's result so much.",
    },
    {
      caption: `The year's bill: ${ep10Dir.sales} × ${ep10Dir.cost_per_sale} = ${tbMoney(ep10Dir.acquisition_total)} direct, and ${tbMoney(ep10Pcw.sales)} × ${ep10Pcw.cost_per_sale} = ${tbMoney(ep10Pcw.acquisition_total)} on the sites. Cheaper per sale, but dearer in total.`,
      run: async (ctx) => { for (const s of ep10PipesState.sums) await s.build(ctx); },
      more: `Direct: ${ep10Dir.sales} sales × ${ep10Dir.cost_per_sale} = ${tbMoney(ep10Dir.acquisition_total)}. Sites: ${tbMoney(ep10Pcw.sales)} sales × ${ep10Pcw.cost_per_sale} = ${tbMoney(ep10Pcw.acquisition_total)}. Together ${tbMoney(ep10Ch.spend)} for ${tbMoney(ep10Ch.sales)} new customers. The sites cost less for each customer but bring twice as many, so their total bill is larger.`,
    },
  ],
};

const ep10BarX = 300;
const ep10BarUnit = 7;
const ep10CrState = { rows: {} };

/** Scene 2: two bars of 100, each hidden in parts: claims, running costs, acquisition cost. */
function ep10CrSetup(ctx) {
  ep10Backdrop(ctx);
  const legend = [["claims", "claims"], ["running costs", "expense"], ["acquisition cost", "amber"]];
  legend.forEach(([text, tone], i) => {
    ctx.el("circle", { cx: ep10BarX + i * 260 + 12, cy: 112, r: 12, style: tone === "amber" ? "fill: var(--colour-amber)" : `fill: var(--tone-${tone})` });
    sceneText(ctx, ctx.root, text, ep10BarX + i * 260 + 34, 121, { size: 24 });
  });
  ctx.el("line", { x1: ep10BarX + 700, y1: 190, x2: ep10BarX + 700, y2: 560, style: "stroke: var(--tone-plan); stroke-width: 4; stroke-dasharray: 8 6" });
  sceneText(ctx, ctx.root, "100", ep10BarX + 700, 180, { anchor: "middle", size: 26, tone: "plan" });
  [["direct", ep10Dir, 220], ["pcw", ep10Pcw, 410]].forEach(([key, row, y]) => {
    sceneText(ctx, ctx.root, key === "direct" ? "Direct" : "Comparison sites", 60, y + 46, { size: 28 });
    let left = ep10BarX;
    const part = (value, tone, group) => {
      const g = ctx.el("g", { style: "opacity: 0" });
      ctx.el("rect", { x: left, y, width: value * ep10BarUnit - 3, height: 70, rx: 8, style: tone === "amber" ? "fill: var(--colour-amber)" : `fill: var(--tone-${tone})` }, g);
      const t = sceneText(ctx, g, tbNum(value, value === 30 ? 0 : 1), left + value * ep10BarUnit / 2, y + 46, { anchor: "middle", size: 28 });
      t.style.fill = "#14232B";
      left += value * ep10BarUnit;
      group.push(g);
    };
    const base = [];
    part(ep10Ch.loss_ratio_pct, "claims", base);
    part(ep10Ch.running_costs_pct, "expense", base);
    const acq = [];
    part(row.acquisition_pct, "amber", acq);
    const total = sceneText(ctx, ctx.root, tbNum(row.combined_pct, 1), left + 24, y + 50, { size: 44, tone: row.combined_pct > 100 ? "claims" : "profit" });
    const verdict = sceneText(ctx, ctx.root, row.combined_pct > 100 ? `${tbNum(row.combined_pct - 100, 1)} over 100: a first-year loss` : `${tbNum(100 - row.combined_pct, 1)} under 100: just ahead`,
      ep10BarX, y + 112, { size: 26, tone: row.combined_pct > 100 ? "claims" : "profit" });
    total.style.opacity = "0";
    verdict.style.opacity = "0";
    ep10CrState.rows[key] = { base, acq, total, verdict };
  });
}

/** Episode 10, scene 2. */
export const ep10Scene2 = {
  id: "ep10-s2",
  title: "Cost on top of claims",
  kind: "film",
  setup: ep10CrSetup,
  beats: [
    {
      caption: `Claims take ${tbPct(ep10Pnl.loss_ratio_pct)} of every 100 of premium and running costs ${ep10Pnl.commission_pct + ep10Pnl.other_expense_pct}: a combined ratio of ${tbNum(ep10Pnl.combined_ratio_pct, 1)}. Both channels start from there.`,
      run: async (ctx) => {
        for (const key of ["direct", "pcw"]) for (const g of ep10CrState.rows[key].base) await sceneFadeIn(ctx, g, 450);
      },
    },
    {
      caption: `Add acquisition cost as a share of the average premium, ${tbNum(ep10Ch.avg_premium, 2)}: ${ep10Dir.cost_per_sale} ÷ ${tbNum(ep10Ch.avg_premium, 2)} = ${tbNum(ep10Dir.acquisition_pct, 1)} direct, ${ep10Pcw.cost_per_sale} ÷ ${tbNum(ep10Ch.avg_premium, 2)} = ${tbNum(ep10Pcw.acquisition_pct, 1)} on the sites.`,
      run: async (ctx) => {
        for (const key of ["direct", "pcw"]) for (const g of ep10CrState.rows[key].acq) await ctx.animate(g, [{ opacity: 0, transform: "translateX(-40px)" }, { opacity: 1, transform: "translateX(0px)" }], { duration: 600, easing: "ease-out" }).then(() => { g.style.opacity = "1"; });
      },
      more: `A cost per sale becomes a share of premium by dividing by the premium that sale brings. Direct: ${ep10Dir.cost_per_sale} ÷ ${tbNum(ep10Ch.avg_premium, 2)} = ${tbNum(ep10Dir.acquisition_pct, 1)}%. Price-comparison sites: ${ep10Pcw.cost_per_sale} ÷ ${tbNum(ep10Ch.avg_premium, 2)} = ${tbNum(ep10Pcw.acquisition_pct, 1)}%. The average premium of ${tbNum(ep10Ch.avg_premium, 2)} is the Tiny Book's ${tbMoney(bibleFigures.tiny_book.book.gwp)} ÷ ${tbMoney(bibleFigures.tiny_book.book.pif)} policies.`,
    },
    {
      caption: `With acquisition cost included, direct's first-year combined ratio is ${tbNum(ep10Dir.combined_pct, 1)}, a loss. The sites' is ${tbNum(ep10Pcw.combined_pct, 1)}, just under 100. The cheaper sale starts better.`,
      run: async (ctx) => {
        for (const key of ["direct", "pcw"]) {
          await sceneFadeIn(ctx, ep10CrState.rows[key].total, 400);
          await sceneFadeIn(ctx, ep10CrState.rows[key].verdict, 400);
        }
      },
      more: `Direct: ${tbNum(ep10Pnl.loss_ratio_pct, 1)} + ${ep10Ch.running_costs_pct} + ${tbNum(ep10Dir.acquisition_pct, 1)} = ${tbNum(ep10Dir.combined_pct, 1)}. Sites: ${tbNum(ep10Pnl.loss_ratio_pct, 1)} + ${ep10Ch.running_costs_pct} + ${tbNum(ep10Pcw.acquisition_pct, 1)} = ${tbNum(ep10Pcw.combined_pct, 1)}. A combined ratio over 100 means the first year costs more than the premium brings. But this is year one only: a customer who stays pays back the cost later, and the two channels keep customers for different lengths of time.`,
    },
  ],
};
