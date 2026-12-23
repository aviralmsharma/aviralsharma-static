/* ---------- d5s16: an SLO error budget, a bad deploy, and a two-window burn-rate alarm ---------- */
(function(){
  var RPM = 694.4;            /* 1,000,000 requests per day */
  var BUDGET = 30000;         /* 0.1% of 30 million requests in 30 days */
  var BASE = 0.05, BAD = 10;  /* error rate in percent */
  function errAt(m, rb){ return (m >= 0 && m < rb) ? BAD : BASE; }
  function burn(t, rb, win){
    var sum = 0;
    for (var m = t - win; m < t; m++) sum += errAt(m, rb);
    return (sum / win) / 0.1;
  }
  function used(t, rb){
    var u = 5000, m;
    for (m = 0; m < t; m++) u += RPM * errAt(m, rb) / 100;
    return u;
  }
  Anim('a-d5s16-burn', {
    title:'A bad deploy burns the error budget: the burn-rate alarm pages before the complaints arrive',
    intro:'Checkout API, <b>request-based SLO</b>: availability <b>99.9%</b> over a <b>30-day</b> rolling interval. Traffic is 1,000,000 requests a day, so the budget is <b>30,000 bad requests</b>. It is day 10, the normal error rate is 0.05% and 25,000 requests of budget remain. Alarms: burn rate over <b>1 hour</b> and over <b>5 minutes</b>, both with threshold <b>14.4</b> (2% of the budget in 1 hour), and a <b>composite</b> = long AND short that pages. Press <b>Step</b>.',
    init:function(){ return {t:0, rb:1e9, dep:false, log:['13:55 steady state: burn rate 0.5 on both windows, budget on track'], hl:''}; },
    steps:[
      {c:'At <b>14:00</b> version 2.4 rolls out to every task. One code path now fails: the error rate jumps from 0.05% to <b>10%</b>, about 69 bad requests a minute. Health checks still pass, because the service answers.', f:function(s){ s.dep = true; s.t = 0; s.rb = 1e9; s.log.push('14:00 deploy v2.4, error rate 10%'); s.hl = 'err'; }},
      {p:'Two minutes later the 5-minute burn rate is about 40, far above 14.4. Does anyone get paged?', c:'No. The <b>short-window alarm</b> is in ALARM, but the 1-hour burn rate is only about 3.8 because 58 of its 60 minutes were healthy. The composite needs <b>both</b>, so a two-minute blip alone would never page anyone.', f:function(s){ s.t = 2; s.log.push('14:02 short window ALARM (burn 40), long window OK (3.8): composite OK'); s.hl = 'b5'; }},
      {c:'At 14:05 the 5-minute window is fully bad: burn rate <b>100</b>. Burn rate 100 means a full 30-day budget would last only 720 h / 100 = <b>7.2 hours</b>. The 1-hour burn rate climbs every minute as bad minutes replace good ones.', f:function(s){ s.t = 5; s.log.push('14:05 short window burn 100, long window 8.8'); s.hl = 'b60'; }},
      {p:'When will the 1-hour burn rate cross 14.4 and page?', c:'At <b>14:09</b>: 9 bad minutes in the last hour give a 1-hour burn rate of about 15.4. The composite goes to ALARM; SNS posts to the team channel through Amazon Q Developer in chat applications and an <b>OpsItem</b> opens. About 2% of the month\'s budget is gone. At this rate the remaining budget would be gone in under 6 hours.', f:function(s){ s.t = 9; s.log.push('14:09 COMPOSITE ALARM: page sent, OpsItem opened'); s.hl = 'comp'; }},
      {c:'The on-call engineer sees the deploy in the change events and <b>rolls back</b> at 14:15 (a deployment watching the same alarm could roll back by itself: Day 5, DevSecOps and deployment strategies). The error rate returns to 0.05%. The incident cost about <b>3.5%</b> of the month\'s budget.', f:function(s){ s.t = 15; s.rb = 15; s.log.push('14:15 rollback to v2.3, error rate 0.05%'); s.hl = 'err'; }},
      {p:'At 14:20 the 1-hour burn rate is still about 25. Does the page stay open for the next hour?', c:'No. The 5-minute window is clean again (burn 0.5), so the short alarm is OK and the composite returns to <b>OK</b>, five minutes after the fix. A long-window alarm alone would stay in ALARM until about 15:07, while the 15 bad minutes are still inside its hour. That is why the short window is about 1/12 of the long one.', f:function(s){ s.t = 20; s.log.push('14:20 short window OK: composite OK (long window still 25)'); s.hl = 'comp'; }},
      {c:'The other failure mode is a <b>slow leak</b>: an error rate of 0.3% is burn rate 3. It never trips 14.4, yet it would empty a full budget in 720 h / 3 = 10 days. A second pair of windows with a lower threshold, such as 3 days with 6 hours at burn rate 1, catches it as a ticket rather than a 3 a.m. page.', f:function(s){ s.log.push('lesson: pair fast windows (page) with slow windows (ticket)'); s.hl = 'leak'; }}
    ],
    render:function(s, el){
      var t = s.t, rb = s.rb, dep = s.dep;
      var err = dep ? errAt(t, rb) : BASE;
      var b5 = dep ? burn(t, rb, 5) : 0.5, b60 = dep ? burn(t, rb, 60) : 0.5;
      var u = dep ? used(t, rb) : 5000, rem = BUDGET - u, pct = rem / BUDGET * 100;
      var sA = b5 > 14.4, lA = b60 > 14.4, cA = sA && lA;
      function card(title, body, hl, border){ return '<div class="' + (s.hl === hl ? 'pop' : '') + '" style="flex:1;min-width:170px;border:' + (border || '1px solid var(--line2)') + ';border-radius:8px;padding:6px 10px;background:var(--card)"><div class="small" style="color:var(--muted)">' + title + '</div>' + body + '</div>'; }
      function gauge(name, v, on, hl){
        var w = Math.min(100, v), col = on ? 'var(--bad)' : 'var(--ok)';
        return '<div class="' + (s.hl === hl ? 'pop' : '') + '" style="margin:4px 0"><div style="display:flex;justify-content:space-between"><span><b>' + name + '</b></span><span style="color:' + col + '"><b>' + v.toFixed(1) + '</b> ' + (on ? 'ALARM' : 'OK') + '</span></div>' +
          '<div style="position:relative;background:var(--soft2);border-radius:4px;height:12px"><div style="width:' + w + '%;height:12px;border-radius:4px;background:' + col + '"></div><div style="position:absolute;left:14.4%;top:-3px;width:2px;height:18px;background:var(--ink)"></div></div></div>';
      }
      var top = '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px">' +
        card('Error rate now', '<b style="font-size:1.2rem;color:' + (err > 1 ? 'var(--bad)' : 'var(--ok)') + '">' + err + '%</b><div class="small">' + (dep ? (t >= rb ? 'v2.3 (rolled back)' : 'v2.4') : 'v2.3') + '</div>', 'err') +
        card('Error budget remaining (30 days)', '<div style="background:var(--soft2);border-radius:4px;height:12px;margin:4px 0"><div style="width:' + pct.toFixed(1) + '%;height:12px;border-radius:4px;background:' + (pct < 80 ? 'var(--warn)' : 'var(--ok)') + '"></div></div><b>' + Math.round(rem).toLocaleString('en-US') + '</b> of 30,000 bad requests (' + pct.toFixed(1) + '%)', 'budget') +
        card('Composite alarm (pages)', '<b style="font-size:1.1rem;color:' + (cA ? 'var(--bad)' : 'var(--ok)') + '">' + (cA ? 'ALARM' : 'OK') + '</b><div class="small">long AND short</div>', 'comp', cA ? '2px solid var(--bad)' : '2px solid var(--ok)') + '</div>';
      var g = '<div style="border:1px solid var(--line2);border-radius:8px;padding:6px 10px;margin-bottom:10px;background:var(--card)"><div class="small" style="color:var(--muted)">Burn rate = error rate in window / 0.1%. Black mark = threshold 14.4. Bars capped at 100.</div>' +
        gauge('1-hour window', b60, lA, 'b60') + gauge('5-minute window', b5, sA, 'b5') + '</div>';
      var W = 640, H = 90, x0 = 30, mins = 36, px = (W - x0 - 10) / mins, pts = '';
      for (var m = -10; m <= Math.min(t, 25); m++) {
        var e = dep ? (m < 0 ? BASE : errAt(m, rb)) : BASE;
        if (!dep && m > -5) break;
        var x = x0 + (m + 10) * px, y = H - 15 - (e / BAD) * (H - 30);
        pts += (pts ? ' L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1);
      }
      var chart = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;max-width:' + W + 'px" role="img" aria-label="Error rate over time">' +
        '<line x1="' + x0 + '" y1="' + (H - 15) + '" x2="' + (W - 10) + '" y2="' + (H - 15) + '" style="stroke:var(--line2)"/>' +
        '<text x="2" y="20" class="m" style="font-size:10px">10%</text><text x="2" y="' + (H - 15) + '" class="m" style="font-size:10px">0</text>' +
        [-10, 0, 10, 20].map(function(mm){ var xx = x0 + (mm + 10) * px; return '<text x="' + xx + '" y="' + (H - 2) + '" class="m" text-anchor="middle" style="font-size:10px">14:' + ('0' + (mm < 0 ? 60 + mm : mm)).slice(-2) + '</text>'; }).join('') +
        '<path d="' + pts + '" style="fill:none;stroke:var(--bad);stroke-width:2.5"/></svg>';
      var log = s.log.map(function(l, i){ return '<div class="' + (i === s.log.length - 1 ? 'pop' : '') + '" style="font-family:var(--mono);font-size:.78rem;color:' + (l.indexOf('ALARM') >= 0 && l.indexOf('OK') < 0 ? 'var(--bad)' : 'var(--muted)') + '">' + esc(l) + '</div>'; }).join('');
      el.innerHTML = top + g + '<div class="two"><div style="border:1px solid var(--line2);border-radius:8px;padding:6px 10px;background:var(--card)"><b>Error rate</b>' + chart + '</div><div style="border:1px solid var(--line2);border-radius:8px;padding:6px 10px;background:var(--card)"><b>Timeline</b><div style="margin-top:4px">' + log + '</div></div></div>';
    }
  });
})();
