/* ---------- d1s12: a packet from a private subnet to S3, via NAT and then via a gateway endpoint ---------- */
(function(){
  var SEG = {
    'ec2-nat': 'M140,245 L140,156',
    'nat-igw': 'M180,120 L262,56',
    'igw-s3':  'M352,40 C450,40 520,90 540,166',
    'ec2-gwe': 'M180,268 L330,268',
    'gwe-s3':  'M430,262 C480,250 520,240 540,222'
  };
  var POS = {ec2:[140,267], nat:[140,132], igw:[306,40], gwe:[380,268], s3:[545,195]};
  function tile(x, y, w, hh, col, txt, sub, dim){
    return '<g' + (dim ? ' opacity=".35"' : '') + '><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + hh + '" rx="6" style="fill:' + col + '"/>' +
      '<text x="' + (x + w / 2) + '" y="' + (y + hh / 2 + (sub ? -2 : 4)) + '" class="w" text-anchor="middle">' + txt + '</text>' +
      (sub ? '<text x="' + (x + w / 2) + '" y="' + (y + hh / 2 + 12) + '" class="w" text-anchor="middle" style="font-size:10px;font-weight:400">' + sub + '</text>' : '') + '</g>';
  }
  function rt(title, rows, hl){
    return '<div style="margin-bottom:10px"><div class="small" style="font-weight:700;color:var(--ink)">' + title + '</div>' +
      '<table class="t" style="font-size:.8rem;margin:4px 0"><tr><th>Destination</th><th>Target</th></tr>' +
      rows.map(function(r, i){
        var st = i === hl ? ' style="background:var(--tint-y);font-weight:700"' : (r.n ? ' class="pop" style="background:var(--tint-g)"' : '');
        return '<tr' + st + '><td class="nw">' + r.d + '</td><td class="nw">' + r.t + '</td></tr>';
      }).join('') + '</table></div>';
  }
  Anim('a-d1s12-s3path', {
    title:'One packet to S3: through NAT, then through a gateway endpoint',
    intro:'An EC2 instance in a <b>private subnet</b> in us-east-1 uploads data to an S3 bucket in the same Region. Assume <b>1,000 GB a month</b>. Press <b>Step</b> to follow the route-table lookups.',
    init:function(){ return {pos:'ec2', lit:{}, hl:-1, pubShown:false, hlPub:-1, gwe:false, cost:null, note:''}; },
    steps:[
      {c:'The SDK resolves <code>s3.us-east-1.amazonaws.com</code> to an S3 <b>public</b> address. The VPC router now checks the route table of the <b>private subnet</b>.',
       f:function(s){ s.hl = -2; }},
      {p:'Which route matches an S3 public address: the local route or 0.0.0.0/0?',
       c:'The destination is not inside 10.0.0.0/16, so <b>local</b> does not match. Only <b>0.0.0.0/0</b> matches, and its target is the NAT gateway in the public subnet.',
       f:function(s){ s.hl = 1; s.pos = 'nat'; s.lit['ec2-nat'] = 1; }},
      {c:'The NAT gateway rewrites the source to its own address and sends the packet on. Now the <b>public subnet\'s</b> route table applies: 0.0.0.0/0 &rarr; internet gateway.',
       f:function(s){ s.hl = -1; s.pubShown = true; s.hlPub = 1; s.pos = 'igw'; s.lit['nat-igw'] = 1; }},
      {c:'The internet gateway maps the NAT gateway to its <b>Elastic IP</b> and the packet reaches S3. It stayed on the AWS network, but every GB was <b>processed by the NAT gateway</b>.',
       f:function(s){ s.hlPub = -1; s.pos = 's3'; s.lit['igw-s3'] = 1; s.cost = 'nat'; }},
      {p:'You create an S3 <b>gateway endpoint</b> and associate it with the private route table. 0.0.0.0/0 is still there. Which route will S3 traffic use?',
       c:'A new route appears: destination = the <b>S3 prefix list</b> (S3\'s address ranges in this Region), target = the endpoint. Those ranges are <b>more specific</b> than 0.0.0.0/0, so longest prefix match picks the endpoint.',
       f:function(s){ s.gwe = true; s.pos = 'ec2'; s.lit = {}; s.pubShown = false; s.hl = 2; s.cost = 'nat'; }},
      {c:'The packet goes from the instance straight to the endpoint and on to S3. No NAT gateway, no internet gateway, no Elastic IP. The gateway endpoint has <b>no hourly and no per-GB charge</b>.',
       f:function(s){ s.pos = 's3'; s.lit['ec2-gwe'] = 1; s.lit['gwe-s3'] = 1; s.hl = 2; s.cost = 'gwe'; }},
      {c:'What did not change: other internet traffic still uses the NAT gateway, S3 buckets in <b>other Regions</b> still go through NAT (prefix lists are per Region), and <b>on-premises</b> clients cannot use a gateway endpoint; they need an interface endpoint (about $0.01 per GB plus hourly).',
       f:function(s){ s.note = 'still'; s.hl = 1; }}
    ],
    render:function(s, el){
      var path = function(k){
        var on = s.lit[k];
        if ((k === 'ec2-gwe' || k === 'gwe-s3') && !s.gwe) return '';
        return '<path d="' + SEG[k] + '" style="fill:none;stroke:' + (on ? 'var(--accent)' : 'var(--line2)') + ';stroke-width:' + (on ? 3 : 1.5) + (on ? '' : ';stroke-dasharray:5 4') + '"' + (on ? ' class="flash" marker-end="url(#va)"' : '') + '/>';
      };
      var p = POS[s.pos];
      var svg = '<svg viewBox="0 0 600 340" style="width:100%;max-width:600px;display:block">' +
        '<rect x="6" y="6" width="588" height="328" rx="10" style="fill:none;stroke:var(--muted);stroke-dasharray:6 4"/><text x="16" y="24" class="m" style="fill:var(--muted);font-size:11px">Region us-east-1</text>' +
        '<rect x="30" y="60" width="430" height="262" rx="8" style="fill:none;stroke:#8C4FFF;stroke-width:2"/><text x="40" y="78" style="fill:var(--ink);font-size:12px;font-weight:600">VPC 10.0.0.0/16</text>' +
        '<rect x="48" y="88" width="190" height="96" rx="6" style="fill:var(--tint-g);stroke:var(--line2)"/><text x="56" y="102" style="fill:var(--ink);font-size:10px">Public subnet 10.0.1.0/24 (AZ a)</text>' +
        '<rect x="48" y="196" width="190" height="112" rx="6" style="fill:var(--tint-p);stroke:var(--line2)"/><text x="56" y="210" style="fill:var(--ink);font-size:10px">Private subnet 10.0.2.0/24 (AZ a)</text>' +
        path('ec2-nat') + path('nat-igw') + path('igw-s3') + path('ec2-gwe') + path('gwe-s3') +
        tile(100, 110, 80, 46, '#8C4FFF', 'NAT gateway', 'EIP', s.gwe && !s.lit['ec2-nat']) +
        tile(100, 245, 80, 44, '#ED7100', 'EC2', '10.0.2.15') +
        tile(262, 22, 90, 36, '#8C4FFF', 'Internet gateway', '', s.gwe && !s.lit['nat-igw']) +
        (s.gwe ? '<g class="pop">' + tile(330, 246, 100, 44, '#8C4FFF', 'Gateway endpoint', 'vpce (S3)') + '</g>' : '<rect x="330" y="246" width="100" height="44" rx="6" style="fill:none;stroke:var(--line2);stroke-dasharray:4 3"/><text x="380" y="272" class="m" text-anchor="middle" style="fill:var(--muted);font-size:10px">no endpoint yet</text>') +
        tile(500, 166, 90, 56, '#7AA116', 'Amazon S3', 'public endpoint') +
        '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8" class="pop" style="fill:var(--accent);stroke:#fff;stroke-width:2"/>' +
        '</svg>';
      var rows = [{d:'10.0.0.0/16', t:'local'}, {d:'0.0.0.0/0', t:'nat-gw (AZ a)'}];
      if (s.gwe) rows.push({d:'pl-xxxx (S3 prefix list)', t:'vpce-s3', n:1});
      var side = rt('Private subnet route table', rows, s.hl >= 0 ? s.hl : -1) +
        (s.pubShown ? rt('Public subnet route table', [{d:'10.0.0.0/16', t:'local'}, {d:'0.0.0.0/0', t:'igw'}], s.hlPub) : '');
      var cost = '';
      if (s.cost === 'nat') cost = '<div style="border:1px solid var(--line2);border-radius:8px;padding:8px 10px;background:var(--tint-r)"><b>Via NAT gateway</b><br>1,000 GB x $0.045 processing = <b>$45 a month</b><br><span class="small">plus $0.045 per NAT gateway-hour (US East pricing example)</span></div>';
      if (s.cost === 'gwe') cost = '<div class="pop" style="border:1px solid var(--line2);border-radius:8px;padding:8px 10px;background:var(--tint-g)"><b>Via gateway endpoint</b><br>1,000 GB x $0 = <b>$0</b><br><span class="small">was $45 of NAT processing; the NAT gateway is still needed for other internet traffic</span></div>';
      if (s.note === 'still') cost += '<div class="small" style="margin-top:8px">0.0.0.0/0 &rarr; NAT stays for non-S3 traffic and for S3 in other Regions.</div>';
      el.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start"><div style="flex:1 1 420px;min-width:320px">' + svg + '</div><div style="flex:0 1 270px;min-width:230px">' + side + cost + '</div></div>';
    }
  });
})();
