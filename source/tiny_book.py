"""Worked figures for the motor portfolio management syllabus: the Tiny Book."""
seg = {  # policies in force, average written premium, claim frequency, average claim cost
    "Young drivers": dict(pif=1000, prem=1200, freq=0.20, sev=4000),
    "Mature drivers": dict(pif=4000, prem=450, freq=0.08, sev=3200),
    "Families": dict(pif=3000, prem=550, freq=0.10, sev=3400),
    "Prestige cars": dict(pif=500, prem=1000, freq=0.09, sev=6000),
}
EXP = 0.30  # expense + commission ratio
def book(s):
    gwp = sum(v["pif"] * v["prem"] for v in s.values())
    clm = sum(v["pif"] * v["freq"] * v["sev"] for v in s.values())
    return gwp, clm
print("== Segment economics")
for k, v in seg.items():
    lc = v["freq"] * v["sev"]
    print(f"  {k}: PIF {v['pif']}, premium {v['prem']}, loss cost {lc:.0f}, LR {lc / v['prem']:.1%}, CR {lc / v['prem'] + EXP:.1%}, GWP {v['pif']*v['prem']:,}")
g, c = book(seg)
pif = sum(v["pif"] for v in seg.values())
print(f"  Book: PIF {pif:,}, GWP {g:,}, claims {c:,.0f}, LR {c/g:.1%}, CR {c/g+EXP:.1%}, avg premium {g/pif:.2f}, frequency {sum(v['pif']*v['freq'] for v in seg.values())/pif:.4f}")

print("\n== Mix shift: young drivers grow 50%, everything else unchanged")
s2 = {k: dict(v) for k, v in seg.items()}; s2["Young drivers"]["pif"] = 1500
g2, c2 = book(s2); p2 = sum(v["pif"] for v in s2.values())
print(f"  GWP {g2:,}, LR {c2/g2:.1%} (from {c/g:.1%}), avg premium {g2/p2:.2f} (from {g/pif:.2f}) with no rate change")

print("\n== Price walk: next year +8% rate, mix as above, PIF change")
avg0 = g / pif; avg1 = g2 * 1.08 / p2
mix_effect = (g2 / p2) / avg0 - 1
print(f"  avg premium {avg0:.2f} -> {avg1:.2f} = {avg1/avg0-1:+.2%}: rate +8.00%, mix {mix_effect:+.2%}, combined (1.08 x {1+mix_effect:.4f}) - 1 = {1.08*(1+mix_effect)-1:+.2%}")

print("\n== Written vs earned: +8% rate written evenly from 1 Jan on annual policies")
for yr, share in [(1, 0.5), (2, 1.0)]:
    print(f"  year {yr}: earned rate change {0.08*share:+.1%}")
print("  (year 1: a policy written at time t earns (1 - t) of its premium in the year; average 1/2)")

print("\n== Rate adequacy: claims inflation 10% vs rate 8% (earned 4% in year 1)")
lr0 = c / g
lr_y1 = lr0 * 1.10 / 1.04
print(f"  LR now {lr0:.1%}; year 1 {lr_y1:.1%} (x1.10/1.04); year 2 with no more rate {lr0*1.10**2/1.08:.1%} (x1.10²/1.08)")
print(f"  rate needed to hold LR over one year of 10% inflation: +10.0%; gap vs 8%: {1.10/1.08-1:.2%}")

print("\n== Volume funnel (one year)")
quotes, sales = 70000, 2100
inv, ren = 8500, 6800
print(f"  conversion {sales:,}/{quotes:,} = {sales/quotes:.1%}; retention {ren:,}/{inv:,} = {ren/inv:.1%}; lapse {1-ren/inv:.1%}")
print(f"  PIF next year = renewed {ren:,} + new {sales:,} = {ren+sales:,} ({(ren+sales)/inv-1:+.1%})")
print(f"  to stand still at 80% retention you must sell {inv-ren:,} new policies: conversion {(inv-ren)/quotes:.1%} of {quotes:,} quotes")

print("\n== Retention economics (one customer)")
prem, lr, exp, cac, r = 500, 0.62, 0.20, 80, 0.80
margin = prem * (1 - lr - exp)
ltv = sum(margin * r**t for t in range(0, 30)) - cac
print(f"  annual margin {prem}x(1-{lr}-{exp}) = {margin:.0f}; expected years 1/(1-r) = {1/(1-r):.1f}; LTV ≈ {margin}/(1-{r}) - {cac} = {margin/(1-r)-cac:.0f} (series {ltv:.0f})")
r2 = 0.85
print(f"  retention 80% -> 85%: LTV {margin/(1-r2)-cac:.0f} (+{(margin/(1-r2))/(margin/(1-r))-1:.0%})")

print("\n== Plan vs actual (month)")
plan_gwp, act_gwp, plan_lr, act_lr = 430000, 410000, 0.62, 0.655
print(f"  GWP {act_gwp-plan_gwp:+,} ({act_gwp/plan_gwp-1:+.1%}); LR {act_lr-plan_lr:+.1%} pts; underwriting result plan {plan_gwp*(1-plan_lr-EXP):,.0f} actual {act_gwp*(1-act_lr-EXP):,.0f}")

print("\n== Noise check: monthly young-driver claims")
n_pol_month = 1000 / 12
lam = n_pol_month * 0.20
import math
print(f"  expected claims per month {lam:.2f}; Poisson sd {math.sqrt(lam):.2f}; a month with {round(lam+2*math.sqrt(lam))} claims is only 2 sd above expected")

print("\n== Reinsurance: XoL 1m xs 1m on a 2.5m bodily injury claim")
claim, ret, lim = 2.5e6, 1e6, 1e6
rec = min(max(claim - ret, 0), lim)
print(f"  recovery {rec:,.0f}; net {claim-rec:,.0f} (above 2m returns to the insurer unless further layers)")

print("\n== Conversion vs price index (illustrative elasticity -3)")
for ch in [-0.05, 0.05]:
    print(f"  price {ch:+.0%} -> conversion x{(1+ch)**-3:.3f} -> {0.03*(1+ch)**-3:.2%} (from 3.00%)")
