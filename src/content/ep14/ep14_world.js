/**
 * ep14_world.js — pictures Episode 14 (The Vault) shares across its scenes: the vault backdrop,
 * amounts in millions, and the layer tower (bands of protection with a claim column falling
 * into them). Colours: amber = what you, the insurer, keep; teal = what the reinsurer pays;
 * plum = capital; ember = a limit breached; lime = within a limit. Money tones as course-wide.
 */

import { formatFixed } from "../../domain/format.js";
import { sceneText } from "../shared/scene_draw.js";

/** An amount in millions with one decimal: 2500000 → "2.5m". */
export function ep14Mil(value, places = 1) {
  return `${formatFixed(value / 1e6, places)}m`;
}

/** A layer's name, "1m xs 1m", from its limit and retention in whole millions or tenths. */
export function ep14LayerName(limit, retention) {
  const short = (v) => `${formatFixed(v / 1e6, v % 1e6 === 0 ? 0 : 1)}m`;
  return `${short(limit)} xs ${short(retention)}`;
}

/** The world's colours by meaning. */
export const ep14Tone = { you: "var(--colour-amber)", re: "var(--colour-teal)", capital: "var(--colour-plum)",
  breach: "var(--colour-ember)", ok: "var(--colour-lime-gold)" };

/**
 * A faint vault backdrop (a floor line and vault bars at both edges), and the world's tones set on the
 * scene root so `tone: "you"` (amber) and `tone: "re"` (teal) work in text and formulas.
 *
 * @param {Object} ctx The scene context.
 * @returns {Element} Its group.
 */
export function ep14Backdrop(ctx) {
  // World tones for sceneText and formulas: --tone-you, --tone-re, --tone-capital, --tone-breach, --tone-ok.
  for (const [name, colour] of Object.entries(ep14Tone)) ctx.root.style.setProperty(`--tone-${name}`, colour);
  const group = ctx.el("g", { class: "ep14-backdrop", style: "opacity: 0.3" });
  ctx.el("rect", { x: 0, y: 650, width: 1600, height: 3, style: "fill: var(--colour-paper); opacity: 0.4" }, group);
  for (const x of [14, 34, 1566, 1586]) {
    ctx.el("rect", { x: x - 3, y: 150, width: 6, height: 480, rx: 3, style: "fill: var(--colour-teal); opacity: 0.6" }, group);
  }
  return group;
}

/**
 * A tower of protection: an axis in millions and one band per slice, all hidden until shown.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, base: number, w: number, scale: number, max: number, ticks?: number[],
 *   bands: Array<{from: number, to: number, label: string, tone: string}>, labelX?: number, size?: number}} o
 *   Amounts in currency units; `scale` is pixels per million.
 * @returns {{axis: Element, bands: Element[], y: function(number): number}} The tower.
 */
export function ep14Tower(ctx, parent, o) {
  const y = (v) => o.base - (v / 1e6) * o.scale;
  const axis = ctx.el("g", {}, parent);
  ctx.el("line", { x1: o.x, y1: o.base, x2: o.x + o.w, y2: o.base, style: "stroke: var(--colour-paper); stroke-width: 3" }, axis);
  ctx.el("line", { x1: o.x, y1: o.base, x2: o.x, y2: y(o.max), style: "stroke: var(--colour-paper); stroke-width: 2; opacity: 0.6" }, axis);
  for (const t of o.ticks || []) sceneText(ctx, axis, ep14Mil(t, 0), o.x - 12, y(t) + 8, { anchor: "end", size: 22, cls: "scene-note" });
  const bands = o.bands.map((band) => {
    const g = ctx.el("g", { style: "opacity: 0" }, parent);
    ctx.el("rect", { x: o.x + 4, y: y(band.to), width: o.w - 8, height: y(band.from) - y(band.to) - 3, rx: 6,
      style: `fill: ${band.tone}; fill-opacity: 0.14; stroke: ${band.tone}; stroke-width: 3; stroke-dasharray: 10 6` }, g);
    if (band.label) {
      sceneText(ctx, g, band.label, o.labelX ?? o.x + o.w + 24, (y(band.from) + y(band.to)) / 2 + 9,
        { size: o.size || 26 }).style.fill = band.tone;
    }
    return g;
  });
  return { axis, bands, y };
}

/**
 * A claim column standing on the tower's base, cut into slices that can be recoloured.
 * The whole column sits in a group that can fall from above (`ep14Drop`).
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, base: number, w: number, scale: number, cuts: number[], claim: number}} o
 *   `cuts`: amounts where the column is cut (e.g. the retention and the layer's top).
 * @returns {{group: Element, slices: Element[]}} The column; slices from the bottom up.
 */
export function ep14Column(ctx, parent, o) {
  const group = ctx.el("g", {}, parent);
  const edges = [0, ...o.cuts.filter((c) => c > 0 && c < o.claim), o.claim];
  const slices = [];
  for (let i = 0; i < edges.length - 1; i += 1) {
    const top = o.base - (edges[i + 1] / 1e6) * o.scale;
    const height = ((edges[i + 1] - edges[i]) / 1e6) * o.scale;
    slices.push(ctx.el("rect", { x: o.x, y: top, width: o.w, height: Math.max(2, height - 3), rx: 6,
      style: "fill: var(--tone-claims)" }, group));
  }
  return { group, slices };
}

/** Let a column fall from above the stage onto its base. */
export async function ep14Drop(ctx, column, ms = 900) {
  await ctx.animate(column.group, [{ transform: "translateY(-720px)", opacity: 1 }, { transform: "translateY(0px)", opacity: 1 }],
    { duration: ms, easing: "cubic-bezier(0.5, 0, 0.9, 0.6)" });
  column.group.style.opacity = "1";
}

/** Recolour a slice: a new plate of the colour fades in over it, and stays. */
export async function ep14Paint(ctx, slice, colour, ms = 450) {
  const plate = ctx.el("rect", { x: slice.getAttribute("x"), y: slice.getAttribute("y"), width: slice.getAttribute("width"),
    height: slice.getAttribute("height"), rx: 6, style: `fill: ${colour}; opacity: 0` }, slice.parentNode);
  await ctx.animate(plate, [{ opacity: 0 }, { opacity: 1 }], { duration: ms });
  plate.style.opacity = "1";
}
