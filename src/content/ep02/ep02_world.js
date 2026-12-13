/**
 * ep02_world.js — pictures Episode 2 (The Ledger) shares across its scenes: faint ledger
 * lines behind the picture, a money bar on a fixed scale, and a formula that builds term by
 * term with real numbers. Colours: course-wide money tones (premium, claims, expense, profit);
 * the world's amber marks "earned", plum marks prior-year development.
 */

import { sceneText } from "../shared/scene_draw.js";
import { fNum, fOp, fRow, fText } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaHide } from "../../interfaces/formula/formula_draw.js";

/**
 * Faint ledger lines across the stage, above the caption zone.
 *
 * @param {Object} ctx The scene context.
 * @returns {Element} Its group.
 */
export function ep02Ledger(ctx) {
  const group = ctx.el("g", { class: "ep02-ledger", style: "opacity: 0.12" });
  for (let y = 70; y <= 650; y += 58) {
    ctx.el("line", { x1: 40, y1: y, x2: 1560, y2: y, style: "stroke: var(--colour-teal); stroke-width: 1" }, group);
  }
  ctx.el("line", { x1: 80, y1: 40, x2: 80, y2: 660, style: "stroke: var(--colour-ember); stroke-width: 2" }, group);
  return group;
}

/**
 * A money bar: a rectangle whose width is the amount on a fixed scale, with a label inside or
 * beside it. Starts hidden (opacity 0).
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, amount: number, scale: number, h?: number, tone: string,
 *   label?: string, dark?: boolean, outline?: boolean}} o
 * @returns {{group: Element, rect: Element, width: number}} The bar.
 */
export function ep02MoneyBar(ctx, parent, o) {
  const h = o.h || 70;
  const width = Math.max(4, o.amount * o.scale);
  const group = ctx.el("g", { style: "opacity: 0" }, parent);
  const style = o.outline
    ? `fill: none; stroke: var(--tone-${o.tone}); stroke-width: 3; stroke-dasharray: 10 7`
    : `fill: var(--tone-${o.tone})`;
  const rect = ctx.el("rect", { x: o.x, y: o.y, width: Math.max(2, width - 4), height: h, rx: 10, style }, group);
  if (o.label) {
    const text = sceneText(ctx, group, o.label, o.x + width / 2, o.y + h / 2 + 9, { anchor: "middle", size: 26, tone: o.outline ? o.tone : undefined });
    if (!o.outline) text.style.fill = "#10241C";
  }
  return { group, rect, width };
}

/**
 * Draw a formula written as a list of terms; each term is a part (`t0`, `t1`, ...) that can
 * build on screen. A term is `[text, tone?]`; "+", "−", "=", "÷", "×" become operators,
 * anything starting with a digit a number, the rest words.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {Array<[string, string?]>} terms The terms, left to right.
 * @param {{x: number, y: number, size?: number, align?: string, hidden?: boolean}} o Placement.
 * @returns {{drawing: Object, ids: string[]}} The drawing and its part ids in order.
 */
export function ep02Formula(ctx, parent, terms, o) {
  const ids = terms.map((_, i) => `t${i}`);
  const items = terms.map(([text, tone], i) => {
    const opts = { id: ids[i], tone };
    if (["+", "−", "=", "÷", "×"].includes(text)) return fOp(text, opts);
    return /^[0-9−-]/.test(text) ? fNum(text, opts) : fText(text, opts);
  });
  const drawing = formulaDraw(ctx, fRow(items), { x: o.x, y: o.y, size: o.size || 44, align: o.align || "centre", parent });
  if (o.hidden !== false) formulaHide(drawing, ids);
  return { drawing, ids };
}
