/* ===================== DEEP DIVE D (DAY 12) ANIMATIONS, DIAGRAMS, WIDGETS ===================== */
function d12pill(t, col){ return '<span style="display:inline-block;background:' + col + ';color:#fff;font-weight:700;font-size:.74rem;padding:2px 7px;border-radius:5px;margin:1px 2px;white-space:nowrap">' + t + '</span>'; }
function d12row(a, b, on){ return '<div class="fade" style="display:flex;gap:8px;align-items:baseline;flex-wrap:wrap;padding:4px 8px;margin:3px 0;border-radius:6px;font-size:.84rem;' + (on ? 'background:rgba(255,153,0,.16);outline:1px solid #ff9900' : 'background:var(--card)') + '">' + a + '<span style="flex:1;min-width:0">' + b + '</span></div>'; }
function d12box(head, body, on){ return '<div style="border:1px solid ' + (on ? '#ff9900' : 'var(--line2)') + ';border-radius:10px;padding:8px 10px;background:var(--card);min-width:0' + (on ? ';box-shadow:0 0 0 1px #ff9900' : '') + '"><div class="small" style="font-weight:700;margin-bottom:4px">' + head + '</div>' + body + '</div>'; }
function d12grid(cols, min){ return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(' + (min || 200) + 'px,1fr));gap:10px;align-items:start">' + cols.join('') + '</div>'; }
function d12n(x){ return fmt(Math.round(x)); }
function d12usd(x){ var s = (Math.round(x * 100) / 100).toFixed(2), p = s.split('.'); return '$' + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + p[1]; }
var D12C = {read:'#159a5a', write:'#e2680a', unc:'#7d8998', blue:'#2d6be0', red:'#e5484d', slate:'#5a6b86'};

/* ---------- Why a model gateway: one picture, swap the gateway ---------- */
Arch('dg-d12gateway', {
  title:'Model gateway: apps -> gateway -> models', w:980, h:495,
  slots:{gw:{t:'Gateway', def:'acg', opts:[
    {k:'acg', t:'AgentCore Gateway (inference targets)', tip:'Managed by AWS; routing, fallback, TPM limits'},
    {k:'bgw', t:'Amazon Bedrock Gateway (gated preview)', tip:'Sign-in, model allow-lists, dollar budgets'},
    {k:'lite', t:'LiteLLM (self-hosted)', tip:'Open-source proxy in your VPC'},
    {k:'or', t:'OpenRouter (hosted)', tip:'Hosted gateway on the internet'},
    {k:'kong', t:'Kong AI Gateway (Enterprise)', tip:'Kong data plane with AI plugins'},
    {k:'cag', t:'Claude Apps Gateway', tip:'Anthropic self-hosted gateway for Claude clients'}]}},
  build:function(sel){
    var g = sel.gw, hosted = g === 'or', managed = g === 'acg' || g === 'bgw', pg = g === 'lite' || g === 'cag', ext = g !== 'bgw';
    var GW = {acg:{ic:'agentcore', t:'AgentCore\nGateway'}, bgw:{ic:'bedrock', t:'Bedrock\nGateway'}, lite:{ab:'LLM', col:'#2d6be0', t:'LiteLLM\nproxy'}, or:{ab:'OR', col:'#6b7280', t:'OpenRouter'}, kong:{ab:'KNG', col:'#003459', t:'Kong AI\nGateway'}, cag:{ab:'CAG', col:'#c96442', t:'Claude Apps\nGateway'}}[g];
    GW.id = 'gw'; GW.slot = 'gw'; GW.x = hosted ? 300 : 320; GW.y = hosted ? 48 : 228;
    var nodes = [
      {id:'users', x:40, y:70, ic:'users', t:'Developers'},
      {id:'idp', x:130, y:70, ab:'IdP', col:'#7d8998', t:'IdP (OIDC)'},
      {id:'app', x:40, y:210, ic:'app', t:'Agent apps', s:g === 'cag' ? 'services: no' : null, dim:g === 'cag'},
      {id:'client', x:40, y:350, ic:'client', t:'Claude Code'},
      GW,
      {id:'br', x:700, y:228, ic:'bedrock', t:'Bedrock'},
      {id:'oai', x:700, y:40, ab:'OAI', col:'#10a37f', t:'OpenAI API', dim:!ext || g === 'cag'},
      {id:'ant', x:860, y:40, ab:'ANT', col:'#c96442', t:'Anthropic API', dim:!ext},
      {id:'cw', x:560, y:340, ic:'cloudwatch', t:'Metrics, logs', dim:hosted},
      {id:'ce', x:700, y:340, ic:'costexplorer', t:'Cost Explorer', dim:hosted},
      {id:'ct', x:840, y:340, ic:'cloudtrail', t:'Audit', dim:hosted}
    ];
    if (pg) nodes.push({id:'pg', x:320, y:334, ic:'aurora', t:'Postgres'});
    var edges = [{a:'users', b:'idp', n:1, t:'sign in', k:'token', lp:[100, 56]}];
    if (g !== 'cag') edges.push({a:'app', b:'gw', n:2, t:'model + token', lp:[112, hosted ? 196 : 218]});
    edges.push(hosted ? {a:'client', b:'gw', n:2, pts:[[215, 250], [215, 74]]} : {a:'client', b:'gw', n:2});
    if (hosted) {
      edges.push({a:'gw', b:'oai', n:4, t:'provider', lp:[560, 66]});
      edges.push({a:'gw', b:'ant', pts:[[600, 118], [830, 118], [830, 66]]});
      edges.push({a:'gw', b:'br', t:'BYOK only', k:'token', lp:[560, 160]});
    } else {
      edges.push({a:'gw', b:'br', n:4, t:g === 'kong' ? 'SigV4' : (g === 'acg' || g === 'bgw' ? 'AWS-managed' : 'IAM role'), lp:[520, 254]});
      if (ext) { if (g !== 'cag') edges.push({a:'gw', b:'oai', t:'API key', pts:[[560, 66]], lp:[500, 112]}); edges.push({a:'gw', b:'ant', pts:[[600, 155], [830, 155], [830, 66]]}); }
      edges.push({a:'gw', b:'cw', n:5, t:'tokens, cost', k:'log', lp:[470, 318]});
      edges.push({a:'br', b:'ce', n:6, t:'cost line', k:'log', lp:[726, 310]});
      edges.push({a:'br', b:'ct', n:6, k:'log', lp:[800, 310]});
    }
    var groups = [{x:15, y:20, w:190, h:465, t:'Your users and apps', k:'corp'},
      {x:235, y:140, w:730, h:340, t:'AWS Cloud', k:'cloud'},
      {x:250, y:170, w:700, h:300, t:'Your AWS account', k:'account'},
      {x:560, y:20, w:405, h:110, t:'Other providers', k:'ext'}];
    if (hosted) groups.push({x:245, y:20, w:280, h:112, t:'Gateway vendor (internet)', k:'ext'});
    else if (managed) groups.push({x:270, y:200, w:230, h:210, t:'Managed by AWS', k:'box'});
    else groups.push({x:270, y:200, w:230, h:210, t:'VPC', k:'vpc'});
    var who = {acg:'Clients send a JWT from your IdP or IAM credentials.', bgw:'Sign-in through Okta, Microsoft Entra ID or IAM; every request is tied to a user or application.', lite:'Callers use a LiteLLM virtual key; JWT auth and admin SSO need the Enterprise license.', or:'Callers use an OpenRouter key; org SSO and SCIM exist for enterprise accounts.', kong:'Kong authenticates callers with its own plugins, as for any API.', cag:'Developers sign in with any OIDC IdP; only OIDC user tokens are accepted.'}[g];
    var chk = {acg:'The gateway checks rate limits (requests and tokens per minute) keyed on a JWT claim or IAM principal. They cap speed, not dollars.', bgw:'The gateway checks the model allow-list and the dollar budget of this user or group. Over budget, the request stops here, before any model.', lite:'LiteLLM checks the key, user or team budget (max_budget, budget_duration); over budget returns HTTP 429. Spend writes are batched, so a small overshoot is possible.', or:'OpenRouter applies provider routing and your provider.data_collection and zdr settings.', kong:'Kong plugins run: cost-aware rate limits, prompt guard and the semantic cache.', cag:'The gateway checks the developer spend cap from its admin block; at the cap it returns HTTP 429 billing_error.'}[g];
    var call = {acg:'The gateway maps the model name to a target and calls Bedrock, OpenAI or Anthropic with credentials it holds; fallback rules switch targets on errors.', bgw:'The gateway calls a model on Bedrock; AWS manages capacity.', lite:'LiteLLM calls Bedrock with its task IAM role, or a provider API with a key: those calls leave AWS.', or:'OpenRouter sends the prompt to a provider it selects. Bedrock is reachable only if you bring your own key (BYOK).', kong:'ai-proxy-advanced signs Bedrock calls with SigV4, or calls a provider with its key.', cag:'The gateway calls the first upstream in its ordered list and fails over on errors, throttles and timeouts.'}[g];
    var notes = {
      acg:['Managed by AWS. Routes by model name to Bedrock, OpenAI, Anthropic; fallback rules; TPM rate limits keyed on JWT claim or IAM principal. Not dollar budgets. Data processor for Bedrock models: AWS.'],
      bgw:['Gated preview. Okta, Entra ID or IAM sign-in; per-user and per-group model allow-lists and dollar budgets that stop requests before the model; one gateway across accounts.'],
      lite:['You run it on ECS or EKS with an IAM role to Bedrock. Budgets per key, user, team (HTTP 429). Calls to OpenAI or Anthropic APIs leave AWS: those providers become processors.'],
      or:['Hosted: prompts leave your VPC to OpenRouter, then to a provider it selects. No inference markup; 5.5% fee on card credit purchases (FAQ, Dec 2026). No Bedrock quotas or CloudTrail for this traffic.'],
      kong:['Your Kong data plane with Enterprise AI plugins: ai-proxy-advanced (SigV4 to Bedrock, semantic routing), cost-aware rate limits, semantic cache, prompt guard.'],
      cag:['Anthropic\'s self-hosted gateway for Claude clients: OIDC user tokens only, ordered upstream failover, per-developer spend caps (429). No routing or caching. Services cannot use it.']
    }[g];
    notes.push('What stays the same: apps call one endpoint with a model name, and the gateway holds the provider credentials. What changes: who runs it, who sees the prompts, and whether it can stop spend in dollars.');
    return {groups:groups, nodes:nodes, edges:edges, notes:notes,
      steps:['Developers and apps sign in to the identity provider and get a token. ' + who,
        'The request goes to the gateway with the token and a model name' + (hosted ? ', over the internet.' : '.'),
        chk,
        call,
        hosted ? 'The response returns. OpenRouter records usage in its own account; nothing reaches your CloudWatch.' : 'The response returns; the gateway records tokens and cost, and metrics and logs land in CloudWatch.',
        hosted ? 'Only BYOK calls to Bedrock land on your AWS bill and in CloudTrail; the rest is billed by OpenRouter.' : 'Bedrock spend shows up in Cost Explorer (on the profile or principal that called) and API activity in CloudTrail.']};
  }
});

/* ---------- AWS gateways and routing: fallback rules ---------- */
Anim('a-d12route', {
  title:'AgentCore Gateway fallback: one model name, three ordered targets',
  intro:'An app sends <code>model: "claude-sonnet"</code> to an AgentCore Gateway with inference targets and one fallback rule. Press <b>Step</b>.',
  init:function(){ return {rq:false, rule:0, st:['', '', ''], at:-1, resp:false, cb:'closed', end:false}; },
  steps:[
    {c:'The request arrives with <code>model: "claude-sonnet"</code>. The fallback rule with <code>matchModels: ["claude-sonnet"]</code> matches it.', f:function(s){ s.rq = true; s.rule = 1; }},
    {c:'The rule lists targets in order in <code>routeToTarget</code>: T1, then T2, then T3. The request goes to T1 first.', f:function(s){ s.rule = 2; s.at = 0; s.st[0] = 'sent'; }},
    {p:'T1 returns ThrottlingException. What happens next: retry T1 until it works, go to T2 in the list, or fail the request?', c:'<b>Go to T2.</b> Fallback goes to the next target in the ordered list. T1 answered with a throttle (HTTP 429).', f:function(s){ s.st[0] = 'throttle'; }},
    {c:'The arrow moves to T2, the <code>global.</code> profile of the same model.', f:function(s){ s.at = 1; s.st[1] = 'sent'; }},
    {c:'T2 does not send a first byte within the first-byte timeout (3 s in this example). That also counts as a failure: the arrow moves to T3.', f:function(s){ s.st[1] = 'timeout'; s.at = 2; s.st[2] = 'sent'; }},
    {c:'T3, the Anthropic API, answers. The response names a different model from the request, so traces must record which model answered (<code>gen_ai.response.model</code>).', f:function(s){ s.st[2] = 'ok'; s.resp = true; }},
    {c:'After repeated T1 failures the circuit breaker opens: the next requests skip T1 for a while instead of waiting for it to fail. The circuit breaker is on by default.', f:function(s){ s.cb = 'open'; s.st[0] = 'skip'; }},
    {c:'Routing picks a target; it does not add quota. CRIS (the <code>global.</code> profile) is what spreads load across Regions. And T2 and T3 do not share T1\'s prompt cache: every switch writes a new cache entry.', f:function(s){ s.end = true; }}
  ],
  render:function(s, el){
    var T = [['T1', 'Bedrock us. profile', 'us.anthropic.claude-sonnet-...'], ['T2', 'Bedrock global. profile', 'global.anthropic.claude-sonnet-...'], ['T3', 'Anthropic API', 'api.anthropic.com']];
    var ST = {sent:['waiting', D12C.slate], throttle:['429 throttle', D12C.red], timeout:['no first byte', D12C.red], ok:['200 OK', D12C.read], skip:['skipped: circuit open', '#7d8998']};
    var req = s.rq ? msgCard('req', 'Request', 'app -> gateway', {model:'claude-sonnet', messages:[{role:'user', content:'Summarize ticket 4411'}], max_tokens:800}, ['model'], 'fade') : '<p class="small">Waiting for a request.</p>';
    if (s.resp) req += msgCard('res', 'Response', 'gateway -> app', {model:'claude-sonnet-on-anthropic-api', stop_reason:'end_turn'}, ['model'], 'fade');
    var rule = s.rule ? '<pre style="margin:0;font-size:.78rem;white-space:pre-wrap"><code>' + (s.rule >= 1 ? '<span class="hl">matchModels: ["claude-sonnet"]</span>\n' : '') + (s.rule >= 2 ? 'routeToTarget:\n  1. T1\n  2. T2\n  3. T3' : '') + '</code></pre>' : '<p class="small">Fallback rule not used yet.</p>';
    var tg = T.map(function(t, i){ var x = ST[s.st[i]]; return d12row(d12pill(t[0], i === s.at ? '#ff9900' : D12C.slate), '<b>' + t[1] + '</b><br><code class="small" style="word-break:break-all">' + t[2] + '</code>' + (x ? '<br>' + d12pill(x[0], x[1]) : ''), i === s.at); }).join('');
    var html = d12grid([d12box('1. Request', req, s.rq && s.at < 0), d12box('2. Gateway fallback rule', rule, s.rule > 0 && s.at < 1), d12box('3. Targets in order', tg, s.at >= 0)], 220);
    html += '<div class="meter" style="margin-top:8px"><div>First-byte timeout <b>3 s (example)</b></div><div>Circuit breaker to T1 <b style="color:' + (s.cb === 'open' ? D12C.red : 'inherit') + '">' + s.cb + '</b></div><div>Answered by <b>' + (s.resp ? 'T3' : '-') + '</b></div></div>';
    if (s.end) html += '<div class="callout tip fade"><b class="h">Routing is not capacity</b>Fallback keeps the request alive; quota increases and CRIS add capacity. Test the fallback model too: its answers, context limit and data processor differ.</div>';
    el.innerHTML = html;
  }
});

/* ---------- LiteLLM, OpenRouter, Portkey and others: filterable matrix ---------- */
(function(){
  var NR = 'Not in research';
  var COLS = [['where', 'Where it runs'], ['oss', 'Open source'], ['bud', 'Dollar budgets'], ['fb', 'Fallback'], ['cache', 'Cache'], ['guard', 'Guardrails'], ['mcp', 'MCP'], ['iam', 'Bedrock via IAM']];
  var R = function(p, where, oss, bud, fb, cache, guard, mcp, iam, note, tags){ return {p:p, c:{where:where, oss:oss, bud:bud, fb:fb, cache:cache, guard:guard, mcp:mcp, iam:iam}, note:note, tags:tags}; };
  var ROWS = [
    R('AgentCore Gateway (inference targets)', 'AWS managed', 'No', 'No (TPM rate limits)', 'Yes', 'No', 'Bedrock Guardrails, AgentCore Policy', 'Yes', 'Yes', 'Routes by model name; OpenAI, Anthropic and Bedrock dialects', ['acct', 'aws', 'route', 'fb', 'guard', 'mcp', 'iam']),
    R('Amazon Bedrock Gateway', 'AWS managed', 'No', 'Yes, per user/group', 'Not stated', 'No', 'Not stated', 'No', 'Yes', 'Gated preview', ['acct', 'aws', 'bud', 'iam']),
    R('LiteLLM proxy', 'Self-hosted', 'Yes (Enterprise features)', 'Yes, key/user/team', 'Yes', NR, NR, NR, 'Yes', 'Spend writes batched (about 60 s)', ['acct', 'oss', 'bud', 'route', 'fb', 'iam']),
    R('Portkey', 'Hosted or self-hosted', 'Gateway', 'Yes, USD/token caps', 'Yes', NR, 'Yes, 20+ deterministic + LLM', NR, NR, 'Caps can expire the key', ['acct', 'oss', 'bud', 'route', 'fb', 'guard']),
    R('Bifrost', 'Self-hosted', 'Yes', 'Yes, 4 tiers', NR, NR, 'Plugins', NR, NR, 'Overhead figures are vendor benchmarks', ['acct', 'oss', 'bud', 'route', 'guard']),
    R('OpenRouter', 'Hosted', 'No', NR, 'Yes (provider routing)', 'No', 'No', 'No', 'BYOK only', '5.5% card fee on credit purchases; zdr flag', ['route', 'fb']),
    R('Vercel AI Gateway', 'Hosted', 'No', 'Yes', 'Yes', NR, NR, 'No', 'BYOK', 'Zero markup, including BYOK', ['bud', 'route', 'fb']),
    R('Cloudflare AI Gateway', 'Hosted', 'No', 'No (rate limits)', 'Yes', 'Yes (response cache)', NR, 'No', NR, 'On all plans', ['route', 'fb', 'cache']),
    R('Helicone AI Gateway', 'Hosted', 'Yes', NR, 'Yes', 'Yes', 'Yes ("LLM security")', 'No', NR, '0% markup on credits', ['oss', 'route', 'fb', 'cache', 'guard']),
    R('Kong AI Gateway', 'Self-hosted or Konnect', 'Core yes, AI plugins Enterprise', 'Cost-based rate limits', 'Yes', 'Yes (semantic)', 'Yes (sanitizer, prompt guard)', 'Yes', 'Yes (SigV4)', 'Official Claude Code on Bedrock example', ['acct', 'oss', 'route', 'fb', 'cache', 'guard', 'mcp', 'iam']),
    R('Agent Router (formerly Envoy AI Gateway)', 'Self-hosted (K8s) or Tetrate hosted', 'Yes', 'Token limits', 'Yes', 'No (core)', 'No (core)', 'Yes', 'Yes (OIDC -> IAM role)', 'Renamed in 2026; same code, same maintainers', ['acct', 'oss', 'route', 'fb', 'mcp', 'iam']),
    R('agentgateway', 'Self-hosted', 'Yes', 'Yes', NR, NR, 'Yes', 'Yes (+A2A)', NR, 'One proxy for LLM, MCP and A2A traffic', ['acct', 'oss', 'bud', 'route', 'guard', 'mcp']),
    R('Claude Apps Gateway', 'Self-hosted', 'No', 'Yes, per developer', 'Yes, ordered upstreams', 'No', 'No', 'No', 'Yes', 'OIDC user tokens only; fails open on a store outage', ['acct', 'bud', 'route', 'fb', 'iam'])
  ];
  var F = [['acct', 'Runs in my AWS account'], ['aws', 'Managed by AWS'], ['oss', 'Open source'], ['bud', 'Dollar budgets'], ['route', 'Routing by model name'], ['fb', 'Ordered fallback'], ['cache', 'Response or semantic cache'], ['guard', 'Guardrails'], ['mcp', 'MCP tools too'], ['iam', 'Bedrock with IAM']];
  var root = document.getElementById('w-d12gwmatrix'); if (!root) return;
  root.classList.add('wid');
  var on = {}, q = '', open = {}, mode = '';
  root.innerHTML = '<div class="wh">&#9638; Model gateways side by side (as of Dec 2026)</div><div class="wb"><div class="mxf d12f">' + F.map(function(f){ return '<button data-f="' + f[0] + '">' + esc(f[1]) + '</button>'; }).join('') + '</div>' +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:6px 0 10px"><input data-q="1" type="search" placeholder="Search products and cells" aria-label="Search the gateway matrix" style="flex:1;min-width:160px;font:inherit;font-size:.86rem;padding:5px 8px;border-radius:7px;border:1px solid var(--line2);background:var(--card);color:var(--ink)"><button class="btn sm" data-reset="1">Reset</button><span class="small d12cnt"></span></div><div class="d12out"></div></div>' +
    '<div class="wf">Chips combine with AND. Click a product for a one-line note. A grey dash means not verified for this page, not "No". Sources: vendor docs and AWS docs read 2026-12-22 or Sep-Dec 2026 seed notes. Re-check before quoting.</div>';
  var out = $('.d12out', root), cnt = $('.d12cnt', root);
  function cell(v){
    if (v === NR) return {cls:'cn', h:'<i title="not verified for this page" style="font-style:normal">-</i>'};
    if (v === 'Not stated') return {cls:'cn', h:'<i title="not stated in the source" style="font-style:normal">not stated</i>'};
    return {cls:/^Yes/.test(v) ? 'cg' : (/^No/.test(v) ? 'cn' : ''), h:esc(v)};
  }
  function match(r){
    var ok = Object.keys(on).every(function(k){ return !on[k] || r.tags.indexOf(k) >= 0; });
    if (!ok) return false;
    if (!q) return true;
    var txt = (r.p + ' ' + r.note + ' ' + COLS.map(function(c){ return r.c[c[0]]; }).join(' ')).toLowerCase();
    return txt.indexOf(q) >= 0;
  }
  function draw(){
    mode = root.clientWidth && root.clientWidth < 760 ? 'cards' : 'table';
    $$('[data-f]', root).forEach(function(b){ b.classList.toggle('on', !!on[b.getAttribute('data-f')]); });
    var rows = ROWS.map(function(r, i){ return [r, i]; }).filter(function(x){ return match(x[0]); });
    cnt.textContent = rows.length + ' of ' + ROWS.length + ' products';
    var html;
    if (!rows.length) html = '<p class="small">No product matches all selected chips. Remove a chip or press Reset.</p>';
    else if (mode === 'table') {
      html = '<div class="tw"><table class="mx"><tr><th>Product</th>' + COLS.map(function(c){ return '<th>' + esc(c[1]) + '</th>'; }).join('') + '</tr>' +
        rows.map(function(x){ var r = x[0], i = x[1];
          return '<tr class="d12r" data-i="' + i + '" style="cursor:pointer" title="Click for a note"><td style="min-width:8.5em"><b>' + esc(r.p) + '</b></td>' + COLS.map(function(c){ var raw = r.c[c[0]], v = cell(raw); return '<td class="' + v.cls + '"' + (raw.length <= 12 ? ' style="white-space:nowrap"' : '') + '>' + v.h + '</td>'; }).join('') + '</tr>' +
            (open[i] ? '<tr class="d12note"><td colspan="' + (COLS.length + 1) + '" class="small">' + esc(r.note) + '</td></tr>' : ''); }).join('') + '</table></div>';
    } else {
      html = rows.map(function(x){ var r = x[0], i = x[1];
        return '<div class="d12r" data-i="' + i + '" style="cursor:pointer;border:1px solid var(--line2);border-radius:10px;padding:8px 10px;margin:6px 0;background:var(--card)"><div style="font-weight:700">' + esc(r.p) + '</div>' +
          '<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr);gap:2px 10px;font-size:.82rem;margin-top:4px">' + COLS.map(function(c){ var v = cell(r.c[c[0]]); return '<span style="color:var(--muted)">' + esc(c[1]) + '</span><span' + (v.cls === 'cg' ? ' style="color:#159a5a;font-weight:700"' : '') + '>' + v.h + '</span>'; }).join('') + '</div>' +
          (open[i] ? '<div class="small d12note" style="margin-top:4px">' + esc(r.note) + '</div>' : '') + '</div>'; }).join('');
    }
    out.innerHTML = html;
  }
  root.addEventListener('click', function(e){
    var b = e.target.closest('[data-f]'); if (b) { var k = b.getAttribute('data-f'); on[k] = !on[k]; draw(); return; }
    if (e.target.closest('[data-reset]')) { on = {}; q = ''; open = {}; $('[data-q]', root).value = ''; draw(); return; }
    var r = e.target.closest('.d12r'); if (r) { var i = r.getAttribute('data-i'); open[i] = !open[i]; draw(); }
  });
  $('[data-q]', root).addEventListener('input', function(e){ q = e.target.value.trim().toLowerCase(); draw(); });
  if (window.ResizeObserver) new ResizeObserver(function(){ var m = root.clientWidth && root.clientWidth < 760 ? 'cards' : 'table'; if (m !== mode) draw(); }).observe(root);
  draw();
})();

/* ---------- Enterprise gateways: Claude Apps Gateway ordered upstreams and a spend cap ---------- */
Anim('a-d12failover', {
  title:'Claude Apps Gateway: ordered upstreams, a spend cap, and a store outage',
  intro:'A developer uses Claude Code through Claude Apps Gateway. The <code>upstreams</code> list has four entries in order, and the <code>admin:</code> block sets a monthly spend cap per developer. Press <b>Step</b>.',
  init:function(){ return {tok:false, u:['', '', '', ''], at:-1, spend:30, blocked:false, pg:true, warn:false, end:false}; },
  steps:[
    {c:'The developer signs in with OIDC and gets a token. OIDC user tokens only: no service traffic.', f:function(s){ s.tok = true; }},
    {c:'The request goes to U1, which returns 429. The gateway fails over to U2. Failover triggers: 5xx, 429, 401, 403, 404 and timeouts.', f:function(s){ s.u[0] = '429'; s.at = 1; s.u[1] = 'sent'; }},
    {c:'U2, Bedrock in another Region and account, answers. The developer\'s spend bar grows.', f:function(s){ s.u[1] = 'ok'; s.spend = 96; }},
    {p:'The developer\'s spend reaches the cap in the admin block. What does the next request get: routed to a cheaper model, HTTP 429 billing_error, or queued until tomorrow?', c:'<b>HTTP 429 billing_error.</b> The cap is reached; the gateway does not pick a cheaper model.', f:function(s){ s.spend = 100; }},
    {c:'The next request returns <code>429 billing_error</code> before any upstream is called.', f:function(s){ s.blocked = true; s.at = -1; }},
    {c:'The Postgres store goes down. Default: fails open, requests continue uncapped. Requests flow again, with a warning.', f:function(s){ s.pg = false; s.blocked = false; s.warn = true; s.at = 0; s.u = ['ok', '', '', '']; }},
    {c:'No model routing and no caching: it fails over along the list you wrote. Monitor the store, and remove direct Bedrock access from developer roles so the cap is the only path.', f:function(s){ s.end = true; }}
  ],
  render:function(s, el){
    var U = [['U1', 'Bedrock us-east-1 (account A)'], ['U2', 'Bedrock us-west-2 (account B)'], ['U3', 'Claude Platform on AWS'], ['U4', 'Anthropic API']];
    var ST = {'429':['429', D12C.red], sent:['waiting', D12C.slate], ok:['200 OK', D12C.read]};
    var dev = '<div>Claude Code</div>' + (s.tok ? '<div class="fade" style="margin-top:6px">' + d12pill('OIDC user token', D12C.blue) + '</div>' : '<p class="small">Not signed in.</p>') +
      (s.blocked ? '<div class="fade" style="margin-top:6px">' + d12pill('429 billing_error', D12C.red) + '</div>' : '');
    var col = s.spend >= 100 ? D12C.red : (s.spend > 80 ? D12C.write : D12C.read);
    var gw = '<div class="small">Spend this month: <b>' + s.spend + '%</b> of the cap' + (s.warn ? ' (not enforced)' : '') + '</div><div class="sbar" aria-hidden="true"><i style="width:' + s.spend + '%;background:' + (s.warn ? '#7d8998' : col) + '"></i></div>' +
      '<div style="margin-top:6px">' + d12pill('Postgres ' + (s.pg ? 'up' : 'down'), s.pg ? D12C.read : '#7d8998') + (s.warn ? d12pill('fail open: caps off', D12C.write) : '') + '</div>';
    var up = U.map(function(u, i){ var x = ST[s.u[i]]; return d12row(d12pill(u[0], i === s.at ? '#ff9900' : D12C.slate), u[1] + (x ? ' ' + d12pill(x[0], x[1]) : ''), i === s.at); }).join('');
    var html = d12grid([d12box('Developer', dev, s.tok && s.at < 0), d12box('Claude Apps Gateway', gw, s.blocked || s.warn), d12box('upstreams (in order)', up, s.at >= 0)], 210);
    if (s.end) html += '<div class="callout mis fade"><b class="h">Not a router</b>Claude Apps Gateway does not choose models by difficulty and has no cache. For routing or caching, use another gateway or your own rules.</div>';
    el.innerHTML = html;
  }
});

/* ---------- Prompt caching in depth: layout, hits and misses ---------- */
(function(){
  var SZ = {tools:2000, sys:1500, doc:6000};
  function seg(t, n, k, flag){ return {t:t, n:n, k:k, flag:flag}; }
  Anim('a-d12cache', {
    title:'One agent session: cache writes, reads and misses',
    intro:'A prompt laid out stable to unstable: tools, system, a reference document, history, then the new turn. Token sizes are illustrative. Green = read from cache (0.1x), orange = written to cache (1.25x for 5 min, 2x for 1 h), grey = uncached input. Flags are checkpoints. Press <b>Step</b>.',
    init:function(){ return {segs:[], rd:0, wr:0, inp:0, cps:0, ttl:'-', blocks:null, fan:null, note:''}; },
    steps:[
      {c:'Turn 1: the whole prefix is written at two checkpoints, after the system prompt (1 h TTL) and after the document (5 min). The 1 h entry comes first: TTLs must not increase along the prompt.', f:function(s){ s.segs = [seg('tools', SZ.tools, 'write'), seg('system', SZ.sys, 'write', '1 h'), seg('doc', SZ.doc, 'write', '5 min'), seg('new turn', 200, 'unc')]; s.rd = 0; s.wr = 9500; s.inp = 200; s.cps = 2; s.ttl = '5:00'; }},
      {c:'Turn 2, within 5 minutes: tools, system and document are read from cache. Turn 1 joins the history and is written; a third checkpoint moves to the last stable block, the end of the history.', f:function(s){ s.segs = [seg('tools', SZ.tools, 'read'), seg('system', SZ.sys, 'read', '1 h'), seg('doc', SZ.doc, 'read', '5 min'), seg('turn 1', 800, 'write', '5 min'), seg('new turn', 200, 'unc')]; s.rd = 9500; s.wr = 800; s.inp = 200; s.cps = 3; }},
      {c:'Each hit resets the TTL clock. As long as the next call comes within 5 minutes, the 5-minute entries stay alive.', f:function(s){ s.ttl = '5:00 (reset on hit)'; }},
      {p:'The developer adds the current time to the top of the system prompt. What happens on the next call: only the time is uncached, everything from the system prompt onward misses, or nothing changes?', c:'<b>Everything from the system prompt onward misses.</b> Any changed byte at or before a checkpoint changes that segment and all after it. Tools miss too here, because they have no checkpoint of their own.', f:function(s){ s.segs = [seg('tools', SZ.tools, 'write'), seg('system + time', SZ.sys, 'write', '1 h'), seg('doc', SZ.doc, 'write', '5 min'), seg('turns 1-2', 1600, 'write', '5 min'), seg('new turn', 200, 'unc')]; s.rd = 0; s.wr = 11100; s.inp = 200; s.ttl = '5:00'; }},
      {c:'The miss: every segment is written again and the hit rate falls to zero. Put dynamic data after the last checkpoint.', f:function(s){ s.note = 'miss'; }},
      {c:'Fix applied: the time moves into the new turn. The stable prefix hits its earlier entries again; the history is written once more, then reads resume.', f:function(s){ s.note = ''; s.segs = [seg('tools', SZ.tools, 'read'), seg('system', SZ.sys, 'read', '1 h'), seg('doc', SZ.doc, 'read', '5 min'), seg('turns 1-3', 2400, 'write', '5 min'), seg('new turn + time', 200, 'unc')]; s.rd = 9500; s.wr = 2400; s.inp = 200; }},
      {c:'A turn with many tool calls adds 25 blocks. The checkpoint sits on the new last block; the lookback checks about 20 positions and does not reach the previous write, so the history misses. The system and document checkpoints still hit.', f:function(s){ s.segs = [seg('tools', SZ.tools, 'read'), seg('system', SZ.sys, 'read', '1 h'), seg('doc', SZ.doc, 'read', '5 min'), seg('history + 25 blocks', 5400, 'write', '5 min'), seg('new turn', 200, 'unc')]; s.rd = 9500; s.wr = 5400; s.inp = 200; s.blocks = {miss:true}; }},
      {p:'How do you get the history hit back: raise the TTL to 1 h, add a second checkpoint nearer the previous write, or remove the tools?', c:'<b>Add a second checkpoint nearer the previous write</b>, for example at the end of the previous turn. It starts a second lookback window.', f:function(s){ s.blocks = {miss:true, ask:true}; }},
      {c:'With the fourth checkpoint (the maximum on Claude) the earlier history is read again; only the new tool-heavy blocks are written.', f:function(s){ s.segs = [seg('tools', SZ.tools, 'read'), seg('system', SZ.sys, 'read', '1 h'), seg('doc', SZ.doc, 'read', '5 min'), seg('turns 1-3', 2400, 'read', '5 min'), seg('25 blocks', 3000, 'write', '5 min'), seg('new turn', 200, 'unc')]; s.rd = 11900; s.wr = 3000; s.inp = 200; s.cps = 4; s.blocks = {miss:false}; }},
      {c:'Fan-out: three sub-agent calls with the same prefix sent at once all write, because an entry is readable only after the first response starts. Send one first, then the rest: one write and two reads.', f:function(s){ s.blocks = null; s.fan = true; }}
    ],
    render:function(s, el){
      var tot = 0; s.segs.forEach(function(g){ tot += g.n; });
      var col = {read:D12C.read, write:D12C.write, unc:D12C.unc};
      var bar = s.segs.length ? '<div style="display:flex;gap:2px;margin:18px 0 4px;min-width:0">' + s.segs.map(function(g){ var w = Math.max(6, g.n / tot * 100);
        return '<div class="fade" title="' + esc(g.t) + ': ' + d12n(g.n) + ' tokens" style="position:relative;flex:' + w.toFixed(2) + ' 1 0;min-width:0;height:42px;box-sizing:border-box;line-height:1.35;border-radius:4px;background:' + col[g.k] + ';color:#fff;font-size:.72rem;font-weight:700;padding:4px 5px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">' + esc(g.t) + '<br><span style="font-weight:400">' + d12n(g.n) + '</span></div>'; }).join('') + '</div>' : '<p class="small">No calls yet.</p>';
      var flags = s.segs.length ? '<div class="small" style="margin:2px 0 6px">Checkpoints: ' + s.segs.filter(function(g){ return g.flag; }).map(function(g){ return '&#9873; after <b>' + esc(g.t) + '</b> (' + g.flag + ')'; }).join(', ') + ' &middot; used <b>' + s.cps + ' / 4</b></div>' : '';
      var all = s.rd + s.wr + s.inp, hit = all ? Math.round(s.rd / all * 100) : 0;
      var meter = '<div class="meter"><div>cacheRead <b>' + d12n(s.rd) + '</b></div><div>cacheWrite <b>' + d12n(s.wr) + '</b></div><div>input <b>' + d12n(s.inp) + '</b></div><div>hit rate <b style="color:' + (hit >= 70 ? D12C.read : (hit < 30 ? D12C.red : 'inherit')) + '">' + hit + '%</b></div><div>TTL clock <b>' + s.ttl + '</b></div></div>' +
        '<div class="sbar" aria-hidden="true"><i style="width:' + hit + '%;background:' + D12C.read + '"></i></div><div class="small">hit rate = read / (read + write + input)</div>';
      var html = bar + flags + meter;
      if (s.note === 'miss') html += '<div class="callout mis fade"><b class="h">One timestamp, whole prefix</b>Dates, user names and request ids belong in the new turn, after the last checkpoint.</div>';
      if (s.blocks) {
        var sq = '', i, prev = 9, cp = prev + 25;
        var hitNow = s.blocks.miss === false;
        for (i = 0; i <= cp; i++) { var inWin = i > cp - 20 && i <= cp;
          sq += '<span title="block ' + (i + 1) + '" style="display:inline-block;width:9px;height:14px;margin:1px;border-radius:2px;background:' + (i === prev ? (hitNow ? D12C.read : D12C.write) : (i === cp ? D12C.blue : 'var(--chipbg)')) + ';outline:' + (inWin ? '1px solid #ff9900' : 'none') + '"></span>'; }
        html += '<div class="fade" style="margin-top:8px"><div class="small"><b>Blocks in the conversation</b>: ' + (hitNow ? 'green = the second checkpoint on the previous write (read)' : 'orange = the previous write') + ', blue = the new checkpoint, outlined = the about-20-position lookback from the new checkpoint.</div><div style="line-height:0;margin-top:4px">' + sq + '</div><div class="small">' + (hitNow ? 'The second checkpoint sits where the earlier entry is, so that prefix is read; only the 25 new blocks are written.' : (s.blocks.ask ? 'Lookback window ends before the orange block: no hit.' : 'The previous write is 25 blocks back, outside the window.')) + '</div></div>';
      }
      if (s.fan) {
        var line = function(lbl, ks){ return '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:3px 0"><span class="small" style="min-width:120px">' + lbl + '</span>' + ks.map(function(k, j){ return d12pill('sub-agent ' + (j + 1) + ': ' + (k === 'w' ? 'write 9,500' : 'read 9,500'), k === 'w' ? D12C.write : D12C.read); }).join('') + '</div>'; };
        html += '<div class="fade" style="margin-top:8px">' + line('Sent at once', ['w', 'w', 'w']) + line('One first, then two', ['w', 'r', 'r']) + '<div class="small">Writes count toward the tokens-per-minute quota and cost more; reads do not count toward it.</div></div>';
      }
      el.innerHTML = html;
    }
  });
})();

/* ---------- Prompt and token optimization: lever by lever ---------- */
(function(){
  var OUTX = 5, READX = 0.1, WRITEX = 1.25;
  function cost(s){ var inp = 0, full = 0; s.segs.forEach(function(g){ if (g.c) inp += g.n * READX; else { inp += g.n; full += g.n; } }); return {units:inp + s.out * OUTX, full:full}; }
  var BASE = 29800 + 1200 * OUTX;
  Anim('a-d12trim', {
    title:'Where the tokens go in one agent step, lever by lever',
    intro:'One model call inside an agent loop. Sizes are illustrative: 30 tools, a 2,500-token system prompt, growing history and raw tool results. Relative cost assumes output costs 5x input per token and cache reads 0.1x. Press <b>Step</b>.',
    init:function(){ return {segs:[{k:'tools', t:'tool definitions (30)', n:6000}, {k:'sys', t:'system prompt', n:2500}, {k:'hist', t:'history', n:9000}, {k:'res', t:'tool results', n:12000}, {k:'new', t:'new turn', n:300}], out:1200, flash:false, cap:''}; },
    steps:[
      {c:'Baseline: every call re-sends tools, system prompt, history and tool results. Relative cost 100%.', f:function(s){ s.cap = 'base'; }},
      {c:'Filter the tools to the 8 this agent needs: tool definitions 6,000 &#8594; 1,600. Fix the list per agent, not per turn, or the cache misses.', f:function(s){ s.segs[0].n = 1600; s.segs[0].t = 'tool definitions (8)'; }},
      {c:'Summarize or offload tool results (Strands Stash style: a short preview plus a file path): 12,000 &#8594; 1,500.', f:function(s){ s.segs[3].n = 1500; }},
      {c:'Cache the stable prefix: tools, system prompt and history become cache reads at 0.1x.', f:function(s){ s.segs[0].c = s.segs[1].c = s.segs[2].c = true; }},
      {c:'Cap output and set effort per role: output 1,200 &#8594; 500. A real max_tokens also lowers the quota reservation.', f:function(s){ s.out = 500; }},
      {c:'Compaction near the limit: history 9,000 &#8594; 2,000. Compaction rewrites history, so that one call pays a cache write (orange) instead of a read.', f:function(s){ s.segs[2].n = 2000; s.flash = true; }},
      {c:'Then price: a smaller model, batch at 50% for offline jobs, Flex where offered (not Claude 5.x on Bedrock).', f:function(s){ s.flash = false; s.cap = 'end'; }}
    ],
    render:function(s, el){
      var COL = {tools:'#2d6be0', sys:'#5a6b86', hist:'#8c6d1f', res:'#c7366f', new:'#7d8998'}, tot = 0;
      s.segs.forEach(function(g){ tot += g.n; });
      var scale = 29800;
      var bar = '<div class="small" style="font-weight:700">Input tokens per model call: ' + d12n(tot) + '</div><div style="display:flex;gap:2px;margin:4px 0 2px;width:' + Math.max(18, tot / scale * 100).toFixed(1) + '%;min-width:0;transition:width .4s">' + s.segs.map(function(g){
        var bg = g.c ? (s.flash && g.k === 'hist' ? D12C.write : D12C.read) : COL[g.k];
        return '<div class="fade" title="' + esc(g.t) + ': ' + d12n(g.n) + '" style="flex:' + Math.max(g.n, 400) + ' 1 0;min-width:0;height:30px;border-radius:4px;background:' + bg + ';color:#fff;font-size:.7rem;font-weight:700;padding:3px 4px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">' + d12n(g.n) + '</div>'; }).join('') + '</div>';
      var leg = '<div class="small" style="display:flex;flex-wrap:wrap;gap:2px 12px;margin-bottom:8px">' + s.segs.map(function(g){ return '<span><i style="display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:4px;background:' + (g.c ? D12C.read : COL[g.k]) + '"></i>' + esc(g.t) + (g.c ? ' (cache read)' : '') + '</span>'; }).join('') + '</div>';
      var ob = '<div class="small" style="font-weight:700">Output tokens (including reasoning): ' + d12n(s.out) + '</div><div style="height:16px;border-radius:4px;background:#e2680a;width:' + (s.out / 1200 * 40).toFixed(1) + '%;margin:3px 0 8px;transition:width .4s"></div>';
      var c = cost(s), rel = c.units / BASE * 100, extra = s.flash ? 2000 * (WRITEX - READX) : 0;
      var meter = '<div class="meter"><div>Tokens billed at full input price <b>' + d12n(c.full) + '</b></div><div>Relative cost <b>' + Math.round(rel) + '%</b></div>' + (s.flash ? '<div>This call only: compaction write <b>+' + Math.round(extra / BASE * 100) + '%</b></div>' : '') + '</div>';
      var html = bar + leg + ob + meter;
      if (s.cap === 'end') html += '<div class="callout biz fade"><b class="h">Report cost per resolved task</b>Relative cost per call fell from 100% to ' + Math.round(rel) + '% here. Re-run your evaluations: a change that adds turns or lowers the resolution rate can raise the real cost.</div>';
      el.innerHTML = html;
    }
  });
})();

/* ---------- Cost control and attribution: monthly model cost calculator ---------- */
(function(){
  var root = document.getElementById('w-d12cost'); if (!root) return;
  root.classList.add('wid');
  var V = {tasks:200000, calls:6, inTok:12000, outTok:600, li:3.00, lo:15.00, si:0.80, so:4.00, small:0, cache:1, rd:70, wr:10, wm:'1.25', batch:0, flex:0, flexp:'', cris:0};
  var inp = function(k, t, step){ return '<label style="display:block;font-size:.82rem;margin:4px 0;min-width:0">' + t + '<input type="number" data-k="' + k + '" value="' + V[k] + '" min="0" step="' + (step || 1) + '" style="display:block;box-sizing:border-box;width:100%;font:inherit;font-size:.86rem;padding:4px 6px;margin-top:2px;border-radius:7px;border:1px solid var(--line2);background:var(--card);color:var(--ink)"></label>'; };
  var rng = function(k, t, min, max, step){ return '<div class="rowk"><span>' + t + '</span><output data-o="' + k + '"></output></div><input type="range" data-k="' + k + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + V[k] + '">'; };
  var cbx = function(k, t){ return '<label style="display:flex;gap:6px;align-items:center;font-size:.85rem;margin:8px 0 2px"><input type="checkbox" data-k="' + k + '"' + (V[k] ? ' checked' : '') + '>' + t + '</label>'; };
  var two = function(a, b){ return '<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 10px">' + a + b + '</div>'; };
  root.innerHTML = '<div class="wh">&#9881; Monthly model cost: model mix, caching, batch, tiers</div><div class="wb"><div class="two"><div class="cin">' +
    '<div class="small" style="font-weight:700">Volume</div>' + two(inp('tasks', 'Tasks per month', 1000), inp('calls', 'Model calls per task')) + two(inp('inTok', 'Input tokens per call', 100), inp('outTok', 'Output tokens per call', 50)) +
    '<div class="small" style="font-weight:700;margin-top:6px">Prices per 1M tokens (illustrative, enter your contracted or list prices)</div>' + two(inp('li', 'Large model input $', 0.01), inp('lo', 'Large model output $', 0.01)) + two(inp('si', 'Small model input $', 0.01), inp('so', 'Small model output $', 0.01)) +
    rng('small', 'Share of calls on the small model', 0, 100, 5) +
    cbx('cache', 'Prompt caching on') + rng('rd', 'Share of input tokens read from cache', 0, 95, 5) + rng('wr', 'Share of input tokens written to cache', 0, 50, 5) +
    '<div class="rowk"><span>Cache write multiplier</span><span></span></div><select data-k="wm" style="width:100%;font:inherit;font-size:.86rem;padding:4px 6px;border-radius:7px;border:1px solid var(--line2);background:var(--card);color:var(--ink)"><option value="1.25" selected>1.25x (5 min TTL)</option><option value="2">2x (1 h TTL)</option></select><div class="small">Read multiplier fixed at 0.1x: Claude on Bedrock; other models differ.</div>' +
    rng('batch', 'Share of calls that are offline (batch, 50% off, no caching)', 0, 100, 5) +
    cbx('flex', 'Flex tier on the remaining on-demand calls') + '<div class="rowk"><span>Flex discount %</span><span></span></div><input type="number" data-k="flexp" value="" min="0" max="90" placeholder="no published percentage" style="width:100%;font:inherit;font-size:.86rem;padding:4px 6px;border-radius:7px;border:1px solid var(--line2);background:var(--card);color:var(--ink)"><div class="small">Applied only if you type a number. Claude 5.x on Bedrock is Standard only.</div>' +
    cbx('cris', 'CRIS global profile (about 10% lower on on-demand calls; check data residency)') +
    '</div><div class="cout"></div></div></div><div class="wf">Teaching calculator. Prices are whatever you enter; no price on this widget is a quote. Cache shares apply to on-demand calls only. Gateway, Runtime and other platform charges are not included.</div>';
  var cout = $('.cout', root);
  function num(k){ var x = parseFloat(V[k]); return isFinite(x) && x > 0 ? x : 0; }
  function calc(){
    var C = num('tasks') * num('calls'), it = num('inTok'), ot = num('outTok'), sh = num('small') / 100, b = num('batch') / 100;
    var pin = (1 - sh) * num('li') + sh * num('si'), pout = (1 - sh) * num('lo') + sh * num('so');
    var r = V.cache ? num('rd') / 100 : 0, w = V.cache ? num('wr') / 100 : 0; if (r + w > 1) w = 1 - r;
    var u = 1 - r - w, wm = parseFloat(V.wm) || 1.25, d = 1;
    if (V.cris) d *= 0.9;
    var fp = parseFloat(V.flexp); if (V.flex && isFinite(fp) && fp > 0) d *= (1 - Math.min(fp, 90) / 100);
    var od = C * (1 - b), bt = C * b;
    var x = {unc:(od * it * u * pin * d + bt * it * pin * 0.5) / 1e6, cw:od * it * w * pin * wm * d / 1e6, cr:od * it * r * pin * 0.1 * d / 1e6, out:(od * ot * pout * d + bt * ot * pout * 0.5) / 1e6};
    var tot = x.unc + x.cw + x.cr + x.out, base = C * (it * num('li') + ot * num('lo')) / 1e6;
    return {x:x, tot:tot, base:base, per:num('tasks') ? tot / num('tasks') : 0, C:C, d:d, flexOn:V.flex && isFinite(fp) && fp > 0};
  }
  function upd(){
    $$('output[data-o]', root).forEach(function(o){ o.textContent = V[o.getAttribute('data-o')] + '%'; });
    var R = calc(), SEG = [['unc', 'Input, uncached', D12C.blue], ['cw', 'Cache writes', D12C.write], ['cr', 'Cache reads', D12C.read], ['out', 'Output', '#c7366f']];
    var dl = R.base ? (R.tot - R.base) / R.base * 100 : 0;
    var bar = '<div class="sbar" role="img" aria-label="Monthly cost split">' + SEG.map(function(g){ return '<i title="' + g[1] + ': ' + d12usd(R.x[g[0]]) + '" style="width:' + (R.tot ? R.x[g[0]] / R.tot * 100 : 0).toFixed(2) + '%;background:' + g[2] + '"></i>'; }).join('') + '</div>';
    var leg = '<div class="small" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:2px 10px">' + SEG.map(function(g){ return '<span><i style="display:inline-block;width:10px;height:10px;border-radius:2px;background:' + g[2] + ';margin-right:5px"></i>' + g[1] + ': <b>' + d12usd(R.x[g[0]]) + '</b></span>'; }).join('') + '</div>';
    cout.innerHTML = '<div class="kpis"><div><b class="d12tot">' + d12usd(R.tot) + '</b><span>per month</span></div><div><b>' + d12usd(R.per) + '</b><span>per task</span></div><div><b>' + (dl <= 0 ? '' : '+') + Math.round(dl) + '%</b><span>vs baseline ' + d12usd(R.base) + ' (all large model, no cache, no batch)</span></div><div><b>' + fmt(R.C) + '</b><span>model calls per month</span></div></div>' + bar + leg +
      (V.batch > 0 && V.cache ? '<p class="small">Batch calls ignore the cache sliders: prompt caching does not apply to batch.</p>' : '') +
      (V.flex && !R.flexOn ? '<p class="small">Flex is ticked but no discount is entered, so nothing is applied.</p>' : '') +
      '<details class="small" style="margin-top:8px"><summary>How this is computed</summary>calls = tasks x calls per task. Price per token = mix of large and small by the small-model share. On-demand input = tokens x (uncached share + write share x write multiplier + read share x 0.1) x price. Batch calls = 50% of the uncached price, no caching. CRIS global (x0.9) and a Flex discount you enter apply to on-demand calls only. Output = tokens x output price. Rounded to cents.</details>';
  }
  root.addEventListener('input', function(e){ var el = e.target.closest('[data-k]'); if (!el) return; var k = el.getAttribute('data-k'); V[k] = el.type === 'checkbox' ? (el.checked ? 1 : 0) : el.value; upd(); });
  root.addEventListener('change', function(e){ var el = e.target.closest('[data-k]'); if (!el) return; var k = el.getAttribute('data-k'); V[k] = el.type === 'checkbox' ? (el.checked ? 1 : 0) : el.value; upd(); });
  upd();
})();

/* ---------- OpenTelemetry and CloudWatch: a gen_ai span reaching CloudWatch ---------- */
Anim('a-d12trace', {
  title:'One agent turn as OpenTelemetry spans with gen_ai attributes, on its way to CloudWatch',
  intro:'A Strands agent instrumented with ADOT answers a support question with one model call and one tool call. Attribute names follow the GenAI semantic conventions (Development status). Press <b>Step</b>.',
  init:function(){ return {sp:0, req:false, res:false, tool:false, exp:false, mt:false}; },
  steps:[
    {c:'The agent span starts and carries <code>gen_ai.conversation.id</code> and <code>gen_ai.agent.name</code>; both propagate to nested spans.', f:function(s){ s.sp = 1; }},
    {c:'The model call span opens with request attributes: provider, requested model and <code>max_tokens</code>.', f:function(s){ s.sp = 2; s.req = true; }},
    {c:'The response adds <code>gen_ai.response.model</code> (it can differ after routing or fallback), token usage including cache reads and writes, and the finish reason.', f:function(s){ s.res = true; }},
    {c:'The tool span records <code>gen_ai.tool.name</code> and <code>gen_ai.tool.call.id</code>.', f:function(s){ s.sp = 3; s.tool = true; }},
    {p:'No spans appear in CloudWatch. What is the most likely missing step: turn on model invocation logging, enable Transaction Search once per account and Region, or add the ModelId dimension?', c:'<b>Enable Transaction Search</b> once per account and Region. Spans are stored as structured logs and shown on the GenAI observability pages after that.', f:function(s){ s.ts = true; }},
    {c:'ADOT exports the spans over OTLP. Transaction Search stores them as logs, and GenAI observability shows the trace with the model call and the tool call.', f:function(s){ s.exp = true; }},
    {c:'In parallel Bedrock publishes <code>AWS/Bedrock</code> metrics with no setup. Metrics need no setup; invocation logs are off by default and cover bedrock-runtime only.', f:function(s){ s.mt = true; }}
  ],
  render:function(s, el){
    var sp = function(lvl, name, on, col){ return '<div class="fade" style="padding-left:' + (lvl * 14) + 'px;margin:3px 0"><span style="display:inline-block;border-left:4px solid ' + col + ';padding:2px 6px;background:var(--card);border-radius:4px;font-size:.8rem' + (on ? ';outline:1px solid #ff9900' : '') + '"><code>' + esc(name) + '</code></span></div>'; };
    var tree = s.sp ? sp(0, 'invoke_agent support-agent', s.sp === 1, D12C.blue) + (s.sp >= 2 ? sp(1, 'chat claude-sonnet', s.sp === 2, D12C.write) : '') + (s.sp >= 3 ? sp(1, 'execute_tool get_order', s.sp === 3, D12C.read) : '') + '<div class="small" style="margin-top:4px">Operation and span names are display labels; check the conventions repository for the current spec.</div>' : '<p class="small">No spans yet.</p>';
    if (s.tool) tree += '<div class="small fade" style="margin-top:4px"><code>gen_ai.tool.name = get_order</code><br><code>gen_ai.tool.call.id = tooluse_1</code></div>';
    var A = [];
    if (s.sp >= 1) A.push(['gen_ai.conversation.id', 'sess-42'], ['gen_ai.agent.name', 'support-agent']);
    if (s.req) A.push(['gen_ai.operation.name', 'chat'], ['gen_ai.provider.name', 'aws.bedrock'], ['gen_ai.request.model', 'claude-sonnet'], ['gen_ai.request.max_tokens', '800']);
    if (s.res) A.push(['gen_ai.response.model', 'claude-sonnet'], ['gen_ai.usage.input_tokens', '212'], ['gen_ai.usage.output_tokens', '380'], ['gen_ai.usage.cache_read.input_tokens', '6144'], ['gen_ai.usage.cache_creation.input_tokens', '0'], ['gen_ai.response.finish_reasons', '["stop"]']);
    var card = A.length ? A.map(function(a){ return '<div style="font-size:.76rem;font-family:var(--mono);word-break:break-all;padding:1px 0"><span style="color:var(--muted)">' + esc(a[0]) + '</span> = <b>' + esc(a[1]) + '</b></div>'; }).join('') : '<p class="small">No attributes yet.</p>';
    if (s.req) card += '<div style="font-size:.76rem;font-family:var(--mono);opacity:.5;margin-top:4px;word-break:break-all">gen_ai.input.messages: off by default (opt in)</div><div style="margin-top:6px;font-size:.76rem;font-family:var(--mono);color:var(--muted);word-break:break-all"><div><s>gen_ai.system</s> (deprecated)</div><div><s>gen_ai.usage.prompt_tokens</s> (deprecated)</div></div>';
    var pan = function(t, on, body){ return '<div style="border:1px solid ' + (on ? D12C.read : 'var(--line2)') + ';border-radius:8px;padding:6px 8px;margin:4px 0;background:var(--card)"><div class="small" style="font-weight:700">' + t + '</div><div class="small">' + (on ? body : '<span style="color:var(--muted)">empty</span>') + '</div></div>'; };
    var cw = '<div class="small" style="margin-bottom:4px">' + d12pill('ADOT / OTLP', s.exp ? D12C.read : '#7d8998') + (s.ts ? d12pill('Transaction Search on', D12C.read) : d12pill('Transaction Search off', '#7d8998')) + '</div>' +
      pan('Transaction Search (spans as logs)', s.exp, '3 spans, conversation sess-42') +
      pan('GenAI observability: Model Invocations', s.exp, 'trace: agent &#8594; chat &#8594; tool') +
      pan('AWS/Bedrock metrics', s.mt, 'Invocations, InputTokenCount, OutputTokenCount, CacheReadInputTokenCount, InvocationThrottles');
    el.innerHTML = d12grid([d12box('Agent (Strands + ADOT): span tree', tree, s.sp > 0 && !s.exp), d12box('Attributes of the chat span', card, s.req && !s.exp), d12box('Amazon CloudWatch', cw, s.exp || s.mt)], 230) +
      '<p class="small" style="margin-top:6px">OTel GenAI conventions are Development status (Dec 2026) and moved to their own repository; pin instrumentation versions.</p>';
  }
});
