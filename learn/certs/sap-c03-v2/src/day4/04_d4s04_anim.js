/* ---------- d4s04: one agent turn through AgentCore Runtime, Gateway, a Lambda tool and Memory ---------- */
(function(){
  var NODES = [
    ['user', 'User app', 'support portal', 'var(--muted)'],
    ['rt', 'Runtime', 'microVM per session', '#01A88D'],
    ['model', 'Model', 'Bedrock FM', '#01A88D'],
    ['gw', 'Gateway + Policy', 'MCP endpoint', '#8C4FFF'],
    ['tool', 'Lambda tool', 'refund_order', '#ED7100'],
    ['mem', 'Memory', 'short + long term', '#527FFF']
  ];
  Anim('a-d4s04-turn', {
    title:'One agent turn: request, tool call through Gateway, memory write, answer',
    intro:'A customer writes: <b>"Order 1234 arrived broken, please refund it."</b> The support agent (Strands) runs on AgentCore Runtime; the refund API is a Lambda function behind AgentCore Gateway with a Cedar policy "refunds up to 500 only". Press <b>Step</b>.',
    init:function(){ return {on:'', msg:'', vm:'', stm:[], ltm:['prefers refunds to the original card'], policy:'', trace:[], answer:'', hl:''}; },
    steps:[
      {c:'The portal calls <code>InvokeAgentRuntime</code> with the user\'s <b>JWT</b> and runtimeSessionId <b>s-42</b>. Runtime validates the token (inbound auth) and, because s-42 is new, starts a <b>fresh microVM</b> for it. Another customer\'s session can never share this memory or filesystem.',
       f:function(s){ s.on = 'rt'; s.vm = 'microVM for session s-42 (new)'; s.msg = 'InvokeAgentRuntime(sessionId=s-42, payload="Order 1234 arrived broken...")'; s.hl = 'rt'; }},
      {c:'The agent code reads <b>Memory</b>: no earlier turns in s-42 (short-term), and one long-term record about this user. It sends the model the message, that record and the <b>tool list</b> it got from the Gateway (<code>tools/list</code>): get_order, refund_order, open_ticket.',
       f:function(s){ s.on = 'model'; s.msg = 'Converse(messages, toolConfig=[get_order, refund_order, open_ticket])'; s.trace.push('span: memory read'); s.hl = 'mem'; }},
      {p:'Predict: the model "decides to refund". Does it call the refund API now?',
       c:'<b>No.</b> The model stops with <code>stopReason: tool_use</code> and returns only a request: tool <b>refund_order</b>, arguments <code>{"order":"1234","amount":89}</code>. Nothing has happened in the order system yet. Every real action must pass through code you control.',
       f:function(s){ s.on = 'model'; s.msg = 'model returns tool_use: refund_order {"order":"1234","amount":89}'; s.trace.push('span: model call 1 (tool_use)'); s.hl = 'model'; }},
      {c:'The agent calls the Gateway with MCP <code>tools/call</code>, passing the user\'s identity. The Gateway checks inbound auth, then <b>Policy</b> evaluates the Cedar rules against the tool name and input: amount 89 is within the 500 limit, so the decision is <b>permit</b> (logged to CloudWatch).',
       f:function(s){ s.on = 'gw'; s.policy = 'permit (amount 89 at most 500)'; s.msg = 'tools/call refund_order {"order":"1234","amount":89}'; s.trace.push('span: gateway + policy permit'); s.hl = 'gw'; }},
      {c:'The Gateway invokes the <b>Lambda target</b> with its own <b>execution role</b>; the agent never held order-system credentials. Lambda issues refund R-77 and returns JSON. The Gateway passes it back to the agent as the tool result.',
       f:function(s){ s.on = 'tool'; s.msg = 'Lambda result: {"status":"refunded","refundId":"R-77"}'; s.trace.push('span: Lambda refund_order 200'); s.hl = 'tool'; }},
      {c:'The agent sends the <b>tool result</b> to the model. The model has what it needs and writes the final text. (If it needed more, it would request another tool and the loop would repeat.)',
       f:function(s){ s.on = 'model'; s.msg = 'Converse(..., toolResult R-77) returns end_turn'; s.trace.push('span: model call 2 (end_turn)'); s.hl = 'model'; }},
      {p:'Predict: next week the customer opens a new chat (new session, new microVM). What will the agent still know about this refund?',
       c:'The agent writes the turn to <b>short-term memory</b> (events of s-42). A <b>long-term strategy</b> extracts a durable record in the background: "order 1234 refunded for breakage, R-77". Next week\'s microVM starts empty, but a memory search returns that record. The microVM itself keeps nothing: it is sanitized when the session ends.',
       f:function(s){ s.on = 'mem'; s.stm = ['user: Order 1234 arrived broken...', 'agent: refunded 89 (R-77)']; s.ltm = ['prefers refunds to the original card', 'order 1234 refunded for breakage (R-77)']; s.trace.push('span: memory write'); s.hl = 'mem'; }},
      {c:'The answer goes back to the portal: <b>"Refund R-77 for 89 is on its way to your card."</b> Observability holds one trace for the turn with every span, tokens and latency. Had the model asked for amount 900, Policy would have returned <b>deny</b> before Lambda ran, whatever the prompt said.',
       f:function(s){ s.on = 'user'; s.answer = 'Refund R-77 for 89 is on its way to your card.'; s.msg = ''; s.hl = 'user'; }}
    ],
    render:function(s, el){
      var row = NODES.map(function(n){
        var act = s.on === n[0];
        var hl = s.hl === n[0];
        var bg = n[3] === 'var(--muted)' ? 'var(--soft2)' : n[3];
        var col = n[3] === 'var(--muted)' ? 'var(--ink)' : '#fff';
        return '<div class="' + (hl ? 'pop' : '') + '" style="flex:1;min-width:110px;padding:8px;border-radius:9px;background:' + bg + ';color:' + col + ';border:3px solid ' + (act ? 'var(--accent)' : 'transparent') + ';opacity:' + (act || !s.on ? '1' : '.6') + '">' +
          '<div style="font-weight:700;font-size:.88rem">' + n[1] + '</div><div style="font-size:.75rem">' + n[2] + '</div></div>';
      }).join('');
      var msg = s.msg ? '<div class="pop" style="margin-top:10px;padding:8px 10px;border:1px solid var(--line2);border-radius:8px;background:var(--soft);font-size:.85rem"><b>Message:</b> <code>' + esc(s.msg) + '</code></div>' : '';
      function list(t, a, hl){
        return '<div class="' + (hl ? 'flash' : '') + '" style="flex:1;min-width:200px;border:1px solid var(--line2);border-radius:8px;padding:6px 10px;font-size:.82rem"><b>' + t + '</b>' +
          (a.length ? '<ul style="margin:4px 0 0 16px;padding:0">' + a.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '<div style="color:var(--muted)">empty</div>') + '</div>';
      }
      var side = '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' +
        '<div style="flex:1;min-width:200px;border:1px solid var(--line2);border-radius:8px;padding:6px 10px;font-size:.82rem"><b>Runtime</b><div>' + (s.vm ? esc(s.vm) : '<span style="color:var(--muted)">no session yet</span>') + '</div><b>Policy decision</b><div>' + (s.policy ? '<span style="color:var(--ok);font-weight:700">' + esc(s.policy) + '</span>' : '<span style="color:var(--muted)">not evaluated</span>') + '</div></div>' +
        list('Short-term memory (s-42)', s.stm, s.hl === 'mem') + list('Long-term memory (this user)', s.ltm, s.hl === 'mem') +
        list('Trace spans', s.trace, false) + '</div>';
      var ans = s.answer ? '<div class="pop" style="margin-top:10px;padding:8px 10px;border-radius:8px;background:var(--tint-g);color:var(--ok);font-weight:700">Answer: ' + esc(s.answer) + '</div>' : '';
      el.innerHTML = '<div style="display:flex;gap:6px;flex-wrap:wrap">' + row + '</div>' + msg + side + ans;
    }
  });
})();
