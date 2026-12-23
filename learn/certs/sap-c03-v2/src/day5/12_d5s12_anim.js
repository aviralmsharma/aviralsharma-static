/* ---------- d5s12: one commit promoted from the tooling account to dev, test and prod ---------- */
(function(){
  var STAGES = [['src', 'Source'], ['build', 'Build'], ['dev', 'Deploy dev'], ['test', 'Test'], ['appr', 'Approval'], ['prod', 'Deploy prod']];
  var ACCTS = [['dev', 'Dev account'], ['test', 'Test account'], ['prod', 'Prod account']];
  function chip(txt, on, tone){
    var bg = on ? (tone === 'bad' ? 'var(--tint-r)' : tone === 'key' ? 'var(--tint-y)' : 'var(--tint-p)') : 'var(--soft2)';
    return '<span class="' + (on ? 'pop' : '') + '" style="display:inline-block;margin:2px 4px 2px 0;padding:3px 8px;border-radius:6px;font-size:.8rem;background:' + bg + ';color:var(--ink);border:1px solid ' + (on ? 'var(--accent)' : 'var(--line2)') + '">' + txt + '</span>';
  }
  Anim('a-d5s12-promote', {
    title:'One commit through a cross-account pipeline: tooling to dev, test and prod',
    intro:'The pipeline <b>checkout-release</b> (V2, QUEUED) lives in the <b>tooling account</b>. Its artifact bucket is encrypted with the customer managed key <b>pipeline-key</b>. Dev, test and prod each have a <b>deploy role</b> that trusts only the pipeline service role. Press <b>Step</b>.',
    init:function(){ return {st:'', key:false, role:'', ver:{dev:'v41', test:'v41', prod:'v41'}, hl:'', ev:null, alarm:false}; },
    steps:[
      {c:'A developer merges to <b>main</b>, changing <code>services/checkout/**</code>. The push trigger with a branch and file-path filter starts execution <b>#42</b>. The source action zips commit <code>a1f3c9e</code> into the artifact bucket; S3 calls <b>GenerateDataKey</b> on pipeline-key to encrypt it.',
       f:function(s){ s.st = 'src'; s.key = true; s.role = ''; s.hl = ''; s.ev = {ok:true, t:'Execution #42 started by push trigger (main, services/checkout/**)'}; }},
      {c:'CodeBuild builds <b>once</b>: image <code>checkout@sha256:7b2e...</code> plus a synthesized template. The digest is exported as an <b>output variable</b>, so every later stage deploys exactly these bits.',
       f:function(s){ s.st = 'build'; s.key = true; s.role = ''; s.ev = {ok:true, t:'Build artifact v42 = sha256:7b2e... (output variable IMAGE_DIGEST)'}; }},
      {p:'For the dev stage the pipeline must act inside the dev account. Whose credentials does the deploy action use, and what must allow it to read the artifact?',
       c:'The pipeline service role calls <b>sts:AssumeRole</b> on the dev <b>deploy role</b> (the action\'s <code>roleArn</code>). With those short-lived credentials the action reads the artifact: the <b>bucket policy</b> allows the dev account and the <b>key policy</b> of pipeline-key allows kms:Decrypt. It then passes the dev <b>CloudFormation execution role</b>, which creates the resources.',
       f:function(s){ s.st = 'dev'; s.key = true; s.role = 'dev'; s.ver.dev = 'v42'; s.hl = 'dev'; s.ev = {ok:true, t:'AssumeRole dev-deploy-role OK; kms:Decrypt OK; stack checkout-dev UPDATE_COMPLETE'}; }},
      {p:'Suppose the bucket used the default AWS managed key <b>aws/s3</b> instead of pipeline-key. What would the dev stage have done?',
       c:'<b>Failed with AccessDenied on kms:Decrypt.</b> The AWS managed key policy trusts only the tooling account and cannot be edited, so no role in dev can decrypt, whatever the bucket policy says. That is why cross-account pipelines need a <b>customer managed key</b>. (The real execution #42 used pipeline-key and succeeded.)',
       f:function(s){ s.st = 'dev'; s.key = true; s.role = 'dev'; s.hl = 'dev'; s.ev = {ok:false, t:'What-if: GetObject -> AccessDenied (kms:Decrypt not allowed by aws/s3 key policy)'}; }},
      {c:'The test stage assumes the <b>test</b> deploy role and deploys the <b>same artifact v42</b>, then a <b>Commands</b> action with the test role runs the integration suite. QUEUED mode means execution #43, merged meanwhile, waits its turn instead of skipping #42.',
       f:function(s){ s.st = 'test'; s.key = true; s.role = 'test'; s.ver.test = 'v42'; s.hl = 'test'; s.ev = {ok:true, t:'Integration tests passed on v42 in the test account; #43 queued behind it'}; }},
      {c:'A <b>manual approval</b> action notifies the release managers through SNS. One of them, with <code>codepipeline:PutApprovalResult</code>, approves. The prod stage\'s <b>entry condition</b> then checks that the prod alarm is OK and that the time is inside the deployment window.',
       f:function(s){ s.st = 'appr'; s.key = false; s.role = ''; s.hl = ''; s.ev = {ok:true, t:'Approved by release manager; entry condition: alarm OK, inside deployment window'}; }},
      {c:'The prod stage assumes the <b>prod</b> deploy role, decrypts with pipeline-key and deploys v42. No human and no tooling-account role holds permissions to create prod resources directly: those sit in the prod execution role.',
       f:function(s){ s.st = 'prod'; s.key = true; s.role = 'prod'; s.ver.prod = 'v42'; s.hl = 'prod'; s.ev = {ok:true, t:'AssumeRole prod-deploy-role OK; stack checkout-prod UPDATE_COMPLETE'}; }},
      {p:'Ten minutes later the prod 5xx alarm goes into ALARM. The stage has an <b>on-success</b> condition with a CloudWatchAlarm rule and the result <b>Rollback</b>. What happens?',
       c:'CodePipeline starts a <b>rollback execution</b> of the prod stage with the artifacts and variables of the <b>last successful execution</b> (v41). Prod returns to v41 while dev and test keep v42 for debugging. The fix comes through the pipeline as v43, never by hand.',
       f:function(s){ s.st = 'prod'; s.key = true; s.role = 'prod'; s.alarm = true; s.ver.prod = 'v41 (rolled back)'; s.hl = 'prod'; s.ev = {ok:false, t:'On-success condition failed (alarm prod-5xx); rollback execution redeployed v41 to prod'}; }}
    ],
    render:function(s, el){
      var row = '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">' + STAGES.map(function(x){
        var on = s.st === x[0];
        return '<div class="' + (on ? 'pop' : '') + '" style="flex:1;min-width:84px;text-align:center;padding:6px 4px;border-radius:8px;font-size:.82rem;font-weight:600;' +
          (on ? 'background:var(--accent);color:#fff' : 'background:var(--soft2);color:var(--muted)') + '">' + x[1] + '</div>';
      }).join('&rarr;') + '</div>';
      var tool = '<div style="border:1.5px solid var(--line2);border-radius:10px;padding:8px 10px;margin-bottom:8px"><div style="font-weight:700;margin-bottom:4px">Tooling account</div>' +
        chip('CodePipeline checkout-release', s.st !== '') + chip('Artifact bucket (SSE-KMS)', s.key) + chip('KMS key pipeline-key', s.key, 'key') + chip('Pipeline service role', s.role !== '') + '</div>';
      var accts = '<div style="display:flex;gap:8px;flex-wrap:wrap">' + ACCTS.map(function(a){
        var on = s.hl === a[0];
        var bad = a[0] === 'prod' && s.alarm;
        return '<div class="' + (on ? 'flash' : '') + '" style="flex:1;min-width:170px;border:1.5px solid ' + (on ? 'var(--accent)' : 'var(--line2)') + ';border-radius:10px;padding:8px 10px">' +
          '<div style="font-weight:700">' + a[1] + '</div>' +
          chip(s.role === a[0] ? 'Deploy role: ASSUMED' : 'Deploy role', s.role === a[0]) +
          chip('CFN execution role', s.role === a[0]) +
          '<div class="small" style="margin-top:4px">Running: <b>' + esc(s.ver[a[0]]) + '</b>' + (bad ? ' <span style="color:var(--bad);font-weight:700">alarm fired</span>' : '') + '</div></div>';
      }).join('') + '</div>';
      var ev = s.ev ? '<div class="pop" style="margin-top:8px;padding:8px 10px;border-radius:8px;font-size:.88rem;background:' + (s.ev.ok ? 'var(--tint-g)' : 'var(--tint-r)') + '"><b style="color:' + (s.ev.ok ? 'var(--ok)' : 'var(--bad)') + '">' + (s.ev.ok ? 'OK: ' : 'FAILED: ') + '</b>' + esc(s.ev.t) + '</div>' : '';
      el.innerHTML = row + tool + accts + ev;
    }
  });
})();
