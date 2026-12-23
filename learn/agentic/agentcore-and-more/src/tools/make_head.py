"""One-time: derive src/shared/p1_head.html from the reference guide's p1_head.html.
Keeps its CSS and sidebar; swaps in tokens the build fills per page; appends p1b_extra.css."""
import pathlib, sys
here = pathlib.Path(__file__).resolve().parents[1]
ref = here.parents[2] / "database" / "postgres-vacuum" / "src" / "p1_head.html"
s = ref.read_text(encoding="utf-8")
pairs = [
    ("<title>PostgreSQL MVCC and Vacuum - study guide</title>", "<title>{{TITLE}}</title>"),
    ('localStorage.getItem("pgvac-guide-v1")', 'localStorage.getItem("acm-guide-v1")'),
    ("<b>PostgreSQL MVCC and Vacuum</b>", "<b>{{BRAND}}</b>"),
    ("<span>Study guide for the RDS / Aurora PostgreSQL deck</span>", "<span>{{SUB}}</span>"),
    ('<div id="progtxt">0 of 13 sections ready</div>', '<div id="progtxt"></div>'),
    ('<div id="tmr">', '<div id="tmr"{{TMRSTYLE}}>'),
]
for a, b in pairs:
    if s.count(a) != 1:
        sys.exit("anchor not found once: " + a)
    s = s.replace(a, b)
if s.count("</style>") != 1:
    sys.exit("style end not unique")
s = s.replace("</style>", "/*EXTRA_CSS*/\n</style>")  # build.py inserts shared/p1b_extra.css here
bad = [c for c in s if ord(c) > 127]
print("non-ascii chars:", len(bad))
(here / "shared" / "p1_head.html").write_text(s, encoding="utf-8", newline="\n")
print("ok", len(s) // 1024, "KB")
