/* ---------- sources list (SOURCES = [{s, t, u}]) ---------- */
(function(){
  var w = document.getElementById('srclist'); if (!w || !SOURCES.length) return;
  var html = '';
  SECTIONS.forEach(function(s){
    var list = SOURCES.filter(function(x){ return x.s === s.id; }); if (!list.length) return;
    html += '<h4><a href="#' + s.id + '">' + esc(s.t) + '</a></h4><ul>' + list.map(function(x){ return '<li><a href="' + esc(x.u) + '" target="_blank" rel="noopener">' + esc(x.t) + '</a></li>'; }).join('') + '</ul>';
  });
  w.innerHTML = html;
})();
/* ---------- shell: hamburger menu, drawer on narrow screens, settings dialog ---------- */
(function(){
  var root = document.documentElement, mq = window.matchMedia('(max-width:1100px)'), hb = $('#hamb');
  function narrow(){ return mq.matches; }
  function sync(){ var open = narrow() ? root.classList.contains('side-open') : !root.classList.contains('side-closed'); if (hb) hb.setAttribute('aria-expanded', open ? 'true' : 'false'); var sp = $('#sidepin'); if (sp) sp.textContent = store.sideClosed ? 'Collapsed (click to show)' : 'Shown (click to collapse)'; }
  function closeDrawer(){ root.classList.remove('side-open'); sync(); }
  function toggle(){
    if (narrow()) root.classList.toggle('side-open');
    else { store.sideClosed = !store.sideClosed; root.classList.toggle('side-closed', !!store.sideClosed); save(); }
    sync();
  }
  if (hb) hb.onclick = toggle;
  $('#sidebk').onclick = closeDrawer;
  /* picking a section in the drawer closes it */
  $('#nav').addEventListener('click', function(e){ if (narrow() && e.target.closest('a')) closeDrawer(); });
  (mq.addEventListener ? mq.addEventListener('change', closeDrawer) : mq.addListener(closeDrawer));
  /* mini timer in the top bar (shown on narrow screens) drives the real timer */
  var mini = $('#tmini'); if (mini) mini.onclick = function(){ $('#tgo').click(); };
  /* settings dialog */
  var bk = $('#setbk'), last = null;
  function openSet(){ last = document.activeElement; bk.hidden = false; syncOpt(); sync(); $('#setx').focus(); }
  function closeSet(){ bk.hidden = true; if (last && last.focus) last.focus(); }
  $('#setbtn').onclick = openSet; $('#setx').onclick = closeSet;
  bk.addEventListener('click', function(e){ if (e.target === bk) closeSet(); });
  document.addEventListener('keydown', function(e){
    if (e.key !== 'Escape') return;
    if (!bk.hidden) closeSet(); else if (root.classList.contains('side-open')) closeDrawer();
  });
  $('#sidepin').onclick = function(){ store.sideClosed = !store.sideClosed; root.classList.toggle('side-closed', !!store.sideClosed); save(); sync(); };
  function syncOpt(){ var b = $('#optbtn2'); if (b) b.textContent = store.hideOpt ? 'Hidden (click to show)' : 'Shown (click to hide)'; }
  $('#optbtn2').onclick = function(){ $('#optbtn').click(); syncOpt(); };
  sync();
})();
/* ---------- full title as tooltip on the floating section heading ---------- */
$$('.sec-h h2').forEach(function(h2){ h2.title = h2.textContent.trim(); });
/* ---------- sidebar search: highlight every match, count per section in the nav ---------- */
(function(){
  var inp = $('#sq'); if (!inp) return;
  var marks = [], cur = -1, tmr = null, res = $('#sres');
  function clear(){
    $$('mark.hit').forEach(function(m){ var p = m.parentNode; if (!p) return; p.replaceChild(document.createTextNode(m.textContent), m); p.normalize(); });
    marks = []; cur = -1;
  }
  function wrap(node, q){
    var t = node.nodeValue, lt = t.toLowerCase(), i = lt.indexOf(q), last = 0, out = [], frag = document.createDocumentFragment();
    while (i >= 0) {
      frag.appendChild(document.createTextNode(t.slice(last, i)));
      var m = document.createElement('mark'); m.className = 'hit'; m.textContent = t.slice(i, i + q.length); frag.appendChild(m); out.push(m);
      last = i + q.length; i = lt.indexOf(q, last);
    }
    frag.appendChild(document.createTextNode(t.slice(last)));
    node.parentNode.replaceChild(frag, node);
    return out;
  }
  function run(){
    clear();
    var q = inp.value.trim().toLowerCase();
    if (q.length < 2) { window.__hits = null; res.textContent = q ? 'Type 2 or more letters' : ''; buildNav(); return; }
    var w = document.createTreeWalker($('main'), NodeFilter.SHOW_TEXT, {acceptNode:function(n){
      var p = n.parentElement; if (!p || p.closest('script,style,svg,textarea,[hidden]')) return NodeFilter.FILTER_REJECT;
      return n.nodeValue.toLowerCase().indexOf(q) >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    }});
    var nodes = [], hits = {}; while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(function(n){ var sec = n.parentElement.closest('section.sec'), ms = wrap(n, q); marks = marks.concat(ms); if (sec) hits[sec.id] = (hits[sec.id] || 0) + ms.length; });
    window.__hits = hits; buildNav();
    var ns = Object.keys(hits).length;
    res.textContent = marks.length ? marks.length + ' matches in ' + ns + ' section' + (ns === 1 ? '' : 's') + ' - Enter for next' : 'No matches';
  }
  function go(d){
    if (!marks.length) return;
    if (cur >= 0 && marks[cur]) marks[cur].classList.remove('cur');
    cur = (cur + d + marks.length) % marks.length;
    var m = marks[cur]; m.classList.add('cur');
    var ob = m.closest('.opt-blk.collapsed'); if (ob) ob.classList.remove('collapsed');
    var dt = m.closest('details'); if (dt) dt.open = true;
    m.scrollIntoView({block:'center'});
    var sec = m.closest('section.sec'), s = sec && SECTIONS.filter(function(x){ return x.id === sec.id; })[0];
    res.textContent = (cur + 1) + ' of ' + marks.length + (s ? ' - ' + s.t : '');
  }
  inp.addEventListener('input', function(){ clearTimeout(tmr); tmr = setTimeout(function(){ tmr = null; run(); }, 250); });
  inp.addEventListener('keydown', function(e){
    if (e.key === 'Enter') { e.preventDefault(); if (tmr || !marks.length) { clearTimeout(tmr); tmr = null; run(); } go(e.shiftKey ? -1 : 1); }
    else if (e.key === 'Escape') { inp.value = ''; run(); }
  });
  $('#snext').onclick = function(){ go(1); };
  $('#sprev').onclick = function(){ go(-1); };
})();
/* ---------- skill chips under each section heading ---------- */
SECTIONS.forEach(function(s){
  var sec = document.getElementById(s.id); if (!sec || !s.k || !s.k.length || $('.skills', sec)) return;
  var div = h('div', {cls:'skills'}, 'Exam skills: ' + s.k.map(function(k){ return '<span class="chip sk">' + esc(k) + '</span>'; }).join(''));
  var hd = $('.sec-h', sec); hd.parentNode.insertBefore(div, hd.nextSibling);
});
