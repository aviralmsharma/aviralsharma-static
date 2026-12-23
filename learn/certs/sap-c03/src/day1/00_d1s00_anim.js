/* ---------- d1s00: dissect an SAP question ---------- */
(function(){
  var STEM = [
    {t:'A company runs ', c:''},
    {t:'120 AWS accounts in AWS Organizations', c:'scale'},
    {t:'. The security team must ensure that ', c:''},
    {t:'no principal in any member account, including account administrators,', c:'who'},
    {t:' can ', c:''},
    {t:'stop or delete the AWS CloudTrail trail', c:'what'},
    {t:'. The control must ', c:''},
    {t:'apply automatically to accounts created later', c:'auto'},
    {t:' and must have the ', c:''},
    {t:'least operational overhead', c:'ovh'},
    {t:'. ', c:''},
    {t:'Which solution will meet these requirements?', c:'ask'}
  ];
  var OPTS = [
    {t:'Deploy an IAM policy that denies cloudtrail:StopLogging and cloudtrail:DeleteTrail to every role in every account with CloudFormation StackSets.', why:'Account administrators can detach or edit an IAM policy in their own account, so it does not hold "including administrators".'},
    {t:'Attach a service control policy that denies cloudtrail:StopLogging and cloudtrail:DeleteTrail to the organization root.', why:''},
    {t:'Create an AWS Config rule that detects a stopped trail and runs an automatic remediation that turns logging back on.', why:'Detective: the trail is off until the rule fires and remediation runs. The stem says "ensure no one can".'},
    {t:'Create an Amazon EventBridge rule in each account that invokes a Lambda function to restart logging when StopLogging is called.', why:'Reacts after the fact and needs a rule and function per account: more overhead, and it does not prevent anything.'}
  ];
  var COL = {scale:'var(--tint-p)', who:'var(--tint-r)', what:'var(--tint-o)', auto:'var(--tint-g)', ovh:'var(--tint-y)', ask:'var(--chipbg)'};
  var NAME = {scale:'scale', who:'who is restricted', what:'the action', auto:'automatic', ovh:'overhead', ask:'the ask'};
  Anim('a-d1s00-dissect', {
    title:'Dissect a question: constraints first, then eliminate',
    intro:'A typical SAP stem and four options. Press <b>Step</b> to work through it the way you will in the exam.',
    init:function(){ return {hl:{}, out:{}, win:-1, ask:false}; },
    steps:[
      {c:'Read the <b>last sentence first</b>: it asks for one solution that meets <i>all</i> requirements.', f:function(s){ s.ask = true; s.hl.ask = 1; }},
      {c:'Now mark the constraints: <b>who</b> is restricted (every member account, <i>including administrators</i>), <b>what</b> must be impossible (stop or delete the trail).', f:function(s){ s.hl.who = 1; s.hl.what = 1; }},
      {c:'Two more constraints: it must <b>apply automatically</b> to future accounts, with the <b>least operational overhead</b>. The scale (120 accounts) makes per-account work expensive.', f:function(s){ s.hl.auto = 1; s.hl.ovh = 1; s.hl.scale = 1; }},
      {c:'Option D only <b>reacts</b> after logging stopped and needs a rule and a function in every account. It breaks "ensure no one can" and "least overhead".', f:function(s){ s.out[3] = 1; }},
      {c:'Option C is a <b>detective</b> control with remediation: the trail is off for a while before it is fixed. It breaks "ensure no one can".', f:function(s){ s.out[2] = 1; }},
      {p:'A and B both deny the same two actions. Which one survives "including account administrators"?', c:'An IAM policy lives <b>inside</b> the account, so an administrator can remove it: A is out. A <b>service control policy</b> sits above every account, cannot be changed from inside it, and applies to new accounts under the root automatically. <b>B</b> meets every constraint. (SCPs are taught in full in section 2 today.)', f:function(s){ s.out[0] = 1; s.win = 1; }}
    ],
    render:function(s, el){
      var stem = STEM.map(function(p){
        if (!p.c || !s.hl[p.c]) return esc(p.t);
        return '<span class="pop" style="background:' + COL[p.c] + ';border-radius:4px;padding:0 3px;font-weight:600" title="' + NAME[p.c] + '">' + esc(p.t) + '</span>';
      }).join('');
      var opts = OPTS.map(function(o, i){
        var out = s.out[i], win = s.win === i;
        var st = win ? 'border:2px solid var(--ok);background:var(--okbg)' : out ? 'opacity:.55;border:1px solid var(--line2);background:var(--soft)' : 'border:1px solid var(--line2);background:var(--card)';
        return '<div style="' + st + ';border-radius:8px;padding:7px 10px;margin:6px 0;font-size:.9rem"><b>' + 'ABCD'[i] + '.</b> <span style="' + (out ? 'text-decoration:line-through' : '') + '">' + esc(o.t) + '</span>' +
          (out ? '<div class="small" style="color:var(--bad);text-decoration:none">&#10007; ' + esc(o.why) + '</div>' : '') + (win ? '<div class="small" style="color:var(--ok)">&#10003; Meets every constraint.</div>' : '') + '</div>';
      }).join('');
      var keys = Object.keys(s.hl).filter(function(k){ return k !== 'ask'; });
      var legend = keys.length ? '<div class="legend">' + keys.map(function(k){ return '<span><i style="background:' + COL[k] + '"></i>' + NAME[k] + '</span>'; }).join('') + '</div>' : '';
      el.innerHTML = '<div style="background:var(--card);border:1px solid var(--line2);border-radius:10px;padding:10px 14px;line-height:1.75">' + stem + '</div>' + legend + '<div style="margin-top:10px">' + opts + '</div>';
    }
  });
})();
