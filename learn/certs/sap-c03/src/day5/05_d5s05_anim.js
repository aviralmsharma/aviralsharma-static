/* ---------- d5s05: DR strategy picker ---------- */
(function(){
  var el = document.getElementById('a-d5s05-picker'); if (!el) return;
  // Objective stops; lower index = stricter. Capabilities follow Well-Architected REL13-BP02.
  var RPO = ['near zero', 'seconds', 'minutes', 'hours', '24 hours'];
  var RTO = ['near zero', 'minutes', 'tens of minutes', 'hours', 'up to 24 hours'];
  var S = [
    {id:'br', n:'Backup and restore', cost:1, rpo:3, rto:3, rtoNote:true,
     dr:['Backup copies of EBS, RDS or Aurora, DynamoDB, EFS and S3 data, copied cross-Region (and ideally cross-account)', 'Infrastructure exists only as CloudFormation or CDK templates', 'No compute running'],
     fo:['Deploy the stack from templates', 'Restore each data store from the latest recovery point', 'Redirect traffic (Route 53)'],
     svc:'AWS Backup cross-Region copy, S3 Cross-Region Replication or versioned copies, EBS and RDS snapshot copy, CloudFormation or CDK, Route 53'},
    {id:'pl', n:'Pilot light', cost:2, rpo:2, rto:2,
     dr:['Data stores always on and continuously replicated', 'Core infrastructure (VPC, subnets, load balancer) deployed', 'Application compute switched off or not deployed; golden images copied'],
     fo:['Deploy or start compute and scale it out', 'Promote the replica database to writer', 'Redirect traffic'],
     svc:'Aurora Global Database, DynamoDB global tables, S3 Replication, AWS Elastic Disaster Recovery for servers, EC2 Image Builder AMIs in both Regions, Route 53 health checks'},
    {id:'ws', n:'Warm standby', cost:3, rpo:1, rto:1,
     dr:['Live replicated data', 'Full infrastructure', 'A scaled-down but fully functional copy that can serve traffic now'],
     fo:['Scale compute up to production size', 'Promote the database', 'Shift traffic with health checks or routing controls'],
     svc:'Aurora Global Database, DynamoDB global tables, EC2 Auto Scaling or ECS and EKS at low capacity, Route 53 failover records or Global Accelerator, ARC Region switch (next section)'},
    {id:'aa', n:'Multi-site active/active', cost:4, rpo:0, rto:0,
     dr:['Full capacity in every Region', 'Both Regions serve users all the time', 'Write strategy chosen: write global, write local or write partitioned'],
     fo:['Stop routing users to the failed Region', 'Surviving Regions absorb the load (they need the headroom)'],
     svc:'DynamoDB global tables (MRSC for zero RPO), Aurora Global Database with write forwarding (write global), Route 53 latency or geolocation routing, Global Accelerator'}
  ];
  var st = {rpo:2, rto:2, pref:'cost'};
  function pick(){
    var ok = S.filter(function(x){ return x.rpo <= st.rpo && x.rto <= st.rto; });
    // cheapest that meets both; ok is ordered by cost already (S is cheapest first)
    return {best: ok[0], others: ok.slice(1)};
  }
  function dollars(n){ var s = ''; for (var i = 0; i < 4; i++) s += '<span style="color:' + (i < n ? 'var(--ink)' : 'var(--line2)') + '">$</span>'; return s; }
  function draw(){
    var r = pick(), b = r.best;
    var stable = st.pref === 'stable';
    var name = b.n, extra = [];
    if (stable && b.id === 'ws') { name = 'Warm standby provisioned at full capacity (hot standby)'; extra.push('Static stability chosen: the recovery Region is pre-scaled to production size, so failover needs no Auto Scaling (a control plane activity). Cost rises toward active/active.'); }
    if (stable && b.id === 'pl') { extra.push('Static stability chosen: reserve the compute you will need in the recovery Region (On-Demand Capacity Reservations, Day 4) and raise service quotas there, so launching is not left to chance. Scaling itself remains a control plane step.'); }
    if (stable && b.id === 'br') { extra.push('Static stability chosen: run scheduled periodic restores into the recovery Region. A restore is a control plane call; a recent restored copy is usable even if the restore API is impaired.'); }
    if (b.id === 'br' && st.rto === 3) extra.push('Borderline: REL13-BP02 gives backup and restore an RTO of up to 24 hours. An RTO of a few hours is reachable only with fully automated, regularly tested restores of modest data volumes. Pilot light is the safe choice if in doubt.');
    if (b.id === 'aa' && st.rpo === 0) extra.push('Zero RPO across Regions needs synchronous cross-Region commits, for example DynamoDB global tables with multi-Region strong consistency (MRSC). Asynchronous write local can lose the last writes.');
    var tiles = S.map(function(x){
      var meets = x.rpo <= st.rpo && x.rto <= st.rto, chosen = x === b;
      var bg = chosen ? 'var(--tint-g)' : (meets ? 'var(--soft)' : 'var(--tint-r)');
      return '<div class="' + (chosen ? 'pop' : '') + '" style="flex:1;min-width:150px;border-radius:8px;padding:6px 8px;background:' + bg + ';border:' + (chosen ? '2px solid var(--ok)' : '1px solid var(--line2)') + '">' +
        '<div style="font-weight:700;font-size:.86rem">' + x.n + '</div>' +
        '<div class="small">RPO ' + RPO[x.rpo] + ' &middot; RTO ' + (x.id === 'br' ? 'hours to 24 h' : RTO[x.rto]) + '</div>' +
        '<div class="small">Cost ' + dollars(x.cost) + ' &middot; ' + (chosen ? '<b>chosen</b>' : (meets ? 'meets, costs more' : 'misses a target')) + '</div></div>';
    }).join('');
    var list = function(a){ return '<ul style="margin:4px 0 0 18px;padding:0">' + a.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>'; };
    $('.rv-rpo', el).textContent = RPO[st.rpo];
    $('.rv-rto', el).textContent = RTO[st.rto];
    $$('button[data-p]', el).forEach(function(bt){ bt.className = 'btn sm' + (st.pref === bt.getAttribute('data-p') ? ' pri' : ''); });
    $('.res', el).innerHTML =
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' + tiles + '</div>' +
      '<div class="pop" style="margin-top:10px;border:2px solid var(--ok);border-radius:8px;padding:8px 12px">' +
        '<div style="font-weight:700">Strategy: ' + esc(name) + ' ' + dollars(b.cost) + '</div>' +
        '<div class="two" style="margin-top:6px"><div><b class="small">Runs in the recovery Region now</b>' + list(b.dr) + '</div><div><b class="small">At failover</b>' + list(b.fo) + '</div></div>' +
        '<div class="small" style="margin-top:6px"><b>AWS services:</b> ' + esc(b.svc) + '</div>' +
        (extra.length ? '<div class="small" style="margin-top:6px;padding:6px 8px;border-radius:6px;background:var(--tint-y)">' + extra.map(esc).join('<br>') + '</div>' : '') +
        '<div class="small" style="margin-top:6px;color:var(--muted)">Every strategy: keep point-in-time backups or versioning as well, because replication also copies corruption and deletes.</div>' +
      '</div>';
  }
  el.innerHTML = '<div class="anim-h"><b>&#9654; DR picker: set RPO and RTO, see the cheapest strategy that meets both</b></div><div class="stage">' +
    '<div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center;font-size:.9rem">' +
      '<label>RPO (data you may lose): <input type="range" min="0" max="4" value="' + st.rpo + '" data-k="rpo" style="vertical-align:middle"> <b class="rv-rpo"></b></label>' +
      '<label>RTO (time you may be down): <input type="range" min="0" max="4" value="' + st.rto + '" data-k="rto" style="vertical-align:middle"> <b class="rv-rto"></b></label>' +
    '</div>' +
    '<div style="margin:8px 0;font-size:.9rem">Priority: ' +
      '<button class="btn sm" data-p="cost">Lowest cost that meets both</button> ' +
      '<button class="btn sm" data-p="stable">Static stability: no scaling during the event</button></div>' +
    '<div class="res"></div></div>';
  $$('input[data-k]', el).forEach(function(i){ i.addEventListener('input', function(){ st[i.getAttribute('data-k')] = +i.value; draw(); }); });
  $$('button[data-p]', el).forEach(function(bt){ bt.addEventListener('click', function(){ st.pref = bt.getAttribute('data-p'); draw(); }); });
  draw();
})();