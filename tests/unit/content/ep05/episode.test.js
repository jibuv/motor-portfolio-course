import { ep05Episode } from "../../../../src/content/ep05/episode.js";
import { ep05Questions } from "../../../../src/content/ep05/questions.js";
import { episodeChecks } from "../episode_checks.js";
episodeChecks(ep05Episode, { ownQuestions: ep05Questions, minOwn: 10, quizLength: 15 });
