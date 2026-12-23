/* ---------- d4s11: purchase-mix optimizer (illustrative relative costs) ---------- */
(function(){
  var el = document.getElementById('a-d4s11-mix');
  if (!el) return;
  // Instances in use per hour over one day: steady night base, daytime peak.
  var U = [40,38,36,36,38,44,55,70,85,95,100,98,96,98,100,95,88,78,68,60,54,50,46,42];
  var R_OD = 1.00, R_C = 0.60, R_S = 0.35;   // illustrative relative rates per instance-hour
  var S = {c:0, sp:0};
  var PRE = [
    ['All On-Demand', 0, 0],
    ['Commit to the trough (36)', 36, 0],
    ['Commit to the average', null, 0],
    ['Commit to the peak (100)', 100, 0],
    ['Best commitment, 40% of the rest on Spot', 'best', 40]
  ];
  function sum(a){ var t = 0; for (var i = 0; i < a.length; i++) t += a[i]; return t; }
  function calc(c, sp){
    var used = 0, idle = 0, spot = 0, od = 0;
    for (var i = 0; i < U.length; i++){
      var u = U[i];
      used += Math.min(u, c); idle += Math.max(0, c - u);
      var above = Math.max(0, u - c);
      spot += above * sp / 100; od += above * (1 - sp / 100);
    }
    var cost = c * U.length * R_C + spot * R_S + od * R_OD;
    return {used:used, idle:idle, spot:spot, od:od, cost:cost};
  }
  function best(sp){
    var b = 0, bc = Infinity;
    for (var c = 0; c <= 100; c++){ var x = calc(c, sp).cost; if (x < bc - 1e-9){ bc = x; b = c; } }
    return b;
  }
  var TOTAL = sum(U), BASE = TOTAL * R_OD, AVG = Math.round(TOTAL / U.length);
  function chart(c, sp){
    var W = 760, H = 250, x0 = 46, y0 = 214, bw = 26, gap = 4, k = 1.9, svg = '';
    svg += '<line x1="' + x0 + '" y1="' + y0 + '" x2="' + (x0 + U.length * (bw + gap)) + '" y2="' + y0 + '" style="stroke:var(--line2)"/>';
    [0, 50, 100].forEach(function(v){
      svg += '<text x="' + (x0 - 6) + '" y="' + (y0 - v * k + 4) + '" text-anchor="end" style="fill:var(--muted);font-size:11px">' + v + '</text>';
    });
    for (var i = 0; i < U.length; i++){
      var u = U[i], x = x0 + i * (bw + gap) + 2;
      var cu = Math.min(u, c), above = Math.max(0, u - c), s = above * sp / 100, o = above - s, idle = Math.max(0, c - u);
      var y = y0;
      function bar(v, fill, extra){ if (v <= 0) return ''; y -= v * k; return '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + (v * k) + '" style="' + fill + '"' + (extra || '') + '/>'; }
      svg += bar(cu, 'fill:#527FFF');
      svg += bar(o, 'fill:#ED7100');
      svg += bar(s, 'fill:#8C4FFF');
      if (idle > 0){
        svg += '<rect x="' + x + '" y="' + (y0 - c * k) + '" width="' + bw + '" height="' + (idle * k) + '" style="fill:var(--tint-r);stroke:var(--bad);stroke-dasharray:3 2"/>';
      }
      if (i % 3 === 0) svg += '<text x="' + (x + bw / 2) + '" y="' + (y0 + 15) + '" text-anchor="middle" style="fill:var(--muted);font-size:11px">' + i + 'h</text>';
    }
    if (c > 0){
      var ly = y0 - c * k;
      svg += '<line x1="' + x0 + '" y1="' + ly + '" x2="' + (x0 + U.length * (bw + gap)) + '" y2="' + ly + '" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:6 4"/>';
      svg += '<text x="' + (x0 + U.length * (bw + gap) + 4) + '" y="' + (ly + 4) + '" style="fill:var(--ink);font-size:11px">commit ' + c + '</text>';
    }
    svg += '<text x="' + x0 + '" y="' + (y0 + 32) + '" style="fill:var(--muted);font-size:11px">instances in use per hour over one day</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:820px" role="img" aria-label="Usage per hour split by purchase option">' + svg + '</svg>';
  }
  function draw(){
    var r = calc(S.c, S.sp), b = best(S.sp), rb = calc(b, S.sp);
    var save = (1 - r.cost / BASE) * 100, util = S.c > 0 ? r.used / (S.c * U.length) * 100 : 0, cov = r.used / TOTAL * 100;
    var hoursAbove = U.filter(function(u){ return u >= S.c; }).length;
    var flex = R_S * S.sp / 100 + R_OD * (1 - S.sp / 100);
    var note;
    if (S.c === 0) note = 'Nothing is committed: every instance-hour pays On-Demand' + (S.sp > 0 ? ' or Spot' : '') + '. Drag the commitment up from zero and watch the cost fall.';
    else if (S.c > b) note = 'You committed <b>above the best level (' + b + ')</b>. The top unit of commitment is used in only ' + hoursAbove + ' of 24 hours, so in the other hours it is paid but idle (red dashed). It pays off only if usage reaches it in more than <b>' + Math.round(R_C / flex * 100) + '%</b> of hours (commit rate ' + R_C.toFixed(2) + ' / rate of the alternative ' + flex.toFixed(2) + ').';
    else if (S.c < b) note = 'You could <b>commit more</b>: usage stays above ' + S.c + ' in ' + hoursAbove + ' of 24 hours, so a higher commitment would still be used most of the time. The best level for this Spot share is <b>' + b + '</b>.';
    else note = '<b>This is the cheapest commitment for this Spot share.</b> Rule: a unit of commitment pays off when usage reaches it in more than ' + R_C.toFixed(2) + ' / ' + flex.toFixed(2) + ' = <b>' + Math.round(R_C / flex * 100) + '%</b> of hours. More Spot makes the alternative cheaper, so the best commitment moves down.';
    var warn = S.sp > 50 ? '<div class="small" style="margin-top:6px;padding:6px 8px;border-radius:6px;background:var(--tint-y)">Over half of the peak on Spot assumes most of that work is stateless or checkpointed and can run on many instance types. If it is not, an interruption costs more than the discount saves.</div>' : '';
    function kv(k, v, c){ return '<div style="flex:1;min-width:120px;border:1px solid var(--line);border-radius:8px;padding:6px 8px"><div class="small" style="color:var(--muted)">' + k + '</div><div style="font-weight:700' + (c ? ';color:' + c : '') + '">' + v + '</div></div>'; }
    $('[data-v="c"]', el).textContent = S.c;
    $('[data-v="sp"]', el).textContent = S.sp + '%';
    $('input[data-k="c"]', el).value = S.c;
    $('input[data-k="sp"]', el).value = S.sp;
    $('.d4s11-out', el).innerHTML = chart(S.c, S.sp) +
      '<div class="legend"><span><i style="background:#527FFF"></i>Committed and used</span><span><i style="background:var(--tint-r);border:1px dashed var(--bad)"></i>Committed but idle (waste)</span><span><i style="background:#ED7100"></i>On-Demand</span><span><i style="background:#8C4FFF"></i>Spot</span></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' +
        kv('Daily cost (all On-Demand = 100)', (r.cost / BASE * 100).toFixed(1)) +
        kv('Saving vs all On-Demand', save.toFixed(1) + '%', save > 0 ? 'var(--ok)' : null) +
        kv('Blended rate per instance-hour', (r.cost / TOTAL).toFixed(3)) +
        kv('Commitment utilization', S.c > 0 ? util.toFixed(0) + '%' : '-', S.c > 0 && util < 95 ? 'var(--bad)' : null) +
        kv('Usage covered by commitment', cov.toFixed(0) + '%') +
        kv('Idle commitment (instance-hours)', r.idle.toFixed(0), r.idle > 0 ? 'var(--bad)' : null) +
      '</div>' +
      '<div style="margin-top:8px;padding:8px 10px;border-radius:8px;background:var(--tint-p);font-size:.9rem">' + note + ' Best possible with this Spot share: cost ' + (rb.cost / BASE * 100).toFixed(1) + ' at commitment ' + b + '.</div>' + warn +
      '<div class="small" style="margin-top:6px;color:var(--muted)">Illustrative relative rates, not prices: On-Demand 1.00, commitment 0.60, Spot 0.35 per instance-hour. Real rates depend on plan type, term, payment option, instance and Region; Spot also carries interruption risk this model ignores.</div>';
  }
  el.innerHTML = '<div class="anim-h"><b>&#9654; Purchase-mix optimizer: set the commitment and the Spot share, watch cost and waste</b></div><div class="stage">' +
    '<div class="small" style="margin-bottom:6px">Try: ' + PRE.map(function(p, i){ return '<button class="btn sm" data-p="' + i + '">' + esc(p[0]) + '</button>'; }).join(' ') + '</div>' +
    '<div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center;font-size:.9rem">' +
      '<label>Commitment level (instances, every hour): <b data-v="c"></b><br><input type="range" min="0" max="100" step="1" data-k="c" style="width:240px"></label>' +
      '<label>Spot share of usage above the commitment: <b data-v="sp"></b><br><input type="range" min="0" max="80" step="5" data-k="sp" style="width:240px"></label></div>' +
    '<div class="d4s11-out"></div></div>';
  $$('input[data-k]', el).forEach(function(i){ i.addEventListener('input', function(){ S[i.getAttribute('data-k')] = +i.value; draw(); }); });
  $$('button[data-p]', el).forEach(function(bt){ bt.addEventListener('click', function(){
    var p = PRE[+bt.getAttribute('data-p')];
    S.sp = p[2];
    S.c = p[1] === null ? AVG : (p[1] === 'best' ? best(p[2]) : p[1]);
    draw();
  }); });
  draw();
})();
