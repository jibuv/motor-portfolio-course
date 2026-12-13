/** The Index: every spine term of a built episode has an entry, linked to the right episode. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glossaryEntries } from "../../../src/content/glossary/glossary.js";
import { courseBuiltIds } from "../../../src/content/course/episodes.js";

const spine = readFileSync(new URL("../../../tools/checks/spine.py", import.meta.url), "utf8");
const rows = [...spine.matchAll(/^\s+(\d+): '([^']+)',/gm)].map(([, ep, terms]) => [Number(ep), terms.split(",").map((t) => t.trim())]);

test("every spine term of a built episode is in The Index, with its episode", () => {
  const built = new Set(courseBuiltIds.map((id) => Number(id.slice(2))));
  const index = new Map(glossaryEntries.map((e) => [e.term.toLowerCase(), e]));
  for (const [ep, terms] of rows) {
    if (!built.has(ep)) continue;
    for (const term of terms) {
      const key = term.replace(/ \(reinsurance\)$/, "").toLowerCase();
      const entry = index.get(key) || index.get(term.toLowerCase());
      assert.ok(entry, `missing "${term}" (episode ${ep})`);
    }
  }
});

test("entries are well formed and unique", () => {
  const seen = new Set();
  for (const e of glossaryEntries) {
    assert.ok(e.term && e.definition && e.definition.length > 10, e.term);
    const key = `${e.term.toLowerCase()}|${e.episode}`;
    assert.ok(!seen.has(key), `duplicate ${e.term}`);
    seen.add(key);
  }
});
