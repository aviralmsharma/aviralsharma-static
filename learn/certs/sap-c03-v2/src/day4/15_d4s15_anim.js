/* ---------- d4s15: gp2 vs gp3 monthly cost for a size and an IOPS need (illustrative) ---------- */
(function(){
  var el = document.getElementById('a-d4s15-gp3'); if (!el) return;
  var st = {size:500, iops:6000};
  var GP3_GB = 0.08, GP3_IOPS = 0.005, GP2_GB = 0.10;
  function money(v){ return '$' + v.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function calc(){
    var need = st.iops, size = st.size;
    var gp2size = Math.max(size, Math.ceil(need / 3));
    var gp2ok = need <= 16000 && gp2size <= 16384;
    var gp2 = gp2size * GP2_GB;
    var gp3size = Math.max(size, Math.ceil(need / 500));
    var extra = Math.max(0, need - 3000);
    var gp3 = gp3size * GP3_GB + extra * GP3_IOPS;
    return {gp2size:gp2size, gp2ok:gp2ok, gp2:gp2, gp3size:gp3size, extra:extra, gp3:gp3};
  }
  function draw(){
    var r = calc(), mx = Math.max(r.gp2, r.gp3, 1);
    var save = r.gp2ok ? Math.round((1 - r.gp3 / r.gp2) * 100) : null;
    function bar(label, v, col, note){
      return '<div style="display:flex;align-items:center;gap:8px;margin:6px 0"><span style="width:44px;font-weight:700">' + label + '</span><span style="display:inline-block;height:18px;border-radius:4px;width:' + Math.max(4, Math.round(v / mx * 320)) + 'px;background:' + col + '"></span><span style="font-size:.88rem">' + money(v) + ' per month</span></div><div class="small" style="margin:-2px 0 4px 52px;color:var(--muted)">' + note + '</div>';
    }
    el.querySelector('[data-v="size"]').textContent = st.size.toLocaleString('en-US') + ' GiB';
    el.querySelector('[data-v="iops"]').textContent = st.iops.toLocaleString('en-US');
    el.querySelector('.res').innerHTML =
      (r.gp2ok ? bar('gp2', r.gp2, '#7AA116', r.gp2size.toLocaleString('en-US') + ' GiB' + (r.gp2size > st.size ? ' - <b>over-provisioned</b> by ' + (r.gp2size - st.size).toLocaleString('en-US') + ' GiB just to reach the IOPS (3 IOPS per GiB)' : ' - size already gives ' + Math.min(16000, Math.max(100, st.size * 3)).toLocaleString('en-US') + ' baseline IOPS'))
        : '<div style="margin:6px 0;padding:6px 10px;border-radius:6px;background:var(--tint-r)"><b>gp2:</b> cannot deliver ' + st.iops.toLocaleString('en-US') + ' IOPS (maximum 16,000 per volume).</div>') +
      bar('gp3', r.gp3, '#01A88D', r.gp3size.toLocaleString('en-US') + ' GiB' + (r.extra ? ' + ' + r.extra.toLocaleString('en-US') + ' IOPS above the included 3,000' : ' - the included 3,000 IOPS are enough')) +
      '<div class="pop" style="margin-top:8px;border:2px solid var(--ok);border-radius:10px;padding:8px 12px;background:var(--tint-g)">' +
      (save !== null ? '<b>gp3 saves about ' + save + '%</b> here. ' : '<b>gp3 is the only general purpose option</b> at this IOPS. ') +
      'The gap grows when gp2 must be over-sized for IOPS, because gp3 sells capacity and performance separately.</div>' +
      '<div class="small" style="margin-top:6px;color:var(--muted)">Illustrative, us-east-1: gp3 $0.08 per GiB-month and $0.005 per IOPS-month above 3,000 (AWS list prices as quoted in AWS documentation). gp2 $0.10 per GiB-month is derived from the AWS statement that gp3 is up to 20% cheaper per GB, not read from the pricing page. Ignores gp2 burst credits and throughput (gp3 includes 125 MiB/s, extra at $0.04 per MiB/s-month).</div>';
  }
  el.innerHTML = '<div class="anim-h"><b>&#9654; gp2 vs gp3: what does an IOPS requirement cost?</b></div><div class="stage">' +
    '<div style="display:flex;gap:18px;flex-wrap:wrap;margin-bottom:8px">' +
    '<label class="small" style="color:var(--ink)">Data size needed: <b data-v="size"></b><br><input type="range" min="50" max="4000" step="50" value="' + st.size + '" data-k="size" style="width:240px"></label>' +
    '<label class="small" style="color:var(--ink)">IOPS needed (sustained): <b data-v="iops"></b><br><input type="range" min="1000" max="20000" step="500" value="' + st.iops + '" data-k="iops" style="width:240px"></label></div>' +
    '<div class="res"></div></div>';
  el.addEventListener('input', function(e){
    var k = e.target.getAttribute('data-k'); if (!k) return;
    st[k] = parseInt(e.target.value, 10); draw();
  });
  draw();
})();

/* ---------- d4s15: Aurora Standard vs I/O-Optimized break-even by I/O share (illustrative) ---------- */
(function(){
  var el = document.getElementById('a-d4s15-aurora'); if (!el) return;
  var st = {share:15, guess:null};
  var BILL = 10000, UPLIFT = 1 / 3;
  function money(v){ return '$' + Math.round(v).toLocaleString('en-US'); }
  function draw(){
    var s = st.share / 100;
    var io = BILL * s, base = BILL - io;
    var opt = base * (1 + UPLIFT);
    var diff = Math.round((1 - opt / BILL) * 100);
    var mx = Math.max(BILL, opt);
    function seg(w, col, txt){ return '<span style="display:inline-block;height:22px;line-height:22px;vertical-align:middle;color:#fff;font-size:.75rem;text-align:center;overflow:hidden;width:' + Math.round(w / mx * 360) + 'px;background:' + col + '">' + txt + '</span>'; }
    var predict = '';
    if (st.guess === null) {
      predict = '<div style="margin:6px 0 10px;padding:8px 10px;border:1px dashed var(--line2);border-radius:8px"><b>Predict first:</b> at what I/O share of the Aurora Standard bill does I/O-Optimized start to pay off? ' +
        ['10%', '25%', '50%', '75%'].map(function(g){ return '<button class="btn sm" data-g="' + g + '" style="margin:0 4px">' + g + '</button>'; }).join('') + '</div>';
    } else {
      predict = '<div style="margin:6px 0 10px;padding:8px 10px;border-radius:8px;background:' + (st.guess === '25%' ? 'var(--tint-g)' : 'var(--tint-y)') + '">You guessed ' + st.guess + '. AWS guidance: I/O-Optimized pays off when <b>I/O is 25% or more</b> of Aurora spend, with up to 40% savings. Move the slider to see why.</div>';
    }
    el.querySelector('.pred').innerHTML = predict;
    el.querySelector('[data-v="share"]').textContent = st.share + '%';
    el.querySelector('.res').innerHTML = '<div style="margin-top:10px"><div class="small" style="font-weight:600;color:var(--ink)">Aurora Standard (' + money(BILL) + ' per month)</div>' +
      seg(base, '#527FFF', 'instances + storage') + seg(io, '#DD344C', io >= 800 ? 'I/O' : '') + '</div>' +
      '<div style="margin-top:8px"><div class="small" style="font-weight:600;color:var(--ink)">Aurora I/O-Optimized (' + money(opt) + ' per month)</div>' +
      seg(opt, '#01A88D', 'higher instance + storage price, no I/O charge') + '</div>' +
      '<div class="pop" style="margin-top:10px;border:2px solid ' + (diff > 0 ? 'var(--ok)' : diff < 0 ? 'var(--bad)' : 'var(--warn)') + ';border-radius:10px;padding:8px 12px;background:' + (diff > 0 ? 'var(--tint-g)' : diff < 0 ? 'var(--tint-r)' : 'var(--tint-y)') + '">' +
      (diff > 0 ? '<b>I/O-Optimized saves about ' + diff + '%.</b> Above the 25% line, removing I/O charges outweighs the higher instance and storage price.' :
       diff < 0 ? '<b>Stay on Standard:</b> I/O-Optimized would cost about ' + (-diff) + '% more. Low-to-moderate I/O does not pay for the uplift.' :
       '<b>Break-even.</b> At 25% I/O share both configurations cost about the same.') +
      ' You can switch to I/O-Optimized once every 30 days and back to Standard any time.</div>' +
      '<div class="small" style="margin-top:6px;color:var(--muted)">Illustrative model, not AWS prices: it assumes I/O-Optimized raises instance and storage cost by one third, which puts the break-even at the AWS 25% guideline and gives 40% savings at 55% I/O share. Real uplifts differ for instances and storage; check the Aurora pricing page for your Region and engine.</div>';
  }
  el.innerHTML = '<div class="anim-h"><b>&#9654; Aurora Standard vs I/O-Optimized: the break-even</b></div><div class="stage"><div class="pred"></div>' +
    '<label class="small" style="color:var(--ink)">I/O charges as a share of today\'s Aurora Standard bill: <b data-v="share"></b><br><input type="range" min="0" max="55" step="5" value="' + st.share + '" data-k="share" style="width:300px"></label>' +
    '<div class="res"></div></div>';
  el.addEventListener('input', function(e){
    if (e.target.getAttribute('data-k') !== 'share') return;
    st.share = parseInt(e.target.value, 10); draw();
  });
  el.addEventListener('click', function(e){
    var b = e.target.closest('[data-g]'); if (!b) return;
    st.guess = b.getAttribute('data-g'); draw();
  });
  draw();
})();
