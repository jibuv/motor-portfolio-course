/**
 * questions.js — Episode 14's own question bank (10 generators). The finale adds five review
 * questions from earlier episodes (episode.js).
 */

import { ep14Q01, ep14Q02, ep14Q03, ep14Q04, ep14Q05 } from "./questions_layers.js";
import { ep14Q06, ep14Q07, ep14Q08, ep14Q09, ep14Q10 } from "./questions_appetite.js";

/** Every Episode 14 generator, in finale order. */
export const ep14Questions = [ep14Q01, ep14Q06, ep14Q02, ep14Q07, ep14Q03, ep14Q08, ep14Q04, ep14Q09, ep14Q05, ep14Q10];
