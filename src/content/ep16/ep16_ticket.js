/**
 * ep16_ticket.js — the repair-ticket decision: a symptom and its evidence appear, the learner
 * diagnoses the cause from three options (a wrong choice shows a hint and asks again), then
 * the measured explanation plays out. One factory builds each ticket scene so they all behave
 * and look alike.
 */

import { sceneFadeIn } from "../shared/scene_draw.js";
import { ep16Backdrop, ep16Head } from "./ep16_world.js";

/**
 * Build one ticket scene (two pages: diagnose, then the measured cause).
 *
 * @param {Object} cfg `{ id, title, badge, heading, draw(ctx) -> { show: Element[], ...parts },
 *   ask, prompt, options: [{id, label}], answer, hints: {id: text}, optionsY?, reveal, play(ctx, parts),
 *   askMore?, revealMore? }`.
 * @returns {Object} A decision scene.
 */
/** More info as the player expects it: a list of paragraphs becomes { title, text }. */
function ep16TicketMore(more, title) {
  return Array.isArray(more) ? { title, text: more } : more;
}

export function ep16TicketScene(cfg) {
  const state = { parts: null, choice: null };
  const y0 = cfg.optionsY || 440;
  const options = cfg.options.map((o, i) => ({ id: o.id, label: o.label, x: 200, y: y0 + i * 70, width: 1200, height: 60 }));
  return {
    id: cfg.id,
    title: cfg.title,
    kind: "decision",
    setup(ctx) {
      ep16Backdrop(ctx);
      ep16Head(ctx, cfg.badge, cfg.heading);
      state.parts = cfg.draw(ctx);
      state.choice = ctx.el("g", { class: "ep16-choice" });
    },
    beats: [
      {
        caption: cfg.ask,
        more: ep16TicketMore(cfg.askMore, cfg.title),
        run: async (ctx) => {
          for (const node of state.parts.show) await sceneFadeIn(ctx, node, 350);
          for (;;) {
            state.choice.replaceChildren();
            const chosen = await ctx.ask({ type: "choice", root: state.choice, prompt: cfg.prompt, options, answer: cfg.answer });
            if (chosen === cfg.answer) break;
            ctx.hint(cfg.hints[chosen], 5000);
            await ctx.wait(5000);
          }
          state.choice.replaceChildren();
        },
      },
      { caption: cfg.reveal, more: ep16TicketMore(cfg.revealMore, cfg.title), run: (ctx) => cfg.play(ctx, state.parts) },
    ],
  };
}
