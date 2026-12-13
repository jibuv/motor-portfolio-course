/**
 * questions.js — Episode 12's own question bank (10 generators). The finale adds five review
 * questions from earlier episodes (course/review_picks.js).
 */

import { ep12Q01, ep12Q02, ep12Q03, ep12Q04, ep12Q05 } from "./questions_plan.js";
import { ep12Q06, ep12Q07, ep12Q08, ep12Q09, ep12Q10 } from "./questions_variance.js";

/** Every Episode 12 generator, in finale order. */
export const ep12Questions = [ep12Q01, ep12Q02, ep12Q09, ep12Q03, ep12Q10, ep12Q04, ep12Q05, ep12Q06, ep12Q07, ep12Q08];
