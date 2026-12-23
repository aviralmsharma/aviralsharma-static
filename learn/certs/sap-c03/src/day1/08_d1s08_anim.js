/* ---------- d1s08: the confused deputy and the external ID ---------- */
(function(){
  var ROLE = 'arn:aws:iam::111122223333:role/ExampleRole';
  Anim('a-d1s08-deputy', {
    title:'The confused deputy attack, and how an external ID stops it',
    intro:'You (account 111122223333) use a SaaS cost tool run by Example Corp (account 999988887777). Another Example Corp customer is malicious. Press <b>Step</b>.',
    init:function(){ return {you:false, att:false, ext:false, cond:false, call:null, hl:''}; },
    steps:[
      {c:'You create <b>ExampleRole</b>. Its trust policy allows Example Corp\'s <b>account</b> to call sts:AssumeRole, with no condition. You enter the role ARN in your Example Corp tenant.', f:function(s){ s.you = true; s.hl = 'you'; }},
      {c:'Example Corp runs your nightly scan: it calls <b>AssumeRole</b> on your role ARN and gets temporary credentials. This is the intended use: Example Corp is your <b>deputy</b>.', f:function(s){ s.call = {who:'you', ext:'', ok:true}; s.hl = 'call'; }},
      {c:'The attacker signs up with Example Corp and enters <b>your role ARN</b> in their tenant. Role ARNs are not secret: they appear in logs, screenshots and support tickets, and account IDs can be guessed.', f:function(s){ s.att = true; s.call = null; s.hl = 'att'; }},
      {p:'The attacker presses "Scan my account". Example Corp assumes the role ARN stored for the attacker\'s tenant. What happens?', c:'<b>It works.</b> Your trust policy only checks that the caller is Example Corp\'s account, and it is. The attacker now reads your cost data through Example Corp. The deputy was tricked into using its trust against you: a <b>confused deputy</b>.', f:function(s){ s.call = {who:'att', ext:'', ok:true}; s.hl = 'call'; }},
      {c:'The fix: Example Corp <b>generates</b> a unique external ID for each tenant (yours 12345, the attacker\'s 67890) and always sends the tenant\'s own ID in AssumeRole. You add <code>"StringEquals": {"sts:ExternalId": "12345"}</code> to your trust policy.', f:function(s){ s.ext = true; s.cond = true; s.call = null; s.hl = 'cond'; }},
      {c:'Your nightly scan runs: Example Corp sends <b>ExternalId=12345</b> for your tenant. The condition matches, STS returns credentials.', f:function(s){ s.call = {who:'you', ext:'12345', ok:true}; s.hl = 'call'; }},
      {p:'The attacker presses "Scan my account" again, still pointing at your role ARN. Can they make Example Corp send 12345?', c:'<b>No.</b> The attacker controls only which role ARN is stored, not which external ID Example Corp sends; Example Corp sends the ID of the tenant that asked, <b>67890</b>. Your condition requires 12345, so STS returns <b>AccessDenied</b>.', f:function(s){ s.call = {who:'att', ext:'67890', ok:false}; s.hl = 'call'; }},
      {c:'Why the <b>vendor</b> must choose the ID: if customers picked their own, the attacker could simply set "12345" in their tenant (the value is not secret). Uniqueness enforced by the vendor is what makes it work. A careful vendor also tests every new role ARN <b>without</b> the external ID and rejects roles that accept that.', f:function(s){ s.hl = 'why'; }}
    ],
    render:function(s, el){
      function box(title, sub, body, on, key){
        return '<div class="' + (s.hl === key ? 'pop' : '') + '" style="flex:1;min-width:200px;border:2px solid ' + (on ? '#CD2264' : 'var(--line2)') + ';border-radius:10px;padding:8px 10px;opacity:' + (on ? 1 : .45) + '"><div style="font-weight:700">' + title + '</div><div class="small" style="color:var(--muted)">' + sub + '</div>' + body + '</div>';
      }
      var tenants = '<table class="t" style="font-size:.8rem;margin-top:6px"><tr><th>Tenant</th><th>Role ARN stored</th><th>External ID</th></tr>' +
        (s.you ? '<tr><td>You</td><td>...111122223333:role/ExampleRole</td><td>' + (s.ext ? '<b>12345</b>' : '-') + '</td></tr>' : '') +
        (s.att ? '<tr style="background:var(--tint-r)"><td>Attacker</td><td>...111122223333:role/ExampleRole</td><td>' + (s.ext ? '<b>67890</b>' : '-') + '</td></tr>' : '') + '</table>';
      var trust = '<pre style="font-size:.74rem;margin:6px 0 0"><code>"Principal": {"AWS": "999988887777"},\n"Action": "sts:AssumeRole"' + (s.cond ? ',\n<span class="' + (s.hl === 'cond' ? 'flash' : '') + '" style="background:var(--tint-g)">"Condition": {"StringEquals":\n  {"sts:ExternalId": "12345"}}</span>' : '') + '</code></pre>';
      var att = box('Attacker', 'another Example Corp customer', s.att ? '<div class="small" style="margin-top:6px">Entered <i>your</i> role ARN in their tenant.</div>' : '', s.att, 'att');
      var ven = box('Example Corp (the deputy)', 'account 999988887777, multi-tenant SaaS', tenants, true, 'ven');
      var you = box('Your account', '111122223333: role ExampleRole', trust, s.you, 'you');
      var call = '';
      if (s.call){
        var bad = s.call.who === 'att';
        call = '<div class="pop" style="margin-top:10px;border:1px solid var(--line2);border-radius:8px;padding:8px 10px;background:' + (s.call.ok ? (bad ? 'var(--tint-r)' : 'var(--tint-g)') : 'var(--tint-g)') + ';font-size:.85rem">' +
          '<b>Request for tenant ' + (bad ? 'Attacker' : 'You') + ':</b> <code>sts:AssumeRole RoleArn=' + ROLE + (s.call.ext ? ' ExternalId=' + s.call.ext : '') + '</code><br>' +
          (s.call.ok ? (bad ? '&rarr; <b style="color:var(--bad)">Credentials issued to the wrong customer: your data is exposed.</b>' : '&rarr; <b style="color:var(--ok)">Credentials issued: intended access.</b>') : '&rarr; <b style="color:var(--ok)">AccessDenied: sts:ExternalId does not match. Attack blocked.</b>') + '</div>';
      }
      el.innerHTML = '<div style="display:flex;gap:10px;flex-wrap:wrap">' + att + ven + you + '</div>' + call;
    }
  });
})();

/* ---------- d1s08: RBAC vs ABAC ---------- */
(function(){
  var el = document.getElementById('a-d1s08-abac');
  if (!el) return;
  var S = {n:5, pt:'heart', rt:'heart'};
  var P = ['heart', 'star', 'lightning'];
  function sel(k){ return '<select data-k="' + k + '">' + P.map(function(v){ return '<option' + (S[k] === v ? ' selected' : '') + '>' + v + '</option>'; }).join('') + '</select>'; }
  function draw(){
    var ok = S.pt === S.rt;
    el.innerHTML = '<div class="anim-h"><b>&#9654; RBAC vs ABAC: count the policies, then test a tag match</b></div><div class="stage">' +
      '<label class="small">Number of projects: <input type="range" min="1" max="50" value="' + S.n + '" data-k="n" style="vertical-align:middle"> <b>' + S.n + '</b></label>' +
      '<div class="cmp" style="margin-top:8px"><div><h4>RBAC: one role per project</h4><ul>' +
        '<li><b>' + S.n + '</b> roles and <b>' + S.n + '</b> permission policies listing resource ARNs.</li>' +
        '<li>New EC2 instance for a project: edit that project\'s policy.</li><li>New project: create a role and a policy.</li></ul></div>' +
      '<div><h4>ABAC: one policy, tags decide</h4><ul>' +
        '<li><b>1</b> policy; <b>' + S.n + '</b> values of the <code>project</code> tag.</li>' +
        '<li>New instance tagged project=' + esc(S.rt) + ': reachable at once, no edit.</li><li>New project: a new tag value only.</li></ul></div></div>' +
      '<div style="margin-top:8px;font-size:.88rem">Session tag on the caller <code>aws:PrincipalTag/project</code> = ' + sel('pt') +
      ' &nbsp; Tag on the instance <code>aws:ResourceTag/project</code> = ' + sel('rt') + '</div>' +
      '<div class="pop" style="margin-top:8px;padding:8px;border-radius:8px;font-weight:700;color:#fff;text-align:center;background:' + (ok ? '#7AA116' : '#DD344C') + '">ec2:StopInstances: ' + (ok ? 'ALLOW (tags match)' : 'DENY (implicit: condition not met)') + '</div>' +
      '<div class="small" style="margin-top:4px">Policy condition: <code>"StringEquals": {"aws:ResourceTag/project": "${aws:PrincipalTag/project}"}</code>. Whoever can change either tag can change access, so restrict tagging.</div></div>';
    $('input[data-k=n]', el).addEventListener('change', function(e){ S.n = +e.target.value; draw(); });
    $$('select[data-k]', el).forEach(function(i){ i.addEventListener('change', function(){ S[i.getAttribute('data-k')] = i.value; draw(); }); });
  }
  draw();
})();
