/* ---------- d2s09: harvest now, decrypt later, with and without hybrid ML-KEM ---------- */
(function(){
  function tile(x, y, w, h, fill, l1, l2, hot){
    var s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" style="fill:' + fill + ';stroke:' + (hot ? 'var(--warn)' : 'none') + ';stroke-width:' + (hot ? 4 : 0) + '"' + (hot ? ' class="pop"' : '') + '/>';
    s += '<text x="' + (x + w / 2) + '" y="' + (y + (l2 ? h / 2 - 3 : h / 2 + 5)) + '" text-anchor="middle" style="fill:#fff;font-weight:700;font-size:13px">' + l1 + '</text>';
    if (l2) s += '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 14) + '" text-anchor="middle" style="fill:#fff;font-size:11px">' + l2 + '</text>';
    return s;
  }
  function msg(y, txt, col, dir){
    var x1 = dir > 0 ? 150 : 590, x2 = dir > 0 ? 588 : 152;
    return '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" class="flash" style="stroke:' + col + ';stroke-width:3" marker-end="url(#va)"/>' +
      '<text x="370" y="' + (y - 6) + '" text-anchor="middle" style="fill:' + col + ';font-size:11px;font-weight:700">' + txt + '</text>';
  }
  function chip(x, y, txt, kind){
    var bg = kind === 'bad' ? 'var(--tint-r)' : (kind === 'ok' ? 'var(--tint-g)' : 'var(--soft)');
    var st = kind === 'bad' ? 'var(--bad)' : (kind === 'ok' ? 'var(--ok)' : 'var(--line2)');
    return '<g class="pop"><rect x="' + x + '" y="' + y + '" width="200" height="26" rx="6" style="fill:' + bg + ';stroke:' + st + ';stroke-width:1.5"/>' +
      '<text x="' + (x + 100) + '" y="' + (y + 17) + '" text-anchor="middle" style="fill:var(--ink);font-size:11px;font-weight:700">' + txt + '</text></g>';
  }
  Anim('a-d2s09-hndl', {
    title:'Harvest now, decrypt later: classical vs hybrid ML-KEM key exchange',
    intro:'A client sends patient records to an ALB over TLS 1.3 in 2026. An attacker on the network path cannot read anything today, but <b>records every byte</b>. Press <b>Step</b>.',
    init:function(){ return {mode:'classic', ph:0, future:false, ecdh:'', mlkem:'', key:'', verdict:''}; },
    steps:[
      {c:'Classical TLS 1.3 handshake: client and ALB exchange <b>X25519 (ECDH) key shares</b>, the ALB proves its identity with its certificate (RSA or ECDSA), and both derive the session key K from the ECDH secret. The attacker stores the handshake.',
       f:function(s){ s.ph = 1; s.key = 'K = KDF(ECDH secret)'; }},
      {c:'The records flow encrypted with <b>AES-256-GCM under K</b>. The attacker stores the ciphertext too. Today nobody can break X25519, so the data is safe for now.',
       f:function(s){ s.ph = 2; }},
      {p:'Years later the attacker has a cryptographically relevant quantum computer. Can they read the recorded records?',
       c:'<b>Yes.</b> The quantum computer solves the ECDH problem from the two <b>public key shares</b> in the recording, recovers the ECDH secret, rebuilds K, and decrypts with AES. AES-256 itself was never broken: the weak link was how K was agreed.',
       f:function(s){ s.ph = 3; s.future = true; s.ecdh = 'broken'; s.verdict = 'bad'; }},
      {c:'Rewind to 2026. The ALB now uses <b>ELBSecurityPolicy-TLS13-1-2-Res-PQ-2025-09</b> and the client offers the hybrid group <b>X25519MLKEM768</b>. The client sends an X25519 share <b>and</b> an ML-KEM-768 public key; the ALB answers with its X25519 share and an <b>ML-KEM ciphertext</b> that encapsulates a second secret.',
       f:function(s){ s.mode = 'hybrid'; s.ph = 1; s.future = false; s.ecdh = ''; s.mlkem = ''; s.verdict = ''; s.key = 'K = KDF(ECDH secret + ML-KEM secret)'; }},
      {c:'Same certificate, same AES-256 data channel. Only the key agreement changed. The attacker records everything again.',
       f:function(s){ s.ph = 2; }},
      {c:'Years later the quantum computer breaks the <b>X25519 part</b>, exactly as before, and recovers the ECDH secret.',
       f:function(s){ s.ph = 3; s.future = true; s.ecdh = 'broken'; }},
      {p:'The attacker now has the ECDH secret. Is K exposed?',
       c:'<b>No.</b> K was derived from <b>both</b> secrets. The ML-KEM secret can only be recovered with the ALB\'s ML-KEM private key, and ML-KEM is designed to resist quantum attacks. Without it, K cannot be rebuilt and the recording stays unreadable. If ML-KEM ever turned out weak, ECDH would still have to be broken too.',
       f:function(s){ s.mlkem = 'holds'; s.verdict = 'ok'; }},
      {c:'What about the certificate? Its classical signature was checked <b>during</b> the 2026 handshake; forging it years later cannot change a session that already ended. That is why key exchange is migrated first, and ML-DSA signatures are for <b>long-lived</b> roots of trust such as firmware.',
       f:function(s){ s.verdict = 'cert'; }}
    ],
    render:function(s, el){
      var hyb = s.mode === 'hybrid';
      var svg = '<svg viewBox="0 0 740 330" style="width:100%;max-width:740px;display:block">';
      svg += '<text x="20" y="20" style="fill:var(--muted);font-size:12px;font-weight:700">' + (s.future ? 'Year 20XX: attacker has a quantum computer' : 'Year 2026') + ' &middot; ' + (hyb ? 'hybrid X25519MLKEM768' : 'classical X25519') + '</text>';
      svg += tile(20, 40, 130, 60, '#ED7100', 'Client', 'TLS 1.3', false);
      svg += tile(590, 40, 130, 60, '#8C4FFF', 'ALB', hyb ? 'PQ policy' : 'classical policy', false);
      if (s.ph >= 1) {
        svg += msg(56, hyb ? 'X25519 share + ML-KEM-768 public key' : 'X25519 key share', 'var(--accent)', 1);
        svg += msg(84, hyb ? 'X25519 share + ML-KEM ciphertext + certificate' : 'X25519 share + certificate', 'var(--accent)', -1);
      }
      if (s.ph >= 2) svg += '<rect x="150" y="104" width="440" height="22" rx="5" class="flash" style="fill:var(--tint-p);stroke:var(--line2)"/><text x="370" y="119" text-anchor="middle" style="fill:var(--ink);font-size:11px">records encrypted with AES-256-GCM under K</text>';
      svg += '<line x1="370" y1="128" x2="370" y2="168" style="stroke:var(--muted);stroke-width:1.5;stroke-dasharray:4 3"/>';
      svg += tile(290, 168, 160, 56, '#DD344C', 'Attacker', s.future ? 'quantum computer' : 'records traffic', s.future);
      if (s.ph >= 1) svg += '<text x="470" y="190" style="fill:var(--muted);font-size:11px">stored: handshake' + (s.ph >= 2 ? ' + ciphertext' : '') + '</text>';
      if (s.key) svg += '<text x="20" y="150" style="fill:var(--ink);font-size:12px;font-weight:700">' + s.key + '</text>';
      if (s.ecdh === 'broken') svg += chip(20, 240, 'ECDH secret: recovered', 'bad');
      if (hyb && s.mlkem === 'holds') svg += chip(260, 240, 'ML-KEM secret: still unknown', 'ok');
      if (s.verdict === 'bad') svg += chip(500, 240, 'K rebuilt: records readable', 'bad');
      if (s.verdict === 'ok' || s.verdict === 'cert') svg += chip(500, 240, 'K unknown: records stay secret', 'ok');
      if (s.verdict === 'cert') svg += '<text x="20" y="300" class="pop" style="fill:var(--ink);font-size:12px">The certificate was verified in 2026; a later forgery cannot alter a finished session.</text>';
      svg += '</svg>';
      el.innerHTML = svg;
    }
  });
})();
