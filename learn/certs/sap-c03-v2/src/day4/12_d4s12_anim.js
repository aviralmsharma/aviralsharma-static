/* ---------- d4s12: Step Functions Standard vs Express break-even explorer ---------- */
(function(){
  var el = document.getElementById('a-d4s12-sfn');
  if (!el) return;
  // us-east-1 list prices, read Dec 2026 (free tiers and Express GB-hour volume tiers ignored)
  var P_T = 0.000025, P_REQ = 0.000001, P_GBS = 0.00001667, MAXS = 300;
  var DUR = [0.1, 0.2, 0.5, 1, 2, 3, 5, 10, 20, 30, 60, 90, 120, 180, 240, 300, 600, 3600];
  var EXE = [[100000, '100,000'], [1000000, '1 million'], [10000000, '10 million'], [100000000, '100 million']];
  var S = {t:5, di:3, mem:64, ei:1, need:false};
  var PRE = [
    ['Order validation: 5 states, 1 s', {t:5, di:3, mem:64, ei:2, need:false}],
    ['IoT enrichment: 12 states, 0.2 s', {t:12, di:1, mem:64, ei:3, need:false}],
    ['Polling loop: 4 states, 4-minute Wait', {t:4, di:14, mem:64, ei:1, need:false}],
    ['Batch step: 3 states, 10 minutes', {t:3, di:16, mem:64, ei:0, need:false}],
    ['Human approval (callback)', {t:6, di:17, mem:64, ei:0, need:true}]
  ];
  function std(t){ return t * P_T; }
  function exp(d, mem){ var billed = Math.ceil(d * 10 - 1e-9) / 10; return P_REQ + billed * (Math.ceil(mem / 64) * 64 / 1024) * P_GBS; }
  function usd(x){
    if (x >= 100) return Math.round(x).toLocaleString('en-US') + ' USD';
    if (x >= 1) return x.toFixed(2) + ' USD';
    if (x >= 0.01) return x.toFixed(3) + ' USD';
    return x.toPrecision(2) + ' USD';
  }
  function fmtD(d){ return d < 60 ? d + ' s' : (d / 60) + ' min'; }
  function chart(){
    var W = 720, H = 220, x0 = 60, x1 = 690, y0 = 180, y1 = 20;
    var dmax = MAXS, s = std(S.t), emax = exp(dmax, S.mem), ymax = Math.max(s, emax) * 1.15;
    function X(d){ return x0 + (d / dmax) * (x1 - x0); }
    function Y(c){ return y0 - (c / ymax) * (y0 - y1); }
    var svg = '<line x1="' + x0 + '" y1="' + y0 + '" x2="' + x1 + '" y2="' + y0 + '" style="stroke:var(--line2)"/><line x1="' + x0 + '" y1="' + y0 + '" x2="' + x0 + '" y2="' + y1 + '" style="stroke:var(--line2)"/>';
    [0, 60, 120, 180, 240, 300].forEach(function(d){ svg += '<text x="' + X(d) + '" y="' + (y0 + 16) + '" text-anchor="middle" style="fill:var(--muted);font-size:11px">' + (d / 60) + ' min</text>'; });
    svg += '<text x="' + x0 + '" y="' + (y1 - 6) + '" style="fill:var(--muted);font-size:11px">cost per execution</text>';
    svg += '<line x1="' + x0 + '" y1="' + Y(s) + '" x2="' + x1 + '" y2="' + Y(s) + '" style="stroke:#E7157B;stroke-width:3"/>';
    svg += '<text x="' + (x1 - 4) + '" y="' + (Y(s) - 6) + '" text-anchor="end" style="fill:#E7157B;font-size:12px;font-weight:700">Standard (' + S.t + ' transitions, flat in time)</text>';
    var pts = [];
    for (var d = 0; d <= dmax; d += 5) pts.push(X(d) + ',' + Y(exp(Math.max(d, 0.1), S.mem)));
    svg += '<polyline points="' + pts.join(' ') + '" style="fill:none;stroke:#ED7100;stroke-width:3"/>';
    svg += '<text x="' + X(dmax) + '" y="' + (Y(emax) + 16) + '" text-anchor="end" style="fill:#ED7100;font-size:12px;font-weight:700">Express (' + S.mem + ' MB, grows with time)</text>';
    var be = (s - P_REQ) / ((Math.ceil(S.mem / 64) * 64 / 1024) * P_GBS);
    if (be > 0 && be <= dmax){
      svg += '<line x1="' + X(be) + '" y1="' + y0 + '" x2="' + X(be) + '" y2="' + y1 + '" style="stroke:var(--muted);stroke-dasharray:4 4"/>';
      svg += '<text x="' + (X(be) + 4) + '" y="' + (y1 + 12) + '" style="fill:var(--muted);font-size:11px">break-even about ' + Math.round(be) + ' s</text>';
    }
    var d0 = DUR[S.di];
    if (d0 <= dmax) svg += '<circle cx="' + X(d0) + '" cy="' + Y(exp(d0, S.mem)) + '" r="6" style="fill:#ED7100;stroke:var(--card);stroke-width:2"/>';
    return {svg:'<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:760px" role="img" aria-label="Cost per execution against duration">' + svg + '</svg>', be:be};
  }
  function draw(){
    var d = DUR[S.di], n = EXE[S.ei][0], cs = std(S.t), ce = exp(d, S.mem);
    $('[data-v="t"]', el).textContent = S.t;
    $('[data-v="d"]', el).textContent = fmtD(d);
    $('[data-v="e"]', el).textContent = EXE[S.ei][1];
    $('input[data-k="t"]', el).value = S.t;
    $('input[data-k="di"]', el).value = S.di;
    $('input[data-k="ei"]', el).value = S.ei;
    $('select[data-k="mem"]', el).value = S.mem;
    $('input[data-k="need"]', el).checked = S.need;
    var c = chart();
    var block = d > MAXS ? 'Express executions stop at <b>5 minutes</b>, so this workflow can only run as Standard.' : (S.need ? 'Callbacks (task tokens) and job-run (.sync) patterns need Standard, whatever the price.' : '');
    var verdict;
    if (block) verdict = '<b style="color:var(--bad)">Standard only.</b> ' + block;
    else if (ce < cs) verdict = '<b style="color:var(--ok)">Express is cheaper</b>, about ' + (cs / ce >= 10 ? Math.round(cs / ce) : (cs / ce).toFixed(1)) + ' times. Each extra state costs Standard money; Express pays only for the ' + fmtD(d) + ' it runs. Check the at-least-once semantics: the steps must be idempotent.';
    else verdict = '<b style="color:#E7157B">Standard is cheaper</b>, about ' + (ce / cs).toFixed(1) + ' times. Express pays for every second, including waiting, while Standard pays only for its ' + S.t + ' transitions.';
    function card(name, per, col, off){
      return '<div style="flex:1;min-width:200px;border:2px solid ' + col + ';border-radius:10px;padding:8px 10px' + (off ? ';opacity:.45' : '') + '"><div style="font-weight:700">' + name + '</div>' +
        '<div class="small" style="color:var(--muted)">per execution</div><div style="font-weight:700">' + usd(per) + '</div>' +
        '<div class="small" style="color:var(--muted);margin-top:4px">per month at ' + EXE[S.ei][1] + ' executions</div><div style="font-weight:700">' + usd(per * n) + '</div></div>';
    }
    $('.d4s12-out', el).innerHTML = c.svg +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px">' + card('Standard: ' + S.t + ' x 0.000025', cs, '#E7157B', false) + card('Express: 0.000001 + duration x GB x 0.00001667', ce, '#ED7100', !!block) + '</div>' +
      '<div style="margin-top:8px;padding:8px 10px;border-radius:8px;background:var(--tint-p);font-size:.9rem">' + verdict +
      (c.be > 0 ? ' Break-even for ' + S.t + ' transitions at ' + S.mem + ' MB: about <b>' + Math.round(c.be) + ' s</b>' + (c.be > MAXS ? ' (beyond the 5-minute Express limit, so Express wins whenever it is allowed)' : '') + '.' : '') + '</div>' +
      '<div class="small" style="margin-top:6px;color:var(--muted)">Illustrative: us-east-1 list prices read Dec 2026, free tiers and Express volume discounts ignored. Work done by the tasks themselves (Lambda, ECS) is billed separately and is the same for both types.</div>';
  }
  el.innerHTML = '<div class="anim-h"><b>&#9654; Step Functions Standard vs Express: find the break-even</b></div><div class="stage">' +
    '<div class="small" style="margin-bottom:6px">Try: ' + PRE.map(function(p, i){ return '<button class="btn sm" data-p="' + i + '">' + esc(p[0]) + '</button>'; }).join(' ') + '</div>' +
    '<div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-end;font-size:.9rem">' +
      '<label>State transitions per execution: <b data-v="t"></b><br><input type="range" min="1" max="50" step="1" data-k="t" style="width:200px"></label>' +
      '<label>Duration per execution: <b data-v="d"></b><br><input type="range" min="0" max="' + (DUR.length - 1) + '" step="1" data-k="di" style="width:200px"></label>' +
      '<label>Executions per month: <b data-v="e"></b><br><input type="range" min="0" max="' + (EXE.length - 1) + '" step="1" data-k="ei" style="width:160px"></label>' +
      '<label>Express memory<br><select data-k="mem"><option value="64">64 MB</option><option value="128">128 MB</option><option value="256">256 MB</option><option value="512">512 MB</option></select></label>' +
      '<label><input type="checkbox" data-k="need"> needs a callback or .sync</label></div>' +
    '<div class="d4s12-out"></div></div>';
  $$('input[type="range"][data-k]', el).forEach(function(i){ i.addEventListener('input', function(){ S[i.getAttribute('data-k')] = +i.value; draw(); }); });
  $('select[data-k="mem"]', el).addEventListener('change', function(){ S.mem = +this.value; draw(); });
  $('input[data-k="need"]', el).addEventListener('change', function(){ S.need = this.checked; draw(); });
  $$('button[data-p]', el).forEach(function(b){ b.addEventListener('click', function(){ var p = PRE[+b.getAttribute('data-p')][1]; for (var k in p) S[k] = p[k]; draw(); }); });
  draw();
})();
