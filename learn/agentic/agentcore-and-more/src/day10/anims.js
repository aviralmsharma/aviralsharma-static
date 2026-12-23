/* ===================== DEEP DIVE B (PLATFORM MAP) ANIMATIONS, DIAGRAMS, WIDGETS ===================== */
function d10pill(t, col){ return '<span style="display:inline-block;background:' + col + ';color:#fff;font-weight:700;font-size:.72rem;padding:2px 7px;border-radius:5px;margin:1px 2px;white-space:nowrap">' + t + '</span>'; }
function d10ic(k){ return '<svg width="22" height="22" style="flex:none" aria-hidden="true"><use href="#i-' + k + '"/></svg>'; }
function d10ab(t, col){ return '<span style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:4px;background:' + col + ';color:#fff;font-size:.6rem;font-weight:700">' + t + '</span>'; }
function d10lanes(names, on){ return '<div class="lanes" style="grid-template-columns:repeat(' + names.length + ',minmax(0,1fr))">' + names.map(function(n){ return '<div class="lane' + (on === n[0] ? ' on' : '') + '" style="overflow-wrap:anywhere">' + n[1] + (n[2] ? '<small>' + n[2] + '</small>' : '') + '</div>'; }).join('') + '</div>'; }
function d10row(a, b, on){ return '<div class="fade" style="display:flex;gap:8px;align-items:baseline;padding:3px 8px;margin:2px 0;border-radius:6px;font-size:.84rem;' + (on ? 'background:rgba(255,153,0,.16);outline:1px solid #ff9900' : 'background:var(--card)') + '">' + a + '<span style="flex:1;min-width:0">' + b + '</span></div>'; }
function d10foot(id, html){ var r = document.getElementById(id); if (r) r.insertAdjacentHTML('afterend', '<p class="small" style="margin-top:4px">' + html + '</p>'); }
var D10V = {ms:['MS', '#2d6be0'], gg:['GG', '#159a5a'], db:['DB', '#d9480f'], sf:['SF', '#1c8ad6'], oa:['OA', '#444444'], an:['AN', '#b5651d'], sa:['SA', '#0b7bbd'], sn:['SN', '#2f8f6f'], cs:['CS', '#2d6be0']};
function d10t(v, x, y, t, s){ var c = D10V[v]; return {id:v + (t || ''), x:x, y:y, ab:c[0], col:c[1], t:t, s:s, sz:36}; }

/* ---------- section 1: four families around a startup's AWS account ---------- */
Arch('dg-d10families', {
  title:'Four families of agent platform, and how each one meets AWS', w:920, h:400,
  intro:'A startup runs its app and agents on AWS. Press <b>Step</b> to see how each family of platform connects. Families as of Dec 2026.',
  build:function(){
    var nodes = [
      {id:'u', x:20, y:120, ic:'users', t:'Users'},
      {id:'app', x:180, y:120, ic:'app', t:'Your app'},
      {id:'ac', x:330, y:120, ic:'agentcore', t:'AgentCore'},
      {id:'br', x:440, y:308, ic:'bedrock', t:'Bedrock'},
      d10t('ms', 615, 34, 'Foundry'), d10t('gg', 735, 34, 'Gemini platform'),
      d10t('sa', 615, 128, 'Agentforce'), d10t('sn', 715, 128, 'ServiceNow'), d10t('cs', 815, 128, 'Copilot Studio'),
      d10t('db', 615, 222, 'Databricks'), d10t('sf', 735, 222, 'Snowflake'),
      d10t('oa', 615, 316, 'OpenAI'), d10t('an', 735, 316, 'Anthropic')
    ];
    var edges = [
      {a:'u', b:'app', t:'use'},
      {a:'app', b:'ac', t:'invoke'},
      {a:'ac', b:'br', t:'model calls', pts:[[466, 160]], lp:[500, 270]},
      {a:'msFoundry', b:'ac', n:1, t:'Entra / ADK / A2A', k:'token', pts:[[356, 52]], lp:[470, 52]},
      {a:'ac', b:'saAgentforce', n:4, t:'A2A or MCP', k:'bi', lp:[436, 146]},
      {a:'ac', b:'dbDatabricks', n:2, t:'MCP tool', lp:[520, 204]},
      {a:'dbDatabricks', b:'br', t:'external model', k:'token', lp:[530, 300]},
      {a:'oaOpenAI', b:'br', n:3, t:'models on Bedrock', k:'token', lp:[486, 334]}
    ];
    var groups = [
      {x:100, y:20, w:460, h:375, t:'AWS Cloud', k:'cloud'},
      {x:120, y:80, w:420, h:305, t:'Startup AWS account', k:'account'},
      {x:590, y:10, w:310, h:88, t:'Hyperscalers', k:'ext'},
      {x:590, y:104, w:310, h:88, t:'SaaS agents', k:'ext'},
      {x:590, y:198, w:310, h:88, t:'Data platforms', k:'ext'},
      {x:590, y:292, w:310, h:88, t:'Model labs', k:'ext'}
    ];
    return {groups:groups, nodes:nodes, edges:edges,
      steps:['Hyperscaler platforms: AWS, Microsoft Foundry, Google\'s agent platform cover most layers. Their pieces meet AWS through identity (Entra ID tokens), frameworks (ADK runs on AgentCore Runtime) and A2A.',
        'Data platforms: Databricks and Snowflake run on AWS; agents call them through MCP. Databricks can also call Bedrock as an external model.',
        'Model labs: OpenAI and Anthropic models and harnesses reach you through Bedrock.',
        'SaaS agents: Agentforce, ServiceNow, Copilot Studio work inside their app; connect over A2A or MCP.']};
  }
});
d10foot('dg-d10families', 'Families as of Dec 2026. Vendor tiles are neutral labels, not logos. Sources: vendor docs listed at the end of the page.');

/* ---------- section 2: the 13 layers, built bottom-up ---------- */
(function(){
  var L = [
    ['Model access', 'Bedrock', 'Foundry models / Model Garden / Unity Gateway', 'bedrock'],
    ['Framework / SDK', 'Strands or any framework', 'Agent Framework / ADK / Agents SDK', ''],
    ['Managed runtime / harness', 'AgentCore Runtime and Harness', 'Agent Runtime (3 vendors use the name)', 'agentcore'],
    ['Tool gateway / MCP', 'AgentCore Gateway', 'Toolboxes / Agent Gateway / Unity AI Gateway / Snowflake MCP server', 'agentcore'],
    ['Identity for agents', 'AgentCore Identity', 'Entra identity / Agent Identity', 'agentcore'],
    ['Memory', 'AgentCore Memory', 'Memory (preview) / Memory Bank / Lakebase memory', 'agentcore'],
    ['Knowledge / RAG / vectors', 'Knowledge Bases, S3 Vectors', 'Foundry IQ / RAG Engine / AI Search / Cortex Search', 's3'],
    ['Guardrails', 'Bedrock Guardrails, AgentCore Policy', 'Content Safety / Model Armor', 'bedrock'],
    ['Evaluation', 'AgentCore Evaluations', 'MLflow evaluation / Agent evaluation', 'agentcore'],
    ['Observability', 'AgentCore Observability (OTEL to CloudWatch)', 'MLflow Tracing / Application Insights / Unified Trace Viewer', 'cloudwatch'],
    ['Governance / registry', 'AWS Agent Registry', 'Entra Agent Registry / Agent Registry / Unity Catalog', 'agentcore'],
    ['Data platform integration', 'Gateway targets, Athena, partner MCP', 'native in Databricks and Snowflake', 'agentcore'],
    ['Pricing model', 'Consumption (tokens, vCPU-hours, GB-hours, calls)', 'credits / seats / harness-based billing', 'costexplorer']
  ];
  var C = ['<b>Model access</b>: which models, through which API. AWS: Bedrock.',
    '<b>Framework / SDK</b>: where the loop is written. AWS: Strands or any framework.',
    '<b>Managed runtime / harness</b>: who runs and isolates the loop. AWS: AgentCore Runtime and Harness.',
    '<b>Tool gateway / MCP</b>. AWS: AgentCore Gateway.',
    '<b>Identity for agents</b>. AWS: AgentCore Identity.',
    '<b>Memory</b>. AWS: AgentCore Memory.',
    '<b>Knowledge / RAG / vectors</b>. AWS: Knowledge Bases, S3 Vectors.',
    '<b>A policy layer</b> decides whether a tool call is allowed (AgentCore Policy), not the content guardrail. <b>Guardrails</b>. AWS: Bedrock Guardrails for content, AgentCore Policy for tool calls.',
    '<b>Evaluation</b>. AWS: AgentCore Evaluations.',
    '<b>Observability</b>. AWS: AgentCore Observability (OTEL to CloudWatch).',
    '<b>Governance / registry</b>. AWS: AWS Agent Registry.',
    '<b>Data platform integration</b>. AWS: Gateway targets, Athena, partner MCP.',
    '<b>Pricing model</b>. AWS: consumption (tokens, vCPU-hours, GB-hours, calls).',
    '13 layers. Name the layer first, then the vendor. As of Dec 2026.'];
  var steps = C.map(function(c, i){ var st = {c:c, f:function(s){ s.n = Math.min(13, i + 1); s.all = i === 13; }}; if (i === 7) st.p = 'Which layer decides whether a tool call is allowed?'; return st; });
  Anim('a-d10layers', {
    title:'The 13 layers, bottom-up: the AWS answer on the left, the same job elsewhere on the right',
    intro:'Every agent platform covers some of the same 13 layers. Press <b>Step</b> to build the stack from model access upwards.',
    init:function(){ return {n:0, all:false}; },
    steps:steps,
    render:function(s, el){
      var bars = L.slice(0, s.n).map(function(r, i){
        var on = !s.all && i === s.n - 1;
        var ic = r[3] ? d10ic(r[3]) : d10ab('SDK', '#5a6b86');
        return '<div style="display:grid;grid-template-columns:24px minmax(0,1fr) minmax(0,1fr);gap:8px;align-items:center;padding:2px 8px;margin:2px 0;border-radius:7px;font-size:.78rem;line-height:1.3;border:1px solid ' + (on ? '#ff9900' : 'var(--line2)') + ';background:' + (on ? 'rgba(255,153,0,.16)' : 'var(--card)') + '">' +
          '<b style="font-family:var(--mono)">' + (i + 1) + '</b>' +
          '<span style="display:flex;gap:6px;align-items:center;min-width:0">' + ic + '<span style="min-width:0"><b>' + r[0] + '</b>: ' + r[1] + '</span></span>' +
          '<span style="min-width:0;color:var(--muted);border-left:1px dashed var(--line2);padding-left:8px">' + r[2] + '</span></div>';
      });
      var head = '<div class="small" style="display:grid;grid-template-columns:24px minmax(0,1fr) minmax(0,1fr);gap:8px;padding:0 8px;font-weight:700"><span>#</span><span>Layer and AWS answer</span><span>Same job elsewhere</span></div>';
      el.innerHTML = s.n ? head + '<div style="display:flex;flex-direction:column-reverse">' + bars.join('') + '</div>' + (s.all ? '<p class="small fade">Bottom (1) to top (13). Names elsewhere as of Dec 2026, from each vendor\'s docs.</p>' : '') : '<p class="small">The stack is empty. Layer 1 (model access) goes at the bottom.</p>';
    }
  });
})();

/* ---------- section 2: the Rosetta stone matrix ---------- */
(function(){
  var V = [['aws', 'AWS'], ['ms', 'Microsoft'], ['gg', 'Google'], ['db', 'Databricks'], ['sf', 'Snowflake'], ['oa', 'OpenAI'], ['an', 'Anthropic']];
  var X = 'not checked|x|';
  var R = [
    ['Model access', 'Bedrock (Converse, Messages, OpenAI-compatible)|g|r05', 'Foundry model catalog (GPT-4o, Llama, DeepSeek examples)|g|MSF1', 'Model Garden, over 200 models|g|GCP2', 'Unity Gateway + Foundation Model APIs; external models incl. Bedrock|g|DBX2, DBX4', 'Cortex models, auto selection; cross-region inference|g|SNO1, SNO4', 'Responses API|g|OAI1', 'Claude API / Messages API|g|ANT1'],
    ['Framework / SDK', 'Strands; any framework|g|r03', 'Microsoft Agent Framework (.NET, Python; Go preview)|g|MSF2', 'ADK|g|GCP4', 'Bring your own (LangGraph, Agno, CrewAI, Claude Code SDK, OpenAI Agents SDK); Omnigent|g|DBX1', 'Agent object (no SDK needed)|n|SNO1', 'Agents SDK|n|OAI1', 'Claude Agent SDK|n|r10b'],
    ['Runtime / harness', 'AgentCore Runtime (microVM per session), Harness|g|r01', 'Agent Runtime: prompt, voice, hosted agents|n|MSF1', 'Agent Runtime (formerly Agent Engine); Managed Agents API|n|GCP2', 'Agent Runtime on Databricks Apps; DurableAgentServer; Sandbox|n|DBX2', 'Cortex Agents runs the loop|n|SNO1', 'Agents API: managed Codex harness|n|OAI1', 'Claude Managed Agents (beta)|p|ANT1'],
    ['Tool gateway / MCP', 'AgentCore Gateway (MCP, HTTP, inference targets)|g|r02', 'Toolboxes (one managed MCP endpoint); APIM AI gateway|n|MSF1, MSF3', 'Agent Gateway|n|GCP2', 'Managed MCP servers; Unity AI Gateway|n|DBX2', 'Snowflake-managed MCP server; MCP connectors|n|SNO3', 'MCP in Agents API; hosted tools|n|OAI1', 'MCP servers in Managed Agents; on Bedrock via AgentCore Gateway|n|ANT1, ANT2'],
    ['Identity', 'AgentCore Identity (Cognito, Okta, Entra; token vault; OBO)|g|r02', 'Microsoft Entra identity, RBAC|n|MSF1', 'Agent Identity (unique ID per agent)|n|GCP1, GCP2', 'Unity Catalog permissions; Sandbox downscoped access|n|DBX1', 'Snowflake roles; OAuth / External OAuth for MCP|n|SNO1, SNO3', X, 'IAM on Bedrock and Claude Platform on AWS|n|ANT2, ANT3'],
    ['Memory', 'AgentCore Memory|g|r02', 'Memory: user profile, chat summary, procedural|p|MSF5', 'Sessions, Memory Bank, Memory Profiles|n|GCP1, GCP2', 'Agent memory and sessions, backed by Lakebase|n|DBX2', 'Threads; user memory in Snowflake CoWork|n|SNO1, SNO2', 'Agents API sessions; SDK sessions|n|OAI1', 'Sessions in Managed Agents|n|ANT1'],
    ['Knowledge / vectors', 'Knowledge Bases, S3 Vectors, OpenSearch|g|Day 6 page, research/02', 'Foundry IQ (Azure AI Search); file search|n|MSF5', 'RAG Engine, Vector Search|n|GCP2', 'AI Search (formerly the Vector Search page)|n|DBX3', 'Cortex Search (hybrid)|n|SNO5', X, X],
    ['Guardrails', 'Bedrock Guardrails; AgentCore Policy for tool calls|g|r02, r05', 'Foundry guardrails, 4 intervention points (tool points preview)|p|MSF4', 'Model Armor|n|GCP3', 'Unity Gateway guardrails; contextual policies in SQL|n|DBX1, DBX2', X, 'Guardrails library (open source)|n|OAI2', X],
    ['Evaluation', 'AgentCore Evaluations|g|r02', 'Foundry evaluations|n|MSF1', 'Agent evaluation, simulation|n|GCP2', 'MLflow evaluation (LLM judges, custom scorers)|n|DBX2', 'Cortex Agent evaluations|n|SNO1', 'Evals retired 2026-11-30|r|OAI2', X],
    ['Observability', 'AgentCore Observability (OTEL, CloudWatch)|g|r02', 'Tracing, metrics, Application Insights|n|MSF1', 'Observability, Unified Trace Viewer|n|GCP2', 'MLflow Tracing, traces in Unity Catalog|n|DBX2', 'Monitoring: threads, logs, traces|n|SNO1', 'Agents API observability|n|OAI1', X],
    ['Governance / registry', 'AWS Agent Registry (GA 2026-08)|g|r02', 'Entra Agent Registry; Foundry Control Plane|n|MSF1, MSF4', 'Agent Registry|n|GCP2', 'Unity Catalog registry for agents, tools, models|n|DBX1', 'Schema-level agent objects; RBAC|n|SNO1', X, X],
    ['Data platform integration', 'Gateway targets; Athena and Glue; partner MCP|n|r02, r11-day8', 'Foundry IQ; connectors (not compared)|n|MSF5', 'Connectors in the Gemini Enterprise app|n|GCP1', 'Native (Unity Catalog, Genie)|n|DBX2', 'Native (Analyst, Search)|n|SNO1', X, X],
    ['Pricing model', 'Consumption: tokens, Runtime vCPU-h and GB-h (no CPU charge in I/O wait), Gateway calls|n|r01', X, X, X, 'Credits: orchestration tokens, Analyst tokens, Search index size x time, warehouse for custom tools|n|SNO1', X, 'Claude Platform on AWS bills through AWS Marketplace|n|ANT3']
  ];
  var ST = {g:'GA', p:'Preview or beta', n:'status not stated on this page', r:'Retired', x:'not checked'};
  function src(s){ return s.split(', ').map(function(k){ return /^r\d/.test(k) ? 'research/' + k.slice(1) : k; }).join(', '); }
  function cell(layer, vi, raw){ var p = raw.split('|'); return {t:p[0], st:p[1], src:p[2] ? src(p[2]) : '', v:V[vi][1], layer:layer}; }
  var rows = R.map(function(r){ return {layer:r[0], cells:r.slice(1).map(function(c, i){ return cell(r[0], i, c); })}; });
  function tip(c){ return c.st === 'x' ? c.v + ' - ' + c.layer + ': not checked for this page. Do not quote.' : c.t + ' - ' + c.v + ', ' + c.layer + '. Status: ' + ST[c.st] + '. Source: ' + c.src + ' (research/12b). Read 2026-12-22.'; }
  var root = document.getElementById('w-d10rosetta'); if (!root) return;
  root.classList.add('wid');
  var on = {aws:1, ms:1, gg:1, db:1, sf:1, oa:1, an:1}, lay = 'all', stf = 'all', det = '';
  root.innerHTML = '<div class="wh">&#9638; Rosetta stone: one layer, seven vendors (as of Dec 2026)</div><div class="wb"><div class="mxf" data-r="vend"></div>' +
    '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;font-size:.85rem;margin-bottom:6px"><label style="display:flex;gap:6px;align-items:center;min-width:0;max-width:100%">Layer <select data-r="lay" style="font:inherit;padding:3px 6px;border-radius:7px;border:1px solid var(--line2);background:var(--card);color:var(--ink);min-width:0;width:15em;max-width:100%"><option value="all">All 13 layers</option>' + rows.map(function(r, i){ return '<option value="' + i + '">' + (i + 1) + ' ' + esc(r.layer) + '</option>'; }).join('') + '</select></label>' +
    '<label>Status <select data-r="st" style="font:inherit;padding:3px 6px;border-radius:7px;border:1px solid var(--line2);background:var(--card);color:var(--ink)"><option value="all">All</option><option value="g">GA only</option><option value="p">Preview or beta only</option></select></label></div>' +
    '<div data-r="out"></div><div data-r="det" class="small" style="margin-top:8px;padding:6px 10px;border:1px dashed var(--line2);border-radius:8px" hidden></div></div>' +
    '<div class="wf">As of Dec 2026. Hover or tap a cell for its status and source. Greyed "not checked" cells were not verified: do not quote them. Sources: research/12b-platforms.md and the list at the end of the page.</div>';
  var vend = $('[data-r=vend]', root), out = $('[data-r=out]', root), detb = $('[data-r=det]', root);
  function show(c){
    if (c.st === 'x') return '<span style="color:var(--muted);font-style:italic">not checked - do not quote</span>';
    if (stf !== 'all' && c.st !== stf) return '<span style="color:var(--muted)">-</span>';
    return esc(c.t) + (c.st === 'p' && !/\((beta|preview)\)/i.test(c.t) ? ' ' + d10pill('preview', '#e2680a') : '') + (c.st === 'r' ? ' ' + d10pill('retired', '#7d8998') : '');
  }
  function draw(){
    vend.innerHTML = V.map(function(v){ return '<button data-v="' + v[0] + '" class="' + (on[v[0]] ? 'on' : '') + '" title="Show or hide ' + v[1] + '">' + v[1] + '</button>'; }).join('');
    var vis = V.map(function(v, i){ return [v, i]; }).filter(function(x){ return on[x[0][0]]; });
    var rs = rows.map(function(r, i){ return [r, i]; }).filter(function(x){ return lay === 'all' || String(x[1]) === lay; });
    var narrow = root.clientWidth < 720, html = '';
    if (!vis.length) html = '<p class="small">Pick at least one vendor.</p>';
    else if (narrow) {
      html = vis.map(function(x){ var v = x[0];
        return '<div class="d10card" style="border:1px solid var(--line2);border-radius:10px;padding:8px 10px;margin:6px 0;background:var(--card)"><b>' + v[1] + '</b>' + rs.map(function(y){ var c = y[0].cells[x[1]];
          return '<div data-c="' + y[1] + '-' + x[1] + '" title="' + esc(tip(c)) + '" style="cursor:pointer;font-size:.82rem;padding:3px 0;border-top:1px solid var(--line);' + (c.st === 'x' ? 'opacity:.6' : '') + '"><span style="color:var(--muted)">' + (y[1] + 1) + ' ' + esc(y[0].layer) + ':</span> ' + show(c) + '</div>'; }).join('') + '</div>'; }).join('');
    } else {
      html = '<div class="tw"><table class="mx" style="font-size:.76rem;line-height:1.35;table-layout:fixed"><tr><th style="width:15%">Layer</th>' + vis.map(function(x){ return '<th style="white-space:normal">' + x[0][1] + '</th>'; }).join('') + '</tr>' +
        rs.map(function(y){ return '<tr><td><b style="display:inline">' + (y[1] + 1) + '</b> ' + esc(y[0].layer) + '</td>' + vis.map(function(x){ var c = y[0].cells[x[1]];
          return '<td data-c="' + y[1] + '-' + x[1] + '" title="' + esc(tip(c)) + '" class="' + (c.st === 'x' ? 'cn' : '') + '" style="cursor:pointer;overflow-wrap:anywhere;' + (c.st === 'x' ? 'opacity:.6' : '') + (x[0][0] === 'aws' ? ';background:var(--soft)' : '') + '">' + show(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
    }
    out.innerHTML = html;
    detb.hidden = !det; detb.textContent = det;
  }
  root.addEventListener('click', function(e){
    var b = e.target.closest('[data-v]'); if (b) { var k = b.getAttribute('data-v'); on[k] = on[k] ? 0 : 1; draw(); return; }
    var c = e.target.closest('[data-c]'); if (c) { var p = c.getAttribute('data-c').split('-'); det = tip(rows[+p[0]].cells[+p[1]]); draw(); }
  });
  root.addEventListener('change', function(e){ var s = e.target.closest('select[data-r]'); if (!s) return; if (s.getAttribute('data-r') === 'lay') lay = s.value; else stf = s.value; draw(); });
  var rt = null; window.addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(draw, 120); });
  draw();
  root._rows = rows;
})();

/* ---------- section 3: Foundry pieces next to AWS (swap the agent type) ---------- */
Arch('dg-d10foundry', {
  title:'Foundry Agent Service pieces and their AWS counterparts', w:900, h:500,
  slots:{ftype:{t:'Agent type', def:'prompt', opts:[{k:'prompt', t:'Prompt agent', tip:'Instructions, model and tools; no code'}, {k:'hosted', t:'Hosted agent', tip:'Your container, managed endpoint'}, {k:'voice', t:'Voice prompt agent', tip:'Voice-based prompt agent: real-time voice through Voice Live'}, {k:'resp', t:'Responses API', tip:'Responses API from elsewhere: Foundry models and tools from your own agent'}]}},
  build:function(sel){
    var f = sel.ftype;
    var L = {prompt:'Prompt agent', hosted:'Hosted agent (container)', voice:'Voice prompt agent (Voice Live)', resp:'Responses API'}[f];
    var Rn = {prompt:{ic:'agentcore', t:'AgentCore Harness'}, hosted:{ic:'agentcore', t:'AgentCore Runtime'}, voice:{ic:'nova', t:'Runtime + Nova Sonic'}, resp:{ic:'bedrock', t:'Bedrock APIs'}}[f];
    var ys = [50, 120, 190, 260, 330, 400];
    var left = [L, 'Toolboxes', 'Guardrails', 'Memory (preview)', 'Entra identity', 'APIM AI gateway'];
    var right = [Rn, {ic:'agentcore', t:'Gateway'}, {ic:'bedrock', t:'Guardrails'}, {ic:'agentcore', t:'Memory'}, {ic:'agentcore', t:'Identity'}, {ic:'agentcore', t:'Gateway inference'}];
    var nodes = [], edges = [];
    ys.forEach(function(y, i){
      nodes.push({id:'l' + i, x:200, y:y, ab:'MS', col:'#2d6be0', t:left[i], sz:40, slot:i === 0 ? 'ftype' : null});
      var r = right[i]; nodes.push({id:'r' + i, x:660, y:y, ic:r.ic, t:r.t, sz:40});
      edges.push({a:'l' + i, b:'r' + i, n:i + 1, t:i === 0 ? 'same job' : '', k:'token', lp:[450, y + 20]});
    });
    nodes.push({id:'brm', x:785, y:400, ic:'bedrock', t:'Bedrock models', sz:40});
    edges.push({a:'l5', b:'brm', n:7, t:'Microsoft docs: Bedrock supported', pts:[[150, 420], [150, 475], [862, 475], [862, 420]], lp:[500, 475]});
    var notes = {
      prompt:'Instructions, model and tools; Foundry runs it with no code. AWS counterpart: AgentCore Harness (config-defined loop, no harness charge).',
      hosted:'Your code and framework in a container with a managed endpoint, scaling and identity. AWS counterpart: AgentCore Runtime (microVM per session).',
      voice:'Real-time voice without hosting orchestration. On AWS the Day 8 voice pattern runs Nova Sonic bidirectional streaming on Runtime.',
      resp:'Call Foundry models and tools from an agent you already run. AWS counterpart: call Bedrock (Converse, Messages, OpenAI-compatible) from your own compute.'
    }[f];
    return {groups:[{x:20, y:20, w:400, h:470, t:'Microsoft Foundry (as of Dec 2026)', k:'ext'}, {x:480, y:20, w:400, h:470, t:'AWS', k:'cloud'}], nodes:nodes, edges:edges,
      notes:[notes, 'The other rows do not change with the agent type. Memory and the tool call and tool response guardrail points are preview in Foundry as of Dec 2026.'],
      steps:['Agent type: ' + L + ' maps to ' + Rn.t + '.', 'Toolboxes (one managed MCP endpoint with central auth) map to AgentCore Gateway.', 'Foundry guardrails (Azure AI Content Safety, four intervention points) map to Bedrock Guardrails, plus AgentCore Policy for tool calls.', 'Foundry Memory (preview: user profile, chat summary, procedural) maps to AgentCore Memory long-term strategies.', 'Microsoft Entra identity maps to AgentCore Identity, which also accepts Entra ID tokens.', 'The APIM AI gateway governs model, MCP and A2A traffic; the closest AWS piece is AgentCore Gateway inference targets.', 'Microsoft\'s docs name Amazon Bedrock as a supported non-Microsoft provider behind the APIM AI gateway.']};
  }
});
d10foot('dg-d10foundry', 'Foundry facts from Microsoft Learn (Foundry Agent Service overview, guardrails, memory, APIM AI gateway), as of Dec 2026.');

/* ---------- section 4: renames and retirements timeline ---------- */
(function(){
  var E = [
    ['Jun 2025', 'Google A2A', 'Linux Foundation A2A project', 'AWS, Cisco, Google, Microsoft, Salesforce, SAP, ServiceNow found the project.', 'mv'],
    ['Apr 2026', 'Vertex AI', 'Gemini Enterprise Agent Platform', 'Google Cloud Next: "the evolution of Vertex AI".', 'mv'],
    ['2026', 'Vertex AI Agent Engine', 'Agent Runtime', 'Same product, new name.', 'mv'],
    ['Dec 2026 docs', 'Gemini Enterprise Agent Platform', 'also: the Gemini platform (or simply Gemini)', 'How Google\'s docs overview names it; both names are current.', 'al'],
    ['2026', 'Azure AI Foundry', 'Microsoft Foundry', 'Roles renamed too: Azure AI User became Foundry User.', 'mv'],
    ['Nov 30, 2026', 'OpenAI Agent Builder and Evals', 'retired; Agents SDK recommended', 'Announced Jun 3, 2026.', 'rt'],
    ['Dec 2026 docs', 'Databricks Vector Search page; Snowflake Intelligence page', 'Databricks AI Search; Snowflake CoWork', 'Docs pages renamed.', 'mv']
  ];
  var C = ['<b>Jun 2025</b>: Google transfers A2A to the Linux Foundation; AWS, Cisco, Google, Microsoft, Salesforce, SAP, ServiceNow found the project.',
    '<b>Apr 2026, Google Cloud Next</b>: Vertex AI &#8594; Gemini Enterprise Agent Platform ("the evolution of Vertex AI").',
    '<b>2026</b>: Vertex AI Agent Engine &#8594; <b>Agent Runtime</b>, on Gemini Enterprise Agent Platform.',
    '<b>Dec 2026 docs</b>: Google\'s overview calls it "the Gemini platform (or, simply Gemini)".',
    '<b>2026</b>: Azure AI Foundry &#8594; Microsoft Foundry (Foundry roles renamed too: Azure AI User &#8594; Foundry User).',
    '<b>Announced Jun 3, 2026; effective Nov 30, 2026</b>: OpenAI Agent Builder and Evals retired; Agents SDK recommended. Retired, not renamed.',
    '<b>Dec 2026 docs</b>: Databricks Vector Search page &#8594; Databricks AI Search; Snowflake Intelligence page &#8594; Snowflake CoWork.',
    'Map by function, not by name. All as of Dec 2026; vendor sources at the end of the page.'];
  var steps = C.map(function(c, i){ var st = {c:c, f:function(s){ s.n = Math.min(7, i + 1); s.all = i === 7; }}; if (i === 2) st.p = 'A blog says "deploy to Vertex AI Agent Engine". What is that called now?'; return st; });
  Anim('a-d10renames', {
    title:'Renames and retirements, 2025-2026: decode an old blog post',
    intro:'Old names live on in blogs, decks and customer slides. Press <b>Step</b> to move each one to its Dec 2026 name.',
    init:function(){ return {n:0, all:false}; },
    steps:steps,
    render:function(s, el){
      var rows = E.map(function(r, i){
        var done = i < s.n, on = !s.all && i === s.n - 1;
        return '<div style="display:grid;grid-template-columns:minmax(0,.7fr) minmax(0,1.2fr) 18px minmax(0,1.2fr);gap:8px;align-items:center;padding:5px 8px;margin:3px 0;border-radius:7px;font-size:.8rem;border:1px solid ' + (on ? '#ff9900' : 'var(--line2)') + ';background:' + (on ? 'rgba(255,153,0,.16)' : 'var(--card)') + (done ? '' : ';opacity:.45') + '">' +
          '<span style="font-family:var(--mono);font-size:.74rem">' + (done ? r[0] : '?') + '</span>' +
          '<span style="' + (done && r[4] !== 'al' ? 'text-decoration:line-through;color:var(--muted)' : 'font-weight:700') + '">' + r[1] + '</span><span>' + (r[4] === 'al' ? '=' : '&#8594;') + '</span>' +
          '<span>' + (done ? '<b' + (r[4] === 'rt' ? ' style="color:#e5484d"' : '') + '>' + r[2] + '</b><br><span class="small">' + r[3] + '</span>' : '<span style="color:var(--muted)">...</span>') + '</span></div>';
      }).join('');
      el.innerHTML = '<div class="small" style="display:grid;grid-template-columns:minmax(0,.7fr) minmax(0,1.2fr) 18px minmax(0,1.2fr);gap:8px;padding:0 8px;font-weight:700"><span>When</span><span>Old name</span><span></span><span>Dec 2026 name</span></div>' + rows +
        (s.all ? '<div class="callout tip fade"><b class="h">Map by function</b>When a name does not match the docs, ask what it does (host the loop, screen prompts, store memory), then look up the layer.</div>' : '');
    }
  });
})();

/* ---------- section 5: coexistence with a data platform (swap the platform) ---------- */
Arch('dg-d10coexist', {
  title:'An agent on AgentCore next to the customer\'s data platform', w:960, h:430,
  slots:{dp:{t:'Data platform', def:'dbx', opts:[{k:'dbx', t:'Databricks', tip:'Managed MCP servers; Bedrock as an external model'}, {k:'snow', t:'Snowflake', tip:'Snowflake-managed MCP server exposing a Cortex Agent'}, {k:'none', t:'No data platform', tip:'S3, Glue, Athena, Knowledge Bases on AWS'}]}},
  build:function(sel){
    var d = sel.dp, none = d === 'none';
    var nodes = [
      {id:'u', x:20, y:150, ic:'users', t:'Users'},
      {id:'app', x:170, y:150, ic:'app', t:'Your app'},
      {id:'rt', x:350, y:150, ic:'agentcore', t:'Runtime', s:'agent'},
      {id:'gw', x:540, y:150, ic:'agentcore', t:'Gateway'},
      {id:'id', x:230, y:290, ic:'agentcore', t:'Identity'},
      {id:'br', x:450, y:290, ic:'bedrock', t:'Bedrock', s:none ? 'Knowledge Bases' : null},
      {id:'cw', x:640, y:290, ic:'cloudwatch', t:'CloudWatch', s:'Observability'}
    ];
    var dp = {dbx:{ab:'DB', col:'#d9480f', t:'Databricks', s:'Unity Catalog'}, snow:{ab:'SF', col:'#1c8ad6', t:'Snowflake', s:'Cortex Agent'}, none:{ic:'lambda', t:'Lambda tools'}}[d];
    dp.id = 'dp'; dp.x = 800; dp.y = 150; dp.slot = 'dp'; nodes.push(dp);
    var edges = [
      {a:'u', b:'id', n:1, t:'sign-in', lp:[156, 250]},
      {a:'u', b:'app', t:'uses', lp:[147, 176]},
      {a:'app', b:'rt', n:2, t:'invoke'},
      {a:'rt', b:'br', n:3, t:'reason', lp:[400, 262]},
      {a:'rt', b:'gw', t:'tools/call'},
      {a:'gw', b:'dp', n:4, t:none ? 'tools' : 'MCP (OAuth)', lp:[662, 176]},
      {a:'rt', b:'cw', n:5, t:'traces', k:'log', lp:[580, 262]}
    ];
    if (d === 'dbx') edges.push({a:'dp', b:'br', t:'external model', k:'token', pts:[[890, 176], [890, 390], [420, 390], [420, 316]], lp:[560, 390]});
    if (none) { nodes.push({id:'s3', x:800, y:290, ic:'s3', t:'S3 + Athena', s:'Glue, S3 Vectors'}); edges.push({a:'dp', b:'s3', t:'query', pts:[[890, 176], [890, 316]], lp:[890, 246]}); }
    var groups = [
      {x:100, y:15, w:850, h:405, t:'AWS Cloud', k:'cloud'},
      {x:115, y:40, w:820, h:370, t:'Same AWS Region', k:'region'},
      {x:130, y:65, w:580, h:335, t:'Startup account', k:'account'},
      none ? {x:735, y:65, w:185, h:335, t:'AWS data services', k:'box'} : {x:735, y:65, w:185, h:335, t:'Data platform (customer\'s)', k:'ext'}
    ];
    var notes = {
      dbx:['Agent on AgentCore calls Databricks-managed MCP servers (Genie, AI Search, SQL) through Gateway with OAuth; Unity Catalog permissions still apply.', 'Inside Databricks, Model Serving can call Bedrock as an external model with a Unity Catalog service credential that references an IAM role, optionally over PrivateLink.', 'The MCP pairing is this guide\'s pattern; the Bedrock provider is from Databricks docs (as of Dec 2026).'],
      snow:['Snowflake-managed MCP server exposes one Cortex Agent as the tool; Snowflake OAuth or External OAuth with your IdP; RBAC per tool.', 'Results leave Snowflake to the caller; recursion depth capped at 10. Set CORTEX_ENABLED_CROSS_REGION to an AWS value to keep inference on AWS.', 'Snowflake behaviour from Snowflake docs, as of Dec 2026.'],
      none:['No data platform yet: the Day 8 data analyst pattern (S3, Glue, Athena, S3 Vectors) on AWS, with Knowledge Bases for documents.', 'Gateway calls Lambda tools that query Athena; the same Gateway can add a Databricks or Snowflake target later.']
    }[d];
    return {groups:groups, nodes:nodes, edges:edges, notes:notes,
      steps:['User signs in; Identity validates the token.', 'Your app calls the agent on Runtime.', 'Agent calls Bedrock for reasoning.', none ? 'Agent calls Lambda tools through Gateway; they query S3 through Athena.' : 'Agent calls the data platform through Gateway (the slot).', none ? 'Traces go to CloudWatch.' : 'Traces go to CloudWatch; the data platform keeps its own audit.']};
  }
});

/* ---------- section 6: one request over the Snowflake-managed MCP server ---------- */
(function(){
  var LN = [['u', 'User', 'app + JWT'], ['rt', 'Runtime agent', 'AgentCore'], ['gw', 'Gateway', '+ Policy'], ['mcp', 'Snowflake MCP server', 'managed'], ['ca', 'Cortex Agent', 'plans'], ['as', 'Analyst / Search', 'tools']];
  var H = [
    ['u', 'user JWT', '#5a6b86', 'User asks: "Which enterprise customers churned last quarter?" The app sends it with the user\'s JWT to Runtime.'],
    ['rt', 'tools/call', '#2d6be0', 'The agent decides it needs data and calls the tool <code>business_data_agent</code> through Gateway.'],
    ['gw', 'Policy: allow', '#159a5a', 'Gateway Policy checks: may this agent and user call this tool? Allowed.'],
    ['gw', 'External OAuth', '#c7366f', 'Gateway gets an OAuth token for Snowflake (External OAuth against the company IdP, least-privileged role).'],
    ['mcp', 'tool grant', '#1c8ad6', 'No. The Snowflake-managed MCP server checks the role\'s grant on this tool: access to the server does not grant the tools.'],
    ['ca', 'row policies', '#1c8ad6', 'The Cortex Agent plans and calls Cortex Analyst (SQL over a semantic view) and Cortex Search; row-access policies apply.'],
    ['gw', 'leaves Snowflake', '#e2680a', 'Result returns to Gateway and the agent. Note: results now leave Snowflake, to the caller and its model provider.'],
    ['rt', '1 agent:run', '#5a6b86', 'The agent answers with Bedrock; one <code>agent:run</code> counted against Snowflake\'s 1,000 requests per minute account limit.']
  ];
  var steps = H.map(function(x, i){ var st = {c:x[3], f:function(s){ s.n = i + 1; s.lane = x[0]; }}; if (i === 4) st.p = 'Does access to the MCP server let a role call every tool on it?'; if (i === 5) st.f = function(s){ s.n = 6; s.lane = 'ca'; s.l2 = 'as'; }; return st; });
  Anim('a-d10mcpbridge', {
    title:'One question from an AgentCore agent to Snowflake data, hop by hop, with the auth on each hop',
    intro:'A support agent on AgentCore needs churn data that lives in Snowflake. Press <b>Step</b> to follow one request.',
    init:function(){ return {n:0, lane:'u', l2:null}; },
    steps:steps,
    render:function(s, el){
      var lanes = d10lanes(LN, s.lane);
      if (s.l2) lanes = lanes.replace('<div class="lane">Analyst / Search', '<div class="lane on">Analyst / Search');
      var log = H.slice(0, s.n).map(function(x, i){ return d10row(d10pill(x[1], x[2]), x[3].replace(/^No\. /, ''), i === s.n - 1); }).join('');
      var meter = s.n >= 8 ? '<div class="meter fade"><div>agent:run calls counted <b>1</b></div><div>Account limit <b>1,000 / min</b></div><div>Burst <b>500</b></div></div>' : '';
      el.innerHTML = lanes + (log || '<p class="small">No hops yet.</p>') + meter + '<p class="small" style="margin-top:6px">Snowflake behaviour from Snowflake docs, as of Dec 2026. The Gateway side is the AgentCore pattern from Day 6.</p>';
    }
  });
})();

/* ---------- section 7: three ways to use Claude through AWS (swap the path) ---------- */
Arch('dg-d10claude', {
  title:'Claude through AWS: who operates it, who processes the data', w:900, h:400,
  slots:{cpath:{t:'Path', def:'bedrock', opts:[{k:'bedrock', t:'Claude in Bedrock', tip:'Claude in Amazon Bedrock: AWS operates and processes'}, {k:'cpaws', t:'Claude Platform on AWS', tip:'Anthropic operates; Marketplace billing'}, {k:'cma', t:'Managed Agents (beta)', tip:'Claude Managed Agents on Bedrock (beta): Anthropic harness, AWS operates; tools in your account'}]}},
  build:function(sel){
    var p = sel.cpath, ext = p === 'cpaws';
    var nodes = [{id:'ag', x:80, y:100, ic:'client', t:'Your agent'}];
    var groups = [{x:20, y:20, w:560, h:370, t:'AWS Cloud', k:'cloud'}, {x:40, y:50, w:320, h:320, t:'Your AWS account', k:'account'}];
    var edges = [], steps = [];
    if (p === 'bedrock') {
      nodes.push({id:'cp', x:400, y:100, ic:'bedrock', t:'Bedrock', slot:'cpath'}, {id:'cl', x:500, y:220, ab:'AN', col:'#b5651d', t:'Claude', s:'served by AWS'});
      edges.push({a:'ag', b:'cp', n:1, t:'bedrock-runtime or\nbedrock-mantle', lp:[256, 116]}, {a:'cp', b:'cl', n:2, t:'model'});
      steps = ['Your agent calls Bedrock with IAM (bedrock-runtime or bedrock-mantle endpoints).', 'AWS runs Claude inside Bedrock: AWS is operator and processor; usage bills as AWS service usage.'];
    } else if (ext) {
      groups.push({x:600, y:20, w:280, h:370, t:'Operated by Anthropic', k:'ext'});
      nodes.push({id:'cp', x:640, y:100, ab:'AN', col:'#b5651d', t:'Claude Platform', s:'on AWS', slot:'cpath'}, {id:'cl', x:790, y:100, ab:'AN', col:'#b5651d', t:'Claude'}, {id:'mk', x:420, y:200, ic:'marketplace', t:'Marketplace'});
      edges.push({a:'ag', b:'cp', n:1, t:'SigV4 or API key', lp:[380, 126]}, {a:'cp', b:'cl', n:2}, {a:'cp', b:'mk', n:3, t:'billing', k:'token', lp:[520, 206]});
      steps = ['Your agent calls aws-external-anthropic.{region}.api.aws with IAM (SigV4) or an API key; PrivateLink is available.', 'Anthropic operates the full Claude API and processes the data; separate capacity pool.', 'Usage bills through AWS Marketplace.'];
    } else {
      nodes.push({id:'cp', x:400, y:100, ic:'bedrock', t:'Bedrock', s:'/anthropic', slot:'cpath'}, {id:'cl', x:500, y:220, ab:'AN', col:'#b5651d', t:'Claude', s:'harness'},
        {id:'rt', x:70, y:250, ic:'agentcore', t:'Runtime', s:'tool sandbox'}, {id:'gw', x:180, y:250, ic:'agentcore', t:'Gateway', s:'MCP tools'}, {id:'ev', x:290, y:250, ic:'eventbridge', t:'Scheduler'});
      edges.push({a:'ag', b:'cp', n:1, t:'create session', lp:[256, 126]}, {a:'cp', b:'cl', n:2}, {a:'cp', b:'rt', n:3, pts:[[380, 140]]}, {a:'cp', b:'gw', n:4, pts:[[380, 150]]}, {a:'ev', b:'cp', n:5, k:'token', pts:[[380, 160]]});
      steps = ['Your agent starts a Managed Agents session on Bedrock (beta).', 'Anthropic\'s harness runs the loop; AWS operates and bills it.', 'Built-in tools run in a sandbox in your account: AgentCore Runtime gives each session its own container.', 'MCP tools come through AgentCore Gateway.', 'EventBridge Scheduler can start sessions on a schedule.'];
    }
    var info = {bedrock:'<b>Operator:</b> AWS. <b>Processor:</b> AWS. <b>Billing:</b> AWS service usage. <b>Endpoint:</b> bedrock-runtime or bedrock-mantle.',
      cpaws:'<b>Operator:</b> Anthropic. <b>Processor:</b> Anthropic. <b>Billing:</b> AWS Marketplace. <b>Endpoint:</b> aws-external-anthropic.{region}.api.aws.',
      cma:'<b>Operator:</b> AWS. <b>Billing:</b> AWS. <b>Status:</b> beta.'}[p];
    var note = {bedrock:'AWS-native. Anthropic points FedRAMP High and "AWS as sole processor" requirements here.',
      cpaws:'Full Claude API, features typically same day; IAM (SigV4) or API key; PrivateLink; separate capacity pool. Workspaces created before 2026-09-18 might process outside AWS.',
      cma:'Anthropic\'s harness; built-in tools run in a sandbox in your account (AgentCore Runtime gives each session its own container); MCP tools through AgentCore Gateway; EventBridge Scheduler can start sessions. Not ZDR-eligible.'}[p];
    return {groups:groups, nodes:nodes, edges:edges, notes:[info, note], steps:steps};
  }
});
d10foot('dg-d10claude', 'From Claude docs (Claude Platform on AWS, Claude Managed Agents, Managed Agents for Amazon Bedrock), as of Dec 2026.');

/* ---------- section 9: discovery chooser ---------- */
(function(){
  var Q = [
    {k:'q1', t:'Who uses the agent?', o:[['a', 'Our customers, inside our product', 'A product agent: your app\'s identity, scale and cost control matter.'], ['b', 'Our staff, inside one SaaS app', 'The agent works inside one business application, such as Salesforce.'], ['c', 'Our staff, across tools', 'Employee agents that span several tools.']]},
    {k:'q2', t:'Where is the governed data?', o:[['a', 'Databricks', 'Unity Catalog is the system of record.'], ['b', 'Snowflake', 'Semantic views and Snowflake roles govern it.'], ['c', 'AWS (S3, RDS, Redshift)', 'The data already sits in AWS services.'], ['d', 'Mostly in SaaS apps', 'CRM, ticketing and other SaaS systems.']]},
    {k:'q3', t:'Who signs users in?', o:[['a', 'Cognito', 'Amazon Cognito user pools.'], ['b', 'Entra ID', 'Microsoft Entra ID.'], ['c', 'Okta', 'Okta as the identity provider.'], ['d', 'Google', 'Google as the identity provider.']]},
    {k:'q4', t:'Which framework does the team know?', o:[['a', 'None yet', 'No agent code written so far.'], ['b', 'LangGraph', 'Graph-based Python or JS framework.'], ['c', 'ADK', 'Google\'s Agent Development Kit.'], ['d', 'OpenAI Agents SDK', 'OpenAI\'s SDK for agent loops in code.'], ['e', 'Microsoft Agent Framework', 'Microsoft\'s open-source SDK (.NET, Python, Go preview).']]},
    {k:'q5', t:'Any operator or processor rule?', o:[['a', 'None', 'No rule about who operates the model service.'], ['b', 'AWS must be the only processor / FedRAMP High', 'A regulated workload with strict processor terms.'], ['c', 'Need Anthropic\'s newest beta features first', 'Day-one access to new Claude API features matters most.']]}
  ];
  var sel = {q1:'a', q2:'a', q3:'a', q4:'a', q5:'a'};
  function recs(){
    var r = [];
    r.push({a:'Who uses it', t:{a:'Build the product agent on AgentCore Runtime (or Harness if config is enough).', b:'Consider buying that SaaS vendor\'s agents (Agentforce, ServiceNow, Copilot Studio) for this workflow; connect your own agents over A2A or MCP later. (AIB-C01: buy is a valid answer.)', c:'Consider AWS Quick for employee agents (Day 8) before building.'}[sel.q1]});
    r.push({a:'Data', t:{a:'Coexistence: Databricks behind one governed MCP tool in Gateway; Databricks can call Bedrock as an external model.', b:'Coexistence: Snowflake-managed MCP server exposing one Cortex Agent; Gateway with OAuth.', c:'Day 8 data analyst pattern or Knowledge Bases.', d:'SaaS MCP servers or APIs as Gateway targets; A2A to SaaS agents.'}[sel.q2]});
    r.push({a:'Identity', t:{a:'Built-in JWT authorizer with Cognito or Okta.', b:'AgentCore accepts Entra ID JWTs; Identity\'s Microsoft provider does on-behalf-of for Graph.', c:'Built-in JWT authorizer with Cognito or Okta.', d:'Any OIDC provider works with the JWT authorizer; check the discovery URL and claims.'}[sel.q3]});
    r.push({a:'Framework', t:sel.q4 === 'a' ? 'Start with Strands or AgentCore Harness.' : 'Keep the framework; AgentCore Runtime runs any framework (docs list Strands, LangGraph, ADK, OpenAI Agents SDK; check yours).'});
    if (sel.q5 === 'b') r.push({a:'Claude path', t:'Claude in Amazon Bedrock, not Claude Platform on AWS.'});
    if (sel.q5 === 'c') r.push({a:'Claude path', t:'Claude Platform on AWS (Anthropic operates, Marketplace billing) for day-one features; keep Bedrock as a fallback.'});
    return r;
  }
  var root = document.getElementById('w-d10choose'); if (!root) return;
  root.classList.add('wid');
  root.innerHTML = '<div class="wh">&#10148; Discovery chooser: five answers, one starting pattern</div><div class="wb"><div data-r="qs"></div><div data-r="out" style="margin-top:10px"></div></div><div class="wf">A starting point for discussion, not a verdict. Facts as of Dec 2026.</div>';
  var qs = $('[data-r=qs]', root), out = $('[data-r=out]', root);
  function draw(){
    qs.innerHTML = Q.map(function(q, qi){ return '<div style="margin:6px 0 10px"><div style="font-weight:700;font-size:.88rem;margin-bottom:5px">' + (qi + 1) + '. ' + esc(q.t) + '</div><div style="display:flex;gap:8px;flex-wrap:wrap">' + q.o.map(function(o){ var on = sel[q.k] === o[0];
      return '<button data-q="' + q.k + '" data-o="' + o[0] + '" title="' + esc(o[2]) + '" aria-pressed="' + on + '" style="font:inherit;font-size:.82rem;padding:6px 12px;border-radius:10px;cursor:pointer;color:var(--ink);border:1px solid ' + (on ? 'var(--accent)' : 'var(--line2)') + ';background:' + (on ? 'var(--tint-p)' : 'var(--card)') + ';box-shadow:' + (on ? '0 0 0 2px var(--accent),0 0 10px var(--accent)' : 'none') + ';font-weight:' + (on ? 700 : 400) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div></div>'; }).join('');
    out.innerHTML = '<div style="font-weight:700;margin-bottom:4px">Recommended starting pattern</div>' + recs().map(function(r){ return '<div class="sugg"><b>' + esc(r.a) + '</b><span>' + esc(r.t) + '</span></div>'; }).join('');
  }
  root.addEventListener('click', function(e){ var b = e.target.closest('[data-q]'); if (!b) return; sel[b.getAttribute('data-q')] = b.getAttribute('data-o'); draw(); });
  draw();
})();

/* ---------- section 9: claim checker ---------- */
(function(){
  var K = [['acc', 'Accurate (as of Dec 2026)'], ['old', 'Out of date'], ['wrong', 'Wrong'], ['nc', 'Not checked - say you will check']];
  var C = [
    ['Vertex AI Agent Engine is where we deploy ADK agents.', 'old', 'It is now Agent Runtime on Gemini Enterprise Agent Platform.', 'GCP2, research/11-day8'],
    ['We\'ll build it visually in OpenAI Agent Builder.', 'old', 'Agent Builder and Evals have been unavailable since 2026-11-30; OpenAI recommends the Agents SDK.', 'OAI2'],
    ['Databricks can\'t use Bedrock models.', 'wrong', 'Model Serving supports the amazon-bedrock external model provider with an IAM role credential.', 'DBX4'],
    ['A2A is Google\'s proprietary protocol.', 'wrong', 'Linux Foundation project since 2025-06-23; AWS is a founding member.', 'A2A1'],
    ['Claude Platform on AWS is the same as Claude on Bedrock.', 'wrong', 'Anthropic operates Claude Platform on AWS and is the data processor; AWS operates Bedrock.', 'ANT3'],
    ['Foundry\'s agent guardrails are GA.', 'wrong', 'Agent guardrails for content safety are preview; tool call and tool response points are preview.', 'MSF4'],
    ['Snowflake Cortex Agents data never leaves Snowflake.', 'wrong', 'Web search and MCP connectors use the public internet, and MCP tool results go to the external client.', 'SNO1, SNO3'],
    ['Azure APIM\'s AI gateway can govern Bedrock models.', 'acc', 'Microsoft\'s docs name Amazon Bedrock as a supported non-Microsoft provider.', 'MSF3'],
    ['Claude Managed Agents on Bedrock runs its tools in our AWS account.', 'acc', 'Built-in tools run in a sandbox in your account (AgentCore Runtime) or on your machine.', 'ANT2'],
    ['Databricks Agent Bricks is a no-code builder only.', 'old', 'Since DAIS 2026 the docs call it a developer platform "built for developers who write code".', 'DBX2'],
    ['Foundry costs less than AgentCore for our workload.', 'nc', 'Pricing was not verified for this page; ask for the source and model your workload.', 'research/12b'],
    ['Snowflake Intelligence was discontinued.', 'wrong', 'The docs page shows the business-user app as Snowflake CoWork.', 'SNO2']
  ];
  var root = document.getElementById('w-d10claims'); if (!root) return;
  root.classList.add('wid');
  var deck, pos, ans, score, missed;
  function start(list){ deck = list; pos = 0; ans = null; score = 0; missed = []; draw(); }
  function lbl(k){ return K.filter(function(x){ return x[0] === k; })[0][1]; }
  function draw(){
    var html = '<div class="wh">&#9873; Claim checker: accurate, out of date, wrong, or not checked?</div><div class="wb">';
    if (pos >= deck.length) {
      html += '<p style="font-size:1rem"><b data-r="score">' + score + ' / ' + deck.length + '</b> correct.</p><div style="display:flex;gap:8px;flex-wrap:wrap">' + (missed.length ? '<button class="btn pri sm" data-r="retry">Retry the ' + missed.length + ' missed</button>' : '') + '<button class="btn sm" data-r="restart">Restart all 12</button></div>';
    } else {
      var c = C[deck[pos]];
      html += '<div class="small">Claim ' + (pos + 1) + ' of ' + deck.length + ' - score ' + score + '</div><div style="font-size:1rem;font-weight:700;margin:6px 0 10px">"' + esc(c[0]) + '"</div><div style="display:flex;gap:8px;flex-wrap:wrap">' +
        K.map(function(k){ var st = ''; if (ans) { if (k[0] === c[1]) st = 'border-color:var(--ok,#159a5a);box-shadow:0 0 0 2px var(--ok,#159a5a);font-weight:700'; else if (k[0] === ans) st = 'border-color:#e5484d;box-shadow:0 0 0 2px #e5484d'; }
          return '<button class="btn" data-k="' + k[0] + '"' + (ans ? ' aria-disabled="true"' : '') + ' style="' + st + (ans && !st ? ';opacity:.6' : '') + '">' + esc(k[1]) + '</button>'; }).join('') + '</div>';
      if (ans) html += '<div class="sugg fade" data-r="rev" style="margin-top:10px"><b>' + (ans === c[1] ? 'Correct' : 'Not quite') + ': ' + esc(lbl(c[1])) + '</b><span>' + esc(c[2]) + ' Source: ' + esc(c[3]) + '.</span></div><div style="margin-top:8px"><button class="btn pri sm" data-r="next">' + (pos + 1 < deck.length ? 'Next claim &#8594;' : 'See score') + '</button></div>';
    }
    root.innerHTML = html + '</div><div class="wf">Claims checked against vendor docs on 2026-12-22.</div>';
  }
  root.addEventListener('click', function(e){
    var b = e.target.closest('[data-k]'); if (b && !ans) { ans = b.getAttribute('data-k'); if (ans === C[deck[pos]][1]) score++; else missed.push(deck[pos]); draw(); return; }
    var r = e.target.closest('[data-r]'); if (!r) return; var a = r.getAttribute('data-r');
    if (a === 'next') { pos++; ans = null; draw(); }
    else if (a === 'retry') start(missed.slice());
    else if (a === 'restart') start(C.map(function(x, i){ return i; }));
  });
  start(C.map(function(x, i){ return i; }));
})();
