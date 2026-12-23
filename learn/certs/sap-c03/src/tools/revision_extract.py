"""Digest of every section for writing the revision sheet: title, one-sentence summary,
misconceptions, exam lens and flashcards. Writes %TEMP%/sapc03-revision-extract.md"""
import json
import os
import re
import subprocess
import tempfile
from html.parser import HTMLParser
from pathlib import Path

SRC = Path(__file__).resolve().parent.parent
days = json.loads((SRC / "days.json").read_text(encoding="utf-8"))


def plain(h):
    h = re.sub(r"<(script|style|svg)[^>]*>.*?</\1>", " ", h, flags=re.S)
    h = re.sub(r"<li[^>]*>", "\n- ", h)
    h = re.sub(r"<[^>]+>", " ", h)
    import html as H
    return re.sub(r"[ \t]+", " ", H.unescape(h)).strip()


def block(h, cls):
    m = re.search(r'<div class="callout ' + cls + r'"[^>]*>(.*?)</div>', h, re.S)
    return plain(m.group(1)) if m else ""


out = []
for d in days:
    files = sorted((SRC / d["id"]).glob("*_data.js"))
    js = "var QUIZ = {}, EXAM = [], FLASH = [], SOURCES = [];\n" + "\n".join(
        "var __before = FLASH.length;\n" + f.read_text(encoding="utf-8") + f"\nfor (var i = __before; i < FLASH.length; i++) FLASH[i].s = FLASH[i].s || '{re.match(r'^\d+_(\w+?)_data', f.name).group(1)}';"
        for f in files) + "\nprocess.stdout.write(JSON.stringify(FLASH));"
    with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as tf:
        tf.write(js)
    flash = json.loads(subprocess.run(["node", tf.name], capture_output=True, text=True, encoding="utf-8").stdout)
    Path(tf.name).unlink()
    out.append(f"\n# {d['title']}\n")
    for s in d["sections"]:
        if s["id"] == "exam":
            continue
        f = next(iter((SRC / d["id"]).glob(f"*_{s['id']}.html")), None)
        if not f:
            continue
        h = f.read_text(encoding="utf-8")
        tl = re.search(r'<p class="tldr">(.*?)</p>', h, re.S)
        out.append(f"\n## {s['t']} ({s['lv'].upper()}, skills {' '.join(s['k'])})\n")
        out.append("Summary: " + (plain(tl.group(1)) if tl else "") + "\n")
        out.append("Misconceptions: " + block(h, "mis") + "\n")
        out.append("Exam lens: " + block(h, "lens") + "\n")
        fc = [c for c in flash if c.get("s") == s["id"]]
        if fc:
            out.append("Flashcards:\n" + "\n".join(f"- {c['f']}: {c['b']}" for c in fc) + "\n")
p = Path(os.environ["TEMP"]) / "sapc03-revision-extract.md"
p.write_text("\n".join(out), encoding="utf-8")
print(p, len("\n".join(out).split()), "words")
