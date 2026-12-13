/**
 * episode.js — Episode 16, The Horizon: what is changing, and the classic failures. Scenes in play
 * order, the finale (10 own questions and 5 from earlier episodes) and the cheat sheet.
 */

import { ep16Scene1, ep16Scene3 } from "./scenes_change.js";
import { ep16Scene2 } from "./scenes_data.js";
import { ep16Scene4 } from "./scenes_board.js";
import { ep16Decision1, ep16Decision3 } from "./scenes_volume.js";
import { ep16Decision2 } from "./scenes_year.js";
import { ep16Decision4, ep16Decision5 } from "./scenes_rules.js";
import { ep16Decision6, ep16Decision7 } from "./scenes_plan.js";
import { ep16Scene5, ep16Scene6 } from "./scenes_close.js";
import { ep16Questions } from "./questions.js";
import { ep16CheatLines, ep16SheetTerms } from "./sheet.js";
import { courseReviewGenerators } from "../course/review_picks.js";

/** The playable Episode 16. */
export const ep16Episode = {
  id: "ep16",
  number: 16,
  title: "What is changing, and the classic failures",
  world: "ep16",
  background: "#1D1442",
  scenes: [ep16Scene1, ep16Scene2, ep16Scene3, ep16Scene4, ep16Decision1, ep16Decision2, ep16Decision3, ep16Decision4,
    ep16Decision5, ep16Decision6, ep16Decision7, ep16Scene5, ep16Scene6],
  quiz: [...ep16Questions, ...courseReviewGenerators(16)],
  sheet: { lines: ep16CheatLines, terms: ep16SheetTerms },
};
