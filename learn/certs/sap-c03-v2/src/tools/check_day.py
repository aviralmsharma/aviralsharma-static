"""Validate one day's source parts before building.

Usage:  python src/tools/check_day.py day1 [section_id ...]
Checks (only the listed sections when ids are given):
  - files are ASCII only: no em/en dashes, smart quotes or arrows typed as characters
  - each section's HTML part has the right <section id>, a .sec-h heading, a tldr, an Exam lens box,
    a misconceptions box and a <div class="quiz" data-q="..."> matching its id
  - no "slide N" wording
  - QUIZ / EXAM / FLASH / SOURCES data (evaluated with Node) are well formed:
      o 4 or 5 options for single answer, 5 or more for multiple response, a valid answer index,
      w (one explanation per option) with the same length as o, k skill tags valid for the day,
      at least one multiple-response question per section quiz, 4 or more questions per quiz
  - node --check passes on every JS part
Exit code 1 on any problem.
"""
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

SRC = Path(__file__).resolve().parent.parent
day_id = sys.argv[1]
only = set(sys.argv[2:])
days = json.loads((SRC / "days.json").read_text(encoding="utf-8"))
day = next(d for d in days if d["id"] == day_id)
secs = {s["id"]: s for s in day["sections"] if s["id"] != "exam"}
bp = (SRC.parent / "research" / "blueprint.md").read_text(encoding="utf-8")
all_skills = set(re.findall(r"^- (\d\.\d\.\d+) ", bp, re.M))
ddir = SRC / day_id
problems = []


def p(msg):
    problems.append(msg)


def sec_of(path):
    m = re.match(r"^\d+_(d\d+s\d+)", path.name)
    return m.group(1) if m else None


files = sorted(ddir.glob("*"))
for f in files:
    sid = sec_of(f)
    if only and sid not in only:
        continue
    t = f.read_text(encoding="utf-8")
    bad = sorted(set(ch for ch in t if ord(ch) > 127))
    if bad:
        p(f"{f.name}: non-ASCII characters {bad} (use plain hyphens and HTML entities)")
    if re.search(r"\bslides? \d", t, re.I):
        p(f"{f.name}: mentions 'slide N'")
    if f.suffix == ".js":
        r = subprocess.run(["node", "--check", str(f)], capture_output=True, text=True)
        if r.returncode:
            p(f"{f.name}: node --check failed: {r.stderr.strip()[:400]}")
    if f.suffix == ".html" and sid:
        if sid not in secs:
            p(f"{f.name}: section id {sid} is not in days.json for {day_id}")
            continue
        if f'<section class="sec" id="{sid}"' not in t:
            p(f"{f.name}: missing <section class=\"sec\" id=\"{sid}\" ...>")
        for need, label in (('class="sec-h"', "sec-h heading"), ('class="tldr"', "tldr line"),
                            ('callout lens', "Exam lens callout"), ('callout mis', "Misconceptions callout"),
                            (f'class="quiz" data-q="{sid}"', "quiz placeholder")):
            if need not in t:
                p(f"{f.name}: missing {label}")
        for aid in re.findall(r'class="anim" id="([^"]+)"', t):
            if not any(aid in (ddir / g.name).read_text(encoding="utf-8") for g in files if g.name.endswith("_anim.js")):
                p(f"{f.name}: animation box {aid} has no matching Anim('{aid}') / widget in any *_anim.js")
        for vid in re.findall(r'class="yt" data-id="([^"]+)"', t):
            if not re.fullmatch(r"[A-Za-z0-9_-]{11}", vid):
                p(f"{f.name}: video id {vid!r} does not look like a YouTube id")

# ---- data via node ----
data_files = [f for f in files if f.name.endswith("_data.js") and (not only or sec_of(f) in only)]
if data_files:
    js = "var QUIZ = {}, EXAM = [], FLASH = [], SOURCES = [];\n" + "\n".join(f.read_text(encoding="utf-8") for f in data_files) + \
         "\nprocess.stdout.write(JSON.stringify({QUIZ:QUIZ, EXAM:EXAM, FLASH:FLASH, SOURCES:SOURCES}));\n"
    with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as tf:
        tf.write(js)
        tmp = tf.name
    r = subprocess.run(["node", tmp], capture_output=True, text=True, encoding="utf-8")
    Path(tmp).unlink()
    if r.returncode:
        p("data files failed to run in node: " + r.stderr.strip()[:600])
    else:
        D = json.loads(r.stdout)
        day_skills = set(k for s in day["sections"] for k in s["k"])

        def check_q(q, where):
            o, a, w = q.get("o"), q.get("a"), q.get("w")
            if not isinstance(q.get("q"), str) or len(q["q"]) < 20:
                p(f"{where}: question text missing or too short")
            if not isinstance(o, list) or not all(isinstance(x, str) and x.strip() for x in o):
                p(f"{where}: o must be a list of non-empty strings")
                return
            if isinstance(a, list):
                if len(o) < 5 or len(a) < 2 or len(set(a)) != len(a) or not all(isinstance(x, int) and 0 <= x < len(o) for x in a):
                    p(f"{where}: multiple response needs 5+ options and 2+ distinct valid answer indexes (got {len(o)} options, a={a})")
            elif not (isinstance(a, int) and 0 <= a < len(o)) or len(o) not in (4, 5):
                p(f"{where}: single answer needs 4 or 5 options and a valid index (got {len(o)} options, a={a})")
            if not isinstance(w, list) or len(w) != len(o) or not all(isinstance(x, str) and len(x) > 15 for x in w):
                p(f"{where}: w must have one real explanation per option ({len(o)})")
            for k in q.get("k", []):
                if k not in all_skills:
                    p(f"{where}: unknown skill tag {k}")
            sid_here = q.get("s") or re.match(r"QUIZ\.(\w+)", where).group(1)
            if not q.get("k") and secs.get(sid_here, {}).get("k"):
                p(f"{where}: k (skill tags) missing")
            txt = " ".join([q.get("q", "")] + o)
            if re.search(r"all of the above|none of the above|both of the above", txt, re.I):
                p(f"{where}: options are shuffled, do not use 'all/none/both of the above'")
            if "<" in txt and re.search(r"<\s*/?\s*[a-z]+[^>]*>", txt):
                p(f"{where}: quiz text is plain text, no HTML tags")

        for sid, lst in D["QUIZ"].items():
            if sid not in secs:
                p(f"QUIZ.{sid}: not a section of {day_id}")
                continue
            if len(lst) < 4:
                p(f"QUIZ.{sid}: {len(lst)} questions, need 4 or more")
            if not any(isinstance(q.get("a"), list) for q in lst):
                p(f"QUIZ.{sid}: needs at least one multiple-response question")
            for i, q in enumerate(lst):
                check_q(q, f"QUIZ.{sid}[{i}]")
        targets = only or set(secs) - {"d1s00"}
        for sid in targets:
            if sid in secs and sid not in D["QUIZ"] and any(sec_of(f) == sid for f in files):
                p(f"QUIZ.{sid}: no quiz data")
        for i, q in enumerate(D["EXAM"]):
            where = f"EXAM[{i}] ({q.get('s')})"
            if q.get("s") not in secs:
                p(f"{where}: s must be a section id of {day_id}")
            check_q(q, where)
            if len(q.get("q", "").split()) < 60:
                p(f"{where}: exam stems should be full-length scenarios (60+ words, got {len(q.get('q','').split())})")
        for i, c in enumerate(D["FLASH"]):
            if not (isinstance(c.get("f"), str) and isinstance(c.get("b"), str) and c["f"] and c["b"]):
                p(f"FLASH[{i}]: needs f and b strings")
        for i, s in enumerate(D["SOURCES"]):
            if s.get("s") not in secs or not str(s.get("u", "")).startswith("https://"):
                p(f"SOURCES[{i}]: needs a valid section id and an https URL")
        print(f"data: {sum(len(v) for v in D['QUIZ'].values())} quiz questions in {len(D['QUIZ'])} sections, "
              f"{len(D['EXAM'])} exam questions ({sum(1 for q in D['EXAM'] if isinstance(q.get('a'), list))} multiple response), "
              f"{len(D['FLASH'])} flashcards, {len(D['SOURCES'])} sources")

if problems:
    print(f"{len(problems)} PROBLEM(S):")
    for x in problems:
        print("  -", x)
    sys.exit(1)
print("OK")
