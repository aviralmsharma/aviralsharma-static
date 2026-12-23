/* ---------- d2s03: two hybrid DNS queries, step by step ---------- */
(function(){
  var NET = '#8C4FFF', PINK = '#E7157B';
  var E = {
    e1:[95, 98, 95, 196],
    e2:[162, 206, 288, 84],
    e3:[370, 104, 370, 136],
    e4:[585, 98, 585, 136],
    e5:[520, 160, 452, 226],
    e6:[288, 236, 162, 226]
  };
  var LBL = {e1:'1', e2:'2', e3:'3', e4:'1', e5:'2', e6:'3'};
  function node(x, y, w, hgt, t1, t2, fill, hot){
    var dark = fill !== 'card';
    return '<g' + (hot ? ' class="pop"' : '') + '><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + hgt + '" rx="6" style="fill:' + (dark ? fill : 'var(--card)') + ';stroke:' + (hot ? 'var(--accent)' : (dark ? fill : 'var(--line2)')) + ';stroke-width:' + (hot ? 3 : 1.5) + '"/>' +
      '<text x="' + (x + w / 2) + '" y="' + (y + (t2 ? hgt / 2 - 3 : hgt / 2 + 4)) + '" text-anchor="middle" class="' + (dark ? 'w' : '') + '" style="font-size:11.5px;font-weight:600' + (dark ? '' : ';fill:var(--ink)') + '">' + t1 + '</text>' +
      (t2 ? '<text x="' + (x + w / 2) + '" y="' + (y + hgt / 2 + 11) + '" text-anchor="middle" class="' + (dark ? 'w' : '') + '" style="font-size:10px' + (dark ? '' : ';fill:var(--muted)') + '">' + t2 + '</text>' : '') + '</g>';
  }
  Anim('a-d2s03-dns', {
    title:'Two hybrid DNS queries, step by step',
    intro:'The network account owns a DNS <b>hub VPC</b> (10.0.0.0/16) with an inbound and an outbound endpoint. A workload account owns a <b>spoke VPC</b> (10.1.0.0/16). The private hosted zone <b>aws.internal</b> is associated with both VPCs; corporate DNS (10.10.0.53) hosts <b>corp.local</b>. Press <b>Step</b>.',
    init:function(){ return {q:0, on:[], hot:'', ans:'', note:'', rule:false, phz:false}; },
    steps:[
      {c:'<b>Query 1.</b> A server in the data center asks its corporate DNS server for <code>app.aws.internal</code>. The corporate server does not host that zone.',
       f:function(s){ s.q = 1; s.on = ['e1']; s.hot = 'corp'; s.ans = ''; s.note = 'Question: app.aws.internal A?'; }},
      {p:'Where should the corporate DNS server send the query? (Hint: the VPC +2 address is not reachable from outside the VPC.)',
       c:'A <b>conditional forwarder</b> on the corporate server sends <code>aws.internal</code> queries to the <b>inbound endpoint</b> IPs 10.0.1.10 and 10.0.2.10 in the hub VPC, over Direct Connect or VPN. Two IPs in two AZs keep it working if one AZ fails.',
       f:function(s){ s.on = ['e1', 'e2']; s.hot = 'in'; s.note = 'Forwarded to 10.0.1.10 / 10.0.2.10'; }},
      {c:'The inbound endpoint hands the query to the <b>VPC Resolver</b> of the hub VPC. Because <b>aws.internal is associated with the hub VPC</b>, it answers <b>10.1.5.20</b>, and the answer returns the same way. If the zone were associated only with the spoke, this would return NXDOMAIN.',
       f:function(s){ s.on = ['e1', 'e2', 'e3']; s.hot = 'res'; s.ans = 'app.aws.internal = 10.1.5.20'; s.note = 'Answered from the PHZ associated with the hub VPC'; }},
      {c:'<b>Query 2.</b> An EC2 instance in the spoke VPC asks for <code>db.corp.local</code>. Like every instance, it sends the query to its own VPC Resolver at <b>10.1.0.2</b> (VPC +2). The spoke has no endpoints.',
       f:function(s){ s.q = 2; s.on = ['e4']; s.hot = 'ec2'; s.ans = ''; s.note = 'Question: db.corp.local A?'; }},
      {p:'The spoke VPC has no endpoint and no DNS server. How can its Resolver reach the corporate DNS server?',
       c:'The network account created a <b>forwarding rule</b> for <code>corp.local</code> (targets 10.10.0.53, via the hub outbound endpoint) and <b>shared it with RAM</b>. The workload account associated it with the spoke VPC. The rule matches, so the Resolver uses the hub <b>outbound endpoint</b>. The spoke needs no network path to the hub VPC for this.',
       f:function(s){ s.on = ['e4', 'e5']; s.hot = 'out'; s.rule = true; s.note = 'Rule corp.local matched (most specific rule wins)'; }},
      {c:'The query leaves from the outbound endpoint ENIs (source 10.0.1.20 or 10.0.2.20) to 10.10.0.53 across DX or VPN. The endpoint security group must allow port 53 out, and the corporate firewall must allow those source IPs.',
       f:function(s){ s.on = ['e4', 'e5', 'e6']; s.hot = 'corp'; s.note = 'Sent from 10.0.1.20 to 10.10.0.53, TCP/UDP 53'; }},
      {c:'Corporate DNS answers <b>172.16.4.8</b>. VPC Resolver returns it to the instance and <b>caches</b> it for the TTL. If Resolver query logging is on for the spoke VPC, this query (not the cached repeats) is logged.',
       f:function(s){ s.hot = 'ec2'; s.ans = 'db.corp.local = 172.16.4.8'; s.note = 'Answer cached for the TTL; logged once'; }},
      {p:'A team now creates a private hosted zone called <b>corp.local</b> and associates it with the spoke VPC. Which answers db.corp.local: the PHZ or the forwarding rule?',
       c:'The <b>forwarding rule</b>. For the same domain name, a Resolver rule takes precedence over a private hosted zone, so the PHZ is ignored. To answer a subdomain from AWS, use a PHZ such as <code>aws.corp.local</code> plus a <b>system rule</b> for it.',
       f:function(s){ s.phz = true; s.hot = 'phz'; s.note = 'Rule beats PHZ for the same name'; }}
    ],
    render:function(s, el){
      var svg = '<svg viewBox="0 0 680 330" style="width:100%;max-width:680px;display:block">';
      svg += '<rect x="10" y="20" width="170" height="295" rx="10" style="fill:none;stroke:var(--muted);stroke-dasharray:6 4"/><text x="20" y="38" style="font-size:11px;fill:var(--ink)">Data center</text>';
      svg += '<rect x="270" y="20" width="200" height="295" rx="10" style="fill:none;stroke:#CD2264;stroke-width:2"/><text x="280" y="38" style="font-size:11px;fill:var(--ink)">Hub VPC 10.0.0.0/16 (network acct)</text>';
      svg += '<rect x="500" y="20" width="170" height="295" rx="10" style="fill:none;stroke:#CD2264;stroke-width:1.5;stroke-dasharray:5 3"/><text x="510" y="38" style="font-size:11px;fill:var(--ink)">Spoke VPC 10.1.0.0/16</text>';
      svg += '<text x="225" y="170" text-anchor="middle" style="font-size:10px;fill:var(--muted)">DX / VPN</text>';
      Object.keys(E).forEach(function(k){
        var e = E[k], on = s.on.indexOf(k) >= 0;
        svg += '<line x1="' + e[0] + '" y1="' + e[1] + '" x2="' + e[2] + '" y2="' + e[3] + '" marker-end="url(#va)" style="stroke:' + (on ? 'var(--accent)' : 'var(--line2)') + ';stroke-width:' + (on ? 3 : 1.2) + (on ? '' : ';stroke-dasharray:4 4') + '"' + (on && k === s.on[s.on.length - 1] ? ' class="flash"' : '') + '/>';
        if (on) svg += '<text x="' + ((e[0] + e[2]) / 2 + 8) + '" y="' + ((e[1] + e[3]) / 2 - 8) + '" style="font-size:10px;fill:var(--accent);font-weight:700">' + LBL[k] + '</text>';
      });
      svg += node(30, 60, 130, 38, 'App server', 'on-premises', 'card', s.hot === 'srv');
      svg += node(30, 196, 130, 44, 'Corporate DNS', '10.10.0.53, corp.local', 'card', s.hot === 'corp');
      svg += node(290, 56, 160, 48, 'Inbound endpoint', '10.0.1.10, 10.0.2.10', NET, s.hot === 'in');
      svg += node(290, 136, 160, 40, 'VPC Resolver (hub)', 'PHZ aws.internal', NET, s.hot === 'res');
      svg += node(290, 212, 160, 48, 'Outbound endpoint', '10.0.1.20, 10.0.2.20', NET, s.hot === 'out');
      svg += node(520, 60, 130, 38, 'EC2 instance', 'spoke account', 'card', s.hot === 'ec2');
      svg += node(520, 136, 130, 40, 'VPC Resolver', '10.1.0.2 (+2)', NET, false);
      svg += '<g' + (s.rule ? ' class="pop"' : '') + '><rect x="512" y="200" width="146" height="40" rx="6" style="fill:' + (s.rule ? PINK : 'var(--soft2)') + ';stroke:' + PINK + '"/><text x="585" y="217" text-anchor="middle" class="' + (s.rule ? 'w' : '') + '" style="font-size:10.5px;font-weight:600;' + (s.rule ? '' : 'fill:var(--muted)') + '">Rule corp.local</text><text x="585" y="231" text-anchor="middle" class="' + (s.rule ? 'w' : '') + '" style="font-size:9.5px' + (s.rule ? '' : ';fill:var(--muted)') + '">shared via RAM</text></g>';
      svg += '<rect x="512" y="250" width="146" height="26" rx="6" style="fill:var(--card);stroke:' + NET + '"/><text x="585" y="267" text-anchor="middle" style="font-size:10px;fill:var(--ink)">PHZ aws.internal</text>';
      if (s.phz) svg += '<g class="pop"><rect x="512" y="282" width="146" height="26" rx="6" style="fill:var(--tint-r);stroke:var(--bad)"/><text x="585" y="299" text-anchor="middle" style="font-size:10px;fill:var(--ink)">PHZ corp.local (ignored)</text></g>';
      svg += '</svg>';
      var side = '<div style="font-size:.86rem"><div style="margin-bottom:6px"><b>' + (s.q === 1 ? 'Query 1: on-premises to AWS name' : s.q === 2 ? 'Query 2: AWS to on-premises name' : 'Ready') + '</b></div>' +
        (s.note ? '<div style="margin-bottom:6px">' + s.note + '</div>' : '') +
        (s.ans ? '<div class="pop" style="border:2px solid var(--ok);border-radius:8px;padding:6px 10px;background:var(--okbg)"><b style="color:var(--ok)">&#10003; ' + s.ans + '</b></div>' : '') + '</div>';
      el.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start"><div style="flex:1 1 440px;min-width:300px">' + svg + '</div><div style="flex:0 1 220px;min-width:200px">' + side + '</div></div>';
    }
  });
})();
