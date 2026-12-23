/* ---------- d1s16: Transit Gateway appliance mode and a stateful firewall ---------- */
(function(){
  var FLOW = '10.0.1.10:49152 &rarr; 10.1.2.20:443';
  function tile(x, y, w, h, fill, l1, l2, hot, bad){
    var st = hot ? ';stroke:' + (bad ? 'var(--bad)' : 'var(--warn)') + ';stroke-width:4' : '';
    var s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="7" style="fill:' + fill + st + '"' + (hot ? ' class="pop"' : '') + '/>';
    s += '<text x="' + (x + w / 2) + '" y="' + (y + (l2 ? h / 2 - 2 : h / 2 + 5)) + '" text-anchor="middle" style="fill:#fff;font-weight:700;font-size:12px">' + l1 + '</text>';
    if (l2) s += '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 13) + '" text-anchor="middle" style="fill:#fff;font-size:10.5px">' + l2 + '</text>';
    return s;
  }
  function path(pts, col, dash){
    return '<polyline points="' + pts.map(function(p){ return p.join(','); }).join(' ') + '" class="flash" style="fill:none;stroke:' + col + ';stroke-width:3.5' + (dash ? ';stroke-dasharray:6 4' : '') + '" marker-end="url(#va)"/>';
  }
  Anim('a-d1s16-appliance', {
    title:'Appliance mode: keeping both directions on one stateful firewall',
    intro:'App A (Spoke A, <b>AZ1</b>) opens HTTPS to App B (Spoke B, <b>AZ2</b>). The TGW sends all spoke traffic to an inspection VPC with a stateful firewall endpoint in each AZ. Press <b>Step</b>.',
    init:function(){ return {mode:false, legs:[], st1:false, st2:false, drop:false, ok:false, hl:''}; },
    steps:[
      {c:'Appliance mode is <b>off</b> (the default). App A in AZ1 sends the SYN. Spoke A\'s subnet route sends it to the TGW ENI in AZ1; the spoke TGW route table sends 0.0.0.0/0 to the inspection attachment. The TGW <b>keeps the originating AZ</b>, so the packet goes to the <b>AZ1 firewall</b>, which records the flow.',
       f:function(s){ s.legs = ['req1']; s.st1 = true; s.hl = 'f1'; }},
      {c:'The AZ1 firewall allows it and returns it to the TGW, which delivers it to Spoke B\'s attachment ENI in AZ1; the VPC local route carries it to App B in AZ2.',
       f:function(s){ s.legs = ['req1', 'req2']; s.hl = 'b'; }},
      {p:'App B in AZ2 sends the SYN-ACK. Which firewall endpoint receives it, and what does it do?',
       c:'The reply leaves Spoke B through its TGW ENI in <b>AZ2</b>, and the TGW keeps AZ2: it goes to the <b>AZ2 firewall</b>. That firewall never saw the SYN, so it has <b>no state</b> for this flow and the stateful engine <b>drops</b> it. The connection times out, but only for flows whose two ends are in different AZs.',
       f:function(s){ s.legs = ['req1', 'req2', 'bad']; s.drop = true; s.hl = 'f2'; }},
      {c:'Fix: turn on <b>appliance mode</b> on the <b>inspection VPC attachment</b> (not on the spokes), for example <code>--options ApplianceModeSupport=enable</code>. Now the TGW picks one inspection ENI per flow with a <b>flow hash</b> and uses it for both directions.',
       f:function(s){ s.mode = true; s.legs = []; s.st1 = false; s.st2 = false; s.drop = false; s.hl = 'att'; }},
      {c:'App A sends the SYN again. The flow hash picks the AZ1 firewall (it could equally pick AZ2). The AZ1 firewall records the flow and the packet reaches App B as before.',
       f:function(s){ s.legs = ['req1', 'req2']; s.st1 = true; s.hl = 'f1'; }},
      {p:'App B in AZ2 replies. Where does the TGW send the SYN-ACK now?',
       c:'To the <b>same AZ1 firewall</b> chosen for this flow, even though the reply entered the TGW in AZ2. The firewall finds the flow state, passes it, and the TGW delivers it to App A. Both directions are symmetric for the life of the flow.',
       f:function(s){ s.legs = ['req1', 'req2', 'good']; s.ok = true; s.hl = 'f1'; }},
      {c:'Two things to remember. Appliance mode can make traffic <b>cross AZs</b> inside the inspection VPC (cross-AZ data transfer). And a <b>Network Firewall attached natively to the TGW</b> (Jun 2025) or a GWLB-type attachment turns appliance mode on for you.',
       f:function(s){ s.hl = 'att'; }}
    ],
    render:function(s, el){
      var svg = '<svg viewBox="0 0 900 360" style="width:100%;max-width:900px;display:block">';
      svg += '<rect x="60" y="8" width="780" height="100" rx="10" style="fill:none;stroke:#8C4FFF;stroke-width:2"/>';
      svg += '<text x="72" y="26" style="fill:var(--ink);font-size:12px;font-weight:700">Inspection VPC</text>';
      svg += '<text x="560" y="26" class="' + (s.hl === 'att' ? 'pop' : '') + '" style="font-size:12px;font-weight:700;fill:' + (s.mode ? 'var(--ok)' : 'var(--bad)') + '">TGW attachment: appliance mode ' + (s.mode ? 'ON' : 'OFF') + '</text>';
      svg += tile(140, 40, 140, 54, '#DD344C', 'Firewall AZ1', 'stateful', s.hl === 'f1', false);
      svg += tile(590, 40, 140, 54, '#DD344C', 'Firewall AZ2', 'stateful', s.hl === 'f2', s.drop);
      svg += '<rect x="60" y="150" width="780" height="36" rx="8" style="fill:#8C4FFF"/>';
      svg += '<text x="450" y="173" text-anchor="middle" style="fill:#fff;font-weight:700;font-size:13px">Transit Gateway</text>';
      svg += '<rect x="20" y="236" width="410" height="110" rx="10" style="fill:none;stroke:#8C4FFF;stroke-width:2"/><text x="30" y="254" style="fill:var(--ink);font-size:12px;font-weight:700">Spoke A 10.0.0.0/16</text>';
      svg += '<line x1="225" y1="262" x2="225" y2="340" style="stroke:var(--line2);stroke-dasharray:3 3"/><text x="30" y="338" style="fill:var(--muted);font-size:11px">AZ1</text><text x="235" y="338" style="fill:var(--muted);font-size:11px">AZ2</text>';
      svg += tile(60, 266, 130, 50, '#ED7100', 'App A', '10.0.1.10', false, false);
      svg += '<rect x="290" y="276" width="90" height="30" rx="5" style="fill:var(--soft2);stroke:var(--line2)"/><text x="335" y="295" text-anchor="middle" style="fill:var(--muted);font-size:10.5px">TGW ENI</text>';
      svg += '<rect x="470" y="236" width="410" height="110" rx="10" style="fill:none;stroke:#8C4FFF;stroke-width:2"/><text x="480" y="254" style="fill:var(--ink);font-size:12px;font-weight:700">Spoke B 10.1.0.0/16</text>';
      svg += '<line x1="675" y1="262" x2="675" y2="340" style="stroke:var(--line2);stroke-dasharray:3 3"/><text x="480" y="338" style="fill:var(--muted);font-size:11px">AZ1</text><text x="685" y="338" style="fill:var(--muted);font-size:11px">AZ2</text>';
      svg += '<rect x="520" y="276" width="90" height="30" rx="5" style="fill:var(--soft2);stroke:var(--line2)"/><text x="565" y="295" text-anchor="middle" style="fill:var(--muted);font-size:10.5px">TGW ENI</text>';
      svg += tile(720, 266, 130, 50, '#ED7100', 'App B', '10.1.2.20', s.hl === 'b', false);
      if (s.legs.indexOf('req1') >= 0) svg += path([[120, 264], [120, 168], [200, 168], [200, 96]], 'var(--accent)');
      if (s.legs.indexOf('req2') >= 0) svg += path([[220, 96], [220, 160], [560, 160], [560, 274]], 'var(--accent)') + path([[612, 291], [718, 291]], 'var(--accent)', true);
      if (s.legs.indexOf('bad') >= 0) svg += path([[780, 264], [780, 176], [660, 176], [660, 96]], 'var(--bad)');
      if (s.legs.indexOf('good') >= 0) svg += path([[800, 264], [800, 180], [250, 180], [250, 96]], 'var(--ok)') + path([[265, 96], [265, 184], [140, 184], [140, 264]], 'var(--ok)');
      if (s.drop) svg += '<g class="pop"><circle cx="660" cy="122" r="14" style="fill:var(--bad)"/><text x="660" y="127" text-anchor="middle" style="fill:#fff;font-weight:700;font-size:15px">&#10007;</text></g>';
      if (s.ok) svg += '<g class="pop"><circle cx="105" cy="226" r="13" style="fill:var(--ok)"/><text x="105" y="231" text-anchor="middle" style="fill:#fff;font-weight:700;font-size:14px">&#10003;</text></g>';
      svg += '</svg>';
      function state(on, name){
        return '<div style="flex:1 1 220px;border:1px solid var(--line2);border-radius:8px;padding:6px 10px;background:var(--card)"><div class="small" style="color:var(--ink)"><b>' + name + ' flow table</b></div><div class="small" style="font-family:monospace;color:' + (on ? 'var(--ink)' : 'var(--muted)') + '">' + (on ? FLOW + ' (seen SYN)' : 'no state for this flow') + '</div></div>';
      }
      el.innerHTML = svg + '<div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:6px">' + state(s.st1, 'Firewall AZ1') + state(s.st2, 'Firewall AZ2') + '</div>';
    }
  });
})();

/* ---------- d1s16: pick a threat, see the control ---------- */
(function(){
  var el = document.getElementById('a-d1s16-threat'); if (!el) return;
  var T = [
    {k:'sqli', n:'SQL injection on a public API', c:'AWS WAF', where:'Protection pack (web ACL) on CloudFront, the ALB or the API Gateway REST API',
     why:'The attack is inside the <b>HTTP request</b> (query string or body). WAF reads requests at layer 7; the AWS Managed Rules SQL database rule group matches SQL injection patterns.',
     not:'Security groups and NACLs see only IPs and ports. Shield is for DDoS, not exploits. Network Firewall could match a signature only on unencrypted traffic or with TLS inspection, and is not the idiomatic answer for a web app.'},
    {k:'ddos', n:'Volumetric DDoS (layer 3/4 flood)', c:'AWS Shield (Standard always; Advanced for SRT and cost protection)', where:'Automatic at the AWS edge and Regional entry points; Advanced on chosen CloudFront, Route 53, Global Accelerator, ALB or Elastic IP resources',
     why:'Floods are absorbed before they reach your VPC. Shield Standard covers common L3/L4 attacks for everyone at no charge. Shield Advanced adds the 24/7 Shield Response Team, DDoS cost protection and automatic application layer mitigation.',
     not:'A firewall inside the VPC would itself be overwhelmed; WAF handles HTTP floods (layer 7) with rate-based rules, not network floods.'},
    {k:'http', n:'HTTP flood from many IPs (layer 7 DDoS)', c:'AWS WAF rate-based rules, plus Shield Advanced automatic L7 mitigation', where:'Protection pack on CloudFront or the ALB',
     why:'Each request looks valid, so only a layer 7 control can count and block per source. Rate-based rules block sources over a threshold; Shield Advanced can add mitigation rules automatically during an attack.',
     not:'Shield Standard focuses on L3/L4. Network Firewall does not count HTTP requests per client.'},
    {k:'exfil', n:'Exfiltration to an unknown domain over HTTPS', c:'AWS Network Firewall domain allow list (egress)', where:'Central egress path: spokes, TGW, firewall, NAT gateway, internet gateway',
     why:'An allow list on the <b>TLS SNI</b> and HTTP Host lets only approved domains out and drops the rest, without decrypting. Set HOME_NET to the spoke CIDRs in a central firewall. DNS Firewall adds a cheap layer by blocking the lookups.',
     not:'Security groups cannot match domain names. WAF inspects inbound requests to your apps, not outbound connections from instances.'},
    {k:'lat', n:'Lateral movement between VPCs', c:'TGW segmentation and security groups, plus a central stateful firewall for allowed paths', where:'TGW route tables per segment; inspection attachment with appliance mode for inter-VPC traffic',
     why:'First remove the path: segments without routes cannot talk at all. Where VPCs must talk, route the traffic through the central firewall (IPS rules, logging) and keep security groups least-privilege.',
     not:'WAF and Shield sit at the internet edge and never see VPC-to-VPC traffic. Flow logs only record it after the fact.'},
    {k:'cred', n:'Credential stuffing on a login page', c:'AWS WAF Account Takeover Prevention (ATP)', where:'Protection pack on CloudFront or the ALB in front of the login endpoint',
     why:'ATP inspects login requests, checks submitted credentials against stolen-credential data and, on CloudFront, can also inspect login responses to count failed attempts, which catches attackers spread across many IPs at low rates.',
     not:'Rate-based rules alone miss low-and-slow attacks from many IPs. Shield and Network Firewall cannot see login semantics.'},
    {k:'vendor', n:'Company mandates its existing third-party NGFW', c:'Gateway Load Balancer with GWLB endpoints', where:'Appliance fleet behind a GWLB in a security VPC; GWLB endpoints as route table targets (or a GWLB-type TGW attachment)',
     why:'GWLB is transparent (GENEVE on UDP 6081), keeps flows sticky to one appliance and scales the fleet with health checks.',
     not:'An NLB in front of firewalls changes the destination and is not a bump in the wire. Network Firewall is AWS\'s own engine, not the mandated vendor.'}
  ];
  var cur = 'sqli';
  function draw(){
    var t = T.filter(function(x){ return x.k === cur; })[0];
    var btns = T.map(function(x){
      var on = x.k === cur;
      return '<button class="btn sm" data-k="' + x.k + '" style="margin:3px;' + (on ? 'border-color:var(--accent);background:var(--tint-p);font-weight:700' : '') + '">' + esc(x.n) + '</button>';
    }).join('');
    el.innerHTML = '<div class="anim-h"><b>&#9654; Pick a threat, see which control stops it</b></div><div class="stage">' +
      '<div>' + btns + '</div>' +
      '<div class="pop" style="margin-top:10px;border:2px solid var(--ok);background:var(--okbg);border-radius:10px;padding:10px 14px">' +
      '<div style="font-size:1.02rem;color:var(--ink)"><b>' + esc(t.c) + '</b></div>' +
      '<div class="small" style="color:var(--muted);margin:2px 0 6px">Where: ' + esc(t.where) + '</div>' +
      '<div style="color:var(--ink)">' + t.why + '</div>' +
      '<div class="small" style="margin-top:6px;color:var(--bad)">Why not the others: ' + esc(t.not) + '</div></div></div>';
    Array.prototype.forEach.call(el.querySelectorAll('button[data-k]'), function(b){ b.onclick = function(){ cur = b.getAttribute('data-k'); draw(); }; });
  }
  draw();
})();
