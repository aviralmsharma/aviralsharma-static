/* ---------- d4s09: illustrative AI cost calculator (relative multipliers only) ---------- */
(function(){
  var el = document.getElementById('a-d4s09-calc');
  if (!el) return;
  var S = {req:20000, inTok:3000, outTok:400, ratio:5, prefix:70, hit:80, ttl:'5m', batch:0, tier:'std', prof:'geo', usd:''};
  var TIER = {std:['Standard', 1], flex:['Flex (50% off where stated)', 0.5], pri:['Priority (75% premium where stated)', 1.75]};
  var PRE = [
    ['Support chat, long system prompt', {req:20000, inTok:3000, outTok:400, prefix:70, hit:80, ttl:'5m', batch:0, tier:'std', prof:'geo'}],
    ['Nightly summarization', {req:50000, inTok:6000, outTok:600, prefix:10, hit:0, ttl:'5m', batch:100, tier:'std', prof:'geo'}],
    ['Agent background steps', {req:80000, inTok:2000, outTok:300, prefix:50, hit:60, ttl:'5m', batch:0, tier:'flex', prof:'glob'}],
    ['Sparse traffic, 1-hour cache', {req:72, inTok:20000, outTok:500, prefix:90, hit:66, ttl:'1h', batch:0, tier:'std', prof:'geo'}]
  ];
  function num(v, lo, hi){ v = parseFloat(v); if (isNaN(v)) v = lo; return Math.min(hi, Math.max(lo, v)); }
  function calc(){
    var days = 30, R = S.req * days, I = S.inTok, O = S.outTok, r = S.ratio;
    var g = S.prof === 'glob' ? 0.9 : 1;
    var base = R * (I + r * O);                       // Standard, no cache, no batch, geographic
    var bShare = S.batch / 100, oShare = 1 - bShare;
    var t = TIER[S.tier][1];
    var P = I * S.prefix / 100, rest = I - P, h = S.hit / 100;
    var w = S.ttl === '1h' ? 2 : 1.25;
    // on-demand part: non-prefix input at 1x, prefix read 0.1x on hits, write w on misses, output r
    var odIn = R * oShare * rest * t * g;
    var odCache = R * oShare * P * (h * 0.1 + (1 - h) * w) * t * g;
    var odOut = R * oShare * O * r * t * g;
    // batch part: 50% off, no caching
    var bIn = R * bShare * I * 0.5 * g, bOut = R * bShare * O * r * 0.5 * g;
    var tot = odIn + odCache + odOut + bIn + bOut;
    return {base:base, tot:tot, parts:[['Input (uncached)', odIn, '#527FFF'], ['Prefix: cache reads and writes', odCache, '#01A88D'], ['Output', odOut, '#ED7100'], ['Batch input + output', bIn + bOut, '#8C4FFF']], tok:R * (I + O)};
  }
  function field(k, label, min, max, step){
    return '<label style="display:block;font-size:.84rem;margin:4px 0">' + label + '<br><input type="number" data-k="' + k + '" value="' + esc(String(S[k])) + '" min="' + min + '" max="' + max + '" step="' + step + '" style="width:100%;max-width:170px"></label>';
  }
  function sel(k, label, opts){
    return '<label style="display:block;font-size:.84rem;margin:4px 0">' + label + '<br><select data-k="' + k + '" style="max-width:100%">' + opts.map(function(o){ return '<option value="' + o[0] + '"' + (S[k] === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>';
  }
  function fmt(n){ return Math.round(n).toLocaleString('en-US'); }
  function draw(){
    var c = calc(), pct = c.base ? 100 * c.tot / c.base : 0;
    var bars = c.parts.map(function(p){
      var wv = c.base ? Math.max(0, 100 * p[1] / c.base) : 0;
      return '<div style="display:flex;align-items:center;gap:8px;margin:3px 0;font-size:.82rem"><span style="width:190px">' + esc(p[0]) + '</span><span style="flex:1;background:var(--soft);border-radius:4px;height:12px;position:relative"><span style="position:absolute;left:0;top:0;bottom:0;width:' + Math.min(100, wv).toFixed(1) + '%;background:' + p[2] + ';border-radius:4px"></span></span><span style="width:60px;text-align:right">' + wv.toFixed(1) + '%</span></div>';
    }).join('');
    var usd = parseFloat(S.usd), money = '';
    if (!isNaN(usd) && usd > 0){
      money = '<div class="small" style="margin-top:4px">With your input price of $' + usd + ' per 1M input tokens: baseline about $' + fmt(c.base / 1e6 * usd) + ' per month, this mix about $' + fmt(c.tot / 1e6 * usd) + '.</div>';
    }
    var col = pct <= 100 ? 'var(--ok)' : 'var(--bad)';
    el.innerHTML = '<div class="anim-h"><b>&#9654; AI cost calculator (illustrative, relative to a baseline)</b></div><div class="stage">' +
      '<div class="small" style="margin-bottom:6px">Try: ' + PRE.map(function(p, i){ return '<button class="btn sm" data-p="' + i + '">' + esc(p[0]) + '</button>'; }).join(' ') + '</div>' +
      '<div style="display:flex;gap:14px;flex-wrap:wrap">' +
        '<div style="flex:1;min-width:180px">' + field('req', 'Requests per day', 1, 100000000, 1) + field('inTok', 'Input tokens per request', 1, 1000000, 1) + field('outTok', 'Output tokens per request', 1, 200000, 1) + field('ratio', 'Output price / input price (assumed, read your model row)', 1, 20, 0.5) + '</div>' +
        '<div style="flex:1;min-width:180px">' + field('prefix', 'Cacheable prefix, % of input', 0, 100, 5) + field('hit', 'Cache hit rate, %', 0, 100, 5) + sel('ttl', 'Cache TTL', [['5m', '5 minutes (write 1.25x)'], ['1h', '1 hour (write 2x)']]) + field('batch', 'Share of requests in batch, %', 0, 100, 5) + '</div>' +
        '<div style="flex:1;min-width:180px">' + sel('tier', 'Tier for on-demand requests', [['std', TIER.std[0]], ['flex', TIER.flex[0]], ['pri', TIER.pri[0]]]) + sel('prof', 'Inference profile', [['geo', 'Geographic or in-Region (standard price)'], ['glob', 'Global (about 10% cheaper)']]) + field('usd', 'Optional: your input price, $ per 1M tokens', 0, 1000, 0.01) + '</div>' +
      '</div>' +
      '<div class="pop" style="margin-top:10px;border:1px solid var(--line2);border-radius:10px;padding:8px 10px;background:var(--card)">' +
        '<div style="font-size:1.05rem"><b>Monthly cost: <span style="color:' + col + '">' + pct.toFixed(0) + '%</span> of baseline</b> <span class="small" style="color:var(--muted)">(baseline: same traffic, Standard, no caching, no batch, geographic; ' + fmt(c.tok) + ' tokens per 30 days)</span></div>' +
        bars + money + '</div>' +
      '<div class="small" style="margin-top:8px;color:var(--muted)">Multipliers used: batch 0.5, Flex 0.5, Priority 1.75 (only on models whose pricing page states them), global 0.9, cache read 0.1x, cache write 1.25x or 2x (Claude Sonnet 5 and Opus 5). Caching applies to on-demand only. For illustration the multipliers are simply multiplied together, and the tier multiplier is applied to cache prices too; real prices differ per model and Region. Check the Bedrock pricing page before quoting a number.</div>' +
      '</div>';
    $$('input[data-k], select[data-k]', el).forEach(function(i){
      i.addEventListener('change', function(){
        var k = i.getAttribute('data-k');
        if (i.tagName === 'SELECT') S[k] = i.value;
        else if (k === 'usd') S.usd = i.value;
        else S[k] = num(i.value, +i.min, +i.max);
        draw();
      });
    });
    $$('button[data-p]', el).forEach(function(b){ b.addEventListener('click', function(){ var p = PRE[+b.getAttribute('data-p')][1]; for (var k in p) S[k] = p[k]; draw(); }); });
  }
  draw();
})();
