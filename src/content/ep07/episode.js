/**
 * episode.js — Episode 7, The Claims Floor: claims trends from the portfolio view. Scenes in
 * play order, the finale (ten own questions and five from earlier episodes) and the cheat sheet.
 */

import { ep07Scene1, ep07Scene2 } from "./scenes_covers.js";
import { ep07Scene3, ep07Scene4 } from "./scenes_trend.js";
import { ep07Scene5, ep07Scene6 } from "./scenes_drivers.js";
import { ep07Decision1, ep07Decision2 } from "./scenes_diagnose.js";
import { ep07Scene7, ep07Decision3 } from "./scenes_work.js";
import { ep07Scene8 } from "./scenes_links.js";
import { ep07Questions } from "./questions.js";
import { ep07CheatLines, ep07SheetTerms } from "./sheet.js";
import { courseReviewGenerators } from "../course/review_picks.js";

/** The playable Episode 7. */
export const ep07Episode = {
  id: "ep07",
  number: 7,
  title: "Claims trends from the portfolio view",
  world: "ep07",
  background: "#33241A",
  scenes: [ep07Scene1, ep07Scene2, ep07Scene3, ep07Scene4, ep07Scene5, ep07Scene6, ep07Decision1, ep07Decision2,
    ep07Scene7, ep07Decision3, ep07Scene8],
  quiz: [...ep07Questions, ...courseReviewGenerators(7)],
  sheet: { lines: ep07CheatLines, terms: ep07SheetTerms },
};
