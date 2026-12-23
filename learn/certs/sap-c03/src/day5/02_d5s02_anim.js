/* ---------- d5s02: one server through Transform MGN ---------- */
(function(){
  var PH = ['Install agent', 'Initial sync', 'Continuous replication', 'Test launch', 'Cutover window', 'Finalize'];
  Anim('a-d5s02-mgn', {
    title:'One server through AWS Transform MGN: from agent to finalized cutover',
    intro:'ord-app-01 (Windows, 3 disks, 800 GB) moves in wave 2. The staging subnet and launch template are ready. Watch the source, the staging area and the target side. Press <b>Step</b>.',
    init:function(){ return {ph:-1, src:'running, serving users', agent:false, rep:'none', sync:0, lag:'-', test:'none', cut:'none', staging:'empty', users:'on-premises server', hl:''}; },
    steps:[
      {c:'<b>Install the AWS Replication Agent</b> on the source (or at scale with the MGN connector). The agent registers with the MGN endpoint over TCP 443; MGN launches a <b>replication server</b> (t3.small by default) and low-cost staging volumes for the source disks in the staging subnet.', f:function(s){ s.ph = 0; s.agent = true; s.rep = 'starting'; s.staging = 'replication server + staging volumes'; s.hl = 'stage'; }},
      {c:'<b>Initial sync.</b> The agent reads every block of every disk and streams it, encrypted and compressed, over TCP 1500. This is the heavy part: 800 GB must cross the link once. The source keeps serving users the whole time.', f:function(s){ s.ph = 1; s.rep = 'initial sync'; s.sync = 60; s.lag = 'initial sync in progress'; s.hl = 'link'; }},
      {c:'<b>Continuous replication.</b> After the initial sync, the agent sends only changed blocks as they are written. Lag stays low; the staging copy trails the source by moments. Nothing on the target side runs yet, so cost is the small replication server and staging storage.', f:function(s){ s.ph = 2; s.rep = 'continuous'; s.sync = 100; s.lag = 'near zero'; s.hl = 'link'; }},
      {p:'You launch a test instance. Does the source stop, or does replication pause while the test runs?', c:'<b>Neither.</b> A test launch converts a point-in-time copy of the replicated disks into an EC2 instance in the launch subnet (an <b>isolated test VPC</b>). The source keeps serving users and replication continues. You can test again and again; AWS advises testing at least two weeks before the cutover. When acceptance tests pass, you finalize the test.', f:function(s){ s.ph = 3; s.test = 'running in isolated test VPC'; s.hl = 'test'; }},
      {p:'The cutover window opens. Why stop the source services before launching the cutover instance, instead of launching while users are still writing?', c:'Because the cutover instance is built from the <b>latest replicated state</b>. If the application is still writing, those writes happen after that state and are lost when users move. So: confirm <b>no lag</b>, <b>stop the source services</b>, let the last changed blocks replicate, then launch. Downtime is this short window, not the 800 GB copy.', f:function(s){ s.ph = 4; s.src = 'services stopped (freeze)'; s.lag = 'zero, last writes replicated'; s.test = 'deleted by MGN'; s.hl = 'src'; }},
      {c:'<b>Cutover launch.</b> MGN removes the earlier test instance and launches the cutover instance; <b>post-launch actions</b> run through SSM (SSM Agent, CloudWatch agent, for example). You switch DNS to the new instance. Replication <b>still runs</b>: if something is wrong you can revert the cutover and go back to the source.', f:function(s){ s.cut = 'running, post-launch actions done'; s.users = 'EC2 cutover instance'; s.hl = 'cut'; }},
      {c:'<b>Finalize and archive.</b> After the business signs off, finalize the cutover: replication stops, the replicated data is discarded and the staging resources are terminated, so you stop paying for them. Mark the source server as archived. Revert is no longer possible after this point.', f:function(s){ s.ph = 5; s.rep = 'stopped (cutover complete)'; s.staging = 'terminated'; s.lag = '-'; s.src = 'archived, ready to decommission'; s.hl = 'stage'; }}
    ],
    render:function(s, el){
      var bar = '<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px">' + PH.map(function(p, i){
        var bg = i < s.ph ? 'var(--tint-g)' : (i === s.ph ? 'var(--tint-p)' : 'var(--soft)');
        return '<div style="flex:1;min-width:95px;text-align:center;font-size:.78rem;padding:4px;border-radius:6px;border:1px solid var(--line2);background:' + bg + (i === s.ph ? ';font-weight:700' : '') + '">' + (i + 1) + ' ' + p + '</div>';
      }).join('') + '</div>';
      function box(title, col, rows, key){
        return '<div class="' + (s.hl === key ? 'pop' : '') + '" style="flex:1;min-width:200px;border:2px solid ' + col + ';border-radius:10px;padding:6px 9px"><div style="font-weight:700;margin-bottom:3px">' + title + '</div>' +
          rows.map(function(r){ return '<div class="small"><span style="color:var(--muted)">' + r[0] + ':</span> ' + esc(r[1]) + '</div>'; }).join('') + '</div>';
      }
      var link = '<div class="' + (s.hl === 'link' ? 'pop' : '') + '" style="align-self:center;text-align:center;min-width:90px;font-size:.75rem;color:var(--muted)">TCP 1500<br>' +
        (s.rep === 'none' || s.rep.indexOf('stopped') === 0 ? '&middot; &middot; &middot;' : '&rarr; &rarr; &rarr;') + '<br>' +
        '<div style="height:8px;border:1px solid var(--line2);border-radius:4px;margin-top:3px;overflow:hidden"><div style="height:100%;width:' + s.sync + '%;background:var(--ok)"></div></div>' + s.sync + '% synced</div>';
      el.innerHTML = bar + '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        box('Source: ord-app-01', s.hl === 'src' ? 'var(--bad)' : '#ED7100', [['state', s.src], ['agent', s.agent ? 'installed' : 'not installed']], 'src') +
        link +
        box('Staging area subnet', '#7AA116', [['resources', s.staging], ['replication', s.rep], ['lag', s.lag]], 'stage') +
        box('Launch subnet', '#ED7100', [['test instance', s.test], ['cutover instance', s.cut]], s.hl === 'test' ? 'test' : 'cut') +
        '</div><div class="small" style="margin-top:8px;border:1px solid var(--line2);border-radius:8px;padding:5px 9px;background:var(--soft2)"><b>Users reach:</b> ' + esc(s.users) + '</div>';
    }
  });
})();

/* ---------- d5s02: which DMS approach? ---------- */
(function(){
  var el = document.getElementById('a-d5s02-dms');
  if (!el) return;
  var Q = [
    ['eng', 'Source and target engine', [['same', 'Same engine (for example MySQL to Aurora MySQL)'], ['diff', 'Different engine (for example Oracle to Aurora PostgreSQL)']]],
    ['down', 'Downtime the business accepts', [['long', 'Hours: a planned outage is fine'], ['short', 'Minutes: keep the target in sync until the switch']]],
    ['cap', 'Migration load', [['steady', 'Predictable: we can size an instance'], ['spiky', 'Hard to size or spiky: we do not want to manage capacity']]]
  ];
  var pick = {eng:'same', down:'short', cap:'steady'};
  function advise(){
    var out = [];
    if (pick.eng === 'diff'){
      out.push('<b>Schema first:</b> DMS Schema Conversion (generative AI helps with hard objects) converts the schema and code. AWS SCT remains for data warehouse sources. DMS itself creates only tables and primary keys.');
    } else {
      out.push('<b>Schema:</b> same engine, so native tools move the schema, or use <b>DMS homogeneous data migrations</b> (MySQL, PostgreSQL, MariaDB, MongoDB to RDS, Aurora or DocumentDB), which use native tools and run serverless. For large MySQL sources, a Percona XtraBackup restore to Aurora plus binlog replication is another path.');
    }
    if (pick.down === 'long'){
      out.push('<b>Task type:</b> <b>full load</b> during the outage: stop writes, copy, validate, switch. It is also the only type that migrates views.');
    } else {
      out.push('<b>Task type:</b> <b>full load plus CDC</b>: copy the rows, then apply ongoing changes from the source log (for MySQL, binlog_format=ROW). Add secondary indexes before CDC starts, watch CDC latency, and switch when it reaches zero. CDC is not real time and has no latency SLA.');
    }
    out.push(pick.cap === 'spiky' ? '<b>Capacity:</b> <b>DMS Serverless</b> provisions and scales DCUs (1 DCU = 2 GB RAM, up to 384) for you.' : '<b>Capacity:</b> a provisioned replication instance you size yourself; choose Multi-AZ if CDC runs for weeks.');
    out.push('<b>Always:</b> turn on data validation, and keep the source untouched until sign-off.');
    return out.map(function(x){ return '<li>' + x + '</li>'; }).join('');
  }
  function draw(){
    el.innerHTML = '<div class="anim-h"><b>&#9654; Which DMS approach? Pick the requirements</b></div><div class="stage">' +
      Q.map(function(q){
        return '<div style="margin-bottom:8px"><div class="small" style="font-weight:700;margin-bottom:3px">' + q[1] + '</div><div style="display:flex;gap:6px;flex-wrap:wrap">' +
          q[2].map(function(o){
            var on = pick[q[0]] === o[0];
            return '<button class="btn sm" data-k="' + q[0] + '" data-v="' + o[0] + '" style="' + (on ? 'background:var(--tint-p);border-color:var(--accent);font-weight:700' : '') + '">' + esc(o[1]) + '</button>';
          }).join('') + '</div></div>';
      }).join('') +
      '<div class="pop" style="border:1px solid var(--line2);border-radius:8px;padding:6px 10px;background:var(--soft2)"><b>Recommended design</b><ul style="margin:4px 0 0 18px">' + advise() + '</ul></div></div>';
    $$('button[data-k]', el).forEach(function(b){
      b.addEventListener('click', function(){ pick[b.getAttribute('data-k')] = b.getAttribute('data-v'); draw(); });
    });
  }
  draw();
})();
