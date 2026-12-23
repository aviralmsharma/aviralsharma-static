/* ---------- day exam ----------
   EXAM = [{s, k, q, o, a, e, w}]: full-length scenario questions for the whole day.
   Timer = PAGE.examMin (default 2.4 min per question, like the real exam). Multiple response supported. */
(function(){
  var w = $('#examwrap'); if (!w || !EXAM.length) return;
  var timer = null, N = EXAM.length, MIN = PAGE.examMin || Math.round(N * 2.4);
  function intro(){
    var last = store.q.exam ? '<p class="small">Best so far: ' + store.q.exam.c + '/' + store.q.exam.t + '</p>' : '';
    w.innerHTML = last + '<p>' + N + ' exam-style questions on today\'s material, ' + MIN + ' minutes (the real exam gives you 2.4 minutes per question). Answers and the reasons for every option appear after you submit.</p><button class="btn pri" id="exgo">Start the day exam (' + MIN + ' min timer)</button>';
    $('#exgo').onclick = start;
  }
  function start(){
    var items = shuffle(EXAM).map(function(q){ return {q:q, order:shuffle(q.o.map(function(_, k){ return k; })), ans:null}; });
    var left = MIN * 60;
    w.innerHTML = '<div class="sticky-tools"><span class="exam-timer" id="ext">' + MIN + ':00</span><span class="small" id="exa">0 / ' + N + ' answered</span><span style="flex:1"></span><button class="btn pri" id="exsub">Submit</button></div><div id="exq"></div>';
    var qb = $('#exq');
    function count(){ $('#exa').textContent = items.filter(function(x){ return isAnswered(x.q, x.ans); }).length + ' / ' + N + ' answered'; }
    items.forEach(function(it, n){
      var c = h('div', {cls:'qcard'}); c.innerHTML = qHead(it.q, n + 1);
      it.order.forEach(function(k){
        var b = h('button', {cls:'opt'}, esc(it.q.o[k]));
        b.onclick = function(){
          if (c.dataset.locked) return;
          if (isMulti(it.q)) {
            var a = pickSet(it.ans).slice(), i = a.indexOf(k);
            if (i >= 0) a.splice(i, 1); else { a.push(k); if (a.length > it.q.a.length) a.shift(); }
            it.ans = a;
            $$('.opt', c).forEach(function(x, xi){ x.classList.toggle('sel', a.indexOf(it.order[xi]) >= 0); });
          } else {
            it.ans = k; $$('.opt', c).forEach(function(x){ x.classList.remove('sel'); }); b.classList.add('sel');
          }
          count();
        };
        c.appendChild(b);
      });
      it.card = c; qb.appendChild(c);
    });
    $('#exsub').onclick = function(){ var un = items.filter(function(x){ return !isAnswered(x.q, x.ans); }).length; if (un && !confirm(un + ' unanswered. Submit anyway?')) return; finish(items); };
    timer = setInterval(function(){
      left--; var t = $('#ext'); if (!t) { clearInterval(timer); return; }
      t.textContent = Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2); t.classList.toggle('low', left < 180);
      if (left <= 0) finish(items);
    }, 1000);
  }
  function finish(items){
    clearInterval(timer);
    var ok = 0, per = {}, perK = {};
    items.forEach(function(it){
      it.card.dataset.locked = '1';
      var right = isRight(it.q, it.ans); if (right) ok++;
      per[it.q.s] = per[it.q.s] || {c:0, t:0}; per[it.q.s].t++; if (right) per[it.q.s].c++;
      (it.q.k || []).forEach(function(k){ perK[k] = perK[k] || {c:0, t:0}; perK[k].t++; if (right) perK[k].c++; });
      revealWhy(it.card, it, it.ans, isAnswered(it.q, it.ans) ? 'Wrong.' : 'Unanswered.');
    });
    var pct = ok / items.length;
    if (!store.q.exam || ok > store.q.exam.c) { store.q.exam = {c:ok, t:items.length}; save(); buildNav(); }
    var weak = Object.keys(per).filter(function(k){ return per[k].c < per[k].t; }).map(function(k){ var s = SECTIONS.filter(function(x){ return x.id === k; })[0]; return '<a href="#' + k + '">' + esc(s ? s.t : k) + '</a> (' + per[k].c + '/' + per[k].t + ')'; });
    var weakK = Object.keys(perK).filter(function(k){ return perK[k].c < perK[k].t; }).sort();
    var top = $('.sticky-tools', w);
    top.innerHTML = '<span class="qres ' + (pct >= 0.8 ? 'ready' : 'notyet') + '">Score ' + ok + ' / ' + items.length + ' (' + Math.round(pct * 100) + '%)</span><span class="badge ' + (pct >= 0.8 ? 'ready' : 'notyet') + '">' + (pct >= 0.8 ? 'Day mastered' : 'Review the weak sections') + '</span><span style="flex:1"></span><button class="btn sm" id="exre">Retake (new order)</button>';
    top.insertAdjacentHTML('afterend', '<div class="callout ' + (weak.length ? 'mis' : 'tip') + '"><b class="h">' + (weak.length ? 'Revisit:' : 'No weak sections.') + '</b>' + weak.join(' &middot; ') + (weakK.length ? '<div class="small" style="margin-top:6px">Exam skills to review: ' + weakK.map(esc).join(', ') + '</div>' : '') + '</div>');
    $('#exre').onclick = function(){ start(); };
    w.scrollIntoView({behavior:'smooth'});
  }
  intro();
})();

