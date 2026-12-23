/* ---------- d3s07: a finding travels from a workload account to a central security bus in another Region ---------- */
(function(){
  Anim('a-d3s07-route', {
    title:'One GuardDuty finding, two accounts, two Regions: follow the event',
    intro:'Workload account <b>222233334444</b> runs in <b>us-west-2</b>. The security team owns account <b>999988887777</b> with the bus <b>security-central</b> in <b>us-east-1</b>. A SOC partner works in account <b>444455556666</b>. Press <b>Step</b>.',
    init:function(){ return {at:'none', pol:'none', srule:false, crule:false, third:false, res:null, hl:''}; },
    steps:[
      {c:'GuardDuty detects suspicious API calls and writes a finding to the <b>default bus</b> of the workload account in us-west-2. AWS service events always land on the default bus of the account and Region where they happen.',
       f:function(s){ s.at = 'src'; s.hl = 'w'; s.res = {t:'Event on default bus (us-west-2): source aws.guardduty, detail-type GuardDuty Finding', ok:true}; }},
      {c:'A rule on that default bus matches <code>{"source": ["aws.guardduty"]}</code>. Its target is the ARN of <b>security-central in us-east-1</b>, with an <b>IAM role</b> that may call events:PutEvents on that ARN. One target, cross-account and cross-Region at once. The sender owns this rule: buses never pull.',
       f:function(s){ s.srule = true; s.pol = 'one'; s.hl = 'w'; s.res = {t:'Rule matched; target arn:aws:events:us-east-1:999988887777:event-bus/security-central', ok:true}; }},
      {p:'The central bus policy still lists only account 111122223333 from an earlier pilot. What happens to this finding?',
       c:'<b>PutEvents is denied.</b> Permission errors are <b>not retried</b>: EventBridge sends the event straight to the target\'s DLQ in the workload account (error code NO_PERMISSIONS) or drops it if there is none. The fix belongs on the receiver: the bus resource policy.',
       f:function(s){ s.at = 'fail'; s.hl = 'c'; s.res = {t:'Delivery to security-central failed: NO_PERMISSIONS, sent to the target DLQ (us-west-2)', ok:false}; }},
      {c:'The security team replaces the statement with one that allows <code>events:PutEvents</code> for <code>"aws:PrincipalOrgID": "o-a1b2c3d4e5"</code>. Every current and future account in the organization may now send, accounts outside it may not. The next finding arrives (the one in the DLQ can be re-sent from there), and the <b>sending account pays</b> for it.',
       f:function(s){ s.pol = 'org'; s.at = 'central'; s.hl = 'c'; s.res = {t:'Event accepted on security-central (us-east-1), account field = 222233334444, region = us-west-2', ok:true}; }},
      {c:'A rule on the central bus matches GuardDuty findings (its pattern lists the <code>account</code> values it trusts) and has two local targets: an <b>SQS queue</b> that the SIEM reads and a <b>Lambda function</b> that pages on-call. Each target has its own retry policy and DLQ.',
       f:function(s){ s.crule = true; s.at = 'targets'; s.hl = 'c'; s.res = {t:'Delivered to SQS siem-ingest and Lambda page-oncall', ok:true}; }},
      {p:'The SOC partner wants the same findings. The security team adds a third target to the central rule: the partner\'s bus in account 444455556666. Will the finding reach it?',
       c:'<b>No.</b> The event already crossed one account boundary; EventBridge does not send it on to a <b>third account</b> (DLQ error THIRD_ACCOUNT_HOP_DETECTED; a third Region gives THIRD_REGION_HOP_DETECTED). Options: add the partner bus as a second target on the <b>workload</b> rules, or let a central consumer publish a <b>new</b> event.',
       f:function(s){ s.third = true; s.at = 'third'; s.hl = 'p'; s.res = {t:'Not delivered to partner bus: THIRD_ACCOUNT_HOP_DETECTED', ok:false}; }},
      {c:'Final design: every workload account and Region has the same rule and role (deployed by infrastructure as code), one bus policy admits the organization, central rules fan out locally, and anything that must reach a third party is sent from the source or re-published. <b>Flat, one hop, sender pays.</b>',
       f:function(s){ s.at = 'targets'; s.hl = ''; s.res = {t:'Path: workload default bus (us-west-2) to security-central (us-east-1) to local targets', ok:true}; }}
    ],
    render:function(s, el){
      function chip(txt, bg){ return '<div style="display:inline-block;margin:6px 6px 0 0;padding:4px 8px;border-radius:6px;color:#fff;font-size:.8rem;background:' + bg + '">' + txt + '</div>'; }
      function ev(where){ return s.at === where ? '<div class="pop" style="margin-top:6px;padding:4px 8px;border-radius:6px;font-size:.8rem;background:var(--tint-p);border:1px solid var(--accent)">&#9679; finding is here</div>' : ''; }
      function acct(key, title, sub, body, col){
        return '<div class="' + (s.hl === key ? 'pop' : '') + '" style="flex:1;min-width:210px;border:2px solid ' + col + ';border-radius:10px;padding:8px 10px"><div style="font-weight:700">' + title + '</div><div class="small" style="color:var(--muted)">' + sub + '</div>' + body + '</div>';
      }
      var w = chip('GuardDuty', '#DD344C') + chip('default bus', '#E7157B') +
        (s.srule ? chip('rule: source aws.guardduty &rarr; security-central + IAM role', '#E7157B') : '<div class="small" style="margin-top:6px;color:var(--muted)">no cross-account rule yet</div>') +
        ev('src') + (s.at === 'fail' ? '<div class="pop" style="margin-top:6px;padding:4px 8px;border-radius:6px;font-size:.8rem;background:var(--tint-r)">target DLQ: 1 event (NO_PERMISSIONS)</div>' : '');
      var polTxt = s.pol === 'org' ? 'bus policy: PutEvents if aws:PrincipalOrgID = o-a1b2c3d4e5' : (s.pol === 'one' ? 'bus policy: PutEvents for account 111122223333 only' : 'bus policy');
      var c = chip('security-central bus', '#E7157B') +
        '<div class="' + (s.pol === 'org' ? 'flash' : '') + '" style="margin-top:6px;padding:4px 8px;border-radius:6px;font-size:.8rem;background:' + (s.pol === 'org' ? 'var(--tint-g)' : (s.pol === 'one' ? 'var(--tint-y)' : 'var(--soft2)')) + '">' + polTxt + '</div>' +
        (s.crule ? chip('rule &rarr; SQS siem-ingest', '#E7157B') + chip('rule &rarr; Lambda page-oncall', '#ED7100') + (s.third ? chip('rule &rarr; partner bus (444455556666)', '#E7157B') : '') : '') +
        ev('central') + ev('targets');
      var p = chip('partner bus', '#E7157B') + (s.at === 'third' ? '<div class="pop" style="margin-top:6px;padding:4px 8px;border-radius:6px;font-size:.8rem;background:var(--tint-r)">nothing arrives: third account hop</div>' : '<div class="small" style="margin-top:6px;color:var(--muted)">waiting</div>');
      var res = s.res ? '<div class="pop" style="margin-top:10px;border:1px solid var(--line2);border-radius:8px;padding:8px 10px;font-size:.85rem;background:' + (s.res.ok ? 'var(--tint-g)' : 'var(--tint-r)') + '"><b style="color:' + (s.res.ok ? 'var(--ok)' : 'var(--bad)') + '">' + esc(s.res.t) + '</b></div>' : '';
      el.innerHTML = '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:stretch">' +
        acct('w', 'Workload 222233334444', 'us-west-2', w, '#CD2264') +
        acct('c', 'Security 999988887777', 'us-east-1', c, '#CD2264') +
        acct('p', 'SOC partner 444455556666', 'us-east-1', p, '#CD2264') + '</div>' + res;
    }
  });
})();
