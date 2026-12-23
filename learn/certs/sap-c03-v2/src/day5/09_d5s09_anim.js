/* ---------- d5s09: an FIS AZ power interruption experiment, step by step ---------- */
(function(){
  var AZ = ['us-east-1a', 'us-east-1b', 'us-east-1c'];
  Anim('a-d5s09-fis', {
    title:'FIS experiment: AZ Availability: Power Interruption on a statically stable web tier',
    intro:'Checkout runs behind an ALB on an Auto Scaling group across three AZs. Peak needs <b>8</b> instances, so the group runs <b>12</b> (4 per AZ, 50 percent overprovisioned). Stop condition: CloudWatch alarm <code>checkout-5xx-high</code>. Hypothesis: losing us-east-1a keeps the 5xx rate under the alarm and steady state returns within 5 minutes. (All numbers in this story are an example.) Press <b>Step</b>.',
    init:function(){
      return {t:'T-10 min', inst:[{run:4, stop:0, fail:0}, {run:4, stop:0, fail:0}, {run:4, stop:0, fail:0}], down:-1, shift:false,
        err:'0.1%', errk:'g', alarm:'OK', rec:'-', phase:'Steady state measured', hl:null, ev:[]};
    },
    steps:[
      {c:'<b>Steady state</b> is measured before anything is injected: 5xx rate about 0.1 percent, p99 latency normal, orders per minute normal. Without this baseline you cannot say later whether the system recovered.',
       f:function(s){ s.hl = 'm'; s.ev.push({t:'T-10 baseline: 5xx 0.1%, alarm OK', c:'n'}); }},
      {c:'<b>T+0</b> The experiment starts. FIS stops the 4 tagged instances in us-east-1a, injects insufficient-capacity errors for launches there (instances and the Auto Scaling group), and cuts subnet connectivity in that AZ for 2 minutes.',
       f:function(s){ s.t = 'T+0'; s.down = 0; s.inst[0] = {run:0, stop:4, fail:0}; s.phase = 'Fault injected'; s.hl = 'az0'; s.err = '3.5%'; s.errk = 'y';
         s.ev.push({t:'T+0 aws:ec2:stop-instances x4 (1a)', c:'r'}); s.ev.push({t:'T+0 aws:ec2:asg-insufficient-instance-capacity-error (1a)', c:'r'}); s.ev.push({t:'T+0 aws:network:disrupt-connectivity 2 min (1a subnets)', c:'r'}); }},
      {p:'In-flight requests to us-east-1a fail and the 5xx rate jumps. Will the stop condition end the experiment?',
       c:'<b>No.</b> ALB health checks fail on the 1a targets within moments and the ALB sends all traffic to 1b and 1c. The 8 instances there were already sized for peak, so the spike lasts about a minute and never breaches the alarm (5xx above 5 percent for 3 consecutive minutes). The alarm stays <b>OK</b>.',
       f:function(s){ s.t = 'T+1'; s.err = '1.2%'; s.errk = 'y'; s.alarm = 'OK'; s.hl = 'm'; s.ev.push({t:'T+1 ALB: 1a targets unhealthy, traffic to 1b and 1c', c:'n'}); }},
      {p:'The Auto Scaling group sees 4 stopped instances. Where do the replacements go?',
       c:'Stopped instances fail their health checks, so the group terminates and replaces them. Launches in 1a fail with the injected insufficient-capacity error, so the group launches in <b>1b and 1c</b>. Note the order: customers had recovered <b>before</b> any replacement was running. That is static stability.',
       f:function(s){ s.t = 'T+3'; s.inst[0] = {run:0, stop:0, fail:4}; s.inst[1] = {run:6, stop:0, fail:0}; s.inst[2] = {run:6, stop:0, fail:0}; s.err = '0.1%'; s.errk = 'g'; s.rec = '3 min'; s.phase = 'Steady state restored'; s.hl = 'az1';
         s.ev.push({t:'T+2 ASG launch in 1a: InsufficientInstanceCapacity (injected)', c:'r'}); s.ev.push({t:'T+3 ASG launched 4 in 1b/1c; 5xx back to 0.1%', c:'g'}); s.ev.push({t:'Recovery time recorded: 3 min (target 5)', c:'g'}); }},
      {c:'<b>T+5</b> The scenario\'s recovery action <code>aws:arc:start-zonal-autoshift</code> shifts traffic away from 1a for autoshift-enabled resources for the rest of the outage, as AWS would in a real event. Here the ALB had already drained 1a, so nothing changes for customers.',
       f:function(s){ s.t = 'T+5'; s.shift = true; s.hl = 'az0'; s.ev.push({t:'T+5 aws:arc:start-zonal-autoshift (1a)', c:'n'}); }},
      {c:'<b>T+30</b> Outage symptoms end and 30 minutes of recovery symptoms begin. FIS would restart the instances it stopped, but the group already terminated them (the action allows that), and launches in 1a work again. The group later <b>rebalances</b> toward 4 per AZ.',
       f:function(s){ s.t = 'T+30'; s.shift = false; s.down = -1; s.inst[0] = {run:2, stop:0, fail:0}; s.inst[1] = {run:5, stop:0, fail:0}; s.inst[2] = {run:5, stop:0, fail:0}; s.phase = 'Recovery phase'; s.hl = 'az0'; s.ev.push({t:'T+30 power symptoms end; rebalancing to 1a', c:'n'}); }},
      {c:'<b>T+60</b> The experiment completes. The hypothesis held: no alarm, recovery in 3 minutes against a 5-minute target. The report and logs go to the team; the template joins the release pipeline as a regression test. Had the alarm fired, FIS would have <b>stopped</b> the experiment for good, and the stop itself would be the finding.',
       f:function(s){ s.t = 'T+60'; s.inst = [{run:4, stop:0, fail:0}, {run:4, stop:0, fail:0}, {run:4, stop:0, fail:0}]; s.phase = 'Completed: hypothesis held'; s.hl = 'm'; s.ev.push({t:'T+60 experiment completed', c:'g'}); }}
    ],
    render:function(s, el){
      function boxes(x){
        var out = '';
        for (var i = 0; i < x.run; i++) out += '<span style="display:inline-block;width:18px;height:18px;margin:2px;border-radius:4px;background:#ED7100"></span>';
        for (var j = 0; j < x.stop; j++) out += '<span style="display:inline-block;width:18px;height:18px;margin:2px;border-radius:4px;border:2px solid var(--bad);background:var(--tint-r)"></span>';
        for (var k = 0; k < x.fail; k++) out += '<span title="launch failed" style="display:inline-block;width:18px;height:18px;margin:2px;border-radius:4px;border:2px dashed var(--bad)"></span>';
        return out || '<span class="small" style="color:var(--muted)">no instances</span>';
      }
      var cols = AZ.map(function(n, i){
        var dn = s.down === i;
        var bd = dn ? '2px solid var(--bad)' : '1px solid var(--line2)';
        var bg = dn ? 'var(--tint-r)' : 'var(--card)';
        var tag = dn ? '<span class="chip" style="background:var(--tint-r);color:var(--bad)">power interrupted</span>' : '<span class="chip" style="background:var(--tint-g);color:var(--ok)">healthy</span>';
        if (s.shift && i === 0) tag += ' <span class="chip">zonal autoshift</span>';
        return '<div class="' + (s.hl === 'az' + i ? 'pop' : '') + '" style="flex:1;min-width:150px;border:' + bd + ';background:' + bg + ';border-radius:10px;padding:8px"><b>' + n + '</b><div style="margin:4px 0">' + tag + '</div><div>' + boxes(s.inst[i]) + '</div><div class="small" style="color:var(--muted)">' + s.inst[i].run + ' running</div></div>';
      }).join('');
      var total = s.inst[0].run + s.inst[1].run + s.inst[2].run;
      var ekc = s.errk === 'g' ? 'var(--ok)' : s.errk === 'y' ? 'var(--warn)' : 'var(--bad)';
      var metrics = '<div class="' + (s.hl === 'm' ? 'pop' : '') + '" style="background:var(--card);border:1px solid var(--line2);border-radius:10px;padding:8px 10px"><b>' + esc(s.t) + ' &middot; ' + esc(s.phase) + '</b>' +
        '<div class="kv" style="margin-top:6px"><b>ALB 5xx rate</b><span style="color:' + ekc + '">' + s.err + '</span>' +
        '<b>Stop condition alarm</b><span style="color:' + (s.alarm === 'OK' ? 'var(--ok)' : 'var(--bad)') + '">' + s.alarm + '</span>' +
        '<b>Running instances</b><span>' + total + ' (peak needs 8)</span>' +
        '<b>Measured recovery time</b><span>' + s.rec + '</span></div></div>';
      var col = {g:'var(--ok)', r:'var(--bad)', n:'var(--muted)'};
      var log = s.ev.length ? s.ev.slice(-7).map(function(e, i, a){ return '<div class="' + (i === a.length - 1 ? 'pop' : '') + '" style="font-family:var(--mono);font-size:.76rem;color:' + col[e.c] + '">' + esc(e.t) + '</div>'; }).join('') : '<div class="small" style="color:var(--muted)">no events yet</div>';
      el.innerHTML = '<div style="text-align:center;margin-bottom:6px"><span class="chip" style="background:#8C4FFF;color:#fff">Application Load Balancer</span></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">' + cols + '</div>' +
        '<div class="two">' + metrics + '<div style="background:var(--card);border:1px solid var(--line2);border-radius:10px;padding:8px 10px"><b>FIS experiment log (latest)</b><div style="margin-top:6px">' + log + '</div></div></div>';
    }
  });
})();

/* ---------- d5s09: sharding vs shuffle sharding blast radius ---------- */
(function(){
  var el = document.getElementById('a-d5s09-shuffle');
  if (!el) return;
  var N = 8, K = 2;
  function comb(n, k){ var r = 1; for (var i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); }
  function draw(){
    var shards = Math.floor(N / K);
    var combos = comb(N, K);
    var pctFixed = (100 / shards);
    var pctShuffle = (100 / combos);
    function opts(list, cur, attr){ return list.map(function(v){ return '<button class="btn sm' + (v === cur ? ' pri' : '') + '" ' + attr + '="' + v + '" style="margin:2px">' + v + '</button>'; }).join(''); }
    var workers = '';
    for (var i = 1; i <= N; i++) {
      var bad = i <= K;
      workers += '<span style="display:inline-block;min-width:26px;padding:3px 0;margin:2px;text-align:center;border-radius:5px;font-size:.78rem;' + (bad ? 'background:var(--tint-r);border:2px solid var(--bad)' : 'background:var(--soft);border:1px solid var(--line2)') + '">w' + i + '</span>';
    }
    el.innerHTML = '<div class="anim-h"><b>&#9654; Blast radius: fixed shards vs shuffle shards</b></div><div class="stage">' +
      '<div style="margin-bottom:6px">Workers: ' + opts([4, 6, 8, 12, 16], N, 'data-n') + '</div>' +
      '<div style="margin-bottom:8px">Workers per customer (shard size): ' + opts([2, 3, 4], K, 'data-k') + '</div>' +
      '<div style="margin-bottom:8px">' + workers + '<div class="small" style="color:var(--muted)">A poison customer breaks the workers it is assigned to (red).</div></div>' +
      '<div class="two">' +
      '<div class="flash" style="border:1px solid var(--line2);border-radius:10px;padding:8px 10px;background:var(--tint-y)"><b>Fixed sharding</b><div>' + shards + ' shards of ' + K + '</div><div>Customers fully down: about <b>' + pctFixed.toFixed(1) + '%</b> (everyone on the same shard)</div></div>' +
      '<div class="flash" style="border:1px solid var(--line2);border-radius:10px;padding:8px 10px;background:var(--tint-g)"><b>Shuffle sharding</b><div>' + combos + ' possible combinations of ' + K + '</div><div>Customers with the identical shard: about <b>' + pctShuffle.toFixed(pctShuffle < 1 ? 2 : 1) + '%</b>; customers sharing some workers keep at least one healthy worker if they retry</div></div>' +
      '</div></div><div class="cap">The Builders\' Library example is 8 workers and shards of 2: 4 fixed shards (25% impact) versus 28 shuffle shards (about 1/28). Route 53 assigns each domain 4 of 2,048 virtual name servers.</div>';
  }
  el.addEventListener('click', function(e){
    var b = e.target.closest('[data-n]');
    if (b) { N = +b.getAttribute('data-n'); if (K >= N) K = 2; draw(); return; }
    var k = e.target.closest('[data-k]');
    if (k) { K = +k.getAttribute('data-k'); draw(); }
  });
  draw();
})();
