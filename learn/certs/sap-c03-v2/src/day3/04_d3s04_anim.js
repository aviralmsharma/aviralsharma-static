/* ---------- d3s04: cross-account call through a VPC Lattice service network, auth denies then allows ---------- */
(function(){
  function light(label, v, hl){
    var bg = v === 'ok' ? 'var(--tint-g)' : v === 'deny' ? 'var(--tint-r)' : 'var(--soft2)';
    var col = v === 'ok' ? 'var(--ok)' : v === 'deny' ? 'var(--bad)' : 'var(--muted)';
    var txt = v === 'ok' ? 'Allow' : v === 'deny' ? 'Deny' : v === 'skip' ? 'not reached' : '-';
    return '<div class="' + (hl ? 'pop' : '') + '" style="margin-top:6px;padding:5px 8px;border-radius:7px;font-size:.82rem;background:' + bg + ';border:1px solid var(--line2)"><b>' + label + ':</b> <span style="color:' + col + ';font-weight:700">' + txt + '</span></div>';
  }
  function tile(txt, col, hl){
    return '<div class="' + (hl ? 'pop' : '') + '" style="margin-top:6px;padding:6px 8px;border-radius:7px;color:#fff;font-size:.82rem;background:' + col + '">' + txt + '</div>';
  }
  Anim('a-d3s04-auth', {
    title:'Service A in account 1 calls service B in account 2 through a Lattice service network',
    intro:'The <b>orders</b> service (ECS, account 1) must call <b>payments</b> (account 2) at <code>POST /charge</code>. Both VPCs use <b>10.0.0.0/16</b>. The service network <b>sn-prod</b> has auth type AWS_IAM. Press <b>Step</b>.',
    init:function(){ return {setup:false, req:'', signed:false, idp:'-', net:'-', svc:'-', rule:'', res:null, netPol:'Allow authenticated principals with aws:PrincipalOrgID = o-abc123', svcPol:'Allow role/refunds-task only', idPol:'none yet', hl:''}; },
    steps:[
      {c:'Setup. Account 2 creates the service <b>payments</b> (HTTPS listener, rule <code>/charge</code> to target groups v1 weight 90 and v2 weight 10) and associates it with <b>sn-prod</b>, which is shared with account 1 through <b>AWS RAM</b>. Account 1 associates its VPC with sn-prod and attaches a security group to the association. No peering, no Transit Gateway: the identical CIDRs never meet.',
       f:function(s){ s.setup = true; s.hl = 'setup'; }},
      {p:'orders sends an <b>unsigned</b> POST /charge to the payments DNS name. The network policy allows only authenticated principals from the organization. What happens?',
       c:'<b>403 AccessDenied at the service network.</b> An unsigned request is an <b>anonymous</b> principal: it has no aws:PrincipalOrgID, so the network policy has no Allow for it. With AWS_IAM, no Allow means deny. The request never reaches the payments policy or the targets.',
       f:function(s){ s.req = 'POST /charge (unsigned)'; s.signed = false; s.idp = 'skip'; s.net = 'deny'; s.svc = 'skip'; s.rule = ''; s.res = {ok:false, t:'403 AccessDenied (anonymous caller)'}; s.hl = 'net'; }},
      {c:'The orders team signs requests with <b>SigV4</b> (service name vpc-lattice-svcs) using the task role <b>orders-task</b>, and account 1 gives that role an identity policy allowing <code>vpc-lattice-svcs:Invoke</code>. Cross-account calls need this Allow in the caller\'s own account too.',
       f:function(s){ s.signed = true; s.idPol = 'Allow vpc-lattice-svcs:Invoke on payments'; s.req = ''; s.idp = '-'; s.net = '-'; s.svc = '-'; s.res = null; s.hl = 'id'; }},
      {p:'Signed POST /charge again. The identity policy allows, the network policy allows organization members. The payments service policy still allows only role/refunds-task. Result?',
       c:'<b>403 again, now at the service policy.</b> Each enabled layer needs its own explicit Allow. The network policy is the coarse gate ("anyone authenticated in our organization"); the service policy is the fine one, owned by the payments team, and it does not name orders-task.',
       f:function(s){ s.req = 'POST /charge (SigV4, role/orders-task)'; s.idp = 'ok'; s.net = 'ok'; s.svc = 'deny'; s.res = {ok:false, t:'403 AccessDenied (service auth policy)'}; s.hl = 'svc'; }},
      {c:'The payments team adds a statement: Allow <b>role/orders-task</b> to Invoke <code>.../service/svc-.../charge</code> with <code>vpc-lattice-svcs:RequestMethod = POST</code>. All three checks pass, the listener rule matches <code>/charge</code>, and the weights send this request to <b>v1</b> (90 percent of requests go there).',
       f:function(s){ s.svcPol = 'Allow role/refunds-task; Allow role/orders-task POST /charge'; s.idp = 'ok'; s.net = 'ok'; s.svc = 'ok'; s.rule = 'rule /charge: TG v1 (90) selected'; s.res = {ok:true, t:'200 OK from payments v1 (ECS task)'}; s.hl = 'rule'; }},
      {c:'orders tries <code>GET /charge/history</code>. The service policy allows only POST on /charge for this role, so the method condition fails: <b>403</b>. Path and method conditions give per-operation authorization with no code in payments.',
       f:function(s){ s.req = 'GET /charge/history (SigV4, role/orders-task)'; s.svc = 'deny'; s.rule = ''; s.res = {ok:false, t:'403 AccessDenied (method and path not allowed)'}; s.hl = 'svc'; }},
      {c:'Last check: an account 1 admin removes the Invoke permission from orders-task. Both auth policies still allow it, but the <b>identity policy</b> no longer does, so POST /charge fails. Authorization = identity policy AND network policy AND service policy, and an explicit Deny in any of them wins.',
       f:function(s){ s.idPol = 'removed'; s.req = 'POST /charge (SigV4, role/orders-task)'; s.idp = 'deny'; s.net = 'skip'; s.svc = 'skip'; s.rule = ''; s.res = {ok:false, t:'403 AccessDenied (caller identity policy)'}; s.hl = 'id'; }}
    ],
    render:function(s, el){
      var acct1 = '<div style="flex:1;min-width:190px;border:2px solid #CD2264;border-radius:10px;padding:8px 10px"><div style="font-weight:700">Account 1 (consumer)</div><div class="small" style="color:var(--muted)">VPC 10.0.0.0/16</div>' +
        tile('orders (ECS task)<br>role/orders-task' + (s.signed ? '<br><b>signs with SigV4</b>' : '<br>unsigned requests'), '#ED7100', s.hl === 'id') +
        '<div class="small" style="margin-top:6px"><b>Identity policy:</b> ' + esc(s.idPol) + '</div>' +
        (s.setup ? tile('VPC association + security group', '#8C4FFF', s.hl === 'setup') : '') +
        light('IAM identity policy', s.idp, s.hl === 'id' && s.idp !== '-') + '</div>';
      var sn = '<div style="flex:1.2;min-width:220px;border:2px dashed #8C4FFF;border-radius:10px;padding:8px 10px"><div style="font-weight:700">Service network sn-prod</div><div class="small" style="color:var(--muted)">' + (s.setup ? 'shared with account 1 through RAM' : 'not yet shared') + '</div>' +
        '<div class="small" style="margin-top:6px"><b>Network auth policy:</b> ' + esc(s.netPol) + '</div>' + light('Service network policy', s.net, s.hl === 'net') +
        '<div class="small" style="margin-top:8px"><b>payments service auth policy:</b> ' + esc(s.svcPol) + '</div>' + light('Service policy', s.svc, s.hl === 'svc') + '</div>';
      var acct2 = '<div style="flex:1;min-width:190px;border:2px solid #CD2264;border-radius:10px;padding:8px 10px"><div style="font-weight:700">Account 2 (provider)</div><div class="small" style="color:var(--muted)">VPC 10.0.0.0/16</div>' +
        tile('payments: HTTPS listener<br>rule /charge', '#8C4FFF', s.hl === 'setup') +
        tile('TG v1: ECS tasks (weight 90)', '#ED7100', s.hl === 'rule') + tile('TG v2: Lambda (weight 10)', '#ED7100', false) +
        (s.rule ? '<div class="small pop" style="margin-top:6px"><b>' + esc(s.rule) + '</b></div>' : '') + '</div>';
      var bottom = '';
      if (s.req) bottom += '<div style="margin-top:10px;font-size:.88rem"><b>Request:</b> <code>' + esc(s.req) + '</code></div>';
      if (s.res) bottom += '<div class="pop" style="margin-top:6px;padding:8px 10px;border-radius:8px;font-weight:700;background:' + (s.res.ok ? 'var(--tint-g)' : 'var(--tint-r)') + ';color:' + (s.res.ok ? 'var(--ok)' : 'var(--bad)') + '">' + esc(s.res.t) + '</div>';
      el.innerHTML = '<div style="display:flex;gap:10px;flex-wrap:wrap">' + acct1 + sn + acct2 + '</div>' + bottom;
    }
  });
})();
