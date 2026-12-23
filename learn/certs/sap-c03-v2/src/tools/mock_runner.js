/* mock runner: drives mock.html headlessly and prints PASS/FAIL lines into a pre with id smokeout */
(function(){
  var out = [], fails = 0;
  function ok(c, m){ out.push((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; }
  try {
    ['', '-history', '-missed', '-seen'].forEach(function(s){ localStorage.removeItem(ROOT + ':mock' + s); });
    home();
    ok(!window.__errs.length, 'no load errors ' + window.__errs.join(' | '));
    ok(POOL.length > 150, 'pool size ' + POOL.length);
    ok(POOL.every(function(q){ return q.q && q.o && q.o.length >= 4 && q.w && q.w.length === q.o.length && q.file && q.s && q.dom >= 1 && q.dom <= 5; }), 'every pool question has stem, 4+ options, a reason per option, a link and a domain');
    ok(POOL.every(function(q){ return rightSet(q).every(function(k){ return k >= 0 && k < q.o.length; }); }), 'every answer index is in range');
    ok($$('.mode').length === 4, 'four mode cards');
    $('#full').click();
    var st = lsGet(KEY), dc = {};
    st.qs.forEach(function(id){ var d = BYID[id].dom; dc[d] = (dc[d] || 0) + 1; });
    ok(st.qs.length === 75, 'full mock has 75 questions (' + st.qs.length + ')');
    ok(dc[1] === 19 && dc[2] === 19 && dc[3] === 11 && dc[4] === 11 && dc[5] === 15, 'domain counts ' + JSON.stringify(dc));
    ok(new Set(st.qs).size === 75, 'no duplicate questions');
    ok(st.end - st.t0 === 180 * 60e3, '180-minute clock');
    ok(!$('#clock').hidden && /^1[78]\d:\d\d$/.test($('#clock').textContent), 'clock shows ' + $('#clock').textContent);
    ok(!$('.owhy', app), 'no explanations during a full mock');
    var multi = 0, rightCount = 0;
    for (var i = 0; i < 75; i++) {
      var q = BYID[st.qs[i]], want = rightSet(q), useRight = i % 3 !== 0;
      var picksWanted = useRight ? want : (isMulti(q) ? [want[0], q.o.map(function(_, k){ return k; }).filter(function(k){ return want.indexOf(k) < 0; })[0]] : [q.o.map(function(_, k){ return k; }).filter(function(k){ return want.indexOf(k) < 0; })[0]]);
      if (isMulti(q)) multi++;
      if (useRight) rightCount++;
      picksWanted.forEach(function(k){ $('.opt[data-k="' + k + '"]', app).click(); });
      if (i === 5) $('#flag').click();
      $('#next').click();
    }
    ok(multi > 0, multi + ' multiple-response questions answered');
    ok(/Review before you submit/.test(app.textContent), 'review screen shown');
    ok(/(^|\D)0 unanswered/.test(app.textContent.replace(/\s+/g, ' ')), 'review: 0 unanswered');
    ok(/1 flagged/.test(app.textContent), 'review: 1 flagged');
    $('#go').click();
    var r = score(lsGet(KEY));
    ok(r.c === rightCount, 'score ' + r.c + ' = intended ' + rightCount);
    ok($$('.bars .br').length === 5, 'five domain bars');
    ok($$('#rev .revq').length === 75, 'review lists 75 questions');
    ok($$('#rev .owhy').length >= 75 * 4, 'reasons shown for every option');
    ok(hist().length === 1, 'history has 1 attempt');
    ok(Object.keys(lsGet(MKEY)).length === 75 - rightCount, 'missed list = ' + Object.keys(lsGet(MKEY)).length);
    ok(Object.keys(lsGet(SKEY)).length === 75, 'seen list = 75');
    $('#onlywrong').click();
    ok($$('#rev .revq').length === 75 - rightCount, 'only-wrong filter shows ' + $$('#rev .revq').length);
    ok($$('abbr', app).length > 50, $$('abbr', app).length + ' acronym tooltips in results');
    $('#again').click();
    ok($$('table.t tr').length >= 2 && /Full mock/.test(app.textContent), 'history table on home');
    $('#half').click();
    st = lsGet(KEY); dc = {};
    st.qs.forEach(function(id){ var d = BYID[id].dom; dc[d] = (dc[d] || 0) + 1; });
    ok(st.qs.length === 38 && dc[1] === 9 && dc[2] === 9 && dc[3] === 6 && dc[4] === 6 && dc[5] === 8, 'half mock 38: ' + JSON.stringify(dc));
    var seenBefore = st.qs.filter(function(id){ return false; });
    home();
    ok(!!$('#resume'), 'resume offered for exam in progress');
    lsSet(KEY, {}); home();
    $('#ddom').value = '3'; $('#dnum').value = '10'; $('#drill').click();
    st = lsGet(KEY);
    ok(st.qs.length === 10 && st.qs.every(function(id){ return BYID[id].dom === 3; }) && !st.end, 'untimed D3 drill of 10');
    var q0 = BYID[st.qs[0]]; rightSet(q0).forEach(function(k){ $('.opt[data-k="' + k + '"]', app).click(); });
    ok($$('.owhy', app).length === q0.o.length && /Correct\./.test(app.textContent), 'drill shows reasons after the answer');
    $('#submit').click();
    ok(/results/.test(app.textContent), 'drill finish shows results');
    $('#again').click();
    ok(/Retry \d+ missed/.test($('#missed').textContent) && !$('#missed').disabled, 'retry missed: ' + $('#missed').textContent);
    $('#missed').click();
    ok(lsGet(KEY).qs.length === Object.keys(lsGet(MKEY)).length, 'retry set matches missed list');
    lsSet(KEY, {}); home();
    ok(!window.__errs.length, 'no runtime errors ' + window.__errs.join(' | '));
  } catch (e) { ok(false, 'exception ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
  ['', '-history', '-missed', '-seen'].forEach(function(s){ localStorage.removeItem(ROOT + ':mock' + s); });
  var pre = document.createElement('pre'); pre.id = 'smokeout'; pre.textContent = out.join('\n') + '\n' + (fails ? fails + ' FAILED' : 'ALL PASS') + '\nEND'; document.body.appendChild(pre);
})();
