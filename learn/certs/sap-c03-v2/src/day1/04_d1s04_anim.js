/* ---------- d1s04: account vending, from request to governed account ---------- */
(function(){
  var STAGES = [
    {k:'req', t:'1 Request', d:'AFT request file / Account Factory'},
    {k:'org', t:'2 Create', d:'Organizations CreateAccount'},
    {k:'ou',  t:'3 Place', d:'registered OU: Workloads/Prod'},
    {k:'base',t:'4 Baseline', d:'StackSets: Config, roles, SNS'},
    {k:'ctl', t:'5 Controls', d:'inherited from the OU'},
    {k:'cust',t:'6 Customize', d:'blueprint / AFT customizations'}
  ];
  var CHECK = [
    {k:'acct', t:'Account exists in the organization'},
    {k:'ou',   t:'In registered OU Workloads/Prod'},
    {k:'trail',t:'Covered by the organization trail (logs to Log Archive)'},
    {k:'cfg',  t:'Config recorder on (detective controls can evaluate)'},
    {k:'prev', t:'Preventive: Region deny SCP, protect CT roles'},
    {k:'det',  t:'Detective: Config rule "S3 bucket encrypted with KMS"'},
    {k:'pro',  t:'Proactive: CloudFormation hook for the same rule'},
    {k:'cust', t:'Team VPC, budget and roles from the blueprint'}
  ];
  Anim('a-d1s04-vend', {
    title:'Account vending: from request to a governed, enrolled account',
    intro:'The payments team asks for a new production account. The platform team uses <b>AFT</b>, so the request is a file in Git. Press <b>Step</b>.',
    init:function(){ return {st:-1, ck:{}, ev:[], last:null, enrolled:false}; },
    steps:[
      {c:'A developer commits an <b>account request file</b> (name, email, OU, tags) and opens a pull request. After review, the merge triggers the AFT pipeline in the <b>AFT management account</b>.', f:function(s){ s.st = 0; s.ev.push({t:'git push: payments-prod request', c:'n'}); s.last = 'req'; }},
      {c:'AFT calls Control Tower Account Factory, which asks <b>Organizations</b> to create the account. The new account has a root user and the <code>AWSControlTowerExecution</code> role that the management account can assume.', f:function(s){ s.st = 1; s.ck.acct = 1; s.ev.push({t:'CreateAccount succeeded', c:'g'}); s.last = 'acct'; }},
      {c:'The account is placed into the <b>registered OU</b> Workloads/Prod. Everything attached to that OU and its parents now applies, including SCPs and RCPs from the root.', f:function(s){ s.st = 2; s.ck.ou = 1; s.ev.push({t:'MoveAccount to Workloads/Prod', c:'n'}); s.last = 'ou'; }},
      {c:'Control Tower deploys the <b>baseline</b> with StackSets: Config recorder and delivery to the Log Archive bucket, IAM roles, SNS notifications. The <b>organization trail</b> already covers the account. The default VPC is removed.', f:function(s){ s.st = 3; s.ck.trail = 1; s.ck.cfg = 1; s.ev.push({t:'Baseline stack sets: SUCCEEDED', c:'g'}); s.last = 'cfg'; }},
      {c:'The OU\'s <b>controls</b> now govern the account: a preventive Region deny SCP, a detective Config rule and a proactive hook. Nothing was attached to the account itself; it inherited them.', f:function(s){ s.st = 4; s.ck.prev = 1; s.ck.det = 1; s.ck.pro = 1; s.ev.push({t:'Controls inherited from OU (3)', c:'g'}); s.last = 'ctl'; }},
      {c:'AFT runs the <b>global</b> and <b>account-specific</b> Terraform customizations: the team VPC, a budget, the deployment role. The account is now <b>enrolled</b> and ready.', f:function(s){ s.st = 5; s.ck.cust = 1; s.enrolled = true; s.ev.push({t:'Customizations applied, account ENROLLED', c:'g'}); s.last = 'cust'; }},
      {p:'A developer deploys a CloudFormation stack with an S3 bucket that has no KMS encryption. Which control acts, and when?', c:'The <b>proactive</b> hook evaluates the bucket before CloudFormation creates it and returns <b>FAIL</b>: the stack operation stops and the bucket never exists.', f:function(s){ s.ev.push({t:'CFN stack: hook FAIL, bucket not created', c:'r'}); s.last = 'pro'; }},
      {p:'The same developer now creates the same unencrypted bucket with a console click. What happens?', c:'The hook never sees it, because hooks only run on CloudFormation operations. The bucket is created. When Config records it, the <b>detective</b> Config rule marks it <b>in violation</b> and the dashboard and SNS report it. To block it outright you would need a preventive control.', f:function(s){ s.ev.push({t:'Console: bucket created', c:'n'}); s.ev.push({t:'Config rule: IN VIOLATION', c:'r'}); s.last = 'det'; }},
      {c:'Finally someone tries <code>ec2:RunInstances</code> in a Region outside the allowed list. The <b>preventive</b> Region deny SCP rejects the call before anything happens: AccessDenied.', f:function(s){ s.ev.push({t:'RunInstances in denied Region: AccessDenied (SCP)', c:'r'}); s.last = 'prev'; }}
    ],
    render:function(s, el){
      var pipe = STAGES.map(function(x, i){
        var on = i <= s.st, cur = i === s.st;
        var st = on ? 'background:var(--tint-p);border:1.5px solid var(--accent)' : 'background:var(--card);border:1px solid var(--line2);opacity:.6';
        return '<div class="' + (cur ? 'pop' : '') + '" style="flex:1;min-width:110px;' + st + ';border-radius:8px;padding:6px 8px;font-size:.8rem"><b>' + x.t + '</b><div class="small" style="color:var(--muted)">' + x.d + '</div></div>';
      }).join('<div style="align-self:center;color:var(--muted)">&rarr;</div>');
      var card = CHECK.map(function(x){
        var on = !!s.ck[x.k], hl = s.last === x.k;
        return '<div class="' + (hl ? 'flash' : '') + '" style="padding:3px 6px;border-radius:5px;font-size:.84rem;' + (on ? 'color:var(--ink)' : 'color:var(--muted);opacity:.6') + (hl ? ';background:var(--tint-y)' : '') + '">' + (on ? '<b style="color:var(--ok)">&#10003;</b> ' : '&middot; ') + esc(x.t) + '</div>';
      }).join('');
      var col = {g:'var(--ok)', r:'var(--bad)', n:'var(--muted)'};
      var log = s.ev.length ? s.ev.map(function(e, i){ return '<div class="' + (i === s.ev.length - 1 ? 'pop' : '') + '" style="font-family:var(--mono);font-size:.78rem;color:' + col[e.c] + '">' + esc(e.t) + '</div>'; }).join('') : '<div class="small" style="color:var(--muted)">no events yet</div>';
      var head = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><b>Account payments-prod</b>' + (s.enrolled ? '<span class="chip" style="background:var(--okbg);color:var(--ok)">ENROLLED</span>' : '<span class="chip">not enrolled</span>') + '</div>';
      el.innerHTML = '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">' + pipe + '</div>' +
        '<div class="two"><div style="background:var(--card);border:1px solid var(--line2);border-radius:10px;padding:10px">' + head + card + '</div>' +
        '<div style="background:var(--card);border:1px solid var(--line2);border-radius:10px;padding:10px"><b>Event log</b><div style="margin-top:6px">' + log + '</div></div></div>';
    }
  });
})();
