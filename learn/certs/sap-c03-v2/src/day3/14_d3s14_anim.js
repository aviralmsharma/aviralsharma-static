/* ---------- d3s14: cache-aside vs write-through on reads and writes - hits, misses, stale data ---------- */
(function(){
  function lane(){ return {cache:null, ret:null, ev:'', kind:'', hits:0, misses:0, db:0, stale:0, hot:''}; }
  Anim('a-d3s14-patterns', {
    title:'Cache-aside vs write-through: hits, misses and stale reads',
    intro:'One product price, <code>price:p1</code>, is <b>10</b> in the database. Lane A uses <b>cache-aside</b> (the app writes only to the database). Lane B uses <b>write-through</b> (the app writes to the database and the cache) with lazy loading on a miss. Both caches use a 60-second TTL. Press <b>Step</b>.',
    init:function(){ return {dbv:10, a:lane(), b:lane(), herd:0, coalesce:false, note:'', who:'app'}; },
    steps:[
      {c:'First read in both lanes. Both caches are empty: a <b>miss</b>, a database read, then the app stores 10 in the cache. A miss costs three trips (cache, database, cache write).',
       f:function(s){ [s.a, s.b].forEach(function(l){ l.misses++; l.db++; l.cache = 10; l.ret = 10; l.ev = 'MISS: read DB, store 10'; l.kind = 'miss'; l.hot = 'cache'; }); }},
      {c:'Second read: both are <b>hits</b>, served from memory without touching the database.',
       f:function(s){ [s.a, s.b].forEach(function(l){ l.hits++; l.ret = l.cache; l.ev = 'HIT: 10'; l.kind = 'hit'; l.hot = 'cache'; }); }},
      {p:'The app changes the price to <b>12</b>. Lane A writes only the database; lane B writes the database and the cache. What will the next read return in each lane?',
       c:'Lane A still holds <b>10</b> in the cache; lane B holds <b>12</b>. Write-through moves the cost to the write (two writes) so reads stay fresh.',
       f:function(s){ s.dbv = 12; s.a.ev = 'write DB only: cache keeps 10'; s.a.kind = 'warn'; s.a.hot = 'db'; s.b.cache = 12; s.b.ev = 'write DB + cache: 12'; s.b.kind = 'ok'; s.b.hot = 'cache'; s.who = 'app'; }},
      {c:'Next read: lane A returns <b>10, a stale hit</b>; lane B returns 12. Lane A stays wrong until the TTL expires, unless the app <b>deletes the key</b> when it writes (invalidation).',
       f:function(s){ s.a.hits++; s.a.stale++; s.a.ret = 10; s.a.ev = 'HIT but STALE: 10'; s.a.kind = 'bad'; s.a.hot = 'cache'; s.b.hits++; s.b.ret = 12; s.b.ev = 'HIT: 12'; s.b.kind = 'hit'; s.b.hot = 'cache'; }},
      {c:'60 seconds later lane A\'s key <b>expires</b>. The next read misses and reloads <b>12</b>. The TTL bounds how stale cache-aside can get.',
       f:function(s){ s.a.misses++; s.a.db++; s.a.cache = 12; s.a.ret = 12; s.a.ev = 'TTL expired: MISS, reload 12'; s.a.kind = 'miss'; s.a.hot = 'cache'; s.b.ev = 'no change'; s.b.kind = ''; s.b.hot = ''; }},
      {p:'A nightly batch job sets the price to <b>15</b> directly in the database, bypassing the app. What do the two lanes return now?',
       c:'<b>Both return 12: both are stale.</b> Write-through only covers writes that pass through the cache code. The same happens with DAX when another app, or global table replication, writes straight to DynamoDB.',
       f:function(s){ s.dbv = 15; s.who = 'batch job'; [s.a, s.b].forEach(function(l){ l.hits++; l.stale++; l.ret = 12; l.ev = 'HIT but STALE: 12'; l.kind = 'bad'; l.hot = 'cache'; }); }},
      {c:'A cache node fails and is replaced by an <b>empty</b> one. Both lanes miss and reload <b>15</b> from the database. Lazy loading is what refills lane B too: write-through alone would leave keys missing until they are written again.',
       f:function(s){ [s.a, s.b].forEach(function(l){ l.misses++; l.db++; l.cache = 15; l.ret = 15; l.ev = 'new empty node: MISS, reload 15'; l.kind = 'miss'; l.hot = 'cache'; }); s.who = 'app'; }},
      {p:'The page is hot: <b>1,000 requests</b> arrive in the same second just after the key expires. How many database queries run?',
       c:'Without protection, <b>1,000</b>: every request misses and runs the same query (the <b>thundering herd</b>). With <b>request coalescing</b> one request reloads the key and the others wait for it: <b>1</b> query. Jittered TTLs and prewarming stop many keys expiring or starting cold together.',
       f:function(s){ s.herd = 1000; s.coalesce = true; s.a.ev = 'hot key expired'; s.b.ev = 'hot key expired'; s.a.kind = s.b.kind = 'warn'; s.a.hot = s.b.hot = 'db'; }}
    ],
    render:function(s, el){
      var col = {hit:'var(--tint-g)', miss:'var(--tint-y)', bad:'var(--tint-r)', ok:'var(--tint-g)', warn:'var(--tint-o)', '':'var(--soft)'};
      function box(label, val, hot, color){
        return '<div' + (hot ? ' class="pop"' : '') + ' style="border:2px solid ' + (hot ? 'var(--accent)' : 'var(--line2)') + ';border-radius:8px;padding:6px 8px;margin:4px 0;background:var(--card)">' +
          '<div style="display:flex;align-items:center;gap:8px"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:' + color + '"></span><b style="color:var(--ink)">' + label + '</b>' +
          '<span style="margin-left:auto;color:var(--ink);font-weight:700">' + val + '</span></div></div>';
      }
      function laneHtml(name, l){
        var stale = l.cache !== null && l.cache !== s.dbv;
        return '<div style="flex:1 1 220px;min-width:210px;border:1px solid var(--line);border-radius:10px;padding:8px;background:var(--soft)">' +
          '<div style="color:var(--ink);font-weight:700;margin-bottom:4px">' + name + '</div>' +
          box('App reads', l.ret === null ? '-' : l.ret, false, '#ED7100') +
          box('Cache', l.cache === null ? 'empty' : l.cache + (stale ? ' (stale)' : ''), l.hot === 'cache', stale ? 'var(--bad)' : '#527FFF') +
          box('Database', s.dbv, l.hot === 'db', '#527FFF') +
          '<div class="pop" style="margin-top:6px;padding:5px 8px;border-radius:6px;background:' + col[l.kind] + ';color:var(--ink);font-size:.85rem">' + (l.ev || '&nbsp;') + '</div>' +
          '<table class="t" style="font-size:.8rem;margin:6px 0 0"><tr><th>Hits</th><th>Misses</th><th>DB reads</th><th>Stale reads</th></tr><tr><td>' + l.hits + '</td><td>' + l.misses + '</td><td>' + l.db + '</td><td' + (l.stale ? ' style="color:var(--bad);font-weight:700"' : '') + '>' + l.stale + '</td></tr></table></div>';
      }
      var herd = '';
      if (s.herd) {
        var w1 = 220, w2 = 3;
        herd = '<div style="margin-top:10px;color:var(--ink)"><b>Database queries for one expired hot key, 1,000 concurrent requests</b>' +
          '<div style="display:flex;align-items:center;gap:8px;margin:4px 0"><span class="small nw" style="width:130px">no protection</span><span class="pop" style="display:inline-block;height:14px;width:' + w1 + 'px;background:var(--bad);border-radius:3px"></span><span class="small">1,000</span></div>' +
          '<div style="display:flex;align-items:center;gap:8px;margin:4px 0"><span class="small nw" style="width:130px">request coalescing</span><span class="pop" style="display:inline-block;height:14px;width:' + w2 + 'px;background:var(--ok);border-radius:3px"></span><span class="small">1</span></div></div>';
      }
      var who = s.who !== 'app' ? '<div class="small pop" style="margin-bottom:6px;color:var(--ink)"><b>Writer:</b> ' + s.who + ' (writes the database directly)</div>' : '';
      el.innerHTML = who + '<div style="display:flex;flex-wrap:wrap;gap:12px">' + laneHtml('A: cache-aside', s.a) + laneHtml('B: write-through + lazy load', s.b) + '</div>' + herd;
    }
  });
})();
