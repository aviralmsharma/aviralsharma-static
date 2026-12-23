/* ===================== DAY 2 ANIMATIONS, DIAGRAMS, WIDGETS ===================== */
function lanes2(names, on){ return '<div class="lanes" style="grid-template-columns:repeat(' + names.length + ',minmax(0,1fr))">' + names.map(function(n){ return '<div class="lane' + (on === n[0] ? ' on' : '') + '">' + n[1] + '<small>' + n[2] + '</small></div>'; }).join('') + '</div>'; }
function pill(t, col, txt){ return '<span style="display:inline-block;background:' + col + ';color:' + (txt || '#fff') + ';font-weight:700;font-size:.74rem;padding:2px 7px;border-radius:5px;margin:1px 2px">' + t + '</span>'; }
function row2(a, b, on){ return '<div class="fade" style="display:flex;gap:8px;align-items:baseline;padding:3px 8px;margin:2px 0;border-radius:6px;font-size:.84rem;' + (on ? 'background:rgba(255,153,0,.16);outline:1px solid #ff9900' : 'background:var(--card)') + '">' + a + '<span style="flex:1;min-width:0">' + b + '</span></div>'; }

/* ---------- d2s1: the Strands family and where it runs ---------- */
Arch('dg-family', {
  title:'The Strands family, and where an agent built with it runs', w:960, h:430,
  slots:{run:{t:'Runs on', def:'agentcore', opts:[{k:'agentcore', t:'AgentCore Runtime', tip:'Per-session microVM, up to 8 h; Day 5'}, {k:'lambda', t:'AWS Lambda', tip:'Short, stateless calls; 15-minute limit'}, {k:'fargate', t:'ECS on Fargate', tip:'Long-running containers you scale'}, {k:'eks', t:'Amazon EKS', tip:'Kubernetes you operate'}, {k:'laptop', t:'Developer laptop', tip:'Local development'}]}},
  build:function(sel){
    var r = sel.run, local = r === 'laptop';
    var tgt = {agentcore:{ic:'agentcore', t:'AgentCore Runtime', s:'one microVM\nper session'}, lambda:{ic:'lambda', t:'AWS Lambda', s:'function'}, fargate:{ic:'fargate', t:'ECS on Fargate', s:'container task'}, eks:{ic:'eks', t:'Amazon EKS', s:'pod'}, laptop:{ic:'client', t:'Developer laptop', s:'python agent.py'}}[r];
    tgt.id = 't'; tgt.x = 470; tgt.y = 175; tgt.slot = 'run';
    var fam = function(id, x, y, ab, col, t, s){ return {id:id, x:x, y:y, ab:ab, col:col, t:t, s:s}; };
    var nodes = [
      fam('h', 50, 50, 'H', '#2d6be0', 'harness', 'create_harness()'), fam('st', 176, 50, 'STA', '#5a6b86', 'Stash', 'context as files'), fam('ev', 300, 50, 'EV', '#159a5a', 'Evals', 'evaluate agents'),
      fam('sdk', 176, 175, 'SDK', '#e2680a', 'Strands SDK', 'loop, tools, hooks,\nsessions, multi-agent'),
      fam('bx', 50, 300, 'BOX', '#c7366f', 'Box', 'sandbox + policy'), fam('sh', 176, 300, 'SH', '#5a6b86', 'Shell', 'shell sandbox'), fam('dc', 300, 300, 'DEC', '#5a6b86', 'Decider', 'routing models'),
      tgt,
      {id:'br', x:810, y:50, ic:'bedrock', t:'Amazon Bedrock', s:'model calls'},
      {id:'gw', x:810, y:175, ic:'agentcore', t:'AgentCore Gateway', s:'tools over MCP'},
      {id:'cw', x:810, y:300, ic:'cloudwatch', t:'Amazon CloudWatch', s:'traces and metrics'}
    ];
    var edges = [
      {a:'sdk', b:'t', n:1, t:local ? 'pip install' : 'deploy'},
      {a:'t', b:'br', n:2, t:'BedrockModel\n(Converse stream)'},
      {a:'t', b:'gw', n:3, t:'MCPClient'},
      {a:'t', b:'cw', n:4, t:'OpenTelemetry', k:'log'},
      {a:'h', b:'sdk', t:'returns an Agent', k:'log', lp:[96, 152]},
      {a:'bx', b:'sdk', t:'checks every call', k:'log', lp:[96, 272]}
    ];
    var groups = [{x:20, y:20, w:370, h:395, t:'Strands (open source, Apache-2.0)', k:'box'}];
    if (local) { groups.push({x:405, y:110, w:180, h:190, t:'Your machine', k:'ext'}); groups.push({x:610, y:20, w:335, h:395, t:'AWS Cloud', k:'cloud'}); }
    else { groups.push({x:405, y:20, w:540, h:395, t:'AWS Cloud', k:'cloud'}); groups.push({x:425, y:110, w:180, h:190, t:r === 'agentcore' ? 'Managed for you' : 'Your account: compute', k:r === 'agentcore' ? 'box' : 'account'}); }
    var notes = {
      agentcore:['<b>AgentCore Runtime</b>: each user session gets its own microVM for up to 8 hours, with auth, versions and endpoints built in. Wrap the agent in <code>BedrockAgentCoreApp</code> (<a href="#d2s10">Strands and the other frameworks</a>); Day 5 in depth.', 'Strands Box runs inside the session and checks every file, command, HTTP and MCP call against policy <span class="chip prev">Preview</span>.'],
      lambda:['<b>Lambda</b>: good for short, stateless agent calls (an API that answers in seconds). An invocation is capped at 15 minutes, and there is no session between calls: keep conversation state in a session store.'],
      fargate:['<b>ECS on Fargate</b>: a long-running container that serves many users. You own scaling, routing a user back to their session, and isolation between users inside one process.'],
      eks:['<b>EKS</b>: the same as Fargate, plus Kubernetes you operate. Pick it when the platform team already runs agents and model servers on Kubernetes.'],
      laptop:['<b>Laptop</b>: the same code, calling Bedrock with your developer credentials. Pin <code>model_id</code>, <code>region_name</code> and <code>max_tokens</code> so local and production behave alike.']
    }[r];
    notes.push('Around the SDK: the <b>harness</b> builds a ready agent on it, <b>Evals</b> scores agents from their traces (Day 7), <b>Stash</b> exposes memory and MCP results as files, <b>Decider</b> provides small routing and guardrail models.');
    return {groups:groups, nodes:nodes, edges:edges, notes:notes,
      steps:[local ? 'Install the SDK and run the agent locally.' : 'Package the agent and deploy it to ' + tgt.t + '.', 'Each model call goes to Bedrock (or another provider) through the model provider class.', 'Tools can be local functions or MCP servers, for example AgentCore Gateway.', 'OpenTelemetry traces of every cycle, model call and tool call go to your backend, such as CloudWatch.']};
  }
});

/* ---------- d2s2: the Strands event loop with hook events ---------- */
(function(){
  var COL = {inv:'#2d6be0', msg:'#5a6b86', model:'#e2680a', tool:'#159a5a'};
  Anim('a-sloop', {
    title:'Inside agent(...): the loop and the hook events it fires',
    intro:'<code>agent("Can I get a refund for order 123?", limits={"turns": 6})</code> with one tool, <code>get_order</code>. Each row is a typed event a hook can subscribe to. Press <b>Step</b>.',
    init:function(){ return {ev:[], turn:0, stop:'-', act:'', note:''}; },
    steps:[
      {c:'The call starts: <code>BeforeInvocationEvent</code>, then <code>MessageAddedEvent</code> for the user message.', f:function(s){ s.ev.push(['inv','BeforeInvocationEvent','can replace messages']); s.ev.push(['msg','MessageAddedEvent','user: refund order 123?']); s.act = 'loop'; }},
      {c:'Turn 1: <code>BeforeModelCallEvent</code>, the streaming model call, <code>AfterModelCallEvent</code>. The model asks for <code>get_order</code>.', f:function(s){ s.turn = 1; s.ev.push(['model','BeforeModelCallEvent','can raise an interrupt']); s.ev.push(['model','AfterModelCallEvent','stop: tool_use; can retry']); s.ev.push(['msg','MessageAddedEvent','assistant: toolUse get_order']); s.act = 'model'; s.stop = 'tool_use'; }},
      {p:'Which event would a hook use to block or pause this tool call before it runs?', c:'<code>BeforeToolCallEvent</code>: it can set <code>cancel_tool</code>, swap <code>selected_tool</code>, edit <code>tool_use</code>, or raise an interrupt. Here it allows the call.', f:function(s){ s.ev.push(['tool','BeforeToolsEvent','batch of 1 tool; can cancel']); s.ev.push(['tool','BeforeToolCallEvent','cancel_tool, selected_tool, interrupt']); s.act = 'tools'; }},
      {c:'The tool runs (concurrently with any others in the same turn). <code>AfterToolCallEvent</code> can change the result or set <code>retry</code>; then <code>AfterToolsEvent</code> and the tool result message.', f:function(s){ s.ev.push(['tool','AfterToolCallEvent','result {"status":"delivered","days_ago":12}']); s.ev.push(['tool','AfterToolsEvent','can end_turn']); s.ev.push(['msg','MessageAddedEvent','user: toolResult']); s.act = 'tools'; }},
      {p:'Turn 2 starts. What stop reason do you expect this time?', c:'<code>end_turn</code>: the model answers in text. One more model call, so <b>2 of 6</b> turns used.', f:function(s){ s.turn = 2; s.ev.push(['model','BeforeModelCallEvent','']); s.ev.push(['model','AfterModelCallEvent','stop: end_turn']); s.ev.push(['msg','MessageAddedEvent','assistant: "Yes, order 123 is within..."']); s.stop = 'end_turn'; s.act = 'model'; }},
      {c:'<code>AfterInvocationEvent</code> closes the call and <code>agent(...)</code> returns an <code>AgentResult</code>. With <code>limits={"turns": 1}</code> the loop would have stopped after turn 1 with <code>limit_turns</code>.', f:function(s){ s.ev.push(['inv','AfterInvocationEvent','can resume; result returned']); s.act = 'user'; s.done = true; }}
    ],
    render:function(s, el){
      var html = lanes2([['user','Your app','agent(...) / result'],['loop','Agent loop','fires events, counts turns'],['model','Model','Bedrock call'],['tools','Tools','get_order']], s.act);
      html += '<div class="two"><div><div class="small" style="font-weight:700;margin-bottom:4px">Hook events fired</div>' + (s.ev.length ? s.ev.map(function(e, i){ return row2(pill(e[0], COL[e[0]]), '<code>' + e[1] + '</code> <span class="small">' + esc(e[2]) + '</span>', i >= s.ev.length - 3 && !s.done); }).join('') : '<p class="small">No events yet.</p>') + '</div>';
      html += '<div><div class="meter" style="margin-top:0"><div>Turn <b>' + s.turn + '</b> / 6</div><div>Last stop reason <b>' + s.stop + '</b></div></div>' +
        '<div class="small" style="margin-top:10px"><b>Register a hook</b>: <code>agent.add_hook(fn, BeforeToolCallEvent)</code> or a <code>HookProvider</code> in <code>Agent(hooks=[...])</code>.</div>' +
        (s.done ? '<div class="callout tip fade"><b class="h">AgentResult</b><code>stop_reason</code> "end_turn", <code>message</code> (final text), metrics: 2 cycles, token counts, latency.</div>' : '') + '</div></div>';
      el.innerHTML = html;
    }
  });
})();

/* ---------- d2s3: concurrent vs sequential tools ---------- */
Anim('a-concur', {
  title:'Three tool calls in one turn: concurrent (default) vs sequential',
  intro:'The model returns three <code>toolUse</code> blocks in one response: <code>get_order</code> (1.2 s), <code>get_shipping</code> (0.8 s), <code>get_refund_policy</code> (0.5 s). Press <b>Step</b>.',
  init:function(){ return {seq:false, con:false, mixed:false}; },
  steps:[
    {c:'One model response, three tool requests. They do not depend on each other.', f:function(s){ s.req = true; }},
    {p:'With SequentialToolExecutor, how long until all three results are back?', c:'<b>2.5 s</b>: each tool waits for the previous one.', f:function(s){ s.seq = true; }},
    {p:'With the default concurrent executor?', c:'About <b>1.2 s</b>: the slowest tool sets the pace. That is why the old <code>batch</code> tool is no longer needed.', f:function(s){ s.con = true; }},
    {c:'When order matters, go sequential: <code>debit_account</code> must finish before <code>send_receipt</code>. <code>Agent(tool_executor=SequentialToolExecutor())</code>, or one tool that does both steps.', f:function(s){ s.mixed = true; }}
  ],
  render:function(s, el){
    var T = [['get_order',1.2,'#e2680a'],['get_shipping',0.8,'#2d6be0'],['get_refund_policy',0.5,'#159a5a']], sc = 39;
    var bar = function(st, d, col, lbl){ return '<div style="position:relative;height:22px;margin:3px 0"><div class="fade" style="position:absolute;left:' + (st * sc) + '%;width:' + (d * sc) + '%;top:0;bottom:0;background:' + col + ';border-radius:4px;color:#fff;font-size:.72rem;font-weight:700;padding:3px 6px;white-space:nowrap;overflow:hidden">' + lbl + '</div></div>'; };
    var html = s.req ? msgCard('res', 'Model response (excerpt)', 'model -> loop', {stopReason:'tool_use', content:[{toolUse:{name:'get_order'}}, {toolUse:{name:'get_shipping'}}, {toolUse:{name:'get_refund_policy'}}]}, ['toolUse'], 'fade') : '<p class="small">Waiting for the model response.</p>';
    html += '<div class="two">';
    html += '<div><div class="small" style="font-weight:700">Sequential</div>' + (s.seq ? (function(){ var t = 0, o = ''; T.forEach(function(x){ o += bar(t, x[1], x[2], x[0] + ' ' + x[1] + ' s'); t += x[1]; }); return o + '<div class="small">all results at <b>2.5 s</b></div>'; })() : '<p class="small">-</p>') + '</div>';
    html += '<div><div class="small" style="font-weight:700">Concurrent (default)</div>' + (s.con ? T.map(function(x){ return bar(0, x[1], x[2], x[0] + ' ' + x[1] + ' s'); }).join('') + '<div class="small">all results at <b>1.2 s</b></div>' : '<p class="small">-</p>') + '</div></div>';
    if (s.mixed) html += '<div class="callout mis fade"><b class="h">Dependent steps</b>' + pill('debit_account', '#e5484d') + ' then ' + pill('send_receipt', '#5a6b86') + ' run concurrently could email a receipt for a failed debit. Use <code>SequentialToolExecutor</code> (TS <code>toolExecutor: \'sequential\'</code>) or combine them in one tool.</div>';
    el.innerHTML = html;
  }
});

/* ---------- d2s4: swap the model provider ---------- */
Arch('dg-provider', {
  title:'One Strands agent, five model providers', w:960, h:400,
  slots:{prov:{t:'Provider', def:'bedrock', opts:[{k:'bedrock', t:'BedrockModel (default)', tip:'IAM, Guardrails, caching, CRIS'}, {k:'sagemaker', t:'SageMaker AI endpoint', tip:'Your deployed model'}, {k:'anthropic', t:'Anthropic API', tip:'API key, outside AWS'}, {k:'openai', t:'OpenAI API', tip:'API key, outside AWS'}, {k:'litellm', t:'LiteLLM', tip:'One client, many providers'}]}},
  build:function(sel){
    var p = sel.prov, ext = p === 'anthropic' || p === 'openai' || p === 'litellm';
    var tgt = {bedrock:{ic:'bedrock', t:'Amazon Bedrock', s:'Claude, Nova, Ergo,\ngpt-oss, ...'}, sagemaker:{ic:'sagemaker', t:'SageMaker AI', s:'real-time endpoint'},
      anthropic:{ab:'API', col:'#d97757', t:'Anthropic API', s:'api.anthropic.com'}, openai:{ab:'API', col:'#10a37f', t:'OpenAI API', s:'api.openai.com'}, litellm:{ab:'LLM', col:'#5a6b86', t:'Any provider', s:'chosen by the\nmodel string'}}[p];
    tgt.id = 't'; tgt.x = ext ? 840 : 700; tgt.y = 160; tgt.slot = 'prov';
    var code = {bedrock:'BedrockModel(model_id=...)', sagemaker:'strands.models.sagemaker', anthropic:'strands.models.anthropic', openai:'strands.models.openai', litellm:'strands.models.litellm'}[p];
    var auth = {bedrock:'SigV4, task role', sagemaker:'SigV4, task role', anthropic:'x-api-key\nover the internet', openai:'API key\nover the internet', litellm:'per-provider keys\n(LiteLLM in process)'}[p];
    var nodes = [{id:'u', x:20, y:160, ic:'users', t:'Users'}, {id:'app', x:250, y:160, ic:'fargate', t:'Strands agent', s:code}, tgt,
      {id:'sm', x:480, y:50, ic:'secrets', t:'Secrets Manager', s:'provider API keys', dim:!ext}, {id:'cw', x:480, y:290, ic:'cloudwatch', t:'CloudWatch', s:'same traces for\nevery provider'}];
    var edges = [{a:'u', b:'app', n:1, t:'HTTPS'}, {a:'app', b:'t', n:2, t:auth, lp:ext ? [600, 205] : null}, {a:'app', b:'cw', n:3, t:'OpenTelemetry', k:'log'}];
    if (ext) edges.push({a:'app', b:'sm', t:'read key', k:'token'});
    var groups = [{x:140, y:20, w:ext ? 600 : 800, h:365, t:'AWS Cloud - customer account', k:'account'}, {x:160, y:100, w:240, h:160, t:'VPC', k:'vpc'}];
    if (ext) groups.push({x:760, y:60, w:185, h:230, t:p === 'litellm' ? 'Providers' : 'Outside AWS', k:'ext'});
    var notes = {
      bedrock:['Bedrock-only options apply: <code>cache_config</code>, <code>guardrail_id</code> + <code>guardrail_version</code>, <code>service_tier</code>, cross-Region profiles. No secret to store: the task role signs each call.', 'AWS processes the data; providers have no access to prompts or completions (Day 1).'],
      sagemaker:['A model you deployed on a SageMaker AI endpoint: open weight or fine-tuned. You pay for the endpoint instances while they run, whether or not the agent is busy.', 'IAM signs the call; check the endpoint\'s model supports tool calling well enough for agent work.'],
      anthropic:['<code>strands.models.anthropic</code> with an API key kept in Secrets Manager. Every Anthropic feature and beta; traffic leaves AWS; separate bill and terms.', '<code>guardrail_id</code> and <code>cache_config</code> are BedrockModel options and do not apply here.'],
      openai:['<code>strands.models.openai</code> (Chat Completions) or <code>openai_responses</code> (Responses API) with an API key.', 'GPT models are also on Bedrock: if the reason is the model rather than an OpenAI-only feature, BedrockModel keeps IAM, Guardrails and one bill.'],
      litellm:['<code>strands.models.litellm</code>: the LiteLLM library inside your process picks the provider from the model string. Handy for trying many models; you manage each provider\'s key.', 'Each provider behind it has its own data terms; Bedrock-only options do not pass through.']
    }[p];
    notes.push('What stays the same in every case: tools, hooks, sessions, limits and traces. Re-run your evaluations after any switch.');
    return {groups:groups, nodes:nodes, edges:edges, notes:notes, steps:['Users call the agent.', 'The model provider class calls ' + tgt.t + ' with ' + auth.replace('\n', ' ') + '.', 'Traces look the same whichever provider served the call.']};
  }
});

/* ---------- d2s5: three conversation managers ---------- */
Anim('a-window', {
  title:'Fifty messages, three conversation managers',
  intro:'A support run has reached <b>50 messages</b>, including two big tool results (about 20,000 tokens each, orange). Other messages average 300 tokens. Squares are messages; hollow = not sent. Press <b>Step</b>.',
  init:function(){ return {show:{}}; },
  steps:[
    {c:'The full history: user (blue), assistant (grey), small tool results (green), two big tool results (orange, messages 9 and 31).', f:function(s){ s.show.raw = true; }},
    {p:'NullConversationManager keeps everything. What happens on the next call?', c:'It sends all 50 messages, about 54,000 tokens, every call, and grows until the model reports a context overflow.', f:function(s){ s.show.nul = true; }},
    {p:'The default sliding window has window_size=40. Which messages are not sent?', c:'The <b>oldest 10</b>. Big tool results that remain are truncated to their first and last 200 characters, so the orange message 31 shrinks to about 100 tokens.', f:function(s){ s.show.sw = true; }},
    {c:'Add <code>pin_first=2</code> and the original request stays in context even after the window slides.', f:function(s){ s.show.pin = true; }},
    {c:'<code>SummarizingConversationManager</code> (summary_ratio 0.3, preserve_recent_messages 10): the oldest messages become one summary written by a model (teal); the recent ones stay word for word. One extra model call, some detail lost.', f:function(s){ s.show.sum = true; }}
  ],
  render:function(s, el){
    var kind = function(i){ return i === 9 || i === 31 ? 'big' : (i % 4 === 1 ? 'u' : (i % 4 === 3 ? 't' : 'a')); };
    var col = {u:'#2d6be0', a:'#7d8998', t:'#159a5a', big:'#e2680a'};
    var tok = function(k, trunc){ return k === 'big' ? (trunc ? 100 : 20000) : 300; };
    var sq = function(i, on, trunc){ var k = kind(i); var w = k === 'big' && !trunc ? 22 : 11; return '<span title="message ' + (i + 1) + '" style="display:inline-block;width:' + w + 'px;height:14px;margin:1px;border-radius:2px;' + (on ? 'background:' + col[k] : 'border:1px dashed var(--muted);opacity:.45') + '"></span>'; };
    var line = function(lbl, cells, total, note){ return '<div class="fade" style="margin:8px 0"><div class="small" style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>' + lbl + '</b><span>' + (total != null ? '~' + fmt(total) + ' tokens per call' : '') + '</span></div><div style="line-height:0">' + cells + '</div>' + (note ? '<div class="small">' + note + '</div>' : '') + '</div>'; };
    var html = '', i, c, t;
    if (s.show.raw) { c = ''; for (i = 0; i < 50; i++) c += sq(i, true, false); html += line('Full history', c, null, ''); }
    if (s.show.nul) { c = ''; t = 0; for (i = 0; i < 50; i++) { c += sq(i, true, false); t += tok(kind(i), false); } html += line('NullConversationManager', c, t, 'Everything, every call; overflow eventually.'); }
    if (s.show.sw) { c = ''; t = 0; for (i = 0; i < 50; i++) { var on = i >= 10 || (s.show.pin && i < 2); c += sq(i, on, true); if (on) t += tok(kind(i), true); } html += line('Sliding window (default)' + (s.show.pin ? ' + pin_first=2' : ''), c, t, 'Latest 40 kept' + (s.show.pin ? ', first 2 pinned' : '') + '; big results truncated.'); }
    if (s.show.sum) { c = '<span style="display:inline-block;width:60px;height:14px;margin:1px;border-radius:2px;background:#00a4a6"></span>'; t = 800; for (i = 40; i < 50; i++) { c += sq(i, true, false); t += tok(kind(i), false); } html += line('Summarizing', c, t, 'One summary (~800 tokens) + the last 10 messages verbatim.'); }
    el.innerHTML = html || '<p class="small">Nothing yet.</p>';
  }
});

Calc('w-window', {
  title:'Window calculator: tokens sent per call',
  inputs:[{k:'n', t:'Messages in the history', min:10, max:300, step:5, v:120}, {k:'avg', t:'Average tokens per message', min:50, max:2000, step:50, v:350}, {k:'w', t:'window_size (messages kept)', min:10, max:120, step:2, v:40}, {k:'base', t:'System prompt + tool definitions (tokens)', min:500, max:20000, step:250, v:4000}],
  out:function(v){
    var all = v.base + v.n * v.avg, kept = Math.min(v.n, v.w), win = v.base + kept * v.avg;
    return '<div class="kpis"><div><b>' + fmt(all) + '</b><span>tokens per call with the full history</span></div><div><b>' + fmt(win) + '</b><span>with a ' + v.w + '-message window</span></div><div><b>' + Math.round(100 * (1 - win / all)) + '%</b><span>fewer input tokens per call</span></div><div><b>' + fmt(v.n - kept) + '</b><span>oldest messages not sent</span></div></div>' +
      (all > 200000 ? '<div class="callout mis" style="margin-top:10px"><b class="h">Over 200K tokens per call</b>Long before a 1M window fills, cost and context rot hurt. Trim, summarize or offload.</div>' : '');
  },
  foot:'Teaching simulator: ignores tool-result truncation and caching. The default window counts messages; a tool round trip is two messages.'
});

/* ---------- d2s6: refund interrupt and resume ---------- */
Anim('a-interrupt', {
  title:'A $640 refund: interrupt, wait for a manager, resume',
  intro:'Rule: refunds over $500 need a manager. A <code>BeforeToolCallEvent</code> hook enforces it. A session manager saves the run. Press <b>Step</b>.',
  init:function(){ return {on:'user', cards:[], clock:'09:12', saved:false}; },
  steps:[
    {c:'The customer asks: "Please refund order 987 in full." The model calls <code>get_order</code>: $640.', f:function(s){ s.on = 'loop'; s.cards.push(['loc','Tool result','get_order -> loop', {order_id:'987', amount:640}, ['amount']]); }},
    {c:'The model asks for <code>refund_order {"order_id": "987", "amount": 640}</code>. Before it runs, the hook fires.', f:function(s){ s.on = 'hook'; s.cards.push(['res','Tool request','model -> loop', {toolUse:{name:'refund_order', input:{order_id:'987', amount:640}}}, ['amount']]); }},
    {p:'The hook calls event.interrupt("refund-approval", reason=...). What does agent(...) return?', c:'An <code>AgentResult</code> with <code>stop_reason: "interrupt"</code> and <code>result.interrupts</code>. The tool has <b>not</b> run. The session manager saves the run.', f:function(s){ s.on = 'user'; s.saved = true; s.cards.push(['res','AgentResult','agent(...) returns', {stop_reason:'interrupt', interrupts:[{id:'int_5f2c', name:'refund-approval', reason:{order:'987', amount:640}}]}, ['stop_reason','interrupts']]); }},
    {c:'Your app posts the request to a manager (for example a Slack button) and the HTTP request ends. Nothing is waiting in memory.', f:function(s){ s.on = 'mgr'; s.clock = '09:12 -> next day 08:40'; }},
    {c:'Next morning the manager approves. A new process loads the session and calls the agent with an <code>interruptResponse</code> carrying the same id.', f:function(s){ s.on = 'loop'; s.clock = '08:40'; s.cards.push(['req','Resume call','app -> agent', [{interruptResponse:{interruptId:'int_5f2c', response:'approve'}}], ['interruptId','response']]); }},
    {p:'On the re-run, what does event.interrupt(...) return inside the hook?', c:'The response, <code>"approve"</code>. The hook lets the call through, <code>refund_order</code> runs, and the model ends its turn: "Refunded $640 on order 987."', f:function(s){ s.on = 'tool'; s.done = true; }},
    {c:'If the manager had said no, the hook sets <code>event.cancel_tool = "A manager declined this refund."</code>. The model receives that as the tool result and explains it to the customer.', f:function(s){ s.on = 'user'; s.decl = true; }}
  ],
  render:function(s, el){
    var html = lanes2([['user','Customer / app','asks, gets answers'],['loop','Agent loop','model + tools'],['hook','Approval hook','BeforeToolCallEvent'],['mgr','Manager','approves later'],['tool','refund_order','runs only if allowed']], s.on);
    html += '<div class="meter" style="margin:6px 0"><div>Clock <b>' + s.clock + '</b></div><div>Session saved <b>' + (s.saved ? 'yes' : '-') + '</b></div><div>Refund issued <b>' + (s.done ? 'yes' : 'no') + '</b></div></div>';
    html += s.cards.map(function(c, i){ return msgCard(c[0], c[1], c[2], c[3], c[4], i === s.cards.length - 1 ? 'hl fade' : 'dim'); }).join('');
    if (s.decl) html += '<div class="callout mis fade"><b class="h">Declined path</b><code>cancel_tool</code> does not end the run; the model gets the reason as the tool result and replies.</div>';
    el.innerHTML = html;
  }
});

/* ---------- d2s7: stream events to a browser ---------- */
Anim('a-stream', {
  title:'From stream_async to the browser',
  intro:'A FastAPI route loops over <code>agent.stream_async(prompt)</code> and forwards each event to the browser (as server-sent events here). Press <b>Step</b>.',
  init:function(){ return {ev:[], text:'', tool:null, done:false}; },
  steps:[
    {c:'The browser posts the question. The server starts <code>stream_async</code>; the first events are loop markers.', f:function(s){ s.ev.push(['start_event_loop', '']); }},
    {c:'<code>data</code> events carry text chunks; the server forwards each one.', f:function(s){ s.ev.push(['data', '"Let me "']); s.ev.push(['data', '"check that order."']); s.text = 'Let me check that order.'; }},
    {p:'Now a current_tool_use event arrives for get_order. What should the browser show while the tool runs?', c:'A status line such as "Looking up order 123..." so the user sees progress, not a frozen screen.', f:function(s){ s.ev.push(['current_tool_use', '{"name": "get_order"}']); s.tool = 'Looking up order 123...'; }},
    {c:'The tool returns; more <code>data</code> chunks stream the answer.', f:function(s){ s.tool = null; s.ev.push(['data', '" Order 123 was delivered 12 days ago,"']); s.ev.push(['data', '" so it is within the 30-day window."']); s.text += ' Order 123 was delivered 12 days ago, so it is within the 30-day window.'; }},
    {c:'The final <code>result</code> event carries the <code>AgentResult</code> (stop reason, metrics, and <code>structured_output</code> if requested). The server closes the stream.', f:function(s){ s.ev.push(['result', 'AgentResult(stop_reason="end_turn")']); s.done = true; }}
  ],
  render:function(s, el){
    var html = '<div class="two"><div><div class="small" style="font-weight:700;margin-bottom:4px">Events from stream_async</div>' + (s.ev.length ? s.ev.map(function(e, i){ return row2(pill(e[0], e[0] === 'data' ? '#2d6be0' : (e[0] === 'result' ? '#159a5a' : (e[0] === 'current_tool_use' ? '#e2680a' : '#5a6b86'))), '<code>' + esc(e[1]) + '</code>', i === s.ev.length - 1); }).join('') : '<p class="small">No events yet.</p>') + '</div>';
    html += '<div><div class="small" style="font-weight:700;margin-bottom:4px">What the user sees</div><div style="border:1px solid var(--line2);border-radius:10px;padding:10px;min-height:120px;background:var(--card)"><div class="small" style="margin-bottom:6px"><b>You:</b> Can I get a refund for order 123?</div><div><b>Agent:</b> ' + esc(s.text) + (s.done ? '' : '<span style="opacity:.6">&#9646;</span>') + '</div>' + (s.tool ? '<div class="fade small" style="margin-top:8px;color:#e2680a;font-weight:700">' + esc(s.tool) + '</div>' : '') + '</div></div></div>';
    el.innerHTML = html;
  }
});

/* ---------- d2s8: which harness? ---------- */
Chooser('w-harness', 'Which harness fits?', {
  start:{q:'Is the job coding or repository work (edit code, run tests, open pull requests)?', o:[['Yes', 'coding'], ['No, a product or business agent', 'prod']]},
  prod:{q:'Who should own the agent loop?', o:[['AWS runs it; we configure it', 'cfg'], ['We own the code', 'code']]},
  code:{q:'Do you want batteries included (shell, file and web tools, offload, caching, memory, a subagent) or a minimal agent you build up?', o:[['Batteries included', 'sh'], ['Minimal', 'sdk']]},
  coding:{q:'Who hosts it?', o:[['Our machines, CI or containers', 'cc'], ['Anthropic hosts the harness', 'cma']]},
  cfg:{r:'<b>AgentCore Harness</b>: declare model, prompt, tools, skills, memory and limits; AWS runs the Strands-powered loop in a per-session microVM. GA, no harness charge, defaults 75 iterations and 3,600 s. Export to Strands code when you need custom orchestration.'},
  sh:{r:'<b>Strands harness</b> (<code>create_harness()</code>): a ready Agent with sensible defaults you can extend. It is 0.x, so pin the version: minor releases may break. Host it on AgentCore Runtime (Day 5).'},
  sdk:{r:'<b>Strands SDK</b> <code>Agent</code> (or another framework, see <a href="#d2s10">Strands and the other frameworks</a>) on AgentCore Runtime, ECS or Lambda. Most control, most code.'},
  cc:{r:'<b>Claude Code</b> for people and CI (<code>claude -p</code>), and the <b>Claude Agent SDK</b> for your own product. Both run on Bedrock with <code>CLAUDE_CODE_USE_BEDROCK=1</code>; AWS shows them inside AgentCore Runtime sessions.'},
  cma:{r:'<b>Claude Managed Agents</b> <span class="chip prev">Beta</span>: Anthropic-hosted harness, also through Amazon Bedrock, with tools that can run on your AgentCore Runtime. Not eligible for zero data retention.'}
});

/* ---------- d2s9: barge-in on a bidirectional stream ---------- */
Anim('a-barge', {
  title:'A voice call on one bidirectional stream: barge-in and a tool mid-call',
  intro:'BidiAgent with <code>BedrockNovaSonicModel</code> and a <code>get_order</code> tool. Two audio tracks share one open stream. Press <b>Step</b>.',
  init:function(){ return {u:[], a:[], ev:[], conn:'open'}; },
  steps:[
    {c:'Caller: "Where is my order?" Audio streams to the model as the caller speaks.', f:function(s){ s.u.push([0, 2.2, 'Where is my order?']); s.ev.push('audio in'); }},
    {c:'The agent starts answering: "Sure, can you give me the order number? It is on your..."', f:function(s){ s.a.push([2.5, 4.5, 'Sure, can you give me the order number? It is on...']); s.ev.push('audio out'); }},
    {p:'The caller cuts in: "It is 123." What should the agent do with the rest of its sentence?', c:'<b>Stop talking and listen</b>: barge-in. The agent\'s audio is cut short and the model takes the new input.', f:function(s){ s.a[0][1] = 1.6; s.a[0][2] = 'Sure, can you give me the ord-'; s.u.push([3.9, 1.1, 'It is 123.']); s.ev.push('barge-in'); }},
    {c:'Mid-conversation, the model calls <code>get_order</code>; the stream stays open while the tool runs.', f:function(s){ s.tool = [5.1, 0.7]; s.ev.push('tool get_order'); }},
    {c:'"Order 123 was delivered on Tuesday." Short turns keep latency low.', f:function(s){ s.a.push([5.9, 2.4, 'Order 123 was delivered on Tuesday.']); s.ev.push('audio out'); }},
    {c:'At the <b>8-minute</b> Nova Sonic connection limit, BidiAgent reconnects and replays history; the caller should notice little. Human-approval interrupts for BidiAgent are still "in development".', f:function(s){ s.conn = 'restarted at 8:00 (history replayed)'; }}
  ],
  render:function(s, el){
    var sc = 11;
    var seg = function(x, col){ return '<div class="fade" style="position:absolute;left:' + (x[0] * sc) + '%;width:' + (x[1] * sc) + '%;top:2px;bottom:2px;background:' + col + ';border-radius:4px;color:#fff;font-size:.7rem;font-weight:700;padding:3px 5px;white-space:nowrap;overflow:hidden">' + esc(x[2] || 'get_order') + '</div>'; };
    var track = function(lbl, arr, col){ return '<div style="display:grid;grid-template-columns:70px minmax(0,1fr);gap:6px;align-items:center;margin:4px 0"><span class="small"><b>' + lbl + '</b></span><div style="position:relative;height:26px;background:var(--card);border-radius:5px">' + arr.map(function(x){ return seg(x, col); }).join('') + '</div></div>'; };
    var html = track('Caller', s.u, '#2d6be0') + track('Agent', s.a, '#e2680a') + track('Tools', s.tool ? [[s.tool[0], s.tool[1], 'get_order']] : [], '#159a5a');
    html += '<div class="meter" style="margin-top:8px"><div>Stream <b>' + s.conn + '</b></div><div>Events <b>' + (s.ev.join(', ') || '-') + '</b></div></div>';
    el.innerHTML = html;
  }
});

/* ---------- d2s10: framework matrix ---------- */
Matrix('w-fw', {
  cols:[{k:'m', t:'Framework'}, {k:'lang', t:'Language'}, {k:'style', t:'Control style'}, {k:'multi', t:'Multi-agent'}, {k:'persist', t:'Persistence'}, {k:'proto', t:'MCP / A2A'}, {k:'ac', t:'On AgentCore'}],
  filters:[{k:'all', t:'All'}, {k:'py', t:'Python'}, {k:'ts', t:'TypeScript'}, {k:'graph', t:'Graph style'}, {k:'doc', t:'AgentCore docs example'}],
  rows:[
    {tags:['py','ts','graph','doc'], cells:{m:{b:'Strands Agents', t:'1.70 / TS 1.29'}, lang:{t:'Python, TS, Rust (preview)'}, style:{t:'Model-driven loop; Graph and Workflow when needed'}, multi:{t:'Agents as tools, Swarm, Graph, A2A'}, persist:{t:'SnapshotSessionManager, agent.state'}, proto:{v:'g', t:'MCP yes / A2A yes'}, ac:{v:'g', t:'Devguide example; Harness runs on it', tip:'Use any agent framework page'}}},
    {tags:['py','ts','graph','doc'], cells:{m:{b:'LangGraph / LangChain', t:'1.3.5 / 1.7.1'}, lang:{t:'Python, JS/TS'}, style:{t:'Explicit StateGraph; create_agent = loop on LangGraph'}, multi:{t:'Subagents, handoffs, router, subgraphs'}, persist:{t:'Checkpointers (Postgres, SQLite) + stores'}, proto:{v:'a', t:'MCP yes (MCPAdapter beta) / A2A via LangSmith Agent Server'}, ac:{v:'g', t:'Devguide example + samples'}}},
    {tags:['py','graph'], cells:{m:{b:'CrewAI', t:'1.15'}, lang:{t:'Python'}, style:{t:'Crew of roles; event-driven Flows'}, multi:{t:'Sequential or hierarchical process (manager)'}, persist:{t:'Flow @persist (SQLite), unified Memory'}, proto:{v:'g', t:'MCP yes / A2A yes'}, ac:{v:'a', t:'Samples folder'}}},
    {tags:['py','doc'], cells:{m:{b:'OpenAI Agents SDK', t:'0.28'}, lang:{t:'Python (JS exists)'}, style:{t:'Model loop run by Runner; handoffs'}, multi:{t:'Handoffs, agents as tools'}, persist:{t:'Sessions (SQLite, Redis, SQLAlchemy)'}, proto:{v:'a', t:'MCP yes / A2A not found'}, ac:{v:'g', t:'Devguide example'}}},
    {tags:['py','ts','graph','doc'], cells:{m:{b:'Google ADK 2.0', t:'2.17'}, lang:{t:'Python, TS, Go, Java, Kotlin'}, style:{t:'LlmAgent loop + graph Workflow'}, multi:{t:'sub_agents transfer, AgentTool; Sequential/Parallel/Loop deprecated'}, persist:{t:'SessionService, MemoryService'}, proto:{v:'g', t:'MCP yes / A2A yes'}, ac:{v:'g', t:'Devguide example (Python); Java sample'}}},
    {tags:['py','graph'], cells:{m:{b:'Microsoft Agent Framework', t:'1.29'}, lang:{t:'Python, .NET (Go separate)'}, style:{t:'Agents + graph workflows'}, multi:{t:'Sequential, concurrent, handoff, group chat, magentic'}, persist:{t:'Sessions; workflow checkpoints, time travel'}, proto:{v:'g', t:'MCP yes / A2A yes'}, ac:{v:'n', t:'No sample found'}}},
    {tags:['py','graph'], cells:{m:{b:'LlamaIndex', t:'core 0.14'}, lang:{t:'Python'}, style:{t:'Event-driven Workflows; FunctionAgent, ReActAgent'}, multi:{t:'AgentWorkflow handoffs, orchestrator'}, persist:{t:'Workflow Context persist/restore'}, proto:{v:'a', t:'MCP yes / A2A not checked'}, ac:{v:'a', t:'Samples folder'}}},
    {tags:['py'], cells:{m:{b:'Pydantic AI', t:'2.83'}, lang:{t:'Python'}, style:{t:'Typed model loop (deps_type, output_type)'}, multi:{t:'Delegation via tools, programmatic hand-off, Graph'}, persist:{t:'Not durable by default; Temporal'}, proto:{v:'g', t:'MCP yes / A2A via FastA2A'}, ac:{v:'a', t:'Samples folder'}}},
    {tags:['ts','graph'], cells:{m:{b:'Mastra', t:'core 1.91'}, lang:{t:'TypeScript'}, style:{t:'Model loop + workflows (.then, .branch, .parallel)'}, multi:{t:'Supervisor with agents and workflows as tools'}, persist:{t:'Memory + storage; suspend/resume'}, proto:{v:'g', t:'MCP yes / A2A yes'}, ac:{v:'a', t:'Samples folder (TypeScript)'}}},
    {tags:['ts'], cells:{m:{b:'Vercel AI SDK', t:'ai 7.1'}, lang:{t:'TypeScript'}, style:{t:'ToolLoopAgent; stopWhen isStepCount(n), default 20'}, multi:{t:'No named primitive'}, persist:{t:'runtimeContext; durability via eve'}, proto:{v:'a', t:'MCP yes / A2A not found'}, ac:{v:'n', t:'No sample found'}}},
    {tags:['py'], cells:{m:{b:'smolagents', t:'1.26'}, lang:{t:'Python'}, style:{t:'CodeAgent writes Python actions; ToolCallingAgent'}, multi:{t:'managed_agents'}, persist:{t:'In-run memory'}, proto:{v:'a', t:'MCP yes / A2A not found'}, ac:{v:'n', t:'No sample found'}}},
    {tags:['py'], cells:{m:{b:'Agno', t:'3.3'}, lang:{t:'Python'}, style:{t:'Agents, Teams, workflows; AgentOS platform'}, multi:{t:'Team modes coordinate, route, broadcast, tasks'}, persist:{t:'db for sessions, memories, traces'}, proto:{v:'g', t:'MCP yes / A2A via AgentOS'}, ac:{v:'n', t:'No sample found'}}},
    {tags:['py','ts'], cells:{m:{b:'Agent Squad', t:'2FastLabs'}, lang:{t:'Python, TS, Swift'}, style:{t:'Classifier routes each turn to one agent'}, multi:{t:'AgentSquad, SupervisorAgent, GroundedAgent'}, persist:{t:'Pluggable conversation storage'}, proto:{v:'a', t:'MCP in Swift / A2A not found'}, ac:{v:'n', t:'No sample found'}}},
    {tags:['py','ts'], cells:{m:{b:'Claude Agent SDK', t:'0.2'}, lang:{t:'Python, TS'}, style:{t:'Claude Code\'s loop as a library'}, multi:{t:'Subagents (AgentDefinition), nesting up to 3 layers'}, persist:{t:'Sessions: resume, continue, fork'}, proto:{v:'a', t:'MCP yes (in-process servers) / A2A no'}, ac:{v:'a', t:'Samples + observability page; AWS blog sample'}}}
  ],
  foot:'Versions and facts from each project\'s own docs on 2026-12-22. "No sample found" covers only the AgentCore samples agentic-frameworks folder; Runtime can still host these in a container. Hover a cell for its source where noted.'
});

/* ---------- d2s10: which framework? ---------- */
Chooser('w-fwchoose', 'Which agent framework for this team?', {
  start:{q:'What language does the team write?', o:[['Python', 'py'], ['TypeScript', 'ts'], ['.NET / C#', 'net']]},
  py:{q:'How do you want to express control?', o:[['Model-driven, AWS-first', 'strands'], ['Explicit graph with checkpoints and human-in-the-loop', 'lg'], ['A team of roles for a business process', 'crew'], ['Type-checked inputs and outputs', 'pyd'], ['Route a chat front door to specialists', 'squad'], ['Gemini or Google Cloud, A2A-heavy', 'adk']]},
  ts:{q:'What are you building?', o:[['A full-stack app with workflows, memory and a dev UI', 'mastra'], ['A streaming chat UI in React or Next.js', 'vercel'], ['AWS-first agents matching a Python team', 'strandsts']]},
  strands:{r:'<b>Strands Agents</b>: least orchestration code, hooks and interrupts, Swarm and Graph, A2A, a devguide example on AgentCore, and AgentCore Harness exports to it.'},
  lg:{r:'<b>LangGraph</b>: explicit StateGraph, checkpointers for durable threads and time travel. Devguide example on AgentCore. A2A only through LangSmith Agent Server.'},
  crew:{r:'<b>CrewAI</b>: role, goal and backstory per agent, sequential or hierarchical processes, Flows for deterministic steps, MCP and A2A. AgentCore sample available.'},
  pyd:{r:'<b>Pydantic AI</b>: typed dependencies and outputs; add durability (Temporal or step persistence) yourself; A2A through FastA2A. AgentCore sample available.'},
  squad:{r:'<b>Agent Squad</b> (2FastLabs): a classifier picks one specialist per turn; SupervisorAgent for teams. Named in the AIP-C01 guide. Specialists can be Strands or Bedrock agents.'},
  adk:{r:'<b>Google ADK 2.0</b>: LlmAgent plus graph Workflow, A2A built in, five languages. Devguide example on AgentCore; Gemini through Google, other models through LiteLLM.'},
  mastra:{r:'<b>Mastra</b>: agents, workflows, memory, evals and Mastra Studio in one TypeScript package. AgentCore sample (TypeScript) available.'},
  vercel:{r:'<b>Vercel AI SDK</b>: ToolLoopAgent and streaming UI helpers; MCP client; no named multi-agent primitive. Host the agent on AgentCore Runtime or your own service.'},
  strandsts:{r:'<b>Strands TypeScript</b> (1.29, Node 22+): the same concepts as Python, so both teams share designs, tools and evaluations.'},
  net:{r:'<b>Microsoft Agent Framework</b>: successor to Semantic Kernel and AutoGen; .NET and Python; graph workflows; MCP and A2A. Run it in a container on AgentCore Runtime or your own compute.'}
});

/* ---------- d2s11: how Claude Code decides a permission ---------- */
(function(){
  var RULES = [
    ['managed', 'deny', 'Read(./.env)'],
    ['project', 'deny', 'Bash(rm -rf *)'],
    ['project', 'ask', 'Bash(git push *)'],
    ['project', 'allow', 'Bash(npm run test *)'],
    ['user', 'allow', 'Bash(git *)'],
    ['local', 'allow', 'Read(./.env)']
  ];
  var COL = {deny:'#e5484d', ask:'#e2680a', allow:'#159a5a'};
  Anim('a-perm', {
    title:'How Claude Code decides: merged rules, deny then ask then allow, then hooks',
    intro:'Rules from four settings files are <b>merged</b> into one list. Each tool call is checked against deny rules first, then ask, then allow; a <code>PreToolUse</code> hook also sees allowed calls. Press <b>Step</b>.',
    init:function(){ return {call:null, hit:-1, dec:'', why:'', hook:false}; },
    steps:[
      {p:'Claude wants Bash(npm run test -- --watch=false). Which rule decides?', c:'No deny or ask rule matches, so the project <b>allow</b> rule <code>Bash(npm run test *)</code> applies: it runs without a prompt.', f:function(s){ s.call = 'Bash(npm run test -- --watch=false)'; s.hit = 3; s.dec = 'allow'; s.why = 'allow rule matched; no deny or ask matched'; }},
      {p:'Claude wants Read(./.env). A local allow rule says yes; managed settings say deny. Result?', c:'<b>Denied.</b> Deny rules are checked first, and an allow rule cannot carve an exception out of a deny, whatever file it is in.', f:function(s){ s.call = 'Read(./.env)'; s.hit = 0; s.dec = 'deny'; s.why = 'deny checked first; the local allow never gets a say'; }},
      {p:'Claude wants Bash(git push origin main). The user file allows Bash(git *). Result?', c:'<b>Ask.</b> The project ask rule matches before any allow rule, so the developer is prompted.', f:function(s){ s.call = 'Bash(git push origin main)'; s.hit = 2; s.dec = 'ask'; s.why = 'ask checked before allow'; }},
      {c:'Claude wants <code>Edit(src/generated/api.ts)</code>. In <code>acceptEdits</code> mode edits are allowed, but the project\'s <code>PreToolUse</code> hook (matcher <code>Edit|Write</code>) runs a script that <b>exits 2</b>: blocked, and its stderr goes back to Claude.', f:function(s){ s.call = 'Edit(src/generated/api.ts)'; s.hit = -1; s.dec = 'blocked by hook'; s.why = 'PreToolUse hook exit code 2; stderr: "generated/ is built from openapi.yaml - edit the spec"'; s.hook = true; }},
      {c:'In CI the same project runs with <code>claude -p --bare --permission-mode dontAsk</code>: no repo hooks or MCP servers load, and anything that would prompt is denied.', f:function(s){ s.call = 'CI run'; s.hit = -1; s.dec = 'dontAsk'; s.why = 'ask becomes deny; --bare skips repo hooks, skills, MCP servers and CLAUDE.md'; s.hook = false; }}
    ],
    render:function(s, el){
      var html = '<div class="two"><div><div class="small" style="font-weight:700;margin-bottom:4px">Merged permission rules (evaluated deny, ask, allow)</div>' +
        ['deny','ask','allow'].map(function(k){ return RULES.map(function(r, i){ return r[1] !== k ? '' : row2(pill(r[1], COL[r[1]]), '<code>' + esc(r[2]) + '</code> <span class="small">from ' + r[0] + '</span>', i === s.hit); }).join(''); }).join('') +
        '<div class="small" style="margin-top:6px">Hook: <code>PreToolUse</code> matcher <code>Edit|Write</code> &rarr; <code>./scripts/block-generated.sh</code></div></div>';
      html += '<div><div class="small" style="font-weight:700;margin-bottom:4px">Tool call</div>' + (s.call ? '<div class="fade" style="font-family:var(--mono);font-size:.84rem;padding:8px;border:1px solid var(--line2);border-radius:8px;overflow-wrap:anywhere">' + esc(s.call) + '</div><div class="meter" style="margin-top:8px"><div>Decision <b style="color:' + (COL[s.dec] || (s.hook ? '#e5484d' : 'inherit')) + '">' + esc(s.dec) + '</b></div></div><p class="small">' + esc(s.why) + '</p>' : '<p class="small">No call yet.</p>') + '</div></div>';
      el.innerHTML = html;
    }
  });
})();

/* ---------- d2s11: headless Claude Code in CI ---------- */
Arch('dg-ci', {
  title:'Claude Code without a person: in CI or in an AgentCore session', w:960, h:420,
  slots:{where:{t:'Runs in', def:'ghab', opts:[{k:'ghab', t:'GitHub Actions + Bedrock (OIDC)', tip:'No long-lived key'}, {k:'ghaa', t:'GitHub Actions + Anthropic API key', tip:'Key stored as a GitHub secret'}, {k:'acr', t:'AgentCore Runtime session (AWS sample)', tip:'sample-remote-coding-agent'}]}},
  build:function(sel){
    var w = sel.where, nodes, edges, groups, notes, steps;
    if (w === 'acr') {
      nodes = [{id:'dev', x:30, y:170, ic:'user', t:'Developer', s:'submits a task'},
        {id:'rt', x:330, y:170, ic:'agentcore', t:'AgentCore Runtime', s:'one session per task:\nClaude Code + Agent SDK', slot:'where'},
        {id:'ecr', x:330, y:320, ic:'ecr', t:'Amazon ECR', s:'agent image'},
        {id:'id', x:560, y:60, ic:'agentcore', t:'AgentCore Identity', s:'GitHub token'},
        {id:'br', x:580, y:170, ic:'bedrock', t:'Amazon Bedrock', s:'private endpoint'},
        {id:'mem', x:580, y:320, ic:'agentcore', t:'AgentCore Memory', s:'lessons learned'},
        {id:'gh', x:850, y:170, ab:'GH', col:'#24292f', t:'GitHub', s:'draft pull request'}];
      edges = [{a:'dev', b:'rt', n:1, t:'InvokeAgentRuntime'}, {a:'rt', b:'id', n:2, t:'get token', k:'token'}, {a:'rt', b:'br', n:3, t:'model calls'}, {a:'rt', b:'mem', n:4, t:'read / write'}, {a:'rt', b:'gh', n:5, t:'push branch,\nopen draft PR', pts:[[480, 140], [760, 140]], lp:[760, 120]}, {a:'ecr', b:'rt', t:'image', k:'log'}];
      groups = [{x:220, y:20, w:510, h:385, t:'AWS Cloud - customer account', k:'account'}, {x:790, y:110, w:160, h:150, t:'Outside AWS', k:'ext'}];
      notes = ['AWS blog sample <code>sample-remote-coding-agent</code>: each task runs in its own Runtime session (microVM) built from an ECR image with the Claude Code CLI and the Agent SDK.', 'GitHub tokens come from AgentCore Identity, not the image; Bedrock is reached through private endpoints; the agent opens <b>draft</b> pull requests and never merges.', 'For observability, add OpenInference instrumentation for the Agent SDK; it emits agent and tool spans (Day 7).'];
      steps = ['A developer submits a task to the runtime.', 'The session gets a GitHub token from AgentCore Identity.', 'Claude Code calls Claude models on Bedrock.', 'It reads and writes lessons in AgentCore Memory.', 'It pushes a branch and opens a draft pull request for a human to review.'];
    } else {
      var bed = w === 'ghab';
      nodes = [{id:'gh', x:30, y:170, ab:'PR', col:'#24292f', t:'Pull request', s:'opened or @claude'},
        {id:'run', x:260, y:170, ab:'RUN', col:'#2d6be0', t:'Actions runner', s:'claude-code-action@v1\nor claude -p', slot:'where'},
        bed ? {id:'iam', x:560, y:60, ic:'iam', t:'IAM role', s:'trusts GitHub OIDC'} : {id:'sec', x:260, y:330, ab:'KEY', col:'#7d8998', t:'GitHub secret', s:'ANTHROPIC_API_KEY'},
        bed ? {id:'m', x:580, y:220, ic:'bedrock', t:'Amazon Bedrock', s:'Claude models'} : {id:'m', x:620, y:170, ab:'API', col:'#d97757', t:'Anthropic API', s:'api.anthropic.com'}];
      if (bed) nodes.push({id:'ct', x:820, y:220, ic:'cloudtrail', t:'CloudTrail', s:'every call logged'});
      edges = [{a:'gh', b:'run', n:1, t:'workflow trigger'}];
      if (bed) { edges.push({a:'run', b:'iam', n:2, t:'OIDC token ->\nshort-lived creds', k:'token'}); edges.push({a:'run', b:'m', n:3, t:'InvokeModel'}); edges.push({a:'m', b:'ct', n:4, t:'API activity', k:'log'}); }
      else { edges.push({a:'sec', b:'run', n:2, t:'injected as env', k:'token'}); edges.push({a:'run', b:'m', n:3, t:'x-api-key\nover the internet'}); }
      edges.push({a:'run', b:'gh', t:'review comment', k:'log', pts:[[286, 120], [56, 120]], lp:[170, 108]});
      groups = [{x:10, y:90, w:200 + 220, h:bed ? 200 : 320, t:'GitHub', k:'ext'}];
      if (bed) groups.push({x:470, y:20, w:475, h:385, t:'AWS Cloud - customer account', k:'account'});
      else groups.push({x:540, y:110, w:220, h:150, t:'Outside AWS', k:'ext'});
      notes = bed ? ['No stored key: the workflow (with <code>id-token: write</code>) exchanges GitHub\'s OIDC token for short-lived credentials of an IAM role scoped to the Bedrock actions Claude Code needs: <code>InvokeModel</code>, <code>InvokeModelWithResponseStream</code>, <code>ListInferenceProfiles</code>, <code>GetInferenceProfile</code>.', 'Every model call lands in CloudTrail in your account. Pin models with <code>ANTHROPIC_MODEL</code>.', 'On untrusted pull requests: <code>--bare</code>, a narrow <code>--allowedTools</code>, <code>--permission-mode dontAsk</code>, <code>--max-turns</code>, <code>--max-budget-usd</code>.'] :
        ['The action reads <code>ANTHROPIC_API_KEY</code> (or an OAuth token) from GitHub secrets. Rotate it; limit which workflows can read it.', 'Traffic and billing go to Anthropic. The same hardening flags apply: <code>--bare</code>, scoped tools, turn and budget caps.'];
      steps = bed ? ['A pull request (or an @claude mention) triggers the workflow.', 'The runner trades its OIDC token for short-lived IAM credentials.', 'Claude Code calls Claude on Bedrock.', 'CloudTrail records each call.'] : ['A pull request triggers the workflow.', 'The API key is injected from GitHub secrets.', 'Claude Code calls the Anthropic API.'];
    }
    return {groups:groups, nodes:nodes, edges:edges, notes:notes, steps:steps};
  }
});
