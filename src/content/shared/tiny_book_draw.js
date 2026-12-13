/**
 * tiny_book_draw.js — drawing helpers for the Tiny Book that every episode shares: number
 * formats, the segment palette, KPI tiles, vertical bars, a stacked bar and a line chart.
 * Colours are course-wide tones (styles/tiny_book.css): a segment, premium, claims, expense
 * or profit has the same colour in every episode. Everything draws through `ctx`, so a page
 * can be rebuilt by `setup` + fast replay (step mode going back).
 */

import { formatFixed, formatThousands } from "../../domain/format.js";
import { bibleFigures } from "../bible/figures.js";
import { sceneText } from "./scene_draw.js";

/** A money amount with thousands commas: 5150000 → "5,150,000". */
export function tbMoney(value) {
  return formatThousands(value);
}

/** A percentage already in percent units: 60.5 → "60.5%". */
export function tbPct(value, places = 1) {
  return `${formatFixed(value, places)}%`;
}

/** A plain number with fixed decimals and thousands commas. */
export function tbNum(value, places = 0) {
  return formatFixed(value, places);
}

/** The four segments in course order, each with its key, name, tone and figures. */
export function tbSegments() {
  const book = bibleFigures.tiny_book;
  return book.segment_order.map((key) => ({ key, tone: key, ...book.segments[key] }));
}

/**
 * A KPI tile: a rounded panel with a small label and a large value.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, w?: number, h?: number, label: string, value: string, tone?: string, size?: number}} o
 * @returns {{group: Element, value: Element, label: Element}} The tile.
 */
export function tbTile(ctx, parent, o) {
  const w = o.w || 300;
  const h = o.h || 150;
  const size = o.size || 54;
  const group = ctx.el("g", { class: "tb-tile", transform: `translate(${o.x} ${o.y})` }, parent);
  ctx.el("rect", { class: "tb-panel", x: 0, y: 0, width: w, height: h, rx: 18,
    style: o.tone ? `stroke: var(--tone-${o.tone}); stroke-width: 3` : undefined }, group);
  const label = sceneText(ctx, group, o.label, w / 2, 42, { cls: "tb-tile-label", anchor: "middle", size: 24 });
  const value = sceneText(ctx, group, o.value, w / 2, 42 + size + 18, { cls: "tb-tile-value", anchor: "middle", size, tone: o.tone });
  return { group, value, label };
}

/**
 * Vertical bars on a baseline, with a label under each bar and its value above. Bars start
 * empty (height 0); call `grow()` to raise them, or `set(values)` to move them.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, w: number, h: number, max: number,
 *   bars: Array<{label: string, value: number, tone?: string, text?: string}>, gap?: number}} o
 *   (x, y) is the top-left of the plot; the baseline is at y + h.
 * @returns {{group: Element, grow: function(number=): Promise<void>, nodes: Object[]}} The chart.
 */
export function tbBars(ctx, parent, o) {
  const group = ctx.el("g", { class: "tb-bars" }, parent);
  const n = o.bars.length;
  const slot = o.w / n;
  const width = slot * (1 - (o.gap ?? 0.35));
  const base = o.y + o.h;
  ctx.el("line", { class: "tb-axis", x1: o.x, y1: base, x2: o.x + o.w, y2: base }, group);
  const nodes = o.bars.map((bar, i) => {
    const cx = o.x + slot * i + slot / 2;
    const rect = ctx.el("rect", { x: cx - width / 2, y: base, width, height: 0, rx: 8,
      style: `fill: var(--tone-${bar.tone || "premium"})` }, group);
    sceneText(ctx, group, bar.label, cx, base + 36, { anchor: "middle", size: 24 });
    const value = sceneText(ctx, group, "", cx, base - 14, { anchor: "middle", size: 26 });
    return { bar, rect, value, cx };
  });
  return {
    group, nodes,
    async grow(ms = 900) {
      await Promise.all(nodes.map(async (node) => {
        const height = Math.max(2, (node.bar.value / o.max) * o.h);
        await ctx.animate(node.rect, [{ height: "0px", y: `${base}px` }, { height: `${height}px`, y: `${base - height}px` }],
          { duration: ms, easing: "ease-out" });
        node.rect.setAttribute("height", height);
        node.rect.setAttribute("y", base - height);
        node.value.setAttribute("y", base - height - 14);
        node.value.textContent = node.bar.text ?? tbNum(node.bar.value);
      }));
    },
  };
}

/**
 * A horizontal stacked bar: parts laid end to end in proportion to their values, each with
 * its label and text beneath. Parts start hidden; `show()` reveals them left to right.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, w: number, h?: number, total?: number,
 *   parts: Array<{label: string, value: number, tone: string, text?: string}>}} o
 * @returns {{group: Element, show: function(number=): Promise<void>, parts: Element[]}} The bar.
 */
export function tbStack(ctx, parent, o) {
  const h = o.h || 70;
  const total = o.total || o.parts.reduce((sum, part) => sum + part.value, 0);
  const group = ctx.el("g", { class: "tb-stack" }, parent);
  let left = o.x;
  const parts = o.parts.map((part) => {
    const width = (part.value / total) * o.w;
    const g = ctx.el("g", { style: "opacity: 0" }, group);
    ctx.el("rect", { x: left, y: o.y, width: Math.max(2, width - 4), height: h, rx: 10,
      style: `fill: var(--tone-${part.tone})` }, g);
    const mid = left + width / 2;
    sceneText(ctx, g, part.label, mid, o.y + h + 34, { anchor: "middle", size: 22 });
    sceneText(ctx, g, part.text ?? tbMoney(part.value), mid, o.y + h + 62, { anchor: "middle", size: 22, tone: part.tone });
    left += width;
    return g;
  });
  return {
    group, parts,
    async show(ms = 450) {
      for (const g of parts) {
        await ctx.animate(g, [{ opacity: 0 }, { opacity: 1 }], { duration: ms });
        g.style.opacity = "1";
      }
    },
  };
}

/**
 * A line chart: axes, optional horizontal band (e.g. control limits), and series drawn as
 * polylines. Lines start hidden; `draw(i)` traces series i from left to right.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, w: number, h: number, xMin: number, xMax: number, yMin: number, yMax: number,
 *   series: Array<{points: Array<[number, number]>, tone: string, width?: number, dash?: string}>,
 *   band?: {from: number, to: number}, xLabels?: Array<[number, string]>, yLabels?: Array<[number, string]>}} o
 * @returns {{group: Element, px: function(number): number, py: function(number): number,
 *   lines: Element[], draw: function(number, number=): Promise<void>}} The chart.
 */
export function tbLineChart(ctx, parent, o) {
  const group = ctx.el("g", { class: "tb-line-chart" }, parent);
  const px = (v) => o.x + ((v - o.xMin) / (o.xMax - o.xMin)) * o.w;
  const py = (v) => o.y + o.h - ((v - o.yMin) / (o.yMax - o.yMin)) * o.h;
  if (o.band) {
    ctx.el("rect", { x: o.x, y: py(o.band.to), width: o.w, height: py(o.band.from) - py(o.band.to),
      style: "fill: var(--tone-noise)" }, group);
  }
  ctx.el("polyline", { class: "tb-axis", points: `${o.x},${o.y} ${o.x},${o.y + o.h} ${o.x + o.w},${o.y + o.h}` }, group);
  for (const [v, text] of o.xLabels || []) sceneText(ctx, group, text, px(v), o.y + o.h + 34, { anchor: "middle", size: 22 });
  for (const [v, text] of o.yLabels || []) {
    ctx.el("line", { class: "tb-grid", x1: o.x, y1: py(v), x2: o.x + o.w, y2: py(v) }, group);
    sceneText(ctx, group, text, o.x - 14, py(v) + 8, { anchor: "end", size: 22 });
  }
  const lines = o.series.map((s) => ctx.el("polyline", {
    points: s.points.map(([a, b]) => `${px(a)},${py(b)}`).join(" "), fill: "none",
    style: `stroke: var(--tone-${s.tone}); stroke-width: ${s.width || 5}; stroke-linejoin: round; stroke-linecap: round; opacity: 0${s.dash ? `; stroke-dasharray: ${s.dash}` : ""}`,
  }, group));
  return {
    group, px, py, lines,
    async draw(i, ms = 1200) {
      const line = lines[i];
      await ctx.animate(line, [{ opacity: 0, clipPath: "inset(0 100% 0 0)" }, { opacity: 1, clipPath: "inset(0 0 0 0)" }],
        { duration: ms, easing: "ease-in-out" });
      line.style.opacity = "1";
    },
  };
}

/**
 * An arrow from (x1, y1) to (x2, y2) with a small head.
 *
 * @returns {Element} Its group.
 */
export function tbArrow(ctx, parent, x1, y1, x2, y2, tone = "plan") {
  const group = ctx.el("g", { class: "tb-arrow" }, parent);
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = 16;
  const style = `stroke: var(--tone-${tone}); stroke-width: 4; fill: none; stroke-linecap: round`;
  ctx.el("line", { x1, y1, x2, y2, style }, group);
  const a1 = angle + Math.PI * 0.82;
  const a2 = angle - Math.PI * 0.82;
  ctx.el("polyline", { points: `${x2 + head * Math.cos(a1)},${y2 + head * Math.sin(a1)} ${x2},${y2} ${x2 + head * Math.cos(a2)},${y2 + head * Math.sin(a2)}`, style }, group);
  return group;
}
