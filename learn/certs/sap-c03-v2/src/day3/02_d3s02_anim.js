/* ---------- d3s02: load spike on EKS - HPA adds pods, pods go Pending, Karpenter adds a node, pods schedule ---------- */
(function(){
  Anim('a-d3s02-spike', {
    title:'A load spike on EKS: who scales what',
    intro:'Deployment <b>web</b> runs 4 replicas on 2 nodes. Each node has room for <b>3</b> web pods (by CPU requests). HPA targets <b>50% average CPU</b>, min 4, max 12. Karpenter has a NodePool that allows several c and m instance types, On-Demand or Spot. Press <b>Step</b>.',
    init:function(){
      return {cpu:45, traffic:'normal', desired:4, nodes:[{n:'node-a', t:'m7g.xlarge', cap:3, pods:2, st:'ready'}, {n:'node-b', t:'m7g.xlarge', cap:3, pods:2, st:'ready'}], pending:0, hl:'', hpa:'4 replicas, CPU 45% vs target 50%: no change', karp:'Idle: no unschedulable pods'};
    },
    steps:[
      {c:'Traffic triples. Average CPU across the 4 pods climbs to <b>90%</b>. Nothing has scaled yet: HPA acts on its next metrics check, and the Metrics Server is where it reads CPU from.', f:function(s){ s.traffic = 'spike'; s.cpu = 90; s.hpa = 'Reads 90% vs target 50%'; s.hl = 'metric'; }},
      {c:'<b>HPA</b> raises the replica count roughly in proportion to how far the metric is above target: 4 pods at 90% against 50% means about <b>8 pods</b>. It changes the Deployment, nothing else.', f:function(s){ s.desired = 8; s.hpa = 'Desired replicas 4 &rarr; 8'; s.hl = 'hpa'; }},
      {p:'The scheduler must place 4 new pods. The two nodes have room for 6 web pods in total and 4 are already running. What happens to the new pods?', c:'Two pods fit (one per node). The other <b>2 stay Pending</b> with the reason "Insufficient cpu". HPA has done its job; it never adds nodes. Without a node scaler these pods would wait forever.', f:function(s){ s.nodes[0].pods = 3; s.nodes[1].pods = 3; s.pending = 2; s.hl = 'pending'; s.karp = 'Sees 2 unschedulable pods'; }},
      {c:'<b>Karpenter</b> watches for unschedulable pods. It adds up their CPU, memory and constraints (architecture, zone, capacity type), picks an instance type the NodePool allows that fits them, here a Spot <b>c7g.xlarge</b>, and launches it directly. No Auto Scaling group is resized.', f:function(s){ s.nodes.push({n:'node-c', t:'c7g.xlarge (Spot)', cap:3, pods:0, st:'launching'}); s.karp = 'Launching c7g.xlarge for 2 pods'; s.hl = 'karp'; }},
      {c:'The instance boots and joins the cluster, typically in under a minute. The node turns <b>Ready</b>, the scheduler binds the 2 Pending pods to it, and average CPU across 8 pods falls back to about <b>45%</b>.', f:function(s){ s.nodes[2].st = 'ready'; s.nodes[2].pods = 2; s.pending = 0; s.cpu = 45; s.hpa = '8 replicas, CPU 45%: stable'; s.karp = 'Idle'; s.hl = 'nodec'; }},
      {p:'At night traffic falls to a quarter. HPA scales back to its minimum of 4 pods. What should happen to the nodes?', c:'HPA removes 4 pods, leaving pods spread thinly over 3 nodes. Karpenter (and EKS Auto Mode, which is built on it) <b>consolidates</b>: it sees the remaining pods fit on fewer nodes, drains the underused node within disruption limits, and terminates it. You stop paying for it.', f:function(s){ s.traffic = 'low'; s.cpu = 30; s.desired = 4; s.nodes[0].pods = 2; s.nodes[1].pods = 1; s.nodes[2].pods = 1; s.nodes[2].st = 'draining'; s.hpa = 'Desired replicas 8 &rarr; 4'; s.karp = 'Consolidating: node-c underused'; s.hl = 'nodec'; }},
      {c:'The pod moves to node-b and node-c is gone. <b>Compare the alternatives</b>: Cluster Autoscaler reacts to the same Pending signal but raises the desired size of a node group with a fixed instance type. On a <b>Fargate profile</b> there is no node step at all: each pod gets its own right-sized compute. <b>EKS Auto Mode</b> runs the Karpenter part for you.', f:function(s){ s.nodes[1].pods = 2; s.nodes[2].pods = 0; s.nodes[2].st = 'gone'; s.karp = 'Idle'; s.hpa = '4 replicas, CPU 30%: at minimum'; s.hl = 'done'; }}
    ],
    render:function(s, el){
      function pods(n, cls){ var h = ''; for (var i = 0; i < n; i++) h += '<span style="display:inline-block;width:30px;height:22px;margin:3px;border-radius:4px;background:' + (cls === 'p' ? 'var(--warn)' : '#ED7100') + '"></span>'; return h; }
      function slots(n){ var h = ''; for (var i = 0; i < n; i++) h += '<span style="display:inline-block;width:30px;height:22px;margin:3px;border-radius:4px;border:1px dashed var(--line2)"></span>'; return h; }
      var tcol = s.traffic === 'spike' ? 'var(--bad)' : (s.traffic === 'low' ? 'var(--muted)' : 'var(--ok)');
      var cpuCol = s.cpu > 60 ? 'var(--bad)' : 'var(--ok)';
      var top = '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px">' +
        '<div class="' + (s.hl === 'metric' ? 'pop' : '') + '" style="flex:1;min-width:160px;border:1px solid var(--line2);border-radius:8px;padding:6px 10px"><div class="small" style="color:var(--muted)">Traffic</div><b style="color:' + tcol + '">' + (s.traffic === 'spike' ? '3x normal' : (s.traffic === 'low' ? 'night, 1/4' : 'normal')) + '</b>' +
          '<div class="small" style="color:var(--muted);margin-top:4px">Average CPU per pod</div><div style="background:var(--soft2);border-radius:4px;height:10px"><div style="width:' + s.cpu + '%;height:10px;border-radius:4px;background:' + cpuCol + '"></div></div><b>' + s.cpu + '%</b> <span class="small">(target 50%)</span></div>' +
        '<div class="' + (s.hl === 'hpa' ? 'pop' : '') + '" style="flex:1;min-width:160px;border:2px solid #ED7100;border-radius:8px;padding:6px 10px"><div style="font-weight:700">HPA (pods)</div><div class="small">' + s.hpa + '</div><div class="small" style="margin-top:4px">Desired <b>' + s.desired + '</b></div></div>' +
        '<div class="' + (s.hl === 'karp' ? 'pop' : '') + '" style="flex:1;min-width:160px;border:2px solid var(--accent);border-radius:8px;padding:6px 10px"><div style="font-weight:700">Karpenter (nodes)</div><div class="small">' + s.karp + '</div></div></div>';
      var nodes = '<div style="display:flex;gap:10px;flex-wrap:wrap">' + s.nodes.map(function(n){
        if (n.st === 'gone') return '<div style="flex:1;min-width:170px;border:1px dashed var(--line2);border-radius:8px;padding:6px 10px;color:var(--muted)"><b>' + n.n + '</b><div class="small">terminated</div></div>';
        var bg = n.st === 'launching' ? 'var(--tint-y)' : (n.st === 'draining' ? 'var(--tint-r)' : 'var(--card)');
        var pop = (s.hl === 'nodec' && n.n === 'node-c') || (s.hl === 'karp' && n.n === 'node-c') ? 'pop' : '';
        return '<div class="' + pop + '" style="flex:1;min-width:170px;border:2px solid #ED7100;border-radius:8px;padding:6px 10px;background:' + bg + '"><b>' + n.n + '</b> <span class="small" style="color:var(--muted)">' + n.t + '</span><div class="small">' + (n.st === 'launching' ? 'launching...' : (n.st === 'draining' ? 'draining' : 'Ready')) + '</div><div>' + pods(n.st === 'launching' ? 0 : n.pods) + slots(n.st === 'launching' ? n.cap : n.cap - n.pods) + '</div></div>';
      }).join('') + '</div>';
      var pend = '<div class="' + (s.hl === 'pending' ? 'pop' : '') + '" style="margin-top:10px;border:1px solid var(--line2);border-radius:8px;padding:6px 10px;background:' + (s.pending ? 'var(--tint-y)' : 'transparent') + '"><b>Pending pods:</b> ' + (s.pending ? pods(s.pending, 'p') + ' <span class="small">0/2 nodes available: Insufficient cpu</span>' : '<span class="small" style="color:var(--muted)">none</span>') + '</div>';
      var leg = '<div class="legend" style="margin-top:8px"><span><i style="background:#ED7100"></i>Running pod</span><span><i style="background:var(--warn)"></i>Pending pod</span><span><i style="border:1px dashed var(--line2)"></i>Free slot</span></div>';
      el.innerHTML = top + nodes + pend + leg;
    }
  });
})();
