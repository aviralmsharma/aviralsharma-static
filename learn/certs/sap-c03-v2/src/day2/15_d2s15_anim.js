/* ---------- d2s15: storage chooser - pick the access pattern, see the service and why the others lose ---------- */
(function(){
  var el = document.getElementById('a-d2s15-chooser'); if (!el) return;
  var Q = [
    {k:'proto', t:'How does the application reach the data?', o:[['block','As a local disk (block device)'], ['nfs','NFS mount'], ['smb','SMB share'], ['object','HTTPS API (PUT/GET by key)']]},
    {k:'os', t:'Client operating systems?', o:[['linux','Linux'], ['windows','Windows'], ['mixed','Both']]},
    {k:'lat', t:'Latency needed per request?', o:[['sub','Sub-millisecond'], ['ms','About 1-10 ms'], ['tens','Tens of ms is fine'], ['hours','Minutes to hours is fine (archive)']]},
    {k:'share', t:'Who accesses it?', o:[['one','One instance'], ['fewaz','A few instances in one AZ'], ['many','A fleet across AZs'], ['api','Many apps or users anywhere']]},
    {k:'dur', t:'If an AZ or host is lost?', o:[['multi','Must survive an AZ loss'], ['single','One AZ is acceptable'], ['scratch','Re-creatable scratch data']]},
    {k:'spec', t:'Special requirement?', o:[['none','None'], ['hpc','HPC: parallel throughput over data in S3'], ['netapp','NetApp features or iSCSI'], ['zfs','ZFS snapshots and clones']]}
  ];
  var st = {proto:'nfs', os:'linux', lat:'ms', share:'many', dur:'multi', spec:'none'};
  var NAMES = {
    ebs:'Amazon EBS (gp3 / io2)', inst:'Instance store', efs:'Amazon EFS', fsxw:'FSx for Windows File Server', fsxl:'FSx for Lustre',
    fsxn:'FSx for NetApp ONTAP', fsxz:'FSx for OpenZFS', s3:'S3 Standard / Intelligent-Tiering', s3x:'S3 Express One Zone', gl:'S3 Glacier Flexible / Deep Archive'
  };
  function pick(){
    var s = st;
    var ontap = {id:'fsxn', why:'One file system that serves <b>NFS, SMB and iSCSI</b> at the same time, with NetApp <b>SnapMirror</b>, snapshots, cloning and automatic tiering of cold data. It is the lift-and-shift target for on-premises NetApp and for mixed Linux and Windows access.' + (s.dur === 'multi' ? ' Choose a <b>Multi-AZ</b> deployment.' : '')};
    if (s.spec === 'netapp') return ontap;
    if (s.spec === 'hpc') return {id:'fsxl', why:'A <b>parallel</b> file system with sub-ms latency, <b>linked to the S3 bucket</b>: objects appear as files, load on first read and changes export back.' + (s.dur === 'scratch' ? ' Use a <b>scratch</b> file system: no replication, lowest cost, fine because the source stays in S3.' : ' Use a <b>persistent</b> deployment so file servers are replaced automatically and data is replicated.')};
    if (s.spec === 'zfs') return {id:'fsxz', why:'Managed OpenZFS over NFS v3 to v4.2 with near-instant <b>snapshots and clones</b>, up to 2 million IOPS at hundreds of microseconds.' + (s.dur === 'multi' ? ' Use a <b>Multi-AZ (HA)</b> deployment.' : '')};
    if (s.os === 'mixed' && (s.proto === 'nfs' || s.proto === 'smb')) return ontap;
    if (s.proto === 'object') {
      if (s.lat === 'hours') return {id:'gl', why:'Archive data you can wait for: <b>Glacier Flexible Retrieval</b> (restore in minutes to hours, 90-day minimum) or <b>Deep Archive</b> (within 12 or 48 hours, 180-day minimum, lowest price). If it must open instantly, use <b>Glacier Instant Retrieval</b> instead.'};
      if ((s.lat === 'sub' || s.lat === 'ms') && s.dur !== 'multi') return {id:'s3x', why:'Directory buckets in <b>one AZ you choose</b>, single-digit ms access and very high request rates. Put the compute in the same AZ. Data is not resilient to the loss of that AZ, which you accepted.'};
      return {id:'s3', why:'Regional object storage in 3 or more AZs, 11 nines durability, unlimited clients over HTTPS. Use <b>Intelligent-Tiering</b> when access is unknown, or Standard-IA / Glacier Instant Retrieval when you know it is read rarely.' + (s.lat === 'sub' || s.lat === 'ms' ? ' S3 Standard first-byte latency is tens of ms; for single-digit ms you would need Express One Zone, which is single-AZ, so keep a Standard copy or add a cache.' : '')};
    }
    if (s.proto === 'smb' || (s.os === 'windows' && s.proto === 'nfs')) return {id:'fsxw', why:'Native <b>SMB</b> with NTFS permissions, <b>Active Directory</b> join, DFS Namespaces and shadow copies.' + (s.dur === 'multi' ? ' Use a <b>Multi-AZ</b> file system.' : '') + (s.proto === 'nfs' ? ' Windows clients normally use SMB; EFS does not support Windows (FSx for OpenZFS or ONTAP can serve NFS to Windows).' : '')};
    if (s.proto === 'nfs') {
      if (s.lat === 'sub') return {id:'fsxz', why:'Linux NFS at <b>hundreds of microseconds</b>; EFS reads take about 1 ms. Use Multi-AZ (HA) if the data must survive an AZ loss.'};
      return {id:'efs', why:'Managed NFS for Linux with no capacity to provision. ' + (s.dur === 'multi' ? '<b>Regional</b> file system: data in multiple AZs, a mount target in each AZ.' : '<b>One Zone</b> file system: cheaper, data in one AZ.') + ' Use <b>Elastic</b> throughput for spiky or unknown load, and lifecycle to IA and Archive for cold files.'};
    }
    /* block */
    if (s.share === 'many' || s.share === 'api') return {id:(s.os === 'linux' ? 'efs' : 'fsxw'), why:'A block volume cannot be shared across AZs or by a large fleet: EBS lives in one AZ and Multi-Attach stops at 16 instances in that AZ. Change the design to a <b>shared file system</b> (EFS for Linux, FSx for Windows) or to S3.'};
    if (s.dur === 'scratch' && s.share === 'one') return {id:'inst', why:'Disks on the host itself, included in the instance price, very high IOPS. Ideal for caches, buffers and scratch data; data <b>survives reboot only</b>, so keep the source of truth elsewhere.'};
    if (s.share === 'fewaz') return {id:'ebs', why:'<b>io2 Block Express with Multi-Attach</b>: one volume on up to 16 Nitro instances in the same AZ. The application needs a <b>cluster-aware file system</b> to coordinate writes.'};
    if (s.lat === 'sub') return {id:'ebs', why:'<b>io2 Block Express</b>: up to 256,000 IOPS and 4,000 MiB/s, sub-ms latency, 99.999% durability.' + (s.dur === 'multi' ? ' EBS is single-AZ in exam-era answers: replicate at the database layer or restore from snapshots (EBS Multi-AZ volumes arrived Nov 2026).' : '')};
    if (s.lat === 'tens' || s.lat === 'hours') return {id:'ebs', why:'<b>st1</b> for large sequential throughput (500 MiB/s) or <b>sc1</b> for cold data at the lowest block price. If it is really an archive, objects in S3 Glacier are far cheaper than any disk.'};
    return {id:'ebs', why:'<b>gp3</b>: 3,000 IOPS and 125 MiB/s included, up to 80,000 IOPS, 2,000 MiB/s and 64 TiB. Snapshots (incremental, Regional) restore into any AZ.' + (s.dur === 'multi' ? ' The volume itself lives in one AZ; plan recovery from snapshots or replicate in the application.' : '')};
  }
  function lose(id, rid){
    var s = st, file = s.proto === 'nfs' || s.proto === 'smb';
    switch (id) {
      case 'ebs': if (s.share === 'many' || s.share === 'api') return 'Attaches only to instances in one AZ; Multi-AZ sharing by a fleet is not possible.';
        if (file) return 'A raw disk: you would build, patch and fail over your own file server on EC2.';
        if (s.proto === 'object') return 'A disk, not an HTTPS API; you provision and pay for capacity per volume.';
        return 'Single AZ and one instance per volume (Multi-Attach aside).';
      case 'inst': if (s.dur !== 'scratch') return 'Ephemeral: data is lost on stop, hibernate, terminate or disk failure.';
        return 'Fixed by instance type, cannot be detached or shared.';
      case 'efs': if (s.os === 'windows' || s.proto === 'smb') return 'NFS for Linux only; no SMB, Windows not supported.';
        if (s.spec === 'hpc') return 'Not a parallel file system tuned for HPC; no native S3 link.';
        if (s.lat === 'sub') return 'About 1 ms reads and 2.7 ms writes, not sub-millisecond.';
        if (s.proto === 'object') return 'File pricing and NFS semantics; S3 is cheaper for API access at scale.';
        if (s.proto === 'block') return 'A file system, not a block device.';
        return 'Lacks NetApp or ZFS data-management features.';
      case 'fsxw': if (s.os === 'linux' && s.proto !== 'smb') return 'SMB and Windows-centric; Linux NFS fleets fit EFS or OpenZFS better.';
        return 'SMB only: no NFS or iSCSI for mixed estates.';
      case 'fsxl': if (s.spec !== 'hpc') return 'Built for parallel HPC throughput; overkill for general shares and no SMB.';
        return 'Linux clients only.';
      case 'fsxn': if (s.spec !== 'netapp' && s.os !== 'mixed') return 'More to manage and pay for when one protocol and no NetApp features are needed.';
        return 'Not a parallel HPC file system.';
      case 'fsxz': if (s.proto === 'smb') return 'NFS only, no SMB.';
        return 'Shines for sub-ms NFS or ZFS features; for general Linux shares EFS is simpler (Regional, elastic, nothing to size).';
      case 's3': if (s.proto !== 'object') return 'An object API: no in-place edits, no locks, no mount without a client.';
        if (rid === 'gl') return 'Costs far more per GB than Glacier for data read once a year or less.';
        return 'Tens of ms to first byte, not single-digit ms.';
      case 's3x': if (s.dur === 'multi') return 'One AZ only: not resilient to the loss of that AZ.';
        if (s.proto !== 'object') return 'Still an object API, only faster.';
        return 'Costs more per GB than Standard; only worth it for latency.';
      case 'gl': if (s.lat !== 'hours') return 'Objects must be restored first (minutes to hours).';
        return 'Minimum 90 or 180 days and retrieval fees.';
    }
    return '';
  }
  function draw(){
    var r = pick();
    var others = Object.keys(NAMES).filter(function(k){ return k !== r.id; });
    el.innerHTML = '<div class="anim-h"><b>&#9654; Storage chooser: describe the access pattern</b></div><div class="stage">' +
      Q.map(function(q){
        return '<div style="margin:0 0 8px"><div class="small" style="color:var(--ink);font-weight:600;margin-bottom:3px">' + q.t + '</div>' +
          q.o.map(function(o){ return '<button class="btn sm' + (st[q.k] === o[0] ? ' pri' : '') + '" data-k="' + q.k + '" data-v="' + o[0] + '" style="margin:0 6px 4px 0">' + o[1] + '</button>'; }).join('') + '</div>';
      }).join('') +
      '<div class="pop" style="margin-top:10px;border:2px solid var(--ok);border-radius:10px;padding:10px 14px;background:var(--okbg)"><div style="font-weight:700;font-size:1.02rem">Recommended: ' + NAMES[r.id] + '</div><div style="margin-top:4px;font-size:.9rem">' + r.why + '</div></div>' +
      '<div style="margin-top:10px"><div class="small" style="color:var(--ink);font-weight:600;margin-bottom:4px">Why the others lose for this pattern</div>' +
      '<table class="t" style="font-size:.82rem;margin:0"><tr><th>Option</th><th>Reason</th></tr>' +
      others.map(function(k){ return '<tr><td>' + NAMES[k] + '</td><td>' + lose(k, r.id) + '</td></tr>'; }).join('') + '</table></div></div>';
  }
  el.addEventListener('click', function(e){
    var b = e.target.closest('[data-k]'); if (!b) return;
    st[b.getAttribute('data-k')] = b.getAttribute('data-v'); draw();
  });
  draw();
})();
