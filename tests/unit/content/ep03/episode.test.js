import { ep03Episode } from "../../../../src/content/ep03/episode.js";
import { ep03Questions } from "../../../../src/content/ep03/questions.js";
import { episodeChecks } from "../episode_checks.js";

episodeChecks(ep03Episode, { ownQuestions: ep03Questions, minOwn: 10, quizLength: 15 });
