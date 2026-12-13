/**
 * episode.js — Episode 3, The Control Room: management information and dashboards. Scenes in
 * play order, the finale (10 own questions and five from earlier episodes) and the cheat sheet.
 */

import { ep03Scene1, ep03Scene2 } from "./scenes_pack.js";
import { ep03Scene3, ep03Decision1 } from "./scenes_lead.js";
import { ep03Scene4, ep03Decision2 } from "./scenes_chart.js";
import { ep03Scene5, ep03Decision3 } from "./scenes_recon.js";
import { ep03Questions } from "./questions.js";
import { ep03CheatLines, ep03SheetTerms } from "./sheet.js";
import { courseReviewGenerators } from "../course/review_picks.js";

/** The playable Episode 3. */
export const ep03Episode = {
  id: "ep03",
  number: 3,
  title: "Management information and dashboards",
  world: "ep03",
  background: "#0B1E2D",
  scenes: [ep03Scene1, ep03Scene2, ep03Scene3, ep03Decision1, ep03Scene4, ep03Decision2, ep03Scene5, ep03Decision3],
  quiz: [...ep03Questions, ...courseReviewGenerators(3)],
  sheet: { lines: ep03CheatLines, terms: ep03SheetTerms },
};
