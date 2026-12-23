/* ---------- d4s13: data transfer path calculator ---------- */
(function(){
  var el = document.getElementById('a-d4s13-calc');
  if (!el) return;
  var HRS = 730;   /* hours in an average month (8,760 / 12) */
  var P = {natH:0.045, natGB:0.045, ifH:0.01, ifGB:0.01, tgwH:0.05, tgwGB:0.02, az:0.01, net:0.09, netFree:100, cfFree:1000, gaH:0.025, gaEU:0.015, gaAP:0.035};
  var S = {path:'s3', vol:5000, azs:3, cross:true, geo:'eu'};
  var PATHS = [
    {id:'s3', t:'Private subnet to S3 (same Region)'},
    {id:'vpc', t:'VPC to VPC (same Region)'},
    {id:'users', t:'Internet users download from an ALB'}
  ];
  var VOLS = [100, 1000, 5000, 20000, 100000];
  function money(n){
    var s = n.toFixed(2), p = s.split('.'), i = p[0], o = '';
    while (i.length > 3) { o = ',' + i.slice(-3) + o; i = i.slice(0, -3); }
    return '$' + i + o + '.' + p[1];
  }
  function num(n){ return n.toLocaleString('en-US'); }
  function line(label, calc, val){ return {l:label, c:calc, v:val}; }
  function options(){
    var V = S.vol, o = [];
    if (S.path === 's3') {
      o.push({n:'Through NAT gateways (one per AZ)', lines:[
        line('NAT gateway-hours', S.azs + ' x ' + HRS + ' h x $' + P.natH, S.azs * HRS * P.natH),
        line('NAT data processing', num(V) + ' GB x $' + P.natGB, V * P.natGB),
        line('Transfer EC2 to S3, same Region', 'free', 0)],
        note:'NAT hours are usually shared with other internet traffic, so the saving you control is mostly the processing line.'});
      o.push({n:'S3 gateway endpoint', lines:[
        line('Endpoint hours', 'none', 0), line('Data processing', 'none', 0), line('Transfer EC2 to S3, same Region', 'free', 0)],
        note:'Only from inside the VPC, same Region. The NAT gateway stays for other internet traffic.'});
      o.push({n:'S3 interface endpoint', lines:[
        line('Endpoint ENI-hours', S.azs + ' AZs x ' + HRS + ' h x $' + P.ifH, S.azs * HRS * P.ifH),
        line('Data processing (first tier)', num(V) + ' GB x $' + P.ifGB, V * P.ifGB)],
        note:'Worth it only when on-premises or peered networks must reach S3 privately; inside the VPC the gateway endpoint is free.'});
    } else if (S.path === 'vpc') {
      var az = S.cross ? V * P.az * 2 : 0;
      var azTxt = S.cross ? num(V) + ' GB x ($0.01 out + $0.01 in)' : 'same AZ: free';
      o.push({n:'Transit Gateway (2 VPC attachments)', lines:[
        line('Attachment-hours', '2 x ' + HRS + ' h x $' + P.tgwH, 2 * HRS * P.tgwH),
        line('TGW data processing', num(V) + ' GB x $' + P.tgwGB, V * P.tgwGB),
        line('Inter-AZ transfer', azTxt, az)],
        note:'Processing is billed to the VPC owner that sends; replies are processed too, so add them to the volume.'});
      o.push({n:'VPC peering', lines:[
        line('Connection hours', 'none', 0), line('Data processing', 'none', 0),
        line('Inter-AZ transfer', azTxt, az)],
        note:'Same-AZ peering traffic is free even across accounts. No transitive routing, so it suits a few heavy pairs.'});
    } else {
      var eg = Math.max(0, V - P.netFree) * P.net;
      var egTxt = num(Math.max(0, V - P.netFree)) + ' GB x $' + P.net + ' (after 100 GB free)';
      var ga = S.geo === 'eu' ? P.gaEU : P.gaAP;
      o.push({n:'Direct from the ALB', lines:[
        line('Data transfer out to internet', egTxt, eg)],
        note:'First-tier rate applied to every GB; real bills drop to lower tiers at high volume (tier prices not in this guide). ALB hours and LCUs not shown.'});
      var above = Math.max(0, V - P.cfFree);
      o.push({n:'CloudFront, pay as you go', lines:[
        line('Origin fetch from the ALB', 'AWS origin: free', 0),
        line('Delivery to viewers, first 1 TB', 'always-free tier', 0),
        line('Delivery above 1 TB', above ? num(above) + ' GB at the CloudFront per-GB rate' : 'none', above ? null : 0)],
        note:'1 TB counted as 1,000 GB here. CloudFront per-GB rates vary by viewer location and are not in this guide\'s verified research: read them on the pricing page. Cache hits also remove origin load.'});
      o.push({n:'CloudFront flat-rate plan', lines:[
        line('Monthly plan fee', 'Free $0, Pro $15, Business $200, Premium $1,000', null)],
        note:'No overage charges; bundles WAF, DDoS protection, Route 53 DNS and more. Check which plan allowance fits on the pricing page.'});
      o.push({n:'Global Accelerator in front of the ALB', lines:[
        line('Accelerator fixed fee', HRS + ' h x about $' + P.gaH, HRS * P.gaH),
        line('DT-Premium (' + (S.geo === 'eu' ? 'North America to Europe' : 'North America to Asia Pacific') + ')', num(V) + ' GB x $' + ga, V * ga),
        line('Standard transfer out (still paid)', egTxt, eg)],
        note:'DT-Premium rates from the pricing example; charged on the dominant direction. Public IPv4 charges for the accelerator addresses also apply.'});
    }
    o.forEach(function(x){
      x.total = 0; x.open = false;
      x.lines.forEach(function(l){ if (l.v === null) x.open = true; else x.total += l.v; });
    });
    return o;
  }
  function draw(){
    var o = options();
    var known = o.filter(function(x){ return !x.open; });
    var best = known.length ? Math.min.apply(null, known.map(function(x){ return x.total; })) : null;
    var btn = function(on, attr, txt){ return '<button class="btn sm' + (on ? ' pri' : '') + '" ' + attr + ' style="margin:2px">' + txt + '</button>'; };
    var html = '<div class="anim-h"><b>&#9654; Data transfer path calculator</b></div><div class="stage">';
    html += '<div class="small" style="margin-bottom:6px">Pick a path and a monthly volume. Prices: us-east-1 list price or the US East example on each pricing page, read Dec 2026. ' + HRS + ' hours per month.</div>';
    html += '<div style="margin:4px 0"><b class="small">Path:</b> ' + PATHS.map(function(p){ return btn(S.path === p.id, 'data-path="' + p.id + '"', esc(p.t)); }).join('') + '</div>';
    html += '<div style="margin:4px 0"><b class="small">Volume per month:</b> ' + VOLS.map(function(v){ return btn(S.vol === v, 'data-vol="' + v + '"', num(v) + ' GB'); }).join('') + '</div>';
    if (S.path === 's3') html += '<div style="margin:4px 0"><b class="small">AZs with workloads:</b> ' + [1, 2, 3].map(function(a){ return btn(S.azs === a, 'data-azs="' + a + '"', a + ' AZ' + (a > 1 ? 's' : '')); }).join('') + '</div>';
    if (S.path === 'vpc') html += '<div style="margin:4px 0"><b class="small">Sender and receiver:</b> ' + btn(!S.cross, 'data-cross="0"', 'same AZ') + btn(S.cross, 'data-cross="1"', 'different AZs') + '</div>';
    if (S.path === 'users') html += '<div style="margin:4px 0"><b class="small">Most users in:</b> ' + btn(S.geo === 'eu', 'data-geo="eu"', 'Europe') + btn(S.geo === 'ap', 'data-geo="ap"', 'Asia Pacific') + '<span class="small"> (app runs in us-east-1)</span></div>';
    html += '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:8px">';
    o.forEach(function(x){
      var win = !x.open && best !== null && x.total === best;
      var bg = win ? 'var(--tint-g)' : (x.open ? 'var(--soft)' : 'var(--card)');
      html += '<div class="' + (win ? 'pop' : '') + '" style="flex:1 1 230px;min-width:220px;border:1px solid var(--line2);border-radius:8px;padding:8px 10px;background:' + bg + '">';
      html += '<div style="font-weight:700;color:var(--ink)">' + esc(x.n) + (win ? ' <span class="chip v">lowest</span>' : '') + '</div>';
      html += '<table class="t" style="font-size:.78rem;margin:4px 0">';
      x.lines.forEach(function(l){
        html += '<tr><td>' + esc(l.l) + '<br><span class="small" style="color:var(--muted)">' + esc(l.c) + '</span></td><td style="text-align:right;white-space:nowrap">' + (l.v === null ? 'see pricing page' : money(l.v)) + '</td></tr>';
      });
      html += '<tr><th>Total a month</th><th style="text-align:right;white-space:nowrap">' + (x.open ? (x.total ? money(x.total) + ' + ?' : 'see notes') : money(x.total)) + '</th></tr></table>';
      html += '<div class="small" style="color:var(--muted)">' + esc(x.note) + '</div></div>';
    });
    html += '</div></div>';
    el.innerHTML = html;
  }
  el.addEventListener('click', function(e){
    var b = e.target.closest('button');
    if (!b || !el.contains(b)) return;
    if (b.hasAttribute('data-path')) S.path = b.getAttribute('data-path');
    if (b.hasAttribute('data-vol')) S.vol = +b.getAttribute('data-vol');
    if (b.hasAttribute('data-azs')) S.azs = +b.getAttribute('data-azs');
    if (b.hasAttribute('data-cross')) S.cross = b.getAttribute('data-cross') === '1';
    if (b.hasAttribute('data-geo')) S.geo = b.getAttribute('data-geo');
    draw();
  });
  draw();
})();

/* ---------- d4s13: one request, two AZ crossings or none ---------- */
(function(){
  function tile(x, y, w, hh, col, txt, sub, dim){
    return '<g' + (dim ? ' opacity=".35"' : '') + '><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + hh + '" rx="6" style="fill:' + col + '"/>' +
      '<text x="' + (x + w / 2) + '" y="' + (y + hh / 2 + (sub ? -2 : 4)) + '" class="w" text-anchor="middle">' + txt + '</text>' +
      (sub ? '<text x="' + (x + w / 2) + '" y="' + (y + hh / 2 + 12) + '" class="w" text-anchor="middle" style="font-size:10px;font-weight:400">' + sub + '</text>' : '') + '</g>';
  }
  var POS = {client:[110, 70], nlbA:[110, 165], nlbB:[390, 165], tgtA:[110, 260], tgtB:[390, 260]};
  function seg(a, b, on){
    var p = POS[a], q = POS[b];
    return '<path d="M' + p[0] + ',' + (p[1] + 22) + ' L' + q[0] + ',' + (q[1] - 22) + '" style="fill:none;stroke:' + (on ? 'var(--accent)' : 'var(--line2)') + ';stroke-width:' + (on ? 3 : 1.5) + (on ? '' : ';stroke-dasharray:5 4') + '"' + (on ? ' class="flash" marker-end="url(#va)"' : '') + '/>';
  }
  Anim('a-d4s13-az', {
    title:'One request through an internal NLB: counting AZ crossings',
    intro:'A client in <b>AZ a</b> calls an internal NLB that has nodes and targets in AZ a and AZ b. Assume <b>1,000 GB a month</b> each way. Press <b>Step</b>.',
    init:function(){ return {nlb:null, tgt:null, aff:false, cz:true, cross:0, note:''}; },
    steps:[
      {c:'The client resolves the NLB name. With the default <b>0% zonal DNS affinity</b>, Route 53 VPC Resolver returns healthy NLB IPs in <b>all</b> AZs. This time the client connects to the node in <b>AZ b</b>.',
       f:function(s){ s.nlb = 'B'; s.cross = 1; }},
      {p:'Cross-zone load balancing is on, and the NLB node in AZ b picks a target in AZ a. How many AZ crossings, and what is the cost per GB in each direction?',
       c:'Two crossings: client to NLB (AZ a to b) and NLB to target (AZ b to a). Each costs $0.01 at the sender and $0.01 at the receiver, so <b>$0.04 per GB</b> in each direction: about <b>$40</b> a month each way for 1,000 GB.',
       f:function(s){ s.tgt = 'A'; s.cross = 2; }},
      {c:'Set the NLB <b>zonal DNS affinity to 100%</b>. DNS now answers the client with the NLB IP in its own AZ, so the first hop stays in AZ a.',
       f:function(s){ s.aff = true; s.nlb = 'A'; s.tgt = 'B'; s.cross = 1; }},
      {p:'Cross-zone is still on, and this time the node in AZ a picked a target in AZ b. What does turning cross-zone load balancing off change?',
       c:'With cross-zone off, each NLB node sends only to targets in <b>its own AZ</b>. Client, NLB node and target are all in AZ a: <b>no crossing, $0</b> of transfer.',
       f:function(s){ s.cz = false; s.tgt = 'A'; s.cross = 0; }},
      {c:'The trade-off: load is no longer spread across AZs. If AZ a has more clients than targets, its targets run hot. Keep clients and capacity <b>balanced per AZ</b>. If the client\'s AZ has no healthy NLB IP, DNS still falls back to other AZs, so availability is kept.',
       f:function(s){ s.note = 'balance'; }},
      {c:'Same idea for your own DNS names: <b>Route 53 AZ-affinity records</b> (Nov 2026) answer VPC queries with the record for the client\'s AZ ID, then zone group, Region, global. Combine with one NAT gateway and one interface endpoint ENI per AZ.',
       f:function(s){ s.note = 'r53'; }}
    ],
    render:function(s, el){
      var svg = '<svg viewBox="0 0 520 320" style="width:100%;max-width:520px;display:block">' +
        '<rect x="20" y="20" width="200" height="290" rx="8" style="fill:none;stroke:var(--line2);stroke-dasharray:4 3"/><text x="30" y="38" style="fill:var(--muted);font-size:11px">AZ a</text>' +
        '<rect x="300" y="20" width="200" height="290" rx="8" style="fill:none;stroke:var(--line2);stroke-dasharray:4 3"/><text x="310" y="38" style="fill:var(--muted);font-size:11px">AZ b</text>' +
        seg('client', s.nlb === 'B' ? 'nlbB' : 'nlbA', !!s.nlb) +
        (s.tgt ? seg(s.nlb === 'B' ? 'nlbB' : 'nlbA', s.tgt === 'B' ? 'tgtB' : 'tgtA', true) : '') +
        tile(55, 48, 110, 44, '#ED7100', 'Client', 'EC2 in AZ a') +
        tile(55, 143, 110, 44, '#8C4FFF', 'NLB node', 'AZ a', s.nlb && s.nlb !== 'A') +
        tile(335, 143, 110, 44, '#8C4FFF', 'NLB node', 'AZ b', s.nlb && s.nlb !== 'B') +
        tile(55, 238, 110, 44, '#ED7100', 'Target', 'AZ a', s.tgt && s.tgt !== 'A') +
        tile(335, 238, 110, 44, '#ED7100', 'Target', 'AZ b', s.tgt && s.tgt !== 'B') +
        '</svg>';
      var per = s.cross * 0.02;
      var bg = s.cross === 0 ? 'var(--tint-g)' : (s.cross === 2 ? 'var(--tint-r)' : 'var(--tint-y)');
      var side = '<div class="kv" style="margin-bottom:8px"><b>Zonal DNS affinity</b><span>' + (s.aff ? '100%' : '0% (default)') + '</span><b>Cross-zone load balancing</b><span>' + (s.cz ? 'on' : 'off') + '</span></div>' +
        '<div class="pop" style="border:1px solid var(--line2);border-radius:8px;padding:8px 10px;background:' + bg + '"><b>AZ crossings: ' + s.cross + '</b><br>$' + per.toFixed(2) + ' per GB each direction<br>1,000 GB a month: <b>$' + (per * 1000).toFixed(2) + '</b> each way<br><span class="small">$0.01 per GB at the sender plus $0.01 at the receiver, per crossing (us-east-1, read Dec 2026)</span></div>';
      if (s.note === 'balance') side += '<div class="small" style="margin-top:8px">Cost: uneven load if clients are not spread evenly across AZs.</div>';
      if (s.note === 'r53') side += '<div class="small" style="margin-top:8px">AZ-local by design: DNS, NAT, endpoints and targets per AZ.</div>';
      el.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start"><div style="flex:1 1 380px;min-width:300px">' + svg + '</div><div style="flex:0 1 260px;min-width:220px">' + side + '</div></div>';
    }
  });
})();
