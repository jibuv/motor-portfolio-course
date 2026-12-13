import { ep10Episode } from "../../../../src/content/ep10/episode.js";
import { ep10Questions } from "../../../../src/content/ep10/questions.js";
import { episodeChecks } from "../episode_checks.js";
episodeChecks(ep10Episode, { ownQuestions: ep10Questions, minOwn: 10, quizLength: 15 });
