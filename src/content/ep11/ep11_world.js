/**
 * ep11_world.js — pictures Episode 11 (The Lever Room) shares across its scenes: the panel
 * backdrop, a gauge with a needle, a lever slot, and a line of arithmetic that builds term by
 * term. Colours: course-wide tones for money and segments; the world's amber is "the lever you
 * pull", teal "the control group", plum "the treated group".
 */

import { sceneText } from "../shared/scene_draw.js";
import { fRow, fNum, fOp, fText } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaHide, formulaBuild } from "../../interfaces/formula/formula_draw.js";

/**
 * Stop a node's finished animations (they hold their end state) so a style set now shows.
 *
 * @param {Element} node The node.
 * @returns {void}
 */
export function ep11Still(node) {
  if (typeof node.getAnimations === "function") for (const a of node.getAnimations()) a.cancel();
}

/**
 * A faint panel backdrop: a frame and a row of rivets along the top.
 *
 * @param {Object} ctx The scene context.
 * @returns {Element} Its group.
 */
export function ep11Backdrop(ctx) {
  const group = ctx.el("g", { class: "ep11-backdrop", style: "opacity: 0.3" });
  ctx.el("rect", { x: 24, y: 24, width: 1552, height: 640, rx: 28, style: "fill: none; stroke: var(--colour-teal); stroke-width: 2" }, group);
  for (let i = 0; i < 12; i += 1) {
    ctx.el("circle", { cx: 70 + i * 132, cy: 46, r: 5, style: "fill: var(--colour-paper)" }, group);
  }
  return group;
}

/**
 * A half-circle gauge with a needle and a value under it.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{cx: number, cy: number, r?: number, label: string, min: number, max: number, tone: string, mark?: number}} o
 *   `mark` draws a small reference tick (today's value).
 * @returns {{group: Element, set: function(number, string): void, move: function(Object, number, string, number=): Promise<void>}}
 */
export function ep11Gauge(ctx, parent, o) {
  const r = o.r || 110;
  const group = ctx.el("g", { transform: `translate(${o.cx} ${o.cy})` }, parent);
  ctx.el("path", { d: `M ${-r} 0 A ${r} ${r} 0 0 1 ${r} 0`, style: "fill: none; stroke: rgba(251,241,220,0.25); stroke-width: 18; stroke-linecap: round" }, group);
  ctx.el("path", { d: `M ${-r} 0 A ${r} ${r} 0 0 1 ${r} 0`, style: `fill: none; stroke: var(--tone-${o.tone}); stroke-width: 4; opacity: 0.8` }, group);
  sceneText(ctx, group, o.label, 0, -r - 26, { anchor: "middle", size: 26, tone: o.tone });
  const needle = ctx.el("g", { style: "transform: rotate(-90deg)" }, group);
  ctx.el("line", { x1: 0, y1: 0, x2: 0, y2: -r + 14, style: "stroke: var(--colour-amber); stroke-width: 7; stroke-linecap: round" }, needle);
  ctx.el("circle", { cx: 0, cy: 0, r: 12, style: "fill: var(--colour-amber)" }, group);
  const value = sceneText(ctx, group, "", 0, 52, { anchor: "middle", size: 32 });
  const angle = (v) => -90 + 180 * Math.max(0, Math.min(1, (v - o.min) / (o.max - o.min)));
  if (o.mark !== undefined) {
    const a = ((angle(o.mark) - 90) * Math.PI) / 180;
    ctx.el("line", { x1: Math.cos(a) * (r - 16), y1: Math.sin(a) * (r - 16), x2: Math.cos(a) * (r + 16), y2: Math.sin(a) * (r + 16),
      style: "stroke: var(--tone-plan); stroke-width: 4" }, group);
  }
  let now = o.min;
  const set = (v, text) => {
    now = v;
    ep11Still(needle);
    needle.style.transform = `rotate(${angle(v)}deg)`;
    value.textContent = text;
  };
  const move = async (c, v, text, ms = 900) => {
    await c.animate(needle, [{ transform: `rotate(${angle(now)}deg)` }, { transform: `rotate(${angle(v)}deg)` }], { duration: ms, easing: "ease-in-out" });
    set(v, text);
  };
  return { group, set, move };
}

/**
 * A vertical lever: a slot, a knob and a name under it.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {number} x Centre x.
 * @param {number} y Top of the slot.
 * @param {string[]} lines The name, one or two lines.
 * @param {number} [h] Slot height.
 * @returns {{group: Element, knob: Element, pull: function(Object, number=): Promise<void>}}
 */
export function ep11Lever(ctx, parent, x, y, lines, h = 150) {
  const group = ctx.el("g", {}, parent);
  ctx.el("rect", { x: x - 11, y, width: 22, height: h, rx: 11, style: "fill: rgba(255,255,255,0.12)" }, group);
  const knob = ctx.el("circle", { cx: x, cy: y + h - 24, r: 24, style: "fill: var(--colour-amber)" }, group);
  lines.forEach((line, k) => sceneText(ctx, group, line, x, y + h + 40 + k * 28, { anchor: "middle", size: 22 }));
  const pull = async (c, rise = h - 48) => {
    await c.animate(knob, [{ transform: "translateY(0px)" }, { transform: `translateY(${-rise}px)` }], { duration: 500, easing: "ease-out" });
    knob.style.transform = `translateY(${-rise}px)`;
  };
  return { group, knob, pull };
}

/**
 * A rounded tag centred at (x, y) with text in the figure font.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {string} text The text.
 * @param {number} x Centre x.
 * @param {number} y Centre y.
 * @param {{size?: number, tone?: string}} [o] Options.
 * @returns {Element} Its group.
 */
export function ep11Tag(ctx, parent, text, x, y, o = {}) {
  const size = o.size || 26;
  const w = text.length * size * 0.56 + size * 1.6;
  const h = size * 1.7;
  const g = ctx.el("g", {}, parent);
  ctx.el("rect", { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: h / 2, style: `fill: rgba(255,255,255,0.06); stroke: var(--tone-${o.tone || "plan"}); stroke-width: 3` }, g);
  sceneText(ctx, g, text, x, y + size * 0.36, { anchor: "middle", size, tone: o.tone || "plan" });
  return g;
}

/**
 * A line of arithmetic: pieces of text and operators, each a part that can build in turn.
 * Pieces are strings; "×", "÷", "+", "−" and "=" become operators.
 *
 * @param {Object} ctx The scene context.
 * @param {string} key A prefix for the part ids.
 * @param {string[]} pieces The pieces, left to right.
 * @param {{x: number, y: number, size?: number, tone?: string, parent?: Element}} at Where.
 * @returns {{drawing: Object, ids: string[], build: function(Object): Promise<void>}}
 */
export function ep11Sum(ctx, key, pieces, at) {
  const ops = ["×", "÷", "+", "−", "="];
  const ids = pieces.map((_, i) => `${key}${i}`);
  const tone = (i) => (i === pieces.length - 1 ? at.tone || "profit" : undefined);
  const items = pieces.map((p, i) => (ops.includes(p) ? fOp(p, { id: ids[i] })
    : /^[−\d.,%() ]+$/.test(p) ? fNum(p, { id: ids[i], tone: tone(i) }) : fText(p, { id: ids[i], tone: tone(i) })));
  const drawing = formulaDraw(ctx, fRow(items), { x: at.x, y: at.y, size: at.size || 36, parent: at.parent });
  formulaHide(drawing, ids);
  return { drawing, ids, build: (c) => formulaBuild(c, drawing, ids, { each: 220 }) };
}
