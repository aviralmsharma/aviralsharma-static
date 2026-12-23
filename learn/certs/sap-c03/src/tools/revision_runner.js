/* revision runner: checks revision.html headlessly and prints PASS/FAIL lines into a pre with id smokeout */
(function(){
  var out = [], fails = 0;
  function ok(c, m){ out.push((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; }
  try {
    ok(!window.__errs.length, 'no errors ' + window.__errs.join(' | '));
    var secs = $$('section.rv'), tot = 0;
    secs.forEach(function(s){ var m = $('h2 .rmin', s); tot += m ? parseInt(m.textContent, 10) || 0 : 0; });
    ok(secs.length >= 8, secs.length + ' parts');
    ok(secs.every(function(s){ return s.id && $('h2 .rmin', s); }), 'every part has an id and minutes');
    ok($$('#toc a').length === secs.length, 'toc links ' + $$('#toc a').length);
    ok(tot >= 15 && tot <= 20, 'toc total ' + tot + ' min');
    var words = $('main').textContent.trim().split(/\s+/).length;
    ok(words >= 2800 && words <= 4200, words + ' words (about ' + Math.round(words / 200) + ' min at 200 wpm)');
    ok($$('abbr', $('main')).length > 100, $$('abbr', $('main')).length + ' acronym tooltips');
    ok($$('abbr', $('main')).every(function(a){ return a.title; }), 'every acronym has a title');
    var bad = $$('a[href]', $('main')).filter(function(a){ var h = a.getAttribute('href'); return !/^(#|day-[1-5]\.html#[a-z0-9-]+$|https:\/\/|index\.html|mock\.html)/.test(h); });
    ok(!bad.length, 'links well formed ' + bad.map(function(a){ return a.getAttribute('href'); }).join(' '));
    var ids = {}; $$('[id]').forEach(function(e){ ids[e.id] = (ids[e.id] || 0) + 1; });
    var dup = Object.keys(ids).filter(function(k){ return ids[k] > 1; });
    ok(!dup.length, 'no duplicate ids ' + dup.join(' '));
    $('#setbtn').click(); ok(!$('#setbk').hidden, 'settings opens');
    var th = document.documentElement.getAttribute('data-theme'); $('#thm').click();
    ok(document.documentElement.getAttribute('data-theme') !== th, 'theme toggles'); $('#thm').click(); $('#setx').click();
  } catch (e) { ok(false, 'exception ' + e.message); }
  var pre = document.createElement('pre'); pre.id = 'smokeout'; pre.textContent = out.join('\n') + '\n' + (fails ? fails + ' FAILED' : 'ALL PASS') + '\nEND'; document.body.appendChild(pre);
})();
