/* ---------- d1s14: Transit Gateway route tables with two segments plus shared services ---------- */
(function(){
  var V = {
    A: {n:'Prod-A', cidr:'10.0.0.0/16', seg:'prod', x:20,  y:20},
    B: {n:'Prod-B', cidr:'10.1.0.0/16', seg:'prod', x:20,  y:240},
    C: {n:'Dev-C',  cidr:'10.4.0.0/16', seg:'dev',  x:390, y:20},
    S: {n:'Shared-S', cidr:'10.9.0.0/16', seg:'shared', x:390, y:240}
  };
  var COL = {prod:'#DD344C', dev:'#7AA116', shared:'#8C4FFF'};
  var HUB = [280, 160];
  function center(k){ var v = V[k]; return [v.x + 75, v.y + 30]; }
  Anim('a-d1s14-tgw', {
    title:'Transit Gateway segmentation: association vs propagation',
    intro:'Four VPCs in one Region: two prod, one dev, one shared services. Goal: prod and dev both reach shared services, but never each other. The TGW\'s default route table association and propagation are turned off. Press <b>Step</b>.',
    init:function(){ return {att:false, assoc:false, prop:{prod:[], dev:[], shared:[]}, black:false, lit:[], hl:null, res:'', vpcrt:false}; },
    steps:[
      {c:'Attach the four VPCs. Each attachment places one ENI in one subnet per AZ. No route tables are linked yet, so nothing can flow.',
       f:function(s){ s.att = true; }},
      {c:'Create three route tables and <b>associate</b>: Prod-A and Prod-B with <b>RT-prod</b>, Dev-C with <b>RT-dev</b>, Shared-S with <b>RT-shared</b>. Association = the table read for packets <b>arriving from</b> that attachment; exactly one per attachment.',
       f:function(s){ s.assoc = true; }},
      {c:'<b>Propagate</b>: Prod-A, Prod-B and Shared-S into RT-prod; Dev-C and Shared-S into RT-dev; all three workload VPCs into RT-shared. Propagation installs an attachment\'s CIDRs; one attachment can propagate into many tables.',
       f:function(s){ s.prop = {prod:['A','B','S'], dev:['C','S'], shared:['A','B','C']}; }},
      {c:'Prod-A sends to 10.9.1.10 in Shared-S. It arrived from Prod-A, so <b>RT-prod</b> is read: 10.9.0.0/16 &rarr; Shared-S. The reply arrives from Shared-S, so <b>RT-shared</b> is read: 10.0.0.0/16 &rarr; Prod-A. Delivered both ways.',
       f:function(s){ s.lit = ['A', 'S']; s.hl = {rt:'prod', d:'10.9.0.0/16'}; s.res = 'ok'; }},
      {p:'Dev-C sends to 10.0.0.5 in Prod-A. Which table is read, and what happens?',
       c:'The packet arrived from Dev-C, so <b>RT-dev</b> is read. It holds only 10.4.0.0/16 and 10.9.0.0/16: <b>no route</b> to 10.0.0.0/16, so the TGW drops it. Segmentation comes from routes you did not propagate.',
       f:function(s){ s.lit = ['C', 'A']; s.hl = {rt:'dev', d:'none'}; s.res = 'drop'; }},
      {p:'To protect against someone propagating Prod-A into RT-dev later, should the blackhole be 10.0.0.0/15 (both prod VPCs) or the exact /16s?',
       c:'The exact <b>10.0.0.0/16 and 10.1.0.0/16</b>. A static route beats a propagated one only for the <b>same prefix</b>; a /15 blackhole would lose to a more specific propagated /16, because longest prefix match is applied first.',
       f:function(s){ s.black = true; s.lit = []; s.hl = {rt:'dev', d:'black'}; s.res = ''; }},
      {c:'Do not forget the VPC side: each VPC\'s subnet route tables need a route such as 10.0.0.0/8 &rarr; TGW. The TGW tables only decide what happens <b>after</b> a packet reaches the TGW. To allow inspected prod-dev traffic later, you would route it to an inspection VPC attachment (with appliance mode) instead of propagating.',
       f:function(s){ s.vpcrt = true; s.hl = null; }}
    ],
    render:function(s, el){
      var svg = '<svg viewBox="0 0 560 320" style="width:100%;max-width:560px;display:block">';
      Object.keys(V).forEach(function(k){
        var c = center(k), on = s.lit.indexOf(k) >= 0;
        if (s.att) svg += '<line x1="' + c[0] + '" y1="' + c[1] + '" x2="' + HUB[0] + '" y2="' + HUB[1] + '" style="stroke:' + (on ? (s.res === 'drop' && k === 'A' ? 'var(--bad)' : 'var(--accent)') : (s.assoc ? COL[V[k].seg] : 'var(--muted)')) + ';stroke-width:' + (on ? 4 : 2) + (s.res === 'drop' && k === 'A' ? ';stroke-dasharray:6 4' : '') + '"' + (on ? ' class="flash"' : '') + '/>';
      });
      svg += '<circle cx="' + HUB[0] + '" cy="' + HUB[1] + '" r="42" style="fill:#8C4FFF"/><text x="' + HUB[0] + '" y="' + (HUB[1] - 2) + '" class="w" text-anchor="middle" style="font-size:13px">Transit</text><text x="' + HUB[0] + '" y="' + (HUB[1] + 14) + '" class="w" text-anchor="middle" style="font-size:13px">Gateway</text>';
      Object.keys(V).forEach(function(k){
        var v = V[k];
        svg += '<rect x="' + v.x + '" y="' + v.y + '" width="150" height="60" rx="8" style="fill:var(--card);stroke:' + (s.assoc ? COL[v.seg] : 'var(--line2)') + ';stroke-width:2.5"/>' +
          '<text x="' + (v.x + 75) + '" y="' + (v.y + 24) + '" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">' + v.n + '</text>' +
          '<text x="' + (v.x + 75) + '" y="' + (v.y + 42) + '" text-anchor="middle" style="fill:var(--muted);font-size:11px">' + v.cidr + '</text>' +
          (s.vpcrt ? '<text x="' + (v.x + 75) + '" y="' + (v.y + 56) + '" text-anchor="middle" class="pop" style="fill:var(--accent);font-size:9.5px">10.0.0.0/8 &rarr; tgw</text>' : '');
      });
      if (s.res === 'drop') svg += '<g class="pop"><circle cx="' + HUB[0] + '" cy="' + (HUB[1] - 62) + '" r="13" style="fill:var(--bad)"/><text x="' + HUB[0] + '" y="' + (HUB[1] - 57) + '" text-anchor="middle" style="fill:#fff;font-weight:700;font-size:14px">&#10007;</text></g>';
      if (s.res === 'ok') svg += '<g class="pop"><circle cx="' + HUB[0] + '" cy="' + (HUB[1] + 62) + '" r="13" style="fill:var(--ok)"/><text x="' + HUB[0] + '" y="' + (HUB[1] + 67) + '" text-anchor="middle" style="fill:#fff;font-weight:700;font-size:14px">&#10003;</text></g>';
      svg += '</svg>';
      var side = ['prod', 'dev', 'shared'].map(function(rt){
        var assoc = Object.keys(V).filter(function(k){ return s.assoc && V[k].seg === rt; }).map(function(k){ return V[k].n; });
        var rows = s.prop[rt].map(function(k){ return {d:V[k].cidr, t:V[k].n, ty:'propagated'}; });
        if (rt === 'dev' && s.black) rows.push({d:'10.0.0.0/16', t:'blackhole', ty:'static', n:1}, {d:'10.1.0.0/16', t:'blackhole', ty:'static', n:1});
        var hot = s.hl && s.hl.rt === rt;
        var body = rows.length ? rows.map(function(r){
          var mark = hot && (r.d === s.hl.d || (s.hl.d === 'black' && r.ty === 'static'));
          return '<tr' + (mark ? ' style="background:var(--tint-y);font-weight:700"' : (r.n ? ' class="pop" style="background:var(--tint-r)"' : '')) + '><td class="nw">' + r.d + '</td><td class="nw">' + r.t + '</td><td class="nw small">' + r.ty + '</td></tr>';
        }).join('') : '<tr><td colspan="3" class="small">no routes</td></tr>';
        if (hot && s.hl.d === 'none') body += '<tr style="background:var(--tint-r)"><td colspan="3" class="nw"><b>10.0.0.5: no match, dropped</b></td></tr>';
        return '<div style="margin-bottom:8px;border-left:4px solid ' + COL[rt] + ';padding-left:8px' + (hot ? ';background:var(--soft2)' : '') + '"><div class="small" style="color:var(--ink)"><b>RT-' + rt + '</b> &middot; associated: ' + (assoc.length ? assoc.join(', ') : '-') + '</div>' +
          '<table class="t" style="font-size:.78rem;margin:3px 0"><tr><th>Destination</th><th>Target</th><th>Type</th></tr>' + body + '</table></div>';
      }).join('');
      el.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start"><div style="flex:1 1 400px;min-width:300px">' + svg + '</div><div style="flex:0 1 300px;min-width:250px">' + side + '</div></div>';
    }
  });
})();

/* ---------- d1s14: connectivity chooser ---------- */
(function(){
  var el = document.getElementById('a-d1s14-chooser'); if (!el) return;
  var Q = [
    {k:'what', t:'What must be connected?', o:[['net','Whole networks (any host to any host)'], ['svc','One or a few services']]},
    {k:'n', t:'How many VPCs?', o:[['few','2-3'], ['mid','4-50'], ['many','More than 50']]},
    {k:'ov', t:'Do CIDRs overlap?', o:[['no','No'], ['yes','Yes']]},
    {k:'mr', t:'Regions involved?', o:[['one','One Region'], ['few','2-3 Regions'], ['many','Many Regions, global']]},
    {k:'insp', t:'Central inspection between VPCs?', o:[['no','No'], ['yes','Yes']]}
  ];
  var st = {what:'net', n:'mid', ov:'no', mr:'one', insp:'no'};
  function pick(){
    if (st.what === 'svc') {
      return {name:'AWS PrivateLink (or VPC Lattice)', why:'You need access to specific services, not routing between networks. PrivateLink puts an interface endpoint (an ENI with a local IP) in each consumer VPC, so <b>overlapping CIDRs do not matter</b> and only the consumer can start connections.' + (st.mr !== 'one' ? ' Cross-Region access to endpoint services has been available since Nov 2024.' : '') + ' If many HTTP or gRPC services across accounts need IAM-authorized calls, a <b>VPC Lattice service network</b> fits better (Day 3).',
        not:'Peering, TGW and Cloud WAN would expose whole networks and need non-overlapping CIDRs.'};
    }
    if (st.ov === 'yes') {
      return {name:'Renumber, or translate', why:'Layer-3 options need unique CIDRs: <b>peering cannot be created</b> with any overlap and a TGW cannot route two identical destinations. Exam-era answers: renumber (secondary CIDR, new VPC), or a <b>private NAT gateway</b> with small routable ranges behind a TGW. Since Oct 2026 TGW and Cloud WAN also offer <b>1:1 NAT</b> on attachments.',
        not:'If only a few services must be shared, switch the first answer to "services" and use PrivateLink.'};
    }
    if (st.mr === 'many' || (st.mr === 'few' && st.n === 'many')) {
      return {name:'AWS Cloud WAN', why:'A global network across many Regions with segments, attachment policies by tag and <b>service insertion</b> (send-via, send-to) for inspection, all from one JSON policy. AWS builds the core network edges and the inter-Region routing.' + (st.insp === 'yes' ? ' Central inspection is a <b>send-via</b> action between segments.' : ''),
        not:'Many TGWs with inter-Region peering need static routes per peering and your own automation; a peering mesh does not scale.'};
    }
    if (st.n === 'few' && st.insp === 'no') {
      return {name:'VPC peering', why:'Two or three VPCs without central inspection: peering has <b>no hourly and no processing fee</b>, same-AZ traffic is free, and it works across accounts and Regions.' + (st.mr !== 'one' ? ' Inter-Region peering pays inter-Region transfer only.' : ''),
        not:'A TGW would add $0.05 per attachment-hour and $0.02 per GB for no extra benefit. Peering is not transitive, so revisit this when the count grows.'};
    }
    return {name:'AWS Transit Gateway' + (st.mr === 'few' ? ' per Region, peered' : ''), why:'A Regional hub for many VPCs, VPNs and Direct Connect, with <b>route tables per segment</b> (association plus propagation), shared to other accounts through RAM. Up to 5,000 attachments.' + (st.insp === 'yes' ? ' For inspection, route segment traffic to an inspection VPC with <b>appliance mode</b> on its attachment, or a natively attached Network Firewall.' : '') + (st.mr === 'few' ? ' Between 2-3 Regions, peer the TGWs and add <b>static routes</b> (no propagation over peering).' : ''),
      not:'A peering mesh grows n(n-1)/2 and cannot route transitively or insert a firewall; Cloud WAN pays off when many Regions need policy-driven segments.'};
  }
  function draw(){
    var r = pick();
    el.innerHTML = '<div class="anim-h"><b>&#9654; Connectivity chooser: pick the requirements</b></div><div class="stage">' +
      Q.map(function(q){
        var dis = st.what === 'svc' && q.k !== 'what' && q.k !== 'mr';
        return '<div style="margin:0 0 8px;' + (dis ? 'opacity:.45' : '') + '"><div class="small" style="color:var(--ink);font-weight:600;margin-bottom:3px">' + q.t + '</div>' +
          q.o.map(function(o){ return '<button class="btn sm' + (st[q.k] === o[0] ? ' pri' : '') + '" data-k="' + q.k + '" data-v="' + o[0] + '" style="margin:0 6px 4px 0">' + o[1] + '</button>'; }).join('') + '</div>';
      }).join('') +
      '<div class="pop" style="margin-top:10px;border:2px solid var(--ok);border-radius:10px;padding:10px 14px;background:var(--okbg)"><div style="font-weight:700;font-size:1.02rem">Recommended: ' + r.name + '</div><div style="margin-top:4px;font-size:.9rem">' + r.why + '</div><div class="small" style="margin-top:6px">Why not the others: ' + r.not + '</div></div></div>';
  }
  el.addEventListener('click', function(e){
    var b = e.target.closest('[data-k]'); if (!b) return;
    st[b.getAttribute('data-k')] = b.getAttribute('data-v'); draw();
  });
  draw();
})();
