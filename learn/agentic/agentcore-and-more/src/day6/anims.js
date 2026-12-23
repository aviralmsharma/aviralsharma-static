/* ===================== DAY 6 ANIMATIONS, DIAGRAMS, WIDGETS ===================== */
function d6lanes(names, on){ return '<div class="lanes" style="grid-template-columns:repeat(' + names.length + ',minmax(0,1fr))">' + names.map(function(n){ return '<div class="lane' + (on === n[0] ? ' on' : '') + '">' + n[1] + '<small>' + n[2] + '</small></div>'; }).join('') + '</div>'; }
function d6pill(t, col, txt){ return '<span style="display:inline-block;background:' + col + ';color:' + (txt || '#fff') + ';font-weight:700;font-size:.74rem;padding:2px 7px;border-radius:5px;margin:1px 2px">' + t + '</span>'; }
function d6row(a, b, on){ return '<div class="fade" style="display:flex;gap:8px;align-items:baseline;padding:3px 8px;margin:2px 0;border-radius:6px;font-size:.84rem;' + (on ? 'background:rgba(255,153,0,.16);outline:1px solid #ff9900' : 'background:var(--card)') + '">' + a + '<span style="flex:1;min-width:0;overflow-wrap:anywhere">' + b + '</span></div>'; }
var D6C = {ok:'#159a5a', bad:'#e5484d', warn:'#e2680a', info:'#2d6be0', grey:'#5a6b86', teal:'#00a4a6'};
function d6sel(k, opts, v){ return '<select data-k="' + k + '" style="font:inherit;font-size:.86rem;padding:4px 6px;border-radius:7px;border:1px solid var(--line2);background:var(--card);color:var(--ink);max-width:100%">' + opts.map(function(o){ return '<option value="' + o[0] + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; }
function d6chk(k, label, on){ return '<label style="display:flex;gap:6px;align-items:center;font-size:.86rem;margin:3px 0"><input type="checkbox" data-k="' + k + '"' + (on ? ' checked' : '') + '>' + label + '</label>'; }

/* ---------- d6s1: the gateway front door with a swappable target ---------- */
Arch('dg-gateway', {
  title:'AgentCore Gateway: one front door, swap the target behind it', w:960, h:430,
  slots:{tgt:{t:'Target', def:'lambda', opts:[{k:'lambda', t:'Lambda (MCP)', tip:'Tools from a Lambda; service role only'}, {k:'openapi', t:'OpenAPI API (MCP)', tip:'Each operation becomes a tool'}, {k:'smithy', t:'Smithy: AWS API (MCP)', tip:'For example DynamoDB operations as tools'}, {k:'mcp', t:'MCP server (MCP)', tip:'Its tools are aggregated'}, {k:'a2a', t:'A2A agent (HTTP)', tip:'HTTP passthrough: no aggregation or translation'}, {k:'model', t:'Model (inference)', tip:'Routes on the model field, with fallback'}]}},
  build:function(sel){
    var k = sel.tgt;
    var T = {
      lambda:{ic:'lambda', t:'AWS Lambda', s:'get_order,\nrefund_order', auth:'service role\n(IAM)', cat:'MCP', ext:false},
      openapi:{ab:'API', col:'#5a6b86', t:'Orders REST API', s:'OpenAPI spec:\none tool per operation', auth:'OAuth client creds\nor API key', cat:'MCP', ext:true},
      smithy:{ic:'dynamodb', t:'Amazon DynamoDB', s:'from its Smithy\nmodel', auth:'service role', cat:'MCP', ext:false},
      mcp:{ab:'MCP', col:'#2d6be0', t:'Remote MCP server', s:'tools required;\nprompts optional', auth:'OAuth, OBO\nor API key', cat:'MCP', ext:true},
      a2a:{ab:'A2A', col:'#159a5a', t:'Partner agent', s:'A2A over HTTP', auth:'OBO or\nclient creds', cat:'HTTP', ext:true},
      model:{ic:'bedrock', t:'Amazon Bedrock', s:'model "claude-..."\nfallback: other provider', auth:'service role\n(SigV4)', cat:'Inference', ext:false}
    }[k];
    var tgt = {id:'t', x:T.ext ? 840 : 690, y:175, slot:'tgt', t:T.t, s:T.s};
    if (T.ic) tgt.ic = T.ic; else { tgt.ab = T.ab; tgt.col = T.col; }
    var nodes = [
      {id:'u', x:20, y:175, ic:'users', t:'Users', s:'signed in'},
      {id:'ag', x:210, y:175, ic:'agentcore', t:'Agent', s:'Runtime, ECS\nor Lambda'},
      {id:'cog', x:210, y:40, ic:'cognito', t:'Amazon Cognito', s:'issues the JWT'},
      {id:'gw', x:440, y:175, ic:'agentcore', t:'AgentCore Gateway', s:'one /mcp endpoint'},
      {id:'id', x:440, y:325, ic:'agentcore', t:'AgentCore Identity', s:'token vault'},
      {id:'cw', x:640, y:325, ic:'cloudwatch', t:'CloudWatch', s:'logs, metrics, spans'},
      tgt
    ];
    var edges = [
      {a:'u', b:'ag', n:1, t:'HTTPS\n+ JWT', lp:[98, 201]},
      {a:'ag', b:'gw', n:2, t:k === 'a2a' ? 'HTTP to\n/<target>/...' : (k === 'model' ? 'chat call\nwith "model"' : 'MCP tools/call'), lp:[318, 188]},
      {a:'gw', b:'cog', n:3, t:'validate JWT\n(discovery URL)', k:'token', pts:[[466, 150], [340, 150], [340, 66]], lp:[352, 100]},
      {a:'gw', b:'id', n:4, t:'target credential', k:'token', lp:[470, 290]},
      {a:'gw', b:'t', n:5, t:T.auth, lp:T.ext ? [640, 165] : [580, 165]},
      {a:'gw', b:'cw', t:'logs', k:'log', lp:[580, 285]}
    ];
    var groups = [{x:150, y:12, w:T.ext ? 620 : 770, h:405, t:'AWS Cloud - customer account', k:'account'}];
    if (T.ext) groups.push({x:790, y:105, w:160, h:180, t:k === 'a2a' ? 'Partner' : 'Outside AWS', k:'ext'});
    var notes = {
      lambda:['<b>MCP target</b>: the Lambda\'s tools appear in the aggregated <code>tools/list</code> as <code>&lt;target&gt;___get_order</code>. The event is the tool\'s input map; the tool name is in <code>context.client_context.custom</code>.', 'Outbound: the gateway service role only. No OAuth or API key for Lambda.'],
      openapi:['<b>MCP target</b>: each operation in the OpenAPI spec becomes a tool. Up to 1,000 tools per target; inline schemas up to 1 MB, S3 schemas up to 10 MB.', 'Outbound: OAuth client credentials, auth code (3LO), OBO, API key, JWT-SVID or the service role, with the secret in the Identity token vault.'],
      smithy:['<b>MCP target</b>: a Smithy model (how AWS describes its own APIs) becomes tools, here DynamoDB operations, signed with the gateway service role.', 'Outbound: service role or OAuth client credentials. Scope the role to the operations you expose.'],
      mcp:['<b>MCP target</b>: a remote MCP server\'s tools join the aggregated list (tools required; prompts and resources optional). Capability sync refreshes the list.', 'Outbound: OAuth (client credentials, 3LO, OBO), API key, JWT-SVID or none. Never forward the caller\'s token (Day 4).'],
      a2a:['<b>HTTP passthrough target</b>: the request goes to the partner agent unchanged, routed by path. No aggregation, no translation, no semantic search.', 'Still one endpoint: same inbound auth, policy (give an API schema so policy can see more), rate limits and logs. Outbound: every method except auth code.'],
      model:['<b>Inference target</b>: the gateway reads the request\'s <code>model</code> field and routes to Bedrock or another provider; fallback rules try the next target on errors or a slow first byte, with a circuit breaker on by default.', 'Outbound: service role for Bedrock or an API key for other providers. Token rate limits (TPM) apply on these targets.']
    }[k];
    notes.push('Category: <b>' + T.cat + '</b>. Swap the target to see how auth and behaviour change; the agent\'s side stays the same.');
    return {groups:groups, nodes:nodes, edges:edges, notes:notes,
      steps:['A signed-in user calls the agent with a JWT.', 'The agent calls the gateway: ' + (k === 'a2a' ? 'plain HTTP on the target path.' : (k === 'model' ? 'a model request naming the model.' : 'an MCP tools/call with the full tool name.')), 'The gateway validates the JWT against the IdP\'s discovery URL (CUSTOM_JWT inbound).', 'It fetches the target\'s outbound credential from the Identity token vault (or uses its service role).', 'It calls ' + T.t + ' with ' + T.auth.replace('\n', ' ') + ', and logs the call to CloudWatch.']};
  }
});

/* ---------- d6s1: tools/list aggregated from three targets ---------- */
Anim('a-gwlist', {
  title:'tools/list from three targets, then one call',
  intro:'One gateway with three MCP targets: <b>orders</b> (Lambda), <b>crm</b> (OpenAPI) and <b>docs</b> (a remote MCP server). The agent only knows the gateway URL. Press <b>Step</b>.',
  init:function(){ return {on:'agent', cards:[], lit:{}, list:[]}; },
  steps:[
    {c:'The agent (a Strands <code>MCPClient</code>) sends <code>tools/list</code> to the gateway\'s <code>/mcp</code> endpoint with its bearer token.', f:function(s){ s.on = 'gw'; s.cards.push(['req','Request','agent -> gateway', {jsonrpc:'2.0', id:1, method:'tools/list'}, ['method']]); }},
    {c:'The gateway already holds each target\'s tool schema (synced when the target was created) and merges them.', f:function(s){ s.lit = {orders:1, crm:1, docs:1}; }},
    {p:'The Lambda target is named "orders" and defines get_order. What name does the agent see?', c:'<code>orders___get_order</code>: target name, three underscores, tool name. Every tool gets its target as a prefix, so two targets can both have a <code>search</code> tool.', f:function(s){ s.on = 'agent'; s.list = ['orders___get_order', 'orders___refund_order', 'crm___find_contact', 'crm___update_contact', 'docs___search_docs']; s.cards.push(['res','Response (excerpt)','gateway -> agent', {result:{tools:[{name:'orders___get_order'}, {name:'crm___find_contact'}, {name:'docs___search_docs'}]}}, ['name']]); }},
    {c:'The model picks <code>orders___get_order</code>; the agent sends <code>tools/call</code> with that full name.', f:function(s){ s.on = 'gw'; s.cards.push(['req','Request','agent -> gateway', {method:'tools/call', params:{name:'orders___get_order', arguments:{order_id:'123'}}}, ['name']]); }},
    {p:'What does the Lambda function receive as its event?', c:'Just the input map, <code>{"order_id": "123"}</code>. The full tool name arrives in <code>context.client_context.custom["bedrockAgentCoreToolName"]</code>; the docs\' boilerplate strips the prefix at <code>___</code>.', f:function(s){ s.on = 'orders'; s.lit = {orders:1}; s.cards.push(['loc','Lambda event','gateway -> Lambda', {order_id:'123'}, ['order_id']]); }},
    {c:'The result goes back through the gateway as an MCP tool result. The agent never saw the Lambda ARN or the gateway\'s role.', f:function(s){ s.on = 'agent'; s.done = true; s.cards.push(['res','Tool result','gateway -> agent', {result:{content:[{type:'text', text:'{"status":"delivered","days_ago":12}'}], isError:false}}, ['isError']]); }}
  ],
  render:function(s, el){
    var html = d6lanes([['agent','Agent','MCP client'],['gw','Gateway','one /mcp endpoint'],['orders','orders','Lambda'],['crm','crm','OpenAPI'],['docs','docs','MCP server']], s.on);
    html += '<div class="two"><div>' + (s.list.length ? '<div class="small" style="font-weight:700;margin:4px 0">Aggregated tools/list</div>' + s.list.map(function(t){ var tg = t.split('___')[0]; return d6row(d6pill(tg, tg === 'orders' ? '#e2680a' : (tg === 'crm' ? '#2d6be0' : '#159a5a')), '<code>' + esc(t) + '</code>', s.done && t === 'orders___get_order'); }).join('') : '<p class="small">Targets: ' + ['orders','crm','docs'].map(function(t){ return d6pill(t, s.lit[t] ? '#ff9900' : '#7d8998', s.lit[t] ? '#111' : '#fff'); }).join(' ') + '</p>') + '</div>';
    html += '<div>' + s.cards.slice(-2).map(function(c, i, a){ return msgCard(c[0], c[1], c[2], c[3], c[4], i === a.length - 1 ? 'hl fade' : 'dim'); }).join('') + '</div></div>';
    el.innerHTML = html;
  }
});

/* ---------- d6s1: semantic search narrows 300 tools ---------- */
Anim('a-gwsearch', {
  title:'300 tools behind one gateway: list them all, or search first',
  intro:'A gateway with 300 tools from 20 targets, created with <code>searchType: SEMANTIC</code>. Each square is one tool definition the model would read. Illustrative size: about 150 tokens per definition. Press <b>Step</b>.',
  init:function(){ return {mode:'none', hits:[]}; },
  steps:[
    {c:'Without search, <code>tools/list</code> returns all 300 definitions, and the agent sends them on every model call.', f:function(s){ s.mode = 'all'; }},
    {p:'The agent calls x_amz_bedrock_agentcore_search with {"query": "refund a damaged order"}. How many definitions does it get back?', c:'A short list of relevant tools (here 5), ranked by the query. Only these go to the model for this task.', f:function(s){ s.mode = 'search'; s.hits = [17, 18, 93, 141, 222]; }},
    {c:'The agent calls <code>orders___refund_order</code> by its full name. Search and call are both normal <code>tools/call</code> requests.', f:function(s){ s.mode = 'call'; }},
    {c:'Search is capped at <b>25 calls per minute</b> (fixed) and priced separately ($0.025 per 1,000 searches, plus $0.02 per 100 indexed tools a month). Search once per task, not once per turn.', f:function(s){ s.mode = 'cap'; }}
  ],
  render:function(s, el){
    var cells = '', i, on;
    for (i = 0; i < 300; i++) { on = s.mode === 'all' || s.mode === 'none' ? s.mode === 'all' : s.hits.indexOf(i) >= 0; cells += '<span style="display:inline-block;width:9px;height:9px;margin:1px;border-radius:2px;' + (on ? 'background:' + (s.mode === 'all' ? '#7d8998' : '#ff9900') : 'border:1px solid var(--line2);opacity:.5') + (s.mode === 'call' && i === 18 ? ';outline:2px solid #159a5a' : '') + '"></span>'; }
    var n = s.mode === 'all' ? 300 : (s.mode === 'none' ? 0 : 5);
    var html = '<div style="line-height:0;max-width:640px">' + cells + '</div>';
    html += '<div class="meter" style="margin-top:8px"><div>Definitions sent <b>' + n + '</b></div><div>About <b>' + fmt(n * 150) + '</b> tokens per model call</div><div>Search calls left this minute <b>' + (s.mode === 'none' || s.mode === 'all' ? '25' : '24') + ' / 25</b></div></div>';
    if (s.mode === 'search' || s.mode === 'call' || s.mode === 'cap') html += msgCard('req', 'Search request', 'agent -> gateway', {method:'tools/call', params:{name:'x_amz_bedrock_agentcore_search', arguments:{query:'refund a damaged order'}}}, ['name'], 'fade');
    if (s.mode === 'call' || s.mode === 'cap') html += '<p class="small">Returned (illustrative): <code>orders___refund_order</code>, <code>orders___get_order</code>, <code>returns___create_label</code>, <code>crm___add_note</code>, <code>policy_docs___search</code>. Called: <code>orders___refund_order</code>.</p>';
    el.innerHTML = html;
  }
});

/* ---------- d6s2: outbound auth by target type ---------- */
(function(){
  var Y = function(t){ return {v:'g', t:t || 'yes'}; }, N = {v:'r', t:'-'};
  var row = function(tags, name, sub, c){ return {tags:tags, cells:{tg:{b:name, t:sub}, role:c[0], cc:c[1], ac:c[2], obo:c[3], key:c[4], svid:c[5], pass:c[6]}}; };
  Matrix('w-outauth', {
    cols:[{k:'tg', t:'Target type'}, {k:'role', t:'Service role'}, {k:'cc', t:'Client creds'}, {k:'ac', t:'3LO'}, {k:'obo', t:'OBO'}, {k:'key', t:'API key'}, {k:'svid', t:'JWT-SVID'}, {k:'pass', t:'Caller IAM, passthrough'}],
    filters:[{k:'all', t:'All'}, {k:'mcp', t:'MCP targets'}, {k:'http', t:'HTTP targets'}, {k:'user', t:'Can act for a user'}],
    rows:[
      row(['mcp'], 'Lambda', 'MCP', [Y('only option'), N, N, N, N, N, N]),
      row(['mcp'], 'API Gateway stage', 'MCP', [Y(), N, N, N, Y(), N, N]),
      row(['mcp','user'], 'OpenAPI', 'MCP', [Y(), Y(), Y(), Y(), Y(), Y(), N]),
      row(['mcp','user'], 'MCP server', 'MCP', [Y(), Y(), Y(), Y(), Y(), Y(), N]),
      row(['mcp'], 'Smithy', 'MCP', [Y(), Y(), N, N, N, N, N]),
      row(['http','user'], 'AgentCore Runtime', 'HTTP', [Y(), Y(), N, Y(), N, Y(), {v:'a', t:'both *', tip:'Caller IAM credentials (FAS) and JWT_PASSTHROUGH; passthrough needs a bearer-token inbound type and is not recommended for production'}]),
      row(['http','user'], 'HTTP pass-through', 'HTTP: A2A, MCP, any', [Y(), Y(), N, Y(), Y(), Y(), {v:'a', t:'yes *', tip:'Docs: all methods except auth code'}]),
      row([], 'Inference', 'model routing', [Y(), N, N, N, Y(), N, N])
    ],
    foot:'From the Gateway outbound auth page, read 2026-12-21. * Token passthrough (JWT_PASSTHROUGH) needs a bearer-token inbound type and the docs say it is not for production: use OBO. HTTP pass-through targets allow every method except auth code. "None" is also allowed on API Gateway, OpenAPI and MCP server targets. OAuth secrets and API keys live in the Identity token vault; JWT-SVID needs IAM agent and workload identity (preview, Dec 2026).'
  });
})();

/* ---------- d6s2: the request path through a gateway ---------- */
Anim('a-chain', {
  title:'One tools/call through the gateway: auth, interceptors, policy, target',
  intro:'<code>tools/call crm___get_customer {"id": "c-42"}</code> with a Cognito JWT. The gateway has a REQUEST and a RESPONSE interceptor and a policy engine in ENFORCE. Press <b>Step</b>.',
  init:function(){ return {on:'caller', log:[]}; },
  steps:[
    {c:'<b>Inbound auth</b> (CUSTOM_JWT): signature, issuer, allowed client and audience are checked. A missing or bad token gets <b>401</b> with <code>WWW-Authenticate</code> pointing to the protected-resource metadata.', f:function(s){ s.on = 'in'; s.log.push(['in', 'JWT valid: sub=user-42, scope=crm:read, tenant=acme']); }},
    {p:'The REQUEST interceptor (Lambda) finds that tenant acme is suspended. How can it stop the call before policy and the target?', c:'It returns a <code>transformedGatewayResponse</code>. The gateway answers with it at once and <b>skips the policy engine and the target</b> (a RESPONSE interceptor still runs). Here the tenant is active, so it passes the request on, adding a field.', f:function(s){ s.on = 'req'; s.log.push(['req', 'interceptorOutputVersion 1.0: transformedGatewayRequest adds region=eu']); }},
    {c:'<b>Policy engine</b>: principal OAuthUser user-42 with tags, action <code>crm___get_customer</code>, <code>context.input.id</code>. A permit for scope crm:read matches, no forbid matches: <b>allow</b>. The decision is logged.', f:function(s){ s.on = 'pol'; s.log.push(['pol', 'ALLOW (permit read-customers matched; no forbid)']); }},
    {c:'<b>Outbound</b>: the gateway gets the CRM target\'s OAuth token from the Identity vault and calls the API. The user\'s JWT is not forwarded.', f:function(s){ s.on = 'tgt'; s.log.push(['tgt', 'GET /customers/c-42 with the target\'s own token: 200']); }},
    {p:'The CRM response includes a full card number. Where do you remove it before the agent sees it?', c:'In the <b>RESPONSE interceptor</b>, which runs after the target and before the caller. It redacts the field. (Policy guardrail effects such as <code>redactOutput</code> are another option.)', f:function(s){ s.on = 'resp'; s.log.push(['resp', 'card: 4111 1111 1111 1111 -> card: **** 1111']); }},
    {c:'The caller gets the redacted MCP result. Interceptors must be idempotent: the gateway may retry them on failure or timeout.', f:function(s){ s.on = 'caller'; s.done = true; s.log.push(['caller', 'tool result returned to the agent']); }}
  ],
  render:function(s, el){
    var COL = {in:'#2d6be0', req:'#8a5a00', pol:'#e2680a', tgt:'#159a5a', resp:'#8a5a00', caller:'#5a6b86'};
    var html = d6lanes([['caller','Caller','agent'],['in','Inbound auth','CUSTOM_JWT'],['req','REQUEST','interceptor'],['pol','Policy','engine'],['tgt','Target','own credential'],['resp','RESPONSE','interceptor']], s.on);
    html += s.log.length ? s.log.map(function(l, i){ return d6row(d6pill({in:'inbound', req:'request', pol:'policy', tgt:'target', resp:'response', caller:'caller'}[l[0]], COL[l[0]]), esc(l[1]), i === s.log.length - 1); }).join('') : '<p class="small">Nothing yet.</p>';
    if (s.done) html += '<div class="callout tip fade"><b class="h">Order to remember</b>inbound auth &#8594; REQUEST interceptor &#8594; policy engine &#8594; target (outbound credential) &#8594; RESPONSE interceptor &#8594; caller.</div>';
    el.innerHTML = html;
  }
});

/* ---------- d6s2: rate-limit evaluator (teaching simulator) ---------- */
Calc('w-rl', {
  title:'Rate-limit evaluator (teaching simulator)',
  selects:[{k:'tier', t:'Caller tier claim ($.context.jwt.tier)', opts:[['free','free (no entry: falls to *)'],['pro','pro'],['blocked','blocked']], v:'free'}, {k:'tool', t:'Tool called', opts:[['get','orders___get_order'],['refund','orders___refund_order']], v:'get'}],
  inputs:[{k:'rps', t:'Requests per second this caller sends', min:1, max:120, step:1, v:20}],
  out:function(v){
    var L1 = {'*':5, pro:50, blocked:0}, L2 = {'*':100, refund:10};
    var e1 = v.tier === 'free' ? '*' : v.tier, r1 = L1[e1];
    var e2 = v.tool === 'refund' ? 'refund' : '*', r2 = L2[e2];
    var eff = Math.min(r1, r2, 2000), ok = Math.min(v.rps, eff), rej = v.rps - ok;
    var bind = eff === 0 ? 'limit 1 (rate=0 blocks)' : (r1 <= r2 ? 'limit 1 (per tier)' : 'limit 2 (per tool)');
    return '<div class="kpis"><div><b>' + (e1 === '*' ? '*' : e1) + ' = ' + r1 + '</b><span>limit 1 entry used (by tier)</span></div><div><b>' + (e2 === '*' ? '*' : 'refund_order') + ' = ' + r2 + '</b><span>limit 2 entry used (by tool)</span></div><div><b>' + eff + ' RPS</b><span>effective: all limits must pass</span></div><div><b style="color:' + (rej ? '#e5484d' : '#159a5a') + '">' + ok + ' ok / ' + rej + ' throttled</b><span>per second; binding: ' + bind + '</span></div></div>' +
      '<p class="small">Limit 1 entries: <code>*</code>=5, <code>pro</code>=50, <code>blocked</code>=0. Limit 2 entries: <code>*</code>=100, <code>orders___refund_order</code>=10. Service quota 2,000 TPS. The most specific entry wins inside each limit; the lowest result across limits applies.</p>';
  },
  foot:'Teaching simulator: entry values are invented; the rules (most specific entry, AND across limits, min with the service limit, rate=0 blocks) are from the AgentCore release notes (Aug 2026). Real enforcement fails open on transient errors.'
});

/* ---------- d6s3: user-delegated access end to end ---------- */
Anim('a-obo', {
  title:'The agent reads Salesforce as Maria: JWT -> WAT -> vault -> token',
  intro:'Maria is signed in to the company IdP. The agent runs on AgentCore Runtime with a JWT authorizer; its <code>find_contact</code> tool needs a Salesforce token for Maria, through a credential provider with 3LO. Press <b>Step</b>.',
  init:function(){ return {on:'user', toks:[], vault:'empty', note:''}; },
  steps:[
    {c:'Maria signs in; the IdP issues a JWT (<code>iss</code> = the IdP, <code>sub</code> = maria-7, <code>aud</code> = the agent\'s client). The app calls Runtime with it as a bearer token.', f:function(s){ s.on = 'rt'; s.toks.push(['IdP JWT', 'sub=maria-7, aud=agent-app', '#2d6be0']); }},
    {c:'The Runtime authorizer validates the JWT, takes <code>iss</code> and <code>sub</code>, finds the agent\'s workload identity and calls <code>GetWorkloadAccessTokenForJWT</code>. The <b>WAT</b> reaches the agent code in a payload header.', f:function(s){ s.on = 'code'; s.toks.push(['WAT', 'agent=support-agent + user=maria-7', '#e2680a']); }},
    {p:'The tool asks Identity for a Salesforce token (GetResourceOauth2Token, USER_FEDERATION). The vault has nothing for this agent and Maria yet. What happens?', c:'Identity returns an <b>authorization URL</b>; <code>on_auth_url</code> shows it to Maria. She consents at Salesforce.', f:function(s){ s.on = 'user'; s.note = 'authorization URL sent to Maria'; }},
    {c:'Salesforce redirects to your HTTPS callback. <b>Session binding</b>: the callback checks the user who consented is the user who started this request (Maria), then calls <code>CompleteResourceTokenAuth</code>. Identity stores the token in the vault for this agent and Maria.', f:function(s){ s.on = 'vault'; s.vault = 'Salesforce token for (support-agent, maria-7)'; s.note = 'consent bound to the right user'; }},
    {c:'The decorator retries, gets the token, and injects it as <code>access_token</code>. The tool calls Salesforce. Next time the vault already has it (and refreshes it).', f:function(s){ s.on = 'saas'; s.toks.push(['Salesforce token', 'aud=Salesforce, scope=api, user=maria', '#159a5a']); }},
    {p:'Did Maria\'s IdP JWT ever reach Salesforce?', c:'<b>No.</b> Each hop got its own token with its own audience: the IdP JWT stopped at the Runtime authorizer, the WAT stayed between agent and Identity, and Salesforce saw only a Salesforce token. With OBO instead of 3LO, Identity would exchange Maria\'s token for the downstream one without a consent screen.', f:function(s){ s.on = 'saas'; s.done = true; }}
  ],
  render:function(s, el){
    var html = d6lanes([['user','Maria','browser'],['rt','Runtime','JWT authorizer'],['code','Agent code','@requires_access_token'],['vault','Identity','token vault'],['saas','Salesforce','API']], s.on);
    html += '<div class="two"><div><div class="small" style="font-weight:700;margin-bottom:4px">Tokens so far (each with its own audience)</div>' + (s.toks.length ? s.toks.map(function(t, i){ return d6row(d6pill(t[0], t[2]), '<code>' + esc(t[1]) + '</code>', i === s.toks.length - 1 && !s.done); }).join('') : '<p class="small">None yet.</p>') + '</div>';
    html += '<div><div class="small" style="font-weight:700;margin-bottom:4px">Token vault</div>' + d6row(d6pill(s.vault === 'empty' ? 'empty' : 'stored', s.vault === 'empty' ? '#7d8998' : '#159a5a'), esc(s.vault === 'empty' ? 'nothing for this agent and user yet' : s.vault), s.on === 'vault') + (s.note ? '<p class="small fade" style="margin-top:8px">' + esc(s.note) + '</p>' : '') + (s.done ? '<div class="callout tip fade"><b class="h">Three layers</b>Inbound JWT at the authorizer; agent outbound with WAT + credential provider; gateway-to-target credentials for tools behind a gateway.</div>' : '') + '</div></div>';
    el.innerHTML = html;
  }
});

/* ---------- d6s3: swap the IdP ---------- */
Arch('dg-idp', {
  title:'Acting for a user: swap the identity provider', w:960, h:440,
  slots:{idp:{t:'Sign-in', def:'cognito', opts:[{k:'cognito', t:'Amazon Cognito', tip:'Inside your AWS account'}, {k:'okta', t:'Okta', tip:'Outside AWS; built-in provider'}, {k:'entra', t:'Microsoft Entra ID', tip:'Outside AWS; OBO preconfigured'}, {k:'iam', t:'IAM caller (no user JWT)', tip:'A backend service signs with SigV4'}]}},
  build:function(sel){
    var p = sel.idp, ext = p === 'okta' || p === 'entra', iam = p === 'iam';
    var idpNode = {cognito:{ic:'cognito', t:'Amazon Cognito', s:'user pool'}, okta:{ab:'OKTA', col:'#00297a', t:'Okta', s:'OIDC'}, entra:{ab:'ENTRA', col:'#0078d4', t:'Entra ID', s:'OIDC'}, iam:{ic:'iam', t:'IAM role', s:'backend service'}}[p];
    idpNode.id = 'idp'; idpNode.slot = 'idp'; idpNode.x = ext ? 40 : 200; idpNode.y = ext ? 60 : 50;
    var down = p === 'entra' ? {ab:'MS', col:'#0078d4', t:'Microsoft Graph', s:'mail, files'} : {ab:'SF', col:'#00a1e0', t:'Salesforce', s:'CRM API'};
    down.id = 'saas'; down.x = 850; down.y = 200;
    var nodes = [
      {id:'u', x:ext ? 40 : 30, y:250, ic:iam ? 'app' : 'user', t:iam ? 'Backend service' : 'Employee', s:iam ? 'signs with SigV4' : 'in the browser'},
      idpNode,
      {id:'rt', x:360, y:250, ic:'agentcore', t:'AgentCore Runtime', s:iam ? 'IAM (SigV4) inbound' : 'JWT authorizer'},
      {id:'id', x:600, y:100, ic:'agentcore', t:'AgentCore Identity', s:'WAT, vault,\ncredential provider'},
      {id:'sm', x:600, y:330, ic:'secrets', t:'Secrets Manager', s:'client secret'},
      down
    ];
    var edges = iam ? [
      {a:'u', b:'idp', n:1, t:'assume role', k:'token'},
      {a:'u', b:'rt', n:2, t:'SigV4 request'},
      {a:'rt', b:'id', n:3, t:'M2M token\n(agent itself)', k:'token', lp:[470, 200]},
      {a:'id', b:'saas', n:4, t:'client credentials', lp:[664, 141]},
      {a:'id', b:'sm', t:'secret', k:'log', pts:[[560, 126], [560, 356]], lp:[540, 320]}
    ] : [
      /* enter the IdP tile from the side so the line does not cross its label */
      {a:'u', b:'idp', n:1, t:'sign in', pts:ext ? [[22, 276], [22, 86]] : [[56, 76]], lp:ext ? [22, 200] : [56, 170]},
      {a:'u', b:'rt', n:2, t:'bearer JWT'},
      {a:'rt', b:'idp', n:3, t:'validate (discovery\nURL, keys)', k:'token', pts:ext ? null : [[386, 76]], lp:[ext ? 230 : 386, ext ? 170 : 160]},
      {a:'rt', b:'id', n:4, t:'JWT -> WAT', k:'token', lp:[470, 200]},
      {a:'id', b:p === 'entra' ? 'idp' : 'saas', n:5, t:p === 'entra' ? 'OBO exchange\n(MicrosoftOauth2)' : '3LO consent once,\nthen refresh', k:'token', pts:p === 'entra' ? [[626, 40], [66, 40]] : null, lp:p === 'entra' ? [560, 56] : [664, 141]},
      {a:'rt', b:'saas', n:6, t:'API call with the\ndownstream token', lp:[520, 262]},
      {a:'id', b:'sm', t:'secret', k:'log', pts:[[560, 126], [560, 356]], lp:[540, 320]}
    ];
    var groups = [{x:ext ? 170 : 15, y:10, w:ext ? 600 : 755, h:420, t:'AWS Cloud - customer account', k:'account'}, {x:790, y:140, w:160, h:160, t:'SaaS', k:'ext'}];
    if (ext) groups.push({x:10, y:10, w:150, h:170, t:'Corporate IdP', k:'corp'});
    var notes = {
      cognito:['<b>Cognito</b> sits in your account. Runtime\'s JWT authorizer uses the user pool\'s discovery URL; Cognito is also a built-in credential provider.', 'Salesforce has no relation to Cognito, so the agent uses <b>3LO</b>: Maria consents once, session binding checks it is her, the vault keeps and refreshes the token.'],
      okta:['<b>Okta</b> is outside AWS: Runtime only needs its OIDC discovery URL and allowed clients. Okta and Auth0 by Okta are built-in providers.', 'For Salesforce the agent uses 3LO with session binding. If the downstream API trusts Okta for token exchange, OBO avoids the consent screen.'],
      entra:['<b>Entra ID</b> is outside AWS. The <code>MicrosoftOauth2</code> vendor is preconfigured for Entra <b>OBO</b>: Identity exchanges the employee\'s token for a Graph token with narrower scopes, with no new consent.', 'The Graph call carries a token issued for Graph, never the original JWT.'],
      iam:['<b>No user token</b>: a backend calls Runtime with SigV4. The agent can act as itself (M2M client credentials), or you pass a user ID on the unverified user-ID path, which the docs advise denying where a JWT is available.', 'Use this for back-office jobs, not for "act as this employee".']
    }[p];
    return {groups:groups, nodes:nodes, edges:edges, notes:notes,
      steps:iam ? ['The backend assumes its IAM role.', 'It calls Runtime with SigV4.', 'The agent gets an M2M token for itself from Identity.', 'Identity uses the client credentials (secret in Secrets Manager) against Salesforce.'] :
        ['The employee signs in at ' + idpNode.t + '.', 'The app calls Runtime with the JWT.', 'The authorizer validates it with the IdP\'s discovery URL and keys.', 'Runtime turns the JWT into a WAT for this agent and this user.', p === 'entra' ? 'Identity exchanges the user\'s token at Entra (OBO) for a Graph token.' : 'Identity runs 3LO with Salesforce once (session binding), then refreshes.', 'The agent calls ' + down.t + ' with the downstream token.']};
  }
});

/* ---------- d6s4: one Cedar decision ---------- */
(function(){
  var POL = [
    ['P1', 'permit', 'process_refund when scope like "*refund:write*" && amount < 1000'],
    ['P2', 'forbid', 'process_refund when amount > 500 && role != "manager"'],
    ['P3', 'permit', 'get_order (anyone)']
  ];
  Anim('a-cedar', {
    title:'How the engine decides one tool call: build the request, match, forbid wins',
    intro:'Policies on the engine (shortened): P1 permit refunds under $1000 with the refund:write scope; P2 forbid refunds over $500 unless the caller\'s role claim is manager; P3 permit get_order. Press <b>Step</b>.',
    init:function(){ return {req:null, m:{}, dec:'', mode:'ENFORCE'}; },
    steps:[
      {c:'Call 1: <code>RefundTarget___process_refund {"orderId": "12345", "amount": 450}</code> from a JWT with <code>sub=user-123</code>, <code>scope="refund:write"</code>, <code>role="agent"</code>. The engine builds principal, action, resource and context.', f:function(s){ s.req = {principal:{type:'AgentCore::OAuthUser', id:'user-123', tags:{scope:'refund:write', role:'agent'}}, action:{type:'AgentCore::Action', id:'RefundTarget___process_refund'}, resource:{type:'AgentCore::Gateway', id:'arn:aws:...:gateway/gw-1'}, context:{input:{orderId:'12345', amount:450}}}; }},
      {p:'Which policies match call 1, and what is the decision?', c:'P1 matches (scope has refund:write, 450 &lt; 1000). P2 does not (450 is not over 500). P3 is for another action. One permit, no forbid: <b>ALLOW</b>.', f:function(s){ s.m = {P1:'match', P2:'no', P3:'n/a'}; s.dec = 'ALLOW'; }},
      {c:'Call 2: same caller, <code>"amount": 750</code>.', f:function(s){ s.req.context.input.amount = 750; s.m = {}; s.dec = ''; }},
      {p:'P1 still matches (750 < 1000). Does the refund go through?', c:'<b>DENY.</b> P2 matches too (750 &gt; 500 and role is not manager), and a matching forbid wins over any permit.', f:function(s){ s.m = {P1:'match', P2:'match', P3:'n/a'}; s.dec = 'DENY'; }},
      {c:'Call 3: <code>RefundTarget___cancel_order</code>. No policy names that action: <b>DENY</b> by default. Every tool needs a permit.', f:function(s){ s.req.action.id = 'RefundTarget___cancel_order'; s.m = {P1:'n/a', P2:'n/a', P3:'n/a'}; s.dec = 'DENY (default)'; }},
      {c:'The same engine in <b>LOG_ONLY</b>: call 2 and call 3 run, and the log records "would deny". That is how you test a policy on real traffic before you switch to ENFORCE.', f:function(s){ s.mode = 'LOG_ONLY'; s.dec = 'ALLOW (logged: would deny)'; }}
    ],
    render:function(s, el){
      var html = '<div class="two"><div><div class="small" style="font-weight:700;margin-bottom:4px">Policies</div>' + POL.map(function(p){ var st = s.m[p[0]]; return d6row(d6pill(p[0] + ' ' + p[1], p[1] === 'forbid' ? '#e5484d' : '#159a5a'), '<code>' + esc(p[2]) + '</code>' + (st ? ' <b style="color:' + (st === 'match' ? (p[1] === 'forbid' ? '#e5484d' : '#159a5a') : 'var(--muted)') + '">' + st + '</b>' : ''), st === 'match'); }).join('') +
        '<div class="meter" style="margin-top:8px"><div>Mode <b>' + s.mode + '</b></div><div>Decision <b style="color:' + (/^DENY/.test(s.dec) ? '#e5484d' : (s.dec ? '#159a5a' : 'inherit')) + '">' + (s.dec || '-') + '</b></div></div></div>';
      html += '<div>' + (s.req ? msgCard('loc', 'Authorization request', 'gateway -> policy engine', s.req, ['amount', 'action']) : '<p class="small">No call yet.</p>') + '</div></div>';
      el.innerHTML = html;
    }
  });
})();

/* ---------- d6s4: policy playground (teaching simulator) ---------- */
(function(){
  var root = document.getElementById('w-pol'); if (!root) return;
  root.classList.add('wid');
  var v = {tool:'refund', amount:750, scope:true, role:'agent', approved:false, hdr:true, mode:'ENFORCE', P1:true, P2:true, P3:true, P4:false};
  var POLS = [
    ['P1', 'permit', 'orders___get_order', 'permit(principal, action == ...::"orders___get_order", resource == ...);'],
    ['P2', 'permit', 'refund with scope, under 1000', 'permit(...process_refund...) when { principal.getTag("scope") like "*refund:write*" && context.input.amount < 1000 };'],
    ['P3', 'forbid', 'refund over 500 without approval', 'forbid(...process_refund...) when { context.input.amount > 500 } unless temporal { formerly within 1h ...::"orders___approve_refund"::response{ output.approved: true, ... } };'],
    ['P4', 'permit', 'managers: any refund', 'permit(...process_refund...) when { principal.getTag("role") == "manager" };']
  ];
  function evalIt(){
    var res = [], permit = false, forbid = false, temporal = v.P3;
    if (temporal && !v.hdr) return {err:true, res:[]};
    var ref = v.tool === 'refund';
    POLS.forEach(function(p){
      var on = v[p[0]], m = false;
      if (on) {
        if (p[0] === 'P1') m = !ref;
        if (p[0] === 'P2') m = ref && v.scope && v.amount < 1000;
        if (p[0] === 'P3') m = ref && v.amount > 500 && !v.approved;
        if (p[0] === 'P4') m = ref && v.role === 'manager';
      }
      if (m && p[1] === 'permit') permit = true;
      if (m && p[1] === 'forbid') forbid = true;
      res.push([p, on, m]);
    });
    return {res:res, allow:permit && !forbid, why:forbid ? 'a forbid matched (forbid wins)' : (permit ? 'a permit matched and no forbid' : 'no permit matched (default deny)')};
  }
  var html = '<div class="wh">&#9881; Policy playground (teaching simulator)</div><div class="wb"><div class="two"><div class="pin">';
  html += '<div class="rowk"><span>Tool call</span><span></span></div>' + d6sel('tool', [['get','orders___get_order'],['refund','orders___process_refund']], v.tool);
  html += '<div class="rowk" style="margin-top:6px"><span>context.input.amount</span><output data-o="amount">' + fmt(v.amount) + '</output></div><input type="range" data-k="amount" min="0" max="3000" step="50" value="' + v.amount + '">';
  html += d6chk('scope', 'JWT scope includes refund:write', v.scope);
  html += '<div class="rowk"><span>JWT role claim</span><span></span></div>' + d6sel('role', [['agent','agent'],['manager','manager']], v.role);
  html += d6chk('approved', 'approve_refund returned approved: true earlier in this session (last hour)', v.approved);
  html += d6chk('hdr', 'Client sends the policy session header', v.hdr);
  html += '<div class="rowk" style="margin-top:6px"><span>Engine mode</span><span></span></div>' + d6sel('mode', [['ENFORCE','ENFORCE'],['LOG_ONLY','LOG_ONLY']], v.mode);
  html += '<div class="small" style="font-weight:700;margin:8px 0 2px">Policies attached to the engine</div>' + POLS.map(function(p){ return d6chk(p[0], p[0] + ' ' + p[1] + ': ' + esc(p[2]), v[p[0]]); }).join('');
  html += '</div><div class="pout"></div></div></div><div class="wf">Teaching simulator: models default deny, forbid wins, tag and input conditions and a simple "formerly within" check, as in the docs. Real engines also check the gateway ARN, the schema and guardrail blocks, and round amounts to 4 decimal places.</div>';
  root.innerHTML = html;
  var out = $('.pout', root);
  function draw(){
    var r = evalIt(), dec, col;
    if (r.err) { dec = 'Request fails'; col = '#e5484d'; }
    else if (r.allow) { dec = 'ALLOW'; col = '#159a5a'; }
    else if (v.mode === 'LOG_ONLY') { dec = 'ALLOW (log: would deny)'; col = '#e2680a'; }
    else { dec = 'DENY'; col = '#e5484d'; }
    $('[data-o=amount]', root).textContent = fmt(v.amount);
    var o = '<div class="small" style="font-weight:700;margin-bottom:4px">Evaluation</div>';
    o += POLS.map(function(p, i){ var x = r.res[i]; var st = !x ? 'not evaluated' : (!x[1] ? 'not attached' : (x[2] ? 'match' : 'no match')); var mc = st === 'match' ? (p[1] === 'forbid' ? '#e5484d' : '#159a5a') : ''; return '<div style="border:1px solid var(--line2);border-radius:8px;padding:5px 8px;margin:4px 0;' + (mc ? 'outline:2px solid ' + mc + ';' : '') + (st === 'not attached' ? 'opacity:.5' : '') + '"><div style="display:flex;gap:6px;align-items:center;font-size:.84rem;flex-wrap:wrap">' + d6pill(p[0] + ' ' + p[1], p[1] === 'forbid' ? '#e5484d' : '#159a5a') + '<b class="small" style="margin-left:auto' + (mc ? ';color:' + mc : '') + '">' + st + '</b></div><code style="display:block;font-size:.72rem;overflow-wrap:anywhere;margin-top:3px">' + esc(p[3]) + '</code></div>'; }).join('');
    o += '<div class="meter" style="margin-top:8px"><div>Decision <b style="color:' + col + '">' + dec + '</b></div></div><p class="small">' + (r.err ? 'An engine with a temporal policy (P3) needs the <code>x-amzn-bedrock-agentcore-policy-session-id</code> header; without it the call fails.' : 'Why: ' + r.why + '.') + '</p>';
    out.innerHTML = o;
  }
  root.addEventListener('input', function(e){ if (e.target.getAttribute('data-k') === 'amount') { v.amount = +e.target.value; draw(); } });
  root.addEventListener('change', function(e){ var k = e.target.getAttribute('data-k'); if (!k || k === 'amount') return; v[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; draw(); });
  draw();
})();

/* ---------- d6s4: temporal rule "approve before pay" ---------- */
Anim('a-temporal', {
  title:'Temporal rule: disburse only after approve_claim succeeded in this session',
  intro:'Dogwood policy from the docs: permit <code>InsuranceAPI___disburse_payment</code> when, <b>formerly within 1h</b> in the same session, <code>approve_claim</code> returned <code>approved: true</code> for the same <code>claimId</code>. Press <b>Step</b>.',
  init:function(){ return {calls:[], sess:'S-1'}; },
  steps:[
    {c:'10:00, session S-1: the agent tries <code>disburse_payment {"claimId": "77"}</code> first. No approval in the history: <b>deny</b>.', f:function(s){ s.calls.push(['10:00','S-1','disburse_payment','77','deny','no earlier approval']); }},
    {c:'10:05: <code>approve_claim {"claimId": "77"}</code> returns <code>{"approved": true}</code>. The engine records the call and its response in the session history.', f:function(s){ s.calls.push(['10:05','S-1','approve_claim','77','allow','response approved: true recorded']); }},
    {p:'10:20: disburse_payment for claim 77 in S-1. Allowed?', c:'<b>Allow</b>: an approval for the same claim, within 1 hour, in the same session.', f:function(s){ s.calls.push(['10:20','S-1','disburse_payment','77','allow','approval 15 min ago']); }},
    {c:'10:22: <code>disburse_payment {"claimId": "88"}</code>. The policy binds <code>input.claimId</code> to <code>context.input.claimId</code>, so the approval for 77 does not count: <b>deny</b>.', f:function(s){ s.calls.push(['10:22','S-1','disburse_payment','88','deny','approval was for claim 77']); }},
    {p:'10:30: a new task starts with session header S-2 and asks to disburse claim 77. Allowed?', c:'<b>Deny.</b> History is per session: S-2 has no approval. (Counts and sums are per session too.)', f:function(s){ s.sess = 'S-2'; s.calls.push(['10:30','S-2','disburse_payment','77','deny','no approval in S-2']); }},
    {c:'11:30 in S-1, 85 minutes after the approval: <b>deny</b>, the 1-hour window has passed. And a call with no session header at all fails outright on an engine with temporal policies.', f:function(s){ s.sess = 'S-1'; s.calls.push(['11:30','S-1','disburse_payment','77','deny','approval older than 1h']); s.calls.push(['11:31','(none)','disburse_payment','77','fails','no policy session header']); }}
  ],
  render:function(s, el){
    var col = {allow:'#159a5a', deny:'#e5484d', fails:'#8a5a00'};
    var html = '<div class="small" style="font-weight:700;margin-bottom:4px">Calls (header <code>x-amzn-bedrock-agentcore-policy-session-id</code>)</div>';
    html += s.calls.length ? s.calls.map(function(c, i){ return d6row('<code style="min-width:42px">' + c[0] + '</code>' + d6pill(c[1], '#5a6b86') + d6pill(c[4], col[c[4]]), '<code>' + c[2] + '</code> claim ' + c[3] + ' <span class="small">' + esc(c[5]) + '</span>', i === s.calls.length - 1); }).join('') : '<p class="small">No calls yet.</p>';
    html += '<p class="small" style="margin-top:6px">Limits: 20 temporal policies per engine, 3 operators per policy, 24 h longest window; editing a temporal policy ends open sessions with HTTP 409.</p>';
    el.innerHTML = html;
  }
});

/* ---------- d6s4g: the Greenlight loop ---------- */
Anim('a-green', {
  title:'The Greenlight loop: rule -> draft -> simulate -> prove -> fix -> approve -> log only -> enforce',
  intro:'Rule from the refund procedure (the docs\' own example): <b>a refund over USD $500.00 needs a manager\'s approval first</b>. Counts and the trace below are illustrative. Press <b>Step</b>.',
  init:function(){ return {st:0, pol:'', res:[], mode:'-', ver:'-'}; },
  steps:[
    {c:'<b>Sources and clarifications</b>: Greenlight reads <code>./docs/refund-procedure.pdf</code> and a week of recorded calls. It asks you to settle one assumption: "approval" means <code>orders___approve_refund</code> returned <code>approved: true</code>.', f:function(s){ s.st = 1; }},
    {c:'<b>Draft</b>: a Dogwood policy that denies a large refund unless an approval happened earlier in the session.', f:function(s){ s.st = 2; s.pol = 'forbid (principal, action == AgentCore::Action::"orders___refund_order", resource is AgentCore::Gateway)\nwhen { context.input.amount > 500.0 }\nunless temporal {\n  formerly within 24h AgentCore::Action::"orders___approve_refund"::response{\n    output.approved: true, eventResource: resource }\n};'; s.res.push(['Validation', 'passes the tool schema', 'ok']); }},
    {c:'<b>Simulation</b> replays the recorded calls: the draft would have denied 3 of 412 refunds, all over $500 with no approval. The Decisions page asks "Deny it or allow it?" for each; you choose Deny.', f:function(s){ s.st = 3; s.res.push(['Simulation', '3 of 412 recorded refunds denied', 'ok']); }},
    {p:'Property check: "can a refund over $500 ever happen without a manager approval for that order?" What could the solver find?', c:'<b>Not verified</b>, with a trace: approve_refund for order A, then refund_order for order B. The draft never ties the approval to the same order.', f:function(s){ s.st = 4; s.res.push(['Property check', 'Not verified: trace approve(A) -> refund(B, 900)', 'bad']); }},
    {c:'<b>Fix</b>: bind the order in the approval to the order being refunded, then check again.', f:function(s){ s.st = 5; s.pol = s.pol.replace('output.approved: true, eventResource: resource }', 'input.order_id: context.input.order_id,\n    output.approved: true, eventResource: resource }'); }},
    {c:'Now <b>Verified, assuming</b> approve_refund did what it should (Greenlight cannot see what the tool really checks). Test cases pass: one session that follows the rule, one that breaks it. Before saving, it asks about rounding: the gateway rounds to 4 decimals, so 500.00004 would pass "&gt; 500.0". You choose <b>Deny 500 or more</b>.', f:function(s){ s.st = 6; s.res.push(['Property check', 'Verified, assuming approve_refund is honest', 'ok']); s.res.push(['Test cases', 'follow-the-rule allowed, break-the-rule denied', 'ok']); s.pol = s.pol.replace('> 500.0', '>= 500.0'); }},
    {c:'<b>Approve</b> saves version 1 (policy names start with <code>pb_&lt;project&gt;_</code>). Nothing is enforced yet.', f:function(s){ s.st = 7; s.ver = 'v1'; }},
    {c:'<b>Enforcement</b>: log only first, then "what would it have denied?", then <code>promote</code> to enforce. The gateway policy engine denies from now on; Greenlight is out of the request path. <code>roll back</code> undoes the last change.', f:function(s){ s.st = 8; s.mode = 'log only -> enforce'; }}
  ],
  render:function(s, el){
    var stages = ['Sources', 'Draft', 'Simulate', 'Prove', 'Fix', 'Verified', 'Approve', 'Enforce'];
    var html = '<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px">' + stages.map(function(t, i){ return d6pill((i + 1) + ' ' + t, s.st > i ? (s.st === i + 1 ? '#ff9900' : '#5a6b86') : '#c3c9d4', s.st === i + 1 ? '#111' : (s.st > i ? '#fff' : '#2b3340')); }).join('') + '</div>';
    html += '<div class="two"><div>' + (s.pol ? '<pre class="cp" style="margin:0;font-size:.74rem;white-space:pre-wrap;overflow-wrap:anywhere"><code>' + esc(s.pol) + '</code></pre>' : '<p class="small">No policy yet.</p>') + '</div>';
    html += '<div>' + (s.res.length ? s.res.map(function(r, i){ return d6row(d6pill(r[0], r[2] === 'bad' ? '#e5484d' : '#159a5a'), esc(r[1]), i === s.res.length - 1); }).join('') : '<p class="small">No checks yet.</p>') + '<div class="meter" style="margin-top:8px"><div>Version <b>' + s.ver + '</b></div><div>Engine mode <b>' + s.mode + '</b></div></div></div></div>';
    el.innerHTML = html;
  }
});

/* ---------- d6s4g: Greenlight vs Policy natural-language authoring ---------- */
Matrix('w-glvs', {
  cols:[{k:'a', t:'Aspect'}, {k:'nl', t:'Policy natural-language authoring'}, {k:'gl', t:'AWS Greenlight for Agents'}],
  rows:[
    {cells:{a:{b:'Status'}, nl:{v:'g', t:'Part of AgentCore Policy (GA Mar 2026)'}, gl:{v:'a', t:'Preview (Dec 2026), AWS Service Terms'}}},
    {cells:{a:{b:'Where you use it'}, nl:{t:'Console, API, or agentcore gateway policy generate'}, gl:{t:'Inside Kiro, Claude Code or Codex: "govern my agent"'}}},
    {cells:{a:{b:'Input'}, nl:{t:'One description of one rule'}, gl:{t:'Procedures and rules (files, AWS Context) plus the agent\'s recorded calls'}}},
    {cells:{a:{b:'Output'}, nl:{t:'Candidate policies for you to review and add'}, gl:{t:'A versioned policy set (pb_ prefix) with a report: policies, properties, requirements'}}},
    {cells:{a:{b:'Checks'}, nl:{t:'Schema validation; automated reasoning flags too permissive, too restrictive or unsatisfiable rules'}, gl:{v:'g', t:'Validation, simulation on recorded calls, analysis, property checks over every call sequence, test cases'}}},
    {cells:{a:{b:'Asks you'}, nl:{t:'Nothing: you edit the result'}, gl:{t:'Clarifications (conflicts, assumptions, the agent\'s word) and deny-or-allow decisions'}}},
    {cells:{a:{b:'Enforced by'}, nl:{t:'Gateway policy engine'}, gl:{t:'Gateway policy engine or Strands Box'}}},
    {cells:{a:{b:'Price'}, nl:{t:'Per input token (pricing example: $0.13 per 1K)'}, gl:{t:'No Greenlight price found; you pay for gateway, CloudWatch Logs, S3'}}}
  ],
  foot:'From the AgentCore Policy docs and the Greenlight user guide, read 2026-12-21 and 2026-12-22. Both write Cedar or Dogwood; neither is in the request path.'
});

/* ---------- d6s5: from event to retrieved memory ---------- */
Anim('a-mem', {
  title:'One message becomes memory: event -> strategies -> records -> retrieval',
  intro:'Memory with three built-in strategies: semantic (<code>/facts/{actorId}/</code>), user preference (<code>/preferences/{actorId}/</code>) and summary (<code>/summaries/{actorId}/{sessionId}/</code>). User <b>user-42</b>, session <b>s-001</b>. Press <b>Step</b>.',
  init:function(){ return {on:'agent', ev:[], rec:[], ctx:[]}; },
  steps:[
    {c:'The user says: "I moved to Berlin. Email me about orders, never call." The session manager calls <code>CreateEvent</code> with <code>actorId=user-42</code> (from the JWT) and <code>sessionId=s-001</code>.', f:function(s){ s.on = 'stm'; s.ev.push('user: I moved to Berlin. Email me about orders, never call.'); s.ev.push('assistant: Noted, I will use email.'); }},
    {p:'The agent immediately calls RetrieveMemoryRecords on /preferences/user-42/. What comes back?', c:'Nothing new yet: extraction is <b>asynchronous</b>. Within this session the agent already has the turns (short-term events).', f:function(s){ s.on = 'agent'; }},
    {c:'In the background each strategy reads the new events. Semantic extracts a fact, user preference extracts a preference, summary updates the session summary.', f:function(s){ s.on = 'strat'; s.rec.push(['/facts/user-42/', 'lives in Berlin', '#2d6be0']); s.rec.push(['/preferences/user-42/', 'contact by email, never by phone', '#e2680a']); s.rec.push(['/summaries/user-42/s-001/', 'user moved; set email as contact channel', '#159a5a']); }},
    {c:'<b>Consolidation</b> merges new records with what is already stored, so an older "lives in Munich" fact does not stand next to the new one. Records live under the resolved namespaces; a record-stream event can notify your systems.', f:function(s){ s.on = 'ltm'; s.rec[0][1] = 'lives in Berlin (was: Munich)'; }},
    {p:'A week later, session s-002 asks "Where is my order?". Which records should the session manager retrieve?', c:'Those configured in <code>retrieval_config</code>: here <code>/preferences/{actorId}/</code> (top_k 5, relevance 0.7) and <code>/facts/{actorId}/</code>. They are added to the context; the old session\'s turns are not.', f:function(s){ s.on = 'next'; s.ctx = ['contact by email, never by phone (score 0.82)', 'lives in Berlin (score 0.74)']; }},
    {c:'Events expire with <code>eventExpiryDuration</code> (up to 365 days); records with their TTL (31 days or more). Another tenant\'s role cannot read <code>/facts/user-42/</code> if IAM namespace conditions are set.', f:function(s){ s.on = 'ltm'; s.done = true; }}
  ],
  render:function(s, el){
    var html = d6lanes([['agent','Agent','session manager'],['stm','Short-term','events'],['strat','Strategies','async extraction'],['ltm','Long-term','records'],['next','Next session','retrieval']], s.on);
    html += '<div class="two"><div><div class="small" style="font-weight:700;margin-bottom:4px">Events (actor user-42, session s-001)</div>' + (s.ev.length ? s.ev.map(function(e){ return d6row(d6pill('event', '#5a6b86'), esc(e), false); }).join('') : '<p class="small">None.</p>') +
      (s.ctx.length ? '<div class="small" style="font-weight:700;margin:8px 0 4px">Added to session s-002 context</div>' + s.ctx.map(function(c){ return d6row(d6pill('retrieved', '#00a4a6'), esc(c), true); }).join('') : '') + '</div>';
    html += '<div><div class="small" style="font-weight:700;margin-bottom:4px">Long-term records</div>' + (s.rec.length ? s.rec.map(function(r){ return d6row(d6pill(r[0], r[2]), esc(r[1]), s.on === 'ltm' && /Munich/.test(r[1])); }).join('') : '<p class="small">None yet (extraction not run).</p>') + '</div></div>';
    el.innerHTML = html;
  }
});

/* ---------- d6s5: namespace builder ---------- */
(function(){
  var root = document.getElementById('w-ns'); if (!root) return;
  root.classList.add('wid');
  var v = {strat:'preferences', scope:'tenant', tenant:'acme', actor:'user-42', session:'s-001', slash:true};
  var html = '<div class="wh">&#9881; Namespace builder: template, resolved namespace, IAM condition</div><div class="wb"><div class="two"><div>';
  html += '<div class="rowk"><span>Strategy</span><span></span></div>' + d6sel('strat', [['preferences','User preference'],['facts','Semantic (facts)'],['summaries','Summary']], v.strat);
  html += '<div class="rowk" style="margin-top:6px"><span>Granularity</span><span></span></div>' + d6sel('scope', [['tenant','Tenant + actor'],['actor','Actor across sessions'],['session','Actor + session'],['tsession','Tenant + actor + session']], v.scope);
  html += '<div class="rowk" style="margin-top:6px"><span>Tenant (custom key tenantid, from the JWT)</span><span></span></div>' + d6sel('tenant', [['acme','acme'],['globex','globex']], v.tenant);
  html += '<div class="rowk" style="margin-top:6px"><span>actorId (JWT sub)</span><span></span></div>' + d6sel('actor', [['user-42','user-42'],['user-77','user-77']], v.actor);
  html += d6chk('slash', 'IAM value written with leading and trailing slash', v.slash);
  html += '</div><div class="nsout"></div></div></div><div class="wf">Built from the namespace docs: normalized form with one leading and one trailing slash, custom keys lowercase (up to 5 per memory), deny when the key is Null. Action names shown are the Memory API operations; check the IAM service authorization reference before you deploy.</div>';
  root.innerHTML = html;
  var out = $('.nsout', root);
  function draw(){
    var t = v.scope === 'tenant' ? '/tenant/{tenantid}/' + v.strat + '/{actorId}/' : (v.scope === 'actor' ? '/' + v.strat + '/{actorId}/' : (v.scope === 'session' ? '/' + v.strat + '/{actorId}/{sessionId}/' : '/tenant/{tenantid}/' + v.strat + '/{actorId}/{sessionId}/'));
    var r = t.replace('{tenantid}', v.tenant).replace('{actorId}', v.actor).replace('{sessionId}', v.session);
    var hasT = t.indexOf('{tenantid}') >= 0;
    var pref = hasT ? '/tenant/' + v.tenant + '/' : '/' + v.strat + '/' + v.actor + '/';
    var cond = v.slash ? pref + '*' : pref.replace(/^\//, '') + '*';
    var pol = {Version:'2012-10-17', Statement:[
      {Effect:'Allow', Action:['bedrock-agentcore:RetrieveMemoryRecords', 'bedrock-agentcore:ListMemoryRecords'], Resource:'arn:aws:bedrock-agentcore:us-east-1:<account-id>:memory/<memory-id>', Condition:{StringLike:{'bedrock-agentcore:namespace':cond}}},
      {Effect:'Deny', Action:['bedrock-agentcore:RetrieveMemoryRecords', 'bedrock-agentcore:ListMemoryRecords'], Resource:'*', Condition:{Null:{'bedrock-agentcore:namespace':'true'}}}]};
    var o = '<div class="small" style="font-weight:700">Template (namespaceTemplates)</div><code style="display:block;overflow-wrap:anywhere;margin-bottom:6px">' + esc(t) + '</code>';
    o += '<div class="small" style="font-weight:700">Resolved for this event</div><code style="display:block;overflow-wrap:anywhere;margin-bottom:6px">' + esc(r) + '</code>';
    if (hasT) o += '<p class="small">Declare <code>tenantid</code> in <code>namespaceKeys</code> with <code>allowedValues</code> ["acme", "globex"]; pass it in <code>CreateEvent</code> <code>extractionConfig.namespaceVariables</code> from the verified JWT. If it is missing, extraction is skipped (<code>NamespaceResolutionFailure</code>).</p>';
    else o += '<p class="small">No tenant level: isolation between tenants rests on actor IDs alone. Fine for one-tenant apps; for SaaS add a tenant key or use one memory per tenant.</p>';
    o += msgCard('loc', 'IAM policy for ' + (hasT ? 'tenant ' + v.tenant + '\'s agent role' : 'this user\'s scope'), 'identity policy', pol, ['bedrock-agentcore:namespace']);
    if (!v.slash) o += '<div class="callout mis fade"><b class="h">This condition never matches</b>Memory compares the normalized namespace (<code>' + esc(pref) + '...</code>). A value without the leading slash does not match, so the Allow never applies.</div>';
    out.innerHTML = o;
  }
  root.addEventListener('change', function(e){ var k = e.target.getAttribute('data-k'); if (!k) return; v[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; draw(); });
  draw();
})();

/* ---------- d6s6: where each kind of knowledge lives ---------- */
Arch('dg-know', {
  title:'Where knowledge lives: context, Memory, knowledge base (swap the knowledge base)', w:960, h:440,
  slots:{kb:{t:'Knowledge base', def:'managed', opts:[{k:'managed', t:'Managed KB', tip:'Bedrock runs the store; Gateway connector with Retrieve and AgenticRetrieveStream tools'}, {k:'s3v', t:'Own: S3 Vectors', tip:'Customer-managed; low-cost vectors, infrequent queries'}, {k:'oss', t:'Own: OpenSearch', tip:'Customer-managed; OpenSearch Serverless vector collection'}, {k:'aurora', t:'Own: Aurora', tip:'Customer-managed; pgvector in Aurora PostgreSQL'}]}},
  build:function(sel){
    var k = sel.kb, man = k === 'managed';
    var kbn = {managed:{ic:'bedrock', t:'Managed KB', s:'store, embeddings,\nreranking managed'}, s3v:{ic:'s3', t:'S3 Vectors', s:'vector bucket\n+ index'}, oss:{ic:'opensearch', t:'OpenSearch\nServerless', s:'vector collection'}, aurora:{ic:'aurora', t:'Aurora PostgreSQL', s:'pgvector table'}}[k];
    kbn.id = 'kb'; kbn.slot = 'kb'; kbn.x = 720; kbn.y = 285;
    var nodes = [
      {id:'u', x:20, y:150, ic:'users', t:'Customer'},
      {id:'ag', x:200, y:150, ic:'agentcore', t:'Agent', s:'context window\n(this step only)'},
      {id:'br', x:200, y:310, ic:'bedrock', t:'Amazon Bedrock', s:'model call'},
      {id:'mem', x:450, y:40, ic:'agentcore', t:'AgentCore Memory', s:'per-user events\nand records'},
      {id:'gw', x:450, y:285, ic:'agentcore', t:man ? 'AgentCore Gateway' : 'Retrieve API', s:man ? 'managed-kb___Retrieve' : 'bedrock-agent-runtime'},
      kbn,
      {id:'src', x:720, y:110, ic:man ? 'docs' : 's3', t:man ? 'SharePoint, S3,\nConfluence' : 'Amazon S3', s:man ? 'connectors + ACLs' : 'data source, resync'}
    ];
    var edges = [
      {a:'u', b:'ag', n:1, t:'question', lp:[92, 176]},
      {a:'ag', b:'mem', n:2, t:'retrieve this\nuser\'s records', lp:[330, 90]},
      {a:'ag', b:'gw', n:3, t:man ? 'tools/call' : 'Retrieve', lp:[330, 255]},
      {a:'gw', b:'kb', n:4, t:man ? 'hybrid search' : 'vector search', lp:[600, 300]},
      {a:'ag', b:'br', n:5, t:'prompt + retrieved\ncontext', pts:[[178, 200], [178, 336]], lp:[178, 280]},
      {a:'src', b:'kb', t:'ingest / sync', k:'log', lp:[790, 230]}
    ];
    var groups = [{x:150, y:12, w:795, h:415, t:'AWS Cloud - customer account', k:'account'}, {x:420, y:250, w:510, h:165, t:man ? 'Bedrock-managed retrieval' : 'You run the vector store', k:'box'}];
    var notes = {
      managed:['<b>Managed Knowledge Base</b> (GA Jun 2026): Bedrock runs ingestion, the store, managed embedding and reranking; search is always hybrid; agentic retrieval; 7 connectors with document ACLs.', 'Agents reach it as Gateway tools <code>Retrieve</code> and <code>AgenticRetrieveStream</code>; your app sets <code>userContext</code> for ACL filtering.'],
      s3v:['<b>S3 Vectors</b>: no servers, sub-second queries, aimed at infrequent query workloads at lower cost. 1-4,096 dimensions, float32 only, up to 1 KB custom metadata and 35 metadata keys per vector.', 'Customer-managed: no Gateway connector and no agentic retrieval; call <code>Retrieve</code> from a tool (for example a Lambda behind the gateway).'],
      oss:['<b>OpenSearch Serverless</b>: a vector collection you create (or quick-create). Supports binary vectors (with managed clusters, the only stores that do). You choose the search strategy.', 'Customer-managed: no Gateway connector; wrap <code>Retrieve</code> in a tool.'],
      aurora:['<b>Aurora PostgreSQL</b> with pgvector: useful when the data already lives in Postgres. The table columns (id, embedding, chunks, metadata) are fixed at creation and the cluster must be in the same account.', 'Customer-managed: no Gateway connector; wrap <code>Retrieve</code> in a tool.']
    }[k];
    notes.push('Memory answers "what do we know about this user"; the knowledge base answers "what do our documents say". Bedrock Guardrails on a knowledge base query does not filter the retrieved passages.');
    return {groups:groups, nodes:nodes, edges:edges, notes:notes, steps:['The customer asks a question.', 'The agent retrieves this user\'s memories (preferences, facts).', 'It retrieves passages from the knowledge base' + (man ? ' through the gateway connector.' : ' with the Retrieve API.'), 'The knowledge base runs ' + (man ? 'hybrid search with managed reranking.' : 'a vector search on your store.'), 'The model answers from the prompt plus the retrieved context.']};
  }
});

/* ---------- d6s6: memory, RAG or context? ---------- */
Chooser('w-kchoose', 'Where should this knowledge live?', {
  start:{q:'Who does the information belong to?', o:[['One user or one conversation', 'user'], ['The whole company or product', 'shared'], ['Only this step of the task', 'step']]},
  user:{q:'Must it survive after the session ends?', o:[['Yes, next week too', 'ltm'], ['No, just this conversation', 'stm']]},
  shared:{q:'Do you want to run the vector store yourselves?', o:[['No, managed is fine', 'mkb'], ['Yes, we need our own store', 'cmkb']]},
  step:{r:'<b>Context window.</b> Tool results, the current plan and the few retrieved passages for this step. Keep it small: tokens cost money on every call and accuracy drops as context grows (Day 1).'},
  ltm:{r:'<b>AgentCore Memory, long-term.</b> A strategy (user preference, semantic, summary or episodic) extracts it asynchronously into a namespace per actor (and tenant). Retrieve the top few at the start of each session.'},
  stm:{r:'<b>AgentCore Memory, short-term events</b> (or the framework\'s session manager). Raw turns per actor and session, kept as long as you set (up to 365 days).'},
  mkb:{r:'<b>Managed Knowledge Base.</b> Connectors for S3, SharePoint, Confluence, Google Drive, OneDrive and the web, document ACLs, hybrid search, agentic retrieval, and a native Gateway connector so any MCP agent can query it.'},
  cmkb:{r:'<b>Customer-managed knowledge base</b> on S3 Vectors (cheapest, infrequent queries), OpenSearch, Aurora, Neptune Analytics (GraphRAG), Pinecone, Redis or MongoDB Atlas. No Gateway connector or agentic retrieval: expose <code>Retrieve</code> as your own tool.'}
});

/* ---------- d6s7: publish -> approve -> discover -> quarantine ---------- */
Anim('a-reg', {
  title:'A record\'s life in AWS Agent Registry',
  intro:'Team A built an MCP server for invoices. Team B\'s agent needs an invoice tool. The platform team curates the registry. Press <b>Step</b>.',
  init:function(){ return {on:'pub', recs:[], found:'', q:''}; },
  steps:[
    {c:'Team A (publisher) drafts an <b>MCP</b> record: name, description, endpoint, owner. The registry validates it against the MCP schema, then the publisher submits it.', f:function(s){ s.recs.push(['invoices-mcp', 'MCP', 'submitted']); }},
    {p:'Team B searches the registry for "invoice tool" now. Do they see invoices-mcp?', c:'<b>No.</b> Consumers see approved records only.', f:function(s){ s.on = 'cons'; s.q = 'invoice tool'; s.found = '(no approved results)'; }},
    {c:'A curator reviews and <b>approves</b> it. An EventBridge event announces the change.', f:function(s){ s.on = 'cur'; s.recs[0][2] = 'approved'; s.found = ''; }},
    {c:'Team B\'s agent searches through the registry\'s MCP endpoint (hybrid search by default) and finds invoices-mcp, with its endpoint and auth details. It then calls the tool through its gateway, not through the registry.', f:function(s){ s.on = 'cons'; s.found = 'invoices-mcp (MCP) - approved'; }},
    {c:'Auto-detection adds an agent nobody registered: <code>pricing-agent</code> on AgentCore Runtime, found through AWS Organizations.', f:function(s){ s.on = 'reg'; s.recs.push(['pricing-agent', 'Agent', 'detected']); }},
    {p:'pricing-agent starts making unexpected calls. What does quarantine do?', c:'<code>QuarantineRegisteredWorkload</code>: Runtime <b>denies new calls and stops live sessions</b> of that agent. The one registry action that reaches the request path.', f:function(s){ s.on = 'rt'; s.recs[1][2] = 'quarantined'; }}
  ],
  render:function(s, el){
    var col = {submitted:'#e2680a', approved:'#159a5a', detected:'#2d6be0', quarantined:'#e5484d'};
    var html = d6lanes([['pub','Publisher','team A'],['cur','Curator','platform team'],['reg','Registry','catalog'],['cons','Consumer','team B agent'],['rt','Runtime','request path']], s.on);
    html += '<div class="two"><div><div class="small" style="font-weight:700;margin-bottom:4px">Records</div>' + (s.recs.length ? s.recs.map(function(r){ return d6row(d6pill(r[1], '#5a6b86') + d6pill(r[2], col[r[2]]), '<code>' + esc(r[0]) + '</code>', false); }).join('') : '<p class="small">Empty.</p>') + '</div>';
    html += '<div>' + (s.q ? msgCard('req', 'Search (MCP endpoint)', 'agent -> registry', {name:'search_discoverable_registry_records_paginated', arguments:{query:s.q}}, ['query']) + '<p class="small">Result: <b>' + esc(s.found || '-') + '</b></p>' : '<p class="small">No search yet.</p>') + '</div></div>';
    el.innerHTML = html;
  }
});

/* ---------- d6s8: a session budget drained by 402s ---------- */
Anim('a-pay', {
  title:'A research task pays per call: the session budget runs out',
  intro:'Your backend creates a <b>PaymentSession</b> for one task: <code>maxSpendAmount</code> 1.00, currency USD, expiry 30 minutes. A paid data API charges 0.25 per call over x402 (illustrative prices). Press <b>Step</b>.',
  init:function(){ return {spent:0, log:[]}; },
  steps:[
    {c:'The agent calls <code>GET /reports/q3</code>. The API answers <b>402 Payment Required</b> with what it wants (amount, asset, network, recipient).', f:function(s){ s.log.push(['402', 'price 0.25 USD-equivalent', '#e2680a']); }},
    {c:'The agent asks Payments to pay inside the session. Payments checks budget and expiry, gets the wallet credential from Identity, signs, and the agent retries with the payment; the API returns <b>200</b> and the report.', f:function(s){ s.spent = 0.25; s.log.push(['paid', 'signed and retried: 200 OK', '#159a5a']); }},
    {c:'Two more reports, two more payments.', f:function(s){ s.spent = 0.75; s.log.push(['paid', '/reports/q2: 200 OK', '#159a5a']); s.log.push(['paid', '/reports/q1: 200 OK', '#159a5a']); }},
    {p:'One signing fails (a wallet error). Does it use budget?', c:'<b>No.</b> A failed signing does not count against the session budget; the agent can retry.', f:function(s){ s.log.push(['failed', 'signing error: no charge', '#8a5a00']); }},
    {c:'Fourth report paid: the session has spent 1.00 of 1.00.', f:function(s){ s.spent = 1.00; s.log.push(['paid', '/reports/q4: 200 OK', '#159a5a']); }},
    {p:'The model decides it needs one more report. What happens?', c:'<b>Refused</b>: the budget is used up. The model cannot raise it; only your backend can start a new session. The same happens when the session expires.', f:function(s){ s.log.push(['refused', 'budget exhausted', '#e5484d']); s.done = true; }}
  ],
  render:function(s, el){
    var pct = Math.round(s.spent * 100);
    var html = '<div style="height:18px;border-radius:9px;background:var(--card);border:1px solid var(--line2);overflow:hidden;margin-bottom:6px"><div style="height:100%;width:' + pct + '%;background:' + (pct >= 100 ? '#e5484d' : '#ff9900') + '"></div></div>';
    html += '<div class="meter"><div>Spent <b>' + s.spent.toFixed(2) + ' / 1.00 USD</b></div><div>Payments <b>' + s.log.filter(function(l){ return l[0] === 'paid'; }).length + '</b></div><div>Session <b>' + (s.done ? 'budget exhausted' : 'active') + '</b></div></div>';
    html += s.log.map(function(l, i){ return d6row(d6pill(l[0], l[2]), esc(l[1]), i === s.log.length - 1); }).join('');
    el.innerHTML = html;
  }
});

/* ---------- d6s8: payments architecture, swap the connector ---------- */
Arch('dg-pay', {
  title:'AgentCore Payments: swap the connector', w:960, h:420,
  slots:{con:{t:'Connector', def:'cdp', opts:[{k:'cdp', t:'Coinbase CDP', tip:'x402 wallet; needs an AWS Marketplace subscription'}, {k:'privy', t:'Stripe Privy', tip:'Embedded wallet; x402 or MPP'}, {k:'billing', t:'AWS Billing', tip:'Pays AWS Marketplace x402 sellers on your AWS bill; at most one'}, {k:'commerce', t:'Agentic commerce', tip:'The agent sells through Stripe, PayPal or Amazon Pay; buyer approval'}]}},
  build:function(sel){
    var k = sel.con, com = k === 'commerce';
    var con = {cdp:{ab:'CDP', col:'#0052ff', t:'Coinbase CDP', s:'wallet per chain'}, privy:{ab:'PRV', col:'#635bff', t:'Stripe Privy', s:'embedded wallet'}, billing:{ic:'marketplace', t:'AWS Billing', s:'Marketplace sellers'}, commerce:{ab:'PSP', col:'#635bff', t:'Your Stripe, PayPal\nor Amazon Pay', s:'USD or EUR'}}[k];
    con.id = 'con'; con.slot = 'con'; con.x = 620; con.y = 175;
    var nodes = [
      {id:'u', x:20, y:175, ic:com ? 'user' : 'users', t:com ? 'Buyer' : 'Analyst', s:com ? 'approves checkout' : 'starts a task'},
      {id:'ag', x:200, y:175, ic:'agentcore', t:'Agent on Runtime', s:'AgentCorePaymentsPlugin'},
      {id:'pm', x:410, y:175, ic:'agentcore', t:'PaymentManager', s:com ? 'PaymentIntent' : 'PaymentSession\n(budget, expiry)'},
      {id:'id', x:410, y:325, ic:'agentcore', t:'AgentCore Identity', s:'payment credentials'},
      {id:'cw', x:220, y:325, ic:'cloudwatch', t:'CloudWatch', s:'logs, spans'},
      con,
      {id:'m', x:850, y:175, ab:com ? 'SHOP' : '402', col:com ? '#159a5a' : '#e2680a', t:com ? 'Your store' : 'Paid API', s:com ? 'order captured' : 'answers HTTP 402'}
    ];
    var edges = com ? [
      {a:'u', b:'ag', n:1, t:'"buy this"', lp:[90, 201]},
      {a:'ag', b:'pm', n:2, t:'create intent'},
      {a:'pm', b:'u', n:3, t:'buyer approval\n(valid 15 min)', k:'token', pts:[[436, 140], [46, 140]], lp:[240, 128]},
      {a:'pm', b:'id', n:4, t:'provider\ncredential', k:'token', lp:[436, 290]},
      {a:'pm', b:'con', n:5, t:'checkout', lp:[490, 190]},
      {a:'con', b:'m', n:6, t:'capture', lp:[738, 188]},
      {a:'pm', b:'cw', t:'logs', k:'log', lp:[330, 285]}
    ] : [
      {a:'u', b:'ag', n:1, t:'task', lp:[96, 201]},
      {a:'ag', b:'m', n:2, t:'GET -> 402', pts:[[226, 130], [876, 130]], lp:[560, 118]},
      {a:'ag', b:'pm', n:3, t:'pay in session'},
      {a:'pm', b:'id', n:4, t:'wallet\ncredential', k:'token', lp:[436, 290]},
      {a:'pm', b:'con', n:5, t:'sign (x402\nor MPP)', lp:[488, 186]},
      {a:'ag', b:'m', n:6, t:'retry with payment\n-> 200', pts:[[226, 260], [876, 260]], lp:[700, 280]},
      {a:'pm', b:'cw', t:'logs', k:'log', lp:[330, 285]}
    ];
    var groups = [{x:150, y:12, w:k === 'billing' ? 560 : 400, h:400, t:'AWS Cloud - customer account', k:'account'}];
    if (k !== 'billing') groups.push({x:570, y:150, w:160, h:130, t:'Provider', k:'ext'});
    groups.push({x:790, y:150, w:160, h:130, t:com ? 'Your shop' : 'Seller', k:'ext'});
    var notes = {
      cdp:['<b>Coinbase CDP</b>: an embedded crypto wallet (one instrument per chain); requires an AWS Marketplace subscription. Pays x402 (<code>exact</code>, or <code>upto</code> for metered calls).', 'Spend capped by the session\'s <code>maxSpendAmount</code>; the wallet provider charges per operation (pricing page example: $0.005 per op).'],
      privy:['<b>Stripe Privy</b>: an embedded wallet; creating the instrument is free (pricing page). Pays x402 or MPP.', 'Same session cap and Identity-held credentials.'],
      billing:['<b>AWS Billing</b> connector (at most one per manager): pays AWS Marketplace x402 sellers and the charge appears on your AWS bill; uses a Marketplace service-linked role.', 'Session spend limits apply to AWS Billing payments too.'],
      commerce:['<b>Agentic commerce</b> (Nov 2026): your shopping agent checks out through your own Stripe, PayPal or Amazon Pay account, USD or EUR, in 5 Regions.', 'Session spend limits do not cover commerce intents: the buyer approval widget (a signed mandate valid 15 minutes) does. No AgentCore fee.']
    }[k];
    return {groups:groups, nodes:nodes, edges:edges, notes:notes,
      steps:com ? ['The buyer asks the agent to buy.', 'The agent creates a payment intent.', 'The buyer approves in the approval widget.', 'Payments gets the provider credential from Identity.', 'It checks out with the provider.', 'The order is captured.'] :
        ['A user starts a research task.', 'The agent calls the paid API and gets HTTP 402.', 'It asks Payments to pay inside the task\'s session.', 'Payments gets the wallet credential from Identity.', 'It signs the payment through ' + con.t.replace('\n', ' ') + '.', 'The agent retries with the payment and gets 200.']};
  }
});

/* ---------- d6s9: the whole platform, swap compute and sign-in ---------- */
Arch('dg-stack', {
  title:'The platform together: swap the compute and the sign-in', w:960, h:470,
  slots:{cmp:{t:'Compute', def:'runtime', opts:[{k:'runtime', t:'AgentCore Runtime', tip:'microVM per session, up to 8 h'}, {k:'harness', t:'AgentCore Harness', tip:'Configuration-defined loop'}, {k:'fargate', t:'ECS on Fargate', tip:'Your containers'}, {k:'eks', t:'Amazon EKS', tip:'Your Kubernetes'}, {k:'lambda', t:'AWS Lambda', tip:'15-minute invocations'}]},
         idp:{t:'Sign-in', def:'cognito', opts:[{k:'cognito', t:'Amazon Cognito', tip:'In your account'}, {k:'okta', t:'Okta', tip:'Outside AWS'}, {k:'entra', t:'Microsoft Entra ID', tip:'Outside AWS'}]}},
  build:function(sel){
    var c = sel.cmp, p = sel.idp, ext = p !== 'cognito';
    var cmp = {runtime:{ic:'agentcore', t:'AgentCore Runtime', s:'agent code'}, harness:{ic:'agentcore', t:'AgentCore Harness', s:'model + tools config'}, fargate:{ic:'fargate', t:'ECS on Fargate', s:'agent container'}, eks:{ic:'eks', t:'Amazon EKS', s:'agent pod'}, lambda:{ic:'lambda', t:'AWS Lambda', s:'agent function'}}[c];
    cmp.id = 'c'; cmp.slot = 'cmp'; cmp.x = 250; cmp.y = 200;
    var idp = {cognito:{ic:'cognito', t:'Amazon Cognito'}, okta:{ab:'OKTA', col:'#00297a', t:'Okta'}, entra:{ab:'ENTRA', col:'#0078d4', t:'Entra ID'}}[p];
    idp.id = 'idp'; idp.slot = 'idp'; idp.s = 'OIDC, JWT'; idp.x = ext ? 40 : 250; idp.y = ext ? 50 : 60;
    var nodes = [
      {id:'u', x:40, y:220, ic:'users', t:'Users'}, idp, cmp,
      {id:'br', x:250, y:360, ic:'bedrock', t:'Amazon Bedrock', s:'models'},
      {id:'gw', x:480, y:200, ic:'agentcore', t:'Gateway + Policy', s:'tools, rules'},
      {id:'idn', x:480, y:360, ic:'agentcore', t:'Identity', s:'WAT, vault'},
      {id:'mem', x:480, y:60, ic:'agentcore', t:'Memory', s:'per user'},
      {id:'lam', x:700, y:200, ic:'lambda', t:'Tools', s:'Lambda, OpenAPI'},
      {id:'kb', x:700, y:360, ic:'bedrock', t:'Managed KB', s:'documents'},
      {id:'reg', x:640, y:60, ab:'REG', col:'#5a6b86', t:'Agent Registry', s:'catalog (off path)'},
      {id:'cw', x:765, y:60, ic:'cloudwatch', t:'CloudWatch', s:'logs, traces'},
      {id:'saas', x:870, y:280, ab:'SaaS', col:'#00a1e0', t:'SaaS API', s:'as the user'}
    ];
    var edges = [
      {a:'u', b:'idp', n:1, t:'sign in', pts:ext ? [[22, 246], [22, 76]] : null, lp:ext ? [22, 170] : [160, 130]},
      {a:'u', b:'c', n:2, t:'JWT'},
      {a:'c', b:'br', n:3, t:'SigV4 + role'},
      {a:'c', b:'mem', n:4, t:'events, records', lp:[380, 120]},
      {a:'c', b:'gw', n:5, t:'MCP + JWT'},
      {a:'gw', b:'lam', n:6, t:'policy checked', lp:[598, 212]},
      {a:'gw', b:'idn', n:7, t:'credentials', k:'token', lp:[530, 310]},
      {a:'gw', b:'kb', n:8, t:'Retrieve', lp:[620, 300]},
      {a:'gw', b:'saas', n:9, t:'OBO / 3LO token', pts:[[506, 160], [896, 160]], lp:[566, 160]},
      {a:'c', b:'cw', t:'OTel', k:'log', pts:[[276, 180], [791, 180]], lp:[740, 170]}
    ];
    var groups = [{x:ext ? 170 : 15, y:12, w:ext ? 655 : 810, h:445, t:'AWS Cloud - customer account', k:'account'}, {x:840, y:250, w:115, h:120, t:'SaaS', k:'ext'}];
    if (ext) groups.push({x:10, y:12, w:150, h:130, t:'Corporate IdP', k:'corp'});
    if (c === 'fargate' || c === 'eks') groups.push({x:205, y:170, w:150, h:120, t:'VPC', k:'vpc'});
    var cn = {
      runtime:'<b>Runtime</b>: one microVM per session, JWT authorizer turns the user\'s token into a WAT automatically, bypass protection keeps calls going through the gateway.',
      harness:'<b>Harness</b>: no agent code; model, tools (including this gateway), skills and memory are configuration. Memory is on by default. Same Gateway, Identity and Policy.',
      fargate:'<b>ECS on Fargate</b>: your container serves many users; you get the WAT yourself (JWT path) and route users to their sessions. Gateway, Memory and Identity work the same; Identity is billed per request outside Runtime.',
      eks:'<b>EKS</b>: as Fargate, plus Kubernetes you operate. Registry can auto-detect Deployments labelled <code>agent-registry.amazonaws.com/workload-type</code>.',
      lambda:'<b>Lambda</b>: short, stateless turns (15-minute limit). Keep conversation state in Memory; call the gateway and Identity the same way.'
    }[c];
    var pn = {cognito:'<b>Cognito</b> in your account issues the JWT for both the agent and the gateway authorizers.', okta:'<b>Okta</b> outside AWS: only its discovery URL and allowed clients are configured on the authorizers; outbound SaaS access by 3LO or token exchange.', entra:'<b>Entra ID</b> outside AWS: OBO through the preconfigured <code>MicrosoftOauth2</code> provider reaches Microsoft APIs without a new consent.'}[p];
    return {groups:groups, nodes:nodes, edges:edges, notes:[cn, pn, 'Policy enforces only on gateway traffic; the registry is off the request path; every hop has its own token.'],
      steps:['Users sign in at ' + idp.t + '.', 'The app calls the agent on ' + cmp.t + ' with the JWT.', 'Model calls go to Bedrock, signed with the agent\'s role.', 'Memory stores events and returns this user\'s records.', 'Tool calls go to the gateway over MCP with a token.', 'The policy engine checks each call before the target runs.', 'The gateway gets each target\'s credential from Identity.', 'Documents come from the Managed Knowledge Base connector.', 'SaaS calls carry a token for this user (OBO or 3LO), never the original JWT.']};
  }
});
