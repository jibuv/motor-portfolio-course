/**
 * questions.js — Episode 11's own question bank (10 generators). The finale adds five review
 * questions from earlier episodes (course/review_picks.js).
 */

import { ep11Q01, ep11Q02, ep11Q03, ep11Q04, ep11Q05 } from "./questions_impact.js";
import { ep11Q06, ep11Q07, ep11Q08, ep11Q09, ep11Q10 } from "./questions_test.js";

/** Every Episode 11 generator, in finale order. */
export const ep11Questions = [ep11Q06, ep11Q01, ep11Q02, ep11Q03, ep11Q09, ep11Q04, ep11Q05, ep11Q07, ep11Q08, ep11Q10];
