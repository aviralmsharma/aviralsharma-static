/* ---------- d2s12: residency chooser - pick requirements, see the stack of controls ---------- */
(function(){
  var el = document.getElementById('a-d2s12-residency');
  if (!el) return;
  // ty: pre = preventive, det = detective, arch = architecture or placement choice
  var TY = {pre:{n:'Preventive', bg:'var(--tint-r)'}, det:{n:'Detective', bg:'var(--tint-p)'}, arch:{n:'Placement', bg:'var(--tint-g)'}};
  var C = {
    rdeny:{ty:'pre', t:'Region deny for the regulated OUs', d:'Control Tower CT.MULTISERVICE.PV.1 (or a Region-deny SCP) with only the approved Regions; global services stay exempt.'},
    xreg:{ty:'pre', t:'Disallow cross-Region networking', d:'Control Tower data residency control: no VPC peering, transit gateway peering, new CloudFront distributions or Global Accelerator.'},
    s3loc:{ty:'pre', t:'Control S3 cross-Region effects', d:'SCP on s3:LocationConstraint for bucket creation; s3:PutReplicationConfiguration only for a platform role.'},
    cache:{ty:'arch', t:'Do not cache regulated responses at the edge', d:'Cache policy with caching disabled on paths that return personal data.'},
    meta:{ty:'arch', t:'No personal data in global-service metadata', d:'Role names, tags, DNS records and descriptions live in control planes in us-east-1.'},
    detres:{ty:'det', t:'Detect leftovers and drift', d:'Config aggregator query for resources in other Regions; detective data residency controls.'},
    inreg:{ty:'arch', t:'Pick a Region in that country', d:'If one exists, allow only that Region. The home Region must be one of the allowed Regions.'},
    dlz:{ty:'arch', t:'Dedicated Local Zone or Outposts', d:'No Region in the country: Dedicated Local Zone at a location you specify, or Outposts in your own data center.'},
    noprof:{ty:'pre', t:'No multi-country inference profiles', d:'An eu. profile spans several EU Regions in different countries; use the model in-Region only.'},
    esc:{ty:'arch', t:'AWS European Sovereign Cloud', d:'Separate partition run by EU legal entities and EU-resident staff; new accounts, identities and endpoints.'},
    dlzstaff:{ty:'arch', t:'Dedicated Local Zone with staff criteria', d:'Option to enforce security clearance or other criteria on local AWS operating personnel.'},
    xks:{ty:'pre', t:'KMS external key store', d:'Key material stays in your key manager outside AWS; you can stop all decryption.'},
    perim:{ty:'pre', t:'Identity perimeter RCP', d:'Deny principals outside the org on S3, KMS and other resources (Day 1, data perimeters).'},
    orgbpa:{ty:'pre', t:'Organization-level S3 Block Public Access', d:'Organizations S3 policy at the root: all four settings, inherited by new accounts.'},
    own:{ty:'pre', t:'Object Ownership: Bucket owner enforced', d:'ACLs disabled; only policies grant access. Default for new buckets.'},
    bpadet:{ty:'det', t:'Detect account-level Block Public Access off', d:'Control Tower detective control (Config rule s3-account-level-public-access-blocks-periodic).'},
    geo:{ty:'pre', t:'Geographic inference profile only', d:'Use eu. profiles; SCP denies aws:RequestedRegion "unspecified" for global.* profile ARNs.'},
    scpprof:{ty:'pre', t:'Let Region deny allow the profile', d:'Allow every destination Region of the eu. profile, or exempt calls with bedrock:InferenceProfileArn.'}
  };
  var R = [
    {id:'eu', t:'Store and process only in EU Regions', c:['rdeny','xreg','s3loc','cache','meta','detres'],
     gap:'Region deny controls the endpoint, not the effect: replication rules, caches and global services still need the extra items.'},
    {id:'country', t:'Data must stay in one country', c:['inreg','dlz','rdeny','s3loc','noprof'],
     gap:'A multi-Region geography (eu.) is too wide for a single country.'},
    {id:'staff', t:'Operated only by EU residents, under EU law', c:['esc','dlzstaff'],
     gap:'No Region deny, SCP or encryption setting changes who operates the cloud. This is a sovereignty requirement.'},
    {id:'keys', t:'We must be able to cut off AWS from our keys', c:['xks'],
     gap:'A CloudHSM custom key store keeps keys in single-tenant HSMs you control, but they are still inside AWS.'},
    {id:'public', t:'No bucket may ever be public, in any account', c:['orgbpa','own','perim','bpadet'],
     gap:'Block Public Access stops public access only; sharing with one named external account needs the identity perimeter RCP.'},
    {id:'ai', t:'GenAI prompts never processed outside the EU', c:['geo','scpprof','rdeny'],
     gap:'Logs stay in the source Region even when processing moves, so logs alone do not prove residency.'}
  ];
  var on = {eu:true};
  function draw(){
    var btns = R.map(function(r){
      var sel = !!on[r.id];
      return '<button class="btn sm' + (sel ? ' pri' : '') + '" data-r="' + r.id + '" style="margin:3px">' + (sel ? '&#10003; ' : '') + esc(r.t) + '</button>';
    }).join('');
    var used = {}, order = [], gaps = [];
    R.forEach(function(r){
      if (!on[r.id]) return;
      gaps.push('<li><b>' + esc(r.t) + ':</b> ' + esc(r.gap) + '</li>');
      r.c.forEach(function(k){ if (!used[k]) { used[k] = []; order.push(k); } used[k].push(r.t); });
    });
    var groups = ['pre', 'det', 'arch'].map(function(ty){
      var items = order.filter(function(k){ return C[k].ty === ty; });
      if (!items.length) return '';
      return '<div style="margin:8px 0"><div style="font-weight:700;margin-bottom:4px">' + TY[ty].n + ' (' + items.length + ')</div>' +
        items.map(function(k){
          var x = C[k];
          return '<div class="pop" style="border:1px solid var(--line2);border-radius:8px;padding:7px 10px;margin:5px 0;background:' + TY[ty].bg + '">' +
            '<b>' + esc(x.t) + '</b><div style="font-size:.88rem">' + esc(x.d) + '</div>' +
            '<div class="small" style="color:var(--muted);margin-top:2px">for: ' + esc(used[k].join('; ')) + '</div></div>';
        }).join('') + '</div>';
    }).join('');
    var n = order.length;
    var body = n ? groups + '<div style="margin-top:8px;padding:8px 12px;border-radius:10px;border:1px solid var(--warn);background:var(--tint-y)"><b>Not covered by the controls above</b><ul style="margin:4px 0 0 18px">' + gaps.join('') + '</ul></div>'
                 : '<div class="small" style="color:var(--muted);padding:10px">Pick one or more requirements.</div>';
    el.innerHTML = '<div class="anim-h"><b>&#9654; Residency chooser: from requirement to controls</b><span class="ctr">' + n + ' controls</span></div>' +
      '<div class="stage"><div style="margin-bottom:8px">' + btns + '</div>' + body + '</div>' +
      '<div class="cap">Select the sentences your regulator wrote. Controls shared by several requirements appear once, with the requirements they serve. Before you look, predict which requirement no Region setting can satisfy.</div>';
  }
  el.addEventListener('click', function(e){
    var b = e.target.closest('[data-r]'); if (!b) return;
    var id = b.getAttribute('data-r');
    if (on[id]) delete on[id]; else on[id] = true;
    draw();
  });
  draw();
})();
