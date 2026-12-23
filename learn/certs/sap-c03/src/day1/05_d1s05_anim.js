/* ---------- d1s05: share subnets to an OU, participant launches and is limited ---------- */
(function(){
  function box(title, body, st, cls){
    return '<div class="' + (cls || '') + '" style="border-radius:10px;padding:8px 10px;' + st + '"><b>' + title + '</b>' + body + '</div>';
  }
  function item(txt, on, hl, col){
    return '<div class="' + (hl ? 'flash' : '') + '" style="font-size:.82rem;padding:2px 6px;margin:3px 0;border-radius:5px;' +
      (on ? 'background:' + (col || 'var(--soft)') + ';border:1px solid var(--line2)' : 'opacity:.35;border:1px dashed var(--line2)') + '">' + txt + '</div>';
  }
  Anim('a-d1s05-share', {
    title:'VPC sharing: owner shares subnets, participants launch, the network stays the owner\'s',
    intro:'The <b>Network account</b> owns a prod VPC. The <b>Workloads/Prod</b> OU holds the Payments and Orders accounts. Press <b>Step</b>.',
    init:function(){ return {vpc:false, orgShare:false, share:false, ec2:false, sg:false, rtTry:false, igwTry:false, newAcct:false, bill:false, last:'', ev:[]}; },
    steps:[
      {c:'The Network account builds the VPC: two private subnets (<code>app-a</code> in AZ ID use1-az1, <code>app-b</code> in use1-az2), a route table with a route to the transit gateway, a NACL and a NAT gateway.', f:function(s){ s.vpc = true; s.last = 'vpc'; s.ev.push({t:'Network: VPC, subnets, route table, NAT created', c:'n'}); }},
      {c:'Once per organization, the management account enables <b>sharing with AWS Organizations</b> in the RAM console. RAM creates its service-linked role. From now on, shares inside the org need <b>no invitations</b>.', f:function(s){ s.orgShare = true; s.last = 'org'; s.ev.push({t:'Mgmt: ram enable-sharing-with-aws-organization', c:'g'}); }},
      {c:'The Network account creates a resource share: the two subnets, the permission <code>AWSRAMDefaultPermissionSubnet</code> (RunInstances, CreateNetworkInterface, DescribeSubnets), principal = <b>the OU</b>. Both accounts see the subnets at once.', f:function(s){ s.share = true; s.last = 'share'; s.ev.push({t:'RAM share prod-subnets -> OU Workloads/Prod', c:'g'}); }},
      {c:'Payments creates its <b>own security group</b> and launches an instance into <code>app-a</code>. Payments owns the instance, its ENI and the SG, and pays for the instance. The Network account can describe the ENI but cannot modify it.', f:function(s){ s.ec2 = true; s.sg = true; s.last = 'ec2'; s.ev.push({t:'Payments: CreateSecurityGroup, RunInstances in app-a', c:'g'}); }},
      {p:'Payments needs to reach a partner network and tries to add a route <code>10.50.0.0/16</code> to the subnet\'s route table. What happens?', c:'<b>Denied.</b> Route tables in a shared VPC belong to the owner; participants can only <b>describe</b> them. Payments must ask the network team, who keep routing consistent for every participant.', f:function(s){ s.rtTry = true; s.last = 'rt'; s.ev.push({t:'Payments: CreateRoute -> denied (owner resource)', c:'r'}); }},
      {c:'Payments then tries to create and attach its own internet gateway. Also <b>denied</b>: participants cannot create, attach or delete internet gateways, NAT gateways or transit gateway attachments in a shared VPC.', f:function(s){ s.igwTry = true; s.last = 'igw'; s.ev.push({t:'Payments: AttachInternetGateway -> denied', c:'r'}); }},
      {c:'Account Factory vends a new <b>Billing</b> account into Workloads/Prod. Because the share targets the OU, Billing sees the subnets immediately. Nobody edited the share.', f:function(s){ s.newAcct = true; s.last = 'new'; s.ev.push({t:'Billing joins OU -> subnets visible (no change to share)', c:'g'}); }},
      {p:'Payments\' instance downloads patches through the NAT gateway. Who pays the NAT gateway hourly and data processing charges?', c:'The <b>VPC owner</b> (Network account) pays NAT gateway, transit gateway and endpoint charges, and public IPv4 addresses. Payments pays for its instance and for its inter-AZ and peering data transfer. Traffic inside one AZ ID is free, whoever owns the resources.', f:function(s){ s.bill = true; s.last = 'bill'; s.ev.push({t:'Bill: NAT -> Network account; instance -> Payments', c:'n'}); }}
    ],
    render:function(s, el){
      var own = box('Network account (owner)',
        item('VPC 10.0.0.0/16 &middot; subnets app-a, app-b', s.vpc, s.last === 'vpc') +
        item('Route table (to TGW) &middot; NACL', s.vpc, s.last === 'rt', s.rtTry ? 'var(--tint-r)' : null) +
        item('NAT gateway &middot; TGW attachment' + (s.bill ? ' <b style="color:var(--warn)">&middot; billed here</b>' : ''), s.vpc, s.last === 'bill' || s.last === 'igw', s.bill ? 'var(--tint-y)' : null) +
        item('RAM share: subnets &rarr; OU Workloads/Prod', s.share, s.last === 'share', 'var(--tint-p)'),
        'background:var(--card);border:2px solid #8C4FFF');
      var mg = box('Management account',
        item('RAM: sharing with Organizations enabled', s.orgShare, s.last === 'org', 'var(--tint-g)'),
        'background:var(--card);border:1px solid #E7157B', '');
      function part(name, active, extra){
        var body = item('Sees subnets app-a, app-b', s.share && active, s.last === 'share' || (name === 'Billing' && s.last === 'new'), 'var(--tint-g)') + extra;
        return box(name, body, 'background:var(--card);border:1px solid var(--line2);flex:1;min-width:150px' + (active ? '' : ';opacity:.4'));
      }
      var pay = part('Payments', true,
        item('Own SG + EC2 in app-a' + (s.bill ? ' <b style="color:var(--warn)">&middot; billed here</b>' : ''), s.ec2, s.last === 'ec2', 'var(--tint-g)') +
        item('Add route &#10007; denied', s.rtTry, s.last === 'rt', 'var(--tint-r)') +
        item('Attach IGW &#10007; denied', s.igwTry, s.last === 'igw', 'var(--tint-r)'));
      var ord = part('Orders', true, '');
      var bil = part('Billing', s.newAcct, '');
      var col = {g:'var(--ok)', r:'var(--bad)', n:'var(--muted)'};
      var log = s.ev.length ? s.ev.map(function(e, i){ return '<div class="' + (i === s.ev.length - 1 ? 'pop' : '') + '" style="font-family:var(--mono);font-size:.76rem;color:' + col[e.c] + '">' + esc(e.t) + '</div>'; }).join('') : '<span class="small" style="color:var(--muted)">no events yet</span>';
      el.innerHTML = '<div class="two"><div>' + own + '<div style="margin-top:8px">' + mg + '</div></div>' +
        '<div><div style="border:1.5px dashed #CD2264;border-radius:10px;padding:8px"><div class="small" style="color:var(--muted);margin-bottom:6px">OU Workloads/Prod (participants)</div><div style="display:flex;gap:8px;flex-wrap:wrap">' + pay + ord + bil + '</div></div></div></div>' +
        '<div style="margin-top:10px;background:var(--card);border:1px solid var(--line2);border-radius:10px;padding:8px 10px"><b>API log</b><div style="margin-top:4px">' + log + '</div></div>';
    }
  });
})();
