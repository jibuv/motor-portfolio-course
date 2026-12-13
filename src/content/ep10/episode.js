/**
 * episode.js — Episode 10, The Partners' Room: distribution and partners. Scenes in play order,
 * the finale (10 own questions and 5 from earlier episodes) and the cheat sheet.
 */

import { ep10Scene1, ep10Scene2 } from "./scenes_pipes.js";
import { ep10Scene3, ep10Scene4 } from "./scenes_value.js";
import { ep10Scene5, ep10Decision1 } from "./scenes_commission.js";
import { ep10Scene6, ep10Decision2, ep10Scene7, ep10Decision3 } from "./scenes_share.js";
import { ep10Scene8, ep10Decision4 } from "./scenes_oversight.js";
import { ep10Questions } from "./questions.js";
import { ep10CheatLines, ep10SheetTerms } from "./sheet.js";
import { courseReviewGenerators } from "../course/review_picks.js";

/** The playable Episode 10. */
export const ep10Episode = {
  id: "ep10",
  number: 10,
  title: "Distribution and partners",
  world: "ep10",
  background: "#23205A",
  scenes: [ep10Scene1, ep10Scene2, ep10Scene3, ep10Scene4, ep10Scene5, ep10Decision1, ep10Scene6, ep10Decision2,
    ep10Scene7, ep10Decision3, ep10Scene8, ep10Decision4],
  quiz: [...ep10Questions, ...courseReviewGenerators(10)],
  sheet: { lines: ep10CheatLines, terms: ep10SheetTerms },
};
