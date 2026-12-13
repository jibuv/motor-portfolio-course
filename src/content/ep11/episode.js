/**
 * episode.js — Episode 11, The Lever Room: taking action and testing it. Scenes in play order,
 * the finale (10 own questions and 5 from earlier episodes) and the cheat sheet.
 */

import { ep11Scene1, ep11Scene2 } from "./scenes_cycle.js";
import { ep11Scene3, ep11Scene4 } from "./scenes_impact.js";
import { ep11Scene5, ep11Decision1 } from "./scenes_change.js";
import { ep11Scene6 } from "./scenes_test.js";
import { ep11Scene7, ep11Decision2 } from "./scenes_luck.js";
import { ep11Decision3 } from "./scenes_first.js";
import { ep11Questions } from "./questions.js";
import { ep11CheatLines, ep11SheetTerms } from "./sheet.js";
import { courseReviewGenerators } from "../course/review_picks.js";

/** The playable Episode 11. */
export const ep11Episode = {
  id: "ep11",
  number: 11,
  title: "Taking action and testing it",
  world: "ep11",
  background: "#262B33",
  scenes: [ep11Scene1, ep11Scene2, ep11Scene3, ep11Scene4, ep11Scene5, ep11Decision1, ep11Scene6, ep11Scene7,
    ep11Decision2, ep11Decision3],
  quiz: [...ep11Questions, ...courseReviewGenerators(11)],
  sheet: { lines: ep11CheatLines, terms: ep11SheetTerms },
};
