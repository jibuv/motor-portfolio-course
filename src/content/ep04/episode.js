/**
 * episode.js — Episode 4, The Funnel: volume. Scenes in play order, the finale (ten own
 * questions and five from earlier episodes) and the cheat sheet.
 */

import { ep04Scene1, ep04Scene2 } from "./scenes_funnel.js";
import { ep04Scene3, ep04Decision1 } from "./scenes_count.js";
import { ep04Scene4, ep04Decision2 } from "./scenes_site.js";
import { ep04Scene5 } from "./scenes_elastic.js";
import { ep04Scene6, ep04Decision3 } from "./scenes_slide.js";
import { ep04Scene7, ep04Scene8 } from "./scenes_channels.js";
import { ep04Decision4 } from "./scenes_week.js";
import { ep04Questions } from "./questions.js";
import { ep04CheatLines, ep04SheetTerms } from "./sheet.js";
import { courseReviewGenerators } from "../course/review_picks.js";

/** The playable Episode 4. */
export const ep04Episode = {
  id: "ep04",
  number: 4,
  title: "Volume: the funnel",
  world: "ep04",
  background: "#3A1450",
  scenes: [ep04Scene1, ep04Scene2, ep04Scene3, ep04Decision1, ep04Scene4, ep04Decision2, ep04Scene5,
    ep04Scene6, ep04Decision3, ep04Scene7, ep04Scene8, ep04Decision4],
  quiz: [...ep04Questions, ...courseReviewGenerators(4)],
  sheet: { lines: ep04CheatLines, terms: ep04SheetTerms },
};
