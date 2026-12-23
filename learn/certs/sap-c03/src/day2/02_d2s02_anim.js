/* ---------- d2s02: resiliency builder - choose a model, fail something, predict, see what survives ---------- */
(function(){
  var el = document.getElementById('a-d2s02-builder'); if (!el) return;
  var MODELS = {
    single: {n:'Single connection', conns:[{loc:'A', dev:1}], sla:'95% (single connection). AWS does not recommend it for production.'},
    devtest:{n:'Development and test', conns:[{loc:'A', dev:1}, {loc:'A', dev:2}], sla:'No multi-site SLA: each connection keeps its single-connection 95%.'},
    high:   {n:'High resiliency', conns:[{loc:'A', dev:1}, {loc:'B', dev:3}], sla:'99.9% Multi-Site Non-Redundant (with Enterprise Support, endpoints in 2+ AZs).'},
    max:    {n:'Maximum resiliency', conns:[{loc:'A', dev:1}, {loc:'A', dev:2}, {loc:'B', dev:3}, {loc:'B', dev:4}], sla:'99.99% Multi-Site Redundant (plus Enterprise Support and a Well-Architected Review).'}
  };
  var FAILS = {
    none:    {n:'No failure'},
    link:    {n:'Fiber cut on connection 1'},
    dev:     {n:'AWS device 1 fails'},
    locA:    {n:'Location A loses power'},
    locAdev3:{n:'Location A down, then device 3 fails'},
    all:     {n:'Both DX locations down'}
  };
  var st = {m:'high', vpn:false, bfd:true, fail:'none', pending:null, guess:null};
  function alive(c, i, f){
    if (f === 'link' && i === 0) return false;
    if (f === 'dev' && c.dev === 1) return false;
    if ((f === 'locA' || f === 'locAdev3') && c.loc === 'A') return false;
    if (f === 'locAdev3' && c.dev === 3) return false;
    if (f === 'all') return false;
    return true;
  }
  function outcome(m, vpn, f){
    var conns = MODELS[m].conns, up = conns.filter(function(c, i){ return alive(c, i, f); });
    if (up.length) return {ok:true, via:'dx', up:up.length, total:conns.length};
    if (vpn) return {ok:true, via:'vpn', up:0, total:conns.length};
    return {ok:false, via:'none', up:0, total:conns.length};
  }
  function draw(){
    var m = MODELS[st.m], f = st.pending ? 'none' : st.fail, r = outcome(st.m, st.vpn, f);
    var svg = '<svg viewBox="0 0 620 275" style="width:100%;max-width:620px;display:block">';
    svg += '<rect x="6" y="70" width="110" height="110" rx="10" style="fill:none;stroke:var(--muted);stroke-dasharray:6 4"/><text x="14" y="88" style="font-size:11px;fill:var(--ink)">Data center</text>';
    svg += '<rect x="20" y="105" width="82" height="40" rx="6" style="fill:var(--soft2);stroke:var(--line2)"/><text x="61" y="130" text-anchor="middle" style="font-size:12px;fill:var(--ink)">Routers</text>';
    ['A', 'B'].forEach(function(L, li){
      var y = li ? 150 : 14, down = (f === 'locA' || f === 'locAdev3' || f === 'all') && (L === 'A' || f === 'all');
      svg += '<rect x="200" y="' + y + '" width="170" height="86" rx="10" style="fill:' + (down ? 'var(--tint-r)' : 'none') + ';stroke:#8C4FFF;stroke-width:1.5"/><text x="208" y="' + (y + 16) + '" style="font-size:11px;fill:var(--ink)">DX location ' + L + (down ? ' (down)' : '') + '</text>';
    });
    var pos = {1:[214, 40], 2:[292, 40], 3:[214, 176], 4:[292, 176]};
    m.conns.forEach(function(c, i){
      var p = pos[c.dev], ok = alive(c, i, f), devDown = (f === 'dev' && c.dev === 1) || (f === 'locAdev3' && c.dev === 3);
      svg += '<line x1="102" y1="125" x2="' + p[0] + '" y2="' + (p[1] + 14) + '" style="stroke:' + (ok ? 'var(--ok)' : 'var(--bad)') + ';stroke-width:' + (ok ? 3 : 2) + (ok ? '' : ';stroke-dasharray:6 4') + '"' + (ok ? '' : ' class="flash"') + '/>';
      svg += '<rect x="' + p[0] + '" y="' + p[1] + '" width="64" height="28" rx="5" style="fill:' + (devDown ? 'var(--bad)' : '#8C4FFF') + '"/><text x="' + (p[0] + 32) + '" y="' + (p[1] + 18) + '" text-anchor="middle" style="fill:#fff;font-size:11px">device ' + c.dev + '</text>';
      svg += '<line x1="' + (p[0] + 64) + '" y1="' + (p[1] + 14) + '" x2="440" y2="125" style="stroke:' + (ok ? 'var(--ok)' : 'var(--line2)') + ';stroke-width:' + (ok ? 2.5 : 1.5) + (ok ? '' : ';stroke-dasharray:6 4') + '"/>';
    });
    svg += '<rect x="440" y="100" width="80" height="50" rx="25" style="fill:#8C4FFF"/><text x="480" y="130" text-anchor="middle" style="fill:#fff;font-size:12px;font-weight:600">TGW</text>';
    svg += '<rect x="540" y="105" width="74" height="40" rx="6" style="fill:var(--card);stroke:#8C4FFF;stroke-width:2"/><text x="577" y="130" text-anchor="middle" style="font-size:12px;fill:var(--ink)">VPCs</text><line x1="520" y1="125" x2="540" y2="125" style="stroke:var(--muted);stroke-width:2"/>';
    if (st.vpn) {
      var vOn = r.via === 'vpn';
      svg += '<path d="M61,180 C61,275 480,275 480,150" style="fill:none;stroke:' + (vOn ? 'var(--warn)' : 'var(--line2)') + ';stroke-width:' + (vOn ? 3 : 1.5) + ';stroke-dasharray:' + (vOn ? '0' : '5 4') + '"' + (vOn ? ' class="flash"' : '') + '/><text x="270" y="268" text-anchor="middle" style="font-size:10.5px;fill:var(--muted)">Site-to-Site VPN over the internet (2 tunnels, standby)</text>';
    }
    svg += '</svg>';
    var route;
    if (r.via === 'dx') route = '172.16.0.0/12 &rarr; DX gateway attachment (propagated)' + (r.up > 1 ? ', ECMP over ' + r.up + ' VIFs if communities are equal' : ', one VIF left');
    else if (r.via === 'vpn') route = '172.16.0.0/12 &rarr; VPN attachment (propagated). It appears only now that no DX route is advertised.';
    else route = '<span style="color:var(--bad)">no route to 172.16.0.0/12: traffic is dropped</span>';
    var time = f === 'none' ? '-' : (r.via === 'none' ? '-' : (st.bfd ? 'about 1 s (BFD 300 ms x 3)' : 'up to 90 s (BGP hold timer)'));
    var res;
    if (st.pending) {
      res = '<div class="pop" style="margin-top:10px;border:2px solid var(--accent);border-radius:10px;padding:10px 14px;background:var(--soft2)"><b>Predict:</b> with <b>' + esc(m.n) + '</b>' + (st.vpn ? ' plus VPN backup' : '') + ', does on-premises traffic to the VPCs survive "<b>' + esc(FAILS[st.pending].n) + '</b>"?<div style="margin-top:8px"><button class="btn sm" data-g="yes">Yes, it survives</button> <button class="btn sm" data-g="no">No, it is cut off</button></div></div>';
    } else if (st.fail !== 'none') {
      var good = (st.guess === 'yes') === r.ok;
      var why = r.via === 'dx' ? (r.up + ' of ' + r.total + ' DX connections still up. BGP withdraws the dead paths and traffic stays on DX.') + (r.up < r.total ? ' Capacity drops to the surviving connections.' : '') :
        r.via === 'vpn' ? 'Every DX path is down. The VPN routes become best and traffic moves to the tunnels, at VPN bandwidth (about 2.5 Gbps with two standard tunnels and ECMP).' :
        'No DX connection is left' + (st.vpn ? '' : ' and there is no VPN') + '. The data center is cut off from the VPCs.';
      res = '<div class="pop" style="margin-top:10px;border-radius:10px;padding:10px 14px;border:2px solid ' + (r.ok ? 'var(--ok)' : 'var(--bad)') + ';background:' + (r.ok ? 'var(--okbg)' : 'var(--badbg)') + '"><b style="color:' + (r.ok ? 'var(--ok)' : 'var(--bad)') + '">' + (r.ok ? '&#10003; Traffic survives' : '&#10007; Traffic is cut off') + '</b> <span class="small">(you predicted ' + (st.guess === 'yes' ? 'yes' : 'no') + ': ' + (good ? 'correct' : 'not quite') + ')</span><div style="margin-top:4px;font-size:.9rem">' + why + '</div></div>';
    } else res = '';
    el.innerHTML = '<div class="anim-h"><b>&#9654; Resiliency builder: choose a design, then break something</b></div><div class="stage">' +
      '<div class="small" style="color:var(--ink);font-weight:600;margin-bottom:3px">1. Direct Connect model</div>' +
      Object.keys(MODELS).map(function(k){ return '<button class="btn sm' + (st.m === k ? ' pri' : '') + '" data-m="' + k + '" style="margin:0 6px 4px 0">' + MODELS[k].n + '</button>'; }).join('') +
      '<div style="margin:4px 0 8px"><button class="btn sm' + (st.vpn ? ' pri' : '') + '" data-t="vpn" style="margin-right:6px">VPN backup: ' + (st.vpn ? 'on' : 'off') + '</button><button class="btn sm' + (st.bfd ? ' pri' : '') + '" data-t="bfd">BFD: ' + (st.bfd ? 'on' : 'off') + '</button></div>' +
      '<div class="small" style="color:var(--ink);font-weight:600;margin-bottom:3px">2. Fail something (you predict first)</div>' +
      Object.keys(FAILS).map(function(k){ return '<button class="btn sm' + ((st.pending || st.fail) === k ? ' pri' : '') + '" data-f="' + k + '" style="margin:0 6px 4px 0">' + FAILS[k].n + '</button>'; }).join('') +
      '<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start;margin-top:8px"><div style="flex:1 1 400px;min-width:280px">' + svg + '</div>' +
      '<div style="flex:0 1 250px;min-width:220px;font-size:.84rem"><div style="margin-bottom:6px"><b>SLA for this layout:</b> ' + esc(m.sla) + '</div><div style="margin-bottom:6px"><b>TGW route table:</b> ' + route + '</div><div><b>Failover time:</b> ' + time + '</div></div></div>' + res + '</div>';
  }
  el.addEventListener('click', function(e){
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-m')) { st.m = b.getAttribute('data-m'); st.fail = 'none'; st.pending = null; }
    else if (b.hasAttribute('data-t')) { var k = b.getAttribute('data-t'); st[k] = !st[k]; if (st.fail !== 'none' && !st.pending) { /* keep result */ } }
    else if (b.hasAttribute('data-f')) { var f = b.getAttribute('data-f'); if (f === 'none') { st.fail = 'none'; st.pending = null; } else { st.pending = f; st.guess = null; } }
    else if (b.hasAttribute('data-g')) { st.guess = b.getAttribute('data-g'); st.fail = st.pending; st.pending = null; }
    else return;
    draw();
  });
  draw();
})();

/* ---------- d2s02: which path does AWS choose? ---------- */
(function(){
  var DEST = [{ip:'172.16.20.5', n:'server in 172.16.0.0/12'}, {ip:'172.16.10.5', n:'server in 172.16.10.0/24'}];
  function inNet(ip, pfx){
    var p = pfx.split('/'), len = +p[1];
    function n(x){ return x.split('.').reduce(function(a, o){ return a * 256 + (+o); }, 0); }
    var mask = len === 0 ? 0 : Math.pow(2, 32) - Math.pow(2, 32 - len);
    return Math.floor(n(ip) / Math.pow(2, 32 - len)) === Math.floor(n(p[0]) / Math.pow(2, 32 - len)) && mask >= 0;
  }
  var TYPE_RANK = {'static':0, 'dx':1, 'vpn':2};
  var LP = {'7224:7300':3, '7224:7200':2, '7224:7100':1, '':2};
  function best(routes, ip){
    var c = routes.filter(function(r){ return r.up && inNet(ip, r.p); });
    if (!c.length) return {win:[], why:'No route matches: dropped.'};
    var maxLen = Math.max.apply(null, c.map(function(r){ return +r.p.split('/')[1]; }));
    c = c.filter(function(r){ return +r.p.split('/')[1] === maxLen; });
    var why = 'Longest prefix /' + maxLen + '.';
    var tr = Math.min.apply(null, c.map(function(r){ return TYPE_RANK[r.t]; }));
    if (c.some(function(r){ return TYPE_RANK[r.t] !== tr; })) why += ' Then route type: ' + (tr === 0 ? 'a static route beats any propagated route.' : 'DX gateway routes beat VPN routes.');
    c = c.filter(function(r){ return TYPE_RANK[r.t] === tr; });
    if (c.length > 1 && tr === 1) {
      var ml = Math.max.apply(null, c.map(function(r){ return LP[r.lp]; }));
      if (c.some(function(r){ return LP[r.lp] !== ml; })) why += ' Then local preference: the higher community wins (checked before AS_PATH).';
      c = c.filter(function(r){ return LP[r.lp] === ml; });
      var ma = Math.min.apply(null, c.map(function(r){ return r.as; }));
      if (c.some(function(r){ return r.as !== ma; })) why += ' Then the shorter AS_PATH.';
      c = c.filter(function(r){ return r.as === ma; });
      if (c.length > 1) why += ' All equal: ECMP across ' + c.length + ' VIFs.';
    }
    return {win:c, why:why};
  }
  Anim('a-d2s02-paths', {
    title:'Which path does AWS choose toward on-premises?',
    intro:'A TGW learns your data center routes over two transit VIFs (DX location A and B, both associated with this Region) and over a Site-to-Site VPN. Watch which path carries traffic to two servers. Press <b>Step</b>.',
    init:function(){ return {routes:[
      {id:'A', path:'DX VIF in location A', p:'172.16.0.0/12', t:'dx', lp:'', as:1, up:true},
      {id:'B', path:'DX VIF in location B', p:'172.16.0.0/12', t:'dx', lp:'', as:1, up:true},
      {id:'V', path:'Site-to-Site VPN', p:'172.16.0.0/12', t:'vpn', lp:'', as:1, up:true}
    ], hl:''}; },
    steps:[
      {c:'All three paths advertise <b>172.16.0.0/12</b> with the same attributes. DX gateway routes beat VPN routes, and the two VIFs tie on everything, so AWS uses <b>ECMP across both DX VIFs</b> (active/active). The TGW table shows only the DX route; the VPN route is held as backup.',
       f:function(s){ s.hl = ''; }},
      {p:'You want location A as primary and B as standby. Which BGP communities do you attach to the prefixes you advertise on each VIF?',
       c:'<b>7224:7300</b> (high) on VIF A and <b>7224:7100</b> (low) on VIF B. All traffic now uses A; B carries traffic only if A is withdrawn.',
       f:function(s){ s.routes[0].lp = '7224:7300'; s.routes[1].lp = '7224:7100'; s.hl = 'A,B'; }},
      {c:'A colleague also prepends your ASN three times on VIF <b>A</b>, "to make it less preferred". Nothing changes: <b>local preference is evaluated before AS_PATH</b>, so A stays primary.',
       f:function(s){ s.routes[0].as = 4; s.hl = 'A'; }},
      {p:'The data center starts advertising a more specific <b>172.16.10.0/24</b>, but only over the VPN. Where does traffic to 172.16.10.5 go?',
       c:'Over the <b>VPN</b>. <b>Longest prefix match comes first</b>, before any preference for DX. Traffic to 172.16.20.5 still uses DX A. More specifics are a tool, and a trap.',
       f:function(s){ s.routes.push({id:'V2', path:'Site-to-Site VPN', p:'172.16.10.0/24', t:'vpn', lp:'', as:1, up:true}); s.hl = 'V2'; }},
      {p:'The /24 is removed. Someone then adds a <b>static</b> TGW route 172.16.0.0/12 to the VPN attachment "as a backup". What happens to traffic to 172.16.20.5?',
       c:'Everything moves to the <b>VPN</b>. On a TGW a <b>static route beats propagated routes</b> for the same prefix, including the DX routes. Use BGP on the VPN and let propagation handle backup.',
       f:function(s){ s.routes = s.routes.filter(function(r){ return r.id !== 'V2'; }); s.routes.push({id:'S', path:'Static route to VPN attachment', p:'172.16.0.0/12', t:'static', lp:'', as:0, up:true}); s.hl = 'S'; }},
      {c:'Remove the static route. Location A loses power. With <b>BFD</b> (300 ms x 3) the A session is declared down in about a second and its route is withdrawn; B, though tagged low, is now the best path. Without BFD this could take up to the 90-second hold time.',
       f:function(s){ s.routes = s.routes.filter(function(r){ return r.id !== 'S'; }); s.routes[0].up = false; s.hl = 'B'; }},
      {c:'Location B fails too. No DX route is left, so the <b>VPN route</b> becomes best and appears in the TGW table. Remember the other direction: your routers must also prefer DX and fall back to VPN, or replies take a different path from requests.',
       f:function(s){ s.routes[1].up = false; s.hl = 'V'; }}
    ],
    render:function(s, el){
      var rows = s.routes.map(function(r){
        var hot = s.hl.split(',').indexOf(r.id) >= 0;
        return '<tr' + (hot ? ' class="flash" style="background:var(--tint-y)"' : '') + (!r.up ? ' style="opacity:.5;text-decoration:line-through"' : '') + '><td>' + esc(r.path) + '</td><td class="nw">' + r.p + '</td><td class="nw">' + (r.t === 'static' ? 'static' : (r.t === 'dx' ? 'DX gateway' : 'VPN')) + '</td><td class="nw">' + (r.lp || '-') + '</td><td class="nw">' + (r.t === 'static' ? '-' : r.as) + '</td><td class="nw">' + (r.up ? 'up' : 'withdrawn') + '</td></tr>';
      }).join('');
      var res = DEST.map(function(d){
        var b = best(s.routes, d.ip), names = b.win.map(function(r){ return r.path; }).join(' + ');
        var col = !b.win.length ? 'var(--bad)' : (b.win[0].t === 'dx' ? 'var(--ok)' : 'var(--warn)');
        return '<div style="margin-top:8px;border-radius:8px;padding:8px 12px;border:2px solid ' + col + ';background:var(--card)"><b>To ' + d.ip + '</b> (' + d.n + '): <b style="color:' + col + '">' + (names || 'dropped') + '</b><div class="small" style="margin-top:2px">' + b.why + '</div></div>';
      }).join('');
      el.innerHTML = '<div class="tw"><table class="t" style="font-size:.82rem"><tr><th>Learned via</th><th>Prefix</th><th>Type</th><th>Local pref community</th><th>AS_PATH length</th><th>State</th></tr>' + rows + '</table></div>' + res;
    }
  });
})();
