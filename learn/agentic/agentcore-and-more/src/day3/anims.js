/* ===================== DAY 3 ANIMATIONS, DIAGRAMS, WIDGETS ===================== */
/* Helpers are prefixed d3 so they never clash with another day's file. */
var D3C = {o:'#e2680a', b:'#2d6be0', g:'#159a5a', s:'#5a6b86', r:'#e5484d', t:'#00a4a6', y:'#c27400'};
function d3pill(t, col, txt){ return '<span style="display:inline-block;background:' + col + ';color:' + (txt || '#fff') + ';font-weight:700;font-size:.74rem;padding:2px 7px;border-radius:5px;margin:1px 2px;white-space:nowrap">' + t + '</span>'; }
function d3row(a, b, on){ return '<div class="fade" style="display:flex;gap:8px;align-items:baseline;padding:3px 8px;margin:2px 0;border-radius:6px;font-size:.84rem;' + (on ? 'background:rgba(255,153,0,.16);outline:1px solid #ff9900' : 'background:var(--card)') + '">' + a + '<span style="flex:1;min-width:0;overflow-wrap:anywhere">' + b + '</span></div>'; }
function d3lanes(names, on){ return '<div class="lanes" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr))">' + names.map(function(n){ return '<div class="lane' + (on === n[0] || (Array.isArray(on) && on.indexOf(n[0]) >= 0) ? ' on' : '') + '">' + n[1] + '<small>' + n[2] + '</small></div>'; }).join('') + '</div>'; }
function d3meter(items){ return '<div class="meter" style="margin:6px 0">' + items.map(function(x){ return '<div>' + x[0] + ' <b' + (x[2] ? ' style="color:' + x[2] + '"' : '') + '>' + x[1] + '</b></div>'; }).join('') + '</div>'; }
(function(){
  var mk = function(id, col){ return '<marker id="' + id + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="' + col + '"/></marker>'; };
  document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + mk('d3mg', '#8a94a6') + mk('d3mo', D3C.o) + mk('d3mgr', D3C.g) + mk('d3mr', D3C.r) + '</defs></svg>');
})();
function d3bx(x, y, w, h, t, k, fs){
  var st = k === 'on' ? 'fill:var(--tint-o);stroke:' + D3C.o + ';stroke-width:2.2' : k === 'done' ? 'fill:var(--tint-g);stroke:' + D3C.g + ';stroke-width:1.6' : k === 'skip' ? 'fill:none;stroke:var(--muted);stroke-dasharray:4 3;opacity:.55' : k === 'bad' ? 'fill:var(--tint-r);stroke:' + D3C.r + ';stroke-width:2.2' : 'fill:var(--card);stroke:var(--pgb);stroke-width:1.2';
  var lines = String(t).split('\n'), f = fs || 11, s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" style="' + st + '"/>';
  lines.forEach(function(ln, i){ s += '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + f * 0.36 + (i - (lines.length - 1) / 2) * (f + 2)) + '" text-anchor="middle" font-size="' + f + '" style="fill:var(--ink)' + (k === 'skip' ? ';opacity:.6' : '') + '">' + esc(ln) + '</text>'; });
  return s;
}
function d3ar(x1, y1, x2, y2, k, lbl, lx, ly){
  var col = k === 'on' ? D3C.o : k === 'done' ? D3C.g : k === 'bad' ? D3C.r : '#8a94a6', m = k === 'on' ? 'd3mo' : k === 'done' ? 'd3mgr' : k === 'bad' ? 'd3mr' : 'd3mg';
  var s = '<path d="M' + x1 + ',' + y1 + ' L' + x2 + ',' + y2 + '" fill="none" stroke="' + col + '" stroke-width="' + (k === 'on' ? 2.4 : 1.5) + '"' + (k === 'dash' ? ' stroke-dasharray="5 4"' : '') + ' marker-end="url(#' + m + ')"/>';
  if (lbl) s += '<text x="' + (lx != null ? lx : (x1 + x2) / 2) + '" y="' + (ly != null ? ly : (y1 + y2) / 2 - 4) + '" text-anchor="middle" font-size="9.5" style="fill:var(--muted)">' + esc(lbl) + '</text>';
  return s;
}
function d3svg(w, h, inner, minw){ return '<div style="overflow-x:auto"><svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;min-width:' + (minw || 0) + 'px;height:auto;display:block" role="img">' + inner + '</svg></div>'; }

/* ---------- d3s1: one agent or many? ---------- */
Chooser('w-oneormany', 'One agent or many?', {
  start:{q:'Have you measured one agent (best model, good tools, a clear prompt) on about 20 real tasks?', o:[['Not yet', 'measure'], ['Yes, and it falls short', 'why']]},
  measure:{r:'<b>Measure first.</b> Build the single agent, write about 20 real queries with checkable answers, and score them (Anthropic saw one prompt change move success from 30% to 80% at this size). Most gaps close with better tools, tool descriptions and prompts, not more agents.'},
  why:{q:'Where does the single agent fall short?', o:[['Breadth: many independent searches or sources', 'breadth'], ['One prompt juggles several roles and overlapping tools', 'roles'], ['Tool output floods the context', 'ctx'], ['The steps are always the same, with checks', 'fixed'], ['It edits code or shared records in many places', 'write']]},
  breadth:{q:'Is a good answer worth roughly 15x the tokens of a chat reply?', o:[['Yes', 'fan'], ['No', 'cheap']]},
  fan:{r:'<b>Orchestrator-workers with read-only subagents.</b> A lead plans and sends 3-5 parallel subagents detailed briefs; each returns a condensed result. In Strands: agents as tools, or the vended <code>graph</code> tool. Cap subagents per query and set limits per subagent (<a href="#d3s7">Case study: a research system</a>).'},
  cheap:{r:'<b>Stay single.</b> Use parallel tool calls inside one agent (Strands runs them concurrently), a cheaper worker model for bulk steps (Day 1), and prompt caching. Revisit when the value per task rises.'},
  roles:{r:'<b>Split by role.</b> If each request has one type, a router (workflow) is cheapest. If one conversation needs several experts, keep one supervisor and call specialists as tools so the voice stays consistent (<a href="#d3s4">Strands: agents as tools</a>).'},
  ctx:{r:'<b>Isolate the noisy sub-task.</b> Move it into a subagent with a clean context that returns a 1,000-2,000-token summary, or compact and clear old tool results (<a href="#d3s9">Long-running and durable agents</a>).'},
  fixed:{r:'<b>This is a workflow, not a team.</b> Write the steps in code or a Strands Graph with conditional edges and plain-code nodes for the checks (<a href="#d3s6">Strands: Graph and Workflow</a>). No agent needs to decide the order.'},
  write:{r:'<b>Keep one writer.</b> Cognition\'s two principles: share full context, and remember that actions carry implicit decisions. Let helpers research or review; let one agent make the changes, with tests as its verifier.'}
});

Calc('w-tokx', {
  title:'Token bill: chat vs single agent vs multi-agent (simulator)',
  inputs:[{k:'tok', t:'Tokens in one chat-style reply (input + output)', min:500, max:20000, step:500, v:4000},
    {k:'price', t:'Blended price, USD per 1M tokens', min:0.5, max:30, step:0.5, v:6, d:1},
    {k:'n', t:'Tasks per month', min:1000, max:500000, step:1000, v:20000},
    {k:'val', t:'Value of one good answer, USD', min:0.1, max:50, step:0.1, v:3, d:1}],
  out:function(v){
    var c1 = v.tok * v.price / 1e6, a = c1 * 4, m = c1 * 15, ratio = v.val / m;
    return '<div class="kpis"><div><b>$' + fmt(c1, 4) + '</b><span>chat, per task</span></div><div><b>$' + fmt(a, 4) + '</b><span>single agent (about 4x)</span></div><div><b>$' + fmt(m, 4) + '</b><span>multi-agent (about 15x)</span></div><div><b>$' + fmt(m * v.n, 0) + '</b><span>multi-agent per month</span></div><div><b>' + fmt(ratio, 1) + 'x</b><span>value / multi-agent cost per task</span></div></div>' +
      (ratio < 3 ? '<div class="callout mis" style="margin-top:10px"><b class="h">Thin margin</b>The answer is worth less than 3x its multi-agent token cost. Stay single, or reserve multi-agent for the hardest requests.</div>' : '<div class="callout tip" style="margin-top:10px"><b class="h">The value can carry it</b>Now check the quality gain on your eval set: the multiplier is only worth paying if multi-agent actually scores higher on these tasks.</div>');
  },
  foot:'Simulator. Formula: chat cost = tokens x price / 1,000,000; agent = 4x and multi-agent = 15x chat (Anthropic\'s measured averages for its research system). Ignores caching, which lowers repeated input cost, and model mix.'
});

/* ---------- d3s2: workflow pattern gallery ---------- */
(function(){
  var P = [
    {k:'chain', t:'Prompt chaining', u:'Fixed steps; code gates between them', d:function(on){ var k = on ? 'on' : ''; return d3bx(4, 44, 36, 28, 'in') + d3ar(40, 58, 52, 58, k) + d3bx(52, 44, 48, 28, 'call 1', k) + d3ar(100, 58, 112, 58, k) + d3bx(112, 44, 44, 28, 'gate', on ? 'done' : '') + d3ar(156, 58, 168, 58, k) + d3bx(168, 44, 48, 28, 'call 2', k) + d3ar(216, 58, 236, 58, k) + d3ar(134, 72, 134, 98, on ? 'bad' : '', 'fail: stop', 170, 100); }},
    {k:'route', t:'Routing', u:'Classify, then one specialist handles it', d:function(on){ var k = on ? 'on' : ''; return d3bx(4, 46, 34, 28, 'in') + d3ar(38, 60, 52, 60, k) + d3bx(52, 46, 56, 28, 'classify', k) + d3ar(108, 56, 148, 20, '') + d3ar(108, 60, 148, 60, k) + d3ar(108, 64, 148, 100, '') + d3bx(148, 8, 88, 24, 'small model') + d3bx(148, 48, 88, 24, 'refunds', on ? 'done' : '') + d3bx(148, 88, 88, 24, 'tech support'); }},
    {k:'par', t:'Parallelization', u:'Sectioning (split) or voting (repeat)', d:function(on){ var k = on ? 'on' : ''; return d3bx(4, 46, 30, 28, 'in') + d3ar(34, 56, 62, 20, k) + d3ar(34, 60, 62, 60, k) + d3ar(34, 64, 62, 100, k) + d3bx(62, 8, 70, 24, 'part A', k) + d3bx(62, 48, 70, 24, 'part B', k) + d3bx(62, 88, 70, 24, 'guardrail', k) + d3ar(132, 20, 160, 56, '') + d3ar(132, 60, 160, 60, '') + d3ar(132, 100, 160, 64, '') + d3bx(160, 46, 76, 28, 'aggregate', on ? 'done' : ''); }},
    {k:'orch', t:'Orchestrator-workers', u:'The lead decides the sub-tasks at run time', d:function(on){ var k = on ? 'on' : ''; return d3bx(70, 4, 100, 28, 'orchestrator', k) + d3ar(100, 32, 36, 62, k) + d3ar(115, 32, 100, 62, k) + d3ar(130, 32, 164, 62, k) + d3ar(140, 32, 214, 62, '') + d3bx(10, 62, 52, 24, 'worker', on ? 'done' : '') + d3bx(74, 62, 52, 24, 'worker', on ? 'done' : '') + d3bx(138, 62, 52, 24, 'worker', on ? 'done' : '') + d3bx(200, 62, 34, 24, '?', 'skip') + '<text x="120" y="108" text-anchor="middle" font-size="9.5" style="fill:var(--muted)">how many and which: decided per request</text>'; }},
    {k:'eval', t:'Evaluator-optimizer', u:'Generate, critique, repeat with a cap', d:function(on){ var k = on ? 'on' : ''; return d3bx(14, 40, 78, 30, 'generator', k) + d3bx(146, 40, 80, 30, 'evaluator', on ? 'done' : '') + d3ar(92, 48, 146, 48, k, 'draft', 119, 42) + d3ar(146, 64, 92, 64, k, 'feedback', 119, 80) + d3ar(186, 70, 186, 104, '', 'pass: out', 214, 98) + '<text x="120" y="20" text-anchor="middle" font-size="10" font-weight="700" style="fill:' + (on ? D3C.o : 'var(--muted)') + '">round 2 of max 3</text>'; }},
    {k:'agent', t:'Autonomous agent', u:'Tools in a loop until done or a limit', d:function(on){ var k = on ? 'on' : ''; return d3bx(18, 40, 74, 30, 'model', k) + d3bx(148, 40, 74, 30, 'tools', k) + d3ar(92, 48, 148, 48, k, 'tool_use', 120, 42) + d3ar(148, 64, 92, 64, k, 'result', 120, 80) + d3ar(55, 70, 55, 100, on ? 'done' : '', 'stop: end_turn or limit', 120, 108); }}
  ];
  Anim('a-patterns', {
    title:'Pattern gallery: five workflows and the agent',
    intro:'Six small flows from Anthropic\'s "Building effective agents". Grey boxes are model calls or tools; the orange path is the one this example takes. Press <b>Step</b>.',
    init:function(){ return {n:0}; },
    steps:[
      {c:'<b>Prompt chaining.</b> Call 1 writes an outline; a check in <b>code</b> (the gate) stops the chain if it is too short; call 2 writes the post. Each call does one easy job.', f:function(s){ s.n = 1; }},
      {p:'A support desk gets simple FAQ questions, refund requests and technical issues. Which pattern sends each to the right handler?', c:'<b>Routing.</b> One cheap classification call, then a specialist prompt or a smaller model. Anthropic\'s example sends easy questions to a small model.', f:function(s){ s.n = 2; }},
      {c:'<b>Parallelization.</b> Sectioning runs independent parts at once; here one branch is a separate guardrail check, which works better than asking one call to answer and screen. Voting would run the same task several times and combine.', f:function(s){ s.n = 3; }},
      {p:'A code change must touch an unknown number of files. Can you draw the branches in advance?', c:'No, so <b>orchestrator-workers</b>: the lead decides at run time which sub-tasks exist and delegates each one. This is the shape of most multi-agent systems.', f:function(s){ s.n = 4; }},
      {c:'<b>Evaluator-optimizer.</b> A generator drafts, an evaluator scores it against written criteria, and the loop repeats with a hard cap (3 rounds here). Without criteria and a cap it can loop forever.', f:function(s){ s.n = 5; }},
      {c:'<b>The autonomous agent</b>: tools in a loop, grounded in tool results, stopped by <code>end_turn</code> or a limit in code. Use it only when the steps cannot be known in advance.', f:function(s){ s.n = 6; }}
    ],
    render:function(s, el){
      el.innerHTML = '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px">' + P.map(function(p, i){
        var shown = i < s.n, on = i === s.n - 1;
        return '<div' + (on ? ' class="fade"' : '') + ' style="border:' + (on ? '2px solid ' + D3C.o : '1px solid var(--line2)') + ';border-radius:10px;padding:8px;background:var(--card);opacity:' + (shown ? 1 : 0.35) + '"><div style="font-weight:700;font-size:.86rem">' + (i + 1) + '. ' + p.t + '</div><div class="small" style="color:var(--muted)">' + p.u + '</div>' + d3svg(240, 116, shown ? p.d(on) : '<text x="120" y="60" text-anchor="middle" font-size="11" style="fill:var(--muted)">step to reveal</text>') + '</div>';
      }).join('') + '</div>';
    }
  });
})();

/* ---------- d3s3: one task, three architectures ---------- */
(function(){
  var M = 'model', T = 'tool', K = 'code';
  var RUNS = {
    sup:{t:'Supervisor (agents as tools)', who:'supervisor', rows:[[M,'supervisor: call order_agent("status of order 123")'],[M,'order_agent: call get_order'],[T,'get_order -> delivered 12 days ago, $49'],[M,'order_agent: "delivered 12 days ago"'],[M,'supervisor: call refund_policy("delivered 12 days ago, damaged")'],[M,'refund_agent: call get_policy'],[T,'get_policy -> 30-day window, damage = full refund'],[M,'refund_agent: "eligible for a full refund"'],[M,'supervisor: answers the customer']]},
    hand:{t:'Handoffs (swarm)', who:'refund_agent', rows:[[M,'triage: handoff_to_agent("order_agent")'],[M,'order_agent: call get_order'],[T,'get_order -> delivered 12 days ago, $49'],[M,'order_agent: handoff_to_agent("refund_agent", context)'],[M,'refund_agent: call get_policy'],[T,'get_policy -> 30-day window'],[M,'refund_agent: answers the customer']]},
    graph:{t:'Graph with code nodes', who:'reply node', rows:[[M,'classify node: "refund request, order 123"'],[K,'lookup node (code): get_order'],[K,'policy node (code): 12 &lt;= 30 days, damaged'],[M,'reply node: answers the customer']]}
  };
  var COL = {model:D3C.o, tool:D3C.g, code:D3C.b};
  function col(key, s){
    var r = RUNS[key], shown = s[key], n = shown ? r.rows.length : 0, mc = r.rows.filter(function(x){ return x[0] === M; }).length;
    return '<div style="border:1px solid var(--line2);border-radius:10px;padding:8px;background:var(--card);min-width:0"><div style="font-weight:700;font-size:.86rem;margin-bottom:4px">' + r.t + '</div>' +
      (shown ? r.rows.map(function(x, i){ return d3row(d3pill(x[0], COL[x[0]]), x[1], s.last === key && i === n - 1); }).join('') + d3meter([['model calls', mc, D3C.o], ['talks to user', r.who]]) : '<p class="small">Not run yet.</p>') + '</div>';
  }
  Anim('a-arch3', {
    title:'One task, three architectures: "Order 123 arrived broken. Can I get a refund?"',
    intro:'The same request through a supervisor, a handoff swarm and a graph. Orange rows are model calls, green tool calls, blue plain code. Counts come from this illustrative trace; LangChain\'s measured numbers are in the table below. Press <b>Step</b>.',
    init:function(){ return {}; },
    steps:[
      {p:'Before running: which design will use the most model calls, and why?', c:'<b>Supervisor</b>: 7 model calls. The supervisor calls the model before and after every specialist, and it re-words their answers so the customer hears one voice.', f:function(s){ s.sup = true; s.last = 'sup'; }},
      {c:'<b>Handoffs</b>: 5 model calls. Each agent passes control on with context; the refund agent, which ends up holding the conversation, answers the customer directly.', f:function(s){ s.hand = true; s.last = 'hand'; }},
      {p:'In the graph, the lookup and the 30-day policy check are fixed rules. Do they need a model?', c:'No. As plain-code nodes they cost nothing and never improvise: <b>2 model calls</b> in total (classify and reply). The trade: the path is fixed, so an unusual request needs its own edge.', f:function(s){ s.graph = true; s.last = 'graph'; }},
      {c:'Pick by control, not by count: a supervisor for one consistent voice, handoffs when the expert should take over, a graph when the steps are known. Hybrids are normal: a graph whose reply node is a supervisor.', f:function(s){ s.last = ''; s.done = true; }}
    ],
    render:function(s, el){
      el.innerHTML = '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px">' + col('sup', s) + col('hand', s) + col('graph', s) + '</div>' +
        (s.done ? '<div class="callout tip fade" style="margin-top:10px"><b class="h">What changes with each choice</b>Supervisor: most calls, one voice, specialists isolated. Handoffs: fewer calls, the voice moves, watch for ping-pong. Graph: fewest calls, auditable, rigid.</div>' : '');
    }
  });
})();

/* ---------- d3s4: agents as tools ---------- */
Anim('a-astool', {
  title:'An orchestrator calls three specialist agents as tools',
  intro:'<code>support</code> has three agent tools: <code>order_agent</code>, <code>shipping_agent</code> and <code>refund_policy</code>. The customer: "Order 123 arrived broken. Refund, and when can a replacement ship?" Press <b>Step</b>.',
  init:function(){ return {on:'orch', ctx:{}, turns:0, sub:0, rows:[]}; },
  steps:[
    {c:'Turn 1: the orchestrator reads the three tool descriptions (that is all it knows about each specialist) and plans.', f:function(s){ s.turns = 1; s.rows.push(['orch', 'reads descriptions; plans two lookups']); }},
    {p:'The model asks for order_agent and shipping_agent in the same response. Do they run one after the other?', c:'No. Agent tools are tools, and Strands runs a turn\'s tool calls <b>concurrently</b> by default, so both specialists work at the same time.', f:function(s){ s.on = ['ord', 'shp']; s.rows.push(['ord', 'order_agent: own loop, calls get_order']); s.rows.push(['shp', 'shipping_agent: own loop, calls get_stock']); s.ctx.ord = '"Status, amount and delivery date of order 123"'; s.ctx.shp = '"Earliest ship date for a replacement of SKU A-77"'; s.sub = 4; }},
    {c:'Each specialist sees <b>only the input string</b> the orchestrator wrote, in a fresh conversation (<code>preserve_context=False</code>). Its turns and tokens do <b>not</b> count against <code>support</code>\'s <code>limits</code> in Python.', f:function(s){ s.iso = true; }},
    {c:'Turn 2: the results come back as tool results. The orchestrator writes a full brief for the policy check, including the facts it just learned.', f:function(s){ s.turns = 2; s.on = 'pol'; s.rows.push(['pol', 'refund_policy: checks the 30-day rule']); s.ctx.pol = '"Order 123, delivered 12 days ago, $49, arrived damaged. Is a full refund allowed? Answer yes/no + rule."'; s.sub = 6; }},
    {c:'Turn 3: the orchestrator combines the answers and replies in one voice: refund approved under the 30-day rule, replacement ships Thursday.', f:function(s){ s.turns = 3; s.on = 'user'; s.rows.push(['orch', 'answers the customer']); }},
    {c:'Variation: <code>billing.as_tool(delegate=True)</code>. The specialist\'s answer goes straight to the user and the orchestrator skips its final model call. It must be the only tool called in that turn.', f:function(s){ s.dele = true; }}
  ],
  render:function(s, el){
    var html = d3lanes([['user','Customer','asks, gets one answer'],['orch','support','orchestrator'],['ord','order_agent','tool 1'],['shp','shipping_agent','tool 2'],['pol','refund_policy','tool 3']], s.on);
    html += '<div class="two"><div><div class="small" style="font-weight:700;margin-bottom:4px">What happened</div>' + (s.rows.length ? s.rows.map(function(r, i){ return d3row(d3pill(r[0], r[0] === 'orch' ? D3C.o : D3C.b), esc(r[1]), i >= s.rows.length - 2 && !s.dele); }).join('') : '<p class="small">Nothing yet.</p>') + '</div>';
    html += '<div><div class="small" style="font-weight:700;margin-bottom:4px">What each specialist receives</div>' + (Object.keys(s.ctx).length ? Object.keys(s.ctx).map(function(k){ return d3row(d3pill(k, D3C.b), '<code>input=' + esc(s.ctx[k]) + '</code>', false); }).join('') : '<p class="small">-</p>') +
      d3meter([['support turns', s.turns + ' / 8'], ['specialist turns (separate)', s.sub, s.iso ? D3C.r : null]]) +
      (s.iso ? '<p class="small fade">Not in the input: the customer\'s earlier messages, the orchestrator\'s system prompt, the other specialists\' results.</p>' : '') +
      (s.dele ? '<div class="callout tip fade"><b class="h">delegate=True</b>Saves one orchestrator call and keeps compliance-reviewed or structured output unchanged; loses the chance to combine or check it.</div>' : '') + '</div></div>';
    el.innerHTML = html;
  }
});

/* ---------- d3s5: swarm handoffs and ping-pong ---------- */
(function(){
  var AG = [['researcher', D3C.b], ['architect', D3C.t], ['coder', D3C.o], ['reviewer', D3C.g]];
  var CC = {researcher:D3C.b, architect:D3C.t, coder:D3C.o, reviewer:D3C.g};
  var CTX = 'Handoff Message: Requirements are ready; design the API.\n\nUser Request: Design and implement a simple REST API for a todo app\n\nPrevious agents who worked on this: researcher\n\nShared knowledge from previous agents:\n- researcher: {"entities": ["todo"], "auth": "API key", "endpoints": 4}\n\nOther agents available for collaboration:\nAgent name: coder. Agent description: Writes the code.\nAgent name: reviewer. Agent description: Reviews code and gives the final answer.';
  Anim('a-swarm', {
    title:'A Swarm: four handoffs, then a ping-pong run with and without detection',
    intro:'<code>Swarm([coder, researcher, reviewer, architect], entry_point=researcher)</code> with the Python defaults. Counters show the limits. Press <b>Step</b>.',
    init:function(){ return {hist:[], know:[], ho:0, clock:0, status:'-', det:'off (window 0)', card:false, run:1}; },
    steps:[
      {c:'The task goes to the <b>entry point</b>, <code>researcher</code>. Every agent was given the injected <code>handoff_to_agent</code> tool.', f:function(s){ s.hist = ['researcher']; s.clock = 45; s.status = 'EXECUTING'; }},
      {c:'<code>researcher</code> calls <code>handoff_to_agent("architect", "Requirements are ready; design the API.", {"endpoints": 4, ...})</code>. Its contribution joins the shared knowledge.', f:function(s){ s.hist.push('architect'); s.ho = 1; s.clock = 95; s.know.push(['researcher', '{"entities": ["todo"], "auth": "API key", "endpoints": 4}']); }},
      {p:'What does architect receive, besides the handoff message?', c:'A formatted context: the original request, the chain of agents so far, the shared knowledge, and the other agents with their <b>descriptions</b> (that is how it chooses whom to call next).', f:function(s){ s.card = true; }},
      {c:'<code>architect</code> hands off to <code>coder</code>, and <code>coder</code> to <code>reviewer</code>, each adding to the shared knowledge.', f:function(s){ s.card = false; s.hist.push('coder', 'reviewer'); s.ho = 3; s.clock = 310; s.know.push(['architect', '{"routes": ["GET /todos", "POST /todos", ...]}'], ['coder', '{"files": ["app.py", "test_app.py"]}']); }},
      {c:'<code>reviewer</code> answers <b>without</b> calling the handoff tool, so the swarm ends: <code>status COMPLETED</code>, <code>node_history</code> of 4, <code>accumulated_usage</code> across all agents.', f:function(s){ s.status = 'COMPLETED'; s.clock = 380; }},
      {p:'Run 2: the reviewer keeps rejecting and the coder keeps resubmitting. Ping-pong detection is off by default. What stops it?', c:'Only the caps: the run continues to about 20 agent executions (<code>max_handoffs</code> 20, <code>max_iterations</code> 20) or 900 s, then returns <b>FAILED</b>. Every one of those calls was paid for.', f:function(s){ s.run = 2; s.know = []; s.hist = ['researcher', 'architect', 'coder', 'reviewer']; for (var i = 0; i < 16; i++) s.hist.push(i % 2 ? 'reviewer' : 'coder'); s.ho = 19; s.clock = 900; s.status = 'FAILED (limit)'; }},
      {c:'Run 3 with <code>repetitive_handoff_detection_window=8</code> and <code>min_unique_agents=3</code>: once the last 8 agents include fewer than 3 different ones (here after the 10th), the swarm stops with <b>FAILED</b> and a repetitive-handoff reason, at half the cost.', f:function(s){ s.run = 3; s.hist = ['researcher', 'architect', 'coder', 'reviewer', 'coder', 'reviewer', 'coder', 'reviewer', 'coder', 'reviewer']; s.ho = 9; s.clock = 470; s.det = 'window 8, min 3'; s.status = 'FAILED (repetitive handoff)'; s.win = true; }}
    ],
    render:function(s, el){
      var cur = s.hist[s.hist.length - 1];
      var html = '<div class="lanes" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr))">' + AG.map(function(a){ return '<div class="lane' + (a[0] === cur && s.status === 'EXECUTING' ? ' on' : '') + '" style="border-top:4px solid ' + a[1] + '">' + a[0] + '<small>' + (a[0] === 'researcher' ? 'entry point' : 'peer') + '</small></div>'; }).join('') + '</div>';
      html += '<div class="small" style="font-weight:700;margin:6px 0 2px">node_history (run ' + s.run + ')</div><div style="line-height:1.9">' + (s.hist.length ? s.hist.map(function(h, i){ var inWin = s.win && i >= s.hist.length - 8; return '<span style="display:inline-block;margin:1px;padding:1px 6px;border-radius:5px;font-size:.74rem;font-weight:700;color:#fff;background:' + CC[h] + (inWin ? ';outline:2px solid ' + D3C.r : '') + '">' + (i + 1) + ' ' + h + '</span>'; }).join('') : '<span class="small">empty</span>') + '</div>';
      html += d3meter([['handoffs', s.ho + ' / 20', s.ho >= 19 ? D3C.r : null], ['iterations', s.hist.length + ' / 20'], ['clock', s.clock + ' s / 900'], ['ping-pong detection', s.det], ['status', s.status, /FAILED/.test(s.status) ? D3C.r : (s.status === 'COMPLETED' ? D3C.g : null)]]);
      if (s.card) html += msgCard('loc', 'What architect receives (Python formatted context)', 'swarm -> architect', CTX, null, 'fade');
      else if (s.know.length) html += '<div class="small" style="font-weight:700;margin:6px 0 2px">Shared knowledge</div>' + s.know.map(function(k, i){ return d3row(d3pill(k[0], CC[k[0]]), '<code>' + esc(k[1]) + '</code>', i === s.know.length - 1); }).join('');
      el.innerHTML = html;
    }
  });
})();

/* ---------- d3s6: Graph join semantics ---------- */
(function(){
  var N = {research:[20, 120], analysis:[200, 30], fact_check:[200, 120], deep_dive:[200, 210], verify:[380, 120], report:[540, 75]};
  var W = 110, H = 40;
  function graph(st){
    var c = function(id){ return [N[id][0] + W / 2, N[id][1] + H / 2]; };
    var e = function(a, b, k, lbl){ var A = c(a), B = c(b), x1 = N[a][0] + W, y1 = A[1], x2 = N[b][0], y2 = B[1]; return d3ar(x1, y1, x2, y2, k, lbl, lbl ? (x1 + x2) / 2 : null, lbl ? (y1 + y2) / 2 + 16 : null); };
    var ek = function(a, b){ var s1 = st[a], s2 = st[b]; return (s1 === 'done' && (s2 === 'on' || s2 === 'done' || s2 === 'bad')) ? (s2 === 'bad' ? 'bad' : 'done') : ''; };
    var s = e('research', 'analysis', ek('research', 'analysis')) + e('research', 'fact_check', ek('research', 'fact_check')) + d3ar(130, 140, 200, 230, st.deep_dive === 'skip' ? 'dash' : '', 'if tier == premium', 105, 212) + e('fact_check', 'verify', ek('fact_check', 'verify')) + e('analysis', 'report', ek('analysis', 'report')) + e('verify', 'report', ek('verify', 'report'));
    Object.keys(N).forEach(function(id){ s += d3bx(N[id][0], N[id][1], W, H, id, st[id] || '', 12); });
    return d3svg(670, 260, s, 520);
  }
  Anim('a-graph', {
    title:'A Graph with a conditional edge, a fan-out and a join: when does report run?',
    intro:'Edges as in the code above, called with <code>invocation_state={"tier": "free"}</code>. Orange = running, green = done, red = ran without all its inputs, dashed = condition false. Python runs nodes in batches. Press <b>Step</b>.',
    init:function(){ return {st:{}, log:[], mode:'Python (default OR)'}; },
    steps:[
      {c:'Batch 1: <code>research</code> is the entry point and receives the task.', f:function(s){ s.st = {research:'on'}; s.log = ['batch 1: research']; }},
      {c:'Batch 2: the edges out of <code>research</code> are checked. <code>premium_only</code> reads <code>invocation_state</code>: tier is "free", so <code>deep_dive</code> never runs. <code>analysis</code> and <code>fact_check</code> run in parallel.', f:function(s){ s.st = {research:'done', analysis:'on', fact_check:'on', deep_dive:'skip'}; s.log.push('batch 2: analysis, fact_check (deep_dive: condition false)'); }},
      {p:'Batch 2 is done. report has two parents: analysis (done) and verify (not started). Without the all_done condition, does Python run report now?', c:'<b>Yes.</b> Python uses OR semantics: a node fires when any incoming edge\'s source completes. Batch 3 runs <code>report</code> next to <code>verify</code>, so the report is written without the verified facts.', f:function(s){ s.st = {research:'done', analysis:'done', fact_check:'done', deep_dive:'skip', verify:'on', report:'bad'}; s.log.push('batch 3: verify, report (missing verify output)'); }},
      {c:'The same graph in <b>TypeScript</b> uses AND semantics: <code>report</code> waits until both <code>analysis</code> and <code>verify</code> are done, then runs with both outputs.', f:function(s){ s.mode = 'TypeScript (default AND)'; s.st = {research:'done', analysis:'done', fact_check:'done', deep_dive:'skip', verify:'done', report:'on'}; s.log = ['research', 'analysis + fact_check', 'verify', 'report (after both parents)']; }},
      {c:'Back in Python with <code>condition=all_done(["analysis", "verify"])</code> on both incoming edges: after batch 3 only <code>verify</code> has run; <code>report</code> runs in batch 4 with both inputs.', f:function(s){ s.mode = 'Python + all_done condition'; s.st = {research:'done', analysis:'done', fact_check:'done', deep_dive:'skip', verify:'done', report:'done'}; s.log = ['batch 1: research', 'batch 2: analysis, fact_check', 'batch 3: verify', 'batch 4: report']; s.done = true; }}
    ],
    render:function(s, el){
      el.innerHTML = graph(s.st) + '<div class="two"><div>' + d3meter([['semantics', s.mode], ['status', s.done ? 'COMPLETED' : (s.log.length ? 'EXECUTING' : '-')]]) + '</div><div><div class="small" style="font-weight:700;margin:6px 0 2px">execution order</div>' + (s.log.length ? s.log.map(function(l, i){ return d3row(d3pill(String(i + 1), D3C.s), esc(l), i === s.log.length - 1); }).join('') : '<p class="small">-</p>') + '</div></div>';
    }
  });
})();

/* ---------- d3s7: the research system run ---------- */
Anim('a-research', {
  title:'A research run: plan, parallel subagents, condensed results, judged answer',
  intro:'Anthropic\'s own example question: "Identify the board members of the companies in the Information Technology S&P 500." A single agent searched slowly in sequence and failed; the multi-agent system split the work. Press <b>Step</b>.',
  init:function(){ return {on:'lead', subs:0, tok:1, eff:-1, cards:[], judge:false}; },
  steps:[
    {c:'The lead (Opus 4 in Anthropic\'s system) uses extended thinking to plan: how complex is this, how many subagents, which tools. The effort rules in its prompt say this is <b>complex research</b>.', f:function(s){ s.eff = 2; s.tok = 2; }},
    {c:'It saves the plan to <b>memory</b>, so the plan survives if its own context later fills up and it has to start fresh.', f:function(s){ s.on = 'mem'; s.cards.push(['loc', 'Plan saved', 'lead -> memory', {plan:'split the companies into groups; one subagent per group; collect name, role, source URL'}, ['plan']]); }},
    {p:'The first briefs said only "find board members". What went wrong with briefs like that, and what must a brief contain?', c:'Vague briefs made subagents duplicate searches and leave gaps. Each brief needs an <b>objective, an output format, the tools and sources to use, and boundaries</b>.', f:function(s){ s.on = 'lead'; s.cards.push(['req', 'Brief to subagent 2', 'lead -> subagent', {objective:'Board members of companies 21-40 in the list', output:'JSON rows: company, name, role, source_url', tools:'web search; prefer company filings and investor pages', boundaries:'do not research companies outside 21-40; stop after 15 tool calls'}, ['objective','output','boundaries']]); }},
    {c:'Wave 1: <b>4 subagents in parallel</b>, each with its own context window, each running 3+ searches in parallel and thinking between results.', f:function(s){ s.on = 'subs'; s.subs = 4; s.tok = 9; }},
    {c:'Each returns a <b>condensed</b> result (a short list and its gaps) and writes the full table to a file store, passing back a reference instead of the whole thing.', f:function(s){ s.on = 'lead'; s.cards.push(['res', 'Subagent 2 returns', 'subagent -> lead', {found:'19 of 20 companies', missing:['company 33: proxy not published'], artifact:'s3://research-run-41/board-21-40.json'}, ['missing','artifact']]); }},
    {c:'The lead checks the gaps and starts a smaller <b>wave 2</b> for what is missing, then writes the answer with citations.', f:function(s){ s.on = 'subs'; s.subs = 6; s.tok = 15; }},
    {c:'An LLM judge scores the answer in <b>one call</b> against a rubric (factual accuracy, citation accuracy, completeness, source quality, tool efficiency): 0.0-1.0 plus pass/fail. Human testers still review samples.', f:function(s){ s.on = 'judge'; s.judge = true; }}
  ],
  render:function(s, el){
    var html = d3lanes([['lead','Lead agent','plans, delegates, writes'],['mem','Memory','plan, notes'],['subs','Subagents','parallel, own context'],['judge','LLM judge','rubric score']], s.on);
    var EFF = [['Simple fact', '1 agent, 3-10 tool calls'], ['Direct comparison', '2-4 subagents, 10-15 calls each'], ['Complex research', 'more than 10 subagents, divided clearly']];
    html += '<div class="two"><div><div class="small" style="font-weight:700;margin-bottom:4px">Effort rules in the lead\'s prompt</div>' + EFF.map(function(e, i){ return d3row(d3pill(e[0], i === s.eff ? D3C.o : D3C.s), e[1], i === s.eff); }).join('') +
      d3meter([['subagents started', s.subs], ['tokens vs a chat reply', '~' + s.tok + 'x', s.tok >= 15 ? D3C.r : null]]) +
      (s.judge ? '<div class="fade" style="margin-top:6px">' + [['factual accuracy', 0.9], ['citation accuracy', 0.85], ['completeness', 0.95], ['source quality', 0.8], ['tool efficiency', 0.7]].map(function(r){ return '<div style="display:grid;grid-template-columns:130px minmax(0,1fr) 36px;gap:6px;align-items:center;font-size:.8rem;margin:2px 0"><span>' + r[0] + '</span><div style="height:10px;background:var(--line2);border-radius:5px"><div style="height:10px;width:' + r[1] * 100 + '%;background:' + D3C.g + ';border-radius:5px"></div></div><b>' + r[1].toFixed(2) + '</b></div>'; }).join('') + '<div class="small"><b>pass</b> (example scores)</div></div>' : '') + '</div>';
    html += '<div>' + (s.cards.length ? s.cards.map(function(c, i){ return msgCard(c[0], c[1], c[2], c[3], c[4], i === s.cards.length - 1 ? 'hl fade' : 'dim'); }).join('') : '<p class="small">No messages yet.</p>') + '</div></div>';
    el.innerHTML = html;
  }
});

/* ---------- d3s7: the research system mapped onto AWS ---------- */
Arch('dg-research', {
  title:'One way to run a research system on AWS', w:960, h:470,
  slots:{sub:{t:'Subagents run as', def:'inproc', opts:[{k:'inproc', t:'Agents as tools in the same session', tip:'Strands agents in one Runtime session'}, {k:'a2a', t:'Separate runtimes over A2A', tip:'Each specialist is its own AgentCore Runtime'}, {k:'vgraph', t:'Vended graph tool (model builds a DAG)', tip:'Acyclic; root nodes run in parallel'}, {k:'fixed', t:'A fixed Graph built in code', tip:'Nodes are fixed at build time'}]}},
  build:function(sel){
    var k = sel.sub, a2a = k === 'a2a';
    var subLbl = {inproc:'subagent\n(agent tool)', a2a:'subagent\nruntime', vgraph:'graph node', fixed:'fixed node'}[k];
    var nodes = [
      {id:'u', x:30, y:190, ic:'user', t:'Analyst', s:'asks a question'},
      {id:'rt', x:250, y:190, ic:'agentcore', t:'Lead agent', s:'Strands Agent'},
      {id:'mem', x:430, y:370, ic:'agentcore', t:'AgentCore Memory', s:'research plan'},
      {id:'br', x:850, y:40, ic:'bedrock', t:'Amazon Bedrock', s:'Opus-class lead\nSonnet-class workers'},
      {id:'gw', x:850, y:190, ic:'agentcore', t:'AgentCore Gateway', s:'search tools (MCP)'},
      {id:'s3', x:850, y:340, ic:'s3', t:'Amazon S3', s:'artifacts'},
      {id:'cw', x:30, y:350, ic:'cloudwatch', t:'CloudWatch', s:'traces per agent'}
    ];
    [70, 190, 310].forEach(function(y, i){ nodes.push(a2a ? {id:'s' + i, x:560, y:y, ic:'agentcore', t:'Subagent ' + (i + 1), s:'own Runtime', slot:i === 0 ? 'sub' : null} : {id:'s' + i, x:560, y:y, ab:'SUB', col:k === 'fixed' ? '#7d8998' : '#2d6be0', t:subLbl.split('\n')[0] + ' ' + (i + 1), s:subLbl.split('\n')[1] || '', slot:i === 0 ? 'sub' : null}); });
    var how = {inproc:'briefs (tool\ninput)', a2a:'A2A tasks', vgraph:'graph tool\ncall', fixed:'edges'}[k];
    var edges = [
      {a:'u', b:'rt', n:1, t:'question'},
      {a:'rt', b:'mem', n:2, t:'save plan'},
      {a:'rt', b:'s0', n:3, t:how, lp:[430, 115]}, {a:'rt', b:'s1', t:''}, {a:'rt', b:'s2', t:''},
      {a:'s1', b:'gw', n:4, t:'parallel searches', lp:[730, 205]}, {a:'s0', b:'gw', t:''}, {a:'s2', b:'gw', t:''},
      {a:'s2', b:'s3', n:5, t:'write artifact', lp:[730, 350]},
      {a:'s0', b:'br', n:6, t:'model calls (lead and workers)', lp:[640, 70]},
      {a:'rt', b:'cw', t:'OpenTelemetry', k:'log', lp:[150, 300]}
    ];
    var groups = [{x:200, y:10, w:745, h:455, t:'AWS Cloud - customer account', k:'account'}];
    groups.push(a2a ? {x:520, y:45, w:140, h:375, t:'Separate runtimes', k:'box'} : {x:225, y:45, w:450, h:300, t:'One AgentCore Runtime session (microVM)', k:'box'});
    var notes = {
      inproc:['Subagents are Strands <code>Agent</code>s passed as tools to the lead, inside the same Runtime session. Simplest to build and trace; the lead spawns 3-5 per wave and they run concurrently.', 'In Python each subagent\'s turns are outside the lead\'s <code>limits</code>: cap them per subagent and cap subagents per query in the lead\'s tool list or prompt.'],
      a2a:['Each specialist is its own AgentCore Runtime, reached over A2A (Day 4). Use this when another team owns the specialist, it needs different scaling or permissions, or it is written in another framework.', 'You pay for network hops and auth between agents; each runtime gets its own session and traces.'],
      vgraph:['The lead gets the vended <code>graph</code> tool and describes a DAG in its tool call: one node per company group, then a writer node. Root nodes run in parallel.', 'The tool accepts acyclic graphs only, and you can limit graph size, models and tools per node in its configuration.'],
      fixed:['Shown for contrast.']
    }[k];
    notes.push('Common to every option: plan in AgentCore Memory (or a file), bulky results in S3 with references passed back, search tools behind AgentCore Gateway, and one trace per run in CloudWatch. This is one possible mapping, not an AWS reference architecture.');
    return {groups:groups, nodes:nodes, edges:edges, notes:notes,
      na:k === 'fixed' ? 'a Graph built with GraphBuilder has its nodes fixed at build time, so the lead cannot decide per question how many subagents to start. Use agents as tools or the vended graph tool for orchestrator-workers.' : null,
      steps:['The analyst\'s question reaches the lead agent in an AgentCore Runtime session.', 'The lead saves its plan to AgentCore Memory so it survives a context reset.', 'It sends detailed briefs to 3-5 subagents at once (' + how.replace('\n', ' ') + ').', 'Subagents search in parallel through Gateway tools.', 'Bulky outputs go to S3; only references and short summaries return.', 'Every agent calls Bedrock: Sonnet-class models for the subagents, an Opus-class model for the lead, which writes the cited answer.']};
  }
});

/* ---------- d3s8: MAST heat map ---------- */
(function(){
  var CAT = [
    {id:'FC1', t:'System design issues', col:'226,104,10'},
    {id:'FC2', t:'Inter-agent misalignment', col:'45,107,224'},
    {id:'FC3', t:'Task verification', col:'21,154,90'}
  ];
  var M = [
    ['FM-1.1', 'FC1', 'Disobey task specification', 11.8, 'Ignores a stated constraint of the task.', 'Asked for a REST API in Flask, the team delivers FastAPI because the coder prefers it.', 'Put hard requirements in a checklist the verifier tests.'],
    ['FM-1.2', 'FC1', 'Disobey role specification', 1.5, 'An agent acts outside its role.', 'The reviewer starts rewriting the code itself instead of reviewing it.', 'Role specs with explicit "do not" lists; tools only for the role.'],
    ['FM-1.3', 'FC1', 'Step repetition', 15.7, 'Repeats steps it already did.', 'The researcher runs the same web search four times with the same query.', 'Turn and handoff caps in code; ping-pong detection; dedupe tool calls.'],
    ['FM-1.4', 'FC1', 'Loss of conversation history', 2.8, 'Context drops earlier turns it needed.', 'After a window trim, the coder forgets the user asked for Python 3.10 support.', 'Pin the original request; summaries that keep requirements.'],
    ['FM-1.5', 'FC1', 'Unaware of termination conditions', 12.4, 'Does not know when the task is done.', 'The reviewer approves, then asks for "one more pass" again and again.', 'Write explicit completion criteria; cap rounds in code.'],
    ['FM-2.1', 'FC2', 'Conversation reset', 2.2, 'The dialogue restarts and loses progress.', 'A handoff starts the next agent from the original request, without prior results.', 'Pass structured results with every handoff.'],
    ['FM-2.2', 'FC2', 'Fail to ask for clarification', 6.8, 'Guesses instead of asking.', '"Move it to next Friday" is ambiguous, and the agent picks a date without asking.', 'Allow and reward clarifying questions; a handoff_to_user tool.'],
    ['FM-2.3', 'FC2', 'Task derailment', 7.4, 'Drifts away from the goal.', 'A pricing-page task turns into a redesign of the whole site.', 'Restate the objective in every brief; a verifier checks scope.'],
    ['FM-2.4', 'FC2', 'Information withholding', 0.85, 'Does not share something another agent needs.', 'The researcher found the API is deprecated but hands off only "API looks fine".', 'Structured handoff fields: findings, risks, open questions.'],
    ['FM-2.5', 'FC2', 'Ignored other agent\'s input', 1.9, 'Receives input and disregards it.', 'The coder ignores the architect\'s data model and invents its own.', 'Make inputs explicit in the brief; verify against them.'],
    ['FM-2.6', 'FC2', 'Reasoning-action mismatch', 13.2, 'Says one thing, does another.', '"I will check the refund policy first," then it calls refund_order.', 'Deterministic preconditions on risky tools (Enforce it in code).'],
    ['FM-3.1', 'FC3', 'Premature termination', 6.2, 'Stops before the task is complete.', 'The team declares success after writing the code, before any test runs.', 'Completion criteria that include evidence; end-state checks.'],
    ['FM-3.2', 'FC3', 'No or incomplete verification', 8.2, 'Checks too little or nothing.', 'The verifier reports "code compiles: PASS" for a feature it never exercised.', 'Verify the objective, not just syntax: the +15.6% fix.'],
    ['FM-3.3', 'FC3', 'Incorrect verification', 9.1, 'Checks, but gets it wrong.', 'The verifier marks a wrong calculation correct because it matches the coder\'s own test.', 'Independent tests and ground truth; several verification levels.']
  ];
  var sel = 'FM-1.3';
  function draw(root){
    var m = M.filter(function(x){ return x[0] === sel; })[0];
    var html = '<div class="wh">&#9638; MAST: 14 failure modes (click a cell)</div><div class="wb">';
    CAT.forEach(function(c){
      var rows = M.filter(function(x){ return x[1] === c.id; }), sum = rows.reduce(function(a, x){ return a + x[3]; }, 0);
      html += '<div class="small" style="font-weight:700;margin:8px 0 4px">' + c.id + ' ' + c.t + ' <span style="color:var(--muted);font-weight:400">(' + fmt(sum, 1) + '% summed from the modes)</span></div><div style="display:flex;flex-wrap:wrap;gap:4px">' +
        rows.map(function(x){ var a = 0.18 + Math.min(1, x[3] / 16) * 0.72; return '<button data-m="' + x[0] + '" title="' + esc(x[2]) + ' - ' + x[3] + '%" style="flex:' + Math.max(1, x[3]) + ' 1 92px;min-width:0;text-align:left;font:inherit;font-size:.78rem;cursor:pointer;border-radius:8px;padding:6px 8px;color:var(--ink);background:rgba(' + c.col + ',' + a.toFixed(2) + ');border:' + (x[0] === sel ? '2px solid var(--ink)' : '1px solid rgba(' + c.col + ',.9)') + '"><b>' + x[0] + ' ' + x[3] + '%</b><br>' + esc(x[2]) + '</button>'; }).join('') + '</div>';
    });
    html += '<div class="fade" style="margin-top:12px;border:1px solid var(--line2);border-radius:10px;padding:10px 12px;background:var(--card)"><b>' + m[0] + ' ' + esc(m[2]) + '</b> <span class="small">(' + m[3] + '% of failures)</span><div class="small" style="margin-top:4px"><b>Means:</b> ' + esc(m[4]) + '</div><div class="small"><b>Example (ours):</b> ' + esc(m[5]) + '</div><div class="small"><b>Control:</b> ' + esc(m[6]) + '</div></div></div>' +
      '<div class="wf">Shares from MAST (arXiv 2503.13657 v3). Category totals are sums of the per-mode shares. Examples and controls are teaching illustrations, not from the paper.</div>';
    root.innerHTML = html;
    $$('[data-m]', root).forEach(function(b){ b.onclick = function(){ sel = b.getAttribute('data-m'); draw(root); }; });
  }
  var r = document.getElementById('w-mast'); if (r) { r.classList.add('wid'); draw(r); }
  window.D3MAST = M;
})();

/* ---------- d3s8: spot the bug ---------- */
(function(){
  var T = [
    {t:'A research swarm on the EV charger market', l:[['researcher', 'search("EV charger market Spain 2026")'], ['tool', '10 results'], ['researcher', 'search("EV charger market Spain 2026")'], ['tool', 'the same 10 results'], ['researcher', 'search("EV charger market Spain 2026")'], ['tool', 'the same 10 results']], o:['FM-1.3', 'FM-2.3', 'FM-1.4', 'FM-3.1'], a:0, e:'Step repetition: identical calls with identical results. The control is a cap in code (turns, handoffs) plus a check that rejects a duplicate tool call.'},
    {t:'A support agent with a refund tool', l:[['agent', '"First I will check the refund policy for order 987."'], ['agent', 'tool_use: refund_order {"order_id": "987", "amount": 640}'], ['tool', 'Refunded $640']], o:['FM-1.2', 'FM-2.6', 'FM-2.2', 'FM-3.3'], a:1, e:'Reasoning-action mismatch: the stated plan and the action differ. A deterministic precondition (refunds need a policy check and a verified customer) catches it every time.'},
    {t:'Coder and reviewer in a swarm', l:[['reviewer', '"Looks good, approved. Maybe one more pass on naming?"'], ['reviewer', 'handoff_to_agent("coder")'], ['coder', '"Renamed two variables." handoff_to_agent("reviewer")'], ['reviewer', '"Approved. One more pass on comments?" handoff_to_agent("coder")']], o:['FM-1.5', 'FM-2.5', 'FM-1.1', 'FM-2.1'], a:0, e:'Unaware of termination conditions: it approves but never stops. Write explicit done criteria and turn on ping-pong detection with a round cap.'},
    {t:'A verifier at the end of a coding graph', l:[['coder', 'writes export_csv() and test_export.py'], ['verifier', 'runs python -m py_compile export.py'], ['verifier', '"Compiles. PASS."'], ['user', 'Export produces an empty file']], o:['FM-3.1', 'FM-3.3', 'FM-3.2', 'FM-1.3'], a:2, e:'No or incomplete verification: it only checked that the code compiles. MAST\'s best measured fix (+15.6%) was a verifier that checks the objective itself.'},
    {t:'Researcher hands off to the coder', l:[['researcher', 'reads the changelog: "v1 API removed on 2026-12-01"'], ['researcher', 'handoff_to_agent("coder", "API docs look fine, go ahead")'], ['coder', 'builds against the v1 API'], ['tool', '404 Not Found']], o:['FM-2.5', 'FM-2.4', 'FM-2.2', 'FM-1.4'], a:1, e:'Information withholding: the researcher knew and did not pass it on. Use structured handoff fields (findings, risks, open questions) so key facts travel.'},
    {t:'A calendar agent', l:[['user', '"Move my 1:1 to next Friday."'], ['agent', 'today is Wednesday 2026-12-23; picks Friday 2026-12-25'], ['tool', 'Moved to 2026-12-25 (a holiday)']], o:['FM-2.2', 'FM-2.3', 'FM-1.1', 'FM-3.1'], a:0, e:'Fail to ask for clarification: "next Friday" was ambiguous. Give the agent a way to ask (a handoff_to_user tool) and prompt it to use it for ambiguous dates.'}
  ];
  var i = 0, picked = -1, score = {};
  function name(id){ var m = (window.D3MAST || []).filter(function(x){ return x[0] === id; })[0]; return m ? id + ' ' + m[2] : id; }
  function draw(root){
    var t = T[i];
    var html = '<div class="wh">&#9654; Spot the failure mode (' + (i + 1) + ' of ' + T.length + ')</div><div class="wb"><div style="font-weight:700;margin-bottom:6px">' + esc(t.t) + '</div>' +
      '<div style="border:1px solid var(--line2);border-radius:8px;padding:6px;background:var(--soft2);font-family:var(--mono);font-size:.8rem">' + t.l.map(function(r){ return '<div style="display:flex;gap:8px;padding:2px 0"><b style="flex:none;width:84px;color:' + (r[0] === 'tool' ? D3C.g : (r[0] === 'user' ? D3C.b : D3C.o)) + '">' + esc(r[0]) + '</b><span style="min-width:0;overflow-wrap:anywhere">' + esc(r[1]) + '</span></div>'; }).join('') + '</div>' +
      '<div class="small" style="margin:8px 0 4px">Which MAST mode is this?</div><div style="display:flex;flex-wrap:wrap;gap:6px">' + t.o.map(function(o, k){ var cls = picked < 0 ? '' : (k === t.a ? ' pri' : (k === picked ? '' : '')); var st = picked >= 0 && k === picked && k !== t.a ? ' style="border-color:' + D3C.r + ';color:' + D3C.r + '"' : ''; return '<button class="btn sm' + cls + '" data-o="' + k + '"' + st + '>' + esc(name(o)) + '</button>'; }).join('') + '</div>' +
      (picked >= 0 ? '<div class="fade callout ' + (picked === t.a ? 'tip' : 'mis') + '" style="margin-top:10px"><b class="h">' + (picked === t.a ? 'Right' : 'Not quite: it is ' + esc(name(t.o[t.a]))) + '</b>' + esc(t.e) + '</div>' : '') +
      '<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" data-n="-1"' + (i === 0 ? ' disabled' : '') + '>&#8592; Previous</button><button class="btn sm pri" data-n="1"' + (i === T.length - 1 ? ' disabled' : '') + '>Next trace &#8594;</button><span class="small" style="align-self:center">' + Object.keys(score).filter(function(k){ return score[k]; }).length + ' of ' + T.length + ' right</span></div></div>' +
      '<div class="wf">Invented teaching traces mapped to the MAST mode definitions.</div>';
    root.innerHTML = html;
    $$('[data-o]', root).forEach(function(b){ b.onclick = function(){ if (picked >= 0) return; picked = +b.getAttribute('data-o'); score[i] = picked === T[i].a; draw(root); }; });
    $$('[data-n]', root).forEach(function(b){ b.onclick = function(){ i = Math.max(0, Math.min(T.length - 1, i + (+b.getAttribute('data-n')))); picked = -1; draw(root); }; });
  }
  var r = document.getElementById('w-spotbug'); if (r) { r.classList.add('wid'); draw(r); }
})();

/* ---------- d3s9: a durable agent survives a crash and waits for a human ---------- */
Anim('a-durable', {
  title:'A durable agent: crash, replay, a three-day wait, resume',
  intro:'A Lambda durable function runs <code>plan</code>, then <code>research</code> (an agent session), then waits for a manager\'s approval, then publishes. The lower lane is the same job without a durable layer. Press <b>Step</b>.',
  init:function(){ return {cp:[], on:'fn', inv:1, bill:'running', clock:'Mon 09:00', plain:'running', ev:[]}; },
  steps:[
    {c:'Invocation 1: step <code>plan</code> runs (one model call) and its result is <b>checkpointed</b>.', f:function(s){ s.cp.push(['plan', 'checkpointed']); s.ev.push('plan done'); }},
    {c:'Step <code>research</code> starts an agent session that searches and reads for 40 minutes.', f:function(s){ s.on = ['fn', 'ag']; s.cp.push(['research', 'running']); s.ev.push('research started'); s.clock = 'Mon 09:40'; }},
    {p:'The execution environment is recycled mid-research. On replay, the handler runs from the top. Is the plan model call made again?', c:'<b>No.</b> Replay re-runs the code, but <code>plan</code> returns its stored result. <code>research</code> had not completed, so it runs again: its tools need idempotency keys. The plain job lost everything.', f:function(s){ s.inv = 2; s.cp[1] = ['research', 'retried']; s.ev.push('crash; replay: plan from checkpoint'); s.plain = 'lost: start over'; }},
    {c:'<code>research</code> completes and is checkpointed. <code>wait_for_callback</code> sends a callback id to the manager and the function <b>suspends</b>.', f:function(s){ s.on = 'mgr'; s.cp[1] = ['research', 'checkpointed']; s.cp.push(['approval', 'waiting']); s.bill = 'suspended: no compute charge'; s.ev.push('waiting for callback'); }},
    {c:'Three days pass. Nothing runs and no compute is billed. (A single Runtime session could not wait: it ends after 8 hours at most.)', f:function(s){ s.clock = 'Thu 10:15'; s.plain = 'n/a: a session cannot wait 3 days'; }},
    {c:'The manager approves; their app calls <code>SendDurableExecutionCallbackSuccess</code>. Invocation 3 replays <code>plan</code> and <code>research</code> from checkpoints and runs <code>publish</code>.', f:function(s){ s.on = 'fn'; s.inv = 3; s.cp[2] = ['approval', 'approved']; s.cp.push(['publish', 'checkpointed']); s.bill = 'running'; s.ev.push('resumed; published'); s.done = true; }}
  ],
  render:function(s, el){
    var html = d3lanes([['fn','Durable function','steps + checkpoints'],['ag','Agent session','research step'],['mgr','Manager','approves later']], s.on);
    html += d3meter([['invocation', '#' + s.inv], ['clock', s.clock], ['compute', s.bill, /suspended/.test(s.bill) ? D3C.g : null]]);
    html += '<div class="two"><div><div class="small" style="font-weight:700;margin-bottom:4px">Checkpoint log</div>' + (s.cp.length ? s.cp.map(function(c, i){ var col = c[1] === 'checkpointed' || c[1] === 'approved' ? D3C.g : (c[1] === 'retried' ? D3C.r : D3C.o); return d3row(d3pill(c[0], col), c[1], i === s.cp.length - 1 && !s.done); }).join('') : '<p class="small">empty</p>') + '</div>';
    html += '<div><div class="small" style="font-weight:700;margin-bottom:4px">Same job without a durable layer</div><div style="border:1px dashed var(--line2);border-radius:8px;padding:8px;font-size:.84rem">' + esc(s.plain) + '</div>' + (s.done ? '<div class="callout tip fade" style="margin-top:8px"><b class="h">Done</b>Three invocations, one plan call, research run twice (once interrupted), zero compute while waiting.</div>' : '') + '</div></div>';
    el.innerHTML = html;
  }
});

/* ---------- d3s9: swap the durability layer ---------- */
Arch('dg-durable', {
  title:'Where the long-running workflow lives', w:960, h:420,
  slots:{dur:{t:'Durability layer', def:'ldf', opts:[{k:'ldf', t:'Lambda durable function', tip:'Steps, waits, callbacks; up to 1 year'}, {k:'sfn', t:'Step Functions (Standard)', tip:'Task token callback; up to 1 year'}, {k:'inst', t:'AgentCore Runtime Instances', tip:'Sessions up to 14 days'}, {k:'rt', t:'One AgentCore Runtime session only', tip:'8-hour maximum'}]}},
  build:function(sel){
    var k = sel.dur;
    var o = {ldf:{ic:'lambda', t:'Durable function', s:'plan, research,\nwait, publish'}, sfn:{ic:'stepfn', t:'Step Functions', s:'Standard workflow'}, inst:{ic:'agentcore', t:'Runtime Instances', s:'session up to 14 days'}, rt:{ic:'agentcore', t:'Runtime session', s:'microVM, max 8 h'}}[k];
    o.id = 'o'; o.x = 260; o.y = 180; o.slot = 'dur';
    var inAgent = k === 'inst' || k === 'rt';
    var nodes = [{id:'req', x:30, y:180, ic:'user', t:'Requester', s:'starts the job'}, o,
      {id:'sns', x:520, y:70, ic:'sns', t:'Amazon SNS', s:'approval request'},
      {id:'mgr', x:820, y:70, ic:'user', t:'Manager', s:'approves days later'},
      {id:'ag', x:520, y:300, ic:'agentcore', t:'AgentCore Runtime', s:'agent step', dim:inAgent},
      {id:'br', x:820, y:300, ic:'bedrock', t:'Amazon Bedrock', s:'model calls'}];
    var cb = {ldf:'SendDurableExecutionCallbackSuccess', sfn:'SendTaskSuccess (task token)', inst:'resume call', rt:'resume call'}[k];
    var edges = [{a:'req', b:'o', n:1, t:'start'},
      {a:'o', b:inAgent ? 'br' : 'ag', n:2, t:inAgent ? 'agent loop in the session' : 'step: run agent'},
      {a:'ag', b:'br', n:inAgent ? null : 3, t:inAgent ? '' : 'model calls'},
      {a:'o', b:'sns', n:4, t:k === 'sfn' ? '.waitForTaskToken' : (k === 'ldf' ? 'wait_for_callback' : 'notify'), lp:[380, 178]},
      {a:'sns', b:'mgr', n:5, t:'email or chat'},
      {a:'mgr', b:'o', n:6, t:cb, k:'token', pts:[[846, 44], [286, 44]], lp:[560, 44]}];
    var groups = [{x:200, y:10, w:745, h:405, t:'AWS Cloud - customer account', k:'account'}];
    var notes = {
      ldf:['Plain code (Python, Node.js, Java, C#/.NET; Go SDK). Each <code>context.step</code> is checkpointed; replay skips finished steps. <code>wait_for_callback</code> suspends the function with no compute charge until the callback API is called.', 'Up to 1 year per execution; 30,000 operations and 1 MB checkpoints. Put the agent session inside one step and give side-effecting tools idempotency keys.'],
      sfn:['A Standard workflow with a task state using <code>.waitForTaskToken</code>: the token goes out in the message, and the approver\'s app returns it with <code>SendTaskSuccess</code> or <code>SendTaskFailure</code>. Set <code>HeartbeatSeconds</code> so a lost token does not hang for a year.', 'Visual history of every step; optimized integrations for Bedrock and AgentCore (AgentCore: request-response only), or call the agent from a Lambda step.'],
      inst:['Runtime Instances keep a session alive up to 14 days, so the agent itself can wait, with its local state intact. You pay for the instance (EC2 price plus a management fee) while it waits.', 'Good for long interactive sessions; for a wait of unknown length, a durable layer outside the session is cheaper and survives redeploys.']
    }[k] || ['Shown for contrast.'];
    return {groups:groups, nodes:nodes, edges:edges, notes:notes,
      na:k === 'rt' ? 'a Runtime microVM session ends after 15 idle minutes by default and 8 hours at most, and its local state is purged, so it cannot wait days for the manager. Persist state and put the wait in a durable layer.' : null,
      steps:['The requester starts the job.', inAgent ? 'The agent loop runs inside the session itself.' : 'The workflow runs the agent as one step in an AgentCore Runtime session.', inAgent ? 'Model calls go to Bedrock.' : 'The agent calls Bedrock models.', 'The workflow sends an approval request with its callback id or task token, then pauses.', 'The manager gets it by email or chat.', 'Their approval calls the resume API and the workflow continues from its last checkpoint.']};
  }
});

/* ---------- d3s10: prompt rule vs deterministic gate ---------- */
(function(){
  var BAD = [37, 151], TRY = [12, 37, 88, 151, 170];
  function grid(kind){
    var o = '';
    for (var i = 0; i < 200; i++) {
      var col = 'var(--tint-g)', bd = D3C.g;
      if (kind === 'prompt' && BAD.indexOf(i) >= 0) { col = D3C.r; bd = D3C.r; }
      if (kind === 'gate' && TRY.indexOf(i) >= 0) { col = '#ffb340'; bd = D3C.y; }
      o += '<span style="display:inline-block;width:10px;height:10px;margin:1px;border-radius:2px;background:' + col + ';border:1px solid ' + bd + '"></span>';
    }
    return '<div style="line-height:0">' + o + '</div>';
  }
  Anim('a-enforce', {
    title:'The same refund rule, in the prompt vs in code',
    intro:'Rule: verify the customer before any refund, and refunds over $500 need a manager. 200 refund conversations each (squares). The failure rate here is illustrative; the arithmetic is not. Press <b>Step</b>.',
    init:function(){ return {}; },
    steps:[
      {c:'<b>Prompt only.</b> The rule is in the system prompt with examples. 198 runs follow it; <b>2</b> refund before verifying (red). Nothing in the code noticed.', f:function(s){ s.p = true; }},
      {p:'At that rate (1 in 100), how many bad refunds in a month of 10,000 refund conversations?', c:'About <b>100</b>. A stronger prompt might make it 1 in 1,000; that is still 10 a month, each a real loss and an audit finding.', f:function(s){ s.math = true; }},
      {c:'<b>Gate in code.</b> <code>refund_order</code> checks <code>invocation_state["verified_customer_id"]</code> and the amount, and a <code>BeforeToolCallEvent</code> hook pauses anything over $500. The model still <b>tries</b> 5 times (amber), but the gate blocks every one: <b>0</b> bad refunds.', f:function(s){ s.g = true; }},
      {c:'A block is not a dead end: the gate returns a reason ("Verify the customer with get_customer first"), so the model calls the verification tool and retries, or escalates.', f:function(s){ s.flow = true; }},
      {c:'When it escalates, it sends a <b>structured handoff</b> so the person does not re-read the chat: who, what, amount, policy, what was tried, why it escalated, and a recommendation.', f:function(s){ s.ho = true; }}
    ],
    render:function(s, el){
      var html = '<div class="two"><div><div class="small" style="font-weight:700;margin-bottom:4px">Rule in the prompt</div>' + (s.p ? grid('prompt') + d3meter([['bad refunds', '2 / 200', D3C.r]]) : '<p class="small">-</p>') + (s.math ? '<div class="fade">' + d3meter([['per month at 10,000', '~100', D3C.r], ['at 1 in 1,000', '~10', D3C.y]]) + '</div>' : '') + '</div>';
      html += '<div><div class="small" style="font-weight:700;margin-bottom:4px">Rule in code (tool precondition + hook)</div>' + (s.g ? grid('gate') + d3meter([['attempts blocked', '5', D3C.y], ['bad refunds', '0 / 200', D3C.g]]) : '<p class="small">-</p>') +
        (s.flow ? '<div class="fade">' + d3row(d3pill('model', D3C.o), 'tool_use refund_order {"amount": 640}', false) + d3row(d3pill('gate', D3C.y), 'cancel_tool: "Verify the customer with get_customer first."', false) + d3row(d3pill('model', D3C.o), 'tool_use get_customer {...} then escalate', true) + '</div>' : '') + '</div></div>';
      if (s.ho) html += msgCard('req', 'Structured handoff to a human', 'agent -> support queue', {customer_id:'C-8812', verified:true, order_id:'987', amount:640, policy:'over $500 needs a manager', done_so_far:['looked up order', 'confirmed damage photos'], reason_for_escalation:'amount over cap', recommended_action:'approve'}, ['reason_for_escalation', 'recommended_action'], 'fade');
      el.innerHTML = html;
    }
  });
})();

Calc('w-violate', {
  title:'How often does a "99.x% reliable" prompt rule break? (simulator)',
  inputs:[{k:'p', t:'Rule slips per 1,000 runs', min:0.1, max:50, step:0.1, v:2, d:1},
    {k:'n', t:'Runs per month', min:100, max:200000, step:100, v:10000},
    {k:'c', t:'Cost of one slip, USD', min:1, max:5000, step:1, v:640}],
  out:function(v){
    var p = v.p / 1000, ev = p * v.n, pa = 1 - Math.pow(1 - p, v.n);
    return '<div class="kpis"><div><b>' + fmt(ev, 1) + '</b><span>expected slips per month</span></div><div><b>' + fmt(pa * 100, pa > 0.999 ? 3 : 1) + '%</b><span>chance of at least one this month</span></div><div><b>$' + fmt(ev * v.c, 0) + '</b><span>expected monthly loss</span></div><div><b>0</b><span>slips with a correct deterministic gate</span></div></div>';
  },
  foot:'Simulator. Expected slips = rate x runs; chance of at least one = 1 - (1 - rate)^runs. A gate can have bugs too: test its failure path (Agent SDK hooks fail open unless on_failure="block").'
});
