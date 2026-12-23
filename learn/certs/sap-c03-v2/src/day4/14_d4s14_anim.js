/* ---------- d4s14: from raw usage lines to a showback dashboard, with an anomaly alert ---------- */
(function(){
  Anim('a-d4s14-flow', {
    title:'From raw usage lines to a showback dashboard per team',
    intro:'Five illustrative line items for one month (total $9,000) in an organization with a payments account, a shared apps account and a shared network account. Goal: give every dollar a team. Press <b>Step</b>.',
    init:function(){ return {stage:0, tags:false, cc:false, split:false, cur:false, dash:false, anom:false, act:false, hl:''}; },
    steps:[
      {c:'<b>Raw usage.</b> Each line item has an account ID, a service and a cost. The payments account is single-team, but the shared accounts mix teams, and Support is billed to the payer. Nothing maps to a team yet: <b>0% allocated</b>.', f:function(s){ s.stage = 1; s.hl = 'rows'; }},
      {p:'The management account activates the cost allocation tag key CostCenter. The S3 bucket is tagged costcenter=Search (lower case). Will its $600 count for Search?', c:'<b>No.</b> Tag keys are case sensitive: <b>user:CostCenter</b> and <b>user:costcenter</b> are two different columns. Only the EC2 line ($2,500) now carries CostCenter=Search. The tag applies from activation onward; <b>backfill</b> can re-apply it to up to 12 earlier months.', f:function(s){ s.stage = 2; s.tags = true; s.hl = 'tags'; }},
      {c:'<b>Cost Category "Team".</b> Rule 1: account payments-prod &rarr; Payments. Rule 2: tag CostCenter = Search &rarr; Search. Rule 3 rescues the typo: tag costcenter = Search &rarr; Search (fix the tag at the source with a tag policy too). Everything else gets the <b>default value</b> Shared.', f:function(s){ s.stage = 3; s.cc = true; s.hl = 'cc'; }},
      {c:'<b>Split charge rule.</b> Source: Shared ($1,900 of network and Support). Targets: Payments and Search, <b>proportional</b> to their own spend ($4,000 and $3,100). Payments gets about $1,070 and Search about $830. Allocation is now <b>100%</b>.', f:function(s){ s.stage = 4; s.split = true; s.hl = 'split'; }},
      {c:'<b>CUR 2.0 via Data Exports.</b> Each row now carries the tag and Cost Category columns, plus the split charge allocations, delivered to S3 for Athena or a dashboard. Cost Explorer and Budgets read the same Cost Category as a dimension.', f:function(s){ s.stage = 5; s.cur = true; s.hl = 'cur'; }},
      {c:'<b>Showback dashboard.</b> Payments $5,070 and Search $3,930 (net amortized, so Savings Plans are spread fairly). Teams see their numbers; once they trust them, finance can switch to <b>chargeback</b>.', f:function(s){ s.stage = 6; s.dash = true; s.hl = 'dash'; }},
      {p:'On day 18 Search launches GPU instances by mistake: +$1,200 per day. Both teams are still far under their monthly cost budgets. Which control notices first?', c:'<b>Cost Anomaly Detection.</b> An AWS managed monitor on the Team Cost Category sees Search deviate from its learned pattern at a daily run (about 3 runs a day, up to 24 hours lag) and sends an SNS alert with ranked root causes. The actual-cost budget alert would fire only near the limit.', f:function(s){ s.stage = 7; s.anom = true; s.hl = 'anom'; }},
      {c:'<b>Response.</b> Anomaly Detection only alerts. To act automatically, a <b>Budgets action</b> on the Search budget can apply an <b>SCP</b> that denies new GPU launches in the shared apps account, automatically or after approval. Spend already incurred stays on the bill.', f:function(s){ s.stage = 8; s.act = true; s.hl = 'act'; }}
    ],
    render:function(s, el){
      var stages = ['Usage', 'Tags', 'Cost Categories', 'Split charges', 'CUR 2.0', 'Dashboard', 'Anomaly'];
      var bar = '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">' + stages.map(function(n, i){
        var on = s.stage >= i + 1;
        return '<span style="padding:4px 9px;border-radius:12px;font-size:.8rem;border:1px solid var(--line2);' + (on ? 'background:#E7157B;color:#fff;border-color:#E7157B' : 'color:var(--muted)') + '">' + (i + 1) + ' ' + n + '</span>';
      }).join('') + '</div>';
      var rows = [
        {a:'payments-prod', sv:'EC2', tag:'', c:4000, team:'Payments'},
        {a:'shared-apps', sv:'EC2', tag:'CostCenter=Search', c:2500, team:'Search'},
        {a:'shared-apps', sv:'S3', tag:'costcenter=Search', c:600, team:'Search'},
        {a:'network', sv:'NAT gateway, Transit Gateway', tag:'', c:1500, team:'Shared'},
        {a:'payer', sv:'Support', tag:'', c:400, team:'Shared'}
      ];
      var alloc = 0;
      var tbl = '<div class="tw ' + (s.hl === 'tags' || s.hl === 'cc' || s.hl === 'rows' ? 'pop' : '') + '"><table class="t" style="font-size:.82rem;margin:0"><tr><th>Account</th><th>Service</th><th>Tag (activated)</th><th>Team (Cost Category)</th><th>Cost</th></tr>' +
        rows.map(function(r){
          var tagTxt = s.tags ? (r.tag ? r.tag : '-') : '<span style="color:var(--muted)">not in bill yet</span>';
          var team = '-';
          if (s.cc) { team = r.team; }
          else if (s.tags && r.tag === 'CostCenter=Search') { team = 'Search (by tag)'; }
          if (team !== '-' && team !== 'Shared') alloc += r.c;
          if (s.split && team === 'Shared') { alloc += r.c; team = 'Shared &rarr; split'; }
          var bg = team === '-' ? '' : (team.indexOf('Shared') === 0 ? 'background:var(--tint-y)' : 'background:var(--tint-g)');
          return '<tr><td>' + r.a + '</td><td>' + r.sv + '</td><td>' + tagTxt + '</td><td style="' + bg + '">' + team + '</td><td>$' + r.c.toLocaleString('en-US') + '</td></tr>';
        }).join('') + '</table></div>';
      var pct = Math.round(alloc / 9000 * 100);
      var cov = '<div style="margin:8px 0;font-size:.88rem"><b>Allocation coverage:</b> ' + pct + '% <span style="display:inline-block;vertical-align:middle;width:180px;height:10px;border-radius:5px;background:var(--soft2);margin-left:6px"><span style="display:block;height:10px;border-radius:5px;width:' + pct + '%;background:var(--ok)"></span></span></div>';
      var split = '';
      if (s.split) {
        split = '<div class="' + (s.hl === 'split' ? 'pop' : '') + '" style="border:1px solid var(--line2);border-radius:8px;padding:6px 10px;margin:6px 0;font-size:.85rem;background:var(--card)"><b>Split charge (proportional):</b> Shared $1,900 &rarr; Payments 4,000/7,100 = 56% ($1,070) and Search 3,100/7,100 = 44% ($830)</div>';
      }
      var cur = '';
      if (s.cur) {
        cur = '<div class="' + (s.hl === 'cur' ? 'pop' : '') + '" style="border:1px dashed var(--line2);border-radius:8px;padding:6px 10px;margin:6px 0;font-size:.8rem;font-family:monospace;background:var(--soft)">CUR 2.0 row (simplified): account=shared-apps | product=EC2 | tags {user:CostCenter = Search} | cost categories {Team = Search} | cost=2500.00</div>';
      }
      var dash = '';
      if (s.dash) {
        var pay = 5070, sea = 3930 + (s.anom ? 1200 : 0), mx = 6500;
        var b = function(name, v, col, extra){ return '<div style="display:flex;align-items:center;gap:8px;margin:4px 0"><span style="width:80px;font-size:.85rem">' + name + '</span><span style="display:inline-block;height:16px;border-radius:4px;width:' + Math.round(v / mx * 260) + 'px;background:' + col + '"></span><span style="font-size:.85rem">$' + v.toLocaleString('en-US') + (extra || '') + '</span></div>'; };
        dash = '<div class="' + (s.hl === 'dash' ? 'pop' : '') + '" style="border:1px solid var(--line2);border-radius:8px;padding:8px 10px;margin:6px 0;background:var(--card)"><div style="font-weight:700;margin-bottom:4px">Showback: cost by Team (this month)</div>' +
          b('Payments', pay, '#527FFF') + b('Search', sea, s.anom ? '#DD344C' : '#01A88D', s.anom ? ' (incl. day-18 spike)' : '') + '</div>';
      }
      var al = '';
      if (s.anom) {
        al = '<div class="' + (s.hl === 'anom' ? 'flash' : '') + '" style="border:2px solid var(--bad);border-radius:8px;padding:8px 10px;margin:6px 0;background:var(--tint-r);font-size:.86rem"><b>Cost anomaly detected</b> - monitor: AWS managed, dimension Cost Category Team, value Search. Impact about +$1,200 per day. Root causes (ranked): service EC2, account shared-apps, Region us-east-1, usage type GPU instance hours.</div>';
      }
      var ac = '';
      if (s.act) {
        ac = '<div class="pop" style="border:1px solid var(--ok);border-radius:8px;padding:8px 10px;margin:6px 0;background:var(--tint-g);font-size:.86rem"><b>Budgets action (after approval):</b> attach SCP "DenyGpuRunInstances" to the shared-apps account. Notify the owner from the Owner tag.</div>';
      }
      el.innerHTML = bar + tbl + cov + split + cur + dash + al + ac + '<div class="small" style="color:var(--muted)">Illustrative amounts.</div>';
    }
  });
})();
