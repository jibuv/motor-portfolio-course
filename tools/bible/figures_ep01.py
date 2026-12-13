"""figures_ep01.py: Episode 1 (The Desk). What each segment leaves after claims and running
costs, as money (premium - costs - claims, exact) and per 100 of premium (100 - loss ratio
shown - 30), both computed so the subtraction on screen checks."""
from tiny_book_model import EXPENSE_RATIO, SEGMENTS, book_figures, rnd, segment_figures


def extra():
    rows = []
    for key, seg in SEGMENTS.items():
        s = segment_figures(seg)
        costs = rnd(s["gwp"] * EXPENSE_RATIO, 0)
        rows.append({"key": key, "name": s["name"], "premium": s["gwp"], "costs": costs,
                     "claims": s["claims"], "left": s["gwp"] - costs - s["claims"],
                     "left_per_100": rnd(100 - s["loss_ratio_pct"] - 30, 1)})
    book = book_figures()
    costs = rnd(book["gwp"] * EXPENSE_RATIO, 0)
    closest = max(rows, key=lambda r: 100 - r["left_per_100"])
    most = max(rows, key=lambda r: r["left"])
    return {"segments": rows, "book_costs": costs,
            "book_left": book["gwp"] - costs - book["claims"],
            "book_left_per_100": rnd(100 - book["loss_ratio_pct"] - 30, 1),
            "closest_to_loss": closest["key"], "earns_most": most["key"]}
