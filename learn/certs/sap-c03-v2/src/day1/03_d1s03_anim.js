/* ---------- d1s03: who gets blocked, SCP vs RCP ---------- */
(function(){
  var el = document.getElementById('a-d1s03-who'); if (!el) return;
  var CALLERS = [
    {id:'in',  t:'Your role in a member account'},
    {id:'ext', t:'Role in a partner account (outside the org)'},
    {id:'svc', t:'AWS service (CloudTrail) acting for your org'},
    {id:'dep', t:'AWS service acting for another org'}
  ];
  var RES = [
    {id:'s3',     t:'S3 bucket in a member account'},
    {id:'lambda', t:'Lambda function in a member account'},
    {id:'mgmt',   t:'S3 bucket in the management account'},
    {id:'extb',   t:'S3 bucket in the partner account'}
  ];
  var st = {c:'ext', r:'s3', scp:false, rcp:false};
  function decide(){
    var lines = [], deny = false, mine = st.r !== 'extb';
    // SCP: resource perimeter on your identities
    if (!st.scp) lines.push(['muted', 'SCP (deny when aws:ResourceOrgID is not yours): off.']);
    else if (st.c !== 'in') lines.push(['muted', 'SCP: not evaluated. The caller is not an IAM principal of your member accounts.']);
    else if (st.r === 'extb') { deny = true; lines.push(['bad', 'SCP: DENY. Your role is reaching a resource outside your organization.']); }
    else lines.push(['ok', 'SCP: passes. The resource belongs to your organization.']);
    // RCP: identity perimeter plus confused deputy on your resources
    if (!st.rcp) lines.push(['muted', 'RCP (deny outsiders, and services acting for other orgs): off.']);
    else if (!mine) lines.push(['muted', 'RCP: not evaluated. Your RCPs guard only resources in your member accounts; this bucket belongs to the partner.']);
    else if (st.r === 'mgmt') lines.push(['muted', 'RCP: not evaluated. RCPs never apply to resources in the management account.']);
    else if (st.r === 'lambda') lines.push(['muted', 'RCP: not evaluated. Lambda is not on the list of services that support RCPs; use the function\'s resource-based policy.']);
    else if (st.c === 'ext') { deny = true; lines.push(['bad', 'RCP: DENY. aws:PrincipalOrgID is not yours and the caller is not an AWS service.']); }
    else if (st.c === 'dep') { deny = true; lines.push(['bad', 'RCP: DENY. The service sends aws:SourceOrgID of another organization (confused deputy).']); }
    else if (st.c === 'svc') lines.push(['ok', 'RCP: passes. AWS service acting with aws:SourceOrgID of your organization.']);
    else lines.push(['ok', 'RCP: passes. aws:PrincipalOrgID matches your organization.']);
    var why = deny ? 'An explicit Deny in an organization policy wins over the resource policy that granted access.' :
      (!mine ? 'The partner owns this bucket, so the partner\'s own policies decide. Only your SCP can stop your roles from using it.' : 'No organization policy denies it, so the resource policy grant stands.');
    return {deny:deny, lines:lines, why:why};
  }
  function group(name, list, cur){
    return '<div style="margin:4px 0 10px"><div class="small" style="color:var(--muted);font-weight:600;margin-bottom:4px">' + name + '</div>' + list.map(function(x){
      return '<button class="btn sm' + (x.id === cur ? ' pri' : '') + '" data-g="' + name + '" data-v="' + x.id + '" style="margin:2px 4px 2px 0">' + esc(x.t) + '</button>';
    }).join('') + '</div>';
  }
  function toggle(key, label){
    var on = st[key];
    return '<button class="btn sm' + (on ? ' pri' : '') + '" data-t="' + key + '" style="margin:2px 6px 2px 0">' + (on ? '&#10003; ' : '') + label + (on ? ' ON' : ' OFF') + '</button>';
  }
  function draw(){
    var d = decide();
    var lines = d.lines.map(function(l){
      var c = l[0] === 'bad' ? 'var(--bad)' : l[0] === 'ok' ? 'var(--ok)' : 'var(--muted)';
      return '<li style="color:' + c + '">' + esc(l[1]) + '</li>';
    }).join('');
    var ok = !d.deny;
    $('.stage', el).innerHTML =
      '<p class="small" style="margin:0 0 8px">Assume the resource policy on each resource <b>grants</b> the caller access. Pick a caller and a resource, then switch the guardrails on and off.</p>' +
      group('Caller', CALLERS, st.c) + group('Resource', RES, st.r) +
      '<div style="margin:4px 0 10px"><div class="small" style="color:var(--muted);font-weight:600;margin-bottom:4px">Guardrails attached at the root</div>' + toggle('scp', 'SCP data perimeter') + toggle('rcp', 'RCP data perimeter') + '</div>' +
      '<div class="pop" style="border-radius:8px;padding:8px 12px;border:2px solid ' + (ok ? 'var(--ok)' : 'var(--bad)') + ';background:' + (ok ? 'var(--okbg)' : 'var(--badbg)') + '"><b style="color:' + (ok ? 'var(--ok)' : 'var(--bad)') + '">' + (ok ? '&#10003; ALLOWED' : '&#10007; DENIED') + '</b> ' + esc(d.why) +
      '<ul style="margin:6px 0 0 18px;padding:0">' + lines + '</ul></div>';
  }
  el.innerHTML = '<div class="anim-h"><b>&#9654; Who gets blocked: SCP or RCP?</b></div><div class="stage"></div>';
  el.addEventListener('click', function(e){
    var b = e.target.closest('button'); if (!b) return;
    if (b.getAttribute('data-g') === 'Caller') st.c = b.getAttribute('data-v');
    else if (b.getAttribute('data-g') === 'Resource') st.r = b.getAttribute('data-v');
    else if (b.getAttribute('data-t')) { var k = b.getAttribute('data-t'); st[k] = !st[k]; }
    else return;
    draw();
  });
  draw();
})();
