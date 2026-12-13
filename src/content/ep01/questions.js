/**
 * questions.js — Episode 1's own question bank (all 15 of its finale: there is no earlier
 * episode to review). Later finales draw review questions from `ep01Questions`.
 */

import { ep01Q01, ep01Q02, ep01Q03, ep01Q04, ep01Q05, ep01Q06, ep01Q07, ep01Q08 } from "./questions_book.js";
import { ep01Q09, ep01Q10, ep01Q11, ep01Q12, ep01Q13, ep01Q14, ep01Q15 } from "./questions_job.js";

/** Every Episode 1 generator, in finale order. */
export const ep01Questions = [ep01Q01, ep01Q09, ep01Q02, ep01Q10, ep01Q03, ep01Q11, ep01Q04, ep01Q12,
  ep01Q05, ep01Q13, ep01Q06, ep01Q14, ep01Q07, ep01Q15, ep01Q08];
