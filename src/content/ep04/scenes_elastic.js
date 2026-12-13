/**
 * scenes_elastic.js — Episode 4, scene 5 and decision 3: elasticity. A 1% price rise cuts
 * conversion about 3% (elasticity -3); the factor (1 + change) to the power -3 builds term by
 * term for -5% and +5%; a slider moves price from -5% to +5% and shows conversion, sales and
 * margin; the decision is a 5% cut in the thinnest segment.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbPct, tbTile, tbArrow } from "../shared/tiny_book_draw.js";
import { fRow, fNum, fOp, fText, fSup, fParen } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaHide, formulaBuild } from "../../interfaces/formula/formula_draw.js";
import { ep04Say, ep04Bar } from "./ep04_world.js";

const ep04ElSl = bibleFigures.ep04.slider;
const ep04ElStop = (c) => ep04ElSl.stops.find((s) => s.change_pct === c);
const ep04ElState = { tiles: null, count: null, bars: {}, forms: {}, chart: null };
const ep04ElSign = (v) => (v > 0 ? `+${v}%` : v < 0 ? `−${-v}%` : "0%");

/** The conversion formula for one price change, ready to build part by part. */
function ep04ElForm(ctx, key, change) {
  const stop = ep04ElStop(change);
  const ids = ["lhs", "eq", "base", "x", "pow", "eq2", "base2", "x2", "factor", "eq3", "result"].map((id) => key + id);
  const inner = fRow([fNum("1"), fOp(change < 0 ? "−" : "+"), fNum(tbNum(Math.abs(change) / 100, 2))]);
  const items = [fText("conversion", { id: ids[0] }), fOp("=", { id: ids[1] }), fNum(tbPct(ep04ElSl.base_conversion_pct), { id: ids[2] }),
    fOp("×", { id: ids[3] }), fSup(fParen(inner), fNum(tbNum(ep04ElSl.elasticity, 0)), { id: ids[4] }), fOp("=", { id: ids[5] }),
    fNum(tbPct(ep04ElSl.base_conversion_pct), { id: ids[6] }), fOp("×", { id: ids[7] }), fNum(tbNum(stop.factor, 3), { id: ids[8] }),
    fOp("=", { id: ids[9] }), fNum(tbPct(stop.conversion_pct, 2), { id: ids[10], tone: change < 0 ? "profit" : "claims" })];
  const drawing = formulaDraw(ctx, fRow(items), { x: 800, y: 560, size: 40, align: "centre" });
  formulaHide(drawing, ids);
  return { drawing, ids };
}

/** Scene 5 picture, first half: the +1% tiles, the three conversion bars and two formulas, all hidden. */
function ep04ElSetup(ctx) {
  const one = ep04ElStop(1);
  const g = ctx.el("g", { style: "opacity: 0" });
  tbTile(ctx, g, { x: 220, y: 140, w: 380, h: 150, label: "Price", value: ep04ElSign(1), tone: "premium", size: 60 });
  tbArrow(ctx, g, 630, 215, 880, 215, "plan");
  ep04ElState.count = tbTile(ctx, g, { x: 910, y: 140, w: 470, h: 150, label: "Conversion", value: tbPct(ep04ElSl.base_conversion_pct, 2), tone: "premium", size: 60 }).value;
  ep04Say(ctx, g, `about ${tbNum(ep04ElSl.elasticity, 0)}%: ${tbPct(ep04ElSl.base_conversion_pct, 2)} × ${tbNum(one.factor, 3)} = ${tbPct(one.conversion_pct, 2)}`, 800, 400, { size: 36, anchor: "middle", colour: "ember" });
  ep04ElState.tiles = g;
  const chart = ctx.el("g", { style: "opacity: 0" });
  ep04ElState.chart = chart;
  ctx.el("line", { class: "tb-axis", x1: 380, y1: 430, x2: 1220, y2: 430 }, chart);
  const spec = [[-5, 480, "price −5%"], [0, 720, "today"], [5, 960, "price +5%"]];
  for (const [c, x, label] of spec) {
    const bar = ep04Bar(ctx, chart, { x, base: 430, w: 160, fill: c === 0 ? "var(--tone-premium)" : c < 0 ? "var(--colour-amber)" : "var(--colour-ember)", label });
    bar.value.style.fontSize = "30px";
    ep04ElState.bars[c] = bar;
  }
  ep04ElState.forms.down = ep04ElForm(ctx, "ep04dn", -5);
  ep04ElState.forms.up = ep04ElForm(ctx, "ep04up", 5);
}

/** Grow one conversion bar (80 units of height per 1% of conversion). */
async function ep04ElGrow(ctx, change) {
  const bar = ep04ElState.bars[change];
  const conv = change === 0 ? ep04ElSl.base_conversion_pct : ep04ElStop(change).conversion_pct;
  await bar.grow(conv * 80, tbPct(conv, 2));
}

/** Episode 4, scene 5. */
export const ep04Scene5 = {
  id: "ep04-s5",
  title: "Elasticity",
  kind: "film",
  setup: ep04ElSetup,
  beats: [
    {
      caption: `Elasticity says how strongly sales react to price. At ${tbNum(ep04ElSl.elasticity, 0)}, a 1% price rise cuts conversion by about 3%: from ${tbPct(ep04ElSl.base_conversion_pct, 2)} to ${tbPct(ep04ElStop(1).conversion_pct, 2)}.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep04ElState.tiles, 500);
        await ctx.countTo(ep04ElState.count, ep04ElSl.base_conversion_pct, ep04ElStop(1).conversion_pct, 900, (v) => tbPct(v, 2));
      },
      more: `Elasticity is the rule of thumb linking a price change to the change in sales. Here it is ${tbNum(ep04ElSl.elasticity, 0)}: the minus sign means price and sales move in opposite directions, and the 3 means sales move about three times as much, in percent. A 1% rise multiplies conversion by ${tbNum(ep04ElStop(1).factor, 3)}: ${tbPct(ep04ElSl.base_conversion_pct, 2)} × ${tbNum(ep04ElStop(1).factor, 3)} = ${tbPct(ep04ElStop(1).conversion_pct, 2)}, a fall of about 3% (of 3.00%, not 3 points). The ${tbNum(ep04ElSl.elasticity, 0)} is illustrative: real elasticities differ by segment and channel, and are measured, not assumed.`,
    },
    {
      caption: `Cut the price 5% and conversion is ${tbPct(ep04ElSl.base_conversion_pct, 1)} × (1 − 0.05) to the power ${tbNum(ep04ElSl.elasticity, 0)} = ${tbPct(ep04ElSl.base_conversion_pct, 1)} × ${tbNum(ep04ElStop(-5).factor, 3)} = ${tbPct(ep04ElStop(-5).conversion_pct, 2)}.`,
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep04ElState.tiles, 300);
        await sceneFadeIn(ctx, ep04ElState.chart, 300);
        await ep04ElGrow(ctx, 0);
        await ep04ElGrow(ctx, -5);
        await formulaBuild(ctx, ep04ElState.forms.down.drawing, ep04ElState.forms.down.ids, { each: 260 });
      },
      more: `A power of ${tbNum(ep04ElSl.elasticity, 0)} means one divided by the cube. (1 − 0.05) = 0.95, and 0.95 × 0.95 × 0.95 = ${tbNum(ep04ElSl.cube_down, 4)}. So 0.95 to the power ${tbNum(ep04ElSl.elasticity, 0)} is 1 ÷ ${tbNum(ep04ElSl.cube_down, 4)} = ${tbNum(ep04ElStop(-5).factor, 3)}. Conversion becomes ${tbPct(ep04ElSl.base_conversion_pct, 1)} × ${tbNum(ep04ElStop(-5).factor, 3)} = ${tbPct(ep04ElStop(-5).conversion_pct, 2)}. Cutting 5% lifts conversion by ${tbNum((ep04ElStop(-5).factor - 1) * 100, 1)}%, more than the 15% that "3 times 5" suggests, because the cube grows faster than a straight line.`,
    },
    {
      caption: `Raise the price 5% and it is ${tbPct(ep04ElSl.base_conversion_pct, 1)} × (1 + 0.05) to the power ${tbNum(ep04ElSl.elasticity, 0)} = ${tbPct(ep04ElSl.base_conversion_pct, 1)} × ${tbNum(ep04ElStop(5).factor, 3)} = ${tbPct(ep04ElStop(5).conversion_pct, 2)}.`,
      run: async (ctx) => {
        ep04ElState.forms.down.drawing.group.style.opacity = "0";
        await ep04ElGrow(ctx, 5);
        await formulaBuild(ctx, ep04ElState.forms.up.drawing, ep04ElState.forms.up.ids, { each: 260 });
      },
      more: `Now (1 + 0.05) = 1.05, and 1.05 × 1.05 × 1.05 = ${tbNum(ep04ElSl.cube_up, 4)}. So 1.05 to the power ${tbNum(ep04ElSl.elasticity, 0)} is 1 ÷ ${tbNum(ep04ElSl.cube_up, 4)} = ${tbNum(ep04ElStop(5).factor, 3)}. Conversion becomes ${tbPct(ep04ElSl.base_conversion_pct, 1)} × ${tbNum(ep04ElStop(5).factor, 3)} = ${tbPct(ep04ElStop(5).conversion_pct, 2)}, a fall of ${tbNum((1 - ep04ElStop(5).factor) * 100, 1)}%. The cut and the rise are not mirror images: the factors ${tbNum(ep04ElStop(-5).factor, 3)} and ${tbNum(ep04ElStop(5).factor, 3)} are not the same distance from 1.`,
    },
  ],
};
