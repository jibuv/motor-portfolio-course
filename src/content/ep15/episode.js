/**
 * episode.js — Episode 15, The Committee Room: conduct, regulation and governance. Scenes in play
 * order, the finale (10 own questions and 5 from earlier episodes) and the cheat sheet.
 */

import { ep15Scene1, ep15Scene2 } from "./scenes_rules.js";
import { ep15Scene3, ep15Decision1 } from "./scenes_prices.js";
import { ep15Scene4 } from "./scenes_product.js";
import { ep15Scene5, ep15Decision2 } from "./scenes_meeting.js";
import { ep15Scene6 } from "./scenes_evidence.js";
import { ep15Decision3, ep15Scene7 } from "./scenes_verdict.js";
import { ep15Questions } from "./questions.js";
import { ep15CheatLines, ep15SheetTerms } from "./sheet.js";
import { courseReviewGenerators } from "../course/review_picks.js";

/** The playable Episode 15. */
export const ep15Episode = {
  id: "ep15",
  number: 15,
  title: "Conduct, regulation and governance",
  world: "ep15",
  background: "#3D1A1A",
  scenes: [ep15Scene1, ep15Scene2, ep15Scene3, ep15Decision1, ep15Scene4, ep15Scene5, ep15Decision2, ep15Scene6,
    ep15Decision3, ep15Scene7],
  quiz: [...ep15Questions, ...courseReviewGenerators(15)],
  sheet: { lines: ep15CheatLines, terms: ep15SheetTerms },
};
