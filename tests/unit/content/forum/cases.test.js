/** The Forum's case files: well-formed, sourced, logged, and marking their own answers right. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { forumCaseFiles, forumCapstone } from "../../../../src/content/forum/forum.js";
import { rngCreate } from "../../../../src/domain/rng.js";
import { quizMark } from "../../../../src/domain/quiz.js";
import { quizPictureKinds } from "../../../../src/domain/quiz_picture.js";

const formats = ["numeric", "choice", "multiSelect", "spotError"];
const broken = /undefined|NaN|\[object Object\]/;
const worlds = JSON.parse(readFileSync(new URL("../../../../design/worlds.json", import.meta.url), "utf8"));
const log = readFileSync(new URL("../../../../design/forum-sources.md", import.meta.url), "utf8").replace(/\s+/g, " ");

test("five case files, in order, with their labels and world", () => {
  assert.equal(forumCaseFiles.length, 5);
  assert.equal(forumCapstone.id, "capstone");
  forumCaseFiles.forEach((file, index) => {
    assert.equal(file.id, `case${index + 1}`);
    assert.equal(file.number, index + 1);
    assert.equal(file.kicker, `Case file ${index + 1}`);
    assert.equal(file.quizHeading, "The case");
    assert.equal(file.quizLine, "Real pages, quoted. Pass mark: 80%.");
    assert.ok(file.title && file.blurb, `${file.id} title and blurb`);
    assert.deepEqual(file.scenes, []);
    const world = worlds.find((w) => w.id === file.world);
    assert.ok(world && /^ep(0[2-9]|1[0-6])$/.test(file.world), `${file.id} world ${file.world}`);
    assert.equal(file.background, world.bg, `${file.id} background`);
    assert.ok(file.sheet.lines.length <= 6 && file.sheet.terms.length <= 6, `${file.id} sheet size`);
    assert.ok(file.quiz.length >= 5, `${file.id} has ${file.quiz.length} questions`);
  });
});

test("question ids are unique and prefixed by their case file", () => {
  const ids = new Set();
  for (const file of forumCaseFiles) {
    for (const generate of file.quiz) {
      const id = generate(rngCreate(1)).id;
      assert.match(id, new RegExp(`^${file.id}-q\\d+$`));
      assert.ok(!ids.has(id), `${id} unique`);
      ids.add(id);
    }
  }
});

test("every question is sourced, quotes its page, and the quote is logged", () => {
  for (const file of forumCaseFiles) {
    for (const generate of file.quiz) {
      const q = generate(rngCreate(1));
      assert.ok(q.source && q.source.label, `${q.id} source label`);
      assert.match(q.source.url, /^https:\/\/[^\s]+$/, `${q.id} https url`);
      assert.ok(log.includes(q.source.url), `${q.id} url logged`);
      const quotes = [...q.prompt.matchAll(/“([^”]+)”/g)].map((m) => m[1]);
      assert.ok(quotes.length >= 1, `${q.id} quotes its source`);
      for (const quote of quotes) assert.ok(log.includes(quote.replace(/\s+/g, " ")), `${q.id} quote logged: ${quote}`);
      assert.ok(Number.isInteger(q.fromEpisode) && q.fromEpisode >= 1 && q.fromEpisode <= 16, `${q.id} fromEpisode`);
    }
  }
});

test("every question is valid, repeatable and marks its own answer right over 20 seeds", () => {
  for (const file of forumCaseFiles) {
    for (let seed = 1; seed <= 20; seed += 1) {
      for (const generate of file.quiz) {
        const q = generate(rngCreate(seed));
        assert.deepEqual(generate(rngCreate(seed)), q, `${q.id} repeats for seed ${seed}`);
        assert.ok(formats.includes(q.format), `${q.id} format ${q.format}`);
        assert.ok(q.concept, `${q.id} concept`);
        for (const text of [q.prompt, q.explain]) {
          assert.equal(typeof text, "string", `${q.id} text`);
          assert.ok(!broken.test(text), `${q.id}: broken text "${text}"`);
        }
        if (q.format === "choice" || q.format === "multiSelect") {
          const optionIds = q.options.map((o) => o.id);
          assert.equal(new Set(optionIds).size, optionIds.length, `${q.id} option ids unique`);
          for (const o of q.options) assert.ok(typeof o.why === "string" && o.why.length > 0, `${q.id} option ${o.id} has why`);
          const answers = q.format === "choice" ? [q.answer] : q.answer;
          for (const a of answers) assert.ok(optionIds.includes(a), `${q.id} answer ${a} is an option`);
        }
        if (q.format === "spotError") assert.ok(q.lines.some((line) => line.id === q.answer), `${q.id} answer line`);
        if (q.format === "numeric") assert.ok(Number.isFinite(q.answer), `${q.id} answer`);
        if (q.picture) {
          assert.ok(["numeric", "choice", "multiSelect"].includes(q.format), `${q.id} picture only on numeric/choice/multiSelect`);
          assert.ok(quizPictureKinds.includes(q.picture.kind), `${q.id} picture kind`);
        }
        assert.equal(quizMark(q, q.answer).correct, true, `${q.id} seed ${seed} marks its own answer right`);
      }
    }
  }
});
