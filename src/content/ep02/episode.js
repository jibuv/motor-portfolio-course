/**
 * episode.js — Episode 2, The Ledger: the motor P&L and its KPIs. Scenes in play order, the
 * finale (10 own questions and five from earlier episodes) and the cheat sheet.
 */

import { ep02Scene1, ep02Decision1 } from "./scenes_belt.js";
import { ep02Scene2 } from "./scenes_claims.js";
import { ep02Scene3, ep02Decision2 } from "./scenes_pnl.js";
import { ep02Scene4, ep02Scene5 } from "./scenes_book.js";
import { ep02Scene6, ep02Decision3 } from "./scenes_years.js";
import { ep02Questions } from "./questions.js";
import { ep02CheatLines, ep02SheetTerms } from "./sheet.js";
import { courseReviewGenerators } from "../course/review_picks.js";

/** The playable Episode 2. */
export const ep02Episode = {
  id: "ep02",
  number: 2,
  title: "The motor P&L and its KPIs",
  world: "ep02",
  background: "#0F3B2E",
  scenes: [ep02Scene1, ep02Decision1, ep02Scene2, ep02Scene3, ep02Decision2, ep02Scene4, ep02Scene5,
    ep02Scene6, ep02Decision3],
  quiz: [...ep02Questions, ...courseReviewGenerators(2)],
  sheet: { lines: ep02CheatLines, terms: ep02SheetTerms },
};
