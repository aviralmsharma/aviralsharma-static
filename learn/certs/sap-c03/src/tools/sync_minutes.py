"""Set each section's planned minutes to the reading estimate (rounded to 5) in days.json,
and keep the "N min" label in each section heading in step. Usage: python src/tools/sync_minutes.py day1 [wpm]"""
import json
import re
import subprocess
import sys
from pathlib import Path

SRC = Path(__file__).resolve().parent.parent
day_id = sys.argv[1]
wpm = sys.argv[2] if len(sys.argv) > 2 else "130"
out = subprocess.run([sys.executable, str(SRC / "tools" / "timing.py"), day_id, wpm], capture_output=True, text=True).stdout
est = {m.group(1): int(m.group(2)) for m in re.finditer(r"^(d\d+s\d+)\s+\d+\s+\d+\s+\d+\s+\d+\s+\d+\s+(\d+)", out, re.M)}
djs = SRC / "days.json"
text = djs.read_text(encoding="utf-8")
for sid, e in est.items():
    new = max(10, int(5 * round(e / 5)))
    text, n = re.subn(r'(\{"id":"' + sid + r'".*?"min":)\d+', lambda m: m.group(1) + str(new), text, count=1)
    f = next((SRC / day_id).glob(f"*_{sid}.html"))
    h = f.read_text(encoding="utf-8")
    h2 = re.sub(r'(<span class="meta">)\d+( min)', lambda m: m.group(1) + str(new) + m.group(2), h, count=1)
    if h2 != h:
        f.write_text(h2, encoding="utf-8", newline="\n")
    print(sid, e, "->", new)
djs.write_text(text, encoding="utf-8", newline="\n")
day = next(d for d in json.loads(text) if d["id"] == day_id)
tot = sum(s["min"] for s in day["sections"])
print("day total incl. exam:", tot, "min =", round(tot / 60, 2), "h")
