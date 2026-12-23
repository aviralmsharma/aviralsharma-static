/* ---------- d5s06: an ARC Region switch plan executing ---------- */
(function(){
  Anim('a-d5s06-rs', {
    title:'ARC Region switch: an ungraceful failover from us-east-1 to us-west-2',
    intro:'Warm standby: <b>us-east-1</b> serves all users; <b>us-west-2</b> runs at 15% with an Aurora Global Database secondary. The plan is replicated to both Regions. Press <b>Step</b>.',
    init:function(){ return {st:['wait','wait','wait','wait','wait'], cur:-1, aCap:100, bCap:15, aDown:false, prim:'A', lost:false, rc:{A:'On', B:'Off'}, dns:'A', mode:'', eval:true, note:'Plan evaluation: no findings (runs at least every 30 minutes)', bad:false, hl:''}; },
    steps:[
      {c:'Steady state. <b>Plan evaluation</b> has checked the plan\'s resources and permissions in both Regions with no findings. Routing control for us-east-1 is <b>On</b>, for us-west-2 <b>Off</b>; Route 53 failover records follow the routing control health checks.', f:function(s){ s.hl = 'plan'; }},
      {c:'<b>us-east-1 is impaired</b>: error alarms fire and the primary is unreachable. The on-call lead declares a disaster and starts the plan <b>from us-west-2</b>, the Region being activated, choosing <b>ungraceful</b> execution. Nothing in the run needs us-east-1 to answer.', f:function(s){ s.aDown = true; s.mode = 'ungraceful'; s.note = 'Execution started in us-west-2: activate us-west-2 (ungraceful)'; s.bad = true; s.hl = 'A'; }},
      {p:'Predict: step 1 scales compute in us-west-2. Why does the plan do this <b>before</b> touching the database or traffic?', c:'So that capacity is ready when users arrive. The EC2 Auto Scaling and ECS service scaling blocks run <b>in parallel</b> and size us-west-2 to a percentage of us-east-1\'s <b>peak over the last 24 hours</b> (here 100%), then wait until tasks are healthy in their target groups. Capacity is <b>not guaranteed</b>: critical apps reserve it.', f:function(s){ s.st[0] = 'done'; s.cur = 0; s.bCap = 100; s.bad = false; s.note = 'Step 1 done: us-west-2 compute at 100% of the source peak'; s.hl = 'B'; }},
      {p:'Predict: in this <b>ungraceful</b> run, does the Aurora Global Database block do a switchover or a failover, and what happens to the last writes?', c:'A <b>failover</b>. A switchover would wait for us-west-2 to be fully synchronized, which cannot happen while us-east-1 is down. Failover promotes the secondary at once, so writes still in the replication lag (typically seconds) are lost from the live database. A graceful run would have used switchover, RPO 0.', f:function(s){ s.st[1] = 'done'; s.cur = 1; s.prim = 'B'; s.lost = true; s.note = 'Step 2 done: us-west-2 Aurora cluster is the writer; RPO = lag at failure'; s.hl = 'db'; }},
      {c:'Step 3 is a <b>manual approval</b> block: the lead confirms the new writer looks right before any user traffic moves. Approval gates make an automated runbook safe to start under stress.', f:function(s){ s.st[2] = 'done'; s.cur = 2; s.note = 'Step 3 approved by the incident lead'; s.hl = 'plan'; }},
      {c:'Step 4, the <b>routing control</b> block, sets us-east-1 <b>Off</b> and us-west-2 <b>On</b> through one of the routing control cluster\'s five Regional endpoints. A <b>safety rule</b> (at least one Region On) allows it. The linked Route 53 health checks flip, so DNS answers with us-west-2: a <b>data plane</b> change, no record edited.', f:function(s){ s.st[3] = 'done'; s.cur = 3; s.rc = {A:'Off', B:'On'}; s.dns = 'B'; s.note = 'Step 4 done: DNS now answers with us-west-2'; s.hl = 'dns'; }},
      {c:'Step 5, a <b>custom action Lambda</b> block, places a synthetic test order through the public endpoint and checks the result. The execution completes. Later, when us-east-1 recovers, the team rebuilds it as a secondary and runs the plan <b>gracefully</b> to move back with switchover, RPO 0.', f:function(s){ s.st[4] = 'done'; s.cur = 4; s.note = 'Execution complete: us-west-2 serves all users'; s.hl = 'plan'; }}
    ],
    render:function(s, el){
      var names = ['Scale compute (parallel): EC2 Auto Scaling block + ECS service scaling block', 'Aurora Global Database block (' + (s.mode === 'ungraceful' ? 'ungraceful: failover' : 'graceful: switchover, ungraceful: failover') + ')', 'Manual approval block', 'ARC routing control block: us-east-1 Off, us-west-2 On', 'Custom action Lambda block: synthetic test order'];
      var plan = '<div class="' + (s.hl === 'plan' ? 'pop' : '') + '" style="border:1px solid var(--line2);border-radius:10px;padding:8px 10px;margin-bottom:10px"><div style="font-weight:700;margin-bottom:4px">Region switch plan: activate us-west-2' + (s.mode ? ' <span class="small" style="color:var(--warn)">(' + s.mode + ')</span>' : '') + '</div>' +
        names.map(function(n, i){
          var d = s.st[i] === 'done';
          return '<div class="small" style="padding:3px 6px;margin:2px 0;border-radius:6px;background:' + (d ? 'var(--tint-g)' : 'var(--soft)') + (s.cur === i ? ';font-weight:700' : '') + '">' + (d ? '&#10003; ' : (i + 1) + '. ') + esc(n) + '</div>';
        }).join('') + '</div>';
      function region(id, name){
        var down = id === 'A' && s.aDown, cap = id === 'A' ? s.aCap : s.bCap, isP = s.prim === id;
        var bord = down ? 'var(--bad)' : (s.dns === id ? 'var(--ok)' : 'var(--line2)');
        var capBar = '<div style="height:12px;border-radius:6px;background:var(--soft2);overflow:hidden;margin-top:3px"><div style="height:12px;width:' + cap + '%;background:' + (down ? 'var(--line2)' : '#ED7100') + '"></div></div>';
        var db = '<div class="' + (s.hl === 'db' ? 'pop' : '') + '" style="margin-top:8px;padding:4px 8px;border-radius:6px;color:#fff;background:#527FFF;font-size:.84rem">Aurora: ' + (isP ? 'primary (writer)' : (down ? 'unreachable' : 'secondary (read-only)')) + '</div>';
        var rc = '<div class="small" style="margin-top:8px">Routing control: <b style="color:' + (s.rc[id] === 'On' ? 'var(--ok)' : 'var(--muted)') + '">' + s.rc[id] + '</b></div>';
        var lost = (id === 'B' && s.lost) ? '<div class="small" style="margin-top:4px;color:var(--warn)">Writes in the lag window at failure are missing</div>' : '';
        return '<div class="' + (s.hl === id ? 'pop' : '') + '" style="flex:1;min-width:220px;border:2px solid ' + bord + ';border-radius:10px;padding:8px 10px;' + (down ? 'background:var(--tint-r)' : '') + '">' +
          '<div style="font-weight:700">' + name + (down ? ' <span class="small" style="color:var(--bad)">IMPAIRED</span>' : '') + '</div>' +
          '<div class="small" style="margin-top:6px">Compute: ' + (down ? 'unavailable' : cap + '% of production') + '</div>' + capBar + db + rc + lost + '</div>';
      }
      var dns = '<div class="' + (s.hl === 'dns' ? 'pop' : '') + '" style="margin-bottom:8px;padding:6px 10px;border-radius:8px;background:var(--soft2);font-size:.86rem">Users &rarr; Route 53 failover record &rarr; <b>' + (s.dns === 'A' ? 'us-east-1' : 'us-west-2') + '</b>' + (s.aDown && s.dns === 'A' ? ' <span style="color:var(--bad)">(failing requests)</span>' : '') + '</div>';
      var note = '<div class="pop" style="margin-top:8px;padding:6px 10px;border-radius:8px;border:1px solid var(--line2);background:' + (s.bad ? 'var(--tint-y)' : 'var(--tint-g)') + ';font-size:.86rem"><b>' + esc(s.note) + '</b></div>';
      el.innerHTML = plan + dns + '<div style="display:flex;gap:10px;flex-wrap:wrap">' + region('A', 'us-east-1') + region('B', 'us-west-2') + '</div>' + note;
    }
  });
})();
