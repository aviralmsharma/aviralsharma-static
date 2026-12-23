/* ---------- d3s13: the same item written in two Regions at once - MREC vs MRSC ---------- */
(function(){
  var RN = ['us-east-1', 'us-west-2', 'us-east-2'];
  function regionBox(x, y, name, st, i){
    var r = st.reg[i];
    var role = st.mode === 'mrsc' && i === 2 && st.witness ? 'witness' : 'replica';
    var stroke = r.iso ? 'var(--bad)' : (r.hot ? 'var(--accent)' : 'var(--line2)');
    var fill = r.iso ? 'var(--tint-r)' : (r.hot ? 'var(--tint-p)' : 'var(--card)');
    var s = '<g' + (r.hot ? ' class="pop"' : '') + '><rect x="' + x + '" y="' + y + '" width="160" height="118" rx="10" style="fill:' + fill + ';stroke:' + stroke + ';stroke-width:2"/>' +
      '<text x="' + (x + 10) + '" y="' + (y + 18) + '" style="fill:var(--ink);font-size:12px;font-weight:700">' + name + (r.iso ? ' (isolated)' : '') + '</text>';
    if (role === 'witness') {
      s += '<rect x="' + (x + 14) + '" y="' + (y + 30) + '" width="132" height="44" rx="6" style="fill:var(--soft2);stroke:var(--line2)"/>' +
        '<text x="' + (x + 80) + '" y="' + (y + 50) + '" text-anchor="middle" style="fill:var(--ink);font-size:11px">witness: log only</text>' +
        '<text x="' + (x + 80) + '" y="' + (y + 65) + '" text-anchor="middle" style="fill:var(--muted);font-size:10px">no table, no reads or writes</text>';
    } else {
      s += '<rect x="' + (x + 14) + '" y="' + (y + 30) + '" width="132" height="44" rx="6" style="fill:#527FFF"/>' +
        '<text x="' + (x + 80) + '" y="' + (y + 48) + '" class="w" text-anchor="middle" style="font-size:11px">CART#42</text>' +
        '<text x="' + (x + 80) + '" y="' + (y + 66) + '" class="w" text-anchor="middle" style="font-size:12px;font-weight:700">' + (r.val === null ? '-' : 'qty = ' + r.val) + '</text>';
    }
    if (r.msg) s += '<text x="' + (x + 80) + '" y="' + (y + 92) + '" text-anchor="middle" style="fill:' + (r.bad ? 'var(--bad)' : 'var(--ink)') + ';font-size:11px;font-weight:700">' + r.msg + '</text>';
    if (r.msg2) s += '<text x="' + (x + 80) + '" y="' + (y + 108) + '" text-anchor="middle" style="fill:var(--muted);font-size:10px">' + r.msg2 + '</text>';
    return s + '</g>';
  }
  function fresh(mode){
    return {mode:mode, witness:false, reg:[0, 1, 2].map(function(){ return {val:1, msg:'', msg2:'', hot:false, iso:false, bad:false}; }), link:'', lost:false, rpo:'', lat:'', note:''};
  }
  function clearHot(s){ s.reg.forEach(function(r){ r.hot = false; r.msg = ''; r.msg2 = ''; r.bad = false; }); s.link = ''; }
  Anim('a-d3s13-conflict', {
    title:'Two Regions write the same item at the same moment: MREC vs MRSC',
    intro:'A global table holds the cart item <code>CART#42</code> with <b>qty = 1</b>. A user\'s two devices hit two Regions and update it within a few milliseconds of each other. First the table uses <b>MREC</b>, then the same story runs on <b>MRSC</b>. Press <b>Step</b>.',
    init:function(){ return fresh('mrec'); },
    steps:[
      {c:'<b>MREC.</b> At almost the same instant, us-east-1 sets <b>qty = 3</b> and us-west-2 sets <b>qty = 5</b> (a few ms later by DynamoDB\'s internal clock). Each Region writes <b>locally</b> and returns <b>200 OK</b> at once: no cross-Region wait.',
       f:function(s){ clearHot(s); s.reg[0].val = 3; s.reg[1].val = 5; s.reg[0].hot = s.reg[1].hot = true; s.reg[0].msg = 'PUT qty=3: 200 OK'; s.reg[1].msg = 'PUT qty=5: 200 OK'; s.reg[0].msg2 = 'timestamp t'; s.reg[1].msg2 = 'timestamp t + 3 ms'; s.lat = 'local only'; }},
      {p:'Before replication arrives, an app in us-east-1 does a <b>strongly consistent</b> read. What does it get?',
       c:'<b>qty = 3.</b> Under MREC a strongly consistent read returns the latest version <b>in that Region</b>, not across Regions. Two Regions now disagree, and both think they are right.',
       f:function(s){ clearHot(s); s.reg[0].val = 3; s.reg[1].val = 5; s.reg[0].hot = true; s.reg[0].msg = 'strong read: qty=3'; s.reg[0].msg2 = 'local truth only'; s.reg[1].msg = 'reads qty=5'; }},
      {p:'Replication arrives, typically within a second. Which value survives?',
       c:'<b>qty = 5 everywhere.</b> DynamoDB keeps the version with the <b>latest internal timestamp</b> (last writer wins) for the <b>whole item</b>. The write of qty = 3 was acknowledged and is now gone, with no error to anyone.',
       f:function(s){ clearHot(s); s.reg.forEach(function(r){ r.val = 5; }); s.reg[0].hot = true; s.reg[0].msg = 'qty=3 overwritten'; s.reg[0].bad = true; s.reg[0].msg2 = 'no error returned'; s.reg[1].msg = 'winner (later timestamp)'; s.link = 'async'; s.lost = true; s.rpo = 'replication delay'; }},
      {c:'If us-east-1 had failed just after its 200 OK, before replicating, that write would be missing in the other Regions too: MREC\'s <b>RPO equals the replication delay</b>. Good for carts and sessions; wrong for a bank balance.',
       f:function(s){ clearHot(s); s.reg.forEach(function(r){ r.val = 5; }); s.reg[0].msg = 'unreplicated writes'; s.reg[0].msg2 = 'lost if the Region fails'; s.reg[0].hot = true; s.rpo = 'replication delay (seconds)'; }},
      {c:'<b>Now MRSC.</b> The table must have <b>exactly three</b> Regions; here two replicas and a DynamoDB-managed <b>witness</b> in us-east-2. qty is back to 1.',
       f:function(s){ var m = fresh('mrsc'); for (var k in m) s[k] = m[k]; s.witness = true; s.reg[2].val = null; s.reg[2].hot = true; s.lat = 'cross-Region round trip'; s.rpo = '0 for acknowledged writes'; }},
      {c:'us-east-1 sets <b>qty = 3</b>. The change goes to the replicated transaction log and must reach <b>at least one other Region</b> (here the witness answers first) before the 200 OK. The write takes longer, and it is now durable in two Regions.',
       f:function(s){ clearHot(s); s.reg[0].val = 3; s.reg[0].hot = true; s.reg[2].hot = true; s.reg[0].msg = 'PUT qty=3: 200 OK'; s.reg[0].msg2 = 'after sync to 1 more Region'; s.reg[2].msg = 'log entry stored'; s.link = 'sync'; }},
      {p:'At the same moment us-west-2 tries to set <b>qty = 5</b> on the same item. What happens?',
       c:'It <b>fails</b> with <code>ReplicatedWriteConflictException</code>, because another Region is already changing that item. The app retries after the first change completes, now seeing qty = 3, so its update is applied on purpose instead of silently replacing the other.',
       f:function(s){ clearHot(s); s.reg[0].val = 3; s.reg[1].val = 3; s.reg[1].hot = true; s.reg[1].bad = true; s.reg[1].msg = 'ReplicatedWriteConflict'; s.reg[1].msg2 = 'retry, nothing lost silently'; s.link = 'sync'; }},
      {c:'A <b>strongly consistent</b> read in us-west-2 now returns <b>qty = 3</b>, the latest version from any Region. Eventually consistent reads (the default, also under MRSC) may still briefly return the older value.',
       f:function(s){ clearHot(s); s.reg[0].val = 3; s.reg[1].val = 3; s.reg[1].hot = true; s.reg[1].msg = 'strong read: qty=3'; s.reg[1].msg2 = 'latest from any Region'; s.link = 'sync'; }},
      {c:'us-east-1 is cut off from both other Regions. It can serve only <b>eventually consistent reads</b>; its writes and strong reads fail, so route users to us-west-2, which still reaches the witness and keeps a majority. That is why MRSC needs three Regions.',
       f:function(s){ clearHot(s); s.reg[0].val = 3; s.reg[1].val = 3; s.reg[0].iso = true; s.reg[0].msg = 'writes fail'; s.reg[0].bad = true; s.reg[0].msg2 = 'eventual reads only'; s.reg[1].hot = true; s.reg[1].msg = 'reads and writes OK'; s.reg[1].msg2 = 'majority with witness'; s.link = 'part'; }}
    ],
    render:function(s, el){
      var svg = '<svg viewBox="0 0 580 300" style="width:100%;max-width:580px;display:block">';
      var pos = [[20, 40], [400, 40], [210, 170]];
      var c = function(i){ return [pos[i][0] + 80, pos[i][1] + 59]; };
      var lineStyle = s.link === 'sync' ? 'stroke:var(--accent);stroke-width:3' : (s.link === 'async' ? 'stroke:var(--accent);stroke-width:2;stroke-dasharray:6 5' : 'stroke:var(--line2);stroke-width:1.5;stroke-dasharray:3 4');
      [[0, 1], [0, 2], [1, 2]].forEach(function(p){
        var a = c(p[0]), b = c(p[1]);
        var cut = s.link === 'part' && p[0] === 0;
        svg += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" style="' + (cut ? 'stroke:var(--bad);stroke-width:2;stroke-dasharray:2 6' : lineStyle) + '"' + (s.link && !cut ? ' class="flash"' : '') + '/>';
      });
      if (s.link === 'async') svg += '<text x="290" y="28" text-anchor="middle" style="fill:var(--accent);font-size:11px;font-weight:700">asynchronous replication, last writer wins</text>';
      if (s.link === 'sync') svg += '<text x="290" y="28" text-anchor="middle" style="fill:var(--accent);font-size:11px;font-weight:700">synchronous transaction log across 3 Regions</text>';
      if (s.link === 'part') svg += '<text x="290" y="28" text-anchor="middle" style="fill:var(--bad);font-size:11px;font-weight:700">us-east-1 cut off from both other Regions</text>';
      for (var i = 0; i < 3; i++) svg += regionBox(pos[i][0], pos[i][1], RN[i], s, i);
      svg += '</svg>';
      var row = function(k, v, hot){ return '<tr' + (hot ? ' class="pop" style="background:var(--tint-y)"' : '') + '><td>' + k + '</td><td>' + v + '</td></tr>'; };
      var side = '<table class="t" style="font-size:.82rem;margin:0"><tr><th colspan="2">' + (s.mode === 'mrec' ? 'MREC (default)' : 'MRSC') + '</th></tr>' +
        row('Regions', s.mode === 'mrec' ? '2 or more, add any time' : 'exactly 3 (here 2 replicas + witness)', false) +
        row('Write waits for', s.lat || '-', s.mode === 'mrsc' && s.link === 'sync') +
        row('Concurrent writes', s.mode === 'mrec' ? 'both accepted, later timestamp wins' : 'one gets ReplicatedWriteConflictException', s.lost || (s.mode === 'mrsc' && s.reg[1].bad)) +
        row('Strong read sees', s.mode === 'mrec' ? 'its own Region only' : 'latest from any Region', false) +
        row('RPO', s.rpo || '-', s.mode === 'mrec' && s.rpo !== '') +
        row('Lost write so far', s.lost ? '<b style="color:var(--bad)">qty=3, silently</b>' : 'none', s.lost) + '</table>';
      el.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start"><div style="flex:1 1 420px;min-width:300px">' + svg + '</div><div style="flex:0 1 250px;min-width:220px">' + side + '</div></div>';
    }
  });
})();
