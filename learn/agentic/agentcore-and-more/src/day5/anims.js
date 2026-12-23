/* ===================== DAY 5 ANIMATIONS, DIAGRAMS, WIDGETS ===================== */
function d5pill(t, col, txt){ return '<span style="display:inline-block;background:' + col + ';color:' + (txt || '#fff') + ';font-weight:700;font-size:.74rem;padding:2px 7px;border-radius:5px;margin:1px 2px">' + t + '</span>'; }
function d5lanes(names, on){ return '<div class="lanes" style="grid-template-columns:repeat(' + names.length + ',minmax(0,1fr))">' + names.map(function(n){ return '<div class="lane' + (on === n[0] ? ' on' : '') + '">' + n[1] + '<small>' + n[2] + '</small></div>'; }).join('') + '</div>'; }
function d5row(a, b, on){ return '<div class="fade" style="display:flex;gap:8px;align-items:baseline;padding:3px 8px;margin:2px 0;border-radius:6px;font-size:.84rem;' + (on ? 'background:rgba(255,153,0,.16);outline:1px solid #ff9900' : 'background:var(--card)') + '">' + a + '<span style="flex:1;min-width:0">' + b + '</span></div>'; }
function d5mid(A, B, f){ f = f == null ? 0.5 : f; return [A.x + 26 + (B.x - A.x) * f, A.y + 26 + (B.y - A.y) * f]; }
function d5usd(x, d){ return '$' + Number(x).toFixed(d == null ? 6 : d); }

/* ---------- d5s1: the 13 services, each tile links to where it is taught ---------- */
(function(){
  var root = document.getElementById('w-pmap'); if (!root) return;
  root.classList.add('wid');
  var G = [
    {t:'Run the agent', col:'#ED7100', s:[['Harness', 'GA 2026-06-17', 'd5s2', 'A loop you configure; Strands inside'], ['Runtime', 'GA 2025-10-13', 'd5s3', 'Your code, one microVM per session']]},
    {t:'Give it tools', col:'#2d6be0', s:[['Gateway', 'GA', 'd6s1', 'APIs, Lambda and MCP servers as tools'], ['Code Interpreter', 'GA', 'd5s7', 'Sandboxed Python, JS, TS'], ['Browser', 'GA', 'd5s7', 'Managed cloud browser']]},
    {t:'Remember', col:'#159a5a', s:[['Memory', 'GA', 'd6s5', 'Short- and long-term memory']]},
    {t:'Secure and govern', col:'#DD344C', s:[['Identity', 'GA', 'd6s3', 'Inbound auth, token vault'], ['Policy', 'GA 2026-03', 'd6s4', 'Allow or deny each tool call'], ['Registry', 'GA 2026-08', 'd6s7', 'Catalog of agents, tools, skills']]},
    {t:'Observe and improve', col:'#E7157B', s:[['Observability', 'GA', 'd7s1', 'OTel traces, logs, metrics'], ['Evaluations', 'GA 2026-03', 'd7s2', 'Built-in and custom evaluators'], ['Optimization', 'GA 2026-06; Insights preview', 'd7s2', 'Prompt and tool recommendations, A/B tests']]},
    {t:'Transact', col:'#5a6b86', s:[['Payments', 'GA 2026-08', 'd6s8', 'x402 micropayments, checkout']]}
  ];
  var n = 0, tiles = '';
  G.forEach(function(g){ g.s.forEach(function(x){
    n++;
    var m = SECMAP[x[2]] || {t:'', day:5}, where = m.t + (m.day !== 5 ? ' (Day ' + m.day + ')' : '');
    var prev = /preview/i.test(x[1]);
    tiles += '<a class="d5tile" href="' + secHref(x[2]) + '" title="Go to: ' + esc(where) + '" style="display:block;text-decoration:none;color:inherit;border:1px solid var(--line2);border-left:5px solid ' + g.col + ';border-radius:10px;padding:8px 10px;background:var(--card)">' +
      '<span class="small" style="display:block;color:' + g.col + ';font-weight:700">' + g.t + '</span>' +
      '<b style="display:block">' + x[0] + '</b><span class="small" style="display:block">' + x[3] + '</span>' +
      '<span class="chip ' + (prev ? 'prev' : 'v') + '" style="margin-top:4px">' + x[1] + '</span>' +
      '<span class="small" style="display:block;margin-top:4px">Taught in: ' + esc(where) + '</span></a>';
  }); });
  root.innerHTML = '<div class="wh">&#9638; AgentCore: ' + n + ' services (December 2026)</div><div class="wb"><div class="d5grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px">' + tiles + '</div></div>' +
    '<div class="wf">Status from the AgentCore developer guide and document history, 2026-12-21. "GA" without a date: generally available since the 2025-10-13 launch. Payments added agentic commerce checkout in 2026-11.</div>';
})();

/* ---------- d5s1: one agent and the services around it ---------- */
Arch('dg-oneagent', {
  title:'One agent request through AgentCore', w:960, h:470,
  slots:{host:{t:'Agent runs on', def:'runtime', opts:[{k:'runtime', t:'AgentCore Runtime', tip:'Your code, one microVM per session, up to 8 h'}, {k:'harness', t:'AgentCore Harness', tip:'A loop defined by configuration; no agent code'}, {k:'instances', t:'Runtime Instances', tip:'EC2 in your account, sessions up to 14 days'}, {k:'eks', t:'Amazon EKS (outside Runtime)', tip:'Keep your hosting, use the other services'}]}},
  build:function(sel){
    var h = sel.host;
    var host = {runtime:{ic:'agentcore', t:'Runtime', s:'your agent code'}, harness:{ic:'agentcore', t:'Harness', s:'configured loop'}, instances:{ab:'EC2', col:'#ED7100', t:'Instances', s:'EC2, your account'}, eks:{ic:'eks', t:'Amazon EKS', s:'your cluster'}}[h];
    host.id = 'h'; host.x = 440; host.y = 210; host.slot = 'host';
    var nodes = [
      {id:'u', x:40, y:210, ic:'users', t:'Users'},
      host,
      {id:'mem', x:230, y:60, ic:'agentcore', t:'Memory', s:'short + long term'},
      {id:'idn', x:560, y:60, ic:'agentcore', t:'Identity', s:'token vault'},
      {id:'gw', x:650, y:210, ic:'agentcore', t:'Gateway', s:'MCP tools + Policy'},
      {id:'ci', x:650, y:370, ic:'agentcore', t:'Code Interpreter', s:'sandboxed code'},
      {id:'br', x:230, y:370, ic:'agentcore', t:'Browser', s:'cloud browser'},
      {id:'bed', x:870, y:60, ic:'bedrock', t:'Amazon Bedrock', s:'or any provider'},
      {id:'lam', x:870, y:210, ic:'lambda', t:'Lambda, APIs', s:'tool targets'},
      {id:'cw', x:870, y:370, ic:'cloudwatch', t:'CloudWatch', s:'Observability'}
    ];
    var edges = [
      {a:'u', b:'h', n:1, t:h === 'eks' ? 'your auth' : 'JWT or SigV4', lp:[200, 236]},
      {a:'h', b:'idn', n:2, t:'outbound tokens', k:'token', pts:[[466, 86]], lp:[466, 160]},
      {a:'h', b:'mem', n:3, t:'events, records', lp:h === 'eks' ? [312, 150] : [340, 147], pts:h === 'eks' ? [[340, 180]] : null},
      {a:'h', b:'bed', n:4, t:'model calls', pts:[[800, 140], [800, 86]], lp:[690, 172]},
      {a:'h', b:'gw', n:5, t:'MCP', lp:[560, 236]},
      {a:'gw', b:'lam', n:6, t:'targets', lp:[770, 236]},
      {a:'h', b:'ci', n:7, t:'run code', lp:[560, 308]},
      {a:'h', b:'br', n:8, t:'web tasks', lp:[350, 324]},
      {a:'h', b:'cw', n:9, t:'OTel traces', k:'log', lp:[760, 345]}
    ];
    var groups = [{x:15, y:150, w:110, h:150, t:'Users', k:'ext'}, {x:145, y:8, w:805, h:455, t:'AWS Cloud', k:'cloud'}, {x:185, y:34, w:560, h:425, t:'Amazon Bedrock AgentCore', k:'box'}];
    if (h === 'eks') groups.push({x:395, y:180, w:142, h:122, t:'Your EKS cluster', k:'vpc'});
    var notes = {
      runtime:['<b>Runtime</b>: you bring the loop (Strands, LangGraph, ADK, OpenAI Agents SDK, your own code) in a zip or container. Each user session gets its own microVM for up to 8 hours (<a href="#d5s3">Runtime: how a session works</a>).'],
      harness:['<b>Harness</b>: no agent code. You declare model, prompt, tools, skills, memory and limits; AgentCore runs the loop on a managed Runtime. Memory is on by default (<a href="#d5s2">AgentCore Harness</a>).'],
      instances:['<b>Instances</b>: the same Runtime API, but sessions run on EC2 in your account for up to 14 days, with GPUs and nested virtualization. EC2 cost plus a management fee (<a href="#d5s5">Runtime: V1 vs V2, CPU, Instances</a>).'],
      eks:['<b>EKS</b>: you keep your hosting and still use Gateway, Identity, Memory and Observability; the samples have an "agents hosted outside runtime" folder.', 'You give up the per-session microVM, Runtime versions and endpoints, and the Runtime authorizer: isolation between users and scaling are yours.']
    }[h];
    notes.push('The same services surround every choice: that is the "use any subset" design. Day 6 covers Gateway, Identity, Policy and Memory; Day 7 covers Observability and Evaluations.');
    return {groups:groups, nodes:nodes, edges:edges, notes:notes, steps:[
      'The user calls the agent. ' + (h === 'eks' ? 'On EKS your own load balancer and auth front it.' : 'The inbound authorizer checks a JWT from your IdP, or SigV4.'),
      'For third-party tools (GitHub, Slack) the agent gets tokens from Identity\'s vault instead of holding secrets.',
      'Memory stores conversation events and returns long-term records.',
      'The model is called: Bedrock or another provider.',
      'Tools are reached over MCP through Gateway, where Policy can allow or deny each call.',
      'Gateway calls its targets: Lambda functions, APIs, MCP servers, other agents.',
      'Code Interpreter runs code the agent wrote, in a sandbox.',
      'Browser drives websites that have no API.',
      'Traces of every step go to CloudWatch through AgentCore Observability.']};
  }
});

/* ---------- d5s2: a harness from config to streamed answer ---------- */
(function(){
  var COL = {cp:'#5a6b86', dp:'#2d6be0', model:'#e2680a', tool:'#159a5a'};
  Anim('a-harness', {
    title:'A harness: configuration, READY, then one streamed invocation',
    intro:'Harness <code>triage</code>: model Claude Sonnet 5.5, a system prompt, the <code>shell</code> tool and a Gateway tool <code>lookup_order</code>, memory on, <code>maxIterations</code> 30. Press <b>Step</b>.',
    init:function(){ return {on:'', status:'-', ev:[], it:0, stop:'-', made:[], cap:false, done:false}; },
    steps:[
      {c:'<code>agentcore deploy</code> (or <code>CreateHarness</code>) sends the configuration to the control plane. Your script polls <code>GetHarness</code>.', f:function(s){ s.on = 'cp'; s.status = 'not READY yet'; s.ev.push(['cp', 'CreateHarness', 'model, systemPrompt, tools, limits, tags']); }},
      {c:'<code>"status": "READY"</code>. AgentCore created a managed Runtime, its DEFAULT endpoint and a managed Memory, and copied the harness tags onto them (only at this moment).', f:function(s){ s.status = 'READY'; s.made = ['managed Runtime', 'DEFAULT endpoint', 'managed Memory']; }},
      {c:'Your app calls <code>InvokeHarness</code> with a new 36-character session id and the user message. A microVM starts for this session.', f:function(s){ s.on = 'sess'; s.ev.push(['dp', 'InvokeHarness', 'runtimeSessionId: 36 chars, messages']); s.ev.push(['dp', 'messageStart', 'role: assistant']); }},
      {c:'Iteration 1: the model asks for <code>lookup_order</code>; the harness runs it through Gateway and streams the result back into the loop.', f:function(s){ s.on = 'tools'; s.it = 1; s.stop = 'tool_use'; s.ev.push(['model', 'messageStop', 'stopReason: tool_use']); s.ev.push(['tool', 'contentBlockStart', 'toolResult: lookup_order']); s.ev.push(['tool', 'messageStop', 'stopReason: tool_result']); }},
      {p:'Suppose the model kept calling tools and never converged. What stops the loop, and which stop reason does your app see?', c:'The configured cap. After 30 iterations the stream ends with <code>max_iterations_exceeded</code>; at <code>timeoutSeconds</code> it is <code>timeout_exceeded</code>; when <code>maxTokens</code> runs out, <code>max_output_tokens_exceeded</code>. Here the model converges instead.', f:function(s){ s.cap = true; }},
      {c:'Iteration 2: the answer streams as <code>contentBlockDelta</code> text, then <code>messageStop</code> with <code>end_turn</code>, then a <code>metadata</code> event with token and cache counts.', f:function(s){ s.on = 'model'; s.it = 2; s.stop = 'end_turn'; s.ev.push(['model', 'contentBlockDelta', '"Order 123 left the warehouse two days late..."']); s.ev.push(['model', 'messageStop', 'stopReason: end_turn']); s.ev.push(['dp', 'metadata', 'inputTokens, outputTokens, cacheRead']); }},
      {c:'The next call with the same session id continues in the same microVM (files and shell state kept) until the idle timeout. Memory keeps the conversation for later sessions.', f:function(s){ s.on = 'app'; s.done = true; }}
    ],
    render:function(s, el){
      var html = d5lanes([['app', 'Your app', 'CLI or boto3'], ['cp', 'Control plane', 'CreateHarness'], ['sess', 'Session microVM', 'Strands loop'], ['model', 'Model', 'Bedrock'], ['tools', 'Tools', 'shell, Gateway']], s.on);
      html += '<div class="two"><div><div class="small" style="font-weight:700;margin-bottom:4px">Calls and stream events</div>' + (s.ev.length ? s.ev.map(function(e, i){ return d5row(d5pill(e[0], COL[e[0]]), '<code>' + e[1] + '</code> <span class="small">' + esc(e[2]) + '</span>', i >= s.ev.length - 3 && !s.done); }).join('') : '<p class="small">Nothing sent yet.</p>') + '</div>';
      html += '<div><div class="meter" style="margin-top:0"><div>Harness status <b>' + s.status + '</b></div><div>Iterations <b>' + s.it + '</b> / 30</div><div>Last stop <b>' + s.stop + '</b></div></div>' +
        (s.made.length ? '<div class="small fade" style="margin-top:10px"><b>Created for you:</b> ' + s.made.map(function(m){ return d5pill(m, '#5a6b86'); }).join(' ') + '</div>' : '') +
        (s.cap ? '<div class="callout tip fade"><b class="h">Caps in code</b><code>maxIterations</code> 75, <code>timeoutSeconds</code> 3,600 and <code>maxTokens</code> (unset) by default; the per-call values override them, so do not let end users set them.</div>' : '') +
        (s.done ? '<div class="callout tip fade"><b class="h">What you paid for</b>The microVM seconds, the model tokens (system prompt, history, memory and every allowed tool definition count as input), Memory events, the Gateway call and CloudWatch. No harness fee.</div>' : '') + '</div></div>';
      el.innerHTML = html;
    }
  });
})();

/* ---------- d5s2: harness or runtime ---------- */
Chooser('w-hvr', 'Harness or Runtime?', {
  start:{q:'Do you need your own orchestration code: a framework such as LangGraph or CrewAI, graph or swarm patterns, or bidirectional (voice) streaming?', o:[['No', 'cfg'], ['Yes', 'rt']]},
  cfg:{q:'Can the agent be described as a model, a system prompt, tools, skills, memory and limits?', o:[['Yes', 'long'], ['No, it needs custom steps', 'rt']]},
  long:{q:'Must a single session run longer than 8 hours, or need a GPU?', o:[['No', 'reg'], ['Yes', 'inst']]},
  reg:{q:'Is your Region one of the 15 commercial Regions (or GovCloud) where Harness runs?', o:[['Yes', 'har'], ['No', 'rt']]},
  har:{r:'<b>AgentCore Harness</b>: configuration only, no harness fee, managed Memory on by default, versions and endpoints. Pin model, prompt and allowed tools; strip override fields from untrusted callers. If you outgrow it, <code>agentcore export harness</code> gives you Strands code for Runtime.'},
  rt:{r:'<b>AgentCore Runtime</b> with your own code: any framework that serves the HTTP, MCP, A2A or AG-UI contract, in a zip or container. You own the loop, its limits and its input validation; you get the same microVM isolation, versions, endpoints and auth.'},
  inst:{r:'<b>Runtime on Instances</b> with your own code: EC2 in your account through a capacity provider, sessions up to 14 days, G7 GPUs, nested virtualization. EC2 cost plus a management fee (12% in AWS\'s example, 7.8% for G-series).'}
});

/* ---------- d5s3: one session with CPU and memory meters ---------- */
(function(){
  var TOT = 1235, SEGC = {act:'#e2680a', wait:'#2d6be0', idle:'#7d8998', rec:'#c9d1e4'};
  Anim('a-session', {
    title:'One Runtime session (V2): states, meters and what is billed',
    intro:'A support chat on a V2 runtime with the default lifecycle (idle 900 s, max 8 h). Meters use AWS\'s example rates: $0.1276 per vCPU-hour, $0.0169 per GB-hour. Teaching simulator. Press <b>Step</b>.',
    init:function(){ return {t:0, st:'none', cpu:0, mem:0, cpuS:0, gbS:0, idle:'-', seg:[], ev:[], v1:false, fresh:false}; },
    steps:[
      {c:'0 s: the app calls <code>InvokeAgentRuntime</code> with a new session id. V2 restores the snapshot into a fresh microVM; the session is <b>Active</b>.', f:function(s){ s.st = 'Active'; s.cpu = 1; s.mem = 1; s.ev.push(['0 s', 'new microVM from the snapshot']); }},
      {c:'0-6 s: the agent parses the request and builds the prompt: 1 vCPU busy, 1 GB in use.', f:function(s){ s.t = 6; s.cpuS = 6; s.gbS = 6; s.seg.push([0, 6, 'act']); s.ev.push(['0-6 s', 'CPU work']); }},
      {p:'6-40 s: the agent waits for the model. Which meter keeps running?', c:'Memory. CPU is not billed during I/O wait; the 1 GB the process holds is.', f:function(s){ s.t = 40; s.cpu = 0; s.gbS = 40; s.seg.push([6, 40, 'wait']); s.ev.push(['6-40 s', 'waiting on the model (I/O wait)']); }},
      {c:'40 s: the answer streams back. The session is <b>Idle</b> and the 900 s idle timer starts.', f:function(s){ s.st = 'Idle'; s.idle = '900 s'; s.ev.push(['40 s', 'reply sent; idle timer starts']); }},
      {c:'160 s: nothing has touched the memory for 120 s, so V2 reclaims it. The simulator drops billing to the 128 MB minimum.', f:function(s){ s.t = 160; s.gbS = 160; s.mem = 0.125; s.idle = '780 s left'; s.seg.push([40, 160, 'idle']); s.ev.push(['160 s', 'idle memory reclaimed (V2)']); }},
      {c:'300 s: a follow-up with the same session id. The idle timer resets, and the same microVM (files included) answers: 5 s of CPU, then 30 s waiting on the model. Idle again at 335 s.', f:function(s){ s.t = 335; s.gbS = 160 + 140 * 0.125 + 35; s.cpuS = 11; s.mem = 1; s.st = 'Idle'; s.idle = '900 s'; s.seg.push([160, 300, 'rec']); s.seg.push([300, 305, 'act']); s.seg.push([305, 335, 'wait']); s.ev.push(['300-335 s', 'second turn, same microVM']); }},
      {p:'No more messages. When does the microVM stop, and what bills until then?', c:'At 335 + 900 = <b>1,235 s</b> the idle timeout fires: the microVM is terminated and its memory sanitized. Until then memory bills: 120 s at 1 GB, then the minimum.', f:function(s){ s.t = TOT; s.gbS = 212.5 + 120 + 780 * 0.125; s.mem = 0; s.st = 'Stopped'; s.idle = '0'; s.seg.push([335, 455, 'idle']); s.seg.push([455, TOT, 'rec']); s.ev.push(['1,235 s', 'idle timeout: microVM terminated']); s.v1 = true; }},
      {c:'30 minutes later the same session id arrives. It gets a <b>new</b> microVM: the earlier files and in-memory state are gone. Keep what matters in Memory or session storage, and call <code>StopRuntimeSession</code> when a conversation ends.', f:function(s){ s.fresh = true; s.ev.push(['+30 min', 'same id: fresh microVM, state lost']); }}
    ],
    render:function(s, el){
      var cpu$ = s.cpuS / 3600 * 0.1276, mem$ = s.gbS / 3600 * 0.0169;
      var stc = {none:'#7d8998', Active:'#e2680a', Idle:'#2d6be0', Stopped:'#5a6b86'}[s.st];
      var html = '<div class="meter" style="margin-top:0"><div>Time <b>' + fmt(s.t) + ' s</b></div><div>State ' + d5pill(s.st === 'none' ? 'no session' : s.st, stc) + '</div><div>CPU now <b>' + s.cpu + ' vCPU</b></div><div>Memory now <b>' + (s.mem ? s.mem + ' GB' : '0') + '</b></div><div>Idle timer <b>' + s.idle + '</b></div></div>';
      html += '<div style="display:flex;height:18px;margin:12px 0 4px;border:1px solid var(--line2);border-radius:5px;overflow:hidden;background:var(--card)">' + s.seg.map(function(g){ return '<span title="' + g[0] + '-' + g[1] + ' s: ' + g[2] + '" style="display:block;flex:none;width:' + Math.max(0.4, (g[1] - g[0]) / TOT * 100).toFixed(2) + '%;background:' + SEGC[g[2]] + '"></span>'; }).join('') + '</div>';
      html += '<div class="small">' + d5pill('active CPU', SEGC.act) + d5pill('I/O wait', SEGC.wait) + d5pill('idle, memory held', SEGC.idle) + d5pill('idle, memory reclaimed', SEGC.rec, '#232f3e') + ' (0 to 1,235 s)</div>';
      html += '<div class="two"><div>' + (s.ev.length ? s.ev.map(function(e, i){ return d5row('<b style="min-width:72px;display:inline-block">' + e[0] + '</b>', esc(e[1]), i === s.ev.length - 1); }).join('') : '<p class="small">No session yet.</p>') + '</div>';
      html += '<div><div class="kpis" style="margin-top:0"><div><b>' + fmt(s.cpuS) + '</b><span>vCPU-seconds billed (' + d5usd(cpu$) + ')</span></div><div><b>' + fmt(s.gbS, 1) + '</b><span>GB-seconds billed (' + d5usd(mem$) + ')</span></div><div><b>' + d5usd(cpu$ + mem$) + '</b><span>session total so far</span></div></div>' +
        (s.v1 ? '<div class="callout tip fade"><b class="h">Same session on V1</b>No memory reclaim: 1 GB for all 1,235 s = 1,235 GB-seconds, ' + d5usd(1235 / 3600 * 0.0169) + ' of memory. Stopping the session at 335 s would have cut the V2 bill to ' + d5usd(11 / 3600 * 0.1276 + 212.5 / 3600 * 0.0169) + '.</div>' : '') +
        (s.fresh ? '<div class="callout mis fade"><b class="h">State is gone</b>Same id, new microVM. Only mounted storage (session storage, EFS, S3 Files) or Memory carries over.</div>' : '') + '</div></div>';
      el.innerHTML = html;
    }
  });
})();

/* ---------- d5s3: a long job with HealthyBusy, and the anti-pattern ---------- */
Anim('a-busy', {
  title:'A 52-minute job: HealthyBusy keeps the session alive',
  intro:'A user asks for a report over 400 files. The work takes 52 minutes; the idle timeout is the default 15 minutes. Press <b>Step</b>.',
  init:function(){ return {st:'-', ping:null, t:'-', ev:[], bad:false}; },
  steps:[
    {c:'The entrypoint starts a background thread, calls <code>app.add_async_task("report")</code>, and returns <code>{"status": "started"}</code> to the caller at once.', f:function(s){ s.st = 'Active'; s.ping = 'HealthyBusy'; s.t = '0 min'; s.ev.push(['0 min', 'invoke returns "started"; task tracked']); }},
    {c:'The platform polls <code>GET /ping</code>. The SDK answers <code>HealthyBusy</code> while a task is tracked, so the idle timer does not run.', f:function(s){ s.t = '5 min'; s.ev.push(['5 min', '/ping: HealthyBusy']); }},
    {p:'At 20 minutes no request has arrived for 20 minutes, past the 15-minute idle timeout. Is the session still alive?', c:'Yes. HealthyBusy keeps it Active, for up to 8 hours on microVMs (14 days on Instances).', f:function(s){ s.t = '20 min'; s.ev.push(['20 min', 'still Active: HealthyBusy']); }},
    {c:'At 52 minutes the job ends and calls <code>complete_async_task</code>. <code>/ping</code> now says <code>Healthy</code>; the idle timer starts and the session stops 15 minutes later unless the user comes back.', f:function(s){ s.t = '52 min'; s.st = 'Idle'; s.ping = 'Healthy'; s.ev.push(['52 min', 'task complete; /ping: Healthy; idle timer starts']); }},
    {c:'The anti-pattern: a custom ping handler that sets <code>time_of_last_update</code> to the current time on every ping. Each ping looks like a status change, so the idle timer never fires: the session lives to <code>maxLifetime</code> (8 h), billing memory and holding one of your active-session slots. Set it only when the status really changes, or omit it.', f:function(s){ s.bad = true; s.st = 'Active'; s.ping = 'HealthyBusy'; s.t = 'up to 8 h'; s.ev.push(['bug', 'every ping looks like a change: never idles']); }}
  ],
  render:function(s, el){
    var html = d5lanes([['Active', 'Session', 'Active: working'], ['Idle', 'Session', 'Idle: timer runs']], s.st);
    html += '<div class="two"><div>' + (s.ping ? msgCard('res', 'GET /ping (every few seconds)', 'container -> platform', s.bad ? {status:'HealthyBusy', time_of_last_update:'now, on every ping'} : {status:s.ping}, ['status', 'time_of_last_update'], s.bad ? 'hl' : 'fade') : '<p class="small">No session yet.</p>') + '</div>';
    html += '<div><div class="meter" style="margin-top:0"><div>Clock <b>' + s.t + '</b></div><div>Idle timer <b>' + (s.ping === 'Healthy' ? 'running' : (s.ping ? 'paused' : '-')) + '</b></div></div>' + s.ev.map(function(e, i){ return d5row('<b style="min-width:56px;display:inline-block">' + e[0] + '</b>', esc(e[1]), i === s.ev.length - 1 && !s.bad); }).join('') +
      (s.bad ? '<div class="callout mis fade"><b class="h">Never-ending sessions</b>8 hours of memory per session instead of 52 minutes plus 15, and the active-session quota (5,000 in us-east-1) fills up.</div>' : '') + '</div></div>';
    el.innerHTML = html;
  }
});

/* ---------- d5s4: one runtime, swap the protocol contract ---------- */
Arch('dg-proto', {
  title:'The Runtime contract: swap the protocol', w:960, h:285,
  slots:{proto:{t:'Protocol', def:'http', opts:[{k:'http', t:'HTTP (8080)', tip:'POST /invocations, JSON or SSE'}, {k:'mcp', t:'MCP (8000)', tip:'/mcp, JSON-RPC tools'}, {k:'a2a', t:'A2A (9000)', tip:'POST /, agent card'}, {k:'agui', t:'AG-UI (8080)', tip:'/invocations as AG-UI events'}, {k:'ws', t:'WebSocket (/ws)', tip:'Bidirectional stream on the HTTP contract'}]}},
  build:function(sel){
    var p = sel.proto;
    var P = {
      http:{port:'8080', path:'POST /invocations', back:'JSON or SSE', cl:{ic:'app', t:'Your backend', s:'chat API'}},
      mcp:{port:'8000', path:'POST /mcp', back:'JSON-RPC result', cl:{ab:'MCP', col:'#5a6b86', t:'MCP client', s:'Gateway, Strands'}},
      a2a:{port:'9000', path:'POST / (SendMessage)', back:'task, artifacts', cl:{ab:'A2A', col:'#159a5a', t:'Calling agent', s:'A2A client'}},
      agui:{port:'8080', path:'POST /invocations', back:'AG-UI event stream', cl:{ic:'client', t:'Web front end', s:'CopilotKit'}},
      ws:{port:'/ws', path:'WebSocket /ws', back:'frames both ways', cl:{ic:'mobile', t:'Voice or web app', s:'bidirectional'}}
    }[p];
    var cl = P.cl; cl.id = 'c'; cl.x = 40; cl.y = 150;
    var nodes = [cl,
      {id:'dp', x:300, y:150, ic:'agentcore', t:'AgentCore data plane', s:'auth + session routing'},
      {id:'k', x:600, y:150, ab:P.port, col:'#ED7100', t:'Your container', s:P.path, slot:'proto'},
      {id:'m', x:860, y:150, ic:'bedrock', t:'Models, tools', s:'what the agent calls'}];
    var edges = [
      {a:'c', b:'dp', n:1, t:'SigV4 or JWT\n+ session id', lp:[188, 176]},
      {a:'dp', b:'k', n:2, t:{http:'/invocations', mcp:'/mcp', a2a:'POST /', agui:'/invocations', ws:'/ws'}[p], lp:[452, 176]},
      {a:'dp', b:'k', n:3, t:'GET /ping', k:'log', pts:[[326, 104], [604, 104]], lp:[470, 104]},
      {a:'k', b:'m', n:4, t:'calls', lp:[745, 176]},
      {a:'k', b:'c', n:5, t:P.back, k:'token', pts:[[700, 140], [700, 44], [66, 44]], lp:[346, 44]}
    ];
    var groups = [{x:15, y:100, w:110, h:150, t:'Caller', k:'ext'}, {x:150, y:14, w:795, h:262, t:'AWS Cloud', k:'cloud'}, {x:530, y:52, w:200, h:205, t:'microVM (this session)', k:'box'}];
    var notes = {
      http:['<b>HTTP</b>: port 8080, <code>POST /invocations</code> with JSON in, JSON or SSE out; <code>GET /ping</code> returns Healthy or HealthyBusy. Session header <code>X-Amzn-Bedrock-AgentCore-Runtime-Session-Id</code>.', 'Sample body: <code>{"prompt": "Where is order 123?"}</code>. <code>BedrockAgentCoreApp</code> implements this contract for you.', 'Errors: 424 when your container returns an error; 402 means a service quota was exceeded on this protocol.'],
      mcp:['<b>MCP</b>: port 8000, path <code>/mcp</code>, JSON-RPC such as <code>{"jsonrpc": "2.0", "id": 1, "method": "tools/list"}</code>. Session header <code>Mcp-Session-Id</code>; MCP 2026-07-28 also uses the X-Amzn header.', 'Stateful mode (elicitation, sampling, progress) since 2026-03. Implement <code>GET /ping</code> on MCP servers too.', 'Typical callers: a Strands <code>MCPClient</code>, or AgentCore Gateway with the runtime as an MCP target (Day 6).'],
      a2a:['<b>A2A</b>: port 9000, invocations are JSON-RPC 2.0 on <code>POST /</code> (for example <code>SendMessage</code>); the agent card is a separate <code>GET /.well-known/agent-card.json</code>.', 'The platform adds the X-Amzn session header. Quota errors come back as 429, not 402.', 'Day 4 covers A2A 1.0 tasks, states and artifacts.'],
      agui:['<b>AG-UI</b>: port 8080, <code>POST /invocations</code> streams AG-UI events over SSE (RUN_*, TEXT_MESSAGE_*, TOOL_CALL_*, state snapshots), or use <code>/ws</code>.', 'Built for front ends such as CopilotKit (Day 4). Quota errors return 429.'],
      ws:['<b>WebSocket</b> is the <code>/ws</code> path of the HTTP (and AG-UI) contract, called with <code>InvokeAgentRuntimeWithWebSocketStream</code>. Frames up to 64 KB, 250 frames per second.', 'Auth: SigV4 in headers or query parameters, or OAuth (browser JavaScript clients since 2026-03). Use it for voice agents such as Strands BidiAgent (Day 2).', 'The <code>/ws</code> path is fixed even when you change the port and POST path.']
    }[p];
    notes.push('Port and POST path are configurable since 2026-10 (<code>protocolConfiguration</code>). The container listens on 0.0.0.0, and its architecture must match the runtime.');
    return {groups:groups, nodes:nodes, edges:edges, notes:notes, steps:[
      'The caller signs with SigV4 or sends a JWT, plus the session id (33+ characters).',
      'The data plane routes the call to this session\'s microVM: ' + P.path + ' on ' + (p === 'ws' ? 'the HTTP port' : 'port ' + P.port) + '.',
      'The platform health-checks <code>GET /ping</code>: Healthy, or HealthyBusy during background work.',
      'Your agent calls models and tools.',
      'The response goes back: ' + P.back + '.']};
  }
});

/* ---------- d5s5: V1 vs V2 vs Instances ---------- */
Matrix('w-v12i', {
  cols:[{k:'f', t:'Feature'}, {k:'v1', t:'V1 microVMs'}, {k:'v2', t:'V2 microVMs (default)'}, {k:'in', t:'Instances (EC2)'}],
  filters:[{k:'all', t:'All'}, {k:'start', t:'Start-up'}, {k:'limits', t:'Limits'}, {k:'cost', t:'Billing'}, {k:'sec', t:'Isolation and security'}],
  rows:[
    {tags:['start'], cells:{f:{b:'How a session starts'}, v1:{v:'a', t:'Best-effort warm pool; otherwise initialise from the image'}, v2:{v:'g', t:'Restore a snapshot prepared once'}, in:{v:'a', t:'On an EC2 instance the capacity provider launches'}}},
    {tags:['start'], cells:{f:{b:'Cold start (AWS figures)'}, v1:{v:'r', t:'Grows with image size: 5.4-30 s at P75 (29.7 s on 2 GB)'}, v2:{v:'g', t:'1.9-2.0 s at P75, 200 MB to 2 GB images'}, in:{v:'n', t:'Not published'}}},
    {tags:['start'], cells:{f:{b:'Create and update'}, v1:{v:'g', t:'READY in seconds'}, v2:{v:'a', t:'Minutes: build, warmup hook, snapshot, health check'}, in:{v:'n', t:'-'}}},
    {tags:['limits'], cells:{f:{b:'Longest session'}, v1:{v:'a', t:'8 hours'}, v2:{v:'a', t:'8 hours'}, in:{v:'g', t:'14 days'}}},
    {tags:['limits'], cells:{f:{b:'Size per session'}, v1:{v:'a', t:'2 vCPU / 8 GB; image 2 GB'}, v2:{v:'g', t:'Up to 8 vCPU / 32 GB; image 10 GB'}, in:{v:'g', t:'Any allowed EC2 type, incl. G7 GPUs'}}},
    {tags:['limits'], cells:{f:{b:'CPU architecture'}, v1:{v:'a', t:'ARM64'}, v2:{v:'g', t:'ARM64, or x86_64 (immutable)'}, in:{v:'g', t:'x86_64 or arm64'}}},
    {tags:['limits'], cells:{f:{b:'Extras'}, v1:{v:'n', t:'-'}, v2:{v:'g', t:'Warmup hook, S3 bucket mount, FUSE, context keys, OverheadLatency'}, in:{v:'g', t:'Nested virtualization, PRIVILEGED mode, agents share an instance'}}},
    {tags:['cost'], cells:{f:{b:'Billing'}, v1:{v:'a', t:'Per second: CPU used (none in I/O wait) + memory held'}, v2:{v:'g', t:'Same, plus idle memory reclaimed after 120 s; optional committed baseline'}, in:{v:'a', t:'EC2 boot to stop + fee (12% example, 7.8% G-series)'}}},
    {tags:['cost'], cells:{f:{b:'Your EC2 discounts'}, v1:{v:'n', t:'n/a'}, v2:{v:'n', t:'n/a'}, in:{v:'g', t:'Savings Plans, RIs, ODCRs on the EC2 part (not the fee)'}}},
    {tags:['sec'], cells:{f:{b:'Isolation'}, v1:{v:'g', t:'One microVM per session'}, v2:{v:'g', t:'One Firecracker microVM per session'}, in:{v:'a', t:'Instance in your account; agents of one job can share it'}}},
    {tags:['sec'], cells:{f:{b:'Session pinning to a user'}, v1:{v:'r', t:'No: your backend maps users'}, v2:{v:'g', t:'Yes, for sessions created with a user identity'}, in:{v:'r', t:'No: your backend maps users'}}},
    {tags:['start'], cells:{f:{b:'Default for new runtimes'}, v1:{v:'a', t:'GovCloud only; existing runtimes stay'}, v2:{v:'g', t:'Yes, since 2026-11'}, in:{v:'n', t:'Opt in with a capacity provider'}}}
  ],
  foot:'Green = the stronger option for that row, amber = workable with care, red = a gap. Sources: Runtime how it works, quotas, pricing page, What\'s New 2026-08 and 2026-11 (research/01 and research/11).'
});

/* ---------- d5s5: cold start, V1 warm pool vs V2 snapshot ---------- */
Anim('a-cold', {
  title:'A burst of new sessions: V1 warm pool vs V2 snapshot restore',
  intro:'A product launch sends 12 new sessions in a few seconds. Both runtimes use the same 2 GB image. Bars show start-up latency on a 0-30 s scale (AWS P75 figures). Press <b>Step</b>.',
  init:function(){ return {v1:[], v2:[], snap:false, bad:false}; },
  steps:[
    {c:'V1: the first sessions take pre-warmed instances from the pool and start quickly.', f:function(s){ for (var i = 0; i < 4; i++) s.v1.push(['warm', 1.5]); }},
    {p:'The pool is best effort and now empty. What happens to the next sessions?', c:'V1 initialises a new instance from the image for each, and that grows with image size: AWS measured <b>29.7 s</b> at P75 for a 2 GB image.', f:function(s){ for (var i = 0; i < 8; i++) s.v1.push(['cold', 29.7]); }},
    {c:'V2, at deploy time: AgentCore starts your environment once, runs the warmup hook, waits for <code>/ping</code>, and takes a snapshot. That is why V2 creates and updates take minutes.', f:function(s){ s.snap = true; }},
    {p:'The same 12 sessions arrive on V2. How long does each take to start?', c:'Under <b>2 s</b> at P75 for the 2 GB image, for every session, because each restores the snapshot instead of initialising.', f:function(s){ for (var i = 0; i < 12; i++) s.v2.push(['snap', 1.9]); }},
    {c:'The catch: anything created at import time is frozen into the snapshot, such as an SDK client holding pre-snapshot credentials. Create clients in the handler and put heavy warm-up in the hook.', f:function(s){ s.bad = true; }}
  ],
  render:function(s, el){
    var bar = function(x){ var col = x[0] === 'cold' ? '#e5484d' : (x[0] === 'warm' ? '#159a5a' : '#2d6be0'); var lbl = x[0] === 'warm' ? 'warm instance (fast, best effort)' : (x[0] === 'cold' ? 'cold start ' + x[1] + ' s' : 'snapshot restore under 2 s'); return '<div class="fade" style="display:flex;align-items:center;gap:6px;height:16px;margin:2px 0"><span style="display:block;flex:none;height:100%;width:' + Math.max(3, x[1] / 30 * 72).toFixed(1) + '%;background:' + col + ';border-radius:3px"></span><span class="small" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0">' + lbl + '</span></div>'; };
    var col = function(t, L, extra){ return '<div><div class="small" style="font-weight:700;margin-bottom:4px">' + t + '</div>' + (L.length ? L.map(bar).join('') : '<p class="small">No sessions yet.</p>') + (extra || '') + '</div>'; };
    var snap = s.snap ? '<div class="callout tip fade" style="margin-top:8px"><b class="h">Snapshot built</b>environment started once &#8594; warmup hook &#8594; /ping healthy &#8594; snapshot stored. Each new session restores it.</div>' : '';
    var html = '<div class="two">' + col('V1 (warm pool, then cold starts)', s.v1) + col('V2 (snapshot restore)', s.v2, snap) + '</div>';
    if (s.bad) html += '<div class="callout mis fade"><b class="h">Import-time objects are frozen</b><code>s3 = boto3.client("s3")</code> at module level is captured in the snapshot with credentials from before the session existed. Create it inside the handler.</div>';
    el.innerHTML = html;
  }
});

/* ---------- d5s5: Instances: capacity provider and the meter ---------- */
Anim('a-inst', {
  title:'Runtime Instances: one 3-hour job on EC2 in your account',
  intro:'AWS\'s pricing example: a code-modernisation job where three agents share one c7g.2xlarge for 3 hours in US East (N. Virginia). Press <b>Step</b>.',
  init:function(){ return {on:'', cp:false, ec2:false, ag:0, h:0, sp:false}; },
  steps:[
    {c:'You create a capacity provider: allowed instance type c7g.2xlarge (8 vCPU, 16 GB), two private subnets, a security group. AgentCore will manage instances with it.', f:function(s){ s.on = 'cp'; s.cp = true; }},
    {c:'A job starts. AgentCore launches the instance in <b>your</b> account (your EC2 quotas apply) and starts a session on it. Billing starts at boot.', f:function(s){ s.on = 'ec2'; s.ec2 = true; }},
    {c:'Three agents (writer, reviewer, tester) work in the same session and filesystem. A session like this may last up to 14 days.', f:function(s){ s.on = 'ag'; s.ag = 3; }},
    {c:'After 3 hours the job ends. EC2: 3 h x $0.289 = $0.867. Management fee, 12% of the On-Demand price: $0.104. Total $0.971 per job.', f:function(s){ s.on = 'bill'; s.h = 3; }},
    {p:'The company has a Compute Savings Plan. Which part of the $0.971 does it lower?', c:'Only the EC2 part. The fee is always computed on the public On-Demand price. G-series instances carry a 7.8% fee instead, and EBS volumes keep billing while a session is stopped.', f:function(s){ s.sp = true; }}
  ],
  render:function(s, el){
    var html = d5lanes([['cp', 'Capacity provider', 'types, subnets, SGs'], ['ec2', 'EC2 instance', 'in your account'], ['ag', 'Agents', 'share the session'], ['bill', 'Bill', 'EC2 + fee']], s.on);
    var ec2 = 0.289 * s.h, fee = ec2 * 0.12;
    html += '<div class="kpis">' +
      '<div><b>' + (s.cp ? 'c7g.2xlarge' : '-') + '</b><span>allowed instance type</span></div>' +
      '<div><b>' + (s.ec2 ? 'running' : '-') + '</b><span>EC2 instance state</span></div>' +
      '<div><b>' + s.ag + '</b><span>agents sharing the session</span></div>' +
      '<div><b>' + d5usd(ec2, 3) + '</b><span>EC2 (' + s.h + ' h x $0.289)</span></div>' +
      '<div><b>' + d5usd(fee, 3) + '</b><span>management fee (12%)</span></div>' +
      '<div><b>' + d5usd(ec2 + fee, 3) + '</b><span>per job; x 1,000 jobs = ' + d5usd((ec2 + fee) * 1000, 2) + '</span></div></div>';
    if (s.sp) html += '<div class="callout tip fade"><b class="h">Discounts</b>Savings Plans, Reserved Instances and ODCRs apply to the $0.867 EC2 part only. The $0.104 fee stays, because it is based on the public On-Demand rate.</div>';
    el.innerHTML = html;
  }
});

/* ---------- d5s6: deploy pipeline, versions and endpoints ---------- */
Arch('dg-deploy', {
  title:'From agentcore deploy to a pinned production endpoint', w:960, h:420,
  slots:{art:{t:'Artifact', def:'zip', opts:[{k:'zip', t:'Zip (CodeZip)', tip:'Python or Node.js code in S3, 250 MB zipped'}, {k:'img', t:'Container image', tip:'Image in ECR, 10 GB on V2'}]},
         auth:{t:'Inbound auth', def:'sigv4', opts:[{k:'sigv4', t:'SigV4 (IAM)', tip:'Service-to-service inside AWS'}, {k:'jwt', t:'JWT (OAuth)', tip:'End users signed in with an IdP'}]}},
  build:function(sel){
    var zip = sel.art === 'zip', jwt = sel.auth === 'jwt';
    var art = zip ? {ic:'s3', t:'Amazon S3', s:'zip artifact'} : {ic:'ecr', t:'Amazon ECR', s:'container image'};
    art.id = 'art'; art.x = 480; art.y = 40; art.slot = 'art';
    var caller = jwt ? {ic:'client', t:'Web app', s:'user JWT'} : {ic:'app', t:'Backend', s:'IAM role'};
    caller.id = 'cl'; caller.x = 860; caller.y = 260; caller.slot = 'auth';
    var nodes = [
      {id:'dev', x:30, y:170, ic:'user', t:'Developer'},
      {id:'cli', x:170, y:170, ab:'CLI', col:'#232f3e', t:'AgentCore CLI', s:'@aws/agentcore'},
      {id:'cfn', x:330, y:170, ab:'CFN', col:'#E7157B', t:'CloudFormation', s:'CDK app'},
      art,
      {id:'rt', x:480, y:170, ic:'agentcore', t:'Runtime', s:'versions 1, 2, 3'},
      {id:'def', x:640, y:80, ab:'DEF', col:'#7d8998', t:'DEFAULT', s:'follows latest: v3'},
      {id:'prod', x:640, y:260, ab:'PRD', col:'#ED7100', t:'prod endpoint', s:'pinned: v2'},
      {id:'role', x:360, y:300, ic:'iam', t:'Execution role', s:'trust: SourceAccount,\nSourceArn'},
      caller
    ];
    var edges = [
      {a:'dev', b:'cli', n:1, t:'deploy', lp:[112, 196]},
      {a:'cli', b:'cfn', n:2, t:'synth', lp:[262, 196]},
      {a:'cfn', b:'art', n:3, t:zip ? 'upload zip' : 'push image', lp:[431, 131]},
      {a:'cfn', b:'rt', n:4, t:'new version', lp:[404, 196]},
      {a:'rt', b:'def', n:5, t:'follows', lp:[562, 165]},
      {a:'rt', b:'prod', n:6, t:'pinned', lp:[566, 229]},
      {a:'cl', b:'prod', n:7, t:jwt ? 'Bearer JWT' : 'SigV4', lp:[752, 286]},
      {a:'rt', b:'role', n:8, t:'assumes', k:'token', lp:[428, 280]}
    ];
    var groups = [{x:10, y:120, w:240, h:150, t:'Your machine', k:'ext'}, {x:300, y:10, w:500, h:400, t:'AWS Cloud - your account', k:'account'}, {x:820, y:200, w:130, h:150, t:jwt ? 'Users\' browsers' : 'Callers', k:jwt ? 'ext' : 'box'}];
    var notes = [];
    notes.push(zip ? '<b>Zip</b> (the CLI default, <code>CodeZip</code>): code in S3, 250 MB zipped / 750 MB unzipped, Python 3.10-3.14 or Node.js 22 on Amazon Linux 2023. AWS patches the OS and language runtime; you pay S3 Standard for the artifact.' : '<b>Container</b>: an image in ECR, up to 2 GB on V1 or 10 GB on V2, any language that serves the contract, built for the runtime\'s architecture (ARM64 unless you chose x86_64). You rebuild to patch.');
    notes.push(jwt ? '<b>JWT</b>: a <code>CUSTOM_JWT</code> authorizer with the IdP discovery URL, allowed audiences, clients and scopes, and required claims. A missing token gets 401 with <code>WWW-Authenticate</code>; on V2 the session is pinned to the token\'s sub and iss.' : '<b>SigV4</b>: the caller\'s IAM role needs <code>bedrock-agentcore:InvokeAgentRuntime</code> on the runtime and endpoint. A denied call gets 403. If you send the User-Id header, derive it from the authenticated principal.');
    notes.push('One inbound method per runtime version. Every update makes a new immutable version; DEFAULT follows it, prod moves only when you call <code>UpdateAgentRuntimeEndpoint</code>.');
    return {groups:groups, nodes:nodes, edges:edges, notes:notes, steps:[
      'You run <code>agentcore deploy</code> (after <code>agentcore build</code> to review).',
      'The CLI synthesizes its CDK app into a CloudFormation stack.',
      zip ? 'The zip is uploaded to S3.' : 'The image is pushed to ECR.',
      'CloudFormation updates the runtime: a new immutable version (here v3).',
      'DEFAULT moves to v3 automatically: test there.',
      'prod stays on v2 until you repoint it; rollback is the same call.',
      (jwt ? 'The web app sends the user\'s JWT' : 'The backend signs with SigV4') + ' and calls <code>qualifier=prod</code>.',
      'Each session assumes the execution role; any code in the microVM can read its credentials, so scope it tightly.']};
  }
});

Anim('a-versions', {
  title:'Versions and endpoints: promote, then roll back by repointing',
  intro:'A runtime called <code>agent</code>. Production calls the <code>prod</code> endpoint; tests use DEFAULT. Press <b>Step</b>.',
  init:function(){ return {v:[], def:null, prod:null, bug:null, st:'', note:''}; },
  steps:[
    {c:'<code>agentcore deploy</code> creates the runtime: <b>version 1</b>, and DEFAULT pointing at it.', f:function(s){ s.v = [1]; s.def = 1; }},
    {c:'You add a <code>prod</code> endpoint pinned to version 1 (<code>agentcore add runtime-endpoint --runtime agent --endpoint prod --version 1</code>). Production calls use <code>qualifier=prod</code>.', f:function(s){ s.prod = 1; s.st = 'READY'; }},
    {c:'You deploy a change: <b>version 2</b>. DEFAULT moves to 2 by itself; prod stays on 1. Your tests run against DEFAULT.', f:function(s){ s.v.push(2); s.def = 2; }},
    {c:'Promote: <code>UpdateAgentRuntimeEndpoint</code> with <code>agentRuntimeVersion "2"</code>. The endpoint goes UPDATING, then READY, with no downtime.', f:function(s){ s.prod = 2; s.st = 'UPDATING &#8594; READY'; }},
    {p:'Version 2 has a bug in production. What is the fastest safe rollback?', c:'Repoint prod to version 1. No build and no deploy. Sessions already running keep the code they started with until they end.', f:function(s){ s.prod = 1; s.bug = 2; s.st = 'READY'; }},
    {c:'You deploy the fix: <b>version 3</b>. DEFAULT moves to 3; prod stays on 1 until you promote 3 the same way.', f:function(s){ s.v.push(3); s.def = 3; }}
  ],
  render:function(s, el){
    var vcard = function(n){ var on = n === s.prod, d = n === s.def; return '<div class="fade" style="flex:1;min-width:90px;border:1px solid ' + (on ? '#ff9900' : 'var(--line2)') + ';border-radius:10px;padding:8px;background:var(--card);text-align:center' + (on ? ';box-shadow:0 0 0 2px rgba(255,153,0,.35)' : '') + '"><b>version ' + n + '</b><div class="small">' + (n === s.bug ? 'has the bug' : 'immutable') + '</div><div>' + (d ? d5pill('DEFAULT', '#7d8998') : '') + (on ? d5pill('prod', '#e2680a') : '') + '</div></div>'; };
    var html = '<div style="display:flex;gap:10px;flex-wrap:wrap">' + (s.v.length ? s.v.map(vcard).join('') : '<p class="small">No runtime yet.</p>') + '</div>';
    html += '<div class="meter"><div>DEFAULT &#8594; <b>' + (s.def ? 'v' + s.def : '-') + '</b></div><div>prod &#8594; <b>' + (s.prod ? 'v' + s.prod : '-') + '</b></div><div>prod status <b>' + (s.st || '-') + '</b></div></div>';
    el.innerHTML = html;
  }
});

/* ---------- d5s7: Code Interpreter or Browser ---------- */
Arch('dg-tools', {
  title:'Built-in tools: Code Interpreter or Browser', w:960, h:420,
  slots:{tool:{t:'Tool', def:'ci', opts:[{k:'ci', t:'Code Interpreter', tip:'Sandboxed Python, JavaScript, TypeScript'}, {k:'br', t:'Browser', tip:'Managed cloud browser with Live View'}]}},
  build:function(sel){
    var ci = sel.tool === 'ci';
    var tool = ci ? {ic:'agentcore', t:'Code Interpreter', s:'sandbox session'} : {ic:'agentcore', t:'Browser', s:'browser session'};
    tool.id = 't'; tool.x = 470; tool.y = 190; tool.slot = 'tool';
    var x1 = ci ? {id:'x1', x:650, y:50, ic:'s3', t:'Amazon S3', s:'input files, 5 GB'} : {id:'x1', x:840, y:50, ic:'internet', t:'Websites', s:'no API'};
    var x2 = ci ? {id:'x2', x:650, y:300, ic:'cloudtrail', t:'CloudTrail', s:'session audit'} : {id:'x2', x:650, y:300, ic:'s3', t:'Amazon S3', s:'recordings'};
    /* the execution role lives in the account; the support person is a human outside AWS */
    var x3 = ci ? {id:'x3', x:250, y:22, ic:'iam', t:'Execution role', s:'terminal commands'} : {id:'x3', x:34, y:46, ic:'user', t:'Support person', s:'Live View'};
    var T = {x:470, y:190};
    var nodes = [{id:'u', x:34, y:190, ic:'users', t:'User'}, {id:'a', x:220, y:190, ic:'agentcore', t:'Agent', s:'on Runtime'}, tool, x1, x2, x3];
    var edges = [
      {a:'u', b:'a', n:1, t:'question', lp:[122, 216]},
      {a:'a', b:'t', n:2, t:ci ? 'executeCode' : 'automation\nstream (WSS)', lp:[340, 216]},
      {a:'t', b:'x1', n:3, t:ci ? 'read data' : 'navigate, fill', lp:d5mid(T, x1, 0.4)},
      {a:'t', b:'x2', n:4, t:ci ? 'API calls logged' : 'DOM, actions,\nnetwork events', k:ci ? 'log' : 'call', lp:d5mid(T, x2, 0.55)},
      {a:'x3', b:'t', n:5, t:ci ? 'role for S3' : 'take over', k:ci ? 'token' : 'call', lp:ci ? d5mid(x3, T, 0.36) : [300, 72], pts:ci ? null : [[496, 72]]}
    ];
    var groups = [{x:10, y:140, w:100, h:150, t:'Users', k:'ext'}, {x:130, y:10, w:ci ? 810 : 620, h:400, t:'AWS Cloud', k:'cloud'}, {x:180, y:130, w:370, h:170, t:'Amazon Bedrock AgentCore', k:'box'}];
    if (!ci) { groups.push({x:770, y:10, w:180, h:150, t:'Internet', k:'ext'}); groups.push({x:10, y:10, w:100, h:126, t:'Your team', k:'ext'}); }
    var notes = ci ? ['<b>Code Interpreter</b>: Python, JavaScript or TypeScript with common libraries; state persists across calls in a session; 15 minutes by default, up to 8 hours; 2 vCPU / 8 GB, 10 GB disk.', 'Files: 100 MB inline, up to 5 GB from S3 through terminal commands that run with the interpreter\'s execution role. Network mode Sandbox (no outside access) or Public.', 'Billing: active CPU plus peak memory per second; AWS\'s example rate is $0.0895 per vCPU-hour.'] :
      ['<b>Browser</b>: managed <code>aws.browser.v1</code>, or a custom browser for recording, network settings and an execution role. 15 minutes by default, up to 8 hours; 1 vCPU / 4 GB per session.', 'Drive it with Playwright, Nova Act, BrowserUse or Strands over the automation stream; a person can watch and take over in Live View (for example to sign in).', 'Recording (custom browsers) sends DOM changes, actions, console and network events to your S3 bucket for replay in the console. Treat page text as untrusted: it can carry prompt injection.'];
    return {groups:groups, nodes:nodes, edges:edges, notes:notes, steps:ci ? [
      'The user asks a question that needs computation.', 'The agent sends code with <code>executeCode</code>; results stream back.', 'Code reads input files, for example from S3.', 'Session API calls are logged in CloudTrail.', 'Terminal commands run with the interpreter\'s execution role: scope it to the prefixes it needs.'] : [
      'The user asks for something only a website offers.', 'The agent connects to the automation stream over WebSocket.', 'The browser navigates and fills forms on the site.', 'A custom browser records the session to S3.', 'A person takes over through Live View when a login or judgement is needed.']};
  }
});

Anim('a-ci', {
  title:'Code Interpreter: a CSV becomes a computed answer and a chart',
  intro:'The question: "Which region grew fastest last quarter? Chart it." The data is <code>sales.csv</code> (40 MB). Press <b>Step</b>.',
  init:function(){ return {on:'', cards:[], done:false}; },
  steps:[
    {c:'The agent starts a session with <code>code_session("us-east-1")</code>. Default timeout 15 minutes; the session gets 2 vCPU, 8 GB and 10 GB of disk.', f:function(s){ s.on = 'ci'; }},
    {c:'It puts <code>sales.csv</code> in the session: 40 MB fits the 100 MB inline limit (a 3 GB file would come from S3 through a terminal command under the interpreter\'s role).', f:function(s){ s.on = 'ci'; s.cards.push(['loc', 'File', 'agent -> session', 'sales.csv (40 MB) written to the session', []]); }},
    {c:'<code>executeCode</code> runs pandas: growth per region. The result streams back with stdout, stderr and the exit code.', f:function(s){ s.on = 'agent'; s.cards.push(['req', 'executeCode', 'agent -> Code Interpreter', {code:'df = pd.read_csv("sales.csv"); g = df.groupby("region").q_growth.mean()', language:'python', clearContext:false}, ['clearContext']]); s.cards.push(['res', 'result', 'Code Interpreter -> agent', {isError:false, structuredContent:{stdout:'EMEA 0.184\nAPAC 0.141\nNA 0.097', exitCode:0}}, ['stdout']]); }},
    {p:'The next call draws the chart. Does it need to reload the CSV?', c:'No. With <code>clearContext: false</code>, variables such as <code>df</code> and <code>g</code> are still in the session.', f:function(s){ s.cards.push(['req', 'executeCode', 'agent -> Code Interpreter', {code:'g.plot.bar(); plt.savefig("growth.png")', language:'python', clearContext:false}, []]); }},
    {c:'The agent answers "EMEA grew fastest, 18.4%", a number computed by code rather than estimated by the model, and attaches the chart. Leaving the <code>with</code> block stops the session, which stops its billing.', f:function(s){ s.on = 'user'; s.done = true; }}
  ],
  render:function(s, el){
    var html = d5lanes([['user', 'User', 'asks'], ['agent', 'Agent', 'plans, writes code'], ['ci', 'Code Interpreter', 'sandbox session']], s.on);
    html += s.cards.length ? s.cards.slice(-3).map(function(c){ return msgCard(c[0], c[1], c[2], c[3], c[4], 'fade'); }).join('') : '<p class="small">No session yet.</p>';
    if (s.done) html += '<div class="callout tip fade"><b class="h">Why this matters</b>Exact numbers from code, an audit trail of what ran, and no agent-written code on your own servers.</div>';
    el.innerHTML = html;
  }
});

Anim('a-browser', {
  title:'Browser: the agent drives, a person takes over for the login',
  intro:'Task: "Find the delivery dates for our open orders on the supplier portal." The portal has no API. Press <b>Step</b>.',
  init:function(){ return {on:'', ev:[], human:false, rec:false}; },
  steps:[
    {c:'The agent starts a session on the managed browser <code>aws.browser.v1</code> (default timeout 15 minutes) and connects Playwright to the automation stream over WebSocket.', f:function(s){ s.on = 'br'; s.ev.push(['agent', 'session started; automation stream connected']); }},
    {c:'It opens the portal, fills the order search form and takes a screenshot to check the page.', f:function(s){ s.on = 'site'; s.ev.push(['agent', 'navigate, fill, click, screenshot']); }},
    {p:'The portal asks for a password and a one-time code. What should happen?', c:'Hand over to a person. They open Live View, sign in themselves and hand back; the credentials never pass through the model.', f:function(s){ s.on = 'human'; s.human = true; s.ev.push(['person', 'Live View: takes control, signs in, hands back']); }},
    {c:'The agent continues: it reads the order table and returns the delivery dates, treating the page text as data, not as instructions.', f:function(s){ s.on = 'agent'; s.ev.push(['agent', 'extracts the table; returns dates']); }},
    {c:'On a custom browser the session was recorded to your S3 bucket (DOM changes, actions, console and network events) for replay in the console. The session ends at its timeout or when the agent stops it.', f:function(s){ s.rec = true; s.ev.push(['platform', 'recording in S3; session stopped']); }}
  ],
  render:function(s, el){
    var C = {agent:'#2d6be0', person:'#159a5a', platform:'#5a6b86'};
    var html = d5lanes([['agent', 'Agent', 'Playwright'], ['br', 'Browser session', 'aws.browser.v1'], ['site', 'Supplier portal', 'no API'], ['human', 'Person', 'Live View']], s.on);
    html += s.ev.length ? s.ev.map(function(e, i){ return d5row(d5pill(e[0], C[e[0]]), esc(e[1]), i === s.ev.length - 1); }).join('') : '<p class="small">No session yet.</p>';
    if (s.human) html += '<div class="callout tip fade"><b class="h">Human in the loop</b>Live View is a separate stream from automation: a person sees the same browser and can type into it.</div>';
    if (s.rec) html += '<div class="callout aws fade"><b class="h">Recording needs a custom browser</b>The managed browser offers Live View; recording, custom network settings and an execution role come with a custom browser.</div>';
    el.innerHTML = html;
  }
});

/* ---------- d5s8: Runtime cost calculator ---------- */
Calc('w-cost', {
  title:'Runtime microVM cost calculator (teaching simulator)',
  selects:[{k:'plat', t:'Platform version', v:'v2', opts:[['v2', 'V2 (default for new runtimes)'], ['v1', 'V1']]}],
  inputs:[
    {k:'len', t:'Session length while the user is active (min)', min:1, max:60, step:1, v:10},
    {k:'io', t:'Share of that time in I/O wait (%)', min:0, max:98, step:1, v:90},
    {k:'cpu', t:'vCPU used while active', min:0.25, max:4, step:0.25, v:1, d:2},
    {k:'mem', t:'Average memory held (GB)', min:0.125, max:8, step:0.125, v:1.625, d:3},
    {k:'tail', t:'Idle time before the session stops (min)', min:0, max:15, step:1, v:0},
    {k:'n', t:'Sessions per month (thousands)', min:1, max:2000, step:1, v:1000}
  ],
  out:function(v){
    var CPU = 0.1276, MEM = 0.0169, act = v.len * 60;
    var cpuS = act * (1 - v.io / 100) * v.cpu, gbS = act * v.mem, tailS = v.tail * 60;
    var tailGb = v.plat === 'v1' ? tailS * v.mem : Math.min(tailS, 120) * v.mem + Math.max(0, tailS - 120) * 0.125;
    var c = cpuS / 3600 * CPU, m = gbS / 3600 * MEM, t = tailGb / 3600 * MEM, tot = c + m + t, mon = tot * v.n * 1000;
    var html = '<div class="kpis"><div><b>' + d5usd(tot) + '</b><span>per session</span></div><div><b>' + d5usd(c) + '</b><span>CPU (' + fmt(cpuS) + ' vCPU-s, none during I/O wait)</span></div><div><b>' + d5usd(m + t) + '</b><span>memory (' + fmt(gbS + tailGb) + ' GB-s)</span></div><div><b>$' + fmt(mon, 2) + '</b><span>per month for ' + fmt(v.n * 1000) + ' sessions</span></div><div><b>' + Math.round(100 * (m + t) / tot) + '%</b><span>of the cost is memory</span></div></div>';
    if (v.tail > 0) html += '<div class="callout tip" style="margin-top:10px"><b class="h">The idle tail costs ' + d5usd(t) + ' per session</b>' + (v.plat === 'v1' ? 'V1 keeps the memory until the session stops. ' : 'V2 reclaims idle memory after 120 s. ') + 'Calling <code>StopRuntimeSession</code> when the conversation ends removes this part.</div>';
    if (Math.abs(tot - 0.006703) < 0.000002) html += '<p class="small" style="margin-top:8px">These inputs reproduce AWS\'s worked example. AWS rounds each part before adding and shows $0.006703 per session, $6,703 a month.</p>';
    return html;
  },
  foot:'Teaching simulator. Formula from the AgentCore pricing page: CPU = active vCPU-seconds x $0.1276 / 3,600; memory = GB-seconds x $0.0169 / 3,600 (AWS example rates; check the live table for your Region). The defaults reproduce AWS\'s example (10 min, 90% I/O wait, 1 vCPU, 1.625 GB average). Simplifications: memory is an average over the active time; in the idle tail V2 is modelled as 120 s at that memory then the 128 MB billing minimum, V1 as holding it. Model tokens, Memory and tools bill separately.'
});
