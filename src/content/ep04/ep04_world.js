/**
 * ep04_world.js — pictures Episode 4 (The Funnel) shares across its scenes: coloured text, a
 * vertical value bar, falling dots that fill a funnel, and a line of arithmetic that builds
 * piece by piece. Colours: course-wide tones for money and policies (premium blue is the funnel
 * and the policies kept); the world's amber is what is won (sales, your own row), ember is what
 * leaks away (declines, lapses, a lost rank), lime-gold is margin.
 */

import { sceneText } from "../shared/scene_draw.js";
import { fRow, fNum, fOp, fText } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaHide, formulaBuild } from "../../interfaces/formula/formula_draw.js";

/**
 * Text in one of the world's accent colours.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {string} text The text.
 * @param {number} x x.
 * @param {number} y Baseline.
 * @param {{size?: number, anchor?: string, colour?: string, cls?: string}} [o] `colour` is "amber", "ember", "teal", "plum" or "lime-gold".
 * @returns {Element} The node.
 */
export function ep04Say(ctx, parent, text, x, y, o = {}) {
  const node = sceneText(ctx, parent, text, x, y, { size: o.size, anchor: o.anchor, cls: o.cls });
  if (o.colour) node.style.fill = `var(--colour-${o.colour})`;
  return node;
}

/**
 * A vertical bar on a baseline: set it to a height at once, with a value above it.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, base: number, w: number, fill: string, label?: string}} o `fill` is any CSS colour.
 * @returns {{rect: Element, value: Element, set: function(number, string): void, grow: function(number, string, number=): Promise<void>}} The bar.
 */
export function ep04Bar(ctx, parent, o) {
  const rect = ctx.el("rect", { x: o.x, y: o.base, width: o.w, height: 0, rx: 8, style: `fill: ${o.fill}` }, parent);
  const value = sceneText(ctx, parent, "", o.x + o.w / 2, o.base - 14, { anchor: "middle", size: 30 });
  if (o.label) sceneText(ctx, parent, o.label, o.x + o.w / 2, o.base + 36, { anchor: "middle", size: 24 });
  const set = (height, text) => {
    rect.setAttribute("height", Math.max(0, height));
    rect.setAttribute("y", o.base - height);
    value.setAttribute("y", o.base - height - 14);
    value.textContent = text;
  };
  const grow = async (height, text, ms = 800) => {
    await ctx.animate(rect, [{ height: "0px", y: `${o.base}px` }, { height: `${height}px`, y: `${o.base - height}px` }], { duration: ms, easing: "ease-out" });
    set(height, text);
  };
  return { rect, value, set, grow };
}

/**
 * Dots that fall from a start line to an end line and are gone: a funnel filling.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{x1: number, x2: number, y0: number, y1: number, n?: number, fill?: string}} o
 * @returns {Promise<void>} Resolves when the last dot has landed.
 */
export async function ep04Drops(ctx, parent, o) {
  const n = o.n || 14;
  const dots = [];
  for (let i = 0; i < n; i += 1) {
    const x = o.x1 + ((o.x2 - o.x1) * (i + 0.5)) / n;
    dots.push(ctx.el("circle", { cx: x, cy: o.y0, r: 9, style: `fill: ${o.fill || "var(--colour-paper)"}; opacity: 0` }, parent));
  }
  await Promise.all(dots.map(async (dot, i) => {
    await ctx.wait(i * 45);
    await ctx.animate(dot, [{ opacity: 1, transform: "translateY(0px)" }, { opacity: 1, transform: `translateY(${(o.y1 - o.y0) * 0.8}px)`, offset: 0.8 }, { opacity: 0, transform: `translateY(${o.y1 - o.y0}px)` }],
      { duration: 700, easing: "ease-in" });
    dot.remove();
  }));
}

/**
 * A line of arithmetic whose pieces can build in turn. Pieces are strings; "×", "÷", "+", "−", "=" become operators, numbers become numbers, anything else text. The last piece is lime.
 *
 * @param {Object} ctx The scene context.
 * @param {string} key A prefix for the part ids.
 * @param {string[]} pieces The pieces, left to right.
 * @param {{x: number, y: number, size?: number, tone?: string}} at Centre x and baseline y.
 * @returns {{drawing: Object, ids: string[], build: function(Object): Promise<void>}} The line.
 */
export function ep04Sum(ctx, key, pieces, at) {
  const ops = ["×", "÷", "+", "−", "="];
  const ids = pieces.map((_, i) => `${key}${i}`);
  const tone = (i) => (i === pieces.length - 1 ? at.tone || "profit" : undefined);
  const items = pieces.map((p, i) => (ops.includes(p) ? fOp(p, { id: ids[i] })
    : /^[−\d.,%()^ ]+$/.test(p) ? fNum(p, { id: ids[i], tone: tone(i) }) : fText(p, { id: ids[i], tone: tone(i) })));
  const drawing = formulaDraw(ctx, fRow(items), { x: at.x, y: at.y, size: at.size || 40, align: "centre" });
  formulaHide(drawing, ids);
  return { drawing, ids, build: (c) => formulaBuild(c, drawing, ids, { each: 260 }) };
}
