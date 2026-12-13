/**
 * scenes_data.js — Episode 16, scene 2: data from the car. A connected car streams telematics data
 * to a hub; usage-based insurance turns it into a price; a slider moves a pay-as-you-drive price
 * with the distance driven; then the trap: if only the low-mileage half switches, the average
 * premium falls while claims do not. All figures are labelled "Illustration" (simulated).
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbNum, tbBars } from "../shared/tiny_book_draw.js";
import { ep16Backdrop, ep16Car, ep16Chip } from "./ep16_world.js";

const ep16P = bibleFigures.ep16.payd;
const ep16Scale = 1000 / 1800;
const ep16DState = { road: null, car: null, hub: null, bar: null, fixed: null, usage: null, eq: null, slider: null, perKm: null, bars3: null,
  flat3: null, ghostText: null, lowText: null, pair: null, low: null, avg: null, ghost: null, side: null, sideNodes: [] };
const ep16PRow = (km) => ep16P.rows.find((r) => r.km === km);

/** Put the pay-as-you-drive bar and its sum at a distance. */
function ep16DSet(km) {
  const prem = ep16PRow(km).premium;
  const usage = prem - ep16P.fixed;
  ep16DState.fixed.setAttribute("width", ep16P.fixed * ep16Scale - 3);
  ep16DState.usage.setAttribute("x", 300 + ep16P.fixed * ep16Scale);
  ep16DState.usage.setAttribute("width", Math.max(2, usage * ep16Scale));
  ep16DState.perKm.setAttribute("x", 300 + ep16P.fixed * ep16Scale + (usage * ep16Scale) / 2);
  ep16DState.perKm.style.opacity = usage * ep16Scale > 130 ? "1" : "0";
  ep16DState.eq.textContent = `${tbMoney(ep16P.fixed)} + ${tbNum(ep16P.per_km, 2)} × ${tbMoney(km)} km = ${tbMoney(prem)}`;
}

/** Scene 2: road, car, hub (hidden) and the pay-as-you-drive bar (hidden). */
function ep16S2Setup(ctx) {
  ep16Backdrop(ctx);
  ep16DState.road = ctx.el("line", { x1: 80, y1: 596, x2: 1520, y2: 596, style: "stroke: var(--colour-paper); stroke-width: 4; stroke-dasharray: 26 18; opacity: 0.5" });
  ep16DState.car = ctx.el("g", {});
  ep16Car(ctx, ep16DState.car, 170, 590, { scale: 1 });
  ep16DState.hub = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x: 1040, y: 100, width: 460, height: 190, rx: 18, class: "tb-panel" }, ep16DState.hub);
  sceneText(ctx, ep16DState.hub, "Telematics data", 1270, 150, { anchor: "middle", size: 32, tone: "evidence" });
  ["where", "when", "how fast", "how hard it brakes"].forEach((t, i) => {
    ep16Chip(ctx, ep16DState.hub, t, { x: 1055 + (i % 2) * 215, y: 170 + Math.floor(i / 2) * 56, w: 200, h: 46, size: 20 });
  });
  const g = ctx.el("g", { style: "opacity: 0" });
  ep16DState.bar = g;
  sceneText(ctx, g, "One young driver's yearly premium (Illustration)", 300, 100, { size: 26, cls: "scene-note" });
  ep16DState.fixed = ctx.el("rect", { x: 300, y: 124, width: 0, height: 80, rx: 10, style: "fill: var(--tone-expense)" }, g);
  ep16DState.usage = ctx.el("rect", { x: 300, y: 124, width: 0, height: 80, rx: 10, style: "fill: var(--tone-premium)" }, g);
  sceneText(ctx, g, "fixed", 300 + (ep16P.fixed * ep16Scale) / 2, 175, { anchor: "middle", size: 26 }).style.fill = "#14232B";
  ep16DState.perKm = sceneText(ctx, g, "distance", 0, 175, { anchor: "middle", size: 26 });
  ep16DState.perKm.style.fill = "#14232B";
  ep16DState.eq = sceneText(ctx, g, "", 300, 262, { size: 38 });
  ep16DSet(ep16P.base_km);
  ep16DState.slider = ctx.el("g", {});
}

/** Page 1: the car drives and data streams to the hub. */
async function ep16DStream(ctx) {
  const dots = [0, 1, 2, 3, 4].map((i) => ctx.el("circle", { cx: 300 + i * 90, cy: 480, r: 12, style: "fill: var(--colour-teal); opacity: 0" }));
  await sceneFadeIn(ctx, ep16DState.hub, 400);
  const drive = ctx.animate(ep16DState.car, [{ transform: "translateX(0px)" }, { transform: "translateX(560px)" }], { duration: 2400, easing: "ease-in-out" });
  await Promise.all(dots.map(async (d, i) => {
    await ctx.wait(i * 350);
    d.style.opacity = "1";
    await ctx.animate(d, [{ transform: "translate(0px, 0px)" }, { transform: `translate(${1270 - (300 + i * 90)}px, -300px)` }], { duration: 1100, easing: "ease-in" });
    d.style.opacity = "0";
  }));
  await drive;
  ep16DState.car.setAttribute("transform", "translate(560 0)");
  for (const d of dots) d.remove();
}

/** The fixed part, then the per-kilometre part, then the sum. */
async function ep16DBuild(ctx) {
  await sceneFadeOut(ctx, ep16DState.hub, 300);
  ep16DSet(ep16P.base_km);
  const w = ep16DState.usage.getAttribute("width");
  const fw = ep16DState.fixed.getAttribute("width");
  ep16DState.fixed.setAttribute("width", 0);
  ep16DState.usage.setAttribute("width", 0);
  await sceneFadeIn(ctx, ep16DState.bar, 200);
  await ctx.animate(ep16DState.fixed, [{ width: "0px" }, { width: `${fw}px` }], { duration: 600 });
  ep16DState.fixed.setAttribute("width", fw);
  await ctx.animate(ep16DState.usage, [{ width: "0px" }, { width: `${w}px` }], { duration: 600 });
  ep16DState.usage.setAttribute("width", w);
}

/** Three cases at once, against the flat price. */
function ep16DThree(ctx) {
  const rows = [5000, 10000, 15000].map((km) => ({ label: `${tbMoney(km)} km`, value: ep16PRow(km).premium, tone: "premium", text: tbMoney(ep16PRow(km).premium) }));
  ep16DState.bars3 = tbBars(ctx, ctx.root, { x: 260, y: 130, w: 800, h: 330, max: 1800, bars: rows });
  const y = 460 - (330 * ep16P.flat) / 1800;
  ep16DState.flat3 = ctx.el("g", { style: "opacity: 0" });
  ctx.el("line", { x1: 230, y1: y, x2: 1090, y2: y, style: "stroke: var(--tone-plan); stroke-width: 4; stroke-dasharray: 12 8" }, ep16DState.flat3);
  sceneText(ctx, ep16DState.flat3, `flat price today: ${tbMoney(ep16P.flat)}`, 1110, y + 8, { size: 26, tone: "plan" });
}

/** Two halves of the segment on a flat price; then the low half moves to pay-as-you-drive. */
function ep16DPair(ctx) {
  const base = 470;
  const h = (v) => (330 * v) / 1800;
  const g = ctx.el("g", { style: "opacity: 0" });
  ep16DState.pair = g;
  ctx.el("line", { class: "tb-axis", x1: 300, y1: base, x2: 900, y2: base }, g);
  ep16DState.low = ctx.el("rect", { x: 360, y: base - h(ep16P.flat), width: 200, height: h(ep16P.flat), rx: 8, style: "fill: var(--tone-premium)" }, g);
  ctx.el("rect", { x: 640, y: base - h(ep16P.flat), width: 200, height: h(ep16P.flat), rx: 8, style: "fill: var(--tone-premium)" }, g);
  const dark = (t) => { t.style.fill = "#14232B"; return t; };
  ep16DState.lowText = dark(sceneText(ctx, g, tbMoney(ep16P.flat), 460, base - 24, { anchor: "middle", size: 32 }));
  dark(sceneText(ctx, g, tbMoney(ep16P.flat), 740, base - 24, { anchor: "middle", size: 32 }));
  ep16DState.ghost = ctx.el("rect", { x: 640, y: base - h(ep16P.high_premium), width: 200, height: h(ep16P.high_premium - ep16P.flat), rx: 8,
    style: "fill: none; stroke: var(--tone-claims); stroke-width: 3; stroke-dasharray: 9 7; opacity: 0" }, g);
  sceneText(ctx, g, `${tbMoney(ep16P.low_km)} km a year`, 460, base + 36, { anchor: "middle", size: 24 });
  sceneText(ctx, g, `${tbMoney(ep16P.high_km)} km a year`, 740, base + 36, { anchor: "middle", size: 24 });
  ep16DState.ghostText = sceneText(ctx, g, `would pay ${tbMoney(ep16P.high_premium)}`, 740, base - h(ep16P.high_premium) - 12, { anchor: "middle", size: 22, tone: "claims" });
  ep16DState.ghostText.style.opacity = "0";
  ep16DState.avg = ctx.el("rect", { x: 320, y: base - h(ep16P.flat) - 2, width: 560, height: 4, style: "fill: var(--tone-plan)" }, g);
  ep16DState.side = ctx.el("g", { style: "opacity: 0" });
  sceneText(ctx, ep16DState.side, "Average premium", 1000, 210, { size: 26, cls: "scene-note" });
  ep16DState.sideNodes = [sceneText(ctx, ep16DState.side, tbMoney(ep16P.avg_flat), 1000, 270, { size: 52, tone: "premium" }),
    sceneText(ctx, ep16DState.side, "Loss ratio", 1000, 350, { size: 26, cls: "scene-note" }),
    sceneText(ctx, ep16DState.side, tbPct(ep16P.lr_before_pct), 1000, 410, { size: 52, tone: "claims" })];
  sceneText(ctx, ep16DState.side, `claims stay at ${tbMoney(ep16P.loss_cost)} a policy`, 1000, 460, { size: 22, cls: "scene-note" });
}

/** The low half switches: its bar drops, the average falls, the loss ratio rises. */
async function ep16DSwitch(ctx) {
  const base = 470;
  const h = (v) => (330 * v) / 1800;
  await sceneFadeIn(ctx, ep16DState.side, 300);
  await Promise.all([sceneFadeIn(ctx, ep16DState.ghost, 300), sceneFadeIn(ctx, ep16DState.ghostText, 300)]);
  await ctx.animate(ep16DState.low, [{ height: `${h(ep16P.flat)}px`, y: `${base - h(ep16P.flat)}px` }, { height: `${h(ep16P.low_premium)}px`, y: `${base - h(ep16P.low_premium)}px` }], { duration: 900, easing: "ease-in-out" });
  ep16DState.low.setAttribute("height", h(ep16P.low_premium));
  ep16DState.low.setAttribute("y", base - h(ep16P.low_premium));
  ep16DState.lowText.textContent = tbMoney(ep16P.low_premium);
  await ctx.animate(ep16DState.avg, [{ y: `${base - h(ep16P.flat) - 2}px` }, { y: `${base - h(ep16P.avg_after) - 2}px` }], { duration: 700 });
  ep16DState.avg.setAttribute("y", base - h(ep16P.avg_after) - 2);
  ep16DState.sideNodes[0].textContent = tbMoney(ep16P.avg_after);
  ep16DState.sideNodes[2].textContent = tbPct(ep16P.lr_after_pct);
}

/** Episode 16, scene 2. */
export const ep16Scene2 = {
  id: "ep16-s2",
  title: "Data from the car",
  kind: "film",
  setup: ep16S2Setup,
  beats: [
    {
      caption: "A connected car sends data over a network. Telematics is that data: where, when and how the car is driven, from a box, a phone or the car itself.",
      run: ep16DStream,
      more: "A connected car talks to the outside world through a built-in connection. Telematics is the data it, or a box or phone in it, collects: location, time of day, speed, braking, cornering. The data can feed pricing, claims (where and how an accident happened) and service. It also brings duties: customers must agree to its use, and it must be stored safely.",
    },
    {
      caption: `Usage-based insurance prices by how a car is used. Pay-as-you-drive is the simplest kind: a fixed part plus a price per kilometre. Illustration: ${tbMoney(ep16P.fixed)} + ${tbNum(ep16P.per_km, 2)} per km.`,
      run: ep16DBuild,
      more: `Usage-based insurance is any product where the price follows use or driving behaviour. Pay-as-you-drive uses distance only. In this illustration a young driver's price is a fixed ${tbMoney(ep16P.fixed)} plus ${tbNum(ep16P.per_km, 2)} per kilometre. At ${tbMoney(ep16P.base_km)} km that is ${tbMoney(ep16P.fixed)} + ${tbNum(ep16P.per_km, 2)} × ${tbMoney(ep16P.base_km)} = ${tbMoney(ep16P.fixed)} + ${tbMoney(ep16P.base_premium - ep16P.fixed)} = ${tbMoney(ep16P.base_premium)}, the young-driver segment's average premium. Other usage-based products price how a person drives (braking, speed) as well as how far.`,
    },
    {
      caption: `Move the distance. The price follows it: this driver pays ${tbMoney(ep16P.flat)} at ${tbMoney(ep16P.base_km)} km. Try ${tbMoney(ep16P.low_km)} km and ${tbMoney(ep16P.high_km)} km.`,
      run: async (ctx) => {
        const stops = ep16P.rows.map((r) => ({ value: r.km, label: r.km % 5000 === 0 ? tbMoney(r.km) : "" }));
        await ctx.ask({ type: "slider", root: ep16DState.slider, prompt: "Kilometres a year", x1: 300, x2: 1300, y: 420, min: 2000, max: 20000, step: 1000,
          value: ep16P.base_km, stops, format: (v) => `${tbMoney(v)} km`, onChange: (v) => ep16DSet(v),
          until: (v, seen) => seen.has(ep16P.low_km) && seen.has(ep16P.high_km), answer: ep16P.base_km });
      },
      more: `Each step is ${tbMoney(1000)} km, which adds ${tbNum(ep16P.per_km, 2)} × ${tbMoney(1000)} = ${tbMoney(ep16P.per_km * 1000)} to the price. At ${tbMoney(ep16P.low_km)} km: ${tbMoney(ep16P.fixed)} + ${tbMoney(ep16P.low_premium - ep16P.fixed)} = ${tbMoney(ep16P.low_premium)}. At ${tbMoney(ep16P.high_km)} km: ${tbMoney(ep16P.fixed)} + ${tbMoney(ep16P.high_premium - ep16P.fixed)} = ${tbMoney(ep16P.high_premium)}.`,
    },
    {
      caption: `Same segment, three prices: ${tbMoney(ep16P.low_premium)} at ${tbMoney(ep16P.low_km)} km, ${tbMoney(ep16P.flat)} at ${tbMoney(ep16P.base_km)}, ${tbMoney(ep16P.high_premium)} at ${tbMoney(ep16P.high_km)}. Against a flat ${tbMoney(ep16P.flat)}, low-mileage drivers pay less and high-mileage drivers more.`,
      run: async (ctx) => {
        await Promise.all([sceneFadeOut(ctx, ep16DState.bar, 300), sceneFadeOut(ctx, ep16DState.car, 300), sceneFadeOut(ctx, ep16DState.road, 300)]);
        ep16DState.slider.replaceChildren();
        ep16DThree(ctx);
        await ep16DState.bars3.grow(900);
        await sceneFadeIn(ctx, ep16DState.flat3, 400);
      },
    },
    {
      caption: `If only the low-mileage half switches, the average premium falls from ${tbMoney(ep16P.avg_flat)} to ${tbMoney(ep16P.avg_after)} while claims stay at ${tbMoney(ep16P.loss_cost)} a policy. The loss ratio rises from ${tbPct(ep16P.lr_before_pct)} to ${tbPct(ep16P.lr_after_pct)}.`,
      run: async (ctx) => {
        await Promise.all([sceneFadeOut(ctx, ep16DState.bars3.group, 300), sceneFadeOut(ctx, ep16DState.flat3, 300)]);
        ep16DPair(ctx);
        await sceneFadeIn(ctx, ep16DState.pair, 400);
        await ep16DSwitch(ctx);
      },
      more: [
        `Half the segment drives ${tbMoney(ep16P.low_km)} km and half ${tbMoney(ep16P.high_km)} km, all on the flat ${tbMoney(ep16P.flat)}: the average premium is ${tbMoney(ep16P.flat)}. The low-mileage half takes the new price of ${tbMoney(ep16P.low_premium)}; the high-mileage half stays on ${tbMoney(ep16P.flat)}, although its risk would cost ${tbMoney(ep16P.high_premium)}.`,
        `Average premium: (${tbMoney(ep16P.low_premium)} + ${tbMoney(ep16P.flat)}) ÷ 2 = ${tbMoney(ep16P.avg_after)}, ${tbPct(ep16P.drop_pct)} against ${tbMoney(ep16P.flat)}. Claims have not changed, so the loss ratio is ${tbMoney(ep16P.loss_cost)} ÷ ${tbMoney(ep16P.avg_after)} = ${tbPct(ep16P.lr_after_pct)}. Only the customers who gain choose the new product: adverse selection, again. Price the whole segment, not just the volunteers.`,
      ].join("\n\n"),
    },
  ],
};
