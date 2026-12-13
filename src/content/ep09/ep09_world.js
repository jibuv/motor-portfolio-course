/**
 * ep09_world.js — pictures Episode 9 (The Gate) shares across its scenes: the gate itself (two
 * posts and an arm that opens and closes), risk tokens that travel to it and are accepted,
 * loaded or turned away, and a one-line formula that builds term by term. Colours: teal = the
 * gate and accepted risks; amber = a loading; ember = a decline or a red flag; money and
 * segments keep their course tones.
 */

import { sceneText } from "../shared/scene_draw.js";
import { fNum, fOp, fRow, fText } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaHide } from "../../interfaces/formula/formula_draw.js";

/**
 * The gate: two posts and an arm hinged at the top of the left post. The arm hangs down across
 * the lane when closed and swings up when open.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, top: number, bottom: number}} o Posts at x, from top to bottom.
 * @returns {{group: Element, set: function(Object, string, boolean=): Promise<void>}}
 */
export function ep09Gate(ctx, parent, o) {
  const group = ctx.el("g", { class: "ep09-gate" }, parent);
  const post = "fill: var(--colour-paper); opacity: 0.85";
  ctx.el("rect", { x: o.x - 46, y: o.top - 20, width: 16, height: o.bottom - o.top + 40, rx: 6, style: post }, group);
  ctx.el("rect", { x: o.x + 30, y: o.top - 20, width: 16, height: o.bottom - o.top + 40, rx: 6, style: post }, group);
  const arm = ctx.el("rect", { x: o.x - 8, y: o.top, width: 16, height: o.bottom - o.top, rx: 8,
    style: `fill: var(--colour-teal); transform-origin: ${o.x}px ${o.top}px; transform: rotate(-90deg)` }, group);
  let state = "open";
  return {
    group, arm,
    /** Open (arm up) or close (arm down) the gate; `tone` recolours the arm. */
    async set(c, next, tone = next === "closed" ? "var(--colour-ember)" : "var(--colour-teal)") {
      const from = state === "open" ? -90 : 0;
      const to = next === "open" ? -90 : 0;
      arm.style.fill = tone;
      arm.style.transform = `rotate(${to}deg)`;
      state = next;
      if (from !== to) await c.animate(arm, [{ transform: `rotate(${from}deg)` }, { transform: `rotate(${to}deg)` }], { duration: 450, easing: "ease-in-out" });
    },
  };
}

/**
 * A risk token: a circle, positioned by a CSS translate so it can travel.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, r?: number, tone?: string}} o Start position and tone.
 * @returns {{g: Element, ring: Element, at: number[], move: function(Object, number, number, number=): Promise<void>}}
 */
export function ep09Risk(ctx, parent, o) {
  const r = o.r || 18;
  const g = ctx.el("g", { class: "ep09-risk" }, parent);
  ctx.el("circle", { cx: 0, cy: 0, r, style: `fill: var(--tone-${o.tone || "plan"})` }, g);
  const ring = ctx.el("circle", { cx: 0, cy: 0, r: r + 7, style: "fill: none; stroke: var(--colour-amber); stroke-width: 5; opacity: 0" }, g);
  const token = { g, ring, at: [o.x, o.y] };
  g.style.transform = `translate(${o.x}px, ${o.y}px)`;
  token.move = async (c, x, y, ms = 600) => {
    const [fx, fy] = token.at;
    token.at = [x, y];
    g.style.transform = `translate(${x}px, ${y}px)`;
    await c.animate(g, [{ transform: `translate(${fx}px, ${fy}px)` }, { transform: `translate(${x}px, ${y}px)` }], { duration: ms, easing: "ease-in-out" });
  };
  return token;
}

/**
 * A one-line formula from plain pieces: operators become fOp, numbers fNum, words fText.
 * Every piece gets an id (`<prefix>0`, ...) and starts hidden, ready to build.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {Array<string|[string, string]>} pieces Text, or [text, tone].
 * @param {{x: number, y: number, size?: number, align?: string, prefix?: string}} o Placement.
 * @returns {{drawing: Object, ids: string[]}} The drawing and its ids in reading order.
 */
export function ep09Eq(ctx, parent, pieces, o) {
  const prefix = o.prefix || "g";
  const ids = [];
  const items = pieces.map((piece, i) => {
    const [text, tone] = Array.isArray(piece) ? piece : [piece, undefined];
    const id = `${prefix}${i}`;
    ids.push(id);
    if (["+", "−", "×", "÷", "="].includes(text)) return fOp(text, { id, tone });
    if (/^[−\d.,%]+$/.test(text)) return fNum(text, { id, tone });
    return fText(text, { id, tone });
  });
  const drawing = formulaDraw(ctx, fRow(items), { x: o.x, y: o.y, size: o.size || 40, align: o.align || "left", parent });
  formulaHide(drawing, ids);
  return { drawing, ids };
}

/**
 * A titled card (rounded panel) with a heading and lines of text, hidden.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, w: number, h: number, title: string, lines: string[], tone?: string, size?: number}} o
 * @returns {Element} Its group (opacity 0).
 */
export function ep09Card(ctx, parent, o) {
  const g = ctx.el("g", { style: "opacity: 0" }, parent);
  ctx.el("rect", { x: o.x, y: o.y, width: o.w, height: o.h, rx: 16, class: "tb-panel" }, g);
  const head = sceneText(ctx, g, o.title, o.x + 24, o.y + 44, { size: 30 });
  head.style.fill = o.tone || "var(--colour-teal)";
  o.lines.forEach((line, i) => sceneText(ctx, g, line, o.x + 24, o.y + 90 + i * 36, { size: o.size || 24 }));
  return g;
}
