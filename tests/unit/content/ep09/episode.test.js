import { ep09Episode } from "../../../../src/content/ep09/episode.js";
import { ep09Questions } from "../../../../src/content/ep09/questions.js";
import { episodeChecks } from "../episode_checks.js";
episodeChecks(ep09Episode, { ownQuestions: ep09Questions, minOwn: 10, quizLength: 15 });
