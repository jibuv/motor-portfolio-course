/**
 * questions.js — Episode 15's own question bank (10 generators). The finale adds five review
 * questions from earlier episodes (episode.js).
 */

import { ep15Q01, ep15Q02, ep15Q03, ep15Q04, ep15Q05 } from "./questions_conduct.js";
import { ep15Q06, ep15Q07, ep15Q08, ep15Q09, ep15Q10 } from "./questions_governance.js";

/** Every Episode 15 generator, in finale order. */
export const ep15Questions = [ep15Q01, ep15Q07, ep15Q02, ep15Q06, ep15Q03, ep15Q09, ep15Q04, ep15Q08, ep15Q05, ep15Q10];
