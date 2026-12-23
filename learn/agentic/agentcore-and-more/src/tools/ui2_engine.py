"""UI round 2 edits to src/shared/p4_engine.js and p6_diagrams.js (exact-once replacements)."""
import pathlib, sys
SH = pathlib.Path(__file__).resolve().parents[1] / "shared"
def edit(name, pairs):
    p = SH / name; s = p.read_text(encoding="utf-8")
    for a, b in pairs:
        n = s.count(a)
        if n != 1: sys.exit("%s: found %d times: %s" % (name, n, a[:80]))
        s = s.replace(a, b)
    p.write_text(s, encoding="utf-8", newline="\n"); print("ok", name, len(pairs))

pe = SH / "p4_engine.js"; t = pe.read_text(encoding="utf-8")
k = "<div class=\"dots\">' + dots + '</div>"
assert t.count(k) == 2, t.count(k)
pe.write_text(t.replace(k, ""), encoding="utf-8", newline="\n")
edit("p4_engine.js", [
# skin switch
("$('#thm').onclick = function(){ store.theme = store.theme === 'dark' ? 'light' : 'dark'; save(); applyTheme(); };",
 "$('#thm').onclick = function(){ store.theme = store.theme === 'dark' ? 'light' : 'dark'; save(); applyTheme(); };\n"
 "/* skin: AWS 2026 look (default) or the classic look, shared by all pages */\n"
 "function applySkin(){ var s = store.skin === 'classic' ? 'classic' : 'aws'; document.documentElement.setAttribute('data-skin', s); var b = $('#skn'); if (b) b.textContent = s === 'aws' ? 'Classic look' : 'AWS look'; }\n"
 "applySkin();\n"
 "['#skn', '#skn2'].forEach(function(id){ if ($(id)) $(id).onclick = function(){ store.skin = store.skin === 'classic' ? 'aws' : 'classic'; save(); applySkin(); }; });\n"
 "/* day dropdown in the sidebar: hub first, unbuilt days disabled */\n"
 "(function(){ var sel = $('#daysel'); if (!sel) return;\n"
 "  sel.innerHTML = '<option value=\"index.html\"' + (PAGE.kind === 'hub' ? ' selected' : '') + '>Hub - all 8 days</option>' + DAYS.map(function(d){ var b = BUILT.indexOf(d.n) >= 0; return '<option value=\"' + (b ? d.file : '') + '\"' + (b ? '' : ' disabled') + (PAGE.day === d.n ? ' selected' : '') + '>Day ' + d.n + ' - ' + esc(d.t) + (b ? '' : ' (not built yet)') + '</option>'; }).join('');\n"
 "  sel.onchange = function(){ if (sel.value) location.href = sel.value; };\n"
 "})();"),
# nav: full title tooltip + search hit counts
("      a.innerHTML = lv + '<span class=\"t\">' + esc(s.t) + '</span>' + sc + rd;",
 "      var hc = window.__hits && window.__hits[s.id];\n"
 "      a.innerHTML = lv + '<span class=\"t\">' + esc(s.t) + '</span>' + (hc ? '<span class=\"hitc\">' + hc + '</span>' : '') + sc + rd;\n"
 "      a.title = s.t; if (hc) a.classList.add('hashit');"),
("  nav.appendChild(h('div', {cls:'grp'}, 'All days'));",
 "  nav.classList.toggle('searching', !!window.__hits);\n  nav.appendChild(h('div', {cls:'grp'}, 'All days'));"),
# headings: full title tooltip, drop the duplicate minutes label
("/* mark as read buttons */",
 "/* floating headings: full title as tooltip; the timer chip shows the minutes, so drop the meta label on day pages */\n"
 "$$('.sec-h h2').forEach(function(x){ x.title = x.textContent.trim(); });\n"
 "if (PAGE.kind === 'day') $$('section.sec .sec-h .meta').forEach(function(m){ m.remove(); });\n"
 "/* mark as read buttons */"),
# quiz: annotate acronyms in revealed explanations
("  card.appendChild(h('div', {cls:'qexp'}, (right ?",
 "  if (window.annotateAbbr) setTimeout(function(){ annotateAbbr(card); }, 0);\n  card.appendChild(h('div', {cls:'qexp'}, (right ?"),
# animation controls in the header, top right
("  root.innerHTML = '<div class=\"anim-h\"><b>&#9654; ' + cfg.title + '</b><span class=\"ctr\"></span></div><div class=\"stage\"></div><div class=\"pred\" hidden></div><div class=\"cap\"></div>' +\n"
 "    '<div class=\"ctl\"><button class=\"btn\" data-a=\"reset\">&#8634; Reset</button><button class=\"btn\" data-a=\"back\">&#8592; Back</button><button class=\"btn pri\" data-a=\"step\">Step &#8594;</button><button class=\"btn\" data-a=\"play\">&#9654; Play</button><span class=\"sp\"></span><span class=\"speed\">Yellow boxes: predict first, then reveal</span></div>';",
 "  root.innerHTML = '<div class=\"anim-h\"><b>' + cfg.title + '</b><span class=\"ctr\"></span><span class=\"ctl\"><button class=\"btn\" data-a=\"reset\" title=\"Back to the start\">&#8634; Reset</button><button class=\"btn\" data-a=\"back\" title=\"One step back\">&#8592; Back</button><button class=\"btn pri\" data-a=\"step\" title=\"Next step. Yellow Predict boxes: answer in your head first, then reveal\">Step &#8594;</button><button class=\"btn\" data-a=\"play\" title=\"Play all steps (stops at each Predict box)\">&#9654; Play</button></span></div><div class=\"stage\"></div><div class=\"pred\" hidden></div><div class=\"cap\"></div>';"),
# timer values: compact Break / Now / Done and pace
("    $('#twall').textContent = T.sess ? hms(wall) + ' / ' + hm(SESS) : 'not started';",
 "    $('#twall').textContent = T.sess ? hm(wall) + '/' + hm(SESS) : hm(SESS);\n    $('#twallw').title = T.sess ? 'Session ' + hms(wall) + ' of ' + hm(SESS) + ' (study + break; never pauses)' : 'Session budget ' + hm(SESS) + ' (study + 30 min break), starts at your first Start';"),
("    $('#tbrk').textContent = hms(brk) + ' / ' + hms(BREAK);",
 "    $('#tbrk').textContent = hm(brk) + '/' + hm(BREAK); $('#tbrk').title = 'Break used ' + hms(brk) + ' of ' + hms(BREAK);"),
("    $('#tcur').textContent = cs ? cs.t + ' ' + hms(T.sec[cur] || 0) + ' / ' + cs.min + 'm' : (cur ? 'toolkit' : '-');",
 "    $('#tcur').textContent = cs ? hm(T.sec[cur] || 0) + '/' + cs.min + 'm' : '-';\n    $('#tcur').title = cs ? cs.t + ': ' + hms(T.sec[cur] || 0) + ' of ' + cs.min + ' planned minutes' : (cur ? 'Toolkit section (not timed against a plan)' : '');"),
("      if (Math.abs(diffMs) < 60e3) { el.textContent = 'on track'; el.className = ''; return; }\n      el.textContent = (diffMs > 0 ? 'ahead ' : 'behind ') + hms(Math.abs(diffMs)); el.className = diffMs > 0 ? 'ahead' : 'over';",
 "      if (Math.abs(diffMs) < 60e3) { el.textContent = 'on track'; el.className = ''; el.title = 'On track'; return; }\n      el.textContent = (diffMs > 0 ? '+' : '-') + Math.round(Math.abs(diffMs) / 60e3) + 'm'; el.className = diffMs > 0 ? 'ahead' : 'over';\n      el.title = (diffMs > 0 ? 'Ahead by ' : 'Behind by ') + hms(Math.abs(diffMs));"),
("    $('#teta').textContent = clock(now + remStudy) + ' \\u00b7 +break ' + clock(now + remStudy + remBreak);",
 "    $('#teta').textContent = clock(now + remStudy);"),
# section bars and chips: no emoji in the timer chip
("c.textContent = '\\u23F1 ' + hms(spent) + ' / ' + Math.round(plan[id] / 60e3) + ' min';",
 "c.textContent = hms(spent) + ' / ' + Math.round(plan[id] / 60e3) + ' min';"),
])

edit("p6_diagrams.js", [
# diagram controls in the header too (same rule as animations)
("'<button class=\"btn sm\" data-a=\"theme\" title=\"Switch between the AWS white canvas and a dark canvas\"></button></div>' +\n"
 "    '<div class=\"na\" hidden></div><div class=\"canvas\"></div><div class=\"acap\"></div>' +\n"
 "    (hasSteps ? '<div class=\"ctl\"><button class=\"btn\" data-a=\"reset\">&#8634; Reset</button><button class=\"btn\" data-a=\"back\">&#8592; Back</button><button class=\"btn pri\" data-a=\"step\">Step &#8594;</button><button class=\"btn\" data-a=\"play\">&#9654; Play</button><span class=\"sp\"></span><span class=\"speed\">' + (Object.keys(slots).length ? 'Swap a component: use the menus above or click a tile with the &#8644; badge' : 'Step through the numbered flow') + '</span></div>' : '') +",
 "'<button class=\"btn sm\" data-a=\"theme\" title=\"Switch between the AWS white canvas and a dark canvas\"></button>' +\n"
 "    (hasSteps ? '<span class=\"ctl\"><button class=\"btn\" data-a=\"reset\" title=\"Back to the start\">&#8634; Reset</button><button class=\"btn\" data-a=\"back\" title=\"One step back\">&#8592; Back</button><button class=\"btn pri\" data-a=\"step\" title=\"Next numbered step' + (Object.keys(slots).length ? '. Swap a component with the menus or by clicking a tile with the &#8644; badge' : '') + '\">Step &#8594;</button><button class=\"btn\" data-a=\"play\" title=\"Play all steps\">&#9654; Play</button></span>' : '') + '</div>' +\n"
 "    '<div class=\"na\" hidden></div><div class=\"canvas\"></div><div class=\"acap\"></div>' +"),
("<b>&#9638; ' + esc(cfg.title)", "<b>' + esc(cfg.title)"),
])
