/**
 * questions.js — Episode 4's own question bank: ten generators. The finale adds five review
 * questions from earlier episodes (episode.js).
 */

import { ep04Q01, ep04Q02, ep04Q03, ep04Q04, ep04Q05 } from "./questions_funnel.js";
import { ep04Q06, ep04Q07, ep04Q08, ep04Q09, ep04Q10 } from "./questions_judge.js";

/** Every Episode 4 generator, in finale order. */
export const ep04Questions = [ep04Q01, ep04Q05, ep04Q02, ep04Q06, ep04Q08, ep04Q03, ep04Q07, ep04Q04, ep04Q09, ep04Q10];
