/* ---------- d3s06: SQS FIFO message groups and deduplication, step by step ---------- */
(function(){
  Anim('a-d3s06-fifo', {
    title:'SQS FIFO: message groups, deduplication and the visibility timeout',
    intro:'An order service writes to the FIFO queue <b>orders.fifo</b>. Group <b>order-17</b> and group <b>order-42</b> are two different orders. Two consumers poll with MaxNumberOfMessages=1 and a 30 s visibility timeout. Press <b>Step</b>.',
    init:function(){ return {m:[], c1:null, c2:null, call:null, hl:'', ghost:null}; },
    steps:[
      {c:'The producer sends three messages. Each carries a <b>MessageGroupId</b> (mandatory on FIFO) and a <b>MessageDeduplicationId</b>. SQS keeps them in order <b>within each group</b>: A1 before A2 in order-17; B1 alone in order-42.',
       f:function(s){ s.m = [{id:'A1', g:'order-17', d:'m-001', st:'wait', rc:0}, {id:'A2', g:'order-17', d:'m-002', st:'wait', rc:0}, {id:'B1', g:'order-42', d:'m-003', st:'wait', rc:0}]; s.call = {t:'SendMessage x3', r:'3 messages stored', ok:true}; s.hl = 'q'; }},
      {p:'The SendMessage call for A2 timed out at the producer, so the SDK retries it 40 seconds later with the same deduplication ID m-002. How many copies of A2 are now in the queue?',
       c:'<b>One.</b> SQS answers the retry with success but does not store it: the same deduplication ID arrived inside the <b>5-minute deduplication interval</b>. This is what "exactly-once processing" means on FIFO: producer retries cannot create duplicates. With content-based deduplication, a SHA-256 hash of the body plays the role of the ID.',
       f:function(s){ s.ghost = 'A2 retry (m-002): accepted, not stored'; s.call = {t:'SendMessage A2 again, MessageDeduplicationId=m-002, t+40 s', r:'200 OK, deduplicated', ok:true}; s.hl = 'ghost'; }},
      {c:'Consumer 1 calls ReceiveMessage and gets <b>A1</b>. A1 stays in the queue but is <b>in flight</b>: hidden for 30 s. Group order-17 is now <b>locked</b>.',
       f:function(s){ s.ghost = null; s.m[0].st = 'fly'; s.m[0].rc = 1; s.c1 = 'A1'; s.call = {t:'C1: ReceiveMessage', r:'A1 (receive count 1)', ok:true}; s.hl = 'c1'; }},
      {p:'Consumer 2 polls now. A2 was sent before B1. Which message does consumer 2 receive?',
       c:'<b>B1.</b> While any message of group order-17 is in flight, SQS returns <b>no other message from that group</b>. That is how order is kept per group, and it is also why groups, not consumers, set the maximum parallelism of a FIFO queue.',
       f:function(s){ s.m[2].st = 'fly'; s.m[2].rc = 1; s.c2 = 'B1'; s.call = {t:'C2: ReceiveMessage', r:'B1 (order-17 is locked)', ok:true}; s.hl = 'c2'; }},
      {c:'Consumer 2 finishes and deletes B1. Consumer 1 <b>charges the card for A1 and then crashes</b> before DeleteMessage. After 30 s the visibility timeout expires and A1 is visible again with receive count 2. The next receive returns <b>A1 again, not A2</b>: order is safe, but the charge would run twice.',
       f:function(s){ s.m[2].st = 'done'; s.c2 = null; s.c1 = null; s.m[0].st = 'fly'; s.m[0].rc = 2; s.c2 = 'A1'; s.call = {t:'C1 crashed; visibility timeout expired; C2: ReceiveMessage', r:'A1 (receive count 2) - a duplicate delivery', ok:false}; s.hl = 'c2'; }},
      {c:'Consumer 2 is <b>idempotent</b>: it finds order-17 already recorded in its DynamoDB idempotency table, skips the charge and deletes A1. Group order-17 unlocks and the next receive returns <b>A2</b>. If A1 kept failing, after <b>maxReceiveCount</b> receives the redrive policy would move it to a FIFO DLQ.',
       f:function(s){ s.m[0].st = 'done'; s.c2 = null; s.m[1].st = 'fly'; s.m[1].rc = 1; s.c1 = 'A2'; s.call = {t:'C2: DeleteMessage A1; C1: ReceiveMessage', r:'A2 (receive count 1)', ok:true}; s.hl = 'c1'; }},
      {c:'Ten minutes later a batch job replays A2 with the same ID m-002. The 5-minute window has passed, so SQS <b>stores it as a new message</b>. Deduplication is a short producer-retry guard, not a business guarantee. The idempotent consumer is what makes the system safe.',
       f:function(s){ s.m[1].st = 'done'; s.c1 = null; s.m.push({id:'A2*', g:'order-17', d:'m-002', st:'wait', rc:0}); s.call = {t:'SendMessage A2, MessageDeduplicationId=m-002, t+10 min', r:'stored again: outside the 5-minute window', ok:false}; s.hl = 'q'; }}
    ],
    render:function(s, el){
      function chip(m){
        var bg = m.st === 'fly' ? '#ED7100' : (m.st === 'done' ? 'var(--soft2)' : '#E7157B');
        var col = m.st === 'done' ? 'var(--muted)' : '#fff';
        var dec = m.st === 'done' ? 'text-decoration:line-through;' : '';
        var lab = m.st === 'fly' ? ' in flight' : (m.st === 'done' ? ' deleted' : '');
        return '<span style="display:inline-block;margin:3px 4px 3px 0;padding:4px 8px;border-radius:6px;font-size:.8rem;background:' + bg + ';color:' + col + ';' + dec + '">' + esc(m.id) + ' <span style="opacity:.85">' + esc(m.d) + (m.rc ? ' rc=' + m.rc : '') + lab + '</span></span>';
      }
      function lane(g){
        var ms = s.m.filter(function(m){ return m.g === g; });
        var locked = ms.some(function(m){ return m.st === 'fly'; });
        return '<div style="border:1px solid var(--line2);border-radius:8px;padding:6px 8px;margin-top:6px;background:' + (locked ? 'var(--tint-y)' : 'var(--card)') + '"><div class="small"><b>group ' + g + '</b>' + (locked ? ' - locked: a message is in flight' : '') + '</div>' + (ms.length ? ms.map(chip).join('') : '<span class="small" style="color:var(--muted)">empty</span>') + '</div>';
      }
      function cons(name, key){
        var v = s[key];
        return '<div class="' + (s.hl === key ? 'pop' : '') + '" style="border:2px solid #ED7100;border-radius:10px;padding:8px 10px;margin-bottom:8px"><div style="font-weight:700">' + name + '</div><div class="small" style="margin-top:4px">' + (v ? 'processing <b>' + esc(v) + '</b>' : '<span style="color:var(--muted)">idle</span>') + '</div></div>';
      }
      var ghost = s.ghost ? '<div class="pop" style="margin-top:6px;padding:4px 8px;border:2px dashed var(--line2);border-radius:6px;font-size:.8rem;color:var(--muted)">' + esc(s.ghost) + '</div>' : '';
      var q = '<div class="' + (s.hl === 'q' ? 'pop' : '') + '" style="flex:2;min-width:240px;border:2px solid #E7157B;border-radius:10px;padding:8px 10px"><div style="font-weight:700">orders.fifo</div><div class="small" style="color:var(--muted)">order kept within each message group</div>' + lane('order-17') + lane('order-42') + ghost + '</div>';
      var prod = '<div style="flex:1;min-width:150px;border:2px solid #ED7100;border-radius:10px;padding:8px 10px"><div style="font-weight:700">Producer</div><div class="small" style="margin-top:4px">order service, sends with MessageGroupId and MessageDeduplicationId</div></div>';
      var cs = '<div style="flex:1;min-width:160px">' + cons('Consumer 1', 'c1') + cons('Consumer 2', 'c2') + '</div>';
      var call = '';
      if (s.call){
        call = '<div class="pop" style="margin-top:10px;border:1px solid var(--line2);border-radius:8px;padding:8px 10px;font-size:.85rem;background:' + (s.call.ok ? 'var(--tint-g)' : 'var(--tint-r)') + '"><code>' + esc(s.call.t) + '</code><br>&rarr; <b style="color:' + (s.call.ok ? 'var(--ok)' : 'var(--bad)') + '">' + esc(s.call.r) + '</b></div>';
      }
      el.innerHTML = '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start">' + prod + q + cs + '</div>' + call;
    }
  });
})();

/* ---------- d3s06: messaging chooser ---------- */
(function(){
  var el = document.getElementById('a-d3s06-chooser');
  if (!el) return;
  var S = {cons:'one', ord:0, rep:0, tp:'mod', route:0};
  var Q = [
    ['cons', 'Who consumes each message?', [['one', 'One consumer group (a work queue)'], ['many', 'Several independent consumers']]],
    ['ord', 'Must order be kept per entity?', [[0, 'No'], [1, 'Yes, per order / device / account']]],
    ['rep', 'Must consumers re-read past data later?', [[0, 'No'], [1, 'Yes, replay or reprocess']]],
    ['tp', 'Sustained volume?', [['mod', 'Moderate, bursty'], ['high', 'Very high, continuous stream']]],
    ['route', 'Route by message content to different targets?', [[0, 'No'], [1, 'Yes, rules on fields']]]
  ];
  function pick(){
    if (S.tp === 'high' && (S.ord || S.rep || S.cons === 'many')){
      return {svc:'Kinesis Data Streams', col:'#8C4FFF', why:'A partition key keeps each entity on one shard, in order. Records stay for 24 hours up to 365 days, so any consumer can restart from an old position. Each consumer reads independently; enhanced fan-out gives each one its own 2 MB/s per shard.',
        watch:'You size shards (or use on-demand), consumers checkpoint their position, and content routing is not built in: filter in the consumer, in Lambda filter criteria or in an EventBridge Pipe.' + (S.route ? ' Your routing need points to EventBridge Pipes or a Lambda router in front of targets.' : '')};
    }
    if (S.tp === 'high'){
      return {svc:'SQS standard queue', col:'#E7157B', why:'Nearly unlimited throughput per API action, at-least-once delivery, and workers that scale out by simply polling more.', watch:'Duplicates and out-of-order delivery happen; make the consumer idempotent and give it a DLQ.'};
    }
    if (S.cons === 'many'){
      if (S.ord){
        return {svc:'SNS FIFO topic fanning out to SQS FIFO queues', col:'#E7157B', why:'SNS FIFO keeps order per message group and drops duplicates, and each consuming service gets its own FIFO queue with its own pace and DLQ.',
          watch:'Order holds only for FIFO queue subscribers. ' + (S.rep ? 'For replay, turn on the FIFO topic archive (1 to 365 days) and replay to a subscription; if many consumers re-read history often, Kinesis Data Streams fits better.' : 'Throughput defaults are per group and per topic, so spread messages across many group IDs.')};
      }
      if (S.route || S.rep){
        return {svc:'EventBridge event bus with rules', col:'#E7157B', why:'Rules match any field of the event and send it to up to 5 targets each, usually one SQS queue per consuming service.' + (S.rep ? ' An archive lets you replay a time window after a consumer bug is fixed.' : ''),
          watch:'Delivery is at least once with no ordering. Give every target a DLQ (standard SQS), because events are dropped after 24 hours or 185 attempts by default.'};
      }
      return {svc:'SNS standard topic fanning out to SQS queues', col:'#E7157B', why:'Publish once; each service subscribes its own queue, buffering at its own pace. Filter policies on attributes or the body trim what each queue receives.', watch:'At-least-once and no order: consumers must be idempotent. Use EventBridge instead when routing rules get complex or AWS and SaaS events are sources.'};
    }
    if (S.rep){
      return {svc:'Kinesis Data Streams (or EventBridge with an archive)', col:'#8C4FFF', why:'A queue deletes what it delivers. A stream keeps records for the retention period so the consumer can re-read them' + (S.ord ? ', in order per partition key.' : '.'),
        watch:'At moderate volume an on-demand stream avoids shard planning. If order does not matter and replay is occasional, an EventBridge archive in front of an SQS target also works.'};
    }
    if (S.ord){
      return {svc:'SQS FIFO queue, MessageGroupId per entity', col:'#E7157B', why:'Strict order within each group, parallel processing across groups, and producer retries deduplicated for 5 minutes.', watch:'One group for everything serializes the queue. A poisoned message blocks its group until maxReceiveCount sends it to a FIFO DLQ, and consumers still need idempotency.'};
    }
    if (S.route){
      return {svc:'EventBridge rule targeting an SQS queue', col:'#E7157B', why:'Rules send each event type to the right queue or function by content, without routing code in the producer.', watch:'Add a DLQ to each target and keep consumers idempotent.'};
    }
    return {svc:'SQS standard queue', col:'#E7157B', why:'The simplest buffer between a producer and a pool of workers: at-least-once, best-effort order, nearly unlimited throughput.', watch:'Set the visibility timeout above the processing time, use long polling, add a DLQ with a sensible maxReceiveCount.'};
  }
  function draw(){
    var r = pick();
    var rows = Q.map(function(q){
      return '<div style="margin:6px 0"><div class="small" style="font-weight:700">' + esc(q[1]) + '</div>' + q[2].map(function(o){
        var on = String(S[q[0]]) === String(o[0]);
        return '<button class="btn sm" data-k="' + q[0] + '" data-v="' + o[0] + '" style="margin:3px 4px 0 0;' + (on ? 'background:var(--accent);color:#fff;border-color:var(--accent)' : '') + '">' + esc(o[1]) + '</button>';
      }).join('') + '</div>';
    }).join('');
    el.innerHTML = '<div class="anim-h"><b>&#9654; Messaging chooser: describe the need, see the primitive</b></div><div class="stage">' + rows +
      '<div class="pop" style="margin-top:10px;padding:10px 12px;border:2px solid ' + r.col + ';border-radius:10px;background:var(--card)">' +
      '<div style="font-weight:700;font-size:1.02rem">' + esc(r.svc) + '</div>' +
      '<div style="margin-top:4px;font-size:.9rem"><b>Why:</b> ' + esc(r.why) + '</div>' +
      '<div style="margin-top:4px;font-size:.9rem;padding:6px 8px;border-radius:6px;background:var(--tint-y)"><b>Watch out:</b> ' + esc(r.watch) + '</div></div></div>';
    $$('button[data-k]', el).forEach(function(b){ b.addEventListener('click', function(){
      var k = b.getAttribute('data-k'), v = b.getAttribute('data-v');
      S[k] = (k === 'cons' || k === 'tp') ? v : +v; draw();
    }); });
  }
  draw();
})();
