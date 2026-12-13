/**
 * questions.js — Episode 13's own question bank (10 generators). The finale adds five review
 * questions from earlier episodes (course/review_picks.js).
 */

import { ep13Q01, ep13Q02, ep13Q03, ep13Q04, ep13Q05 } from "./questions_value.js";
import { ep13Q06, ep13Q07, ep13Q08, ep13Q09, ep13Q10 } from "./questions_conduct.js";

/** Every Episode 13 generator, in finale order. */
export const ep13Questions = [ep13Q01, ep13Q02, ep13Q06, ep13Q03, ep13Q07, ep13Q04, ep13Q08, ep13Q09, ep13Q05, ep13Q10];
