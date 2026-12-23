/* ---------- d2s07: envelope encryption, encrypt then decrypt ---------- */
(function(){
  Anim('a-d2s07-envelope', {
    title:'Envelope encryption step by step: encrypt a file, then decrypt it',
    intro:'An app must store a 50 MB report in S3, protected by the symmetric customer managed key <b>alias/reports</b>. Press <b>Step</b>.',
    init:function(){ return {tried:false, pt:false, ek:false, file:'plain', stored:false, call:null, hl:''}; },
    steps:[
      {p:'Predict: why not simply call kms:Encrypt with the whole 50 MB file?', c:'<b>Encrypt fails</b>: with a symmetric key it accepts at most <b>4,096 bytes</b>. Even if it accepted more, you would ship all your data to KMS over the network and spend a request quota on every block. KMS is built to protect <b>keys</b>, not bulk data.', f:function(s){ s.tried = true; s.call = {api:'Encrypt(KeyId=alias/reports, Plaintext=50 MB)', res:'Request rejected: Plaintext is limited to 4,096 bytes', ok:false}; s.hl = 'call'; }},
      {c:'The app calls <b>GenerateDataKey</b>. KMS creates a fresh 256-bit data key inside its HSMs and returns it <b>twice</b>: as <b>Plaintext</b> and as <b>CiphertextBlob</b> (encrypted under alias/reports). The encryption context is bound to the blob.', f:function(s){ s.tried = false; s.pt = true; s.ek = true; s.call = {api:'GenerateDataKey(KeyId=alias/reports, KeySpec=AES_256, EncryptionContext={"dept":"finance"})', res:'Plaintext + CiphertextBlob', ok:true}; s.hl = 'app'; }},
      {c:'The app encrypts the 50 MB file <b>locally</b> with the plaintext data key (AES-GCM). No data went to KMS.', f:function(s){ s.file = 'enc'; s.call = null; s.hl = 'file'; }},
      {c:'The app <b>erases the plaintext data key</b> from memory and stores the <b>encrypted data key next to the ciphertext</b>: that pair is the "envelope". Anyone who steals the object has ciphertext plus a key they cannot open without KMS.', f:function(s){ s.pt = false; s.stored = true; s.hl = 'store'; }},
      {p:'Days later a reader sends the stored CiphertextBlob to Decrypt with EncryptionContext {"dept":"hr"}. Its role is allowed to decrypt. What happens?', c:'<b>InvalidCiphertextException.</b> The encryption context is additional authenticated data: Decrypt needs the <b>exact same pairs</b>, case-sensitive. Permission alone is not enough, which is why a context condition is a cheap second check.', f:function(s){ s.call = {api:'Decrypt(CiphertextBlob, EncryptionContext={"dept":"hr"})', res:'InvalidCiphertextException', ok:false}; s.hl = 'call'; }},
      {c:'Retry with {"dept":"finance"}. No KeyId is needed: for symmetric keys the key ID is <b>inside the blob</b>. KMS checks the key policy, IAM and grants, unwraps the data key in the HSM and returns the <b>plaintext data key</b>. CloudTrail records the call with the context.', f:function(s){ s.pt = true; s.call = {api:'Decrypt(CiphertextBlob, EncryptionContext={"dept":"finance"})', res:'Plaintext data key', ok:true}; s.hl = 'app'; }},
      {c:'The app decrypts the file locally and erases the data key again. Total KMS traffic: <b>one call to encrypt, one call to decrypt</b>, a few hundred bytes each. The KMS key itself never left KMS. This is what S3, EBS and RDS do for you with SSE-KMS.', f:function(s){ s.file = 'plain'; s.pt = false; s.call = null; s.hl = 'file'; }}
    ],
    render:function(s, el){
      function box(title, sub, body, key, col){
        return '<div class="' + (s.hl === key ? 'pop' : '') + '" style="flex:1;min-width:200px;border:2px solid ' + col + ';border-radius:10px;padding:8px 10px"><div style="font-weight:700">' + title + '</div><div class="small" style="color:var(--muted)">' + sub + '</div>' + body + '</div>';
      }
      function chip(txt, bg){ return '<div style="display:inline-block;margin:6px 6px 0 0;padding:4px 8px;border-radius:6px;color:#fff;font-size:.8rem;background:' + bg + '">' + txt + '</div>'; }
      var fileChip = s.file === 'enc' ? chip('report.pdf: CIPHERTEXT', '#527FFF') : chip('report.pdf: plaintext 50 MB', '#ED7100');
      var appBody = '<div class="' + (s.hl === 'file' ? 'flash' : '') + '">' + fileChip + '</div>' +
        (s.pt ? chip('plaintext data key (memory)', '#DD344C') : '<div class="small" style="margin-top:6px;color:var(--muted)">no plaintext key in memory</div>') +
        (s.ek && !s.stored ? chip('encrypted data key', '#7AA116') : '');
      var storeBody = s.stored ? chip('ciphertext 50 MB', '#527FFF') + chip('encrypted data key + context', '#7AA116') : '<div class="small" style="margin-top:6px;color:var(--muted)">nothing stored yet</div>';
      var kmsBody = chip('alias/reports (symmetric)', '#DD344C') + '<div class="small" style="margin-top:6px">Key material stays in FIPS-validated HSMs. Checks key policy, IAM, grants and encryption context.</div>';
      var call = '';
      if (s.call){
        call = '<div class="pop" style="margin-top:10px;border:1px solid var(--line2);border-radius:8px;padding:8px 10px;font-size:.85rem;background:' + (s.call.ok ? 'var(--tint-g)' : 'var(--tint-r)') + '"><code>' + esc(s.call.api) + '</code><br>&rarr; <b style="color:' + (s.call.ok ? 'var(--ok)' : 'var(--bad)') + '">' + esc(s.call.res) + '</b></div>';
      }
      el.innerHTML = '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
        box('Application', 'your code or an AWS service', appBody, 'app', '#ED7100') +
        box('Storage (S3 object)', 'what is written to disk', storeBody, 'store', '#7AA116') +
        box('AWS KMS', 'Region-local service', kmsBody, 'kms', '#DD344C') + '</div>' + call;
    }
  });
})();

/* ---------- d2s07: cross-account decrypt with toggles and a prediction ---------- */
(function(){
  var el = document.getElementById('a-d2s07-xacct');
  if (!el) return;
  var S = {kt:'cmk', kp:'acct', iam:'allow', id:'arn', guess:null};
  var OPT = {
    kt:[['cmk','Customer managed key'], ['awsm','AWS managed key (aws/s3)']],
    kp:[['none','No statement for account B'], ['acct','Allows arn:aws:iam::444455556666:root'], ['role','Allows role/AppRole in B'], ['other','Allows only role/ReportRole in B']],
    iam:[['none','No KMS permission'], ['allow','Allows kms:Decrypt on the key ARN']],
    id:[['arn','Key ARN arn:aws:kms:...:111122223333:key/1234abcd...'], ['alias','Alias name alias/app-data']]
  };
  var PRE = [
    ['Classic setup', {kt:'cmk', kp:'acct', iam:'allow', id:'arn'}],
    ['Forgot the IAM side', {kt:'cmk', kp:'role', iam:'none', id:'arn'}],
    ['Wrong role named', {kt:'cmk', kp:'other', iam:'allow', id:'arn'}],
    ['Used the alias name', {kt:'cmk', kp:'acct', iam:'allow', id:'alias'}],
    ['AWS managed key', {kt:'awsm', kp:'acct', iam:'allow', id:'arn'}]
  ];
  function verdict(){
    if (S.id === 'alias') return {ok:false, r:'NotFoundException', why:'A bare alias name or key ID is looked up in the <b>caller\'s own account</b> (B), where alias/app-data does not exist. Cross-account calls must use the <b>key ARN or alias ARN</b>.'};
    if (S.kt === 'awsm') return {ok:false, r:'AccessDenied', why:'An AWS managed key policy is written by the service and <b>cannot be edited</b>; it allows only principals in account A through that service (kms:CallerAccount plus kms:ViaService). Data under an AWS managed key cannot be shared across accounts: re-encrypt it with a customer managed key.'};
    if (S.kp === 'none') return {ok:false, r:'AccessDenied', why:'The key policy is the primary control and does not mention account B. An IAM policy in B can only <b>delegate</b> what the key policy in A already allows, so it has nothing to delegate.'};
    if (S.kp === 'other') return {ok:false, r:'AccessDenied', why:'The key policy names only ReportRole. Admins in B can delegate the key to ReportRole, but not to AppRole: IAM in the other account can grant <b>only principals and actions the key policy names</b>.'};
    if (S.iam === 'none') return {ok:false, r:'AccessDenied', why:'Cross-account use always needs <b>both</b> policies, even when the key policy names AppRole directly. Without an Allow in an IAM policy in account B, the request ends in an implicit deny in B.'};
    return {ok:true, r:'Plaintext data key returned', why:'The key policy in A allows ' + (S.kp === 'acct' ? 'account B (its admins may delegate to any role)' : 'AppRole specifically') + ', the IAM policy in B allows kms:Decrypt on the key ARN, and the call uses the key ARN. Account B pays for the request and it counts against B\'s request quota; both accounts log it in CloudTrail.'};
  }
  function sel(k){
    var dis = (k === 'kp' && S.kt === 'awsm') ? ' disabled' : '';
    return '<select data-k="' + k + '"' + dis + ' style="max-width:100%">' + OPT[k].map(function(o){ return '<option value="' + o[0] + '"' + (S[k] === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
  }
  function draw(){
    var v = verdict();
    var res;
    if (S.guess === null){
      res = '<div style="margin-top:10px;padding:8px 10px;border:1px dashed var(--line2);border-radius:8px"><b>Predict:</b> role AppRole in account B calls <code>kms:Decrypt</code> on the key in account A. Will it work? ' +
        '<button class="btn sm" data-g="1">It works</button> <button class="btn sm" data-g="0">It fails</button></div>';
    } else {
      var right = (S.guess === 1) === v.ok;
      res = '<div class="pop" style="margin-top:10px;padding:8px 10px;border-radius:8px;background:' + (v.ok ? 'var(--tint-g)' : 'var(--tint-r)') + '">' +
        '<div style="font-weight:700;color:' + (v.ok ? 'var(--ok)' : 'var(--bad)') + '">' + (v.ok ? 'ALLOW: ' : 'DENY: ') + esc(v.r) + '</div>' +
        '<div class="small" style="margin:4px 0">' + (right ? '&#10003; Your prediction was right.' : 'Your prediction was wrong. Here is why:') + '</div>' +
        '<div style="font-size:.88rem">' + v.why + '</div></div>';
    }
    el.innerHTML = '<div class="anim-h"><b>&#9654; Cross-account decrypt: set both sides, predict, then check</b></div><div class="stage">' +
      '<div class="small" style="margin-bottom:6px">Try a scenario: ' + PRE.map(function(p, i){ return '<button class="btn sm" data-p="' + i + '">' + esc(p[0]) + '</button>'; }).join(' ') + '</div>' +
      '<div class="two"><div style="border:2px solid #CD2264;border-radius:10px;padding:8px 10px"><div style="font-weight:700">Account A 111122223333 (key owner)</div>' +
        '<div style="margin-top:6px;font-size:.88rem">Key type<br>' + sel('kt') + '</div>' +
        '<div style="margin-top:6px;font-size:.88rem">Key policy statement for kms:Decrypt<br>' + sel('kp') + (S.kt === 'awsm' ? '<div class="small" style="color:var(--muted)">Fixed by the service, cannot be edited.</div>' : '') + '</div></div>' +
      '<div style="border:2px solid #CD2264;border-radius:10px;padding:8px 10px"><div style="font-weight:700">Account B 444455556666 (caller)</div>' +
        '<div style="margin-top:6px;font-size:.88rem">IAM policy on role AppRole<br>' + sel('iam') + '</div>' +
        '<div style="margin-top:6px;font-size:.88rem">KeyId used in the call<br>' + sel('id') + '</div></div></div>' + res + '</div>';
    $$('select[data-k]', el).forEach(function(i){ i.addEventListener('change', function(){ S[i.getAttribute('data-k')] = i.value; S.guess = null; draw(); }); });
    $$('button[data-g]', el).forEach(function(b){ b.addEventListener('click', function(){ S.guess = +b.getAttribute('data-g'); draw(); }); });
    $$('button[data-p]', el).forEach(function(b){ b.addEventListener('click', function(){ var p = PRE[+b.getAttribute('data-p')][1]; for (var k in p) S[k] = p[k]; S.guess = null; draw(); }); });
  }
  draw();
})();
