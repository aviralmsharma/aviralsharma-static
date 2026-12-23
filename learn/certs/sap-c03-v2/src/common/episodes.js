/* ===================== SEASONS AND EPISODES (shared by the home page and the episode picker) =====================
   DAYS = the seasons (days.json), BOOK = every episode in order: {key, sec, sn, en, t, g, lv, min, file, exam}.
   Progress per episode: localStorage sapc03-guide-v2:<key> (read = finished, q = best quiz score, tm = study time).
   sapc03-guide-v2:book = {last, lastAt, pos:{key:{y, p}}, season} = where you are and how far into each episode. */
var EP = (function(){
  var R = 'sapc03-guide-v2', BK = R + ':book';
  function get(k){ try { return JSON.parse(localStorage.getItem(k)) || {}; } catch(e){ return {}; } }
  function put(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  function e(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function st(c){ return get(R + ':' + c.key); }
  function done(c){ var s = st(c); return !!(s.read && s.read[c.sec]); }
  function book(){ return get(BK); }
  function prog(c){ if (done(c)) return 1; var p = (book().pos || {})[c.key]; return p && p.p ? Math.min(0.99, p.p) : 0; }
  function hm(m){ m = Math.round(m); return m < 60 ? m + 'm' : Math.floor(m / 60) + 'h ' + ('0' + m % 60).slice(-2) + 'm'; }
  function code(c){ return 'S' + c.sn + ':E' + c.en; }
  function name(d){ return d.title.replace(/^Day \d+ - /, ''); }
  function eps(sn){ return BOOK.filter(function(c){ return c.sn === sn; }); }
  function lvl(lv){ return lv === 'lt' ? 'GO' : lv === 'ex' ? 'EXAM' : 'L' + lv.slice(1); }
  /* up next: the episode you were in if unfinished, else the first unfinished one after it, else the first unfinished one */
  function nextUp(){
    var b = book(), i = -1, k;
    BOOK.forEach(function(c, n){ if (c.key === b.last) i = n; });
    if (i >= 0 && !done(BOOK[i])) return {c:BOOK[i], how:'resume'};
    for (k = i + 1; k < BOOK.length; k++) if (!done(BOOK[k])) return {c:BOOK[k], how:i >= 0 ? 'next' : 'start'};
    for (k = 0; k < BOOK.length; k++) if (!done(BOOK[k])) return {c:BOOK[k], how:'gap'};
    return null;
  }
  function seasonStats(sn){
    var l = eps(sn), d = l.filter(done).length, min = l.reduce(function(a, c){ return a + c.min; }, 0);
    var left = l.reduce(function(a, c){ return a + c.min * (1 - prog(c)); }, 0);
    return {n:l.length, done:d, min:min, left:left};
  }
  /* season pills: Season 1 ... Season 5 with episode count and length */
  function pills(sel){
    return '<div class="seasons" role="tablist">' + DAYS.map(function(d){
      var s = seasonStats(d.n);
      return '<button type="button" role="tab" class="season' + (d.n === sel ? ' on' : '') + (s.done === s.n ? ' all' : '') + '" data-sn="' + d.n + '" aria-selected="' + (d.n === sel) + '" title="' + e(name(d) + ': ' + d.subtitle) + '">' +
        '<b>Season ' + d.n + '</b><span>' + s.done + '/' + s.n + ' &middot; ' + hm(s.min) + '</span><i style="width:' + (100 * s.done / s.n).toFixed(0) + '%"></i></button>';
    }).join('') + '</div>';
  }
  /* one season: heading, then one row per episode, grouped by part */
  function list(sn, rel, cur){
    var d = DAYS[sn - 1], s = seasonStats(sn), up = nextUp(), lastG = null;
    var html = '<div class="shead"><h2>Season ' + sn + ': ' + e(name(d)) + '</h2><span class="small">' + e(d.subtitle) + '</span><span class="sst">' + s.n + ' episodes &middot; ' + hm(s.min) + (s.done && s.done < s.n ? ' &middot; ' + hm(s.left) + ' left' : '') + (s.done === s.n ? ' &middot; finished' : '') + '</span></div><div class="eps">';
    eps(sn).forEach(function(c){
      if (c.g !== lastG && c.g !== 'Start' && c.g !== 'End of day') { lastG = c.g; html += '<div class="epart">' + e(c.g.replace(/^Part ([A-Z]) - /, 'Part $1: ')) + '</div>'; }
      else if (c.g !== lastG) lastG = c.g;
      var sx = st(c), r = sx.q && sx.q[c.sec], isD = !!(sx.read && sx.read[c.sec]), p = prog(c);
      var q = r ? '<span class="eq ' + (r.c / r.t >= (c.exam ? 0.85 : 0.8) ? 'ok' : 'bad') + '" title="Best quiz score">' + r.c + '/' + r.t + '</span>' : '<span class="eq"></span>';
      html += '<a class="ep' + (isD ? ' done' : '') + (up && up.c.key === c.key ? ' up' : '') + (cur === c.key ? ' cur' : '') + '" href="' + rel + c.file + '" title="' + e(code(c) + ' ' + c.t + ' - ' + c.min + ' min' + (isD ? ' - finished' : p ? ' - ' + Math.round(p * 100) + '% in' : '')) + '">' +
        '<span class="en">' + (c.exam ? '&#9733;' : c.en) + '</span><span class="eb"><span class="et">' + e(c.t) + '</span><span class="ebar"><i style="width:' + (isD ? 0 : p * 100).toFixed(0) + '%"></i></span></span>' +
        '<span class="lv ' + c.lv + '">' + lvl(c.lv) + '</span>' + q + '<span class="ed">' + c.min + 'm</span><span class="ek" aria-label="' + (isD ? 'finished' : 'not finished') + '">' + (isD ? '&#10003;' : '') + '</span></a>';
    });
    return html + '</div>';
  }
  return {get:get, put:put, st:st, done:done, book:book, prog:prog, hm:hm, code:code, name:name, eps:eps, nextUp:nextUp, seasonStats:seasonStats, pills:pills, list:list, esc:e, BK:BK, R:R};
})();
