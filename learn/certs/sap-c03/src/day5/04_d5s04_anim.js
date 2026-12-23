/* ---------- d5s04: pick the constraints, see the mainframe approach ---------- */
(function(){
  var el = document.getElementById('a-d5s04-path');
  if (!el) return;
  var S = {skills:'keep', deadline:'hard', risk:'low', goal:'exit', guess:null};
  var Q = [
    ['skills', 'COBOL skills', [['keep', 'Keep the COBOL team'], ['retiring', 'COBOL skills are retiring']]],
    ['deadline', 'Deadline', [['hard', 'Hard exit date (licence or hardware renewal)'], ['flex', 'Flexible, multi-year program']]],
    ['risk', 'Risk appetite', [['low', 'Low: logic must not change'], ['med', 'Medium: change with strong testing']]],
    ['goal', 'Main goal', [['exit', 'Cut mainframe cost and exit'], ['agile', 'New features, APIs and real time']]]
  ];
  var PATHS = ['Replatform', 'Automated refactor', 'Reimagine', 'Mixed plan'];
  function verdict(){
    var r;
    if (S.goal === 'agile' && S.deadline === 'flex' && S.risk === 'med'){
      r = {p:'Reimagine', what:'Reimagine the domains that matter, domain by domain', how:'AWS Transform for mainframe extracts business rules, data lineage and a data dictionary into testable requirements; teams build microservices from them with coding agents, behind an anti-corruption layer, while the mainframe keeps running the rest.',
        not:'Replatform keeps the old structure that blocks new features; a straight COBOL-to-Java refactor keeps it too, only in Java.'};
    } else if (S.goal === 'agile'){
      r = {p:'Mixed plan', what:'Replatform or refactor the estate first, then reimagine one or two domains', how:'Your goal wants change, but ' + (S.deadline === 'hard' ? 'the hard date' : 'the low risk appetite') + ' rules out rebuilding everything. Move the estate with the low-change path, then rebuild the domain the business cares about (for example payments) as services exposed through APIs.',
        not:'A full reimagine of the whole estate under these constraints is the big-bang risk the stem warns against.'};
    } else if (S.skills === 'keep'){
      r = {p:'Replatform', what:'Recompile COBOL on a vendor-direct compatible runtime on EC2', how:'The code and the team stay; JCL and CICS behavior is reproduced, so testing targets the runtime, not rewritten logic. Db2 data loads with DMS (full load only from Db2 for z/OS), batch moves later to Step Functions if wanted' + (S.deadline === 'flex' ? '. With time to spare you can still refactor single domains later, once the team is ready.' : '.'),
        not:'AWS Mainframe Modernization managed and self-managed runtimes are closed to new customers, so the runtime comes from the vendor. Refactor to Java would strand the COBOL team and lengthen testing.'};
    } else {
      r = {p:'Automated refactor', what:'AWS Transform for mainframe: analyze, decompose, refactor COBOL to Java', how:'The business logic is preserved as maintainable Java, VSAM layouts map to relational tables, and the automated testing workflow (scenarios recorded on the mainframe, rerun on AWS) proves functional equivalence' + (S.deadline === 'hard' ? '. Plan waves by domain to fit the exit date.' : '.'),
        not:'Replatform keeps COBOL nobody can maintain; reimagine is not needed when the goal is cost and exit.'};
    }
    return r;
  }
  function draw(){
    var v = verdict();
    var ctl = Q.map(function(q){
      return '<div style="margin:4px 0"><div class="small" style="font-weight:700">' + esc(q[1]) + '</div>' + q[2].map(function(o){
        var on = S[q[0]] === o[0];
        return '<button class="btn sm" data-k="' + q[0] + '" data-v="' + o[0] + '" style="margin:2px 4px 2px 0' + (on ? ';outline:2px solid var(--accent);background:var(--tint-p)' : '') + '">' + esc(o[1]) + '</button>';
      }).join('') + '</div>';
    }).join('');
    var res;
    if (S.guess === null){
      res = '<div style="margin-top:10px;padding:8px 10px;border:1px dashed var(--line2);border-radius:8px"><b>Predict:</b> which approach fits these constraints? ' +
        PATHS.map(function(p){ return '<button class="btn sm" data-g="' + esc(p) + '">' + esc(p) + '</button>'; }).join(' ') + '</div>';
    } else {
      var right = S.guess === v.p;
      res = '<div class="pop" style="margin-top:10px;padding:8px 10px;border-radius:8px;background:' + (right ? 'var(--tint-g)' : 'var(--tint-y)') + '">' +
        '<div class="small">' + (right ? '&#10003; Your prediction was right.' : 'You picked ' + esc(S.guess) + '. The better fit:') + '</div>' +
        '<div style="font-weight:700;margin-top:2px">' + esc(v.p) + ': ' + esc(v.what) + '</div>' +
        '<div style="font-size:.88rem;margin-top:4px"><b>How:</b> ' + esc(v.how) + '</div>' +
        '<div style="font-size:.88rem;margin-top:4px"><b>Not the alternatives:</b> ' + esc(v.not) + '</div></div>';
    }
    el.innerHTML = '<div class="anim-h"><b>&#9654; Mainframe constraints to approach: set, predict, check</b></div><div class="stage">' + ctl + res + '</div>';
    $$('button[data-k]', el).forEach(function(b){ b.addEventListener('click', function(){ S[b.getAttribute('data-k')] = b.getAttribute('data-v'); S.guess = null; draw(); }); });
    $$('button[data-g]', el).forEach(function(b){ b.addEventListener('click', function(){ S.guess = b.getAttribute('data-g'); draw(); }); });
  }
  draw();
})();
