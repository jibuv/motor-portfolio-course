/**
 * questions.js — Episode 16's own question bank (10 generators). The finale adds five review
 * questions from earlier episodes (episode.js).
 */

import { ep16Q01, ep16Q02, ep16Q04, ep16Q05, ep16Q08, ep16Q10 } from "./questions_numbers.js";
import { ep16Q03, ep16Q06, ep16Q07, ep16Q09 } from "./questions_judge.js";

/** Every Episode 16 generator, in finale order. */
export const ep16Questions = [ep16Q01, ep16Q03, ep16Q02, ep16Q06, ep16Q04, ep16Q07, ep16Q05, ep16Q08, ep16Q10, ep16Q09];
