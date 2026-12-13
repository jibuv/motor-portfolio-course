/** Episode 1 passes the shared episode checks (15 own questions; no review in episode 1). */
import { ep01Episode } from "../../../../src/content/ep01/episode.js";
import { ep01Questions } from "../../../../src/content/ep01/questions.js";
import { episodeChecks } from "../episode_checks.js";

episodeChecks(ep01Episode, { ownQuestions: ep01Questions, minOwn: 15, quizLength: 15 });
