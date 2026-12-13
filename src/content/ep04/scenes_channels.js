/**
 * scenes_channels.js — Episode 4, scenes 7-8. Scene 7: two channels, direct and price-comparison
 * sites, side by side (conversion, retention, share of sales). Scene 8: seasonality, twelve months
 * of simulated quotes with the March and September peaks and April's fall against March.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbPct, tbStack, tbBars, tbArrow } from "../shared/tiny_book_draw.js";
import { ep04Say } from "./ep04_world.js";

const ep04C = bibleFigures.ep04.channels;
const ep04Seas = bibleFigures.ep04.seasonality;
const ep04ChState = { rows: [], stack: null, heads: [] };

/** A growing horizontal bar with a label before it and a note after it, hidden until `show`. */
function ep04ChRow(ctx, y, name, value, scale, text, fill) {
  const g = ctx.el("g", {});
  ep04Say(ctx, g, name, 400, y + 34, { size: 30, anchor: "end" });
  const bar = ctx.el("rect", { x: 420, y, width: 0, height: 46, rx: 8, style: `fill: ${fill}` }, g);
  const note = ep04Say(ctx, g, text, 420 + value * scale + 16, y + 34, { size: 30 });
  note.style.opacity = "0";
  return { bar, note, width: value * scale };
}

/** Scene 7 picture: conversion and retention bars (empty) and the share-of-sales stack (hidden). */
function ep04ChSetup(ctx) {
  const d = ep04C.direct;
  const p = ep04C.pcw;
  const blue = "var(--tone-premium)";
  const amber = "var(--colour-amber)";
  ep04Say(ctx, ctx.root, "Conversion: sales ÷ quotes", 120, 110, { size: 32 });
  ep04Say(ctx, ctx.root, "Retention: renewed ÷ invited", 120, 330, { size: 32 });
  ep04ChState.rows = [
    ep04ChRow(ctx, 135, "Direct", d.conversion_pct, 70, `${tbPct(d.conversion_pct, 1)}  (${tbMoney(d.sales)} ÷ ${tbMoney(d.quotes)})`, blue),
    ep04ChRow(ctx, 205, "Comparison sites", p.conversion_pct, 70, `${tbPct(p.conversion_pct, 2)}  (${tbMoney(p.sales)} ÷ ${tbMoney(p.quotes)})`, amber),
    ep04ChRow(ctx, 355, "Direct", d.retention_pct, 6.5, `${tbPct(d.retention_pct, 0)}  (${tbMoney(d.renewed)} ÷ ${tbMoney(d.invited)})`, blue),
    ep04ChRow(ctx, 425, "Comparison sites", p.retention_pct, 6.5, `${tbPct(p.retention_pct, 0)}  (${tbMoney(p.renewed)} ÷ ${tbMoney(p.invited)})`, amber),
  ];
  ep04Say(ctx, ctx.root, "share of sales", 120, 530, { size: 26, cls: "scene-note" });
  ep04ChState.stack = tbStack(ctx, ctx.root, { x: 120, y: 545, w: 1360, h: 40, parts: [
    { label: "Direct", value: d.sales, tone: "premium" }, { label: "Comparison sites", value: p.sales, tone: "expense" }] });
  ep04ChState.stack.parts[1].querySelector("rect").style.fill = amber;
}

/** Grow two bars together, then show their notes. */
async function ep04ChShow(ctx, rows) {
  await Promise.all(rows.map((r) => ctx.animate(r.bar, [{ width: "0px" }, { width: `${r.width}px` }], { duration: 900, easing: "ease-out" }).then(() => r.bar.setAttribute("width", r.width))));
  await Promise.all(rows.map((r) => sceneFadeIn(ctx, r.note, 350)));
}

/** Episode 4, scene 7. */
export const ep04Scene7 = {
  id: "ep04-s7",
  title: "Two channels",
  kind: "film",
  setup: ep04ChSetup,
  beats: [
    {
      caption: `Customers arrive through channels. Direct (web and phone): ${tbMoney(ep04C.direct.sales)} sales from ${tbMoney(ep04C.direct.quotes)} quotes, ${tbPct(ep04C.direct.conversion_pct, 1)}. Comparison sites: ${tbMoney(ep04C.pcw.sales)} from ${tbMoney(ep04C.pcw.quotes)}, ${tbPct(ep04C.pcw.conversion_pct, 2)}.`,
      run: (ctx) => ep04ChShow(ctx, ep04ChState.rows.slice(0, 2)),
      more: `Each channel has its own conversion rate. Direct: ${tbMoney(ep04C.direct.sales)} ÷ ${tbMoney(ep04C.direct.quotes)} = ${tbPct(ep04C.direct.conversion_pct, 1)}. Comparison sites: ${tbMoney(ep04C.pcw.sales)} ÷ ${tbMoney(ep04C.pcw.quotes)} = ${tbPct(ep04C.pcw.conversion_pct, 2)}. The channels together make the book's ${tbMoney(ep04C.direct.quotes + ep04C.pcw.quotes)} quotes and ${tbMoney(ep04C.direct.sales + ep04C.pcw.sales)} sales, the ${tbPct(bibleFigures.ep04.funnel.conversion_pct, 1)} from earlier. A shopper on a comparison site sees many prices at once, which is why they convert less often.`,
    },
    {
      caption: `Direct customers renew at ${tbPct(ep04C.direct.retention_pct, 0)} (${tbMoney(ep04C.direct.renewed)} of ${tbMoney(ep04C.direct.invited)}); comparison-site customers at ${tbPct(ep04C.pcw.retention_pct, 0)} (${tbMoney(ep04C.pcw.renewed)} of ${tbMoney(ep04C.pcw.invited)}).`,
      run: (ctx) => ep04ChShow(ctx, ep04ChState.rows.slice(2)),
    },
    {
      caption: `Comparison sites bring most of the volume, ${tbMoney(ep04C.pcw.sales)} of ${tbMoney(ep04C.direct.sales + ep04C.pcw.sales)} sales, but a customer who compared once will compare again. Channel mix moves both rates.`,
      run: (ctx) => ep04ChState.stack.show(500),
      more: `Together the channels renew ${tbMoney(ep04C.direct.renewed)} + ${tbMoney(ep04C.pcw.renewed)} = ${tbMoney(ep04C.direct.renewed + ep04C.pcw.renewed)} of ${tbMoney(ep04C.direct.invited + ep04C.pcw.invited)} invitations, the ${tbPct(bibleFigures.ep04.funnel.retention_pct, 0)} from earlier. A comparison-site sale costs less to win, ${tbMoney(ep04C.pcw.cost_per_sale)} against ${tbMoney(ep04C.direct.cost_per_sale)} direct, but those customers leave more often. Judge a channel by the whole journey, sale and renewals, not by its conversion alone.`,
    },
  ],
};

const ep04SeState = { chart: null, drop: null, arrows: null };

/** Scene 8 picture: twelve bars (empty), the drop note and the renewal arrows (hidden). */
function ep04SeSetup(ctx) {
  const peaks = ep04Seas.peaks;
  ep04SeState.chart = tbBars(ctx, ctx.root, { x: 120, y: 150, w: 1360, h: 380, max: 8000, gap: 0.3,
    bars: ep04Seas.months.map((m, i) => ({ label: m, value: ep04Seas.quotes[i], tone: "premium" })) });
  ep04SeState.chart.nodes.forEach((n, i) => { if (peaks.includes(ep04Seas.months[i])) n.rect.style.fill = "var(--colour-amber)"; });
  ep04Say(ctx, ctx.root, "quotes per month (simulated)", 800, 662, { size: 24, anchor: "middle", cls: "scene-note" });
  const apr = ep04SeState.chart.nodes[3].cx;
  ep04SeState.drop = ctx.el("g", { style: "opacity: 0" });
  ep04Say(ctx, ep04SeState.drop, `${tbPct(ep04Seas.apr_vs_mar_pct, 0)} on March`, apr, 612, { size: 30, anchor: "middle", colour: "ember" });
  ep04SeState.arrows = ctx.el("g", { style: "opacity: 0" });
  for (const m of peaks) {
    const x = ep04SeState.chart.nodes[ep04Seas.months.indexOf(m)].cx;
    ep04Say(ctx, ep04SeState.arrows, "renewals peak a year later", x, 100, { size: 24, anchor: "middle", colour: "plum" });
    tbArrow(ctx, ep04SeState.arrows, x, 106, x, 128, "prestige");
  }
}

/** Episode 4, scene 8. */
export const ep04Scene8 = {
  id: "ep04-s8",
  title: "The calendar",
  kind: "film",
  setup: ep04SeSetup,
  beats: [
    {
      caption: "Quotes do not arrive evenly. Seasonality is a pattern that repeats every year. In this simulated year, quotes peak in March and September.",
      run: (ctx) => ep04SeState.chart.grow(1000),
      more: "Seasonality means regular movement tied to the calendar. In some markets new-car registrations bunch into particular months, and people shop for cover when they buy a car; holidays and the weather add other patterns. The figures here are simulated for the course, built to show a March and September peak.",
    },
    {
      caption: `April's ${tbMoney(ep04Seas.quotes[3])} quotes are ${tbNum(-ep04Seas.apr_vs_mar_pct, 0)}% below March's ${tbMoney(ep04Seas.quotes[2])}. That is the calendar, not a fault: compare April with last April, not with March.`,
      run: (ctx) => sceneFadeIn(ctx, ep04SeState.drop, 500),
      more: `${tbMoney(ep04Seas.quotes[3])} ÷ ${tbMoney(ep04Seas.quotes[2])} − 1 = ${tbPct(ep04Seas.apr_vs_mar_pct, 0)}. A fall from one month to the next is only news if the same month last year did not fall too. The twelve months here add up to ${tbMoney(ep04Seas.total)} quotes, the year's total.`,
    },
    {
      caption: "Policies sold in March and September come up for renewal in the same months a year later. The peaks return as renewal invitations.",
      run: async (ctx) => { await sceneFadeOut(ctx, ep04SeState.drop, 300); await sceneFadeIn(ctx, ep04SeState.arrows, 500); },
    },
  ],
};
