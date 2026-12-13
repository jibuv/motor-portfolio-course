/**
 * episode.js — Episode 12, The Planning Table: plans, forecasts and variance. Scenes in play
 * order, the finale (10 own questions and 5 from earlier episodes) and the cheat sheet.
 */

import { ep12Scene1, ep12Scene2 } from "./scenes_plan.js";
import { ep12Scene3, ep12Decision1 } from "./scenes_scenario.js";
import { ep12Scene4 } from "./scenes_year.js";
import { ep12Scene5, ep12Decision2 } from "./scenes_variance.js";
import { ep12Scene6, ep12Decision3 } from "./scenes_waterfall.js";
import { ep12Questions } from "./questions.js";
import { ep12CheatLines, ep12SheetTerms } from "./sheet.js";
import { courseReviewGenerators } from "../course/review_picks.js";

/** The playable Episode 12. */
export const ep12Episode = {
  id: "ep12",
  number: 12,
  title: "Planning, forecasting and variance",
  world: "ep12",
  background: "#123D3A",
  scenes: [ep12Scene1, ep12Scene2, ep12Scene3, ep12Decision1, ep12Scene4, ep12Scene5, ep12Decision2,
    ep12Scene6, ep12Decision3],
  quiz: [...ep12Questions, ...courseReviewGenerators(12)],
  sheet: { lines: ep12CheatLines, terms: ep12SheetTerms },
};
