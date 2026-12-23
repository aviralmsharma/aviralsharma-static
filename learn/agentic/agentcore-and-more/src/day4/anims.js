/* ===================== DAY 4 ANIMATIONS, DIAGRAMS, WIDGETS ===================== */
function d4lanes(names, on){ return '<div class="lanes" style="grid-template-columns:repeat(' + names.length + ',minmax(0,1fr))">' + names.map(function(n){ return '<div class="lane' + (on === n[0] ? ' on' : '') + '">' + n[1] + '<small>' + n[2] + '</small></div>'; }).join('') + '</div>'; }
function d4pill(t, col, txt){ return '<span style="display:inline-block;background:' + col + ';color:' + (txt || '#fff') + ';font-weight:700;font-size:.74rem;padding:2px 7px;border-radius:5px;margin:1px 2px">' + t + '</span>'; }
function d4row(a, b, on){ return '<div class="fade" style="display:flex;gap:8px;align-items:baseline;padding:3px 8px;margin:2px 0;border-radius:6px;font-size:.84rem;' + (on ? 'background:rgba(255,153,0,.16);outline:1px solid #ff9900' : 'background:var(--card)') + '">' + a + '<span style="flex:1;min-width:0;overflow-wrap:anywhere">' + b + '</span></div>'; }
function d4seq(list){ return list.map(function(x, i){ return d4row('<span class="small" style="white-space:nowrap"><b>' + esc(x[0]) + '</b> &#8594; <b>' + esc(x[1]) + '</b></span>', '<code>' + esc(x[2]) + '</code>', i === list.length - 1); }).join(''); }
function d4col(title, body){ return '<div style="min-width:0"><div class="small" style="font-weight:700;margin-bottom:4px">' + title + '</div>' + body + '</div>'; }
var D4C = {mcp:'#e2680a', a2a:'#2d6be0', agui:'#159a5a', pay:'#e5484d', grey:'#5a6b86', teal:'#00a4a6'};

/* ---------- d4s1: the protocol map ---------- */
Arch('dg-protomap', {
  title:'One agent system, one protocol per edge', w:960, h:470,
  slots:{host:{t:'Orchestrator runs on', def:'agentcore', opts:[{k:'agentcore', t:'AgentCore Runtime', tip:'Serves HTTP, MCP, A2A and AG-UI contracts; Day 5'}, {k:'fargate', t:'ECS on Fargate', tip:'You run the endpoints, load balancer and auth'}, {k:'eks', t:'Amazon EKS', tip:'Kubernetes you operate'}]}},
  build:function(sel){
    var h = sel.host;
    var orch = {agentcore:{ic:'agentcore', t:'Orchestrator', s:'AgentCore Runtime'}, fargate:{ic:'fargate', t:'Orchestrator', s:'ECS on Fargate'}, eks:{ic:'eks', t:'Orchestrator', s:'Amazon EKS pod'}}[h];
    orch.id = 'o'; orch.x = 360; orch.y = 200; orch.slot = 'host';
    var nodes = [
      {id:'u', x:30, y:200, ic:'users', t:'Users'},
      {id:'w', x:180, y:200, ic:'app', t:'Web app', s:'React UI'},
      orch,
      {id:'br', x:170, y:60, ic:'bedrock', t:'Amazon Bedrock', s:'model calls'},
      {id:'gw', x:560, y:110, ic:'agentcore', t:'AgentCore Gateway', s:'one MCP server'},
      {id:'lm', x:470, y:300, ic:'lambda', t:'Lambda tools', s:'behind Gateway'},
      {id:'sk', x:360, y:360, ic:'s3', t:'Skills folder', s:'S3 or Git'},
      {id:'sa', x:845, y:50, ab:'MCP', col:D4C.grey, t:'SaaS MCP server', s:'OAuth 2.1'},
      {id:'pa', x:845, y:200, ab:'A2A', col:D4C.a2a, t:'Partner agent', s:'Agent Card'},
      {id:'pp', x:845, y:350, ab:'402', col:D4C.pay, t:'Paid data API', s:'x402 or MPP'}
    ];
    var edges = [
      {a:'u', b:'w', n:1, t:'HTTPS'},
      {a:'w', b:'o', n:2, t:'AG-UI\nSSE / WebSocket', lp:[282, 196]},
      {a:'o', b:'br', n:3, t:'Converse\nSigV4 + role', lp:[283, 150]},
      {a:'o', b:'gw', n:4, t:'MCP', lp:[470, 168]},
      {a:'gw', b:'lm', n:5, t:'invoke', lp:[526, 262]},
      {a:'gw', b:'sa', n:6, t:'MCP (OAuth)', lp:[730, 100]},
      {a:'o', b:'pa', n:7, t:'A2A 1.0', lp:[680, 226]},
      {a:'o', b:'pp', n:8, t:'x402 / MPP', lp:[700, 323]},
      {a:'sk', b:'o', t:'loads SKILL.md', k:'log', lp:[430, 320]}
    ];
    var groups = [{x:130, y:20, w:620, h:435, t:'AWS Cloud - customer account', k:'account'}, {x:770, y:20, w:178, h:435, t:'Outside AWS', k:'ext'}];
    var notes = {
      agentcore:['<b>AgentCore Runtime</b> serves each protocol on a documented contract: HTTP and AG-UI on port 8080 (<code>/invocations</code>, <code>/ws</code>), MCP on 8000 (<code>/mcp</code>), A2A on 9000 (<code>/</code> plus the Agent Card). Inbound auth is SigV4 or an OAuth JWT authorizer (Day 5).', 'The orchestrator calls Bedrock with its execution role, Gateway with SigV4 or a JWT, and the partner with credentials from AgentCore Identity (Day 6).'],
      fargate:['<b>ECS on Fargate</b>: the same protocols, but you build the endpoints: a load balancer for the SSE stream, a JWT check for MCP and A2A callers, and the Agent Card route. Task role signs the Bedrock calls.', 'Streams need idle timeouts long enough for a run; stateless MCP 2026-07-28 removes the need for sticky sessions on the MCP side.'],
      eks:['<b>EKS</b>: as Fargate, plus Kubernetes ingress, service mesh and pod identity that you operate. Pick it when the platform team already runs agents on Kubernetes.', 'Partners see only your A2A endpoint and card; how the agent is hosted is invisible to them.']
    }[h];
    notes.push('Edges, not products, choose the protocol: tools = MCP, other agents = A2A, the user interface = AG-UI, paid resources = x402 or MPP. Skills are files the agent reads, not a wire protocol.');
    return {groups:groups, nodes:nodes, edges:edges, notes:notes,
      steps:['A user opens the web app.', 'The app starts a run and receives an AG-UI event stream: text deltas, tool cards, approvals.', 'Each model call goes to Bedrock, signed with the role (SigV4).', 'The orchestrator lists and calls tools on AgentCore Gateway over MCP.', 'Gateway runs the Lambda target and maps it to an MCP tool.', 'Gateway also aggregates a SaaS vendor\'s MCP server, with OAuth to that vendor.', 'For billing questions the orchestrator hands a task to the partner\'s agent over A2A and waits for an artifact.', 'A paid market-data API answers 402; the agent pays per call with x402 or MPP inside a budget.']};
  }
});

/* ---------- d4s1: which protocol here? ---------- */
(function(){
  var root = document.getElementById('w-protoquiz'); if (!root) return;
  root.classList.add('wid');
  var OPTS = ['MCP', 'A2A', 'AG-UI', 'x402 / MPP', 'Skill', 'AGENTS.md', 'ACP'];
  var Q = [
    ['Claude Desktop and your Strands agent should both query your company\'s ticket system.', 'MCP', 'An MCP server for the ticket system works with every MCP host. The host decides when to call each tool.'],
    ['Your travel agent hands "book flights for 12 people" to an airline\'s own booking agent and waits for a confirmation.', 'A2A', 'A whole task to an independent agent you cannot see inside: Agent Card, task states, artifact.'],
    ['The React app shows the agent\'s answer as it is written, and a card while a tool runs.', 'AG-UI', 'TEXT_MESSAGE_CONTENT deltas and TOOL_CALL_* events, over SSE or WebSocket.'],
    ['A research agent pays $0.002 per request to a market-data API it has no account with.', 'x402 / MPP', 'The API answers 402 with a price; the agent retries with a signed payment.'],
    ['Every coding agent in the repository should run npm test before committing and follow the style guide.', 'AGENTS.md', 'Always-on project rules for coding agents, in plain Markdown at the repo root.'],
    ['A 40-step month-end close procedure with a reconciliation script, used twice a month.', 'Skill', 'Long, occasional know-how: only its description sits in context until it is needed.'],
    ['A shopping assistant inside ChatGPT checks out at your store, and you stay the merchant of record.', 'ACP', 'The Agentic Commerce Protocol from Stripe and OpenAI.']
  ];
  var ans = {};
  function draw(){
    var ok = Object.keys(ans).filter(function(k){ return ans[k] === Q[k][1]; }).length;
    var html = '<div class="wh">&#10148; Which protocol belongs here?</div><div class="wb"><p class="small">Pick one per scenario. Score: <b class="pqscore">' + ok + ' / ' + Q.length + '</b></p>';
    html += Q.map(function(q, i){
      var a = ans[i], right = a === q[1];
      return '<div class="pq" data-i="' + i + '" style="border:1px solid var(--line2);border-radius:10px;padding:8px 10px;margin:6px 0;background:var(--card)"><div style="font-size:.9rem;margin-bottom:6px"><b>' + (i + 1) + '.</b> ' + esc(q[0]) + '</div><div style="display:flex;gap:6px;flex-wrap:wrap">' +
        OPTS.map(function(o){ var cls = 'btn sm' + (a === o ? (right ? ' pri' : '') : ''); var st = a === o && !right ? ' style="outline:2px solid #e5484d"' : ''; return '<button class="' + cls + '" data-q="' + i + '" data-o="' + esc(o) + '"' + st + '>' + esc(o) + '</button>'; }).join('') + '</div>' +
        (a ? '<div class="small fade pqfb" style="margin-top:6px">' + (right ? '<b style="color:#159a5a">Right.</b> ' : '<b style="color:#e5484d">Not quite: ' + esc(q[1]) + '.</b> ') + esc(q[2]) + '</div>' : '') + '</div>';
    }).join('');
    html += '<div style="margin-top:8px"><button class="btn sm" data-reset="1">Reset</button></div></div>';
    root.innerHTML = html;
    $$('[data-q]', root).forEach(function(b){ b.onclick = function(){ ans[+b.getAttribute('data-q')] = b.getAttribute('data-o'); draw(); }; });
    $('[data-reset]', root).onclick = function(){ ans = {}; draw(); };
  }
  draw();
})();

/* ---------- d4s2: one tool call over MCP ---------- */
Anim('a-mcpflow', {
  title:'One MCP tool call, from tool list to model answer',
  intro:'A Strands agent (the host) has one MCP client connected to an Orders MCP server over Streamable HTTP. The user asks: "Is order 123 refundable?" Press <b>Step</b>.',
  init:function(){ return {on:'', seq:[], card:null}; },
  steps:[
    {c:'The client learns what the server offers. On 2026-07-28 it may send <code>server/discover</code>; on 2025-era servers this was the <code>initialize</code> handshake (<a href="#d4s3">MCP 2026-07-28: stateless MCP</a>).', f:function(s){ s.on = 'cl'; s.seq.push(['client', 'server', 'server/discover']); s.card = ['req', 'Request', 'client -> server', {jsonrpc:'2.0', id:1, method:'server/discover', params:{_meta:{'io.modelcontextprotocol/protocolVersion':'2026-07-28'}}}, ['method']]; }},
    {c:'<code>tools/list</code> returns each tool\'s name, description, input schema and annotations. The host can cache the list (<code>ttlMs</code>).', f:function(s){ s.on = 'sv'; s.seq.push(['server', 'client', 'tools/list result']); s.card = ['res', 'Result', 'server -> client', {resultType:'complete', tools:[{name:'get_order', description:'Look up one order by id. Returns status, amount, days since delivery.', inputSchema:{type:'object', properties:{order_id:{type:'string'}}, required:['order_id']}, annotations:{readOnlyHint:true}}]}, ['name', 'description']]; }},
    {c:'The host puts the tool definitions into the model request with the user\'s question. The MCP server is not involved in this step.', f:function(s){ s.on = 'h'; s.seq.push(['host', 'model', 'messages + tool definitions']); s.card = ['loc', 'Model request (excerpt)', 'host -> Bedrock', {toolConfig:{tools:[{toolSpec:{name:'get_order'}}]}, messages:[{role:'user', content:[{text:'Is order 123 refundable?'}]}]}, ['toolSpec']]; }},
    {p:'The model wants the order. Who sends tools/call to the MCP server: the model, or the host\'s client?', c:'The <b>client</b>. The model only returns a tool request; the host checks it (permissions, hooks, policy) and its client sends <code>tools/call</code>.', f:function(s){ s.on = 'cl'; s.seq.push(['model', 'host', 'toolUse get_order']); s.seq.push(['client', 'server', 'tools/call get_order']); s.card = ['req', 'Request', 'client -> server', {jsonrpc:'2.0', id:2, method:'tools/call', params:{name:'get_order', arguments:{order_id:'123'}}}, ['name', 'arguments']]; }},
    {c:'The server validates the input, runs the tool and returns <code>content</code> (and <code>structuredContent</code> if it has an output schema) with <code>isError: false</code>.', f:function(s){ s.on = 'sv'; s.seq.push(['server', 'client', 'tools/call result']); s.card = ['res', 'Result', 'server -> client', {resultType:'complete', content:[{type:'text', text:'{"status":"delivered","amount":49.0,"days_ago":12}'}], structuredContent:{status:'delivered', amount:49.0, days_ago:12}, isError:false}, ['structuredContent', 'isError']]; }},
    {c:'The host sends the result back to the model as a tool result; the model answers: "Yes, order 123 was delivered 12 days ago, inside the 30-day window." One tool call, two MCP requests after discovery.', f:function(s){ s.on = 'h'; s.seq.push(['host', 'model', 'toolResult']); s.card = null; s.done = true; }}
  ],
  render:function(s, el){
    var html = d4lanes([['h','Host + model','Strands agent, Bedrock'],['cl','MCP client','one per server'],['sv','MCP server','Orders, /mcp']], s.on);
    html += '<div class="two">' + d4col('Messages so far', s.seq.length ? d4seq(s.seq) : '<p class="small">None yet.</p>') + '<div style="min-width:0">' + (s.card ? msgCard(s.card[0], s.card[1], s.card[2], s.card[3], s.card[4], 'fade') : (s.done ? '<div class="callout tip fade"><b class="h">Answer</b>"Yes, order 123 was delivered 12 days ago, inside the 30-day refund window."</div>' : '<p class="small">The current message appears here.</p>')) + '</div></div>';
    el.innerHTML = html;
  }
});

/* ---------- d4s2: message inspector ---------- */
(function(){
  var root = document.getElementById('w-mcpinspect'); if (!root) return;
  root.classList.add('wid');
  var M = [
    {k:'list', t:'tools/list result', dir:'server -> client', kind:'res', hl:['name', 'description', 'inputSchema', 'annotations'], body:{jsonrpc:'2.0', id:2, result:{resultType:'complete', tools:[{name:'search_orders', title:'Order search', description:'Search a customer\'s orders by status or date. Returns at most 10 per page.', inputSchema:{type:'object', properties:{customer_id:{type:'string'}, status:{type:'string', enum:['open', 'delivered', 'refunded']}, cursor:{type:'string'}}, required:['customer_id'], additionalProperties:false}, annotations:{readOnlyHint:true, openWorldHint:false}}], nextCursor:'eyJwYWdlIjoyfQ'}},
      notes:['<code>tools</code> is paginated with <code>nextCursor</code>; the order is deterministic in 2026-07-28.', '<code>additionalProperties: false</code> rejects arguments the schema does not name.', 'Annotations are hints from the server; untrusted unless you trust the server.']},
    {k:'call', t:'tools/call request', dir:'client -> server', kind:'req', hl:['method', 'name', 'arguments'], body:{jsonrpc:'2.0', id:3, method:'tools/call', params:{name:'search_orders', arguments:{customer_id:'c-4411', status:'delivered'}}},
      notes:['<code>id</code> pairs the request with its result.', 'Over Streamable HTTP the same call also carries the headers <code>Mcp-Method: tools/call</code> and <code>Mcp-Name: search_orders</code>, and <code>_meta</code> with the protocol version.']},
    {k:'struct', t:'result with structuredContent', dir:'server -> client', kind:'res', hl:['structuredContent', 'isError'], body:{jsonrpc:'2.0', id:3, result:{resultType:'complete', content:[{type:'text', text:'[{"order":"123","status":"delivered","amount":49.0}]'}], structuredContent:[{order:'123', status:'delivered', amount:49.0}], isError:false}},
      notes:['<code>structuredContent</code> must match the tool\'s <code>outputSchema</code> when one is declared; clients SHOULD validate it.', 'The same JSON as text keeps older clients working.', 'Not the same thing as model "structured outputs": this is data the server produced.']},
    {k:'err', t:'tool execution error', dir:'server -> client', kind:'res', hl:['isError', 'text'], body:{jsonrpc:'2.0', id:4, result:{resultType:'complete', content:[{type:'text', text:'Unknown status "shipped". Use one of: open, delivered, refunded.'}], isError:true}},
      notes:['A <b>result</b>, not a JSON-RPC error: the model sees it and can retry with a valid value.', 'Use it for input validation, API failures and business-rule refusals (<a href="#d4s10">Designing tools agents use well</a>).']},
    {k:'proto', t:'protocol error', dir:'server -> client', kind:'res', hl:['error', 'code'], body:{jsonrpc:'2.0', id:5, error:{code:-32602, message:'Unknown tool: search_order'}},
      notes:['Unknown tool or a malformed request: a JSON-RPC <code>error</code>. Clients MAY show it to the model; it is less likely to help.']},
    {k:'res', t:'resources/read', dir:'client -> server', kind:'req', hl:['method', 'uri'], body:{jsonrpc:'2.0', id:6, method:'resources/read', params:{uri:'orders://c-4411/summary'}},
      notes:['Resources are data addressed by URI that the <b>application</b> chooses to read and attach, for example a file the user picked.', 'A missing resource returns -32602 in 2026-07-28 (it was -32002).']},
    {k:'prompt', t:'prompts/get', dir:'client -> server', kind:'req', hl:['method', 'name', 'arguments'], body:{jsonrpc:'2.0', id:7, method:'prompts/get', params:{name:'refund_reply', arguments:{order_id:'123'}}},
      notes:['Prompts are templates the <b>user</b> selects (often as a slash command); the server returns messages to send to the model.']}
  ];
  var cur = 'list';
  function draw(){
    var m = M.filter(function(x){ return x.k === cur; })[0];
    root.innerHTML = '<div class="wh">&#10148; MCP message inspector</div><div class="wb"><div class="mxf">' + M.map(function(x){ return '<button data-k="' + x.k + '" class="' + (x.k === cur ? 'on' : '') + '">' + esc(x.t) + '</button>'; }).join('') + '</div>' +
      '<div class="two"><div style="min-width:0">' + msgCard(m.kind, m.t, m.dir, m.body, m.hl) + '</div><div style="min-width:0"><b class="small">What to notice</b><ul class="small">' + m.notes.map(function(n){ return '<li>' + n + '</li>'; }).join('') + '</ul></div></div></div>';
    $$('[data-k]', root).forEach(function(b){ b.onclick = function(){ cur = b.getAttribute('data-k'); draw(); }; });
  }
  draw();
})();

/* ---------- d4s3: stateful 2025 vs stateless 2026-07-28 ---------- */
Anim('a-mcpold', {
  title:'The same client, two spec versions: 2025-11-25 (stateful) vs 2026-07-28 (stateless)',
  intro:'Both columns do the same job: connect, list tools, call one tool, behind a load balancer with two server instances. Press <b>Step</b>.',
  init:function(){ return {L:[], R:[], rt:[0, 0], note:''}; },
  steps:[
    {c:'Connect. 2025: the client must send <code>initialize</code> first. 2026: nothing is required; the client may call <code>server/discover</code> once and cache it.', f:function(s){ s.L.push(['POST initialize', 'protocolVersion, capabilities, clientInfo']); s.R.push(['POST server/discover (optional)', 'supportedVersions, capabilities, ttlMs 3600000']); s.rt[0]++; s.rt[1]++; }},
    {c:'2025: the server answers with its capabilities and an <code>Mcp-Session-Id</code> header; the client sends <code>notifications/initialized</code>. 2026: no session is created.', f:function(s){ s.L.push(['<- Mcp-Session-Id: 7f3a...', 'instance A remembers the session']); s.L.push(['POST notifications/initialized', 'HTTP 202']); s.rt[0]++; s.R.push(['(no session)', 'each request carries _meta']); }},
    {c:'List tools. 2025: the request carries the session header. 2026: it carries <code>MCP-Protocol-Version</code>, <code>Mcp-Method</code> and the <code>_meta</code> block, nothing else.', f:function(s){ s.L.push(['POST tools/list', 'Mcp-Session-Id: 7f3a...']); s.R.push(['POST tools/list', 'MCP-Protocol-Version + Mcp-Method + _meta']); s.rt[0]++; s.rt[1]++; }},
    {p:'The load balancer sends the next tools/call to instance B, which has never seen this client. What happens in each column?', c:'2025: instance B does not know session <code>7f3a...</code>; you need sticky routing or a shared session store, or the client must start over. 2026: instance B answers normally, because the request is self-contained.', f:function(s){ s.L.push(['POST tools/call -> instance B', 'unknown session: sticky routing or a shared store needed']); s.R.push(['POST tools/call -> instance B', 'answered: resultType complete']); s.rt[0]++; s.rt[1]++; s.lb = true; }},
    {c:'The tool needs the user\'s GitHub login. 2025: the server sends its own <code>elicitation/create</code> request to the client over the open session. 2026: the server returns <code>resultType: "input_required"</code> and the client retries (MRTR, next animation).', f:function(s){ s.L.push(['server -> client elicitation/create', 'needs the session channel']); s.R.push(['<- input_required', 'client retries with inputResponses']); }},
    {c:'Round trips before the first useful tool result, in this example: <b>4</b> on 2025-11-25 (initialize, initialized, tools/list, tools/call) vs <b>2-3</b> on 2026-07-28 (tools/list, tools/call, optional discover). Fewer moving parts, and any instance can serve any request.', f:function(s){ s.done = true; }}
  ],
  render:function(s, el){
    var col = function(t, rows, n, warn){ return '<div style="min-width:0"><div class="small" style="font-weight:700;margin-bottom:4px">' + t + ' <span class="small">(requests: ' + n + ')</span></div>' + (rows.length ? rows.map(function(r, i){ return d4row(d4pill(i + 1, warn && i === 3 ? D4C.pay : D4C.grey), '<code>' + esc(r[0]) + '</code> <span class="small">' + esc(r[1]) + '</span>', i === rows.length - 1 && !s.done); }).join('') : '<p class="small">-</p>') + '</div>'; };
    el.innerHTML = '<div class="two">' + col('2025-11-25: initialize + session', s.L, s.rt[0], s.lb) + col('2026-07-28: stateless', s.R, s.rt[1], false) + '</div>' +
      (s.done ? '<div class="callout tip fade"><b class="h">Migration rule</b>Servers answer both eras for now (the Python SDK v2 does this from one app); clients probe <code>server/discover</code> and fall back to <code>initialize</code>.</div>' : '');
  }
});

/* ---------- d4s3: MRTR elicitation ---------- */
Anim('a-mrtr', {
  title:'MRTR: the server needs the user\'s input, without a session',
  intro:'A <code>create_issue</code> tool needs the user\'s GitHub username first. The JSON follows the 2026-07-28 tools and MRTR pages. Press <b>Step</b>.',
  init:function(){ return {on:'c', seq:[], card:null}; },
  steps:[
    {c:'The client calls the tool (JSON-RPC id 1).', f:function(s){ s.on = 'c'; s.seq.push(['client', 'server', 'tools/call create_issue (id 1)']); s.card = ['req', 'Request', 'client -> server', {jsonrpc:'2.0', id:1, method:'tools/call', params:{name:'create_issue', arguments:{title:'Login page 500s'}}}, ['id']]; }},
    {c:'The server cannot finish yet. It answers with <code>resultType: "input_required"</code>, an <code>inputRequests</code> map (here one elicitation form) and an opaque <code>requestState</code>.', f:function(s){ s.on = 's'; s.seq.push(['server', 'client', 'input_required + requestState']); s.card = ['res', 'InputRequiredResult', 'server -> client', {jsonrpc:'2.0', id:1, result:{resultType:'input_required', inputRequests:{github_login:{method:'elicitation/create', params:{mode:'form', message:'Please provide your GitHub username', requestedSchema:{type:'object', properties:{name:{type:'string'}}, required:['name']}}}}, requestState:'eyJsb2NhdGlvbiI6...'}}, ['resultType', 'inputRequests', 'requestState']]; }},
    {p:'Is request id 1 still open on the server, waiting for the user?', c:'No. Request 1 is <b>finished</b>. The server holds nothing; what it needs to continue is inside <code>requestState</code>, which the client must echo back unchanged.', f:function(s){ s.on = 'c'; s.card = null; s.closed = true; }},
    {c:'The client shows the form; the user types <code>octocat</code> and accepts.', f:function(s){ s.on = 'u'; s.seq.push(['user', 'client', 'accept: octocat']); }},
    {c:'The client retries the <b>same</b> call with a <b>new</b> id (2), adding <code>inputResponses</code> keyed like the requests and the exact <code>requestState</code>.', f:function(s){ s.on = 'c'; s.seq.push(['client', 'server', 'tools/call create_issue (id 2) + inputResponses']); s.card = ['req', 'Retry', 'client -> server', {jsonrpc:'2.0', id:2, method:'tools/call', params:{name:'create_issue', arguments:{title:'Login page 500s'}, inputResponses:{github_login:{action:'accept', content:{name:'octocat'}}}, requestState:'eyJsb2NhdGlvbiI6...'}}, ['id', 'inputResponses', 'requestState']]; }},
    {p:'The retry lands on a different server instance. Can it complete the call?', c:'Yes: everything it needs is in the retry. It verifies <code>requestState</code> (it is attacker-controlled input: HMAC or AEAD, bound to this user, short expiry) and returns <code>resultType: "complete"</code>.', f:function(s){ s.on = 's'; s.seq.push(['server', 'client', 'complete']); s.card = ['res', 'Result', 'server -> client', {jsonrpc:'2.0', id:2, result:{resultType:'complete', content:[{type:'text', text:'Created issue #4821 as octocat.'}], isError:false}}, ['resultType']]; }}
  ],
  render:function(s, el){
    var html = d4lanes([['u','User','fills the form'],['c','MCP client','retries the request'],['s','MCP server','keeps no session']], s.on);
    html += '<div class="two">' + d4col('Exchange', s.seq.length ? d4seq(s.seq) : '<p class="small">None yet.</p>') + '<div style="min-width:0">' + (s.card ? msgCard(s.card[0], s.card[1], s.card[2], s.card[3], s.card[4], 'fade') : (s.closed ? '<div class="callout tip fade"><b class="h">Request 1 is closed</b>No callback channel, no session. The next move is the client\'s.</div>' : '')) + '</div></div>';
    el.innerHTML = html;
  }
});

/* ---------- d4s4: OAuth discovery and token flow ---------- */
Anim('a-oauth', {
  title:'Authorizing an MCP client: from 401 to a scoped call',
  intro:'Claude Code connects to <code>https://mcp.example.com/mcp</code> for the first time. The authorization server (AS) is the company IdP. Press <b>Step</b>.',
  init:function(){ return {on:'c', seq:[], card:null}; },
  steps:[
    {c:'A request without a token gets <b>401</b>. The <code>WWW-Authenticate</code> header points to the server\'s Protected Resource Metadata and the scope it wants.', f:function(s){ s.on = 'r'; s.seq.push(['MCP server', 'client', '401 + resource_metadata']); s.card = ['res', '401 Unauthorized', 'MCP server -> client', 'HTTP/1.1 401 Unauthorized\nWWW-Authenticate: Bearer resource_metadata="https://mcp.example.com/.well-known/oauth-protected-resource", scope="files:read"']; }},
    {c:'The client fetches the PRM document (RFC 9728): the canonical resource URI and which authorization servers it trusts.', f:function(s){ s.on = 'c'; s.seq.push(['client', 'MCP server', 'GET PRM']); s.card = ['res', 'PRM (simplified)', 'MCP server -> client', {resource:'https://mcp.example.com/mcp', authorization_servers:['https://login.example.com'], scopes_supported:['files:read', 'files:write']}, ['resource', 'authorization_servers']]; }},
    {c:'It picks an AS and reads its metadata (RFC 8414 or OIDC discovery; clients must support both): endpoints and PKCE support.', f:function(s){ s.on = 'a'; s.seq.push(['client', 'AS', 'GET AS metadata']); s.card = ['res', 'AS metadata (excerpt)', 'AS -> client', {issuer:'https://login.example.com', authorization_endpoint:'https://login.example.com/authorize', token_endpoint:'https://login.example.com/token', code_challenge_methods_supported:['S256']}, ['issuer', 'code_challenge_methods_supported']]; }},
    {p:'The AS has never seen Claude Code. How does the client get a client_id?', c:'Preferably a <b>Client ID Metadata Document</b>: the <code>client_id</code> is an HTTPS URL the AS fetches. Otherwise pre-registration. Dynamic Client Registration still works on many servers but is deprecated in 2026-07-28.', f:function(s){ s.on = 'c'; s.seq.push(['AS', 'client URL', 'fetch client metadata (CIMD)']); s.card = null; s.reg = true; }},
    {c:'Authorization request in the browser, with PKCE (<code>code_challenge</code>, S256) and <code>resource</code> = the MCP server\'s canonical URI.', f:function(s){ s.on = 'u'; s.reg = false; s.seq.push(['client', 'AS', 'authorize + PKCE + resource']); s.card = ['req', 'Authorization request (decoded)', 'browser -> AS', 'GET /authorize?response_type=code&client_id=https://claude.example/oauth/client.json&redirect_uri=http://127.0.0.1:33418/callback&code_challenge=E9Mel...&code_challenge_method=S256&resource=https://mcp.example.com/mcp&scope=files:read&state=af0ifjsldkj']; }},
    {p:'The user consents and the browser returns with code, state and iss. What must the client check before using the code?', c:'That <code>state</code> matches and that <code>iss</code> is the AS it chose (RFC 9207). This stops mix-up attacks where a code from one AS is played into another.', f:function(s){ s.on = 'c'; s.seq.push(['AS', 'client', 'code + state + iss (checked)']); s.card = null; s.iss = true; }},
    {c:'Token request with the <code>code_verifier</code> and the same <code>resource</code>. The access token\'s audience is the MCP server only.', f:function(s){ s.on = 'a'; s.iss = false; s.seq.push(['client', 'AS', 'token: code + code_verifier + resource']); s.card = ['res', 'Token response (excerpt)', 'AS -> client', {access_token:'eyJhbGciOi...', token_type:'Bearer', expires_in:3600, scope:'files:read'}, ['access_token', 'scope']]; }},
    {c:'Every MCP request now carries <code>Authorization: Bearer ...</code> (never in the URL). The server validates signature, issuer, expiry, scope and <b>audience</b> = <code>https://mcp.example.com/mcp</code>.', f:function(s){ s.on = 'r'; s.seq.push(['client', 'MCP server', 'tools/call + Bearer -> 200']); s.card = null; s.ok = true; }},
    {c:'Later a write tool needs more: <b>403</b> with <code>error="insufficient_scope"</code> and <code>scope="files:read files:write"</code>. The client re-authorizes with the union of scopes and retries, a limited number of times (step-up).', f:function(s){ s.ok = false; s.on = 'c'; s.seq.push(['MCP server', 'client', '403 insufficient_scope -> step-up']); s.card = ['res', '403 Forbidden', 'MCP server -> client', 'HTTP/1.1 403 Forbidden\nWWW-Authenticate: Bearer error="insufficient_scope", scope="files:read files:write", resource_metadata="https://mcp.example.com/.well-known/oauth-protected-resource"']; }}
  ],
  render:function(s, el){
    var html = d4lanes([['u','User + browser','signs in, consents'],['c','MCP client','OAuth client'],['r','MCP server','resource server'],['a','Auth server','company IdP (AS)']], s.on);
    var side = s.card ? msgCard(s.card[0], s.card[1], s.card[2], s.card[3], s.card[4], 'fade') :
      (s.reg ? '<div class="callout tip fade"><b class="h">Registration</b>CIMD (SHOULD) &gt; pre-registration &gt; DCR (deprecated).</div>' : s.iss ? '<div class="callout tip fade"><b class="h">Check before exchanging</b><code>state</code> matches; <code>iss</code> = chosen AS.</div>' : s.ok ? '<div class="callout tip fade"><b class="h">200 OK</b>Audience checked. The server never forwards this token.</div>' : '');
    html += '<div class="two">' + d4col('Flow so far', s.seq.length ? d4seq(s.seq) : '<p class="small">Nothing yet.</p>') + '<div style="min-width:0">' + side + '</div></div>';
    el.innerHTML = html;
  }
});

/* ---------- d4s4: token passthrough vs a separate downstream token ---------- */
Anim('a-passthru', {
  title:'Token passthrough (banned) vs a separate downstream token',
  intro:'An MCP server must call the company billing API to answer <code>get_invoice</code>. The user\'s token T1 has audience <code>mcp.example.com</code>. Press <b>Step</b>.',
  init:function(){ return {L:[], R:[]}; },
  steps:[
    {c:'Both servers receive T1 from the client and check its audience: it is for them.', f:function(s){ s.L.push([d4pill('T1', D4C.a2a) + ' aud=mcp.example.com', 'received from the client']); s.R.push([d4pill('T1', D4C.a2a) + ' aud=mcp.example.com', 'received and audience checked']); }},
    {c:'Left: the server forwards T1 to the billing API. Right: it gets its <b>own</b> token T2 for billing (token exchange, client credentials or a vault such as AgentCore Identity).', f:function(s){ s.L.push([d4pill('T1', D4C.a2a) + ' -> billing API', 'same token, passed through']); s.R.push([d4pill('T2', D4C.agui) + ' aud=billing, scope=invoices:read', 'issued for this hop only']); }},
    {p:'An attacker steals T1 from a log on the MCP server. What can they do in each design?', c:'Left: if billing accepts T1, the attacker can call billing directly with the user\'s full rights. Right: T1 is rejected by billing (wrong audience); T2 never left the server and is narrow and short-lived.', f:function(s){ s.L.push([d4pill('stolen T1', D4C.pay) + ' -> billing', 'accepted: lateral movement']); s.R.push([d4pill('stolen T1', D4C.pay) + ' -> billing', 'rejected: wrong audience']); }},
    {c:'Audit and limits. Left: billing logs show the user, not the MCP server; per-client rate limits and trust boundaries are bypassed. Right: billing sees "MCP server acting for user X" and can limit and revoke it separately.', f:function(s){ s.L.push(['audit', 'who called? unclear']); s.R.push(['audit', 'MCP server for user X, scoped']); s.done = true; }}
  ],
  render:function(s, el){
    var col = function(t, rows, bad){ return '<div style="min-width:0"><div class="small" style="font-weight:700;margin-bottom:4px;color:' + (bad ? '#e5484d' : '#159a5a') + '">' + t + '</div>' + (rows.length ? rows.map(function(r, i){ return d4row('<span style="white-space:nowrap">' + r[0] + '</span>', '<span class="small">' + esc(r[1]) + '</span>', i === rows.length - 1 && !s.done); }).join('') : '<p class="small">-</p>') + '</div>'; };
    el.innerHTML = '<div class="two">' + col('Passthrough: forbidden by the MCP spec', s.L, true) + col('Correct: one token per audience', s.R, false) + '</div>' +
      (s.done ? '<div class="callout mis fade"><b class="h">Rule</b>An MCP server "MUST NOT accept or transit any other tokens". Validate the audience on the way in; get a new token on the way out.</div>' : '');
  }
});

/* ---------- d4s4: SSRF during OAuth discovery ---------- */
Anim('a-ssrf', {
  title:'The SSRF trap in OAuth discovery',
  intro:'Your agent runs in a VPC and lets users add MCP servers by URL. A hostile server answers 401 with metadata URLs of its choosing. Press <b>Step</b>.',
  init:function(){ return {rows:[], blocked:0}; },
  steps:[
    {c:'The hostile server returns <code>resource_metadata="http://169.254.169.254/latest/meta-data/"</code>, the instance metadata address.', f:function(s){ s.rows.push(['http://169.254.169.254/latest/meta-data/', 'pending', 'from the 401 header']); }},
    {p:'A naive client follows the URL. Why is that dangerous?', c:'The fetch comes from <b>inside your network</b>: link-local metadata, <code>10.0.0.0/8</code> admin pages and internal APIs become reachable to whoever wrote the URL, and responses can leak through errors or logs.', f:function(s){ s.rows[0][1] = 'naive: fetched'; s.naive = true; }},
    {c:'Control 1: require HTTPS and block private, loopback and link-local ranges. The first URL is rejected.', f:function(s){ s.naive = false; s.rows[0][1] = 'blocked: http and link-local'; s.blocked++; }},
    {c:'The attacker switches to <code>https://evil.example/prm</code>, which answers 302 to <code>http://10.0.0.5/admin</code>. Control 2: validate <b>every redirect hop</b>.', f:function(s){ s.rows.push(['https://evil.example/prm -> 302 http://10.0.0.5/admin', 'blocked: redirect hop to a private range', 'redirect']); s.blocked++; }},
    {c:'Last trick: <code>evil.example</code> resolves to a public IP when checked and to <code>10.0.0.5</code> when fetched (DNS time-of-check vs time-of-use). Control 3: an egress proxy (the spec names Smokescreen) that checks the address it actually connects to.', f:function(s){ s.rows.push(['https://evil.example/prm (DNS rebinding)', 'blocked at connect by the egress proxy', 'TOCTOU']); s.blocked++; s.done = true; }}
  ],
  render:function(s, el){
    var html = d4lanes([['c','Your MCP client','in a VPC'],['e','Egress controls','scheme, ranges, redirects, proxy'],['x','Hostile server','chooses the URLs']], s.done ? 'e' : (s.rows.length ? 'x' : 'c'));
    html += s.rows.map(function(r, i){ var bad = /naive/.test(r[1]); var ok = /blocked/.test(r[1]); return d4row(d4pill(ok ? 'blocked' : (bad ? 'leak' : 'url'), ok ? '#159a5a' : (bad ? D4C.pay : D4C.grey)), '<code>' + esc(r[0]) + '</code> <span class="small">' + esc(r[1]) + '</span>', i === s.rows.length - 1); }).join('');
    html += '<div class="meter"><div>Attempts <b>' + s.rows.length + '</b></div><div>Blocked <b>' + s.blocked + '</b></div></div>';
    if (s.done) html += '<div class="callout tip fade"><b class="h">Same rules elsewhere</b>An authorization server that fetches Client ID Metadata Documents faces the same SSRF risk and needs the same controls.</div>';
    el.innerHTML = html;
  }
});

/* ---------- d4s5: an A2A task from card to artifact ---------- */
(function(){
  var ST = ['SUBMITTED', 'WORKING', 'INPUT_REQUIRED', 'WORKING', 'COMPLETED'];
  Anim('a-a2atask', {
    title:'An A2A 1.0 task: card, SendMessage, states, a question, an artifact',
    intro:'An events agent delegates "book flights for the Berlin offsite" to a travel company\'s agent over JSON-RPC. Press <b>Step</b>.',
    init:function(){ return {on:'c', st:-1, card:null, seq:[]}; },
    steps:[
      {c:'Discovery: <code>GET https://travel.example.com/.well-known/agent-card.json</code>. The client verifies the JWS signature and picks <code>supportedInterfaces[0]</code> (JSONRPC, 1.0).', f:function(s){ s.on = 'r'; s.seq.push(['client', 'remote', 'GET agent-card.json']); s.card = ['res', 'Agent Card (excerpt)', 'remote -> client', {name:'Travel Booking Agent', version:'2.3.0', supportedInterfaces:[{url:'https://travel.example.com/a2a', protocolBinding:'JSONRPC', protocolVersion:'1.0'}], capabilities:{streaming:true, pushNotifications:true}, skills:[{id:'book-group-travel', name:'Book group travel', tags:['flights', 'hotels']}], signatures:[{'protected':'eyJhbGciOiJFUzI1NiJ9', signature:'MEUCIQ...'}]}, ['supportedInterfaces', 'skills', 'signatures']]; }},
      {c:'The client sends <code>SendMessage</code> with the header <code>A2A-Version: 1.0</code>.', f:function(s){ s.on = 'c'; s.seq.push(['client', 'remote', 'SendMessage']); s.card = ['req', 'SendMessage', 'client -> remote', {jsonrpc:'2.0', id:1, method:'SendMessage', params:{message:{messageId:'m-1', role:'ROLE_USER', parts:[{text:'Book flights for 12 people to Berlin, 3-5 June.'}]}}}, ['method', 'role', 'parts']]; }},
      {c:'The remote agent creates a task (it generates the <code>id</code> and a <code>contextId</code>): <code>TASK_STATE_SUBMITTED</code>, then <code>TASK_STATE_WORKING</code>.', f:function(s){ s.on = 'r'; s.st = 1; s.card = null; }},
      {p:'The agent needs the budget per person before it can book. What does the task do?', c:'It moves to <code>TASK_STATE_INPUT_REQUIRED</code> (an interrupted state) with a status message asking the question. A blocking <code>SendMessage</code> returns here.', f:function(s){ s.st = 2; s.seq.push(['remote', 'client', 'task: INPUT_REQUIRED']); s.card = ['res', 'Result: task', 'remote -> client', {jsonrpc:'2.0', id:1, result:{task:{id:'task-7c1', contextId:'ctx-41', status:{state:'TASK_STATE_INPUT_REQUIRED', message:{role:'ROLE_AGENT', parts:[{text:'What is the budget per person?'}]}}}}}, ['state', 'id', 'contextId']]; }},
      {c:'The client answers with a new message on the <b>same</b> <code>taskId</code> and <code>contextId</code>.', f:function(s){ s.on = 'c'; s.st = 3; s.seq.push(['client', 'remote', 'SendMessage (same taskId)']); s.card = ['req', 'SendMessage (reply)', 'client -> remote', {jsonrpc:'2.0', id:2, method:'SendMessage', params:{message:{messageId:'m-2', role:'ROLE_USER', taskId:'task-7c1', contextId:'ctx-41', parts:[{text:'Up to 400 EUR per person.'}]}}}, ['taskId', 'contextId']]; }},
      {c:'The agent books and returns the itinerary as an <b>artifact</b>; the task ends in <code>TASK_STATE_COMPLETED</code>.', f:function(s){ s.on = 'r'; s.st = 4; s.seq.push(['remote', 'client', 'task: COMPLETED + artifact']); s.card = ['res', 'Result: task', 'remote -> client', {jsonrpc:'2.0', id:2, result:{task:{id:'task-7c1', contextId:'ctx-41', status:{state:'TASK_STATE_COMPLETED'}, artifacts:[{artifactId:'a-1', name:'itinerary', parts:[{data:{flights:12, totalEur:4620}, mediaType:'application/json'}]}]}}}, ['state', 'artifacts']]; }},
      {p:'The client sends one more message to task-7c1. What comes back?', c:'<code>UnsupportedOperationError</code>: a terminal task takes no more messages. A follow-up starts a new task in the same <code>contextId</code>.', f:function(s){ s.on = 'c'; s.seq.push(['remote', 'client', 'UnsupportedOperationError']); s.card = null; s.done = true; }}
    ],
    render:function(s, el){
      var html = d4lanes([['c','Client agent','events team'],['r','Remote agent','travel company, opaque']], s.on);
      html += '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0">' + ST.map(function(x, i){ var on = i === s.st, past = i < s.st; return d4pill('TASK_STATE_' + x, on ? '#ff9900' : (past ? D4C.grey : 'var(--line2)'), on ? '#111' : (past ? '#fff' : 'var(--muted)')); }).join('') + '</div>';
      html += '<div class="two">' + d4col('Exchange', s.seq.length ? d4seq(s.seq) : '<p class="small">Nothing yet.</p>') + '<div style="min-width:0">' + (s.card ? msgCard(s.card[0], s.card[1], s.card[2], s.card[3], s.card[4], 'fade') : (s.done ? '<div class="callout tip fade"><b class="h">Done</b>Read the result from <code>artifacts</code>, not from the last message.</div>' : '')) + '</div></div>';
      el.innerHTML = html;
    }
  });
})();

/* ---------- d4s5: streaming vs push notifications ---------- */
Anim('a-a2astream', {
  title:'Following a long A2A task: a stream vs push notifications',
  intro:'Two clients start the same 20-minute research task. One keeps a stream open; the other leaves and waits for a webhook. Press <b>Step</b>.',
  init:function(){ return {L:[], R:[]}; },
  steps:[
    {c:'Left: <code>SendStreamingMessage</code> (needs <code>capabilities.streaming</code>); the response is <code>text/event-stream</code> and the first event is the Task. Right: <code>SendMessage</code> with <code>returnImmediately: true</code> and a push config (webhook URL plus authentication).', f:function(s){ s.L.push(['data: {"task": {... "state": "TASK_STATE_WORKING"}}', 'stream opened']); s.R.push(['SendMessage returnImmediately + taskPushNotificationConfig', 'task returned at once: SUBMITTED']); }},
    {c:'Left: <code>artifactUpdate</code> events arrive in order as sections are written. Right: the client disconnects; the agent keeps working.', f:function(s){ s.L.push(['data: {"artifactUpdate": {... "parts": [{"text": "# Findings"}]}}', 'partial artifact']); s.R.push(['(client offline)', 'the agent works for 20 minutes']); }},
    {p:'Left: the client\'s network drops mid-stream. Is the task canceled?', c:'No. A task can have several streams, and closing one does not cancel it. The client re-attaches with <code>SubscribeToTask</code>. Cancelling is an explicit <code>CancelTask</code>.', f:function(s){ s.L.push(['(connection lost) -> SubscribeToTask', 're-attached, task unaffected']); s.R.push(['POST https://client.example/a2a-hook', 'agent pushes a StreamResponse (application/a2a+json)']); }},
    {c:'Left: a final <code>statusUpdate</code> with <code>TASK_STATE_COMPLETED</code>, then the stream closes. Right: the webhook answers 2xx; delivery is at least once, so the handler must be idempotent; the client calls <code>GetTask</code> for the final artifacts.', f:function(s){ s.L.push(['data: {"statusUpdate": {... "TASK_STATE_COMPLETED"}}', 'stream closes']); s.R.push(['webhook 2xx, then GetTask', 'final state and artifacts']); s.done = true; }}
  ],
  render:function(s, el){
    var col = function(t, rows){ return '<div style="min-width:0"><div class="small" style="font-weight:700;margin-bottom:4px">' + t + '</div>' + (rows.length ? rows.map(function(r, i){ return d4row('', '<code>' + esc(r[0]) + '</code> <span class="small">' + esc(r[1]) + '</span>', i === rows.length - 1 && !s.done); }).join('') : '<p class="small">-</p>') + '</div>'; };
    el.innerHTML = '<div class="two">' + col('Stream (SendStreamingMessage)', s.L) + col('Push notifications (webhook)', s.R) + '</div>' +
      (s.done ? '<div class="callout tip fade"><b class="h">Pick by client</b>A UI that waits: stream. A batch job or a client that sleeps: push plus <code>GetTask</code>. Recommended webhook timeout 10-30 s.</div>' : '');
  }
});

/* ---------- d4s6: MCP or A2A? ---------- */
Chooser('w-a2avsmcp', 'MCP or A2A for this connection?', {
  start:{q:'Who owns the thing your agent wants to use?', o:[['Our team, and we decide how it is used', 'own'], ['Another team, a partner or a vendor', 'other']]},
  own:{q:'Does it plan its own steps over minutes or longer, or is it a function or data lookup?', o:[['A function or data lookup', 'mcp'], ['It plans, and it runs in our own process', 'inproc'], ['It plans, and it runs as its own service', 'a2aown']]},
  other:{q:'What do you hand over?', o:[['A whole task: they decide how to do it, may ask questions and return a result later', 'a2a'], ['A specific call with arguments, for example "search tickets"', 'mcpremote']]},
  mcp:{r:'<b>MCP</b>: expose it as tools on an MCP server (or behind AgentCore Gateway). The model sees a name, a description and a schema; your host decides each call.'},
  inproc:{r:'<b>Neither protocol</b>: use agents as tools, Swarm or Graph inside one process (Day 3). Add A2A only when the agent moves to its own service or team.'},
  a2aown:{r:'<b>A2A</b> if other agents should delegate tasks to it with states, input requests and artifacts; host it on AgentCore Runtime on port 9000. <b>MCP</b> is enough if callers just need a single tool-shaped call.'},
  a2a:{r:'<b>A2A</b>: read their Agent Card, authenticate with the scheme it lists, send a message, follow the task (stream, push or polling) and take the artifacts. Their prompts and tools stay private.'},
  mcpremote:{r:'<b>MCP</b>: call their MCP server with an OAuth token issued for that server (audience check, no passthrough). Pin the tool definitions you reviewed.'}
});

/* ---------- d4s6: orchestrator on Runtime calls a partner agent over A2A ---------- */
Arch('dg-a2aaws', {
  title:'Your orchestrator calls a partner\'s A2A agent: each side owns its auth', w:960, h:440,
  slots:{p:{t:'Partner agent runs on', def:'eks', opts:[{k:'eks', t:'Amazon EKS (partner account)', tip:'Partner runs its own A2A server behind a load balancer'}, {k:'runtime', t:'AgentCore Runtime (partner account)', tip:'A2A contract on port 9000; SigV4 or OAuth'}, {k:'gw', t:'Outside AWS, fronted by your Gateway', tip:'HTTP passthrough target in your account'}]}},
  build:function(sel){
    var p = sel.p;
    var nodes = [
      {id:'u', x:40, y:180, ic:'users', t:'Users'},
      {id:'cg', x:220, y:50, ic:'cognito', t:'Amazon Cognito', s:'user sign-in, JWT'},
      {id:'o', x:220, y:180, ic:'agentcore', t:'Orchestrator', s:'AgentCore Runtime'},
      {id:'id', x:220, y:320, ic:'agentcore', t:'AgentCore Identity', s:'partner credential'}
    ];
    var edges = [{a:'cg', b:'u', t:'JWT', k:'token', lp:[120, 120]}, {a:'u', b:'o', n:1, t:'JWT inbound auth', lp:[108, 196]}, {a:'o', b:'id', n:2, t:'get partner token', k:'token', lp:[300, 280]}];
    var groups = [{x:20, y:20, w:400, h:405, t:'AWS account A - your agent', k:'account'}];
    var notes, steps;
    if (p === 'eks') {
      groups.push({x:470, y:20, w:475, h:405, t:'AWS account B - partner', k:'account'}, {x:490, y:110, w:250, h:200, t:'Partner VPC', k:'vpc'});
      nodes.push({id:'lb', x:520, y:180, ic:'elb', t:'Load balancer', s:'HTTPS'}, {id:'pa', x:660, y:180, ic:'eks', t:'Partner agent', s:'A2A server on EKS'}, {id:'pi', x:860, y:50, ab:'IdP', col:D4C.grey, t:'Partner IdP', s:'issues A2A tokens'}, {id:'pt', x:860, y:300, ic:'lambda', t:'Partner tools', s:'over MCP'});
      edges.push({a:'o', b:'lb', n:3, t:'A2A SendMessage\nBearer (partner IdP)', lp:[292, 186]}, {a:'lb', b:'pa', n:4, t:'', lp:[620, 196]}, {a:'pa', b:'pt', n:5, t:'MCP', lp:[790, 260]}, {a:'pi', b:'id', t:'client credentials', k:'token', lp:[600, 415], pts:[[935, 76], [935, 415], [300, 415], [300, 346]]});
      notes = ['The card\'s <code>securitySchemes</code> names the partner IdP; your orchestrator gets a token for it through AgentCore Identity (Day 6) and never sends the user\'s Cognito JWT across.', 'The partner validates audience and scopes on its side. Their tools and prompts are invisible to you.'];
      steps = ['The user signs in with Cognito; Runtime validates the JWT.', 'The orchestrator gets a partner-scoped token from AgentCore Identity.', 'It reads the partner\'s Agent Card and sends SendMessage with that token and A2A-Version: 1.0.', 'The load balancer forwards to the partner\'s A2A server.', 'The partner agent uses its own tools over MCP, then returns an artifact.'];
    } else if (p === 'runtime') {
      groups.push({x:470, y:20, w:475, h:405, t:'AWS account B - partner', k:'account'});
      nodes.push({id:'pa', x:640, y:180, ic:'agentcore', t:'Partner agent', s:'Runtime, A2A :9000'}, {id:'pt', x:860, y:300, ic:'lambda', t:'Partner tools', s:'over MCP'}, {id:'pi', x:860, y:50, ic:'cognito', t:'Partner Cognito', s:'JWT authorizer'});
      edges.push({a:'o', b:'pa', n:3, t:'A2A POST /\nBearer + session header', lp:[292, 186]}, {a:'pa', b:'pt', n:4, t:'MCP', lp:[780, 260]}, {a:'pi', b:'id', t:'client credentials', k:'token', lp:[600, 415], pts:[[935, 76], [935, 415], [300, 415], [300, 346]]});
      notes = ['Partner Runtime contract: port 9000, JSON-RPC at <code>POST /</code>, card at <code>/.well-known/agent-card.json</code>, <code>/ping</code> for health. Inbound auth is SigV4 (cross-account IAM) or an OAuth JWT authorizer plus <code>X-Amzn-Bedrock-AgentCore-Runtime-Session-Id</code>.', 'Errors come back with real HTTP codes (-32051 to -32055), so parse the body on non-2xx. AWS samples here still use A2A 0.3.'];
      steps = ['The user signs in; Runtime validates the JWT.', 'The orchestrator gets a token for the partner\'s authorizer from AgentCore Identity.', 'It calls the partner Runtime\'s A2A endpoint with the Bearer token and a session id.', 'The partner agent reaches its own tools over MCP and returns an artifact.'];
    } else {
      groups.push({x:470, y:20, w:200, h:405, t:'Account A (cont.)', k:'box'}, {x:700, y:20, w:245, h:405, t:'Outside AWS - partner', k:'ext'});
      nodes.push({id:'gw', x:550, y:180, ic:'agentcore', t:'AgentCore Gateway', s:'HTTP passthrough'}, {id:'pa', x:820, y:180, ab:'A2A', col:D4C.a2a, t:'Partner agent', s:'any host'});
      edges.push({a:'o', b:'gw', n:3, t:'SigV4 or JWT', lp:[300, 190]}, {a:'gw', b:'pa', n:4, t:'A2A (passthrough)\npartner credential', lp:[690, 160]}, {a:'id', b:'gw', t:'outbound credential', k:'token', lp:[420, 346], pts:[[520, 346], [520, 225]]});
      notes = ['An HTTP passthrough target forwards A2A unchanged (no aggregation, no translation, no semantic search) with path-based routing. Gateway adds your inbound auth, the outbound credential for the partner, and rate limits.', 'Useful when many of your agents call the same partner: one governed front door, one place to rotate the credential (Day 6).'];
      steps = ['The user signs in; Runtime validates the JWT.', 'Gateway holds the outbound credential for the partner in AgentCore Identity.', 'The orchestrator calls its own Gateway with SigV4 or a JWT.', 'Gateway forwards the A2A request to the partner with the partner credential.'];
    }
    return {groups:groups, nodes:nodes, edges:edges, notes:notes, steps:steps};
  }
});

/* ---------- d4s7: an AG-UI event stream filling a chat UI ---------- */
Anim('a-agui', {
  title:'AG-UI events, and what the user sees',
  intro:'A scheduling agent on AgentCore Runtime streams AG-UI over SSE from <code>POST /invocations</code>. User: "Find a slot with Ana and Raj next week." Press <b>Step</b>.',
  init:function(){ return {ev:[], text:'', tool:null, state:{}, ask:false, run:1}; },
  steps:[
    {c:'<code>RUN_STARTED</code> opens the run with <code>threadId</code> and <code>runId</code>; the UI shows a spinner.', f:function(s){ s.ev.push(['RUN_STARTED', '{"threadId":"t1","runId":"r1"}']); }},
    {c:'<code>TEXT_MESSAGE_START</code> and <code>TEXT_MESSAGE_CONTENT</code> deltas: the bubble fills in.', f:function(s){ s.ev.push(['TEXT_MESSAGE_START', '{"messageId":"m1","role":"assistant"}']); s.ev.push(['TEXT_MESSAGE_CONTENT', '{"delta":"Checking calendars."}']); s.text = 'Checking calendars.'; }},
    {c:'<code>TOOL_CALL_START</code>, <code>TOOL_CALL_ARGS</code> and <code>TOOL_CALL_END</code>: a tool card appears with its arguments as the model writes them.', f:function(s){ s.ev.push(['TOOL_CALL_START', '{"toolCallId":"c1","toolCallName":"find_slots"}']); s.ev.push(['TOOL_CALL_ARGS', '{"delta":"{\\"people\\":[\\"ana\\",\\"raj\\"]}"}']); s.ev.push(['TOOL_CALL_END', '{"toolCallId":"c1"}']); s.tool = {n:'find_slots', a:'people: ana, raj', r:null}; }},
    {c:'<code>TOOL_CALL_RESULT</code> fills the card: three free slots.', f:function(s){ s.ev.push(['TOOL_CALL_RESULT', '{"toolCallId":"c1","content":"3 slots"}']); s.tool.r = 'Tue 10:00, Wed 14:00, Thu 09:30'; }},
    {c:'<code>STATE_DELTA</code> (a JSON Patch) adds the proposed slot to shared state; the side panel updates without re-sending everything.', f:function(s){ s.ev.push(['STATE_DELTA', '[{"op":"add","path":"/proposal","value":"Tue 10:00"}]']); s.state.proposal = 'Tue 10:00'; }},
    {c:'More text, then <code>TEXT_MESSAGE_END</code>.', f:function(s){ s.ev.push(['TEXT_MESSAGE_CONTENT', '{"delta":" Tuesday 10:00 works for everyone."}']); s.ev.push(['TEXT_MESSAGE_END', '{"messageId":"m1"}']); s.text += ' Tuesday 10:00 works for everyone.'; }},
    {p:'Booking sends invitations, so it needs the user\'s approval. How does this run end?', c:'<code>RUN_FINISHED</code> with <code>outcome: {"type": "interrupt", "interrupts": [...]}</code>. The UI shows Approve / Decline.', f:function(s){ s.ev.push(['RUN_FINISHED', '{"outcome":{"type":"interrupt","interrupts":[{"id":"i1"}]}}']); s.ask = true; }},
    {c:'The user approves. The UI <b>starts a new run</b> whose <code>RunAgentInput</code> carries <code>resume</code> for interrupt i1; the agent books and the run ends with <code>RUN_FINISHED</code> and <code>outcome: {"type": "success"}</code>.', f:function(s){ s.ask = false; s.run = 2; s.ev.push(['RUN_STARTED', '{"runId":"r2"} + resume [i1: approve]']); s.ev.push(['RUN_FINISHED', '{"outcome":{"type":"success"}}']); s.state.booked = true; s.text += ' Booked and invitations sent.'; s.done = true; }}
  ],
  render:function(s, el){
    var col = function(t){ return /^RUN/.test(t) ? D4C.grey : (/^TEXT/.test(t) ? D4C.a2a : (/^TOOL/.test(t) ? D4C.mcp : D4C.agui)); };
    var log = s.ev.length ? s.ev.slice(-7).map(function(e, i, arr){ return d4row(d4pill(e[0], col(e[0])), '<code>' + esc(e[1]) + '</code>', i === arr.length - 1 && !s.done); }).join('') : '<p class="small">No events yet.</p>';
    var ui = '<div style="border:1px solid var(--line2);border-radius:10px;padding:10px;min-height:150px;background:var(--card)"><div class="small" style="margin-bottom:6px"><b>You:</b> Find a slot with Ana and Raj next week.</div>' +
      (s.ev.length && !s.text ? '<div class="small">thinking...</div>' : '') + (s.text ? '<div><b>Agent:</b> ' + esc(s.text) + '</div>' : '') +
      (s.tool ? '<div class="fade" style="margin-top:8px;border:1px solid ' + D4C.mcp + ';border-radius:8px;padding:6px 8px;font-size:.82rem"><b>' + esc(s.tool.n) + '</b> <span class="small">' + esc(s.tool.a) + '</span><br>' + (s.tool.r ? esc(s.tool.r) : '<span class="small">running...</span>') + '</div>' : '') +
      (s.ask ? '<div class="fade" style="margin-top:8px;border:2px solid #ff9900;border-radius:8px;padding:6px 8px;font-size:.82rem"><b>Approve booking Tue 10:00?</b> <span class="btn sm pri">Approve</span> <span class="btn sm">Decline</span></div>' : '') +
      (s.state.proposal ? '<div class="small" style="margin-top:8px">Shared state: <code>' + esc(JSON.stringify(s.state)) + '</code></div>' : '') + '</div>';
    el.innerHTML = '<div class="two">' + d4col('AG-UI events (latest last), run ' + s.run, log) + d4col('What the user sees', ui) + '</div>';
  }
});

/* ---------- d4s8: progressive disclosure of skills ---------- */
(function(){
  var NAMES = ['refund-policy', 'invoice-dispute', 'pdf-processing', 'month-end-close', 'sql-review', 'incident-triage', 'release-notes', 'gdpr-request', 'pricing-quote', 'onboarding-email', 'contract-summary', 'churn-analysis'];
  Anim('a-skills', {
    title:'Thirty skills, one task: what actually enters the context',
    intro:'A support agent has 30 skills installed (12 shown). Token figures for the body and script output are illustrative; the ~100-token metadata and the 5,000-token body guidance come from agentskills.io. Press <b>Step</b>.',
    init:function(){ return {meta:0, body:0, out:0, act:null, scr:false, cmp:false}; },
    steps:[
      {c:'Startup: only each skill\'s <code>name</code> and <code>description</code> are injected (Strands wraps them in an <code>&lt;available_skills&gt;</code> block). About 100 tokens x 30 = <b>~3,000 tokens</b>.', f:function(s){ s.meta = 3000; }},
      {p:'The user asks: "Order 123 arrived broken, can I get my money back?" Which skill should activate, and how does the agent know?', c:'<code>refund-policy</code>: its description says "Use when a customer asks for a refund or a return". The description is the only routing signal, so write it with the words users use.', f:function(s){ s.act = 'refund-policy'; }},
      {c:'Activation: the agent calls the skills tool (or reads the file) and the <code>SKILL.md</code> body loads: about <b>1,800 tokens</b>, inside the under-5,000 guidance.', f:function(s){ s.body = 1800; }},
      {c:'Step 2 of the skill runs <code>scripts/check_window.py</code> through a shell tool. The script\'s source does not enter the context; only its output does (about 40 tokens).', f:function(s){ s.scr = true; s.out = 40; }},
      {c:'<code>references/policy-2026.md</code> is only needed for orders over $500; this one is $49, so it never loads. The other 29 bodies never load either.', f:function(s){ s.ref = true; }},
      {c:'Compare: the same 30 procedures pasted into the system prompt at ~1,800 tokens each would be <b>~54,000 tokens</b> on every model call, cached or not.', f:function(s){ s.cmp = true; }}
    ],
    render:function(s, el){
      var tot = s.meta + s.body + s.out, max = 56000;
      var bar = function(lbl, v, col){ return '<div style="display:grid;grid-template-columns:150px minmax(0,1fr) 80px;gap:8px;align-items:center;margin:4px 0"><span class="small"><b>' + lbl + '</b></span><div style="background:var(--card);border-radius:5px;height:18px;position:relative"><div class="fade" style="position:absolute;left:0;top:0;bottom:0;width:' + Math.max(0.6, 100 * v / max) + '%;background:' + col + ';border-radius:5px"></div></div><span class="small" style="text-align:right">' + fmt(v) + '</span></div>'; };
      var chips = NAMES.map(function(n){ var on = n === s.act; return '<span style="display:inline-block;font-size:.74rem;padding:2px 7px;margin:2px;border-radius:5px;border:1px solid ' + (on ? '#ff9900' : 'var(--line2)') + ';background:' + (on ? 'rgba(255,153,0,.18)' : 'var(--card)') + ';font-weight:' + (on ? 700 : 400) + '">' + n + '</span>'; }).join('') + '<span class="small"> + 18 more</span>';
      var html = '<div class="small" style="font-weight:700;margin-bottom:4px">Installed skills' + (s.meta ? ' (metadata in context)' : '') + '</div><div style="opacity:' + (s.meta ? 1 : 0.4) + '">' + chips + '</div>';
      html += '<div style="margin-top:10px">' + bar('Metadata (30 skills)', s.meta, D4C.grey) + bar('refund-policy body', s.body, D4C.mcp) + bar('Script output', s.out, D4C.agui) + (s.cmp ? bar('All in system prompt', 54000, D4C.pay) : '') + '</div>';
      html += '<div class="meter"><div>Skill tokens in context <b>' + fmt(tot) + '</b></div><div>Active skill <b>' + (s.act || '-') + '</b></div><div>Script ran <b>' + (s.scr ? 'yes' : 'no') + '</b></div>' + (s.ref ? '<div>references/ loaded <b>no</b></div>' : '') + '</div>';
      el.innerHTML = html;
    }
  });
})();

/* ---------- d4s9: x402 pay-per-request ---------- */
Anim('a-x402', {
  title:'x402: 402, sign, retry, 200 (V2 header names)',
  intro:'A research agent with a payment session (budget $0.50) calls a paid market-data API. Headers carry base64 JSON; the cards show it decoded and simplified. Press <b>Step</b>.',
  init:function(){ return {on:'a', seq:[], card:null, spent:0, res:0}; },
  steps:[
    {c:'The agent calls the API with no payment.', f:function(s){ s.on = 'a'; s.seq.push(['agent', 'API', 'GET /premium-data']); s.card = null; }},
    {c:'The API answers <b>402 Payment Required</b> with <code>PAYMENT-REQUIRED</code>: the accepted scheme, price, network and pay-to address.', f:function(s){ s.on = 'p'; s.seq.push(['API', 'agent', '402 + PAYMENT-REQUIRED']); s.card = ['res', 'PAYMENT-REQUIRED (decoded, simplified)', 'API -> agent', {accepts:[{scheme:'exact', price:'$0.001', network:'eip155:84532', payTo:'0xMerchant...'}]}, ['scheme', 'price']]; }},
    {p:'Budget left is $0.50 and the price is $0.001. What must happen before anything is signed?', c:'A <b>limit check</b> outside the model: the payment session (in AgentCore payments: <code>maxSpendAmount</code>, currency, expiry) reserves $0.001. Over the limit, the request is denied.', f:function(s){ s.on = 'w'; s.res = 0.001; s.seq.push(['agent', 'wallet', 'limit check, reserve $0.001']); s.card = null; }},
    {c:'The wallet signs a <code>PaymentPayload</code>; the agent retries the <b>same</b> request with <code>PAYMENT-SIGNATURE</code> (V1: <code>X-PAYMENT</code>).', f:function(s){ s.on = 'a'; s.seq.push(['agent', 'API', 'GET /premium-data + PAYMENT-SIGNATURE']); s.card = ['req', 'Retry', 'agent -> API', 'GET /premium-data HTTP/1.1\nPAYMENT-SIGNATURE: eyJ4NDAyVmVyc2lvbiI6Miwic2NoZW1lIjoiZXhhY3QiLC4uLn0=']; }},
    {c:'The API verifies the proof and settles, usually through a facilitator. With <code>exact</code> or <code>upto</code> settlement normally happens now.', f:function(s){ s.on = 'f'; s.seq.push(['API', 'facilitator', 'verify + settle']); s.card = null; }},
    {c:'<b>200 OK</b> with the data and <code>PAYMENT-RESPONSE</code> (the settlement result). The session ledger moves the reservation to spent.', f:function(s){ s.on = 'p'; s.seq.push(['API', 'agent', '200 + data + PAYMENT-RESPONSE']); s.spent = 0.001; s.res = 0; s.card = ['res', '200 OK', 'API -> agent', 'HTTP/1.1 200 OK\nPAYMENT-RESPONSE: eyJzdWNjZXNzIjp0cnVlLC4uLn0=\nContent-Type: application/json\n\n{"ticker": "AMZN", "pe": 31.2}']; }},
    {c:'Variants: <code>batch-settlement</code> confirms the authorization now and settles on-chain later; <b>MPP</b> runs the same loop with <code>WWW-Authenticate: Payment</code> and an <code>Authorization</code> credential. If any step fails, AgentCore payments releases the reservation.', f:function(s){ s.done = true; s.card = null; }}
  ],
  render:function(s, el){
    var html = d4lanes([['a','Agent','research agent'],['w','Payment session','budget + wallet'],['p','Paid API','merchant'],['f','Facilitator','verify, settle']], s.on);
    html += '<div class="meter" style="margin:6px 0"><div>Budget <b>$0.50</b></div><div>Reserved <b>$' + s.res.toFixed(3) + '</b></div><div>Spent <b>$' + s.spent.toFixed(3) + '</b></div></div>';
    html += '<div class="two">' + d4col('Exchange', s.seq.length ? d4seq(s.seq) : '<p class="small">Nothing yet.</p>') + '<div style="min-width:0">' + (s.card ? msgCard(s.card[0], s.card[1], s.card[2], s.card[3], s.card[4], 'fade') : (s.done ? '<div class="callout tip fade"><b class="h">No account, no API key</b>Price, proof and receipt travel in HTTP headers.</div>' : '')) + '</div></div>';
    el.innerHTML = html;
  }
});

/* ---------- d4s9: payment flow with a swappable protocol ---------- */
Arch('dg-pay', {
  title:'An agent that pays: swap the payment protocol', w:960, h:430,
  slots:{proto:{t:'Protocol', def:'x402', opts:[{k:'x402', t:'x402', tip:'HTTP 402 with PAYMENT-* headers'}, {k:'mpp', t:'MPP (Machine Payments Protocol)', tip:'HTTP 402 with WWW-Authenticate: Payment'}, {k:'ap2', t:'AP2 mandates', tip:'Signed proof of what the user authorized'}, {k:'acp', t:'ACP (Agentic Commerce Protocol)', tip:'Checkout inside an AI assistant'}]}},
  build:function(sel){
    var k = sel.proto, nodes, edges, groups, notes, steps;
    var user = {id:'u', x:30, y:190, ic:'user', t:'User'};
    if (k === 'x402' || k === 'mpp') {
      var x = k === 'x402';
      nodes = [user, {id:'a', x:230, y:190, ic:'agentcore', t:'Agent', s:'AgentCore Runtime', slot:'proto'}, {id:'w', x:400, y:80, ab:'$', col:D4C.agui, t:'Payment session', s:'limit + wallet'}, {id:'p', x:660, y:190, ab:'402', col:D4C.pay, t:'Paid API', s:'merchant'}, {id:'f', x:860, y:190, ab:'FAC', col:D4C.grey, t:x ? 'Facilitator' : 'Settlement', s:x ? 'verify, settle' : 'stablecoin, card'}];
      edges = [{a:'u', b:'a', n:1, t:'task + budget'}, {a:'a', b:'p', n:2, t:'request', pts:[[300, 196], [620, 196]], lp:[460, 190]},
        {a:'p', b:'a', n:3, t:x ? '402 + PAYMENT-REQUIRED' : '402 + WWW-Authenticate: Payment', pts:[[640, 226], [300, 226]], lp:[430, 226]},
        {a:'a', b:'w', n:4, t:'check limit, sign', lp:[319, 175]},
        {a:'a', b:'p', n:5, t:x ? 'retry + PAYMENT-SIGNATURE' : 'retry + Authorization', pts:[[300, 262], [620, 262]], lp:[470, 262]},
        {a:'p', b:'f', n:6, t:'verify + settle'}];
      groups = [{x:150, y:20, w:330, h:395, t:'AWS account - your agent', k:'account'}, {x:600, y:120, w:345, h:200, t:'Merchant (outside AWS)', k:'ext'}];
      notes = x ? ['<b>x402 V2</b>: <code>PAYMENT-REQUIRED</code> with the 402, <code>PAYMENT-SIGNATURE</code> on the retry, <code>PAYMENT-RESPONSE</code> with the result; V1 used <code>X-PAYMENT</code> and <code>X-PAYMENT-RESPONSE</code>. Schemes <code>exact</code>, <code>upto</code>, <code>batch-settlement</code>.', 'Governed by the x402 Foundation. AgentCore payments supports x402 v1 and v2 with Coinbase CDP or Stripe (Privy) wallets, or AWS Billing for AWS Marketplace x402 sellers (Day 6).']
        : ['<b>MPP</b>, co-authored by Tempo and Stripe: the same 402 loop, with the challenge in <code>WWW-Authenticate: Payment</code> and the signed credential in the <code>Authorization</code> header. Stablecoins, cards via Stripe and Lightning; sessions for per-request or per-token billing.', 'AgentCore payments supports MPP alongside x402; the payment session limit applies the same way.'];
      steps = ['The user gives the agent a task and a budget (a payment session).', 'The agent calls the paid API.', x ? 'The API answers 402 with PAYMENT-REQUIRED: scheme, price, network, pay-to.' : 'The API answers 402 with a WWW-Authenticate: Payment challenge.', 'The session checks the limit and the wallet signs.', x ? 'The agent retries with PAYMENT-SIGNATURE.' : 'The agent retries with the credential in Authorization.', 'The merchant verifies and settles, then returns 200 with the data.'];
    } else if (k === 'ap2') {
      nodes = [user, {id:'a', x:230, y:190, ic:'agentcore', t:'Shopping agent', s:'AgentCore Runtime', slot:'proto'}, {id:'m', x:620, y:80, ab:'M', col:D4C.a2a, t:'Merchant agent', s:'over A2A or MCP'}, {id:'cp', x:620, y:300, ab:'CP', col:D4C.agui, t:'Credential provider', s:'payment instrument'}, {id:'n', x:860, y:300, ab:'NET', col:D4C.grey, t:'Network + processor', s:'authorize'}];
      edges = [{a:'u', b:'a', n:1, t:'signs Open mandate\n(budget, rules)', lp:[130, 160]}, {a:'a', b:'m', n:2, t:'build cart', lp:[420, 170]}, {a:'m', b:'a', n:3, t:'Checkout Mandate (Closed)', pts:[[646, 60], [256, 60]], lp:[450, 60]}, {a:'a', b:'cp', n:4, t:'Payment Mandate', lp:[420, 280]}, {a:'cp', b:'n', n:5, t:'authorize payment'}];
      groups = [{x:150, y:20, w:330, h:395, t:'AWS account - your agent', k:'account'}, {x:560, y:20, w:385, h:395, t:'Merchant and payment parties', k:'ext'}];
      notes = ['<b>AP2</b> proves intent with Verifiable Digital Credentials: a <b>Checkout Mandate</b> (shared with the merchant) and a <b>Payment Mandate</b> (shared with the credential provider, networks and the merchant payment processor). Each is <b>Open</b> (constraints for autonomous execution) or <b>Closed</b> (one finalized checkout or amount).', 'Works human-present and human-not-present; samples cover cards and x402. v0.2, with standardization continuing in FIDO Alliance working groups <span class="chip prev">v0.2</span>.'];
      steps = ['The user signs an Open mandate: what the agent may buy and the budget.', 'The agent builds a cart with the merchant agent.', 'The merchant returns a Closed Checkout Mandate for this exact cart.', 'The agent presents a Payment Mandate to the credential provider.', 'The credential provider and network authorize the payment.'];
    } else {
      nodes = [{id:'u', x:30, y:190, ic:'user', t:'Buyer'}, {id:'ai', x:230, y:190, ab:'AI', col:D4C.grey, t:'AI assistant', s:'for example ChatGPT', slot:'proto'}, {id:'m', x:640, y:190, ic:'lambda', t:'Checkout API', s:'your business'}, {id:'ps', x:860, y:190, ab:'PSP', col:D4C.a2a, t:'Payment provider', s:'for example Stripe'}];
      edges = [{a:'u', b:'ai', n:1, t:'"buy this"'}, {a:'ai', b:'m', n:2, t:'checkout (ACP)', lp:[440, 206]}, {a:'ai', b:'ps', n:3, t:'payment token', k:'token', pts:[[256, 110], [886, 110]], lp:[560, 110]}, {a:'m', b:'ps', n:4, t:'charge', lp:[760, 216]}];
      groups = [{x:150, y:20, w:300, h:395, t:'AI platform (outside AWS)', k:'ext'}, {x:560, y:140, w:230, h:275, t:'AWS account - merchant', k:'account'}, {x:810, y:140, w:135, h:275, t:'PSP', k:'ext'}];
      notes = ['<b>ACP</b>, the Agentic Commerce Protocol from Stripe and OpenAI (Apache 2.0): the assistant runs the checkout conversation; your business stays the merchant of record. First platform ChatGPT, first payment provider Stripe (Shared Payment Token). Simplified; read the spec at agenticcommerce.dev for the exact flow.', 'Not IBM\'s Agent Communication Protocol, which merged into A2A in 2025.'];
      steps = ['The buyer asks the assistant to buy a product.', 'The assistant runs your checkout over ACP.', 'It obtains a payment token from the payment provider.', 'Your checkout charges through the provider; you remain merchant of record.'];
    }
    return {groups:groups, nodes:nodes, edges:edges, notes:notes, steps:steps};
  }
});

/* ---------- d4s10: a vague tool set vs a well-described one ---------- */
Anim('a-tooldesc', {
  title:'Same task, two tool sets: vague vs well described (teaching simulator)',
  intro:'Task: "What did Jane Chen say about her late delivery?" The token counts and the wrong turn are illustrative, built from the failure modes Anthropic lists (wrong tool, wrong parameters, too much output). Press <b>Step</b>.',
  init:function(){ return {L:[], R:[], lt:0, rt:0, lc:0, rc:0}; },
  steps:[
    {c:'Left, the vague set: <code>search(q)</code> "Searches." and <code>lookup(id)</code> "Gets data." Right: <code>tickets_search(customer_name, query, response_format="concise", limit=5)</code> "Search support tickets by customer name and topic. Use for questions about what a customer reported. Returns at most 5 per page." and <code>customers_get_context(customer_id)</code>.', f:function(s){ s.L.push(['tools', 'search(q), lookup(id)']); s.R.push(['tools', 'tickets_search(...), customers_get_context(...)']); }},
    {p:'Left: which tool does the model call first?', c:'It guesses <code>lookup(id="Jane Chen")</code>: "id" could mean anything. The server returns <b>500 Internal Server Error</b>, an opaque error.', f:function(s){ s.L.push(['call 1', 'lookup(id="Jane Chen") -> "500 Internal Server Error"']); s.lc++; s.lt += 30; }},
    {c:'Left: it falls back to <code>search(q="late delivery")</code> and gets 40 raw rows with UUIDs, about 8,000 tokens, mostly other customers.', f:function(s){ s.L.push(['call 2', 'search("late delivery") -> 40 rows, uuid, mime_type ... (~8,000 tokens)']); s.lc++; s.lt += 8000; }},
    {c:'Right: one call, <code>tickets_search(customer_name="Jane Chen", query="late delivery")</code>, returns 2 concise tickets with names, not ids (about 70 tokens).', f:function(s){ s.R.push(['call 1', 'tickets_search(...) -> 2 tickets, concise (~70 tokens)']); s.rc++; s.rt += 70; }},
    {p:'Right, a variant: the user misspelled "Jane Chan". What should the tool return?', c:'A <b>tool execution error</b> with <code>isError: true</code> and a fix: "No customer named \'Jane Chan\'. Closest match: \'Jane Chen\' (2 tickets). Retry with that name." The model corrects itself on the next call.', f:function(s){ s.R.push(['variant', 'isError: true, "Closest match: Jane Chen. Retry with that name."']); s.rc++; s.rt += 45; }},
    {c:'Left: the model answers from a ticket that belongs to another customer. Right: correct answer, quoting Jane\'s two tickets.', f:function(s){ s.L.push(['answer', 'wrong customer']); s.R.push(['answer', 'correct, cites 2 tickets']); s.done = true; }}
  ],
  render:function(s, el){
    var col = function(t, rows, calls, tok, bad){ return '<div style="min-width:0"><div class="small" style="font-weight:700;margin-bottom:4px;color:' + (bad ? '#e5484d' : '#159a5a') + '">' + t + '</div>' + (rows.length ? rows.map(function(r, i){ return d4row(d4pill(r[0], r[0] === 'answer' ? (bad ? D4C.pay : D4C.agui) : D4C.grey), '<code>' + esc(r[1]) + '</code>', i === rows.length - 1 && !s.done); }).join('') : '<p class="small">-</p>') + '<div class="meter"><div>Calls <b>' + calls + '</b></div><div>Result tokens <b>' + fmt(tok) + '</b></div></div></div>'; };
    el.innerHTML = '<div class="two">' + col('Vague tool set', s.L, s.lc, s.lt, true) + col('Well-described tool set', s.R, s.rc, s.rt, false) + '</div>';
  }
});

/* ---------- d4s10: tool definition before / after ---------- */
(function(){
  var root = document.getElementById('w-toolba'); if (!root) return;
  root.classList.add('wid');
  var FIX = [
    {k:'name', t:'Specific, namespaced name', why:'"query" says nothing; "orders_search" names the service and the action.'},
    {k:'desc', t:'Description: what, when, when not', why:'The model reads it on every call to choose between tools.'},
    {k:'param', t:'Unambiguous parameter names', why:'"user" could be a name, an email or an id; "customer_id" cannot.'},
    {k:'page', t:'limit + cursor with small defaults', why:'Keeps results far below Claude Code\'s 25,000-token default cap.'},
    {k:'fmt', t:'response_format concise | detailed', why:'Concise by default (72 vs 206 tokens in Anthropic\'s example).'},
    {k:'err', t:'Actionable errors (isError)', why:'The model can fix a bad call instead of retrying blindly.'},
    {k:'ann', t:'Annotations (readOnlyHint)', why:'Lets the client skip confirmation for safe reads; still only a hint.'}
  ];
  var on = {};
  function tool(){
    var props = {}; props[on.param ? 'customer_id' : 'user'] = {type:'string'}; if (on.param) props.customer_id.description = 'Customer id, for example "c-4411". Use customers_find first if you only have a name.';
    props[on.name ? 'query' : 'q'] = {type:'string'}; if (on.desc) props[on.name ? 'query' : 'q'].description = 'Words to match in order notes, for example "late delivery".';
    if (on.page) { props.limit = {type:'integer', 'default':5, maximum:20}; props.cursor = {type:'string'}; }
    if (on.fmt) props.response_format = {type:'string', 'enum':['concise', 'detailed'], 'default':'concise'};
    var t = {name:on.name ? 'orders_search' : 'query', description:on.desc ? 'Search one customer\'s orders by keywords in the order notes. Use for questions about a specific customer\'s orders. Do not use for product catalog questions (use catalog_search). Returns order number, status, amount and date.' : 'Runs a query.', inputSchema:{type:'object', properties:props, required:[on.param ? 'customer_id' : 'user']}};
    if (on.ann) t.annotations = {readOnlyHint:true, openWorldHint:false};
    return t;
  }
  function draw(){
    var n = FIX.filter(function(f){ return on[f.k]; }).length;
    var risks = FIX.filter(function(f){ return !on[f.k]; }).map(function(f){ return '<li><b>' + esc(f.t) + ' missing:</b> ' + esc(f.why) + '</li>'; }).join('');
    var err = on.err ? {resultType:'complete', content:[{type:'text', text:'No customer "c-44l1". Customer ids look like "c-4411"; call customers_find with a name to get one.'}], isError:true} : {jsonrpc:'2.0', id:9, error:{code:-32603, message:'Internal error'}};
    root.innerHTML = '<div class="wh">&#9745; Fix a tool definition: before and after</div><div class="wb"><div class="chk">' + FIX.map(function(f){ return '<label class="' + (on[f.k] ? 'on' : '') + '" title="' + esc(f.why) + '"><input type="checkbox" data-k="' + f.k + '"' + (on[f.k] ? ' checked' : '') + '>' + esc(f.t) + '</label>'; }).join('') + '</div>' +
      '<div style="margin:8px 0;display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" data-all="1">Apply all</button><button class="btn sm" data-none="1">Back to "before"</button></div>' +
      '<div class="kpis"><div><b class="tbscore">' + n + ' / ' + FIX.length + '</b><span>principles applied</span></div><div><b>' + (on.page && on.fmt ? '~70' : (on.page ? '~200' : '~8,000')) + '</b><span>tokens per typical result (illustrative)</span></div></div>' +
      '<div class="two"><div style="min-width:0">' + msgCard('res', 'tools/list entry', 'server -> client', tool(), ['name']) + '</div><div style="min-width:0">' + msgCard('res', 'What a bad call returns', 'server -> client', err, ['isError', 'text', 'message']) +
      (risks ? '<b class="small">Still at risk</b><ul class="small">' + risks + '</ul>' : '<div class="callout tip"><b class="h">All seven applied</b>Now measure it: run your evaluation tasks before and after.</div>') + '</div></div></div>' +
      '<div class="wf">Teaching simulator. Principles from Anthropic, "Writing effective tools for agents"; MCP error shapes from the 2026-07-28 tools page. Token figures are illustrative.</div>';
    $$('input[data-k]', root).forEach(function(c){ c.onchange = function(){ on[c.getAttribute('data-k')] = c.checked; draw(); }; });
    $('[data-all]', root).onclick = function(){ FIX.forEach(function(f){ on[f.k] = true; }); draw(); };
    $('[data-none]', root).onclick = function(){ on = {}; draw(); };
  }
  draw();
})();
