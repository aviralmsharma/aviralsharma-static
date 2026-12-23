/* ===================== ENGINE ===================== */
/* One localStorage branch per page (sapc03-guide-v1:day1 ...); theme, font sizes and the
   optional switch are shared through sapc03-guide-v1:prefs so every page looks the same.
   Edge/Chrome share localStorage across all file:// pages, so the hub can read every day. */
var LS_ROOT = 'sapc03-guide-v2', LS_KEY = LS_ROOT + ':' + PAGE.id, PREF_KEY = 'sapc03-guide-v1:prefs'; /* v2: progress per chapter, look shared with v1 */
var store = (function(){ try { return JSON.parse(localStorage.getItem(LS_KEY)) || {}; } catch(e){ return {}; } })();
var prefs = (function(){ try { return JSON.parse(localStorage.getItem(PREF_KEY)) || {}; } catch(e){ return {}; } })();
['theme', 'fs', 'sfs', 'hideOpt', 'skin', 'sideClosed'].forEach(function(k){ if (prefs[k] !== undefined) store[k] = prefs[k]; });
store.q = store.q || {}; store.read = store.read || {}; store.fs = store.fs || 16;
store.theme = store.theme || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
function save(){
  try {
    store.updated = Date.now();
    localStorage.setItem(LS_KEY, JSON.stringify(store));
    localStorage.setItem(PREF_KEY, JSON.stringify({theme:store.theme, fs:store.fs, sfs:store.sfs, hideOpt:store.hideOpt, skin:store.skin, sideClosed:store.sideClosed}));
  } catch(e){}
}
function $(s, r){ return (r||document).querySelector(s); }
function $$(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); }
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function h(tag, attrs, html){ var e = document.createElement(tag); if (attrs) for (var k in attrs) { if (k === 'cls') e.className = attrs[k]; else e.setAttribute(k, attrs[k]); } if (html != null) e.innerHTML = html; return e; }
function fmt(n){ return Math.round(n).toLocaleString('en-US'); }
function lvLabel(lv){ return lv === 'lt' ? 'GO' : lv === 'ex' ? 'EXAM' : 'L' + lv.slice(1); }
function rng(seed){ return function(){ seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function shuffle(a, r){ r = r || Math.random; a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

/* ---------- font size ---------- */
store.sfs = store.sfs || 13;
function applyFs(){ document.documentElement.style.setProperty('--fs', store.fs + 'px'); document.documentElement.style.setProperty('--sfs', store.sfs + 'px'); if ($('#fsv')) $('#fsv').textContent = store.fs + 'px'; if ($('#sfv')) $('#sfv').textContent = store.sfs + 'px'; }
applyFs();
$('#fsm').onclick = function(){ store.fs = Math.max(13, store.fs - 1); applyFs(); save(); };
$('#fsp').onclick = function(){ store.fs = Math.min(22, store.fs + 1); applyFs(); save(); };
$('#sfm').onclick = function(){ store.sfs = Math.max(10, store.sfs - 1); applyFs(); save(); };
$('#sfp').onclick = function(){ store.sfs = Math.min(18, store.sfs + 1); applyFs(); save(); };
$('#rst').onclick = function(){ if (confirm('Clear the saved quiz scores, reading progress and timers for ' + PAGE.title + '? Other episodes are not touched.')) { store = {q:{}, read:{}, fs:store.fs, sfs:store.sfs, theme:store.theme, hideOpt:store.hideOpt}; save(); location.reload(); } };
function applyTheme(){ document.documentElement.setAttribute('data-theme', store.theme); $('#thm').innerHTML = store.theme === 'dark' ? '&#9728; Light' : '&#9790; Dark'; $$('.anim').forEach(function(a){ if (a._rerender) a._rerender(); }); }
applyTheme();
$('#thm').onclick = function(){ store.theme = store.theme === 'dark' ? 'light' : 'dark'; save(); applyTheme(); };
/* skin: AWS 2026 look (default) or the classic look; shared across pages through prefs */
function applySkin(){ var s = store.skin === 'classic' ? 'classic' : 'aws'; document.documentElement.setAttribute('data-skin', s); var b = $('#skn'); if (b) b.textContent = s === 'aws' ? 'AWS 2026 (switch to classic)' : 'Classic (switch to AWS 2026)'; }
applySkin();
['#skn'].forEach(function(id){ if ($(id)) $(id).onclick = function(){ store.skin = store.skin === 'classic' ? 'aws' : 'classic'; save(); applySkin(); }; });

/* ---------- nav ---------- */
function buildNav(){
  var nav = $('#nav'); nav.innerHTML = '';
  var groups = [];
  /* group the day's sections under their part headings (SECTIONS[].g) */
  SECTIONS.forEach(function(s){ var g = s.g || 'Sections'; if (!groups.length || groups[groups.length - 1][0] !== g) groups.push([g, []]); groups[groups.length - 1][1].push(s); });
  groups.push(['Toolkit', TOOLS]);
  groups.forEach(function(g){
    nav.appendChild(h('div', {cls:'grp'}, esc(g[0])));
    g[1].forEach(function(s){
      var a = h('a', {href:'#' + s.id, 'data-id':s.id});
      var lv = s.lv ? '<span class="lv ' + s.lv + '">' + lvLabel(s.lv) + '</span>' : '<span class="rd"></span>';
      var sc = '';
      if (QUIZ[s.id]) { var r = store.q[s.id]; sc = r ? '<span class="sc ' + (r.c / r.t >= 0.8 ? 'ready' : 'weak') + '">' + r.c + '/' + r.t + '</span>' : '<span class="sc">quiz</span>'; }
      if (s.id === 'exam' && store.q.exam) { var e = store.q.exam; sc = '<span class="sc ' + (e.c / e.t >= 0.85 ? 'ready' : 'weak') + '">' + e.c + '/' + e.t + '</span>'; }
      var rd = SECTIONS.indexOf(s) >= 0 ? '<span class="rd' + (store.read[s.id] ? ' y' : '') + '" title="Marked as read"></span>' : '';
      var hc = window.__hits ? (window.__hits[s.id] || 0) : 0;
      a.title = s.t; if (hc) a.classList.add('hashit');
      a.innerHTML = lv + '<span class="t">' + esc(s.t) + '</span>' + (hc ? '<span class="hitc" title="' + hc + ' search matches in this section">' + hc + '</span>' : '') + sc + rd;
      nav.appendChild(a);
    });
  });
  nav.classList.toggle('searching', !!window.__hits);
  var ready = SECTIONS.filter(function(s){ var r = store.q[s.id]; return r && r.c / r.t >= 0.8; }).length;
  var total = SECTIONS.filter(function(s){ return QUIZ[s.id]; }).length;
  $('#prog i').style.width = (100 * ready / total) + '%';
  $('#progtxt').textContent = ready + ' of ' + total + ' sections ready' + (store.q.exam ? ' - exam ' + Math.round(100 * store.q.exam.c / store.q.exam.t) + '%' : '');
}
buildNav();
var spy = new IntersectionObserver(function(ents){
  ents.forEach(function(en){ if (en.isIntersecting) { $$('#nav a').forEach(function(a){ a.classList.toggle('on', a.getAttribute('data-id') === en.target.id); }); } });
}, {rootMargin:'-30% 0px -65% 0px'});
$$('section.sec').forEach(function(s){ spy.observe(s); });

/* mark as read buttons */
SECTIONS.forEach(function(s){
  var sec = document.getElementById(s.id); if (!sec) return;
  var b = h('button', {cls:'btn sm markread'}, store.read[s.id] ? 'Finished &#10003;' : 'Mark finished');
  b.onclick = function(){ store.read[s.id] = !store.read[s.id]; b.innerHTML = store.read[s.id] ? 'Finished &#10003;' : 'Mark finished'; save(); buildNav(); if (store.read[s.id]) { var nx = sec.nextElementSibling; while (nx && !(nx.matches && nx.matches('section.sec'))) nx = nx.nextElementSibling; if (nx) nx.scrollIntoView({behavior:'smooth', block:'start'}); } };
  $('.sec-h', sec).appendChild(b);
});

/* ---------- plan table + concept map ---------- */
(function(){
  var t = $('#plan'); if (!t) return;
  function hmm(m){ return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); }
  var html = '<tr><th>#</th><th>Level</th><th>Section</th><th>Exam skills</th><th class="nw">Minutes</th><th class="nw">Clock</th></tr>', cum = 0, lastG = null;
  SECTIONS.forEach(function(s, i){
    if (s.g && s.g !== lastG) { lastG = s.g; html += '<tr><td colspan="6" style="background:var(--soft);font-weight:700">' + esc(s.g) + '</td></tr>'; }
    cum += s.min;
    html += '<tr><td>' + i + '</td><td><span class="lv ' + s.lv + '">' + lvLabel(s.lv) + '</span></td><td><a href="#' + s.id + '">' + esc(s.t) + '</a></td><td class="small">' + esc((s.k || []).join(' ')) + '</td><td>' + s.min + '</td><td>' + hmm(cum) + '</td></tr>';
  });
  t.innerHTML = html + '<tr><td colspan="6" class="small">[Optional] blocks and videos are not in these minutes. Hide them with the sidebar switch on topics you already know.</td></tr>';
  var studyMin = cum, ph = $('#planh'), br = PAGE.breakMin != null ? PAGE.breakMin : 30;
  if (ph) ph.textContent = 'Study plan: ' + hmm(studyMin) + ' of sections + ' + hmm(br) + ' of breaks = ' + hmm(studyMin + br);
})();
(function(){
  var el = $('#cmap'); if (!el) return;
  var W = 920, H = 510, bw = 190, bh = 48, col = {l100:'#159a5a', l200:'#2d6be0', l300:'#8a3ffc', l400:'#e2680a'};
  var pos = {}; CMAP.forEach(function(n){ pos[n.id] = n; });
  var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="max-width:' + W + 'px"><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#9aa4bf"/></marker></defs>';
  CEDGES.forEach(function(e){
    var a = pos[e[0]], b = pos[e[1]];
    var x1 = a.x + bw / 2, y1 = a.y + bh / 2, x2 = b.x + bw / 2, y2 = b.y + bh / 2;
    var dx = x2 - x1, dy = y2 - y1;
    var sx = Math.abs(dx) * bh > Math.abs(dy) * bw ? (bw / 2) / Math.abs(dx || 1) : (bh / 2) / Math.abs(dy || 1);
    var ax = x1 + dx * sx, ay = y1 + dy * sx, bx = x2 - dx * sx, by = y2 - dy * sx;
    s += '<line x1="' + ax + '" y1="' + ay + '" x2="' + bx + '" y2="' + by + '" style="stroke:var(--grey)" stroke-width="1.6" marker-end="url(#ar)"/>';
  });
  CMAP.forEach(function(n){
    s += '<g class="nd" data-go="' + n.id + '"><rect x="' + n.x + '" y="' + n.y + '" width="' + bw + '" height="' + bh + '" rx="10" style="fill:var(--card)" stroke="' + col[n.lv] + '" stroke-width="2"/>' +
      '<rect x="' + n.x + '" y="' + n.y + '" width="8" height="' + bh + '" rx="4" fill="' + col[n.lv] + '"/>' +
      '<text x="' + (n.x + 18) + '" y="' + (n.y + 20) + '" font-size="10" font-weight="700" fill="' + col[n.lv] + '">' + n.lv.toUpperCase() + '</text>' +
      '<text x="' + (n.x + 18) + '" y="' + (n.y + 37) + '" font-size="13" font-weight="600" style="fill:var(--ink)">' + esc(n.t) + '</text></g>';
  });
  el.innerHTML = s + '</svg>';
  $$('.nd', el).forEach(function(g){ g.onclick = function(){ location.hash = g.getAttribute('data-go'); }; });
})();

/* ---------- teach back ---------- */
$$('.teach').forEach(function(t){
  var b = $('button', t), m = $('.model', t);
  b.onclick = function(){ m.hidden = !m.hidden; b.textContent = m.hidden ? 'Show model answer' : 'Hide model answer'; };
});

/* ---------- videos ---------- */
$$('.yt').forEach(function(v){
  var id = v.getAttribute('data-id');
  var inline = /^https?:$/.test(location.protocol);
  v.innerHTML = '<div class="th"><img loading="lazy" alt="" src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg"></div>' +
    '<div class="vt"><small>Optional video &middot; about ' + esc(v.getAttribute('data-min') || '10') + ' min &middot; ' + esc(v.getAttribute('data-src') || 'AWS') + '</small><b>' + esc(v.getAttribute('data-title')) + '</b><span class="small">' + esc(v.getAttribute('data-why')) + '</span><br><small>' + (inline ? 'Click to play here' : 'Click to open on YouTube (inline playback needs the page served over http)') + '</small></div>';
  v.onclick = function(){
    if (inline) {
      var f = h('div', {cls:'ytframe'}, '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0" title="' + esc(v.getAttribute('data-title')) + '" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>');
      v.replaceWith(f);
    } else { window.open('https://www.youtube.com/watch?v=' + id, '_blank', 'noopener'); }
  };
});

/* ---------- quiz ---------- */
/* after an answer: write why each option is right or wrong inside its own button, and a short verdict line */
/* single answer: q.a is an option index. Multiple response: q.a is an array of indexes;
   the card asks to "Choose N", waits for N picks and scores all-or-nothing (as the real exam). */
function isMulti(q){ return Array.isArray(q.a); }
function rightSet(q){ return isMulti(q) ? q.a : [q.a]; }
function pickSet(p){ return p === null || p === undefined ? [] : (Array.isArray(p) ? p : [p]); }
function isRight(q, p){ return rightSet(q).slice().sort().join(',') === pickSet(p).slice().sort().join(','); }
function isAnswered(q, p){ return isMulti(q) ? pickSet(p).length === q.a.length : p !== null && p !== undefined; }
var NUMW = ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'];
function qHead(q, n){
  var tags = (q.k || []).map(function(k){ return '<span class="qk" title="Exam skill ' + esc(k) + '">' + esc(k) + '</span>'; }).join('');
  return '<div class="qq"><span class="qn">Q' + n + '.</span>' + esc(q.q) + (isMulti(q) ? ' <span class="qmulti">Choose ' + NUMW[q.a.length] + '</span>' : '') + '</div>' + (tags ? '<div class="qtags">' + tags + '</div>' : '');
}
function revealWhy(card, it, picked, verdictWrong){
  var q = it.q, hasW = q.w && q.w.length === q.o.length, rs = rightSet(q), ps = pickSet(picked), multi = isMulti(q);
  $$('.opt', card).forEach(function(x, xi){
    var kk = it.order[xi], isR = rs.indexOf(kk) >= 0, isP = ps.indexOf(kk) >= 0; x.disabled = true;
    if (isR) x.classList.add('ok'); else if (isP) x.classList.add('bad');
    var txt = hasW ? q.w[kk] : (isR ? q.e : '');
    var tag = isP && !isR ? '<b>Your answer. </b>' : (multi && isR && !isP ? '<b>You did not pick this one. </b>' : '');
    if (txt) x.appendChild(h('span', {cls:'owhy'}, '<i class="' + (isR ? 'y' : 'n') + '">' + (isR ? '&#10003;' : '&#10007;') + '</i>' + tag + esc(txt)));
  });
  if (window.annotateAbbr) setTimeout(function(){ annotateAbbr(card); }, 0);
  var right = isRight(q, picked);
  card.appendChild(h('div', {cls:'qexp'}, (right ? '<b style="color:var(--ok)">Correct.</b> ' : '<b style="color:var(--bad)">' + verdictWrong + '</b> ') + (hasW ? 'The reason for each option is shown under it.' + (q.e ? ' ' + esc(q.e) : '') : esc(q.e))));
}
/* click handling for one option; returns true when the question is complete */
function pickOpt(it, k, btn, card){
  if (!isMulti(it.q)) { it.ans = k; return true; }
  var a = pickSet(it.ans).slice(), i = a.indexOf(k);
  if (i >= 0) { a.splice(i, 1); btn.classList.remove('sel'); }
  else { a.push(k); btn.classList.add('sel'); }
  it.ans = a;
  var cnt = $('.qcount', card); if (cnt) cnt.textContent = a.length + ' of ' + it.q.a.length + ' picked';
  return a.length === it.q.a.length;
}
function renderQuiz(box, id, list, opts){
  opts = opts || {};
  var r = rng(id.length * 9973 + (opts.retry ? 7 : 1) + Date.now() % 1000);
  var items = list.map(function(q, i){ var order = shuffle(q.o.map(function(_, k){ return k; }), r); return {q:q, i:i, order:order, ans:null, done:false}; });
  box.innerHTML = '<h3>' + (opts.retry ? 'Retry round' : 'Mini quiz') + ' <span class="badge" style="background:var(--chipbg);color:var(--muted)">' + list.length + ' questions</span></h3><div class="qsub">Click an answer to see if you are right and why. "Choose TWO" questions reveal after your second pick. 80% or better = ready.</div>';
  items.forEach(function(it, n){
    var c = h('div', {cls:'qcard'});
    c.innerHTML = qHead(it.q, n + 1) + (isMulti(it.q) ? '<div class="qcount small">0 of ' + it.q.a.length + ' picked</div>' : '');
    it.order.forEach(function(k){
      var b = h('button', {cls:'opt'}, esc(it.q.o[k]));
      b.onclick = function(){
        if (it.done) return;
        if (!pickOpt(it, k, b, c)) return;
        it.done = true; var cnt = $('.qcount', c); if (cnt) cnt.remove();
        revealWhy(c, it, it.ans, 'Not quite.');
        update();
      };
      c.appendChild(b);
    });
    box.appendChild(c);
  });
  var bar = h('div', {cls:'qbar'}); box.appendChild(bar);
  function update(){
    var done = items.filter(function(x){ return x.done; }), ok = done.filter(function(x){ return isRight(x.q, x.ans); });
    if (done.length < items.length) { bar.innerHTML = '<span class="small">' + done.length + ' of ' + items.length + ' answered, ' + ok.length + ' correct</span>'; return; }
    var pct = ok.length / items.length, ready = pct >= 0.8;
    bar.innerHTML = '<span class="qres ' + (ready ? 'ready' : 'notyet') + '">' + ok.length + ' / ' + items.length + ' (' + Math.round(pct * 100) + '%)</span> <span class="badge ' + (ready ? 'ready' : 'notyet') + '">' + (ready ? 'Ready' : 'Not yet: re-read and retry') + '</span>';
    if (!opts.retry) {
      var prev = store.q[id]; if (!prev || ok.length / items.length >= prev.c / prev.t) { store.q[id] = {c:ok.length, t:items.length}; save(); buildNav(); }
    }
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
  /* controls sit in the header, top right, next to the step counter */
  root.innerHTML = '<div class="anim-h"><b>' + cfg.title + '</b><span class="ctr"></span>' +
    '<div class="ctl"><button class="btn" data-a="reset" title="Back to the start">&#8634; Reset</button><button class="btn" data-a="back" title="One step back">&#8592; Back</button><button class="btn pri" data-a="step" title="Next step. Yellow boxes: predict first, then reveal">Step &#8594;</button><button class="btn" data-a="play" title="Play all steps (stops at each prediction)">&#9654; Play</button></div></div>' +
    '<div class="stage"></div><div class="pred" hidden></div><div class="cap"></div>';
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
    var a = e.target.closest('[data-a]'); if (!a) return;
    var act = a.getAttribute('data-a');
    if (act === 'step') next();
    else if (act === 'back') { stop(); pending = false; pred.hidden = true; if (i > 0) i--; show(); }
    else if (act === 'reset') { stop(); pending = false; pred.hidden = true; i = 0; delete stage.dataset.built; stage.innerHTML = ''; show(); }
    else if (act === 'play') { if (timer) { stop(); return; } if (i >= N) { i = 0; } playB.innerHTML = '&#10074;&#10074; Pause'; next(); if (!pending) timer = setInterval(function(){ next(); if (pending) stop(); }, cfg.speed || 2600); }
  });
  root._rerender = show;
  show();
  return root;
}

/* ---------- flashcards ---------- */
(function(){
  var w = $('#fcwrap'); if (!w) return;
  var deck = FLASH.map(function(c, i){ return i; }), pos = 0, again = {}, onlyAgain = false;
  w.innerHTML = '<div class="fc" id="fc"><div class="inner"><div class="face front" id="fcf"></div><div class="face back" id="fcb"></div></div></div>' +
    '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn" id="fcp">&#8592; Prev</button><button class="btn" id="fca">Again</button><button class="btn pri" id="fcg">Got it &#8594;</button><button class="btn" id="fcs">Shuffle</button><button class="btn" id="fco">Review again only</button></div><p class="small" style="text-align:center" id="fct"></p>';
  var fc = $('#fc');
  function list(){ return onlyAgain ? deck.filter(function(i){ return again[i]; }) : deck; }
  function draw(){
    var L = list(); if (!L.length) { onlyAgain = false; L = list(); }
    pos = (pos + L.length) % L.length; var c = FLASH[L[pos]];
    fc.classList.remove('flip'); $('#fcf').textContent = c.f; $('#fcb').textContent = c.b;
    $('#fct').textContent = 'Card ' + (pos + 1) + ' of ' + L.length + (onlyAgain ? ' (review pile)' : '') + ' - ' + Object.keys(again).filter(function(k){ return again[k]; }).length + ' marked again';
  }
  fc.onclick = function(){ fc.classList.toggle('flip'); };
  $('#fcp').onclick = function(){ pos--; draw(); };
  $('#fcg').onclick = function(){ again[list()[pos]] = false; pos++; draw(); };
  $('#fca').onclick = function(){ again[list()[pos]] = true; pos++; draw(); };
  $('#fcs').onclick = function(){ deck = shuffle(deck); pos = 0; draw(); };
  $('#fco').onclick = function(){ onlyAgain = !onlyAgain; pos = 0; this.textContent = onlyAgain ? 'Show all cards' : 'Review again only'; draw(); };
  document.addEventListener('keydown', function(e){
    if (e.code !== 'Space' || /INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement.tagName)) return;
    var r = document.getElementById('flash').getBoundingClientRect(); if (r.top > window.innerHeight * 0.6 || r.bottom < 0) return;
    e.preventDefault(); fc.classList.toggle('flip');
  });
  draw();
})();

/* ---------- day exam ----------
   EXAM = [{s, k, q, o, a, e, w}]: full-length scenario questions for the whole day.
   Timer = PAGE.examMin (default 2.4 min per question, like the real exam). Multiple response supported. */
(function(){
  var w = $('#examwrap'); if (!w || !EXAM.length) return;
  /* draw a fresh set of examCount questions from the day's pool on every attempt */
  var timer = null, N = Math.min(EXAM.length, PAGE.examCount || 12), MIN = PAGE.examMin || Math.round(N * 2.4);
  function intro(){
    var last = store.q.exam ? '<p class="small">Best so far: ' + store.q.exam.c + '/' + store.q.exam.t + '</p>' : '';
    w.innerHTML = last + '<p>' + N + ' exam-style questions drawn from a pool of ' + EXAM.length + ' on today\'s material (a retake draws a new set), ' + MIN + ' minutes (the real exam gives you 2.4 minutes per question). Answers and the reasons for every option appear after you submit.</p><button class="btn pri" id="exgo">Start the day exam (' + MIN + ' min timer)</button>';
    $('#exgo').onclick = start;
  }
  function start(){
    var items = shuffle(EXAM).slice(0, N).map(function(q){ return {q:q, order:shuffle(q.o.map(function(_, k){ return k; })), ans:null}; });
    var left = MIN * 60;
    w.innerHTML = '<div class="sticky-tools"><span class="exam-timer" id="ext">' + MIN + ':00</span><span class="small" id="exa">0 / ' + N + ' answered</span><span style="flex:1"></span><button class="btn pri" id="exsub">Submit</button></div><div id="exq"></div>';
    var qb = $('#exq');
    function count(){ $('#exa').textContent = items.filter(function(x){ return isAnswered(x.q, x.ans); }).length + ' / ' + N + ' answered'; }
    items.forEach(function(it, n){
      var c = h('div', {cls:'qcard'}); c.innerHTML = qHead(it.q, n + 1);
      it.order.forEach(function(k){
        var b = h('button', {cls:'opt'}, esc(it.q.o[k]));
        b.onclick = function(){
          if (c.dataset.locked) return;
          if (isMulti(it.q)) {
            var a = pickSet(it.ans).slice(), i = a.indexOf(k);
            if (i >= 0) a.splice(i, 1); else { a.push(k); if (a.length > it.q.a.length) a.shift(); }
            it.ans = a;
            $$('.opt', c).forEach(function(x, xi){ x.classList.toggle('sel', a.indexOf(it.order[xi]) >= 0); });
          } else {
            it.ans = k; $$('.opt', c).forEach(function(x){ x.classList.remove('sel'); }); b.classList.add('sel');
          }
          count();
        };
        c.appendChild(b);
      });
      it.card = c; qb.appendChild(c);
    });
    $('#exsub').onclick = function(){ var un = items.filter(function(x){ return !isAnswered(x.q, x.ans); }).length; if (un && !confirm(un + ' unanswered. Submit anyway?')) return; finish(items); };
    timer = setInterval(function(){
      left--; var t = $('#ext'); if (!t) { clearInterval(timer); return; }
      t.textContent = Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2); t.classList.toggle('low', left < 180);
      if (left <= 0) finish(items);
    }, 1000);
  }
  function finish(items){
    clearInterval(timer);
    var ok = 0, per = {}, perK = {};
    items.forEach(function(it){
      it.card.dataset.locked = '1';
      var right = isRight(it.q, it.ans); if (right) ok++;
      per[it.q.s] = per[it.q.s] || {c:0, t:0}; per[it.q.s].t++; if (right) per[it.q.s].c++;
      (it.q.k || []).forEach(function(k){ perK[k] = perK[k] || {c:0, t:0}; perK[k].t++; if (right) perK[k].c++; });
      revealWhy(it.card, it, it.ans, isAnswered(it.q, it.ans) ? 'Wrong.' : 'Unanswered.');
    });
    var pct = ok / items.length;
    if (!store.q.exam || ok > store.q.exam.c) { store.q.exam = {c:ok, t:items.length}; save(); buildNav(); }
    var weak = Object.keys(per).filter(function(k){ return per[k].c < per[k].t; }).map(function(k){ var s = SECTIONS.filter(function(x){ return x.id === k; })[0]; return '<a href="#' + k + '">' + esc(s ? s.t : k) + '</a> (' + per[k].c + '/' + per[k].t + ')'; });
    var weakK = Object.keys(perK).filter(function(k){ return perK[k].c < perK[k].t; }).sort();
    var top = $('.sticky-tools', w);
    top.innerHTML = '<span class="qres ' + (pct >= 0.8 ? 'ready' : 'notyet') + '">Score ' + ok + ' / ' + items.length + ' (' + Math.round(pct * 100) + '%)</span><span class="badge ' + (pct >= 0.8 ? 'ready' : 'notyet') + '">' + (pct >= 0.8 ? 'Day mastered' : 'Review the weak sections') + '</span><span style="flex:1"></span><button class="btn sm" id="exre">Retake (new order)</button>';
    top.insertAdjacentHTML('afterend', '<div class="callout ' + (weak.length ? 'mis' : 'tip') + '"><b class="h">' + (weak.length ? 'Revisit:' : 'No weak sections.') + '</b>' + weak.join(' &middot; ') + (weakK.length ? '<div class="small" style="margin-top:6px">Exam skills to review: ' + weakK.map(esc).join(', ') + '</div>' : '') + '</div>');
    $('#exre').onclick = function(){ start(); };
    w.scrollIntoView({behavior:'smooth'});
  }
  intro();
})();

/* ---------- Q&A bank ---------- */
(function(){
  var w = $('#qbank'); if (!w) return;
  w.innerHTML = '<div style="margin-bottom:8px"><button class="btn sm" id="qbo">Open all</button> <button class="btn sm" id="qbc">Close all</button></div>' +
    QBANK.map(function(p){ return '<details open><summary>' + esc(p[0]) + '</summary><div class="in"><p>' + esc(p[1]) + '</p></div></details>'; }).join('');
  $('#qbo').onclick = function(){ $$('details', w).forEach(function(d){ d.open = true; }); };
  $('#qbc').onclick = function(){ $$('details', w).forEach(function(d){ d.open = false; }); };
})();

/* ---------- decision tree ---------- */
(function(){
  var w = $('#dtree'); if (!w) return;
  var path = [];
  function draw(id){
    var n = TREE[id];
    var crumbs = path.map(function(p){ return '<span>' + esc(TREE[p.id].q.replace(/\?$/, '')) + ': <b>' + (p.y ? 'yes' : 'no') + '</b></span>'; }).join('');
    var html = '<div class="dt">' + (crumbs ? '<div class="crumbs">' + crumbs + '</div>' : '');
    if (n.fix) html += '<div class="fix"><b>Likely cause and fix:</b> ' + esc(n.fix) + '</div>';
    else html += '<div class="q">' + esc(n.q) + '</div>' + (n.h ? '<p class="small">' + esc(n.h) + '</p>' : '') + (n.sql ? '<pre><code>' + esc(n.sql) + '</code></pre>' : '') +
      '<div style="display:flex;gap:8px"><button class="btn pri" data-y="1">Yes</button><button class="btn" data-y="0">No</button></div>';
    html += '<div style="margin-top:10px;display:flex;gap:8px">' + (path.length ? '<button class="btn sm" data-back="1">&#8592; Back</button>' : '') + '<button class="btn sm" data-restart="1">Restart</button></div></div>';
    w.innerHTML = html;
    $$('[data-y]', w).forEach(function(b){ b.onclick = function(){ var y = b.getAttribute('data-y') === '1'; path.push({id:id, y:y}); draw(y ? n.y : n.n); }; });
    var bk = $('[data-back]', w); if (bk) bk.onclick = function(){ var p = path.pop(); draw(p.id); };
    $('[data-restart]', w).onclick = function(){ path = []; draw('start'); };
  }
  draw('start');
})();

/* ---------- [Optional] blocks ----------
   Core = what you need to understand the topic and answer exam questions.
   Optional = deep dives (any element with data-opt="Title"), videos, teach-back, sources. */
(function(){
  var WHOLE = ['sources'];
  function words(el){ return (el.textContent || '').trim().split(/\s+/).length; }
  function wrap(nodes, title, fixed){
    if (!nodes.length) return;
    var w = 0, an = 0; nodes.forEach(function(n){ w += words(n); an += n.matches('.anim') ? 1 : n.querySelectorAll('.anim').length; });
    var min = fixed || Math.max(1, Math.round(w / 150 + an * 2));
    var box = h('div', {cls:'opt-blk'});
    var bar = h('div', {cls:'opt-bar', title:'Click to show or hide this optional block'}, '<span class="chip opt">[Optional]</span><span class="ot">' + esc(title) + '</span><span>&middot; about ' + min + ' min &middot; skip if short on time</span><span class="tog" style="margin-left:auto"></span>');
    nodes[0].parentNode.insertBefore(box, nodes[0]); box.appendChild(bar);
    nodes.forEach(function(n){ box.appendChild(n); });
    bar.onclick = function(){ box.classList.toggle('collapsed'); sync(box); };
    box._min = min;
  }
  $$('[data-opt]').forEach(function(el){ if (!el.closest('.opt-blk')) wrap([el], el.getAttribute('data-opt'), +el.getAttribute('data-min') || 0); });
  $$('.yt').forEach(function(el){ if (!el.closest('.opt-blk')) wrap([el], 'Video: ' + (el.getAttribute('data-title') || ''), +el.getAttribute('data-min') || 10); });
  $$('.teach').forEach(function(el){ if (!el.closest('.opt-blk')) wrap([el], 'Teach it back', 2); });
  WHOLE.forEach(function(id){
    var sec = document.getElementById(id); if (!sec) return;
    var kids = Array.prototype.slice.call(sec.children).filter(function(c){ return !c.classList.contains('sec-h'); });
    wrap(kids, 'Whole section');
  });
  function sync(box){ var t = $('.tog', box); if (t) t.textContent = box.classList.contains('collapsed') ? 'show' : 'hide'; }
  var blocks = $$('.opt-blk'), total = blocks.reduce(function(s, b){ return s + b._min; }, 0);
  function apply(){
    blocks.forEach(function(b){ b.classList.toggle('collapsed', !!store.hideOpt); sync(b); });
    var btn = $('#optbtn'); btn.textContent = store.hideOpt ? 'Show optional' : 'Hide optional'; btn.classList.toggle('on', !!store.hideOpt);
    $('#opttxt').textContent = blocks.length + ' blocks, about ' + total + ' min' + (store.hideOpt ? ' skipped' : '');
  }
  $('#optbtn').onclick = function(){ store.hideOpt = !store.hideOpt; save(); apply(); };
  apply();
})();

/* keep every collapsible section expanded on load */
$$('details').forEach(function(d){ d.open = true; });

/* ---------- study timer ----------
   session: starts on first Start, never pauses (budget = sum of section minutes + 0:30 break).
   study: pausable. Per-section time accrues to the section on screen while study runs. */
(function(){
  var T = store.tm = store.tm || {sess:0, acc:0, run:0, sec:{}};
  /* study target = sum of the planned section minutes; session = study + a fixed 30-min break */
  var BREAK = (PAGE.breakMin != null ? PAGE.breakMin : 30) * 60e3, STUDY = SECTIONS.reduce(function(a, s){ return a + s.min; }, 0) * 60e3, SESS = STUDY + BREAK;
  var plan = {}; SECTIONS.forEach(function(s){ plan[s.id] = s.min * 60e3; });
  function hms(ms){ ms = Math.max(0, Math.floor(ms / 1000)); var h = Math.floor(ms / 3600), m = Math.floor(ms % 3600 / 60), s = ms % 60; return (h ? h + ':' + ('0' + m).slice(-2) : m) + ':' + ('0' + s).slice(-2); }
  function study(now){ return T.acc + (T.run ? now - T.run : 0); }
  function current(){
    var best = null, y = window.innerHeight * 0.35;
    $$('section.sec').forEach(function(s){ var r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) best = s.id; });
    return best;
  }
  /* chips in each learning section header */
  var chips = {};
  SECTIONS.forEach(function(s){
    var sec = document.getElementById(s.id); if (!sec) return;
    var c = h('span', {cls:'stime', title:'Time spent here (counts only while the study timer runs) / planned'});
    var mr = $('.markread', sec); $('.sec-h', sec).insertBefore(c, mr); chips[s.id] = c;
    var mt = $('.sec-h .meta', sec); if (mt) mt.remove(); /* the chip already shows the planned minutes */
  });
  function hm(ms){ var m = Math.round(ms / 60e3); return Math.floor(m / 60) + ':' + ('0' + m % 60).slice(-2); }
  var last = Date.now(), lastDone = 0;
  /* one timer bar: green fill = plan done, red = behind gap, marker at the clock point (play if ahead, pause if paused) */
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
    $('#tstudyof').textContent = 'of ' + hm(STUDY);
    $('#tstudyof').classList.toggle('over', st > STUDY);
    $('#twall').textContent = T.sess ? hm(wall) + '/' + hm(SESS) : 'of ' + hm(SESS);
    $('#twall').parentNode.parentNode.title = T.sess ? 'Session ' + hms(wall) + ' of ' + hm(SESS) + ' (study + breaks; never pauses)' : 'Session budget ' + hm(SESS);
    $('#twall').classList.toggle('over', wall > SESS);
    $('#tbrk').textContent = hm(brk) + '/' + hm(BREAK);
    $('#tbrk').classList.toggle('over', brk > BREAK);
    var cs = SECTIONS.filter(function(s){ return s.id === cur; })[0];
    $('#tcur').textContent = cs ? hm(T.sec[cur] || 0) + '/' + cs.min + 'm' : '-';
    $('#tcur').title = cs ? cs.t + ': ' + hms(T.sec[cur] || 0) + ' of ' + cs.min + ' planned minutes' : '';
    /* pace: map study time onto the plan (scale is 1 now that STUDY is the plan total) and compare with where you are */
    var learn = SECTIONS.filter(function(s){ return s.id !== 's0'; }), totalMin = SECTIONS.reduce(function(a, s){ return a + s.min; }, 0), scale = STUDY / (totalMin * 60e3);
    var shouldMs = st, idx = 0, acc = 0;
    for (idx = 0; idx < SECTIONS.length; idx++) { var len = SECTIONS[idx].min * 60e3 * scale; if (acc + len > shouldMs) break; acc += len; }
    var shouldTxt = idx >= SECTIONS.length ? 'finished' : SECTIONS[idx].t + ' ' + Math.round((shouldMs - acc) / (SECTIONS[idx].min * 60e3 * scale) * 100) + '%';
    var curIdx = -1; SECTIONS.forEach(function(s, i){ if (s.id === cur) curIdx = i; });
    var doneMs = 0;
    if (curIdx >= 0) {
      for (var j = 0; j < curIdx; j++) doneMs += SECTIONS[j].min * 60e3 * scale;
      var r = document.getElementById(cur).getBoundingClientRect(), frac = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight * 0.6)));
      doneMs += frac * SECTIONS[curIdx].min * 60e3 * scale;
    } else if (cur) { doneMs = STUDY; }
    if (cur) lastDone = doneMs; else doneMs = lastDone; /* between sections: keep the last position */
    /* fraction of the plan done vs fraction of time used, at study level and session level */
    var doneFrac = doneMs / STUDY;
    tbar($('#tbs'), doneFrac, st / STUDY);
    tbar($('#tbw'), doneFrac, wall / SESS);
    $('#tbs').title = 'Green: how far through the plan you are. Red / marker: where the study clock says you should be' + (T.sess ? ' (' + shouldTxt + ')' : '') + '.';
    $('#tbw').title = 'Green: how far through the plan you are. Red / marker: where the session clock (study + break) says you should be.';
    function paceTxt(el, diffMs){
      if (!T.sess) { el.textContent = '-'; el.className = ''; return; }
      if (Math.abs(diffMs) < 60e3) { el.textContent = 'on track'; el.className = ''; el.title = 'On track'; return; }
      var mm = Math.round(Math.abs(diffMs) / 60e3);
      el.textContent = (diffMs > 0 ? '+' : '-') + (mm >= 60 ? hm(Math.abs(diffMs)) : mm + 'm'); el.className = diffMs > 0 ? 'ahead' : 'over';
      el.title = (diffMs > 0 ? 'Ahead by ' : 'Behind by ') + hms(Math.abs(diffMs));
    }
    paceTxt($('#tpace'), (doneFrac - st / STUDY) * STUDY);
    paceTxt($('#tspace'), (doneFrac - (T.sess ? (now - T.sess) / SESS : 0)) * SESS);
    /* estimated finish: remaining plan, scaled by your own pace once 10 min of study exist; then add the unused break */
    function clock(ms){ return new Date(ms).toLocaleTimeString([], {hour:'numeric', minute:'2-digit'}); }
    /* remaining = planned minutes of sections not marked read, less the part of the current one already scrolled */
    var remPlan = 0;
    SECTIONS.forEach(function(s, i){
      if (store.read[s.id]) return;
      var len = s.min * 60e3;
      if (i === curIdx) len *= 1 - (frac || 0);
      remPlan += len;
    });
    var donePlan = STUDY - remPlan;
    var rate = (st > 10 * 60e3 && donePlan > 60e3) ? Math.min(3, Math.max(0.5, st / donePlan)) : 1;
    var remStudy = remPlan * rate, remBreak = Math.max(0, BREAK - brk);
    $('#teta').textContent = clock(now + remStudy);
    $('#tetaw').title = 'Study done by ' + clock(now + remStudy) + ' (' + hm(remStudy) + ' of study left' + (rate !== 1 ? ', at your own pace' : ', at the planned minutes') + '). With the ' + hm(remBreak) + ' of break left: ' + clock(now + remStudy + remBreak) + '.' + (T.sess ? '' : ' Estimate if you start now.');
    /* red 'should be here' segment: where study time says you should be inside each section */
    var startMs = 0;
    SECTIONS.forEach(function(s){
      var len = s.min * 60e3 * scale, pct = Math.min(100, (T.sec[s.id] || 0) / (s.min * 60e3) * 100);
      startMs += len;
      var bar = document.querySelector('#' + s.id + ' .sprog'); if (bar) { bar.dataset.should = pct.toFixed(1); bar.dataset.started = ((T.sec[s.id] || 0) > 0 || s.id === cur) ? '1' : ''; }
    });
    window.__trun = T.sess ? !!T.run : null;
    var mini = $('#tmini'); if (mini) { mini.textContent = (T.run ? '\u275A\u275A ' : '\u25B6 ') + hms(st); mini.classList.toggle('run', !!T.run); }
    document.documentElement.classList.toggle('tpaused', !!T.sess && !T.run);
    if (window.__sprog) window.__sprog(); var g = $('#tgo'); g.innerHTML = T.run ? '&#10074;&#10074; Pause' : (T.sess ? '&#9654; Resume' : '&#9654; Start'); g.classList.toggle('run', !!T.run);
    Object.keys(chips).forEach(function(id){
      var spent = T.sec[id] || 0, c = chips[id];
      c.textContent = hms(spent) + ' / ' + Math.round(plan[id] / 60e3) + ' min';
      c.classList.toggle('live', !!T.run && id === cur); c.classList.toggle('over', spent > plan[id]);
    });
  }
  document.body.appendChild(h('div', {id:'pauseframe'}));
  var pill = h('div', {id:'pausepill', role:'status'}, '<span class="pi" aria-hidden="true"></span>Timer paused <small>keep reading, nothing is being timed</small><button type="button">&#9654; Resume</button>');
  document.body.appendChild(pill);
  $('button', pill).onclick = function(){ $('#tgo').click(); };
  $('#tgo').onclick = function(){
    var now = Date.now();
    if (!T.sess) T.sess = now;
    if (T.run) { T.acc += now - T.run; T.run = 0; } else { T.run = now; }
    last = now; save(); tick();
  };
  $('#trst').onclick = function(){ if (!confirm('Reset the study, session and per-section timers?')) return; T = store.tm = {sess:0, acc:0, run:0, sec:{}}; save(); tick(); };
  setInterval(tick, 1000);
  setInterval(save, 10000);
  window.addEventListener('beforeunload', save);
  tick();
})();
/* ---------- per-section scroll progress under the pinned heading ---------- */
(function(){
  var col = {l100:'#159a5a', l200:'#2d6be0', l300:'#8a3ffc', l400:'#e2680a'};
  var items = $$('section.sec').map(function(sec){
    var hd = $('.sec-h', sec); if (!hd) return null;
    var bar = h('div', {cls:'sprog', title:'Coloured = how far you have scrolled in this section. Red = where you should be, given the time spent here versus its planned minutes.'}, '<i></i><s></s><em title="On-pace point: you are ahead of it"></em>');
    hd.appendChild(bar); /* one fill colour for every section (var(--progfill)), not the level colour */
    return {sec:sec, fill:$('i', bar), due:$('s', bar), dot:$('em', bar), bar:bar};
  }).filter(Boolean);
  var pending = false;
  function update(){
    pending = false; var vh = window.innerHeight;
    items.forEach(function(it){
      var r = it.sec.getBoundingClientRect();
      it.sec.classList.toggle('stuck', r.top < -1 && r.bottom > 120);
      var p;
      if (r.bottom < 0) p = 1; else if (r.top > vh) p = 0;
      else p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh * 0.6)));
      var should = parseFloat(it.bar.dataset.should || '0') / 100;
      it.fill.style.width = (p * 100).toFixed(1) + '%';
      var gap = it.bar.dataset.started ? Math.max(0, should - p) : 0;
      it.due.style.left = (p * 100).toFixed(1) + '%'; it.due.style.width = (gap * 100).toFixed(1) + '%';
      /* marker at the on-pace point: play icon while the timer runs (shown when you are ahead),
         pause icon whenever the timer is paused on a started section */
      var started = !!it.bar.dataset.started, paused = started && window.__trun === false;
      var show = started && p < 1 && (paused || p - should > 0.005);
      it.dot.classList.toggle('on', show); it.dot.classList.toggle('paused', paused);
      it.dot.title = paused ? 'Timer paused. On-pace point for this section' : 'On-pace point: you are ahead of it';
      if (show) it.dot.style.left = (should * 100).toFixed(1) + '%';
    });
  }
  function req(){ if (!pending) { pending = true; requestAnimationFrame(update); } }
  window.__sprog = update;
  window.addEventListener('scroll', req, {passive:true});
  window.addEventListener('resize', req);
  document.addEventListener('click', function(){ setTimeout(req, 50); });
  update();
})();
/* ---------- auto mark-as-read: 5 s into the next section marks the one before it ---------- */
(function(){
  var order = SECTIONS.map(function(s){ return s.id; });
  var cur = null, since = 0;
  function onScreen(){
    var y = window.innerHeight * 0.35, best = null;
    order.forEach(function(id){ var el = document.getElementById(id); if (!el) return; var r = el.getBoundingClientRect(); if (r.top <= y && r.bottom > y) best = id; });
    return best;
  }
  function markRead(id){
    if (store.read[id]) return;
    store.read[id] = true; save();
    var b = document.querySelector('#' + id + ' .markread'); if (b) b.innerHTML = 'Finished &#10003;';
    buildNav();
  }
  setInterval(function(){
    var now = Date.now(), id = onScreen();
    if (id !== cur) { cur = id; since = now; return; }
    if (!cur || now - since < 5000) return;
    var i = order.indexOf(cur);
    if (i > 0) markRead(order[i - 1]);
  }, 1000);
})();
