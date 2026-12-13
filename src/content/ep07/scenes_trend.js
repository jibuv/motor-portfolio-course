/**
 * scenes_trend.js — Episode 7, scenes 3-4 (the showpiece): each cover's own trend line under
 * the bar of claims, with frequency and severity trends, loss-cost trend and what each adds to
 * the book; then a slider for bodily injury's severity trend that moves the book's loss ratio
 * by its share of claims, and the same 10% on every cover.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbPct, tbTile } from "../shared/tiny_book_draw.js";
import { formulaBuild } from "../../interfaces/formula/formula_draw.js";
import { ep07F, ep07Covers, ep07SetTones, ep07Sign, ep07Trim, ep07Stack, ep07Spark, ep07Eq, ep07Table } from "./ep07_world.js";

const ep07Lr = bibleFigures.tiny_book.book.loss_ratio_pct;
const ep07Bk = ep07F.book;
const ep07Row = (i) => 120 + 190 + i * 66;
const ep07Col = { freq: 900, sev: 1020, lc: 1150, share: 1270, adds: 1400 };
const ep07S3State = { sparks: [], ends: [], cols: {}, eq: null, total: null };

/** A column of text, one per cover, hidden until revealed. */
function ep07ColumnDraw(ctx, x, header, values, tone) {
  sceneText(ctx, ctx.root, header, x, 236, { anchor: "end", size: 20, cls: "scene-note" });
  return values.map((v, i) => {
    const t = sceneText(ctx, ctx.root, v, x, ep07Row(i) + 8, { anchor: "end", size: 28, tone: tone ? ep07Covers[i].tone : undefined });
    t.style.opacity = "0";
    return t;
  });
}

/** Scene 3 picture: the split bar, one row per cover with its (hidden) trend line and columns. */
function ep07S3Setup(ctx) {
  ep07SetTones(ctx);
  const s = ep07S3State;
  ep07Stack(ctx, ctx.root, { x: 150, y: 100, w: 1300, h: 56, legend: false }).showSplit();
  s.sparks = ep07Covers.map((c, i) => {
    ctx.el("rect", { x: 100, y: ep07Row(i) - 10, width: 22, height: 22, rx: 5, style: `fill: var(--tone-${c.tone})` });
    sceneText(ctx, ctx.root, c.short, 134, ep07Row(i) + 8, { size: 24 });
    return ep07Spark(ctx, ctx.root, { x: 420, y: ep07Row(i) - 30, w: 300, h: 50, series: c.series, tone: c.tone });
  });
  s.ends = ep07Covers.map((c, i) => {
    const t = sceneText(ctx, ctx.root, tbNum(c.series[4], 1), 736, ep07Row(i) + 8, { size: 24, tone: c.tone });
    t.style.opacity = "0";
    return t;
  });
  const cs = ep07Covers;
  s.cols = {
    freq: ep07ColumnDraw(ctx, ep07Col.freq, "frequency", cs.map((c) => ep07Sign(c.freq_trend_pct, 0))),
    sev: ep07ColumnDraw(ctx, ep07Col.sev, "severity", cs.map((c) => ep07Sign(c.sev_trend_pct, 0))),
    lc: ep07ColumnDraw(ctx, ep07Col.lc, "loss cost", cs.map((c) => ep07Sign(c.loss_cost_trend_pct, 1)), true),
    share: ep07ColumnDraw(ctx, ep07Col.share, "share", cs.map((c) => `${c.share_pct}%`)),
    adds: ep07ColumnDraw(ctx, ep07Col.adds, "adds", cs.map((c) => ep07Sign(c.contribution_pts, 1)), true),
  };
  const ac = cs[0];
  const note = sceneText(ctx, ctx.root, ac.short, 150, 650, { size: 28, tone: ac.tone });
  s.eq = ep07Eq(ctx, ctx.root, [tbNum(1 + ac.freq_trend_pct / 100, 2), "×", tbNum(1 + ac.sev_trend_pct / 100, 2), "=",
    tbNum((1 + ac.freq_trend_pct / 100) * (1 + ac.sev_trend_pct / 100), 4), "\u00A0so\u00A0", ep07Sign(ac.loss_cost_trend_pct, 1)], { x: 450, y: 652, size: 38, prefix: "t" });
  s.eq.note = note;
  note.style.opacity = "0";
  s.total = ctx.el("g", { style: "opacity: 0" });
  ctx.el("line", { x1: 900, y1: 612, x2: 1400, y2: 612, style: "stroke: var(--tone-plan); stroke-width: 3" }, s.total);
  sceneText(ctx, s.total, `Book claims trend ${ep07Sign(ep07Bk.trend_pct, 1)}`, 1400, 658, { anchor: "end", size: 38, tone: "plan" });
}

/** Fade a column in, top to bottom. */
async function ep07Reveal(ctx, nodes, each = 160) {
  for (const n of nodes) await sceneFadeIn(ctx, n, each);
}

/** Episode 7, scene 3. */
export const ep07Scene3 = {
  id: "ep07-s3",
  title: "Each cover has its own trend",
  kind: "film",
  setup: ep07S3Setup,
  beats: [
    {
      caption: `Each cover drifts at its own pace. Its loss cost per policy, indexed to 100 a year ago: bodily injury, windscreen and accidental damage climb; theft falls.`,
      run: async (ctx) => {
        for (const [i, sp] of ep07S3State.sparks.entries()) { await sp.draw(700); await sceneFadeIn(ctx, ep07S3State.ends[i], 200); }
      },
    },
    {
      caption: `Behind each line sit two trends. Accidental damage: frequency ${ep07Sign(ep07Covers[0].freq_trend_pct, 0)}, severity ${ep07Sign(ep07Covers[0].sev_trend_pct, 0)}. Bodily injury: frequency flat, severity ${ep07Sign(ep07Covers[2].sev_trend_pct, 0)}.`,
      run: async (ctx) => { await ep07Reveal(ctx, ep07S3State.cols.freq, 120); await ep07Reveal(ctx, ep07S3State.cols.sev, 120); },
    },
    {
      caption: `Loss cost trend = (1 + frequency trend) × (1 + severity trend) − 1. Accidental damage: ${tbNum(1 + ep07Covers[0].freq_trend_pct / 100, 2)} × ${tbNum(1 + ep07Covers[0].sev_trend_pct / 100, 2)} = ${tbNum((1 + ep07Covers[0].freq_trend_pct / 100) * (1 + ep07Covers[0].sev_trend_pct / 100), 4)}, so ${ep07Sign(ep07Covers[0].loss_cost_trend_pct, 1)}.`,
      run: async (ctx) => {
        await ep07Reveal(ctx, ep07S3State.cols.lc, 120);
        await sceneFadeIn(ctx, ep07S3State.eq.note, 300);
        await formulaBuild(ctx, ep07S3State.eq.drawing, ep07S3State.eq.ids, { each: 150 });
      },
      more: `Trends multiply, they do not add: ${ep07Covers.map((c) => `${c.short.toLowerCase()} ${tbNum(1 + c.freq_trend_pct / 100, 2)} × ${tbNum(1 + c.sev_trend_pct / 100, 2)} → ${ep07Sign(c.loss_cost_trend_pct, 1)}`).join("; ")}. Adding the two percentages would give a slightly different answer.`,
    },
    {
      caption: `A cover's share times its trend is what it adds to the book: ${ep07Covers.map((c, i) => `${i ? (c.contribution_pts < 0 ? "− " : "+ ") : ""}${tbNum(Math.abs(c.contribution_pts), 1)}`).join(" ")} = ${tbNum(ep07Bk.trend_pct, 1)} points. The book's claims trend is ${ep07Sign(ep07Bk.trend_pct, 1)}.`,
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep07S3State.eq.drawing.group, 300);
        await sceneFadeOut(ctx, ep07S3State.eq.note, 200);
        await ep07Reveal(ctx, ep07S3State.cols.share, 100);
        await ep07Reveal(ctx, ep07S3State.cols.adds, 120);
        await sceneFadeIn(ctx, ep07S3State.total, 500);
      },
      more: `Accidental damage: ${ep07Covers[0].share_pct}% × ${ep07Sign(ep07Covers[0].loss_cost_trend_pct, 1)} = ${ep07Sign(ep07Covers[0].contribution_pts, 1)}. Bodily injury: ${ep07Covers[2].share_pct}% × ${ep07Sign(ep07Covers[2].loss_cost_trend_pct, 1)} = ${ep07Sign(ep07Covers[2].contribution_pts, 1)}. Theft falls but is only ${ep07Covers[3].share_pct}% of claims, so it takes just ${tbNum(-ep07Covers[3].contribution_pts, 1)} off. Total ${tbNum(ep07Bk.trend_pct, 1)}. The two big covers carry most of the movement.`,
    },
  ],
};

const ep07Sl = ep07F.slider;
const ep07SlAt = (v) => ep07Sl.rows.find((r) => r.trend_pct === v);
const ep07BarX = 150;
const ep07BarW = 1100;
const ep07S4State = { main: null, tiles: [], extra: null, extraLabel: null, line1: null, line2: null, group: null, ends: null, table: null, bar: null };

/** Show the book for a bodily-injury severity trend. */
function ep07S4Show(v) {
  const s = ep07S4State;
  const r = ep07SlAt(v);
  s.tiles[0].value.textContent = `${v}%`;
  s.tiles[1].value.textContent = `+${ep07Trim(r.claims_change_pct)}%`;
  s.tiles[2].value.textContent = tbPct(r.loss_ratio_pct);
  s.extra.setAttribute("width", Math.max(0, (ep07BarW * r.claims_change_pct) / 100));
  s.extraLabel.textContent = v ? `+${tbMoney(r.extra_claims)}` : "";
  s.line1.textContent = `${ep07Sl.share_pct}% of claims × ${v}% = +${ep07Trim(r.claims_change_pct)}% claims`;
  s.line2.textContent = `${tbPct(ep07Lr)} × ${tbNum(1 + r.claims_change_pct / 100, 4).replace(/0+$/, "").replace(/\.$/, "")} = ${tbPct(r.loss_ratio_pct)}`;
}

/** Scene 4 picture: three tiles, the claims bar with an extra slice, two lines of arithmetic. */
function ep07S4Setup(ctx) {
  ep07SetTones(ctx);
  const s = ep07S4State;
  const m = ctx.el("g", {});
  s.main = m;
  s.tiles = [["Bodily-injury severity trend", "cv2"], ["Book claims", "claims"], ["Book loss ratio", "plan"]].map(([label, tone], i) =>
    tbTile(ctx, m, { x: 150 + i * 450, y: 100, w: 400, h: 140, label, value: "", tone, size: 52 }));
  let left = ep07BarX;
  ep07Covers.forEach((c) => {
    const w = (c.share_pct / 100) * ep07BarW;
    ctx.el("rect", { x: left, y: 330, width: w - 3, height: 70, rx: 6, style: `fill: var(--tone-${c.tone})` }, m);
    if (c.key === ep07Sl.cover) sceneText(ctx, m, `${c.short} ${c.share_pct}%`, left + w / 2, 312, { anchor: "middle", size: 24, tone: c.tone });
    left += w;
  });
  s.extra = ctx.el("rect", { x: ep07BarX + ep07BarW, y: 330, width: 0, height: 70, rx: 4, style: "fill: var(--tone-cv2); stroke: var(--tone-plan); stroke-width: 3" }, m);
  s.extraLabel = sceneText(ctx, m, "", ep07BarX + ep07BarW + 12, 440, { size: 26, tone: "cv2" });
  s.line1 = sceneText(ctx, m, "", 150, 520, { size: 34 });
  s.line2 = sceneText(ctx, m, "", 150, 580, { size: 34, tone: "plan" });
  s.ends = ctx.el("g", {});
  sceneText(ctx, s.ends, "0%", 270, 656, { anchor: "end", size: 24, cls: "scene-note" });
  sceneText(ctx, s.ends, "20%", 1280, 656, { size: 24, cls: "scene-note" });
  s.group = ctx.el("g", {});
  ep07S4Show(10);
}

/** Episode 7, scene 4. */
export const ep07Scene4 = {
  id: "ep07-s4",
  title: "Slide one cover",
  kind: "film",
  setup: ep07S4Setup,
  beats: [
    {
      caption: `Your turn. Drag bodily injury's severity trend from 0% to 20% and watch the book's claims and loss ratio. Its ${ep07Sl.share_pct}% share of claims sets the effect.`,
      run: async (ctx) => {
        await ctx.ask({ type: "slider", root: ep07S4State.group, prompt: "Bodily-injury severity trend", x1: 300, x2: 1250, y: 645,
          min: 0, max: 20, step: 1, value: 10, format: (v) => `${v}%`,
          onChange: ep07S4Show, until: (v, visited) => visited.has(0) && visited.has(20), answer: 20 });
      },
      more: `Claims rise by (share of claims) × (severity trend). Bodily injury is ${ep07Sl.share_pct}% of claims, so a 10% trend adds ${ep07Sl.share_pct}% × 10% = ${ep07Trim(ep07SlAt(10).claims_change_pct)}% to the book's claims: ${tbMoney(ep07SlAt(10).extra_claims)} on top of ${tbMoney(ep07Covers[2].claims)}. With premium unchanged the loss ratio becomes ${tbPct(ep07Lr)} × ${tbNum(1 + ep07SlAt(10).claims_change_pct / 100, 3)} = ${tbPct(ep07SlAt(10).loss_ratio_pct)}.`,
    },
    {
      caption: `At 10%, claims rise ${ep07Trim(ep07SlAt(10).claims_change_pct)}%, not 10%, and the loss ratio goes from ${tbPct(ep07Lr)} to ${tbPct(ep07SlAt(10).loss_ratio_pct)}. A cover moves the book by its share of claims.`,
      run: async (ctx) => {
        ep07S4State.group.replaceChildren();
        ep07S4State.ends.style.opacity = "0";
        ep07S4Show(10);
        await ctx.animate(ep07S4State.tiles[2].group, [{ opacity: 1 }, { opacity: 0.5 }, { opacity: 1 }], { duration: 600 });
      },
    },
    {
      caption: "The same 10% severity trend on each cover: the bigger its share of claims, the more it moves the book. Accidental damage, at 40%, moves it most; theft and windscreen barely.",
      run: async (ctx) => {
        const s = ep07S4State;
        s.ends.style.opacity = "0";
        await sceneFadeOut(ctx, s.main, 300);
        s.table = ep07Table(ctx, ctx.root, { x: 150, y: 150, header: ["a 10% severity trend on", "share", "claims", "loss ratio"], cols: [0, 700, 920, 1150], gap: 70, size: 30,
          rows: ep07F.ten_percent.map((r) => [r.name, `${r.share_pct}%`, `+${ep07Trim(r.claims_change_pct)}%`, tbPct(r.loss_ratio_pct)]), tones: ep07Covers.map((c) => c.tone) });
        await sceneFadeIn(ctx, s.table.group, 600);
      },
      more: `Each row is share × 10% added to claims, then ${tbPct(ep07Lr)} × (1 + that). Accidental damage: ${ep07F.ten_percent[0].share_pct}% × 10% = ${ep07Trim(ep07F.ten_percent[0].claims_change_pct)}%, so ${tbPct(ep07F.ten_percent[0].loss_ratio_pct)}. Theft: ${ep07F.ten_percent[3].share_pct}% × 10% = ${ep07Trim(ep07F.ten_percent[3].claims_change_pct)}%, so ${tbPct(ep07F.ten_percent[3].loss_ratio_pct)}. Watch the trend, but weigh it by the share.`,
    },
  ],
};
