/* ---------- d5s11: one template, two problems, caught at different layers ---------- */
(function(){
  var STAGES = [
    {t:'1 Commit', d:'template in Git'},
    {t:'2 CI', d:'cfn-guard validate'},
    {t:'3 Deploy', d:'Guard hook (STACK, FAIL)'},
    {t:'4 Run time', d:'Config rule'}
  ];
  var ST = {
    bad:{l:'violation', c:'background:var(--tint-r);color:var(--bad)'},
    caught:{l:'caught', c:'background:var(--tint-y);color:var(--warn)'},
    ok:{l:'compliant', c:'background:var(--tint-g);color:var(--ok)'},
    none:{l:'-', c:'background:var(--soft2);color:var(--muted)'}
  };
  Anim('a-d5s11-layers', {
    title:'Where each problem is caught: CI, the hook, or neither',
    intro:'The orders team owns a CI rule file with one rule: <b>no plaintext database passwords</b>. The platform team runs a <b>Guard hook</b> in every account (deployed by a StackSet) with the rule <b>buckets must use SSE-KMS</b>, target STACK, mode FAIL. Press <b>Step</b>.',
    init:function(){ return {st:-1, pw:'bad', bk:'bad', ev:[], last:null, tpl:1, console:false}; },
    steps:[
      {c:'A developer commits a template with an S3 bucket that has no <code>BucketEncryption</code> (S3 still applies its default SSE-S3, but company policy requires SSE-KMS) and an Aurora cluster with <code>MasterUserPassword: Orders2026!</code> typed in.', f:function(s){ s.st = 0; s.ev.push({t:'git push: orders-stack.yaml', c:'n'}); s.last = null; }},
      {p:'CI runs <code>cfn-guard validate</code> with the team rule file. Which of the two problems does it catch?', c:'Only the <b>password</b>: the rule finds <code>MasterUserPassword</code> and no <code>ManageMasterUserPassword: true</code>, exits non-zero and the build fails in seconds. The bucket passes, because this rule file has no bucket rule. The password is already in Git history, so it must be treated as <b>leaked</b> and never used.', f:function(s){ s.st = 1; s.pw = 'caught'; s.ev.push({t:'cfn-guard: FAIL no_plaintext_db_password', c:'r'}); s.ev.push({t:'cfn-guard: bucket not checked (no rule)', c:'n'}); s.last = 'pw'; }},
      {c:'The developer removes the password and sets <code>ManageMasterUserPassword: true</code>: RDS will generate the password, store it in Secrets Manager and rotate it. CI passes.', f:function(s){ s.tpl = 2; s.pw = 'ok'; s.ev.push({t:'cfn-guard: PASS (template v2)', c:'g'}); s.last = 'pw'; }},
      {p:'The pipeline deploys the stack in the workload account. When does the Guard hook run, and does the bucket or the database exist afterwards?', c:'A <b>STACK</b>-target hook evaluates the whole template <b>before any resource is provisioned</b>. The SSE-KMS rule fails, mode is FAIL, so the stack operation stops: <b>neither</b> the bucket nor the database is created. The hook\'s Violation and Fix text tells the developer what to change.', f:function(s){ s.st = 2; s.bk = 'caught'; s.ev.push({t:'Hook org::data::guard STACK: FAIL s3_sse_kms', c:'r'}); s.ev.push({t:'Stack operation stopped, 0 resources created', c:'n'}); s.last = 'bk'; }},
      {c:'The developer adds <code>BucketEncryption</code> with <code>aws:kms</code> and the team key. The hook passes and the stack is created. The team also copies the bucket rule into its CI rule file, so next time the failure shows in seconds, not at deploy.', f:function(s){ s.tpl = 3; s.bk = 'ok'; s.ev.push({t:'Hook: PASS, stack CREATE_COMPLETE', c:'g'}); s.last = 'bk'; }},
      {p:'Weeks later someone creates a bucket in the console without SSE-KMS. Which layer sees it?', c:'Neither CI nor the hook: the console calls S3 directly, not CloudFormation. The <b>Config rule</b> (Day 2) records the bucket, marks it NON_COMPLIANT and its remediation turns on SSE-KMS. Only an SCP with a matching condition key could have blocked the call itself.', f:function(s){ s.st = 3; s.console = true; s.ev.push({t:'Console: s3:CreateBucket (bypasses hooks)', c:'n'}); s.ev.push({t:'Config rule: NON_COMPLIANT, remediation started', c:'r'}); s.last = 'con'; }}
    ],
    render:function(s, el){
      var pipe = STAGES.map(function(x, i){
        var on = i <= s.st, cur = i === s.st;
        var st = on ? 'background:var(--tint-p);border:1.5px solid var(--accent)' : 'background:var(--card);border:1px solid var(--line2);opacity:.6';
        return '<div class="' + (cur ? 'pop' : '') + '" style="flex:1;min-width:110px;' + st + ';border-radius:8px;padding:6px 8px;font-size:.8rem"><b>' + x.t + '</b><div class="small" style="color:var(--muted)">' + x.d + '</div></div>';
      }).join('<div style="align-self:center;color:var(--muted)">&rarr;</div>');
      function row(k, name, val, detail){
        var x = ST[val];
        return '<tr class="' + (s.last === k ? 'flash' : '') + '"><td><b>' + name + '</b><div class="small" style="color:var(--muted)">' + detail + '</div></td><td><span class="chip" style="' + x.c + '">' + x.l + '</span></td></tr>';
      }
      var pwd = s.tpl >= 2 ? 'ManageMasterUserPassword: true' : 'MasterUserPassword: (typed in)';
      var bkd = s.tpl >= 3 ? 'SSEAlgorithm: aws:kms' : 'no BucketEncryption';
      var tbl = '<div class="tw"><table class="t"><tr><th>Template v' + s.tpl + ' resource</th><th>Status</th></tr>' +
        row('pw', 'OrdersDb (AWS::RDS::DBCluster)', s.pw, pwd) +
        row('bk', 'OrdersData (AWS::S3::Bucket)', s.bk, bkd) +
        (s.console ? row('con', 'tmp-export (console bucket)', 'caught', 'found by Config, not by CI or the hook') : '') + '</table></div>';
      var col = {g:'var(--ok)', r:'var(--bad)', n:'var(--muted)'};
      var log = s.ev.length ? s.ev.map(function(e, i){ return '<div class="' + (i === s.ev.length - 1 ? 'pop' : '') + '" style="font-family:var(--mono);font-size:.78rem;color:' + col[e.c] + '">' + esc(e.t) + '</div>'; }).join('') : '<div class="small" style="color:var(--muted)">no events yet</div>';
      el.innerHTML = '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">' + pipe + '</div>' +
        '<div class="two"><div style="background:var(--card);border:1px solid var(--line2);border-radius:10px;padding:10px">' + tbl + '</div>' +
        '<div style="background:var(--card);border:1px solid var(--line2);border-radius:10px;padding:10px"><b>Event log</b><div style="margin-top:6px">' + log + '</div></div></div>';
    }
  });
})();
