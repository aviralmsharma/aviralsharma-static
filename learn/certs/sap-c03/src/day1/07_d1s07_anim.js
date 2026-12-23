/* ---------- d1s07: one cross-account request through every layer ---------- */
(function(){
  var COL = {pend:'var(--soft)', pass:'var(--tint-g)', fail:'var(--tint-r)', na:'var(--soft2)'};
  var TXT = {pend:'not checked yet', pass:'allows', fail:'no Allow', na:'not present'};
  var B = [
    {id:'scp', n:'SCPs on account B', d:'Principal\'s account: FullAWSAccess plus a Region-deny SCP'},
    {id:'idp', n:'Identity policy of DataReader', d:'Allow s3:GetObject on arn:aws:s3:::reports-a/*'},
    {id:'pb', n:'Permissions boundary', d:'Boundary DevBoundary allows s3:Get*'},
    {id:'sp', n:'Session policy', d:'None passed when the role was assumed'}
  ];
  var A = [
    {id:'rcp', n:'RCPs on account A', d:'Resource\'s account: deny principals outside the organization'},
    {id:'rbp', n:'Bucket policy on reports-a', d:'Allow arn:aws:iam::222222222222:role/DataReader s3:GetObject'}
  ];
  function row(l, s, cur){
    var st = s.st[l.id] || 'pend';
    var label = (l.id === 'sp' && st === 'na') ? 'none passed: no limit' : TXT[st];
    return '<div class="' + (cur === l.id ? 'pop' : '') + '" style="background:' + COL[st] + ';border:1px solid ' + (cur === l.id ? 'var(--accent)' : 'var(--line2)') + ';border-radius:8px;padding:6px 9px;margin:5px 0">' +
      '<div style="display:flex;justify-content:space-between;gap:8px"><b style="font-size:.86rem">' + esc(l.n) + '</b><span class="small" style="white-space:nowrap">' + label + '</span></div>' +
      '<div class="small" style="color:var(--muted)">' + esc(l.d) + '</div></div>';
  }
  Anim('a-d1s07-eval', {
    title:'One cross-account request through every layer',
    intro:'Role <b>DataReader</b> in account B (222222222222) calls <code>s3:GetObject</code> on <code>reports-a/q3.csv</code> in account A (111111111111). Both accounts are in the same organization. Press <b>Step</b>.',
    init:function(){ return {ctx:false, deny:'pend', st:{}, cur:'', vA:'', vB:'', fin:''}; },
    steps:[
      {c:'AWS builds the <b>request context</b>: principal (the role <i>session</i> ARN), action, resource, environment data (IP, TLS, time) and resource data (tags). Every policy below reads only these fields.', f:function(s){ s.ctx = true; s.cur = 'ctx'; }},
      {c:'Step 1: look for an <b>explicit Deny</b> in every applicable policy in both accounts. The Region-deny SCP does not match this Region, the RCP deny does not match an org principal. No match, so evaluation continues.', f:function(s){ s.deny = 'pass'; s.cur = 'deny'; }},
      {c:'Step 2: the <b>RCPs of account A</b> apply because A owns the bucket. <code>RCPFullAWSAccess</code> allows, and the org-only Deny does not match. Pass.', f:function(s){ s.st.rcp = 'pass'; s.cur = 'rcp'; }},
      {c:'Step 3: the <b>SCPs of account B</b> apply because B owns the principal. FullAWSAccess allows S3. Pass. (Account A\'s SCPs do not filter B\'s role.)', f:function(s){ s.st.scp = 'pass'; s.cur = 'scp'; }},
      {p:'Account A\'s bucket policy allows the DataReader role. Is that enough for a cross-account read?', c:'Not on its own. The bucket policy makes <b>account A\'s evaluation</b> return Allow. Because principal and resource are in different accounts, <b>account B must also allow</b> in its own evaluation.', f:function(s){ s.st.rbp = 'pass'; s.vA = 'Allow'; s.cur = 'rbp'; }},
      {c:'Account B\'s evaluation: the <b>identity policy</b> allows the object ARN, the <b>permissions boundary</b> allows <code>s3:Get*</code>, and no <b>session policy</b> was passed, so nothing narrows the session. Account B returns Allow.', f:function(s){ s.st.idp = 'pass'; s.st.pb = 'pass'; s.st.sp = 'na'; s.vB = 'Allow'; s.cur = 'idp'; }},
      {c:'Both evaluations return Allow, so the final decision is <b>Allow</b> &rarr; S3 returns the object.', f:function(s){ s.fin = 'Allow'; s.cur = 'fin'; }},
      {p:'Account A\'s admin now deletes the bucket policy statement. DataReader\'s identity policy is unchanged. What happens to the next read?', c:'<b>Denied (implicit).</b> Account A\'s evaluation has no Allow for a principal from another account. Within one account the identity policy alone would have been enough; across accounts it never is.', f:function(s){ s.st.rbp = 'fail'; s.vA = 'Deny'; s.fin = 'Deny'; s.cur = 'rbp'; }}
    ],
    render:function(s, el){
      var ctx = '<div class="' + (s.cur === 'ctx' ? 'pop' : '') + '" style="border:1px dashed var(--line2);border-radius:8px;padding:7px 10px;font-size:.84rem;background:var(--card);opacity:' + (s.ctx ? 1 : .45) + '">' +
        '<b>Request context</b> ' + (s.ctx ? '&middot; principal <code>arn:aws:sts::222222222222:assumed-role/DataReader/alice</code> &middot; action <code>s3:GetObject</code> &middot; resource <code>arn:aws:s3:::reports-a/q3.csv</code> &middot; aws:PrincipalOrgID = o-example &middot; aws:SecureTransport = true' : '(not built yet)') + '</div>';
      var deny = '<div class="' + (s.cur === 'deny' ? 'pop' : '') + '" style="margin:8px 0;padding:6px 10px;border-radius:8px;border:1px solid var(--line2);background:' + COL[s.deny] + ';font-size:.86rem"><b>1. Explicit Deny anywhere?</b> <span class="small">' + (s.deny === 'pass' ? 'none matches' : 'not checked yet') + '</span></div>';
      function col(title, sub, list, v){
        var vb = v ? '<div style="margin-top:6px;font-weight:600;color:' + (v === 'Allow' ? 'var(--ok)' : 'var(--bad)') + '">Evaluation: ' + v + '</div>' : '';
        return '<div style="flex:1;min-width:250px;border:2px solid #CD2264;border-radius:10px;padding:8px 10px"><div style="font-weight:700">' + title + '</div><div class="small" style="color:var(--muted)">' + sub + '</div>' +
          list.map(function(l){ return row(l, s, s.cur); }).join('') + vb + '</div>';
      }
      var fin = s.fin ? '<div class="' + (s.cur === 'fin' || s.fin === 'Deny' ? 'pop' : '') + '" style="margin-top:10px;text-align:center;padding:8px;border-radius:8px;color:#fff;font-weight:700;background:' + (s.fin === 'Allow' ? '#7AA116' : '#DD344C') + '">Final decision: ' + s.fin.toUpperCase() + '</div>' : '';
      el.innerHTML = ctx + deny + '<div style="display:flex;gap:12px;flex-wrap:wrap">' +
        col('Account B (trusted)', 'owns the principal', B, s.vB) +
        col('Account A (trusting)', 'owns the bucket', A, s.vA) + '</div>' + fin +
        '<div class="legend"><span><i style="background:var(--tint-g)"></i>allows</span><span><i style="background:var(--tint-r)"></i>no Allow (implicit deny)</span><span><i style="background:var(--soft2)"></i>not present</span></div>';
    }
  });
})();

/* ---------- d1s07: policy evaluation lab (toggles) ---------- */
(function(){
  var el = document.getElementById('a-d1s07-lab');
  if (!el) return;
  var S = {cross:false, deny:false, rcp:true, scp:true, rbp:false, name:'role', id:true, pbOn:false, pbOk:true, spOn:false, spOk:true};
  function decide(){
    var t = [];
    if (S.deny){ t.push(['1. Explicit Deny', 'fail', 'A Deny statement matches: nothing else is read.']); return {v:'Deny', t:t, why:'Explicit deny in an applicable policy.'}; }
    t.push(['1. Explicit Deny', 'pass', 'No Deny matches.']);
    if (!S.rcp){ t.push(['2. RCPs (resource\'s account)', 'fail', 'No RCP Allow for this action.']); return {v:'Deny', t:t, why:'Implicit deny: RCPs of the resource account do not allow it.'}; }
    t.push(['2. RCPs (resource\'s account)', 'pass', 'Allowed.']);
    if (!S.scp){ t.push(['3. SCPs (principal\'s account)', 'fail', 'No SCP Allow at some level of the OU path.']); return {v:'Deny', t:t, why:'Implicit deny: SCPs of the principal account do not allow it.'}; }
    t.push(['3. SCPs (principal\'s account)', 'pass', 'Allowed.']);
    function tail(needId){
      if (needId){
        if (!S.id){ t.push(['5. Identity-based policy', 'fail', 'No Allow.']); return {v:'Deny', t:t, why:'Implicit deny: the identity policy does not allow it' + (S.cross ? ', and cross-account it must.' : ' and no resource policy decides.')}; }
        t.push(['5. Identity-based policy', 'pass', 'Allows.']);
      } else {
        t.push(['5. Identity-based policy', 'na', 'Not needed: the resource policy named the role ARN.']);
      }
      if (S.pbOn && !S.pbOk){ t.push(['6. Permissions boundary', 'fail', 'Attached and does not allow.']); return {v:'Deny', t:t, why:'Implicit deny: the permissions boundary caps it.'}; }
      t.push(['6. Permissions boundary', S.pbOn ? 'pass' : 'na', S.pbOn ? 'Allows.' : 'None attached.']);
      if (S.spOn && !S.spOk){ t.push(['7. Session policy', 'fail', 'Passed and does not allow.']); return {v:'Deny', t:t, why:'Implicit deny: the session policy narrows it out.'}; }
      t.push(['7. Session policy', S.spOn ? 'pass' : 'na', S.spOn ? 'Allows.' : 'None passed.']);
      return {v:'Allow', t:t, why: S.cross ? 'Both accounts allow: the resource side (resource policy) and the principal side (identity policy, boundary, session policy).' : (needId ? 'The identity policy allows and no filter removes it.' : 'The resource policy named the role ARN; boundary and session policy (if any) also allow.')};
    }
    if (S.cross){
      if (!S.rbp){ t.push(['4. Resource-based policy (account A)', 'fail', 'Does not allow the other account\'s principal.']); return {v:'Deny', t:t, why:'Cross-account: the resource account never allowed it, so the identity policy alone is not enough.'}; }
      t.push(['4. Resource-based policy (account A)', 'pass', 'Allows the principal from account B.']);
      return tail(true);
    }
    if (S.rbp && S.name === 'session'){
      t.push(['4. Resource-based policy', 'pass', 'Names the role SESSION ARN: grants directly to the session.']);
      t.push(['5-7. Identity, boundary, session policy', 'na', 'An implicit deny in these does not matter for a grant made to the session.']);
      return {v:'Allow', t:t, why:'Same account, resource policy names the session: implicit denies in identity policy, boundary and session policy do not limit it (an explicit Deny still would).'};
    }
    if (S.rbp){ t.push(['4. Resource-based policy', 'pass', 'Names the ROLE ARN: still limited by boundary and session policy.']); return tail(false); }
    t.push(['4. Resource-based policy', 'na', 'No Allow here; continue.']);
    return tail(true);
  }
  function cb(k, label){ return '<label style="display:block;margin:3px 0"><input type="checkbox" data-k="' + k + '"' + (S[k] ? ' checked' : '') + '> ' + label + '</label>'; }
  function draw(){
    var r = decide();
    var COL = {pass:'var(--tint-g)', fail:'var(--tint-r)', na:'var(--soft2)'};
    var trace = r.t.map(function(x){ return '<div style="background:' + COL[x[1]] + ';border:1px solid var(--line2);border-radius:7px;padding:5px 8px;margin:4px 0;font-size:.85rem"><b>' + esc(x[0]) + '</b> <span class="small">' + esc(x[2]) + '</span></div>'; }).join('');
    var ctl = '<div style="display:flex;gap:18px;flex-wrap:wrap;font-size:.86rem">' +
      '<div style="min-width:230px"><b>Where are they?</b>' +
        '<label style="display:block;margin:3px 0"><input type="radio" name="d107sc" data-sc="0"' + (!S.cross ? ' checked' : '') + '> Role and bucket in the same account</label>' +
        '<label style="display:block;margin:3px 0"><input type="radio" name="d107sc" data-sc="1"' + (S.cross ? ' checked' : '') + '> Role in account B, bucket in account A</label>' +
        '<b style="display:block;margin-top:8px">Bucket policy</b>' + cb('rbp', 'allows s3:GetObject for this principal') +
        (!S.cross ? '<label style="display:block;margin:3px 0 3px 22px">names <select data-k="name"><option value="role"' + (S.name === 'role' ? ' selected' : '') + '>the role ARN</option><option value="session"' + (S.name === 'session' ? ' selected' : '') + '>the role session ARN</option></select></label>' : '') +
      '</div><div style="min-width:230px"><b>Other policies</b>' + cb('deny', 'an explicit Deny matches (any policy)') + cb('rcp', 'RCPs allow') + cb('scp', 'SCPs allow') + cb('id', 'identity policy allows') +
        cb('pbOn', 'permissions boundary attached') + (S.pbOn ? '<div style="margin-left:22px">' + cb('pbOk', 'boundary allows s3:GetObject') + '</div>' : '') +
        cb('spOn', 'session policy passed') + (S.spOn ? '<div style="margin-left:22px">' + cb('spOk', 'session policy allows s3:GetObject') + '</div>' : '') +
      '</div></div>';
    var verdict = '<div class="pop" style="margin-top:8px;padding:8px;border-radius:8px;color:#fff;font-weight:700;text-align:center;background:' + (r.v === 'Allow' ? '#7AA116' : '#DD344C') + '">' + r.v.toUpperCase() + '</div><div class="small" style="margin-top:4px">' + esc(r.why) + '</div>';
    el.innerHTML = '<div class="anim-h"><b>&#9654; Policy evaluation lab: flip a policy, predict, then look</b></div><div class="stage">' +
      '<p class="small" style="margin-top:0">A role calls s3:GetObject on a bucket. Change one setting at a time and predict the result before reading the verdict.</p>' + ctl +
      '<div style="margin-top:10px">' + trace + '</div>' + verdict + '</div>';
    $$('input[data-k]', el).forEach(function(i){ i.addEventListener('change', function(){ S[i.getAttribute('data-k')] = i.checked; draw(); }); });
    $$('select[data-k]', el).forEach(function(i){ i.addEventListener('change', function(){ S.name = i.value; draw(); }); });
    $$('input[data-sc]', el).forEach(function(i){ i.addEventListener('change', function(){ S.cross = i.getAttribute('data-sc') === '1'; draw(); }); });
  }
  draw();
})();
