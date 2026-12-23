/* ---------- d5s01: from 12 discovered servers to 3 waves ---------- */
(function(){
  // id, label, os, cpu, x, y (graph view)
  var SV = [
    ['web1','web-01','Linux','38%',60,70], ['web2','web-02','Linux','35%',60,150], ['app1','app-01','Linux','52%',200,110],
    ['oapp','ord-app-01','Windows','47%',340,110], ['odb','ord-db-01','Win, SQL Server','61%',490,110], ['promo','promo-01','Linux','22%',490,30],
    ['rpt','rpt-01','Windows','18%',640,170], ['file','file-01','Windows','12%',790,170], ['acq','rds-acq','RDS (other AWS account)','30%',790,90],
    ['wiki','wiki-01','Linux','3%',120,250], ['hr','hr-01','Windows','9%',300,250], ['plc','plc-01','AIX, special hardware','25%',640,250]
  ];
  // from, to, kind: c = chatty synchronous, b = batch / file (latency tolerant)
  var ED = [['web1','app1','c'],['web2','app1','c'],['app1','oapp','c'],['oapp','odb','c'],['promo','odb','c'],['rpt','odb','b'],['rpt','file','b'],['plc','rpt','b'],['acq','rpt','b']];
  var APPS = [
    ['store','Storefront',['web1','web2','app1'],'Rehost','#ED7100'],
    ['orders','Orders',['oapp','odb'],'Replatform','#527FFF'],
    ['promo','Promotions',['promo'],'Refactor','#01A88D'],
    ['rpt','Reporting',['rpt'],'Rehost','#ED7100'],
    ['file','Shared files',['file'],'Replatform','#527FFF'],
    ['acq','Acquired analytics',['acq'],'Relocate','#8C4FFF'],
    ['wiki','Wiki',['wiki'],'Retire','#7f7f7f'],
    ['hr','HR payroll',['hr'],'Repurchase','#E7157B'],
    ['plc','Plant control',['plc'],'Retain','#DD344C']
  ];
  var WAVES = [['Wave 1 (pilot)',['rpt','file','acq']],['Wave 2',['store','orders']],['Wave 3',['promo']],['Not migrated',['wiki','hr','plc']]];
  function appOf(id){ for (var i = 0; i < APPS.length; i++) if (APPS[i][2].indexOf(id) >= 0) return APPS[i]; return null; }
  Anim('a-d5s01-waves', {
    title:'From 12 discovered servers to dependency-aware waves',
    intro:'A company must leave its data center. The AWS Transform discovery tool has collected the 12 servers below. Watch the inventory become applications, a strategy per application, and waves. Press <b>Step</b>.',
    init:function(){ return {edges:false, apps:false, rs:{}, waves:false, hl:'', note:''}; },
    steps:[
      {c:'<b>Inventory.</b> Discovery reads vCenter and the servers: OS, size and average utilization. On its own this is a flat list; it says nothing about which servers belong together.', f:function(s){ s.hl = 'inv'; s.note = '12 servers, utilization averaged over the discovery period'; }},
      {c:'<b>Connections.</b> Process-level network data adds the edges. <b>Solid</b> lines are chatty synchronous calls (thousands per minute); <b>dashed</b> lines are nightly batch reads and file drops. wiki-01 and hr-01 have no inbound connections at all.', f:function(s){ s.edges = true; s.hl = 'edges'; s.note = 'solid = chatty, dashed = batch or file'; }},
      {c:'<b>Applications.</b> The planner groups servers into applications and application owners confirm them in a survey: web-01, web-02 and app-01 are the Storefront; ord-app-01 and ord-db-01 are Orders. A strategy is chosen per <b>application</b>, not per server.', f:function(s){ s.apps = true; s.hl = 'apps'; s.note = '9 applications'; }},
      {p:'wiki-01 averages 3% CPU and has had no inbound connections for 90 days. Which R?', c:'<b>Retire.</b> Under 5% average utilization is the AWS "zombie" signal, and no inbound connections for 90 days confirms nobody uses it. Retiring before wave 1 shrinks scope. In the same pass: <b>HR payroll</b> moves to a SaaS product (<b>repurchase</b>), and <b>Plant control</b> runs on special AIX hardware tied to the factory floor (<b>retain</b>).', f:function(s){ s.rs.wiki = 1; s.rs.hr = 1; s.rs.plc = 1; s.hl = 'r1'; s.note = 'retire, repurchase, retain decided first'; }},
      {c:'<b>The rest.</b> Storefront and Reporting: <b>rehost</b> to EC2. Orders: <b>replatform</b> the SQL Server database to RDS for SQL Server. Shared files: <b>replatform</b> to FSx (Day 2, DataSync). The analytics database already sits in RDS in an acquired company\'s AWS account: <b>relocate</b> it into the landing zone, no change. Promotions has a funded rewrite to serverless: <b>refactor</b>, but after the move.', f:function(s){ for (var i = 0; i < APPS.length; i++) s.rs[APPS[i][0]] = 1; s.hl = 'r2'; s.note = 'every application has one of the 7 Rs'; }},
      {p:'To keep wave 1 small, could the Storefront move in wave 1 and Orders a month later?', c:'<b>No.</b> app-01 calls ord-app-01, and ord-app-01 calls ord-db-01, thousands of times a minute. Split across waves, every one of those calls crosses the WAN for a month: latency multiplies and the link becomes a single point of failure. Chatty tiers form one <b>move group</b> and go in the <b>same wave</b>.', f:function(s){ s.hl = 'move'; s.note = 'Storefront + Orders = one move group'; }},
      {c:'<b>Waves.</b> <b>Wave 1 (pilot)</b>: Reporting, Shared files and the relocated analytics DB; they are low risk, and their links to ord-db-01 and plc-01 are nightly batch reads that tolerate the hybrid link for a few weeks. <b>Wave 2</b>: Storefront and Orders together. <b>Wave 3</b>: Promotions, refactored once Orders runs in AWS. Plant control stays and reaches Reporting over Direct Connect.', f:function(s){ s.waves = true; s.hl = 'waves'; s.note = 'pilot first, chatty groups together, refactor last'; }}
    ],
    render:function(s, el){
      var pos = {};
      SV.forEach(function(v){ pos[v[0]] = [v[4], v[5]]; });
      if (s.waves){
        WAVES.forEach(function(w, wi){
          var y = 70;
          w[1].forEach(function(aid){
            APPS.forEach(function(a){ if (a[0] === aid) a[2].forEach(function(sid){ pos[sid] = [40 + wi * 225, y]; y += 52; }); });
          });
        });
      }
      var svg = '<svg viewBox="0 0 900 ' + (s.waves ? 330 : 300) + '" style="width:100%;height:auto">';
      if (s.waves){
        WAVES.forEach(function(w, wi){
          svg += '<rect x="' + (20 + wi * 225) + '" y="20" width="210" height="300" rx="10" fill="var(--soft)" stroke="var(--line2)"' + (wi === 3 ? ' stroke-dasharray="5 4"' : '') + '/>' +
            '<text x="' + (125 + wi * 225) + '" y="44" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">' + w[0] + '</text>';
        });
      }
      if (s.edges && !s.waves){
        ED.forEach(function(e){
          var a = pos[e[0]], b = pos[e[1]];
          var hot = s.hl === 'move' && (e[2] === 'c') && ['web1','web2','app1','oapp','odb'].indexOf(e[0]) >= 0;
          svg += '<line x1="' + (a[0] + 50) + '" y1="' + (a[1] + 16) + '" x2="' + (b[0] + 50) + '" y2="' + (b[1] + 16) + '" stroke="' + (hot ? 'var(--bad)' : 'var(--muted)') + '" stroke-width="' + (e[2] === 'c' ? (hot ? 4 : 2.5) : 1.5) + '"' + (e[2] === 'b' ? ' stroke-dasharray="6 4"' : '') + '/>';
        });
      }
      SV.forEach(function(v){
        var p = pos[v[0]], a = appOf(v[0]);
        var col = s.apps && a ? a[4] : 'var(--muted)';
        var r = s.rs[a ? a[0] : ''] ? a[3] : '';
        var w = s.waves ? 190 : 100;
        var cls = (s.hl === 'edges' && (v[0] === 'wiki' || v[0] === 'hr')) || (s.hl === 'r1' && ['wiki','hr','plc'].indexOf(v[0]) >= 0) ? ' class="pop"' : '';
        svg += '<g' + cls + '><rect x="' + p[0] + '" y="' + p[1] + '" width="' + w + '" height="34" rx="6" fill="var(--card)" stroke="' + col + '" stroke-width="' + (s.apps ? 2.5 : 1.2) + '"/>' +
          '<text x="' + (p[0] + 6) + '" y="' + (p[1] + 14) + '" font-size="11" font-weight="700" fill="var(--ink)">' + v[1] + '</text>' +
          '<text x="' + (p[0] + 6) + '" y="' + (p[1] + 28) + '" font-size="9.5" fill="var(--muted)">' + (s.waves && a ? esc(a[1]) : 'CPU ' + v[3]) + '</text>';
        if (r) svg += '<rect x="' + (p[0] + w - 66) + '" y="' + (p[1] + 4) + '" width="62" height="16" rx="8" fill="' + a[4] + '"/><text x="' + (p[0] + w - 35) + '" y="' + (p[1] + 16) + '" text-anchor="middle" font-size="9.5" fill="#fff">' + r + '</text>';
        svg += '</g>';
      });
      svg += '</svg>';
      var legend = '';
      if (s.apps && !s.waves){
        legend = '<div class="small" style="display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:4px">' + APPS.map(function(a){
          return '<span><i style="display:inline-block;width:10px;height:10px;border-radius:2px;background:' + a[4] + ';margin-right:4px"></i>' + esc(a[1]) + ' (' + a[2].length + ')</span>';
        }).join('') + '</div>';
      }
      var tbl = '';
      if (!s.edges){
        tbl = '<div class="tw" style="margin-top:6px"><table class="t"><tr><th>Server</th><th>OS</th><th>Avg CPU</th></tr>' + SV.map(function(v){ return '<tr><td>' + v[1] + '</td><td>' + esc(v[2]) + '</td><td>' + v[3] + '</td></tr>'; }).join('') + '</table></div>';
      }
      el.innerHTML = '<div class="' + (s.hl === 'waves' || s.hl === 'apps' ? 'pop' : '') + '">' + svg + '</div>' + legend + tbl +
        '<div class="small" style="margin-top:6px;border:1px solid var(--line2);border-radius:8px;padding:5px 9px;background:var(--soft2)"><b>Now:</b> ' + esc(s.note || 'nothing yet') + '</div>';
    }
  });
})();
