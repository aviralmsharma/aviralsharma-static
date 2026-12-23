/* ===================== ENGINE =====================
   Based on learn/database/postgres-vacuum (timer, bars, quizzes, flashcards, optional blocks),
   extended for: several pages sharing one store, per-day timers, multiple-response questions,
   exam modes tagged by certification, glossary popovers, declarative [Optional] blocks. */
var store = (function(){ try { return JSON.parse(localStorage.getItem(LS_KEY)) || {}; } catch(e){ return {}; } })();
store.q = store.q || {}; store.read = store.read || {}; store.fs = store.fs || 16; store.tm = store.tm || {};
store.theme = store.theme || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
function save(){ try { var cur = JSON.parse(localStorage.getItem(LS_KEY) || '{}'); /* keep other pages' timers */ if (cur.tm) Object.keys(cur.tm).forEach(function(k){ if (k !== PAGE.key) store.tm[k] = cur.tm[k]; }); localStorage.setItem(LS_KEY, JSON.stringify(store)); } catch(e){} }
function $(s, r){ return (r||document).querySelector(s); }
function $$(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); }
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function h(tag, attrs, html){ var e = document.createElement(tag); if (attrs) for (var k in attrs) { if (k === 'cls') e.className = attrs[k]; else e.setAttribute(k, attrs[k]); } if (html != null) e.innerHTML = html; return e; }
function fmt(n, d){ return Number(n).toLocaleString('en-US', {maximumFractionDigits:d == null ? 0 : d, minimumFractionDigits:d == null ? 0 : d}); }
function rng(seed){ return function(){ seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function shuffle(a, r){ r = r || Math.random; a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function lvTag(lv){ return lv === 'lt' ? 'GO' : lv === 'cp' ? 'CHK' : lv ? lv.toUpperCase() : ''; }
function isReady(id){ var r = store.q[id]; return !!(r && r.c / r.t >= 0.8); }
function dayStats(d){ var qs = d.secs.filter(function(s){ return s.lv !== 'lt'; }); var ready = qs.filter(function(s){ return isReady(s.id); }).length; var read = d.secs.filter(function(s){ return store.read[s.id]; }).length; return {ready:ready, total:qs.length, read:read, all:d.secs.length}; }
var CERTCHIP = {aip:'<span class="chip aip">AIP-C01</span>', aib:'<span class="chip aib">AIB-C01</span>', cca:'<span class="chip cca">CCAR-F</span>'};

/* ---------- font size + theme ---------- */
store.sfs = store.sfs || 13;
function applyFs(){ document.documentElement.style.setProperty('--fs', store.fs + 'px'); document.documentElement.style.setProperty('--sfs', store.sfs + 'px'); var a = $('#fsv'), b = $('#sfv'); if (a) a.textContent = store.fs + ' px'; if (b) b.textContent = store.sfs + ' px'; }
applyFs();
$('#fsm').onclick = function(){ store.fs = Math.max(13, store.fs - 1); applyFs(); save(); };
$('#fsp').onclick = function(){ store.fs = Math.min(22, store.fs + 1); applyFs(); save(); };
$('#sfm').onclick = function(){ store.sfs = Math.max(10, store.sfs - 1); applyFs(); save(); };
$('#sfp').onclick = function(){ store.sfs = Math.min(18, store.sfs + 1); applyFs(); save(); };
$('#rst').onclick = function(){
  var thisDay = PAGE.kind === 'day';
  var msg = thisDay ? 'Clear the quiz scores, reading marks and timer for Day ' + PAGE.day + '? Other days and your settings are kept.' : 'Clear ALL saved progress on every page (quiz scores, reading marks, timers, exams)? Your settings are kept.';
  if (!confirm(msg)) return;
  if (thisDay) { DAYS[PAGE.day - 1].secs.forEach(function(s){ delete store.q[s.id]; delete store.read[s.id]; }); delete store.tm[PAGE.key]; localStorage.setItem(LS_KEY, JSON.stringify(store)); }
  else { store = {q:{}, read:{}, tm:{}, fs:store.fs, sfs:store.sfs, theme:store.theme}; localStorage.setItem(LS_KEY, JSON.stringify(store)); }
  location.reload();
};
function applyTheme(){ document.documentElement.setAttribute('data-theme', store.theme); $('#thm').innerHTML = store.theme === 'dark' ? '&#9728; Light' : '&#9790; Dark'; document.dispatchEvent(new Event('themechange')); }
applyTheme();
$('#thm').onclick = function(){ store.theme = store.theme === 'dark' ? 'light' : 'dark'; save(); applyTheme(); };
/* skin: AWS 2026 look (default) or the classic look, shared by all pages */
function applySkin(){ var s = store.skin === 'classic' ? 'classic' : 'aws'; document.documentElement.setAttribute('data-skin', s); var b = $('#skn'); if (b) b.textContent = s === 'aws' ? 'Classic look' : 'AWS look'; }
applySkin();
['#skn', '#skn2'].forEach(function(id){ if ($(id)) $(id).onclick = function(){ store.skin = store.skin === 'classic' ? 'aws' : 'classic'; save(); applySkin(); }; });
/* day dropdown in the sidebar: hub first, unbuilt days disabled */
(function(){ var sel = $('#daysel'); if (!sel) return;
  sel.innerHTML = '<option value="index.html"' + (PAGE.kind === 'hub' ? ' selected' : '') + '>Hub - all 8 days and deep dives</option>' + DAYS.map(function(d){ var b = BUILT.indexOf(d.n) >= 0; return '<option value="' + (b ? d.file : '') + '"' + (b ? '' : ' disabled') + (PAGE.day === d.n ? ' selected' : '') + '>' + dayName(d) + ' - ' + esc(d.t) + (b ? '' : ' (not built yet)') + '</option>'; }).join('');
  sel.onchange = function(){ if (sel.value) location.href = sel.value; };
})();

/* ---------- day bar (top of main) ---------- */
(function(){
  var main = $('main'); if (!main) return;
  var dots = DAYS.map(function(d){ var st = dayStats(d); var cls = (PAGE.day === d.n ? 'on' : '') + (st.total && st.ready === st.total ? ' done' : ''); return '<a class="' + cls + '" href="' + dayLink(d) + '" title="' + (BUILT.indexOf(d.n) < 0 ? '(built in a later stage) ' : '') + dayName(d) + ': ' + esc(d.t) + ' (' + Math.floor(d.min / 60) + ':' + ('0' + d.min % 60).slice(-2) + ')">' + (d.x || d.n) + '</a>'; }).join('');
  var html;
  if (PAGE.kind === 'day') {
    var d = DAYS[PAGE.day - 1], prev = DAYS[PAGE.day - 2], next = DAYS[PAGE.day];
    html = '<a class="btn sm" href="index.html">&#8962; Hub</a><span class="dn">' + (d.x ? 'Deep dive ' + d.x : 'Day ' + d.n + ' of ' + CORE_DAYS) + '</span><span class="small">' + esc(d.t) + '</span><span class="sp"></span><span class="asof">Facts as of ' + ASOF + '</span>' +
      (prev ? '<a class="btn sm" href="' + dayLink(prev) + '">&#8592; ' + dayName(prev) + '</a>' : '') + (next ? '<a class="btn sm" href="' + dayLink(next) + '"' + (BUILT.indexOf(next.n) < 0 ? ' title="Built in a later stage" style="opacity:.5;pointer-events:none"' : '') + '>' + dayName(next) + ' &#8594;</a>' : '');
  } else {
    html = '<span class="dn">AgentCore and more</span><span class="small">8-day study guide + 5 deep dives</span><span class="sp"></span><span class="asof">Facts as of ' + ASOF + '</span>';
  }
  main.insertBefore(h('div', {cls:'daybar'}, html), main.firstChild);
})();

/* links to days that are not built yet: say so instead of opening a missing file */
document.addEventListener('click', function(e){
  var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
  var m = /^day(\d+)\.html/.exec(a.getAttribute('href') || ''); if (!m || BUILT.indexOf(+m[1]) >= 0) return;
  e.preventDefault();
  var t = h('div', {role:'status', style:'position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:9600;background:var(--card);color:var(--ink);border:1px solid var(--line2);border-radius:10px;padding:8px 14px;box-shadow:0 8px 24px rgba(0,0,0,.25);font-size:.9rem'}, 'Day ' + m[1] + ' is built in a later stage.');
  document.body.appendChild(t); setTimeout(function(){ t.remove(); }, 1800);
}, true);
/* ---------- nav ---------- */
function buildNav(){
  var nav = $('#nav'); nav.innerHTML = '';
  var groups = PAGE.kind === 'day' ? [[dayName(DAYS[PAGE.day - 1]) + ': L100 to L400', SECTIONS], [DAYS[PAGE.day - 1].x ? 'This page' : 'This day', TOOLS]] : [['Guide', SECTIONS], ['Toolkit', TOOLS]];
  groups.forEach(function(g){
    if (!g[1].length) return;
    nav.appendChild(h('div', {cls:'grp'}, esc(g[0])));
    g[1].forEach(function(s){
      var a = h('a', {href:'#' + s.id, 'data-id':s.id});
      var lv = s.lv ? '<span class="lv ' + s.lv + '">' + lvTag(s.lv) + '</span>' : '<span class="rd"></span>';
      var sc = '';
      if (QUIZ[s.id]) { var r = store.q[s.id]; sc = r ? '<span class="sc ' + (r.c / r.t >= 0.8 ? 'ready' : 'weak') + '">' + r.c + '/' + r.t + '</span>' : '<span class="sc">quiz</span>'; }
      var rd = SECTIONS.indexOf(s) >= 0 ? '<span class="rd' + (store.read[s.id] ? ' y' : '') + '" title="Marked as read"></span>' : '';
      var hc = window.__hits && window.__hits[s.id];
      a.innerHTML = lv + '<span class="t">' + esc(s.t) + '</span>' + (hc ? '<span class="hitc">' + hc + '</span>' : '') + sc + rd;
      a.title = s.t; if (hc) a.classList.add('hashit');
      nav.appendChild(a);
    });
  });
  nav.classList.toggle('searching', !!window.__hits);
  nav.appendChild(h('div', {cls:'grp'}, 'All days'));
  nav.appendChild(h('a', {href:'index.html', cls:'dl' + (PAGE.kind === 'hub' ? ' here' : '')}, '<span class="lv lt">HUB</span><span class="t">Hub: plan, exams, flashcards</span>'));
  DAYS.forEach(function(d){
    var st = dayStats(d);
    if (d.n === CORE_DAYS + 1) nav.appendChild(h('div', {cls:'grp'}, 'Deep dives'));
    var a = h('a', {href:dayLink(d), cls:'dl' + (PAGE.day === d.n ? ' here' : ''), title:esc(d.t)}, '<span class="lv ' + (d.x ? 'l300' : 'l200') + '">' + dayTag(d) + '</span><span class="t">' + esc(d.t) + '</span><span class="sc' + (st.total && st.ready === st.total ? ' ready' : '') + '">' + st.ready + '/' + st.total + '</span>');
    nav.appendChild(a);
  });
  var ready, total;
  if (PAGE.kind === 'day') { var st = dayStats(DAYS[PAGE.day - 1]); ready = st.ready; total = st.total; }
  else { ready = 0; total = 0; DAYS.forEach(function(d){ var s = dayStats(d); ready += s.ready; total += s.total; }); }
  $('#prog i').style.width = (100 * ready / Math.max(1, total)) + '%';
  $('#progtxt').textContent = ready + ' of ' + total + ' sections ready' + (PAGE.kind === 'day' ? (DAYS[PAGE.day - 1].x ? ' on this page' : ' today') : ' across all pages');
}
buildNav();
var spy = new IntersectionObserver(function(ents){
  ents.forEach(function(en){ if (en.isIntersecting) { $$('#nav a').forEach(function(a){ a.classList.toggle('on', a.getAttribute('data-id') === en.target.id); }); } });
}, {rootMargin:'-30% 0px -65% 0px'});
$$('section.sec').forEach(function(s){ spy.observe(s); });

/* floating headings: full title as tooltip; the timer chip shows the minutes, so drop the meta label on day pages */
$$('.sec-h h2').forEach(function(x){ x.title = x.textContent.trim(); });
if (PAGE.kind === 'day') $$('section.sec .sec-h .meta').forEach(function(m){ m.remove(); });
/* mark as read buttons */
SECTIONS.forEach(function(s){
  var sec = document.getElementById(s.id); if (!sec) return;
  var b = h('button', {cls:'btn sm markread'}, store.read[s.id] ? 'Read &#10003;' : 'Mark as read');
  b.onclick = function(){ store.read[s.id] = !store.read[s.id]; b.innerHTML = store.read[s.id] ? 'Read &#10003;' : 'Mark as read'; save(); buildNav(); if (store.read[s.id]) { var nx = sec.nextElementSibling; while (nx && !(nx.matches && nx.matches('section.sec'))) nx = nx.nextElementSibling; if (nx) nx.scrollIntoView({behavior:'smooth', block:'start'}); } };
  $('.sec-h', sec).appendChild(b);
});

/* ---------- plan tables ---------- */
function hmm(m){ return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); }
(function(){
  var t = $('#plan'); if (!t) return;
  var html = '<tr><th>#</th><th>Level</th><th>Section</th><th class="nw">Minutes</th><th class="nw">Cumulative</th></tr>', cum = 0;
  SECTIONS.forEach(function(s, i){ cum += s.min; html += '<tr><td>' + i + '</td><td><span class="lv ' + s.lv + '">' + lvTag(s.lv) + '</span></td><td><a href="#' + s.id + '">' + esc(s.t) + '</a></td><td>' + s.min + '</td><td>' + hmm(cum) + '</td></tr>'; });
  t.innerHTML = html + '<tr><td colspan="5" class="small">Plus the 30-minute break in the session budget. Optional blocks (videos, labs, deep dives) are extra; the sidebar shows their total.</td></tr>';
  var ph = $('#planh'); if (ph) ph.textContent = (PAGE.kind === 'day' && DAYS[PAGE.day - 1].x ? 'This page\'s plan: ' : 'Today\'s plan: ') + hmm(cum) + ' of sections + 0:30 break = ' + hmm(cum + 30);
})();
(function(){
  var t = $('#allplan'); if (!t) return;
  var html = '<tr><th>Day</th><th>Theme</th><th class="nw">Sections</th><th class="nw">Core study</th><th class="nw">With break</th><th class="nw">Ready</th></tr>', tot = 0;
  var xtot = 0, nx = 0;
  DAYS.forEach(function(d){
    if (d.x) { if (!nx) html += '<tr><td></td><td><b>8 days total</b></td><td></td><td><b>' + hmm(tot) + '</b></td><td>' + hmm(tot + 30 * CORE_DAYS) + '</td><td></td></tr><tr><th colspan="6">Deep dives (optional, any order after the day they build on)</th></tr>'; nx++; xtot += d.min; }
    else tot += d.min;
    var st = dayStats(d); html += '<tr><td class="nw"><a href="' + d.file + '">' + dayName(d) + '</a></td><td>' + esc(d.t) + '</td><td>' + d.secs.length + '</td><td>' + hmm(d.min) + '</td><td>' + hmm(d.min + 30) + '</td><td class="nw">' + st.ready + ' / ' + st.total + '</td></tr>'; });
  t.innerHTML = html + (nx ? '<tr><td></td><td><b>Deep dives total</b></td><td></td><td><b>' + hmm(xtot) + '</b></td><td>' + hmm(xtot + 30 * nx) + '</td><td></td></tr>' : '<tr><td></td><td><b>Total</b></td><td></td><td><b>' + hmm(tot) + '</b></td><td>' + hmm(tot + 240) + '</td><td></td></tr>');
})();

/* ---------- concept map (nodes may point at other pages) ---------- */
(function(){
  var el = $('#cmap'); if (!el || typeof CMAP === 'undefined') return;
  var W = (typeof CMAP_W !== 'undefined' && CMAP_W) || 920, H = (typeof CMAP_H !== 'undefined' && CMAP_H) || 420, bw = 200, bh = 52, col = {l100:'#159a5a', l200:'#2d6be0', l300:'#8a3ffc', l400:'#e2680a', lt:'#4a5473'};
  var pos = {}; CMAP.forEach(function(n){ pos[n.id] = n; });
  var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="max-width:' + W + 'px"><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#9aa4bf"/></marker></defs>';
  CEDGES.forEach(function(e){
    var a = pos[e[0]], b = pos[e[1]];
    var x1 = a.x + bw / 2, y1 = a.y + bh / 2, x2 = b.x + bw / 2, y2 = b.y + bh / 2, dx = x2 - x1, dy = y2 - y1;
    var sx = Math.abs(dx) * bh > Math.abs(dy) * bw ? (bw / 2) / Math.abs(dx || 1) : (bh / 2) / Math.abs(dy || 1);
    s += '<line x1="' + (x1 + dx * sx) + '" y1="' + (y1 + dy * sx) + '" x2="' + (x2 - dx * sx) + '" y2="' + (y2 - dy * sx) + '" style="stroke:var(--grey)" stroke-width="1.6" marker-end="url(#ar)"/>';
  });
  CMAP.forEach(function(n){
    var c = col[n.lv] || '#4a5473';
    s += '<a href="' + esc(n.go) + '"><g class="nd"><title>' + esc(n.tip || n.t) + '</title><rect x="' + n.x + '" y="' + n.y + '" width="' + bw + '" height="' + bh + '" rx="10" style="fill:var(--card)" stroke="' + c + '" stroke-width="2"/>' +
      '<rect x="' + n.x + '" y="' + n.y + '" width="8" height="' + bh + '" rx="4" fill="' + c + '"/>' +
      '<text x="' + (n.x + 18) + '" y="' + (n.y + 20) + '" font-size="10" font-weight="700" fill="' + c + '">' + esc(n.k) + '</text>' +
      '<text x="' + (n.x + 18) + '" y="' + (n.y + 39) + '" font-size="13" font-weight="600" style="fill:var(--ink)">' + esc(n.t) + '</text></g></a>';
  });
  el.innerHTML = s + '</svg>';
})();

/* ---------- teach back, copy buttons ---------- */
$$('.teach').forEach(function(t){
  var b = $('button', t), m = $('.model', t);
  b.onclick = function(){ m.hidden = !m.hidden; b.textContent = m.hidden ? 'Show model answer' : 'Hide model answer'; };
});
$$('pre.cp').forEach(function(p){
  var wrap = h('div', {cls:'code'}); p.parentNode.insertBefore(wrap, p); wrap.appendChild(p);
  var b = h('button', {cls:'cp', type:'button'}, 'Copy'); wrap.appendChild(b);
  b.onclick = function(){ var txt = p.innerText; (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function(){ b.textContent = 'Copied'; setTimeout(function(){ b.textContent = 'Copy'; }, 1200); }, function(){ b.textContent = 'Select and copy'; }); };
});

/* ---------- videos (ids verified via YouTube oEmbed) ---------- */
$$('.yt').forEach(function(v){
  var id = v.getAttribute('data-id'), inline = /^https?:$/.test(location.protocol);
  v.innerHTML = '<div class="th"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg"></div>' +
    '<div class="vt"><small>Optional video &middot; ' + esc(v.getAttribute('data-len') || '') + ' &middot; ' + esc(v.getAttribute('data-ch') || '') + '</small><b>' + esc(v.getAttribute('data-title')) + '</b><span class="small">' + esc(v.getAttribute('data-why')) + '</span><br><small>' + (inline ? 'Click to play here' : 'Click to open on YouTube (inline playback needs the page served over http)') + '</small></div>';
  v.onclick = function(){
    if (inline) { v.replaceWith(h('div', {cls:'ytframe'}, '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0" title="' + esc(v.getAttribute('data-title')) + '" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>')); }
    else { window.open('https://www.youtube.com/watch?v=' + id, '_blank', 'noopener'); }
  };
});

/* ---------- glossary popovers: <span class="g" data-g="key">term</span> ---------- */
(function(){
  if (typeof GLOSS === 'undefined') return;
  var pop = h('div', {id:'gpop', role:'tooltip'}); document.body.appendChild(pop);
  var hideT = null;
  function show(el){
    var k = el.getAttribute('data-g'), g = GLOSS[k]; if (!g) return;
    clearTimeout(hideT);
    pop.innerHTML = '<b>' + esc(g.t) + '</b>' + g.d + (g.s ? '<div style="margin-top:6px"><a href="' + secHref(g.s) + '">Taught in: ' + esc((SECMAP[g.s] || {}).t || g.s) + ' (Day ' + ((SECMAP[g.s] || {}).day || '?') + ')</a></div>' : '');
    var r = el.getBoundingClientRect();
    pop.style.display = 'block';
    var left = Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - pop.offsetWidth - 12);
    pop.style.left = Math.max(8, left) + 'px'; pop.style.top = (window.scrollY + r.bottom + 6) + 'px';
  }
  function later(){ hideT = setTimeout(function(){ pop.style.display = 'none'; }, 250); }
  $$('.g').forEach(function(el){ el.setAttribute('tabindex', '0'); el.addEventListener('mouseenter', function(){ show(el); }); el.addEventListener('focus', function(){ show(el); }); el.addEventListener('mouseleave', later); el.addEventListener('blur', later); });
  pop.addEventListener('mouseenter', function(){ clearTimeout(hideT); }); pop.addEventListener('mouseleave', later);
  document.addEventListener('scroll', function(){ pop.style.display = 'none'; }, {passive:true});
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') pop.style.display = 'none'; });
})();

/* ---------- quiz (single and multiple response) ----------
   q: {q, o:[...], a: index | [indexes], e, w:[...per option], x:['aip','cca'], s:'section id'} */
function ansSet(q){ return Array.isArray(q.a) ? q.a : [q.a]; }
function isRight(q, picks){ var a = ansSet(q); if (!picks || picks.length !== a.length) return false; return a.every(function(k){ return picks.indexOf(k) >= 0; }); }
function revealWhy(card, it, picks, verdictWrong){
  var q = it.q, hasW = q.w && q.w.length === q.o.length, a = ansSet(q); picks = picks || [];
  $$('.opt', card).forEach(function(x, xi){
    var kk = it.order[xi], good = a.indexOf(kk) >= 0, mine = picks.indexOf(kk) >= 0; x.disabled = true; x.classList.remove('pick');
    if (good) x.classList.add('ok'); else if (mine) x.classList.add('bad');
    var txt = hasW ? q.w[kk] : (good ? q.e : '');
    if (txt) x.appendChild(h('span', {cls:'owhy'}, '<i class="' + (good ? 'y' : 'n') + '">' + (good ? '&#10003;' : '&#10007;') + '</i>' + (mine && !good ? '<b>Your answer. </b>' : (mine ? '<b>Your pick. </b>' : '')) + esc(txt)));
  });
  var right = isRight(q, picks);
  if (window.annotateAbbr) setTimeout(function(){ annotateAbbr(card); }, 0);
  card.appendChild(h('div', {cls:'qexp'}, (right ? '<b style="color:var(--ok)">Correct.</b> ' : '<b style="color:var(--bad)">' + verdictWrong + '</b> ') + (hasW ? 'The reason for each option is shown under it.' : esc(q.e))));
}
function qHead(q, n){
  var tags = (q.x || []).map(function(k){ return CERTCHIP[k] || ''; }).join('');
  var multi = Array.isArray(q.a) ? '<div class="qhint">Choose ' + q.a.length + '.</div>' : '';
  return '<div class="qq">' + (tags ? '<span class="qtags">' + tags + '</span>' : '') + '<span class="qn">Q' + n + '.</span>' + esc(q.q) + '</div>' + multi;
}
function renderQuiz(box, id, list, opts){
  opts = opts || {};
  var r = rng(id.length * 9973 + (opts.retry ? 7 : 1) + Date.now() % 1000);
  var items = list.map(function(q, i){ return {q:q, i:i, order:shuffle(q.o.map(function(_, k){ return k; }), r), ans:null, picks:[]}; });
  var isCp = /cp$/.test(id);
  box.innerHTML = '<h3>' + (opts.retry ? 'Retry round' : (isCp ? 'Day checkpoint' : 'Mini quiz')) + ' <span class="badge" style="background:var(--chipbg);color:var(--muted)">' + list.length + ' questions</span></h3><div class="qsub">Click an answer to see if you are right and why. "Choose 2" questions reveal after your second pick. 80% or better = ready.</div>';
  items.forEach(function(it, n){
    var c = h('div', {cls:'qcard'}); c.innerHTML = qHead(it.q, n + 1);
    var need = ansSet(it.q).length;
    it.order.forEach(function(k){
      var b = h('button', {cls:'opt'}, esc(it.q.o[k]));
      b.onclick = function(){
        if (it.ans !== null) return;
        var p = it.picks.indexOf(k);
        if (p >= 0) { it.picks.splice(p, 1); b.classList.remove('pick'); return; }
        it.picks.push(k); b.classList.add('pick');
        if (it.picks.length < need) return;
        it.ans = it.picks.slice(); revealWhy(c, it, it.ans, 'Not quite.'); update();
      };
      c.appendChild(b);
    });
    box.appendChild(c);
  });
  var bar = h('div', {cls:'qbar'}); box.appendChild(bar);
  function update(){
    var done = items.filter(function(x){ return x.ans !== null; }), ok = done.filter(function(x){ return isRight(x.q, x.ans); });
    if (done.length < items.length) { bar.innerHTML = '<span class="small">' + done.length + ' of ' + items.length + ' answered, ' + ok.length + ' correct</span>'; return; }
    var pct = ok.length / items.length, ready = pct >= 0.8;
    bar.innerHTML = '<span class="qres ' + (ready ? 'ready' : 'notyet') + '">' + ok.length + ' / ' + items.length + ' (' + Math.round(pct * 100) + '%)</span> <span class="badge ' + (ready ? 'ready' : 'notyet') + '">' + (ready ? 'Ready' : 'Not yet: re-read and retry') + '</span>';
    if (!opts.retry) { var prev = store.q[id]; if (!prev || pct >= prev.c / prev.t) { store.q[id] = {c:ok.length, t:items.length}; save(); buildNav(); } }
    var missed = items.filter(function(x){ return !isRight(x.q, x.ans); }).map(function(x){ return x.q; });
    if (missed.length) { var rb = h('button', {cls:'btn pri sm'}, 'Retry the ' + missed.length + ' I missed'); rb.onclick = function(){ renderQuiz(box, id, missed, {retry:true, full:list}); }; bar.appendChild(rb); }
    var again = h('button', {cls:'btn sm'}, 'Restart full quiz'); again.onclick = function(){ renderQuiz(box, id, opts.full || list); }; bar.appendChild(again);
  }
  update();
}
$$('.quiz').forEach(function(b){ var id = b.getAttribute('data-q'); if (QUIZ[id]) renderQuiz(b, id, QUIZ[id]); });

/* ---------- animation framework ----------
   cfg: {title, intro, init(), steps:[{c, p, f(s)}], render(s, stage, i), speed} */
function Anim(id, cfg){
  var root = document.getElementById(id); if (!root) return;
  root.innerHTML = '<div class="anim-h"><b>' + cfg.title + '</b><span class="ctr"></span><span class="ctl"><button class="btn" data-a="reset" title="Back to the start">&#8634; Reset</button><button class="btn" data-a="back" title="One step back">&#8592; Back</button><button class="btn pri" data-a="step" title="Next step. Yellow Predict boxes: answer in your head first, then reveal">Step &#8594;</button><button class="btn" data-a="play" title="Play all steps (stops at each Predict box)">&#9654; Play</button></span></div><div class="stage"></div><div class="pred" hidden></div><div class="cap"></div>';
  var stage = $('.stage', root), cap = $('.cap', root), pred = $('.pred', root), ctr = $('.ctr', root), playB = $('[data-a=play]', root);
  var i = 0, timer = null, pending = false, N = cfg.steps.length;
  function stateAt(k){ var s = cfg.init(); for (var j = 0; j < k; j++) if (cfg.steps[j].f) cfg.steps[j].f(s); return s; }
  function show(){
    var s = stateAt(i); cfg.render(s, stage, i);
    cap.innerHTML = i === 0 ? (cfg.intro || 'Press <b>Step</b> to begin.') : '<span class="n">' + i + '</span>' + cfg.steps[i - 1].c;
    ctr.textContent = 'step ' + i + ' / ' + N;
    $('[data-a=back]', root).disabled = i === 0; $('[data-a=step]', root).disabled = i >= N && !pending;
  }
  function stop(){ if (timer) { clearInterval(timer); timer = null; } playB.innerHTML = '&#9654; Play'; }
  function next(){
    if (i >= N) { stop(); return; }
    var st = cfg.steps[i];
    if (st.p && !pending) {
      pending = true; stop();
      pred.hidden = false; pred.innerHTML = '<b>Predict:</b> ' + st.p + ' <div style="margin-top:8px"><button class="btn sm pri">Reveal</button></div>';
      $('button', pred).onclick = function(){ next(); };
      return;
    }
    pending = false; pred.hidden = true; i++; show();
    if (i >= N) stop();
  }
  root.addEventListener('click', function(e){
    var a = e.target.closest('[data-a]'); if (!a || !root.contains(a)) return;
    var act = a.getAttribute('data-a');
    if (act === 'step') next();
    else if (act === 'back') { stop(); pending = false; pred.hidden = true; if (i > 0) i--; show(); }
    else if (act === 'reset') { stop(); pending = false; pred.hidden = true; i = 0; delete stage.dataset.built; stage.innerHTML = ''; show(); }
    else if (act === 'play') { if (timer) { stop(); return; } if (i >= N) { i = 0; } playB.innerHTML = '&#10074;&#10074; Pause'; next(); if (!pending) timer = setInterval(function(){ next(); if (pending) stop(); }, cfg.speed || 2600); }
  });
  root._rerender = show;
  document.addEventListener('themechange', function(){ show(); });
  show();
  return root;
}

/* ---------- flashcards ---------- */
(function(){
  var w = $('#fcwrap'); if (!w || !FLASH.length) return;
  var deck = FLASH.map(function(c, i){ return i; }), pos = 0, again = {}, onlyAgain = false, dayF = 0;
  var filt = PAGE.kind === 'hub' ? '<div class="mxf" id="fcday"><button class="on" data-d="0">All pages</button>' + DAYS.map(function(d){ return '<button data-d="' + d.n + '">' + (d.x ? 'Deep dive ' + d.x : 'Day ' + d.n) + '</button>'; }).join('') + '</div>' : '';
  w.innerHTML = filt + '<div class="fc" id="fc"><div class="inner"><div class="face front" id="fcf"></div><div class="face back" id="fcb"></div></div></div>' +
    '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn" id="fcp">&#8592; Prev</button><button class="btn" id="fca">Again</button><button class="btn pri" id="fcg">Got it &#8594;</button><button class="btn" id="fcs">Shuffle</button><button class="btn" id="fco">Review again only</button></div><p class="small" style="text-align:center" id="fct"></p>';
  var fc = $('#fc');
  function list(){ var L = deck.filter(function(i){ return !dayF || FLASH[i].d === dayF; }); return onlyAgain ? L.filter(function(i){ return again[i]; }) : L; }
  function draw(){
    var L = list(); if (!L.length) { onlyAgain = false; L = list(); }
    if (!L.length) { $('#fcf').textContent = 'No cards for this day yet.'; $('#fcb').textContent = ''; $('#fct').textContent = ''; return; }
    pos = (pos + L.length) % L.length; var c = FLASH[L[pos]];
    fc.classList.remove('flip'); $('#fcf').textContent = c.f; $('#fcb').textContent = c.b;
    $('#fct').textContent = 'Card ' + (pos + 1) + ' of ' + L.length + (onlyAgain ? ' (review pile)' : '') + ' - ' + Object.keys(again).filter(function(k){ return again[k]; }).length + ' marked again' + (c.src ? ' - source: ' + c.src : '');
  }
  fc.onclick = function(){ fc.classList.toggle('flip'); };
  $('#fcp').onclick = function(){ pos--; draw(); };
  $('#fcg').onclick = function(){ again[list()[pos]] = false; pos++; draw(); };
  $('#fca').onclick = function(){ again[list()[pos]] = true; pos++; draw(); };
  $('#fcs').onclick = function(){ deck = shuffle(deck); pos = 0; draw(); };
  $('#fco').onclick = function(){ onlyAgain = !onlyAgain; pos = 0; this.textContent = onlyAgain ? 'Show all cards' : 'Review again only'; draw(); };
  $$('#fcday button').forEach(function(b){ b.onclick = function(){ $$('#fcday button').forEach(function(x){ x.classList.remove('on'); }); b.classList.add('on'); dayF = +b.getAttribute('data-d'); pos = 0; draw(); }; });
  document.addEventListener('keydown', function(e){
    if (e.code !== 'Space' || /INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement.tagName)) return;
    var r = document.getElementById('flash').getBoundingClientRect(); if (r.top > window.innerHeight * 0.6 || r.bottom < 0) return;
    e.preventDefault(); fc.classList.toggle('flip');
  });
  draw();
})();

/* ---------- exams (hub): mixed or per certification ---------- */
(function(){
  var w = $('#examwrap'); if (!w || typeof EXAM === 'undefined') return;
  var MODES = [
    {k:'mix', t:'Mixed', d:'Everything, all days', f:function(){ return true; }},
    {k:'aip', t:'AIP-C01 style', d:'AWS GenAI Developer - Professional', f:function(q){ return (q.x || []).indexOf('aip') >= 0; }},
    {k:'aib', t:'AIB-C01 style', d:'AWS AI Business Strategist', f:function(q){ return (q.x || []).indexOf('aib') >= 0; }},
    {k:'cca', t:'CCAR-F style', d:'Claude Certified Architect - Foundations', f:function(q){ return (q.x || []).indexOf('cca') >= 0; }}
  ];
  var N = 30, MIN = 45, timer = null;
  function intro(){
    w.innerHTML = '<p class="small">' + EXAM.length + ' questions in the bank so far (it grows as each day is built). Each exam draws up to ' + N + ', with a ' + MIN + '-minute timer. 85% = ready.</p><div class="emodes">' +
      MODES.map(function(m){ var n = EXAM.filter(m.f).length, best = store.q['exam-' + m.k]; return '<button data-m="' + m.k + '"' + (n ? '' : ' disabled') + '><b>' + m.t + '</b><span>' + m.d + ' &middot; ' + n + ' in bank' + (best ? ' &middot; best ' + best.c + '/' + best.t : '') + '</span></button>'; }).join('') + '</div>';
    $$('[data-m]', w).forEach(function(b){ b.onclick = function(){ start(MODES.filter(function(m){ return m.k === b.getAttribute('data-m'); })[0]); }; });
  }
  function start(m){
    var pool = shuffle(EXAM.filter(m.f)), n = Math.min(N, pool.length), left = MIN * 60;
    var items = pool.slice(0, n).map(function(q){ return {q:q, order:shuffle(q.o.map(function(_, k){ return k; })), ans:null, picks:[]}; });
    w.innerHTML = '<div class="sticky-tools"><b>' + m.t + '</b><span class="exam-timer" id="ext">' + MIN + ':00</span><span class="small" id="exa">0 / ' + n + ' answered</span><span style="flex:1"></span><button class="btn pri" id="exsub">Submit</button></div><div id="exq"></div>';
    var qb = $('#exq');
    function cnt(){ $('#exa').textContent = items.filter(function(x){ return x.picks.length === ansSet(x.q).length; }).length + ' / ' + n + ' answered'; }
    items.forEach(function(it, k){
      var c = h('div', {cls:'qcard'}); c.innerHTML = qHead(it.q, k + 1);
      var need = ansSet(it.q).length;
      it.order.forEach(function(o){
        var b = h('button', {cls:'opt'}, esc(it.q.o[o]));
        b.onclick = function(){
          if (it.ans !== null) return;
          var p = it.picks.indexOf(o);
          if (p >= 0) { it.picks.splice(p, 1); b.classList.remove('sel'); }
          else { if (need === 1) { it.picks = []; $$('.opt', c).forEach(function(x){ x.classList.remove('sel'); }); } if (it.picks.length >= need) return; it.picks.push(o); b.classList.add('sel'); }
          cnt();
        };
        c.appendChild(b);
      });
      it.card = c; qb.appendChild(c);
    });
    $('#exsub').onclick = function(){ var un = items.filter(function(x){ return x.picks.length !== ansSet(x.q).length; }).length; if (un && !confirm(un + ' unanswered. Submit anyway?')) return; finish(m, items); };
    timer = setInterval(function(){
      left--; var t = $('#ext'); if (!t) { clearInterval(timer); return; }
      t.textContent = Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2); t.classList.toggle('low', left < 120);
      if (left <= 0) finish(m, items);
    }, 1000);
  }
  function finish(m, items){
    clearInterval(timer);
    var ok = 0, per = {};
    items.forEach(function(it){
      it.ans = it.picks.slice(); var right = isRight(it.q, it.ans); if (right) ok++;
      var s = it.q.s || '?'; per[s] = per[s] || {c:0, t:0}; per[s].t++; if (right) per[s].c++;
      $$('.opt', it.card).forEach(function(x){ x.classList.remove('sel'); });
      revealWhy(it.card, it, it.ans, it.ans.length ? 'Wrong.' : 'Unanswered.');
    });
    var pct = ok / items.length, key = 'exam-' + m.k;
    if (!store.q[key] || ok / items.length > store.q[key].c / store.q[key].t) { store.q[key] = {c:ok, t:items.length}; save(); }
    var weak = Object.keys(per).filter(function(k){ return per[k].c < per[k].t; }).map(function(k){ var s = SECMAP[k]; return '<a href="' + secHref(k) + '">' + (s ? dayName(DAYS[s.day - 1]) + ': ' + esc(s.t) : esc(k)) + '</a> (' + per[k].c + '/' + per[k].t + ')'; });
    var top = $('.sticky-tools', w);
    top.innerHTML = '<span class="qres ' + (pct >= 0.85 ? 'ready' : 'notyet') + '">' + m.t + ': ' + ok + ' / ' + items.length + ' (' + Math.round(pct * 100) + '%)</span><span class="badge ' + (pct >= 0.85 ? 'ready' : 'notyet') + '">' + (pct >= 0.85 ? 'Exam ready' : 'Review weak sections') + '</span><span style="flex:1"></span><button class="btn sm" id="exre">Retake</button><button class="btn sm" id="exback">Other exam</button>';
    top.insertAdjacentHTML('afterend', '<div class="callout ' + (weak.length ? 'mis' : 'tip') + '"><b class="h">' + (weak.length ? 'Revisit:' : 'No weak sections.') + '</b>' + weak.join(' &middot; ') + '</div>');
    $('#exre').onclick = function(){ start(m); }; $('#exback').onclick = intro;
    w.scrollIntoView({behavior:'smooth'});
  }
  intro();
})();

/* ---------- Q&A bank ---------- */
(function(){
  var w = $('#qbank'); if (!w || typeof QBANK === 'undefined') return;
  w.innerHTML = '<div style="margin-bottom:8px"><button class="btn sm" id="qbo">Open all</button> <button class="btn sm" id="qbc">Close all</button></div>' +
    QBANK.map(function(p){ return '<details open><summary>' + esc(p[0]) + '</summary><div class="in"><p>' + p[1] + '</p></div></details>'; }).join('');
  $('#qbo').onclick = function(){ $$('details', w).forEach(function(d){ d.open = true; }); };
  $('#qbc').onclick = function(){ $$('details', w).forEach(function(d){ d.open = false; }); };
})();

/* ---------- [Optional] blocks (declarative) ----------
   <div class="opt-blk" data-t="Title" data-min="6"> ... </div>; videos and teach-backs are wrapped automatically. */
(function(){
  function wrapEl(el, title, min){ var box = h('div', {cls:'opt-blk', 'data-t':title, 'data-min':String(min)}); el.parentNode.insertBefore(box, el); box.appendChild(el); }
  $$('.yt').forEach(function(el){ if (!el.closest('.opt-blk')) wrapEl(el, 'Video', parseInt(el.getAttribute('data-min') || '6', 10)); });
  $$('.teach').forEach(function(el){ if (!el.closest('.opt-blk')) wrapEl(el, 'Teach it back', 2); });
  var blocks = $$('.opt-blk');
  blocks.forEach(function(box){
    var min = parseInt(box.getAttribute('data-min') || '3', 10), title = box.getAttribute('data-t') || 'Optional';
    var bar = h('div', {cls:'opt-bar', title:'Click to show or hide this optional block'}, '<span class="chip opt">[Optional]</span><span class="ot">' + esc(title) + '</span><span>&middot; about ' + min + ' min &middot; skip if short on time</span><span class="tog" style="margin-left:auto"></span>');
    box.insertBefore(bar, box.firstChild);
    bar.onclick = function(){ box.classList.toggle('collapsed'); sync(box); };
    box._min = min;
  });
  function sync(box){ var t = $('.tog', box); if (t) t.textContent = box.classList.contains('collapsed') ? 'show' : 'hide'; }
  var total = blocks.reduce(function(s, b){ return s + b._min; }, 0);
  function apply(){
    blocks.forEach(function(b){ b.classList.toggle('collapsed', !!store.hideOpt); sync(b); });
    var btn = $('#optbtn'); btn.textContent = store.hideOpt ? 'Show optional' : 'Hide optional'; btn.classList.toggle('on', !!store.hideOpt);
    $('#opttxt').textContent = blocks.length + ' blocks, about ' + hmm(total) + (store.hideOpt ? ' skipped' : '');
  }
  $('#optbtn').onclick = function(){ store.hideOpt = !store.hideOpt; save(); apply(); };
  apply();
})();
$$('details').forEach(function(d){ d.open = true; });

/* ---------- study timer (per page: each day has its own budget) ---------- */
(function(){
  if (PAGE.kind !== 'day') return;
  var T = store.tm[PAGE.key] = store.tm[PAGE.key] || {sess:0, acc:0, run:0, sec:{}};
  var BREAK = 0.5 * 3600e3, STUDY = SECTIONS.reduce(function(a, s){ return a + s.min; }, 0) * 60e3, SESS = STUDY + BREAK;
  var plan = {}; SECTIONS.forEach(function(s){ plan[s.id] = s.min * 60e3; });
  function hms(ms){ ms = Math.max(0, Math.floor(ms / 1000)); var hh = Math.floor(ms / 3600), m = Math.floor(ms % 3600 / 60), s = ms % 60; return (hh ? hh + ':' + ('0' + m).slice(-2) : m) + ':' + ('0' + s).slice(-2); }
  function study(now){ return T.acc + (T.run ? now - T.run : 0); }
  function current(){ var best = null, y = window.innerHeight * 0.35; $$('section.sec').forEach(function(s){ var r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) best = s.id; }); return best; }
  var chips = {};
  SECTIONS.forEach(function(s){ var sec = document.getElementById(s.id); if (!sec) return; var c = h('span', {cls:'stime', title:'Time spent here (counts only while the study timer runs) / planned'}); var mr = $('.markread', sec); $('.sec-h', sec).insertBefore(c, mr); chips[s.id] = c; });
  function hm(ms){ return hmm(Math.round(ms / 60e3)); }
  var last = Date.now(), lastDone = 0;
  function tbar(el, done, time){
    done = Math.min(1, Math.max(0, done)); time = Math.min(1, Math.max(0, time));
    var fill = $('i', el), gap = $('s', el), mk = $('em', el), on = !!T.sess;
    fill.style.width = (done * 100).toFixed(1) + '%';
    gap.style.left = (done * 100).toFixed(1) + '%'; gap.style.width = (on ? Math.max(0, time - done) * 100 : 0).toFixed(1) + '%';
    var paused = on && !T.run, show = on && done < 1 && (paused || done - time > 0.005);
    mk.classList.toggle('on', show); mk.classList.toggle('paused', paused);
    if (show) mk.style.left = (time * 100).toFixed(1) + '%';
  }
  function tick(){
    var now = Date.now(), cur = current();
    if (T.run && cur) T.sec[cur] = (T.sec[cur] || 0) + (now - last);
    last = now;
    var st = study(now), wall = T.sess ? now - T.sess : 0, brk = Math.max(0, wall - st);
    $('#tstudy').textContent = hms(st);
    $('#tstudyof').textContent = 'of ' + hm(STUDY) + (st > STUDY ? ' (over)' : '');
    $('#twall').textContent = T.sess ? hm(wall) + '/' + hm(SESS) : hm(SESS);
    $('#twallw').title = T.sess ? 'Session ' + hms(wall) + ' of ' + hm(SESS) + ' (study + break; never pauses)' : 'Session budget ' + hm(SESS) + ' (study + 30 min break), starts at your first Start';
    $('#twall').classList.toggle('over', wall > SESS);
    $('#tbrk').textContent = hm(brk) + '/' + hm(BREAK); $('#tbrk').title = 'Break used ' + hms(brk) + ' of ' + hms(BREAK);
    $('#tbrk').classList.toggle('over', brk > BREAK);
    var cs = SECTIONS.filter(function(s){ return s.id === cur; })[0];
    $('#tcur').textContent = cs ? hm(T.sec[cur] || 0) + '/' + cs.min + 'm' : '-';
    $('#tcur').title = cs ? cs.t + ': ' + hms(T.sec[cur] || 0) + ' of ' + cs.min + ' planned minutes' : (cur ? 'Toolkit section (not timed against a plan)' : '');
    var shouldMs = st, idx = 0, acc = 0;
    for (idx = 0; idx < SECTIONS.length; idx++) { var len = SECTIONS[idx].min * 60e3; if (acc + len > shouldMs) break; acc += len; }
    var shouldTxt = idx >= SECTIONS.length ? 'finished' : SECTIONS[idx].t + ' ' + Math.round((shouldMs - acc) / (SECTIONS[idx].min * 60e3) * 100) + '%';
    var curIdx = -1; SECTIONS.forEach(function(s, i){ if (s.id === cur) curIdx = i; });
    var doneMs = 0, frac = 0;
    if (curIdx >= 0) {
      for (var j = 0; j < curIdx; j++) doneMs += SECTIONS[j].min * 60e3;
      var r = document.getElementById(cur).getBoundingClientRect(); frac = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight * 0.6)));
      doneMs += frac * SECTIONS[curIdx].min * 60e3;
    } else if (cur) { doneMs = STUDY; }
    if (cur) lastDone = doneMs; else doneMs = lastDone;
    var doneFrac = doneMs / STUDY;
    tbar($('#tbs'), doneFrac, st / STUDY);
    tbar($('#tbw'), doneFrac, wall / SESS);
    $('#tbs').title = 'White: how far through today\'s plan you are. Red / marker: where the study clock says you should be' + (T.sess ? ' (' + shouldTxt + ')' : '') + '.';
    $('#tbw').title = 'White: how far through today\'s plan you are. Red / marker: where the session clock (study + break) says you should be.';
    function paceTxt(el, diffMs){
      if (!T.sess) { el.textContent = '-'; el.className = ''; return; }
      if (Math.abs(diffMs) < 60e3) { el.textContent = 'on track'; el.className = ''; el.title = 'On track'; return; }
      el.textContent = (diffMs > 0 ? '+' : '-') + Math.round(Math.abs(diffMs) / 60e3) + 'm'; el.className = diffMs > 0 ? 'ahead' : 'over';
      el.title = (diffMs > 0 ? 'Ahead by ' : 'Behind by ') + hms(Math.abs(diffMs));
    }
    paceTxt($('#tpace'), (doneFrac - st / STUDY) * STUDY);
    paceTxt($('#tspace'), (doneFrac - (T.sess ? (now - T.sess) / SESS : 0)) * SESS);
    function clock(ms){ return new Date(ms).toLocaleTimeString([], {hour:'numeric', minute:'2-digit'}); }
    var remPlan = 0;
    SECTIONS.forEach(function(s, i){ if (store.read[s.id]) return; var len = s.min * 60e3; if (i === curIdx) len *= 1 - (frac || 0); remPlan += len; });
    var donePlan = STUDY - remPlan;
    var rate = (st > 10 * 60e3 && donePlan > 60e3) ? Math.min(3, Math.max(0.5, st / donePlan)) : 1;
    var remStudy = remPlan * rate, remBreak = Math.max(0, BREAK - brk);
    $('#teta').textContent = clock(now + remStudy);
    $('#tetaw').title = 'Study done by ' + clock(now + remStudy) + ' (' + hm(remStudy) + ' of study left' + (rate !== 1 ? ', at your own pace' : ', at the planned minutes') + '). With the ' + hm(remBreak) + ' of break left: ' + clock(now + remStudy + remBreak) + '.' + (T.sess ? '' : ' Estimate if you start now.');
    SECTIONS.forEach(function(s){
      var pct = Math.min(100, (T.sec[s.id] || 0) / (s.min * 60e3) * 100);
      var bar = document.querySelector('#' + s.id + ' .sprog'); if (bar) { bar.dataset.should = pct.toFixed(1); bar.dataset.started = ((T.sec[s.id] || 0) > 0 || s.id === cur) ? '1' : ''; }
    });
    window.__trun = T.sess ? !!T.run : null;
    document.documentElement.classList.toggle('tpaused', !!T.sess && !T.run);
    if (window.__sprog) window.__sprog();
    var g = $('#tgo'); g.innerHTML = T.run ? '&#10074;&#10074; Pause' : (T.sess ? '&#9654; Resume' : '&#9654; Start'); g.classList.toggle('run', !!T.run);
    var mi = $('#tmini'); if (mi) { mi.innerHTML = (T.run ? '&#10074;&#10074; ' : '&#9654; ') + hms(st); mi.classList.toggle('run', !!T.run); mi.title = T.run ? 'Pause the study timer' : (T.sess ? 'Resume the study timer' : 'Start the study timer'); }
    Object.keys(chips).forEach(function(id){ var spent = T.sec[id] || 0, c = chips[id]; c.textContent = hms(spent) + ' / ' + Math.round(plan[id] / 60e3) + ' min'; c.classList.toggle('live', !!T.run && id === cur); c.classList.toggle('over', spent > plan[id]); });
  }
  document.body.appendChild(h('div', {id:'pauseframe'}));
  var pill = h('div', {id:'pausepill', role:'status'}, '<span class="pi" aria-hidden="true"></span>Timer paused <small>keep reading, nothing is being timed</small><button type="button">&#9654; Resume</button>');
  document.body.appendChild(pill);
  $('button', pill).onclick = function(){ $('#tgo').click(); };
  $('#tgo').onclick = function(){ var now = Date.now(); if (!T.sess) T.sess = now; if (T.run) { T.acc += now - T.run; T.run = 0; } else { T.run = now; } last = now; save(); tick(); };
  $('#trst').onclick = function(){ if (!confirm('Reset today\'s study, session and per-section timers?')) return; T = store.tm[PAGE.key] = {sess:0, acc:0, run:0, sec:{}}; save(); tick(); };
  setInterval(tick, 1000); setInterval(save, 10000);
  window.addEventListener('beforeunload', save);
  tick();
})();
/* ---------- per-section scroll progress under the pinned heading ---------- */
(function(){
  var items = $$('section.sec').map(function(sec){
    var hd = $('.sec-h', sec); if (!hd) return null;
    var bar = h('div', {cls:'sprog', title:'White = how far you have scrolled in this section. Red = where you should be, given the time spent here versus its planned minutes.'}, '<i></i><s></s><em title="On-pace point: you are ahead of it"></em>');
    hd.appendChild(bar);
    return {sec:sec, fill:$('i', bar), due:$('s', bar), dot:$('em', bar), bar:bar};
  }).filter(Boolean);
  var pending = false;
  function update(){
    pending = false; var vh = window.innerHeight;
    items.forEach(function(it){
      var r = it.sec.getBoundingClientRect();
      it.sec.classList.toggle('stuck', r.top < -1 && r.bottom > 120);
      var p; if (r.bottom < 0) p = 1; else if (r.top > vh) p = 0; else p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh * 0.6)));
      var should = parseFloat(it.bar.dataset.should || '0') / 100;
      it.fill.style.width = (p * 100).toFixed(1) + '%';
      var gap = it.bar.dataset.started ? Math.max(0, should - p) : 0;
      it.due.style.left = (p * 100).toFixed(1) + '%'; it.due.style.width = (gap * 100).toFixed(1) + '%';
      var started = !!it.bar.dataset.started, paused = started && window.__trun === false;
      var show = started && p < 1 && (paused || p - should > 0.005);
      it.dot.classList.toggle('on', show); it.dot.classList.toggle('paused', paused);
      it.dot.title = paused ? 'Timer paused. On-pace point for this section' : 'On-pace point: you are ahead of it';
      if (show) it.dot.style.left = (should * 100).toFixed(1) + '%';
    });
  }
  function req(){ if (!pending) { pending = true; requestAnimationFrame(update); } }
  window.__sprog = update;
  window.addEventListener('scroll', req, {passive:true}); window.addEventListener('resize', req);
  document.addEventListener('click', function(){ setTimeout(req, 50); });
  update();
})();
/* ---------- auto mark-as-read: 5 s into the next section marks the one before it ---------- */
(function(){
  if (PAGE.kind !== 'day') return;
  var order = SECTIONS.map(function(s){ return s.id; }), cur = null, since = 0;
  function onScreen(){ var y = window.innerHeight * 0.35, best = null; order.forEach(function(id){ var el = document.getElementById(id); if (!el) return; var r = el.getBoundingClientRect(); if (r.top <= y && r.bottom > y) best = id; }); return best; }
  function markRead(id){ if (store.read[id]) return; store.read[id] = true; save(); var b = document.querySelector('#' + id + ' .markread'); if (b) b.innerHTML = 'Read &#10003;'; buildNav(); }
  setInterval(function(){ var now = Date.now(), id = onScreen(); if (id !== cur) { cur = id; since = now; return; } if (!cur || now - since < 5000) return; var i = order.indexOf(cur); if (i > 0) markRead(order[i - 1]); }, 1000);
})();
