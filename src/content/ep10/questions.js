/**
 * questions.js — Episode 10's own question bank (10 generators). The finale adds five review
 * questions from earlier episodes (course/review_picks.js).
 */

import { ep10Q01, ep10Q02, ep10Q03, ep10Q04 } from "./questions_channels.js";
import { ep10Q05, ep10Q06, ep10Q07, ep10Q08, ep10Q09, ep10Q10 } from "./questions_partners.js";

/** Every Episode 10 generator, in finale order. */
export const ep10Questions = [ep10Q01, ep10Q05, ep10Q02, ep10Q06, ep10Q03, ep10Q07, ep10Q04, ep10Q08, ep10Q09, ep10Q10];
