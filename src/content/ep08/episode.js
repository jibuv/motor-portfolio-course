/**
 * episode.js — Episode 8, The Window: market and competitors. Scenes in play order, the
 * finale (10 own questions and 5 from earlier episodes) and the cheat sheet.
 */

import { ep08Scene1, ep08Scene2, ep08Decision1 } from "./scenes_window.js";
import { ep08Scene3, ep08Scene4 } from "./scenes_margin.js";
import { ep08Scene5, ep08Decision2 } from "./scenes_breakeven.js";
import { ep08Scene6, ep08Decision3, ep08Scene7 } from "./scenes_cycle.js";
import { ep08Questions } from "./questions.js";
import { ep08CheatLines, ep08SheetTerms } from "./sheet.js";
import { courseReviewGenerators } from "../course/review_picks.js";

/** The playable Episode 8. */
export const ep08Episode = {
  id: "ep08",
  number: 8,
  title: "Market and competitors",
  world: "ep08",
  background: "#1C3557",
  scenes: [ep08Scene1, ep08Scene2, ep08Decision1, ep08Scene3, ep08Scene4, ep08Scene5, ep08Decision2,
    ep08Scene6, ep08Decision3, ep08Scene7],
  quiz: [...ep08Questions, ...courseReviewGenerators(8)],
  sheet: { lines: ep08CheatLines, terms: ep08SheetTerms },
};
