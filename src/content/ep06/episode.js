/**
 * episode.js — Episode 6, The Mixing Room: mix and segmentation. Scenes in play order, the
 * finale (ten own questions and five from earlier episodes) and the cheat sheet.
 */

import { ep06Scene1, ep06Scene2, ep06Decision1 } from "./scenes_blend.js";
import { ep06Scene3 } from "./scenes_slide.js";
import { ep06Scene4, ep06Scene5, ep06Decision2 } from "./scenes_pvm.js";
import { ep06Scene6, ep06Decision3 } from "./scenes_map.js";
import { ep06Scene7 } from "./scenes_select.js";
import { ep06Questions } from "./questions.js";
import { ep06CheatLines, ep06SheetTerms } from "./sheet.js";
import { courseReviewGenerators } from "../course/review_picks.js";

/** The playable Episode 6. */
export const ep06Episode = {
  id: "ep06",
  number: 6,
  title: "Mix and segmentation",
  world: "ep06",
  background: "#0E4A52",
  scenes: [ep06Scene1, ep06Scene2, ep06Decision1, ep06Scene3, ep06Scene4, ep06Scene5, ep06Decision2,
    ep06Scene6, ep06Decision3, ep06Scene7],
  quiz: [...ep06Questions, ...courseReviewGenerators(6)],
  sheet: { lines: ep06CheatLines, terms: ep06SheetTerms },
};
