import { ep13Episode } from "../../../../src/content/ep13/episode.js";
import { ep13Questions } from "../../../../src/content/ep13/questions.js";
import { episodeChecks } from "../episode_checks.js";

episodeChecks(ep13Episode, { ownQuestions: ep13Questions, minOwn: 10, quizLength: 15 });
