/**
 * ep07_world.js — pictures Episode 7 (The Claims Floor) shares across its scenes: the five
 * covers with their own colours, the bar of claims that splits into covers, a small trend
 * line, a one-line formula, a day-by-day claims chart and a plain table. Cover colours are
 * the world's accents, set as `--tone-cv*` properties on the scene so the course helpers can
 * use them as tones. All figures come from `bibleFigures.ep07` (simulated, for the Tiny Book).
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbLineChart } from "../shared/tiny_book_draw.js";
import { fNum, fOp, fRow, fText } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaHide } from "../../interfaces/formula/formula_draw.js";

/** The episode's figures. */
export const ep07F = bibleFigures.ep07;

const ep07ToneColours = ["var(--colour-teal)", "var(--colour-amber)", "var(--colour-ember)", "var(--colour-plum)", "var(--colour-lime-gold)"];
const ep07Shorts = ["Accidental damage", "Property damage", "Bodily injury", "Theft", "Windscreen"];

/** The five covers: figures plus a tone name and a short name. */
export const ep07Covers = ep07F.covers.map((c, i) => ({ ...c, tone: `cv${i}`, short: ep07Shorts[i] }));

/** Make the cover tones available to a scene's drawing. */
export function ep07SetTones(ctx) {
  ep07Covers.forEach((c, i) => ctx.root.style.setProperty(`--tone-${c.tone}`, ep07ToneColours[i]));
}

/** A number without trailing zeros: 2.50 → "2.5", 2.25 → "2.25". */
export function ep07Trim(value) {
  return String(Number(value.toFixed(2)));
}

/** A signed percentage with a true minus: 7.1 → "+7.1%", -2.1 → "−2.1%". */
export function ep07Sign(value, places = 1) {
  if (value === 0) return `${tbNum(0, places)}%`;
  return `${value < 0 ? "−" : "+"}${tbNum(Math.abs(value), places)}%`;
}

/**
 * The bar of claims: one whole bar that splits into five cover slices, with a name legend
 * below. `split()` opens the slices; `amounts()` adds each cover's share and money;
 * `focus(i)` dims every slice but one (call with -1 to restore).
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, w: number, h: number, split?: boolean, legend?: boolean, size?: number}} o
 * @returns {Object} Handles: whole, slices, labels, legend, amountsText, split, amounts, focus.
 */
export function ep07Stack(ctx, parent, o) {
  const group = ctx.el("g", {}, parent);
  const size = o.size || 22;
  const whole = ctx.el("rect", { x: o.x, y: o.y, width: o.w, height: o.h, rx: 10, style: "fill: var(--tone-claims)" }, group);
  const slices = ep07Covers.map((c) => ctx.el("rect", { y: o.y, height: o.h, rx: 6, style: `fill: var(--tone-${c.tone}); opacity: 0` }, group));
  const labels = ep07Covers.map((c) => {
    const t = sceneText(ctx, group, c.share_pct >= 25 ? `${c.share_pct}%` : "", o.x, o.y + o.h / 2 + 10, { anchor: "middle", size: 30 });
    t.style.fill = "#14232B";
    t.style.opacity = "0";
    return t;
  });
  const legend = [];
  const amountsText = [];
  if (o.legend !== false) {
    ep07Covers.forEach((c, i) => {
      const lx = o.x + i * (o.w / 5);
      const g = ctx.el("g", { style: "opacity: 0" }, group);
      ctx.el("rect", { x: lx, y: o.y + o.h + 24, width: 22, height: 22, rx: 5, style: `fill: var(--tone-${c.tone})` }, g);
      sceneText(ctx, g, c.short, lx + 32, o.y + o.h + 44, { size });
      const a = sceneText(ctx, g, `${c.share_pct}% · ${tbMoney(c.claims)}`, lx + 32, o.y + o.h + 76, { size: size - 2, tone: c.tone });
      a.style.opacity = "0";
      legend.push(g);
      amountsText.push(a);
    });
  }
  const layout = (gap) => {
    let left = o.x;
    const usable = o.w - gap * 4;
    ep07Covers.forEach((c, i) => {
      const width = (c.share_pct / 100) * usable;
      slices[i].setAttribute("x", left);
      slices[i].setAttribute("width", Math.max(2, width));
      labels[i].setAttribute("x", left + width / 2);
      left += width + gap;
    });
  };
  layout(0);
  const carrier = sceneText(ctx, group, "", -100, -100, { size: 1 });
  return {
    group, whole, slices, labels, legend, amountsText, layout,
    async split(ms = 1200) {
      for (const s of slices) s.style.opacity = "1";
      whole.style.opacity = "0";
      await ctx.countTo(carrier, 0, 1, ms, (t) => { layout(10 * t); return ""; });
      layout(10);
      for (const t of labels) t.style.opacity = "1";
      for (const g of legend) g.style.opacity = "1";
    },
    showSplit() {
      for (const s of slices) s.style.opacity = "1";
      whole.style.opacity = "0";
      layout(10);
      for (const t of labels) t.style.opacity = "1";
      for (const g of legend) g.style.opacity = "1";
    },
    amounts() { for (const a of amountsText) a.style.opacity = "1"; },
    focus(index) {
      slices.forEach((s, i) => { s.style.opacity = index < 0 || i === index ? "1" : "0.25"; });
      legend.forEach((g, i) => { g.style.opacity = index < 0 || i === index ? "1" : "0.3"; });
    },
  };
}

/**
 * A small trend line on a shared scale, with a dashed line at 100 (the start).
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, w: number, h: number, series: number[], tone: string}} o
 * @returns {{chart: Object, draw: function(number=): Promise<void>}}
 */
export function ep07Spark(ctx, parent, o) {
  const chart = tbLineChart(ctx, parent, { x: o.x, y: o.y, w: o.w, h: o.h, xMin: 0, xMax: 4, yMin: 96, yMax: 110,
    series: [{ points: o.series.map((v, i) => [i, v]), tone: o.tone, width: 6 }] });
  ctx.el("line", { x1: o.x, x2: o.x + o.w, y1: chart.py(100), y2: chart.py(100), style: "stroke: var(--tone-plan); stroke-width: 2; stroke-dasharray: 8 8; opacity: 0.6" }, parent);
  return { chart, draw: (ms = 1000) => chart.draw(0, ms) };
}

/**
 * A one-line formula from plain pieces (operators, numbers and words), each piece hidden
 * until `formulaBuild` reveals it.
 *
 * @returns {{drawing: Object, ids: string[]}}
 */
export function ep07Eq(ctx, parent, pieces, o) {
  const prefix = o.prefix || "q";
  const ids = [];
  const items = pieces.map((piece, i) => {
    const [text, tone] = Array.isArray(piece) ? piece : [piece, undefined];
    const id = `${prefix}${i}`;
    ids.push(id);
    if (["+", "−", "×", "÷", "="].includes(text)) return fOp(text, { id, tone });
    if (/^[−+\d.,%]+$/.test(text)) return fNum(text, { id, tone });
    return fText(text, { id, tone });
  });
  const drawing = formulaDraw(ctx, fRow(items), { x: o.x, y: o.y, size: o.size || 44, align: o.align || "left", parent });
  formulaHide(drawing, ids);
  return { drawing, ids };
}

/**
 * A plain table: header and rows of text in columns (first left, rest right-aligned).
 *
 * @param {{x: number, y: number, header: string[], rows: string[][], cols: number[], gap?: number, size?: number, tones?: string[]}} o
 * @returns {{group: Element, rows: Element[]}} The table with one group per row.
 */
export function ep07Table(ctx, parent, o) {
  const group = ctx.el("g", {}, parent);
  const gap = o.gap || 62;
  const size = o.size || 28;
  o.header.forEach((h, i) => sceneText(ctx, group, h, o.x + o.cols[i], o.y, { anchor: i ? "end" : "start", size: 20, cls: "scene-note" }));
  const rows = o.rows.map((row, r) => {
    const g = ctx.el("g", {}, group);
    row.forEach((cell, i) => sceneText(ctx, g, cell, o.x + o.cols[i], o.y + 50 + r * gap, { anchor: i ? "end" : "start", size, tone: i ? undefined : (o.tones || [])[r] }));
    return g;
  });
  return { group, rows };
}

/**
 * Thirty days of claims as thin bars with the storm day standing out. Bars start hidden.
 *
 * @param {{x: number, base: number, w: number, h: number}} o Left edge, baseline, width, height of the tallest bar.
 * @returns {{group: Element, bars: Element[], storm: Element, tail: Element[], label: Element}}
 */
export function ep07Days(ctx, parent, o) {
  const w = ep07F.weather;
  const group = ctx.el("g", {}, parent);
  ctx.el("line", { class: "tb-axis", x1: o.x - 10, y1: o.base, x2: o.x + o.w + 10, y2: o.base }, group);
  const slot = o.w / w.days.length;
  const bars = w.days.map((n, i) => {
    const hgt = (n / w.peak) * o.h;
    const r = ctx.el("rect", { x: o.x + i * slot + slot * 0.12, y: o.base - hgt, width: slot * 0.76, height: hgt, rx: 3, style: "fill: var(--tone-claims); opacity: 0" }, group);
    return r;
  });
  const stormIndex = w.storm_day - 1;
  const label = sceneText(ctx, group, `${w.peak}`, o.x + stormIndex * slot + slot / 2, o.base - o.h - 14, { anchor: "middle", size: 28 });
  label.style.opacity = "0";
  for (const d of [1, 5, 10, 15, 20, 25, 30]) sceneText(ctx, group, `${d}`, o.x + (d - 1) * slot + slot / 2, o.base + 30, { anchor: "middle", size: 20, cls: "scene-note" });
  sceneText(ctx, group, "day of the month", o.x + o.w / 2, o.base + 62, { anchor: "middle", size: 20, cls: "scene-note" });
  return { group, bars, storm: bars[stormIndex], tail: [bars[stormIndex + 1], bars[stormIndex + 2]], label, slot };
}
