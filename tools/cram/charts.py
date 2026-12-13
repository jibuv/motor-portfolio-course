"""charts.py: draw the cram sheet's small charts from the episode content files.

Each design/cram/epNN.json block {"chart": {...}} is drawn to tools/cram/out/charts/<id>.png.
Chart spec: {"id", "type": "hbar"|"bar"|"line"|"waterfall", "title", "labels": [...],
"values": [...], "colors"?: [...], "texts"?: [...], "series"?: [{"name","values","color"}],
"band"?: [lo, hi], "unit"?: str}. Needs matplotlib (not a course dependency: a build tool).
Run: python3 tools/cram/charts.py
"""
import glob
import json
import os

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
OUT = os.path.join(HERE, "out", "charts")
NAVY, BLUE, GOLD, CORAL, GREEN, GREY = "#112D4E", "#2563A0", "#C49A42", "#E07A5F", "#1F7A4D", "#9AA3B2"
NAMED = {"navy": NAVY, "blue": BLUE, "gold": GOLD, "coral": CORAL, "green": GREEN, "grey": GREY,
         "young": "#E8704F", "mature": "#2AA88A", "families": "#D9A21B", "prestige": "#8C6AD8",
         "premium": "#3B82C4", "claims": "#D64560", "expense": "#A8998A", "profit": "#7BAF2A"}


def colour(c, i):
    if c is None:
        return [NAVY, CORAL, GOLD, BLUE, GREEN, GREY][i % 6]
    return NAMED.get(c, c)


def setup(spec, height=2.0):
    fig, ax = plt.subplots(figsize=(3.6, height), dpi=200)
    fig.patch.set_facecolor("#F4F6FA")
    ax.set_facecolor("#F4F6FA")
    for s in ("top", "right"):
        ax.spines[s].set_visible(False)
    ax.spines["left"].set_color("#C9D1DD")
    ax.spines["bottom"].set_color("#C9D1DD")
    ax.tick_params(labelsize=6.5, colors="#3A4250", length=0)
    ax.set_title(spec.get("title", ""), fontsize=7, fontweight="bold", color="#1E2128", loc="left", pad=6)
    return fig, ax


def draw(spec):
    kind = spec["type"]
    labels, values = spec.get("labels", []), spec.get("values", [])
    cols = [colour((spec.get("colors") or [None] * len(values))[i], i) for i in range(len(values))]
    texts = spec.get("texts") or [f"{v:,}" for v in values]
    if kind == "hbar":
        fig, ax = setup(spec, 0.45 + 0.32 * len(values))
        y = list(range(len(values)))[::-1]
        ax.barh(y, values, color=cols, height=0.55)
        ax.set_yticks(y, labels)
        ax.set_xticks([])
        ax.spines["bottom"].set_visible(False)
        for yi, v, t in zip(y, values, texts):
            ax.text(v, yi, " " + t, va="center", fontsize=6.5, fontweight="bold", color="#1E2128")
        ax.set_xlim(0, max(values) * 1.25)
    elif kind == "bar":
        fig, ax = setup(spec)
        ax.bar(labels, values, color=cols, width=0.6)
        ax.set_yticks([])
        ax.spines["left"].set_visible(False)
        for i, (v, t) in enumerate(zip(values, texts)):
            ax.text(i, v, t, ha="center", va="bottom", fontsize=6.5, fontweight="bold")
        ax.set_ylim(0, max(values) * 1.2)
    elif kind == "waterfall":
        fig, ax = setup(spec)
        running, bottoms, heights = 0, [], []
        for i, v in enumerate(values):
            if i == 0 or i == len(values) - 1:
                bottoms.append(0)
                heights.append(v)
                running = v if i == 0 else running
            else:
                bottoms.append(running if v >= 0 else running + v)
                heights.append(abs(v))
                running += v
        ax.bar(labels, heights, bottom=bottoms, color=cols, width=0.6)
        for i, (b, h, t) in enumerate(zip(bottoms, heights, texts)):
            ax.text(i, b + h, t, ha="center", va="bottom", fontsize=6, fontweight="bold")
        ax.set_yticks([])
        ax.spines["left"].set_visible(False)
        lo = min(bottoms)
        ax.set_ylim(lo * 0.9 if spec.get("zoom") else 0, max(b + h for b, h in zip(bottoms, heights)) * 1.12)
    elif kind == "line":
        fig, ax = setup(spec)
        x = labels
        if spec.get("band"):
            ax.axhspan(spec["band"][0], spec["band"][1], color="#DCE6F3", zorder=0)
        for i, s in enumerate(spec["series"]):
            ax.plot(range(len(x)), s["values"], marker="o", markersize=2.5, linewidth=1.4,
                    color=colour(s.get("color"), i), label=s.get("name"))
        ax.set_xticks(range(len(x)), x)
        if any(s.get("name") for s in spec["series"]):
            ax.legend(fontsize=6, frameon=False)
    else:
        raise ValueError(kind)
    fig.tight_layout(pad=0.4)
    path = os.path.join(OUT, spec["id"] + ".png")
    fig.savefig(path)
    plt.close(fig)
    return path


def blocks(content):
    for col in content.get("columns", []):
        for b in col:
            yield b
            if "box" in b:
                yield from (x for x in b.get("blocks", []))


def journey():
    """The learning journey strip: 16 numbered stations coloured by quarter, names alternating."""
    worlds = json.load(open(os.path.join(ROOT, "design", "worlds.json"), encoding="utf-8"))
    quarter = [NAVY] * 4 + [GOLD] * 3 + [GREEN] * 4 + [BLUE] * 5
    fig, ax = plt.subplots(figsize=(7.3, 1.05), dpi=220)
    ax.set_xlim(-0.6, 15.6)
    ax.set_ylim(-1.3, 1.3)
    ax.axis("off")
    ax.plot([0, 15], [0, 0], color="#C9D1DD", linewidth=2.5, zorder=0)
    for i, w in enumerate(worlds):
        ax.scatter([i], [0], s=150, color=quarter[i], zorder=2)
        ax.text(i, 0, str(i + 1), ha="center", va="center", fontsize=6, color="white", fontweight="bold", zorder=3)
        y = 0.62 if i % 2 == 0 else -0.62
        ax.text(i, y, w["station"].replace("The ", ""), ha="center", va="center", fontsize=5.2, color="#3A4250")
    fig.tight_layout(pad=0.1)
    fig.savefig(os.path.join(OUT, "journey.png"))
    plt.close(fig)


def main():
    os.makedirs(OUT, exist_ok=True)
    journey()
    n = 0
    for f in sorted(glob.glob(os.path.join(ROOT, "design", "cram", "*.json"))):
        for b in blocks(json.load(open(f, encoding="utf-8"))):
            if "chart" in b:
                draw(b["chart"])
                n += 1
    print(n, "charts drawn")


if __name__ == "__main__":
    main()
