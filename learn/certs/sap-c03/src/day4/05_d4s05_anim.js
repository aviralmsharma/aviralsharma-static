/* ---------- d4s05: SageMaker AI inference option chooser ---------- */
(function(){
  var el = document.getElementById('a-d4s05-chooser');
  if (!el) return;
  var S = {wait:'sync', size:'small', traffic:'steady', gpu:'no'};
  var OPT = {
    wait:['How long can the caller wait?', [['sync','Waits for the answer (seconds)'], ['minutes','Can wait minutes, up to 1 hour'], ['offline','Offline: whole dataset, hours are fine']]],
    size:['Payload per request', [['small','Up to 4 MB'], ['mid','4 MB to 25 MB'], ['large','25 MB to 1 GB'], ['dataset','A dataset of many GB in S3']]],
    traffic:['Traffic pattern', [['steady','Steady, busy most of the day'], ['spiky','Bursts with long idle periods'], ['sched','A scheduled run, nothing in between']]],
    gpu:['Model needs a GPU?', [['no','No, CPU is enough'], ['yes','Yes']]]
  };
  var PRE = [
    ['Fraud score at checkout', {wait:'sync', size:'small', traffic:'steady', gpu:'no'}],
    ['Internal tool, used a few times a day', {wait:'sync', size:'small', traffic:'spiky', gpu:'no'}],
    ['Video frames, 300 MB each', {wait:'minutes', size:'large', traffic:'spiky', gpu:'yes'}],
    ['Nightly churn scores', {wait:'offline', size:'dataset', traffic:'sched', gpu:'no'}],
    ['GPU vision model, idle at night', {wait:'sync', size:'mid', traffic:'spiky', gpu:'yes'}]
  ];
  function pick(){
    if (S.wait === 'offline' || S.size === 'dataset')
      return {o:'Batch transform', c:'#7AA116', why:'Nobody waits for a single answer: a job reads the dataset from S3, runs the model and writes results to S3, then stops. Nothing is billed between runs.', near:'Asynchronous Inference also works on S3 objects, but it is built for individual requests and keeps an endpoint configured. For a whole dataset on a schedule, batch is simpler.'};
    if (S.size === 'large' || S.wait === 'minutes')
      return {o:'Asynchronous Inference', c:'#01A88D', why:'Put the payload in S3 (up to 1 GB) and call InvokeEndpointAsync; processing can take up to 1 hour, results land in S3 and SNS can notify on success or error.' + (S.traffic !== 'steady' ? ' With idle periods, scale the instance count to zero and back on the backlog.' : '') + (S.gpu === 'yes' ? ' GPU instance types are available.' : ''), near:(S.wait === 'sync' ? 'You chose "waits for the answer", but a payload over 25 MB cannot go to a real-time endpoint. Make the client asynchronous (poll S3 or subscribe to SNS). ' : '') + 'Real-time is limited to 25 MB and 60 s; serverless to 4 MB and 60 s.'};
    if (S.size === 'mid')
      return {o:'Real-time endpoint', c:'#ED7100', why:'Payloads between 4 and 25 MB rule out serverless (4 MB). A real-time endpoint answers within 60 s with auto scaling' + (S.gpu === 'yes' ? ' on GPU instances' : '') + '.' + (S.traffic === 'spiky' ? ' For long idle periods, host the model as an inference component and allow scale to zero, accepting that scale-out after idle takes minutes.' : ''), near:'Serverless Inference would be cheaper for idle periods but rejects payloads over 4 MB' + (S.gpu === 'yes' ? ' and has no GPUs' : '') + '.'};
    if (S.gpu === 'yes')
      return {o:'Real-time endpoint', c:'#ED7100', why:'Serverless Inference has no GPUs, so an interactive GPU model needs a real-time endpoint with GPU instances and auto scaling.' + (S.traffic === 'spiky' ? ' For idle periods, use inference components with scale to zero (scale-out takes minutes), or Asynchronous Inference if callers can wait.' : ''), near:'Serverless Inference matches the small payload, but the GPU requirement rules it out.'};
    if (S.traffic === 'steady')
      return {o:'Real-time endpoint', c:'#ED7100', why:'Steady traffic keeps instances busy, so per-instance pricing beats per-request pricing, and there are no cold starts. Use target tracking on InvocationsPerInstance; consider SageMaker Savings Plans for the baseline.', near:'Serverless Inference would work technically (small payload, CPU) but adds cold starts and per-use pricing that suits idle periods, not constant load.'};
    return {o:'Serverless Inference', c:'#527FFF', why:'Small CPU model, idle periods: Serverless Inference scales to zero and bills per use. Choose 1,024 to 6,144 MB of memory (which also sets CPU) and a max concurrency up to 200. Add provisioned concurrency if bursts are predictable and cold starts hurt.', near:'A real-time endpoint gives steady low latency but bills instances while idle. Also check the exclusions: no VPC configuration, no data capture or Model Monitor.'};
  }
  function sel(k){
    return '<label style="display:block;font-size:.85rem;margin-top:6px"><b>' + OPT[k][0] + '</b><br><select data-k="' + k + '" style="max-width:100%">' +
      OPT[k][1].map(function(o){ return '<option value="' + o[0] + '"' + (S[k] === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>';
  }
  function draw(){
    var r = pick();
    el.innerHTML = '<div class="anim-h"><b>&#9654; Inference option chooser: set the workload, see the option and the near miss</b></div><div class="stage">' +
      '<div class="small" style="margin-bottom:6px">Try a scenario: ' + PRE.map(function(p, i){ return '<button class="btn sm" data-p="' + i + '">' + esc(p[0]) + '</button>'; }).join(' ') + '</div>' +
      '<div class="two"><div>' + sel('wait') + sel('size') + '</div><div>' + sel('traffic') + sel('gpu') + '</div></div>' +
      '<div class="pop" style="margin-top:12px;border:1px solid var(--line2);border-radius:10px;padding:10px 12px;background:var(--soft)">' +
        '<span style="display:inline-block;padding:4px 10px;border-radius:6px;color:#fff;font-weight:700;background:' + r.c + '">' + esc(r.o) + '</span>' +
        '<div style="margin-top:8px;font-size:.9rem"><b>Why:</b> ' + esc(r.why) + '</div>' +
        '<div style="margin-top:6px;font-size:.88rem;color:var(--muted)"><b>Near miss:</b> ' + esc(r.near) + '</div></div></div>';
    $$('select[data-k]', el).forEach(function(i){ i.addEventListener('change', function(){ S[i.getAttribute('data-k')] = i.value; draw(); }); });
    $$('button[data-p]', el).forEach(function(b){ b.addEventListener('click', function(){ var p = PRE[+b.getAttribute('data-p')][1]; for (var k in p) S[k] = p[k]; draw(); }); });
  }
  draw();
})();
