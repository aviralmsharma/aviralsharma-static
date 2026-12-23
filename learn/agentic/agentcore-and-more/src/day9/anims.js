/* ===================== DEEP DIVE A (MODEL ATLAS) ANIMATIONS, DIAGRAMS, WIDGETS ===================== */
function d9pill(t, col){ return '<span style="display:inline-block;background:' + col + ';color:#fff;font-weight:700;font-size:.74rem;padding:2px 7px;border-radius:5px;margin:1px 2px;white-space:nowrap">' + t + '</span>'; }
function d9tog(attr, opts, cur){ return '<div class="mxf" style="margin:0 0 10px">' + opts.map(function(o){ return '<button ' + attr + '="' + o[0] + '" class="' + (o[0] === cur ? 'on' : '') + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>'; }
function d9box(head, body, on){ return '<div style="border:1px solid ' + (on ? '#ff9900' : 'var(--line2)') + ';border-radius:10px;background:var(--card);overflow:hidden;' + (on ? 'box-shadow:0 0 0 2px rgba(255,153,0,.35)' : '') + '"><div style="padding:6px 10px;font-weight:700;font-size:.82rem;background:var(--soft);border-bottom:1px solid var(--line2)">' + head + '</div><div style="padding:8px 10px;font-size:.84rem">' + body + '</div></div>'; }
function d9flex(a, b){ return '<div style="display:flex;flex-wrap:wrap;gap:12px"><div style="flex:1 1 300px;min-width:0">' + a + '</div><div style="flex:1 1 260px;min-width:0">' + b + '</div></div>'; }
function d9legacy(eol){ return '<span class="chip prev" style="white-space:nowrap">Legacy, EOL ' + eol + '</span>'; }
function d9dash(v){ return v && v !== '-' ? v : '<span style="color:var(--muted)">-</span>'; }

/* ---------- How to read a model: ten fields on a card ---------- */
(function(){
  var CUR = {k:'opus'};
  var R = [
    ['Context window', '1M tokens', '1M tokens', 'Context window: total tokens in and out per request. Both say 1M.', 'Room for long history and tool results', 'Same window size as Opus 5.6'],
    ['Max output', '128K tokens', '8K tokens', 'Max output: the longest single reply. Maverick\'s 8K cannot write a long file in one turn.', 'A long file or plan fits in one reply', 'Long files need several turns'],
    ['Modalities', 'text + image in, text out', 'text + image in, text out', 'Modalities: what goes in and comes out.', 'Screenshots can go in; replies are text', 'Same: screenshots in, text out'],
    ['Reasoning / effort', 'adaptive, always on; effort low to max, default medium', 'none listed', 'Reasoning: always on means thinking tokens count as output; tune effort, not on or off.', 'Thinking tokens bill as output: set effort per role', 'No reasoning control to tune'],
    ['Tool use', 'client tools; tool_choice auto or none only; server tool search', 'not listed on this page', 'Tools: Opus 5.6 rejects a forced tool_choice.', 'Never force a tool; write good descriptions', 'Check the card before you build tool calls'],
    ['Structured output', 'yes (JSON outputs, strict tools)', 'not listed', 'Structured output: schema-checked JSON and strict tools.', 'Schema-checked replies, no parse retries', 'Validate JSON in your own code'],
    ['Prompt caching', 'explicit; 512-token minimum; 5 min or 1 h', 'not listed', 'Caching: the shared prefix must be at least the minimum or it is silently not cached.', 'Cache the system prompt and tool list', 'Budget for full input price every call'],
    ['Quota burndown', '10x output', '1:1 (default)', 'Burndown: one Opus 5.6 output token uses 10 quota tokens.', 'Output eats TPM ten times as fast', 'One quota token per output token'],
    ['Endpoints / profiles', 'bedrock-runtime; us. and global. only', 'bedrock-runtime; In-Region us-east-1, us-east-2, us-west-1, us-west-2', 'Endpoints and profiles: Opus 5.6 has no eu. profile and no In-Region.', 'Not an EU-only option; plan for CRIS', 'In-Region in four US Regions only'],
    ['Lifecycle', 'Active; launched 2026-12-21; EOL no sooner than 2027-12-21', 'Legacy since 2026-09-30; EOL 2027-03-30', 'Lifecycle: Maverick calls fail after 2027-03-30.', 'At least a year of runway', 'Migrate before 2027-03-30']
  ];
  var steps = R.map(function(r, k){ return {c:'<b>' + r[3].split(':')[0] + ':</b>' + r[3].slice(r[3].indexOf(':') + 1), f:function(s){ s.on = k; s.read = k + 1; }}; });
  steps[1].p = 'Which model can write a 20,000-token file in one reply?';
  steps[1].c = '<b>Max output:</b> the longest single reply. <b>Opus 5.6</b> (128K) can write a 20,000-token file in one reply; Maverick stops at 8K and needs several turns.';
  steps.push({c:'All ten fields read. <b>Also on the card:</b> tiers, batch, licence, and a price table on newer cards. Switch the card above to compare the values.', f:function(s){ s.on = -1; s.read = 10; s.end = true; }});
  var root = Anim('a-d9card', {
    title:'Read a model card: ten fields, two contrasting models',
    intro:'A stylised Bedrock model card. Each step reads one field and says what it means for an agent. Use the buttons to switch between <b>Claude Opus 5.6</b> and <b>Llama 4 Maverick 17B</b>; the steps stay the same.',
    init:function(){ return {on:-1, read:0, end:false}; },
    steps:steps,
    render:function(s, el){
      var o = CUR.k === 'opus', col = o ? 1 : 2;
      var card = R.map(function(r, k){
        var on = s.on === k, done = k < s.read;
        return '<div style="display:grid;grid-template-columns:minmax(0,10.5em) minmax(0,1fr);gap:8px;padding:4px 8px;margin:2px 0;border-radius:6px;font-size:.82rem;border-left:3px solid ' + (done ? '#159a5a' : 'transparent') + ';' + (on ? 'background:rgba(255,153,0,.16);outline:2px solid #ff9900' : 'background:var(--card)') + '"><b>' + (k + 1) + '. ' + r[0] + '</b><span>' + esc(r[col]) + '</span></div>';
      }).join('');
      var head = 'Model card: ' + (o ? 'Claude Opus 5.6' : 'Llama 4 Maverick 17B') + ' ' + (o ? d9pill('Active', '#159a5a') : d9legacy('2027-03-30'));
      var mean = R.slice(0, s.read).map(function(r, k){ return '<div class="fade" style="padding:4px 6px;margin:2px 0;border-radius:6px;' + (s.on === k ? 'background:rgba(255,153,0,.16)' : '') + '"><b>' + r[0] + ':</b> ' + esc(r[o ? 4 : 5]) + '</div>'; }).reverse().join('') || '<p class="small">Nothing read yet.</p>';
      if (s.end) mean = '<div class="callout tip fade" style="margin:0 0 6px"><b class="h">Also on the card</b>Tiers (Standard, Priority, Flex, Reserved), batch, the licence or EULA link, and a price table on newer cards.</div>' + mean;
      el.innerHTML = d9tog('data-d9card', [['opus', 'Claude Opus 5.6'], ['mav', 'Llama 4 Maverick 17B']], CUR.k) + d9flex(d9box(head, card, false), d9box('What it means for your agent', mean, false));
    }
  });
  if (root) root.addEventListener('click', function(e){ var b = e.target.closest('[data-d9card]'); if (!b) return; CUR.k = b.getAttribute('data-d9card'); root._rerender(); });
})();

/* ---------- Anthropic Claude: a Claude 4 request meets Opus 5.6 ---------- */
Anim('a-d9params', {
  title:'A request written for Claude 4 meets Opus 5.6 on Bedrock',
  intro:'An older framework sends this request to <code>us.anthropic.claude-opus-5-6</code> through the Messages-style API. Each step sends it again and fixes one field. Press <b>Step</b>.',
  init:function(){ return {t:0, th:0, tc:0, mt:0, log:[], ok:false}; },
  steps:[
    {p:'How many errors before this request succeeds: 1, 2, 3 or 4?', c:'Send: <b>400 ValidationException</b>. <code>temperature</code> 0.2 and <code>top_k</code>: Opus 5.6 accepts only temperature 1.0 or top_p 0.99, or neither, and no top_k. Both are struck out.', f:function(s){ s.t = 1; s.log.push(['400', 'temperature 0.2 and top_k']); }},
    {c:'Send again: <b>400</b>. <code>thinking</code> type enabled with <code>budget_tokens</code> is not accepted on models after the 4.6 generation. Thinking is adaptive and always on: send <code>effort</code> instead.', f:function(s){ s.t = 2; s.th = 1; s.log.push(['400', 'thinking enabled + budget_tokens']); }},
    {c:'Send again: <b>400</b>. <code>tool_choice</code> any forces a tool; Opus 5.6 allows only auto or none.', f:function(s){ s.th = 2; s.tc = 1; s.log.push(['400', 'tool_choice any']); }},
    {c:'Send again: <b>blocked</b>. Opus 5.6 needs the <b>aws_review</b> retention mode on the account or project, unless the account is ZDR- or EFS-approved. This is an account setting, not a request field.', f:function(s){ s.tc = 2; s.log.push(['blocked', 'retention mode is not aws_review']); }},
    {c:'Send again: <b>200 OK</b>. Three 400s and one account setting before the first success. <code>max_tokens</code> 128000 still reserves input + 128,000 of TPM at the start, and output burns 10x.', f:function(s){ s.ok = true; s.log.push(['200', 'OK']); }},
    {c:'Size <code>max_tokens</code> near the real output (4,096 here): the reservation drops and more requests fit in the same quota.', f:function(s){ s.mt = 1; }}
  ],
  render:function(s, el){
    var L = function(txt, k){ var st = k === 'bad' ? 'background:var(--tint-r);text-decoration:line-through;color:var(--bad)' : (k === 'new' ? 'background:var(--tint-g)' : ''); return '<div style="padding:0 4px;border-radius:3px;' + st + '">' + esc(txt) + '</div>'; };
    var j = L('{"model": "us.anthropic.claude-opus-5-6",') +
      (s.mt ? L(' "max_tokens": 4096,', 'new') : L(' "max_tokens": 128000,')) +
      (s.t === 0 ? L(' "temperature": 0.2, "top_k": 40,') : (s.t === 1 ? L(' "temperature": 0.2, "top_k": 40,', 'bad') : '')) +
      (s.th === 0 ? L(' "thinking": {"type": "enabled", "budget_tokens": 8000},') : (s.th === 1 ? L(' "thinking": {"type": "enabled", "budget_tokens": 8000},', 'bad') + L(' "effort": "medium",', 'new') : L(' "effort": "medium",'))) +
      (s.tc === 0 ? L(' "tool_choice": {"type": "any"},') : (s.tc === 1 ? L(' "tool_choice": {"type": "any"},', 'bad') + L(' "tool_choice": {"type": "auto"},', 'new') : L(' "tool_choice": {"type": "auto"},'))) +
      L(' "tools": [...], "messages": [...]}');
    var req = '<div style="font-family:var(--mono);font-size:.76rem;line-height:1.55;white-space:pre-wrap;word-break:break-word">' + j + '</div><p class="small" style="margin:6px 0 0">The exact JSON path of <code>effort</code> on Bedrock is not shown: only the key and value.</p>';
    var col = {'400':'#c62f3c', blocked:'#7d8998', '200':'#159a5a'};
    var log = s.log.map(function(x, k){ return '<div class="fade" style="display:flex;gap:8px;align-items:baseline;padding:3px 0;font-size:.82rem"><span style="min-width:5.5em">Attempt ' + (k + 1) + '</span>' + d9pill(x[0] === '400' ? '400 ValidationException' : (x[0] === 'blocked' ? 'blocked' : '200 OK'), col[x[0]]) + '<span style="min-width:0">' + esc(x[1]) + '</span></div>'; }).join('') || '<p class="small">Not sent yet.</p>';
    if (s.ok) log += '<div class="meter fade"><div>TPM reserved at start <b>input + ' + (s.mt ? '4,096' : '128,000') + '</b></div><div>Output burndown <b>10x</b></div></div>';
    el.innerHTML = d9flex(d9box('Request (InvokeModel, Messages style)', req, false), d9box('Responses', log, s.ok));
  }
});

/* ---------- OpenAI: three doors, swap the model ---------- */
Arch('dg-d9oai', {
  title:'OpenAI models on AWS and direct', w:900, h:420,
  slots:{model:{t:'Model', def:'gpt56', opts:[{k:'gpt56', t:'GPT-5.6 Sol', tip:'Closed weight; runtime needs us. or global. CRIS ID; mantle In-Region'}, {k:'oss', t:'gpt-oss-120b', tip:'Open weight; Responses only on mantle'}, {k:'g63', t:'GPT-6.3 Astra', tip:'Closed weight; newest flagship, 1,050,000 context'}]}},
  build:function(sel){
    var m = sel.model, oss = m === 'oss';
    var md = {gpt56:{ab:'5.6', t:'GPT-5.6 Sol', s:'closed weight'}, oss:{ab:'OSS', t:'gpt-oss-120b', s:'open weight'}, g63:{ab:'6.3', t:'GPT-6.3 Astra', s:'closed weight'}}[m];
    md.id = 'md'; md.x = 45; md.y = 250; md.col = '#10a37f'; md.slot = 'model';
    var nodes = [
      {id:'app', x:45, y:110, ic:'app', t:'Agent', s:'OpenAI SDK'}, md,
      {id:'rt', x:260, y:110, ic:'bedrock', t:'bedrock-runtime', s:'/openai/v1'},
      {id:'cr', x:380, y:68, ab:'CRIS', col:'#00a4a6', t:'CRIS profiles', dim:oss},
      {id:'gr', x:510, y:150, ab:'GR', col:'#dd344c', t:'Guardrails'},
      {id:'mt', x:260, y:290, ic:'bedrock', t:'bedrock-mantle', s:oss ? '/v1' : '/openai/v1'},
      {id:'st', x:450, y:290, ab:'ST', col:'#8c4fff', t:'Server tools', s:'background, Projects'},
      {id:'oai', x:740, y:110, ab:'OAI', col:'#10a37f', t:'OpenAI API'},
      {id:'hf', x:740, y:290, ab:'HF', col:'#ffb000', t:oss ? 'gpt-oss weights' : 'No weights', s:oss ? 'self-host or import' : 'closed weight', dim:!oss}
    ];
    var edges = [
      {a:'app', b:'rt', n:1},
      {a:'rt', b:'cr', n:2, k:'log'},
      {a:'rt', b:'gr', n:2, k:'log'},
      {a:'app', b:'mt', n:3},
      {a:'mt', b:'st', k:'log'},
      {a:'app', b:'oai', n:4, pts:[[71, 14], [766, 14]], lp:[420, 14]}
    ];
    if (oss) edges.push({a:'hf', b:'rt', n:5, k:'token', t:'Custom Model\nImport', pts:[[680, 316], [680, 244], [360, 244], [360, 136]], lp:[690, 280]});
    var groups = [
      {x:12, y:75, w:126, h:290, t:'Your app', k:'box'},
      {x:160, y:30, w:470, h:375, t:'AWS Cloud', k:'cloud'},
      {x:180, y:58, w:430, h:335, t:'us-east-1', k:'region'},
      {x:650, y:30, w:238, h:375, t:'Outside AWS', k:'ext'}
    ];
    var s1 = {gpt56:'Default door: bedrock-runtime at <code>/openai/v1</code> with a Bedrock API key or SigV4. GPT-5.6 Sol must be called here as <code>us.openai.gpt-5.6-sol</code> or <code>global.openai.gpt-5.6-sol</code>.', oss:'Default door: bedrock-runtime with <code>openai.gpt-oss-120b-1:0</code>, a Bedrock API key or SigV4.', g63:'Default door: bedrock-runtime at <code>/openai/v1</code> with a Bedrock API key or SigV4.'}[m];
    var s2 = oss ? 'Runtime adds Guardrails. For gpt-oss use Chat Completions, Converse or Invoke here: no Responses on runtime.' : 'Runtime adds CRIS profiles and Guardrails. Responses here is synchronous, with no server tools except web search.';
    var s3 = oss ? 'Mantle: <code>openai.gpt-oss-120b</code> at <code>/v1</code> with Responses and Chat Completions, plus server-side tools. No Guardrails, no CRIS.' : 'Mantle: server-side tools, background Responses, Projects. No Guardrails, no CRIS.';
    var s5 = oss ? 'gpt-oss weights can be self-hosted, or a tuned version imported with Custom Model Import (GPT-OSS architecture, us-east-1 only) and called with InvokeModel.' : 'Closed weight: no self-hosting. The OpenAI API and Bedrock are the doors.';
    var notes = {
      gpt56:['ID <code>openai.gpt-5.6-sol</code>. Runtime: name <code>us.openai.gpt-5.6-sol</code> or <code>global.openai.gpt-5.6-sol</code> (no In-Region); Responses, Chat Completions, Converse (no Invoke). Mantle: In-Region (us-east-1, us-east-2 listed).', 'Global $4.00 in / $20.00 out per 1M (as of Dec 2026), Standard tier only, 10x output burndown. IAM also needs <code>bedrock:InvokeModel</code> on the account\'s default project ARN.'],
      oss:['Runtime ID <code>openai.gpt-oss-120b-1:0</code>: Chat Completions, Converse, Invoke, no Responses. Mantle ID <code>openai.gpt-oss-120b</code> at <code>/v1</code>: Responses and Chat Completions.', '128K context, 16K output, reasoning low, medium or high, on by default. The CRIS tile is dimmed: CRIS for gpt-oss is not covered on this page.'],
      g63:['Launched 2026-12-11. 1,050,000 context, 130,000 output, text and image in (audio and video "coming soon").', 'Runtime: Responses, Chat Completions, Converse, Invoke. Mantle: Responses, Chat Completions.']
    }[m];
    return {groups:groups, nodes:nodes, edges:edges, notes:notes,
      steps:[s1, s2, s3, 'OpenAI API directly: OpenAI is the processor; an OpenAI API key over the internet.', s5]};
  }
});

/* ---------- Google: who serves Gemini and Gemma ---------- */
Arch('dg-d9gemini', {
  title:'Google models from an agent on AWS', w:900, h:395,
  build:function(){
    var nodes = [
      {id:'ag', x:110, y:165, ic:'agentcore', t:'Agent on', s:'AgentCore'},
      {id:'mt', x:290, y:90, ic:'bedrock', t:'bedrock-mantle'},
      {id:'gm', x:460, y:90, ab:'G4', col:'#4285f4', t:'Gemma 4', s:'mantle /openai/v1'},
      {id:'rt', x:290, y:235, ic:'bedrock', t:'bedrock-runtime'},
      {id:'x', x:460, y:235, ab:'X', col:'#7d8998', t:'No Gemini', s:'no Google model', dim:true},
      {id:'gapi', x:725, y:90, ab:'GA', col:'#4285f4', t:'Gemini API', s:'Carbon, Neon, Helium'},
      {id:'gcp', x:725, y:235, ab:'GCP', col:'#34a853', t:'Gemini Enterprise', s:'Agent Platform'}
    ];
    var edges = [
      {a:'ag', b:'mt', n:1},
      {a:'mt', b:'gm', n:1},
      {a:'ag', b:'rt', n:2},
      {a:'rt', b:'x', n:2, k:'token'},
      {a:'ag', b:'gapi', n:3, pts:[[136, 12], [751, 12]], lp:[420, 12]},
      {a:'ag', b:'gcp', n:4, pts:[[60, 191], [60, 382], [610, 382], [610, 261]], lp:[420, 382]}
    ];
    var groups = [
      {x:15, y:30, w:585, h:335, t:'AWS Cloud', k:'cloud'},
      {x:220, y:58, w:360, h:290, t:'Amazon Bedrock', k:'box'},
      {x:625, y:30, w:262, h:335, t:'Google', k:'ext'}
    ];
    return {groups:groups, nodes:nodes, edges:edges,
      notes:['Gemma 4 31B: 30.7B dense, 256K context, text, image and video in, Apache 2.0, Active (EOL no sooner than 2027-03-31). Gemma 3 is Legacy, EOL 2027-03-30.', '<code>gemini-4-argon</code> was auto-routed to <code>gemini-4-carbon</code> at Carbon rates from 2026-12-15.'],
      steps:['Gemma 4 is on Bedrock, mantle only, at <code>https://bedrock-mantle.{region}.api.aws/openai/v1</code> (Responses, Chat Completions).', 'bedrock-runtime serves no Google model: no Gemini, and Gemma 4 is not on runtime (so no Converse, Guardrails or CRIS for it).', 'Gemini 4 (Carbon, Neon, Helium) through the Gemini API, for example with the Strands Google provider. Google is the processor.', 'Or through Google Cloud\'s Gemini Enterprise Agent Platform (formerly Vertex AI), which also serves Claude.']};
  }
});

/* ---------- Open weight families: the atlas ---------- */
(function(){
  var root = document.getElementById('w-d9atlas'); if (!root) return;
  root.classList.add('wid');
  /* m, provider, weights, status, eol, endpoints, context / output, roles, note, source */
  var D = [
    ['Claude Fable 5.2', 'Anthropic', 'closed', 'Active', 'no sooner than 2027-11-09', 'runtime', '1M / 128K', 'lead', 'us., global.; aws_review required; effort default high', 'Bedrock card Fable 5.2'],
    ['Claude Opus 5.6', 'Anthropic', 'closed', 'Active', 'no sooner than 2027-12-21', 'runtime', '1M / 128K', 'lead coding', 'us., global. (no eu.); aws_review; tool_choice auto or none', 'Bedrock card Opus 5.6'],
    ['Claude Sonnet 5.6', 'Anthropic', 'closed', 'Active', 'no sooner than 2027-12-21', 'runtime', '1M / 128K', 'worker', 'us., in., global.', 'Bedrock card Sonnet 5.6'],
    ['Claude Haiku 5.5', 'Anthropic', 'closed', 'Active', 'no sooner than 2027-10-07', 'runtime mantle', '1M / 128K', 'router worker', 'eu. profile; thinking can be disabled; no batch on Bedrock', 'Bedrock card Haiku 5.5'],
    ['Claude Sonnet 4.5', 'Anthropic', 'closed', 'Legacy', '2027-04-08', 'runtime', '-', '', 'retired on the Claude API, still on bedrock-runtime', 'Lifecycle page, Claude models overview'],
    ['Claude Opus 4.5', 'Anthropic', 'closed', 'Legacy', '2027-05-23', 'runtime', '200K / 64K', '', 'public extended access from 2027-02-23', 'Lifecycle page'],
    ['GPT-6.3 Astra', 'OpenAI', 'closed', 'Active', 'no sooner than 2027-12-11', 'runtime mantle', '1,050,000 / 130,000', 'lead coding', 'launched 2026-12-11', 'Bedrock card GPT-6.3 Astra'],
    ['GPT-5.6 Sol', 'OpenAI', 'closed', 'Active', 'no sooner than 2027-07-13', 'runtime mantle', '1,050,000 / 128,000', 'lead worker', 'runtime needs a CRIS ID; $4 / $20 global; 10x burndown', 'Bedrock card GPT-5.6 Sol'],
    ['gpt-oss-120b', 'OpenAI', 'open', 'Active', '-', 'runtime mantle', '128K / 16K', 'worker router', 'Responses only on mantle', 'Bedrock card gpt-oss-120b'],
    ['Gemma 4 31B', 'Google', 'open', 'Active', 'no sooner than 2027-03-31', 'mantle', '256K / -', 'worker router', 'mantle /openai/v1 only; Apache 2.0', 'Bedrock card Gemma 4 31B'],
    ['Gemma 3 12B IT', 'Google', 'open', 'Legacy', '2027-03-30', 'runtime', '-', '', '', 'Lifecycle page'],
    ['Ergo-1.0', 'Amazon', 'open', 'Active', '45-day notice', 'runtime', '1M / 131,072', 'worker coding', '$1 / $3 global; ZDR; effort fixed', 'Bedrock card Ergo-1.0'],
    ['Nova 2 Lite', 'Amazon', 'closed', 'Active', 'floor 2026-12-02 passed', 'runtime', '1M / 64K', 'router worker', 'eu. profile; no structured outputs', 'Bedrock card Nova 2 Lite'],
    ['Nova 2.5 Sonic', 'Amazon', 'closed', 'Active', 'no sooner than 2027-10-05', 'runtime', '256K / 64K', 'voice', 'bidirectional stream only', 'Bedrock card Nova 2.5 Sonic'],
    ['Nova Multimodal Embeddings', 'Amazon', 'closed', 'Active', '-', '-', '-', 'embeddings', 'text, image, video', 'Amazon model cards page'],
    ['Llama 4 Maverick 17B', 'Meta', 'open', 'Legacy', '2027-03-30', 'runtime', '1M / 8K', '', '128-expert MoE; no newer Llama on Bedrock', 'Bedrock card Llama 4 Maverick'],
    ['Llama 4 Scout 17B', 'Meta', 'open', 'Legacy', '2027-03-30', 'runtime', '-', '', '', 'Lifecycle page'],
    ['Llama 3.3 70B', 'Meta', 'open', 'Legacy', '2027-03-30', 'runtime', '-', '', 'Custom Model Import supports the 3.3 architecture', 'Lifecycle page'],
    ['DeepSeek V3.2', 'DeepSeek', 'open', 'Active', '-', 'runtime mantle', '164K / 8K', 'worker', 'MoE; client tools, no server tools; text only', 'Bedrock card DeepSeek V3.2'],
    ['DeepSeek-R1', 'DeepSeek', 'open', 'Legacy', '2027-03-30', 'runtime', '-', '', 'deepseek.r1-v1:0', 'Lifecycle page'],
    ['DeepSeek-V3.1', 'DeepSeek', 'open', 'Legacy', '2027-03-30', 'runtime mantle', '-', '', 'deepseek.v3-v1:0 (runtime) / deepseek.v3.1 (mantle)', 'Lifecycle page'],
    ['Qwen3 Coder Next', 'Qwen', 'open', 'Active', '-', 'runtime mantle', '256K / 16K', 'coding', 'no Responses', 'Bedrock card Qwen3 Coder Next'],
    ['Qwen3 Coder 480B A35B', 'Qwen', 'open', 'Legacy', '2027-03-30', 'runtime mantle', '-', '', '', 'Lifecycle page'],
    ['Qwen3 235B A22B 2507', 'Qwen', 'open', 'Active', '-', '-', '-', 'worker', 'card not read: endpoints not shown', 'Catalog index'],
    ['Kimi K3.1 Pro - Highspeed', 'Moonshot', 'open', 'Active', '45-day notice', 'runtime', '1M / -', 'coding worker', 'text and image; Chat Completions recommended', 'Bedrock card Kimi K3.1'],
    ['Kimi K3', 'Moonshot', 'open', 'Legacy', '2027-01-30', 'runtime', '1M / -', '', 'Legacy 2026-12-16, 89 days after launch', 'Bedrock card Kimi K3'],
    ['Kimi K2.5', 'Moonshot', 'open', 'Legacy', '2027-04-25', 'runtime mantle', '256K / 16K', '', 'no Responses', 'Bedrock card Kimi K2.5'],
    ['Kimi K2 Thinking', 'Moonshot', 'open', 'Legacy', '2027-03-30', 'runtime mantle', '-', '', 'moonshot. (runtime) / moonshotai. (mantle) IDs', 'Lifecycle page'],
    ['Mistral Large 3', 'Mistral', 'open', 'Active', '-', 'runtime mantle', '256K / 32K', 'worker', '675B; text and image', 'Bedrock card Mistral Large 3'],
    ['Devstral 2 123B', 'Mistral', 'open', 'Legacy', '2027-03-30', 'runtime', '-', '', '', 'Lifecycle page'],
    ['MiniMax M2', 'MiniMax', 'open', 'Legacy', '2027-03-30', 'runtime', '-', '', '', 'Lifecycle page'],
    ['GLM 4.7', 'Z.AI', 'open', 'Legacy', '2027-03-30', 'runtime', '-', '', '', 'Lifecycle page']
  ].sort(function(a, b){ return a[1] === b[1] ? (a[0] < b[0] ? -1 : 1) : (a[1].toLowerCase() < b[1].toLowerCase() ? -1 : 1); });
  var F = [['w', 'Weights', [['all', 'All'], ['closed', 'Closed'], ['open', 'Open']]], ['st', 'Status', [['all', 'All'], ['Active', 'Active'], ['Legacy', 'Legacy']]], ['ep', 'Endpoint', [['all', 'All'], ['runtime', 'runtime'], ['mantle', 'mantle']]], ['r', 'Role', [['all', 'All'], ['lead', 'lead'], ['worker', 'worker'], ['router', 'router'], ['coding', 'coding'], ['voice', 'voice'], ['embeddings', 'embeddings']]]];
  var sel = {w:'all', st:'all', ep:'all', r:'all'}, narrow = null;
  function keep(d){ return (sel.w === 'all' || d[2] === sel.w) && (sel.st === 'all' || d[3] === sel.st) && (sel.ep === 'all' || d[5].split(' ').indexOf(sel.ep) >= 0) && (sel.r === 'all' || d[7].split(' ').indexOf(sel.r) >= 0); }
  function stat(d){ return d[3] === 'Legacy' ? d9legacy(d[4]) : d9pill('Active', '#159a5a'); }
  function stat2(d){ return stat(d) + (d[3] === 'Active' && d[4] !== '-' ? '<div class="small" style="color:var(--muted)">EOL ' + esc(d[4]) + '</div>' : ''); }
  function ep(d){ return d[5] === '-' ? d9dash('-') : d[5].split(' ').join(', '); }
  function draw(){
    narrow = root.clientWidth > 0 && root.clientWidth < 640;
    var rows = D.filter(keep);
    var fl = F.map(function(g){ return '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:4px 0"><b class="small" style="min-width:5.5em">' + g[1] + '</b><div class="mxf" style="margin:0">' + g[2].map(function(o){ return '<button data-f="' + g[0] + ':' + o[0] + '" class="' + (sel[g[0]] === o[0] ? 'on' : '') + '">' + esc(o[1]) + '</button>'; }).join('') + '</div></div>'; }).join('');
    var body;
    if (!rows.length) body = '<p class="small">No model on this page matches all filters.</p>';
    else if (narrow) body = rows.map(function(d){ return '<div class="sugg" data-row="1" title="Source: ' + esc(d[9]) + '"><b>' + esc(d[0]) + '</b><span style="display:block">' + esc(d[1]) + ', ' + d[2] + ' weight ' + stat(d) + '</span><span style="display:block">Endpoints: ' + ep(d) + '. Context / output: ' + d9dash(d[6]) + '.' + (d[3] === 'Active' ? ' EOL: ' + d9dash(d[4]) + '.' : '') + '</span>' + (d[8] ? '<span style="display:block">' + esc(d[8]) + '</span>' : '') + '</div>'; }).join('');
    else body = '<div class="tw"><table class="t"><tr><th>Model</th><th>Provider, weights</th><th>Bedrock status and EOL</th><th>Endpoints</th><th>Context / output</th><th style="min-width:10em">Notes</th></tr>' +
      rows.map(function(d){ return '<tr data-row="1" title="Source: ' + esc(d[9]) + '"><td><b>' + esc(d[0]) + '</b></td><td>' + esc(d[1]) + '<div class="small" style="color:var(--muted)">' + d[2] + ' weight</div></td><td>' + stat2(d) + '</td><td>' + ep(d) + '</td><td>' + d9dash(d[6]) + '</td><td>' + d9dash(esc(d[8])) + '</td></tr>'; }).join('') + '</table></div>';
    root.innerHTML = '<div class="wh">&#9776; Model atlas: the models on this page, with filters</div><div class="wb">' + fl + '<p class="small" style="margin:6px 0"><b class="d9cnt">' + rows.length + ' of ' + D.length + ' models</b>. Hover a row for its source. A dash means the value was not read for this page.</p>' + body + '</div>' +
      '<div class="wf">From the Bedrock model cards, the lifecycle pages and the Claude models overview, read 2026-12-22. Legacy dates are for the main commercial Regions. Not listed because their cards were not read: MiniMax M2.5, GLM 5.x, Grok, Nemotron 3.</div>';
    $$('[data-f]', root).forEach(function(b){ b.onclick = function(){ var p = b.getAttribute('data-f').split(':'); sel[p[0]] = p[1]; draw(); }; });
  }
  draw();
  window.addEventListener('resize', function(){ var n = root.clientWidth > 0 && root.clientWidth < 640; if (n !== narrow) draw(); });
})();

/* ---------- Where each model runs: one agent, many doors ---------- */
Arch('dg-d9where', {
  title:'Where the model call goes', w:960, h:420,
  slots:{src:{t:'Model source', def:'rt', opts:[{k:'rt', t:'Bedrock runtime', tip:'AWS processes; Guardrails, CRIS'}, {k:'mt', t:'Bedrock mantle', tip:'AWS processes; server tools, no Guardrails'}, {k:'cpoa', t:'Claude Platform on AWS', tip:'Anthropic processes; AWS IAM and billing'}, {k:'prov', t:'Provider API', tip:'Provider processes; API key over the internet'}, {k:'sm', t:'SageMaker AI endpoint', tip:'You run the model on managed endpoints'}, {k:'eks', t:'Self-host on EKS (vLLM)', tip:'You run the GPUs'}]}},
  build:function(sel){
    var k = sel.src, ext = k === 'cpoa' || k === 'prov', prov = k === 'prov';
    var S = {rt:{ic:'bedrock', t:'bedrock-runtime', s:'AWS processes'}, mt:{ic:'bedrock', t:'bedrock-mantle', s:'AWS processes'}, cpoa:{ab:'CPA', col:'#d97757', t:'Claude Platform', s:'Anthropic processes'}, prov:{ab:'API', col:'#7d8998', t:'Provider API', s:'provider processes'}, sm:{ic:'sagemaker', t:'SageMaker AI', s:'you run the model'}, eks:{ic:'eks', t:'Amazon EKS', s:'you run the GPUs'}}[k];
    S.id = 'src'; S.slot = 'src'; S.x = ext ? 830 : (k === 'eks' ? 490 : 540); S.y = 170;
    var nodes = [
      {id:'user', x:25, y:170, ic:'user', t:'User'},
      {id:'ag', x:170, y:170, ic:'agentcore', t:'Agent', s:'AgentCore Runtime'},
      prov ? {id:'iam', x:170, y:300, ic:'secrets', t:'Secrets Manager', s:'provider API key'} : {id:'iam', x:170, y:300, ic:'iam', t:'IAM'},
      {id:'gw', x:330, y:170, ab:'GW', col:'#e7157b', t:'Gateway', s:'Deep dive D', dim:true},
      {id:'ct', x:540, y:300, ic:'cloudtrail', t:'CloudTrail', dim:prov}, S
    ];
    if (k === 'cpoa') nodes.push({id:'mk', x:540, y:80, ic:'marketplace', t:'Marketplace', s:'billing'});
    if (k === 'eks') nodes.push({id:'vl', x:610, y:170, ab:'vLLM', col:'#30a2ff', t:'vLLM on', s:'GPU nodes'});
    if (prov) nodes.push({id:'pl', x:830, y:300, ab:'LOG', col:'#7d8998', t:'Provider logs'});
    var lbl = {rt:'runtime', mt:'mantle', cpoa:'Claude Platform', prov:'HTTPS + key', sm:'endpoint', eks:'vLLM API'}[k];
    var edges = [
      {a:'user', b:'ag', n:1},
      {a:'ag', b:'iam', n:2, k:'token', pts:[[138, 196], [138, 326]], lp:[138, 284]},
      {a:'ag', b:'src', n:3, t:lbl, lp:[402, 186]}
    ];
    if (prov) edges.push({a:'src', b:'pl', n:4, k:'log', pts:[[910, 196], [910, 326]], lp:[910, 262]});
    else if (k === 'cpoa') edges.push({a:'src', b:'ct', n:4, k:'log', pts:[[910, 196], [910, 326]], lp:[910, 262]});
    else if (k === 'eks') edges.push({a:'src', b:'ct', n:4, k:'log', pts:[[455, 196], [455, 326]], lp:[455, 300]});
    else edges.push({a:'src', b:'ct', n:4, k:'log', pts:[[640, 196], [640, 326]], lp:[640, 262]});
    if (k === 'cpoa') edges.push({a:'src', b:'mk', k:'token'});
    var groups = [{x:100, y:20, w:620, h:385, t:'AWS Cloud', k:'cloud'}, {x:120, y:48, w:585, h:345, t:'Region', k:'region'}];
    if (k === 'sm' || k === 'eks') groups.push({x:440, y:118, w:250, h:162, t:'Your VPC', k:'vpc'});
    if (ext) groups.push({x:740, y:20, w:208, h:385, t:k === 'cpoa' ? 'Anthropic-operated' : 'Internet', k:'ext'});
    var s2 = {rt:'The agent signs with its IAM role (SigV4) or a short-term Bedrock API key.', mt:'The agent signs with its IAM role (SigV4) or a short-term Bedrock API key.', cpoa:'IAM auth, with outbound web identity federation, to <code>aws-external-anthropic.{region}.api.aws</code>.', prov:'A provider API key from Secrets Manager.', sm:'IAM inside your VPC; you choose the auth in front of the model server.', eks:'IAM inside your VPC; you choose the auth in front of the model server.'}[k];
    var s4 = prov ? 'Outside AWS: the provider\'s logs, not CloudTrail.' : 'CloudTrail records the call.';
    var notes = {
      rt:'AWS processes the data. Bedrock IDs and CRIS profiles (Opus 5.6: us. and global. only). Guardrails, Knowledge Bases, application inference profiles. Lifecycle from the Bedrock card.',
      mt:'AWS processes. Responses, Chat Completions, Messages; server-side tools, background Responses, Projects; no Guardrails, no CRIS. Gemma 4 lives only here; Opus and Sonnet 5.6 are not here.',
      cpoa:'Anthropic processes. Claude API model IDs (<code>claude-opus-5-6</code>), Anthropic features the same day, Anthropic\'s retirement dates. Billing through AWS Marketplace.',
      prov:'The provider processes. Newest features first; separate terms and keys; traffic leaves AWS.',
      sm:'You run the model on SageMaker AI endpoints (JumpStart public or proprietary models). Your capacity and scaling.',
      eks:'You run open weights with vLLM on GPU nodes in your VPC: nothing leaves your network and the model never hits a Bedrock EOL, but you own GPUs, scaling and patching.'
    }[k];
    return {groups:groups, nodes:nodes, edges:edges, notes:[notes, 'The Gateway tile is dimmed: one agent can use several doors through a gateway or the framework\'s provider layer (Deep dive D).'],
      steps:['A user request reaches the agent.', s2, 'The agent calls the model through the chosen door (' + esc(S.t) + ').', s4, notes]};
  }
});

/* ---------- Picking models for agent roles ---------- */
(function(){
  var root = document.getElementById('w-d9pick'); if (!root) return;
  root.classList.add('wid');
  /* eu: true / false / null (not verified); rt: on bedrock-runtime; c: [in, out] per 1M or null */
  var M = {
    opus:{t:'Claude Opus 5.6', door:'bedrock-runtime (us., global.)', open:false, eu:false, rt:true, c:[4, 20], cs:'Claude API list', warn:'Needs the aws_review retention mode'},
    fable:{t:'Claude Fable 5.2', door:'bedrock-runtime (us., global.)', open:false, eu:false, rt:true, c:[8, 40], cs:'Claude API list', warn:'2x the Opus 5.6 list price; needs aws_review'},
    sonnet:{t:'Claude Sonnet 5.6', door:'bedrock-runtime (us., in., global.)', open:false, eu:false, rt:true, c:[2, 10], cs:'Claude API list'},
    haiku:{t:'Claude Haiku 5.5', door:'bedrock-runtime or mantle (eu. profile)', open:false, eu:true, rt:true, c:[0.10, 0.50], cs:'Claude API list, from', warn:'No batch inference on Bedrock'},
    astra:{t:'GPT-6.3 Astra', door:'bedrock-runtime or mantle', open:false, eu:null, rt:true, c:null},
    sol62:{t:'GPT-6.2 Sol', door:'Bedrock (see the card)', open:false, eu:null, rt:true, c:null},
    luna:{t:'GPT-6 Luna', door:'Bedrock (see the card)', open:false, eu:null, rt:true, c:null},
    ergo:{t:'Ergo-1.0', door:'bedrock-runtime (us., global.)', open:true, eu:false, rt:true, c:[1, 3], cs:'Bedrock global', warn:'At least 45-day EOL notice; effort is fixed'},
    ml3:{t:'Mistral Large 3', door:'bedrock-runtime or mantle', open:true, eu:null, rt:true, c:null},
    ds32:{t:'DeepSeek V3.2', door:'bedrock-runtime or mantle', open:true, eu:null, rt:true, c:null, warn:'8K max output'},
    nova:{t:'Nova 2 Lite', door:'bedrock-runtime (us., eu., jp., global.)', open:false, eu:true, rt:true, c:null, warn:'No structured outputs'},
    oss:{t:'gpt-oss-120b', door:'bedrock-runtime or mantle', open:true, eu:null, rt:true, c:null, warn:'No Responses API on runtime'},
    gemma:{t:'Gemma 4 31B', door:'bedrock-mantle /openai/v1 only', open:true, eu:null, rt:false, c:null},
    qcn:{t:'Qwen3 Coder Next', door:'bedrock-runtime or mantle', open:true, eu:null, rt:true, c:null},
    kimi:{t:'Kimi K3.1 Pro - Highspeed', door:'bedrock-runtime', open:true, eu:null, rt:true, c:null, warn:'45-day EOL notice'},
    sonic:{t:'Nova 2.5 Sonic', door:'bedrock-runtime, InvokeModelWithBidirectionalStream', open:false, eu:null, rt:true, c:null},
    mme:{t:'Nova Multimodal Embeddings', door:'Bedrock', open:false, eu:null, rt:null, c:null},
    cohere:{t:'Cohere Embed v4', door:'Bedrock', open:false, eu:null, rt:null, c:null}
  };
  var ROLES = [
    ['lead', 'Lead / orchestrator', [['opus', 'Anthropic: start here for most workloads'], ['fable', 'When Opus 5.6 at higher effort still falls short'], ['astra', 'OpenAI\'s flagship for complex reasoning and coding'], ['ergo', 'Open weight, 1M context; lead only if your evals pass']], 'Gemini Carbon (Google)'],
    ['worker', 'Tool-heavy worker', [['sonnet', 'Fast workhorse for subagents'], ['ergo', '$1 / $3 global, ZDR, tools and structured outputs'], ['sol62', 'OpenAI: balance of intelligence and cost'], ['ml3', 'Open weight, 256K / 32K, text and image'], ['ds32', 'Open weight MoE, client tools']], 'Gemini Neon or Helium (Google)'],
    ['router', 'Router / classifier', [['haiku', 'Anthropic: classification, extraction, routing'], ['nova', 'Cheap multimodal steps'], ['luna', 'OpenAI: cost-sensitive, high-volume work'], ['oss', 'Open weight; reasoning low, medium or high'], ['gemma', 'Open weight, Apache 2.0']], 'Strands Decider models, self-hosted'],
    ['extract', 'Extraction to a schema', [['haiku', 'Structured outputs, eu. profile'], ['ergo', 'Structured outputs, ZDR'], ['sonnet', 'Strict tools'], ['nova', 'Cheap, but validate the JSON yourself']], 'A fine-tuned open model on SageMaker AI or EKS'],
    ['coding', 'Coding agent', [['opus', 'Long-running agentic coding'], ['ergo', 'Works with Codex, Kiro, OpenCode; Claude Code via LiteLLM'], ['qcn', 'Open weight coding model, 256K / 16K'], ['kimi', 'Open weight, 1M context, text and image']], 'Provider coding plans'],
    ['voice', 'Voice', [['sonic', 'Bidirectional speech stream; tool calling']], 'Gemini Live 1 (Google)'],
    ['embed', 'Embeddings', [['mme', 'Text, image and video in one vector space'], ['cohere', 'Third-party embeddings on Bedrock']], 'Open embedding models, self-hosted']
  ];
  var C = [['eu', 'EU data residency (eu. profile)'], ['open', 'Open weight required'], ['rt', 'Must use bedrock-runtime features (Guardrails, CRIS)'], ['cheap', 'Lowest cost']];
  var role = 'lead', on = {};
  function draw(){
    var R = ROLES.filter(function(r){ return r[0] === role; })[0], keepL = [], out = [];
    R[2].forEach(function(p){
      var m = M[p[0]], why = null;
      if (on.eu && m.eu !== true) why = m.eu === false ? 'no eu. profile on the card' : 'eu. profile not verified on this page';
      else if (on.open && !m.open) why = 'closed weight';
      else if (on.rt && m.rt !== true) why = m.rt === false ? 'not on bedrock-runtime' : 'endpoint not checked on this page';
      if (why) out.push(m.t + ': ' + why); else keepL.push({m:m, why:p[1]});
    });
    if (on.cheap) keepL.sort(function(a, b){ var x = a.m.c ? a.m.c[0] + a.m.c[1] : 1e9, y = b.m.c ? b.m.c[0] + b.m.c[1] : 1e9; return x - y; });
    var shown = keepL.slice(0, 3), more = keepL.slice(3);
    var res = shown.map(function(x){ var m = x.m; return '<div class="sugg"><b>' + esc(m.t) + '</b><span style="display:block">Door: ' + esc(m.door) + ' - ' + (m.open ? 'open weight' : 'closed weight') + '</span><span style="display:block">Why: ' + esc(x.why) + '</span><span style="display:block">Cost hint: ' + (m.c ? '$' + m.c[0].toFixed(2) + ' / $' + m.c[1].toFixed(2) + ' per 1M in / out (' + m.cs + ', as of Dec 2026)' : 'price not verified on this page') + '</span>' + (m.warn ? '<span style="display:block;color:var(--warn)">Watch: ' + esc(m.warn) + '</span>' : '') + '</div>'; }).join('');
    if (!shown.length) res = '<div class="sugg d9none"><b>No match on Bedrock</b><span>Consider self-hosting or another provider. Outside Bedrock: ' + esc(R[3]) + '.</span></div>';
    else res += '<p class="small" style="margin:6px 0">Outside Bedrock: ' + esc(R[3]) + '.</p>';
    if (more.length) res += '<p class="small" style="margin:6px 0">Also on the list: ' + more.map(function(x){ return esc(x.m.t); }).join(', ') + '.</p>';
    if (out.length) res += '<p class="small" style="margin:6px 0;color:var(--muted)">Filtered out: ' + out.map(esc).join('; ') + '.</p>';
    root.innerHTML = '<div class="wh">&#10148; Pick a role and constraints: starting-point models</div><div class="wb"><div class="small" style="font-weight:700;margin-bottom:4px">Role</div>' + d9tog('data-r', ROLES.map(function(r){ return [r[0], r[1]]; }), role) +
      '<div class="small" style="font-weight:700;margin:6px 0 4px">Constraints</div><div class="chk">' + C.map(function(c){ return '<label class="' + (on[c[0]] ? 'on' : '') + '"><input type="checkbox" data-k="' + c[0] + '"' + (on[c[0]] ? ' checked' : '') + '>' + esc(c[1]) + '</label>'; }).join('') + '</div><div class="sout" style="margin-top:12px">' + res + '</div></div>' +
      '<div class="wf">Starting points for your evals, not a ranking. Judge by cost per completed task. Filters apply in order: residency, open weight, runtime, then cost.</div>';
    $$('[data-r]', root).forEach(function(b){ b.onclick = function(){ role = b.getAttribute('data-r'); draw(); }; });
  }
  root.addEventListener('change', function(e){ var k = e.target.getAttribute && e.target.getAttribute('data-k'); if (!k) return; on[k] = e.target.checked; draw(); });
  draw();
})();

/* ---------- Lifecycle: migrating off a Legacy model ---------- */
(function(){
  var CUR = {k:'old'};
  var X = {
    old:{name:'Llama 4 Maverick 17B', id:'MODEL_ID=meta.llama4-maverick-17b-instruct-v1:0', cand:'Mistral Large 3', candNote:'candidate, not an AWS recommendation', from:'2026-09-10', to:'2027-04-20',
      marks:[['2026-09-30', 'Legacy', 'leg'], ['2026-12-22', 'today', 'now'], ['2027-03-30', 'EOL', 'eol']],
      diff:[['max output', '8K', '32K'], ['APIs', 'Converse and Invoke', 'also Chat Completions'], ['endpoints', 'runtime only', 'runtime and mantle'], ['input', 'text + image', 'text + image']],
      s1:'Legacy since 2026-09-30: new accounts blocked, idle access can lapse after 15 days, EOL 2027-03-30.', eol:'2027-03-30', after:'2027-03-31'},
    nw:{name:'Kimi K3', id:'MODEL_ID = Kimi K3 (ID from the card)', cand:'Kimi K3.1 Pro - Highspeed', candNote:'Active, also on the 45-day notice policy', from:'2026-09-10', to:'2027-02-10',
      marks:[['2026-09-18', 'launch', 'now'], ['2026-12-16', 'Legacy', 'leg'], ['2026-12-22', 'today', 'now'], ['2027-01-30', 'EOL', 'eol']],
      diff:[['status', 'Legacy 2026-12-16', 'Active'], ['context', '1M', '1M'], ['endpoints', 'runtime only', 'runtime only'], ['EOL notice', '45-day policy', 'at least 45 days']],
      s1:'Kimi K3: Legacy 2026-12-16, 89 days after launch; EOL 2027-01-30.', eol:'2027-01-30', after:'2027-01-31'}
  };
  function day(s){ return Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5; }
  var root = Anim('a-d9migrate', {
    title:'Migrating off a Legacy model, step by step',
    intro:'An agent still calls a Legacy model. Use the buttons to switch between the old policy (at least 6 months of Legacy) and the new 45-day policy. Press <b>Step</b>.',
    init:function(){ return {lit:0, inv:false, diff:false, ev:false, split:null, sw:false, eol:false}; },
    steps:[
      {get c(){ return X[CUR.k].s1; }, f:function(s){ s.lit = 1; }},
      {c:'Inventory every place the ID appears; confirm with invocation logs or CloudTrail which IDs are really called.', f:function(s){ s.inv = true; }},
      {c:'Compare the two cards: limits, APIs, endpoints, Regions, tiers and data terms.', f:function(s){ s.diff = true; }},
      {c:'Run your evaluation set on both: success rate, cost per completed task, latency. The numbers are yours; none are invented here.', f:function(s){ s.ev = true; }},
      {c:'Canary 5% behind a config flag (or shadow a copy of live traffic).', f:function(s){ s.split = 5; }},
      {c:'Switch by configuration with alarms on error rate and cost; keep the old ID as rollback until EOL.', f:function(s){ s.split = 100; s.sw = true; }},
      {get p(){ return 'What happens to a call to the old ID on ' + X[CUR.k].after + '?'; }, get c(){ return 'After ' + X[CUR.k].eol + ' nothing migrates for you: <b>calls to the old ID fail</b>. There is no automatic move to a newer model.'; }, f:function(s){ s.eol = true; }}
    ],
    render:function(s, el){
      var x = X[CUR.k], a = day(x.from), b = day(x.to);
      var tl = '<div style="position:relative;height:74px;margin:6px 14px 10px"><div style="position:absolute;left:0;right:0;top:36px;height:6px;border-radius:3px;background:var(--chipbg)"></div>' +
        x.marks.map(function(m, i){
          var p = ((day(m[0]) - a) / (b - a) * 100).toFixed(1), up = i % 2 === 0;
          var col = m[2] === 'leg' ? (s.lit ? '#e2680a' : '#7d8998') : (m[2] === 'eol' ? (s.eol ? '#c62f3c' : '#7d8998') : '#2d6be0');
          var txt = m[2] === 'eol' && s.eol ? 'EOL: calls fail' : m[1];
          return '<div style="position:absolute;left:' + p + '%;top:30px;width:14px;height:18px;margin-left:-7px;border-radius:4px;background:' + col + '"></div>' +
            '<div style="position:absolute;left:' + p + '%;' + (up ? 'top:0' : 'top:52px') + ';transform:translateX(-50%);white-space:nowrap;font-size:.74rem;line-height:1.2;text-align:center;color:' + col + ';font-weight:700">' + txt + ' <span style="font-weight:400;color:var(--muted)">' + m[0] + '</span></div>';
        }).join('') + '</div>';
      var cfgBox = '<div style="font-family:var(--mono);font-size:.78rem;padding:6px 8px;border-radius:6px;background:var(--chipbg);word-break:break-word">' + esc(s.sw ? 'MODEL_ID = ' + x.cand + ' (ID from the card)' : x.id) + '</div>';
      if (s.inv) cfgBox += '<div class="fade" style="margin-top:6px">' + ['agent config', 'env var', 'hard-coded string'].map(function(t){ return d9pill(t, s.sw ? '#159a5a' : '#e2680a'); }).join('') + '</div>';
      var diff = s.diff ? '<div class="fade"><p class="small" style="margin:0 0 4px"><b>' + esc(x.name) + '</b> &#8594; <b>' + esc(x.cand) + '</b> (' + esc(x.candNote) + ')</p>' + x.diff.map(function(d){ return '<div style="display:grid;grid-template-columns:minmax(0,6.5em) minmax(0,1fr);gap:6px;font-size:.8rem;padding:2px 0"><b>' + d[0] + '</b><span>' + esc(d[1]) + ' &#8594; ' + esc(d[2]) + '</span></div>'; }).join('') + '</div>' : '<p class="small">Card diff appears at step 3.</p>';
      var bar = function(){ return '<span style="display:inline-block;width:70px;height:10px;border-radius:5px;border:1px dashed var(--grey);background:var(--chipbg);vertical-align:middle"></span>'; };
      var ev = s.ev ? '<table class="t fade" style="margin:0;font-size:.8rem"><tr><th>Metric</th><th class="nw">old</th><th class="nw">new</th></tr>' + ['success rate', 'cost per completed task', 'p95 latency'].map(function(m){ return '<tr><td>' + m + '</td><td class="nw">' + bar() + '</td><td class="nw">' + bar() + '</td></tr>'; }).join('') + '</table><p class="small" style="margin:4px 0 0">Bars = your numbers.</p>' : '<p class="small">Scoreboard fills at step 4.</p>';
      var split = s.split == null ? '' : '<div class="fade" style="margin-top:8px"><div class="small"><b>Traffic</b> old ' + (100 - s.split) + '% / new ' + s.split + '%</div><div style="display:flex;height:14px;border-radius:7px;overflow:hidden;background:var(--chipbg)"><i style="width:' + (100 - s.split) + '%;background:#7d8998"></i><i style="width:' + s.split + '%;background:#159a5a"></i></div></div>';
      if (s.sw) split += '<div class="fade" style="display:flex;gap:8px;align-items:center;margin-top:8px;font-size:.82rem"><svg width="30" height="30" aria-hidden="true"><use href="#i-cloudwatch" width="30" height="30"/></svg><span>CloudWatch alarms on error rate and cost; old ID kept as rollback until ' + x.eol + '.</span></div>';
      el.innerHTML = d9tog('data-d9mig', [['old', 'Legacy (old policy, at least 6 months)'], ['nw', 'New policy (45-day notice)']], CUR.k) + tl +
        d9flex(d9box('Config: ' + esc(x.name), cfgBox + split, s.inv || s.sw), d9box('Card diff', diff, s.diff)) + '<div style="margin-top:10px">' + d9box('Offline evaluation', ev, s.ev) + '</div>';
    }
  });
  if (root) root.addEventListener('click', function(e){ var b = e.target.closest('[data-d9mig]'); if (!b) return; CUR.k = b.getAttribute('data-d9mig'); root._rerender(); });
})();
