/* ---------- d1s15: DNS64 plus NAT64, an IPv6-only client reaches an IPv4-only server ---------- */
(function(){
  var CLIENT = '2001:db8:1234:1a01::25';
  var SYNTH = '64:ff9b::c633:640a';
  function box(x, y, w, h, fill, l1, l2, hot){
    var s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" style="fill:' + fill + ';stroke:' + (hot ? 'var(--warn)' : 'none') + ';stroke-width:' + (hot ? 4 : 0) + '"' + (hot ? ' class="pop"' : '') + '/>';
    s += '<text x="' + (x + w / 2) + '" y="' + (y + (l2 ? h / 2 - 3 : h / 2 + 5)) + '" text-anchor="middle" style="fill:#fff;font-weight:700;font-size:13px">' + l1 + '</text>';
    if (l2) s += '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 14) + '" text-anchor="middle" style="fill:#fff;font-size:11px">' + l2 + '</text>';
    return s;
  }
  function arrow(x1, y1, x2, y2, col, label, ly){
    var s = '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" class="flash" style="stroke:' + col + ';stroke-width:3.5" marker-end="url(#va)"/>';
    if (label) s += '<text x="' + ((x1 + x2) / 2) + '" y="' + (ly || ((y1 + y2) / 2 - 8)) + '" text-anchor="middle" style="fill:' + col + ';font-size:11px;font-weight:700">' + label + '</text>';
    return s;
  }
  Anim('a-d1s15-nat64', {
    title:'DNS64 plus NAT64: an IPv6-only client calls an IPv4-only service',
    intro:'An instance in an <b>IPv6-only subnet with DNS64 on</b> calls <b>legacy.example.com</b>, which has only an IPv4 (A) record, 198.51.100.10. Route table of the subnet: <code>64:ff9b::/96 &rarr; nat-gw</code>, <code>::/0 &rarr; eigw</code>. Press <b>Step</b>.',
    init:function(){ return {dns:0, seg:'', ver:'', src:'', dst:'', note:'', hl:'', rt:''}; },
    steps:[
      {c:'The client has no IPv4 address, so it asks the VPC Resolver for an <b>AAAA</b> (IPv6) record for legacy.example.com.',
       f:function(s){ s.dns = 1; s.hl = 'res'; }},
      {p:'The Resolver finds only the A record 198.51.100.10. What does the client get back?',
       c:'Because DNS64 is on for this subnet, the Resolver <b>synthesizes</b> an AAAA answer: the well-known prefix <b>64:ff9b::/96</b> plus the IPv4 address in hex (198=c6, 51=33, 100=64, 10=0a): <b>' + SYNTH + '</b>. The client now has an IPv6 destination it can use.',
       f:function(s){ s.dns = 2; s.hl = 'res'; }},
      {c:'The client sends an IPv6 packet to the synthesized address. The subnet route table matches <b>64:ff9b::/96 &rarr; nat-gw</b> (more specific than ::/0), so the packet goes to the NAT gateway in the public subnet.',
       f:function(s){ s.dns = 0; s.seg = 'c-n'; s.ver = 'IPv6'; s.src = CLIENT; s.dst = SYNTH; s.hl = 'nat'; s.rt = '64'; }},
      {p:'What do the source and destination look like after the NAT gateway?',
       c:'<b>NAT64</b>, always on in every NAT gateway: the source becomes the NAT gateway\'s own <b>private IPv4</b> (10.0.0.25) and the destination becomes <b>198.51.100.10</b> by stripping the 64:ff9b::/96 prefix. The packet is now plain IPv4 and the NAT gateway keeps a translation entry for the flow.',
       f:function(s){ s.seg = 'n-i'; s.ver = 'IPv4'; s.src = '10.0.0.25'; s.dst = '198.51.100.10'; s.hl = 'nat'; s.rt = ''; }},
      {c:'The internet gateway maps the NAT gateway\'s private IPv4 to its <b>Elastic IP</b> 203.0.113.7, exactly as for normal IPv4 NAT. The server only ever sees an IPv4 client.',
       f:function(s){ s.seg = 'i-s'; s.src = '203.0.113.7'; s.hl = 'srv'; }},
      {c:'The reply goes to 203.0.113.7, back through the IGW to the NAT gateway. It finds the flow entry and <b>reverses</b> the translation: destination = the client\'s IPv6 address, source = 64:ff9b:: plus 198.51.100.10. The local route delivers it. The client never handled IPv4.',
       f:function(s){ s.seg = 'back'; s.ver = 'IPv6'; s.src = SYNTH; s.dst = CLIENT; s.hl = 'cli'; }},
      {c:'Compare: <b>modern.example.com</b> is dual-stack and has a real AAAA record. DNS64 returns it unchanged, the packet matches <b>::/0 &rarr; eigw</b>, and it leaves through the <b>egress-only internet gateway</b> with no translation and no NAT gateway processing. Every dependency you move to dual-stack takes load off NAT64.',
       f:function(s){ s.dns = 3; s.seg = 'eigw'; s.ver = 'IPv6'; s.src = CLIENT; s.dst = '2001:db8:ffff::10'; s.hl = 'eigw'; s.rt = '0'; }}
    ],
    render:function(s, el){
      var svg = '<svg viewBox="0 0 880 290" style="width:100%;max-width:880px;display:block">';
      svg += '<rect x="8" y="96" width="250" height="186" rx="10" style="fill:none;stroke:#8C4FFF;stroke-width:1.5;stroke-dasharray:5 4"/><text x="18" y="114" style="fill:var(--muted);font-size:11px">IPv6-only subnet, DNS64 on</text>';
      svg += '<rect x="380" y="96" width="170" height="104" rx="10" style="fill:none;stroke:#8C4FFF;stroke-width:1.5;stroke-dasharray:5 4"/><text x="390" y="114" style="fill:var(--muted);font-size:11px">Public subnet</text>';
      svg += box(30, 124, 130, 56, '#ED7100', 'Client', 'IPv6 only', s.hl === 'cli');
      svg += box(250, 12, 190, 56, '#8C4FFF', 'VPC Resolver', 'DNS64', s.hl === 'res');
      svg += box(400, 124, 130, 56, '#8C4FFF', 'NAT gateway', 'NAT64', s.hl === 'nat');
      svg += box(600, 124, 110, 56, '#8C4FFF', 'Internet', 'gateway', false);
      svg += box(750, 124, 120, 56, '#ED7100', 'legacy server', 'IPv4 only', s.hl === 'srv');
      svg += box(600, 214, 110, 56, '#8C4FFF', 'Egress-only', 'IGW', s.hl === 'eigw');
      svg += '<text x="20" y="206" style="fill:var(--muted);font-size:11px">Route table</text>';
      svg += '<text x="20" y="224" style="font-size:11px;' + (s.rt === '64' ? 'fill:var(--accent);font-weight:700' : 'fill:var(--muted)') + '">64:ff9b::/96 &rarr; nat-gw</text>';
      svg += '<text x="20" y="242" style="font-size:11px;' + (s.rt === '0' ? 'fill:var(--accent);font-weight:700' : 'fill:var(--muted)') + '">::/0 &rarr; eigw</text>';
      svg += '<text x="20" y="260" style="fill:var(--muted);font-size:11px">2001:db8:1234:1a00::/56 &rarr; local</text>';
      if (s.dns === 1) svg += arrow(110, 122, 250, 52, 'var(--accent)', 'AAAA? legacy.example.com', 74);
      if (s.dns === 2) svg += arrow(250, 52, 110, 122, 'var(--ok)', 'AAAA ' + SYNTH + ' (synthesized)', 74);
      if (s.dns === 3) svg += arrow(250, 52, 110, 122, 'var(--ok)', 'AAAA 2001:db8:ffff::10 (real)', 74);
      if (s.seg === 'c-n') svg += arrow(160, 152, 398, 152, 'var(--accent)', 'IPv6');
      if (s.seg === 'n-i') svg += arrow(530, 152, 598, 152, 'var(--accent)', 'IPv4');
      if (s.seg === 'i-s') svg += arrow(710, 152, 748, 152, 'var(--accent)', 'IPv4');
      if (s.seg === 'back') { svg += arrow(750, 170, 712, 170, 'var(--ok)', '', 0) + arrow(600, 170, 532, 170, 'var(--ok)', '', 0) + arrow(400, 170, 162, 170, 'var(--ok)', 'reply, IPv6 again', 190); }
      if (s.seg === 'eigw') { svg += arrow(160, 172, 598, 238, 'var(--accent)', 'IPv6, no translation', 222) + arrow(710, 242, 860, 242, 'var(--accent)', 'to the IPv6 internet', 232); }
      svg += '</svg>';
      var hdr = s.ver ? '<div class="pop" style="display:inline-block;margin-top:6px;border:1px solid var(--line2);border-radius:8px;background:var(--soft);padding:6px 12px;font-family:monospace;font-size:.85rem;color:var(--ink)">' +
        '<b>' + s.ver + ' packet</b>&nbsp;&nbsp; src ' + esc(s.src) + ' &nbsp;&rarr;&nbsp; dst ' + esc(s.dst) + '</div>' : '<div class="small" style="margin-top:6px;color:var(--muted)">No packet yet: name resolution first.</div>';
      el.innerHTML = svg + hdr;
    }
  });
})();
