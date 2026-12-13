import { ep02Episode } from "../../../../src/content/ep02/episode.js";
import { ep02Questions } from "../../../../src/content/ep02/questions.js";
import { episodeChecks } from "../episode_checks.js";

episodeChecks(ep02Episode, { ownQuestions: ep02Questions, minOwn: 10, quizLength: 15 });
