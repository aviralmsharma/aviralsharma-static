/* ---------- d2s13: STRIDE walk through a web workload, one trust boundary at a time ---------- */
(function(){
  var N = [
    {k:'u',   t:'Users',      s:'internet',        x:20,  c:null},
    {k:'cf',  t:'CloudFront', s:'+ AWS WAF',        x:200, c:'#8C4FFF'},
    {k:'alb', t:'ALB',        s:'in VPC',           x:380, c:'#8C4FFF'},
    {k:'app', t:'App (ECS)',  s:'task role',        x:560, c:'#ED7100'},
    {k:'db',  t:'RDS',        s:'card data',        x:740, c:'#527FFF'}
  ];
  var TB = [
    {k:'tb1', x:180, t:'TB1 internet / edge'},
    {k:'tb2', x:360, t:'TB2 edge / VPC'},
    {k:'tb3', x:720, t:'TB3 app / data'}
  ];
  var ST = [['S','Spoofing'],['T','Tampering'],['R','Repudiation'],['I','Information disclosure'],['D','Denial of service'],['E','Elevation of privilege']];
  Anim('a-d2s13-stride', {
    title:'Threat modeling a web workload with STRIDE',
    intro:'A payments web app: <b>users &rarr; CloudFront &rarr; ALB &rarr; app on ECS &rarr; RDS</b>. We follow the four questions and walk each trust boundary with STRIDE, adding a mitigation where data crosses. Press <b>Step</b>.',
    init:function(){ return {dfd:false, tb:false, hot:null, m:{}, cov:{}, owner:false}; },
    steps:[
      {c:'<b>Question 1: what are we working on?</b> The data flow diagram shows the actors, processes and the data store. Card data lives in RDS; everything else exists to reach it.', f:function(s){ s.dfd = true; }},
      {c:'Mark the <b>trust boundaries</b>: where data crosses between zones of different trust. TB1 internet to the edge, TB2 the edge to your VPC, TB3 the application to the database. Threats cluster at these lines.', f:function(s){ s.tb = true; }},
      {p:'TB1: anyone on the internet can send requests. Which STRIDE threats cross here first?', c:'<b>Spoofing</b> (credential stuffing, fake accounts), <b>Denial of service</b> (floods) and <b>Tampering</b> or <b>disclosure</b> in transit. Mitigations: TLS with an ACM certificate (in us-east-1 for CloudFront), Shield Standard, WAF managed and rate-based rules, Bot Control, and MFA in the user pool.', f:function(s){ s.hot = 'tb1'; s.m.tb1 = ['TLS (ACM, us-east-1)', 'Shield Standard + WAF rate rules', 'Cognito MFA']; s.cov.S = 1; s.cov.D = 1; s.cov.T = 1; }},
      {p:'TB2: the ALB is internet-facing. What can an attacker do that skips every TB1 control?', c:'Call the ALB <b>directly</b>, bypassing CloudFront and WAF (spoofing the trusted path, and DoS on the origin). Mitigation: put the ALB in private subnets behind a <b>CloudFront VPC origin</b>, so only the distribution can reach it, and keep HTTPS to the origin.', f:function(s){ s.hot = 'tb2'; s.m.tb2 = ['CloudFront VPC origin, ALB private', 'HTTPS to origin']; }},
      {c:'Inside the app: an injection bug or a vulnerable library lets an attacker run code with the task role, an <b>Elevation of privilege</b>. Mitigations: a least-privilege task role, Inspector scanning of images, WAF managed rules for injection, DB credentials in Secrets Manager instead of environment variables.', f:function(s){ s.hot = 'app'; s.m.app = ['Least-privilege task role', 'Inspector image scans', 'Secrets Manager']; s.cov.E = 1; }},
      {c:'TB3: the app reads card data. <b>Information disclosure</b> and <b>tampering</b>: encrypt at rest with a customer managed KMS key, require TLS to RDS, allow the DB security group only from the app security group, rotate credentials.', f:function(s){ s.hot = 'tb3'; s.m.tb3 = ['KMS CMK at rest', 'TLS to RDS', 'SG from app SG only']; s.cov.I = 1; }},
      {p:'Look at the STRIDE row. Which category is still empty, and what fills it?', c:'<b>Repudiation.</b> Nobody can yet prove who did what. Add CloudTrail (organization trail), CloudFront and ALB access logs and an application audit log with the user identity, all delivered to the Log Archive bucket with <b>Object Lock</b>.', f:function(s){ s.hot = 'all'; s.m.all = ['CloudTrail org trail', 'CloudFront + ALB access logs', 'App audit log, Object Lock']; s.cov.R = 1; }},
      {c:'<b>Questions 3 and 4:</b> each mitigation gets an owner under the shared responsibility model (AWS runs Shield and the hardware; you configure WAF, roles, keys, logs). Record threats and mitigations in <b>Threat Composer</b>, review coverage, and revisit when the design changes.', f:function(s){ s.hot = null; s.owner = true; }}
    ],
    render:function(s, el){
      var svg = '<svg viewBox="0 0 900 150" style="width:100%;max-height:190px" role="img" aria-label="Data flow diagram with trust boundaries">';
      if (s.tb) TB.forEach(function(b){
        var hot = s.hot === b.k || s.hot === 'all';
        svg += '<line x1="' + b.x + '" y1="8" x2="' + b.x + '" y2="142" class="' + (hot ? 'flash' : '') + '" style="stroke:' + (hot ? 'var(--bad)' : 'var(--muted)') + ';stroke-width:' + (hot ? 2.5 : 1.5) + ';stroke-dasharray:6 4"/>' +
          '<text x="' + (b.x + 4) + '" y="20" style="font-size:11px;fill:' + (hot ? 'var(--bad)' : 'var(--muted)') + '">' + b.t + '</text>';
      });
      N.forEach(function(n, i){
        var y = 50, w = 140, h = 56;
        var hot = (s.hot === 'app' && n.k === 'app');
        if (!s.dfd && i > 0) return;
        if (n.c) svg += '<rect x="' + n.x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" fill="' + n.c + '"' + (hot ? ' class="pop" style="stroke:var(--bad);stroke-width:3"' : '') + '/>' +
          '<text x="' + (n.x + w / 2) + '" y="' + (y + 24) + '" text-anchor="middle" class="w">' + n.t + '</text><text x="' + (n.x + w / 2) + '" y="' + (y + 42) + '" text-anchor="middle" class="w" style="font-size:11px">' + n.s + '</text>';
        else svg += '<rect class="bx" x="' + n.x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8"/><text x="' + (n.x + w / 2) + '" y="' + (y + 24) + '" text-anchor="middle">' + n.t + '</text><text x="' + (n.x + w / 2) + '" y="' + (y + 42) + '" text-anchor="middle" class="m" style="font-size:11px">' + n.s + '</text>';
        if (s.dfd && i < N.length - 1) svg += '<line class="ln" x1="' + (n.x + w) + '" y1="' + (y + h / 2) + '" x2="' + (N[i + 1].x - 4) + '" y2="' + (y + h / 2) + '" marker-end="url(#va)"/>';
      });
      svg += '</svg>';
      var cols = [['tb1','At TB1'],['tb2','At TB2'],['app','In the app'],['tb3','At TB3'],['all','Across all']];
      var mit = cols.map(function(c){
        var list = s.m[c[0]];
        var hot = s.hot === c[0];
        return '<div class="' + (hot ? 'pop' : '') + '" style="flex:1;min-width:150px;border:1px solid ' + (hot ? 'var(--accent)' : 'var(--line2)') + ';border-radius:8px;padding:6px 8px;background:' + (list ? 'var(--tint-g)' : 'var(--card)') + '">' +
          '<b style="font-size:.85rem">' + c[1] + '</b>' + (list ? '<ul style="margin:4px 0 0 16px;font-size:.82rem">' + list.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '<div class="small" style="color:var(--muted)">no mitigation yet</div>') + '</div>';
      }).join('');
      var stride = ST.map(function(x){
        var ok = !!s.cov[x[0]];
        return '<span class="' + (ok ? 'flash' : '') + '" title="' + x[1] + '" style="display:inline-block;margin:2px 6px 2px 0;padding:3px 9px;border-radius:6px;font-weight:700;background:' + (ok ? 'var(--tint-g)' : 'var(--tint-r)') + ';color:' + (ok ? 'var(--ok)' : 'var(--bad)') + '">' + x[0] + ' <span style="font-weight:400;font-size:.8rem">' + x[1] + '</span></span>';
      }).join('');
      var own = s.owner ? '<div class="pop" style="margin-top:8px;padding:8px 10px;border-radius:8px;border:1px solid var(--line2);background:var(--tint-p);font-size:.88rem"><b>Owner column:</b> AWS - Shield Standard, physical and host security. You - WAF rules, VPC origin, roles, KMS key policy, TLS settings, logging and retention.</div>' : '';
      el.innerHTML = svg + '<div style="margin:6px 0"><b>STRIDE coverage:</b> ' + stride + '</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap">' + mit + '</div>' + own;
    }
  });
})();
