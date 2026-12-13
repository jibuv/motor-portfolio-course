/**
 * review_picks.js — the five questions from earlier episodes in each episode's finale
 * (COURSE-DESIGN: about a third of the 15). Each episode's questions.js exports its own
 * generators as `epNNQuestions`; this module picks from the earlier banks. The integrator
 * registers each bank here once its episode exists (episodes never edit this file).
 */

import { ep01Questions } from "../ep01/questions.js";

/** Question banks by episode number. */
const courseQuestionBanks = {
  1: ep01Questions,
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
