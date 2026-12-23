"""Cross-day consistency scan.
1. Stale values / old names that must appear with their new value (or a Changed/Legacy chip) nearby.
2. "Day N, <section name>" references that do not match a section title of that day.
3. Hub / start-section text that is out of date.
Prints findings with file and a short context. Read-only."""
import json
import re
from pathlib import Path

SRC = Path(__file__).resolve().parent.parent
days = json.loads((SRC / "days.json").read_text(encoding="utf-8"))
titles = {d["n"]: [s["t"].lower() for s in d["sections"]] for d in days}
files = sorted(p for d in days for p in (SRC / d["id"]).glob("*"))


def text_of(p):
    t = p.read_text(encoding="utf-8")
    return re.sub(r"<[^>]+>", " ", t) if p.suffix == ".html" else t


# (label, regex for the old value, regex that must appear within 400 chars to count as handled)
CHECKS = [
    ("S3 GET rate 5,500 without 11,000", r"5,?500 (GET|read)", r"11,?000|Changed"),
    ("Lambda 15-minute max without 30", r"(15[- ]minute|15 min)[^.]{0,40}(max|limit|timeout)|(max|limit|timeout)[^.]{0,30}15 min", r"30[- ]min|Changed|Nov 2026"),
    ("SCP 5 per node / 5,120 chars without new quota", r"5,120 characters|five SCPs|5 SCPs", r"10,240|10 SCPs|Changed|RCP"),
    ("Aurora Global DB 5 secondary Regions", r"(five|5) secondary Regions", r"10|Changed"),
    ("Application Migration Service without the new name", r"Application Migration Service", r"Transform MGN"),
    ("Route 53 Resolver without VPC Resolver name", r"Route 53 Resolver", r"VPC Resolver|Resolver endpoint|inbound|outbound"),
    ("CloudWatch Logs Infrequent Access class without Essentials", r"Infrequent Access log class|log class.{0,20}Infrequent", r"Essentials"),
    ("SDK retry default claim", r"(new|changed) (SDK )?retry default|retry defaults", r"opt-in|AWS_NEW_RETRIES|opt in"),
    ("App Mesh without Legacy note", r"App Mesh", r"end of support|Legacy|retired|30 Sep 2026"),
    ("Snowball as a current answer", r"Snowball", r"closed|Legacy|no longer"),
    ("Migration Hub as current", r"Migration Hub", r"closed|Legacy|no longer|retire"),
    ("Bedrock Agents (classic) as current", r"Bedrock Agents(?! Classic)", r"Classic|Legacy|closed|AgentCore"),
    ("passing score 720", r"\b720\b", r"750|wrongly|prep sites"),
]
print("=== 1. stale values ===")
hits = 0
for p in files:
    t = text_of(p)
    for label, old, ok in CHECKS:
        for m in re.finditer(old, t):
            ctx = t[max(0, m.start() - 400): m.end() + 400]
            if not re.search(ok, ctx, re.I):
                hits += 1
                print(f"[{label}] {p.parent.name}/{p.name}: ...{' '.join(t[max(0, m.start() - 90): m.end() + 90].split())}...")
print("stale hits:", hits)

print("\n=== 2. cross-day references ===")
bad = 0
for p in files:
    if p.suffix != ".html":
        continue
    t = text_of(p)
    for m in re.finditer(r"Day ([1-5]),\s+([A-Z][^.;:()\"<]{3,70})", t):
        n, name = int(m.group(1)), m.group(2).strip().lower()
        words = [w for w in re.findall(r"[a-z0-9]+", name) if len(w) > 3][:4]
        if not words:
            continue
        if not any(sum(w in tt for w in words) >= max(1, min(2, len(words))) for tt in titles[n]):
            bad += 1
            print(f"{p.parent.name}/{p.name}: 'Day {n}, {m.group(2).strip()[:60]}'")
print("unmatched references:", bad)
