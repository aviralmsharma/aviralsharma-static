/* ---------- d5s08: an admin-level attacker tries to destroy the backups ---------- */
(function(){
  Anim('a-d5s08-attack', {
    title:'Ransomware with admin rights versus locked and air-gapped backups',
    intro:'An attacker has stolen an <b>administrator</b> session in workload account <b>prod-payments</b>. Backups come from an organization backup policy into a local vault with <b>Vault Lock in compliance mode</b> (grace time long over), encrypted with a customer managed key in prod-payments. A copy action sends each recovery point to a <b>logically air-gapped vault</b> in the backup account in another Region. Press <b>Step</b>.',
    init:function(){
      return {hl:null, data:'ok', local:'ok', key:'ok', lag:'ok', plan:'ok', rec:'none', ev:[]};
    },
    steps:[
      {c:'02:10 The attacker encrypts the EBS volumes and the RDS data and leaves a ransom note. Production data is now useless. Everything depends on the backups.',
       f:function(s){ s.hl = 'data'; s.data = 'enc'; s.ev.push({t:'02:10 data encrypted by attacker (prod-payments)', c:'r'}); }},
      {p:'The attacker calls backup:DeleteRecoveryPoint on every recovery point in the local vault, as administrator. What happens?',
       c:'<b>Denied.</b> The vault is locked in <b>compliance mode</b> and the grace time is over, so AWS Backup refuses deletes and lifecycle changes from any principal, including root. The attacker also tries <code>DeleteBackupVaultLockConfiguration</code>: denied too, because a compliance lock cannot be removed after the grace time.',
       f:function(s){ s.hl = 'local'; s.local = 'held'; s.ev.push({t:'02:14 DeleteRecoveryPoint x 214: AccessDenied (Vault Lock compliance)', c:'g'}); s.ev.push({t:'02:15 DeleteBackupVaultLockConfiguration: denied', c:'g'}); }},
      {c:'The attacker tries to stop future backups by deleting the backup plan. The plan was created by an <b>organization backup policy</b>, so in this account it is an <b>immutable plan</b>: it can be viewed but not changed or deleted from the member account.',
       f:function(s){ s.hl = 'plan'; s.plan = 'held'; s.ev.push({t:'02:18 DeleteBackupPlan (policy-managed): not allowed', c:'g'}); }},
      {p:'Now the attacker calls kms:ScheduleKeyDeletion on the customer managed key in prod-payments that encrypts the local vault. Does Vault Lock stop this?',
       c:'<b>No.</b> Vault Lock protects recovery points, not the KMS key. The key enters the <b>pending deletion</b> state (7-30 day wait), and from now on nothing can decrypt it. The local recovery points still exist but cannot be restored. (An SCP that denies <code>kms:ScheduleKeyDeletion</code> would have blocked this, and the pending deletion could still be cancelled by a clean admin.)',
       f:function(s){ s.hl = 'key'; s.key = 'pending'; s.local = 'useless'; s.ev.push({t:'02:22 ScheduleKeyDeletion on prod CMK: accepted (no SCP)', c:'r'}); s.ev.push({t:'local recovery points: present but undecryptable', c:'r'}); }},
      {c:'The attacker looks for the copies. The <b>air-gapped vault</b> lives in the backup account; the prod-payments admin has no role there. Its recovery points are stored in an AWS Backup service-owned account, compliance-locked, and encrypted with an <b>AWS owned key</b> that no customer can schedule for deletion.',
       f:function(s){ s.hl = 'lag'; s.lag = 'safe'; s.ev.push({t:'02:30 no access to backup account; air-gapped copies untouched', c:'g'}); }},
      {c:'The security team declares prod-payments compromised and does <b>not</b> restore into it: the attacker may still be inside. The team uses a <b>clean recovery account</b>. Because the backup account is healthy, it shares the air-gapped vault with the recovery account through <b>AWS RAM</b>. (Had the backup account been lost too, the <b>multi-party approval</b> team would approve a restore access vault for the recovery account.)',
       f:function(s){ s.hl = 'rec'; s.rec = 'shared'; s.ev.push({t:'04:05 air-gapped vault shared to recovery account (RAM)', c:'n'}); }},
      {c:'The team picks the last recovery point <b>before 02:10</b>, restores EBS and RDS directly from the shared vault into the recovery account and validates the data with the same checks the <b>restore testing plan</b> runs every week. Traffic moves to the restored stack.',
       f:function(s){ s.hl = 'rec'; s.rec = 'restored'; s.ev.push({t:'05:40 restored from 01:00 recovery point; validation passed', c:'g'}); }},
      {c:'Measured recovery: about 3.5 hours from detection to service, inside the 6-hour RTO that the restore tests had already proven. Lessons: add the SCP on key deletion, and move the local vault to a key the workload admin cannot control. (Times in this story are an example.)',
       f:function(s){ s.hl = null; s.ev.push({t:'lesson: SCP deny kms:ScheduleKeyDeletion; separate key ownership', c:'n'}); }}
    ],
    render:function(s, el){
      function pill(txt, kind){
        var bg = kind === 'g' ? 'var(--tint-g)' : kind === 'r' ? 'var(--tint-r)' : kind === 'y' ? 'var(--tint-y)' : 'var(--soft)';
        var fg = kind === 'g' ? 'var(--ok)' : kind === 'r' ? 'var(--bad)' : kind === 'y' ? 'var(--warn)' : 'var(--muted)';
        return '<span class="chip" style="background:' + bg + ';color:' + fg + '">' + txt + '</span>';
      }
      function row(key, label, body){
        return '<div class="' + (s.hl === key ? 'pop' : '') + '" style="display:flex;justify-content:space-between;gap:8px;align-items:center;padding:5px 0;border-bottom:1px solid var(--line)"><span style="font-size:.86rem">' + label + '</span>' + body + '</div>';
      }
      var dataP = s.data === 'enc' ? pill('encrypted by attacker', 'r') : pill('healthy', 'g');
      var localP = s.local === 'useless' ? pill('locked, but key pending deletion', 'r') : s.local === 'held' ? pill('delete denied', 'g') : pill('214 recovery points', 'n');
      var keyP = s.key === 'pending' ? pill('PendingDeletion', 'r') : pill('Enabled', 'g');
      var planP = s.plan === 'held' ? pill('immutable, delete refused', 'g') : pill('from backup policy', 'n');
      var lagP = s.lag === 'safe' ? pill('untouched, AWS owned key', 'g') : pill('copies arriving', 'n');
      var recP = s.rec === 'restored' ? pill('restored and validated', 'g') : s.rec === 'shared' ? pill('vault shared (RAM)', 'y') : pill('idle', 'n');
      var box = function(title, sub, rows, border){
        return '<div style="flex:1;min-width:220px;border:2px ' + border + ';border-radius:10px;padding:8px 10px;background:var(--card)"><div style="font-weight:700">' + title + '</div><div class="small" style="color:var(--muted);margin-bottom:4px">' + sub + '</div>' + rows + '</div>';
      };
      var prod = box('prod-payments (workload)', 'attacker is administrator here',
        row('data', 'EBS + RDS data', dataP) + row('local', 'Local vault (compliance lock)', localP) + row('key', 'CMK for local vault', keyP) + row('plan', 'Backup plan', planP),
        s.data === 'enc' ? 'solid var(--bad)' : 'solid #CD2264');
      var bak = box('backup account (Region B)', 'delegated administrator for AWS Backup',
        row('lag', 'Logically air-gapped vault', lagP), 'solid #CD2264');
      var rec = box('recovery account', 'clean, separate recovery organization',
        row('rec', 'Restore target', recP), 'dashed var(--muted)');
      var col = {g:'var(--ok)', r:'var(--bad)', n:'var(--muted)'};
      var log = s.ev.length ? s.ev.map(function(e, i){ return '<div class="' + (i === s.ev.length - 1 ? 'pop' : '') + '" style="font-family:var(--mono);font-size:.78rem;color:' + col[e.c] + '">' + esc(e.t) + '</div>'; }).join('') : '<div class="small" style="color:var(--muted)">no events yet</div>';
      el.innerHTML = '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px">' + prod + bak + rec + '</div>' +
        '<div style="background:var(--card);border:1px solid var(--line2);border-radius:10px;padding:8px 10px"><b>CloudTrail-style event log</b><div style="margin-top:6px">' + log + '</div></div>';
    }
  });
})();
