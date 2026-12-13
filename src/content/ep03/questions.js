/**
 * questions.js — Episode 3's own question bank (10 generators). The finale adds five review
 * questions from earlier episodes (episode.js); later finales draw from `ep03Questions`.
 */

import { ep03Q01, ep03Q02, ep03Q03, ep03Q04, ep03Q05 } from "./questions_noise.js";
import { ep03Q06, ep03Q07, ep03Q08, ep03Q09, ep03Q10 } from "./questions_mi.js";

/** Every Episode 3 generator, in finale order. */
export const ep03Questions = [ep03Q01, ep03Q06, ep03Q02, ep03Q03, ep03Q07, ep03Q04, ep03Q08, ep03Q05, ep03Q09, ep03Q10];
