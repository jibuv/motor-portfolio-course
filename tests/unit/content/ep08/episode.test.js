import { ep08Episode } from "../../../../src/content/ep08/episode.js";
import { ep08Questions } from "../../../../src/content/ep08/questions.js";
import { episodeChecks } from "../episode_checks.js";
episodeChecks(ep08Episode, { ownQuestions: ep08Questions, minOwn: 10, quizLength: 15 });
