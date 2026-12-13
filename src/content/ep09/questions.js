/**
 * questions.js — Episode 9's own question bank: ten generators. The finale adds five review
 * questions from earlier episodes (episode.js).
 */

import { ep09Q01, ep09Q02, ep09Q03, ep09Q04, ep09Q05 } from "./questions_rules.js";
import { ep09Q06, ep09Q07, ep09Q08, ep09Q09, ep09Q10 } from "./questions_fraud.js";

/** Every Episode 9 generator, in finale order. */
export const ep09Questions = [ep09Q01, ep09Q08, ep09Q02, ep09Q06, ep09Q03, ep09Q07, ep09Q04, ep09Q05, ep09Q10, ep09Q09];
