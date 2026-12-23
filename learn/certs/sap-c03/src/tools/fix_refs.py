"""Exact (old, new) replacements; reports any pair it could not find."""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
PAIRS = [
    ("src/day2/12_d2s12.html", "(Day 1, SCPs)", "(Day 1, Service control policies end to end)"),
    ("src/day4/08_d4s08.html", "(Day 1, SCPs)", "(Day 1, Service control policies end to end)"),
    ("src/day5/08_d5s08.html", "(Day 1, SCPs)", "(Day 1, Service control policies end to end)"),
    ("src/day3/12_d3s12.html", "<b>Day 5, DRS, Resilience Hub, ARC, Route 53 failover</b>", "<b>Day 5, Multi-Region recovery tooling</b>"),
    ("src/day4/03_d4s03.html", "Day 4, AI evaluation and monitoring", "Day 4, Evaluating and monitoring AI"),
    ("src/day4/04_d4s04.html", "Day 4, AI evaluation and monitoring", "Day 4, Evaluating and monitoring AI"),
    ("src/day4/05_d4s05.html", "Day 4, AI evaluation and monitoring", "Day 4, Evaluating and monitoring AI"),
    ("src/day4/08_d4s08.html", "(Day 2, S3 replication)", "(Day 2, S3 at scale)"),
    ("src/day5/12_d5s12_data.js", "the Lambda limits (Docker, VPC, 15 minutes)", "the Lambda limits (no Docker daemon, a 15-minute timeout in exam-era questions, 30 minutes since Nov 2026)"),
    ("research/facts-c-cloud-native.md", "- 2026-11-10: New SDK retry defaults (standard mode everywhere, new backoff and quota costs).",
     "- 2026-11-10: New SDK retry behaviour announced (standard mode, new backoff and quota costs). CORRECTION 22 Dec 2026: the SDK docs say it is opt-in for now (AWS_NEW_RETRIES_2026=true), not yet the default; Day 5 teaches it as opt-in."),
]
for rel, old, new in PAIRS:
    p = ROOT / rel
    t = p.read_text(encoding="utf-8")
    n = t.count(old)
    if not n:
        print("NOT FOUND:", rel, "|", old[:60])
        continue
    p.write_text(t.replace(old, new), encoding="utf-8", newline="\n")
    print(f"ok x{n}: {rel}")
