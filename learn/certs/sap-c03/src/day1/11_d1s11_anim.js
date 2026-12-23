/* ---------- d1s11: perimeter builder - pick an access path, see which control decides ---------- */
(function(){
  var el = document.getElementById('a-d1s11-perimeter');
  if (!el) return;
  // r: 'na' = control not in the path, 'pass' = in path and does not deny, 'deny' = denies
  var P = [
    {id:'laptop', t:'Employee laptop to S3 over the internet',
     d:'An employee at home uses valid credentials of her Identity Center role to download a file from a company bucket. No VPN, so no VPC endpoint.',
     id3:[1,1,0],
     scp:{r:'pass', w:'The principal is yours, so the SCP is evaluated. The bucket is in your org, so aws:ResourceOrgID matches and the resource statement does not deny.'},
     vpce:{r:'na', w:'The request goes over the internet, so it never passes through a VPC endpoint.'},
     rcp:{r:'deny', w:'The identity statement passes (aws:PrincipalOrgID matches). The network statement denies: aws:VpceOrgID is absent, the caller is not an AWS service and the call is not via an AWS service.'},
     v:'deny', by:'RCP network statement',
     fix:'To allow office access, add the corporate egress range as another condition (NotIpAddressIfExists on aws:SourceIp). Home users can come in through a VPN to a VPC with endpoints, or use an internal app behind Verified Access.'},
    {id:'partner', t:'Partner account role reads your bucket',
     d:'A developer added a bucket policy that grants a role in a partner account (outside your org) s3:GetObject. The partner calls from its own AWS account.',
     id3:[0,1,0],
     scp:{r:'na', w:'SCPs apply only to principals in your member accounts. The partner role is outside your org, so your SCPs are never evaluated.'},
     vpce:{r:'na', w:'The partner calls from its own network; your endpoints are not on the path.'},
     rcp:{r:'deny', w:'The RCP is evaluated because the resource is yours. aws:PrincipalOrgID is the partner org (or absent), and the caller is not an AWS service, so the identity statement denies. The permissive bucket policy does not matter: an explicit deny wins.'},
     v:'deny', by:'RCP identity statement',
     fix:'If the partner is approved, add aws:PrincipalAccount with the partner account ID to the identity statement condition (and allow their network in the network statement).'},
    {id:'exfil', t:'Your role copies data to an attacker bucket',
     d:'An insider on an EC2 instance in your VPC uses the instance role to PutObject into a bucket in another organization, through your S3 gateway endpoint.',
     id3:[1,0,1],
     scp:{r:'deny', w:'The principal is yours. The target bucket belongs to another org, so aws:ResourceOrgID does not match and the SCP resource statement denies.'},
     vpce:{r:'deny', w:'The endpoint policy allows only when both aws:PrincipalOrgID and aws:ResourceOrgID are your org. The resource check fails, so the endpoint gives no allow and the request is denied.'},
     rcp:{r:'na', w:'Your RCPs protect resources in your org. The attacker bucket is not yours, so your RCPs are never evaluated (the attacker\'s own policies allow the write).'},
     v:'deny', by:'SCP resource statement and the endpoint policy (two layers)',
     fix:'Nothing to fix. Note that the SCP alone also stops the same copy made from a laptop, where no endpoint is on the path.'},
    {id:'stolen', t:'Stolen credentials used from an attacker laptop',
     d:'An attacker copies temporary credentials of one of your roles from a log file and calls s3:GetObject on your bucket from their own laptop.',
     id3:[1,1,0],
     scp:{r:'pass', w:'The principal is yours and the bucket is yours, so the resource statement does not deny. An SCP network statement (if you have one) would also deny here.'},
     vpce:{r:'na', w:'The attacker is outside your VPCs, so no endpoint policy is on the path.'},
     rcp:{r:'deny', w:'Identity passes: the credentials really belong to your org. The network statement denies because the request did not arrive through an endpoint owned by your org.'},
     v:'deny', by:'RCP network statement',
     fix:'This is why the identity perimeter alone is not enough: stolen credentials are "trusted identities". Only a network control stops them.'},
    {id:'lambda', t:'Lambda in your VPC reads your bucket via an endpoint',
     d:'A Lambda function attached to your VPC reads objects from a bucket in another account of your org, through an S3 gateway endpoint in its VPC.',
     id3:[1,1,1],
     scp:{r:'pass', w:'Your principal, your org\'s bucket: aws:ResourceOrgID matches.'},
     vpce:{r:'pass', w:'Principal and resource are both in your org, so the endpoint policy allows the request.'},
     rcp:{r:'pass', w:'aws:PrincipalOrgID matches and aws:VpceOrgID is your org, so neither RCP statement denies.'},
     v:'allow', by:'no guardrail denies',
     fix:'The perimeter only stops denying. The function role\'s identity policy and the bucket policy must still allow s3:GetObject across accounts.'},
    {id:'trail', t:'CloudTrail delivers logs to your bucket',
     d:'The organization trail writes log files to the central log bucket. CloudTrail uses its own service principal, cloudtrail.amazonaws.com.',
     id3:[1,1,1],
     scp:{r:'na', w:'The caller is an AWS service principal, not an IAM principal in a member account, so SCPs do not apply.'},
     vpce:{r:'na', w:'CloudTrail writes from the AWS network, not through your endpoints.'},
     rcp:{r:'pass', w:'aws:PrincipalIsAWSService is true, so the BoolIfExists false condition fails in both statements and neither denies. Without that exception, the RCP would break log delivery.'},
     v:'allow', by:'the aws:PrincipalIsAWSService exception',
     fix:'In the bucket policy, also require aws:SourceOrgID (or aws:SourceAccount / aws:SourceArn) so CloudTrail writes only on behalf of your org (confused deputy protection).'},
    {id:'athena', t:'Athena query reads your S3 data',
     d:'An analyst runs an Athena query. Athena reads the S3 objects with the analyst\'s own credentials (a forward access session) from the AWS network.',
     id3:[1,1,1],
     scp:{r:'pass', w:'The analyst is your principal and the bucket is yours, so the resource statement does not deny.'},
     vpce:{r:'na', w:'Athena calls S3 from AWS networks; your endpoint is not on that hop.'},
     rcp:{r:'pass', w:'Identity passes. In the network statement aws:ViaAWSService is true, so the condition fails and nothing denies. Without the aws:ViaAWSService exception, every Athena query (and SSE-KMS calls from S3 to KMS) would be denied.'},
     v:'allow', by:'the aws:ViaAWSService exception',
     fix:'Keep both exceptions in every network statement. They are the most common cause of broken workloads after a perimeter rollout.'}
  ];
  var CTL = [{k:'scp', n:'SCP', s:'on your identities'}, {k:'vpce', n:'VPC endpoint policy', s:'on your network path'}, {k:'rcp', n:'RCP', s:'on your resources'}];
  var Q = ['Trusted identity?', 'Trusted resource?', 'Expected network?'];
  var cur = 0;
  function chip(r){
    if (r === 'deny') return '<span style="background:var(--tint-r);color:var(--bad);font-weight:700;border-radius:6px;padding:1px 8px">DENY</span>';
    if (r === 'pass') return '<span style="background:var(--tint-g);color:var(--ok);font-weight:700;border-radius:6px;padding:1px 8px">no deny</span>';
    return '<span style="background:var(--chipbg);color:var(--muted);border-radius:6px;padding:1px 8px">not on path</span>';
  }
  function draw(){
    var p = P[cur];
    var btns = P.map(function(x, i){
      return '<button class="btn sm' + (i === cur ? ' pri' : '') + '" data-i="' + i + '" style="margin:3px">' + esc(x.t) + '</button>';
    }).join('');
    var q = Q.map(function(t, i){
      var ok = p.id3[i];
      return '<span style="display:inline-block;margin:3px 10px 3px 0;padding:2px 9px;border-radius:6px;background:' + (ok ? 'var(--tint-g)' : 'var(--tint-r)') + '">' + t + ' <b>' + (ok ? 'yes' : 'no') + '</b></span>';
    }).join('');
    var rows = CTL.map(function(c){
      var x = p[c.k];
      var bg = x.r === 'deny' ? 'var(--tint-r)' : 'var(--card)';
      return '<div class="pop" style="display:grid;grid-template-columns:190px 110px 1fr;gap:10px;align-items:start;border:1px solid var(--line2);border-radius:8px;padding:8px 10px;margin:6px 0;background:' + bg + '">' +
        '<div><b>' + c.n + '</b><div class="small" style="color:var(--muted)">' + c.s + '</div></div><div>' + chip(x.r) + '</div><div style="font-size:.9rem">' + esc(x.w) + '</div></div>';
    }).join('');
    var allow = p.v === 'allow';
    var verdict = '<div class="flash" style="margin-top:10px;padding:10px 12px;border-radius:10px;border:2px solid ' + (allow ? 'var(--ok)' : 'var(--bad)') + ';background:' + (allow ? 'var(--tint-g)' : 'var(--tint-r)') + '">' +
      '<b style="color:' + (allow ? 'var(--ok)' : 'var(--bad)') + '">' + (allow ? 'ALLOWED' : 'DENIED') + '</b> - decided by ' + esc(p.by) + '.<div style="margin-top:4px;font-size:.9rem"><b>Takeaway:</b> ' + esc(p.fix) + '</div></div>';
    el.innerHTML = '<div class="anim-h"><b>&#9654; Perimeter builder: which control decides?</b><span class="ctr">' + (cur + 1) + ' / ' + P.length + '</span></div>' +
      '<div class="stage"><div style="margin-bottom:8px">' + btns + '</div>' +
      '<div style="background:var(--soft);border:1px solid var(--line2);border-radius:8px;padding:8px 12px;margin-bottom:8px">' + esc(p.d) + '</div>' +
      '<div style="margin-bottom:6px">' + q + '</div>' + rows + verdict + '</div>' +
      '<div class="cap">The org has three guardrails: the identity and network <b>RCP</b> statements, the resource <b>SCP</b> statement and an endpoint policy that allows only org principals to org resources (all shown above the widget). Pick a path and predict the verdict before you read it.</div>';
  }
  el.addEventListener('click', function(e){
    var b = e.target.closest('[data-i]'); if (!b) return;
    cur = +b.getAttribute('data-i'); draw();
  });
  draw();
})();
