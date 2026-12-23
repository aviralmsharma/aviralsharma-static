/* ===================== WIDGETS ===================== */
/* JSON highlighter: jhl(objOrString, ['key1','key2']) highlights those keys' lines */
function jhl(o, hl){
  var txt = typeof o === 'string' ? o : JSON.stringify(o, null, 2);
  var lines = esc(txt).split('\n').map(function(ln){
    var out = ln.replace(/(&quot;[^&]*?&quot;)(\s*:)/g, '<span class="k">$1</span>$2')
      .replace(/:\s(&quot;.*?&quot;)/g, function(m, v){ return ': <span class="s">' + v + '</span>'; })
      .replace(/:\s(-?\d+(\.\d+)?)/g, ': <span class="n">$1</span>');
    if (hl && hl.some(function(k){ return ln.indexOf('&quot;' + k + '&quot;') >= 0; })) out = '<span class="hl">' + out + '</span>';
    return out;
  });
  return lines.join('\n');
}
/* one message card: dir like 'app -> bedrock-runtime', kind req|res|loc */
function msgCard(kind, head, dir, body, hl, extra){
  return '<div class="msg ' + kind + (extra ? ' ' + extra : '') + '"><div class="mh">' + esc(head) + '<span class="dir">' + esc(dir || '') + '</span></div><pre><code>' + (typeof body === 'string' && body.charAt(0) !== '{' && body.charAt(0) !== '[' ? esc(body) : jhl(body, hl)) + '</code></pre></div>';
}

/* Matrix: colour-coded table with filter chips and a source on hover
   cfg = {cols:[{k,t}], rows:[{tags:[], cells:{k:{v:'g'|'a'|'r'|'n'|'', t, s, tip}}}], filters:[{k,t}], foot} */
function Matrix(id, cfg){
  var root = document.getElementById(id); if (!root) return;
  var f = 'all';
  function draw(){
    var rows = cfg.rows.filter(function(r){ return f === 'all' || (r.tags || []).indexOf(f) >= 0; });
    var html = (cfg.filters ? '<div class="mxf">' + cfg.filters.map(function(x){ return '<button data-f="' + x.k + '" class="' + (x.k === f ? 'on' : '') + '">' + esc(x.t) + '</button>'; }).join('') + '</div>' : '') +
      '<div class="tw"><table class="mx"><tr>' + cfg.cols.map(function(c){ return '<th>' + esc(c.t) + '</th>'; }).join('') + '</tr>' +
      rows.map(function(r){ return '<tr>' + cfg.cols.map(function(c){ var x = r.cells[c.k] || {t:'-', v:'n'}; return '<td class="' + (x.v ? 'c' + x.v : '') + '"' + (x.tip ? ' title="' + esc(x.tip) + '"' : '') + '>' + (x.b ? '<b>' + x.b + '</b>' : '') + (x.t != null ? (x.b ? '<span>' + x.t + '</span>' : x.t) : '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>' +
      (cfg.foot ? '<p class="small">' + cfg.foot + '</p>' : '');
    root.innerHTML = html;
    $$('[data-f]', root).forEach(function(b){ b.onclick = function(){ f = b.getAttribute('data-f'); draw(); }; });
  }
  draw();
}

/* Calc: sliders and selects -> live output
   cfg = {title, inputs:[{k,t,min,max,step,v,u}], selects:[{k,t,opts:[[v,label]],v}], out(vals) -> html, foot} */
function Calc(id, cfg){
  var root = document.getElementById(id); if (!root) return;
  root.classList.add('wid');
  var vals = {};
  (cfg.inputs || []).forEach(function(i){ vals[i.k] = i.v; });
  (cfg.selects || []).forEach(function(s){ vals[s.k] = s.v; });
  root.innerHTML = '<div class="wh">&#9881; ' + esc(cfg.title) + '</div><div class="wb"><div class="two"><div class="cin"></div><div class="cout"></div></div></div>' + (cfg.foot ? '<div class="wf">' + cfg.foot + '</div>' : '');
  var cin = $('.cin', root), cout = $('.cout', root);
  cin.innerHTML = (cfg.selects || []).map(function(s){ return '<div class="rowk"><span>' + esc(s.t) + '</span><span></span></div><select data-k="' + s.k + '" style="width:100%;font:inherit;font-size:.86rem;padding:4px 6px;border-radius:7px;border:1px solid var(--line2);background:var(--card);color:var(--ink);margin-bottom:6px">' + s.opts.map(function(o){ return '<option value="' + o[0] + '"' + (String(o[0]) === String(s.v) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; }).join('') +
    (cfg.inputs || []).map(function(i){ return '<div class="rowk"><span>' + esc(i.t) + '</span><output data-o="' + i.k + '"></output></div><input type="range" data-k="' + i.k + '" min="' + i.min + '" max="' + i.max + '" step="' + (i.step || 1) + '" value="' + i.v + '">'; }).join('');
  function fmtv(i, v){ return (i.f ? i.f(v) : fmt(v, i.d || 0)) + (i.u ? ' ' + i.u : ''); }
  function upd(){
    (cfg.inputs || []).forEach(function(i){ var o = $('[data-o="' + i.k + '"]', cin); if (o) o.textContent = fmtv(i, vals[i.k]); });
    cout.innerHTML = cfg.out(vals);
  }
  cin.addEventListener('input', function(e){ var el = e.target.closest('[data-k]'); if (!el) return; var k = el.getAttribute('data-k'); vals[k] = el.tagName === 'SELECT' ? el.value : parseFloat(el.value); upd(); });
  cin.addEventListener('change', function(e){ var el = e.target.closest('select[data-k]'); if (!el) return; vals[el.getAttribute('data-k')] = el.value; upd(); });
  upd();
}

/* Chooser: a small decision tree. tree = {start:{q, h, o:[[label, next]]}, leafId:{r:'html'}} */
function Chooser(id, title, tree){
  var root = document.getElementById(id); if (!root) return;
  root.classList.add('wid');
  var path = [];
  function draw(nid){
    var n = tree[nid];
    var crumbs = path.map(function(p){ return '<span>' + esc(p.a) + '</span>'; }).join('');
    var html = '<div class="wh">&#10148; ' + esc(title) + '</div><div class="wb"><div class="dt">' + (crumbs ? '<div class="crumbs">' + crumbs + '</div>' : '');
    if (n.r) html += '<div class="fix">' + n.r + '</div>';
    else html += '<div class="q">' + esc(n.q) + '</div>' + (n.h ? '<p class="small">' + n.h + '</p>' : '') + '<div style="display:flex;gap:8px;flex-wrap:wrap">' + n.o.map(function(o, i){ return '<button class="btn' + (i === 0 ? ' pri' : '') + '" data-i="' + i + '">' + esc(o[0]) + '</button>'; }).join('') + '</div>';
    html += '<div style="margin-top:10px;display:flex;gap:8px">' + (path.length ? '<button class="btn sm" data-back="1">&#8592; Back</button>' : '') + '<button class="btn sm" data-restart="1">Restart</button></div></div></div>';
    root.innerHTML = html;
    $$('[data-i]', root).forEach(function(b){ b.onclick = function(){ var o = n.o[+b.getAttribute('data-i')]; path.push({id:nid, a:o[0]}); draw(o[1]); }; });
    var bk = $('[data-back]', root); if (bk) bk.onclick = function(){ var p = path.pop(); draw(p.id); };
    $('[data-restart]', root).onclick = function(){ path = []; draw('start'); };
  }
  draw('start');
}

/* Picker: tick traits -> suggestions. cfg = {title, traits:[{k,t}], suggest(set) -> [{t, why}], foot} */
function Picker(id, cfg){
  var root = document.getElementById(id); if (!root) return;
  root.classList.add('wid');
  var on = {};
  (cfg.def || []).forEach(function(k){ on[k] = true; });
  root.innerHTML = '<div class="wh">&#9745; ' + esc(cfg.title) + '</div><div class="wb"><div class="chk"></div><div class="sout" style="margin-top:12px"></div></div>' + (cfg.foot ? '<div class="wf">' + cfg.foot + '</div>' : '');
  var chk = $('.chk', root), out = $('.sout', root);
  function draw(){
    chk.innerHTML = cfg.traits.map(function(t){ return '<label class="' + (on[t.k] ? 'on' : '') + '" title="' + esc(t.tip || '') + '"><input type="checkbox" data-k="' + t.k + '"' + (on[t.k] ? ' checked' : '') + '>' + esc(t.t) + '</label>'; }).join('');
    var res = cfg.suggest(on);
    out.innerHTML = res.map(function(r){ return '<div class="sugg"><b>' + r.t + '</b><span>' + r.why + '</span></div>'; }).join('');
  }
  chk.addEventListener('change', function(e){ var k = e.target.getAttribute('data-k'); if (!k) return; on[k] = e.target.checked; draw(); });
  draw();
}
