"""Cross-day coverage: questions per exam skill, exam pool domain shares, totals."""
import json
import re
import subprocess
import tempfile
from collections import Counter
from pathlib import Path

SRC = Path(__file__).resolve().parent.parent
skills = re.findall(r"^- (\d\.\d\.\d+) ", (SRC.parent / "research" / "blueprint.md").read_text(encoding="utf-8"), re.M)
days = json.loads((SRC / "days.json").read_text(encoding="utf-8"))
quiz_k, exam_k, exam_dom = Counter(), Counter(), Counter()
tot = Counter()
for d in days:
    files = sorted((SRC / d["id"]).glob("*_data.js"))
    js = "var QUIZ = {}, EXAM = [], FLASH = [], SOURCES = [];\n" + "\n".join(f.read_text(encoding="utf-8") for f in files) + \
         "\nprocess.stdout.write(JSON.stringify({QUIZ:QUIZ, EXAM:EXAM, FLASH:FLASH, SOURCES:SOURCES}));"
    with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as tf:
        tf.write(js)
    D = json.loads(subprocess.run(["node", tf.name], capture_output=True, text=True, encoding="utf-8").stdout)
    Path(tf.name).unlink()
    for lst in D["QUIZ"].values():
        for q in lst:
            tot["quiz"] += 1
            tot["multi"] += isinstance(q["a"], list)
            for k in q.get("k", []):
                quiz_k[k] += 1
    for q in D["EXAM"]:
        tot["exam"] += 1
        for k in set(q.get("k", [])):
            exam_k[k] += 1
        if q.get("k"):
            exam_dom[q["k"][0][0]] += 1
    tot["flash"] += len(D["FLASH"])
    tot["sources"] += len(D["SOURCES"])
    tot["sections"] += len([s for s in d["sections"] if s["id"] != "exam"])
    tot["minutes"] += sum(s["min"] for s in d["sections"])
print(dict(tot))
low = [(s, quiz_k[s], exam_k[s]) for s in skills if quiz_k[s] + exam_k[s] < 3]
print("skills with fewer than 3 questions:", low if low else "none")
print("skills with no exam-pool question:", [s for s in skills if exam_k[s] == 0] or "none")
n = sum(exam_dom.values())
w = {"1": 25, "2": 25, "3": 15, "4": 15, "5": 20}
print("exam pool by domain (share vs weight):", {f"D{k}": f"{exam_dom[k]} = {100 * exam_dom[k] / n:.0f}% vs {w[k]}%" for k in sorted(w)})
