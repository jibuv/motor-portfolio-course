/**
 * practice.js — The Lab: build-from-scratch exercises that play like episodes (ids `lab1` ...)
 * and hands-on guides for the learner's own computer.
 *
 * Exercise: a playable episode plus `kicker` ("Exercise 1"), `blurb` and `quizHeading`.
 * Guide: `{ id, title, blurb, asOf, blocks: [{ kind: "h"|"p"|"steps"|"code"|"expect"|"note", text?, items? }] }`.
 */

import { lab1Exercise } from "./lab1.js";
import { lab2Exercise } from "./lab2.js";
import { lab3Exercise } from "./lab3.js";
import { lab4Exercise } from "./lab4.js";
import { practiceGuidesList } from "./guides.js";

/** The build-from-scratch exercises, in order. */
export const practiceEpisodes = [lab1Exercise, lab2Exercise, lab3Exercise, lab4Exercise];

/** The hands-on guides, in order. */
export const practiceGuides = practiceGuidesList;
