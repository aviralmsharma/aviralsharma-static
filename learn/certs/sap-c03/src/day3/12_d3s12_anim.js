/* ---------- d3s12: Aurora storage quorum and instance failover ---------- */
(function(){
  Anim('a-d3s12-quorum', {
    title:'Aurora storage quorum: lose an AZ, lose one more copy, then lose the writer',
    intro:'One 10 GiB segment of the cluster volume is stored as <b>six copies, two per AZ</b>. The writer is in AZ a, replicas in AZ b (tier 0) and AZ c (tier 1). Press <b>Step</b>.',
    init:function(){ return {down:[false,false,false,false,false,false], azc:false, writer:'a', inst:{a:'writer', b:'tier 0', c:'tier 1'}, instDown:'', noRep:false, op:null, hl:''}; },
    steps:[
      {c:'The writer sends each change as <b>log records to all six copies</b>. The write counts as durable when <b>4 of 6</b> acknowledge, so one slow node never stalls a commit. Replicas read the same volume, so they see the change almost at once.', f:function(s){ s.op = {t:'write', ok:true, msg:'Commit acknowledged by 6 of 6 copies (needs 4)'}; s.hl = 'vol'; }},
      {p:'Predict: AZ c loses power, taking copies 5 and 6 and the tier 1 replica with it. Can the writer still commit?', c:'<b>Yes.</b> Four copies remain in AZ a and AZ b, exactly the <b>write quorum</b>. Commits continue with no failover at all; only the replica in AZ c is gone from the reader endpoint.', f:function(s){ s.down[4] = true; s.down[5] = true; s.azc = true; s.op = {t:'write', ok:true, msg:'Commit acknowledged by 4 of 6 copies (needs 4)'}; s.hl = 'c'; }},
      {c:'Now a storage node in AZ b also fails (an <b>AZ plus one</b> failure). Only 3 copies are left: below the write quorum, so <b>writes pause</b>, but the <b>read quorum is 3</b>, so reads still work and no committed data is lost.', f:function(s){ s.down[3] = true; s.op = {t:'read', ok:true, msg:'Reads OK with 3 of 6 copies (needs 3); writes wait for 4'}; s.hl = 'b'; }},
      {c:'Aurora is <b>self-healing</b>: it copies the segment to healthy storage nodes in the surviving AZs. Because a segment is only 10 GiB, each repair moves little data, which keeps the window with fewer copies short. With four copies back, writes resume.', f:function(s){ s.down[3] = false; s.op = {t:'write', ok:true, msg:'Segment repaired; commits acknowledged by 4 of 6 again'}; s.hl = 'vol'; }},
      {c:'Separate problem: the <b>writer instance</b> in AZ a crashes. Aurora promotes the replica with the best tier, the <b>tier 0 replica in AZ b</b>, and moves the <b>cluster endpoint</b> to it. No data is copied: it already reads the same volume. Service is typically back in <b>under 60 s, often under 30 s</b>.', f:function(s){ s.instDown = 'a'; s.inst.b = 'writer'; s.writer = 'b'; s.op = {t:'fail', ok:true, msg:'Failover: tier 0 replica in AZ b is the new writer'}; s.hl = 'inst'; }},
      {p:'Predict: what if this cluster had been created with the writer only, no replicas?', c:'The data is still safe in six copies, but there is <b>nothing to promote</b>. Aurora must <b>recreate the writer</b>, typically in <b>under 10 minutes</b>. That is why production clusters keep at least one replica, of the writer\'s size, in another AZ.', f:function(s){ s.noRep = true; s.inst = {a:'writer (recreating)', b:'', c:''}; s.writer = 'a'; s.instDown = ''; s.op = {t:'fail', ok:false, msg:'No replica: writer is recreated, typically under 10 minutes'}; s.hl = 'inst'; }}
    ],
    render:function(s, el){
      var up = s.down.filter(function(d){ return !d; }).length;
      function inst(az){
        var role = s.inst[az]; if (!role) return '<div class="small" style="color:var(--muted);height:44px;padding-top:12px">no instance</div>';
        var dead = (az === 'c' && s.azc && !s.noRep) || s.instDown === az;
        var bg = dead ? 'var(--tint-r)' : (role.indexOf('writer') === 0 ? '#527FFF' : 'var(--soft2)');
        var col = dead ? 'var(--bad)' : (role.indexOf('writer') === 0 ? '#fff' : 'var(--ink)');
        return '<div class="' + (s.hl === 'inst' && (az === s.writer || s.instDown === az) ? 'pop' : '') + '" style="height:44px;border-radius:8px;background:' + bg + ';color:' + col + ';display:flex;align-items:center;justify-content:center;font-weight:600;font-size:.88rem">' + (dead ? 'down' : (role.indexOf('writer') === 0 ? 'Writer' + role.slice(6) : 'Replica ' + role)) + '</div>';
      }
      function copy(i){
        var d = s.down[i];
        return '<div style="flex:1;height:34px;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:.8rem;font-weight:600;' + (d ? 'background:var(--tint-r);color:var(--bad);border:1px dashed var(--bad)' : 'background:#7AA116;color:#fff') + '">' + (d ? 'lost' : 'copy ' + (i + 1)) + '</div>';
      }
      var cols = ['a','b','c'].map(function(az, k){
        var hl = s.hl === az ? ' pop' : '';
        return '<div class="' + hl + '" style="flex:1;min-width:150px;border:1px dashed var(--line2);border-radius:10px;padding:8px;' + (az === 'c' && s.azc ? 'background:var(--tint-r)' : '') + '">' +
          '<div class="small" style="color:var(--muted);margin-bottom:6px">AZ ' + az + (az === 'c' && s.azc ? ' - power lost' : '') + '</div>' + inst(az) +
          '<div style="display:flex;gap:6px;margin-top:10px">' + copy(k * 2) + copy(k * 2 + 1) + '</div></div>';
      }).join('');
      var wq = up >= 4, rq = up >= 3;
      var meter = '<div class="' + (s.hl === 'vol' ? 'flash' : '') + '" style="margin-top:10px;display:flex;gap:10px;flex-wrap:wrap;font-size:.86rem">' +
        '<span style="padding:4px 10px;border-radius:6px;background:' + (wq ? 'var(--tint-g)' : 'var(--tint-r)') + '">Write quorum: ' + up + ' of 6 (needs 4) ' + (wq ? '&#10003;' : '&times;') + '</span>' +
        '<span style="padding:4px 10px;border-radius:6px;background:' + (rq ? 'var(--tint-g)' : 'var(--tint-r)') + '">Read quorum: ' + up + ' of 6 (needs 3) ' + (rq ? '&#10003;' : '&times;') + '</span></div>';
      var op = s.op ? '<div class="pop" style="margin-top:8px;padding:6px 10px;border-radius:8px;border:1px solid var(--line2);background:' + (s.op.ok ? 'var(--tint-g)' : 'var(--tint-y)') + ';font-size:.86rem"><b>' + esc(s.op.msg) + '</b></div>' : '';
      el.innerHTML = '<div style="display:flex;gap:10px;flex-wrap:wrap">' + cols + '</div>' + meter + op;
    }
  });
})();
/* ---------- d3s12: Aurora Global Database switchover vs unplanned failover ---------- */
(function(){
  Anim('a-d3s12-global', {
    title:'Aurora Global Database: planned switchover, then an unplanned Regional failover',
    intro:'Primary cluster in <b>us-east-1</b>, one secondary in <b>eu-west-1</b>. Numbers are committed transactions. Apps write through the <b>global writer endpoint</b>. Press <b>Step</b>.',
    init:function(){ return {prim:'A', A:105, B:104, Adown:false, ro:'', ep:'A', lost:[], snap:false, phase:'normal', note:'', hl:''}; },
    steps:[
      {c:'Normal running: the primary in us-east-1 commits up to tx 105. Storage-level replication ships changes to eu-west-1, which has applied up to tx 104: typical lag <b>under 1 second</b>. Readers in eu-west-1 serve local reads; the global writer endpoint points to us-east-1.', f:function(s){ s.hl = 'rep'; s.note = 'Lag about 1 transaction (typically under 1 s)'; }},
      {p:'The bank must rotate its primary Region for a quarter. The team runs a <b>switchover</b> to eu-west-1. Will any committed transaction be lost?', c:'<b>No: RPO 0.</b> Aurora first waits until eu-west-1 has applied <b>everything</b> (tx 105), then makes us-east-1 <b>read-only</b>, then promotes a reader in eu-west-1 to writer. Writes are unavailable only briefly (typically under 30 s on recent versions).', f:function(s){ s.B = 105; s.ro = 'A'; s.phase = 'switch'; s.note = 'Synchronized at tx 105, old primary read-only'; s.hl = 'B'; }},
      {c:'Switchover done: <b>roles swapped, topology unchanged</b>. eu-west-1 commits tx 106 onward and replicates to us-east-1. The <b>global writer endpoint</b> now resolves to eu-west-1, so applications needed no connection-string change.', f:function(s){ s.prim = 'B'; s.ep = 'B'; s.ro = ''; s.B = 108; s.A = 107; s.phase = 'normal'; s.note = 'eu-west-1 is primary; us-east-1 is a secondary'; s.hl = 'ep'; }},
      {c:'A quarter later they switch back the same way. Now us-east-1 is primary again and has committed up to tx 206; eu-west-1 has applied up to tx 204 because of normal lag.', f:function(s){ s.prim = 'A'; s.ep = 'A'; s.A = 206; s.B = 204; s.note = 'Back to the original layout; eu-west-1 is 2 transactions behind'; s.hl = 'rep'; }},
      {c:'<b>us-east-1 suffers a Regional outage.</b> The primary and its writer are unreachable and replication stops. Transactions 205 and 206 were acknowledged to clients but never reached eu-west-1.', f:function(s){ s.Adown = true; s.note = 'Replication stopped at tx 204'; s.hl = 'A'; }},
      {p:'The team runs a <b>managed failover</b> to eu-west-1. What happens to tx 205 and 206?', c:'<b>They are not in the new primary.</b> Failover does not wait for synchronization, so the RPO equals the lag at the moment of failure (typically seconds). Aurora promotes eu-west-1, tries to <b>fence writes</b> in us-east-1 (best effort, hence the split-brain advice: stop writers, low DNS TTL) and moves the global writer endpoint. RTO is typically a few minutes.', f:function(s){ s.prim = 'B'; s.ep = 'B'; s.lost = [205, 206]; s.phase = 'failover'; s.note = 'New primary at tx 204; 205-206 missing'; s.hl = 'B'; }},
      {c:'us-east-1 recovers. Aurora tries to <b>snapshot the old volume</b> at the point of failure (named rds:unplanned-global-failover-...), so 205 and 206 can be recovered by hand, then builds a fresh volume and <b>re-adds us-east-1 as a secondary</b>. A later <b>switchover</b> is the zero-loss way back.', f:function(s){ s.Adown = false; s.snap = true; s.A = 204; s.B = 207; s.note = 'us-east-1 rejoined as secondary; snapshot holds the stranded writes'; s.hl = 'A'; }}
    ],
    render:function(s, el){
      function region(id, name){
        var isP = s.prim === id, down = id === 'A' && s.Adown, ro = s.ro === id;
        var head = down ? 'OUTAGE' : (isP ? 'PRIMARY (writer)' : 'SECONDARY (read-only)') + (ro ? ' - set read-only' : '');
        var bord = down ? 'var(--bad)' : (isP ? '#527FFF' : 'var(--line2)');
        var tx = id === 'A' ? s.A : s.B;
        var body = '<div style="margin-top:6px;font-size:.86rem">Committed and applied up to <b>tx ' + tx + '</b></div>';
        if (id === 'A' && s.lost.length && s.Adown) body += '<div class="small" style="margin-top:4px;color:var(--bad)">tx ' + s.lost.join(', ') + ' only here</div>';
        if (id === 'A' && s.snap) body += '<div class="small" style="margin-top:4px">Snapshot of old volume kept: tx 205, 206 recoverable</div>';
        if (id === 'B' && s.lost.length) body += '<div class="small" style="margin-top:4px;color:var(--bad)">tx ' + s.lost.join(', ') + ' missing (RPO = lag)</div>';
        return '<div class="' + (s.hl === id ? 'pop' : '') + '" style="flex:1;min-width:210px;border:2px solid ' + bord + ';border-radius:10px;padding:8px 10px;' + (down ? 'background:var(--tint-r)' : '') + '">' +
          '<div style="font-weight:700">' + name + '</div><div class="small" style="color:' + (down ? 'var(--bad)' : 'var(--muted)') + '">' + head + '</div>' + body + '</div>';
      }
      var arrow = s.Adown ? '<div style="align-self:center;color:var(--bad);font-weight:700;font-size:.85rem;text-align:center;min-width:90px">replication<br>stopped</div>' :
        '<div class="' + (s.hl === 'rep' ? 'flash' : '') + '" style="align-self:center;text-align:center;font-size:.85rem;min-width:90px">storage<br>replication<br>' + (s.prim === 'A' ? '&rarr;' : '&larr;') + '</div>';
      var ep = '<div class="' + (s.hl === 'ep' ? 'pop' : '') + '" style="margin-bottom:8px;padding:6px 10px;border-radius:8px;background:var(--soft2);font-size:.86rem">Applications &rarr; <b>global writer endpoint</b> &rarr; ' + (s.ep === 'A' ? 'us-east-1' : 'eu-west-1') + ' cluster</div>';
      var note = s.note ? '<div class="pop" style="margin-top:8px;padding:6px 10px;border-radius:8px;border:1px solid var(--line2);background:' + (s.lost.length ? 'var(--tint-y)' : 'var(--tint-g)') + ';font-size:.86rem"><b>' + esc(s.note) + '</b></div>' : '';
      el.innerHTML = ep + '<div style="display:flex;gap:10px;flex-wrap:wrap">' + region('A', 'us-east-1') + arrow + region('B', 'eu-west-1') + '</div>' + note;
    }
  });
})();
