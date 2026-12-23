/* smoke runner: exercises the page and prints PASS/FAIL lines into a pre with id smokeout */
(function(){
  var out = [], fails = 0;
  function ok(name, cond, extra){ out.push((cond ? 'PASS ' : 'FAIL ') + name + (extra ? ' - ' + extra : '')); if (!cond) fails++; }
  try {
    ok('no script errors at load', window.__errs.length === 0, window.__errs.join(' | '));
    ok('sections rendered', document.querySelectorAll('section.sec').length >= 4, document.querySelectorAll('section.sec').length + ' sections');
    ok('nav built', document.querySelectorAll('#nav a').length >= SECTIONS.length, document.querySelectorAll('#nav a').length + ' links');
    ok('plan table', document.querySelectorAll('#plan tr').length > SECTIONS.length, document.getElementById('planh') ? document.getElementById('planh').textContent : 'no planh');
    ok('timer label', /of \d+:\d\d/.test(document.getElementById('tstudyof').textContent), document.getElementById('tstudyof').textContent + ' | break ' + document.getElementById('tbrk').textContent);
    /* every quiz box rendered with its questions */
    var qs = document.querySelectorAll('.quiz'), qn = 0, missing = [];
    qs.forEach(function(b){ var id = b.getAttribute('data-q'); var c = b.querySelectorAll('.qcard').length; qn += c; if (!c) missing.push(id); });
    ok('quizzes rendered', missing.length === 0, qn + ' questions in ' + qs.length + ' quizzes' + (missing.length ? '; empty: ' + missing.join(',') : ''));
    /* answer every question: single = first option; multi = first N options */
    var answered = 0, multiSeen = 0;
    qs.forEach(function(b){
      b.querySelectorAll('.qcard').forEach(function(card){
        var multi = card.querySelector('.qmulti'), btns = card.querySelectorAll('.opt');
        var n = multi ? ({TWO:2, THREE:3, FOUR:4})[multi.textContent.replace('Choose ', '')] : 1;
        if (multi) multiSeen++;
        for (var i = 0; i < n; i++) btns[i].click();
        if (card.querySelector('.qexp') && card.querySelectorAll('.owhy').length === btns.length) answered++;
      });
    });
    ok('every question reveals per-option reasons', answered === qn, answered + '/' + qn + ' (multi seen ' + multiSeen + ')');
    ok('quiz scores stored', Object.keys(store.q).length >= qs.length, Object.keys(store.q).join(','));
    /* animations: step each to the end (reveal predicts) */
    var anims = document.querySelectorAll('.anim'), stepped = 0, aerr = [];
    anims.forEach(function(a){
      var step = a.querySelector('[data-a=step]');
      if (!step) { if (a.innerHTML.trim().length > 50) stepped++; else aerr.push(a.id + ' empty'); return; }
      for (var i = 0; i < 40; i++) { var pr = a.querySelector('.pred:not([hidden]) button'); if (pr) pr.click(); else if (!step.disabled) step.click(); else break; }
      var ctr = a.querySelector('.ctr').textContent; var m = ctr.match(/step (\d+) \/ (\d+)/);
      if (m && m[1] === m[2]) stepped++; else aerr.push(a.id + ' ' + ctr);
      a.querySelector('[data-a=back]').click(); a.querySelector('[data-a=reset]').click();
    });
    ok('animations run to the end', aerr.length === 0, stepped + '/' + anims.length + (aerr.length ? ' problems: ' + aerr.join('; ') : ''));
    /* day exam */
    var go = document.getElementById('exgo');
    if (go) {
      go.click();
      var cards = document.querySelectorAll('#exq .qcard');
      cards.forEach(function(c){ var m = c.querySelector('.qmulti'); var n = m ? ({TWO:2, THREE:3})[m.textContent.replace('Choose ', '')] : 1; var b = c.querySelectorAll('.opt'); for (var i = 0; i < n; i++) b[i].click(); });
      window.confirm = function(){ return true; };
      document.getElementById('exsub').click();
      ok('day exam runs and scores', !!document.querySelector('#examwrap .qres') && document.querySelectorAll('#exq .owhy').length > 0, cards.length + ' questions, ' + (document.querySelector('#examwrap .qres') || {}).textContent);
    } else ok('day exam present', typeof EXAM !== 'undefined' && EXAM.length === 0, 'no exam button; EXAM has ' + EXAM.length);
    ok('optional blocks', document.querySelectorAll('.opt-blk').length >= 1, document.getElementById('opttxt').textContent);
    ok('flashcards', !!document.getElementById('fc'), FLASH.length + ' cards');
    ok('sources', document.querySelectorAll('#srclist li').length === SOURCES.length, SOURCES.length + ' sources');
    ok('no horizontal overflow at 1400px', document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1, document.documentElement.scrollWidth + ' vs ' + document.documentElement.clientWidth);
    /* UI round 2 checks */
    var ab = document.querySelectorAll('abbr.ab');
    ok('acronym tooltips', ab.length > 50 && /SCP: Service control policy/.test((document.querySelector('abbr.ab[title^="SCP:"]') || {}).title || ''), ab.length + ' abbr');
    ok('animation controls in header', document.querySelectorAll('.anim-h .ctl [data-a=step]').length === document.querySelectorAll('.anim [data-a=step]').length);
    ok('no duplicate minutes in headings', document.querySelectorAll('.sec-h .meta').length === 0 && !!document.querySelector('.sec-h h2[title]'));
    ok('day dropdown', !!document.querySelector('select.daysel') && document.querySelectorAll('select.daysel option').length === 8 && !!document.querySelector('select.daysel option[value="mock.html"]') && !!document.querySelector('select.daysel option[value="revision.html"]'));
    /* shell: settings dialog and hamburger */
    document.getElementById('setbtn').click();
    var dlgOpen = !document.getElementById('setbk').hidden && /px/.test(document.getElementById('fsv').textContent);
    document.getElementById('fsp').click(); var fsAfter = store.fs;
    document.getElementById('fsm').click();
    document.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape'}));
    ok('settings dialog opens, changes font, closes on Esc', dlgOpen && fsAfter === 17 && document.getElementById('setbk').hidden && !document.querySelector('#side .foot'), 'fs ' + fsAfter);
    var narrow = matchMedia('(max-width:1100px)').matches, root = document.documentElement;
    document.getElementById('hamb').click();
    var toggled = narrow ? root.classList.contains('side-open') : root.classList.contains('side-closed');
    document.getElementById('hamb').click();
    var back = narrow ? !root.classList.contains('side-open') : !root.classList.contains('side-closed');
    ok('hamburger toggles the menu (' + (narrow ? 'drawer' : 'collapse') + ')', toggled && back);
    var term = (SECTIONS[0].t.replace(/[^A-Za-z ]/g, ' ').split(/\s+/).filter(function(w){ return w.length >= 5; })[0] || 'policy').toLowerCase();
    var sq = document.getElementById('sq'); sq.value = term; sq.dispatchEvent(new KeyboardEvent('keydown', {key:'Enter'}));
    var hits = document.querySelectorAll('mark.hit').length, navh = document.querySelectorAll('#nav a.hashit .hitc').length;
    ok('search "' + term + '" highlights and counts per section', hits > 3 && navh >= 1 && !!document.querySelector('mark.hit.cur'), hits + ' hits, ' + navh + ' sections, ' + document.getElementById('sres').textContent);
    sq.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape'}));
    ok('search clears', document.querySelectorAll('mark.hit').length === 0 && !document.querySelector('#nav.searching'));
    var zebra = document.querySelector('table.t tr:nth-child(even) td');
    ok('zebra rows', !!zebra && getComputedStyle(zebra).backgroundColor !== getComputedStyle(document.querySelector('table.t tr:nth-child(odd) td') || zebra).backgroundColor);
    ok('no script errors after exercising', window.__errs.length === 0, window.__errs.join(' | '));
    ok('storage key', !!localStorage.getItem('sapc03-guide-v1:' + PAGE.id) && !!localStorage.getItem('sapc03-guide-v1:prefs'));
  } catch(e) { ok('runner crashed', false, e && e.stack); }
  var pre = document.createElement('pre'); pre.id = 'smokeout'; pre.textContent = out.join('\n') + '\n' + (fails ? fails + ' FAILED' : 'ALL PASS') + '\nEND'; document.body.appendChild(pre);
})();
