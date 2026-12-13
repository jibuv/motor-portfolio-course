/**
 * episode.js — Episode 13, The Customer Lounge: customer value and retention. Scenes in play
 * order, the finale (10 own questions and 5 from earlier episodes) and the cheat sheet.
 */

import { ep13Scene1, ep13Scene2 } from "./scenes_doors.js";
import { ep13Scene3, ep13Scene4 } from "./scenes_value.js";
import { ep13Scene5, ep13Decision1 } from "./scenes_drivers.js";
import { ep13Scene6, ep13Scene7, ep13Decision2 } from "./scenes_addons.js";
import { ep13Scene8, ep13Decision3 } from "./scenes_renewal.js";
import { ep13Questions } from "./questions.js";
import { ep13CheatLines, ep13SheetTerms } from "./sheet.js";
import { courseReviewGenerators } from "../course/review_picks.js";

/** The playable Episode 13. */
export const ep13Episode = {
  id: "ep13",
  number: 13,
  title: "Customer value and retention",
  world: "ep13",
  background: "#4B1C3F",
  scenes: [ep13Scene1, ep13Scene2, ep13Scene3, ep13Scene4, ep13Scene5, ep13Decision1, ep13Scene6,
    ep13Scene7, ep13Decision2, ep13Scene8, ep13Decision3],
  quiz: [...ep13Questions, ...courseReviewGenerators(13)],
  sheet: { lines: ep13CheatLines, terms: ep13SheetTerms },
};
