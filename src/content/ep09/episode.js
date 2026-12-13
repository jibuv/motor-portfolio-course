/**
 * episode.js — Episode 9, The Gate: underwriting appetite, rules and fraud. Scenes in play
 * order, the finale (10 own questions and 5 from earlier episodes) and the cheat sheet.
 */

import { ep09Scene1, ep09Scene2 } from "./scenes_gate.js";
import { ep09Scene3, ep09Scene4 } from "./scenes_rule.js";
import { ep09Scene5, ep09Decision1, ep09Decision2 } from "./scenes_tools.js";
import { ep09Scene6, ep09Decision3, ep09Scene7 } from "./scenes_watch.js";
import { ep09Questions } from "./questions.js";
import { ep09CheatLines, ep09SheetTerms } from "./sheet.js";
import { courseReviewGenerators } from "../course/review_picks.js";

/** The playable Episode 9. */
export const ep09Episode = {
  id: "ep09",
  number: 9,
  title: "Underwriting appetite, rules and fraud",
  world: "ep09",
  background: "#2B3512",
  scenes: [ep09Scene1, ep09Scene2, ep09Scene3, ep09Scene4, ep09Scene5, ep09Decision1, ep09Decision2,
    ep09Scene6, ep09Decision3, ep09Scene7],
  quiz: [...ep09Questions, ...courseReviewGenerators(9)],
  sheet: { lines: ep09CheatLines, terms: ep09SheetTerms },
};
