/**
 * scenes_squeeze.js — Episode 5, scenes 4-5: the showpiece. Two lines per policy, in units of
 * today's premium = 100: premium earning the rate (100 → 104 → 108) and claims plus running
 * costs inflating 10% a year; the margin between them shrinks (9.5 → 6.2 → 2.4). Then a
 * slider: the rate taken, moving the year-2 loss ratio.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbNum, tbPct, tbLineChart, tbTile } from "../shared/tiny_book_draw.js";
import { ep05Bar } from "./ep05_world.js";

const ep05Sq = bibleFigures.ep05.squeeze;
const ep05Rows = ep05Sq.rows;
const ep05Sl = bibleFigures.ep05.slider;
const ep05One = (v) => tbNum(v, 1);
const ep05SqState = { chart: null, band: null, marks: [], tiles: [], gap: null };

/** Scene 4 picture: the chart (lines hidden), margin band and labels hidden, three tiles hidden. */
function ep05SqSetup(ctx) {
  const pts = (key) => ep05Rows.map((r) => [r.year, r[key]]);
  ep05SqState.chart = tbLineChart(ctx, ctx.root, {
    x: 170, y: 110, w: 780, h: 460, xMin: 0, xMax: 2, yMin: 50, yMax: 115,
    xLabels: [[0, "Now"], [1, "Year 1"], [2, "Year 2"]], yLabels: [[60, "60"], [80, "80"], [100, "100"]],
    series: [{ points: pts("claims"), tone: "claims" }, { points: pts("premium"), tone: "premium" }, { points: pts("outgo"), tone: "expense", dash: "14 10" }],
  });
  const { px, py } = ep05SqState.chart;
  const band = ep05Rows.map((r) => `${px(r.year)},${py(r.premium)}`).concat([...ep05Rows].reverse().map((r) => `${px(r.year)},${py(r.outgo)}`));
  ep05SqState.band = ctx.el("polygon", { points: band.join(" "), style: "fill: var(--tone-profit); opacity: 0" });
  [["premium", "premium"], ["claims", "claims"], ["claims + running costs", "expense"], ["margin", "profit"]].forEach(([text, tone], i) => {
    sceneText(ctx, ctx.root, text, 170 + [0, 150, 280, 580][i], 70, { size: 24, tone });
  });
  ep05SqState.marks = ["claims", "premium", "margin"].map((key) => {
    const g = ctx.el("g", { style: "opacity: 0" });
    for (const r of ep05Rows) {
      const y = key === "margin" ? (py(r.premium) + py(r.outgo)) / 2 + 9 : key === "premium" ? py(r.premium) - 16 : py(r.claims) + 36;
      const outside = key === "margin" && r.year === 2;
      const x = px(r.year) + (r.year === 0 || outside ? 24 : r.year === 2 ? -24 : 0);
      const text = key === "premium" ? tbNum(r.premium, 0) : ep05One(r[key]);
      sceneText(ctx, g, text, x, y, { anchor: r.year === 0 || outside ? "start" : r.year === 2 ? "end" : "middle", size: key === "margin" ? 26 : 24, tone: key === "margin" ? "profit" : key });
    }
    return g;
  });
  sceneText(ctx, ctx.root, "per policy; today's premium = 100", 170, 660, { size: 20, cls: "scene-note" });
  ep05SqState.tiles = ep05Rows.map((r, i) => {
    const tile = tbTile(ctx, ctx.root, { x: 1060, y: 100 + i * 150, w: 440, h: 130, label: ["Loss ratio now", "Loss ratio, year 1", "Loss ratio, year 2"][i], value: tbPct(r.loss_ratio_pct), tone: "claims", size: 50 });
    tile.group.style.opacity = "0";
    return tile.group;
  });
  ep05SqState.gap = ctx.el("g", { style: "opacity: 0" });
  const gapLine = sceneText(ctx, ep05SqState.gap, `${tbNum(1 + ep05Sq.inflation_pct / 100, 2)} ÷ ${tbNum(ep05Rows[2].premium / 100, 2)} = ${tbNum(ep05Sq.gap_factor, 4)}`, 1280, 590, { anchor: "middle", size: 40 });
  gapLine.style.fill = "var(--colour-amber)";
  sceneText(ctx, ep05SqState.gap, `a gap of ${tbNum(ep05Sq.gap_pct, 2)}% a year`, 1280, 640, { anchor: "middle", size: 28 });
}

/** Episode 5, scene 4. */
export const ep05Scene4 = {
  id: "ep05-s4",
  title: "Two lines",
  kind: "film",
  setup: ep05SqSetup,
  beats: [
    {
      caption: `Claims inflation runs at ${tbNum(ep05Sq.inflation_pct, 0)}% a year. Of today's 100 of premium per policy, claims take ${ep05One(ep05Rows[0].claims)} now, then ${ep05One(ep05Rows[1].claims)}, then ${ep05One(ep05Rows[2].claims)}.`,
      run: async (ctx) => { await ep05SqState.chart.draw(0); await sceneFadeIn(ctx, ep05SqState.marks[0], 400); },
      more: `Claims inflation is the yearly rise in the cost of claims for the same policies, the loss-cost trend from the pricing course. At ${tbNum(ep05Sq.inflation_pct, 0)}% a year, claims of ${ep05One(ep05Rows[0].claims)} become ${ep05One(ep05Rows[0].claims)} × ${tbNum(ep05Rows[1].inflation_factor, 2)} = ${ep05One(ep05Rows[1].claims)}, then ${ep05One(ep05Rows[0].claims)} × ${tbNum(ep05Rows[2].inflation_factor, 2)} = ${ep05One(ep05Rows[2].claims)}. The ${tbNum(ep05Rows[2].inflation_factor, 2)} is ${tbNum(ep05Rows[1].inflation_factor, 2)} × ${tbNum(ep05Rows[1].inflation_factor, 2)}: inflation compounds.`,
    },
    {
      caption: `Premium earns the rate: +${tbNum(ep05Rows[1].premium - 100, 0)}% in year 1, +${tbNum(ep05Rows[2].premium - 100, 0)}% by year 2. Per policy it goes ${tbNum(ep05Rows[0].premium, 0)}, ${tbNum(ep05Rows[1].premium, 0)}, ${tbNum(ep05Rows[2].premium, 0)}.`,
      run: async (ctx) => { await ep05SqState.chart.draw(1); await sceneFadeIn(ctx, ep05SqState.marks[1], 400); },
    },
    {
      caption: `Add running costs, 30 of every 100 of premium. The margin between the lines shrinks: ${ep05One(ep05Rows[0].margin)}, then ${ep05One(ep05Rows[1].margin)}, then ${ep05One(ep05Rows[2].margin)}. That is a margin squeeze.`,
      run: async (ctx) => {
        await ep05SqState.chart.draw(2);
        await ctx.animate(ep05SqState.band, [{ opacity: 0 }, { opacity: 0.35 }], { duration: 700 });
        ep05SqState.band.style.opacity = "0.35";
        await sceneFadeIn(ctx, ep05SqState.marks[2], 400);
      },
      more: ep05Rows.map((r, i) => `${["Now", "Year 1", "Year 2"][i]}: premium ${ep05One(r.premium)} − claims ${ep05One(r.claims)} − running costs ${ep05One(r.costs)} = ${ep05One(r.margin)}.`)
        .concat(["A margin squeeze is the margin shrinking because costs rise faster than prices. Running costs are 30% of each year's premium, so they grow with it; claims grow faster."]).join("\n\n"),
    },
    {
      caption: `As loss ratios: ${tbPct(ep05Rows[0].loss_ratio_pct)} now, ${ep05One(ep05Rows[1].claims)} ÷ ${tbNum(ep05Rows[1].premium, 0)} = ${tbPct(ep05Rows[1].loss_ratio_pct)} in year 1, ${ep05One(ep05Rows[2].claims)} ÷ ${tbNum(ep05Rows[2].premium, 0)} = ${tbPct(ep05Rows[2].loss_ratio_pct)} in year 2.`,
      run: async (ctx) => { for (const t of ep05SqState.tiles) await sceneFadeIn(ctx, t, 350); },
      more: `The same figures as loss ratios: claims divided by premium. Year 1: ${ep05One(ep05Rows[1].claims)} ÷ ${tbNum(ep05Rows[1].premium, 0)} = ${tbPct(ep05Rows[1].loss_ratio_pct)}, which is ${tbPct(ep05Rows[0].loss_ratio_pct)} × ${tbNum(ep05Rows[1].inflation_factor, 2)} ÷ ${tbNum(ep05Rows[1].premium / 100, 2)}. Year 2: ${ep05One(ep05Rows[2].claims)} ÷ ${tbNum(ep05Rows[2].premium, 0)} = ${tbPct(ep05Rows[2].loss_ratio_pct)}, which is ${tbPct(ep05Rows[0].loss_ratio_pct)} × ${tbNum(ep05Rows[2].inflation_factor, 2)} ÷ ${tbNum(ep05Rows[2].premium / 100, 2)}, with no further rate.`,
    },
    {
      caption: `Rate adequacy asks whether rate keeps pace with claims inflation. Holding the loss ratio needs +${tbNum(ep05Sq.rate_needed_pct, 0)}% a year; ${tbNum(ep05Rows[2].premium - 100, 0)}% leaves a gap of ${tbNum(ep05Sq.gap_pct, 2)}% a year.`,
      run: (ctx) => sceneFadeIn(ctx, ep05SqState.gap, 500),
      more: `A rate is adequate when it covers the rise in claims cost, so the loss ratio holds. With claims up ${tbNum(ep05Sq.inflation_pct, 0)}% a year, premium must rise ${tbNum(ep05Sq.rate_needed_pct, 0)}% a year too. At ${tbNum(ep05Rows[2].premium - 100, 0)}%, claims outrun premium by ${tbNum(1 + ep05Sq.inflation_pct / 100, 2)} ÷ ${tbNum(ep05Rows[2].premium / 100, 2)} = ${tbNum(ep05Sq.gap_factor, 4)}: ${tbNum(ep05Sq.gap_pct, 2)}% a year, and that is once the rate is fully earned. In year 1, only ${tbNum(ep05Rows[1].premium - 100, 0)}% is earned, so the gap is wider.`,
    },
  ],
};

const ep05SlState = { prem: null, claims: null, lr: null, group: null, after: null, ends: null };
const ep05SlScale = 3.4;
const ep05SlRow = (r) => ep05Sl.rows.find((row) => row.rate_pct === r);

/** Draw the year-2 picture for a rate taken. */
function ep05SlShow(r) {
  const row = ep05SlRow(r);
  ep05SlState.prem.set(row.premium * ep05SlScale, tbNum(row.premium, 0));
  ep05SlState.lr.textContent = tbPct(row.lr2_pct);
  ep05SlState.lr.style.fill = row.lr2_pct <= ep05Rows[0].loss_ratio_pct ? "var(--tone-profit)" : "var(--tone-claims)";
}

/** Scene 5 picture: readout on the left, premium and claims bars on the right, at the 8% rate. */
function ep05SlSetup(ctx) {
  sceneText(ctx, ctx.root, "Loss ratio in year 2", 200, 150, { size: 32 });
  ep05SlState.ends = ctx.el("g", {});
  sceneText(ctx, ep05SlState.ends, "0%", 200, 615, { anchor: "middle", size: 22, cls: "scene-note" });
  sceneText(ctx, ep05SlState.ends, `${tbNum(ep05Sl.rows[ep05Sl.rows.length - 1].rate_pct, 0)}%`, 1000, 615, { anchor: "middle", size: 22, cls: "scene-note" });
  ep05SlState.lr = sceneText(ctx, ctx.root, "", 200, 270, { size: 110 });
  sceneText(ctx, ctx.root, `back to ${tbPct(ep05Rows[0].loss_ratio_pct)} holds the margin`, 200, 330, { size: 26, tone: "plan" });
  sceneText(ctx, ctx.root, "rate taken this year, fully earned by year 2", 200, 420, { size: 24, cls: "scene-note" });
  ctx.el("line", { class: "tb-axis", x1: 1080, y1: 560, x2: 1520, y2: 560 });
  ep05SlState.prem = ep05Bar(ctx, ctx.root, { x: 1110, base: 560, w: 160, tone: "premium", label: "premium" });
  ep05SlState.claims = ep05Bar(ctx, ctx.root, { x: 1330, base: 560, w: 160, tone: "claims", label: "claims" });
  ep05SlState.claims.set(ep05Sl.claims * ep05SlScale, ep05One(ep05Sl.claims));
  ep05SlShow(ep05Rows[2].premium - 100);
  ep05SlState.group = ctx.el("g", {});
  ep05SlState.after = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, ep05SlState.after, `${tbNum(ep05Sl.hold_rate_pct, 0)}% = ${tbNum(ep05Sl.two_year_factor, 2)} − 1`, 200, 580, { size: 48 }).style.fill = "var(--colour-amber)";
  sceneText(ctx, ep05SlState.after, `one ${tbNum(ep05Rows[2].premium - 100, 0)}% rise leaves ${tbPct(ep05Rows[2].loss_ratio_pct)}`, 200, 640, { size: 28, tone: "claims" });
}

/** Episode 5, scene 5. */
export const ep05Scene5 = {
  id: "ep05-s5",
  title: "Slide the rate",
  kind: "film",
  setup: ep05SlSetup,
  beats: [
    {
      caption: `Your turn. Drag the rate taken and watch the year-2 loss ratio. Find the rate that brings it back to ${tbPct(ep05Rows[0].loss_ratio_pct)}.`,
      run: async (ctx) => {
        await ctx.ask({ type: "slider", root: ep05SlState.group, prompt: "Rate taken", x1: 200, x2: 1000, y: 560, min: 0, max: 22, step: 1,
          value: ep05Rows[2].premium - 100, format: (v) => `${v}%`, onChange: ep05SlShow, until: (v) => v >= ep05Sl.hold_rate_pct, answer: ep05Sl.hold_rate_pct });
      },
      more: `Two years of claims inflation take claims to ${ep05One(ep05Sl.claims)} per 100 of today's premium. Premium in year 2 is 100 plus the rate taken. The loss ratio is claims ÷ premium: at ${tbNum(ep05Rows[2].premium - 100, 0)}%, ${ep05One(ep05Sl.claims)} ÷ ${tbNum(ep05Rows[2].premium, 0)} = ${tbPct(ep05Rows[2].loss_ratio_pct)}.`,
    },
    {
      caption: `It takes ${tbNum(ep05Sl.hold_rate_pct, 0)}%: two years of ${tbNum(ep05Sq.inflation_pct, 0)}% inflation compound to ${tbNum(ep05Rows[1].inflation_factor, 2)} × ${tbNum(ep05Rows[1].inflation_factor, 2)} = ${tbNum(ep05Sl.two_year_factor, 2)}. Rate must be taken every year just to stand still.`,
      run: async (ctx) => {
        ep05SlState.group.replaceChildren();
        ep05SlState.ends.style.opacity = "0";
        ep05SlShow(ep05Sl.hold_rate_pct);
        await sceneFadeIn(ctx, ep05SlState.after, 500);
      },
      more: `At ${tbNum(ep05Sl.hold_rate_pct, 0)}%: ${ep05One(ep05Sl.claims)} ÷ ${tbNum(ep05SlRow(ep05Sl.hold_rate_pct).premium, 0)} = ${tbPct(ep05SlRow(ep05Sl.hold_rate_pct).lr2_pct)}. One ${tbNum(ep05Rows[2].premium - 100, 0)}% rise against two years of inflation leaves ${tbPct(ep05Rows[2].loss_ratio_pct)}. Claims inflation never stops, so rate is not a one-off fix: it has to be taken, and earned through, every year.`,
    },
  ],
};
