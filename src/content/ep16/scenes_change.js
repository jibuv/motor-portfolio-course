/**
 * scenes_change.js — Episode 16, scenes 1 and 3: how structural change lands on the numbers the
 * course already uses. Scene 1: four boxes (how often, what each costs, who, how they buy), then
 * electric vehicles pushing on the average claim and ADAS and autonomous features pulling on
 * frequency. Scene 3: climate volatility on the plan, and who holds the policy when ownership
 * changes. Unsized arrows and dashed chips mean "direction known, size to be measured".
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbBars, tbArrow } from "../shared/tiny_book_draw.js";
import { ep16Backdrop, ep16Car, ep16Chip } from "./ep16_world.js";

const ep16Sc12 = bibleFigures.ep12.scenarios;
const ep16BoxText = [["Frequency", "how often claims happen"], ["Average claim", "what each one costs"],
  ["Mix", "who the customers are"], ["Channel", "how they buy"]];
const ep16ChState = { boxes: [], evChips: [], arrow: null, note: null, adasChips: [], adasArrow: null, sensor: null, last: null };

/** A dashed chip: direction known, size not. */
function ep16Dashed(ctx, text, x, y, w, tone) {
  const g = ctx.el("g", { style: "opacity: 0" });
  ctx.el("rect", { x, y, width: w, height: 46, rx: 23, style: `fill: none; stroke: var(--tone-${tone}); stroke-width: 3; stroke-dasharray: 9 7` }, g);
  sceneText(ctx, g, text, x + w / 2, y + 31, { anchor: "middle", size: 24 });
  return g;
}

/** Scene 1: four boxes, with the electric-car and driver-assist layers hidden. */
function ep16S1Setup(ctx) {
  ep16Backdrop(ctx);
  ep16ChState.boxes = ep16BoxText.map(([name, note], i) => {
    const x = 80 + i * 370;
    const g = ctx.el("g", { style: "opacity: 0" });
    ctx.el("rect", { x, y: 110, width: 330, height: 140, rx: 18, class: "tb-panel" }, g);
    sceneText(ctx, g, name, x + 165, 170, { anchor: "middle", size: 36 });
    sceneText(ctx, g, note, x + 165, 216, { anchor: "middle", size: 22, cls: "scene-note" });
    return g;
  });
  const car = ctx.el("g", { style: "opacity: 0" });
  ep16Car(ctx, car, 615, 640, { tone: "var(--colour-plum)" });
  sceneText(ctx, car, "Electric vehicle", 760, 610, { size: 28, tone: "change" });
  ep16ChState.car = car;
  ep16ChState.evChips = ["Repair costs", "Battery damage", "Total losses"].map((t, i) => ep16Dashed(ctx, t, 450, 320 + i * 56, 330, "change"));
  ep16ChState.arrow = tbArrow(ctx, ctx.root, 615, 306, 615, 262, "change");
  ep16ChState.arrow.style.opacity = "0";
  ep16ChState.note = sceneText(ctx, ctx.root, "Direction known; size: measure it", 615, 530, { anchor: "middle", size: 24, cls: "scene-note" });
  ep16ChState.note.style.opacity = "0";
  ep16ChState.adasChips = ["ADAS: assisted braking", "Autonomous features"].map((t, i) => ep16Dashed(ctx, t, 80, 320 + i * 56, 330, "evidence"));
  ep16ChState.adasArrow = tbArrow(ctx, ctx.root, 245, 262, 245, 306, "evidence");
  ep16ChState.adasArrow.style.opacity = "0";
  ep16ChState.sensor = ep16Dashed(ctx, "Sensors to repair and recalibrate", 450, 488, 440, "change");
  ep16ChState.last = sceneText(ctx, ctx.root, "Net effect: measure it", 245, 470, { anchor: "middle", size: 24, cls: "scene-note" });
  ep16ChState.last.style.opacity = "0";
}

/** Episode 16, scene 1. */
export const ep16Scene1 = {
  id: "ep16-s1",
  title: "What the new car changes",
  kind: "film",
  setup: ep16S1Setup,
  beats: [
    {
      caption: "Every structural change lands on numbers you already know: how often claims happen, what each costs, who the customers are and how they buy.",
      run: async (ctx) => { for (const g of ep16ChState.boxes) await sceneFadeIn(ctx, g, 350); },
    },
    {
      caption: "An electric vehicle runs on a battery. Specialist parts and skills, battery damage and cars written off sooner can all push the average claim up. Your own data shows by how much.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep16ChState.car, 400);
        for (const c of ep16ChState.evChips) await sceneFadeIn(ctx, c, 300);
        await sceneFadeIn(ctx, ep16ChState.arrow, 300);
        await sceneFadeIn(ctx, ep16ChState.note, 300);
      },
      more: "Three pressures sit on the average claim. Repair: parts may be specialist and the work needs trained staff. Battery: the battery is a large part of the car, so damage can mean a costly replacement or a car that is not worth repairing. Total loss: when repair cost approaches the car's value, the insurer pays the value instead. No figure is given here because the size depends on your own book, so measure electric vehicles as a separate group, by cover, and watch repair time too.",
    },
    {
      caption: "ADAS, such as assisted braking, may prevent some collisions, so frequency may fall. Autonomous features take over more driving, but their sensors cost more to repair.",
      run: async (ctx) => {
        for (const c of ep16ChState.adasChips) await sceneFadeIn(ctx, c, 300);
        await sceneFadeIn(ctx, ep16ChState.adasArrow, 300);
        await sceneFadeOut(ctx, ep16ChState.note, 250);
        await sceneFadeIn(ctx, ep16ChState.sensor, 300);
        await sceneFadeIn(ctx, ep16ChState.last, 300);
      },
      more: "Driver-assistance features (ADAS) try to prevent or soften a crash, which could lower frequency. Autonomous features go further and take over parts of the driving. The cost side moves the other way: cameras and radar sit in bumpers and windscreens, and they may need recalibrating after a repair, which raises the average claim for some covers. Whether claims net out up or down is an empirical question: compare cars with and without the features, cover by cover, before changing prices.",
    },
  ],
};

const ep16WeatherBase = ep16Sc12[0];
const ep16WeatherYear = ep16Sc12[3];
const ep16S3State = { title: null, ask: null, bars: null, storm: null, doors: [], policy: null, pills: [] };

/** Scene 3: the plan against a weather year, then the owner-to-platform doors. */
function ep16S3Setup(ctx) {
  ep16Backdrop(ctx);
  ep16S3State.storm = ctx.el("g", { style: "opacity: 0" });
  for (const [cx, cy, r] of [[1160, 160, 60], [1230, 130, 70], [1310, 165, 58], [1235, 190, 60]]) {
    ctx.el("circle", { cx, cy, r, style: "fill: rgba(184,152,255,0.35)" }, ep16S3State.storm);
  }
  sceneText(ctx, ep16S3State.storm, `A storm: −${tbMoney(ep16WeatherYear.storm)}`, 1235, 270, { anchor: "middle", size: 28, tone: "claims" });
  ep16S3State.bars = tbBars(ctx, ctx.root, { x: 240, y: 130, w: 700, h: 400, max: ep16WeatherBase.result * 1.1,
    bars: [{ label: "Base plan", value: ep16WeatherBase.result, tone: "profit", text: tbMoney(ep16WeatherBase.result) },
      { label: "Weather year", value: ep16WeatherYear.result, tone: "claims", text: tbMoney(ep16WeatherYear.result) }] });
  ep16S3State.title = sceneText(ctx, ctx.root, "Underwriting result next year", 590, 90, { anchor: "middle", size: 26, cls: "scene-note" });
  ep16S3State.ask = sceneText(ctx, ctx.root, "Who holds the policy?", 800, 120, { anchor: "middle", size: 34, tone: "ticket" });
  ep16S3State.ask.style.opacity = "0";
  const names = [["Owner", "owns the car"], ["Fleet or platform", "shares the car"], ["Subscriber", "rents by the month"], ["Partner", "sells it at checkout"]];
  ep16S3State.doors = names.map(([name, note], i) => {
    const x = 90 + i * 380;
    const g = ctx.el("g", { style: "opacity: 0" });
    ctx.el("rect", { x, y: 170, width: 330, height: 200, rx: 18, class: "tb-panel" }, g);
    sceneText(ctx, g, name, x + 165, 250, { anchor: "middle", size: 32 });
    sceneText(ctx, g, note, x + 165, 300, { anchor: "middle", size: 24, cls: "scene-note" });
    return g;
  });
  ep16S3State.policy = ctx.el("g", { style: "opacity: 0" });
  ep16Chip(ctx, ep16S3State.policy, "policy", { x: 150, y: 430, w: 210, tone: "ticket", size: 28 });
}

/** Episode 16, scene 3. */
export const ep16Scene3 = {
  id: "ep16-s3",
  title: "Weather and ownership",
  kind: "film",
  setup: ep16S3Setup,
  beats: [
    {
      caption: `Climate volatility means weather claims swing more from year to year. In the Tiny Book plan, one storm of ${tbMoney(ep16WeatherYear.storm)} cuts next year's result from ${tbMoney(ep16WeatherBase.result)} to ${tbMoney(ep16WeatherYear.result)}.`,
      run: async (ctx) => { await ep16S3State.bars.grow(900); await sceneFadeIn(ctx, ep16S3State.storm, 500); },
    },
    {
      caption: "Fewer people may own the car they drive. Fleets, platforms and subscriptions hold the policy, and embedded insurance sells cover at checkout, so a partner holds the customer.",
      run: async (ctx) => {
        await Promise.all([sceneFadeOut(ctx, ep16S3State.bars.group, 400), sceneFadeOut(ctx, ep16S3State.title, 400)]);
        await sceneFadeIn(ctx, ep16S3State.ask, 300);
        await sceneFadeOut(ctx, ep16S3State.storm, 300);
        for (const g of ep16S3State.doors) await sceneFadeIn(ctx, g, 300);
        await sceneFadeIn(ctx, ep16S3State.policy, 300);
        for (let i = 1; i < 4; i += 1) {
          await ctx.animate(ep16S3State.policy, [{ transform: `translateX(${(i - 1) * 380}px)` }, { transform: `translateX(${i * 380}px)` }], { duration: 700, easing: "ease-in-out" });
          await ctx.wait(250);
        }
      },
      more: "Changing ownership changes who buys the policy and how. A fleet or platform buys for many cars at once, so the book gains large single customers and loses the individual. A subscriber's cover may come bundled into the monthly fee. Embedded insurance (episode 10) is sold inside another purchase, such as the car or the journey itself. In every case the customer relationship and the data may belong to someone else, so the terms with the partner decide whether the book earns a margin.",
    },
  ],
};
