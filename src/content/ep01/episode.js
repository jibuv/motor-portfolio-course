/**
 * episode.js — Episode 1, The Desk: the portfolio manager's job. Scenes in play order, the
 * finale (15 own questions) and the cheat sheet.
 */

import { ep01Scene1, ep01Scene2 } from "./scenes_open.js";
import { ep01Scene3, ep01Decision1 } from "./scenes_book.js";
import { ep01Scene4, ep01Scene5, ep01Decision2 } from "./scenes_people.js";
import { ep01Scene6, ep01Scene7, ep01Decision3 } from "./scenes_rhythm.js";
import { ep01Questions } from "./questions.js";
import { ep01CheatLines, ep01SheetTerms } from "./sheet.js";

/** The playable Episode 1. */
export const ep01Episode = {
  id: "ep01",
  number: 1,
  title: "The portfolio manager's job",
  world: "ep01",
  background: "#13294B",
  scenes: [ep01Scene1, ep01Scene2, ep01Scene3, ep01Decision1, ep01Scene4, ep01Scene5, ep01Decision2,
    ep01Scene6, ep01Scene7, ep01Decision3],
  quiz: ep01Questions,
  sheet: { lines: ep01CheatLines, terms: ep01SheetTerms },
};
