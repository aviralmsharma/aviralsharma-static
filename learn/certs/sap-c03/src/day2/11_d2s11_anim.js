/* ---------- d2s11: a noncompliant bucket, detected and fixed automatically ---------- */
(function(){
  var STAGES = [
    {k:'make', t:'1 Created', d:'console, no versioning'},
    {k:'rec',  t:'2 Recorded', d:'configuration item'},
    {k:'eval', t:'3 Evaluated', d:'s3-bucket-versioning-enabled'},
    {k:'fix',  t:'4 Remediated', d:'SSM Automation runbook'},
    {k:'re',   t:'5 Re-evaluated', d:'new configuration item'}
  ];
  Anim('a-d2s11-remediate', {
    title:'From NON_COMPLIANT back to COMPLIANT without a human',
    intro:'The Config delegated administrator deployed an organization conformance pack to every account: the managed rule <b>s3-bucket-versioning-enabled</b> with <b>automatic remediation</b> through <code>AWS-ConfigureS3BucketVersioning</code>. Press <b>Step</b>.',
    init:function(){ return {st:-1, comp:null, ver:'Off', tries:0, ev:[], role:false}; },
    steps:[
      {c:'A data engineer in account <b>dev-data</b> creates bucket <code>analytics-raw</code> in the console. Versioning is off. No SCP or hook stopped it: the console bypasses CloudFormation hooks, and no preventive control covers versioning here.', f:function(s){ s.st = 0; s.ev.push({t:'s3:CreateBucket analytics-raw (console)', c:'n'}); }},
      {c:'The Config <b>recorder</b> (continuous recording) writes a <b>configuration item</b> for the new bucket. This change is the trigger for every rule whose scope includes <code>AWS::S3::Bucket</code>.', f:function(s){ s.st = 1; s.ev.push({t:'Configuration item recorded: AWS::S3::Bucket', c:'n'}); }},
      {p:'The rule evaluates the bucket. What is the result, and what happens next without anyone clicking?', c:'The change-triggered rule returns <b>NON_COMPLIANT</b>. Because the remediation is <b>automatic</b>, Config starts the runbook <code>AWS-ConfigureS3BucketVersioning</code>, filling <code>BucketName</code> from the resource ID parameter.', f:function(s){ s.st = 2; s.comp = 'NON_COMPLIANT'; s.ev.push({t:'Rule result: NON_COMPLIANT', c:'r'}); s.ev.push({t:'Auto remediation started (attempt 1)', c:'n'}); }},
      {c:'Attempt 1 fails: the <code>AutomationAssumeRole</code> in dev-data was deployed without <code>s3:PutBucketVersioning</code>. Config retries, up to <code>MaximumAutomaticAttempts</code> within <code>RetryAttemptSeconds</code>. The platform team fixes the role policy.', f:function(s){ s.st = 3; s.tries = 1; s.ev.push({t:'Automation FAILED: AccessDenied s3:PutBucketVersioning', c:'r'}); }},
      {c:'Attempt 2 succeeds: SSM Automation assumes the remediation role and calls <code>PutBucketVersioning</code> with status Enabled. The role can do this one thing and nothing more.', f:function(s){ s.st = 3; s.tries = 2; s.role = true; s.ver = 'Enabled'; s.ev.push({t:'Automation SUCCESS (attempt 2): versioning Enabled', c:'g'}); }},
      {p:'Who marks the bucket COMPLIANT: the runbook, or something else?', c:'Not the runbook. The fix is a configuration change, so the recorder writes a <b>new configuration item</b>, the change-triggered rule evaluates again and returns <b>COMPLIANT</b>. The conformance pack score and the organization aggregator in the Security Tooling account update.', f:function(s){ s.st = 4; s.comp = 'COMPLIANT'; s.ev.push({t:'New configuration item, rule result: COMPLIANT', c:'g'}); }},
      {c:'If every attempt had failed, Config would add a <b>remediation exception</b> for the bucket after the maximum attempts, so it does not loop forever, and the resource would stay NON_COMPLIANT for a human to handle.', f:function(s){ s.ev.push({t:'(alternative) remediation exception after max attempts', c:'n'}); }}
    ],
    render:function(s, el){
      var pipe = STAGES.map(function(x, i){
        var on = i <= s.st, cur = i === s.st;
        var st = on ? 'background:var(--tint-p);border:1.5px solid var(--accent)' : 'background:var(--card);border:1px solid var(--line2);opacity:.6';
        return '<div class="' + (cur ? 'pop' : '') + '" style="flex:1;min-width:110px;' + st + ';border-radius:8px;padding:6px 8px;font-size:.8rem"><b>' + x.t + '</b><div class="small" style="color:var(--muted)">' + x.d + '</div></div>';
      }).join('<div style="align-self:center;color:var(--muted)">&rarr;</div>');
      var badge = s.comp === 'COMPLIANT' ? '<span class="chip flash" style="background:var(--tint-g);color:var(--ok)">COMPLIANT</span>' :
        s.comp === 'NON_COMPLIANT' ? '<span class="chip flash" style="background:var(--tint-r);color:var(--bad)">NON_COMPLIANT</span>' : '<span class="chip">not evaluated</span>';
      var card = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><b>Bucket analytics-raw (dev-data)</b>' + badge + '</div>' +
        '<div class="kv"><b>Versioning</b><span style="color:' + (s.ver === 'Enabled' ? 'var(--ok)' : 'var(--bad)') + '">' + s.ver + '</span>' +
        '<b>Remediation attempts</b><span>' + s.tries + '</span>' +
        '<b>Remediation role</b><span>' + (s.role ? 's3:PutBucketVersioning on this bucket only' : (s.tries ? 'missing permission' : '-')) + '</span></div>';
      var col = {g:'var(--ok)', r:'var(--bad)', n:'var(--muted)'};
      var log = s.ev.length ? s.ev.map(function(e, i){ return '<div class="' + (i === s.ev.length - 1 ? 'pop' : '') + '" style="font-family:var(--mono);font-size:.78rem;color:' + col[e.c] + '">' + esc(e.t) + '</div>'; }).join('') : '<div class="small" style="color:var(--muted)">no events yet</div>';
      el.innerHTML = '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">' + pipe + '</div>' +
        '<div class="two"><div style="background:var(--card);border:1px solid var(--line2);border-radius:10px;padding:10px">' + card + '</div>' +
        '<div style="background:var(--card);border:1px solid var(--line2);border-radius:10px;padding:10px"><b>Event log</b><div style="margin-top:6px">' + log + '</div></div></div>';
    }
  });
})();

/* ---------- d2s11: pick a requirement, see which control type fits ---------- */
(function(){
  var el = document.getElementById('a-d2s11-choose');
  if (!el) return;
  var T = {
    pre:{n:'Preventive', c:'var(--tint-r)'},
    pro:{n:'Proactive', c:'var(--tint-y)'},
    det:{n:'Detective', c:'var(--tint-p)'},
    res:{n:'Responsive', c:'var(--tint-g)'}
  };
  var R = [
    {t:'No one may create an unencrypted EBS volume, whatever tool they use',
     k:'pre', m:'SCP that denies ec2:CreateVolume when the ec2:Encrypted condition key is false, attached to the workload OUs.',
     why:'"No one" and "whatever tool" mean the API call itself must fail. Only an authorization policy sees every path; a hook sees CloudFormation only and a rule acts afterwards.'},
    {t:'Pipelines must fail fast when a template defines a bucket without versioning',
     k:'pro', m:'CloudFormation hook with a Guard rule, or a pipeline step that calls Config proactive evaluation and fails on NON_COMPLIANT.',
     why:'The check is on resource properties before deployment. Remember that a proactive Config result does not block on its own; the pipeline or hook must act on it.'},
    {t:'Auditors want every security group open to 0.0.0.0/0 on port 22 listed, with a score per account',
     k:'det', m:'Managed rule restricted-ssh in an organization conformance pack, viewed through the organization aggregator.',
     why:'"List" and "score" are reporting on resources that exist. The pack gives the compliance score; the aggregator gives one view across 300 accounts.'},
    {t:'If anyone suspends versioning on a log bucket, turn it back on automatically',
     k:'res', m:'Config rule s3-bucket-versioning-enabled with automatic remediation: AWS-ConfigureS3BucketVersioning and a narrow remediation role.',
     why:'The requirement is to restore the setting after it changes, so a detective rule plus SSM Automation remediation. Add a preventive control too if the change must never happen.'},
    {t:'Measure every account and Region against CIS AWS Foundations and PCI DSS',
     k:'det', m:'Security Hub CSPM with both standards enabled organization-wide from the delegated administrator (central configuration or CSPM policies).',
     why:'Curated industry standards with a score and no rule authoring. CSPM controls are service-linked Config rules underneath.'},
    {t:'Isolate an EC2 instance within minutes when GuardDuty reports it as compromised',
     k:'res', m:'EventBridge rule in the GuardDuty administrator account on GuardDuty Finding (type and severity filter) that starts a Step Functions or SSM Automation workflow: swap to an isolation security group, snapshot volumes.',
     why:'A threat finding, not a configuration rule, starts the fix, so EventBridge is the trigger. Config remediation only attaches to Config rules.'},
    {t:'Fix a failed Security Hub CSPM control automatically in all accounts',
     k:'res', m:'EventBridge rule on Security Hub Findings - Imported in the CSPM administrator account, filtered on the control ID and FAILED status, targeting Lambda or SSM Automation with a cross-account role.',
     why:'CSPM controls are service-linked rules, so you cannot attach Config remediation to them. Automation rules would only change the finding, not the resource.'}
  ];
  var cur = -1, guess = null;
  function draw(){
    var btns = R.map(function(x, i){
      return '<button class="btn sm' + (i === cur ? ' pri' : '') + '" data-r="' + i + '" style="margin:3px;text-align:left">' + esc(x.t) + '</button>';
    }).join('');
    var body = '<div class="small" style="color:var(--muted)">Pick a requirement, then guess the control type before you see the answer.</div>';
    if (cur >= 0) {
      var r = R[cur];
      var gb = Object.keys(T).map(function(k){
        var sel = guess === k;
        return '<button class="btn sm' + (sel ? ' pri' : '') + '" data-g="' + k + '" style="margin:3px">' + T[k].n + '</button>';
      }).join('');
      body = '<div style="background:var(--soft);border:1px solid var(--line2);border-radius:8px;padding:8px 12px;margin-bottom:8px"><b>Requirement:</b> ' + esc(r.t) + '</div>' +
        '<div style="margin-bottom:8px">Your guess: ' + gb + '</div>';
      if (guess) {
        var ok = guess === r.k;
        body += '<div class="flash" style="padding:10px 12px;border-radius:10px;border:2px solid ' + (ok ? 'var(--ok)' : 'var(--bad)') + ';background:' + T[r.k].c + '">' +
          '<b style="color:' + (ok ? 'var(--ok)' : 'var(--bad)') + '">' + (ok ? 'Right: ' : 'Not quite. Answer: ') + T[r.k].n + '</b>' +
          '<div style="margin-top:4px;font-size:.92rem"><b>Mechanism:</b> ' + esc(r.m) + '</div>' +
          '<div style="margin-top:4px;font-size:.92rem"><b>Why:</b> ' + esc(r.why) + '</div></div>';
      }
    }
    el.innerHTML = '<div class="anim-h"><b>&#9654; Control chooser: preventive, proactive, detective or responsive?</b><span class="ctr">' + (cur + 1) + ' / ' + R.length + '</span></div>' +
      '<div class="stage"><div style="margin-bottom:8px;display:flex;flex-wrap:wrap">' + btns + '</div>' + body + '</div>' +
      '<div class="cap">Many real requirements need two layers, for example a preventive SCP plus a detective rule to catch what existed before the SCP.</div>';
  }
  el.addEventListener('click', function(e){
    var b = e.target.closest('[data-r]');
    if (b) { cur = +b.getAttribute('data-r'); guess = null; draw(); return; }
    var g = e.target.closest('[data-g]');
    if (g && cur >= 0) { guess = g.getAttribute('data-g'); draw(); }
  });
  draw();
})();
