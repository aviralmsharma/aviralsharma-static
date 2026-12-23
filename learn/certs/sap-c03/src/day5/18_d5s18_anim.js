/* ---------- d5s18: retry storm simulator - immediate retries vs backoff and jitter (with and without a retry budget) vs a circuit breaker ---------- */
(function(){
  var el = document.getElementById('a-d5s18-storm');
  if (!el) return;
  var N = 40, NEW = 100;
  function cap(t){ return t < 10 ? 0 : (t === 10 ? 40 : (t === 11 ? 70 : 120)); }
  /* modes: imm = retry next tick, up to 5 attempts; bo = backoff with jitter, 3 attempts; quota = bo + retry quota; cb = quota + circuit breaker */
  function sim(mode){
    var out = [], sched = [], tokens = 500, br = {st:'closed', until:-1}, i;
    for (i = 0; i < N + 10; i++) sched.push({});
    for (var t = 0; t < N; t++) {
      var groups = {1: NEW}, k, fastFail = 0, offered = 0;
      for (k in sched[t]) groups[k] = (groups[k] || 0) + sched[t][k];
      var stBefore = br.st;
      if (mode === 'cb') {
        if (br.st === 'open' && t > br.until) br.st = 'half';
        stBefore = br.st;
        if (br.st === 'open') { for (k in groups) fastFail += groups[k]; groups = {}; }
        else if (br.st === 'half') { var all = 0; for (k in groups) all += groups[k]; fastFail += all - 10; groups = {1: 10}; }
      }
      for (k in groups) offered += groups[k];
      var c = cap(t), served;
      if (offered <= c) served = offered; else if (offered > 1.5 * c) served = c * 0.5; else served = c;
      var f = offered ? served / offered : 1, failed = offered - served, gaveUp = 0;
      for (k in groups) {
        var a = +k, n = groups[k], ok = n * f, bad = n - ok;
        if (mode !== 'imm') tokens = Math.min(500, tokens + ok * (a === 1 ? 1 : 5));
        var maxA = mode === 'imm' ? 5 : 3;
        if (a >= maxA || (mode === 'cb' && stBefore === 'half')) { gaveUp += bad; continue; }
        var allow = bad;
        if (mode === 'quota' || mode === 'cb') { allow = Math.min(bad, Math.floor(tokens / 5)); tokens -= allow * 5; gaveUp += bad - allow; }
        if (mode === 'imm') sched[t + 1][a + 1] = (sched[t + 1][a + 1] || 0) + allow;
        else { var w = Math.pow(2, a); for (var d = 1; d <= w; d++) sched[t + d][a + 1] = (sched[t + d][a + 1] || 0) + allow / w; }
      }
      if (mode === 'cb') {
        if (stBefore === 'closed' && offered >= 20 && failed / offered > 0.5) { br.st = 'open'; br.until = t + 2; }
        else if (stBefore === 'half') { if (f >= 0.8) br.st = 'closed'; else { br.st = 'open'; br.until = t + 2; } }
      }
      out.push({t:t, cap:c, off:offered, ok:served, ff:fastFail, st:stBefore, tok:tokens});
    }
    return out;
  }
  var M = {
    imm:{n:'Immediate retries', d:'Each client retries at once, up to 5 attempts, no backoff.',
      why:'Retries pile up during the outage until the dependency is offered 5 times normal traffic. When it comes back at tick 10 the retry load is far above its capacity, so it thrashes and serves only half of what it could. It never climbs out: the trigger is gone but the retries keep it down. This is a <b>metastable failure</b>; only cutting load (shedding, throttling at the edge) would end it.'},
    bo:{n:'Backoff + jitter, no budget', d:'3 attempts, capped exponential backoff with full jitter, but no retry quota.',
      why:'Jitter spreads the retries smoothly in time, so there are no synchronized spikes. But during a sustained outage every request still arrives <b>3 times</b>, so the offered load settles at about 3 times normal, above the recovered capacity, and the dependency stays overloaded. Backoff alone does not cap total load.'},
    quota:{n:'Backoff + jitter + retry quota', d:'SDK standard mode style: backoff with jitter and a token-bucket retry quota (500 tokens, 5 per retry, scaled for the model).',
      why:'In the first tick of the outage the failures drain the quota, so clients <b>stop retrying and fail fast</b>. Offered load stays near normal traffic. When capacity returns, the dependency is over capacity for only a tick or two and is serving all traffic from tick 12. Successes refill the bucket, and retries become available again for the occasional transient error.'},
    cb:{n:'Circuit breaker', d:'Backoff, jitter and quota, plus a breaker: opens when more than 50% of calls fail, waits 2 ticks, then sends 10 probe calls (half-open).',
      why:'The breaker opens in the first tick. While it is open, clients get an <b>immediate</b> error or a fallback and the dependency sees <b>no load</b> at all, apart from small probes every third tick. The first probe after capacity is back succeeds, the breaker closes and full traffic resumes. Users saw fast failures instead of slow timeouts, and the dependency recovered with room to warm up.'}
  };
  var cur = 'imm';
  function draw(){
    var r = sim(cur), W = 680, H = 210, x0 = 40, y0 = 180, maxY = 520, bw = (W - x0 - 10) / N;
    function Y(v){ return y0 - v / maxY * (y0 - 14); }
    var bars = '', capPath = '', okBars = '', marks = '';
    r.forEach(function(p, i){
      var x = x0 + i * bw;
      bars += '<rect x="' + (x + 1).toFixed(1) + '" y="' + Y(p.off).toFixed(1) + '" width="' + (bw - 2).toFixed(1) + '" height="' + (y0 - Y(p.off)).toFixed(1) + '" style="fill:var(--warn);opacity:.55"/>';
      okBars += '<rect x="' + (x + 1).toFixed(1) + '" y="' + Y(p.ok).toFixed(1) + '" width="' + (bw - 2).toFixed(1) + '" height="' + (y0 - Y(p.ok)).toFixed(1) + '" style="fill:var(--ok)"/>';
      capPath += (i ? ' L' : 'M') + x.toFixed(1) + ',' + Y(p.cap).toFixed(1) + ' L' + (x + bw).toFixed(1) + ',' + Y(p.cap).toFixed(1);
      if (cur === 'cb') marks += '<rect x="' + (x + 1).toFixed(1) + '" y="' + (y0 + 4) + '" width="' + (bw - 2).toFixed(1) + '" height="6" style="fill:' + (p.st === 'open' ? 'var(--bad)' : (p.st === 'half' ? 'var(--warn)' : 'var(--ok)')) + '"/>';
    });
    var axis = [0, 100, 200, 300, 400, 500].map(function(v){ return '<line x1="' + x0 + '" y1="' + Y(v) + '" x2="' + (W - 10) + '" y2="' + Y(v) + '" style="stroke:var(--line);stroke-width:.6"/><text x="' + (x0 - 6) + '" y="' + (Y(v) + 4) + '" class="m" text-anchor="end" style="font-size:10px">' + v + '</text>'; }).join('') +
      [0, 10, 20, 30, 39].map(function(t){ return '<text x="' + (x0 + t * bw + bw / 2) + '" y="' + (y0 + 24) + '" class="m" text-anchor="middle" style="font-size:10px">' + t + '</text>'; }).join('') +
      '<rect x="' + x0 + '" y="14" width="' + (10 * bw) + '" height="' + (y0 - 14) + '" style="fill:var(--tint-r);opacity:.35"/><text x="' + (x0 + 5 * bw) + '" y="28" class="m" text-anchor="middle" style="font-size:11px">outage</text>';
    var svg = '<svg viewBox="0 0 ' + W + ' ' + (H + 6) + '" style="width:100%;max-width:' + W + 'px" role="img" aria-label="Offered load, served load and capacity per tick">' + axis + bars + okBars +
      '<path d="' + capPath + '" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-dasharray:5 3"/>' + marks + '</svg>';
    var peak = 0, rec = null, okSum = 0, ffSum = 0;
    r.forEach(function(p){ if (p.t >= 10 && p.off > peak) peak = p.off; okSum += p.ok; ffSum += p.ff; });
    if (peak === 0) r.forEach(function(p){ if (p.off > peak) peak = p.off; });
    for (var t = 10; t < N; t++) { var good = true; for (var u = t; u < N; u++) if (r[u].ok < 0.95 * NEW) { good = false; break; } if (good) { rec = t; break; } }
    var maxOut = 0; r.forEach(function(p){ if (p.t < 10 && p.off > maxOut) maxOut = p.off; });
    var btns = Object.keys(M).map(function(k){ return '<button class="btn sm' + (k === cur ? ' pri' : '') + '" data-m="' + k + '" style="margin:3px">' + M[k].n + '</button>'; }).join('');
    var stats = '<div class="kv"><b>Peak load during outage</b><span>' + Math.round(maxOut) + ' calls per tick (normal traffic is ' + NEW + ')</span>' +
      '<b>Peak load after recovery starts</b><span>' + Math.round(peak) + ' calls per tick vs capacity 120</span>' +
      '<b>Dependency serving all traffic from</b><span style="color:' + (rec === null ? 'var(--bad)' : 'var(--ok)') + '"><b>' + (rec === null ? 'never (in 40 ticks)' : 'tick ' + rec) + '</b></span>' +
      '<b>Requests served in 40 ticks</b><span>' + Math.round(okSum).toLocaleString('en-US') + ' of ' + (N * NEW).toLocaleString('en-US') + (cur === 'cb' ? ' (' + Math.round(ffSum).toLocaleString('en-US') + ' calls failed fast while open)' : '') + '</span></div>';
    var leg = '<div class="legend" style="margin-top:6px"><span><i style="background:var(--warn);opacity:.55"></i>Offered load (new + retries)</span><span><i style="background:var(--ok)"></i>Served</span><span><i style="border:2px dashed var(--ink)"></i>Capacity</span>' + (cur === 'cb' ? '<span><i style="background:var(--bad)"></i>Breaker open</span><span><i style="background:var(--warn)"></i>Half-open</span>' : '') + '</div>';
    el.innerHTML = '<div class="anim-h"><b>&#9654; Retry storm simulator: what clients do decides whether the dependency recovers</b></div>' +
      '<div class="stage"><div class="small" style="color:var(--muted);margin-bottom:6px">Clients send ' + NEW + ' new calls per tick. The dependency is down for ticks 0-9, then comes back at 40, 70 and finally 120 calls per tick. Model of overload: when offered load exceeds 1.5 times capacity, half of the work is wasted on calls that time out. Pick a client behavior:</div>' +
      '<div style="margin-bottom:8px;display:flex;flex-wrap:wrap">' + btns + '</div>' +
      '<div style="background:var(--soft);border:1px solid var(--line2);border-radius:8px;padding:6px 10px;margin-bottom:8px"><b>' + M[cur].n + ':</b> ' + M[cur].d + '</div>' +
      svg + leg +
      '<div class="two" style="margin-top:8px"><div style="background:var(--card);border:1px solid var(--line2);border-radius:10px;padding:10px">' + stats + '</div>' +
      '<div class="flash" style="background:var(--card);border:1px solid var(--line2);border-radius:10px;padding:10px;font-size:.92rem"><b>What happened</b><div style="margin-top:4px">' + M[cur].why + '</div></div></div></div>' +
      '<div class="cap">A teaching model, not a benchmark: the numbers are illustrative. The shape is the lesson: unbounded retries keep a recovered dependency down; a retry budget or a breaker removes the extra load.</div>';
  }
  el.addEventListener('click', function(e){
    var b = e.target.closest('[data-m]');
    if (b) { cur = b.getAttribute('data-m'); draw(); }
  });
  draw();
})();
