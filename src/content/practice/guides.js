/**
 * guides.js — The Lab's hands-on guides for the learner's own computer. Commands checked on
 * 2026-12-13 against the official pages: pandas (pip install pandas), Matplotlib
 * (python -m pip install -U matplotlib), JupyterLab (pip install jupyterlab; jupyter lab) and
 * scikit-learn 1.10 (fetch_openml(data_id=41214, as_frame=True), as in its Poisson example).
 */

const guideToolkit = `# toolkit.py: the portfolio toolkit (grows through the course)
def loss_ratio(claims, premium):
    return claims / premium

def combined_ratio(claims, expenses, premium):
    return (claims + expenses) / premium

def underwriting_result(premium, expenses, claims):
    return premium - expenses - claims

def control_limits(expected, k=2):
    sd = expected ** 0.5          # Poisson: sd = square root of the expected count
    return expected - k * sd, expected + k * sd

def premium_bridge(pif0, gwp0, pif1, gwp_new_mix, rate):
    avg0 = gwp0 / pif0
    volume = (pif1 - pif0) * avg0
    mix = gwp_new_mix - pif1 * avg0
    rate_effect = gwp_new_mix * rate
    return volume, mix, rate_effect`;

const guideCheck = `from toolkit import loss_ratio, combined_ratio, control_limits, premium_bridge
print(round(loss_ratio(3_114_000, 5_150_000), 3))                  # 0.605
print(round(combined_ratio(3_114_000, 1_545_000, 5_150_000), 3))  # 0.905
print([round(x, 2) for x in control_limits(16.67)])               # [8.5, 24.84]
print([round(x) for x in premium_bridge(8500, 5_150_000, 9000, 5_750_000, 0.08)])  # [302941, 297059, 460000]`;

const guideFreq = `import pandas as pd
from sklearn.datasets import fetch_openml

freq = fetch_openml(data_id=41214, as_frame=True).frame   # French motor third-party liability
print(freq.shape)
print(freq.columns.tolist())

freq["age_band"] = pd.cut(freq["DrivAge"], [17, 25, 35, 50, 65, 100])
view = freq.groupby("age_band", observed=True).agg(policies=("IDpol", "count"),
                                                    exposure=("Exposure", "sum"),
                                                    claims=("ClaimNb", "sum"))
view["frequency"] = view["claims"] / view["exposure"]
view["share_of_exposure"] = view["exposure"] / view["exposure"].sum()
print(view.round(3))`;

const guideTest = `import numpy as np

rng = np.random.default_rng(7)
quotes = 5000                                   # quotes in each group
control = rng.binomial(quotes, 0.030)           # current price: 3.0% convert
treated = rng.binomial(quotes, 0.026)           # +5% price: about 2.6% convert
p1, p2 = control / quotes, treated / quotes
pooled = (control + treated) / (2 * quotes)
se = (pooled * (1 - pooled) * (2 / quotes)) ** 0.5
z = (p1 - p2) / se
print(f"control {p1:.2%}, treated {p2:.2%}, difference {p1 - p2:.2%}, z = {z:.2f}")
print("significant" if abs(z) > 2 else "not yet: keep the test running")`;

const guideReport = `import matplotlib.pyplot as plt

months = list(range(1, 13))
claims = [14, 19, 17, 12, 21, 16, 25, 15, 18, 13, 30, 17]   # simulated, as in Exercise 1
expected, sd = 16.67, 16.67 ** 0.5

fig, (tiles, chart) = plt.subplots(2, 1, figsize=(8.3, 11.7), height_ratios=[1, 2])
tiles.axis("off")
for i, (label, value) in enumerate([("Premium vs plan", "-20,000"), ("Loss ratio vs plan", "+3.5 pts"),
                                    ("Result vs plan", "-15,950")]):
    tiles.text(0.17 + i * 0.33, 0.6, value, ha="center", fontsize=22, weight="bold")
    tiles.text(0.17 + i * 0.33, 0.35, label, ha="center", fontsize=11)
chart.fill_between([0.5, 12.5], expected - 2 * sd, expected + 2 * sd, alpha=0.2, label="2 sd band")
chart.axhline(expected + 3 * sd, linestyle="--", label="3 sd")
chart.plot(months, claims, marker="o", label="young-driver claims")
chart.set_xlabel("month"); chart.set_ylabel("claims"); chart.legend()
fig.suptitle("Tiny Book: monthly portfolio report")
fig.savefig("monthly_report.pdf")
print("saved monthly_report.pdf")`;

/** The guides, in order. */
export const practiceGuidesList = [
  { id: "toolkit", title: "Set up the portfolio toolkit", asOf: "2026-12",
    blurb: "Python, pandas, Matplotlib and JupyterLab on your own computer, and the first toolkit functions.",
    blocks: [
      { kind: "h", text: "1. Install the tools" },
      { kind: "p", text: "You need Python 3. Each tool's own page recommends a virtual environment, so the course's packages stay separate from anything else on your computer." },
      { kind: "code", text: "python -m venv portfolio\n# Windows: portfolio\\Scripts\\activate    macOS/Linux: source portfolio/bin/activate\npython -m pip install -U pip\npip install pandas\npython -m pip install -U matplotlib\npip install jupyterlab scikit-learn" },
      { kind: "code", text: "jupyter lab" },
      { kind: "expect", text: "JupyterLab opens in your browser." },
      { kind: "h", text: "2. Write the toolkit" },
      { kind: "p", text: "Save this as toolkit.py in the folder where you start JupyterLab. Each function is one formula from the course, written once and reused." },
      { kind: "code", text: guideToolkit },
      { kind: "h", text: "3. Check it against the Tiny Book" },
      { kind: "code", text: guideCheck },
      { kind: "expect", text: "0.605, 0.905, [8.5, 24.84] and [302941, 297059, 460000]: the course's figures." },
    ] },
  { id: "real-data", title: "A portfolio view of real claims data", asOf: "2026-12",
    blurb: "Load the public French motor dataset and look at it as a portfolio manager: segments, exposure and frequency.",
    blocks: [
      { kind: "p", text: "The French motor third-party liability data (freMTPL2freq, OpenML dataset 41214) holds one row per policy: about 678,000 rows with exposure, claim counts and rating factors. scikit-learn loads it straight from OpenML." },
      { kind: "code", text: guideFreq },
      { kind: "expect", text: "About 678,000 rows and 12 columns: IDpol, ClaimNb, Exposure, Area, VehPower, VehAge, DrivAge, BonusMalus, VehBrand, VehGas, Density, Region. Frequency is highest in the youngest band." },
      { kind: "note", text: "OpenML's description says 677,991 policies; scikit-learn's own example shows 678,013 rows. Small differences between versions of a dataset are normal: note the number you loaded." },
      { kind: "steps", items: ["Frequency here is claims ÷ exposure (policy-years), as in the pricing course.", "The share_of_exposure column is the book's mix by age band: compare it with the frequency column.", "The claim amounts are in a second dataset, freMTPL2sev (OpenML 41215, one row per claim). Load it with fetch_openml(data_id=41215, as_frame=True).frame, print its columns, then join it to the policies on IDpol to get severity by band."] },
    ] },
  { id: "price-test", title: "Simulate a price test and analyse it", asOf: "2026-12",
    blurb: "Two groups of quotes, two prices: is the difference in conversion real or noise?",
    blocks: [
      { kind: "p", text: "A price test sends some quotes the current price (control) and some a new price (treated). The question is whether the difference in conversion is bigger than chance would produce." },
      { kind: "code", text: guideTest },
      { kind: "expect", text: "Two conversion rates, their difference and z, the difference divided by its standard error. Beyond about 2, the difference is unlikely to be noise." },
      { kind: "steps", items: ["Change the seed and run again: the result moves. That is noise.", "Double quotes to 10,000: the standard error shrinks, so the same true difference is easier to see.", "In a real test, check that testing prices this way is permitted where you operate, and fair to customers."] },
    ] },
  { id: "monthly-report", title: "A one-page monthly portfolio report", asOf: "2026-12",
    blurb: "KPI tiles and a control chart on one A4 page, saved as a PDF.",
    blocks: [
      { kind: "p", text: "A monthly report leads with the few numbers that matter against plan, then shows whether this month is signal or noise." },
      { kind: "code", text: guideReport },
      { kind: "expect", text: "monthly_report.pdf: three tiles on top, a control chart below with month 11 above the dashed line." },
      { kind: "note", text: "Replace the simulated counts with your own book's figures, one line per segment if you have them. Keep the definitions written down beside the report." },
    ] },
];
