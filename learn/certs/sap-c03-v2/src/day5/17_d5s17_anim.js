/* ---------- d5s17: disk-full alarm -> EventBridge -> Automation runbook with approval -> cleanup and resize -> alarm OK ---------- */
(function(){
  var STAGES = [
    {k:'alarm', t:'CloudWatch alarm', d:'disk-full-web-07'},
    {k:'eb', t:'EventBridge rule', d:'alarm state change'},
    {k:'clean', t:'1 cleanUp', d:'aws:runCommand'},
    {k:'appr', t:'2 approveResize', d:'aws:approve'},
    {k:'grow', t:'3 growVolume', d:'aws:executeAwsApi'},
    {k:'fs', t:'4 extendFs', d:'aws:runCommand'},
    {k:'done', t:'5 resolveOpsItem', d:'aws:executeAwsApi'}
  ];
  Anim('a-d5s17-disk', {
    title:'A full disk fixed by a runbook, with a human only where it matters',
    intro:'Instance <b>web-07</b> has a 100 GiB root volume. The CloudWatch agent publishes <code>disk_used_percent</code>; alarm <b>disk-full-web-07</b> fires above <b>90%</b> for 3 of 3 one-minute periods. An EventBridge rule matches alarm names starting with <code>disk-full-</code> in state ALARM and starts the custom runbook <b>Ops-DiskFull</b>. Press <b>Step</b>.',
    init:function(){ return {st:-1, used:78, size:100, fs:100, alarm:'OK', run:'-', ops:'none', ev:[]}; },
    steps:[
      {c:'A debug flag left on after a release floods the logs. Disk use climbs to <b>93%</b>. After three breaching minutes the alarm goes to <b>ALARM</b>; its alarm action opens an <b>OpsItem</b> so the issue has one record.', f:function(s){ s.st = 0; s.used = 93; s.alarm = 'ALARM'; s.ops = 'Open'; s.ev.push({t:'alarm disk-full-web-07: OK -> ALARM (93%)', c:'r'}); s.ev.push({t:'OpsItem created by alarm action', c:'n'}); }},
      {c:'CloudWatch sends the <b>Alarm State Change</b> event to EventBridge. The rule matches the name prefix and state, and an <b>input transformer</b> takes the instance ID from the alarm\'s metric dimensions. The target is <b>Systems Manager Automation</b>: StartAutomationExecution of Ops-DiskFull with a narrow assume role.', f:function(s){ s.st = 1; s.run = 'InProgress'; s.ev.push({t:'EventBridge rule matched: start Ops-DiskFull(i-0web07)', c:'n'}); }},
      {c:'Step 1 runs <code>AWS-RunShellScript</code> through Run Command: vacuum the journal and delete temp files older than 7 days. It is <b>safe and idempotent</b>, so it needs no approval. Disk use falls to <b>86%</b>, still too high for comfort.', f:function(s){ s.st = 2; s.used = 86; s.ev.push({t:'cleanUp: freed 7 GiB, disk 86%', c:'g'}); }},
      {p:'Cleanup helped, but the disk will fill again within days. Should the runbook grow the volume straight away?', c:'Not without a person. Growing a volume <b>costs money</b> and is <b>one-way</b>: EBS volumes can grow but not shrink. An <code>aws:branch</code> sees usage is still above 80%, so <code>aws:approve</code> pauses the run (status <b>Waiting</b>) and notifies the approvers\' SNS topic, which posts to the on-call channel.', f:function(s){ s.st = 3; s.run = 'Waiting'; s.ev.push({t:'approveResize: waiting for 1 approval (OnCallLead)', c:'n'}); }},
      {c:'The on-call lead reads the OpsItem, approves, and the run continues. <code>aws:executeAwsApi</code> calls <b>ec2:ModifyVolume</b> from 100 to <b>150 GiB</b>, then <code>aws:waitForAwsResourceProperty</code> waits until the modification state is <b>optimizing</b> or completed.', f:function(s){ s.st = 4; s.run = 'InProgress'; s.size = 150; s.ev.push({t:'approved by OnCallLead', c:'g'}); s.ev.push({t:'growVolume: ModifyVolume 100 -> 150 GiB, state optimizing', c:'g'}); }},
      {p:'The volume is now 150 GiB. Does the alarm return to OK?', c:'Not yet. The <b>partition and file system</b> are still 100 GiB, so the agent still reports 86%. Step 4 runs <code>growpart</code> and <code>resize2fs</code> (or <code>xfs_growfs</code>) through Run Command. Now 86 GiB used of 150 GiB is about <b>57%</b>.', f:function(s){ s.st = 5; s.fs = 150; s.used = 57; s.ev.push({t:'extendFs: file system 150 GiB, disk 57%', c:'g'}); }},
      {c:'The next data points are below 90%, so the alarm returns to <b>OK</b>. The rule only matches ALARM, so nothing else starts. The last step sets the OpsItem to <b>Resolved</b>, and the run is <b>Success</b>. Execution history and CloudTrail show who approved what and every API call.', f:function(s){ s.st = 6; s.alarm = 'OK'; s.run = 'Success'; s.ops = 'Resolved'; s.ev.push({t:'alarm disk-full-web-07: ALARM -> OK', c:'g'}); s.ev.push({t:'OpsItem resolved, automation Success', c:'g'}); }},
      {c:'At scale the same pieces add safety: if a bad release fills disks on 200 instances at once, rate control (for example concurrency 10%, error threshold 5) stops the rollout when the runbook itself misbehaves, and the approval step keeps a human in front of 200 volume changes. The real fix, turning the debug flag off, goes through the pipeline.', f:function(s){ s.ev.push({t:'at scale: concurrency and error threshold limit blast radius', c:'n'}); }}
    ],
    render:function(s, el){
      var pipe = STAGES.map(function(x, i){
        var on = i <= s.st, cur = i === s.st, wait = cur && s.run === 'Waiting';
        var st = on ? 'background:' + (wait ? 'var(--tint-y)' : 'var(--tint-p)') + ';border:1.5px solid ' + (wait ? 'var(--warn)' : 'var(--accent)') : 'background:var(--card);border:1px solid var(--line2);opacity:.6';
        return '<div class="' + (cur ? 'pop' : '') + '" style="flex:1;min-width:96px;' + st + ';border-radius:8px;padding:6px 8px;font-size:.78rem"><b>' + x.t + '</b><div class="small" style="color:var(--muted)">' + x.d + '</div></div>';
      }).join('<div style="align-self:center;color:var(--muted)">&rarr;</div>');
      var ucol = s.used > 90 ? 'var(--bad)' : (s.used > 80 ? 'var(--warn)' : 'var(--ok)');
      var acol = s.alarm === 'ALARM' ? 'var(--bad)' : 'var(--ok)';
      var card = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><b>web-07</b><span class="chip ' + (s.st >= 0 ? 'flash' : '') + '" style="background:' + (s.alarm === 'ALARM' ? 'var(--tint-r)' : 'var(--tint-g)') + ';color:' + acol + '">' + s.alarm + '</span></div>' +
        '<div class="small" style="color:var(--muted)">disk_used_percent (threshold 90%)</div>' +
        '<div style="position:relative;background:var(--soft2);border-radius:4px;height:14px;margin:4px 0 8px"><div style="width:' + s.used + '%;height:14px;border-radius:4px;background:' + ucol + '"></div><div style="position:absolute;left:90%;top:-3px;width:2px;height:20px;background:var(--ink)"></div></div>' +
        '<div class="kv"><b>Disk used</b><span style="color:' + ucol + '">' + s.used + '%</span>' +
        '<b>EBS volume</b><span>' + s.size + ' GiB</span>' +
        '<b>File system</b><span>' + s.fs + ' GiB' + (s.fs < s.size ? ' <span style="color:var(--warn)">(not extended)</span>' : '') + '</span>' +
        '<b>Automation run</b><span>' + s.run + '</span>' +
        '<b>OpsItem</b><span>' + s.ops + '</span></div>';
      var col = {g:'var(--ok)', r:'var(--bad)', n:'var(--muted)'};
      var log = s.ev.length ? s.ev.map(function(e, i){ return '<div class="' + (i === s.ev.length - 1 ? 'pop' : '') + '" style="font-family:var(--mono);font-size:.78rem;color:' + col[e.c] + '">' + esc(e.t) + '</div>'; }).join('') : '<div class="small" style="color:var(--muted)">no events yet</div>';
      el.innerHTML = '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">' + pipe + '</div>' +
        '<div class="two"><div style="background:var(--card);border:1px solid var(--line2);border-radius:10px;padding:10px">' + card + '</div>' +
        '<div style="background:var(--card);border:1px solid var(--line2);border-radius:10px;padding:10px"><b>Event log</b><div style="margin-top:6px">' + log + '</div></div></div>';
    }
  });
})();
