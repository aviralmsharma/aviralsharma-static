/* ---------- d5s15: workload accounts link to a monitoring sink; logs stream to a central archive ---------- */
(function(){
  Anim('a-d5s15-org', {
    title:'One monitoring account, one archive: how the pieces connect',
    intro:'An organization has a <b>Workloads OU</b> with accounts A, B and C in eu-west-1, a <b>Monitoring</b> account and a <b>Log Archive</b> account. Press <b>Step</b>.',
    init:function(){ return {sink:false, links:[], d:false, query:false, sub:[], fh:false, tiers:false, ess:false, hl:''}; },
    steps:[
      {c:'The monitoring account creates an <b>OAM sink</b> in eu-west-1. Its sink policy allows links from the organization and accepts metrics, log groups and traces. One sink per Region: other Regions need their own.',
       f:function(s){ s.sink = true; s.hl = 'sink'; }},
      {c:'From the management account, a <b>CloudFormation StackSet</b> with the organization template targets the Workloads OU. Accounts A, B and C each get a <b>link</b> to the sink and share metrics, log groups and traces.',
       f:function(s){ s.links = ['A', 'B', 'C']; s.hl = 'links'; }},
      {c:'An engineer in the monitoring account runs one <b>Logs Insights</b> query across all three accounts and opens a trace that crosses A and B on one trace map. <b>Nothing was copied</b>: the data and its retention stay in A, B and C.',
       f:function(s){ s.query = true; s.hl = 'query'; }},
      {p:'A new account D is created in the Workloads OU. Does someone have to link it to the sink by hand?',
       c:'<b>No.</b> The StackSet targets the OU with automatic deployment, so D gets its link as soon as it joins. This is why AWS recommends the Organizations-based setup.',
       f:function(s){ s.d = true; s.links.push('D'); s.hl = 'd'; }},
      {c:'Compliance wants every application log kept for years in one place. Each account gets an <b>account-level subscription filter</b> that points to a <b>logical destination</b> in the Log Archive account (same Region). Its policy allows the whole organization with aws:PrincipalOrgID.',
       f:function(s){ s.sub = ['A', 'B', 'C', 'D']; s.hl = 'sub'; }},
      {c:'Behind the destination, <b>Data Firehose</b> batches the events into the central <b>S3 bucket</b>. An S3 Lifecycle rule moves objects to <b>Glacier Deep Archive</b> after 90 days and expires them after 7 years (the company\'s retention choice).',
       f:function(s){ s.fh = true; s.tiers = true; s.hl = 'arc'; }},
      {p:'Team C created one log group in the <b>Essentials</b> class to save money. Is it still visible in the monitoring account, and is it in the archive?',
       c:'<b>Visible: yes</b> through the OAM link, because Logs Insights works on Essentials. <b>Archived: no.</b> Essentials log groups do not support subscription filters, so the account-level filter skips them. Either create such groups in Standard, or archive them with export tasks to S3, which Essentials supports.',
       f:function(s){ s.ess = true; s.hl = 'ess'; }}
    ],
    render:function(s, el){
      function chip(txt, on, col){
        return '<span style="display:inline-block;margin:2px 3px 0 0;padding:2px 7px;border-radius:10px;font-size:.72rem;' + (on ? 'background:' + col + ';color:#fff' : 'background:var(--soft);color:var(--muted)') + '">' + txt + '</span>';
      }
      function acct(n){
        var shown = n !== 'D' || s.d;
        if (!shown) return '';
        var linked = s.links.indexOf(n) >= 0, sub = s.sub.indexOf(n) >= 0;
        var pop = (s.hl === 'd' && n === 'D') || (s.hl === 'links' && linked) || (s.hl === 'sub' && sub) || (s.hl === 'ess' && n === 'C');
        var ess = (n === 'C' && s.ess) ? '<div class="small" style="margin-top:4px;padding:3px 6px;border-radius:5px;background:var(--tint-y)">/app/batch (Essentials): shared, <b>not</b> archived</div>' : '';
        return '<div class="' + (pop ? 'pop' : '') + '" style="border:2px solid #CD2264;border-radius:8px;padding:6px 8px;margin-bottom:6px;background:var(--card)"><b>Account ' + n + '</b>' + (n === 'D' ? ' <span class="small" style="color:var(--muted)">(new)</span>' : '') + '<div>' +
          chip('link to sink', linked, '#E7157B') + chip('subscription filter', sub, '#8C4FFF') + '</div>' + ess + '</div>';
      }
      var left = '<div style="flex:1;min-width:190px"><div class="small" style="font-weight:700;margin-bottom:4px">Workloads OU (source accounts)</div>' + ['A', 'B', 'C', 'D'].map(acct).join('') + '</div>';
      var mid = '<div style="flex:1;min-width:190px"><div class="' + (s.hl === 'sink' || s.hl === 'query' ? 'pop' : '') + '" style="border:2px solid #CD2264;border-radius:8px;padding:8px;background:var(--card)"><b>Monitoring account</b>' +
        '<div style="margin-top:6px;padding:8px;border-radius:8px;text-align:center;color:#fff;background:' + (s.sink ? '#E7157B' : 'var(--soft2)') + '">OAM sink (eu-west-1)<br><span style="font-size:.78rem">' + (s.sink ? s.links.length + ' linked source account' + (s.links.length === 1 ? '' : 's') : 'not created') + '</span></div>' +
        (s.query ? '<div class="small" style="margin-top:6px;padding:6px;border-radius:6px;background:var(--tint-g)">Logs Insights over A, B, C &middot; trace map A &rarr; B &middot; data stays in the sources</div>' : '') + '</div></div>';
      var arcOn = s.sub.length > 0;
      var tiers = s.tiers ? '<div class="small" style="margin-top:6px;display:flex;gap:4px;flex-wrap:wrap"><span style="padding:2px 6px;border-radius:5px;background:#7AA116;color:#fff">S3 Standard</span>&rarr;<span style="padding:2px 6px;border-radius:5px;background:#7AA116;color:#fff">Deep Archive at 90 days</span>&rarr;<span style="padding:2px 6px;border-radius:5px;background:var(--soft2)">expire at 7 years</span></div>' : '';
      var right = '<div style="flex:1;min-width:190px"><div class="' + (s.hl === 'sub' || s.hl === 'arc' ? 'pop' : '') + '" style="border:2px solid #CD2264;border-radius:8px;padding:8px;background:var(--card)"><b>Log Archive account</b>' +
        '<div style="margin-top:6px;display:flex;flex-direction:column;gap:5px">' +
        '<div style="padding:6px;border-radius:6px;text-align:center;color:#fff;background:' + (arcOn ? '#E7157B' : 'var(--soft2)') + '">Logs destination<br><span style="font-size:.75rem">policy: aws:PrincipalOrgID</span></div>' +
        '<div style="padding:6px;border-radius:6px;text-align:center;color:#fff;background:' + (s.fh ? '#8C4FFF' : 'var(--soft2)') + '">Data Firehose</div>' +
        '<div style="padding:6px;border-radius:6px;text-align:center;color:#fff;background:' + (s.fh ? '#7AA116' : 'var(--soft2)') + '">S3 archive bucket</div></div>' + tiers + '</div></div>';
      el.innerHTML = '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start">' + left + mid + right + '</div>' +
        '<div class="legend" style="margin-top:8px"><span><i style="background:#E7157B"></i>CloudWatch / OAM</span><span><i style="background:#8C4FFF"></i>Streaming</span><span><i style="background:#7AA116"></i>Storage</span></div>';
    }
  });
})();
