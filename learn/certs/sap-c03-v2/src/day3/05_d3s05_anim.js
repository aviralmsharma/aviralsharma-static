/* ---------- d3s05: push, scan, sign, lifecycle cleanup, deploy gate ---------- */
(function(){
  var STAGES = [['push', 'Push'], ['immut', 'Tag check'], ['scan', 'Scan'], ['sign', 'Sign'], ['life', 'Lifecycle'], ['gate', 'Deploy gate']];
  Anim('a-d3s05-chain', {
    title:'One image through the supply chain: push, scan, sign, clean up, deploy',
    intro:'Repository <b>payments</b> is set to <code>IMMUTABLE_WITH_EXCLUSION</code> (exclusion: <code>latest</code>), the registry has <b>enhanced continuous scanning</b> and a <b>managed signing</b> rule for <code>payments*</code>, and the EKS cluster runs an admission controller that requires a signature from the release signing profile. Press <b>Step</b>.',
    init:function(){ return {st:'', imgs:[{t:'v1.4.1', d:'sha256:4a7e...', scan:'0 critical', sig:'signed', sc:'standard'}], other:'30 untagged images, v1.0 to v1.3 not pulled for 200 days', ev:null, hl:''}; },
    steps:[
      {c:'The pipeline role pushes <b>payments:v1.4.2</b> and moves <b>latest</b> to it. ECR stores the manifest and layers; the digest <code>sha256:9f1c...</code> identifies these exact bits forever.',
       f:function(s){ s.st = 'push'; s.imgs.push({t:'v1.4.2, latest', d:'sha256:9f1c...', scan:'pending', sig:'pending', sc:'standard'}); s.imgs[0].t = 'v1.4.1'; s.ev = {ok:true, t:'PutImage succeeded: v1.4.2 and latest point to sha256:9f1c...'}; s.hl = 'v1.4.2, latest'; }},
      {p:'An hour later a developer rebuilds with a small fix and pushes it again as <b>v1.4.2</b>. What does ECR do?',
       c:'<b>Rejected</b> with <code>ImageTagAlreadyExistsException</code>: v1.4.2 is immutable, so every task that runs v1.4.2 runs the same code. Pushing the new build as <b>latest</b> would succeed, because latest is an exclusion. The fix gets a new version tag instead.',
       f:function(s){ s.st = 'immut'; s.ev = {ok:false, t:'PutImage payments:v1.4.2 -> ImageTagAlreadyExistsException'}; s.hl = ''; }},
      {c:'<b>Enhanced scanning</b> runs on push through Amazon Inspector and finds one <b>high</b> CVE in a programming-language package (basic scanning would have checked OS packages only). Because scanning is continuous, Inspector rescans this image whenever a new CVE matches, within the rescan duration.',
       f:function(s){ s.st = 'scan'; s.imgs[1].scan = '1 high (language package)'; s.ev = {ok:true, t:'Inspector finding created; EventBridge rule notifies the payments team'}; s.hl = 'v1.4.2, latest'; }},
      {c:'<b>Managed signing</b> matches the rule for <code>payments*</code>, signs the image digest through AWS Signer with the pusher\'s identity and profile <b>release-signer</b>, and stores the signature as an <b>OCI referrer</b> next to the image. No signing tool ran in the pipeline.',
       f:function(s){ s.st = 'sign'; s.imgs[1].sig = 'signed (release-signer)'; s.ev = {ok:true, t:'Image signing status: successful; signature pushed to the repository'}; s.hl = 'v1.4.2, latest'; }},
      {c:'The <b>lifecycle policy</b> runs by priority. Rule 1 (<code>untagged</code>, sinceImagePushed 7 days, expire) deletes the 30 untagged images. Rule 2 (<code>v*</code>, sinceImagePulled 180 days, transition) moves v1.0 to v1.3 to the <b>archive</b> class: kept for audits, 90-day minimum charge, about 20 minutes to restore.',
       f:function(s){ s.st = 'life'; s.other = 'untagged: expired (0 left); v1.0 to v1.3: archive storage class'; s.ev = {ok:true, t:'Lifecycle: 30 images expired, 4 images transitioned to archive'}; s.hl = 'other'; }},
      {c:'The team fixes the CVE, pushes <b>v1.4.3</b> (scanned clean, signed), and deploys a pod that references it <b>by digest</b>. The admission controller (Kyverno with the Notation and AWS Signer integration) finds a signature from release-signer that matches its trust policy: the pod is <b>admitted</b>.',
       f:function(s){ s.st = 'gate'; s.imgs[1].t = 'v1.4.2'; s.imgs.push({t:'v1.4.3, latest', d:'sha256:c2d8...', scan:'0 critical, 0 high', sig:'signed (release-signer)', sc:'standard'}); s.ev = {ok:true, t:'Pod admitted: signature verified for sha256:c2d8...'}; s.hl = 'v1.4.3, latest'; }},
      {p:'An engineer deploys a pod with an image built on a laptop and pushed to a <b>sandbox</b> repository that no signing rule covers. What happens at the deploy gate?',
       c:'<b>Rejected.</b> The image has no signature from a trusted profile, so the admission policy denies the pod before it starts. Signing proves <b>who published</b> the image, and the gate turns that into a rule: only images from the pipeline run in the cluster. Scanning and signing answer different questions, so you need both.',
       f:function(s){ s.st = 'gate'; s.ev = {ok:false, t:'Admission denied: no trusted signature for sandbox/tool@sha256:77ab...'}; s.hl = ''; }}
    ],
    render:function(s, el){
      var row = '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">' + STAGES.map(function(x){
        var on = s.st === x[0];
        return '<div class="' + (on ? 'pop' : '') + '" style="flex:1;min-width:90px;text-align:center;padding:6px 4px;border-radius:8px;font-size:.84rem;font-weight:600;' +
          (on ? 'background:var(--accent);color:#fff' : 'background:var(--soft2);color:var(--muted)') + '">' + x[1] + '</div>';
      }).join('&rarr;') + '</div>';
      var tbl = '<div class="tw"><table class="t"><tr><th>Tags</th><th>Digest</th><th>Scan</th><th>Signature</th><th>Storage</th></tr>' + s.imgs.map(function(i){
        return '<tr class="' + (s.hl === i.t ? 'flash' : '') + '"><td>' + esc(i.t) + '</td><td><code>' + esc(i.d) + '</code></td><td>' + esc(i.scan) + '</td><td>' + esc(i.sig) + '</td><td>' + esc(i.sc) + '</td></tr>';
      }).join('') + '</table></div>';
      var other = '<div class="small ' + (s.hl === 'other' ? 'pop' : '') + '" style="margin-top:4px"><b>Older images:</b> ' + esc(s.other) + '</div>';
      var ev = s.ev ? '<div class="pop" style="margin-top:8px;padding:8px 10px;border-radius:8px;font-size:.88rem;background:' + (s.ev.ok ? 'var(--tint-g)' : 'var(--tint-r)') + '"><b style="color:' + (s.ev.ok ? 'var(--ok)' : 'var(--bad)') + '">' + (s.ev.ok ? 'OK: ' : 'BLOCKED: ') + '</b>' + esc(s.ev.t) + '</div>' : '';
      el.innerHTML = row + '<div style="font-weight:700;margin-bottom:4px">Repository payments (private registry, us-east-1)</div>' + tbl + other + ev;
    }
  });
})();
