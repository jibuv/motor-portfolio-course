/**
 * questions.js — Episode 5's own question bank: ten generators. The finale adds five review
 * questions from earlier episodes (episode.js).
 */

import { ep05Q01, ep05Q02, ep05Q03, ep05Q04, ep05Q05 } from "./questions_walk.js";
import { ep05Q06, ep05Q07, ep05Q08, ep05Q09, ep05Q10 } from "./questions_rate.js";

/** Every Episode 5 generator, in finale order. */
export const ep05Questions = [ep05Q01, ep05Q08, ep05Q03, ep05Q06, ep05Q04, ep05Q02, ep05Q07, ep05Q05, ep05Q09, ep05Q10];
