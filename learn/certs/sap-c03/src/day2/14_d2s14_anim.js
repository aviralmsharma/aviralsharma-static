/* ---------- d2s14: a new CVE, found by Inspector and fixed by Patch Manager ---------- */
(function(){
  var STAGES = [
    {t:'CVE published', d:'openssl, fix released'},
    {t:'Inspector', d:'rescan, finding'},
    {t:'EventBridge', d:'Inspector2 Finding'},
    {t:'Baseline', d:'is the fix approved?'},
    {t:'Install', d:'patch policy schedule'},
    {t:'Closed loop', d:'Compliant, finding Closed'}
  ];
  var NODES = ['web-1', 'web-2', 'web-3', 'api-1', 'api-2', 'batch-1'];
  var HIT = {'web-1':1, 'web-2':1, 'api-1':1};
  Anim('a-d2s14-loop', {
    title:'From a new CVE to green compliance',
    intro:'Account <b>prod-shop</b>, one Region: six Amazon Linux 2023 instances managed by SSM. Inspector runs in hybrid mode from the delegated administrator. A Quick Setup <b>patch policy</b> scans daily at 01:00 UTC and installs on Sunday at 02:00 UTC with the <b>predefined baseline</b>. Press <b>Step</b>.',
    init:function(){ return {st:-1, cve:false, find:null, routed:false, base:'Predefined (7-day delay)', comp:null, fixed:false, ev:[]}; },
    steps:[
      {c:'On Tuesday a critical CVE in <code>openssl</code> is published, and Amazon Linux publishes a fixed package the same day. Nothing on the instances has changed yet.', f:function(s){ s.st = 0; s.cve = true; s.ev.push({t:'Tuesday: CVE published, fixed openssl package released', c:'n'}); }},
      {p:'Inspector has no scan schedule here. Will these instances be checked before their next software change?', c:'Yes. When the CVE enters the Inspector database, Inspector re-evaluates the software inventory it already holds. Three instances run the vulnerable <code>openssl</code>: three <b>Active</b> findings, severity <b>CRITICAL</b>, <code>fixAvailable: YES</code>. The Inspector score is adjusted for network reachability.', f:function(s){ s.st = 1; s.find = 'Active'; s.ev.push({t:'Inspector2 Finding x3: CRITICAL, fixAvailable YES', c:'r'}); }},
      {c:'An <b>EventBridge</b> rule matches <code>Inspector2 Finding</code> with severity CRITICAL and <code>fixAvailable</code> YES. It opens a ticket for the owning team through SNS. The same findings reach Security Hub in the Security Tooling account.', f:function(s){ s.st = 2; s.routed = true; s.ev.push({t:'EventBridge rule matched: ticket opened for team shop', c:'n'}); }},
      {p:'Wednesday 01:00 UTC: the patch policy runs Scan with the predefined baseline. What does patch compliance show for web-1, web-2 and api-1?', c:'<b>Compliant</b>. Scan reports only <b>approved</b> missing patches, and the predefined baseline approves security patches 7 days after release. The fix is 1 day old, so it does not count. Compliant here does not mean safe: Inspector still shows Active findings.', f:function(s){ s.st = 3; s.comp = 'gap'; s.ev.push({t:'Scan (predefined baseline): all 6 Compliant - gap!', c:'r'}); }},
      {c:'The platform team switches the policy to a <b>custom baseline</b>: approve Critical and Important security patches after <b>0 days</b>, everything else after 7. Quick Setup picks up the baseline change within an hour. The next Scan marks the three instances <b>Non-Compliant</b> with <code>openssl</code> Missing.', f:function(s){ s.st = 3; s.base = 'Custom (security 0 days)'; s.comp = 'non'; s.ev.push({t:'Scan (custom baseline): 3 Non-Compliant, openssl Missing', c:'r'}); }},
      {c:'Sunday 02:00 UTC: the patch policy runs <code>AWS-RunPatchBaseline</code> <b>Install</b> with rate control (a share of nodes at a time, stop at the error threshold). It installs the approved package and reboots the nodes because RebootIfNeeded is set.', f:function(s){ s.st = 4; s.fixed = true; s.ev.push({t:'Install + RebootIfNeeded: openssl updated on 3 nodes', c:'g'}); }},
      {p:'Who closes the Inspector findings: Patch Manager, the ticket, or something else?', c:'Inspector itself. The new package version appears in the SSM inventory, Inspector re-evaluates and marks the findings <b>Closed</b>. Patch compliance is <b>Compliant</b> for all six nodes. If the vulnerable version came back within 7 days, Inspector would reopen the finding.', f:function(s){ s.st = 5; s.find = 'Closed'; s.comp = 'ok'; s.ev.push({t:'Inventory updated: findings Closed, all 6 Compliant', c:'g'}); }}
    ],
    render:function(s, el){
      var pipe = STAGES.map(function(x, i){
        var on = i <= s.st, cur = i === s.st;
        var st = on ? 'background:var(--tint-p);border:1.5px solid var(--accent)' : 'background:var(--card);border:1px solid var(--line2);opacity:.6';
        return '<div class="' + (cur ? 'pop' : '') + '" style="flex:1;min-width:96px;' + st + ';border-radius:8px;padding:6px 8px;font-size:.78rem"><b>' + x.t + '</b><div class="small" style="color:var(--muted)">' + x.d + '</div></div>';
      }).join('<div style="align-self:center;color:var(--muted)">&rarr;</div>');
      var fleet = NODES.map(function(n){
        var hit = !!HIT[n];
        var vuln = s.cve && hit && !s.fixed;
        var f = hit && s.find ? (s.find === 'Closed' ? 'finding Closed' : 'finding Active') : (s.find ? 'no finding' : '-');
        var pc = s.comp === null ? 'not scanned' : (s.comp === 'non' && hit ? 'Non-Compliant' : 'Compliant');
        var pcCol = pc === 'Non-Compliant' ? 'var(--bad)' : (pc === 'Compliant' ? (s.comp === 'gap' && hit ? 'var(--warn)' : 'var(--ok)') : 'var(--muted)');
        var bg = vuln ? 'var(--tint-r)' : (s.fixed && hit ? 'var(--tint-g)' : 'var(--card)');
        return '<div class="' + (hit && s.st >= 1 ? 'flash' : '') + '" style="background:' + bg + ';border:1px solid var(--line2);border-radius:8px;padding:6px 8px;font-size:.78rem">' +
          '<b>' + n + '</b><div style="color:var(--muted)">openssl: ' + (hit ? (s.fixed ? 'fixed' : 'vulnerable') : 'not affected') + '</div>' +
          '<div style="color:' + (vuln ? 'var(--bad)' : 'var(--muted)') + '">Inspector: ' + f + '</div>' +
          '<div style="color:' + pcCol + '">Patch: ' + pc + '</div></div>';
      }).join('');
      var badge = s.comp === 'ok' ? '<span class="chip flash" style="background:var(--tint-g);color:var(--ok)">Compliant and not vulnerable</span>' :
        s.comp === 'gap' ? '<span class="chip flash" style="background:var(--tint-y);color:var(--warn)">Compliant but vulnerable</span>' :
        s.comp === 'non' ? '<span class="chip flash" style="background:var(--tint-r);color:var(--bad)">3 Non-Compliant</span>' : '<span class="chip">no scan yet</span>';
      var col = {g:'var(--ok)', r:'var(--bad)', n:'var(--muted)'};
      var log = s.ev.length ? s.ev.map(function(e, i){ return '<div class="' + (i === s.ev.length - 1 ? 'pop' : '') + '" style="font-family:var(--mono);font-size:.76rem;color:' + col[e.c] + '">' + esc(e.t) + '</div>'; }).join('') : '<div class="small" style="color:var(--muted)">no events yet</div>';
      el.innerHTML = '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">' + pipe + '</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px"><b>Fleet in prod-shop</b><span class="small" style="color:var(--muted)">Baseline: ' + esc(s.base) + (s.routed ? ' &middot; ticket open' : '') + '</span>' + badge + '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px;margin-bottom:10px">' + fleet + '</div>' +
        '<div style="background:var(--card);border:1px solid var(--line2);border-radius:10px;padding:10px"><b>Event log</b><div style="margin-top:6px">' + log + '</div></div>';
    }
  });
})();
