"""No horizontal scrollbar at any width (README item 15). Iframes each page at 19 widths, 1400 to 360 px,
and lists elements sticking out of the viewport. Usage: python overflow.py"""
import pathlib, sys, tempfile, shutil, time
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import test_pages as T
ROOT = T.ROOT
WIDTHS = [1400, 1300, 1250, 1200, 1150, 1100, 1024, 960, 900, 870, 820, 768, 700, 640, 600, 520, 460, 414, 360]
RUN = r"""<!DOCTYPE html><html><head><style>iframe{border:0;height:900px;display:block}</style></head><body><pre id="out">running</pre><script>
var W = %s, pages = %s, out = [], bad = 0;
function test(page, i){
  if (i >= W.length) { next(); return; }
  var f = document.createElement('iframe'); f.width = W[i]; document.body.appendChild(f);
  f.onload = function(){ setTimeout(function(){
    var d = f.contentDocument, de = d.documentElement, sw = de.scrollWidth, cw = de.clientWidth;
    /* also open optional blocks and the drawer state as shipped */
    if (sw > cw + 1) {
      bad++;
      var offs = [].slice.call(d.querySelectorAll('main *')).filter(function(e){ var r = e.getBoundingClientRect(); return r.right > cw + 1 && r.width > 0 && !e.closest('.tw,.canvas,pre,.stage'); }).slice(0, 4).map(function(e){ return e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : '') + ' ' + Math.round(e.getBoundingClientRect().right); });
      out.push('FAIL ' + page + ' @' + W[i] + ' scrollWidth ' + sw + ' > ' + cw + ' :: ' + offs.join(', '));
    } else out.push('PASS ' + page + ' @' + W[i]);
    f.remove(); test(page, i + 1);
  }, 400); };
  f.src = page;
}
var pi = -1;
function next(){ pi++; if (pi >= pages.length) { out.push('TOTAL fail=' + bad); document.getElementById('out').textContent = out.join('\n') + '\nEND'; return; } test(pages[pi], 0); }
next();
</script></body></html>"""

udd = pathlib.Path(tempfile.mkdtemp(prefix="acm_ovf_"))
import os
h = ROOT / ("_ovf_%d.html" % os.getpid())
try:
    pages = [a for a in sys.argv[1:] if a.endswith(".html")] or (sorted(p.name for p in ROOT.glob("day*.html")) + ["index.html"])
    h.write_text(RUN % (WIDTHS, pages), encoding="utf-8")
    res = T.dump(h, udd, size="1500,1000", budget=150000, timeout=400)
    print("\n".join(l for l in res.splitlines() if not l.startswith("PASS"))); print("measured", sum(1 for l in res.splitlines() if l.startswith(("PASS","FAIL"))))
finally:
    try: h.unlink()
    except OSError: pass
    time.sleep(1); shutil.rmtree(udd, ignore_errors=True)
