/* ---------- d5s07: active/passive EKS clusters in two Regions fail over ---------- */
(function(){
  Anim('a-d5s07-eks', {
    title:'Active/passive EKS across us-east-1 and us-west-2: release, Region event, failover',
    intro:'One EKS cluster per Region. <b>Managed Argo CD</b> syncs both from one Git repository, <b>ECR replication</b> copies images to us-west-2, orders live in an <b>Aurora Global Database</b>. Press <b>Step</b>.',
    init:function(){ return {ver:'v1', imgA:'v1', imgB:'v1', runA:'v1', runB:'v1', podsA:6, podsB:2, aDown:false, dns:'A', dbA:'writer', dbB:'reader', pv:'', note:'Steady state: us-east-1 active with 6 pods, us-west-2 passive with 2 pods', warn:false, hl:''}; },
    steps:[
      {c:'Both clusters run the same manifests from Git. Route 53 failover records point to each Region\'s load balancer, with health checks. The passive cluster runs a <b>small replica count</b> (a warm standby) so it is proven to work every day.', f:function(s){ s.hl = 'git'; }},
      {p:'Predict: CI pushes image <b>v2</b> to the ECR registry in us-east-1. Without a replication rule, what would the us-west-2 pods do at failover time?', c:'They would try to <b>pull v2 from us-east-1</b>, which fails if that Region is impaired, leaving pods stuck pulling images. The <b>ECR replication rule</b> copies v2 to us-west-2 on push, so the image is local before it is needed.', f:function(s){ s.imgA = 'v2'; s.imgB = 'v2'; s.note = 'Image v2 replicated to the us-west-2 registry'; s.hl = 'ecr'; }},
      {c:'The team merges the manifest change to v2. <b>Argo CD</b> reconciles both clusters to the same Git state, so us-west-2 runs exactly what us-east-1 runs: no drift, no manual kubectl in the standby.', f:function(s){ s.ver = 'v2'; s.runA = 'v2'; s.runB = 'v2'; s.note = 'Both clusters reconciled to v2 from Git'; s.hl = 'git'; }},
      {c:'<b>us-east-1 has a Regional event.</b> The load balancer health checks fail and the incident lead starts the <b>Region switch plan</b> from us-west-2. Its first step, the <b>EKS resource scaling</b> block, grows the standby from 2 to 6 pods (100% of the source peak) and waits for them.', f:function(s){ s.aDown = true; s.podsB = 6; s.warn = true; s.note = 'us-east-1 impaired; us-west-2 scaled to 6 pods'; s.hl = 'B'; }},
      {p:'Predict: one reporting pod wrote files to an <b>EBS persistent volume</b> in us-east-1. Is that data in us-west-2 now?', c:'<b>Only as of the last AWS Backup for EKS copy.</b> EBS volumes are AZ-scoped and nothing replicates them across Regions continuously. The composite recovery point (cluster state plus volumes) copied cross-Region gives an RPO equal to the backup schedule. Order data is different: it is in Aurora, and the plan\'s Aurora Global Database block <b>fails over</b> with an RPO of seconds.', f:function(s){ s.dbB = 'writer'; s.dbA = 'unreachable'; s.pv = 'Reporting volume: restored from last cross-Region backup copy'; s.note = 'Aurora secondary in us-west-2 promoted to writer'; s.hl = 'db'; }},
      {c:'The plan\'s <b>Route 53 health check</b> block marks us-east-1 unhealthy and us-west-2 healthy, a data plane change, so DNS answers with the us-west-2 load balancer. Users reach v2 in us-west-2. Global Accelerator endpoint groups would achieve the same without waiting for DNS caches.', f:function(s){ s.dns = 'B'; s.warn = false; s.note = 'Traffic served from us-west-2'; s.hl = 'dns'; }},
      {c:'When us-east-1 recovers, Argo CD reconciles its cluster back to the Git state automatically; the team rebuilds the Aurora secondary there and later runs the plan gracefully to move back. Nothing in either cluster had to be restored by hand, because <b>nothing in them was unique</b>.', f:function(s){ s.aDown = false; s.podsA = 2; s.dbA = 'reader'; s.note = 'us-east-1 back as the passive Region, in sync with Git'; s.hl = 'A'; }}
    ],
    render:function(s, el){
      var top = '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">' +
        '<div class="' + (s.hl === 'git' ? 'pop' : '') + '" style="flex:1;min-width:200px;padding:6px 10px;border-radius:8px;background:var(--soft2);font-size:.86rem">Git repo: manifests at <b>' + s.ver + '</b> &rarr; managed Argo CD syncs both clusters</div>' +
        '<div class="' + (s.hl === 'dns' ? 'pop' : '') + '" style="flex:1;min-width:200px;padding:6px 10px;border-radius:8px;background:var(--soft2);font-size:.86rem">Users &rarr; Route 53 failover record &rarr; <b>' + (s.dns === 'A' ? 'us-east-1 ALB' : 'us-west-2 ALB') + '</b>' + (s.aDown && s.dns === 'A' ? ' <span style="color:var(--bad)">(failing)</span>' : '') + '</div></div>';
      function pods(n, ver, down){
        var h = '';
        for (var i = 0; i < 6; i++) {
          var on = i < n && !down;
          h += '<div style="width:34px;height:26px;border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:.72rem;font-weight:600;' + (on ? 'background:#ED7100;color:#fff' : 'border:1px dashed var(--line2);color:var(--muted)') + '">' + (on ? ver : '') + '</div>';
        }
        return '<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px">' + h + '</div>';
      }
      function region(id, name){
        var down = id === 'A' && s.aDown, active = s.dns === id && !down;
        var bord = down ? 'var(--bad)' : (active ? 'var(--ok)' : 'var(--line2)');
        var img = id === 'A' ? s.imgA : s.imgB, run = id === 'A' ? s.runA : s.runB, n = id === 'A' ? s.podsA : s.podsB, db = id === 'A' ? s.dbA : s.dbB;
        return '<div class="' + (s.hl === id ? 'pop' : '') + '" style="flex:1;min-width:230px;border:2px solid ' + bord + ';border-radius:10px;padding:8px 10px;' + (down ? 'background:var(--tint-r)' : '') + '">' +
          '<div style="font-weight:700">' + name + ' <span class="small" style="color:' + (down ? 'var(--bad)' : 'var(--muted)') + '">' + (down ? 'REGIONAL EVENT' : (active ? 'active' : 'passive')) + '</span></div>' +
          '<div class="small" style="margin-top:6px">EKS cluster: ' + (down ? 'unreachable' : n + ' pods') + '</div>' + pods(n, run, down) +
          '<div class="' + (s.hl === 'ecr' ? 'pop' : '') + '" style="margin-top:8px;padding:3px 8px;border-radius:6px;color:#fff;background:#ED7100;font-size:.82rem">ECR: images up to ' + img + (id === 'B' ? ' (replicated)' : '') + '</div>' +
          '<div class="' + (s.hl === 'db' ? 'pop' : '') + '" style="margin-top:6px;padding:3px 8px;border-radius:6px;color:#fff;background:#527FFF;font-size:.82rem">Aurora Global Database: ' + db + '</div>' +
          (id === 'B' && s.pv ? '<div class="small" style="margin-top:6px;color:var(--warn)">' + esc(s.pv) + '</div>' : '') + '</div>';
      }
      var note = '<div class="pop" style="margin-top:8px;padding:6px 10px;border-radius:8px;border:1px solid var(--line2);background:' + (s.warn ? 'var(--tint-y)' : 'var(--tint-g)') + ';font-size:.86rem"><b>' + esc(s.note) + '</b></div>';
      el.innerHTML = top + '<div style="display:flex;gap:10px;flex-wrap:wrap">' + region('A', 'us-east-1') + region('B', 'us-west-2') + '</div>' + note;
    }
  });
})();
