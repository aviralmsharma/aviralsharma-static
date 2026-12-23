/* ---------- d3s18: compare deployment models (account per tenant, silo, bridge, pool) ---------- */
(function(){
  var el = document.getElementById('a-d3s18-models');
  if (!el) return;
  var LV = ['', 'Low', 'Medium', 'High', 'Very high'];
  var D = [
    ['iso', 'Isolation strength'], ['cost', 'Cost efficiency per tenant'], ['noisy', 'Noisy-neighbour protection'],
    ['ops', 'Operational simplicity'], ['onb', 'Onboarding speed'], ['cust', 'Per-tenant customization']
  ];
  var MD = [
    {id:'acct', t:'Account per tenant', c:'#CD2264',
     v:{iso:4, cost:1, noisy:4, ops:1, onb:1, cust:4},
     n:{iso:'A separate AWS account: its own IAM, quotas, network and bill. A cross-tenant leak needs a cross-account mistake.', cost:'Every tenant carries its own baseline (databases, NAT gateways, idle capacity), plus per-account tooling.', noisy:'Account-level quotas (Lambda concurrency, KMS and Cognito request rates) belong to that tenant alone.', ops:'Hundreds of accounts to deploy, patch, monitor and keep in sync: needs account vending and multi-account pipelines.', onb:'A new account plus a full stack per tenant.', cust:'Anything can differ per tenant: Region, version, sizing, even its own KMS key store.'},
     fit:'Regulated or very large tenants who pay for it, per-tenant residency, a contractual need for a separate bill.'},
    {id:'silo', t:'Silo (stack per tenant)', c:'#ED7100',
     v:{iso:3, cost:2, noisy:3, ops:2, onb:2, cust:3},
     n:{iso:'Dedicated resources (database, compute) per tenant inside shared accounts. IAM still has to keep stacks apart.', cost:'Idle capacity per tenant, but shared account-level tooling. Cost per tenant is easy to read from tags.', noisy:'Resource-level load is contained; account-level quotas are still shared by the tenants in that account.', ops:'Many copies of the stack: deployments must roll across all of them.', onb:'Provision a stack with IaC for each new tenant.', cust:'Sizing and some configuration per tenant; one code version keeps it SaaS.'},
     fit:'A small number of high-value tenants, or one service with regulated data.'},
    {id:'bridge', t:'Bridge (mix per service or tier)', c:'#8C4FFF',
     v:{iso:3, cost:3, noisy:3, ops:2, onb:3, cust:2},
     n:{iso:'Strong where it matters: the regulated service or the premium tier is siloed, the rest is pooled with policy isolation.', cost:'Pooled for most tenants, dedicated only where it earns its cost.', noisy:'Heavy tenants or heavy services live in their own silo; pooled parts need throttling.', ops:'Two deployment patterns to run, but one control plane and one code base.', onb:'Fast for pooled tiers, slower for tenants who get siloed parts.', cust:'Tiers differ (dedicated database, own key); individual tenants mostly do not.'},
     fit:'The common real-world answer: premium or regulated tier siloed, everyone else pooled.'},
    {id:'pool', t:'Pool (shared everything)', c:'#527FFF',
     v:{iso:2, cost:4, noisy:1, ops:4, onb:4, cust:1},
     n:{iso:'Logical only: tenant ID in every key, enforced by IAM conditions (LeadingKeys, PrincipalTag prefixes), RLS and per-tenant keys.', cost:'Shared capacity scales with total load, not with tenant count. Needs metering to attribute cost.', noisy:'The main risk: one tenant can starve others unless you add usage plans, fair queues and per-tenant limits.', ops:'One stack, one deployment, one operational view.', onb:'Create records and identities; no infrastructure.', cust:'Everyone runs the same configuration; differences live in data and feature flags.'},
     fit:'Thousands of small or medium tenants, lowest cost, fast onboarding.'}
  ];
  var S = {m:'bridge'};
  function bar(n, col){
    var s = '';
    for (var i = 1; i <= 4; i++) s += '<i style="display:inline-block;width:26px;height:10px;margin-right:3px;border-radius:2px;background:' + (i <= n ? col : 'var(--line)') + '"></i>';
    return s;
  }
  function draw(){
    var m = MD.filter(function(x){ return x.id === S.m; })[0];
    var btns = MD.map(function(x){ return '<button class="btn sm" data-m="' + x.id + '" style="margin:2px 4px 2px 0;' + (x.id === S.m ? 'outline:2px solid ' + x.c : '') + '">' + esc(x.t) + '</button>'; }).join('');
    var rows = D.map(function(d){
      return '<tr><td style="width:28%"><b>' + esc(d[1]) + '</b></td><td style="white-space:nowrap">' + bar(m.v[d[0]], m.c) + ' <span class="small">' + LV[m.v[d[0]]] + '</span></td><td class="small">' + esc(m.n[d[0]]) + '</td></tr>';
    }).join('');
    el.innerHTML = '<div class="anim-h"><b>&#9654; Deployment models side by side: pick one to see its trade-offs</b></div><div class="stage">' +
      '<div style="margin-bottom:6px">' + btns + '</div>' +
      '<div class="pop tw"><table class="t">' + rows + '</table></div>' +
      '<div style="margin-top:8px;padding:8px 10px;border-radius:8px;background:var(--tint-p);font-size:.9rem"><b>Fits:</b> ' + esc(m.fit) + '</div>' +
      '<div class="small" style="margin-top:6px;color:var(--muted)">Levels are qualitative, from AWS SaaS guidance; longer bars are better for the business on every row.</div></div>';
    $$('button[data-m]', el).forEach(function(b){ b.addEventListener('click', function(){ S.m = b.getAttribute('data-m'); draw(); }); });
  }
  draw();
})();

/* ---------- d3s18: tenant request through the token vending machine to a pooled table ---------- */
(function(){
  Anim('a-d3s18-tvm', {
    title:'Tenant A\'s request, tenant-scoped credentials, and a cross-tenant read that IAM refuses',
    intro:'Alice works for tenant <b>t-a</b>. Orders of all tenants live in one DynamoDB table whose partition key is the tenant ID (the sort key is the order ID). Press <b>Step</b>.',
    init:function(){ return {jwt:false, valid:false, hdr:false, tenant:null, creds:false, rows:null, call:null, hl:''}; },
    steps:[
      {c:'Alice signs in to the Cognito user pool. Her access token carries <code>custom:tenantId = t-a</code> (an immutable attribute; the pre token generation trigger could add it too) and <code>tier = premium</code>. The token is signed by Cognito.', f:function(s){ s.jwt = true; s.hl = 'user'; }},
      {c:'Her browser calls <code>GET /orders</code> with the token. Someone testing the API also added a header <code>X-Tenant-Id: t-b</code>. The API Gateway authorizer checks the <b>signature, issuer, audience and expiry</b> and passes the validated claims to the order service.', f:function(s){ s.valid = true; s.hdr = true; s.hl = 'api'; }},
      {p:'Predict: the service sees tenant t-a in the validated claims and t-b in the header. Which one goes into the session tag?', c:'<b>The claim, t-a.</b> Headers, paths and bodies are written by the caller; only the signed token proves which tenant Alice belongs to. The service ignores the header (and logs it as suspicious).', f:function(s){ s.tenant = 't-a'; s.hl = 'svc'; }},
      {c:'The <b>token vending machine</b> calls STS. The service role may assume only <b>TenantScopedRole</b>, whose trust policy allows <code>sts:AssumeRole</code> and <code>sts:TagSession</code>. The new credentials carry <code>aws:PrincipalTag/TenantID = t-a</code>, and the session name puts t-a into CloudTrail.', f:function(s){ s.creds = true; s.call = {api:'AssumeRole(RoleArn=TenantScopedRole, RoleSessionName=t-a-orders, Tags=[{Key:TenantID, Value:t-a}])', res:'Temporary credentials, PrincipalTag TenantID=t-a', ok:true}; s.hl = 'tvm'; }},
      {c:'The service queries with those credentials. IAM resolves <code>${aws:PrincipalTag/TenantID}</code> to t-a; the request\'s <code>dynamodb:LeadingKeys</code> is {t-a}, a match. Two items come back.', f:function(s){ s.rows = 'a'; s.call = {api:'Query(TableName=Orders, KeyConditionExpression: pk = "t-a")', res:'200 OK: 2 items', ok:true}; s.hl = 'db'; }},
      {p:'Predict: a bug builds the key from the header and sends Query(pk = "t-b") with the same credentials. What happens?', c:'<b>AccessDeniedException.</b> LeadingKeys is {t-b}, which is not t-a, so the Allow does not match and the implicit deny applies. The bug is caught by IAM, not by code review. No tenant B item ever leaves DynamoDB.', f:function(s){ s.rows = 'b'; s.call = {api:'Query(TableName=Orders, KeyConditionExpression: pk = "t-b")', res:'AccessDeniedException: no Allow matches LeadingKeys t-b', ok:false}; s.hl = 'db'; }},
      {c:'A developer tries <code>Scan</code> to "just list everything". Denied: Scan is not in the allowed actions. Even if someone added it, a Scan carries <b>no LeadingKeys</b>, so <code>ForAllValues</code> would be true; the <code>Null: false</code> condition is what still denies it.', f:function(s){ s.rows = null; s.call = {api:'Scan(TableName=Orders)', res:'AccessDeniedException: Scan not allowed (and Null check fails)', ok:false}; s.hl = 'db'; }},
      {c:'The whole design uses <b>one role and one policy for every tenant</b>. Tenant 5,001 signs up and nothing changes in IAM. Per-tenant keys work the same way: allow kms:Decrypt only where <code>aws:ResourceTag/TenantID</code> equals the principal tag.', f:function(s){ s.call = null; s.hl = ''; }}
    ],
    render:function(s, el){
      function box(title, sub, body, key, col){
        return '<div class="' + (s.hl === key ? 'pop' : '') + '" style="flex:1;min-width:150px;border:2px solid ' + col + ';border-radius:10px;padding:8px 10px' + (s.hl === key ? ';background:var(--tint-p)' : '') + '"><div style="font-weight:700">' + title + '</div><div class="small" style="color:var(--muted)">' + sub + '</div>' + body + '</div>';
      }
      function chip(txt, bg){ return '<div style="display:inline-block;margin:6px 6px 0 0;padding:3px 7px;border-radius:6px;color:#fff;font-size:.78rem;background:' + bg + '">' + txt + '</div>'; }
      function muted(t){ return '<div class="small" style="margin-top:6px;color:var(--muted)">' + t + '</div>'; }
      var user = s.jwt ? chip('JWT: custom:tenantId=t-a', '#DD344C') + chip('tier=premium', '#DD344C') : muted('not signed in');
      var api = s.valid ? chip('token valid', '#7AA116') + (s.hdr ? chip('header X-Tenant-Id: t-b', '#ED7100') : '') : muted('waiting');
      var svc = s.tenant ? chip('tenant from claim: ' + s.tenant, '#7AA116') + muted('header ignored') : muted('no tenant chosen yet');
      var tvm = s.creds ? chip('PrincipalTag TenantID=t-a', '#DD344C') : muted('no credentials yet');
      var items = [['t-a', '1001', 'a'], ['t-a', '1002', 'a'], ['t-b', '2001', 'b']];
      var db = items.map(function(r){
        var st = 'var(--line2)', bg = 'transparent';
        if (s.rows === 'a' && r[2] === 'a'){ st = 'var(--ok)'; bg = 'var(--tint-g)'; }
        if (s.rows === 'b' && r[2] === 'b'){ st = 'var(--bad)'; bg = 'var(--tint-r)'; }
        return '<div style="margin-top:4px;padding:2px 6px;border:1px solid ' + st + ';border-radius:5px;font-size:.8rem;background:' + bg + '"><code>pk=' + r[0] + '</code> order ' + r[1] + '</div>';
      }).join('');
      var call = '';
      if (s.call){
        call = '<div class="pop" style="margin-top:10px;border:1px solid var(--line2);border-radius:8px;padding:8px 10px;font-size:.85rem;background:' + (s.call.ok ? 'var(--tint-g)' : 'var(--tint-r)') + '"><code>' + esc(s.call.api) + '</code><br>&rarr; <b style="color:' + (s.call.ok ? 'var(--ok)' : 'var(--bad)') + '">' + esc(s.call.res) + '</b></div>';
      }
      el.innerHTML = '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        box('Alice (tenant t-a)', 'browser, Cognito sign-in', user, 'user', '#DD344C') +
        box('API Gateway', 'JWT authorizer', api, 'api', '#8C4FFF') +
        box('Order service', 'Lambda, service role', svc, 'svc', '#ED7100') +
        box('Token vending machine', 'STS AssumeRole + session tag', tvm, 'tvm', '#DD344C') +
        box('DynamoDB Orders', 'pooled table, pk = tenant ID', db, 'db', '#527FFF') + '</div>' + call;
    }
  });
})();
