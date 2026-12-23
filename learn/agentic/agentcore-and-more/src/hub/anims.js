/* ===================== HUB RENDERING ===================== */
(function(){
  var el = $('#dcards'); if (!el) return;
  var card = function(d){
    var st = dayStats(d), built = BUILT.indexOf(d.n) >= 0, pct = st.total ? 100 * st.ready / st.total : 0;
    return '<a class="dcard' + (built ? '' : ' soon') + '" href="' + (built ? d.file : '#hub0') + '"' + (built ? '' : ' title="Built in a later stage"') + '><div class="dh"><span class="lv ' + (d.x ? 'l300' : 'l200') + '">' + dayName(d) + '</span><b>' + esc(d.t) + '</b></div><p>' + d.secs.length + ' sections &middot; ' + hmm(d.min) + ' core + 0:30 break' + (built ? '' : ' &middot; <i>coming in a later stage</i>') + '</p><div class="pb"><i style="width:' + pct + '%"></i></div><small>' + st.ready + ' of ' + st.total + ' sections ready &middot; ' + st.read + ' read' + (store.q['d' + d.n + 'cp'] ? ' &middot; checkpoint ' + store.q['d' + d.n + 'cp'].c + '/' + store.q['d' + d.n + 'cp'].t : '') + '</small></a>';
  };
  el.innerHTML = DAYS.filter(function(d){ return !d.x; }).map(card).join('');
  var xl = $('#xcards'); if (xl) xl.innerHTML = DAYS.filter(function(d){ return d.x; }).map(card).join('');
})();
(function(){
  var el = $('#certs'); if (!el) return;
  el.innerHTML = CERTS.map(function(c){
    var x = EXAMS[c.k];
    var bars = x.w.map(function(w){ return '<div style="display:flex;justify-content:space-between;gap:10px;font-size:.86rem"><span>' + esc(w[0]) + '</span><span style="font-family:var(--mono)">' + w[1] + '%</span></div><div class="sbar" style="height:8px"><i style="width:' + (w[1] * 2.5) + '%;background:' + x.col + '"></i></div>'; }).join('');
    var n = EXAM.filter(function(q){ return (q.x || []).indexOf(c.k) >= 0; }).length;
    return '<div class="lens"><h4>' + CERTCHIP[c.k] + ' ' + esc(x.t) + ' (' + x.code + ')</h4><div class="two"><div><ul>' + c.facts.map(function(f){ return '<li>' + esc(f) + '</li>'; }).join('') + '</ul><p class="small"><a href="' + c.link + '">Official exam page</a> &middot; ' + n + ' practice questions in the bank so far</p></div><div><div class="small" style="font-weight:700;margin-bottom:4px">Domain weights' + (c.k === 'cca' ? ' (secondary sources; confirm in the official guide)' : ' (official exam guide)') + '</div>' + bars + '</div></div></div>';
  }).join('');
})();
(function(){
  var el = $('#glist'); if (!el) return;
  var keys = Object.keys(GLOSS).sort(function(a, b){ return GLOSS[a].t.localeCompare(GLOSS[b].t); });
  el.innerHTML = '<dl class="qa">' + keys.map(function(k){ var g = GLOSS[k], s = SECMAP[g.s]; return '<dt>' + esc(g.t) + '</dt><dd>' + g.d + (s ? ' <a href="' + secHref(g.s) + '">' + dayName(DAYS[s.day - 1]) + ': ' + esc(s.t) + '</a>' : '') + '</dd>'; }).join('') + '</dl>';
})();
