/** The Lab's exercises: well-formed scenes and questions that mark their own answers right. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { practiceEpisodes, practiceGuides } from "../../../../src/content/practice/practice.js";
import { rngCreate } from "../../../../src/domain/rng.js";
import { quizMark } from "../../../../src/domain/quiz.js";

test("each exercise has scenes with short captions and a decision", () => {
  for (const ex of practiceEpisodes) {
    assert.ok(ex.kicker && ex.blurb && ex.quizHeading, `${ex.id} labels`);
    assert.ok(ex.scenes.some((s) => s.kind === "decision"), `${ex.id} decision`);
    for (const scene of ex.scenes) {
      assert.ok(scene.id.startsWith(`${ex.id}-`));
      for (const beat of scene.beats) {
        assert.ok(beat.caption.split(/\s+/).length <= 32, `${scene.id}: ${beat.caption}`);
        assert.ok(!/undefined|NaN/.test(beat.caption), `${scene.id}: ${beat.caption}`);
      }
    }
  }
});

test("every exercise question marks its own answer right over many seeds", () => {
  for (const ex of practiceEpisodes) {
    for (let seed = 1; seed <= 60; seed += 1) {
      for (const generate of ex.quiz) {
        const q = generate(rngCreate(seed));
        assert.ok(q.id.startsWith(`${ex.id}-`));
        assert.ok(!/undefined|NaN/.test(q.prompt + q.explain), `${q.id}: ${q.prompt}`);
        assert.equal(quizMark(q, q.answer).correct, true, `${q.id} seed ${seed}`);
      }
    }
  }
});

test("four guides, each with blocks", () => {
  assert.equal(practiceGuides.length, 4);
  for (const g of practiceGuides) assert.ok(g.blocks.length >= 3 && g.asOf, g.id);
});
