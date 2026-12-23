/* ---------- d4s02: governance requirement to controls ---------- */
(function(){
  var el = document.getElementById('a-d4s02-gov'); if (!el) return;
  var REQ = [
    ['models', 'Only approved models'],
    ['eu', 'EU data only'],
    ['budget', 'Per-team budgets'],
    ['private', 'No internet path'],
    ['guard', 'Every call through a corporate guardrail'],
    ['audit', 'Keep full prompts for audit']
  ];
  var on = {models:true, eu:false, budget:false, private:false, guard:false, audit:false};
  function controls(){
    var c = [];
    if (on.models) c.push({w:'Org root or workloads OU', col:'#DD344C', n:'SCP allow-list of model ARNs',
      d:'Deny <code>bedrock:InvokeModel</code> and <code>InvokeModelWithResponseStream</code> with <code>NotResource</code> listing approved foundation-model and profile ARNs. Covers Converse too.' +
        (on.eu ? ' List the <code>eu.</code> profile ARNs, not <code>global.</code> ones.' : '') +
        ' Marketplace models: managed entitlements (one subscription, License Manager grants to OUs).'});
    if (on.eu) c.push({w:'Org root or workloads OU', col:'#DD344C', n:'Region-deny SCP sized for eu. profiles',
      d:'Allow only EU Regions, <b>including every destination Region of the eu. profiles</b> you use (or exempt calls whose <code>bedrock:InferenceProfileArn</code> is an approved eu. profile). Do <b>not</b> allow <code>"unspecified"</code>: that keeps global profiles blocked. With Control Tower, extend its control instead of editing the managed SCP.'});
    if (on.budget) c.push({w:'GenAI gateway account per environment', col:'#ED7100', n:'Central gateway enforces limits before the model',
      d:'Rate limits and per-team token or dollar budgets checked on every call, then the gateway calls Bedrock. An SCP on the workloads OU denies <code>bedrock:Invoke*</code> so teams cannot bypass it. Per-team application inference profiles keep costs attributable. AWS Budgets alerts at account and OU level stay as a backstop.'});
    if (on.private) c.push({w:'Every VPC that calls Bedrock', col:'#8C4FFF', n:'Interface endpoints, no NAT',
      d:'<code>bedrock-runtime</code> interface endpoint with private DNS and an endpoint policy (principals and actions). No gateway endpoint exists for Bedrock.' +
        (on.budget ? ' Workload accounts reach the gateway through a <b>PrivateLink endpoint service</b> (NLB) in the gateway account; only the gateway VPC has the Bedrock endpoint.' : '')});
    if (on.guard) c.push({w:'AWS Organizations (Day 4, Guardrails)', col:'#E7157B', n:'Organizations Bedrock policy enforcing a guardrail',
      d:'A versioned guardrail, shared to the org, enforced on model calls in every account of the OU (GA Apr 2026). Account-level alternative: IAM deny unless <code>bedrock:GuardrailIdentifier</code> names it.'});
    if (on.audit) c.push({w:'Each account and Region (Day 4, AI audit trails and residency)', col:'#E7157B', n:'Model invocation logging, centralized',
      d:'Off by default; writes prompts and responses to CloudWatch Logs or S3 in the <b>same account and Region</b>. Enable it everywhere (or in the gateway account only, if all calls go through it), then centralize. CloudTrail alone has the call, not the prompt.' + (on.eu ? ' Keep the log destinations in EU Regions too.' : '')});
    return c;
  }
  function draw(){
    var c = controls();
    var pattern = on.budget ? 'Central gateway pattern' : 'Direct access per account, governed by org policies';
    el.innerHTML = '<div class="anim-h"><b>&#9654; Governance chooser: pick the requirements, see the controls</b></div><div class="stage">' +
      '<div class="small" style="color:var(--ink);font-weight:600;margin-bottom:4px">Requirements (toggle any combination)</div>' +
      '<div style="margin-bottom:10px">' + REQ.map(function(r){
        return '<button class="btn sm' + (on[r[0]] ? ' pri' : '') + '" data-k="' + r[0] + '" style="margin:0 6px 6px 0">' + r[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="pop" style="border:2px solid var(--ok);border-radius:10px;padding:8px 12px;background:var(--tint-g);margin-bottom:8px"><b>Pattern:</b> ' + pattern + '</div>' +
      (c.length ? c.map(function(x){
        return '<div style="display:flex;gap:10px;align-items:stretch;border:1px solid var(--line2);border-radius:9px;margin-bottom:6px;background:var(--card);overflow:hidden">' +
          '<div style="background:' + x.col + ';color:#fff;min-width:140px;max-width:170px;padding:6px 8px;font-size:.75rem;font-weight:700">' + x.w + '</div>' +
          '<div style="padding:6px 8px 6px 0"><div style="font-weight:700">' + x.n + '</div><div class="small">' + x.d + '</div></div></div>';
      }).join('') : '<div class="small" style="color:var(--muted)">No requirement selected: every account can call any serverless model, in its Region, with IAM as the only control.</div>') +
      (on.eu && !on.models ? '<div class="small" style="margin-top:4px">Note: without a model allow-list, teams can still choose a global. profile ID; the Region-deny SCP blocks it because "unspecified" is not allowed.</div>' : '') +
      '</div>';
  }
  el.addEventListener('click', function(e){
    var b = e.target.closest('[data-k]'); if (!b) return;
    var k = b.getAttribute('data-k'); on[k] = !on[k]; draw();
  });
  draw();
})();
