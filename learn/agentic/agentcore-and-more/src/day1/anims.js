/* ===================== DAY 1 ANIMATIONS, DIAGRAMS, WIDGETS ===================== */
function clone(o){ return JSON.parse(JSON.stringify(o)); }
function lanes(names, on){ return '<div class="lanes" style="grid-template-columns:repeat(' + names.length + ',minmax(0,1fr))">' + names.map(function(n){ return '<div class="lane' + (on === n[0] ? ' on' : '') + '">' + n[1] + '<small>' + n[2] + '</small></div>'; }).join('') + '</div>'; }

/* ---------- d1s1: the agent loop ---------- */
Anim('a-loop', {
  title:'The agent loop: one refund question, three model calls',
  intro:'A user asks a support agent "Can I get a refund for order 123?". The agent has two tools: <code>get_order</code> and <code>refund_policy</code>, and a hard limit of 6 turns. Press <b>Step</b>.',
  init:function(){ return {on:'user', turn:0, ctx:[['system','System prompt + 2 tool definitions',900]], tokens:[], stop:null}; },
  steps:[
    {c:'The user message joins the context. The <b>loop</b> (your code) will send the whole context to the model.', f:function(s){ s.on = 'user'; s.ctx.push(['user','Can I get a refund for order 123?',20]); }},
    {c:'Turn 1: the loop calls the model with system prompt, tool definitions and the user message.', f:function(s){ s.on = 'model'; s.turn = 1; s.tokens.push(920); }},
    {p:'The model cannot know the order. What does it return?', c:'A <b>tool request</b>, not an answer: <code>get_order {"order_id": "123"}</code>. Stop reason: <code>tool_use</code>.', f:function(s){ s.on = 'model'; s.ctx.push(['assistant','tool_use get_order {"order_id": "123"}',40]); }},
    {c:'The loop validates the request (is this user allowed to see order 123?) and <b>runs</b> <code>get_order</code>. The result is appended as a tool result.', f:function(s){ s.on = 'tools'; s.ctx.push(['tool','tool_result {"status": "delivered", "amount": 49.0, "days_ago": 12}',60]); }},
    {c:'Turn 2: the whole context goes back to the model, now longer. It asks for <code>refund_policy {"days_ago": 12}</code>.', f:function(s){ s.on = 'model'; s.turn = 2; s.tokens.push(1020); s.ctx.push(['assistant','tool_use refund_policy {"days_ago": 12}',40]); }},
    {c:'The loop runs <code>refund_policy</code>: <code>{"refundable": true}</code>.', f:function(s){ s.on = 'tools'; s.ctx.push(['tool','tool_result {"refundable": true}',20]); }},
    {p:'Turn 3: what stop reason do you expect now?', c:'<code>end_turn</code>: the model has what it needs and answers in text. The loop returns it to the user.', f:function(s){ s.on = 'model'; s.turn = 3; s.tokens.push(1080); s.ctx.push(['assistant','"Yes. Order 123 was delivered 12 days ago and is within the 30-day window..."',60]); s.stop = 'end_turn'; }},
    {c:'Done in 3 of 6 allowed turns. Notice the input tokens per call grew every turn (920, 1,020, 1,080): each call resends everything. With a 20-page document as a tool result the growth would be far steeper.', f:function(s){ s.on = 'user'; s.done = true; }}
  ],
  render:function(s, el){
    var html = lanes([['user','User','asks, reads answer'],['loop','Agent loop (your code)','calls model, runs tools, counts turns'],['model','Model','decides next step'],['tools','Tools','your functions']], s.on === 'tools' || s.on === 'model' ? s.on : s.on);
    html += '<div class="two"><div><div class="small" style="font-weight:700;margin-bottom:4px">Context sent on the next call</div>' + s.ctx.map(function(c){ var col = {system:'#e7157b', user:'#2d6be0', assistant:'#8a3ffc', tool:'#159a5a'}[c[0]]; return '<div class="fade" style="border-left:4px solid ' + col + ';background:var(--card);border-radius:6px;padding:4px 8px;margin:3px 0;font-size:.82rem"><b>' + c[0] + '</b> ' + esc(c[1]) + ' <span class="small">(~' + c[2] + ' tok)</span></div>'; }).join('') + '</div>';
    html += '<div><div class="meter" style="margin-top:0"><div>Turn <b>' + s.turn + '</b> / 6</div><div>Stop reason <b>' + (s.stop || (s.turn ? 'tool_use' : '-')) + '</b></div></div><div class="small" style="margin-top:10px;font-weight:700">Input tokens per model call</div>' + s.tokens.map(function(t, i){ return '<div style="display:flex;justify-content:space-between;font-size:.84rem"><span>call ' + (i + 1) + '</span><span style="font-family:var(--mono)">' + fmt(t) + ' tokens</span></div><div class="sbar"><i style="width:' + (t / 12) + '%;background:#ff9900"></i></div>'; }).join('') + (s.done ? '<div class="callout tip fade"><b class="h">Limits that would also have stopped it</b>max turns (6), a token budget, a timeout, a guardrail, or an approval pause.</div>' : '') + '</div></div>';
    el.innerHTML = html;
  }
});

/* ---------- d1s3: Converse round trip ---------- */
(function(){
  var M = 'us.anthropic.claude-sonnet-5-6';
  var req1 = {modelId:M, messages:[{role:'user', content:[{text:'Can I get a refund for order 123?'}]}], toolConfig:{tools:[{toolSpec:{name:'get_order', description:'Look up an order by its id.', inputSchema:{json:{type:'object', properties:{order_id:{type:'string'}}, required:['order_id']}}}}]}, inferenceConfig:{maxTokens:1024}};
  var res1 = {stopReason:'tool_use', output:{message:{role:'assistant', content:[{text:'Let me look up that order.'}, {toolUse:{toolUseId:'tooluse_7Hq2', name:'get_order', input:{order_id:'123'}}}]}}, usage:{inputTokens:412, outputTokens:58, totalTokens:470}};
  var loc = 'get_order(order_id="123")  ->  {"status": "delivered", "amount": 49.0, "days_ago": 12}';
  var req2 = {modelId:M, messages:['...user message...', '...assistant message with toolUse (unchanged)...', {role:'user', content:[{toolResult:{toolUseId:'tooluse_7Hq2', content:[{json:{status:'delivered', amount:49.0, days_ago:12}}], status:'success'}}]}], toolConfig:'...same as before...', inferenceConfig:{maxTokens:1024}};
  var res2 = {stopReason:'end_turn', output:{message:{role:'assistant', content:[{text:'Order 123 was delivered 12 days ago, so it is within the 30-day refund window...'}]}}, usage:{inputTokens:498, outputTokens:71, totalTokens:569}};
  Anim('a-converse', {
    title:'Converse tool use: two requests, one tool call',
    intro:'Your app calls <code>converse</code> on bedrock-runtime. Watch which blocks appear and who writes them. Highlighted lines are the ones that matter. Press <b>Step</b>.',
    init:function(){ return {cards:[], hl:-1}; },
    steps:[
      {c:'<b>Request 1</b>: messages, the tool spec in <code>toolConfig</code>, and <code>maxTokens</code>.', f:function(s){ s.cards.push(['req','Request 1','app -> bedrock-runtime  converse', req1, ['toolConfig','maxTokens']]); }},
      {p:'What will the response contain if the model wants the order data?', c:'<b>Response 1</b>: <code>stopReason: "tool_use"</code> and a <code>toolUse</code> block with a <code>toolUseId</code>, the tool name and the JSON input.', f:function(s){ s.cards.push(['res','Response 1','bedrock-runtime -> app', res1, ['stopReason','toolUse','toolUseId']]); }},
      {p:'Who calls get_order now?', c:'<b>Your code</b> does, after validating the input. Bedrock never runs client tools.', f:function(s){ s.cards.push(['loc','Your code','inside the app', loc, []]); }},
      {c:'<b>Request 2</b>: the full history, with the assistant message unchanged, then a user message holding a <code>toolResult</code> with the <b>same</b> <code>toolUseId</code>.', f:function(s){ s.cards.push(['req','Request 2','app -> bedrock-runtime  converse', req2, ['toolResult','toolUseId']]); }},
      {c:'<b>Response 2</b>: <code>stopReason: "end_turn"</code> with the answer. Log <code>usage</code> per call: input grew from 412 to 498 tokens because the history grew.', f:function(s){ s.cards.push(['res','Response 2','bedrock-runtime -> app', res2, ['stopReason','usage']]); }}
    ],
    render:function(s, el){ el.innerHTML = s.cards.map(function(c, i){ return msgCard(c[0], c[1], c[2], c[3], c[4], i === s.cards.length - 1 ? 'hl fade' : 'dim'); }).join('') || '<p class="small">No calls yet.</p>'; }
  });
})();

/* ---------- d1s3/d1s10: Messages API round trip ---------- */
(function(){
  var req1 = {model:'claude-sonnet-5-6', max_tokens:1024, tools:[{name:'get_order', description:'Look up an order by its id.', input_schema:{type:'object', properties:{order_id:{type:'string'}}, required:['order_id']}}], messages:[{role:'user', content:'Can I get a refund for order 123?'}]};
  var res1 = {role:'assistant', content:[{type:'text', text:'Let me look up that order.'}, {type:'tool_use', id:'toolu_01A09q', name:'get_order', input:{order_id:'123'}}], stop_reason:'tool_use', stop_details:null, usage:{input_tokens:410, output_tokens:57}};
  var req2 = {model:'claude-sonnet-5-6', max_tokens:1024, tools:'...same...', messages:['...user...', '...assistant with tool_use (unchanged)...', {role:'user', content:[{type:'tool_result', tool_use_id:'toolu_01A09q', content:'{"status": "delivered", "days_ago": 12}'}]}]};
  var res2 = {role:'assistant', content:[{type:'text', text:'Order 123 was delivered 12 days ago...'}], stop_reason:'end_turn', usage:{input_tokens:496, output_tokens:70}};
  Anim('a-msgs', {
    title:'The same loop in Anthropic\'s Messages API',
    intro:'Same question, same tool, Anthropic names. On the Anthropic API the model ID is <code>claude-sonnet-5-6</code> with header <code>anthropic-version: 2026-10-21</code>; on Bedrock you use the Bedrock model ID. Press <b>Step</b>.',
    init:function(){ return {cards:[]}; },
    steps:[
      {c:'<b>Request 1</b>: <code>tools</code> with <code>input_schema</code>; <code>max_tokens</code> is required.', f:function(s){ s.cards.push(['req','POST /v1/messages','app -> Claude', req1, ['input_schema','max_tokens']]); }},
      {p:'Name the stop_reason and the block type that carry the tool request.', c:'<code>stop_reason: "tool_use"</code> and a <code>tool_use</code> block whose <code>id</code> starts with <code>toolu_</code>.', f:function(s){ s.cards.push(['res','Response 1','Claude -> app', res1, ['stop_reason','tool_use','id']]); }},
      {c:'<b>Request 2</b>: a <code>tool_result</code> block with <code>tool_use_id</code> equal to that id, inside a <b>user</b> message.', f:function(s){ s.cards.push(['req','POST /v1/messages','app -> Claude', req2, ['tool_result','tool_use_id']]); }},
      {c:'<b>Response 2</b>: <code>stop_reason: "end_turn"</code>. Converse would say <code>stopReason</code> and <code>toolUseId</code>; the loop is identical.', f:function(s){ s.cards.push(['res','Response 2','Claude -> app', res2, ['stop_reason']]); }}
    ],
    render:function(s, el){ el.innerHTML = s.cards.map(function(c, i){ return msgCard(c[0], c[1], c[2], c[3], c[4], i === s.cards.length - 1 ? 'hl fade' : 'dim'); }).join('') || '<p class="small">No calls yet.</p>'; }
  });
})();

/* ---------- d1s5: cross-Region inference ---------- */
Anim('a-cris', {
  title:'Cross-Region inference: where a us. call is served',
  intro:'An app in <b>us-east-1</b> calls <code>us.anthropic.claude-opus-5-6</code>. Destinations come from the Opus 5.6 model card. Press <b>Step</b>.',
  init:function(){ return {prof:'us', dest:['us-east-1','us-east-2','us-west-2'], pick:null, trail:false, price:false}; },
  steps:[
    {c:'The request goes to bedrock-runtime in the <b>source Region</b> us-east-1, with the geographic profile ID.', f:function(s){ s.sent = true; }},
    {c:'The profile lists the destination Regions for that source: us-east-1, us-east-2, us-west-2.', f:function(s){ s.showDest = true; }},
    {p:'Which Region serves the call?', c:'Any of the three. Bedrock routes on capacity; here <b>us-east-2</b> serves it. Traffic stays on the AWS network.', f:function(s){ s.pick = 'us-east-2'; }},
    {c:'CloudTrail in us-east-1 records the call with <code>additionalEventData.inferenceRegion: "us-east-2"</code>.', f:function(s){ s.trail = true; }},
    {p:'Which Region\'s price applies: us-east-1 or us-east-2?', c:'The <b>source</b> Region\'s price. There is no routing fee.', f:function(s){ s.price = true; }},
    {c:'Switch to <code>global.anthropic.claude-opus-5-6</code>: any commercial Region can serve it, and the price is about <b>10% lower</b>. Choose it only if data residency allows.', f:function(s){ s.prof = 'global'; s.dest = ['any commercial Region']; s.pick = 'eu-west-1 (example)'; }}
  ],
  render:function(s, el){
    var box = function(t, sub, on, col){ return '<div class="lane' + (on ? ' on' : '') + '" style="' + (col ? 'border-color:' + col : '') + '">' + t + '<small>' + sub + '</small></div>'; };
    var html = '<div class="lanes" style="grid-template-columns:1fr 1.2fr 1.6fr">' + box('App in us-east-1', 'calls bedrock-runtime', true) + box(s.prof + '.anthropic.claude-opus-5-6', s.prof === 'us' ? 'geographic profile (US)' : 'global profile', !!s.sent) +
      '<div>' + (s.showDest ? s.dest.map(function(d){ return box(d, d === s.pick || (s.prof === 'global' && s.pick) ? 'served here' : 'possible destination', d === s.pick || (s.prof === 'global' && !!s.pick), d === s.pick ? '#ff9900' : ''); }).join('') : '<div class="small">destinations appear here</div>') + '</div></div>';
    if (s.trail) html += msgCard('loc', 'CloudTrail event (excerpt)', 'recorded in us-east-1', {eventName:'Converse', awsRegion:'us-east-1', additionalEventData:{inferenceRegion:s.prof === 'us' ? 'us-east-2' : 'eu-west-1'}}, ['inferenceRegion'], 'fade');
    if (s.price) html += '<div class="callout aws fade"><b class="h">Billing</b>Priced as a us-east-1 call (the source Region). ' + (s.prof === 'global' ? 'Global profile: about 10% cheaper than geographic.' : 'Geographic profile: standard price.') + '</div>';
    el.innerHTML = html;
  }
});

/* ---------- d1s9: prompt cache hits and misses ---------- */
Anim('a-cache', {
  title:'Prompt caching: write, hit, miss, expiry',
  intro:'Each row is one request. Blocks: <b>tools</b> + <b>system</b> + <b>docs</b> (6,144 tokens, cached) then the <b>user turn</b> (not cached). Cost bars use Claude rates: write 1.25x, read 0.1x the input price. Press <b>Step</b>.',
  init:function(){ return {rows:[]}; },
  steps:[
    {c:'<b>Request 1</b>: nothing cached yet. The prefix is written to the cache: <code>cacheWriteInputTokens: 6144</code> (1.25x price).', f:function(s){ s.rows.push({t:'0:00', ts:false, w:6144, r:0, note:'write'}); }},
    {c:'<b>Request 2</b> 40 s later, identical prefix: <code>cacheReadInputTokens: 6144</code> at 0.1x, faster, and it does not count against quota.', f:function(s){ s.rows.push({t:'0:40', ts:false, w:0, r:6144, note:'hit'}); }},
    {p:'Request 3 puts the current time at the top of the system prompt. Hit or miss?', c:'<b>Miss.</b> The prefix is no longer byte-identical, so the whole prefix is written again. Every later request misses too.', f:function(s){ s.rows.push({t:'1:10', ts:true, w:6144, r:0, note:'miss: prefix changed'}); }},
    {c:'Fix: move the timestamp into the user turn, after the cache point. <b>Request 4</b> hits again.', f:function(s){ s.rows.push({t:'1:30', ts:false, w:0, r:6144, note:'hit'}); }},
    {p:'The next request comes 7 minutes later with the default TTL. What happens?', c:'<b>Expired</b>: the 5-minute TTL (reset on each hit) passed, so it is a write again. With <code>"ttl": "1h"</code> it would have hit, at the cost of a 2x write.', f:function(s){ s.rows.push({t:'8:30', ts:false, w:6144, r:0, note:'expired: write'}); }}
  ],
  render:function(s, el){
    var html = s.rows.map(function(r, i){
      var cost = (r.w * 1.25 + r.r * 0.1 + 200) / (6144 + 200);
      return '<div class="fade" style="display:grid;grid-template-columns:52px minmax(0,1fr) 170px;gap:8px;align-items:center;margin:6px 0">' +
        '<span class="small" style="font-family:var(--mono)">' + r.t + '</span><div style="display:flex;gap:3px;font-size:.72rem;color:#fff;font-weight:700">' +
        (r.ts ? '<span style="background:#e5484d;padding:4px 6px;border-radius:4px">time</span>' : '') +
        '<span style="background:#8a3ffc;padding:4px 6px;border-radius:4px">tools</span><span style="background:#e7157b;padding:4px 6px;border-radius:4px;flex:1">system</span><span style="background:#2d6be0;padding:4px 6px;border-radius:4px;flex:2">docs</span><span style="background:#ff9900;color:#111;padding:4px 4px;border-radius:4px">&#9646; cachePoint</span><span style="background:#159a5a;padding:4px 6px;border-radius:4px">user turn</span></div>' +
        '<div><div class="small"><b style="color:' + (r.r ? 'var(--ok)' : 'var(--bad)') + '">' + r.note + '</b> &middot; write ' + fmt(r.w) + ' / read ' + fmt(r.r) + '</div><div class="sbar" style="height:10px"><i style="width:' + Math.min(100, cost * 80) + '%;background:' + (r.r ? '#159a5a' : '#e5484d') + '"></i></div></div></div>';
    }).join('');
    el.innerHTML = html || '<p class="small">No requests yet.</p>';
  }
});

/* ---------- d1s2: token growth widget ---------- */
Calc('w-tokens', {
  title:'Token meter: how an agent loop grows its input',
  inputs:[{k:'n', t:'Steps (model calls)', min:1, max:30, v:10}, {k:'base', t:'Base context: system prompt + tool definitions (tokens)', min:500, max:20000, step:250, v:3000}, {k:'add', t:'Added per step: tool result + turn (tokens)', min:100, max:20000, step:100, v:1500}, {k:'out', t:'Output per step (tokens)', min:50, max:3000, step:50, v:300}],
  out:function(v){
    var inTot = 0, per = [];
    for (var k = 1; k <= v.n; k++) { var x = v.base + (k - 1) * (v.add + v.out); per.push(x); inTot += x; }
    var fresh = v.n * (v.base + v.add), cached = inTot - (v.n - 1) * v.base * 0.9;
    var mx = per[per.length - 1];
    return '<div class="kpis"><div><b>' + fmt(inTot) + '</b><span>input tokens across all steps (context resent)</span></div><div><b>' + fmt(v.n * v.out) + '</b><span>output tokens</span></div><div><b>' + (inTot / fresh).toFixed(1) + 'x</b><span>vs ' + v.n + ' fresh requests of the same size</span></div><div><b>' + Math.round(100 * (1 - cached / inTot)) + '%</b><span>input saved if the base context is cached (reads at 0.1x)</span></div></div>' +
      '<div class="small" style="margin-top:8px;font-weight:700">Input tokens sent on each call</div>' + per.map(function(x, i){ return '<div class="sbar" style="height:9px;margin:2px 0" title="call ' + (i + 1) + ': ' + fmt(x) + ' tokens"><i style="width:' + (100 * x / mx) + '%;background:#ff9900"></i></div>'; }).join('');
  },
  foot:'Formula: input on call k = base + (k-1) x (added + output). Teaching simulator, not a price quote; real agents also trim or summarize old turns (Day 2).'
});

/* ---------- d1s4: which API? ---------- */
Chooser('w-apichoose', 'Which Bedrock API should this code use?', {
  start:{q:'Is the code already written against a provider SDK?', o:[['OpenAI SDK', 'oai'], ['Anthropic SDK', 'ant'], ['No, new code', 'new']]},
  oai:{q:'Do you need server-side tools (built-in tools run by Bedrock) or background responses?', o:[['Yes', 'mantle'], ['No', 'rtoai']]},
  new:{q:'Will you switch between model families (Claude, Nova, Ergo, gpt-oss, Llama...)?', o:[['Yes, or not sure', 'conv'], ['No, Claude only, and I want Anthropic-native features', 'ant']]},
  mantle:{r:'<b>bedrock-mantle</b> with the Responses or Chat Completions API. You get server-side tools and background responses; you give up cross-Region inference, Guardrails and prompt routing. Check that your model is served there (model card).'},
  rtoai:{r:'<b>bedrock-runtime</b>, path <code>/openai/v1</code> (Chat Completions or Responses, synchronous). Keep the OpenAI SDK, change base URL and auth (Bedrock API key). You keep CRIS and Guardrails. Check the model supports that API (Claude 5.6 does not; GPT and gpt-oss do).'},
  conv:{r:'<b>Converse</b> on bedrock-runtime: one request shape for every model, tool use, streaming with ConverseStream, guardrailConfig, cachePoint. The default for new multi-model code and what Strands uses for Bedrock.'},
  ant:{r:'<b>Messages API on bedrock-runtime</b> (the <code>/anthropic</code> path, Anthropic SDK, Bedrock API key) or <b>InvokeModel</b> with an Anthropic body (<code>anthropic_version: "bedrock-2023-05-31"</code>). Same tool_use / stop_reason handling as on the Anthropic API.'}
});

/* ---------- d1s4: endpoint map ---------- */
Arch('dg-endpoints', {
  title:'Where an agent app calls Bedrock', w:960, h:450,
  slots:{
    api:{t:'API', def:'converse', opts:[{k:'converse', t:'Converse (bedrock-runtime)', tip:'One shape for all models; recommended for new code'}, {k:'messages', t:'Anthropic Messages (bedrock-runtime)', tip:'Anthropic SDK, /anthropic path'}, {k:'openai', t:'OpenAI Chat Completions (bedrock-runtime)', tip:'OpenAI SDK, /openai/v1 path'}, {k:'mantle', t:'Responses with server tools (bedrock-mantle)', tip:'Server-side tools, background responses; no CRIS or Guardrails'}]},
    auth:{t:'Caller auth', def:'role', opts:[{k:'role', t:'IAM role (SigV4)', tip:'Task role signs every call; recommended'}, {k:'stk', t:'Short-term API key', tip:'Bearer token, up to 12 h, inherits permissions'}, {k:'ltk', t:'Long-term API key', tip:'Creates an IAM user; exploration only'}]}
  },
  build:function(sel){
    var mantle = sel.api === 'mantle';
    var auth = {role:'SigV4 + task role', stk:'Bearer short-term key', ltk:'Bearer long-term key'}[sel.auth];
    var apiLbl = {converse:'Converse', messages:'POST /anthropic/v1/messages', openai:'POST /openai/v1/chat/completions', mantle:'Responses API'}[sel.api];
    var notes = [];
    notes.push(mantle ? '<b>bedrock-mantle</b>: server-side tools and background responses; no cross-Region inference, Guardrails or Intelligent Prompt Routing. IAM action <code>bedrock-mantle:CreateInference</code>.' : '<b>bedrock-runtime</b>: cross-Region profiles, Guardrails, prompt routing and application inference profiles are available on this path.');
    if (sel.api === 'messages') notes.push('Messages API: Anthropic SDK with base URL <code>https://bedrock-runtime.&lt;region&gt;.amazonaws.com/anthropic</code>; Claude models only.');
    if (sel.api === 'openai') notes.push('Chat Completions on bedrock-runtime: check the model card; Claude Opus 5.6 supports Messages, Converse and Invoke, not Chat Completions or Responses.');
    if (sel.auth === 'ltk') notes.push('<b>Long-term API key</b>: an IAM user with a long-lived credential. AWS says exploration only; prefer the task role.');
    if (sel.auth === 'stk') notes.push('Short-term key: generated from an IAM session, up to 12 hours, usable only in the Region where it was generated.');
    if (sel.auth === 'role') notes.push('No secret to store: the Fargate task role signs each call with SigV4. Scope it to the exact profile and model ARNs.');
    var nodes = [
      {id:'u', x:30, y:170, ic:'users', t:'Users'},
      {id:'app', x:258, y:170, ic:'fargate', t:'Agent app', s:'ECS Fargate task'},
      {id:'rt', x:560, y:100, ic:'bedrock', t:'bedrock-runtime', s:'Converse, Invoke,\nMessages, OpenAI paths', dim:mantle},
      {id:'mt', x:560, y:260, ic:'bedrock', t:'bedrock-mantle', s:'Responses, Chat Compl.,\nserver-side tools', dim:!mantle},
      {id:'fm', x:810, y:170, ic:'nova', t:'Foundation models', s:'Claude, Nova, Ergo,\ngpt-oss, ...'},
      {id:'sm', x:258, y:300, ic:'secrets', t:'Secrets Manager', s:'API key (if used)', dim:sel.auth === 'role'},
      {id:'ct', x:690, y:330, ic:'cloudtrail', t:'CloudTrail', s:'every call logged'}
    ];
    var edges = [
      {a:'u', b:'app', n:1, t:'HTTPS'},
      {a:'app', b:mantle ? 'mt' : 'rt', n:2, t:apiLbl + '\n' + auth},
      {a:mantle ? 'mt' : 'rt', b:'fm', n:3, t:mantle ? 'served by the model' : 'served in a Region\nof the profile'},
      {a:mantle ? 'mt' : 'rt', b:'ct', n:4, t:'API activity', k:'log'}
    ];
    if (sel.auth !== 'role') edges.push({a:'app', b:'sm', t:'read key', k:'token'});
    return {
      groups:[{x:150, y:20, w:800, h:420, t:'AWS Cloud', k:'cloud'}, {x:170, y:50, w:770, h:380, t:'Region us-east-1', k:'region'}, {x:190, y:120, w:220, h:290, t:'VPC', k:'vpc'}, {x:205, y:150, w:190, h:110, t:'Private subnet', k:'subnet'}],
      nodes:nodes, edges:edges, notes:notes,
      steps:['Users reach the agent app (behind a load balancer in a real build; Day 8 adds sign-in).', 'The app calls ' + (mantle ? 'bedrock-mantle' : 'bedrock-runtime') + ' with ' + apiLbl + ', authenticated by ' + auth + '.', mantle ? 'The model runs, and server-side tools can run on the Bedrock side.' : 'With a us. or global. profile, any Region of the profile may serve it.', 'CloudTrail records the call, including the Region that served it.']
    };
  }
});

/* ---------- d1s5: quota calculator ---------- */
Calc('w-quota', {
  title:'Quota calculator: reservation vs settlement',
  inputs:[{k:'inp', t:'Input tokens (not cached)', min:100, max:50000, step:100, v:3000}, {k:'cw', t:'Cache-write tokens', min:0, max:20000, step:100, v:1000}, {k:'cr', t:'Cache-read tokens', min:0, max:50000, step:100, v:4000}, {k:'mx', t:'max_tokens you send', min:256, max:128000, step:256, v:32000}, {k:'outp', t:'Actual output tokens', min:50, max:20000, step:50, v:1000}, {k:'tpm', t:'Your TPM quota', min:50000, max:5000000, step:50000, v:400000}],
  selects:[{k:'bd', t:'Output burndown', v:'10', opts:[['1', '1:1 (most models)'], ['5', '5x (older Claude examples)'], ['10', '10x (Claude 5.x, GPT-5.6)']]}],
  out:function(v){
    var bd = parseFloat(v.bd), start = v.inp + v.cw + v.cr * 0 + v.mx, end = v.inp + v.cw + v.outp * bd, bill = v.inp + v.cw + v.cr + v.outp;
    var conc = Math.floor(v.tpm / start), concR = Math.floor(v.tpm / Math.max(1, v.inp + v.cw + Math.min(v.mx, v.outp * 1.5)));
    var waste = (v.inp + v.cw + v.mx) / Math.max(1, end);
    return '<div class="kpis"><div><b>' + fmt(start) + '</b><span>reserved at request start (input + cache write + max_tokens)</span></div><div><b>' + fmt(end) + '</b><span>settled quota use (output x ' + bd + ')</span></div><div><b>' + fmt(bill) + '</b><span>tokens billed (all at their own rates)</span></div><div><b>' + fmt(conc) + '</b><span>requests that fit in one minute of TPM at start</span></div></div>' +
      (waste > 3 ? '<div class="callout mis" style="margin-top:10px"><b class="h">max_tokens is ' + waste.toFixed(1) + 'x the settled use</b>Set max_tokens near the real output (with headroom, here about ' + fmt(Math.round(v.outp * 1.5)) + ') and about ' + fmt(concR) + ' requests fit instead of ' + fmt(conc) + '.</div>' : '<div class="callout tip" style="margin-top:10px"><b class="h">Reasonable reservation</b>max_tokens is close to real use.</div>');
  },
  foot:'Rules from the Bedrock quota page: deduct input + max_tokens at start; settle InputTokenCount + CacheWriteInputTokenCount + OutputTokenCount x burndown; cache reads excluded. Simplified: the start deduction is shown with cache-write tokens counted as input.'
});

/* ---------- d1s6: model matrix ---------- */
Matrix('w-models', {
  cols:[{k:'m', t:'Model'}, {k:'use', t:'Typical agent role'}, {k:'ctx', t:'Context / max output'}, {k:'rsn', t:'Reasoning'}, {k:'st', t:'Status (Dec 2026)'}],
  filters:[{k:'all', t:'All'}, {k:'claude', t:'Claude'}, {k:'amazon', t:'Amazon'}, {k:'open', t:'Open weight'}, {k:'legacy', t:'Legacy / EOL'}],
  rows:[
    {tags:['claude'], cells:{m:{b:'Claude Opus 5.6', t:'us., global. (no in-Region)'}, use:{t:'Lead / planner, hard coding and analysis'}, ctx:{t:'1M / 128K'}, rsn:{v:'g', t:'Always on; effort low..max (default medium)'}, st:{v:'g', t:'Active, launched 2026-12-21; needs aws_review retention', tip:'Bedrock model card, 2026-12-21'}}},
    {tags:['claude'], cells:{m:{b:'Claude Sonnet 5.6', t:'us., in., global.'}, use:{t:'Most agent work; parallel subagents'}, ctx:{t:'1M / 128K'}, rsn:{v:'g', t:'Always on; effort low..max'}, st:{v:'g', t:'Active, 2026-12-21', tip:'Bedrock model card'}}},
    {tags:['claude'], cells:{m:{b:'Claude Fable 5.2', t:'us., global.'}, use:{t:'Frontier tier for the hardest problems'}, ctx:{t:'1M / 128K'}, rsn:{v:'g', t:'Always on; default high'}, st:{v:'g', t:'Active, 2026-11-09; needs aws_review retention', tip:'Bedrock model card'}}},
    {tags:['claude'], cells:{m:{b:'Claude Haiku 5.5', t:'In-Region + many geo + global'}, use:{t:'High-volume steps, routing, classification'}, ctx:{t:'1M / 128K'}, rsn:{v:'a', t:'On by default, can be disabled'}, st:{v:'g', t:'Active, 2026-10-07', tip:'Bedrock model card'}}},
    {tags:['claude','legacy'], cells:{m:{b:'Claude Sonnet 4.5'}, use:{t:'Existing apps only'}, ctx:{t:'-'}, rsn:{t:'-'}, st:{v:'a', t:'Legacy since 2026-10-08, EOL 2027-04-08', tip:'Bedrock model lifecycle page'}}},
    {tags:['claude','legacy'], cells:{m:{b:'Claude Sonnet 4 (20250514)'}, use:{t:'Migrate now'}, ctx:{t:'-'}, rsn:{t:'-'}, st:{v:'r', t:'EOL since 2026-10-14', tip:'Bedrock model lifecycle page'}}},
    {tags:['amazon','open'], cells:{m:{b:'Amazon Ergo-1.0', t:'us., global.'}, use:{t:'Cost-efficient agent work; open weight (1.1T MoE, 55B active)'}, ctx:{t:'1M / 131,072'}, rsn:{v:'a', t:'Effort fixed (values ignored)'}, st:{v:'g', t:'Active, GA 2026-12-01; $1/$3 per 1M (global)', tip:'Bedrock model card'}}},
    {tags:['amazon'], cells:{m:{b:'Amazon Nova 2 Lite', t:'us., eu., jp., global.'}, use:{t:'Fast multimodal steps (text, image, video)'}, ctx:{t:'1M / 64K'}, rsn:{v:'a', t:'Off by default; low/medium/high'}, st:{v:'g', t:'Active; Standard, Priority, Flex; no structured outputs', tip:'Bedrock model card'}}},
    {tags:['amazon'], cells:{m:{b:'Amazon Nova 2.5 Sonic'}, use:{t:'Voice agents (speech-to-speech) with tool calling'}, ctx:{t:'-'}, rsn:{t:'-'}, st:{v:'g', t:'Active', tip:'Amazon model cards index'}}},
    {tags:['open'], cells:{m:{b:'OpenAI gpt-oss-120b', t:'in-Region in many Regions'}, use:{t:'Open-weight reasoning; Chat Completions, Converse'}, ctx:{t:'128K / 16K'}, rsn:{v:'g', t:'On by default; low/medium/high'}, st:{v:'g', t:'Active since 2025-08-05', tip:'Bedrock model card'}}},
    {tags:[], cells:{m:{b:'OpenAI GPT-5.6 (Sol, Terra, Luna), GPT-6.x'}, use:{t:'OpenAI-model shops; Responses and Chat Completions'}, ctx:{t:'see cards'}, rsn:{t:'see cards'}, st:{v:'g', t:'Active; GPT-5.6 output burns 10x quota on bedrock-runtime', tip:'Bedrock quota page and OpenAI provider page'}}},
    {tags:['open'], cells:{m:{b:'Qwen3, DeepSeek V3.2, Kimi K3, Mistral Large 3, Gemma 4, Nemotron 3, GLM, MiniMax M2.5'}, use:{t:'Open-weight alternatives for specific tasks or cost'}, ctx:{t:'see cards'}, rsn:{t:'varies'}, st:{v:'g', t:'Listed on the catalog index', tip:'Bedrock models at a glance'}}},
    {tags:['open','legacy'], cells:{m:{b:'Llama 4 Maverick / Scout, Llama 3.3, DeepSeek R1 / V3.1, Qwen3 Coder, Devstral 2, Kimi K2 Thinking'}, use:{t:'Plan migration'}, ctx:{t:'-'}, rsn:{t:'-'}, st:{v:'a', t:'Legacy since 2026-09-30, EOL 2027-03-30', tip:'Bedrock model lifecycle page'}}},
    {tags:['amazon'], cells:{m:{b:'Embeddings and rerank', t:'Nova Multimodal Embeddings, Titan Text Embeddings V2, Cohere Embed v4, Rerank 3.5'}, use:{t:'Retrieval tools and memory (Day 6)'}, ctx:{t:'-'}, rsn:{t:'-'}, st:{v:'g', t:'Active', tip:'Bedrock model cards index'}}}
  ],
  foot:'Green = active, amber = limited or Legacy, red = end of life. Values from the Bedrock model cards and lifecycle page on 2026-12-21; check them again before quoting a customer.'
});

/* ---------- d1s7: other model paths ---------- */
Arch('dg-providers', {
  title:'One agent, five ways to reach a model', w:960, h:400,
  slots:{path:{t:'Model path', def:'bedrock', opts:[{k:'bedrock', t:'Amazon Bedrock', tip:'AWS processes; IAM; CRIS; Guardrails'}, {k:'cpoa', t:'Claude Platform on AWS', tip:'Anthropic processes; AWS IAM auth; Marketplace billing'}, {k:'anthropic', t:'Anthropic API', tip:'API key over the internet'}, {k:'openai', t:'OpenAI API', tip:'API key over the internet'}, {k:'self', t:'Self-hosted on EKS (vLLM)', tip:'You run the GPUs'}]}},
  build:function(sel){
    var p = sel.path, ext = p === 'cpoa' || p === 'anthropic' || p === 'openai';
    var tgt = {bedrock:{id:'t', x:690, y:140, ic:'bedrock', t:'Amazon Bedrock', s:'Claude, Nova, Ergo, gpt-oss...'},
      cpoa:{id:'t', x:820, y:140, ab:'CPA', col:'#d97757', t:'Claude Platform', s:'on AWS (Anthropic-run)'},
      anthropic:{id:'t', x:820, y:140, ab:'API', col:'#d97757', t:'Anthropic API', s:'api.anthropic.com'},
      openai:{id:'t', x:820, y:140, ab:'API', col:'#10a37f', t:'OpenAI API', s:'api.openai.com'},
      self:{id:'t', x:480, y:265, ic:'eks', t:'vLLM on EKS', s:'GPU node group'}}[p];
    tgt.slot = 'path';
    var lbl = {bedrock:'SigV4 + task role', cpoa:'AWS IAM auth\n(Marketplace billing)', anthropic:'x-api-key\nover the internet', openai:'API key\nover the internet', self:'in-VPC call\n(IAM / mTLS you add)'}[p];
    var nodes = [{id:'u', x:20, y:150, ic:'users', t:'Users'}, {id:'app', x:250, y:150, ic:'fargate', t:'Agent app', s:'ECS Fargate'}, tgt,
      {id:'sm', x:480, y:70, ic:'secrets', t:'Secrets Manager', s:'provider API key', dim:!(p === 'anthropic' || p === 'openai')}];
    var edges = [{a:'u', b:'app', n:1, t:'HTTPS'}, {a:'app', b:'t', n:2, t:lbl, pts:ext ? [[520, 176]] : null, lp:ext ? [600, 205] : null}];
    if (p === 'anthropic' || p === 'openai') edges.push({a:'app', b:'sm', t:'read key', k:'token'});
    var notes = {
      bedrock:['Data processor: <b>AWS</b>. Providers have no access to the model deployment accounts, logs or prompts.', 'Auth: IAM role (SigV4); no secret in the app. Private path with VPC endpoints / PrivateLink.', 'Billing: AWS bill (third-party models via Marketplace, shown under the provider). Features: CRIS, Guardrails, caching, batch.'],
      cpoa:['Data processor: <b>Anthropic</b>. Endpoint <code>aws-external-anthropic.{region}.api.aws</code>.', 'Auth: AWS IAM; billing through AWS Marketplace.', 'Pick it for Anthropic platform features first, with AWS sign-in and billing.'],
      anthropic:['Data processor: <b>Anthropic</b>; traffic leaves AWS over the internet (NAT gateway).', 'Auth: API key (<code>x-api-key</code>) kept in Secrets Manager and rotated by you.', 'Every Anthropic feature and beta; separate bill and terms.'],
      openai:['Data processor: <b>OpenAI</b>; internet egress; API key in Secrets Manager.', 'Remember GPT-5.6, GPT-6.x and gpt-oss are also on Bedrock if the reason is the model, not an OpenAI-only feature.'],
      self:['Data processor: <b>you</b>. Open-weight or fine-tuned models served by vLLM (or SGLang) on GPU nodes.', 'You own scaling, patching, GPU cost and availability; put IAM or mTLS in front.', 'Pick it for a model Bedrock does not offer or full control; otherwise serverless Bedrock is simpler.']}[p];
    var groups = [{x:140, y:20, w:ext ? 610 : 810, h:360, t:'AWS Cloud - customer account', k:'account'}, {x:160, y:100, w:250, h:160, t:'VPC', k:'vpc'}];
    if (p === 'self') groups.push({x:430, y:240, w:170, h:130, t:'Same VPC', k:'vpc'});
    if (ext) groups.push({x:770, y:60, w:180, h:220, t:p === 'cpoa' ? 'Anthropic-operated' : 'Outside AWS', k:'ext'});
    return {groups:groups, nodes:nodes, edges:edges, notes:notes,
      steps:['Users call the agent app.', 'The app calls the model: ' + lbl.replace('\n', ' ') + '.']};
  }
});

/* ---------- d1s8: model picker ---------- */
Picker('w-picker', {
  title:'Model picker for one agent role (suggestions, not rules)',
  traits:[{k:'deep', t:'Hard reasoning or planning'}, {k:'volume', t:'High volume, simple step'}, {k:'latency', t:'User is waiting (latency)'}, {k:'voice', t:'Speech in, speech out'}, {k:'open', t:'Must be open weight'}, {k:'eu', t:'Processing must stay in the EU'}, {k:'oai', t:'Team uses OpenAI SDK / Responses'}, {k:'long', t:'Very long documents'}],
  def:['deep'],
  suggest:function(on){
    var r = [];
    if (on.deep) r.push({t:'Claude Opus 5.6 or Fable 5.2 as lead (effort high for planning)', why:'Frontier models; thinking always on. Both need the aws_review retention mode unless ZDR or EFS approved. Sonnet 5.6 is the step down.'});
    if (on.volume) r.push({t:'Claude Haiku 5.5, Amazon Nova 2 Lite or Amazon Ergo-1.0', why:'Haiku 5.5 can switch thinking off; Nova 2 Lite has reasoning off by default and supports Flex; Ergo is open weight at $1 / $3 per million tokens (global).'});
    if (on.latency) r.push({t:'A fast model with streaming, low effort and a cached prefix', why:'Haiku 5.5 or Nova 2 Lite with ConverseStream; cache reads are faster and skip quota. Avoid huge contexts.'});
    if (on.voice) r.push({t:'Amazon Nova 2.5 Sonic (speech-to-speech)', why:'Bidirectional streaming with tool calling for voice agents; Strands BidiAgent (Day 2) and AgentCore Runtime WebSockets (Day 5).'});
    if (on.open) r.push({t:'Ergo-1.0, gpt-oss-120b, Qwen3, Mistral Large 3 (serverless on Bedrock)', why:'No hosting needed. Self-host on EKS only for fine-tuned or unavailable models.'});
    if (on.eu) r.push({t:'A model with an eu. profile or in-Region inference in an EU Region (for example Claude Haiku 5.5)', why:'Opus 5.6 offers only us. and global. profiles, so it cannot keep processing in the EU. Check each model card\'s Region table.'});
    if (on.oai) r.push({t:'GPT-5.6 / GPT-6.x or gpt-oss through Chat Completions or Responses', why:'Keep the SDK; note GPT-5.6 output burns 10x quota on bedrock-runtime. Claude 5.6 does not support these two APIs.'});
    if (on.long) r.push({t:'Claude 5.x or Ergo (1M context), but curate', why:'Context rot: accuracy drops as input grows. Retrieve and summarize instead of pasting everything.'});
    if (on.deep && on.eu) r.push({t:'Conflict: frontier reasoning + EU-only processing', why:'Opus 5.6 has no eu. profile. Check which Claude models offer eu. profiles today, or agree a residency exception.'});
    if (!r.length) r.push({t:'Tick the traits of one agent role', why:'Do it per role: lead, workers, router, voice.'});
    return r;
  },
  foot:'From the Bedrock model cards on 2026-12-21. Availability by Region changes; confirm with the model card or <code>aws bedrock list-inference-profiles</code>.'
});

/* ---------- d1s9: caching break-even ---------- */
Calc('w-cache', {
  title:'Caching break-even (Claude rates)',
  inputs:[{k:'p', t:'Cached prefix (tokens)', min:256, max:100000, step:256, v:6144}, {k:'n', t:'Requests within one TTL window', min:1, max:50, v:8}, {k:'price', t:'Input price, $ per 1M tokens', min:0.25, max:20, step:0.25, v:3, d:2}],
  selects:[{k:'ttl', t:'TTL', v:'5m', opts:[['5m', '5 minutes (write 1.25x)'], ['1h', '1 hour (write 2x)']]}],
  out:function(v){
    var wr = v.ttl === '1h' ? 2 : 1.25, P = v.p, n = v.n, pr = v.price / 1e6;
    if (P < 512) return '<div class="callout mis"><b class="h">Below the Claude 5.x minimum (512 tokens)</b>The cache point is ignored: no write, no read, normal price.</div>';
    var no = n * P * pr, yes = P * wr * pr + (n - 1) * P * 0.1 * pr, save = 1 - yes / no;
    return '<div class="kpis"><div><b>$' + (no * 1000).toFixed(3) + '</b><span>prefix cost per 1,000 windows without caching</span></div><div><b>$' + (yes * 1000).toFixed(3) + '</b><span>with caching</span></div><div><b style="color:' + (save >= 0 ? 'var(--ok)' : 'var(--bad)') + '">' + Math.round(save * 100) + '%</b><span>' + (save >= 0 ? 'saved' : 'MORE expensive') + '</span></div><div><b>' + fmt((n - 1) * P) + '</b><span>tokens per window that skip the quota</span></div></div>' +
      '<div class="sbar" style="margin-top:10px"><i style="width:' + Math.min(100, 100 * yes / no) + '%;background:#159a5a"></i></div><p class="small">Bar = cost with caching as a share of cost without.</p>';
  },
  foot:'Writes 1.25x (5 min) or 2x (1 h), reads 0.1x the input price; first request writes, the rest read. Output tokens are not affected. Teaching calculator; use the pricing page for real rates.'
});
