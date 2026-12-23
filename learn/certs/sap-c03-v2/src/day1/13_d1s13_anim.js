/* ---------- d1s13: carve a /8 into IPAM pools, allocate VPCs, see a manual overlap rejected ---------- */
(function(){
  var N = {
    top:  {x:220, y:14,  w:200, t:'Top-level 10.0.0.0/8', s:'private scope', c:'#8C4FFF'},
    use1: {x:40,  y:84,  w:200, t:'us-east-1 10.0.0.0/12', s:'locale us-east-1', c:'#8C4FFF'},
    euw1: {x:400, y:84,  w:200, t:'eu-west-1 10.16.0.0/12', s:'locale eu-west-1', c:'#8C4FFF'},
    prod: {x:10,  y:154, w:150, t:'prod 10.0.0.0/14', s:'/16 to /24, default /20', c:'#DD344C'},
    dev:  {x:180, y:154, w:150, t:'dev 10.4.0.0/14', s:'tag env=dev', c:'#7AA116'},
    vpc1: {x:10,  y:224, w:120, t:'VPC-A 10.0.0.0/20', s:'allocated', c:'#ED7100'},
    vpc2: {x:140, y:224, w:120, t:'VPC-B 10.0.16.0/20', s:'allocated', c:'#ED7100'}
  };
  var E = [['top','use1'],['top','euw1'],['use1','prod'],['use1','dev'],['prod','vpc1'],['prod','vpc2']];
  function node(k, isNew){
    var n = N[k];
    return '<g' + (isNew ? ' class="pop"' : '') + '><rect x="' + n.x + '" y="' + n.y + '" width="' + n.w + '" height="44" rx="7" style="fill:' + n.c + '"/>' +
      '<text x="' + (n.x + n.w / 2) + '" y="' + (n.y + 19) + '" class="w" text-anchor="middle" style="font-size:11px">' + n.t + '</text>' +
      '<text x="' + (n.x + n.w / 2) + '" y="' + (n.y + 34) + '" class="w" text-anchor="middle" style="font-size:9.5px;font-weight:400">' + n.s + '</text></g>';
  }
  Anim('a-d1s13-ipam', {
    title:'Carve 10.0.0.0/8 into IPAM pools, allocate VPCs, then try a manual overlap',
    intro:'The network account is the <b>delegated IPAM administrator</b> for the organization (Advanced tier). Press <b>Step</b> to build the plan.',
    init:function(){ return {show:{}, fresh:{}, log:[], bad:null, rogue:false}; },
    steps:[
      {c:'Create the IPAM and provision <b>10.0.0.0/8</b> into a <b>top-level pool</b> in the private scope. No locale: it only feeds child pools.',
       f:function(s){ s.show.top = 1; s.fresh = {top:1}; s.log.push(['ok','Top-level pool provisioned: 10.0.0.0/8']); }},
      {c:'Add <b>Regional pools</b> with a locale: us-east-1 gets 10.0.0.0/12, eu-west-1 gets 10.16.0.0/12. Each Region now summarizes to one /12 route.',
       f:function(s){ s.show.use1 = 1; s.show.euw1 = 1; s.fresh = {use1:1, euw1:1}; s.log.push(['ok','Regional pools: 10.0.0.0/12 (us-east-1), 10.16.0.0/12 (eu-west-1)']); }},
      {c:'Add <b>environment pools</b> under us-east-1. The prod pool gets <b>allocation rules</b>: netmask /16 to /24, default /20, tag env=prod required. Share it with the <b>Prod OU</b> through <b>AWS RAM</b>.',
       f:function(s){ s.show.prod = 1; s.show.dev = 1; s.fresh = {prod:1, dev:1}; s.log.push(['ok','prod 10.0.0.0/14 and dev 10.4.0.0/14 created; prod shared to Prod OU']); }},
      {c:'Two prod accounts create VPCs with "IPAM-allocated CIDR". Each gets the default /20 from the next free space: <b>10.0.0.0/20</b> and <b>10.0.16.0/20</b>. IPAM never hands out the same range twice.',
       f:function(s){ s.show.vpc1 = 1; s.show.vpc2 = 1; s.fresh = {vpc1:1, vpc2:1}; s.log.push(['ok','VPC-A allocated 10.0.0.0/20']); s.log.push(['ok','VPC-B allocated 10.0.16.0/20']); }},
      {p:'An engineer in a prod account runs CreateVpc with a <b>manual</b> CIDR 10.0.16.0/20, the same as VPC-B. Does IPAM stop it?',
       c:'IPAM alone would <b>not</b>: a manual CIDR does not ask a pool. What stops it is the <b>SCP</b> that denies ec2:CreateVpc when <code>ec2:Ipv4IpamPoolId</code> is null. The call fails with AccessDenied before any VPC exists.',
       f:function(s){ s.fresh = {}; s.bad = 'scp'; s.log.push(['bad','CreateVpc 10.0.16.0/20 (manual): AccessDenied by SCP, no IPAM pool ID']); }},
      {c:'An old VPC created <b>before</b> the SCP in another account uses 10.0.16.0/24. IPAM discovered it through the Organizations integration and shows it as <b>overlapping</b> in the Resources view. Fix: renumber it, or translate.',
       f:function(s){ s.bad = 'old'; s.rogue = true; s.log.push(['warn','Discovered legacy VPC 10.0.16.0/24: overlapping, unmanaged']); }},
      {p:'A team asks the prod pool for a /14 VPC. What happens?',
       c:'The pool\'s minimum netmask is /16, so a /14 is larger than allowed and the <b>allocation fails</b>. Allocation rules stop oversized VPCs from eating the plan.',
       f:function(s){ s.bad = 'rule'; s.log.push(['bad','Allocate /14 from prod: fails, larger than the pool minimum netmask /16']); }}
    ],
    render:function(s, el){
      var svg = '<svg viewBox="0 0 640 290" style="width:100%;max-width:640px;display:block">';
      E.forEach(function(e){
        if (!s.show[e[0]] || !s.show[e[1]]) return;
        var a = N[e[0]], b = N[e[1]];
        svg += '<line x1="' + (a.x + a.w / 2) + '" y1="' + (a.y + 44) + '" x2="' + (b.x + b.w / 2) + '" y2="' + b.y + '" style="stroke:var(--muted);stroke-width:1.5" marker-end="url(#va)"/>';
      });
      Object.keys(N).forEach(function(k){ if (s.show[k]) svg += node(k, s.fresh[k]); });
      if (s.bad === 'scp') svg += '<g class="pop"><rect x="280" y="224" width="170" height="44" rx="7" style="fill:none;stroke:var(--bad);stroke-width:2;stroke-dasharray:5 3"/><text x="365" y="243" text-anchor="middle" style="fill:var(--bad);font-size:11px;font-weight:700">manual 10.0.16.0/20</text><text x="365" y="258" text-anchor="middle" style="fill:var(--bad);font-size:10px">denied by SCP</text></g>';
      if (s.rogue) svg += '<g' + (s.bad === 'old' ? ' class="pop"' : '') + '><rect x="470" y="224" width="160" height="44" rx="7" style="fill:var(--tint-y);stroke:var(--warn);stroke-width:2"/><text x="550" y="243" text-anchor="middle" style="fill:var(--ink);font-size:11px;font-weight:700">legacy 10.0.16.0/24</text><text x="550" y="258" text-anchor="middle" style="fill:var(--warn);font-size:10px">overlaps VPC-B</text></g>';
      if (s.bad === 'rule') svg += '<g class="pop"><rect x="400" y="154" width="200" height="44" rx="7" style="fill:none;stroke:var(--bad);stroke-width:2;stroke-dasharray:5 3"/><text x="500" y="173" text-anchor="middle" style="fill:var(--bad);font-size:11px;font-weight:700">request /14 from prod</text><text x="500" y="188" text-anchor="middle" style="fill:var(--bad);font-size:10px">breaks netmask rule</text></g>';
      svg += '</svg>';
      var icon = {ok:'<span style="color:var(--ok)">&#10003;</span>', bad:'<span style="color:var(--bad)">&#10007;</span>', warn:'<span style="color:var(--warn)">!</span>'};
      var log = '<div class="small" style="font-weight:700;color:var(--ink);margin-bottom:4px">IPAM activity</div>' + (s.log.length ? s.log.map(function(l, i){
        return '<div' + (i === s.log.length - 1 ? ' class="pop"' : '') + ' style="font-size:.82rem;padding:3px 0;border-bottom:1px dashed var(--line2)">' + icon[l[0]] + ' ' + esc(l[1]) + '</div>';
      }).join('') : '<div class="small">nothing yet</div>');
      el.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start"><div style="flex:1 1 440px;min-width:320px">' + svg + '</div><div style="flex:0 1 250px;min-width:220px;background:var(--soft2);border:1px solid var(--line2);border-radius:8px;padding:8px 10px">' + log + '</div></div>';
    }
  });
})();
