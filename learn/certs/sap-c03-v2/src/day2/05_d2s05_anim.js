/* ---------- d2s05: edge option and event chooser ---------- */
(function(){
  var el = document.getElementById('a-d2s05-edge'); if (!el) return;
  var SLOTS = [
    {k:'tls', n:'TLS handshake', x:110},
    {k:'vreq', n:'Viewer request', x:250},
    {k:'oreq', n:'Origin request', x:520},
    {k:'oresp', n:'Origin response', x:520},
    {k:'vresp', n:'Viewer response', x:250}
  ];
  var OPT = {
    cff: {n:'CloudFront Functions', c:'#8C4FFF'},
    lae: {n:'Lambda@Edge', c:'#ED7100'},
    conn:{n:'Connection Function (viewer mTLS)', c:'#DD344C'}
  };
  var R = [
    {k:'hdr', t:'Add HSTS and CSP headers to every response', o:'cff', e:'vresp', why:'A header on every response, hits included, is the viewer response event. Pure header work fits a sub-millisecond CloudFront Function.', not:'Lambda@Edge would work but adds cost and latency on every request for no benefit.'},
    {k:'norm', t:'Lowercase paths and drop utm_* query strings to raise the hit ratio', o:'cff', e:'vreq', why:'The cache key is built after the viewer request event, so normalizing there makes equivalent URLs share one cache entry.', not:'At origin request the cache lookup already happened, so the hit ratio would not improve.'},
    {k:'jwt', t:'Reject requests without a valid HMAC-signed token', o:'cff', e:'vreq', why:'Validating hashed tokens such as JWTs is a documented CloudFront Functions use. Invalid requests get a 401 or 403 at the edge and never reach cache or origin.', not:'If the keys had to be fetched from an identity provider at run time, that network call would need Lambda@Edge.'},
    {k:'geo', t:'Redirect visitors from Germany to /de/', o:'cff', e:'vreq', why:'CloudFront Functions see the viewer country header and can return a redirect directly from the viewer request.', not:'Lambda@Edge viewer events have no access to geolocation headers; origin events do, but that is too late for a redirect.'},
    {k:'ab', t:'A/B test: 10 percent to the new design, percentage changed without deploys', o:'cff', e:'vreq', why:'Read the split from a KeyValueStore, set a cookie or rewrite the path. Update the key to change the split; code stays the same.', not:'Hard-coding the split in Lambda@Edge needs a new version and replication for every change.'},
    {k:'tenant', t:'Pick each tenant\'s origin from a DynamoDB table; content is highly cacheable', o:'lae', e:'oreq', why:'Only Lambda@Edge can call DynamoDB. At origin request it runs only on cache misses, so the lookup cost is paid once per miss.', not:'CloudFront Functions cannot call DynamoDB, and a viewer-request lookup would run on every request.'},
    {k:'body', t:'Inspect a POST form body before it reaches the origin', o:'lae', e:'vreq', why:'Request body access exists only in Lambda@Edge, and checking before the origin means viewer request.', not:'CloudFront Functions cannot read the body.'},
    {k:'resize', t:'Rewrite or transform the origin\'s response once and cache the result', o:'lae', e:'oresp', why:'Origin response runs after the origin answers and before caching, so the transformed object is cached and served to later viewers without running the function again.', not:'A viewer response function would redo the work on every request, and CloudFront Functions cannot touch the body.'},
    {k:'cert', t:'Partners must present client certificates; revoked serials must be refused', o:'conn', e:'tls', why:'Turn on viewer mTLS with a trust store, then add a Connection Function that checks the serial against a KeyValueStore of revoked certificates and denies the connection.', not:'An ALB behind CloudFront never sees the client certificate, because the viewer TLS session ends at CloudFront.'}
  ];
  var cur = 'norm';
  function flow(r){
    var svg = '<svg viewBox="0 0 700 200" style="width:100%;max-width:700px;display:block">';
    svg += '<rect x="10" y="70" width="70" height="60" rx="6" style="fill:var(--card);stroke:var(--line2)"/><text x="45" y="104" text-anchor="middle" style="fill:var(--ink);font-size:12px">Viewer</text>';
    svg += '<rect x="360" y="70" width="90" height="60" rx="6" style="fill:#8C4FFF"/><text x="405" y="104" class="w" text-anchor="middle" style="font-size:12px">Cache</text>';
    svg += '<rect x="620" y="70" width="70" height="60" rx="6" style="fill:#ED7100"/><text x="655" y="104" class="w" text-anchor="middle" style="font-size:12px">Origin</text>';
    svg += '<line x1="80" y1="85" x2="360" y2="85" style="stroke:var(--line2);stroke-width:2"/><line x1="360" y1="115" x2="80" y2="115" style="stroke:var(--line2);stroke-width:2"/>';
    svg += '<line x1="450" y1="85" x2="620" y2="85" style="stroke:var(--line2);stroke-width:2"/><line x1="620" y1="115" x2="450" y2="115" style="stroke:var(--line2);stroke-width:2"/>';
    var pos = {tls:[115, 30], vreq:[250, 30], oreq:[535, 30], oresp:[535, 150], vresp:[250, 150]};
    SLOTS.forEach(function(sl){
      var p = pos[sl.k], on = sl.k === r.e, col = on ? OPT[r.o].c : 'var(--soft2)';
      svg += '<g' + (on ? ' class="pop"' : '') + '><rect x="' + (p[0] - 62) + '" y="' + (p[1] - 2) + '" width="124" height="26" rx="5" style="fill:' + col + ';stroke:var(--line2)"/>' +
        '<text x="' + p[0] + '" y="' + (p[1] + 15) + '" text-anchor="middle" style="font-size:11px;' + (on ? 'fill:#fff;font-weight:700' : 'fill:var(--muted)') + '">' + sl.n + '</text></g>';
      var ly = p[1] < 70 ? [p[1] + 24, 85] : [p[1] - 2, 115];
      svg += '<line x1="' + p[0] + '" y1="' + ly[0] + '" x2="' + p[0] + '" y2="' + ly[1] + '" style="stroke:' + (on ? OPT[r.o].c : 'var(--line2)') + ';stroke-dasharray:3 3"/>';
    });
    svg += '<text x="250" y="196" text-anchor="middle" style="fill:var(--muted);font-size:10.5px">viewer events: every request</text>';
    svg += '<text x="535" y="196" text-anchor="middle" style="fill:var(--muted);font-size:10.5px">origin events: cache misses only</text>';
    return svg + '</svg>';
  }
  function draw(){
    var r = R.filter(function(x){ return x.k === cur; })[0], o = OPT[r.o];
    var evn = SLOTS.filter(function(x){ return x.k === r.e; })[0].n;
    el.innerHTML = '<div class="anim-h"><b>&#9654; Edge chooser: pick a requirement</b></div><div class="stage">' +
      '<div style="margin-bottom:8px">' + R.map(function(x){ return '<button class="btn sm' + (x.k === cur ? ' pri' : '') + '" data-k="' + x.k + '" style="margin:0 6px 6px 0">' + esc(x.t) + '</button>'; }).join('') + '</div>' +
      flow(r) +
      '<div class="pop" style="margin-top:8px;border:2px solid var(--ok);border-radius:10px;padding:10px 14px;background:var(--okbg)">' +
      '<div style="font-weight:700;font-size:1.02rem"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:' + o.c + ';margin-right:6px"></span>' + esc(o.n) + ' at ' + esc(evn) + '</div>' +
      '<div style="margin-top:4px;font-size:.9rem">' + esc(r.why) + '</div>' +
      '<div class="small" style="margin-top:6px"><b>Why not the alternative:</b> ' + esc(r.not) + '</div></div></div>';
  }
  el.addEventListener('click', function(e){ var b = e.target.closest('[data-k]'); if (!b) return; cur = b.getAttribute('data-k'); draw(); });
  draw();
})();
