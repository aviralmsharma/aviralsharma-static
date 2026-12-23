/* ---------- d4s01: one Converse request, end to end ---------- */
(function(){
  var STAGES = [
    ['app', 'App', 'eu-central-1, private subnet', '#ED7100'],
    ['iam', 'IAM and SCP', 'authorize 3 resources', '#DD344C'],
    ['quota', 'Quota', 'TPM / RPM / TPD', '#E7157B'],
    ['tier', 'Service tier', 'per request', '#527FFF'],
    ['route', 'eu. profile', 'pick EU Region', '#01A88D'],
    ['resp', 'Response', 'usage + billing', '#7AA116'],
    ['cw', 'CloudWatch', 'source Region', '#E7157B']
  ];
  Anim('a-d4s01-request', {
    title:'One Converse request: permissions, quota, tier, Region, metrics',
    intro:'A support app in <b>eu-central-1</b> calls <code>Converse</code> through a <code>bedrock-runtime</code> interface endpoint. The <code>modelId</code> is an <code>eu.</code> geographic inference profile for a Claude model whose card lists a <b>5x output burndown</b>. The prompt has 3,000 new input tokens, writes 1,000 tokens to the prompt cache and reads 4,000 from it; <code>maxTokens</code> is 32,000. Press <b>Step</b>.',
    init:function(){ return {at:'app', done:{}, iam:[], reserved:0, kept:0, tier:'', region:'', billed:'', metrics:[], note:'', hl:''}; },
    steps:[
      {c:'The SDK signs the request with <b>SigV4</b> and sends it to <code>bedrock-runtime.eu-central-1</code>. Private DNS on the interface endpoint resolves that name to private IPs, so the call never needs a NAT gateway or the internet.', f:function(s){ s.at = 'app'; s.done.app = 1; s.note = 'POST /model/eu.anthropic.../converse via VPC interface endpoint'; s.hl = 'app'; }},
      {p:'The role\'s IAM policy allows the eu. inference profile and the model in eu-central-1 only. Will the call succeed?', c:'<b>Not reliably.</b> For a geographic profile Bedrock authorizes <b>three</b> things: the <b>inference profile</b>, the <b>model in the source Region</b> and the <b>model in every destination Region</b> of the profile. Allow all three (scope the destination statement with <code>bedrock:InferenceProfileArn</code>). The org\'s Region-deny SCP must also allow the profile\'s EU Regions. Here both are in place, so the call is authorized. No Model access page is involved any more.', f:function(s){ s.at = 'iam'; s.done.iam = 1; s.iam = ['inference-profile/eu.* (eu-central-1)', 'foundation-model in eu-central-1', 'foundation-model in each EU destination Region']; s.hl = 'iam'; }},
      {p:'How many tokens does Bedrock take from the profile\'s tokens-per-minute quota before the model starts?', c:'<b>36,000.</b> At the start Bedrock reserves input tokens plus cache writes plus <code>maxTokens</code>: 3,000 + 1,000 + 32,000. If that does not fit in the remaining TPM (or the request would exceed RPM or the account\'s tokens per day), the call is <b>throttled</b> now. Cache reads are not counted. With <code>maxTokens</code> 1,250 the reservation would be only 5,250.', f:function(s){ s.at = 'quota'; s.done.quota = 1; s.reserved = 36000; s.hl = 'quota'; }},
      {c:'The request has <b>no <code>service_tier</code> field</b>, so it runs on <b>Standard</b>. <code>"priority"</code> would put it ahead of Standard and Flex for a premium; <code>"flex"</code> would be cheaper and slower, and fails with a validation error on a model without Flex. Priority, Standard and Flex share the same on-demand quota.', f:function(s){ s.at = 'tier'; s.done.tier = 1; s.tier = 'Standard (default)'; s.hl = 'tier'; }},
      {c:'The <b>eu. profile</b> routes the request to an EU Region that has capacity, here <b>EU Region B</b> (it could be the source Region itself). The prompt is processed there; traffic stays on the AWS network, encrypted. A <code>global.</code> profile could have sent it to any supported commercial Region, which a residency rule would forbid.', f:function(s){ s.at = 'route'; s.done.route = 1; s.region = 'EU Region B (chosen by Bedrock)'; s.hl = 'route'; }},
      {p:'The model writes 1,000 output tokens. What is finally counted against the quota, and what is billed?', c:'<b>Quota: 9,000</b> = 3,000 input + 1,000 cache write + 1,000 output &times; 5 burndown. The other 27,000 reserved tokens go back to the quota. <b>Billed: the actual tokens</b> (3,000 input, 1,000 cache write, 4,000 cache read, 1,000 output) at the <b>eu-central-1</b> price, with no routing charge. The response carries the <code>usage</code> block with these counts.', f:function(s){ s.at = 'resp'; s.done.resp = 1; s.kept = 9000; s.billed = 'actual tokens at the source-Region price'; s.hl = 'resp'; }},
      {c:'<b>CloudWatch</b> in eu-central-1 records <code>Invocations</code>, <code>InputTokenCount</code> 3,000, <code>OutputTokenCount</code> 1,000, <code>CacheWriteInputTokenCount</code> 1,000, <code>CacheReadInputTokenCount</code> 4,000 and <code>InvocationLatency</code>, with the <b>profile ID</b> as the ModelId dimension. <b>CloudTrail</b> logs a Converse management event in the source Region with <code>inferenceRegion</code>. Neither holds the prompt text: that needs model invocation logging.', f:function(s){ s.at = 'cw'; s.done.cw = 1; s.metrics = ['Invocations 1', 'InputTokenCount 3,000', 'OutputTokenCount 1,000', 'CacheWriteInputTokenCount 1,000', 'CacheReadInputTokenCount 4,000', 'InvocationLatency, ModelId = eu. profile ID']; s.hl = 'cw'; }}
    ],
    render:function(s, el){
      var flow = STAGES.map(function(st){
        var on = s.at === st[0], d = s.done[st[0]];
        return '<div class="' + (on ? 'pop' : '') + '" style="flex:1;min-width:92px;border-radius:9px;padding:6px 6px;text-align:center;' +
          (d ? 'background:' + st[3] + ';color:#fff' : 'background:var(--soft);color:var(--muted);border:1px dashed var(--line2)') + (on ? ';outline:3px solid var(--accent)' : '') + '">' +
          '<div style="font-weight:700;font-size:.82rem">' + st[1] + '</div><div style="font-size:.7rem">' + st[2] + '</div></div>';
      }).join('<span style="color:var(--muted);align-self:center">&rarr;</span>');
      function box(k, title, body){
        return '<div class="' + (s.hl === k ? 'pop' : '') + '" style="flex:1;min-width:200px;border:1px solid var(--line2);border-radius:8px;padding:6px 9px;background:var(--card)"><div class="small" style="color:var(--muted)">' + title + '</div>' + body + '</div>';
      }
      var max = 40000;
      function bar(v, col, label){
        var w = Math.round(100 * v / max);
        return '<div style="display:flex;align-items:center;gap:6px;margin:3px 0"><div style="flex:1;height:14px;background:var(--soft2);border-radius:4px;overflow:hidden"><div style="width:' + w + '%;height:100%;background:' + col + '"></div></div><span class="small" style="min-width:150px">' + label + '</span></div>';
      }
      var quota = (s.reserved ? bar(s.reserved, 'var(--warn)', 'reserved at start: ' + s.reserved.toLocaleString('en-US')) : '<span class="small" style="color:var(--muted)">nothing reserved yet</span>') +
        (s.kept ? bar(s.kept, 'var(--ok)', 'kept at end: ' + s.kept.toLocaleString('en-US')) : '');
      var iam = s.iam.length ? s.iam.map(function(x){ return '<div class="small">&#10003; ' + esc(x) + '</div>'; }).join('') : '<span class="small" style="color:var(--muted)">not evaluated yet</span>';
      el.innerHTML = '<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:10px">' + flow + '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          box('iam', 'Authorized resources', iam) +
          box('quota', 'Profile TPM quota (scale 0-40,000)', quota) +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' +
          box('tier', 'Tier', '<b>' + (s.tier || '-') + '</b>') +
          box('route', 'Processed in', '<b>' + (s.region || '-') + '</b>') +
          box('resp', 'Billing', '<b>' + (s.billed || '-') + '</b>') +
        '</div>' +
        '<div class="' + (s.hl === 'cw' || s.hl === 'app' ? 'pop' : '') + '" style="margin-top:8px;border:1px solid var(--line2);border-radius:8px;padding:6px 10px;font-size:.82rem;background:var(--soft2)"><b>' + (s.metrics.length ? 'CloudWatch AWS/Bedrock (eu-central-1)' : 'Request') + '</b><br>' +
          (s.metrics.length ? s.metrics.map(function(x){ return esc(x); }).join(' &middot; ') : esc(s.note || 'not sent yet')) + '</div>';
    }
  });
})();
