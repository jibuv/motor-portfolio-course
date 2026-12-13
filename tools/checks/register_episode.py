"""register_episode.py: register a built episode in the course (catalogue, built ids, review banks).
Usage: python3 tools/checks/register_episode.py 04"""
import re
import sys


def register(e):
    p = "src/content/course/catalogue.js"
    t = open(p).read()
    if f"ep{e}Episode" in t:
        return print(f"ep{e} already registered")
    t = t.replace('import { ep01Episode } from "../ep01/episode.js";',
                  f'import {{ ep01Episode }} from "../ep01/episode.js";\nimport {{ ep{e}Episode }} from "../ep{e}/episode.js";')
    m = re.search(r"export const coursePlayableEpisodes = \[(.*)\];", t)
    ids = sorted([x.strip() for x in m.group(1).split(",")] + [f"ep{e}Episode"], key=lambda s: int(s[2:4]))
    open(p, "w").write(t.replace(m.group(0), "export const coursePlayableEpisodes = [" + ", ".join(ids) + "];"))
    p = "src/content/course/episodes.js"
    t = open(p).read()
    m = re.search(r"export const courseBuiltIds = \[(.*)\];", t)
    ids = sorted([x.strip() for x in m.group(1).split(",")] + [f'"ep{e}"'])
    open(p, "w").write(t.replace(m.group(0), "export const courseBuiltIds = [" + ", ".join(ids) + "];"))
    p = "src/content/course/review_picks.js"
    t = open(p).read()
    t = t.replace('import { ep01Questions } from "../ep01/questions.js";',
                  f'import {{ ep01Questions }} from "../ep01/questions.js";\nimport {{ ep{e}Questions }} from "../ep{e}/questions.js";')
    open(p, "w").write(t.replace("  1: ep01Questions,\n", f"  1: ep01Questions,\n  {int(e)}: ep{e}Questions,\n"))
    print(f"ep{e} registered")


if __name__ == "__main__":
    register(sys.argv[1])
