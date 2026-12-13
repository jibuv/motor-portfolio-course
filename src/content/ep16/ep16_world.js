/**
 * ep16_world.js — pictures Episode 16 (The Horizon) shares across its scenes: a faint horizon
 * backdrop, a small car, the ticket badge, a one-line formula that builds term by term and a
 * chip. Colours: plum = structural change; amber = the ticket and you; teal = measured
 * evidence; ember = the symptom or fault; lime-gold = a fix or something sound. Money tones
 * and --tone-plan are course-wide.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbTile } from "../shared/tiny_book_draw.js";
import { fNum, fOp, fRow, fText } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaHide } from "../../interfaces/formula/formula_draw.js";

/** The world's colours by meaning, also set as --tone-change, --tone-ticket and so on. */
export const ep16Tone = { change: "var(--colour-plum)", ticket: "var(--colour-amber)", evidence: "var(--colour-teal)",
  fault: "var(--colour-ember)", fixed: "var(--colour-lime-gold)" };

/**
 * A faint horizon (a line and a low half-sun) and the world's tones on the scene root.
 *
 * @param {Object} ctx The scene context.
 * @returns {Element} Its group.
 */
export function ep16Backdrop(ctx) {
  for (const [name, colour] of Object.entries(ep16Tone)) ctx.root.style.setProperty(`--tone-${name}`, colour);
  const group = ctx.el("g", { class: "ep16-backdrop", style: "opacity: 0.22" });
  ctx.el("rect", { x: 0, y: 664, width: 1600, height: 3, style: "fill: var(--colour-paper)" }, group);
  ctx.el("path", { d: "M 1400 664 A 90 90 0 0 1 1580 664 Z", style: "fill: var(--colour-amber)" }, group);
  return group;
}

/**
 * A small side-on car, drawn at (x, y) = its centre of the wheels' baseline.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {number} x Centre x.
 * @param {number} y Baseline (bottom of the wheels).
 * @param {{scale?: number, tone?: string}} [o] Options.
 * @returns {Element} Its group.
 */
export function ep16Car(ctx, parent, x, y, o = {}) {
  const s = o.scale || 1;
  const fill = `fill: ${o.tone || "var(--colour-teal)"}`;
  const g = ctx.el("g", { transform: `translate(${x} ${y}) scale(${s})` }, parent);
  ctx.el("rect", { x: -90, y: -60, width: 180, height: 38, rx: 12, style: fill }, g);
  ctx.el("path", { d: "M -50 -60 L -30 -92 L 35 -92 L 60 -60 Z", style: fill }, g);
  for (const cx of [-52, 52]) {
    ctx.el("circle", { cx, cy: -20, r: 20, style: "fill: #14232B; stroke: var(--colour-paper); stroke-width: 4" }, g);
  }
  return g;
}

/**
 * The ticket badge and its title across the top of a ticket scene.
 *
 * @param {Object} ctx The scene context.
 * @param {string} badge The badge text, for example "TICKET 1".
 * @param {string} title The symptom, in a few words.
 * @returns {Element} Its group.
 */
export function ep16Head(ctx, badge, title) {
  const g = ctx.el("g", { class: "ep16-head" });
  const w = Math.max(190, badge.length * 21 + 40);
  ctx.el("rect", { x: 50, y: 22, width: w, height: 52, rx: 12, style: "fill: var(--colour-amber)" }, g);
  sceneText(ctx, g, badge, 50 + w / 2, 59, { anchor: "middle", size: 28 }).style.fill = "#2A1D00";
  sceneText(ctx, g, title, 50 + w + 24, 60, { size: 32 });
  return g;
}

/**
 * A rounded chip with centred text.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {string} text The text.
 * @param {{x: number, y: number, w: number, h?: number, tone?: string, size?: number}} o Box (top-left) and tone.
 * @returns {Element} Its group.
 */
export function ep16Chip(ctx, parent, text, o) {
  const h = o.h || 48;
  const g = ctx.el("g", { transform: `translate(${o.x} ${o.y})` }, parent);
  ctx.el("rect", { x: 0, y: 0, width: o.w, height: h, rx: h / 2,
    style: `fill: rgba(255,255,255,0.08); stroke: var(--tone-${o.tone || "evidence"}); stroke-width: 3` }, g);
  sceneText(ctx, g, text, o.w / 2, h / 2 + (o.size || 24) * 0.35, { anchor: "middle", size: o.size || 24 });
  return g;
}

/**
 * A one-line formula from plain pieces: operators become fOp, numbers fNum, words fText. Every
 * piece gets an id (`<prefix>0`, ...) and starts hidden, ready for `formulaBuild`.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {Array<string|[string, string]>} pieces Text, or [text, tone].
 * @param {{x: number, y: number, size?: number, align?: string, prefix?: string}} o Placement.
 * @returns {{drawing: Object, ids: string[]}} The drawing and its ids in reading order.
 */
export function ep16Eq(ctx, parent, pieces, o) {
  const prefix = o.prefix || "q";
  const ids = [];
  const items = pieces.map((piece, i) => {
    const [text, tone] = Array.isArray(piece) ? piece : [piece, undefined];
    const id = `${prefix}${i}`;
    ids.push(id);
    if (["+", "−", "×", "÷", "="].includes(text)) return fOp(text, { id, tone });
    if (/^[−\d.,%()]+$/.test(text)) return fNum(text, { id, tone });
    return fText(text, { id, tone });
  });
  const drawing = formulaDraw(ctx, fRow(items), { x: o.x, y: o.y, size: o.size || 40, align: o.align || "centre", parent });
  formulaHide(drawing, ids);
  return { drawing, ids };
}

/**
 * A row of KPI tiles, all hidden, evenly spaced across the stage.
 *
 * @param {Object} ctx The scene context.
 * @param {Array<{label: string, value: string, tone?: string}>} specs One per tile.
 * @param {{y: number, w?: number, h?: number, size?: number, x0?: number, gap?: number}} o Placement.
 * @returns {Element[]} The tile groups, hidden.
 */
export function ep16Tiles(ctx, specs, o) {
  const w = o.w || 340;
  const gap = o.gap ?? 30;
  const x0 = o.x0 ?? (1600 - (specs.length * w + (specs.length - 1) * gap)) / 2;
  return specs.map((spec, i) => {
    const tile = tbTile(ctx, ctx.root, { x: x0 + i * (w + gap), y: o.y, w, h: o.h || 130, label: spec.label, value: spec.value, tone: spec.tone, size: o.size || 44 });
    tile.group.style.opacity = "0";
    return tile.group;
  });
}

/**
 * Hide a node just drawn, then fade it in (for text created during a page).
 *
 * @param {Object} ctx The scene context.
 * @param {Element} node The node.
 * @param {number} [ms] Fade time.
 * @returns {Promise<void>}
 */
export function ep16Late(ctx, node, ms = 450) {
  node.style.opacity = "0";
  return sceneFadeIn(ctx, node, ms);
}
