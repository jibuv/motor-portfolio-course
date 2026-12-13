import { ep14Episode } from "../../../../src/content/ep14/episode.js";
import { ep14Questions } from "../../../../src/content/ep14/questions.js";
import { episodeChecks } from "../episode_checks.js";

episodeChecks(ep14Episode, { ownQuestions: ep14Questions, minOwn: 10, quizLength: 15 });
