/* ---------- d2s01: build a Direct Connect path from a data center to VPCs in two Regions ---------- */
(function(){
  var NET = '#8C4FFF';
  function box(x, y, w, hgt, label, sub, on, cls){
    var fill = on ? NET : 'var(--soft2)', tc = on ? 'w' : '';
    return '<g' + (cls ? ' class="' + cls + '"' : '') + '><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + hgt + '" rx="6" style="fill:' + fill + ';stroke:' + (on ? NET : 'var(--line2)') + ';stroke-dasharray:' + (on ? '0' : '4 3') + '"/>' +
      '<text x="' + (x + w / 2) + '" y="' + (y + (sub ? hgt / 2 - 2 : hgt / 2 + 4)) + '" text-anchor="middle" class="' + tc + '" style="font-size:12px;font-weight:600;' + (on ? '' : 'fill:var(--muted)') + '">' + label + '</text>' +
      (sub ? '<text x="' + (x + w / 2) + '" y="' + (y + hgt / 2 + 13) + '" text-anchor="middle" class="' + tc + '" style="font-size:10px;' + (on ? '' : 'fill:var(--muted)') + '">' + sub + '</text>' : '') + '</g>';
  }
  function line(x1, y1, x2, y2, on, opt){
    opt = opt || {};
    var col = opt.bad ? 'var(--bad)' : (on ? (opt.col || 'var(--accent)') : 'var(--line2)');
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" style="stroke:' + col + ';stroke-width:' + (on ? 3 : 1.5) + (opt.dash || !on ? ';stroke-dasharray:6 4' : '') + '"' + (opt.cls ? ' class="' + opt.cls + '"' : '') + '/>';
  }
  Anim('a-d2s01-build', {
    title:'Build a Direct Connect path to VPCs in two Regions',
    intro:'Your data center uses <b>172.16.0.0/12</b>. Region A has 30 VPCs (summary <b>10.1.0.0/16</b>) on transit gateway TGW A; Region B has 20 VPCs (<b>10.2.0.0/16</b>) on TGW B. Build the path piece by piece. Press <b>Step</b>.',
    init:function(){ return {xc:false, tvif:false, dxgw:false, a:false, b:false, x:false, pub:false, mac:false, pfx:0, chg:''}; },
    steps:[
      {c:'Order a <b>10 Gbps dedicated connection</b> at a DX location associated with Region A. AWS gives you a <b>LOA-CFA</b>; the colocation provider patches the <b>cross-connect</b> to your carrier circuit. The port is up, but nothing routes yet: there is no VIF and no BGP session.',
       f:function(s){ s.xc = true; s.chg = 'xc'; }},
      {p:'50 VPCs on two transit gateways must be reached over this one connection. Which VIF type do you create, and what does it attach to?',
       c:'A <b>transit VIF</b> (one VLAN, one eBGP session) attached to a <b>Direct Connect gateway</b>. A private VIF would need a VGW per VPC (max 20 per DX gateway); a transit VIF reaches TGWs, which reach thousands of VPCs.',
       f:function(s){ s.tvif = true; s.dxgw = true; s.chg = 'tvif'; }},
      {c:'Associate <b>TGW A</b> with the DX gateway and set the <b>allowed prefix</b> 10.1.0.0/16. Your router now learns 10.1.0.0/16 over BGP, and your 172.16.0.0/12 propagates into the TGW A route table. Traffic flows between the data center and Region A.',
       f:function(s){ s.a = true; s.chg = 'a'; }},
      {p:'Region B is on another continent. Do you need a second connection or a second DX gateway to reach it?',
       c:'Neither. The DX gateway is <b>global</b>: associate <b>TGW B</b> (with a different ASN from TGW A) and allow 10.2.0.0/16. Traffic enters at the same DX location and crosses the AWS backbone to Region B. One DX gateway takes up to 6 TGWs.',
       f:function(s){ s.b = true; s.chg = 'b'; }},
      {p:'An app in a Region A VPC tries to reach a VPC in Region B by going through the DX gateway. Does it work?',
       c:'<b>No.</b> A DX gateway reflects routes between VIFs and its associations; it never forwards traffic <b>between</b> two associations (or between two VIFs). For VPC-to-VPC across Regions use <b>TGW peering</b> or Cloud WAN (Day 1).',
       f:function(s){ s.x = true; s.chg = 'x'; }},
      {c:'The data center also uploads tens of TB a day to Amazon S3. Add a <b>public VIF</b> on the same connection: you advertise a public /24 that you own, AWS advertises its public prefixes, and S3 and other public endpoints in all Regions are reached over DX. It is <b>not</b> an internet connection.',
       f:function(s){ s.x = false; s.pub = true; s.chg = 'pub'; }},
      {p:'Compliance now says all traffic over Direct Connect must be encrypted at line rate. What fits this 10 Gbps dedicated port?',
       c:'<b>MACsec</b> (802.1AE) on the port, set to <code>must_encrypt</code>. It encrypts layer 2 on the hop from your router to the AWS DX device with no tunnel overhead. On a hosted or 1 Gbps connection the answer would be an IPsec VPN over the DX (private IP VPN on the transit VIF).',
       f:function(s){ s.mac = true; s.chg = 'mac'; }},
      {c:'The network team wants to advertise <b>180</b> specific prefixes instead of the /12. With the default allocation of 100 per address family the BGP session would go <b>idle</b> and the whole transit VIF would stop. <span class="chip chg">Changed Aug 2026</span> Raise the VIF allocation (up to 1,000) with inbound prefix controls; before Aug 2026 the only answer was to summarize.',
       f:function(s){ s.pfx = 180; s.chg = 'pfx'; }}
    ],
    render:function(s, el){
      var svg = '<svg viewBox="0 0 640 330" style="width:100%;max-width:640px;display:block">';
      svg += '<rect x="6" y="40" width="120" height="250" rx="10" style="fill:none;stroke:var(--muted);stroke-dasharray:6 4"/><text x="14" y="58" style="font-size:11px;fill:var(--ink)">Data center</text><text x="14" y="72" style="font-size:10px;fill:var(--muted)">172.16.0.0/12</text>';
      svg += box(22, 140, 88, 44, 'Router', 'ASN 65000', true);
      svg += '<rect x="150" y="40" width="140" height="250" rx="10" style="fill:none;stroke:' + NET + ';stroke-width:1.5"/><text x="158" y="58" style="font-size:11px;fill:var(--ink)">DX location</text>';
      svg += box(214, 140, 66, 44, 'AWS DX', 'router', s.xc, s.chg === 'xc' ? 'pop' : '');
      svg += line(110, 162, 214, 162, s.xc, {col:s.mac ? 'var(--ok)' : 'var(--accent)', cls:s.chg === 'xc' || s.chg === 'mac' ? 'flash' : ''});
      svg += '<text x="118" y="154" style="font-size:9.5px;fill:var(--muted)">cross-connect</text>';
      if (s.mac) svg += '<g class="pop"><rect x="150" y="168" width="58" height="18" rx="4" style="fill:var(--ok)"/><text x="179" y="181" text-anchor="middle" style="font-size:10px;fill:#fff;font-weight:700">MACsec</text></g>';
      if (s.pfx) svg += '<g class="pop"><rect x="20" y="196" width="94" height="34" rx="4" style="fill:var(--tint-y);stroke:var(--warn)"/><text x="67" y="210" text-anchor="middle" style="font-size:10px;fill:var(--ink)">advertises 180</text><text x="67" y="223" text-anchor="middle" style="font-size:10px;fill:var(--ink)">prefixes</text></g>';
      svg += box(322, 140, 96, 44, 'DX gateway', 'global', s.dxgw, s.chg === 'tvif' ? 'pop' : '');
      svg += line(280, 162, 322, 162, s.tvif, {cls:s.chg === 'tvif' ? 'flash' : ''});
      svg += '<text x="300" y="132" text-anchor="middle" style="font-size:9.5px;fill:var(--muted)">transit VIF</text>';
      svg += '<rect x="448" y="14" width="186" height="120" rx="10" style="fill:none;stroke:var(--muted)"/><text x="456" y="30" style="font-size:11px;fill:var(--ink)">Region A &middot; 10.1.0.0/16</text>';
      svg += box(458, 52, 70, 40, 'TGW A', '', s.a, s.chg === 'a' ? 'pop' : '');
      svg += '<text x="584" y="64" text-anchor="middle" style="font-size:10px;fill:var(--muted)">30 VPCs</text><rect x="548" y="72" width="72" height="16" rx="3" style="fill:var(--card);stroke:' + NET + '"/><text x="584" y="84" text-anchor="middle" style="font-size:9.5px;fill:var(--ink)">VPCs</text>';
      svg += '<rect x="448" y="150" width="186" height="110" rx="10" style="fill:none;stroke:var(--muted)"/><text x="456" y="166" style="font-size:11px;fill:var(--ink)">Region B &middot; 10.2.0.0/16</text>';
      svg += box(458, 186, 70, 40, 'TGW B', '', s.b, s.chg === 'b' ? 'pop' : '');
      svg += '<text x="584" y="198" text-anchor="middle" style="font-size:10px;fill:var(--muted)">20 VPCs</text><rect x="548" y="206" width="72" height="16" rx="3" style="fill:var(--card);stroke:' + NET + '"/><text x="584" y="218" text-anchor="middle" style="font-size:9.5px;fill:var(--ink)">VPCs</text>';
      svg += line(418, 155, 458, 72, s.a, {cls:s.chg === 'a' ? 'flash' : ''});
      svg += line(418, 170, 458, 206, s.b, {cls:s.chg === 'b' ? 'flash' : ''});
      if (s.x) {
        svg += '<path d="M493,92 C420,120 420,170 493,186" style="fill:none;stroke:var(--bad);stroke-width:3;stroke-dasharray:6 4" class="flash"/>';
        svg += '<g class="pop"><circle cx="438" cy="139" r="12" style="fill:var(--bad)"/><text x="438" y="144" text-anchor="middle" style="fill:#fff;font-weight:700;font-size:14px">&#10007;</text></g>';
      }
      svg += box(448, 278, 186, 36, 'AWS public endpoints', 'S3, APIs, all Regions', s.pub, s.chg === 'pub' ? 'pop' : '');
      svg += line(270, 184, 448, 296, s.pub, {col:'#7AA116', cls:s.chg === 'pub' ? 'flash' : ''});
      svg += '<text x="340" y="262" style="font-size:9.5px;fill:var(--muted)">public VIF</text>';
      svg += '</svg>';
      var learned = [];
      if (s.a) learned.push('10.1.0.0/16 (TGW A, allowed prefix)');
      if (s.b) learned.push('10.2.0.0/16 (TGW B, allowed prefix)');
      if (s.pub) learned.push('AWS public prefixes (public VIF, ASN 7224)');
      var tgw = [];
      if (s.a) tgw.push('172.16.0.0/12 &rarr; DX gateway attachment (propagated)');
      var bgp = !s.tvif ? '<span style="color:var(--muted)">no VIF yet</span>' : (s.pfx > 100 ? '<b style="color:var(--bad)">IDLE: 180 &gt; allocation 100</b>' : '<b style="color:var(--ok)">Established</b>');
      var side = '<div style="font-size:.84rem">' +
        '<div style="margin-bottom:8px"><b>Transit VIF BGP session:</b> ' + bgp + '</div>' +
        '<div style="margin-bottom:8px"><b>Your router learns</b><ul style="margin:3px 0 0 16px;padding:0">' + (learned.length ? learned.map(function(x){ return '<li>' + x + '</li>'; }).join('') : '<li style="color:var(--muted)">nothing</li>') + '</ul></div>' +
        '<div style="margin-bottom:8px"><b>TGW route tables learn</b><ul style="margin:3px 0 0 16px;padding:0">' + (tgw.length ? tgw.map(function(x){ return '<li>' + x + '</li>'; }).join('') + (s.b ? '<li>same route in TGW B</li>' : '') : '<li style="color:var(--muted)">nothing</li>') + '</ul></div>' +
        '<div><b>Encryption on the DX hop:</b> ' + (s.mac ? '<b style="color:var(--ok)">MACsec must_encrypt</b>' : (s.xc ? '<span style="color:var(--bad)">none (clear text)</span>' : '-')) + '</div></div>';
      el.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start"><div style="flex:1 1 420px;min-width:300px">' + svg + '</div><div style="flex:0 1 260px;min-width:220px">' + side + '</div></div>';
    }
  });
})();
