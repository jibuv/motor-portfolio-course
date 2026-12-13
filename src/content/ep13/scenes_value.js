/**
 * scenes_value.js — Episode 13, scenes 3 and 4. Customer lifetime value built from margin,
 * expected years and the cost of winning (with a retention slider the learner drives), then the
 * cohort of one year's 2,100 new customers followed over six years of renewals.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbNum, tbTile } from "../shared/tiny_book_draw.js";
import { ep13Backdrop, ep13Plum, ep13Sum } from "./ep13_world.js";

const ep13V = bibleFigures.ep13;
const ep13VCv = ep13V.customer_value;
const ep13VA = ep13VCv.cases[0];
const ep13VB = ep13VCv.cases[1];
const ep13Table = ep13V.retention_rows;
const ep13VRow = (r) => ep13Table.find((x) => x.retention_pct === r);
const ep13U = 0.8;
const ep13X0 = 300;
const ep13S3 = { f: null, sum1: null, sum2: null, bar: null, tiles: [], slider: null, over: null, texts: {}, cmp: null };

/** Put the bar, tiles and labels at one retention. */
function ep13S3Show(r) {
  const row = ep13VRow(r);
  const cac = ep13VCv.acquisition_cost;
  ep13S3.base.setAttribute("width", row.stream * ep13U);
  ep13S3.plum.setAttribute("width", cac * ep13U);
  ep13S3.gain.setAttribute("x", ep13X0 + cac * ep13U);
  ep13S3.gain.setAttribute("width", (row.stream - cac) * ep13U);
  ep13S3.texts.stream.textContent = `Margin stream: ${tbMoney(row.stream)}`;
  ep13S3.texts.value.textContent = `Customer value: ${tbMoney(row.value)}`;
  ep13S3.tiles[0].value.textContent = tbNum(row.expected_years, 2);
  ep13S3.tiles[1].value.textContent = tbMoney(row.stream);
  ep13S3.tiles[2].value.textContent = tbMoney(row.value);
}

/** Scene 3 picture: formula rows, bar, tiles and slider track. */
function ep13S3Setup(ctx) {
  ep13Backdrop(ctx);
  ep13S3.sum1 = ep13Sum(ctx, "s3a", [String(ep13VCv.margin), "×", tbNum(ep13VA.expected_years, 2), "=", tbMoney(ep13VA.margin_stream)], { x: 560, y: 160, size: 50, tone: "premium" });
  ep13S3.sum2 = ep13Sum(ctx, "s3b", [tbMoney(ep13VA.margin_stream), "−", String(ep13VCv.acquisition_cost), "=", tbMoney(ep13VA.value)], { x: 560, y: 245, size: 50 });
  ep13S3.tiles = [["Expected years", "5"], ["Margin stream", "0"], ["Customer value", "0"]].map(([label, value], i) => {
    const t = tbTile(ctx, ctx.root, { x: 240 + i * 395, y: 110, w: 330, h: 150, size: 56, label, value, tone: ["plan", "premium", "profit"][i] });
    t.group.style.opacity = "0";
    return t;
  });
  ep13S3.bar = ctx.el("g", { style: "opacity: 0" });
  ep13S3.base = ctx.el("rect", { x: ep13X0, y: 350, width: 0, height: 70, rx: 10, style: "fill: var(--tone-premium)" }, ep13S3.bar);
  ep13S3.gain = ctx.el("rect", { x: ep13X0, y: 350, width: 0, height: 70, style: "fill: var(--tone-profit); opacity: 0" }, ep13S3.bar);
  ep13S3.plum = ctx.el("rect", { x: ep13X0, y: 350, width: 0, height: 70, rx: 10, style: `${ep13Plum}; opacity: 0` }, ep13S3.bar);
  ep13S3.texts.stream = sceneText(ctx, ep13S3.bar, "", ep13X0, 336, { size: 30, tone: "premium" });
  ep13S3.texts.value = sceneText(ctx, ep13S3.bar, "", ep13X0, 476, { size: 30, tone: "profit", cls: "scene-label" });
  ep13S3.texts.value.style.opacity = "0";
  ep13S3.texts.cost = sceneText(ctx, ep13S3.bar, `Cost to win: ${tbMoney(ep13VCv.acquisition_cost)}`, 780, 476, { size: 28 });
  ep13S3.texts.cost.style.fill = "var(--colour-plum)";
  ep13S3.texts.cost.style.opacity = "0";
  ep13S3Show(ep13VA.retention_pct);
  ep13S3.lab = sceneText(ctx, ctx.root, "Retention", 80, 608, { size: 26, tone: "premium" });
  ep13S3.lab.style.opacity = "0";
  ep13S3.slider = ctx.el("g", {});
  ep13S3.cmp = ctx.el("g", { style: "opacity: 0" });
  [[ep13VA, 150], [ep13VB, 330]].forEach(([c, y]) => {
    const parts = [["margin stream", c.margin_stream, "premium", 0], ["customer value", c.value, "profit", 78]];
    parts.forEach(([name, v, tone, dy]) => {
      sceneText(ctx, ep13S3.cmp, `${c.retention_pct}% ${name}`, 440, y + dy + 40, { anchor: "end", size: 28 });
      ctx.el("rect", { x: 460, y: y + dy, width: v * 0.85, height: 56, rx: 10, style: `fill: var(--tone-${tone})` }, ep13S3.cmp);
      sceneText(ctx, ep13S3.cmp, tbMoney(v), 480 + v * 0.85, y + dy + 40, { size: 30, tone });
    });
  });
  sceneText(ctx, ep13S3.cmp, `+${ep13VCv.stream_uplift_pct}%`, 1160, 230, { size: 52, tone: "premium" });
  sceneText(ctx, ep13S3.cmp, `+${ep13VCv.value_uplift_pct}%`, 1160, 408, { size: 52, tone: "profit" });
  sceneText(ctx, ep13S3.cmp, `${ep13VA.retention_pct}% to ${ep13VB.retention_pct}% retention`, 800, 110, { anchor: "middle", size: 32 });
}

/** Episode 13, scene 3. */
export const ep13Scene3 = {
  id: "ep13-s3",
  title: "Customer lifetime value",
  kind: "film",
  setup: ep13S3Setup,
  beats: [
    {
      caption: `Customer lifetime value is what a customer is worth over all their years. First the margin stream: ${ep13VCv.margin} a year × ${tbNum(ep13VA.expected_years, 2)} expected years = ${tbMoney(ep13VA.margin_stream)}.`,
      run: async (ctx) => {
        await ep13S3.sum1.build(ctx);
        await sceneFadeIn(ctx, ep13S3.bar, 400);
      },
      more: `The margin stream is the total margin we expect from one customer: the yearly margin multiplied by the expected years. At ${ep13VA.retention_pct}% retention that is ${ep13VCv.margin} × ${tbNum(ep13VA.expected_years, 2)} = ${tbMoney(ep13VA.margin_stream)}, which is the same as ${ep13VCv.margin} ÷ (1 − ${tbNum(ep13VA.retention_pct / 100, 2)}).`,
    },
    {
      caption: `Winning the customer cost ${tbMoney(ep13VCv.acquisition_cost)} first. Customer lifetime value = ${tbMoney(ep13VA.margin_stream)} − ${tbMoney(ep13VCv.acquisition_cost)} = ${tbMoney(ep13VA.value)}.`,
      run: async (ctx) => {
        await ep13S3.sum2.build(ctx);
        for (const n of [ep13S3.plum, ep13S3.gain, ep13S3.texts.cost, ep13S3.texts.value]) await sceneFadeIn(ctx, n, 350);
      },
    },
    {
      caption: `Drag retention from ${ep13V.slider_from}% to ${ep13V.slider_to}% and watch expected years, the margin stream and the value respond.`,
      run: async (ctx) => {
        await Promise.all([sceneFadeOut(ctx, ep13S3.sum1.drawing.group, 300), sceneFadeOut(ctx, ep13S3.sum2.drawing.group, 300)]);
        for (const t of ep13S3.tiles) await sceneFadeIn(ctx, t.group, 250);
        await sceneFadeIn(ctx, ep13S3.lab, 200);
        ep13S3Show(ep13VA.retention_pct);
        const stops = ep13Table.map((r) => ({ value: r.retention_pct, label: r.retention_pct % 5 === 0 ? `${r.retention_pct}%` : "" }));
        await ctx.ask({ type: "slider", root: ep13S3.slider, prompt: "Retention", x1: 420, x2: 1200, y: 600, min: ep13V.slider_from, max: ep13V.slider_to, step: 1, value: ep13VA.retention_pct,
          stops, format: (v) => `${v}%`, onChange: (v) => ep13S3Show(v), until: (v, seen) => seen.has(ep13V.slider_from) && seen.has(ep13V.slider_to), answer: ep13VA.retention_pct });
        ep13S3Show(ep13VA.retention_pct);
      },
      more: `Each step rebuilds the sum: margin stream = ${ep13VCv.margin} ÷ (1 − retention), value = stream − ${ep13VCv.acquisition_cost}. At ${ep13V.slider_from}% the stream is ${tbMoney(ep13VRow(ep13V.slider_from).stream)} and the value ${tbMoney(ep13VRow(ep13V.slider_from).value)}; at ${ep13V.slider_to}% they are ${tbMoney(ep13VRow(ep13V.slider_to).stream)} and ${tbMoney(ep13VRow(ep13V.slider_to).value)}. The curve bends upwards: each extra point is worth more than the last.`,
    },
    {
      caption: `Five points of retention, ${ep13VA.retention_pct}% to ${ep13VB.retention_pct}%, lift the margin stream ${ep13VCv.stream_uplift_pct}% but the value ${ep13VCv.value_uplift_pct}%, because the cost of winning does not grow.`,
      run: async (ctx) => {
        ep13S3.slider.replaceChildren();
        await Promise.all([sceneFadeOut(ctx, ep13S3.lab, 200), sceneFadeOut(ctx, ep13S3.bar, 300), ...ep13S3.tiles.map((t) => sceneFadeOut(ctx, t.group, 300))]);
        await sceneFadeIn(ctx, ep13S3.cmp, 500);
      },
      more: `Stream: ${tbMoney(ep13VB.margin_stream)} ÷ ${tbMoney(ep13VA.margin_stream)} = ${tbNum(ep13VB.margin_stream / ep13VA.margin_stream, 3)}, so +${ep13VCv.stream_uplift_pct}%. Value: ${tbMoney(ep13VB.value)} ÷ ${tbMoney(ep13VA.value)} = ${tbNum(ep13VB.value / ep13VA.value, 3)}, so +${ep13VCv.value_uplift_pct}%. Both gain ${tbMoney(ep13VB.margin_stream - ep13VA.margin_stream)} in money, but the value starts from a smaller base once the ${tbMoney(ep13VCv.acquisition_cost)} is taken off, so the same gain is a bigger share of it.`,
    },
  ],
};

const ep13Co = ep13V.cohort;
const ep13S4 = { head: [], rows: [], foot: [] };
const ep13Cols = { tenure: 130, bar: 220, count: 640, margin: 1010, cum: 1240, net: 1470 };
const ep13VRowY = (i) => 205 + i * 62;

/** Scene 4 picture: a header and six hidden table rows. */
function ep13S4Setup(ctx) {
  ep13Backdrop(ctx);
  const head = (text, x, anchor, k) => { const n = sceneText(ctx, ctx.root, text, x, 150, { anchor, size: 24, cls: "scene-note" }); n.style.opacity = "0"; ep13S4.head[k] = n; };
  head("Tenure (year)", ep13Cols.tenure, "middle", 0);
  head("Customers still here", ep13Cols.bar, "start", 1);
  head("Margin that year", ep13Cols.margin, "end", 2);
  head("Margin so far", ep13Cols.cum, "end", 3);
  head("After winning cost", ep13Cols.net, "end", 4);
  const scale = 400 / ep13Co.n;
  ep13S4.rows = ep13Co.rows.map((r, i) => {
    const y = ep13VRowY(i);
    const mk = () => ctx.el("g", { style: "opacity: 0" });
    const a = mk(); const b = mk(); const c = mk();
    sceneText(ctx, a, String(r.tenure), ep13Cols.tenure, y, { anchor: "middle", size: 32 });
    ctx.el("rect", { x: ep13Cols.bar, y: y - 32, width: r.customers * scale, height: 40, rx: 8, style: "fill: var(--tone-premium)" }, a);
    sceneText(ctx, a, tbMoney(r.customers), ep13Cols.count, y, { size: 30, tone: "premium" });
    sceneText(ctx, b, tbMoney(r.margin), ep13Cols.margin, y, { anchor: "end", size: 30, tone: "profit" });
    sceneText(ctx, b, tbMoney(r.cumulative), ep13Cols.cum, y, { anchor: "end", size: 30 });
    sceneText(ctx, c, tbMoney(r.net), ep13Cols.net, y, { anchor: "end", size: 30, tone: r.net < 0 ? "claims" : "profit" });
    return { a, b, c };
  });
  const f1 = sceneText(ctx, ctx.root, `Winning ${tbMoney(ep13Co.n)} customers cost ${tbMoney(ep13Co.n)} × ${ep13VCv.acquisition_cost} = ${tbMoney(ep13Co.acquisition_total)}`, 800, 590, { anchor: "middle", size: 30 });
  const f2 = sceneText(ctx, ctx.root, `Six years banked ${tbMoney(ep13Co.rows[5].net)}: ${ep13Co.share_pct}% of the full ${tbMoney(ep13Co.full_value)} (${tbMoney(ep13Co.n)} × ${tbMoney(ep13VA.value)})`, 800, 632, { anchor: "middle", size: 30, tone: "profit" });
  f1.style.opacity = "0"; f2.style.opacity = "0";
  ep13S4.foot = [f1, f2];
}

/** Episode 13, scene 4. */
export const ep13Scene4 = {
  id: "ep13-s4",
  title: "A cohort over time",
  kind: "film",
  setup: ep13S4Setup,
  beats: [
    {
      caption: `A cohort is every customer who joined in the same year. This year's ${tbMoney(ep13Co.n)} new customers are one cohort. Tenure is how long a customer has stayed; all start at year one.`,
      run: async (ctx) => { for (const h of ep13S4.head.slice(0, 2)) await sceneFadeIn(ctx, h, 200); await sceneFadeIn(ctx, ep13S4.rows[0].a, 500); },
      more: `Counting this year's ${tbMoney(ep13Co.n)} new sales as one group lets you follow them as they age. Comparing cohorts, rather than the whole book at once, shows whether newer customers behave like older ones: the book's overall retention mixes customers of every tenure together.`,
    },
    {
      caption: `At ${ep13Co.retention_pct}% retention ${tbMoney(ep13Co.rows[1].customers)} renew into tenure 2, then ${tbMoney(ep13Co.rows[2].customers)}, ${tbMoney(ep13Co.rows[3].customers)}, ${tbMoney(ep13Co.rows[4].customers)} and ${tbMoney(ep13Co.rows[5].customers)}.`,
      run: async (ctx) => { for (const r of ep13S4.rows.slice(1)) await sceneFadeIn(ctx, r.a, 450); },
      more: `Each year keeps ${ep13Co.retention_pct}% of the year before, rounded to whole customers: ${tbMoney(ep13Co.rows[0].customers)} × 0.80 = ${tbMoney(ep13Co.rows[1].customers)}; × 0.80 = ${tbMoney(ep13Co.rows[2].customers)}; then ${tbMoney(ep13Co.rows[3].customers)}, ${tbMoney(ep13Co.rows[4].customers)} and ${tbMoney(ep13Co.rows[5].customers)} (each rounded to a whole customer). After five renewals under a third of the cohort is left.`,
    },
    {
      caption: `Each customer leaves ${ep13VCv.margin} a year, so the cohort's margin shrinks with it: ${tbMoney(ep13Co.rows[0].margin)} in year one, ${tbMoney(ep13Co.rows[5].margin)} in year six.`,
      run: async (ctx) => { for (const h of ep13S4.head.slice(2, 4)) await sceneFadeIn(ctx, h, 200); for (const r of ep13S4.rows) await sceneFadeIn(ctx, r.b, 300); },
      more: `Margin that year = customers × ${ep13VCv.margin}: ${tbMoney(ep13Co.rows[0].customers)} × ${ep13VCv.margin} = ${tbMoney(ep13Co.rows[0].margin)}, and ${tbMoney(ep13Co.rows[5].customers)} × ${ep13VCv.margin} = ${tbMoney(ep13Co.rows[5].margin)}. The last column adds the years up: after two years ${tbMoney(ep13Co.rows[0].margin)} + ${tbMoney(ep13Co.rows[1].margin)} = ${tbMoney(ep13Co.rows[1].cumulative)}.`,
    },
    {
      caption: `Take off the ${tbMoney(ep13Co.acquisition_total)} spent winning them. Six years bank ${tbMoney(ep13Co.rows[5].net)}, ${ep13Co.share_pct}% of the cohort's full value of ${tbMoney(ep13Co.full_value)}; the survivors earn the rest.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep13S4.head[4], 200); for (const r of ep13S4.rows) await sceneFadeIn(ctx, r.c, 300); for (const f of ep13S4.foot) await sceneFadeIn(ctx, f, 400); },
      more: `Net so far = margin so far − ${tbMoney(ep13Co.acquisition_total)}. After year one: ${tbMoney(ep13Co.rows[0].cumulative)} − ${tbMoney(ep13Co.acquisition_total)} = ${tbMoney(ep13Co.rows[0].net)}, because ${ep13VCv.margin} a year more than covers the ${ep13VCv.acquisition_cost} to win each customer. The full value is ${tbMoney(ep13Co.n)} × ${tbMoney(ep13VA.value)} = ${tbMoney(ep13Co.full_value)}; ${tbMoney(ep13Co.rows[5].net)} ÷ ${tbMoney(ep13Co.full_value)} = ${ep13Co.share_pct}%.`,
    },
  ],
};
