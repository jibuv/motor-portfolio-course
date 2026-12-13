/**
 * ep13_world.js — pictures Episode 13 (The Customer Lounge) shares across its scenes: the lounge
 * backdrop, a rounded tag, a line of arithmetic that builds term by term, a renewal door and a
 * grid of customer dots. Colours: blue (premium) dots are customers, ember outlines are those who
 * left, lime (profit) is margin and customer value, plum is the cost of winning a customer, amber
 * marks doors and the learner's focus.
 */

import { sceneText } from "../shared/scene_draw.js";
import { fRow, fNum, fOp, fText } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaHide, formulaBuild } from "../../interfaces/formula/formula_draw.js";

/** Plum fill for the cost of winning a customer. */
export const ep13Plum = "fill: var(--colour-plum)";

/**
 * A faint lounge backdrop: a row of ceiling lamps and a floor line.
 *
 * @param {Object} ctx The scene context.
 * @returns {Element} Its group.
 */
export function ep13Backdrop(ctx) {
  const group = ctx.el("g", { class: "ep13-backdrop", style: "opacity: 0.25" });
  ctx.el("rect", { x: 0, y: 672, width: 1600, height: 3, style: "fill: var(--colour-amber); opacity: 0.5" }, group);
  for (let i = 0; i < 8; i += 1) {
    ctx.el("circle", { cx: 100 + i * 200, cy: 22, r: 9, style: "fill: var(--colour-amber)" }, group);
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
export function ep13Tag(ctx, parent, text, x, y, o = {}) {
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
 * the last piece takes the tone.
 *
 * @param {Object} ctx The scene context.
 * @param {string} key Part-id prefix.
 * @param {string[]} pieces Left to right.
 * @param {{x: number, y: number, size?: number, tone?: string}} at Where.
 * @returns {{drawing: Object, build: function(Object): Promise<void>}}
 */
export function ep13Sum(ctx, key, pieces, at) {
  const ops = ["×", "÷", "+", "−", "="];
  const ids = pieces.map((_, i) => `${key}${i}`);
  const items = pieces.map((p, i) => {
    const tone = i === pieces.length - 1 ? at.tone || "profit" : undefined;
    if (ops.includes(p)) return fOp(p, { id: ids[i] });
    return /^[−\d.,%() ]+$/.test(p) ? fNum(p, { id: ids[i], tone }) : fText(p, { id: ids[i], tone });
  });
  const drawing = formulaDraw(ctx, fRow(items), { x: at.x, y: at.y, size: at.size || 40 });
  formulaHide(drawing, ids);
  return { drawing, build: (c) => formulaBuild(c, drawing, ids, { each: 220 }) };
}

/**
 * A renewal door: an arched frame with a knob, top at y, centred on x.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {number} x Centre x.
 * @param {number} y Top y.
 * @returns {Element} Its group.
 */
export function ep13Door(ctx, parent, x, y) {
  const w = 110;
  const h = 150;
  const g = ctx.el("g", {}, parent);
  ctx.el("path", { d: `M ${x - w / 2} ${y + h} V ${y + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${y + w / 2} V ${y + h} Z`,
    style: "fill: rgba(255,195,78,0.10); stroke: var(--colour-amber); stroke-width: 4" }, g);
  ctx.el("circle", { cx: x + 28, cy: y + 88, r: 7, style: "fill: var(--colour-amber)" }, g);
  return g;
}

/**
 * A grid of dots, ten to a row, filled left to right and top to bottom.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {number} cx Centre x of the grid.
 * @param {number} y Top y of the first row.
 * @param {number} from First dot index (0-based).
 * @param {number} to One past the last dot index.
 * @param {boolean} ghost Draw outlines only (customers who left).
 * @returns {Element} Its group.
 */
export function ep13Dots(ctx, parent, cx, y, from, to, ghost) {
  const g = ctx.el("g", {}, parent);
  for (let i = from; i < to; i += 1) {
    const style = ghost ? "fill: none; stroke: var(--tone-claims); stroke-width: 2; stroke-dasharray: 3 3"
      : "fill: var(--tone-premium)";
    ctx.el("circle", { cx: cx - 72 + (i % 10) * 16, cy: y + Math.floor(i / 10) * 16 + 7, r: 6, style }, g);
  }
  return g;
}
