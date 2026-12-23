/* ---------- d2s04: routing policy picker ---------- */
(function(){
  var el = document.getElementById('a-d2s04-policy'); if (!el) return;
  var R = [
    {k:'canary', t:'Send 10 percent of users to a new stack', p:'Weighted', how:'Two records with the same name, weights 90 and 10. Route 53 returns each in proportion to weight / sum of weights. Raise the new weight in steps; each step reaches users as caches expire.', hc:'Attach health checks so an unhealthy record gets no traffic.', not:'Latency or geolocation would split by place, not by percentage.'},
    {k:'lat', t:'Each user gets the Region with the best response time', p:'Latency', how:'One record per Region. Route 53 compares measured network latency between the user\'s resolver and each AWS Region and returns the lowest.', hc:'With health checks, an unhealthy Region is skipped and the next-best Region answers.', not:'Geoproximity uses distance, not latency; geolocation uses borders.'},
    {k:'dr', t:'Standby Region only when the primary is down', p:'Failover', how:'A primary and a secondary record. Route 53 returns the primary while its health check passes, otherwise the secondary (for example a static S3 maintenance site).', hc:'The primary needs a health check (or an alias with Evaluate target health).', not:'Weighted 100/0 would not switch automatically on failure the same way, and multivalue would spread traffic over both.'},
    {k:'geo', t:'Users in Germany must get the German site for licensing reasons', p:'Geolocation', how:'Records for countries, continents or US states; the most specific match wins. Add a default record for everyone else, or unmatched users get no answer.', hc:'Point each location at a failover pair if it also needs DR.', not:'Latency routing could send a German user to another Region when the network says it is faster, which breaks the legal rule.'},
    {k:'bias', t:'Nearest Region, but shift more users to the larger Region', p:'Geoproximity with bias', how:'Each record has a location (Region, Local Zone group or latitude/longitude). Bias +1 to +99 grows a resource\'s area, -1 to -99 shrinks it: biased distance = distance x (1 - bias/100).', hc:'Health checks work as with other policies.', not:'Weighted ignores location; latency gives you no knob to enlarge one Region\'s area.'},
    {k:'cidr', t:'Customers of one ISP (known CIDR ranges) go to a dedicated endpoint', p:'IP-based', how:'Upload CIDR blocks into a CIDR collection, map each location in it to a record. Route 53 matches the query source (resolver IP or client subnet).', hc:'A default location catches IPs that match no CIDR block.', not:'Geolocation maps IPs to countries, not to a specific network you know.'},
    {k:'multi', t:'Return several healthy IPs and let clients choose', p:'Multivalue answer', how:'Up to 8 healthy records chosen at random in each answer. Each record can have its own health check.', hc:'Unhealthy values are left out of answers.', not:'Simple routing can return several values but has no health checks; neither is a real load balancer.'},
    {k:'apex', t:'example.com (the apex) must point to an ALB', p:'Alias record (with any policy, often simple)', how:'Alias is not a policy but a record feature: it can sit at the apex, follows the ALB\'s changing IPs and costs nothing per query to AWS resources.', hc:'Evaluate target health = Yes makes the alias inherit ALB health.', not:'A CNAME is not allowed at the zone apex.'}
  ];
  var cur = 'lat';
  function draw(){
    var r = R.filter(function(x){ return x.k === cur; })[0];
    el.innerHTML = '<div class="anim-h"><b>&#9654; Routing policy picker: pick a requirement</b></div><div class="stage">' +
      '<div style="margin-bottom:8px">' + R.map(function(x){ return '<button class="btn sm' + (x.k === cur ? ' pri' : '') + '" data-k="' + x.k + '" style="margin:0 6px 6px 0">' + esc(x.t) + '</button>'; }).join('') + '</div>' +
      '<div class="pop" style="border:2px solid var(--ok);border-radius:10px;padding:10px 14px;background:var(--okbg)"><div style="font-weight:700;font-size:1.02rem">Use: ' + esc(r.p) + '</div>' +
      '<div style="margin-top:4px;font-size:.9rem">' + esc(r.how) + '</div>' +
      '<div class="small" style="margin-top:6px"><b>Health:</b> ' + esc(r.hc) + '</div>' +
      '<div class="small" style="margin-top:4px"><b>Why not the near miss:</b> ' + esc(r.not) + '</div></div></div>';
  }
  el.addEventListener('click', function(e){ var b = e.target.closest('[data-k]'); if (!b) return; cur = b.getAttribute('data-k'); draw(); });
  draw();
})();

/* ---------- d2s04: Region failure, Route 53 vs Global Accelerator ---------- */
(function(){
  function region(x, y, name, up, active, fl){
    var col = up ? 'var(--ok)' : 'var(--bad)';
    return '<g' + (fl ? ' class="flash"' : '') + '><rect x="' + x + '" y="' + y + '" width="150" height="64" rx="8" style="fill:var(--card);stroke:' + col + ';stroke-width:' + (active ? 3.5 : 2) + '"/>' +
      '<text x="' + (x + 75) + '" y="' + (y + 24) + '" text-anchor="middle" style="fill:var(--ink);font-weight:700;font-size:13px">' + name + '</text>' +
      '<text x="' + (x + 75) + '" y="' + (y + 44) + '" text-anchor="middle" style="fill:' + col + ';font-size:12px;font-weight:600">' + (up ? 'healthy' : 'FAILED') + '</text></g>';
  }
  Anim('a-d2s04-failover', {
    title:'A Region fails: Route 53 failover vs Global Accelerator',
    intro:'A user in Paris uses <b>app.example.com</b>, deployed in <b>eu-west-1</b> and <b>us-east-1</b>. First the app is fronted by Route 53 <b>latency</b> records (TTL 60 s, health checks every 30 s, failure threshold 3). Then the same app sits behind <b>Global Accelerator</b>. Press <b>Step</b>.',
    init:function(){ return {mode:'r53', t:null, eu:true, ans:null, ttl:'', r53:'', fails:0, path:null, dial:100, note:'', fl:''}; },
    steps:[
      {c:'The Paris resolver asks Route 53. eu-west-1 has the lowest measured latency, so Route 53 answers with the eu-west-1 ALB addresses. The resolver <b>caches</b> that answer for 60 s and the user connects over the internet.',
       f:function(s){ s.t = 0; s.ans = 'eu-west-1 ALB IPs'; s.ttl = 'cached, TTL 60 s'; s.r53 = 'returns eu-west-1'; s.path = 'eu'; s.fl = 'dns'; }},
      {p:'At t = 0 the eu-west-1 application starts failing. Health checks run every 30 s with a failure threshold of 3. When will this user reach us-east-1?',
       c:'Not yet. The checkers need <b>3 consecutive failures</b> (about 90 s at a 30 s interval) before Route 53 marks eu-west-1 unhealthy. Meanwhile the user keeps getting errors from eu-west-1.',
       f:function(s){ s.t = 60; s.eu = false; s.fails = 2; s.note = 'errors'; s.fl = 'eu'; }},
      {c:'At about t = 90 s the record is unhealthy and Route 53 now answers with <b>us-east-1</b>. But the Paris resolver re-cached the eu-west-1 answer shortly before, so it can keep serving it for up to another 60 s.',
       f:function(s){ s.t = 90; s.fails = 3; s.r53 = 'returns us-east-1'; s.ttl = 'still cached (old answer)'; s.fl = 'r53'; }},
      {c:'At about t = 150 s the cached answer expires; the next lookup returns us-east-1 and the user recovers. Total here is roughly <b>detection + TTL</b>, about 2.5 minutes, and longer for clients that cache beyond the TTL.',
       f:function(s){ s.t = 150; s.ans = 'us-east-1 ALB IPs'; s.ttl = 'cached, TTL 60 s'; s.path = 'us'; s.note = ''; s.fl = 'dns'; }},
      {c:'Now the same app behind <b>Global Accelerator</b>. Route 53 has one alias to the accelerator, so the DNS answer is always the two <b>static anycast IPs</b>. The user enters AWS at the Paris edge and rides the backbone to the eu-west-1 endpoint group.',
       f:function(s){ s.mode = 'ga'; s.t = 0; s.eu = true; s.ans = '192.0.2.10, 198.51.100.10 (static)'; s.ttl = 'never needs to change'; s.r53 = 'alias to accelerator'; s.fails = 0; s.path = 'eu'; s.note = ''; s.fl = 'edge'; }},
      {p:'eu-west-1 fails again. What has to change on the client side or in DNS?',
       c:'<b>Nothing.</b> Global Accelerator health checks mark the eu-west-1 endpoints unhealthy, and the edge sends every <b>new connection</b> to us-east-1. The client reconnects to the same IPs. Recovery is the health check time only: no TTL, no resolver cache.',
       f:function(s){ s.eu = false; s.path = 'us'; s.fl = 'edge'; }},
      {c:'Planned maintenance instead: eu-west-1 is healthy, and you turn its <b>traffic dial to 0%</b>. New connections from Paris move to us-east-1; turning it back up in steps returns them gradually. A dial never blocks failover: if us-east-1 had no healthy endpoint, traffic would still be sent elsewhere.',
       f:function(s){ s.eu = true; s.dial = 0; s.path = 'us'; s.fl = 'eu'; }},
      {c:'Summary: Route 53 steers by the <b>DNS answer</b>, so failover = health checks + TTL + client caching. Global Accelerator steers at the <b>edge per connection</b> behind fixed IPs, so failover = health checks only. For HTTP content, CloudFront adds caching and origin-group failover for GET, HEAD and OPTIONS.',
       f:function(s){ s.dial = 100; s.eu = true; s.path = 'eu'; s.fl = ''; }}
    ],
    render:function(s, el){
      var ga = s.mode === 'ga';
      var svg = '<svg viewBox="0 0 760 300" style="width:100%;max-width:760px;display:block">';
      svg += '<text x="10" y="18" style="fill:var(--ink);font-weight:700;font-size:13px">' + (ga ? 'Global Accelerator' : 'Route 53 latency records') + (s.t !== null ? ' &middot; t = ' + s.t + ' s' : '') + '</text>';
      // user
      svg += '<rect x="10" y="118" width="120" height="56" rx="8" style="fill:var(--card);stroke:var(--line2)"/><text x="70" y="142" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:600">User</text><text x="70" y="160" text-anchor="middle" style="fill:var(--muted);font-size:11px">Paris</text>';
      // resolver
      svg += '<g' + (s.fl === 'dns' ? ' class="flash"' : '') + '><rect x="170" y="30" width="230" height="64" rx="8" style="fill:var(--soft2);stroke:var(--line2)"/><text x="182" y="50" style="fill:var(--ink);font-size:12px;font-weight:600">Resolver cache</text>' +
        '<text x="182" y="68" style="fill:var(--ink);font-size:11px">' + (s.ans ? esc(s.ans) : '-') + '</text><text x="182" y="84" style="fill:var(--muted);font-size:11px">' + esc(s.ttl) + '</text></g>';
      // route 53
      svg += '<g' + (s.fl === 'r53' ? ' class="flash"' : '') + '><rect x="430" y="30" width="150" height="64" rx="8" style="fill:#8C4FFF"/><text x="505" y="54" class="w" text-anchor="middle" style="font-size:13px">Route 53</text><text x="505" y="74" class="w" text-anchor="middle" style="font-size:11px;font-weight:400">' + esc(s.r53 || '-') + '</text></g>';
      svg += '<line x1="400" y1="62" x2="428" y2="62" style="stroke:var(--muted)"/><line x1="130" y1="130" x2="170" y2="80" style="stroke:var(--muted);stroke-dasharray:3 3"/>';
      // health check dots (route 53 mode)
      if (!ga && s.t !== null) {
        for (var i = 0; i < 3; i++) svg += '<circle cx="' + (620 + i * 18) + '" cy="62" r="6" style="fill:' + (i < s.fails ? 'var(--bad)' : 'var(--line2)') + '"/>';
        svg += '<text x="610" y="45" style="fill:var(--muted);font-size:10.5px">failed checks</text>';
      }
      // edge (ga mode)
      if (ga) svg += '<g' + (s.fl === 'edge' ? ' class="flash"' : '') + '><rect x="220" y="200" width="160" height="56" rx="8" style="fill:#8C4FFF"/><text x="300" y="224" class="w" text-anchor="middle" style="font-size:12px">AWS edge (Paris)</text><text x="300" y="242" class="w" text-anchor="middle" style="font-size:11px;font-weight:400">anycast entry</text></g>';
      // regions
      var euY = 120, usY = 215;
      svg += region(600, euY, 'eu-west-1', s.eu, s.path === 'eu', s.fl === 'eu');
      svg += region(600, usY, 'us-east-1', true, s.path === 'us', false);
      if (ga) {
        svg += '<text x="675" y="' + (euY - 6) + '" text-anchor="middle" style="fill:' + (s.dial ? 'var(--muted)' : 'var(--warn)') + ';font-size:11px;font-weight:600">traffic dial ' + s.dial + '%</text>';
        svg += '<text x="675" y="' + (usY - 6) + '" text-anchor="middle" style="fill:var(--muted);font-size:11px;font-weight:600">traffic dial 100%</text>';
      }
      // path
      if (s.path) {
        var ty = s.path === 'eu' ? euY + 32 : usY + 32;
        var bad = s.path === 'eu' && !s.eu;
        if (ga) {
          svg += '<line x1="130" y1="160" x2="218" y2="222" style="stroke:var(--accent);stroke-width:2.5"/>';
          svg += '<line x1="380" y1="228" x2="598" y2="' + ty + '" class="pop" style="stroke:var(--accent);stroke-width:4"/><text x="470" y="' + ((228 + ty) / 2 - 8) + '" style="fill:var(--muted);font-size:11px">AWS backbone</text>';
        } else {
          svg += '<line x1="130" y1="150" x2="598" y2="' + ty + '" class="pop" style="stroke:' + (bad ? 'var(--bad)' : 'var(--accent)') + ';stroke-width:3' + (bad ? ';stroke-dasharray:7 5' : '') + '"/><text x="330" y="' + ((150 + ty) / 2 + 18) + '" style="fill:var(--muted);font-size:11px">public internet</text>';
        }
        if (bad) svg += '<g class="pop"><circle cx="575" cy="' + ty + '" r="12" style="fill:var(--bad)"/><text x="575" y="' + (ty + 5) + '" text-anchor="middle" style="fill:#fff;font-weight:700;font-size:13px">&#10007;</text></g>';
      }
      svg += '</svg>';
      var badge = '';
      if (s.note === 'errors') badge = '<div class="pop small" style="margin-top:6px;color:var(--bad);font-weight:700">User sees errors: DNS still points at the failed Region.</div>';
      el.innerHTML = svg + badge;
    }
  });
})();
