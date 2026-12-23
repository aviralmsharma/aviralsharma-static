/* ---------- d5s10: a service-managed StackSet follows accounts in and out of an OU ---------- */
(function(){
  var REG = ['eu-west-1', 'us-east-1'];
  var ACC = [
    {k:'a', n:'payments-prod'},
    {k:'b', n:'orders-prod'},
    {k:'c', n:'search-prod (new)'}
  ];
  var COL = {
    CURRENT:'background:var(--tint-g);color:var(--ok)',
    RUNNING:'background:var(--tint-y);color:var(--warn)',
    FAILED:'background:var(--tint-r);color:var(--bad)',
    CANCELLED:'background:var(--soft2);color:var(--muted)',
    OUTDATED:'background:var(--tint-y);color:var(--warn)',
    REMOVED:'background:var(--soft2);color:var(--muted)'
  };
  function cell(s, a, r){ return s.inst[a + '|' + r] || ''; }
  Anim('a-d5s10-stackset', {
    title:'A baseline that follows accounts into and out of an OU',
    intro:'The platform team runs StackSets from the <b>Infrastructure</b> account, registered as a StackSets <b>delegated administrator</b>. The baseline template creates a read-only audit role, a Config delivery setting and a CloudFormation hook. Press <b>Step</b>.',
    init:function(){ return {set:false, inOu:{a:true, b:true, c:false}, inst:{}, ev:[], last:null, ver:1}; },
    steps:[
      {c:'The delegated administrator creates StackSet <code>org-baseline</code> with <b>service-managed</b> permissions. Targets: OU <b>Workloads</b>. Regions in order eu-west-1 then us-east-1, <b>sequential</b>, max concurrent 1 account, failure tolerance 0. <b>Automatic deployment</b> on, account removal behavior <b>Delete stacks</b>. The StackSet itself is stored in the management account.', f:function(s){ s.set = true; s.ev.push({t:'CreateStackSet org-baseline (SERVICE_MANAGED, auto-deploy on)', c:'n'}); s.last = null; }},
      {c:'The first operation runs in <b>eu-west-1</b> only. CloudFormation uses the roles it created through Organizations trusted access, one account at a time. No role had to be created by hand.', f:function(s){ s.inst['a|eu-west-1'] = 'CURRENT'; s.inst['b|eu-west-1'] = 'CURRENT'; s.ev.push({t:'eu-west-1: 2 stack instances CURRENT', c:'g'}); s.last = 'eu-west-1'; }},
      {c:'Only after eu-west-1 succeeds does it start <b>us-east-1</b>. The management account is never a target of a service-managed StackSet, even if it were inside the OU.', f:function(s){ s.inst['a|us-east-1'] = 'CURRENT'; s.inst['b|us-east-1'] = 'CURRENT'; s.ev.push({t:'us-east-1: 2 stack instances CURRENT', c:'g'}); s.last = 'us-east-1'; }},
      {p:'Account Factory creates <b>search-prod</b> and Organizations places it in the Workloads OU. Nobody touches StackSets. Does the new account get the baseline? With which parameter values?', c:'Yes. <b>Automatic deployment</b> fires on the OU membership change and creates stack instances in <b>both</b> Regions. They use the StackSet <b>default parameter values</b>: overrides set earlier apply only to accounts that were in the OU at the time.', f:function(s){ s.inOu.c = true; s.inst['c|eu-west-1'] = 'CURRENT'; s.inst['c|us-east-1'] = 'CURRENT'; s.ev.push({t:'Account search-prod joined Workloads: auto-deploy 2 instances', c:'g'}); s.last = 'c'; }},
      {c:'Version 2 of the template adds a new rule. The update starts in eu-west-1 with payments-prod. In that account a hand-made role already uses the same name, so the stack update <b>fails</b>.', f:function(s){ s.ver = 2; ['a','b','c'].forEach(function(k){ REG.forEach(function(r){ s.inst[k + '|' + r] = 'OUTDATED'; }); }); s.inst['a|eu-west-1'] = 'FAILED'; s.ev.push({t:'UpdateStackSet v2: payments-prod eu-west-1 FAILED (role name exists)', c:'r'}); s.last = 'a|eu-west-1'; }},
      {p:'Failure tolerance is 0. What happens to the other accounts in eu-west-1, and to us-east-1?', c:'Failed accounts exceed the tolerance, so CloudFormation <b>stops the operation in eu-west-1</b> and <b>does not start us-east-1</b>. Most instances stay on version 1 (OUTDATED). The blast radius is one stack in one Region: this is why sequential Regions and a low tolerance act as a canary.', f:function(s){ s.inst['b|eu-west-1'] = 'OUTDATED'; s.inst['c|eu-west-1'] = 'OUTDATED'; s.ev.push({t:'Tolerance exceeded: eu-west-1 stopped, us-east-1 not started', c:'r'}); s.last = 'us-east-1'; }},
      {c:'The team fixes the template and reruns the update: all six instances become CURRENT on version 2.', f:function(s){ ['a','b','c'].forEach(function(k){ REG.forEach(function(r){ s.inst[k + '|' + r] = 'CURRENT'; }); }); s.ev.push({t:'UpdateStackSet v2 (fixed): 6 instances CURRENT', c:'g'}); s.last = null; }},
      {c:'orders-prod moves to the <b>Sandbox</b> OU. Automatic deployment runs a <b>delete</b> for its stack instances because removal behavior is Delete stacks. With Retain stacks, the resources would stay but leave the StackSet.', f:function(s){ s.inOu.b = false; s.inst['b|eu-west-1'] = 'REMOVED'; s.inst['b|us-east-1'] = 'REMOVED'; s.ev.push({t:'Account orders-prod left Workloads: 2 instances deleted', c:'n'}); s.last = 'b'; }}
    ],
    render:function(s, el){
      var head = '<tr><th>Account (OU)</th>' + REG.map(function(r){ return '<th class="' + (s.last === r ? 'flash' : '') + '">' + r + '</th>'; }).join('') + '</tr>';
      var rows = ACC.map(function(a){
        var show = a.k !== 'c' || s.inOu.c;
        if (!show) return '<tr style="opacity:.45"><td>' + esc(a.n) + ' <span class="small" style="color:var(--muted)">(not created yet)</span></td><td></td><td></td></tr>';
        var ou = s.inOu[a.k] ? 'Workloads' : 'Sandbox';
        return '<tr class="' + (s.last === a.k ? 'pop' : '') + '"><td><b>' + esc(a.n) + '</b> <span class="small" style="color:var(--muted)">(' + ou + ')</span></td>' + REG.map(function(r){
          var v = cell(s, a.k, r), hl = s.last === a.k + '|' + r;
          return '<td class="' + (hl ? 'flash' : '') + '">' + (v ? '<span class="chip" style="' + COL[v] + '">' + v + '</span>' : '<span class="small" style="color:var(--muted)">-</span>') + '</td>';
        }).join('') + '</tr>';
      }).join('');
      var mgmt = '<tr style="opacity:.7"><td><b>management account</b> <span class="small" style="color:var(--muted)">(root)</span></td><td colspan="2"><span class="small" style="color:var(--muted)">never a target of service-managed StackSets</span></td></tr>';
      var col = {g:'var(--ok)', r:'var(--bad)', n:'var(--muted)'};
      var log = s.ev.length ? s.ev.map(function(e, i){ return '<div class="' + (i === s.ev.length - 1 ? 'pop' : '') + '" style="font-family:var(--mono);font-size:.78rem;color:' + col[e.c] + '">' + esc(e.t) + '</div>'; }).join('') : '<div class="small" style="color:var(--muted)">no operations yet</div>';
      var card = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><b>StackSet org-baseline</b>' + (s.set ? '<span class="chip">template v' + s.ver + '</span>' : '<span class="chip">not created</span>') + '</div>' +
        '<div class="tw"><table class="t">' + head + rows + mgmt + '</table></div>';
      el.innerHTML = '<div class="two"><div style="background:var(--card);border:1px solid var(--line2);border-radius:10px;padding:10px">' + card + '</div>' +
        '<div style="background:var(--card);border:1px solid var(--line2);border-radius:10px;padding:10px"><b>Operation log</b><div style="margin-top:6px">' + log + '</div></div></div>';
    }
  });
})();
/* ---------- d5s10: pick a problem, name the CloudFormation mechanism ---------- */
(function(){
  var el = document.getElementById('a-d5s10-pick');
  if (!el) return;
  var M = ['DeletionPolicy', 'UpdateReplacePolicy', 'Stack policy', 'Drift-aware change set', 'Stack refactoring', 'IaC generator', 'StackSets'];
  var R = [
    {t:'Keep the S3 audit bucket and its objects if someone deletes the stack', a:'DeletionPolicy',
     why:'Retain on the bucket leaves it in place when the stack is deleted or the resource is removed from the template. Termination protection would also help, but only for the whole stack.'},
    {t:'A property change forces replacement of an RDS cluster; keep a snapshot of the old one', a:'UpdateReplacePolicy',
     why:'DeletionPolicy does not apply to replacement during an update. UpdateReplacePolicy: Snapshot snapshots the old physical resource before it is deleted.'},
    {t:'Nobody may update or replace the production database through a stack update unless the policy is changed first', a:'Stack policy',
     why:'A stack policy denies Update:Replace or Update:* on the database logical ID for every stack update. Overriding it needs a deliberate temporary policy.'},
    {t:'An engineer changed a security group in the console during an incident; put it back to the template safely', a:'Drift-aware change set',
     why:'It compares new template, last deployed template and actual state, previews the overwrite, then sets drifted properties back. Drift detection alone would only report it.'},
    {t:'Split a large stack into a data stack and an app stack without recreating the DynamoDB tables', a:'Stack refactoring',
     why:'Stack refactoring moves resources between stacks and renames logical IDs without replacement. In a CDK app, cdk refactor computes the mappings.'},
    {t:'Fifty resources were created by hand last year and must now be managed as code', a:'IaC generator',
     why:'The IaC generator scans the account and produces a template or CDK app for resources not managed by CloudFormation, which you then import into a stack.'},
    {t:'The same logging roles must exist in every account of three OUs, including future accounts', a:'StackSets',
     why:'A service-managed StackSet targets the OUs and, with automatic deployment, creates the stacks in accounts that join later.'}
  ];
  var cur = -1, guess = null;
  function draw(){
    var btns = R.map(function(x, i){ return '<button class="btn sm' + (i === cur ? ' pri' : '') + '" data-r="' + i + '" style="margin:3px;text-align:left">' + esc(x.t) + '</button>'; }).join('');
    var body = '<div class="small" style="color:var(--muted)">Pick a problem, then guess the mechanism.</div>';
    if (cur >= 0) {
      var r = R[cur];
      body = '<div style="background:var(--soft);border:1px solid var(--line2);border-radius:8px;padding:8px 12px;margin-bottom:8px"><b>Problem:</b> ' + esc(r.t) + '</div><div style="margin-bottom:8px">Your guess: ' +
        M.map(function(m){ return '<button class="btn sm' + (guess === m ? ' pri' : '') + '" data-g="' + esc(m) + '" style="margin:3px">' + esc(m) + '</button>'; }).join('') + '</div>';
      if (guess) {
        var ok = guess === r.a;
        body += '<div class="flash" style="padding:10px 12px;border-radius:10px;border:2px solid ' + (ok ? 'var(--ok)' : 'var(--bad)') + ';background:' + (ok ? 'var(--tint-g)' : 'var(--tint-r)') + '"><b style="color:' + (ok ? 'var(--ok)' : 'var(--bad)') + '">' + (ok ? 'Right: ' : 'Not quite. Answer: ') + esc(r.a) + '</b><div style="margin-top:4px;font-size:.92rem">' + esc(r.why) + '</div></div>';
      }
    }
    el.innerHTML = '<div class="anim-h"><b>&#9654; Which CloudFormation mechanism solves it?</b><span class="ctr">' + (cur + 1) + ' / ' + R.length + '</span></div>' +
      '<div class="stage"><div style="margin-bottom:8px;display:flex;flex-wrap:wrap">' + btns + '</div>' + body + '</div>' +
      '<div class="cap">Real stacks combine several: a database usually has DeletionPolicy, UpdateReplacePolicy and a stack policy together.</div>';
  }
  el.addEventListener('click', function(e){
    var b = e.target.closest('[data-r]');
    if (b) { cur = +b.getAttribute('data-r'); guess = null; draw(); return; }
    var g = e.target.closest('[data-g]');
    if (g && cur >= 0) { guess = g.getAttribute('data-g'); draw(); }
  });
  draw();
})();
