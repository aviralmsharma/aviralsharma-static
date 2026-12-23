/* ---------- d5s03: strangler fig, step by step ---------- */
(function(){
  Anim('a-d5s03-strangler', {
    title:'Strangler fig: peel /orders, then /payments, then retire the monolith',
    intro:'A shop runs one monolith (orders, payments, catalog) on EC2 behind an Application Load Balancer, with one shared database. The business wants independent releases without a big-bang rewrite. Press <b>Step</b>.',
    init:function(){ return {r:{orders:'mono', payments:'mono', catalog:'mono'}, svc:{orders:0, payments:0, catalog:0}, facade:[], sync:false, cdc:'', retired:false, hl:''}; },
    steps:[
      {c:'Start: the ALB listener has only a <b>default rule</b> forwarding everything to the monolith target group. That ALB is already the routing layer the pattern needs; users notice nothing when you start using it.', f:function(s){ s.hl = 'alb'; }},
      {c:'Build the <b>orders service</b> on ECS Fargate with <b>its own database</b>. A DMS task copies the order tables from the monolith database (full load plus CDC), so the new store is current before any traffic arrives. No route points to it yet.', f:function(s){ s.svc.orders = 1; s.cdc = 'orders'; s.hl = 'orders'; }},
      {p:'Predict: you add a rule "/orders/* to the orders target group". External order calls now hit the new service. What still breaks?', c:'Code that <b>stays inside the monolith</b> (checkout in payments) still calls order functions in-process. An <b>anti-corruption facade</b> (OrderServiceFacade) keeps the old interface and forwards to the new service API. The ALB rule cannot help with internal calls; this step needs monolith code access.', f:function(s){ s.r.orders = 'new'; s.svc.orders = 2; s.facade = ['orders']; s.cdc = ''; s.hl = 'route'; }},
      {c:'The monolith reports still read order rows. The orders service now <b>publishes each change to a queue</b>, and a <b>synchronizing agent</b> writes it back to the monolith database. That copy is <b>eventually consistent</b> and temporary, and it keeps rollback possible: remove the rule and the monolith has current data.', f:function(s){ s.sync = true; s.hl = 'sync'; }},
      {c:'Repeat for <b>payments</b>: a Lambda function with its own DynamoDB table, seeded the same way, then a rule "/payments/*" and a facade for internal calls. Each capability moves on its own schedule and can be rolled back alone.', f:function(s){ s.svc.payments = 2; s.r.payments = 'new'; s.facade = ['orders', 'payments']; s.hl = 'payments'; }},
      {c:'Last, <b>catalog</b> moves to its own service. Its callers in the new services call it directly, so the facades lose their last callers and are deleted. The default rule now receives <b>no requests</b> (check the target group request count before you trust it).', f:function(s){ s.svc.catalog = 2; s.r.catalog = 'new'; s.facade = []; s.hl = 'catalog'; }},
      {p:'Predict: can you switch off the monolith database the moment its traffic reaches zero?', c:'Not yet. First migrate <b>historical data</b> into the stores each service owns and stop the sync agent. Then remove the default target and <b>retire</b> the monolith and its database. The fig has replaced the tree: three services, three databases, one ALB.', f:function(s){ s.sync = false; s.retired = true; s.hl = 'retire'; }}
    ],
    render:function(s, el){
      var caps = ['orders', 'payments', 'catalog'];
      var NEW = {orders:['Orders service', 'ECS Fargate + Aurora'], payments:['Payments service', 'Lambda + DynamoDB'], catalog:['Catalog service', 'ECS Fargate + its own DB']};
      function tile(txt, sub, bg, cls, faded){
        return '<div class="' + cls + '" style="background:' + bg + ';color:#fff;border-radius:8px;padding:6px 9px;margin:4px 0;font-size:.82rem;' + (faded ? 'opacity:.45;' : '') + '"><b>' + txt + '</b>' + (sub ? '<div style="font-size:.75rem">' + sub + '</div>' : '') + '</div>';
      }
      var rules = caps.filter(function(c){ return s.r[c] === 'new'; }).map(function(c){
        return '<div class="' + ((s.hl === 'route' && c === 'orders') || s.hl === c ? 'pop' : '') + '" style="font-size:.8rem;border:1px solid var(--line2);border-radius:6px;padding:3px 6px;margin:3px 0;background:var(--tint-g)">/' + c + '/* &rarr; ' + c + ' TG</div>';
      }).join('');
      rules += '<div style="font-size:.8rem;border:1px solid var(--line2);border-radius:6px;padding:3px 6px;margin:3px 0;background:' + (s.retired ? 'var(--tint-r)' : 'var(--soft)') + '">default &rarr; ' + (s.retired ? 'removed' : 'monolith TG') + '</div>';
      var alb = '<div class="' + (s.hl === 'alb' ? 'pop' : '') + '" style="flex:1;min-width:170px;border:2px solid #8C4FFF;border-radius:10px;padding:8px 10px"><div style="font-weight:700">ALB listener rules</div>' + rules + '</div>';
      var mods = caps.map(function(c){
        var gone = s.r[c] === 'new';
        return '<div style="font-size:.8rem;padding:3px 6px;margin:3px 0;border-radius:6px;border:1px dashed var(--line2);' + (gone ? 'text-decoration:line-through;color:var(--muted)' : '') + '">' + c + ' module' + (s.facade.indexOf(c) >= 0 ? ' <b style="color:var(--accent)">[facade]</b>' : '') + '</div>';
      }).join('');
      var mono = s.retired ? '<div class="pop" style="flex:1;min-width:170px;border:2px dashed var(--line2);border-radius:10px;padding:8px 10px;color:var(--muted)"><div style="font-weight:700">Monolith</div><div class="small">retired with its database</div></div>' :
        '<div style="flex:1;min-width:170px;border:2px solid var(--muted);border-radius:10px;padding:8px 10px"><div style="font-weight:700">Monolith on EC2</div>' + mods +
        '<div class="' + (s.hl === 'sync' ? 'flash' : '') + '" style="margin-top:6px">' + tile('Monolith database', s.sync ? 'receives synced changes (eventual)' : 'shared', '#527FFF', '', false) + '</div></div>';
      var svcs = caps.map(function(c){
        if (!s.svc[c]) return '<div style="font-size:.8rem;color:var(--muted);border:1px dashed var(--line2);border-radius:8px;padding:6px 9px;margin:4px 0">' + NEW[c][0] + ': not built</div>';
        return tile(NEW[c][0] + (s.svc[c] === 1 ? ' (no route yet)' : ''), NEW[c][1], '#ED7100', (s.hl === c || (s.hl === 'route' && c === 'orders')) ? 'pop' : '', s.svc[c] === 1);
      }).join('');
      var side = '';
      if (s.cdc) side += '<div class="pop small" style="margin-top:6px;padding:4px 8px;border-radius:6px;background:var(--tint-p)">DMS full load + CDC: monolith DB &rarr; ' + s.cdc + ' DB</div>';
      if (s.sync) side += '<div class="' + (s.hl === 'sync' ? 'pop ' : '') + 'small" style="margin-top:6px;padding:4px 8px;border-radius:6px;background:var(--tint-y)">change events &rarr; SQS queue &rarr; sync agent &rarr; monolith DB</div>';
      var news = '<div style="flex:1;min-width:190px;border:2px solid #ED7100;border-radius:10px;padding:8px 10px"><div style="font-weight:700">New services</div>' + svcs + side + '</div>';
      var moved = caps.filter(function(c){ return s.r[c] === 'new'; }).length;
      el.innerHTML = '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:stretch">' +
        '<div style="min-width:90px;align-self:center">' + tile('Clients', 'web, mobile', '#232F3E', '', false) + '</div>' + alb + news + mono + '</div>' +
        '<div class="small" style="margin-top:8px;color:var(--muted)">Capabilities on new services: <b>' + moved + ' of 3</b>' + (s.retired ? ' &middot; monolith retired' : '') + '</div>';
    }
  });
})();
