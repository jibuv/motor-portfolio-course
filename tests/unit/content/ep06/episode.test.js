import { ep06Episode } from "../../../../src/content/ep06/episode.js";
import { ep06Questions } from "../../../../src/content/ep06/questions.js";
import { episodeChecks } from "../episode_checks.js";
episodeChecks(ep06Episode, { ownQuestions: ep06Questions, minOwn: 10, quizLength: 15 });
