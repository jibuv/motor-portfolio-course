"""tiny_book_more.py: shared extensions of the Tiny Book that several episodes use, defined once
so episodes agree: two sales channels (episodes 4, 8, 10, 13) and the claims split by cover
(episodes 7, 12, 14). All simulated as part of the running example; totals reconcile with
tiny_book_model.py and the funnel in tiny_book_scenarios.py."""
from tiny_book_model import SEGMENTS, book_totals, pct, rnd

# Channel: quotes, sales, renewal invitations, renewals, acquisition cost per sale.
CHANNELS = {
    "direct": {"name": "Direct (web and phone)", "quotes": 10000, "sales": 700,
               "invited": 4250, "renewed": 3570, "cost_per_sale": 90},
    "pcw": {"name": "Price-comparison sites", "quotes": 60000, "sales": 1400,
            "invited": 4250, "renewed": 3230, "cost_per_sale": 55},
}

# Share of the book's claims cost by cover (sums to 1).
COVER_SHARES = {
    "accidental_damage": ("Accidental damage", 0.40),
    "tp_property": ("Third-party property damage", 0.25),
    "tp_injury": ("Third-party bodily injury", 0.25),
    "theft": ("Theft", 0.05),
    "windscreen": ("Windscreen", 0.05),
}


def channels():
    out = {}
    for key, c in CHANNELS.items():
        out[key] = {**c, "conversion_pct": pct(c["sales"] / c["quotes"], 2),
                    "retention_pct": pct(c["renewed"] / c["invited"]),
                    "acquisition_total": c["sales"] * c["cost_per_sale"]}
    out["order"] = list(CHANNELS)
    return out


def covers():
    claims = rnd(book_totals(SEGMENTS)["claims"], 0)
    rows = [{"key": k, "name": n, "share_pct": pct(s, 0), "claims": rnd(claims * s, 0)}
            for k, (n, s) in COVER_SHARES.items()]
    return {"total": claims, "rows": rows}


def more():
    return {"channels": channels(), "covers": covers()}
