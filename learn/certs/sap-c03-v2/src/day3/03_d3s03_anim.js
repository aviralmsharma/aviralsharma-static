/* ---------- d3s03: ingress chooser, pick requirements and see which front door fits ---------- */
(function(){
  var el = document.getElementById('a-d3s03-chooser');
  if (!el) return;
  var DOORS = [
    {k:'alb', n:'ALB', c:'#8C4FFF'},
    {k:'nlb', n:'NLB', c:'#8C4FFF'},
    {k:'rest', n:'API Gateway REST API', c:'#E7157B'},
    {k:'http', n:'API Gateway HTTP API', c:'#E7157B'},
    {k:'ws', n:'API Gateway WebSocket API', c:'#E7157B'}
  ];
  var REQ = [
    {k:'route', t:'Route by host name, path, header or query string to different microservices', ok:['alb'], why:'Only ALB listener rules match host, path, header, method, query string and source IP. API Gateway routes by resource and method only.'},
    {k:'grpc', t:'gRPC to containers, routed per service and method', ok:['alb'], why:'ALB target groups with protocol version gRPC route by package, service and method (HTTPS listener, instance or IP targets).'},
    {k:'signin', t:'Sign browser users in with the corporate OIDC IdP, no app code', ok:['alb'], why:'authenticate-oidc and authenticate-cognito run the OIDC code flow on the ALB. API Gateway authorizers only validate tokens the client already has.'},
    {k:'jwt', t:'Validate JWTs from machine clients before the backend', ok:['alb', 'http', 'rest'], why:'ALB jwt-validation (Nov 2025), HTTP API JWT authorizers, and REST APIs (native JWT authorizer since 17 Nov 2026; before that a Lambda or Cognito authorizer).'},
    {k:'static', t:'Fixed IP addresses a partner can allowlist', ok:['nlb'], why:'An NLB keeps one IP per AZ and accepts your own Elastic IPs. ALB and API Gateway addresses change behind a DNS name. (Global Accelerator is the multi-Region alternative.)'},
    {k:'udp', t:'UDP or QUIC traffic', ok:['nlb'], why:'Only the NLB has UDP, TCP_UDP, QUIC and TCP_QUIC listeners.'},
    {k:'pass', t:'Targets must terminate TLS themselves (no decryption in the middle)', ok:['nlb'], why:'A TCP listener on 443 passes the encrypted stream through untouched. ALB and API Gateway always terminate TLS.'},
    {k:'pl', t:'Offer the service to other accounts as a PrivateLink endpoint service', ok:['nlb'], why:'A PrivateLink endpoint service must sit behind an NLB (or a GWLB for appliances).'},
    {k:'keys', t:'Per-customer API keys, quotas and throttling tiers', ok:['rest'], why:'API keys and usage plans exist only on REST APIs.'},
    {k:'cache', t:'Cache API responses at the front door', ok:['rest'], why:'Only REST APIs have a built-in stage cache (billed hourly by size).'},
    {k:'waf', t:'Attach AWS WAF directly', ok:['alb', 'rest'], why:'WAF attaches to ALBs and REST APIs (and CloudFront), not to NLBs, HTTP APIs or WebSocket APIs.'},
    {k:'priv', t:'API reachable only from VPCs through an interface endpoint, with a resource policy', ok:['rest'], why:'Private endpoints and resource policies are REST-only features.'},
    {k:'valid', t:'Reject requests whose body does not match a schema', ok:['rest'], why:'Request validation is REST-only.'},
    {k:'cheap', t:'Lowest-cost serverless HTTP proxy to Lambda', ok:['http'], why:'HTTP APIs cost 1.00 USD per million calls in us-east-1 (first tier) against 3.50 USD for REST, and have no hourly charge.'},
    {k:'push', t:'Push messages to connected clients with a serverless backend', ok:['ws'], why:'WebSocket APIs keep the connection (up to 2 h, 10 min idle) and the backend posts to @connections.'},
    {k:'long', t:'Requests that may take 60 s before the backend answers', ok:['alb', 'nlb', 'rest'], why:'Load balancers have configurable idle timeouts. A Regional or private REST API can raise its 29 s default; HTTP APIs are fixed at 30 s and WebSocket integrations at 29 s.'}
  ];
  var COMBOS = [
    {need:['route', 'static'], t:'NLB with Elastic IPs in front of an ALB (ALB as the NLB target): static IPs plus layer-7 rules.'},
    {need:['route', 'pl'], t:'NLB endpoint service with an ALB as its target: PrivateLink consumers get layer-7 routing.'},
    {need:['signin', 'static'], t:'NLB in front of an ALB: the ALB signs users in, the NLB holds the static IPs.'},
    {need:['keys', 'route'], t:'REST API with a VPC link to a private ALB: the API handles keys and quotas, the ALB routes to microservices.'},
    {need:['keys', 'udp'], t:'Split the traffic: a REST API for the HTTP API surface, an NLB for the UDP protocol.'}
  ];
  var sel = {route:true};
  function fit(){
    var keys = REQ.filter(function(r){ return sel[r.k]; });
    var left = DOORS.map(function(d){ return d.k; });
    keys.forEach(function(r){ left = left.filter(function(k){ return r.ok.indexOf(k) >= 0; }); });
    return {keys:keys, left:left};
  }
  function draw(){
    var f = fit();
    var list = REQ.map(function(r){
      return '<label style="display:block;margin:3px 0;font-size:.9rem;cursor:pointer"><input type="checkbox" data-k="' + r.k + '"' + (sel[r.k] ? ' checked' : '') + '> ' + esc(r.t) + '</label>';
    }).join('');
    var chips = DOORS.map(function(d){
      var on = f.left.indexOf(d.k) >= 0;
      return '<span class="' + (on ? 'pop' : '') + '" style="display:inline-block;margin:0 6px 6px 0;padding:5px 10px;border-radius:8px;font-size:.85rem;font-weight:600;' +
        (on ? 'background:' + d.c + ';color:#fff' : 'background:var(--soft2);color:var(--muted);text-decoration:line-through') + '">' + esc(d.n) + '</span>';
    }).join('');
    var verdict;
    if (!f.keys.length) {
      verdict = '<div class="small" style="color:var(--muted)">Tick one or more requirements.</div>';
    } else if (f.left.length) {
      var names = DOORS.filter(function(d){ return f.left.indexOf(d.k) >= 0; }).map(function(d){ return d.n; });
      verdict = '<div class="pop" style="border:2px solid var(--ok);border-radius:10px;padding:8px 12px;background:var(--tint-g)"><b>Fits all ticked requirements:</b> ' + esc(names.join(', ')) +
        (f.left.length > 1 ? '<div class="small" style="margin-top:4px">More than one fits: decide on cost and operations (per-request API Gateway vs hourly load balancer, team skills, existing front doors).</div>' : '') + '</div>';
    } else {
      var combo = COMBOS.filter(function(c){ return c.need.every(function(k){ return sel[k]; }); })[0];
      verdict = '<div class="pop" style="border:2px solid var(--warn);border-radius:10px;padding:8px 12px;background:var(--tint-y)"><b>No single front door meets all of these.</b> Chain two of them, each for its own requirement.' +
        (combo ? '<div style="margin-top:4px">' + esc(combo.t) + '</div>' : '<div class="small" style="margin-top:4px">Untick requirements one by one to see which pair conflicts; the "why" lines below show which door each one needs.</div>') + '</div>';
    }
    var whys = f.keys.map(function(r){ return '<li><b>' + esc(r.t) + ':</b> ' + esc(r.why) + '</li>'; }).join('');
    el.innerHTML = '<div class="anim-h"><b>&#9654; Ingress chooser: tick the requirements, see which front door survives</b></div><div class="stage">' +
      '<div class="two"><div>' + list + '<div style="margin-top:6px"><button class="btn sm" data-clear="1">Clear all</button></div></div>' +
      '<div><div style="margin-bottom:6px">' + chips + '</div>' + verdict + (whys ? '<ul class="small" style="margin-top:8px">' + whys + '</ul>' : '') + '</div></div></div>';
    $$('input[data-k]', el).forEach(function(i){ i.addEventListener('change', function(){ sel[i.getAttribute('data-k')] = i.checked; draw(); }); });
    $$('button[data-clear]', el).forEach(function(b){ b.addEventListener('click', function(){ sel = {}; draw(); }); });
  }
  draw();
})();
