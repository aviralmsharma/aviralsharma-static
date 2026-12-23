/* ---------- d2s06: "move this data" chooser with transfer-time maths ---------- */
(function(){
  var el = document.getElementById('a-d2s06-move'); if (!el) return;
  var Q = [
    {k:'size', t:'How much data?', o:[['1','1 TB'], ['10','10 TB'], ['50','50 TB'], ['100','100 TB'], ['500','500 TB'], ['1000','1 PB']]},
    {k:'link', t:'Network bandwidth you can use', o:[['0.1','100 Mbps'], ['0.5','500 Mbps'], ['1','1 Gbps'], ['10','10 Gbps']]},
    {k:'share', t:'Share of the link free for the transfer', o:[['0.5','50%'], ['0.8','80%']]},
    {k:'dl', t:'Deadline for the first full copy', o:[['7','1 week'], ['28','4 weeks'], ['90','3 months']]},
    {k:'pat', t:'What is the need?', o:[['once','One-time migration'], ['sync','Ongoing copy on a schedule'], ['app','An app must keep a local NFS, SMB, iSCSI or tape interface'], ['partner','Partners send files over SFTP, FTPS or AS2']]},
    {k:'src', t:'Where is the data now?', o:[['onprem','On premises (NAS, HDFS, object store)'], ['cloud','Another cloud (GCS, Azure Blob, OCI)'], ['aws','Already in AWS storage']]}
  ];
  var st = {size:'100', link:'1', share:'0.8', dl:'28', pat:'once', src:'onprem'};
  function dur(sec){
    var h = sec / 3600;
    if (h < 1) return Math.max(1, Math.round(sec / 60)) + ' minutes';
    if (h < 48) return (Math.round(h * 10) / 10) + ' hours';
    return (Math.round(h / 24 * 10) / 10) + ' days';
  }
  function pick(sec){
    var days = sec / 86400, dl = +st.dl, fits = days <= dl;
    var agent = st.src === 'onprem' ? 'Install a DataSync <b>agent</b> (Enhanced mode agent) close to the source.' : st.src === 'cloud' ? 'Use <b>Enhanced mode</b>: transfers from Google Cloud Storage, Azure Blob or OCI to S3 are <b>agentless</b>.' : 'Transfers between AWS storage services are <b>agentless</b>.';
    if (st.pat === 'partner') return {n:'AWS Transfer Family', w:'Partners keep their SFTP, FTPS or AS2 clients; files land in S3 or EFS with no servers to run. FTP only inside a VPC. A web app gives browser users the same without a client.', x:'DataSync and Storage Gateway do not expose partner-facing protocol endpoints.'};
    if (st.pat === 'app') return {n:'AWS Storage Gateway', w:'The app keeps a local interface with a cache: <b>S3 File Gateway</b> for NFS or SMB (files become S3 objects), <b>Volume Gateway</b> for iSCSI, <b>Tape Gateway</b> for backup software that writes tape.' + (fits ? '' : ' Seed the existing data first (DataSync or the Data Transfer Terminal), because the first copy misses the deadline over this link.'), x:'DataSync copies on a schedule but gives the app no mount point; FSx File Gateway is closed to new customers.'};
    if (st.pat === 'sync') return {n:'AWS DataSync, scheduled', w:agent + ' Schedule the task with a cron or rate expression, <b>at most hourly</b>; each run moves only changes and verifies the transferred data with checksums.' + (fits ? '' : ' The first full copy misses the deadline: seed it with more bandwidth or the Data Transfer Terminal, then let DataSync keep up.'), x:'Storage Gateway fits only if an app must write through a local share; Transfer Family is for partner protocols.'};
    if (fits || st.src !== 'onprem') return {n:'AWS DataSync' + (st.src === 'aws' ? ' (agentless)' : ''), w:agent + ' Estimated time fits the deadline. One task can fill a 10 Gbps link; use filters or manifests and "verify only transferred data".' + (!fits ? ' The estimate misses the deadline: add bandwidth or run more tasks in parallel, because data in a cloud cannot be carried to a terminal.' : ''), x:'Snowball Edge is closed to new customers; physical transfer is not needed when the network meets the deadline.'};
    return {n:'AWS Data Transfer Terminal (or more bandwidth)', w:'The network needs about ' + Math.round(days) + ' days against a deadline of ' + dl + '. Options: order a temporary hosted Direct Connect connection and use DataSync, or copy to your own drives and upload them at one of the <b>10 Data Transfer Terminal</b> sites over at least two 100G links (billed per port-hour). Then use DataSync for the changes made since the copy.', x:'Snowball Edge is Legacy (closed to new customers on 7 Nov 2025) and is never the answer for a new design.'};
  }
  function draw(){
    var bits = (+st.size) * 8e12, rate = (+st.link) * 1e9 * (+st.share), sec = bits / rate;
    var r = pick(sec), days = sec / 86400, ok = days <= +st.dl;
    el.innerHTML = '<div class="anim-h"><b>&#9654; Move this data: chooser and transfer-time calculator</b></div><div class="stage">' +
      Q.map(function(q){
        return '<div style="margin:0 0 8px"><div class="small" style="color:var(--ink);font-weight:600;margin-bottom:3px">' + q.t + '</div>' +
          q.o.map(function(o){ return '<button class="btn sm' + (st[q.k] === o[0] ? ' pri' : '') + '" data-k="' + q.k + '" data-v="' + o[0] + '" style="margin:0 6px 4px 0">' + o[1] + '</button>'; }).join('') + '</div>';
      }).join('') +
      '<div style="margin-top:8px;border:1px solid var(--line2);border-radius:8px;padding:8px 12px;background:var(--soft2)"><b>Network time for the full copy:</b> ' + st.size + ' TB x 8 / (' + st.link + ' Gbps x ' + Math.round(+st.share * 100) + '%) = <b style="color:' + (ok ? 'var(--ok)' : 'var(--bad)') + '">' + dur(sec) + '</b> ' + (ok ? '(meets the deadline)' : '(misses the deadline)') + '</div>' +
      '<div class="pop" style="margin-top:10px;border:2px solid var(--ok);border-radius:10px;padding:10px 14px;background:var(--okbg)"><div style="font-weight:700;font-size:1.02rem">Recommended: ' + r.n + '</div><div style="margin-top:4px;font-size:.9rem">' + r.w + '</div><div class="small" style="margin-top:6px">Why not the others: ' + r.x + '</div></div></div>';
  }
  el.addEventListener('click', function(e){
    var b = e.target.closest('[data-k]'); if (!b) return;
    st[b.getAttribute('data-k')] = b.getAttribute('data-v'); draw();
  });
  draw();
})();
