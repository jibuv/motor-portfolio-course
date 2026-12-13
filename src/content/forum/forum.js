/**
 * forum.js — The Forum: the case bank, in case files of rising difficulty, and
 * the capstone. A case file is an episode with no scenes, only a quiz whose
 * questions quote a real source (`question.source = { label, url }`); the
 * explanation is the model answer. The capstone is a playable episode.
 * Each carries `kicker`, `blurb` and `quizHeading`; case files may set
 * `quizLine` (the opening card's line, e.g. "Real pages, quoted. Pass mark: 80%.").
 *
 * Cases must be real: quote only text read on the page, short, with a link.
 * Sources and the date each was read are logged in design/forum-sources.md.
 */

import { forumCaseFile1, forumCaseFile2 } from "./cases_1.js";
import { forumCaseFile3, forumCaseFile4 } from "./cases_2.js";
import { forumCaseFile5 } from "./cases_3.js";
import { forumCapstoneEpisode } from "./capstone.js";

/** The case files, easiest first. */
export const forumCaseFiles = [forumCaseFile1, forumCaseFile2, forumCaseFile3, forumCaseFile4, forumCaseFile5];

/** The capstone episode: a simulated year with the Tiny Book. */
export const forumCapstone = forumCapstoneEpisode;
