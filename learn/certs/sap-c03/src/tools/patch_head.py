"""One-off: turn the copied postgres head into the SAP-C03 day-page head (tokens + new CSS)."""
from pathlib import Path

SRC = Path(__file__).resolve().parent.parent
p = SRC / "common" / "head.html"
t = p.read_text(encoding="utf-8")

PAIRS = [
    ("<title>PostgreSQL MVCC and Vacuum - study guide</title>", "<title>{{TITLE}} - SAP-C03 study guide</title>"),
    ('localStorage.getItem("pgvac-guide-v1")', 'localStorage.getItem("sapc03-guide-v1:prefs")'),
    ("    <b>PostgreSQL MVCC and Vacuum</b>\n    <span>Study guide for the RDS / Aurora PostgreSQL deck</span>\n",
     "    <b>{{TITLE}}</b>\n    <span>{{SUBTITLE}}</span>\n    {{DAYNAV}}\n"),
    ('<div id="progtxt">0 of 13 sections ready</div>', '<div id="progtxt"></div>'),
    ('<span id="tbrk">0:00 / 30:00</span>', '<span id="tbrk">-</span>'),
]
for old, new in PAIRS:
    if old not in t:
        raise SystemExit("not found: " + old[:60])
    t = t.replace(old, new)

CSS = r"""
/* ---------- SAP-C03 additions ---------- */
.daynav{display:flex;gap:4px;flex-wrap:wrap;margin:8px 0 2px}
.daynav a{font-size:.74em;font-weight:700;text-decoration:none;color:#c9d1e4;background:#26304a;border-radius:6px;padding:2px 8px;white-space:nowrap}
.daynav a.on{background:#6b4cff;color:#fff}
.daynav a:hover{background:#34406a}
html[data-theme=dark] .daynav a{background:#151b29}
html[data-theme=dark] .daynav a.on{background:#6b4cff}
.lv.ex{background:#c62f3c}
.chip.new{background:#e3f6ec;color:#0c6b40}
.chip.chg{background:#fff1c9;color:#7a5200}
.chip.leg{background:#eceef3;color:#5a6478;text-decoration:line-through}
.chip.sk{background:var(--chipbg);color:var(--muted);font-family:var(--mono);font-weight:600}
html[data-theme=dark] .chip.new{background:#133528;color:#6fe3ab}
html[data-theme=dark] .chip.chg{background:#372e12;color:#ffd166}
html[data-theme=dark] .chip.leg{background:#171e2c;color:#8d98b3}
.skills{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:-2px 0 10px;font-size:.8rem;color:var(--muted)}
.callout.lens{background:#effaf6;border-color:#bfe8d7}
.callout.lens b.h{color:#0c6b40}
html[data-theme=dark] .callout.lens{background:#0b1a14;border-color:#1d4535}
html[data-theme=dark] .callout.lens b.h{color:#6fe3ab}
.callout.first{background:#f4f1ff;border-color:#ddd3ff}
html[data-theme=dark] .callout.first{background:#130f26;border-color:#2e2758}
.qtags{display:flex;gap:4px;flex-wrap:wrap;margin:-4px 0 6px}
.qk{font-family:var(--mono);font-size:.68rem;padding:0 6px;border-radius:4px;background:var(--chipbg);color:var(--muted)}
.qmulti{display:inline-block;font-size:.72rem;font-weight:700;padding:1px 8px;border-radius:10px;background:var(--tint-y);color:var(--warn);vertical-align:1px;white-space:nowrap}
.qcount{margin:-2px 0 4px}
/* AWS-style architecture diagrams drawn inline as SVG */
.arch{margin:14px 0;border:1px solid var(--line2);border-radius:12px;background:var(--card);padding:10px;overflow-x:auto}
.arch svg{display:block;width:100%;height:auto;min-width:560px}
.arch svg text{fill:var(--ink);font-size:12px}
.arch svg text.m{fill:var(--muted);font-size:11px}
.arch svg text.w{fill:#fff;font-weight:600}
.arch svg .bx{fill:var(--card);stroke:var(--line2);stroke-width:1.2}
.arch svg .ln{stroke:var(--muted);stroke-width:1.6;fill:none}
.arch .cap2{font-size:.82rem;color:var(--muted);margin-top:6px}
/* side-by-side comparison cards */
.cmp{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin:12px 0}
.cmp > div{border:1px solid var(--line2);border-radius:12px;padding:10px 14px;background:var(--soft2)}
.cmp h4{margin:0 0 4px}
.cmp ul{margin:4px 0 0;padding-left:1.1em;font-size:.9rem}
"""
t = t.replace("</style>", CSS + "</style>", 1)
p.write_text(t, encoding="utf-8", newline="\n")
print("head patched:", len(t))
