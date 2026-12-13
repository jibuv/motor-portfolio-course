import { ep11Episode } from "../../../../src/content/ep11/episode.js";
import { ep11Questions } from "../../../../src/content/ep11/questions.js";
import { episodeChecks } from "../episode_checks.js";
episodeChecks(ep11Episode, { ownQuestions: ep11Questions, minOwn: 10, quizLength: 15 });
