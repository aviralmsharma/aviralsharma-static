"""UI round 3 (README items 14-15, UI-CHANGES 13-16): hamburger + drawer, Settings dialog, mini timer, viewport-fit."""
import pathlib, sys
p = pathlib.Path(__file__).resolve().parents[1] / "shared" / "p1_head.html"
s = p.read_text(encoding="utf-8")
def once(a, b):
    global s
    n = s.count(a)
    if n != 1: sys.exit("found %d: %s" % (n, a[:80]))
    s = s.replace(a, b)
once('<meta name="viewport" content="width=device-width, initial-scale=1">', '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">')
once('document.documentElement.setAttribute("data-skin",s.skin==="classic"?"classic":"aws");',
     'document.documentElement.setAttribute("data-skin",s.skin==="classic"?"classic":"aws");if(s.sideClosed)document.documentElement.classList.add("side-closed");')
i = s.index('<header id="topbar">'); j = s.index('</header>') + len('</header>')
s = s[:i] + ('<header id="topbar"><button id="hamb" type="button" aria-label="Show or hide the menu" aria-controls="side" aria-expanded="true" title="Menu"><span></span><span></span><span></span></button>'
 '<span class="tiles" aria-hidden="true"><i style="background:#ff9900"></i><i style="background:#ff5ca8"></i><i style="background:#3c6df0"></i><i style="background:#9fd356"></i></span>'
 '<b class="tname">AgentCore and more</b><span class="tsub">{{SUB}}</span><span class="sp"></span>'
 '<button id="tmini" type="button" title="Start or pause the study timer">&#9654; 0:00</button>'
 '<a href="index.html" title="Plan, exams, flashcards for all 8 days">Hub</a>'
 '<button id="setbtn" type="button" aria-haspopup="dialog" title="Settings: theme, look, text size, reset">&#9881;<span class="lbl"> Settings</span></button></header><div id="sidebk" aria-hidden="true"></div>') + s[j:]
i = s.index('  <div class="foot">'); j = s.index('</aside>')
s = s[:i] + s[j:]
once('</aside>', '''</aside>
<div id="setbk" hidden><div id="setdlg" role="dialog" aria-modal="true" aria-labelledby="seth">
  <div class="sethd"><b id="seth">Settings</b><button id="setx" type="button" title="Close (Esc)">Close</button></div>
  <div class="setrow"><span>Theme</span><button id="thm" type="button">Dark</button></div>
  <div class="setrow"><span>Look</span><button id="skn" type="button"></button></div>
  <div class="setrow"><span>Page text</span><span class="stp"><button id="fsm" type="button" title="Smaller page text">A-</button><b id="fsv"></b><button id="fsp" type="button" title="Larger page text">A+</button></span></div>
  <div class="setrow"><span>Menu text</span><span class="stp"><button id="sfm" type="button" title="Smaller menu text">A-</button><b id="sfv"></b><button id="sfp" type="button" title="Larger menu text">A+</button></span></div>
  <div class="setrow"><span>Menu on wide screens</span><button id="sidepin" type="button"></button></div>
  <div class="setrow"><span>Optional blocks</span><button id="optbtn2" type="button"></button></div>
  <div class="setrow danger"><span id="rstlbl">{{RESETLBL}}</span><button id="rst" type="button">{{RESETBTN}}</button></div>
  <p class="small">Theme, look, text sizes and the menu setting apply to every page of the guide.</p>
</div></div>''')
p.write_text(s, encoding="utf-8", newline="\n"); print("ok")
