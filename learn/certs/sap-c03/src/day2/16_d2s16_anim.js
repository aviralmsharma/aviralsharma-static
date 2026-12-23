/* ---------- d2s16: one dataset, naive then parallel - throughput and request rate on S3 ---------- */
(function(){
  var CONN = 100; /* illustrative MB/s per connection, an assumption for the model, not an S3 limit */
  function fmtRate(mb){ return mb >= 1000 ? (mb / 1000).toFixed(1) + ' GB/s' : mb + ' MB/s'; }
  function fmtTime(sec){
    if (sec >= 3600) return Math.floor(sec / 3600) + ' h ' + Math.round((sec % 3600) / 60) + ' min';
    if (sec >= 60) return Math.floor(sec / 60) + ' min ' + Math.round(sec % 60) + ' s';
    return Math.round(sec) + ' s';
  }
  Anim('a-d2s16-throughput', {
    title:'From one stream to many: uploading and reading a large dataset',
    intro:'An EC2 instance with a 100 Gb/s network card uploads <b>1,000 GB</b> (mostly 4 GB files, the largest 8 GB) to a bucket in the same Region; later a fleet reads from it. To keep the arithmetic simple the model assumes <b>one HTTP connection moves about 100 MB/s</b> (an illustration, not an S3 limit). Press <b>Step</b>.',
    init:function(){ return {phase:'up', streams:0, mpu:false, big:'', prefixes:1, demand:0, cap:11000, t503:false, ranged:0, hist:[], note:'', hot:''}; },
    steps:[
      {p:'The tool sends each file with one PUT request, one file at a time. What happens to the 8 GB file?',
       c:'It is <b>rejected</b>: a single PUT can carry at most <b>5 GB</b>. Anything larger must use <b>multipart upload</b> (and AWS suggests it from 100 MB).',
       f:function(s){ s.streams = 1; s.big = 'fail'; s.hot = 'put'; }},
      {c:'The other files go one after another over <b>one connection</b>: about 100 MB/s, so 1,000 GB takes almost <b>3 hours</b> while 99% of the 100 Gb/s card sits idle. S3 is not the bottleneck; the single stream is.',
       f:function(s){ s.streams = 1; s.big = 'fail'; s.hist = [{l:'1 stream', v:CONN}]; s.hot = 'rate'; }},
      {c:'Switch to <b>multipart upload</b>: 64 MiB parts, <b>16 in parallel</b>. Throughput rises to about 1.6 GB/s and the upload takes about 10 minutes. The 8 GB file now works (128 parts), and a failed part is retried alone instead of restarting the file.',
       f:function(s){ s.streams = 16; s.mpu = true; s.big = 'ok'; s.hist = [{l:'1 stream', v:CONN}, {l:'16 parts', v:16 * CONN}]; s.hot = 'rate'; }},
      {p:'Raise it to <b>64 parallel parts</b>. All keys share one prefix. Does the 3,500 PUT per second per prefix limit stop you?',
       c:'No. Each 64 MiB part takes well over half a second, so 64 connections make only about <b>100 PUT requests per second</b>, far below 3,500. Big objects are <b>throughput-bound, not request-bound</b>. 6.4 GB/s (about 51 Gb/s) still fits the card: about <b>2.5 minutes</b> for 1,000 GB.',
       f:function(s){ s.streams = 64; s.mpu = true; s.big = 'ok'; s.hist = [{l:'1 stream', v:CONN}, {l:'16 parts', v:16 * CONN}, {l:'64 parts', v:64 * CONN}]; s.hot = 'puts'; }},
      {p:'Now the read side: an inference fleet fetches small 20 KB thumbnails named <code>thumbs/2026-12-22/000001.jpg</code> and so on, at <b>20,000 GET per second</b>. What happens?',
       c:'All keys share one hot prefix. One partitioned prefix serves at least <b>11,000 GET/HEAD per second</b> (5,500 before 20 Nov 2026), so the excess gets <b>503 Slow Down</b> while S3 scales gradually, and tomorrow\'s date starts a new cold range. Small objects are <b>request-bound</b>.',
       f:function(s){ s.phase = 'read'; s.streams = 0; s.prefixes = 1; s.demand = 20000; s.t503 = true; s.hot = 'get'; }},
      {c:'Rename the keys with <b>one hash character first</b> (<code>7/thumbs/2026-12-22/000001.jpg</code>): 16 stable prefixes. Once S3 has partitioned them, capacity is 16 x 11,000 = 176,000 GET per second (88,000 at the old figure), so 20,000 is easy. The SDK retries any 503 with backoff during the ramp.',
       f:function(s){ s.phase = 'read'; s.prefixes = 16; s.demand = 20000; s.t503 = false; s.hot = 'get'; }},
      {c:'One consumer must read a whole 8 GB file fast. A single GET at 100 MB/s takes about 80 s. <b>16 byte-range GETs</b> aligned to the 64 MiB parts run in parallel: about 5 s. CRT-based clients do multipart, parallel parts and ranged GETs for you.',
       f:function(s){ s.phase = 'range'; s.ranged = 16; s.prefixes = 16; s.hot = 'range'; }},
      {c:'Summary: throughput grew 64x with parallel parts, request capacity grew 16x with prefixes. If the uploaders were on another continent, <b>Transfer Acceleration</b> would shorten the long-distance path; nothing here needed a bigger bucket or a larger instance.',
       f:function(s){ s.phase = 'sum'; s.hot = ''; }}
    ],
    render:function(s, el){
      var svg = '<svg viewBox="0 0 560 300" style="width:100%;max-width:560px;display:block">' +
        '<rect x="6" y="6" width="548" height="288" rx="10" style="fill:none;stroke:var(--muted);stroke-dasharray:6 4"/><text x="16" y="24" style="fill:var(--muted);font-size:11px">Region</text>';
      var reading = s.phase === 'read' || s.phase === 'range';
      var cx = 30, cy = 110, cw = 120, ch = 80;
      svg += '<rect x="' + cx + '" y="' + cy + '" width="' + cw + '" height="' + ch + '" rx="8" style="fill:#ED7100"/>' +
        '<text x="' + (cx + cw / 2) + '" y="' + (cy + 34) + '" class="w" text-anchor="middle" style="font-size:13px">' + (reading ? 'Reader fleet' : 'EC2 uploader') + '</text>' +
        '<text x="' + (cx + cw / 2) + '" y="' + (cy + 54) + '" class="w" text-anchor="middle" style="font-size:10px;font-weight:400">' + (reading ? (s.phase === 'range' ? '1 consumer, 8 GB file' : '20,000 GET/s') : '100 Gb/s NIC') + '</text>';
      var bx = 360, by = 40, bw = 180, bh = 230;
      svg += '<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" rx="10" style="fill:none;stroke:#7AA116;stroke-width:2.5"/>' +
        '<text x="' + (bx + 10) + '" y="' + (by + 18) + '" style="fill:var(--ink);font-size:12px;font-weight:700">S3 bucket</text>';
      var n = s.prefixes, cols = n > 1 ? 4 : 1, rows = Math.ceil(n / cols), pw = n > 1 ? 36 : 150, ph = n > 1 ? 36 : 150;
      var gx = bx + 15, gy = by + 32;
      for (var i = 0; i < n; i++) {
        var px = gx + (i % cols) * (pw + 6), py = gy + Math.floor(i / cols) * (ph + 6);
        var load = reading && s.phase === 'read' ? s.demand / n / s.cap : 0;
        var fill = s.t503 ? 'var(--tint-r)' : (load > 0 ? 'var(--tint-g)' : 'var(--soft2)');
        svg += '<rect x="' + px + '" y="' + py + '" width="' + pw + '" height="' + ph + '" rx="5"' + (s.hot === 'get' ? ' class="pop"' : '') + ' style="fill:' + fill + ';stroke:var(--line2)"/>' +
          '<text x="' + (px + pw / 2) + '" y="' + (py + ph / 2 + 4) + '" text-anchor="middle" style="fill:var(--ink);font-size:' + (n > 1 ? 10 : 12) + 'px">' + (n > 1 ? '0123456789abcdef'.charAt(i) + '/' : 'one prefix') + '</text>';
      }
      if (s.t503) svg += '<g class="pop"><rect x="' + (bx + 30) + '" y="' + (by + 190) + '" width="120" height="26" rx="6" style="fill:var(--bad)"/><text x="' + (bx + 90) + '" y="' + (by + 207) + '" text-anchor="middle" style="fill:#fff;font-size:12px;font-weight:700">503 Slow Down</text></g>';
      var lines = s.phase === 'range' ? s.ranged : (reading ? Math.min(n, 16) : s.streams);
      var shown = Math.min(lines, 16);
      for (var j = 0; j < shown; j++) {
        var y1 = cy + 12 + (shown > 1 ? j * (ch - 24) / (shown - 1) : (ch - 24) / 2);
        var y2 = by + 40 + (shown > 1 ? j * (bh - 70) / (shown - 1) : (bh - 70) / 2);
        svg += '<line x1="' + (cx + cw) + '" y1="' + y1 + '" x2="' + bx + '" y2="' + y2 + '" class="flash" style="stroke:var(--accent);stroke-width:' + (shown > 8 ? 1.5 : 2.5) + '"/>';
      }
      if (lines > 16) svg += '<text x="255" y="' + (cy - 8) + '" text-anchor="middle" class="pop" style="fill:var(--accent);font-size:12px;font-weight:700">x ' + lines + ' connections</text>';
      if (s.big === 'fail' && !reading) svg += '<g class="pop"><rect x="168" y="230" width="170" height="40" rx="6" style="fill:var(--tint-r);stroke:var(--bad)"/><text x="253" y="247" text-anchor="middle" style="fill:var(--ink);font-size:11px;font-weight:700">8 GB in one PUT: rejected</text><text x="253" y="262" text-anchor="middle" style="fill:var(--ink);font-size:10px">single PUT max 5 GB</text></g>';
      if (s.big === 'ok' && !reading) svg += '<g class="pop"><rect x="168" y="230" width="170" height="40" rx="6" style="fill:var(--tint-g);stroke:var(--ok)"/><text x="253" y="247" text-anchor="middle" style="fill:var(--ink);font-size:11px;font-weight:700">8 GB = 128 parts of 64 MiB</text><text x="253" y="262" text-anchor="middle" style="fill:var(--ink);font-size:10px">failed parts retried alone</text></g>';
      svg += '</svg>';

      var kv = function(k, v, hot){ return '<tr' + (hot ? ' class="pop" style="background:var(--tint-y);font-weight:700"' : '') + '><td>' + k + '</td><td class="nw">' + v + '</td></tr>'; };
      var side = '';
      if (!reading && s.phase !== 'sum') {
        var rate = s.streams * CONN;
        side += '<table class="t" style="font-size:.82rem;margin:0 0 8px"><tr><th colspan="2">Upload of 1,000 GB</th></tr>' +
          kv('Parallel connections', s.streams || '-', false) +
          kv('Throughput', s.streams ? fmtRate(rate) : '-', s.hot === 'rate') +
          kv('Time', s.streams ? fmtTime(1000000 / rate) : '-', s.hot === 'rate') +
          kv('PUT requests per second', s.mpu ? 'about ' + Math.round(s.streams * CONN / 64) : (s.streams ? 'under 1' : '-'), s.hot === 'puts') +
          kv('PUT limit per prefix', '3,500', s.hot === 'puts') + '</table>';
      }
      if (s.phase === 'read') {
        side += '<table class="t" style="font-size:.82rem;margin:0 0 8px"><tr><th colspan="2">Small-object reads</th></tr>' +
          kv('Demand', '20,000 GET/s', false) +
          kv('Prefixes in use', s.prefixes, true) +
          kv('Capacity once partitioned', (s.prefixes * 11000).toLocaleString('en-US') + ' GET/s', true) +
          kv('At the pre-Nov 2026 figure', (s.prefixes * 5500).toLocaleString('en-US') + ' GET/s', false) +
          kv('Result', s.t503 ? '503 Slow Down on the excess' : 'served, retries during ramp', true) + '</table>';
      }
      if (s.phase === 'range') {
        side += '<table class="t" style="font-size:.82rem;margin:0 0 8px"><tr><th colspan="2">Reading one 8 GB object</th></tr>' +
          kv('Single GET', fmtTime(8000 / CONN), false) +
          kv('16 ranged GETs (64 MiB aligned)', fmtTime(8000 / (16 * CONN)), true) + '</table>';
      }
      if (s.phase === 'sum') {
        side += '<div class="small" style="margin-bottom:8px;color:var(--ink)"><b>What fixed what</b><br>Single PUT limit: multipart.<br>Single-stream throughput: parallel parts and ranges.<br>Requests per prefix: hashed prefixes plus backoff.<br>Distance to the Region: Transfer Acceleration.</div>';
      }
      if (s.hist.length) {
        var max = 6400;
        side += '<div class="small" style="color:var(--ink);font-weight:700;margin-bottom:4px">Upload throughput</div>' + s.hist.map(function(h, k){
          var w = Math.max(3, Math.round(h.v / max * 140));
          return '<div style="display:flex;align-items:center;gap:6px;margin:3px 0"><span class="small nw" style="width:64px;color:var(--ink)">' + h.l + '</span><span' + (k === s.hist.length - 1 && s.hot === 'puts' || k === s.hist.length - 1 && s.hot === 'rate' ? ' class="pop"' : '') + ' style="display:inline-block;flex:none;height:14px;width:' + w + 'px;background:var(--accent);border-radius:3px"></span><span class="small nw" style="color:var(--ink)">' + fmtRate(h.v) + '</span></div>';
        }).join('');
      }
      el.innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:14px;align-items:flex-start"><div style="flex:1 1 400px;min-width:300px">' + svg + '</div><div style="flex:0 1 280px;min-width:240px">' + side + '</div></div>';
    }
  });
})();
