import { ep12Episode } from "../../../../src/content/ep12/episode.js";
import { ep12Questions } from "../../../../src/content/ep12/questions.js";
import { episodeChecks } from "../episode_checks.js";
episodeChecks(ep12Episode, { ownQuestions: ep12Questions, minOwn: 10, quizLength: 15 });
