/**
 * scenes_slide.js — Episode 6, scene 3: the learner drags young-driver volume from 500 to
 * 2,000 policies; the blocks reshuffle live, every block keeps its height, and the book line
 * moves with the weights but never past the young drivers' own loss ratio.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { tbMoney, tbPct, tbTile } from "../shared/tiny_book_draw.js";
import { ep06Blend } from "./ep06_world.js";

const ep06Sl = bibleFigures.ep06.slider;
const ep06SlB = bibleFigures.ep06.blend;
const ep06SlRows = ep06Sl.rows;
const ep06SlFirst = ep06SlRows[0];
const ep06SlLast = ep06SlRows[ep06SlRows.length - 1];
const ep06SlAt = (v) => ep06SlRows.find((r) => r.young_pif === v);
const ep06SlState = { blend: null, tile: null, group: null, ends: null, note: null };

/** Show the book for a young-driver policy count. */
function ep06SlShow(v) {
  const row = ep06SlAt(v);
  ep06SlState.blend.layout(row.shares_pct);
  ep06SlState.blend.setBook(row.loss_ratio_pct);
  ep06SlState.tile.value.textContent = tbMoney(v);
}

/** Scene 3 picture: the blend at the mix-shift book, a tile, the slider's end labels. */
function ep06SlSetup(ctx) {
  ep06SlState.blend = ep06Blend(ctx, { x: 140, base: 500, w: 1000, scale: 5.5, lrs: ep06SlB.rows.map((r) => r.loss_ratio_pct),
    shares: ep06SlB.rows.map((r) => r.share_after_pct), book: ep06SlB.after.loss_ratio_pct });
  ep06SlState.tile = tbTile(ctx, ctx.root, { x: 1400, y: 150, w: 180, h: 150, label: "Young drivers", value: tbMoney(ep06SlB.rows[0].pif_after), tone: "young", size: 50 });
  ep06SlState.ends = ctx.el("g", {});
  sceneText(ctx, ep06SlState.ends, tbMoney(ep06SlFirst.young_pif), 280, 638, { anchor: "end", size: 22, cls: "scene-note" });
  sceneText(ctx, ep06SlState.ends, tbMoney(ep06SlLast.young_pif), 1120, 638, { size: 22, cls: "scene-note" });
  ep06SlState.group = ctx.el("g", {});
  ep06SlState.note = sceneText(ctx, ctx.root, `between ${tbPct(ep06SlFirst.loss_ratio_pct)} and ${tbPct(ep06SlLast.loss_ratio_pct)}, never ${tbPct(ep06Sl.young_loss_ratio_pct)}`, 640, 630, { anchor: "middle", size: 32 });
  ep06SlState.note.style.fill = "var(--colour-amber)";
  ep06SlState.note.style.opacity = "0";
}

/** Episode 6, scene 3. */
export const ep06Scene3 = {
  id: "ep06-s3",
  title: "Slide the mix",
  kind: "film",
  setup: ep06SlSetup,
  beats: [
    {
      caption: `Your turn. Drag young-driver volume all the way from ${tbMoney(ep06SlFirst.young_pif)} to ${tbMoney(ep06SlLast.young_pif)} policies and watch the book's loss ratio.`,
      run: async (ctx) => {
        await ctx.ask({ type: "slider", root: ep06SlState.group, prompt: "Young-driver policies", x1: 300, x2: 1100, y: 630,
          min: ep06SlFirst.young_pif, max: ep06SlLast.young_pif, step: 100, value: ep06SlB.rows[0].pif_after, format: (v) => tbMoney(v),
          onChange: ep06SlShow, until: (v, visited) => visited.has(ep06SlFirst.young_pif) && visited.has(ep06SlLast.young_pif), answer: ep06SlLast.young_pif });
      },
      more: `Each step adds or removes 100 young-driver policies at ${tbMoney(bibleFigures.tiny_book.segments.young.premium)} of premium and ${tbMoney(bibleFigures.tiny_book.segments.young.loss_cost)} of claims each. Nothing else moves. The book's loss ratio is total claims ÷ total premium, so it slides towards the young drivers' ${tbPct(ep06Sl.young_loss_ratio_pct)} as their weight grows.`,
    },
    {
      caption: `The book moves only between the blocks: ${tbPct(ep06SlFirst.loss_ratio_pct)} at ${tbMoney(ep06SlFirst.young_pif)}, ${tbPct(ep06SlLast.loss_ratio_pct)} at ${tbMoney(ep06SlLast.young_pif)}. Mix shifts the average; it never moves a block.`,
      run: async (ctx) => {
        ep06SlState.group.replaceChildren();
        ep06SlState.ends.style.opacity = "0";
        ep06SlShow(ep06SlLast.young_pif);
        await sceneFadeIn(ctx, ep06SlState.note, 500);
      },
      more: `At ${tbMoney(ep06SlLast.young_pif)} young drivers they hold ${tbPct(ep06SlLast.young_share_pct)} of premium and the book's loss ratio is ${tbPct(ep06SlLast.loss_ratio_pct)}; at ${tbMoney(ep06SlFirst.young_pif)}, ${tbPct(ep06SlFirst.young_share_pct)} and ${tbPct(ep06SlFirst.loss_ratio_pct)}. A weighted average always lies between its lowest and highest parts, so mix alone can never push the book past ${tbPct(ep06Sl.young_loss_ratio_pct)}.`,
    },
  ],
};
