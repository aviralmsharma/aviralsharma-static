/* ---------- d1s06: design-the-org chooser ---------- */
(function(){
  var el = document.getElementById('a-d1s06-chooser'); if (!el) return;
  /* OU tree: id, label, depth, colour */
  var TREE = [
    {id:'root', t:'Root (management account)', d:0, c:'#E7157B'},
    {id:'sec', t:'Security', d:1, c:'#DD344C'},
    {id:'sec-log', t:'Log Archive account', d:2, c:'#DD344C', acct:1},
    {id:'sec-tool', t:'Security Tooling (Audit) account', d:2, c:'#DD344C', acct:1},
    {id:'inf', t:'Infrastructure', d:1, c:'#8C4FFF'},
    {id:'inf-net', t:'Network account', d:2, c:'#8C4FFF', acct:1},
    {id:'inf-bak', t:'Backup account', d:2, c:'#8C4FFF', acct:1},
    {id:'wl', t:'Workloads', d:1, c:'#ED7100'},
    {id:'wl-prod', t:'Prod', d:2, c:'#ED7100'},
    {id:'wl-pci', t:'PCI (child OU)', d:3, c:'#ED7100'},
    {id:'wl-test', t:'Test / NonProd', d:2, c:'#ED7100'},
    {id:'sbx', t:'Sandbox', d:1, c:'#01A88D'},
    {id:'dep', t:'Deployments', d:1, c:'#527FFF'},
    {id:'stg', t:'Policy Staging', d:1, c:'#5a6478'},
    {id:'trn', t:'Transitional', d:1, c:'#5a6478'},
    {id:'trn-acq', t:'acquired-co (child OU)', d:2, c:'#5a6478'},
    {id:'exc', t:'Exceptions', d:1, c:'#5a6478'},
    {id:'sus', t:'Suspended', d:1, c:'#5a6478'}
  ];
  var REQ = [
    {k:'sbx', b:'Sandbox for experiments', hl:['sbx'],
     where:'Sandbox OU, one account per builder or small team (some builders get two for cross-account tests).',
     ctl:['Preventive: SCPs that deny VPN, peering and transit gateway attachments, so there is no path to the corporate network','Preventive: Region deny inherited from the root','Budgets per account; scheduled clean-up of resources','Usage rule: no non-public data or proprietary code'],
     why:'Builders get wide access inside the account. The OU exists because its control set is different: disconnected from internal networks and data.'},
    {k:'pci', b:'PCI cardholder workload', hl:['wl','wl-prod','wl-pci'],
     where:'A dedicated account per PCI workload in a PCI child OU under Workloads/Prod (plus a matching test account under Test).',
     ctl:['Inherits all prod controls from Workloads/Prod and the root','Preventive: an allowed-services SCP for the PCI OU only','Detective: Config rules for encryption, logging and network exposure','Data residency controls if the scope requires it'],
     why:'The whitepaper\'s extended structure: when a group of workloads needs a distinct control set, give it a child OU so controls attach once, not per account.'},
    {k:'acq', b:'Acquired company (40 accounts, own org)', hl:['trn','trn-acq'],
     where:'Transitional OU, in a child OU for this acquisition, then each account to its long-term OU.',
     ctl:['Direct account transfer: invite from our management account, accept in the account','Before: lift their SCP that denies LeaveOrganization; deregister delegated admins; fix aws:PrincipalOrgID policies','Review our root SCPs; test new ones in Policy Staging','Enroll in Control Tower (AWSControlTowerExecution role, no existing Config recorder)'],
     why:'A holding area lets you apply the root guardrails at once while you learn the workloads, without breaking them with full prod controls on day one.'},
    {k:'net', b:'Central networking (TGW, IPAM, DNS)', hl:['inf','inf-net'],
     where:'Network account in the Infrastructure OU.',
     ctl:['Shares transit gateway, subnets, IPAM pools and Resolver rules through AWS RAM to OUs','Delegated administrator for IPAM','Preventive: SCPs elsewhere stop workload accounts from creating their own internet gateways or peering, if the design is centralized'],
     why:'Network resources serve the whole organization, so they live with the infrastructure team and are shared out instead of copied.'},
    {k:'log', b:'Central, tamper-proof logs', hl:['sec','sec-log'],
     where:'Log Archive account in the Security OU.',
     ctl:['Receives the organization trail and Config history','Preventive: only the platform pipeline role may change the log buckets','Consumers use read-only roles; SIEMs ingest from here'],
     why:'Logs are evidence. Keeping them in an account nobody works in, under SCPs, means a compromised workload admin cannot erase them.'},
    {k:'tool', b:'Security services administration', hl:['sec','sec-tool'],
     where:'Security Tooling (Audit) account in the Security OU.',
     ctl:['Delegated administrator for GuardDuty, Security Hub, Access Analyzer and similar (Day 2)','View-only access into every account for investigation','Access limited to the security team'],
     why:'Delegated administration keeps daily security work out of the management account, which SCPs cannot protect.'},
    {k:'stg', b:'Test a new SCP safely', hl:['stg'],
     where:'Policy Staging OU (child OUs mirror the real structure, each with a test account).',
     ctl:['Attach the SCP to the matching test child OU first','Then to one account in the real target OU','Then to the target OU; remove the single-account attachment'],
     why:'A broad deny can break pipelines or AWS service workflows. Changes to the organization mechanics themselves (vending, delegated admin) belong in a separate test organization.'},
    {k:'cicd', b:'CI/CD pipelines for all workloads', hl:['dep'],
     where:'Production deployment accounts in the Deployments OU.',
     ctl:['Pipelines may write and promote artifacts; workload accounts get read-only artifact access','Cross-account deployment roles into Test and Prod (Day 5)'],
     why:'Pipelines reach both non-production and production. Keeping them in their own accounts avoids giving production accounts access to non-production ones.'},
    {k:'sus', b:'Account of a departed employee', hl:['sus'],
     where:'Suspended OU, tagged with the reason and the OU it came from.',
     ctl:['Preventive: SCP that denies all actions except security and platform roles','Stop running resources; do not delete unless the account will be closed','Automated closure after a set number of days'],
     why:'Moving to Suspended does not close the account. It freezes it under a deny-all control while you decide.'},
    {k:'exc', b:'One account needs a one-off exception', hl:['exc'],
     where:'Exceptions OU, with SCPs attached to that account.',
     ctl:['Account-level SCPs for the exception','More scrutiny from security monitoring','If several accounts need the same exception, create a Workloads child OU instead'],
     why:'Exceptions stay visible and few. Weakening a shared OU\'s control for one account would weaken it for all.'}
  ];
  var cur = 0;
  function tree(hl){
    return TREE.map(function(n){
      var on = hl.indexOf(n.id) >= 0;
      var st = on ? 'background:' + n.c + ';color:#fff;border:1px solid ' + n.c + ';font-weight:600' : 'background:var(--card);color:var(--ink);border:1px solid var(--line2)';
      return '<div class="' + (on ? 'pop' : '') + '" style="margin:2px 0 2px ' + (n.d * 18) + 'px;padding:2px 8px;border-radius:6px;font-size:.8rem;' + st + (n.acct ? ';border-style:dashed' : '') + '">' + (n.acct ? '&#9633; ' : '&#9656; ') + esc(n.t) + '</div>';
    }).join('');
  }
  function draw(){
    var r = REQ[cur];
    var btns = REQ.map(function(x, i){ return '<button class="btn sm' + (i === cur ? ' pri' : '') + '" data-i="' + i + '" style="margin:2px">' + esc(x.b) + '</button>'; }).join('');
    var ctl = '<ul style="margin:4px 0 0;padding-left:1.1em;font-size:.88rem">' + r.ctl.map(function(c){ return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>';
    el.querySelector('.stage').innerHTML =
      '<div style="margin-bottom:10px"><div class="small" style="color:var(--muted);margin-bottom:4px">Pick a requirement:</div>' + btns + '</div>' +
      '<div class="two"><div style="background:var(--soft);border:1px solid var(--line2);border-radius:10px;padding:8px">' + tree(r.hl) + '<div class="small" style="color:var(--muted);margin-top:6px">&#9656; OU &nbsp; &#9633; account</div></div>' +
      '<div class="pop" style="background:var(--card);border:1px solid var(--line2);border-radius:10px;padding:10px 12px">' +
        '<div><b>Where it goes</b><div style="font-size:.9rem">' + esc(r.where) + '</div></div>' +
        '<div style="margin-top:8px"><b>Controls that apply</b>' + ctl + '</div>' +
        '<div style="margin-top:8px;padding:6px 8px;border-radius:6px;background:var(--tint-p);font-size:.88rem"><b>Why:</b> ' + esc(r.why) + '</div></div></div>';
  }
  el.innerHTML = '<div class="anim-h"><b>&#9654; Design the org: where does it go, and which controls apply?</b></div><div class="stage"></div>';
  el.addEventListener('click', function(e){
    var b = e.target.closest('[data-i]'); if (!b) return;
    cur = +b.getAttribute('data-i'); draw();
  });
  draw();
})();
