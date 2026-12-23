/* ---------- d4s08: one prompt's journey through the audit records ---------- */
(function(){
  var NODES = [
    {k:'app', col:'src', t:'claims-app role calls Converse (eu. profile)'},
    {k:'ct',  col:'src', t:'CloudTrail management event'},
    {k:'cw',  col:'src', t:'Invocation log group (KMS, masking)'},
    {k:'s3',  col:'src', t:'Local S3 bucket (bodies over 100 KB)'},
    {k:'run', col:'dst', t:'Model runs in eu-west-3'},
    {k:'la',  col:'cen', t:'Log Archive: org trail bucket'},
    {k:'obs', col:'cen', t:'Observability account: centralized log group'}
  ];
  var COLS = [
    {k:'src', t:'Workload account, source Region eu-central-1'},
    {k:'dst', t:'Destination Region eu-west-3'},
    {k:'cen', t:'Security and observability accounts (eu-central-1)'}
  ];
  Anim('a-d4s08-journey', {
    title:'One prompt, three records: CloudTrail, invocation log, centralized copy',
    intro:'A claims assistant in Frankfurt (eu-central-1) sends a 140 KB prompt with a scanned claim form to a Claude model through the <b>eu.</b> geographic inference profile. Model invocation logging is on in this account and Region. Press <b>Step</b>.',
    init:function(){ return {on:{}, hot:null, rec:null}; },
    steps:[
      {c:'The app role calls <code>Converse</code> on <b>bedrock-runtime</b> in eu-central-1 with the profile ID as <code>modelId</code>. IAM allowed the profile and the model in every EU destination Region (Bedrock primer).', f:function(s){ s.on.app = 1; s.hot = 'app'; }},
      {c:'Bedrock routes the request inside the <b>EU geography</b>, here to eu-west-3, over the AWS network, encrypted in transit. The prompt has left Frankfurt but not the EU. A <b>global</b> profile could have sent it to any commercial Region.', f:function(s){ s.on.run = 1; s.hot = 'run'; }},
      {p:'Predict: in which Region does the CloudTrail event appear, and does it contain the prompt?', c:'In the <b>source Region</b>, eu-central-1, as a <b>management event</b> (logged by default). It holds the caller ARN, source IP, the profile as modelId and <code>additionalEventData.inferenceRegion = eu-west-3</code>. It does <b>not</b> hold the prompt.', f:function(s){ s.on.ct = 1; s.hot = 'ct'; s.rec = {h:'CloudTrail event (eu-central-1)', b:'eventName: Converse | userIdentity: assumed-role/claims-app | requestParameters.modelId: eu.anthropic.claude-... | additionalEventData.inferenceRegion: eu-west-3 | prompt body: not recorded'}; }},
      {c:'The organization trail delivers the event to the <b>Log Archive</b> bucket (SSE-KMS, Object Lock, Day 2). This is the "who and where" evidence.', f:function(s){ s.on.la = 1; s.hot = 'la'; }},
      {p:'Predict: the prompt is 140 KB. Where does its body go?', c:'The invocation log record goes to the <b>log group in the same account and Region</b> with metadata, identity ARN and token counts. Bodies over <b>100 KB</b> and binary data (the scanned image) are written to the <b>local S3 bucket</b>, and the record points to them. Without an S3 location they could not be kept.', f:function(s){ s.on.cw = 1; s.on.s3 = 1; s.hot = 's3'; s.rec = {h:'Invocation log record (eu-central-1)', b:'operation: Converse | identity.arn: ...assumed-role/claims-app/s1 | requestMetadata.team: claims | input: S3 reference to the 140 KB body | inputTokenCount, outputTokenCount | output: masked policy number ****'}; }},
      {c:'The log group has a KMS key and a <b>data protection policy</b>: the policy number in the answer is <b>masked</b> for anyone without <code>logs:Unmask</code>.', f:function(s){ s.hot = 'cw'; }},
      {c:'A <b>CloudWatch Logs centralization rule</b> copies the new events to the observability account in eu-central-1, adding <code>@aws.account</code> and <code>@aws.region</code>. The S3 bodies are replicated to the Log Archive account by S3 replication. Both copies stay in the EU.', f:function(s){ s.on.obs = 1; s.hot = 'obs'; s.rec = {h:'Centralized copy (observability account)', b:'@aws.account: 111122223333 | @aws.region: eu-central-1 | same record, masked fields still masked, retention 400 days on this log group'}; }},
      {c:'Result: <b>who and where</b> in CloudTrail, <b>what</b> in the invocation log, both centralized, encrypted and retained. If the team had called <b>bedrock-mantle</b> instead, only CloudTrail would have a record: invocation logging covers bedrock-runtime only.', f:function(s){ s.hot = null; }}
    ],
    render:function(s, el){
      var cols = COLS.map(function(c){
        var nodes = NODES.filter(function(n){ return n.col === c.k; }).map(function(x){
          var on = !!s.on[x.k], hot = s.hot === x.k;
          var st = on ? 'background:var(--tint-p);border:1.5px solid var(--accent);color:var(--ink)' : 'background:var(--card);border:1px solid var(--line2);color:var(--muted);opacity:.65';
          if (hot) st += ';box-shadow:0 0 0 3px var(--tint-y)';
          return '<div class="' + (hot ? 'pop' : '') + '" style="' + st + ';border-radius:7px;padding:6px 8px;margin:6px 0;font-size:.84rem">' + (on ? '<b style="color:var(--ok)">&#10003;</b> ' : '&middot; ') + esc(x.t) + '</div>';
        }).join('');
        return '<div style="flex:1;min-width:190px;border:2px solid #CD2264;border-radius:10px;padding:8px 10px;background:var(--card)"><b style="font-size:.86rem">' + esc(c.t) + '</b>' + nodes + '</div>';
      }).join('');
      var rec = s.rec ? '<div class="flash" style="margin-top:10px;background:var(--card);border:1px solid var(--line2);border-radius:10px;padding:8px 10px"><b>' + esc(s.rec.h) + '</b><div style="font-family:var(--mono);font-size:.78rem;margin-top:4px">' + esc(s.rec.b).split(' | ').join('<br>') + '</div></div>' : '<div class="small" style="margin-top:10px;color:var(--muted)">No record written yet.</div>';
      el.innerHTML = '<div style="display:flex;gap:10px;flex-wrap:wrap">' + cols + '</div>' + rec;
    }
  });
})();
