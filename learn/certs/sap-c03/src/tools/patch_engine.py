"""One-off: cut the postgres-specific blocks out of the copied engine and splice in the
multi-day versions (exam, optional blocks, break budget). Reports any marker it cannot find."""
from pathlib import Path

SRC = Path(__file__).resolve().parent.parent
eng_p = SRC / "common" / "engine.js"
e = eng_p.read_text(encoding="utf-8")
exam = (SRC / "tools" / "exam_block.js").read_text(encoding="utf-8")
optb = (SRC / "tools" / "optional_block.js").read_text(encoding="utf-8")


def cut(text, start, end, repl="", include_end=False):
    i = text.find(start)
    j = text.find(end, i + 1) if i >= 0 else -1
    if i < 0 or j < 0:
        raise SystemExit(f"marker not found: {start[:50]!r} .. {end[:50]!r}")
    if include_end:
        j += len(end)
    return text[:i] + repl + text[j:]


e = cut(e, "/* ---------- presenter ---------- */", "/* ---------- flashcards ---------- */")
e = cut(e, "/* ---------- exam ---------- */", "/* ---------- Q&A bank ---------- */", exam)
e = cut(e, "/* ---------- pg_stat_user_tables explorer ---------- */", "/* ---------- [Optional] blocks ----------")
sync_line = "  function sync(box){ var t = $('.tog', box); if (t) t.textContent = box.classList.contains('collapsed') ? 'show' : 'hide'; }\n"
e = cut(e, "/* ---------- [Optional] blocks ----------", sync_line, optb, include_end=True)

old_break = "var BREAK = 0.5 * 3600e3,"
if old_break not in e:
    raise SystemExit("break marker not found")
e = e.replace(old_break, "var BREAK = (PAGE.breakMin || 30) * 60e3,")
e = e.replace("var an = document.getElementById('a-analyze'); if (an && an._rerender) an._rerender();",
              "$$('.anim').forEach(function(a){ if (a._rerender) a._rerender(); });")
eng_p.write_text(e, encoding="utf-8", newline="\n")
print("engine patched:", len(e), "chars")
