/* ---------- d1s01: build an organization tree ---------- */
(function(){
  var W = 110, H = 36;
  function box(n, hl){
    var x = n.x - W / 2, y = n.y, out = '';
    var cls = hl ? ' class="pop"' : '';
    if (n.kind === 'root') {
      out += '<g' + cls + '><rect x="' + x + '" y="' + y + '" width="' + W + '" height="' + H + '" rx="6" style="fill:#E7157B"/>' +
        '<text x="' + n.x + '" y="' + (y + 22) + '" text-anchor="middle" style="fill:#fff;font-weight:600;font-size:12px">' + n.label + '</text></g>';
    } else if (n.kind === 'mgmt') {
      out += '<g' + cls + '><rect x="' + x + '" y="' + y + '" width="' + W + '" height="' + H + '" rx="6" style="fill:#CD2264"/>' +
        '<text x="' + n.x + '" y="' + (y + 15) + '" text-anchor="middle" style="fill:#fff;font-weight:600;font-size:11px">' + n.label + '</text>' +
        '<text x="' + n.x + '" y="' + (y + 29) + '" text-anchor="middle" style="fill:#fff;font-size:10px">' + n.sub + '</text></g>';
    } else if (n.kind === 'ou') {
      out += '<g' + cls + '><rect x="' + x + '" y="' + y + '" width="' + W + '" height="' + H + '" rx="6" style="fill:var(--soft);stroke:#CD2264;stroke-dasharray:5 3;stroke-width:1.5"/>' +
        '<text x="' + n.x + '" y="' + (y + 15) + '" text-anchor="middle" style="fill:var(--ink);font-weight:600;font-size:11px">' + n.label + '</text>' +
        '<text x="' + n.x + '" y="' + (y + 29) + '" text-anchor="middle" style="fill:var(--muted);font-size:10px">' + n.sub + '</text></g>';
    } else {
      var fill = n.scp ? 'var(--tint-y)' : 'var(--card)';
      out += '<g' + cls + '><rect x="' + x + '" y="' + y + '" width="' + W + '" height="' + H + '" rx="6" style="fill:' + fill + ';stroke:var(--line2);stroke-width:1.2"/>' +
        '<text x="' + n.x + '" y="' + (y + 15) + '" text-anchor="middle" style="fill:var(--ink);font-weight:600;font-size:11px">' + n.label + '</text>' +
        '<text x="' + n.x + '" y="' + (y + 29) + '" text-anchor="middle" style="fill:var(--muted);font-size:10px">' + n.sub + '</text></g>';
    }
    return out;
  }
  function nodes(s){
    var L = [];
    if (!s.org) {
      L.push({id:'mgmt', kind:'acct', label:'Account 1111', sub:'standalone', x:390, y:110});
      return L;
    }
    L.push({id:'root', kind:'root', label:'Root', x:390, y:14});
    L.push({id:'mgmt', kind:'mgmt', label:'Management acct', sub:'payer, no workloads', x:80, y:96, p:'root'});
    if (s.ous) {
      L.push({id:'sec', kind:'ou', label:'Security OU', sub:'OU', x:330, y:96, p:'root'});
      L.push({id:'wl', kind:'ou', label:'Workloads OU', sub:s.scp ? 'SCP attached' : 'OU', x:580, y:96, p:'root'});
    }
    if (s.nested) {
      L.push({id:'prod', kind:'ou', label:'Prod OU', sub:'level 2', x:510, y:186, p:'wl'});
      L.push({id:'test', kind:'ou', label:'Test OU', sub:'level 2', x:650, y:186, p:'wl'});
    }
    if (s.created) {
      L.push({id:'log', kind:'acct', label:'Log Archive', sub:'created', x:270, y:186, p:'sec'});
      L.push({id:'audit', kind:'acct', label:'Audit', sub:s.deleg ? 'delegated admin' : 'created', x:390, y:186, p:'sec'});
    }
    if (s.invited) {
      if (s.moved) L.push({id:'shop', kind:'acct', label:'shop-legacy', sub:'invited, moved', x:510, y:276, p:'prod', scp:s.scp});
      else L.push({id:'shop', kind:'acct', label:'shop-legacy', sub:'invited', x:200, y:96, p:'root'});
    }
    if (s.nested && s.scp) {
      L.push({id:'tacct', kind:'acct', label:'shop-test', sub:'created', x:650, y:276, p:'test', scp:true});
    }
    return L;
  }
  Anim('a-d1s01-tree', {
    title:'Build an organization step by step',
    intro:'A company has one standalone account (1111) and one older account it bought with a startup. Press <b>Step</b> to build a governed organization.',
    init:function(){ return {org:false, ous:false, nested:false, created:false, invited:false, moved:false, deleg:false, scp:false, hl:''}; },
    steps:[
      {c:'Account 1111 calls <b>CreateOrganization</b> with all features. It becomes the <b>management account</b> for good, and Organizations creates the single <b>root</b>.', f:function(s){ s.org = true; s.hl = 'root'; }},
      {c:'Create two OUs under the root: <b>Security</b> for shared security accounts and <b>Workloads</b> for applications. OUs group accounts that need the same controls.', f:function(s){ s.ous = true; s.hl = 'ou'; }},
      {c:'Nest <b>Prod</b> and <b>Test</b> under Workloads. Each level inherits from its parents; the tree can go five levels below the root.', f:function(s){ s.nested = true; s.hl = 'nested'; }},
      {c:'<b>Create</b> Log Archive and Audit inside the Security OU. Each new account gets <b>OrganizationAccountAccessRole</b>, an admin role that the management account can assume.', f:function(s){ s.created = true; s.hl = 'created'; }},
      {c:'<b>Invite</b> the startup account. It accepts the handshake and joins directly under the root. It has no OrganizationAccountAccessRole unless someone creates one.', f:function(s){ s.invited = true; s.hl = 'shop'; }},
      {p:'shop-legacy runs production. Where should it go, and which policies apply after the move?', c:'<b>Move</b> it to Prod. It now inherits whatever is attached to the root, Workloads and Prod, and nothing from its old position.', f:function(s){ s.moved = true; s.hl = 'shop'; }},
      {p:'The security team wants to run GuardDuty and Security Hub for every account. Which account should run them?', c:'Not the management account. Enable trusted access from each service, then register <b>Audit</b> as <b>delegated administrator</b>. It manages the services for all accounts while staying bound by SCPs.', f:function(s){ s.deleg = true; s.hl = 'audit'; }},
      {c:'Attach an SCP to <b>Workloads</b>: every account below it (shaded) is limited, including accounts created later. The <b>management account</b> is never limited by SCPs, which is one more reason to keep it empty.', f:function(s){ s.scp = true; s.hl = 'scp'; }}
    ],
    render:function(s, el){
      var L = nodes(s), byId = {};
      L.forEach(function(n){ byId[n.id] = n; });
      var lines = L.filter(function(n){ return n.p && byId[n.p]; }).map(function(n){
        var p = byId[n.p];
        return '<path d="M' + p.x + ',' + (p.y + H) + ' V' + (p.y + H + 14) + ' H' + n.x + ' V' + n.y + '" fill="none" style="stroke:var(--muted);stroke-width:1.3"/>';
      }).join('');
      var hlIds = {root:['root','mgmt'], ou:['sec','wl'], nested:['prod','test'], created:['log','audit'], shop:['shop'], audit:['audit'], scp:['wl','shop','tacct']}[s.hl] || [];
      var boxes = L.map(function(n){ return box(n, hlIds.indexOf(n.id) >= 0); }).join('');
      var org = s.org ? '<rect x="8" y="4" width="764" height="320" rx="10" fill="none" style="stroke:#CD2264;stroke-width:1.5"/><text x="18" y="22" style="fill:var(--muted);font-size:11px">Organization o-a1b2c3d4e5 (all features)</text>' : '';
      var badge = s.deleg ? '<rect x="335" y="230" width="110" height="34" rx="5" style="fill:#DD344C"/><text x="390" y="244" text-anchor="middle" style="fill:#fff;font-size:10px;font-weight:600">GuardDuty</text><text x="390" y="257" text-anchor="middle" style="fill:#fff;font-size:10px;font-weight:600">Security Hub</text><path d="M390,222 V230" style="stroke:#DD344C;stroke-width:2"/>' : '';
      var legend = s.scp ? '<div class="legend"><span><i style="background:var(--tint-y)"></i>limited by the SCP on Workloads</span><span><i style="background:#CD2264"></i>management account: outside all SCPs</span></div>' : '';
      el.innerHTML = '<svg viewBox="0 0 780 330" style="width:100%;min-width:560px;height:auto;display:block">' + org + lines + boxes + badge + '</svg>' + legend;
    }
  });
})();
