"""UI round 2: rewrite the sidebar markup in src/shared/p1_head.html (compact timer, search, day dropdown, top bar, skin switch)."""
import pathlib, sys
p = pathlib.Path(__file__).resolve().parents[1] / "shared" / "p1_head.html"
s = p.read_text(encoding="utf-8")
i, j = s.index("<aside id=\"side\">"), s.index("</aside>") + len("</aside>")
side = '''<header id="topbar"><span class="tiles" aria-hidden="true"><i style="background:#ff9900"></i><i style="background:#ff5ca8"></i><i style="background:#3c6df0"></i><i style="background:#9fd356"></i></span><b>AgentCore and more</b><span class="tsub">{{SUB}}</span><span class="sp"></span><a href="index.html" title="Plan, exams, flashcards for all 8 days">Hub</a><button id="skn" type="button" title="Switch between the AWS 2026 look and the classic look"></button></header>
<aside id="side">
  <div class="brand">
    <b>{{BRAND}}</b>
    <span>{{SUB}}</span>
    <select class="daysel" id="daysel" title="Go to another day"></select>
    <div id="prog"><i></i></div>
    <div id="progtxt"></div>
    <div id="optsw"><button id="optbtn" title="Hide or show every block marked [Optional]">Hide optional</button><span id="opttxt"></span></div>
    <div id="tmr"{{TMRSTYLE}}>
      <div class="trow"><button id="tgo" title="Start or pause the study timer">&#9654; Start</button><span class="tbig" id="tstudy">0:00:00</span><button id="trst" class="tsm" title="Reset today's timers">&#8634;</button></div>
      <div class="tgrid2">
        <div><div class="tline" title="Study time counts only while the timer runs. Right: ahead (+) or behind (-) the plan."><span>Study <b id="tstudyof"></b></span><span id="tpace">-</span></div><div class="tbar" id="tbs"><i></i><s></s><em></em></div></div>
        <div><div class="tline" id="twallw" title="The session clock runs from your first Start and never pauses (study + break). Right: ahead (+) or behind (-)."><span>Session <b id="twall">-</b></span><span id="tspace">-</span></div><div class="tbar" id="tbw"><i></i><s></s><em></em></div></div>
      </div>
      <div class="tgrid3">
        <span title="Break used / break budget">Break</span><span title="Time in the section on screen / its planned minutes">Now</span><span title="Estimated clock time when study is done">Done</span>
        <b id="tbrk">-</b><b id="tcur">-</b><b id="tetaw"><span id="teta">-</span></b>
      </div>
    </div>
  </div>
  <div id="srch"><input id="sq" type="search" placeholder="{{SEARCH}}" autocomplete="off" title="Highlights every match on the page and counts matches per section. Enter = next, Shift+Enter = previous, Esc = clear"><button id="sprev" title="Previous match">&uarr;</button><button id="snext" title="Next match">&darr;</button></div>
  <div id="sres"></div>
  <nav id="nav"></nav>
  <div class="foot"><div class="fl">Page <button id="fsm" title="Smaller page text">A-</button><button id="fsp" title="Larger page text">A+</button><span style="width:6px"></span>Menu <button id="sfm" title="Smaller menu text">A-</button><button id="sfp" title="Larger menu text">A+</button></div><button id="thm" title="Switch light / dark theme">Dark</button><button id="skn2" title="Switch to the AWS 2026 look">AWS look</button><span style="flex:1"></span><button id="rst" title="Clear saved progress and quiz scores">Reset</button></div>
</aside>'''
s = s[:i] + side + s[j:]
old = 'document.documentElement.setAttribute("data-theme",s.theme||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"));'
if s.count(old) != 1: sys.exit("head script not found")
s = s.replace(old, old + 'document.documentElement.setAttribute("data-skin",s.skin==="classic"?"classic":"aws");')
if s.count("/*EXTRA_CSS*/") != 1: sys.exit("css marker")
s = s.replace("/*EXTRA_CSS*/", "/*EXTRA_CSS*/\n/*UI2_CSS*/")
p.write_text(s, encoding="utf-8", newline="\n")
print("ok", len(s))
