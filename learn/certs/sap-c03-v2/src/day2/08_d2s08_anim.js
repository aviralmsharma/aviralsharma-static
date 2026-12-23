/* ---------- d2s08: certificate and HSM chooser ---------- */
(function(){
  var el = document.getElementById('a-d2s08-pick'); if (!el) return;
  var R = [
    {k:'pub', t:'Public HTTPS on ALB, CloudFront or API Gateway',
     name:'ACM public certificate, DNS-validated',
     why:'Free on integrated services, the private key never leaves AWS, and ACM <b>renews automatically</b> while the CNAME stays in place. For CloudFront request it in <b>us-east-1</b>; for ALBs, in each ALB Region. Pair it with a TLS 1.3 security policy set explicitly in IaC.',
     not:'Imported certificates need manual re-import; email validation needs a human at every renewal and is being retired in 2027.'},
    {k:'host', t:'Public certificate on EC2, containers or on-premises servers',
     name:'ACM exportable public certificate (or ACME)',
     why:'Exportable certificates give you the private key to install yourself; they are free since 29 Nov 2026 (paid before). ACME lets standard clients request and renew them. You own installation and renewal on each host, which matters as validity drops to 100 and then 47 days.',
     not:'A standard ACM certificate cannot be installed on a host. Private CA certificates are not trusted by browsers.'},
    {k:'mtls', t:'Internal services authenticate each other (mTLS)',
     name:'AWS Private CA plus mTLS on ALB, NLB, API Gateway or CloudFront',
     why:'A private hierarchy (root plus subordinates) in a security account, <b>shared with RAM</b>. Clients and services get private certificates; the load balancer checks them in <b>verify mode</b> against a trust store holding your CA bundle and CRLs.',
     not:'Public CAs certify only public domain names that you prove you own; they will not issue certificates for internal hostnames or service identities under your own rules.'},
    {k:'short', t:'Thousands of short-lived certificates for pods and jobs',
     name:'AWS Private CA in short-lived certificate mode',
     why:'Certificates valid for <b>at most 7 days</b>, at 50 USD per CA per month instead of 400 USD. Short validity limits the damage of a stolen key and removes most revocation work.',
     not:'General-purpose mode works but costs more; long validity means you must publish and check revocation lists reliably.'},
    {k:'single', t:'Regulation: dedicated single-tenant HSM, FIPS 140-3 Level 3, PKCS #11',
     name:'AWS CloudHSM (hsm2m.medium)',
     why:'Single-tenant HSMs in your VPC, FIPS 140-3 Level 3. <b>You</b> create HSM users and keys; AWS cannot see or use them. Apps use PKCS #11, JCE, CNG/KSP or OpenSSL. Run at least 2 HSMs in different AZs.',
     not:'KMS is also FIPS 140-3 Level 3, but multi-tenant and AWS-operated. hsm1.medium is Legacy (end of support 31 Mar 2026).'},
    {k:'kmsown', t:'Keep KMS integrations (S3, EBS) but keys on HSMs you control',
     name:'KMS custom key store backed by CloudHSM',
     why:'Services keep calling KMS, but key material lives in your CloudHSM cluster, which needs <b>2 active HSMs in different AZs</b>. Covered in full in Day 2, KMS in depth.',
     not:'Plain CloudHSM has no native S3 or EBS integration; plain KMS does not give you the dedicated HSM.'},
    {k:'held', t:'Keys must never be inside AWS (customer-held keys)',
     name:'KMS external key store (XKS)',
     why:'Key material stays in your own key manager outside AWS, reached through your XKS proxy; AWS services still use KMS APIs. You own its availability. See Day 2, KMS in depth.',
     not:'CloudHSM and the CloudHSM key store keep key material in HSMs that run inside AWS data centers, even though only you control them.'}
  ];
  var cur = 'pub';
  function draw(){
    var r = R.filter(function(x){ return x.k === cur; })[0];
    el.innerHTML = '<div class="anim-h"><b>&#9654; Pick a requirement, see the service and why</b></div><div class="stage">' +
      '<div style="margin-bottom:8px">' + R.map(function(x){
        return '<button class="btn sm' + (x.k === cur ? ' pri' : '') + '" data-k="' + x.k + '" style="margin:0 6px 6px 0;text-align:left">' + x.t + '</button>';
      }).join('') + '</div>' +
      '<div class="pop" style="margin-top:6px;border:2px solid var(--ok);border-radius:10px;padding:10px 14px;background:var(--tint-g)">' +
      '<div style="font-weight:700;font-size:1.02rem;color:var(--ink)">Use: ' + r.name + '</div>' +
      '<div style="margin-top:4px;font-size:.9rem;color:var(--ink)">' + r.why + '</div>' +
      '<div class="small" style="margin-top:6px;color:var(--muted)">Why not the near-miss: ' + r.not + '</div></div></div>';
  }
  el.addEventListener('click', function(e){
    var b = e.target.closest('[data-k]'); if (!b) return;
    cur = b.getAttribute('data-k'); draw();
  });
  draw();
})();
