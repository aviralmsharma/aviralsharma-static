/* ---------- d3s08: order saga in Step Functions Standard ---------- */
(function(){
  var FWD = [['create','CreateOrder','dynamodb:putItem'], ['reserve','ReserveInventory','lambda:invoke'], ['charge','ChargePayment','lambda:invoke'], ['ship','ShipOrder','lambda:invoke']];
  var CMP = [['release','ReleaseInventory','lambda:invoke'], ['cancel','CancelOrder','dynamodb:updateItem'], ['notify','NotifyCustomer','sns:publish']];
  Anim('a-d3s08-saga', {
    title:'An order saga in Step Functions: the charge fails, compensations run',
    intro:'Order 42 arrives. A Standard workflow creates the order, reserves stock, charges the card and ships. ChargePayment has a <b>Retry</b> for <code>Payment.Timeout</code> (2 s, backoff 2.0, jitter FULL) and a <b>Catch</b> on <code>States.ALL</code> into the compensations. Press <b>Step</b>.',
    init:function(){ return {st:{}, order:'none', stock:'free', pay:'none', exec:'not started', log:[], hl:''}; },
    steps:[
      {c:'<b>StartExecution</b> with the name <code>order-42</code> (the business key). <b>CreateOrder</b> is an AWS SDK integration: Step Functions writes the item itself, no Lambda. The status <b>PENDING</b> acts as a semantic lock: other readers know the saga is not finished.', f:function(s){ s.exec = 'RUNNING'; s.st.create = 'ok'; s.order = 'PENDING'; s.log.push('ExecutionStarted name=order-42'); s.log.push('CreateOrder succeeded'); s.hl = 'create'; }},
      {c:'<b>ReserveInventory</b> succeeds: one unit is held for order 42. Step Functions persists the state after the transition, so a crash of any worker cannot lose this progress.', f:function(s){ s.st.reserve = 'ok'; s.stock = 'held for 42'; s.log.push('ReserveInventory succeeded'); s.hl = 'reserve'; }},
      {c:'<b>ChargePayment</b> fails with <code>Payment.Timeout</code>, a transient error the retrier lists. Step Functions waits (2 s base, randomized by full jitter) and tries again. The retry is billed as a state transition.', f:function(s){ s.st.charge = 'retry'; s.log.push('ChargePayment failed: Payment.Timeout -> retry 1 of 3'); s.hl = 'charge'; }},
      {p:'The second attempt returns <code>PaymentDeclined</code>. Will Step Functions retry again, since MaxAttempts is 3?', c:'<b>No.</b> Retriers match by error name, and <code>PaymentDeclined</code> is not in the retrier\'s ErrorEquals: a declined card would be declined again. Step Functions moves to the <b>catchers</b>; <code>States.ALL</code> matches and the execution jumps to <b>ReleaseInventory</b>, with the error added at <code>$.error</code> so the input (order ID, reservation ID) is kept.', f:function(s){ s.st.charge = 'fail'; s.pay = 'declined'; s.log.push('ChargePayment failed: PaymentDeclined -> Catch States.ALL'); s.hl = 'charge'; }},
      {c:'<b>Compensation 1: ReleaseInventory</b> undoes the newest successful step. Note what is <b>not</b> compensated: ShipOrder never ran, and the charge never succeeded, so there is nothing to refund. A compensation must be idempotent and has its own Retry: it may run twice.', f:function(s){ s.st.ship = 'skip'; s.st.release = 'ok'; s.stock = 'free'; s.log.push('ReleaseInventory succeeded (compensation)'); s.hl = 'release'; }},
      {c:'<b>Compensation 2 and 3: CancelOrder</b> (SDK <code>dynamodb:updateItem</code>, status CANCELLED) and <b>NotifyCustomer</b> (SDK <code>sns:publish</code>). Then a <b>Fail</b> state ends the execution as FAILED with the business error. The full history, every retry included, stays visible for 90 days.', f:function(s){ s.st.cancel = 'ok'; s.st.notify = 'ok'; s.order = 'CANCELLED'; s.exec = 'FAILED (PaymentDeclined)'; s.log.push('CancelOrder succeeded (compensation)'); s.log.push('NotifyCustomer succeeded'); s.log.push('ExecutionFailed error=PaymentDeclined'); s.hl = 'cancel'; }},
      {p:'An hour later the same order event is delivered again (EventBridge and SQS are at-least-once). The consumer calls StartExecution with the name order-42. What happens?', c:'<b>ExecutionAlreadyExists.</b> A Standard execution name is unique per state machine and can be reused only 90 days after the execution closes; a call with the same name and input while it is still running just returns the running execution. The duplicate event cannot start a second saga or a second charge. Express does not deduplicate: names can be reused at once.', f:function(s){ s.log.push('StartExecution name=order-42 -> ExecutionAlreadyExists'); s.hl = 'dup'; }}
    ],
    render:function(s, el){
      function pill(a, comp){
        var v = s.st[a[0]] || '';
        var bg = 'var(--soft)', bd = 'var(--line2)', tag = 'not run';
        if (v === 'ok'){ bg = 'var(--tint-g)'; bd = 'var(--ok)'; tag = 'succeeded'; }
        if (v === 'retry'){ bg = 'var(--tint-y)'; bd = 'var(--warn)'; tag = 'retrying'; }
        if (v === 'fail'){ bg = 'var(--tint-r)'; bd = 'var(--bad)'; tag = 'failed'; }
        if (v === 'skip'){ tag = 'never ran'; }
        return '<div class="' + (s.hl === a[0] ? 'pop' : '') + '" style="flex:1;min-width:120px;border:2px ' + (comp ? 'dashed ' : 'solid ') + bd + ';background:' + bg + ';border-radius:10px;padding:6px 8px">' +
          '<div style="font-weight:700;font-size:.88rem">' + a[1] + '</div><div class="small" style="color:var(--muted)"><code>' + a[2] + '</code></div><div class="small">' + tag + '</div></div>';
      }
      function row(list, comp){
        return '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">' + list.map(function(a){ return pill(a, comp); }).join('<span style="color:var(--muted)">&rarr;</span>') + '</div>';
      }
      function kv(k, v, col){ return '<div style="flex:1;min-width:130px;border:1px solid var(--line2);border-radius:8px;padding:6px 8px"><div class="small" style="color:var(--muted)">' + k + '</div><div style="font-weight:700;color:' + col + '">' + esc(v) + '</div></div>'; }
      var execCol = s.exec.indexOf('FAILED') === 0 ? 'var(--bad)' : (s.exec === 'RUNNING' ? 'var(--warn)' : 'var(--muted)');
      el.innerHTML =
        '<div class="small" style="margin-bottom:4px"><b>Forward steps</b></div>' + row(FWD, false) +
        '<div class="small" style="margin:10px 0 4px"><b>Compensations</b> (run newest first, reached through Catch)</div>' + row(CMP, true) +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">' +
          kv('Execution order-42', s.exec, execCol) + kv('Order item', s.order, 'var(--ink)') + kv('Inventory', s.stock, 'var(--ink)') + kv('Payment', s.pay, s.pay === 'declined' ? 'var(--bad)' : 'var(--ink)') + '</div>' +
        '<div class="' + (s.hl === 'dup' ? 'pop' : '') + '" style="margin-top:10px;border:1px solid var(--line2);border-radius:8px;padding:6px 10px;font-size:.82rem;background:var(--soft2)"><b>Execution history</b><br>' +
          (s.log.length ? s.log.map(function(x){ return esc(x); }).join('<br>') : '<span style="color:var(--muted)">empty</span>') + '</div>';
    }
  });
})();

/* ---------- d3s08: the same saga as a Lambda durable function ---------- */
(function(){
  var CODE = [
    '@durable_execution',
    'def handler(event, ctx):',
    '    key   = ctx.step(make_key(event))        # uuid inside a step',
    '    stock = ctx.step(reserve(event))',
    '    cb    = ctx.create_callback(name="fraud-review")',
    '    ctx.step(send_review(cb.callback_id, event))',
    '    cb.result()                              # suspends here',
    '    try:',
    '        ctx.step(charge(event, key))',
    '    except PaymentDeclined:',
    '        ctx.step(release(stock))             # compensation',
    '        ctx.step(cancel(event))              # compensation',
    '        return "cancelled"',
    '    ctx.step(ship(event))'
  ];
  Anim('a-d3s08-durable', {
    title:'Second view: the same order as a durable function (checkpoint and replay)',
    intro:'Now the order is a Lambda durable function (simplified Python, Durable Execution SDK). Big orders wait for a fraud reviewer first. Watch the <b>checkpoint log</b> and how many times each line really runs. Press <b>Step</b>.',
    init:function(){ return {inv:0, line:-1, ck:[], status:'not started', billed:'', replay:[], hl:''}; },
    steps:[
      {c:'<b>Invocation 1.</b> The handler runs from the top. <code>make_key</code> creates a UUID <b>inside a step</b>, and <code>reserve</code> holds the stock. Each step\'s <b>return value is checkpointed</b> by Lambda before the code moves on.', f:function(s){ s.inv = 1; s.line = 3; s.status = 'RUNNING'; s.ck.push(['make_key', 'k-7f3']); s.ck.push(['reserve', 'res-881']); s.billed = 'compute: invocation 1 running'; s.hl = 'ck'; }},
      {p:'The code creates a callback, sends its ID to the reviewer and calls cb.result(). The reviewer takes two days. What do you pay for compute during those two days?', c:'<b>Nothing for compute.</b> <code>cb.result()</code> has no answer yet, so the SDK checkpoints and the <b>invocation ends</b>: the execution is suspended, not sleeping in a running function. You pay for the durable operations and the checkpoint data stored, not for idle time.', f:function(s){ s.line = 6; s.ck.push(['create_callback', 'cb-19 (pending)']); s.ck.push(['send_review', 'sent']); s.status = 'SUSPENDED (waiting for callback)'; s.billed = 'compute: none while suspended'; s.hl = 'status'; }},
      {c:'The reviewer approves: the review tool calls <code>SendDurableExecutionCallbackSuccess</code> with <code>cb-19</code>. Lambda starts <b>invocation 2</b> and the handler runs <b>from the top again</b>. <code>make_key</code> and <code>reserve</code> do not run: they return <code>k-7f3</code> and <code>res-881</code> from the checkpoints. No new UUID, no second reservation.', f:function(s){ s.inv = 2; s.line = 6; s.status = 'RUNNING'; s.ck[2] = ['create_callback', 'cb-19 approved']; s.replay = ['make_key', 'reserve', 'create_callback', 'send_review']; s.billed = 'compute: invocation 2 running (replay is fast, but billed)'; s.hl = 'replay'; }},
      {c:'<code>charge</code> starts and calls the payment provider with key <code>k-7f3</code>. Then the execution environment <b>crashes</b> before the step returns, so there is <b>no checkpoint</b> for charge.', f:function(s){ s.line = 8; s.status = 'INTERRUPTED'; s.replay = []; s.billed = 'compute: invocation 2 ended by the crash'; s.hl = 'status'; }},
      {p:'Lambda resumes the execution with invocation 3. Which steps run again?', c:'Only <b>charge</b>. The four completed operations replay from checkpoints in milliseconds; charge had no checkpoint, so it runs again. Steps are <b>at-least-once</b> by default. This is why the key was created in a step: the provider sees <b>the same key</b> <code>k-7f3</code> and does not charge twice. A UUID created outside a step would be new on every replay.', f:function(s){ s.inv = 3; s.line = 8; s.status = 'RUNNING'; s.replay = ['make_key', 'reserve', 'create_callback', 'send_review']; s.billed = 'compute: invocation 3 running'; s.hl = 'replay'; }},
      {c:'The provider answers <code>PaymentDeclined</code>, a terminal business error. Ordinary <code>try/except</code> runs the <b>compensations</b> as steps, newest first: <code>release</code> the stock, <code>cancel</code> the order. Each is checkpointed, so a crash between them would not release twice.', f:function(s){ s.line = 11; s.ck.push(['charge', 'PaymentDeclined']); s.ck.push(['release', 'released res-881']); s.ck.push(['cancel', 'CANCELLED']); s.replay = []; s.hl = 'ck'; }},
      {c:'The handler returns <code>"cancelled"</code>; the execution ends. Same saga as the Step Functions view, but written as code you can unit test. Trade-offs: no visual history for auditors, no SDK integrations without code, and you must keep the handler <b>deterministic</b> and pin versions so replays match.', f:function(s){ s.line = 12; s.status = 'SUCCEEDED (result: cancelled)'; s.billed = 'compute: 3 invocations, none during the 2-day wait'; s.hl = 'status'; }}
    ],
    render:function(s, el){
      var code = CODE.map(function(l, i){
        var on = i === s.line;
        return '<div style="white-space:pre;font-family:monospace;font-size:.78rem;padding:0 6px;' + (on ? 'background:var(--tint-p);font-weight:700' : '') + '">' + esc(l) + '</div>';
      }).join('');
      var ck = s.ck.length ? s.ck.map(function(c){
        var rep = s.replay.indexOf(c[0]) >= 0;
        return '<div style="display:flex;justify-content:space-between;gap:6px;padding:3px 6px;border-bottom:1px solid var(--line);font-size:.8rem;' + (rep ? 'background:var(--tint-g)' : '') + '"><code>' + esc(c[0]) + '</code><span>' + esc(c[1]) + (rep ? ' <b>(replayed)</b>' : '') + '</span></div>';
      }).join('') : '<div class="small" style="color:var(--muted);padding:4px 6px">no checkpoints yet</div>';
      var stCol = s.status.indexOf('SUSPENDED') === 0 ? 'var(--accent)' : (s.status === 'INTERRUPTED' ? 'var(--bad)' : (s.status.indexOf('SUCCEEDED') === 0 ? 'var(--ok)' : 'var(--warn)'));
      el.innerHTML = '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
        '<div style="flex:3;min-width:280px;border:2px solid #ED7100;border-radius:10px;padding:6px 0;overflow-x:auto"><div style="font-weight:700;padding:0 8px 4px">Lambda durable function ' + (s.inv ? '&middot; invocation ' + s.inv : '') + '</div>' + code + '</div>' +
        '<div style="flex:2;min-width:220px;display:flex;flex-direction:column;gap:8px">' +
          '<div class="' + (s.hl === 'ck' || s.hl === 'replay' ? 'pop' : '') + '" style="border:2px solid #527FFF;border-radius:10px;padding:6px 0"><div style="font-weight:700;padding:0 8px 4px">Checkpoint log (kept by Lambda)</div>' + ck + '</div>' +
          '<div class="' + (s.hl === 'status' ? 'pop' : '') + '" style="border:1px solid var(--line2);border-radius:8px;padding:6px 8px"><div class="small" style="color:var(--muted)">Execution</div><div style="font-weight:700;color:' + stCol + '">' + esc(s.status) + '</div><div class="small">' + esc(s.billed) + '</div></div>' +
        '</div></div>';
    }
  });
})();
