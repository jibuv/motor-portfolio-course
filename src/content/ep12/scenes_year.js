/**
 * scenes_year.js — Episode 12, scene 4: forecasts and reforecasts. This year's plan (34,400 a
 * month) as a cumulative line, the year so far (six months on plan, then three at the September
 * level), and the reforecast to December if nothing changes.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbLineChart, tbTile } from "../shared/tiny_book_draw.js";
import { ep12Backdrop } from "./ep12_world.js";

const ep12Y = bibleFigures.ep12.year;
const ep12YearState = { chart: null, tiles: [] };

/** Cumulative points from monthly results, starting at zero. */
function ep12Cumulative(months, from = 0, start = 0) {
  const points = [[from, start]];
  let total = start;
  months.forEach((m, i) => { total += m; points.push([from + i + 1, total]); });
  return points;
}

/** Scene 4 picture: the chart with three lines (hidden) and three tiles (hidden). */
function ep12YearSetup(ctx) {
  ep12Backdrop(ctx);
  const plan = ep12Cumulative(Array(12).fill(ep12Y.plan_month));
  const actual = ep12Cumulative(ep12Y.months);
  const forecast = ep12Cumulative(Array(3).fill(ep12Y.months[8]), 9, ep12Y.ytd);
  const step = 100000;
  ep12YearState.chart = tbLineChart(ctx, ctx.root, {
    x: 200, y: 90, w: 860, h: 470, xMin: 0, xMax: 12, yMin: 0, yMax: 4.5 * step,
    series: [{ points: plan, tone: "plan", width: 4 }, { points: actual, tone: "premium", width: 6 }, { points: forecast, tone: "premium", width: 5, dash: "14 10" }],
    xLabels: [[0, "Jan"], [3, "Apr"], [6, "Jul"], [9, "Oct"], [12, "Dec"]],
    yLabels: [0, 1, 2, 3, 4].map((k) => [k * step, tbMoney(k * step)]),
  });
  ep12YearState.tiles = [
    { label: "Plan for the year", value: tbMoney(ep12Y.plan_year), tone: "plan" },
    { label: `Year to date (plan ${tbMoney(ep12Y.plan_ytd)})`, value: tbMoney(ep12Y.ytd), tone: "premium" },
    { label: `Reforecast (${tbMoney(ep12Y.reforecast_gap)})`, value: tbMoney(ep12Y.reforecast), tone: "premium" },
  ].map((t, i) => {
    const tile = tbTile(ctx, ctx.root, { x: 1130, y: 80 + i * 190, w: 400, h: 160, size: 50, ...t });
    tile.group.style.opacity = "0";
    return tile.group;
  });
}

/** Episode 12, scene 4. */
export const ep12Scene4 = {
  id: "ep12-s4",
  title: "Forecast and reforecast",
  kind: "film",
  setup: ep12YearSetup,
  beats: [
    {
      caption: "A forecast is today's best view of where the year will end. The plan stays fixed as the yardstick; the forecast moves as each month arrives.",
      run: async (ctx) => { await ep12YearState.chart.draw(0); await sceneFadeIn(ctx, ep12YearState.tiles[0], 400); },
      more: `This year's plan expects ${tbMoney(ep12Y.plan_month)} of result each month, ${tbMoney(ep12Y.plan_month)} × 12 = ${tbMoney(ep12Y.plan_year)} for the year: the pale line climbs steadily. The plan is set once and kept, so every month can be compared with the same yardstick. The forecast is a different thing: an honest estimate, updated as the year unfolds.`,
    },
    {
      caption: `This year ran on plan for six months, then three at ${tbMoney(ep12Y.months[8])} instead of ${tbMoney(ep12Y.plan_month)}. Year to date: ${tbMoney(ep12Y.ytd)} against ${tbMoney(ep12Y.plan_ytd)} planned.`,
      run: async (ctx) => { await ep12YearState.chart.draw(1); await sceneFadeIn(ctx, ep12YearState.tiles[1], 400); },
    },
    {
      caption: `A reforecast redoes the forecast, here each quarter. If nothing changes, the year ends at ${tbMoney(ep12Y.reforecast)}: ${tbMoney(-ep12Y.reforecast_gap)} short of plan.`,
      run: async (ctx) => { await ep12YearState.chart.draw(2); await sceneFadeIn(ctx, ep12YearState.tiles[2], 400); },
      more: `The simplest reforecast carries the latest month forward: ${tbMoney(ep12Y.ytd)} + 3 × ${tbMoney(ep12Y.months[8])} = ${tbMoney(ep12Y.reforecast)}, against the plan's ${tbMoney(ep12Y.plan_year)}: ${tbMoney(ep12Y.reforecast_gap)}. A real reforecast also builds in the actions already agreed, the reserving review and the season. Some teams keep a rolling forecast that always looks twelve months ahead.`,
    },
  ],
};
