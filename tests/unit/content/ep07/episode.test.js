import { ep07Episode } from "../../../../src/content/ep07/episode.js";
import { ep07Questions } from "../../../../src/content/ep07/questions.js";
import { episodeChecks } from "../episode_checks.js";
episodeChecks(ep07Episode, { ownQuestions: ep07Questions, minOwn: 10, quizLength: 15 });
