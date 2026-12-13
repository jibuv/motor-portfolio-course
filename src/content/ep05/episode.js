/**
 * episode.js — Episode 5, The Price Board: rate monitoring. Scenes in play order, the finale
 * (ten own questions and five from earlier episodes) and the cheat sheet.
 */

import { ep05Scene1, ep05Scene2, ep05Decision1 } from "./scenes_walk.js";
import { ep05Scene3, ep05Decision2 } from "./scenes_earned.js";
import { ep05Scene4, ep05Scene5 } from "./scenes_squeeze.js";
import { ep05Decision3, ep05Scene6, ep05Decision4 } from "./scenes_checks.js";
import { ep05Questions } from "./questions.js";
import { ep05CheatLines, ep05SheetTerms } from "./sheet.js";
import { courseReviewGenerators } from "../course/review_picks.js";

/** The playable Episode 5. */
export const ep05Episode = {
  id: "ep05",
  number: 5,
  title: "Rate monitoring",
  world: "ep05",
  background: "#4A1426",
  scenes: [ep05Scene1, ep05Scene2, ep05Decision1, ep05Scene3, ep05Decision2, ep05Scene4, ep05Scene5,
    ep05Decision3, ep05Scene6, ep05Decision4],
  quiz: [...ep05Questions, ...courseReviewGenerators(5)],
  sheet: { lines: ep05CheatLines, terms: ep05SheetTerms },
};
