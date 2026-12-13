/**
 * questions.js — Episode 2's own question bank (10 generators). The finale adds five review
 * questions from earlier episodes (episode.js); later finales draw from `ep02Questions`.
 */

import { ep02Q01, ep02Q02, ep02Q03, ep02Q04, ep02Q05 } from "./questions_ledger.js";
import { ep02Q06, ep02Q07, ep02Q08, ep02Q09, ep02Q10 } from "./questions_years.js";

/** Every Episode 2 generator, in finale order. */
export const ep02Questions = [ep02Q01, ep02Q03, ep02Q02, ep02Q04, ep02Q06, ep02Q05, ep02Q07, ep02Q09, ep02Q08, ep02Q10];
