"""Builds index.html (hub) and dayN.html from the parts in src/. UTF-8 without BOM, LF.
Run:  python src/build.py      (or powershell -File src/build.ps1)"""
import pathlib, re, sys

SRC = pathlib.Path(__file__).resolve().parent
OUT = SRC.parent
SH = SRC / "shared"

def read(p):
    return p.read_text(encoding="utf-8")

def head(title, brand, sub, hub):
    s = read(SH / "p1_head.html")
    s = s.replace("/*EXTRA_CSS*/", read(SH / "p1b_extra.css"))
    s = s.replace("/*UI2_CSS*/", read(SH / "p1c_ui2.css") + read(SH / "p1d_shell.css"))
    s = s.replace("{{SEARCH}}", "Search all of this page" if hub else "Search this day")
    s = s.replace("{{RESETLBL}}", "All quiz scores, reading marks, timers and exams on every page" if hub else "This day's quiz scores, reading marks and timer")
    s = s.replace("{{RESETBTN}}", "Reset everything" if hub else "Reset this day")
    s = s.replace("{{TITLE}}", title).replace("{{BRAND}}", brand).replace("{{SUB}}", sub)
    s = s.replace("{{TMRSTYLE}}", ' style="display:none"' if hub else "")
    return s

def scripts(parts):
    body = "\n".join(read(p) for p in parts)
    return "\n<script>\n'use strict';\n" + body + "\n</script>\n</body>\n</html>\n"

def content(folder):
    files = sorted(folder.glob("content*.html"))
    return "\n".join(read(f) for f in files) + "\n</main>\n"

day_dirs = sorted([p for p in SRC.glob("day*") if p.is_dir()], key=lambda p: int(p.name[3:]))
# every page gets every day's terms.js (glossary + acronym additions), so cross-day terms resolve everywhere
common = [SH / "icons.js", SH / "p0_common.js", SH / "glossary.js"] + [d / "terms.js" for d in day_dirs if (d / "terms.js").exists()]
libs = [SH / "p4_engine.js", SH / "p6_diagrams.js", SH / "p7_widgets.js", SH / "p8_ui2.js", SH / "p9_shell.js"]
built = []
for d in day_dirs:
    n = int(d.name[3:])
    parts = common + [d / "export.js", d / "data.js"] + libs + [d / "anims.js"]
    parts = [p for p in parts if p.exists()]
    if n <= 8:
        title, sub = "Day %d - AgentCore and more" % n, "Day %d of 8 - multi-agent systems on AWS" % n
    else:
        x = "ABCDEFGH"[n - 9]
        title, sub = "Deep dive %s - AgentCore and more" % x, "Deep dive %s - beyond the 8 days" % x
    html = head(title, "AgentCore and more", sub, False) + content(d) + scripts(parts)
    (OUT / ("day%d.html" % n)).write_text(html, encoding="utf-8", newline="\n")
    built.append(("day%d.html" % n, len(html)))
hub = SRC / "hub"
parts = common + [d / "export.js" for d in day_dirs if (d / "export.js").exists()] + [hub / "data.js"] + libs + [hub / "anims.js"]
parts = [p for p in parts if p.exists()]
html = head("AgentCore and more - 8-day study guide", "AgentCore and more", "8 days: Bedrock, Strands, MCP, A2A, AgentCore", True) + content(hub) + scripts(parts)
(OUT / "index.html").write_text(html, encoding="utf-8", newline="\n")
built.append(("index.html", len(html)))
bad = 0
for name, size in built:
    t = (OUT / name).read_text(encoding="utf-8")
    na = sum(1 for c in t if ord(c) > 127)
    bad += na
    print("wrote %-12s %5d KB  non-ascii chars: %d" % (name, size // 1024, na))
sys.exit(1 if bad else 0)
