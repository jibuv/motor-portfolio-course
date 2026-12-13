/**
 * episode_checks.js — shared checks every course episode must pass. Each episode's test
 * (tests/unit/content/epNN/episode.test.js) calls `episodeChecks(episode, options)`.
 *
 * Checks: scene and beat shape; ids prefixed by the episode; captions of at most 32 words with
 * no banned words or broken template values; at least three decisions; every question
 * well formed over many seeds, repeatable for one seed, and marking its own answer right;
 * choice options each carrying a `why`; the cheat sheet of six lines and at most six terms.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { rngCreate } from "../../../src/domain/rng.js";
import { quizMark } from "../../../src/domain/quiz.js";

const formats = ["numeric", "choice", "multiSelect", "order", "table", "chart", "spotError"];
const banned = /\b(module|lesson|slide)\b|\bnext (episode|scene|lesson|slide|module|stop)\b/i;
const broken = /undefined|NaN|\[object Object\]/;

/**
 * Register the checks for one episode.
 *
 * @param {Object} episode The episode object.
 * @param {{ownQuestions: Function[], minOwn?: number, quizLength?: number}} options
 *   `ownQuestions`: the episode's own bank; `quizLength`: the finale's expected length, when known.
 */
export function episodeChecks(episode, options) {
  const prefix = `${episode.id}-`;

  test(`${episode.id}: scenes and beats are well formed`, () => {
    assert.ok(episode.scenes.length >= 5, "at least five scenes");
    const ids = new Set();
    let decisions = 0;
    for (const scene of episode.scenes) {
      assert.ok(scene.id.startsWith(prefix), `${scene.id} starts with ${prefix}`);
      assert.ok(!ids.has(scene.id), `${scene.id} is unique`);
      ids.add(scene.id);
      if (scene.kind === "decision") decisions += 1;
      assert.equal(typeof scene.setup, "function", `${scene.id} setup`);
      assert.ok(scene.beats.length > 0, `${scene.id} beats`);
      for (const beat of scene.beats) {
        assert.equal(typeof beat.run, "function", `${scene.id} beat run`);
        const words = beat.caption.trim().split(/\s+/).length;
        assert.ok(words <= 32, `${scene.id}: ${words} words in "${beat.caption}"`);
        assert.ok(!banned.test(beat.caption), `${scene.id}: banned word in "${beat.caption}"`);
        assert.ok(!broken.test(beat.caption), `${scene.id}: broken caption "${beat.caption}"`);
      }
    }
    assert.ok(decisions >= 3, `${episode.id} has ${decisions} decisions`);
  });

  test(`${episode.id}: every question is valid, repeatable and marks its own answer right`, () => {
    const own = options.ownQuestions;
    assert.ok(own.length >= (options.minOwn ?? 10), `${own.length} own questions`);
    if (options.quizLength) assert.equal(episode.quiz.length, options.quizLength, "finale length");
    const ids = new Set();
    for (const generate of own) {
      const id = generate(rngCreate(1)).id;
      assert.ok(id.startsWith(prefix), `${id} starts with ${prefix}`);
      assert.ok(!ids.has(id), `${id} is unique`);
      ids.add(id);
    }
    for (let seed = 1; seed <= 60; seed += 1) {
      for (const generate of episode.quiz) {
        const q = generate(rngCreate(seed));
        assert.deepEqual(generate(rngCreate(seed)), q, `${q.id} repeats for seed ${seed}`);
        assert.ok(formats.includes(q.format), `${q.id} format`);
        for (const text of [q.prompt, q.explain]) {
          assert.equal(typeof text, "string", `${q.id} text`);
          assert.ok(!broken.test(text), `${q.id} seed ${seed}: broken text "${text}"`);
        }
        if (q.format === "choice" || q.format === "multiSelect") {
          const optionIds = q.options.map((o) => o.id);
          assert.equal(new Set(optionIds).size, optionIds.length, `${q.id} option ids unique`);
          for (const o of q.options) assert.equal(typeof o.why, "string", `${q.id} option ${o.id} has why`);
        }
        if (q.format === "numeric" || q.format === "chart") assert.ok(Number.isFinite(q.answer), `${q.id} seed ${seed} answer`);
        assert.equal(quizMark(q, q.answer).correct, true, `${q.id} seed ${seed} marks its own answer right`);
      }
    }
  });

  test(`${episode.id}: the cheat sheet has six lines and at most six terms`, () => {
    assert.equal(episode.sheet.lines.length, 6);
    assert.ok(episode.sheet.terms.length >= 4 && episode.sheet.terms.length <= 6);
    for (const line of episode.sheet.lines) {
      for (const part of line.parts) assert.ok(!broken.test(part.text), `broken sheet text ${part.text}`);
      assert.ok(!broken.test(line.note || ""), `broken note ${line.note}`);
    }
  });
}
