/**
 * ep03_world.js — pictures Episode 3 (The Control Room) shares across its scenes: a faint wall
 * of screens behind the picture, the RAG colours, and a dashboard tile with a status lamp.
 * Colours: RAG green = the world's lime, amber = amber, red = ember; teal marks leading
 * indicators, plum lagging ones; the noise band is the course-wide `--tone-noise`.
 */

import { sceneText } from "../shared/scene_draw.js";

/** RAG status → colour. */
export const ep03Rag = { green: "var(--colour-lime-gold)", amber: "var(--colour-amber)", red: "var(--colour-ember)", none: "rgba(251, 241, 220, 0.25)" };

/**
 * A faint wall of screens across the top and bottom of the stage.
 *
 * @param {Object} ctx The scene context.
 * @returns {Element} Its group.
 */
export function ep03Wall(ctx) {
  const group = ctx.el("g", { class: "ep03-wall", style: "opacity: 0.1" });
  for (let i = 0; i < 16; i += 1) {
    ctx.el("rect", { x: 20 + i * 100, y: 14, width: 84, height: 50, rx: 4, style: "fill: none; stroke: var(--colour-teal); stroke-width: 2" }, group);
  }
  return group;
}

/**
 * A dashboard tile: label, big value, a line beneath (plan and change) and a status lamp.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, w?: number, h?: number, label: string, value: string, sub: string}} o
 * @returns {{group: Element, plate: Element, lamp: Element, value: Element, sub: Element, set: function(string): void}} The tile.
 */
export function ep03Tile(ctx, parent, o) {
  const w = o.w || 440;
  const h = o.h || 200;
  const group = ctx.el("g", { transform: `translate(${o.x} ${o.y})` }, parent);
  const plate = ctx.el("rect", { x: 0, y: 0, width: w, height: h, rx: 18, style: `fill: rgba(255, 255, 255, 0.05); stroke: ${ep03Rag.none}; stroke-width: 3` }, group);
  sceneText(ctx, group, o.label, 28, 46, { size: 26 });
  const lamp = ctx.el("circle", { cx: w - 36, cy: 38, r: 16, style: `fill: ${ep03Rag.none}` }, group);
  const value = sceneText(ctx, group, o.value, 28, 118, { size: 54 });
  value.style.fontWeight = "700";
  const sub = sceneText(ctx, group, o.sub, 28, 166, { size: 24, cls: "scene-note" });
  const set = (rag) => {
    lamp.style.fill = ep03Rag[rag];
    plate.style.stroke = ep03Rag[rag];
  };
  return { group, plate, lamp, value, sub, set };
}

/**
 * A rounded label (chip) with a coloured outline, centred at (x, y). Starts hidden.
 *
 * @returns {Element} Its group.
 */
export function ep03Chip(ctx, parent, text, x, y, colour, width = 360) {
  const g = ctx.el("g", { style: "opacity: 0" }, parent);
  ctx.el("rect", { x: x - width / 2, y: y - 30, width, height: 60, rx: 30, style: `fill: rgba(255, 255, 255, 0.06); stroke: ${colour}; stroke-width: 3` }, g);
  sceneText(ctx, g, text, x, y + 9, { anchor: "middle", size: 26 });
  return g;
}
