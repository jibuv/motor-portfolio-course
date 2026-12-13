/**
 * review_picks.js — the five questions from earlier episodes in each episode's finale
 * (COURSE-DESIGN: about a third of the 15). Each episode's questions.js exports its own
 * generators as `epNNQuestions`; this module picks from the earlier banks. The integrator
 * registers each bank here once its episode exists (episodes never edit this file).
 */

import { ep01Questions } from "../ep01/questions.js";
import { ep16Questions } from "../ep16/questions.js";
import { ep07Questions } from "../ep07/questions.js";
import { ep04Questions } from "../ep04/questions.js";
import { ep13Questions } from "../ep13/questions.js";
import { ep10Questions } from "../ep10/questions.js";
import { ep02Questions } from "../ep02/questions.js";
import { ep03Questions } from "../ep03/questions.js";
import { ep05Questions } from "../ep05/questions.js";
import { ep06Questions } from "../ep06/questions.js";
import { ep08Questions } from "../ep08/questions.js";
import { ep09Questions } from "../ep09/questions.js";
import { ep11Questions } from "../ep11/questions.js";
import { ep12Questions } from "../ep12/questions.js";
import { ep14Questions } from "../ep14/questions.js";
import { ep15Questions } from "../ep15/questions.js";

/** Question banks by episode number. */
const courseQuestionBanks = {
  1: ep01Questions,
  16: ep16Questions,
  7: ep07Questions,
  4: ep04Questions,
  13: ep13Questions,
  10: ep10Questions,
  2: ep02Questions,
  3: ep03Questions,
  5: ep05Questions,
  6: ep06Questions,
  8: ep08Questions,
  9: ep09Questions,
  11: ep11Questions,
  12: ep12Questions,
  14: ep14Questions,
  15: ep15Questions,
};

/**
 * Five generators from earlier episodes, spread across them: the most recent episodes first,
 * one from each, taking a different question each time round so finales do not repeat.
 *
 * @param {number} episodeNumber The episode whose finale this is (2-16).
 * @param {number} [count] How many to pick.
 * @returns {Function[]} Generators, at most `count` (fewer only when the earlier banks are small).
 */
export function courseReviewGenerators(episodeNumber, count = 5) {
  const earlier = Object.keys(courseQuestionBanks).map(Number)
    .filter((n) => n < episodeNumber).sort((a, b) => b - a);
  const picks = [];
  for (let round = 0; picks.length < count && round < 20; round += 1) {
    for (const n of earlier) {
      const bank = courseQuestionBanks[n];
      const generate = bank[(episodeNumber * 3 + round * 2 + n) % bank.length];
      if (generate && !picks.includes(generate)) picks.push(generate);
      if (picks.length >= count) break;
    }
  }
  return picks;
}
