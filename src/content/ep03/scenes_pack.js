/**
 * scenes_pack.js — Episode 3, scenes 1-2: the MI pack (one source of truth, written
 * definitions, cuts, a dashboard), then February's dashboard: tiles against plan, a tolerance
 * band with a trigger, and RAG status.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbSegments } from "../shared/tiny_book_draw.js";
import { ep03Wall, ep03Tile, ep03Chip, ep03Rag } from "./ep03_world.js";

const ep03Fy = bibleFigures.ep02.written_earned;
const ep03Book = bibleFigures.tiny_book.book;
const ep03Dash = bibleFigures.ep03.dashboard;

/** A number with a sign: +2.04, −5.5, 0.0. */
export function ep03Signed(value, places) {
  return `${value > 0 ? "+" : ""}${tbNum(value, places)}`;
}

const ep03PackState = { pages: [], intro: null, clash: null, rule: null, cuts: null, pieces: [], chips: [], screen: null, minis: [] };

/** Scene 1 picture: a stack of pages, and three hidden groups on the right. */
function ep03PackSetup(ctx) {
  ep03Wall(ctx);
  ep03PackState.pages = ["Plan", "Loss ratios", "Claims", "Policies", "Premium"].map((title, k) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    const x = 120 + k * 16;
    const y = 160 + k * 16;
    ctx.el("rect", { x, y, width: 280, height: 340, rx: 12, style: "fill: #12324A; stroke: var(--colour-teal); stroke-width: 2" }, g);
    sceneText(ctx, g, title, x + 24, y + 48, { size: 28 });
    for (let r = 0; r < 5; r += 1) ctx.el("rect", { x: x + 24, y: y + 80 + r * 40, width: 160 + ((r * 37) % 70), height: 14, rx: 7, style: "fill: rgba(251, 241, 220, 0.25)" }, g);
    return g;
  });
  ep03PackState.intro = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, ep03PackState.intro, "The monthly MI pack", 600, 210, { size: 44 });
  sceneText(ctx, ep03PackState.intro, "the same tables, the same definitions, every month", 600, 258, { size: 26, cls: "scene-note" });
  ep03PackState.clash = ctx.el("g", { style: "opacity: 0" });
  [["Team A: premium", ep03Fy.gwp, "written", 600], ["Team B: premium", ep03Fy.earned_in_year, "earned", 1080]].forEach(([label, amount, kind, x]) => {
    ctx.el("rect", { x, y: 310, width: 400, height: 160, rx: 16, style: "fill: rgba(255,255,255,0.05); stroke: var(--tone-premium); stroke-width: 2" }, ep03PackState.clash);
    sceneText(ctx, ep03PackState.clash, label, x + 200, 350, { anchor: "middle", size: 24 });
    sceneText(ctx, ep03PackState.clash, tbMoney(amount), x + 200, 410, { anchor: "middle", size: 46, tone: "premium" });
    sceneText(ctx, ep03PackState.clash, kind, x + 200, 450, { anchor: "middle", size: 22, cls: "scene-note" });
  });
  sceneText(ctx, ep03PackState.clash, "≠", 1040, 408, { anchor: "middle", size: 54 }).style.fill = "var(--colour-ember)";
  ep03PackState.rule = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: 600, y: 510, width: 880, height: 70, rx: 14, style: "fill: none; stroke: var(--colour-lime-gold); stroke-width: 3" }, ep03PackState.rule);
  sceneText(ctx, ep03PackState.rule, "Written down once: which premium, which dates, which claims", 1040, 554, { anchor: "middle", size: 26 });
  ep03PackState.cuts = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, ep03PackState.cuts, `the book: ${tbMoney(ep03Book.pif)} policies`, 600, 236, { size: 26 });
  let x = 600;
  ep03PackState.pieces = tbSegments().map((seg) => {
    const w = (seg.pif / ep03Book.pif) * 880;
    const r = ctx.el("rect", { x, y: 256, width: w - 2, height: 90, rx: 8, style: `fill: var(--tone-${seg.tone})` }, ep03PackState.cuts);
    x += w;
    return r;
  });
  ep03PackState.chips = ["segment", "channel", "cover", "region", "new or renewal", "accident period"].map((name, i) =>
    ep03Chip(ctx, ep03PackState.cuts, name, 740 + (i % 3) * 300, 430 + Math.floor(i / 3) * 90, i === 0 ? "var(--colour-amber)" : "var(--colour-teal)", 270));
  ep03PackState.screen = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: 600, y: 170, width: 880, height: 400, rx: 20, style: "fill: #081520; stroke: var(--colour-teal); stroke-width: 3" }, ep03PackState.screen);
  ep03PackState.minis = ep03Dash.tiles.map((t, i) => {
    const g = ctx.el("g", { style: "opacity: 0" }, ep03PackState.screen);
    const tx = 630 + (i % 3) * 280;
    const ty = 200 + Math.floor(i / 3) * 180;
    ctx.el("rect", { x: tx, y: ty, width: 260, height: 160, rx: 12, style: "fill: rgba(255,255,255,0.06)" }, g);
    sceneText(ctx, g, t.label, tx + 18, ty + 40, { size: 20 });
    ctx.el("circle", { cx: tx + 230, cy: ty + 110, r: 14, style: `fill: ${ep03Rag.none}` }, g);
    ctx.el("rect", { x: tx + 18, y: ty + 96, width: 120, height: 26, rx: 6, style: "fill: rgba(251, 241, 220, 0.3)" }, g);
    return g;
  });
}

/** Episode 3, scene 1. */
export const ep03Scene1 = {
  id: "ep03-s1",
  title: "The MI pack",
  kind: "film",
  setup: ep03PackSetup,
  beats: [
    {
      caption: "Every month the book's numbers arrive as an MI pack: management information, the same agreed tables and charts each month, for everyone who runs the book.",
      run: async (ctx) => {
        for (const page of ep03PackState.pages) {
          await ctx.animate(page, [{ opacity: 0, transform: "translateX(-300px)" }, { opacity: 1, transform: "translateX(0px)" }], { duration: 380, easing: "ease-out" });
          page.style.opacity = "1";
        }
        await sceneFadeIn(ctx, ep03PackState.intro, 400);
      },
      more: "MI stands for management information. The pack goes to the portfolio manager, pricing, finance, claims and senior management, so its figures must mean the same thing to all of them. Because it has the same layout every month, a change jumps out at once; a pack rebuilt from scratch each month hides changes in new layouts.",
    },
    {
      caption: "One source of truth: every figure from one agreed dataset, every definition written down. Two teams with two meanings of premium give two answers.",
      run: async (ctx) => { await sceneFadeIn(ctx, ep03PackState.clash, 500); await sceneFadeIn(ctx, ep03PackState.rule, 500); },
      more: `In a new book's first year, written premium was ${tbMoney(ep03Fy.gwp)} and earned premium ${tbMoney(ep03Fy.earned_in_year)}. Both are correct, and a meeting can lose an hour arguing over which is "the premium". A written definition (which premium, counted on which date, with which claims beside it) settles it once. Most MI arguments are about definitions, not about the business.`,
    },
    {
      caption: "A cut slices the book one way: by segment, channel, cover, region, new or renewal, accident period. Cutting the numbers shows where a movement comes from.",
      run: async (ctx) => {
        await Promise.all([sceneFadeOut(ctx, ep03PackState.intro, 300), sceneFadeOut(ctx, ep03PackState.clash, 300), sceneFadeOut(ctx, ep03PackState.rule, 300)]);
        await sceneFadeIn(ctx, ep03PackState.cuts, 400);
        await Promise.all(ep03PackState.pieces.map((p, i) => ctx.animate(p, [{ transform: "translateX(0px)" }, { transform: `translateX(${i * 14}px)` }], { duration: 600, easing: "ease-out" })
          .then(() => { p.style.transform = `translateX(${i * 14}px)`; })));
        for (const chip of ep03PackState.chips) await sceneFadeIn(ctx, chip, 200);
      },
      more: "Cuts can be nested into a hierarchy: the book, then each segment, then each channel within a segment. A movement in the book's total is traced down the hierarchy until it sits in one place. Cuts must add back up to the total, or something is missing.",
    },
    {
      caption: "A dashboard puts the few numbers that matter on one screen, each beside what was expected, with a lamp for how far off it is.",
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep03PackState.cuts, 300);
        await sceneFadeIn(ctx, ep03PackState.screen, 400);
        for (const m of ep03PackState.minis) await sceneFadeIn(ctx, m, 220);
      },
    },
  ],
};

const ep03DashState = { tiles: [], scale: null, marker: null };
const ep03ScaleX = (v) => 300 + (v + 9) * (1000 / 18);
const ep03TileSub = (t) => (t.sds !== undefined ? `expected ${tbNum(t.plan, 2)} · ${ep03Signed(t.sds, 2)} sd`
  : t.change_pts !== undefined ? `plan ${tbNum(t.plan, 1)}% · ${ep03Signed(t.change_pts, 1)} pts` : `plan ${tbMoney(t.plan)} · ${ep03Signed(t.change_pct, 1)}%`);
const ep03TileValue = (t) => (t.key === "lr" ? `${tbNum(t.value, 1)}%` : tbMoney(t.value));

/** Scene 2 picture: six tiles (hidden), a tolerance scale and its marker (hidden). */
export function ep03DashSetup(ctx) {
  ep03Wall(ctx);
  ep03DashState.tiles = ep03Dash.tiles.map((t, i) => {
    const tile = ep03Tile(ctx, ctx.root, { x: 100 + (i % 3) * 480, y: 100 + Math.floor(i / 3) * 230, label: t.label, value: ep03TileValue(t), sub: ep03TileSub(t) });
    tile.group.style.opacity = "0";
    return { t, tile };
  });
  ep03DashState.scale = ctx.el("g", { style: "opacity: 0" });
  const s = ep03DashState.scale;
  const tol = ep03Dash.tolerance_pct;
  const red = ep03Dash.red_pct;
  [[-9, -red, "red"], [-red, -tol, "amber"], [-tol, tol, "green"], [tol, red, "amber"], [red, 9, "red"]].forEach(([a, b, rag]) => {
    ctx.el("rect", { x: ep03ScaleX(a), y: 604, width: ep03ScaleX(b) - ep03ScaleX(a) - 2, height: 22, style: `fill: ${ep03Rag[rag]}; opacity: 0.75` }, s);
  });
  for (const v of [-red, -tol, 0, tol, red]) sceneText(ctx, s, `${ep03Signed(v, 0)}%`, ep03ScaleX(v), 652, { anchor: "middle", size: 20, cls: "scene-note" });
  sceneText(ctx, s, `tolerance ±${tol}%`, ep03ScaleX(0), 594, { anchor: "middle", size: 22 });
  ep03DashState.marker = ctx.el("g", { style: "opacity: 0" });
  const mx = ep03ScaleX(ep03Dash.mi_change_pct);
  ctx.el("polygon", { points: `${mx - 12},${576} ${mx + 12},${576} ${mx},${600}`, style: "fill: var(--colour-paper)" }, ep03DashState.marker);
  sceneText(ctx, ep03DashState.marker, `premium ${ep03Signed(ep03Dash.mi_change_pct, 1)}%`, mx, 568, { anchor: "middle", size: 22 });
}

/** Light every tile's lamp with its RAG status. */
export function ep03DashLight() {
  for (const { t, tile } of ep03DashState.tiles) tile.set(t.rag);
}

/** Episode 3, scene 2. */
export const ep03Scene2 = {
  id: "ep03-s2",
  title: "Tiles and triggers",
  kind: "film",
  setup: ep03DashSetup,
  beats: [
    {
      caption: `Each tile sets February against what was expected. Written premium: ${tbMoney(ep03Dash.mi_premium)} against a plan of ${tbMoney(ep03Dash.plan_premium)}, ${tbNum(-ep03Dash.mi_change_pct, 1)}% short.`,
      run: async (ctx) => { for (const { tile } of ep03DashState.tiles) await sceneFadeIn(ctx, tile.group, 250); },
      more: `${tbMoney(ep03Dash.mi_premium)} ÷ ${tbMoney(ep03Dash.plan_premium)} − 1 = ${ep03Signed(ep03Dash.mi_change_pct, 1)}%. Money tiles compare with the plan; claim counts compare with the expected count and show the gap in standard deviations, which this episode explains with the control chart.`,
    },
    {
      caption: `A tolerance is the band inside which a number is left alone: ±${ep03Dash.tolerance_pct}% for premium. Outside it a trigger fires, and someone must look.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep03DashState.scale, 400);
        ep03DashState.marker.style.opacity = "1";
        const dx = ep03ScaleX(0) - ep03ScaleX(ep03Dash.mi_change_pct);
        await ctx.animate(ep03DashState.marker, [{ transform: `translateX(${dx}px)` }, { transform: "translateX(0px)" }], { duration: 1000, easing: "ease-out" });
      },
      more: "A trigger is a threshold agreed in advance: cross it and a named person investigates and reports back. Setting tolerances in advance stops two mistakes: chasing every wobble, and explaining away a real problem after the event. Tolerances are set from how much the number normally moves, so a noisy number gets a wider band.",
    },
    {
      caption: `RAG status turns this into colour: green inside tolerance, amber outside it, red beyond a wider limit, here ${ep03Dash.red_pct}%. Premium turns amber.`,
      run: async (ctx) => { ep03DashLight(); await ctx.wait(500); },
      more: `RAG means red, amber, green. Premium is ${ep03Signed(ep03Dash.mi_change_pct, 1)}%: outside ±${ep03Dash.tolerance_pct}% but inside ±${ep03Dash.red_pct}%, so amber. Young-driver claims are amber by a different rule: more than 2 standard deviations from expected but less than 3. The loss ratio, ${ep03Signed(ep03Dash.tiles[5].change_pts, 1)} points from plan, is inside its ±${ep03Dash.tolerance_pts}-point tolerance.`,
    },
    {
      caption: "Two ambers out of six. A pack of sixty numbers with no triggers gets read and ignored. Keep the few that matter, each with a trigger and an owner.",
      run: async (ctx) => {
        await Promise.all(ep03DashState.tiles.map(({ t, tile }) => (t.rag === "green"
          ? ctx.animate(tile.group, [{ opacity: 1 }, { opacity: 0.45 }], { duration: 500 }).then(() => { tile.group.style.opacity = "0.45"; })
          : ctx.animate(tile.plate, [{ strokeWidth: 3 }, { strokeWidth: 10 }, { strokeWidth: 3 }, { strokeWidth: 10 }, { strokeWidth: 6 }], { duration: 1400 })
            .then(() => { tile.plate.style.strokeWidth = "6"; }))));
      },
    },
  ],
};
