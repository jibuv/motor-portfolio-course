/**
 * questions.js — Episode 6's own question bank: ten generators. The finale adds five review
 * questions from earlier episodes (episode.js).
 */

import { ep06Q01, ep06Q02, ep06Q03, ep06Q04, ep06Q05 } from "./questions_mix.js";
import { ep06Q06, ep06Q07, ep06Q08, ep06Q09, ep06Q10 } from "./questions_map.js";

/** Every Episode 6 generator, in finale order. */
export const ep06Questions = [ep06Q01, ep06Q06, ep06Q02, ep06Q05, ep06Q03, ep06Q07, ep06Q04, ep06Q09, ep06Q08, ep06Q10];
