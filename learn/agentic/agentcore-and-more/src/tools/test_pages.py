"""Headless Edge checks for the built pages. Usage: python test_pages.py [shots]
Writes temp copies next to the pages, runs Edge --dump-dom, prints PASS/FAIL lines, deletes the copies."""
import pathlib, subprocess, time, re, html, sys, tempfile, shutil, os

ROOT = pathlib.Path(__file__).resolve().parents[2]
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
ERRCAP = "<script>window.__errs=[];window.addEventListener('error',function(e){window.__errs.push(String(e.message)+' @'+e.lineno)});</script>"

RUN_DAY = r"""
<script>
(function(){
var out=[], ok=0, bad=0;
function chk(name, cond, info){ if(cond){ok++; out.push('PASS '+name);} else {bad++; out.push('FAIL '+name+(info?' :: '+info:''));} }
try {
  window.confirm=function(){return true;};
  chk('no script errors at load', window.__errs.length===0, window.__errs.join(' | '));
  // quiz data integrity
  var qn=0, qbad=[];
  Object.keys(QUIZ).forEach(function(k){ QUIZ[k].forEach(function(q,i){ qn++; var a=Array.isArray(q.a)?q.a:[q.a];
    if(!q.w||q.w.length!==q.o.length) qbad.push(k+'#'+i+' w'); if(a.some(function(x){return x<0||x>=q.o.length;})) qbad.push(k+'#'+i+' a'); }); });
  chk('quiz items have w per option and valid answers ('+qn+')', qbad.length===0, qbad.join(','));
  var EXD=window['EXAM_D'+PAGE.day]; if (EXD) { var eb=[]; EXD.forEach(function(q,i){ var a=Array.isArray(q.a)?q.a:[q.a]; if(!q.w||q.w.length!==q.o.length) eb.push(i); if(!SECMAP[q.s]) eb.push('s'+i); if(a.some(function(x){return x>=q.o.length;})) eb.push('a'+i); }); chk('exam bank items valid ('+EXD.length+')', eb.length===0, eb.join(',')); }
  var FL=window['FLASH_D'+PAGE.day]||[]; chk('flashcards '+FL.length, FL.length>=20 && FL.every(function(c){return c.d===PAGE.day && c.f && c.b;}));
  // every section in registry exists on the page
  var miss=SECTIONS.filter(function(s){return !document.getElementById(s.id);}).map(function(s){return s.id;});
  chk('all registry sections on page', miss.length===0, miss.join(','));
  // each section has a quiz box with data
  SECTIONS.forEach(function(s){ if(s.lv==='lt') return; var q=document.querySelector('#'+s.id+' .quiz'); chk('quiz rendered '+s.id, q && q.querySelectorAll('.qcard').length===(QUIZ[s.id]||[]).length && (QUIZ[s.id]||[]).length>0); });
  // glossary keys exist
  var gb=[].slice.call(document.querySelectorAll('.g')).map(function(e){return e.getAttribute('data-g');}).filter(function(k){return !GLOSS[k];});
  chk('glossary terms defined', gb.length===0, gb.join(','));
  // animations: step all the way through, then back
  [].slice.call(document.querySelectorAll('.anim')).forEach(function(a){
    var st=a.querySelector('[data-a=step]'), n=0, guard=0;
    while(st && !st.disabled && guard<60){ st.click(); var pr=a.querySelector('.pred:not([hidden]) button'); if(pr) pr.click(); guard++; }
    var ctr=(a.querySelector('.ctr')||{}).textContent||'';
    var m=/step (\d+) \/ (\d+)/.exec(ctr);
    chk('anim completes '+a.id, m && m[1]===m[2] && a.querySelector('.stage').innerHTML.length>50, ctr);
    a.querySelector('[data-a=back]').click(); a.querySelector('[data-a=reset]').click();
  });
  chk('no errors after animations', window.__errs.length===0, window.__errs.join(' | '));
  // diagrams: every slot option and every step
  [].slice.call(document.querySelectorAll('.arch')).forEach(function(d){
    var sv=d.querySelector('svg'); chk('diagram drawn '+d.id, !!sv && sv.querySelectorAll('use').length>2);
    var sels=[].slice.call(d.querySelectorAll('select[data-slot]'));
    sels.forEach(function(se){ [].slice.call(se.options).forEach(function(o){ d._setSlot(se.getAttribute('data-slot'), o.value); chk('swap '+d.id+' '+o.value, !!d.querySelector('svg') && window.__errs.length===0, window.__errs.join('|')); }); });
    var st=d.querySelector('[data-a=step]'), g=0; while(st && !st.disabled && g<30){ st.click(); g++; }
    chk('diagram steps '+d.id+' ('+g+')', g>0 && d.querySelector('.acap .n'));
    var sw=d.querySelector('g.nd.swap'); if(sw){ sw.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:300,clientY:300})); chk('swap menu opens '+d.id, !!d.querySelector('.swapmenu')); }
  });
  // widgets (day-specific)
__EXTRA__
  chk('plan table', document.querySelectorAll('#plan tr').length===SECTIONS.length+2);
  var tl=(document.getElementById('tstudyof')||{}).textContent||''; var tot=SECTIONS.reduce(function(a,s){return a+s.min;},0); var want='of '+Math.floor(tot/60)+':'+('0'+tot%60).slice(-2);
  chk('timer label '+want, tl.indexOf(want)===0, tl);
  chk('optional blocks', document.querySelectorAll('.opt-blk .opt-bar').length>=3);
  chk('no slide refs', !/\bslide \d/i.test(document.querySelector('main').textContent));
  // answer a quiz: correct picks -> ready
  var box=document.querySelector('#__QSEC__ .quiz'), q=QUIZ.__QSEC__;
  [].slice.call(box.querySelectorAll('.qcard')).forEach(function(card,i){ var it=q[i]; var ans=Array.isArray(it.a)?it.a:[it.a]; var opts=[].slice.call(card.querySelectorAll('.opt'));
    ans.forEach(function(k){ var o=opts.filter(function(b){return b.textContent===it.o[k];})[0]||opts.filter(function(b){return b.textContent.indexOf(it.o[k])===0;})[0]; if(o) o.click(); }); });
  chk('quiz scoring 5/5', /5 \/ 5/.test(box.querySelector('.qbar').textContent), box.querySelector('.qbar').textContent);
  chk('score saved', store.q.__QSEC__ && store.q.__QSEC__.c===5);
  // theme toggle re-renders diagrams
  document.getElementById('thm').click(); document.querySelector('.arch [data-a=theme]').click();
  chk('theme toggles', window.__errs.length===0, window.__errs.join('|'));
  chk('no horizontal scroll', document.documentElement.scrollWidth<=document.documentElement.clientWidth+1, document.documentElement.scrollWidth+' vs '+document.documentElement.clientWidth);
  // UI round 2
  chk('skin aws by default', document.documentElement.getAttribute('data-skin')==='aws');
  chk('topbar visible', getComputedStyle(document.getElementById('topbar')).display==='flex');
  document.getElementById('skn').click(); chk('skin classic', document.documentElement.getAttribute('data-skin')==='classic'); document.getElementById('skn').click(); chk('skin back', document.documentElement.getAttribute('data-skin')==='aws');
  chk('no sidebar footer', !document.querySelector('#side .foot'));
  document.getElementById('setbtn').click(); chk('settings opens', !document.getElementById('setbk').hidden && document.activeElement.id==='setx');
  chk('settings shows sizes', /\d+ px/.test(document.getElementById('fsv').textContent));
  document.getElementById('fsp').click(); chk('font step', document.getElementById('fsv').textContent==='17 px', document.getElementById('fsv').textContent); document.getElementById('fsm').click();
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'})); chk('settings closes on Esc', document.getElementById('setbk').hidden);
  document.getElementById('hamb').click(); chk('hamburger collapses menu', document.documentElement.classList.contains('side-closed') && getComputedStyle(document.getElementById('side')).transform!=='none');
  document.getElementById('hamb').click(); chk('hamburger reopens', !document.documentElement.classList.contains('side-closed'));
  chk('mini timer present', !!document.getElementById('tmini'));
  chk('day dropdown', document.querySelectorAll('#daysel option').length===DAYS.length+1 && document.querySelectorAll('#daysel option[disabled]').length===DAYS.length-BUILT.length);
  chk('section ids match registry order', [].map.call(document.querySelectorAll('main section.sec[data-lv]'), function(s){return s.id;}).join(',')===SECTIONS.map(function(s){return s.id;}).join(','), [].map.call(document.querySelectorAll('main section.sec[data-lv]'), function(s){return s.id;}).join(','));
  chk('no em or en dashes', !/[\u2013\u2014]/.test(document.querySelector('main').textContent));
  chk('no internal ids in visible text', !/\bd\d+(s\d+g?|cp)\b/.test(document.querySelector('main').innerText), (document.querySelector('main').innerText.match(/\bd\d+(s\d+g?|cp)\b/)||[''])[0]);
  chk('anim controls in header', document.querySelectorAll('.anim .anim-h [data-a=step]').length===document.querySelectorAll('.anim').length && !document.querySelector('.anim > .ctl'));
  chk('diagram controls in header', !document.querySelector('.arch > .ctl'));
  chk('no meta minutes on day page', !document.querySelector('.sec-h .meta'));
  chk('heading tooltips', [].every.call(document.querySelectorAll('.sec-h h2'), function(x){return x.title.length>0;}));
  chk('no emoji timer chip', !/\u23F1/.test(document.querySelector('.stime').textContent));
  chk('abbr annotated '+document.querySelectorAll('main abbr.ab').length, document.querySelectorAll('main abbr.ab').length>50);
  chk('no abbr in headings or code', !document.querySelector('h2 abbr, h3 abbr, code abbr, pre abbr, .g abbr'));
  var sq=document.getElementById('sq'); sq.value='__TERM__'; sq.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
  chk('search marks '+document.querySelectorAll('mark.hit').length, document.querySelectorAll('mark.hit').length>5 && document.querySelector('mark.hit.cur'));
  chk('search nav counts', document.querySelectorAll('#nav a.hashit .hitc').length>=2 && document.getElementById('nav').classList.contains('searching'));
  sq.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  chk('search clears', !document.querySelector('mark.hit') && !document.getElementById('nav').classList.contains('searching'));
  var tb=getComputedStyle(document.querySelector('.tldr')); chk('tldr plain (no gradient)', tb.backgroundImage==='none', tb.backgroundImage);
  chk('compact pace format', /^(-|on track|[+-]\d+m)$/.test(document.getElementById('tpace').textContent), document.getElementById('tpace').textContent);
  chk('no errors after ui2 checks', window.__errs.length===0, window.__errs.join(' | '));
  if(PAGE.day===1) localStorage.setItem('acm-share-test','from-day1');
} catch(e){ bad++; out.push('FAIL exception '+e.message+' '+e.stack); }
out.push('TOTAL pass='+ok+' fail='+bad);
var p=document.createElement('pre'); p.id='out'; p.textContent=out.join('\n')+'\nEND'; document.body.appendChild(p);
})();
</script>"""

RUN_HUB = r"""
<script>
(function(){
var out=[], ok=0, bad=0;
function chk(name, cond, info){ if(cond){ok++; out.push('PASS '+name);} else {bad++; out.push('FAIL '+name+(info?' :: '+info:''));} }
try {
  window.confirm=function(){return true;};
  chk('hub no script errors', window.__errs.length===0, window.__errs.join(' | '));
  chk('8 day cards', document.querySelectorAll('#dcards .dcard').length===8);
  chk('deep dive cards', document.querySelectorAll('#xcards .dcard').length===DAYS.length-8);
  chk('3 cert cards', document.querySelectorAll('#certs .lens').length===3);
  chk('all-plan rows '+document.querySelectorAll('#allplan tr').length, document.querySelectorAll('#allplan tr').length===DAYS.length+(DAYS.length>8?4:2));
  chk('glossary list', document.querySelectorAll('#glist dt').length===Object.keys(GLOSS).length);
  chk('flashcards loaded '+FLASH.length, FLASH.length>20);
  chk('exam bank '+EXAM.length, EXAM.length>10);
  chk('hub has no mini timer', !document.getElementById('tmini'));
  chk('hub reset label', document.getElementById('rst').textContent==='Reset everything');
  var modes=document.querySelectorAll('#examwrap [data-m]'); chk('4 exam modes', modes.length===4);
  modes[0].click();
  var cards=[].slice.call(document.querySelectorAll('#exq .qcard')); chk('exam drew questions '+cards.length, cards.length>0);
  cards.forEach(function(c){ var o=c.querySelectorAll('.opt'); o[0].click(); if(c.querySelector('.qhint')) o[1].click(); });
  document.getElementById('exsub').click();
  chk('exam scored', /Mixed: \d+ \/ \d+/.test(document.querySelector('#examwrap .sticky-tools').textContent));
  chk('exam stored', !!store.q['exam-mix']);
  chk('cross-page storage visible', localStorage.getItem('acm-share-test')==='from-day1', String(localStorage.getItem('acm-share-test')));
  chk('day1 score visible on hub', !!(store.q.d1s3), JSON.stringify(store.q.d1s3||null));
  chk('hub no errors after exam', window.__errs.length===0, window.__errs.join(' | '));
} catch(e){ bad++; out.push('FAIL exception '+e.message); }
out.push('TOTAL pass='+ok+' fail='+bad);
var p=document.createElement('pre'); p.id='out'; p.textContent=out.join('\n')+'\nEND'; document.body.appendChild(p);
})();
</script>"""

EXTRA = {
1: r"""
  ['w-tokens','w-quota','w-cache'].forEach(function(id){ var e=document.getElementById(id); chk('calc '+id, e && e.querySelector('.kpis')); });
  var r=document.querySelector('#w-quota input[data-k=mx]'); if(r){ r.value=1024; r.dispatchEvent(new Event('input',{bubbles:true})); chk('calc reacts', document.querySelector('#w-quota .kpis b').textContent.indexOf('5,024')>=0, document.querySelector('#w-quota .kpis b').textContent); }
  chk('matrix rows', document.querySelectorAll('#w-models table.mx tr').length>10);
  var fb=document.querySelector('#w-models [data-f=legacy]'); if(fb){ fb.click(); chk('matrix filter', document.querySelectorAll('#w-models table.mx tr').length<8); }
  chk('picker', document.querySelectorAll('#w-picker .sugg').length>=1);
  var cb=document.querySelector('#w-picker input[data-k=eu]'); if(cb){ cb.checked=true; cb.dispatchEvent(new Event('change',{bubbles:true})); chk('picker reacts', document.querySelector('#w-picker').textContent.indexOf('Conflict')>=0); }
  var ch=document.getElementById('w-apichoose'); if(ch){ ch.querySelector('[data-i]').click(); ch.querySelector('[data-i]').click(); chk('chooser leaf', !!ch.querySelector('.fix')); }
  chk('concept map', !!document.querySelector('#cmap svg a'));
""",
2: r"""
  var ww=document.getElementById('w-window'); chk('calc w-window', ww && ww.querySelector('.kpis'));
  var before=ww.querySelectorAll('.kpis b')[1].textContent; var rr=ww.querySelector('input[data-k=w]'); rr.value=10; rr.dispatchEvent(new Event('input',{bubbles:true}));
  chk('calc w-window reacts', ww.querySelectorAll('.kpis b')[1].textContent!==before, before+' -> '+ww.querySelectorAll('.kpis b')[1].textContent);
  chk('framework matrix rows '+document.querySelectorAll('#w-fw table.mx tr').length, document.querySelectorAll('#w-fw table.mx tr').length>=15);
  var fb=document.querySelector('#w-fw [data-f=ts]'); fb.click(); var nts=document.querySelectorAll('#w-fw table.mx tr').length; chk('matrix filter ts '+nts, nts>2 && nts<12);
  var fd=document.querySelector('#w-fw [data-f=doc]'); fd.click(); chk('matrix filter doc', document.querySelectorAll('#w-fw table.mx tr').length===5, String(document.querySelectorAll('#w-fw table.mx tr').length));
  ['w-harness','w-fwchoose'].forEach(function(id){ var ch=document.getElementById(id); ch.querySelector('[data-i]').click(); ch.querySelector('[data-i]').click(); chk('chooser leaf '+id, !!ch.querySelector('.fix')); });
  var ch2=document.getElementById('w-harness'); ch2.querySelector('[data-restart]').click(); ch2.querySelectorAll('[data-i]')[1].click(); ch2.querySelectorAll('[data-i]')[1].click(); ch2.querySelectorAll('[data-i]')[0].click(); chk('chooser deep leaf', /Strands harness/.test(ch2.textContent));
  chk('5 animations', document.querySelectorAll('.anim').length>=7, String(document.querySelectorAll('.anim').length));
  chk('3 diagrams', document.querySelectorAll('.arch').length===3, String(document.querySelectorAll('.arch').length));
  chk('lab block', !!document.querySelector('.opt-blk[data-t^="Lab 2"]'));
  chk('day 1 and 2 links enabled in dropdown', !!document.querySelector('#daysel option[value="day1.html"]') && !!document.querySelector('#daysel option[value="day2.html"][selected]'));
"""
}
DAYCFG = {1: ("d1s3", "caching"), 2: ("d2s6", "interrupt")}

def day_cfg(n):
    """Days 3+ keep their checks next to their content: src/dayN/test_cfg.json {"qsec": "d3s2", "term": "swarm"}
    and src/dayN/test_extra.js (a JS snippet using chk(name, cond, info))."""
    d = ROOT / "src" / ("day%d" % n)
    if n in DAYCFG:
        q, term = DAYCFG[n]
    else:
        import json
        c = json.loads((d / "test_cfg.json").read_text(encoding="utf-8"))
        q, term = c["qsec"], c["term"]
    extra = EXTRA.get(n)
    if extra is None:
        f = d / "test_extra.js"
        extra = f.read_text(encoding="utf-8") if f.exists() else ""
    return q, term, extra

def day_runner(n):
    q, term, extra = day_cfg(n)
    return RUN_DAY.replace("__EXTRA__", extra).replace("__QSEC__", q).replace("__TERM__", term)

def make_copy(name, runner, tag):
    src = (ROOT / name).read_text(encoding="utf-8")
    src = src.replace("<head>", "<head>" + ERRCAP, 1)
    i = src.rfind("</body>")
    t = ROOT / ("_t_%s_%d_%s" % (tag, os.getpid(), name))
    t.write_text(src[:i] + runner + src[i:], encoding="utf-8")
    return t

def dump(path, udd, size="1300,900", budget=8000, timeout=90):
    outf = pathlib.Path(tempfile.gettempdir()) / ("acm_dump_%d.html" % int(time.time() * 1000))
    with open(outf, "w", encoding="utf-8") as fh:
        p = subprocess.Popen([EDGE, "--headless=new", "--disable-gpu", "--no-first-run", "--allow-file-access-from-files",
                              "--user-data-dir=" + str(udd), "--window-size=" + size, "--virtual-time-budget=%d" % budget,
                              "--dump-dom", path.as_uri()], stdout=fh, stderr=subprocess.DEVNULL)
        t0 = time.time()
        while time.time() - t0 < timeout:
            time.sleep(0.5)
            try:
                if "\nEND</pre>" in outf.read_text(encoding="utf-8", errors="ignore"):
                    break
            except Exception:
                pass
        subprocess.run(["taskkill", "/PID", str(p.pid), "/T", "/F"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1.0)
    txt = outf.read_text(encoding="utf-8", errors="ignore")
    try:
        outf.unlink(missing_ok=True)
    except OSError:
        pass
    m = re.search(r'<pre id="out">(.*?)</pre>', txt, re.S)
    return html.unescape(m.group(1)) if m else "NO OUTPUT (len %d)" % len(txt)

def shot(path, png, udd, size):
    p = subprocess.Popen([EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--allow-file-access-from-files",
                          "--user-data-dir=" + str(udd), "--window-size=" + size, "--virtual-time-budget=6000",
                          "--screenshot=" + str(png), path.as_uri()], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    last, stable, t0 = -1, 0, time.time()
    while time.time() - t0 < 60:
        time.sleep(0.4)
        if png.exists():
            sz = png.stat().st_size
            stable = stable + 1 if sz == last else 0
            last = sz
            if stable >= 3: break
    subprocess.run(["taskkill", "/PID", str(p.pid), "/T", "/F"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return png.stat().st_size if png.exists() else 0

if __name__ == "__main__":
    udd = pathlib.Path(tempfile.mkdtemp(prefix="acm_edge_"))
    temps = []
    try:
        args = sys.argv[1:]
        days = [int(a) for a in args if a.isdigit()] or sorted(int(p.stem[3:]) for p in ROOT.glob("day*.html"))
        for n in days:
            t1 = make_copy("day%d.html" % n, day_runner(n), "a"); temps.append(t1)
            print("=== day%d ===" % n)
            print(dump(t1, udd))
        if any(a.isdigit() for a in args) and "hub" not in args:
            raise SystemExit(0)
        print("=== hub ===")
        t2 = make_copy("index.html", RUN_HUB, "a"); temps.append(t2)
        print(dump(t2, udd))
    finally:
        for t in temps: t.unlink(missing_ok=True)
        time.sleep(1); shutil.rmtree(udd, ignore_errors=True)
