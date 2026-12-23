"""Screenshots of chosen page states via an iframe harness. Usage: python shots.py <outdir>"""
import pathlib, sys, time, tempfile, shutil
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import test_pages as T

ROOT = T.ROOT
OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
INJ = r"""<style>*,*::before,*::after{transition:none!important;animation:none!important}</style>
<script>
(function(){
  var q = {}; location.search.slice(1).split('&').forEach(function(p){ var i = p.indexOf('='); var k = i < 0 ? p : p.slice(0, i); if (k) q[k] = decodeURIComponent(i < 0 ? '' : p.slice(i + 1)); });
  if (q.dark === '1') { store.theme = 'dark'; applyTheme(); } else { store.theme = 'light'; applyTheme(); }
  if (q.adark === '1') { store.archDark = true; document.dispatchEvent(new Event('archtheme')); }
  if (q.click2) { var c2 = document.querySelector(q.click2); if (c2) c2.click(); }
  if (q.el) {
    var el = document.getElementById(q.el);
    if (q.slot) { var kv = q.slot.split(':'); el._setSlot(kv[0], kv[1]); }
    var n = parseInt(q.n || '0', 10);
    for (var i = 0; i < n; i++) { var st = el.querySelector('[data-a=step]'); if (st) st.click(); var pr = el.querySelector('.pred:not([hidden]) button'); if (pr && i < n - 1) pr.click(); }
    if (q.click) { var b = el.querySelector(q.click); if (b) b.click(); }
    var off = parseInt(q.off || '130', 10);
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - off);
  }
})();
</script>"""

SHOTS_D2 = [
  ("d2-01-top.png", "day2.html", "", "1440,900"),
  ("d2-02-family.png", "day2.html", "el=dg-family&n=2", "1440,900"),
  ("d2-03-family-laptop-dark.png", "day2.html", "el=dg-family&slot=run:laptop&n=1&dark=1", "1440,900"),
  ("d2-04-sloop.png", "day2.html", "el=a-sloop&n=4&dark=1", "1440,900"),
  ("d2-05-concur.png", "day2.html", "el=a-concur&n=4", "1440,900"),
  ("d2-06-provider.png", "day2.html", "el=dg-provider&slot=prov:anthropic&n=2", "1440,900"),
  ("d2-07-window.png", "day2.html", "el=a-window&n=5&dark=1", "1440,900"),
  ("d2-08-interrupt.png", "day2.html", "el=a-interrupt&n=3", "1440,900"),
  ("d2-09-stream.png", "day2.html", "el=a-stream&n=3&dark=1", "1440,900"),
  ("d2-10-barge.png", "day2.html", "el=a-barge&n=4", "1440,900"),
  ("d2-11-fwmatrix.png", "day2.html", "el=w-fw&dark=1", "1440,900"),
  ("d2-12-perm.png", "day2.html", "el=a-perm&n=2", "1440,900"),
  ("d2-13-ci.png", "day2.html", "el=dg-ci&n=3", "1440,900"),
  ("d2-14-ci-acr-dark.png", "day2.html", "el=dg-ci&slot=where:acr&n=5&dark=1&adark=1", "1440,900"),
  ("d2-15-870.png", "day2.html", "el=dg-family&dark=1", "870,900"),
  ("d2-16-phone.png", "day2.html", "el=a-interrupt&n=3", "390,844"),
  ("d2-17-window-calc.png", "day2.html", "el=w-window", "1440,900"),
  ("d2-18-harness-table.png", "day2.html", "el=d2s8&off=-60", "1440,900"),
]
SHOTS = [
  ("01-day1-top.png", "day1.html", "", "1440,900"),
  ("02-day1-top-dark.png", "day1.html", "dark=1", "1440,900"),
  ("03-loop-anim.png", "day1.html", "el=a-loop&n=5&dark=1", "1440,900"),
  ("04-converse-anim.png", "day1.html", "el=a-converse&n=2", "1440,900"),
  ("05-endpoints-diagram.png", "day1.html", "el=dg-endpoints&n=2", "1440,900"),
  ("06-providers-cpoa.png", "day1.html", "el=dg-providers&slot=path:cpoa&n=2&dark=1", "1440,900"),
  ("07-model-matrix.png", "day1.html", "el=w-models&dark=1", "1440,900"),
  ("08-quota-calc.png", "day1.html", "el=w-quota", "1440,900"),
  ("09-cris-anim-dark.png", "day1.html", "el=a-cris&n=4&dark=1&adark=1", "1440,900"),
  ("10-cache-anim.png", "day1.html", "el=a-cache&n=3", "1440,900"),
  ("11-quiz.png", "day1.html", "el=d1s6&click=.quiz .opt&dark=1&off=-2400", "1440,900"),
  ("12-hub.png", "index.html", "dark=1", "1440,900"),
  ("13-hub-certs.png", "index.html", "el=hubcert", "1440,900"),
  ("14-day1-870.png", "day1.html", "el=dg-endpoints&dark=1", "870,900"),
  ("15-settings.png", "day1.html", "click2=%23setbtn", "1440,900"),
  ("16-drawer-870.png", "day1.html", "click2=%23hamb&dark=1", "870,900"),
  ("17-phone-390.png", "day1.html", "el=d1s3", "390,844"),
  ("18-phone-quiz-390.png", "day1.html", "el=d1s9&off=-1700&dark=1", "390,844"),
]

SHOTS_D2 += [("d2-19-code.png", "day2.html", "el=d2s2&off=-200", "1440,900"), ("d2-20-sloop-light.png", "day2.html", "el=a-sloop&n=4", "1440,900")]
# Usage: python shots.py <outdir> [d2 | src/dayN/shots.json] [name filters...]
#   shots.json = [["png name", "dayN.html", "query string", "1440,900"], ...]
import json, os
_sel = sys.argv[2] if len(sys.argv) > 2 else ""
if _sel == "d2": SHOTS = SHOTS_D2
elif _sel.endswith(".json"): SHOTS = [tuple(x) for x in json.loads(pathlib.Path(_sel).read_text(encoding="utf-8"))]
_only = [a for a in sys.argv[3:]]
if _only: SHOTS = [s for s in SHOTS if any(o in s[0] for o in _only)]
PID = os.getpid()
temps = []
try:
    copies = {}
    for name in sorted(set(s[1] for s in SHOTS)):
        src = (ROOT / name).read_text(encoding="utf-8")
        i = src.rfind("</body>")
        t = ROOT / ("_s_%d_%s" % (PID, name)); t.write_text(src[:i] + INJ + src[i:], encoding="utf-8"); temps.append(t); copies[name] = t
    for png, page, qs, size in SHOTS:
        w, hgt = size.split(",")
        harness = ROOT / ("_h_%d.html" % PID)
        harness.write_text('<!DOCTYPE html><html><head><style>html,body{margin:0;overflow:hidden}iframe{border:0;width:%spx;height:%spx}</style></head><body><iframe src="%s?%s"></iframe></body></html>' % (w, hgt, copies[page].name, qs), encoding="utf-8")
        temps.append(harness)
        udd = pathlib.Path(tempfile.mkdtemp(prefix="acm_shot_"))
        sz = T.shot(harness, OUT / png, udd, size)
        print(png, sz)
        time.sleep(1); shutil.rmtree(udd, ignore_errors=True)
finally:
    for t in set(temps):
        try: t.unlink(missing_ok=True)
        except OSError: pass
