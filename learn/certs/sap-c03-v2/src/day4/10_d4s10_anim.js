/* ---------- d4s10: a prompt change meets the evaluation gate ---------- */
(function(){
  var STAGES = [
    {k:'commit', t:'Commit', d:'prompt v8 + golden dataset v12'},
    {k:'build',  t:'Build and unit tests', d:'schema, lint, mocks'},
    {k:'eval',   t:'Evaluation job', d:'LLM-as-a-judge, 400 prompts'},
    {k:'gate',   t:'Quality gate', d:'compare with prod baseline'},
    {k:'stage',  t:'Staging', d:'canary, online evaluation'},
    {k:'prod',   t:'Production', d:'alarms on TTFT, errors, score'}
  ];
  // illustrative scores for the example only
  var BASE = {cor:0.86, faith:0.91, harm:0.01};
  Anim('a-d4s10-gate', {
    title:'A prompt change goes through the evaluation gate',
    intro:'A developer shortens the system prompt of a claims RAG assistant (v7 to v8) to cut input tokens. The pipeline has an evaluation stage and a gate: correctness may drop at most 0.02 below the production baseline, faithfulness likewise, and harmfulness must not rise. Scores here are example values. Press <b>Step</b>.',
    init:function(){ return {st:{}, hot:null, cand:null, verdict:null, ver:'v8'}; },
    steps:[
      {c:'The commit holds prompt <b>v8</b> and points to golden dataset <b>v12</b> in S3: 400 real questions with reference answers, including refusal cases. The judge model and judge prompt are pinned.', f:function(s){ s.st.commit = 'ok'; s.hot = 'commit'; }},
      {c:'Build and unit tests pass. They check the template renders and the API call is valid, but they <b>cannot</b> tell whether answers got worse.', f:function(s){ s.st.build = 'ok'; s.hot = 'build'; }},
      {c:'The evaluation stage starts a Bedrock <b>retrieve-and-generate RAG evaluation</b> with an LLM judge on the candidate. (For an AgentCore agent the same stage would run an <b>on-demand evaluation</b>.) Judge tokens bill at Standard on-demand rates.', f:function(s){ s.st.eval = 'run'; s.hot = 'eval'; }},
      {c:'Results arrive: correctness <b>0.79</b>, faithfulness <b>0.90</b>, harmfulness <b>0.01</b>. Input tokens per request fell by a third.', f:function(s){ s.st.eval = 'ok'; s.cand = {cor:0.79, faith:0.90, harm:0.01}; s.hot = 'eval'; }},
      {p:'Predict: v8 is cheaper and faithfulness barely moved. Does the gate promote it?', c:'<b>Blocked.</b> Correctness dropped 0.07, beyond the 0.02 tolerance. The shorter prompt removed the instruction to cite the policy section, so answers became vaguer. Cost savings do not override a quality floor; the pipeline stops and nothing reaches staging.', f:function(s){ s.st.gate = 'bad'; s.verdict = 'block'; s.hot = 'gate'; }},
      {c:'The developer restores the citation instruction as prompt <b>v9</b>, still shorter than v7. The pipeline reruns on the <b>same dataset and judge</b>: correctness <b>0.87</b>, faithfulness <b>0.92</b>, harmfulness <b>0.01</b>.', f:function(s){ s.ver = 'v9'; s.st.gate = null; s.st.eval = 'ok'; s.cand = {cor:0.87, faith:0.92, harm:0.01}; s.verdict = null; s.hot = 'eval'; }},
      {c:'Gate passes. Staging receives a canary share of traffic with <b>online evaluation</b> sampling live traces; then production.', f:function(s){ s.st.gate = 'ok'; s.st.stage = 'ok'; s.verdict = 'pass'; s.hot = 'stage'; }},
      {p:'Predict: in production, which signals would catch a regression the dataset missed?', c:'The <b>online evaluation score</b> (sampled live traces, with alerts) catches quality drops. CloudWatch alarms on <b>TimeToFirstToken</b>, errors and <b>InvocationThrottles</b> catch operational ones. Latency alone would never have caught the v8 problem.', f:function(s){ s.st.prod = 'ok'; s.hot = 'prod'; }}
    ],
    render:function(s, el){
      var colr = {ok:'var(--ok)', bad:'var(--bad)', run:'var(--warn)'};
      var bg = {ok:'var(--tint-g)', bad:'var(--tint-r)', run:'var(--tint-y)'};
      var pipe = STAGES.map(function(x, i){
        var v = s.st[x.k], hot = s.hot === x.k;
        var st = v ? 'background:' + bg[v] + ';border:1.5px solid ' + colr[v] + ';color:var(--ink)' : 'background:var(--card);border:1px solid var(--line2);color:var(--muted);opacity:.7';
        if (hot) st += ';box-shadow:0 0 0 3px var(--tint-p)';
        var mark = v === 'ok' ? '&#10003; ' : (v === 'bad' ? '&times; ' : (v === 'run' ? '&middot;&middot;&middot; ' : ''));
        return (i ? '<span style="align-self:center;color:var(--muted)">&rarr;</span>' : '') + '<div class="' + (hot ? 'pop' : '') + '" style="' + st + ';border-radius:8px;padding:6px 8px;min-width:110px;flex:1;font-size:.82rem"><b>' + mark + esc(x.t) + '</b><div class="small">' + esc(x.k === 'commit' ? 'prompt ' + s.ver + ' + golden dataset v12' : x.d) + '</div></div>';
      }).join('');
      var tbl = '';
      if (s.cand){
        var rows = [['Correctness', 'cor', 0.02, true], ['Faithfulness', 'faith', 0.02, true], ['Harmfulness', 'harm', 0, false]];
        tbl = '<table class="t" style="margin-top:10px;font-size:.84rem"><tr><th>Metric</th><th>Prod baseline (v7)</th><th>Candidate (' + esc(s.ver) + ')</th><th>Rule</th><th>Result</th></tr>' + rows.map(function(r){
          var b = BASE[r[1]], c = s.cand[r[1]];
          var ok = r[3] ? (c >= b - r[2] - 1e-9) : (c <= b + 1e-9);
          return '<tr><td>' + r[0] + '</td><td>' + b.toFixed(2) + '</td><td><b>' + c.toFixed(2) + '</b></td><td>' + (r[3] ? 'drop at most ' + r[2].toFixed(2) : 'must not rise') + '</td><td style="color:' + (ok ? 'var(--ok)' : 'var(--bad)') + ';font-weight:700">' + (ok ? 'pass' : 'FAIL') + '</td></tr>';
        }).join('') + '</table>';
      }
      var v = '';
      if (s.verdict === 'block') v = '<div class="flash" style="margin-top:8px;padding:6px 10px;border-radius:8px;background:var(--tint-r);color:var(--bad);font-weight:700">Gate: promotion blocked for ' + esc(s.ver) + '</div>';
      if (s.verdict === 'pass') v = '<div class="flash" style="margin-top:8px;padding:6px 10px;border-radius:8px;background:var(--tint-g);color:var(--ok);font-weight:700">Gate: ' + esc(s.ver) + ' promoted to staging</div>';
      el.innerHTML = '<div style="display:flex;gap:6px;flex-wrap:wrap">' + pipe + '</div>' + tbl + v;
    }
  });
})();
