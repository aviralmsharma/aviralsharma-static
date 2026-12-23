/* ===================== v2 EPISODE PAGE =====================
   One section per page, no side menu. Top bar: previous, Episodes (quick picker), next, Home.
   End of page: "Up next" with Finish and play next. Uses EP (episodes.js), BOOK, CUR, REL. */
(function(){
  var me = BOOK[CUR], prev = BOOK[CUR - 1], next = BOOK[CUR + 1];
  var bySec = {}; BOOK.forEach(function(c){ if (!c.exam) bySec[c.sec] = c; });
  function href(c){ return REL + c.file; }
  function label(c){ return EP.code(c) + ' ' + c.t; }
  function isDone(){ return !!store.read[me.sec]; }
  var b0 = EP.book(); b0.last = me.key; b0.lastAt = Date.now(); b0.season = me.sn; EP.put(EP.BK, b0);

  /* the engine still builds the (hidden) side menu; keep it cheap */
  buildNav = function(){};

  /* study plan table in a Start episode: the whole season, linking to each episode */
  (function(){
    var t = $('#plan'); if (!t) return;
    function hmm(m){ return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); }
    var html = '<tr><th>#</th><th>Level</th><th>Episode</th><th class="nw">Minutes</th><th class="nw">Clock</th></tr>', cum = 0, lastG = null;
    EP.eps(me.sn).forEach(function(c){
      if (c.g !== lastG) { lastG = c.g; html += '<tr><td colspan="5" style="background:var(--soft);font-weight:700">' + esc(c.g) + '</td></tr>'; }
      cum += c.min;
      html += '<tr><td class="nw">' + EP.code(c) + '</td><td><span class="lv ' + c.lv + '">' + lvLabel(c.lv) + '</span></td><td><a href="' + href(c) + '">' + esc(c.t) + '</a></td><td>' + c.min + '</td><td>' + hmm(cum) + '</td></tr>';
    });
    t.innerHTML = html;
    var ph = $('#planh'); if (ph) ph.textContent = 'Season plan: ' + hmm(cum) + ' of episodes + ' + hmm(DAYS[me.sn - 1].breakMin || 0) + ' of breaks';
  })();

  /* links to a section that now lives on another page (#d1s04, day exam "revisit" links) */
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (!id || document.getElementById(id) || !bySec[id]) return;
    e.preventDefault(); location.href = href(bySec[id]) + '#' + id;
  }, true);

  /* episode picker: season pills + the season's episodes, opened from the top bar */
  var bk = h('div', {id:'epbk', hidden:''}), dlg = h('div', {id:'epdlg', role:'dialog', 'aria-modal':'true', 'aria-label':'Episodes'});
  bk.appendChild(dlg); document.body.appendChild(bk);
  var shown = me.sn, lastFocus = null;
  function drawPicker(){
    dlg.innerHTML = '<div class="ephd"><b>Episodes</b><span class="sp"></span><a class="btn sm" href="' + REL + 'index.html">Home</a><button class="btn sm" id="epx" type="button" title="Close (Esc)">Close</button></div>' +
      EP.pills(shown) + '<div class="eplist">' + EP.list(shown, REL, me.key) + '</div>';
    $$('.season', dlg).forEach(function(p){ p.onclick = function(){ shown = +p.getAttribute('data-sn'); drawPicker(); }; });
    $('#epx', dlg).onclick = closePicker;
    var cur = $('.ep.cur', dlg); if (cur) cur.scrollIntoView({block:'center'});
  }
  function openPicker(){ lastFocus = document.activeElement; shown = me.sn; drawPicker(); bk.hidden = false; $('#epx', dlg).focus(); }
  function closePicker(){ bk.hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  bk.addEventListener('click', function(e){ if (e.target === bk) closePicker(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !bk.hidden) closePicker(); });
  var eb = $('#epbtn'); if (eb) eb.onclick = openPicker;

  /* end of the episode: up next */
  var foot = $('#chfoot');
  function drawFoot(){
    if (!foot) return;
    var d = isDone(), nextSeason = next && next.sn !== me.sn;
    var upTxt = next ? (nextSeason ? 'Next season: Season ' + next.sn + ', ' + esc(EP.name(DAYS[next.sn - 1])) : 'Up next') : 'That was the last episode';
    foot.innerHTML = '<div class="upnext"><div class="unt">' + (d ? '<span class="undone">Finished &#10003;</span>' : '') + '<span class="small">' + upTxt + '</span>' +
      (next ? '<b>' + esc(label(next)) + '</b><span class="small">' + next.min + ' min</span>' : '<b>Take a mock exam or read the revision sheet</b>') + '</div>' +
      '<div class="row"><button class="btn pri" id="chfin" type="button">' + (next ? (d ? '&#9654; Play next episode' : '&#9654; Finish and play next') : (d ? 'Back to home' : 'Finish and go home')) + '</button>' +
      (prev ? '<a class="btn" href="' + href(prev) + '" title="' + esc(label(prev)) + '">&#8592; Previous episode</a>' : '') +
      '<button class="btn" type="button" id="eplist2">All episodes</button></div></div>';
    $('#chfin').onclick = function(){
      if (!isDone()) { store.read[me.sec] = true; save(); }
      if (window.__epFinishing) window.__epFinishing();
      var b = EP.book(); b.pos = b.pos || {}; delete b.pos[me.key]; b.last = me.key; b.lastAt = Date.now(); EP.put(EP.BK, b);
      location.href = next ? href(next) : REL + 'index.html';
    };
    $('#eplist2').onclick = openPicker;
  }
  drawFoot();
  document.addEventListener('click', function(e){ if (e.target.closest && e.target.closest('.markread')) setTimeout(drawFoot, 0); });

  /* remember how far into the episode you are (Home shows it as a progress bar) and return there */
  var pos = (b0.pos || {})[me.key];
  if (!location.hash && !isDone() && pos && pos.y > 300) setTimeout(function(){ window.scrollTo(0, pos.y); }, 300);
  var pt = 0, finishing = false;
  function savePos(){
    pt = 0; if (finishing) return;
    var de = document.documentElement, b = EP.book(); b.pos = b.pos || {};
    var y = Math.round(window.scrollY), max = Math.max(1, de.scrollHeight - window.innerHeight);
    var old = b.pos[me.key] || {};
    b.pos[me.key] = {y:y, p:Math.max(old.p || 0, Math.min(1, y / max))};
    b.last = me.key; b.lastAt = Date.now(); EP.put(EP.BK, b);
  }
  window.addEventListener('scroll', function(){ if (!pt) pt = setTimeout(savePos, 800); }, {passive:true});
  window.addEventListener('pagehide', function(){ if (window.scrollY > 0) savePos(); });
  window.__epFinishing = function(){ finishing = true; };
})();
