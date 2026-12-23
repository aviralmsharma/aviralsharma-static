/* ---------- d1s02: evaluate one request down the SCP path ---------- */
(function(){
  var EU = ['eu-west-1', 'eu-central-1'];
  var GLOBAL = ['cloudfront', 'iam', 'organizations', 'route53', 'support'];
  var SCP = {
    FULL:   {n:'FullAWSAccess', k:'allow', t:function(r){ return true; }},
    S3CW:   {n:'Allow s3:*, cloudwatch:*', k:'allow', t:function(r){ return /^(s3|cloudwatch):/.test(r.action); }},
    S3CWEC2:{n:'Allow s3:*, cloudwatch:*, ec2:*', k:'allow', t:function(r){ return /^(s3|cloudwatch|ec2):/.test(r.action); }},
    REGION: {n:'Deny outside EU (NotAction global, break-glass exempt)', k:'deny', t:function(r){
      var svc = r.action.split(':')[0];
      if (GLOBAL.indexOf(svc) >= 0) return false;
      if (r.who === 'breakglass') return false;
      return EU.indexOf(r.region) < 0; }}
  };
  var LV = ['Root', 'Workloads OU', 'Prod OU', 'Account shop-prod'];
  var WHO = {member:'Role Dev (AdministratorAccess) in shop-prod', mgmt:'Role Admin in the management account', breakglass:'Role SecurityBreakGlass in shop-prod'};
  function evalReq(s){
    if (s.req.who === 'mgmt') return {v:'allow', why:'SCPs are not evaluated for principals in the management account.', lv:[]};
    var res = [], verdict = 'allow', why = 'Every level has an Allow and no Deny matches. The IAM policy (AdministratorAccess) grants the action.';
    for (var i = 0; i < 4; i++) {
      var list = s.lv[i], allow = false, deny = false;
      list.forEach(function(k){ var p = SCP[k]; if (p.t(s.req)) { if (p.k === 'allow') allow = true; else deny = true; } });
      res.push({allow:allow, deny:deny});
    }
    for (var j = 0; j < 4; j++) if (res[j].deny) { verdict = 'deny'; why = 'Explicit Deny in an SCP at ' + LV[j] + '. No IAM policy can override it.'; return {v:verdict, why:why, lv:res}; }
    for (var m = 0; m < 4; m++) if (!res[m].allow) { verdict = 'deny'; why = 'Implicit deny: no SCP at ' + LV[m] + ' allows ' + s.req.action + '.'; return {v:verdict, why:why, lv:res}; }
    return {v:verdict, why:why, lv:res};
  }
  Anim('a-d1s02-eval', {
    title:'Evaluate one request down the SCP path',
    intro:'A developer role in account <b>shop-prod</b> (path: Root &rarr; Workloads OU &rarr; Prod OU &rarr; account) has <b>AdministratorAccess</b>. Press <b>Step</b> to change the SCPs and the request and watch the result.',
    init:function(){ return {lv:[['FULL'], ['FULL'], ['FULL'], ['FULL']], req:{action:'ec2:RunInstances', region:'eu-west-1', who:'member'}, ev:false, chg:-1}; },
    steps:[
      {c:'Evaluate <code>ec2:RunInstances</code> in eu-west-1. Each level has <b>FullAWSAccess</b>, nothing denies, and the IAM policy grants it: <b>allowed</b>.', f:function(s){ s.ev = true; }},
      {p:'Security replaces FullAWSAccess on the <b>Prod OU</b> with an allow list for s3 and cloudwatch only. Can the admin role still launch an instance?', c:'<b>Denied.</b> The Prod OU level has no SCP that allows ec2, so the action is implicitly denied for every account below it, whatever the IAM policy says.', f:function(s){ s.lv[2] = ['S3CW']; s.chg = 2; }},
      {c:'Add <code>ec2:*</code> to the Prod allow list: every level allows ec2 again, so the launch is <b>allowed</b>.', f:function(s){ s.lv[2] = ['S3CWEC2']; s.chg = 2; }},
      {c:'Attach the <b>Region deny</b> SCP to the root, next to FullAWSAccess. The request is in eu-west-1, so the Deny condition is false: still <b>allowed</b>.', f:function(s){ s.lv[0] = ['FULL', 'REGION']; s.chg = 0; }},
      {p:'The developer now launches in <b>us-west-2</b>, and the account admin adds even more IAM permissions. What happens?', c:'<b>Denied</b> by the explicit Deny at the root. A Deny at any level wins, and nothing inside the account can override an SCP.', f:function(s){ s.req.region = 'us-west-2'; s.chg = 0; }},
      {c:'The same call from a role in the <b>management account</b> is <b>allowed</b>: SCPs never apply there. Keep that account empty.', f:function(s){ s.req.who = 'mgmt'; s.chg = -1; }},
      {c:'Back in shop-prod, the <b>SecurityBreakGlass</b> role makes the call. The Deny has <code>ArnNotLike aws:PrincipalArn</code> for that role, so it does not match: <b>allowed</b>.', f:function(s){ s.req.who = 'breakglass'; s.chg = 0; }},
      {c:'The developer calls <code>iam:CreateRole</code>. IAM requests always go to us-east-1, but iam:* is in the NotAction list, so the Region deny does not match. Prod allows only s3, cloudwatch and ec2, so it is <b>denied</b> at the Prod OU: allow lists must include global services too.', f:function(s){ s.req = {action:'iam:CreateRole', region:'us-east-1', who:'member'}; s.chg = 2; }}
    ],
    render:function(s, el){
      var r = s.ev ? evalReq(s) : null;
      var req = '<div style="border:1px solid var(--line2);border-radius:8px;padding:8px 12px;background:var(--card);margin-bottom:10px"><b>Request:</b> <code>' + esc(s.req.action) + '</code> in <code>' + esc(s.req.region) + '</code> by ' + esc(WHO[s.req.who]) + '</div>';
      var rows = LV.map(function(name, i){
        var chips = s.lv[i].map(function(k){
          var p = SCP[k], bg = p.k === 'allow' ? 'var(--tint-g)' : 'var(--tint-r)';
          return '<span style="display:inline-block;background:' + bg + ';border-radius:5px;padding:2px 8px;margin:2px 4px 2px 0;font-size:.82rem">' + esc(p.n) + '</span>';
        }).join('');
        var st = '';
        if (r && r.lv.length) {
          var x = r.lv[i];
          st = x.deny ? '<span style="color:var(--bad);font-weight:700">Deny matches</span>' : x.allow ? '<span style="color:var(--ok);font-weight:700">Allow present</span>' : '<span style="color:var(--bad);font-weight:700">No Allow</span>';
        } else if (r) st = '<span style="color:var(--muted)">not evaluated</span>';
        var pad = 'padding-left:' + (i * 22 + 10) + 'px';
        return '<div class="' + (s.chg === i ? 'flash' : '') + '" style="display:flex;align-items:center;gap:10px;border:1px solid var(--line);border-radius:8px;margin:5px 0;padding:6px 10px;background:var(--soft2)">' +
          '<div style="' + pad + ';min-width:190px;font-weight:600">' + (i ? '&rarr; ' : '') + name + '</div><div style="flex:1">' + chips + '</div><div style="min-width:110px;text-align:right">' + st + '</div></div>';
      }).join('');
      var verdict = '';
      if (r) {
        var ok = r.v === 'allow';
        verdict = '<div class="pop" style="margin-top:10px;border-radius:8px;padding:8px 12px;border:2px solid ' + (ok ? 'var(--ok)' : 'var(--bad)') + ';background:' + (ok ? 'var(--okbg)' : 'var(--badbg)') + '"><b style="color:' + (ok ? 'var(--ok)' : 'var(--bad)') + '">' + (ok ? '&#10003; ALLOWED' : '&#10007; DENIED') + '</b> ' + esc(r.why) + '</div>';
      }
      el.innerHTML = req + rows + verdict;
    }
  });
})();
