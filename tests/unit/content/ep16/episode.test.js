import { ep16Episode } from "../../../../src/content/ep16/episode.js";
import { ep16Questions } from "../../../../src/content/ep16/questions.js";
import { episodeChecks } from "../episode_checks.js";

episodeChecks(ep16Episode, { ownQuestions: ep16Questions, minOwn: 10, quizLength: 15 });
