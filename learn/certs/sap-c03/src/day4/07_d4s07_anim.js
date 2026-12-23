/* ---------- d4s07: a refund over the limit, from policy deny to approved execution ---------- */
(function(){
  var LANES = [
    ['user', 'Employee app', 'JWT from the IdP', '#ED7100'],
    ['agent', 'Agent on Runtime', 'workload identity', '#01A88D'],
    ['gw', 'Gateway + Policy', 'Cedar / Dogwood', '#8C4FFF'],
    ['sfn', 'Step Functions', 'Standard workflow', '#E7157B'],
    ['mgr', 'Manager', 'Slack approve link', '#ED7100'],
    ['api', 'Payments API', 'SaaS, OAuth', '#527FFF']
  ];
  Anim('a-d4s07-refund', {
    title:'A 1,200 USD refund: denied by policy, approved by a manager, executed with the employee\'s own token',
    intro:'Support employee <b>dana</b> (JWT scope <code>refund:write</code>) asks the agent to refund order 7781 for <b>1,200 USD</b>. The Cedar policy on the Gateway permits <code>issue_refund</code> only when <code>context.input.amount &lt;= 500</code>. Press <b>Step</b>.',
    init:function(){ return {on:'', st:{}, dec:null, log:[]}; },
    steps:[
      {c:'Dana\'s app calls the agent with her <b>JWT</b>. The runtime\'s JWT authorizer checks issuer, audience and expiry; AgentCore exchanges it for a <b>workload access token</b> that names both the agent and dana.', f:function(s){ s.on = 'agent'; s.st.user = 'Refund order 7781, 1,200 USD'; s.st.agent = 'Acting for dana'; s.log.push('Runtime: JWT valid, user dana'); }},
      {p:'Predict: the agent calls issue_refund(orderId 7781, amount 1200) through the Gateway. What does the policy engine decide?', c:'<b>DENY.</b> The only permit for issue_refund requires amount &le; 500, and Cedar is deny by default. The decision is made in the Gateway, outside the agent code, and logged to CloudWatch. No prompt wording can change it.', f:function(s){ s.on = 'gw'; s.dec = {ok:false, t:'issue_refund amount 1200: no permit applies - DENY'}; s.st.gw = 'Denied issue_refund'; s.log.push('Policy: DENY issue_refund 1200'); }},
      {c:'The agent follows its fallback: it calls <code>request_refund_approval</code> (a Lambda target that policy permits). The Lambda starts a <b>Standard</b> execution with the order, the amount and the requester <b>dana</b> taken from the verified token, not from the prompt.', f:function(s){ s.on = 'sfn'; s.dec = {ok:true, t:'request_refund_approval: permit - ALLOW'}; s.st.sfn = 'Execution started'; s.st.agent = 'Told dana: waiting for approval'; s.log.push('Step Functions: StartExecution (requester dana)'); }},
      {c:'The <code>WaitForManager</code> task uses <code>lambda:invoke.waitForTaskToken</code>: a function posts the request to the manager in Slack with Approve and Reject links that carry the <b>task token</b>. The execution now pauses; <code>TimeoutSeconds</code> is 86,400 (24 hours).', f:function(s){ s.on = 'mgr'; s.st.sfn = 'Paused: waiting for task token'; s.st.mgr = 'Approve or Reject?'; s.log.push('Slack: approval request to manager lee'); }},
      {c:'If nobody clicks within 24 hours, the task fails with <b>States.Timeout</b>; a Catch tells dana the request expired and <b>no refund runs</b> (fail closed). In this run, manager <b>lee</b> clicks Approve after two hours.', f:function(s){ s.on = 'mgr'; s.st.mgr = 'lee clicked Approve'; s.log.push('Manager lee: Approve'); }},
      {c:'The link opens an API that requires lee to sign in. It checks that <b>lee is not the requester</b>, then calls <code>SendTaskSuccess</code> with the token and <code>{"approved": true, "approver": "lee"}</code>. The workflow resumes, records the approval and tells the agent session.', f:function(s){ s.on = 'sfn'; s.st.sfn = 'Approved by lee, recorded'; s.st.mgr = 'Done'; s.log.push('SendTaskSuccess: approved by lee'); }},
      {c:'In the same policy session the agent calls <code>get_refund_approval(7781)</code>; the tool returns <code>approved: true</code>, and the Gateway records that response. A <b>temporal</b> Dogwood rule (Aug 2026) permits issue_refund over 500 only if such a response for the same order exists within 24 hours.', f:function(s){ s.on = 'gw'; s.dec = {ok:true, t:'get_refund_approval(7781): approved true - recorded'}; s.st.gw = 'Approval event in session'; s.log.push('Policy session: approval response recorded'); }},
      {p:'Predict: the agent retries issue_refund for 1,200 USD. Allowed now? And whose authority does the payments API see?', c:'<b>ALLOW</b>: the temporal permit matches the recorded approval. The Gateway fetches <b>dana\'s own OAuth token</b> (3LO, consented once) from the token vault and calls the payments API, which sees dana and applies her permissions. Policy logs, Step Functions history and the SaaS audit log together show who asked, who approved and what ran. Without temporal policies, let only the workflow\'s own role run refunds above the limit.', f:function(s){ s.on = 'api'; s.dec = {ok:true, t:'issue_refund 1200 after approval - ALLOW'}; s.st.api = 'Refund 1,200 USD as dana'; s.st.agent = 'Told dana: refund done'; s.log.push('Payments API: refund issued with dana token'); }}
    ],
    render:function(s, el){
      var lanes = LANES.map(function(l){
        var on = s.on === l[0];
        return '<div class="' + (on ? 'pop' : '') + '" style="flex:1;min-width:120px;border:2px solid ' + l[3] + ';border-radius:10px;padding:6px 8px' + (on ? ';background:var(--tint-p)' : '') + '"><div style="font-weight:700;font-size:.88rem">' + l[1] + '</div><div class="small" style="color:var(--muted)">' + l[2] + '</div><div style="font-size:.82rem;margin-top:4px">' + esc(s.st[l[0]] || '-') + '</div></div>';
      }).join('');
      var dec = s.dec ? '<div class="pop" style="margin-top:10px;padding:6px 10px;border-radius:8px;font-size:.88rem;background:' + (s.dec.ok ? 'var(--tint-g)' : 'var(--tint-r)') + '"><b style="color:' + (s.dec.ok ? 'var(--ok)' : 'var(--bad)') + '">Policy engine:</b> ' + esc(s.dec.t) + '</div>' : '';
      var log = s.log.length ? '<div style="margin-top:10px;border:1px solid var(--line2);border-radius:8px;padding:6px 10px;font-size:.82rem"><b>Audit trail</b><ol style="margin:4px 0 0 18px;padding:0">' + s.log.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div>' : '';
      el.innerHTML = '<div style="display:flex;gap:6px;flex-wrap:wrap">' + lanes + '</div>' + dec + log;
    }
  });
})();
