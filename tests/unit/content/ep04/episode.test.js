import { ep04Episode } from "../../../../src/content/ep04/episode.js";
import { ep04Questions } from "../../../../src/content/ep04/questions.js";
import { episodeChecks } from "../episode_checks.js";

episodeChecks(ep04Episode, { ownQuestions: ep04Questions, minOwn: 10, quizLength: 15 });
