/* ---------- d1s10: pick a workload, step through how it gets credentials ---------- */
(function(){
  var host = document.getElementById('a-d1s10-creds');
  if (!host) return;
  var SEC = '#DD344C', CMP = '#ED7100', STO = '#7AA116', DB = '#527FFF', NET = '#8C4FFF';
  var W = {
    web: {
      label: 'Web app user to your API',
      intro: 'A user opens a single-page app, signs in with the company SAML IdP through Cognito managed login, and calls an API Gateway REST API. Press <b>Step</b>.',
      actors: [{n:'Browser (SPA)'}, {n:'Cognito user pool', c:SEC}, {n:'Corporate SAML IdP'}, {n:'API Gateway', c:NET}, {n:'Lambda backend', c:CMP}],
      steps: [
        {fr:0, to:1, l:'/oauth2/authorize + code_challenge', c:'The app redirects to <b>managed login</b> with a <b>PKCE code_challenge</b>: a hash of a random code_verifier that the app keeps in memory.'},
        {fr:1, to:2, l:'SAML AuthnRequest', c:'The user picks the company IdP. The user pool acts as a <b>SAML service provider</b>; MFA happens at the IdP.'},
        {fr:2, to:1, l:'SAML assertion', c:'The IdP posts a signed assertion. Cognito maps its attributes onto a federated user in the pool.'},
        {fr:1, to:0, l:'redirect ?code=...', c:'Cognito redirects back with a short-lived, single-use <b>authorization code</b>. It is not a token yet.'},
        {fr:0, to:1, l:'/oauth2/token code + code_verifier', p:'Malware on the device intercepted the code in the last step. Why can it not redeem the code itself?', c:'Cognito hashes the <b>code_verifier</b> and compares it with the challenge from step 1. Only the app that started the flow has the verifier. Cognito returns <b>ID, access and refresh tokens</b>; a pre token generation trigger (V2_0) added a <b>tenant_id</b> claim to the access token.'},
        {fr:0, to:3, l:'Authorization: Bearer access token', c:'The app calls the API with the <b>access token</b>, not the ID token: the method requires a scope.'},
        {fr:3, to:3, l:'check signature, expiry, scopes', c:'The <b>Cognito user pool authorizer</b> validates the JWT signature against the pool\'s public keys, the expiry and the required scope. A bad token is rejected before the backend runs.'},
        {fr:3, to:4, l:'claims in request context', c:'The backend reads <b>sub</b> and <b>tenant_id</b> from the validated claims and can ask Verified Permissions for record-level decisions. The browser never held AWS credentials.'}
      ]
    },
    mobile: {
      label: 'Mobile app uploading to S3',
      intro: 'A photo app must upload straight to S3, and each user may write only to their own prefix. Press <b>Step</b>.',
      actors: [{n:'Mobile app'}, {n:'Cognito user pool', c:SEC}, {n:'Cognito identity pool', c:SEC}, {n:'AWS STS', c:SEC}, {n:'Amazon S3', c:STO}],
      steps: [
        {fr:0, to:1, l:'sign in', c:'The user signs in to the <b>user pool</b> and the app receives an <b>ID token</b>.'},
        {fr:0, to:2, l:'GetId (ID token)', c:'The app gives the ID token to the <b>identity pool</b> and gets a stable <b>identity ID</b> for this user.'},
        {fr:2, to:2, l:'choose IAM role', p:'The app also lets people browse before they sign in, with no token at all. What can the identity pool do for them?', c:'With <b>guest access</b> enabled, unauthenticated identities get a separate, tightly limited role. Signed-in users get a role from <b>rules</b> on token claims, the <code>cognito:preferred_role</code> claim, or the default authenticated role.'},
        {fr:0, to:2, l:'GetCredentialsForIdentity', c:'In the enhanced flow the app asks the identity pool for credentials, and Cognito calls STS on its behalf.'},
        {fr:2, to:3, l:'AssumeRoleWithWebIdentity', c:'The role trusts <code>cognito-identity.amazonaws.com</code>, with conditions that <b>aud</b> is this identity pool and <b>amr</b> is authenticated.'},
        {fr:3, to:0, l:'temporary credentials', c:'Access key ID, secret key and <b>session token</b>, valid for a short time. No long-term key ships in the app.'},
        {fr:0, to:4, l:'PutObject (SigV4)', c:'The upload is signed with SigV4. The role policy allows only <code>users/${cognito-identity.amazonaws.com:sub}/*</code>, so each user is fenced into their own prefix.'}
      ]
    },
    pod: {
      label: 'Pod in Amazon EKS',
      intro: 'A pod in namespace <b>payments</b> must read a DynamoDB table. The platform team uses <b>EKS Pod Identity</b>. Press <b>Step</b>.',
      actors: [{n:'App in pod (SDK)'}, {n:'Pod Identity Agent', c:CMP}, {n:'EKS Auth API', c:CMP}, {n:'AWS STS', c:SEC}, {n:'DynamoDB', c:DB}],
      steps: [
        {fr:2, to:2, l:'association: payments/app-sa to role', c:'An administrator creates a <b>Pod Identity association</b> (cluster, namespace, service account to role) in the EKS API. The role trusts <code>pods.eks.amazonaws.com</code>. <b>No IAM OIDC provider</b> is created.'},
        {fr:0, to:1, l:'credentials request + SA token', c:'EKS set environment variables in the pod that point the SDK at the <b>Pod Identity Agent</b> on the node. The SDK sends the pod\'s service account token.'},
        {fr:1, to:2, l:'AssumeRoleForPodIdentity', c:'The agent passes the token to the <b>EKS Auth API</b>, which validates it and finds the association.'},
        {fr:2, to:3, l:'AssumeRole + TagSession', p:'The same role is used by this app in 12 clusters. How can its policy limit each namespace to its own table without 12 roles?', c:'EKS adds <b>session tags</b>: eks-cluster-name, kubernetes-namespace, kubernetes-service-account and more. The policy compares <code>aws:PrincipalTag/kubernetes-namespace</code> with a tag on the table: <b>ABAC</b>.'},
        {fr:2, to:0, l:'temporary credentials (via agent)', c:'Credentials go back through the agent to the pod. Your code never calls STS, so it uses no STS quota.'},
        {fr:0, to:4, l:'GetItem', c:'The call succeeds only for the table whose tag matches the namespace tag. Other pods on the same node cannot get these credentials when node IMDS access is restricted.'},
        {fr:2, to:3, l:'(optional) chain to target role in data account', c:'Since Jun 2025 the association can name a <b>target role</b> in another account; EKS chains the two AssumeRole calls. With <b>IRSA</b> instead, the SDK would call <code>AssumeRoleWithWebIdentity</code> itself and each cluster would need its own OIDC provider in the role\'s trust policy.'}
      ]
    },
    onprem: {
      label: 'On-premises server',
      intro: 'A batch server in the data centre uploads reports to S3. Today it has an IAM user access key in a config file. Press <b>Step</b>.',
      actors: [{n:'Company CA / Private CA', c:SEC}, {n:'Server + signing helper'}, {n:'IAM Roles Anywhere', c:SEC}, {n:'IAM role (STS)', c:SEC}, {n:'Amazon S3', c:STO}],
      steps: [
        {fr:0, to:1, l:'issue X.509 certificate', c:'The existing PKI issues the server a certificate; the <b>private key stays on the server</b>.'},
        {fr:2, to:2, l:'trust anchor + profile', c:'In AWS you create a <b>trust anchor</b> (the CA certificate, or an AWS Private CA) and a <b>profile</b> listing the roles the server may assume and the session duration.'},
        {fr:1, to:1, l:'credential_process: aws_signing_helper', c:'The SDK config runs the <b>credential helper</b> with the certificate, key, trust anchor ARN, profile ARN and role ARN. The access key file is deleted.'},
        {fr:1, to:2, l:'CreateSession (cert + signature)', c:'The helper signs a <b>CreateSession</b> request with the private key and sends the certificate chain.'},
        {fr:2, to:2, l:'verify chain, CRL, profile', p:'The server is retired but its certificate is valid for 9 more months. How do you stop it from getting credentials?', c:'Roles Anywhere checks the signature, the chain up to the trust anchor, the profile and <b>revocation</b>: revoke the certificate and <b>import the new CRL</b> (or turn on automatic CRL distribution point checks). Without that, a revoked but unexpired certificate still works.'},
        {fr:2, to:3, l:'AssumeRole, SetSourceIdentity, TagSession', c:'The role trust policy can require the certificate CN (<code>aws:PrincipalTag/x509Subject/CN</code>) and the trust anchor ARN (<code>aws:SourceArn</code>). The source identity is the CN; the session name is the serial number.'},
        {fr:3, to:1, l:'temporary credentials (900 s to 12 h)', c:'Credentials last between 900 and 43,200 seconds; the helper fetches new ones when they expire.'},
        {fr:1, to:4, l:'PutObject (SigV4)', c:'Same IAM, SCP and CloudTrail story as any role session, and nothing long-lived to leak from the server.'}
      ]
    }
  };
  var ORDER = ['web', 'mobile', 'pod', 'onprem'];

  function render(wk, s, el){
    var A = wk.actors, n = A.length, colW = 900 / n, top = 56, rowH = 40;
    var H = top + wk.steps.length * rowH + 16;
    var svg = '<svg viewBox="0 0 900 ' + H + '" style="width:100%;min-width:640px;font-size:12px">' +
      '<defs><marker id="d10a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--muted)"/></marker>' +
      '<marker id="d10b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--accent)"/></marker></defs>';
    A.forEach(function(a, i){
      var cx = colW * i + colW / 2;
      var fill = a.c ? 'fill:' + a.c : 'fill:var(--card);stroke:var(--line2)';
      var tc = a.c ? 'fill:#fff' : 'fill:var(--ink)';
      svg += '<rect x="' + (cx - colW / 2 + 6) + '" y="6" width="' + (colW - 12) + '" height="34" rx="6" style="' + fill + '"/>' +
        '<text x="' + cx + '" y="28" text-anchor="middle" style="' + tc + ';font-weight:600">' + esc(a.n) + '</text>' +
        '<line x1="' + cx + '" y1="40" x2="' + cx + '" y2="' + (H - 6) + '" style="stroke:var(--line2);stroke-dasharray:4 4"/>';
    });
    for (var k = 0; k < s.k; k++){
      var st = wk.steps[k], cur = (k === s.k - 1), y = top + k * rowH + 14;
      var x1 = colW * st.fr + colW / 2, x2 = colW * st.to + colW / 2;
      var col = cur ? 'var(--accent)' : 'var(--muted)', op = cur ? 1 : 0.55;
      svg += '<g class="' + (cur ? 'pop' : '') + '" style="opacity:' + op + '">';
      if (st.fr === st.to){
        var bw = Math.max(140, (st.l.length + 4) * 6);
        var bx = Math.max(4, Math.min(896 - bw, x1 - bw / 2));
        svg += '<rect x="' + bx + '" y="' + (y - 13) + '" width="' + bw + '" height="22" rx="5" style="fill:var(--tint-p);stroke:' + col + '"/>' +
          '<text x="' + (bx + bw / 2) + '" y="' + (y + 2) + '" text-anchor="middle" style="fill:var(--ink);font-size:10.5px">' + (k + 1) + '. ' + esc(st.l) + '</text>';
      } else {
        var dir = x2 > x1 ? 1 : -1;
        svg += '<line x1="' + (x1 + 4 * dir) + '" y1="' + y + '" x2="' + (x2 - 6 * dir) + '" y2="' + y + '" style="stroke:' + col + ';stroke-width:' + (cur ? 2.5 : 1.5) + '" marker-end="url(#' + (cur ? 'd10b' : 'd10a') + ')"/>' +
          '<text x="' + ((x1 + x2) / 2) + '" y="' + (y - 5) + '" text-anchor="middle" style="fill:var(--ink);font-size:10.5px">' + (k + 1) + '. ' + esc(st.l) + '</text>';
      }
      svg += '</g>';
    }
    svg += '</svg>';
    el.innerHTML = svg;
  }

  function cfg(key){
    var wk = W[key];
    return {
      title: 'How it gets credentials: ' + wk.label,
      intro: wk.intro,
      init: function(){ return {k:0}; },
      steps: wk.steps.map(function(st, i){
        var o = {c: st.c, f: function(s){ s.k = i + 1; }};
        if (st.p) o.p = st.p;
        return o;
      }),
      render: function(s, el){ render(wk, s, el); }
    };
  }

  host.innerHTML = '<div class="anim-h"><b>&#9654; Pick a workload, then step through its credential flow</b></div>' +
    '<div class="ctl" id="a-d1s10-pick" style="border-top:0;border-bottom:1px solid var(--line2)"></div><div id="a-d1s10-creds-run"></div>';
  var pick = document.getElementById('a-d1s10-pick');
  function choose(key){
    pick.innerHTML = ORDER.map(function(k){
      return '<button class="btn' + (k === key ? ' pri' : '') + '" data-w="' + k + '">' + esc(W[k].label) + '</button>';
    }).join('');
    Anim('a-d1s10-creds-run', cfg(key));
  }
  pick.addEventListener('click', function(e){
    var b = e.target.closest('[data-w]'); if (!b) return;
    choose(b.getAttribute('data-w'));
  });
  choose('web');
})();
