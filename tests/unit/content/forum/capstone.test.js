/** The capstone: six decisions, short captions, questions that mark their own answers right. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { forumCapstoneEpisode } from "../../../../src/content/forum/capstone.js";
import { rngCreate } from "../../../../src/domain/rng.js";
import { quizMark } from "../../../../src/domain/quiz.js";

test("the capstone has six decisions and readable captions", () => {
  const e = forumCapstoneEpisode;
  assert.equal(e.scenes.filter((s) => s.kind === "decision").length, 6);
  for (const s of e.scenes) for (const b of s.beats) {
    assert.ok(b.caption.split(/\s+/).length <= 32, b.caption);
    assert.ok(!/undefined|NaN/.test(b.caption), b.caption);
  }
});

test("capstone questions mark their own answers right", () => {
  for (let seed = 1; seed <= 60; seed += 1) {
    for (const generate of forumCapstoneEpisode.quiz) {
      const q = generate(rngCreate(seed));
      assert.ok(!/undefined|NaN/.test(q.prompt + q.explain), q.id);
      assert.equal(quizMark(q, q.answer).correct, true, `${q.id} seed ${seed}`);
    }
  }
});
