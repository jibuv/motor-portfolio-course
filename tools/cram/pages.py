"""pages.py: find the page each chapter starts on in the rendered cram sheet PDF and write
design/cram/pages.json, so a second build fills the contents table's Page column.
Usage: python3 tools/cram/pages.py tools/cram/out/Motor_Portfolio_Cram_Sheet.pdf"""
import glob
import json
import os
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))


def main(pdf):
    text = subprocess.run(["pdftotext", "-layout", pdf, "-"], capture_output=True, text=True, check=True).stdout
    pages = text.split("\f")
    out = {}
    for f in sorted(glob.glob(os.path.join(ROOT, "design", "cram", "ep[0-9][0-9].json"))):
        e = json.load(open(f, encoding="utf-8"))
        mark = f"{e['station']} · {e['title']}"[:40]
        for i, page in enumerate(pages, 1):
            if mark in " ".join(page.split()):
                out[f"ep{e['episode']}"] = i
                break
    for i, page in enumerate(pages, 1):
        if "Every formula from the course, with the course" in " ".join(page.split()):
            out["formulas"] = i
    json.dump(out, open(os.path.join(ROOT, "design", "cram", "pages.json"), "w"), indent=1)
    print(out)


if __name__ == "__main__":
    main(sys.argv[1])
