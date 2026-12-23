"""Estimate reading time per section from the source parts and compare with the planned minutes.

core words = words outside [data-opt] blocks, videos and teach-back.
estimate   = core words / WPM + 2 min per animation box + 1.2 min per quiz question.
Usage: python src/tools/timing.py day1 [wpm]
"""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

SRC = Path(__file__).resolve().parent.parent
day_id = sys.argv[1]
WPM = int(sys.argv[2]) if len(sys.argv) > 2 else 130
day = next(d for d in json.loads((SRC / "days.json").read_text(encoding="utf-8")) if d["id"] == day_id)
ddir = SRC / day_id


class Words(HTMLParser):
    VOID = {"br", "img", "input", "hr", "meta", "link", "path", "rect", "line", "circle", "polygon", "polyline", "ellipse", "use", "stop"}

    def __init__(self):
        super().__init__()
        self.stack = []          # (tag, is_optional_or_skipped)
        self.core = 0
        self.opt = 0

    def skipping(self):
        return any(s for _, s in self.stack)

    def handle_starttag(self, tag, attrs):
        if tag in self.VOID:
            return
        a = dict(attrs)
        cls = a.get("class", "") or ""
        skip = "data-opt" in a or any(c in cls.split() for c in ("yt", "teach")) or tag in ("svg", "script", "style", "textarea")
        self.stack.append((tag, skip))

    def handle_startendtag(self, tag, attrs):
        pass

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                break

    def handle_data(self, data):
        n = len(data.split())
        if self.skipping():
            self.opt += n
        else:
            self.core += n


js = "\n".join(f.read_text(encoding="utf-8") for f in sorted(ddir.glob("*_data.js")))
tot_plan = tot_est = 0
print(f"{'section':8} {'plan':>4} {'core':>5} {'opt':>5} {'anim':>4} {'quiz':>4} {'est':>5}  diff")
for s in day["sections"]:
    if s["id"] == "exam":
        continue
    f = next(iter(sorted(ddir.glob(f"*_{s['id']}.html"))), None)
    if not f:
        continue
    html = f.read_text(encoding="utf-8")
    p = Words()
    p.feed(html)
    anims = html.count('class="anim"')
    m = re.search(s["id"] + r"\s*:\s*\[(.*?)\n\s*\]\s*\}?\s*\)?", js, re.S)
    quiz = len(re.findall(r"\{\s*q\s*:", m.group(1))) if m else 0
    est = p.core / WPM + 2 * anims + 1.2 * quiz
    tot_plan += s["min"]
    tot_est += est
    print(f"{s['id']:8} {s['min']:>4} {p.core:>5} {p.opt:>5} {anims:>4} {quiz:>4} {est:>5.0f}  {est - s['min']:+.0f}")
print(f"TOTAL plan {tot_plan} min, estimate {tot_est:.0f} min at {WPM} wpm (optional blocks not included)")
