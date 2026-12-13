import { ep15Episode } from "../../../../src/content/ep15/episode.js";
import { ep15Questions } from "../../../../src/content/ep15/questions.js";
import { episodeChecks } from "../episode_checks.js";

episodeChecks(ep15Episode, { ownQuestions: ep15Questions, minOwn: 10, quizLength: 15 });
