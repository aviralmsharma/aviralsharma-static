/* ---------- d5s13: pick a deployment strategy, watch traffic shift and an alarm roll it back ---------- */
(function(){
  var el = document.getElementById('a-d5s13-shift'); if (!el) return;
  var N = 12;
  var S = {
    all:{n:'All at once', sched:[100,100,100,100,100,100,100,100,100,100,100,100], rb:'manual',
         note:'Every user gets v2 at once. Nothing shifts traffic back, so the team redeploys v1 by hand after noticing the alarm.'},
    roll:{n:'Rolling + circuit breaker + deployment alarm', sched:[25,50,75,100,100,100,100,100,100,100,100,100], rb:'roll',
         note:'Tasks are replaced in batches. The <b>circuit breaker</b> does not fire: v2 tasks are healthy, they just return errors. The <b>deployment alarm</b> fails the deployment and ECS rolls back batch by batch.'},
    bg:{n:'Blue/green', sched:[0,0,100,100,100,100,100,100,100,100,100,100], test:2, rb:'instant',
         note:'Green first gets <b>test traffic</b> only while a lifecycle hook runs smoke tests (this bug shows only under real traffic, so they pass). Then all production traffic moves; blue keeps running for the bake time, so the switch back is instant.'},
    can:{n:'Canary 10%', sched:[10,10,10,10,10,100,100,100,100,100,100,100], rb:'instant',
         note:'Only 10% of requests reach v2 during the canary bake time. The alarm fires inside that window and traffic returns to v1 at once.'},
    lin:{n:'Linear 10% per step', sched:[10,20,30,40,50,60,70,80,90,100,100,100], rb:'instant',
         note:'Exposure grows by 10% each step. The alarm fires early, but more users were exposed than with the canary.'}
  };
  var st = {k:'can', bug:true, t:-1, run:false, share:[], phase:'', alarmAt:-1, rbAt:-1, timer:null};
  function sim(){
    var c = S[st.k], share = [], bad = 0, alarmAt = -1, rbAt = -1, cur = 0, rolling = false, manualAt = -1;
    for (var t = 0; t < N; t++) {
      if (rbAt < 0) cur = c.sched[t];
      else if (c.rb === 'instant') cur = 0;
      else if (c.rb === 'roll' || (c.rb === 'manual' && t >= manualAt)) cur = Math.max(0, cur - (c.rb === 'roll' ? 25 : 50));
      share.push(cur);
      if (st.bug && cur > 0) bad++; else bad = 0;
      if (st.bug && alarmAt < 0 && bad >= 2) { alarmAt = t; rbAt = t; if (c.rb === 'manual') manualAt = t + 4; }
    }
    return {share:share, alarmAt:alarmAt};
  }
  function exposure(sh, upto){ var e = 0; for (var i = 0; i <= upto && i < sh.length; i++) e += sh[i]; return e; }
  function draw(){
    var c = S[st.k], r = sim();
    var btns = Object.keys(S).map(function(k){ return '<button class="btn sm' + (st.k === k ? ' pri' : '') + '" data-k="' + k + '" style="margin:0 6px 4px 0">' + S[k].n + '</button>'; }).join('');
    var bugB = '<div class="seg" style="margin:4px 0 8px"><button data-bug="1" style="' + (st.bug ? 'background:var(--accent);color:#fff' : '') + '">v2 has a bug (5xx under real traffic)</button><button data-bug="0" style="' + (!st.bug ? 'background:var(--accent);color:#fff' : '') + '">v2 is healthy</button></div>';
    var shown = st.t;
    var bars = '<div style="display:flex;gap:4px;align-items:flex-end;height:120px;border-bottom:1px solid var(--line2);margin-top:8px">';
    for (var i = 0; i < N; i++) {
      var v = r.share[i], on = i <= shown;
      var col = !on ? 'var(--soft2)' : (st.bug && v > 0 ? 'var(--bad)' : 'var(--ok)');
      var testOnly = c.test && i < c.test && on;
      bars += '<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:100%" title="tick ' + (i + 1) + '">' +
        '<div class="' + (i === shown ? 'pop' : '') + '" style="height:' + (on ? Math.max(v, testOnly ? 6 : 0) : 100) + '%;background:' + (testOnly ? 'var(--warn)' : col) + ';border-radius:4px 4px 0 0;opacity:' + (on ? 1 : .35) + '"></div></div>';
    }
    bars += '</div><div class="small" style="display:flex;justify-content:space-between;color:var(--muted)"><span>start</span><span>share of production traffic on v2, per minute</span><span>end</span></div>';
    var cur = shown >= 0 ? r.share[Math.min(shown, N - 1)] : 0;
    var alarm = st.bug && r.alarmAt >= 0 && shown >= r.alarmAt;
    var status = '<div class="kv" style="margin-top:8px"><b>Traffic now</b><span>v1 ' + (100 - cur) + '% &middot; v2 ' + cur + '%' + (c.test && shown >= 0 && shown < c.test ? ' (green on test listener only)' : '') + '</span>' +
      '<b>5xx alarm</b><span style="color:' + (alarm ? 'var(--bad)' : 'var(--ok)') + ';font-weight:700">' + (alarm ? 'ALARM at minute ' + (r.alarmAt + 1) : 'OK') + '</span>' +
      '<b>Exposure so far</b><span>' + (st.bug ? exposure(r.share, shown) + ' traffic-percent-minutes on the bad version' : 'none, v2 is healthy') + '</span></div>';
    var done = shown >= N - 1;
    var cap = '<div class="pop" style="margin-top:8px;padding:8px 10px;border-radius:8px;font-size:.88rem;background:' + (done ? (st.bug ? 'var(--tint-y)' : 'var(--tint-g)') : 'var(--soft)') + '">' +
      (shown < 0 ? 'Pick a strategy and press <b>Deploy v2</b>. Each bar is one minute.' :
       !done ? 'Deploying with <b>' + c.n + '</b>...' :
       st.bug ? c.note + ' Total exposure: <b>' + exposure(r.share, N - 1) + '</b> (compare strategies; lower is better).' :
       'v2 is healthy, so every strategy ends at 100% v2. Canary and linear simply take longer; blue/green needed double capacity for the switch.') + '</div>';
    el.innerHTML = '<div class="anim-h"><b>&#9654; Deployment strategy simulator: traffic shift and alarm rollback</b></div><div class="stage">' +
      '<div>' + btns + '</div>' + bugB + '<div><button class="btn pri" data-a="go">' + (st.run ? 'Deploying...' : 'Deploy v2') + '</button></div>' + bars + status + cap + '</div>';
  }
  function stop(){ if (st.timer) { clearInterval(st.timer); st.timer = null; } st.run = false; }
  el.addEventListener('click', function(e){
    var b = e.target.closest('button'); if (!b) return;
    if (b.getAttribute('data-k')) { stop(); st.k = b.getAttribute('data-k'); st.t = -1; draw(); return; }
    if (b.getAttribute('data-bug')) { stop(); st.bug = b.getAttribute('data-bug') === '1'; st.t = -1; draw(); return; }
    if (b.getAttribute('data-a') === 'go') {
      stop(); st.t = -1; st.run = true; draw();
      st.timer = setInterval(function(){ st.t++; if (st.t >= N - 1) { st.t = N - 1; stop(); } draw(); }, 550);
    }
  });
  draw();
})();
