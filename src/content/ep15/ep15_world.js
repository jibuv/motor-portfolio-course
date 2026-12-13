/**
 * ep15_world.js — pictures Episode 15 (The Committee Room) shares across its scenes: the room
 * backdrop, the committee table with its seats, and a paper card. Colours: amber = the proposal
 * and you who present it; teal = evidence that answers a challenge; ember = a challenge, a breach
 * or a gap charged without reason; lime = approved, fair; plum = a dated rule. Money tones and
 * --tone-plan as course-wide.
 */

import { sceneText } from "../shared/scene_draw.js";

/** The world's colours by meaning, also set as --tone-proposal, --tone-evidence etc. on the scene root. */
export const ep15Tone = { proposal: "var(--colour-amber)", evidence: "var(--colour-teal)", challenge: "var(--colour-ember)",
  approved: "var(--colour-lime-gold)", rule: "var(--colour-plum)" };

/**
 * A faint backdrop (a floor line and two tall windows) and the world's tones on the scene root,
 * so `tone: "evidence"` and the rest work in text and formulas.
 *
 * @param {Object} ctx The scene context.
 * @returns {Element} Its group.
 */
export function ep15Backdrop(ctx) {
  for (const [name, colour] of Object.entries(ep15Tone)) ctx.root.style.setProperty(`--tone-${name}`, colour);
  const group = ctx.el("g", { class: "ep15-backdrop", style: "opacity: 0.25" });
  ctx.el("rect", { x: 0, y: 650, width: 1600, height: 3, style: "fill: var(--colour-paper); opacity: 0.5" }, group);
  for (const x of [8, 1562]) {
    ctx.el("rect", { x, y: 150, width: 30, height: 460, rx: 6, style: "fill: none; stroke: var(--colour-amber); stroke-width: 3" }, group);
  }
  return group;
}

/** The committee: name and seat position (top row, then bottom row), and "You" at the end. */
export const ep15Members = [
  ["Chair", 470, 250], ["Pricing", 710, 250], ["Actuarial", 950, 250], ["Compliance", 1190, 250],
  ["Risk", 590, 520], ["Finance", 830, 520], ["Claims", 1070, 520],
];

/**
 * The committee table with its seats, all hidden: call `sceneFadeIn` on `table` and each seat.
 *
 * @param {Object} ctx The scene context.
 * @returns {{table: Element, seats: Array<{g: Element, disc: Element, name: string, x: number, y: number}>, you: Element}}
 */
export function ep15Table(ctx) {
  const table = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: 380, y: 320, width: 900, height: 130, rx: 65, style: "fill: #5A3328; stroke: var(--colour-amber); stroke-width: 3" }, table);
  const seats = ep15Members.map(([name, x, y]) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    const disc = ctx.el("circle", { cx: x, cy: y, r: 34, style: "fill: #6B4A3A; stroke: var(--colour-paper); stroke-width: 2" }, g);
    sceneText(ctx, g, name, x, y < 300 ? y - 50 : y + 72, { anchor: "middle", size: 24 });
    return { g, disc, name, x, y };
  });
  const you = ctx.el("g", { style: "opacity: 0" });
  ctx.el("circle", { cx: 1380, cy: 385, r: 38, style: "fill: var(--colour-amber)" }, you);
  sceneText(ctx, you, "You", 1380, 394, { anchor: "middle", size: 26 }).style.fill = "#2A1210";
  return { table, seats, you };
}

/**
 * A paper card: a rounded sheet with a title and lines of text, hidden.
 *
 * @param {Object} ctx The scene context.
 * @param {{x: number, y: number, w: number, title: string, lines: string[], size?: number, gap?: number}} o
 * @returns {{g: Element, lines: Element[], plate: Element}} The card.
 */
export function ep15Card(ctx, o) {
  const size = o.size || 26;
  const gap = o.gap || size * 1.7;
  const g = ctx.el("g", { style: "opacity: 0" });
  const plate = ctx.el("rect", { x: o.x, y: o.y, width: o.w, height: 70 + o.lines.length * gap, rx: 14,
    style: "fill: #F7EBD3; stroke: var(--colour-amber); stroke-width: 3" }, g);
  sceneText(ctx, g, o.title, o.x + 24, o.y + 44, { size: size + 4 }).style.fill = "#5A2A12";
  const lines = o.lines.map((text, i) => {
    const node = sceneText(ctx, g, text, o.x + 24, o.y + 44 + (i + 1) * gap, { size });
    node.style.fill = "#2A1A12";
    return node;
  });
  return { g, lines, plate };
}

/**
 * A rounded label (proportional font) centred on (0, 0), placed with a CSS transform so it can
 * be moved with `ctx.animate`.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {string} text The label.
 * @param {number} x Centre x.
 * @param {number} y Centre y.
 * @param {string} colour A CSS colour for the outline and text.
 * @returns {Element} Its group.
 */
export function ep15Pill(ctx, parent, text, x, y, colour) {
  const g = ctx.el("g", { style: `transform: translate(${x}px, ${y}px)` }, parent);
  const w = text.length * 14 + 44;
  ctx.el("rect", { x: -w / 2, y: -26, width: w, height: 52, rx: 26, style: `fill: #2A1210; stroke: ${colour}; stroke-width: 3` }, g);
  sceneText(ctx, g, text, 0, 9, { anchor: "middle", size: 26 }).style.fill = colour;
  return g;
}
