/**
 * ep12_world.js — pictures Episode 12 (The Planning Table) shares across its scenes: the table
 * backdrop, a rounded tag, a line of arithmetic that builds term by term, and the waterfall
 * chart. Colours: the pale plan tone is "the plan", amber is "actual", teal (dashed) is "the
 * forecast"; variance bars use the course's profit (lime, favourable) and claims (red, adverse).
 */

import { sceneText } from "../shared/scene_draw.js";
import { tbMoney } from "../shared/tiny_book_draw.js";
import { fRow, fNum, fOp, fText } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaHide, formulaBuild } from "../../interfaces/formula/formula_draw.js";

/**
 * A faint table-top backdrop: a frame and a ruled grid.
 *
 * @param {Object} ctx The scene context.
 * @returns {Element} Its group.
 */
export function ep12Backdrop(ctx) {
  const group = ctx.el("g", { class: "ep12-backdrop", style: "opacity: 0.22" });
  ctx.el("rect", { x: 24, y: 24, width: 1552, height: 640, rx: 22, style: "fill: none; stroke: var(--colour-teal); stroke-width: 2" }, group);
  for (let i = 1; i < 8; i += 1) {
    ctx.el("line", { x1: 24, y1: 24 + i * 80, x2: 1576, y2: 24 + i * 80, style: "stroke: var(--colour-teal); stroke-width: 1; opacity: 0.5" }, group);
  }
  return group;
}

/**
 * A rounded tag centred at (x, y).
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {string} text The text.
 * @param {number} x Centre x.
 * @param {number} y Centre y.
 * @param {{size?: number, tone?: string}} [o] Options.
 * @returns {Element} Its group.
 */
export function ep12Tag(ctx, parent, text, x, y, o = {}) {
  const size = o.size || 26;
  const w = text.length * size * 0.56 + size * 1.6;
  const h = size * 1.7;
  const g = ctx.el("g", {}, parent);
  ctx.el("rect", { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: h / 2, style: `fill: rgba(255,255,255,0.06); stroke: var(--tone-${o.tone || "plan"}); stroke-width: 3` }, g);
  sceneText(ctx, g, text, x, y + size * 0.36, { anchor: "middle", size, tone: o.tone || "plan" });
  return g;
}

/**
 * A line of arithmetic whose pieces build in turn; "×", "÷", "+", "−" and "=" are operators and
 * the last piece takes the tone. A label (optional) sits to the left of the line.
 *
 * @param {Object} ctx The scene context.
 * @param {string} key Part-id prefix.
 * @param {string[]} pieces Left to right.
 * @param {{x: number, y: number, size?: number, tone?: string, label?: string}} at Where.
 * @returns {{drawing: Object, build: function(Object): Promise<void>}}
 */
export function ep12Sum(ctx, key, pieces, at) {
  const ops = ["×", "÷", "+", "−", "="];
  const ids = pieces.map((_, i) => `${key}${i}`);
  const items = pieces.map((p, i) => {
    const tone = i === pieces.length - 1 ? at.tone || "profit" : undefined;
    if (ops.includes(p)) return fOp(p, { id: ids[i] });
    return /^[−\d.,%() ]+$/.test(p) ? fNum(p, { id: ids[i], tone }) : fText(p, { id: ids[i], tone });
  });
  const drawing = formulaDraw(ctx, fRow(items), { x: at.x, y: at.y, size: at.size || 34 });
  formulaHide(drawing, ids);
  let label = null;
  if (at.label) {
    label = sceneText(ctx, drawing.group, at.label, -24, -4, { anchor: "end", size: 22, cls: "scene-note" });
    label.style.opacity = "0";
  }
  return {
    drawing,
    build: async (c) => {
      if (label) { await c.animate(label, [{ opacity: 0 }, { opacity: 1 }], { duration: 200 }); label.style.opacity = "1"; }
      await formulaBuild(c, drawing, ids, { each: 200 });
    },
  };
}

/**
 * A waterfall chart: totals stand on the baseline, steps float from the running total. Bars
 * start hidden; `show(i)` drops bar i into place.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, base: number, slot: number, unit: number, bars: Array<{label: string, value: number, kind: string}>}} o
 *   `base` is the baseline's y; `unit` is pixels per currency unit.
 * @returns {{nodes: Object[], show: function(Object, number): Promise<void>}}
 */
export function ep12Waterfall(ctx, parent, o) {
  const group = ctx.el("g", {}, parent);
  ctx.el("line", { x1: o.x - 20, y1: o.base, x2: o.x + o.slot * o.bars.length, y2: o.base, class: "tb-axis" }, group);
  let running = 0;
  const nodes = o.bars.map((bar, i) => {
    const from = bar.kind === "total" ? 0 : running;
    const to = bar.kind === "total" ? bar.value : running + bar.value;
    running = to;
    const top = o.base - Math.max(from, to) * o.unit;
    const h = Math.max(3, Math.abs(to - from) * o.unit);
    const x = o.x + i * o.slot + o.slot * 0.15;
    const w = o.slot * 0.7;
    const tone = bar.kind === "total" ? (i === 0 ? "plan" : "premium") : bar.value < 0 ? "claims" : "profit";
    const g = ctx.el("g", { style: "opacity: 0" }, group);
    const rect = ctx.el("rect", { x, y: top, width: w, height: h, rx: 6, style: `fill: var(--tone-${tone})` }, g);
    if (i < o.bars.length - 1) {
      ctx.el("line", { x1: x + w, y1: o.base - to * o.unit, x2: x + o.slot, y2: o.base - to * o.unit, style: "stroke: var(--tone-plan); stroke-width: 2; stroke-dasharray: 6 5; opacity: 0.7" }, g);
    }
    const sign = bar.kind === "step" && bar.value > 0 ? "+" : "";
    sceneText(ctx, g, `${sign}${tbMoney(bar.value)}`, x + w / 2, top - 12, { anchor: "middle", size: 24, tone });
    sceneText(ctx, g, bar.label, x + w / 2, o.base + 32, { anchor: "middle", size: 24 });
    return { g, rect, x, w, top, h };
  });
  return {
    nodes,
    show: async (c, i) => {
      const n = nodes[i];
      await c.animate(n.g, [{ opacity: 0, transform: "translateY(-40px)" }, { opacity: 1, transform: "translateY(0px)" }], { duration: 500, easing: "ease-out" });
      n.g.style.opacity = "1";
    },
  };
}
