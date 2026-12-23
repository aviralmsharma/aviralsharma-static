"""One-off: hamburger sidebar, settings dialog, responsive/touch rules for the day-page head."""
import re
from pathlib import Path

p = Path(__file__).resolve().parent.parent / "common" / "head.html"
t = p.read_text(encoding="utf-8")


def rep(old, new, count=1):
    global t
    if old not in t:
        raise SystemExit("not found: " + old[:80])
    t = t.replace(old, new, count)


# 1. apply sidebar-collapsed state before first paint
rep('document.documentElement.setAttribute("data-skin",s.skin==="classic"?"classic":"aws");',
    'document.documentElement.setAttribute("data-skin",s.skin==="classic"?"classic":"aws");if(s.sideClosed)document.documentElement.classList.add("side-closed");')
rep('<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">')

# 2. topbar: hamburger first, mini timer and settings gear on the right (skin button moves to settings)
old_top = re.search(r'<header id="topbar">.*?</header>', t, re.S).group(0)
new_top = ('<header id="topbar"><button id="hamb" type="button" aria-label="Show or hide the menu" aria-controls="side" aria-expanded="true" title="Menu"><span></span><span></span><span></span></button>'
           '<span class="tiles" aria-hidden="true"><i style="background:#ff9900"></i><i style="background:#ff5ca8"></i><i style="background:#3c6df0"></i><i style="background:#9fd356"></i></span>'
           '<b class="tname">SAP-C03 study guide</b><span class="tsub">AWS Certified Solutions Architect - Professional &middot; {{TITLE}}</span><span class="sp"></span>'
           '<button id="tmini" type="button" title="Start or pause the study timer">&#9654; 0:00</button>'
           '<a href="index.html" title="All five days">Hub</a>'
           '<button id="setbtn" type="button" aria-haspopup="dialog" title="Settings: theme, look, text size, reset">&#9881;<span class="lbl"> Settings</span></button></header>'
           '<div id="sidebk" aria-hidden="true"></div>')
t = t.replace(old_top, new_top)

# 3. sidebar footer -> settings dialog
foot = re.search(r'  <div class="foot">.*?</div></div>\n|  <div class="foot">.*?\n', t).group(0)
t = t.replace(foot, "")
DIALOG = '''<div id="setbk" hidden><div id="setdlg" role="dialog" aria-modal="true" aria-labelledby="seth">
  <div class="sethd"><b id="seth">Settings</b><button id="setx" type="button" title="Close (Esc)">Close</button></div>
  <div class="setrow"><span>Theme</span><button id="thm" type="button">Dark</button></div>
  <div class="setrow"><span>Look</span><button id="skn" type="button"></button></div>
  <div class="setrow"><span>Page text</span><span class="stp"><button id="fsm" type="button" title="Smaller page text">A-</button><b id="fsv"></b><button id="fsp" type="button" title="Larger page text">A+</button></span></div>
  <div class="setrow"><span>Menu text</span><span class="stp"><button id="sfm" type="button" title="Smaller menu text">A-</button><b id="sfv"></b><button id="sfp" type="button" title="Larger menu text">A+</button></span></div>
  <div class="setrow"><span>Menu on wide screens</span><button id="sidepin" type="button"></button></div>
  <div class="setrow"><span>Optional blocks</span><button id="optbtn2" type="button"></button></div>
  <div class="setrow danger"><span>This day's quiz scores, reading marks and timers</span><button id="rst" type="button">Reset this day</button></div>
  <p class="small">Theme, look and text sizes apply to every page. Export or import all progress on the <a href="index.html">Hub</a>.</p>
</div></div>
<main>'''
rep("</aside>\n<main>", "</aside>\n" + DIALOG)

CSS = r"""
/* ================= shell: hamburger sidebar, settings dialog, responsive and touch ================= */
#topbar{display:flex;align-items:center;gap:10px;position:fixed;top:0;left:0;right:0;height:48px;z-index:70;background:#0f141a;color:#fff;padding:0 14px 0 8px;padding-left:max(8px,env(safe-area-inset-left));padding-right:max(14px,env(safe-area-inset-right));font-size:.88rem;white-space:nowrap}
html[data-theme=dark] #topbar{background:#000;border-bottom:1px solid #232b37}
html:not([data-skin=aws]) #topbar{background:var(--side)}
body{padding-top:48px}
html{scroll-padding-top:64px}
#side{top:48px!important;transition:transform .2s ease}
.sec-h{top:48px}
.sticky-tools{top:106px!important}
main{transition:margin-left .2s ease}
#hamb{width:36px;height:34px;border:0;border-radius:8px;background:none;display:inline-flex;flex-direction:column;justify-content:center;align-items:center;gap:4px;cursor:pointer;padding:0;flex:none}
#hamb:hover{background:#232b37}
#hamb span{display:block;width:18px;height:2px;background:#fff;border-radius:1px}
#topbar .tname{overflow:hidden;text-overflow:ellipsis}
#tmini{font-family:var(--mono)!important;display:none}
html.tpaused #tmini{border-color:#f5a524!important;color:#f5a524!important;animation:slowflash 2.4s ease-in-out infinite}
#tmini.run{border-color:#ff9900!important}
#setbtn{font-size:.85rem!important}
#sidebk{display:none;position:fixed;inset:48px 0 0 0;background:rgba(0,7,22,.45);z-index:55}
/* wide screens: the menu is open by default; the hamburger (or Settings) collapses it */
html.side-closed #side{transform:translateX(-100%)}
html.side-closed main{margin-left:0;margin-right:auto;margin-left:max(0px,calc((100vw - 1060px) / 2))}
/* narrow (tablet, phone, half-screen window): the menu becomes a drawer, closed by default */
@media (max-width:1100px){
  #side{position:fixed!important;left:0;bottom:0;width:300px!important;max-width:86vw;max-height:none!important;transform:translateX(-100%);z-index:60;box-shadow:0 0 24px rgba(0,0,0,.35)}
  #nav{max-height:none!important}
  html.side-open #side{transform:none}
  html.side-open #sidebk{display:block}
  main,html.side-closed main{margin-left:0!important;padding:18px 16px 80px}
  #tmini{display:inline-block}
}
@media (max-width:700px){
  #topbar .tsub,#topbar .tiles,#setbtn .lbl{display:none}
  .sec{padding:16px 14px 20px;border-radius:12px}
  .sec-h{margin:-16px -14px 6px!important;padding:10px 14px 9px!important;gap:6px!important}
  .sec-h h2{font-size:1.05rem!important}
  .sec-h .lv{font-size:.66rem;padding:2px 6px}
  .sec-h .stime{display:none}
  .markread{font-size:.72rem!important;padding:3px 7px!important}
  main,html.side-closed main{padding:12px 8px 80px}
  .two{grid-template-columns:1fr}
  .vcard{flex-direction:column}
  #pausepill small{display:none}
  .anim-h .ctl{flex-wrap:wrap}
}
/* touch: bigger tap targets, no hover-only effects */
@media (pointer:coarse){
  .opt{padding:11px 14px;min-height:44px}
  .btn{min-height:36px}
  #nav a{padding:10px 10px}
  #srch input{padding:8px 10px;font-size:16px}
}
@media (hover:none){.vcard:hover,.qcard:hover,.cmp>div:hover{background:inherit}}
@media (prefers-reduced-motion:reduce){html.tpaused #tgo,html.tpaused #pausepill button,html.tpaused #tmini{animation:none}#side,main{transition:none}}
/* settings dialog */
#setbk{position:fixed;inset:0;background:rgba(0,7,22,.5);z-index:9500;display:flex;align-items:flex-start;justify-content:center;padding:70px 12px 12px}
#setbk[hidden]{display:none}
#setdlg{width:420px;max-width:100%;max-height:calc(100vh - 90px);overflow:auto;background:var(--card);color:var(--ink);border:1px solid var(--line2);border-radius:16px;padding:16px 18px;box-shadow:0 12px 40px rgba(0,0,0,.35);font-size:.92rem}
.sethd{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
.sethd b{font-size:1.1rem}
.setrow{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;border-top:1px solid var(--line)}
.setrow>span:first-child{min-width:0}
.setrow button,.sethd button{font:inherit;font-size:.85rem;font-weight:700;border:1px solid var(--line2);background:var(--card);color:var(--ink);border-radius:8px;padding:5px 12px;cursor:pointer;white-space:nowrap}
.setrow button:hover,.sethd button:hover{background:var(--chipbg)}
.setrow .stp{display:inline-flex;align-items:center;gap:8px}
.setrow .stp b{font-family:var(--mono);min-width:44px;text-align:center}
.setrow.danger button{color:var(--bad);border-color:var(--bad)}
#setdlg p.small{margin:10px 0 0}
"""
rep("</style>", CSS + "</style>")
p.write_text(t, encoding="utf-8", newline="\n")
print("shell patched", len(t))
