/* ---------- d2s10: one malicious API call, from workload account to the on-call phone ---------- */
(function(){
  // node keys -> which account column they live in
  var COLS = [
    {k:'wl', t:'Workload account prod-payments', n:[
      {k:'ec2', t:'EC2 instance i-0abc (role: app-role)'},
      {k:'ct',  t:'CloudTrail: management event'},
      {k:'gdm', t:'GuardDuty (member, auto-enabled)'}]},
    {k:'la', t:'Log Archive account', n:[
      {k:'bkt', t:'Org trail bucket (SSE-KMS, Object Lock)'},
      {k:'dig', t:'Hourly signed digest files'},
      {k:'sl',  t:'Security Lake (OCSF, Parquet)'}]},
    {k:'st', t:'Security Tooling account', n:[
      {k:'gda', t:'GuardDuty delegated admin'},
      {k:'sh',  t:'Security Hub (home Region)'},
      {k:'eb',  t:'EventBridge rule: severity >= 7'},
      {k:'sns', t:'SNS topic: on-call team'}]}
  ];
  Anim('a-d2s10-flow', {
    title:'One API call: logged, detected, prioritized, paged',
    intro:'An attacker stole the temporary credentials of an EC2 instance role through a web app flaw and uses them from a laptop outside AWS. Press <b>Step</b>.',
    init:function(){ return {on:{}, hot:null, ev:[], attacker:false, finding:null}; },
    steps:[
      {c:'From IP 203.0.113.50 (outside AWS) the attacker calls <code>s3:ListBuckets</code> with the role credentials of instance i-0abc. The call succeeds: the credentials are valid.', f:function(s){ s.attacker = true; s.on.ec2 = 1; s.hot = 'ec2'; s.ev.push({t:'s3:ListBuckets by app-role from 203.0.113.50', c:'n'}); }},
      {c:'CloudTrail records a <b>management event</b> in prod-payments. The <b>organization trail</b> delivers the log file to the bucket in the <b>Log Archive</b> account, encrypted with SSE-KMS and protected by Object Lock. Each hour a signed <b>digest file</b> lists the hash of every log file.', f:function(s){ s.on.ct = 1; s.on.bkt = 1; s.on.dig = 1; s.hot = 'bkt'; s.ev.push({t:'CloudTrail log file delivered to Log Archive', c:'g'}); }},
      {p:'Does GuardDuty find this call by reading the log file in the Log Archive bucket?', c:'No. GuardDuty reads CloudTrail management events, VPC Flow Logs and DNS logs through its <b>own independent stream</b>. It needs no trail and never touches your bucket. It sees that credentials issued to an EC2 instance are being used from an IP outside AWS.', f:function(s){ s.on.gdm = 1; s.hot = 'gdm'; s.finding = 'UnauthorizedAccess:IAMUser/InstanceCredentialExfiltration.OutsideAWS (High)'; s.ev.push({t:'GuardDuty finding: InstanceCredentialExfiltration.OutsideAWS', c:'r'}); }},
      {c:'prod-payments is a GuardDuty <b>member</b>, so the finding also appears in the <b>delegated administrator</b>, the Security Tooling account. The same account is administrator in every Region, so the team sees all 300 accounts in one place.', f:function(s){ s.on.gda = 1; s.hot = 'gda'; s.ev.push({t:'Finding visible in GuardDuty admin (Security Tooling)', c:'n'}); }},
      {c:'GuardDuty sends the finding to <b>Security Hub</b>, which aggregates it in the home Region next to an Inspector finding (a critical CVE on the same instance) and a CSPM control failure. Together they show the likely way in.', f:function(s){ s.on.sh = 1; s.hot = 'sh'; s.ev.push({t:'Security Hub: finding aggregated with Inspector CVE on i-0abc', c:'n'}); }},
      {p:'Where should the EventBridge rule live so that one rule pages on-call for findings from every member account?', c:'In the <b>GuardDuty administrator</b> (Security Tooling) account, one per Region. EventBridge rules there match findings from all members. The pattern matches <code>source: aws.guardduty</code>, <code>detail-type: GuardDuty Finding</code> and a numeric severity filter, and the target is an SNS topic (or a Step Functions response workflow).', f:function(s){ s.on.eb = 1; s.on.sns = 1; s.hot = 'sns'; s.ev.push({t:'EventBridge rule matched, SNS: page on-call', c:'r'}); }},
      {c:'The attacker now tries <code>cloudtrail:StopLogging</code> on the organization trail. <b>AccessDenied</b>: member accounts can see the organization trail but cannot change or delete it. Stopping a trail an account owns would itself raise a GuardDuty finding (Stealth:IAMUser/CloudTrailLoggingDisabled).', f:function(s){ s.hot = 'ct'; s.ev.push({t:'cloudtrail:StopLogging on org trail: AccessDenied', c:'r'}); }},
      {c:'During the investigation an analyst in Security Tooling, a Security Lake <b>query subscriber</b>, runs an Athena query over the OCSF tables: every call from 203.0.113.50 in every account over the last months. Responders then revoke the role sessions and rebuild the instance.', f:function(s){ s.on.sl = 1; s.hot = 'sl'; s.ev.push({t:'Athena over Security Lake: 3 accounts touched by 203.0.113.50', c:'g'}); }}
    ],
    render:function(s, el){
      var cols = COLS.map(function(c){
        var nodes = c.n.map(function(x){
          var on = !!s.on[x.k], hot = s.hot === x.k;
          var st = on ? 'background:var(--tint-p);border:1.5px solid var(--accent);color:var(--ink)' : 'background:var(--card);border:1px solid var(--line2);color:var(--muted);opacity:.65';
          if (hot) st += ';box-shadow:0 0 0 3px var(--tint-y)';
          return '<div class="' + (hot ? 'pop' : '') + '" style="' + st + ';border-radius:7px;padding:6px 8px;margin:6px 0;font-size:.84rem">' + (on ? '<b style="color:var(--ok)">&#10003;</b> ' : '&middot; ') + esc(x.t) + '</div>';
        }).join('');
        return '<div style="flex:1;min-width:190px;border:2px solid #CD2264;border-radius:10px;padding:8px 10px;background:var(--card)"><b style="font-size:.86rem">' + esc(c.t) + '</b>' + nodes + '</div>';
      }).join('');
      var atk = '<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><span style="border:1px dashed var(--bad);border-radius:7px;padding:4px 10px;font-size:.84rem;' + (s.attacker ? 'color:var(--bad);background:var(--tint-r)' : 'color:var(--muted)') + '">Attacker laptop 203.0.113.50 (outside AWS)</span>' +
        (s.finding ? '<span class="flash" style="font-family:var(--mono);font-size:.76rem;color:var(--bad)">' + esc(s.finding) + '</span>' : '') + '</div>';
      var col = {g:'var(--ok)', r:'var(--bad)', n:'var(--muted)'};
      var log = s.ev.length ? s.ev.map(function(e, i){ return '<div class="' + (i === s.ev.length - 1 ? 'pop' : '') + '" style="font-family:var(--mono);font-size:.78rem;color:' + col[e.c] + '">' + esc(e.t) + '</div>'; }).join('') : '<div class="small" style="color:var(--muted)">no events yet</div>';
      el.innerHTML = atk + '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px">' + cols + '</div>' +
        '<div style="background:var(--card);border:1px solid var(--line2);border-radius:10px;padding:8px 10px"><b>Event log</b><div style="margin-top:4px">' + log + '</div></div>';
    }
  });
})();
