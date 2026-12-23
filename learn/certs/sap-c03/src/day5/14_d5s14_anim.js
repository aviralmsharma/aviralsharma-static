/* ---------- d5s14: one slow request, from trace to log line ---------- */
(function(){
  var TID = '1-6767a1b2-3f0c9e1d7a2b4c5d6e7f8a9b';
  Anim('a-d5s14-trace', {
    title:'Trace one slow request across API Gateway, Lambda and DynamoDB',
    intro:'An alarm on the p99 latency of the <b>/orders</b> REST API has fired. API Gateway and Lambda have active tracing on; the function is instrumented with ADOT and writes JSON logs. Press <b>Step</b>.',
    init:function(){ return {hop:0, hdr:false, bars:[], hot:false, ann:false, logs:false, hit:false, hl:''}; },
    steps:[
      {c:'A request enters the <b>API Gateway REST API</b>. As the first traced service, it creates a <b>trace ID</b> and a sampling decision and adds them in the <code>X-Amzn-Trace-Id</code> header. It records its own <b>segment</b>.',
       f:function(s){ s.hop = 1; s.hdr = true; s.bars = [{n:'API Gateway /orders', c:'#8C4FFF', x:0, w:100}]; s.hl = 'gw'; }},
      {c:'API Gateway invokes <b>Lambda</b> and passes the header on. Lambda records a segment for the Lambda service and one for the function; the function\'s ADOT layer joins the <b>same trace ID</b>.',
       f:function(s){ s.hop = 2; s.bars.push({n:'Lambda checkout (function)', c:'#ED7100', x:3, w:95}); s.hl = 'fn'; }},
      {c:'The function calls DynamoDB through an instrumented SDK client. DynamoDB sends no segment, so the client <b>subsegment</b> becomes an <b>inferred DynamoDB node</b> on the trace map. A second subsegment covers the business logic.',
       f:function(s){ s.hop = 3; s.bars.push({n:'DynamoDB Query orders (subsegment)', c:'#527FFF', x:8, w:84}); s.bars.push({n:'price and build response', c:'#ED7100', x:93, w:4}); s.hl = 'db'; }},
      {p:'The whole request took 2,400 ms. Look at the timeline. Which span holds the latency, and which signal could not have told you this?',
       c:'The <b>DynamoDB Query subsegment</b> takes about 2,000 ms of the 2,400 ms; API Gateway and the function code add little. The <b>metric</b> only said p99 was high; the <b>trace</b> shows <b>where</b>. It does not yet say <b>why</b> the query is slow.',
       f:function(s){ s.hot = true; s.hl = 'hot'; }},
      {c:'The function added an <b>annotation</b> <code>tenant = t-42</code>. Annotations are indexed, so a filter expression finds that <b>all</b> slow traces belong to the same tenant. One tenant, one query pattern.',
       f:function(s){ s.ann = true; s.hl = 'ann'; }},
      {p:'You have the trace ID. How do you find the log line written during this exact request, without reading the stream by hand?',
       c:'Run <b>Logs Insights</b> on the function\'s log group with <code>filter @message like "' + TID.slice(0, 15) + '"</code>. Every JSON line carries <code>xray_trace_id</code>, and Lambda\'s REPORT line carries <code>XRAY TraceId</code>, so the query returns only this request\'s lines.',
       f:function(s){ s.logs = true; s.hl = 'logs'; }},
      {c:'The matching line explains <b>why</b>: the Query for t-42 read <b>12 pages</b>, because the code filters on a non-key attribute instead of using the sort key. Fix: a key condition (or an index). Metric said <b>that</b>, trace said <b>where</b>, log said <b>why</b>.',
       f:function(s){ s.hit = true; s.hl = 'hit'; }}
    ],
    render:function(s, el){
      function tile(name, col, on, key){
        return '<div class="' + (s.hl === key ? 'pop' : '') + '" style="flex:1;min-width:120px;text-align:center;padding:10px 6px;border-radius:10px;color:#fff;background:' + col + ';opacity:' + (on ? 1 : 0.35) + '"><b>' + name + '</b></div>';
      }
      function arrow(on){ return '<div style="align-self:center;color:var(--muted);opacity:' + (on ? 1 : 0.3) + '">&rarr;</div>'; }
      var flow = '<div style="display:flex;gap:8px;align-items:stretch;flex-wrap:wrap">' +
        '<div style="flex:0 0 70px;text-align:center;padding:10px 4px;border:2px solid var(--line2);border-radius:10px"><b>Client</b></div>' + arrow(s.hop >= 1) +
        tile('API Gateway<br><span style="font-weight:400;font-size:.8rem">REST API</span>', '#8C4FFF', s.hop >= 1, 'gw') + arrow(s.hop >= 2) +
        tile('Lambda<br><span style="font-weight:400;font-size:.8rem">checkout + ADOT</span>', '#ED7100', s.hop >= 2, 'fn') + arrow(s.hop >= 3) +
        tile('DynamoDB<br><span style="font-weight:400;font-size:.8rem">inferred node</span>', '#527FFF', s.hop >= 3, 'db') + '</div>';
      var hdr = s.hdr ? '<div class="small" style="margin-top:8px;padding:6px 8px;border:1px dashed var(--line2);border-radius:6px;overflow-wrap:anywhere"><code>X-Amzn-Trace-Id: Root=' + TID + ';Parent=53995c3f42cd8ad8;Sampled=1</code></div>' : '';
      var tl = '';
      if (s.bars.length){
        tl = '<div style="margin-top:10px;border:1px solid var(--line2);border-radius:8px;padding:8px 10px;background:var(--card)"><div class="small" style="font-weight:700">Trace timeline (0 to 2,400 ms)' + (s.ann ? ' &middot; annotation tenant = t-42' : '') + '</div>' +
          s.bars.map(function(b, i){
            var hotBar = s.hot && i === 2;
            return '<div style="font-size:.78rem;margin-top:6px;color:var(--ink)">' + (hotBar ? '<b>' : '') + esc(b.n) + (hotBar ? ' - about 2,000 ms</b>' : '') + '</div>' +
              '<div style="position:relative;height:14px;margin-top:2px;background:var(--soft);border-radius:4px">' +
              '<div class="' + (hotBar && s.hl === 'hot' ? 'flash' : '') + '" style="position:absolute;top:0;bottom:0;left:' + b.x + '%;width:' + b.w + '%;border-radius:4px;background:' + (hotBar ? 'var(--bad)' : b.c) + ';' + (hotBar ? 'box-shadow:0 0 0 3px var(--tint-r)' : '') + '"></div></div>';
          }).join('') + '</div>';
      }
      var lg = '';
      if (s.logs){
        var q = 'fields @timestamp, @message | filter @message like "' + TID.slice(0, 15) + '" | sort @timestamp asc';
        var lines = [
          {t:'{"level":"INFO","message":"start order","tenant":"t-42","xray_trace_id":"' + TID + '"}', hit:false},
          {t:'{"level":"WARN","message":"query orders","tenant":"t-42","pages":12,"filter":"status (non-key)","ms":1985,"xray_trace_id":"' + TID + '"}', hit:true},
          {t:'REPORT RequestId: 8f50... Duration: 2312 ms ... XRAY TraceId: ' + TID + ' Sampled: true', hit:false}
        ];
        lg = '<div class="' + (s.hl === 'logs' ? 'pop' : '') + '" style="margin-top:10px;border:1px solid var(--line2);border-radius:8px;padding:8px 10px;background:var(--card)"><div class="small" style="font-weight:700">Logs Insights on /aws/lambda/checkout</div><div class="small" style="margin:4px 0"><code>' + esc(q) + '</code></div>' +
          lines.map(function(l){
            var on = l.hit && s.hit;
            return '<div class="' + (on && s.hl === 'hit' ? 'flash' : '') + '" style="font-family:monospace;font-size:.75rem;margin-top:4px;padding:4px 6px;border-radius:4px;overflow-wrap:anywhere;background:' + (on ? 'var(--tint-y)' : 'var(--soft)') + '">' + esc(l.t) + '</div>';
          }).join('') + '</div>';
      }
      var sig = '<div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">' +
        [['Metric: that', true], ['Trace: where', s.hot], ['Log: why', s.hit]].map(function(x){
          return '<span style="padding:3px 10px;border-radius:12px;font-size:.8rem;border:1px solid var(--line2);background:' + (x[1] ? 'var(--tint-g)' : 'var(--soft)') + ';color:' + (x[1] ? 'var(--ink)' : 'var(--muted)') + '">' + x[0] + '</span>';
        }).join('') + '</div>';
      el.innerHTML = flow + hdr + tl + lg + sig;
    }
  });
})();
