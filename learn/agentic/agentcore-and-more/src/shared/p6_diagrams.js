/* ===================== ARCHITECTURE DIAGRAMS =====================
   Arch(id, cfg) draws an AWS-style diagram from data, with official AWS Architecture Icons.
   cfg = {title, w, h, slots:{key:{t, def, opts:[{k, t, tip}]}}, build(sel) -> spec}
   spec = {groups:[{x,y,w,h,t,k}], nodes:[{id,x,y,ic|ab,t,s,slot,dim}], edges:[{a,b,n,t,k,via,pts,lp}],
           steps:['caption for edge n=1', ...], notes:['html', ...], na:'why this combination does not work'}
   Group kinds: cloud, account, region, vpc, subnet, corp, ext (outside AWS), box (logical).
   Edge kinds: call (solid), token (dashed), log (thin dotted), bi (both ends). */
(function(){
  var sp = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>';
  Object.keys(ICONS).forEach(function(k){ sp += '<symbol id="i-' + k + '" viewBox="' + ICONS[k][0] + '">' + ICONS[k][1] + '</symbol>'; });
  sp += '</defs></svg>';
  document.body.insertAdjacentHTML('afterbegin', sp);
})();
var ARCHC = {
  light:{bg:'#ffffff', ink:'#232f3e', muted:'#545b64', edge:'#687078', act:'#ff9900', done:'#c27400', lblbg:'#ffffff', g:{cloud:'#232f3e', account:'#e7157b', region:'#00a4a6', vpc:'#8c4fff', subnet:'#00a4a6', corp:'#7d8998', ext:'#7d8998', box:'#879196'}, subfill:'rgba(0,164,166,.06)', extfill:'#f2f3f3'},
  dark:{bg:'#0b0f18', ink:'#e3e8f3', muted:'#9aa4bd', edge:'#8a94ad', act:'#ffb340', done:'#d08a20', lblbg:'#0b0f18', g:{cloud:'#c9d1e4', account:'#ff5fa8', region:'#3fd0d2', vpc:'#a77bff', subnet:'#3fd0d2', corp:'#9aa4bd', ext:'#9aa4bd', box:'#7d879f'}, subfill:'rgba(63,208,210,.07)', extfill:'#121826'}
};
var GENICON = {user:1, users:1, authuser:1, client:1, mobile:1, internet:1, chat:1, docs:1, database:1, app:1, email:1, toolkit:1};   /* the *_48_Light general icons; AWS ships white *_Dark variants for dark canvases */
var GICON = {cloud:'g_cloud', account:'g_account', region:'g_region', vpc:'g_vpc', subnet:'g_private', corp:'g_corp'};
function Arch(id, cfg){
  var root = document.getElementById(id); if (!root) return;
  root.classList.add('arch');
  var slots = cfg.slots || {}, sel = {}, step = 0, timer = null, prevLabels = {};
  Object.keys(slots).forEach(function(k){ sel[k] = slots[k].def || slots[k].opts[0].k; });
  var hasSteps = cfg.steps !== false;
  var selHtml = Object.keys(slots).map(function(k){ var s = slots[k]; return '<label>' + esc(s.t) + ' <select data-slot="' + k + '">' + s.opts.map(function(o){ return '<option value="' + o.k + '"' + (o.k === sel[k] ? ' selected' : '') + ' title="' + esc(o.tip || '') + '">' + esc(o.t) + '</option>'; }).join('') + '</select></label>'; }).join('');
  root.innerHTML = '<div class="ah"><b>' + esc(cfg.title) + '</b>' + selHtml + '<button class="btn sm" data-a="theme" title="Switch between the AWS white canvas and a dark canvas"></button>' +
    (hasSteps ? '<span class="ctl"><button class="btn" data-a="reset" title="Back to the start">&#8634; Reset</button><button class="btn" data-a="back" title="One step back">&#8592; Back</button><button class="btn pri" data-a="step" title="Next numbered step' + (Object.keys(slots).length ? '. Swap a component with the menus or by clicking a tile with the &#8644; badge' : '') + '">Step &#8594;</button><button class="btn" data-a="play" title="Play all steps">&#9654; Play</button></span>' : '') + '</div>' +
    '<div class="na" hidden></div><div class="canvas"></div><div class="acap"></div>' +
    '<div class="anote" hidden></div>';
  var canvas = $('.canvas', root), cap = $('.acap', root), note = $('.anote', root), naBox = $('.na', root);
  var spec = null;
  function C(){ return store.archDark ? ARCHC.dark : ARCHC.light; }
  function nodeBox(n){ var s = n.sz || 52; return {x:n.x, y:n.y, w:s, h:s, cx:n.x + s / 2, cy:n.y + s / 2}; }
  function clip(p, q, b){ /* point where segment p->q leaves box b (p inside b) */
    var dx = q[0] - p[0], dy = q[1] - p[1], pad = 5, hw = b.w / 2 + pad, hh = b.h / 2 + pad;
    var tx = dx ? hw / Math.abs(dx) : 1e9, ty = dy ? hh / Math.abs(dy) : 1e9, t = Math.min(tx, ty, 1);
    return [p[0] + dx * t, p[1] + dy * t];
  }
  function draw(){
    spec = cfg.build(sel); var c = C(); var nodes = {}; spec.nodes.forEach(function(n){ nodes[n.id] = n; });
    naBox.hidden = !spec.na; if (spec.na) naBox.innerHTML = 'n/a: ' + spec.na;
    var W = cfg.w, H = cfg.h, s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(cfg.title) + '"' + (spec.na ? ' style="opacity:.35"' : '') + '>';
    var mk = function(n, col){ return '<marker id="' + id + '-' + n + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="' + col + '"/></marker>'; };
    s += '<defs>' + mk('me', c.edge) + mk('ma', c.act) + mk('md', c.done) + '</defs>';
    s += '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="' + c.bg + '"/>';
    (spec.groups || []).forEach(function(g){
      var col = c.g[g.k] || c.g.box, dash = (g.k === 'region' || g.k === 'ext' || g.k === 'box') ? ' stroke-dasharray="6 4"' : '';
      var fill = g.k === 'subnet' ? c.subfill : (g.k === 'ext' ? c.extfill : 'none');
      s += '<rect x="' + g.x + '" y="' + g.y + '" width="' + g.w + '" height="' + g.h + '" fill="' + fill + '" stroke="' + col + '" stroke-width="' + (g.k === 'box' ? 1.2 : 1.6) + '"' + dash + ' rx="' + (g.k === 'box' || g.k === 'ext' ? 8 : 0) + '"/>';
      var gi = GICON[g.k], tx = g.x + (gi ? 30 : 8);
      if (gi) s += '<use href="#i-' + gi + '" x="' + g.x + '" y="' + g.y + '" width="24" height="24"/>';
      s += '<text x="' + tx + '" y="' + (g.y + 16) + '" font-size="12" font-weight="700" fill="' + col + '">' + esc(g.t) + '</text>';
    });
    /* edges first so tiles sit on top */
    var labels = '';
    (spec.edges || []).forEach(function(e){
      var A = nodes[e.a], B = nodes[e.b]; if (!A || !B) return;
      var ba = nodeBox(A), bb = nodeBox(B), pts = [[ba.cx, ba.cy]];
      if (e.pts) e.pts.forEach(function(p){ pts.push(p); });
      else if (e.via === 'h') pts.push([bb.cx, ba.cy]); else if (e.via === 'v') pts.push([ba.cx, bb.cy]);
      pts.push([bb.cx, bb.cy]);
      pts[0] = clip(pts[0], pts[1], ba); pts[pts.length - 1] = clip(pts[pts.length - 1], pts[pts.length - 2], bb);
      var active = hasSteps && e.n && e.n === step, done = hasSteps && e.n && e.n < step;
      var col = active ? c.act : (done ? c.done : c.edge), sw = active ? 3.2 : (e.k === 'log' ? 1 : 1.7);
      var dash = e.k === 'token' ? ' stroke-dasharray="7 5"' : (e.k === 'log' ? ' stroke-dasharray="2 4"' : '');
      var d = 'M' + pts.map(function(p){ return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' L');
      var mref = 'url(#' + id + '-' + (active ? 'ma' : (done ? 'md' : 'me')) + ')';
      s += '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + sw + '"' + dash + ' marker-end="' + mref + '"' + (e.k === 'bi' ? ' marker-start="' + mref + '"' : '') + (active ? ' class="act"' : '') + '/>';
      if (e.t || e.n) {
        var best = 0, bi = 0; for (var i = 0; i < pts.length - 1; i++) { var L = Math.abs(pts[i + 1][0] - pts[i][0]) + Math.abs(pts[i + 1][1] - pts[i][1]); if (L > best) { best = L; bi = i; } }
        var lx = e.lp ? e.lp[0] : (pts[bi][0] + pts[bi + 1][0]) / 2, ly = e.lp ? e.lp[1] : (pts[bi][1] + pts[bi + 1][1]) / 2;
        var lines = String(e.t || '').split('\n');
        if (e.t) lines.forEach(function(ln, li){ labels += '<text x="' + (lx + (e.n ? 6 : 0)) + '" y="' + (ly + 4 + li * 12 - (lines.length - 1) * 6) + '" font-size="10.5" text-anchor="' + (e.n ? 'start' : 'middle') + '" fill="' + (active ? c.act : c.muted) + '" stroke="' + c.lblbg + '" stroke-width="4" paint-order="stroke" font-weight="' + (active ? 700 : 500) + '">' + esc(ln) + '</text>'; });
        if (e.n) labels += '<circle cx="' + (lx - (e.t ? 6 : 0)) + '" cy="' + ly + '" r="9" fill="' + (active || done ? c.act : (store.archDark ? '#2a3350' : '#232f3e')) + '"/><text x="' + (lx - (e.t ? 6 : 0)) + '" y="' + (ly + 3.6) + '" font-size="10" font-weight="700" text-anchor="middle" fill="' + (active || done ? '#111' : '#fff') + '">' + e.n + '</text>';
      }
    });
    var touched = {}; (spec.edges || []).forEach(function(e){ if (hasSteps && e.n === step) { touched[e.a] = 1; touched[e.b] = 1; } });
    spec.nodes.forEach(function(n){
      var b = nodeBox(n), lines = String(n.t || '').split('\n'), sub = n.s ? String(n.s).split('\n') : [];
      var cls = 'nd' + (n.slot ? ' swap' : '') + (prevLabels[n.id] != null && prevLabels[n.id] !== n.t + '|' + n.ic ? ' flash' : '');
      s += '<g class="' + cls + '" data-id="' + n.id + '"' + (n.slot ? ' data-slot="' + n.slot + '"' : '') + (n.dim ? ' opacity=".35"' : '') + '><title>' + esc((n.tip || (n.t + (n.s ? ' - ' + n.s : ''))).replace(/\n/g, ' ')) + (n.slot ? ' (click to swap)' : '') + '</title>';
      s += '<rect class="hit" x="' + (b.x - 8) + '" y="' + (b.y - 6) + '" width="' + (b.w + 16) + '" height="' + (b.h + 14 + (lines.length + sub.length) * 13) + '" rx="8" fill="rgba(255,153,0,0)"' + (touched[n.id] ? ' stroke="' + c.act + '" stroke-width="2"' : '') + '/>';
      /* general resource icons ship as dark-on-light glyphs: lighten them on the dark canvas */
      if (n.ic && ICONS[n.ic]) s += '<use href="#i-' + n.ic + '" x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '"' + (store.archDark && GENICON[n.ic] ? ' style="filter:invert(1) brightness(1.15)"' : '') + '/>';
      else s += '<rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="6" fill="' + (n.col || '#7d8998') + '"/><text x="' + b.cx + '" y="' + (b.cy + 5) + '" font-size="' + ((n.ab || '').length > 3 ? 11 : 14) + '" font-weight="700" text-anchor="middle" fill="#fff">' + esc(n.ab || '?') + '</text>';
      if (n.slot) s += '<g><circle cx="' + (b.x + b.w + 1) + '" cy="' + (b.y + 1) + '" r="9" fill="#ff9900"/><text x="' + (b.x + b.w + 1) + '" y="' + (b.y + 5) + '" font-size="11" font-weight="700" text-anchor="middle" fill="#111">&#8644;</text></g>';
      lines.forEach(function(ln, i){ s += '<text x="' + b.cx + '" y="' + (b.y + b.h + 14 + i * 13) + '" font-size="11.5" font-weight="700" text-anchor="middle" fill="' + c.ink + '">' + esc(ln) + '</text>'; });
      sub.forEach(function(ln, i){ s += '<text x="' + b.cx + '" y="' + (b.y + b.h + 14 + (lines.length + i) * 13) + '" font-size="10.5" text-anchor="middle" fill="' + c.muted + '">' + esc(ln) + '</text>'; });
      s += '</g>';
    });
    s += labels + '</svg>';
    canvas.innerHTML = s;
    root.classList.toggle('dk', !!store.archDark);
    $('[data-a=theme]', root).innerHTML = store.archDark ? '&#9728; AWS white canvas' : '&#9790; Dark canvas';
    var steps = spec.steps || [], N = steps.length;
    if (hasSteps) {
      cap.innerHTML = step === 0 ? (spec.intro || cfg.intro || 'Press <b>Step</b> to follow the numbered flow.') : '<span class="n">' + step + '</span>' + (steps[step - 1] || '');
      $('[data-a=back]', root).disabled = step === 0; $('[data-a=step]', root).disabled = step >= N;
    } else { cap.innerHTML = spec.intro || cfg.intro || ''; cap.hidden = !cap.innerHTML; }
    note.hidden = !(spec.notes && spec.notes.length);
    if (spec.notes && spec.notes.length) note.innerHTML = '<b>What changes with this choice</b><ul>' + spec.notes.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ul>';
    prevLabels = {}; spec.nodes.forEach(function(n){ prevLabels[n.id] = n.t + '|' + n.ic; });
    $$('g.nd.swap', canvas).forEach(function(g){ g.addEventListener('click', function(ev){ openMenu(g.getAttribute('data-slot'), ev); }); });
  }
  function openMenu(slot, ev){
    closeMenu(); var s = slots[slot]; if (!s) return;
    var m = h('div', {cls:'swapmenu'}, '<div class="smh">' + esc(s.t) + '</div>' + s.opts.map(function(o){ return '<button data-k="' + o.k + '" class="' + (o.k === sel[slot] ? 'on' : '') + '" title="' + esc(o.tip || '') + '">' + esc(o.t) + '</button>'; }).join(''));
    var r = canvas.getBoundingClientRect(); m.style.left = Math.min(r.width - 230, Math.max(4, ev.clientX - r.left)) + 'px'; m.style.top = (ev.clientY - r.top + canvas.scrollTop + 8) + 'px';
    canvas.appendChild(m);
    $$('button', m).forEach(function(b){ b.onclick = function(e){ e.stopPropagation(); setSlot(slot, b.getAttribute('data-k')); closeMenu(); }; });
    setTimeout(function(){ document.addEventListener('click', closeMenu, {once:true}); }, 0);
  }
  function closeMenu(){ var m = $('.swapmenu', root); if (m) m.remove(); }
  function setSlot(slot, k){ sel[slot] = k; var se = $('select[data-slot="' + slot + '"]', root); if (se) se.value = k; draw(); }
  function stop(){ if (timer) { clearInterval(timer); timer = null; } var p = $('[data-a=play]', root); if (p) p.innerHTML = '&#9654; Play'; }
  root.addEventListener('change', function(e){ var se = e.target.closest('select[data-slot]'); if (se) setSlot(se.getAttribute('data-slot'), se.value); });
  root.addEventListener('click', function(e){
    var a = e.target.closest('[data-a]'); if (!a || !root.contains(a)) return;
    var act = a.getAttribute('data-a'), N = (spec.steps || []).length;
    if (act === 'theme') { store.archDark = !store.archDark; save(); document.dispatchEvent(new Event('archtheme')); return; }
    if (act === 'step') { if (step < N) step++; draw(); }
    else if (act === 'back') { stop(); if (step > 0) step--; draw(); }
    else if (act === 'reset') { stop(); step = 0; draw(); }
    else if (act === 'play') { if (timer) { stop(); return; } if (step >= N) step = 0; a.innerHTML = '&#10074;&#10074; Pause'; step++; draw(); timer = setInterval(function(){ if (step >= (spec.steps || []).length) { stop(); return; } step++; draw(); }, cfg.speed || 2600); }
  });
  document.addEventListener('archtheme', draw);
  draw();
  root._sel = sel; root._draw = draw; root._setSlot = setSlot;
  return root;
}
