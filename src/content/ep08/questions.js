/**
 * questions.js — Episode 8's own question bank: ten generators. The finale adds five review
 * questions from earlier episodes (episode.js).
 */

import { ep08Q01, ep08Q02, ep08Q03, ep08Q04, ep08Q05, ep08Q06 } from "./questions_market.js";
import { ep08Q07, ep08Q08, ep08Q09, ep08Q10 } from "./questions_cycle.js";

/** Every Episode 8 generator, in finale order. */
export const ep08Questions = [ep08Q01, ep08Q07, ep08Q02, ep08Q03, ep08Q08, ep08Q04, ep08Q05, ep08Q09, ep08Q06, ep08Q10];
