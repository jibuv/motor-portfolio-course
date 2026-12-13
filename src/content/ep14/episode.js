/**
 * episode.js — Episode 14, The Vault: reinsurance, capital and risk appetite. Scenes in play
 * order, the finale (10 own questions and 5 from earlier episodes) and the cheat sheet.
 */

import { ep14Scene1, ep14Scene2 } from "./scenes_layers.js";
import { ep14Decision1 } from "./scenes_check.js";
import { ep14Scene3, ep14Scene4 } from "./scenes_net.js";
import { ep14Scene5 } from "./scenes_capital.js";
import { ep14Scene6 } from "./scenes_appetite.js";
import { ep14Decision2 } from "./scenes_growth.js";
import { ep14Decision3, ep14Scene7 } from "./scenes_retention.js";
import { ep14Questions } from "./questions.js";
import { ep14CheatLines, ep14SheetTerms } from "./sheet.js";
import { courseReviewGenerators } from "../course/review_picks.js";

/** The playable Episode 14. */
export const ep14Episode = {
  id: "ep14",
  number: 14,
  title: "Reinsurance, capital and risk appetite",
  world: "ep14",
  background: "#1E2A38",
  scenes: [ep14Scene1, ep14Scene2, ep14Decision1, ep14Scene3, ep14Scene4, ep14Scene5, ep14Scene6, ep14Decision2,
    ep14Decision3, ep14Scene7],
  quiz: [...ep14Questions, ...courseReviewGenerators(14)],
  sheet: { lines: ep14CheatLines, terms: ep14SheetTerms },
};
