/* ---------- d1s09: workforce sign-in through Identity Center ---------- */
(function(){
  var ACT = [
    {id:'user', n:'Alice (browser)', c:'#ED7100'},
    {id:'idp', n:'Corporate IdP (Okta)', c:'#232F3E'},
    {id:'ic', n:'IAM Identity Center', c:'#DD344C'},
    {id:'portal', n:'AWS access portal', c:'#DD344C'},
    {id:'acct', n:'Dev account: PowerUser role', c:'#CD2264'}
  ];
  Anim('a-d1s09-signin', {
    title:'Sign-in: IdP, SAML assertion, access portal, permission-set role',
    intro:'Okta is the identity source of an Identity Center organization instance. Alice is in the Okta group <b>Developers</b>, which is assigned permission set <b>PowerUser</b> in the Dev account. Press <b>Step</b>.',
    init:function(){ return {on:'', from:'', to:'', msg:'', ok:null, scim:false, tags:false, accts:false, creds:false}; },
    steps:[
      {c:'<b>Before any sign-in</b>, Okta has pushed Alice, the Developers group and her membership into Identity Center over <b>SCIM</b>. Provisioning happens ahead of time, not at sign-in.', f:function(s){ s.scim = true; s.from = 'idp'; s.to = 'ic'; s.msg = 'SCIM 2.0: create user alice@example.com, add to group Developers'; s.on = 'ic'; }},
      {c:'Alice opens the <b>AWS access portal</b> URL. She has no session, so Identity Center redirects her browser to Okta with a SAML authentication request (service-provider-initiated sign-in).', f:function(s){ s.from = 'portal'; s.to = 'idp'; s.msg = 'Redirect: SAML AuthnRequest to Okta'; s.on = 'user'; }},
      {c:'Okta checks her password and MFA, then returns a <b>signed SAML assertion</b> through the browser to Identity Center: <code>NameID = alice@example.com</code> plus attributes such as <code>Department = finance</code>.', f:function(s){ s.from = 'idp'; s.to = 'ic'; s.msg = 'HTTP POST: signed SAML assertion, NameID alice@example.com'; s.on = 'idp'; }},
      {p:'Identity Center has a valid signature from Okta. What else must be true before it accepts Alice?', c:'The <b>NameID must exactly match a user already provisioned</b> in Identity Center. That is why SCIM (or a manual user) is needed: if Alice had not been provisioned, sign-in would fail even though Okta authenticated her.', f:function(s){ s.ok = true; s.on = 'ic'; s.from = ''; s.to = ''; s.msg = 'Signature valid, NameID matches provisioned user: session in the access portal (8 hours by default)'; }},
      {c:'The <b>access portal</b> lists every account and permission set assigned to Alice or her groups: Dev / PowerUser. Nothing is assigned to her as an individual; access follows group membership.', f:function(s){ s.accts = true; s.on = 'portal'; s.msg = 'Portal shows: Dev account - PowerUser'; }},
      {p:'Alice picks Dev / PowerUser. Where do her AWS permissions come from now?', c:'From the <b>IAM role that Identity Center provisioned</b> for the PowerUser permission set in the Dev account. Identity Center gets <b>temporary credentials</b> for that role, valid for the set\'s session duration (1 hour by default, up to 12). There is no IAM user and no access key.', f:function(s){ s.creds = true; s.from = 'portal'; s.to = 'acct'; s.msg = 'Temporary credentials for the PowerUser role in Dev'; s.on = 'acct'; }},
      {c:'With <b>attributes for access control</b> enabled, <code>Department = finance</code> becomes a <b>session tag</b>. Policies in the permission set can compare <code>aws:PrincipalTag/Department</code> with resource tags: ABAC fed from the directory.', f:function(s){ s.tags = true; s.on = 'acct'; s.msg = 'Session tags on the role session: Department = finance'; }},
      {c:'Alice is in the Dev console. The same portal session also feeds the AWS CLI with short-term credentials. When HR removes her from Developers in Okta, SCIM removes the membership and the assignment disappears from her portal.', f:function(s){ s.from = 'acct'; s.to = 'user'; s.msg = 'Console session in the Dev account'; s.on = 'user'; }}
    ],
    render:function(s, el){
      var lanes = ACT.map(function(a){
        var hi = s.on === a.id, isF = s.from === a.id, isT = s.to === a.id;
        var extra = '';
        if (a.id === 'ic' && s.scim) extra += '<div class="small">user alice, group Developers</div>';
        if (a.id === 'ic' && s.ok) extra += '<div class="small" style="color:var(--ok)">&#10003; NameID matched</div>';
        if (a.id === 'portal' && s.accts) extra += '<div class="small">Dev - PowerUser</div>';
        if (a.id === 'acct' && s.creds) extra += '<div class="small">temporary credentials</div>';
        if (a.id === 'acct' && s.tags) extra += '<div class="small">tag Department=finance</div>';
        return '<div class="' + (hi ? 'pop' : '') + '" style="flex:1;min-width:120px;border-radius:9px;padding:8px;text-align:center;background:' + a.c + ';color:#fff;box-shadow:' + (hi ? '0 0 0 3px var(--accent)' : 'none') + ';opacity:' + (hi || isF || isT ? 1 : .6) + '">' +
          '<b style="font-size:.86rem">' + esc(a.n) + '</b>' + (isF ? '<div class="small">sends &rarr;</div>' : '') + (isT ? '<div class="small">&rarr; receives</div>' : '') + extra + '</div>';
      }).join('');
      var msg = s.msg ? '<div class="flash" style="margin-top:10px;border:1px solid var(--line2);border-radius:8px;padding:8px 10px;background:var(--card);font-size:.86rem"><b>Message:</b> ' + esc(s.msg) + '</div>' : '';
      el.innerHTML = '<div style="display:flex;gap:8px;flex-wrap:wrap">' + lanes + '</div>' + msg +
        '<div class="legend"><span><i style="background:#232F3E"></i>external IdP</span><span><i style="background:#DD344C"></i>Identity Center</span><span><i style="background:#CD2264"></i>member account</span></div>';
    }
  });
})();
