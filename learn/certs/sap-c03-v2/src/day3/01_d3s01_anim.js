/* ---------- d3s01: compute chooser - set the workload traits, see the pick and why the others lose ---------- */
(function(){
  var el = document.getElementById('a-d3s01-chooser'); if (!el) return;
  var Q = [
    {k:'dur', t:'How long does one request or job run?', o:[['short','Seconds to 15 minutes'], ['mid','15 to 30 minutes'], ['long','Hours, or an always-on process']]},
    {k:'shape', t:'Traffic shape?', o:[['spiky','Spiky, idle for long periods'], ['steady','Steady and high volume']]},
    {k:'kind', t:'What kind of workload?', o:[['web','HTTP web app or API'], ['event','Event or queue processing'], ['batch','Batch job']]},
    {k:'skill', t:'Team skill?', o:[['none','No container experience'], ['ecs','Containers, AWS-native tooling'], ['k8s','Kubernetes in daily use']]},
    {k:'port', t:'Portability?', o:[['no','AWS only is fine'], ['yes','Same manifests must run on other Kubernetes clusters']]},
    {k:'hw', t:'Hardware needs?', o:[['none','Standard CPU'], ['gpu','GPU'], ['host','Custom kernel, host agents or per-host licensing']]}
  ];
  var st = {dur:'short', shape:'spiky', kind:'event', skill:'none', port:'no', hw:'none'};
  var NAMES = {
    lam:'AWS Lambda (default compute)', lmi:'Lambda Managed Instances', far:'Amazon ECS on AWS Fargate', exp:'Amazon ECS Express Mode (Fargate)',
    ecsmi:'Amazon ECS Managed Instances', eks:'Amazon EKS with Auto Mode', ec2:'Amazon EC2 with an Auto Scaling group', ar:'AWS App Runner (Legacy)'
  };
  function pick(){
    var s = st;
    if (s.hw === 'host') return {id:'ec2', why:'A custom kernel, host-level agents or licences counted per host need <b>full control of the instance</b>. Only self-managed EC2 gives you the AMI, kernel and host. Put the instances in an <b>Auto Scaling group</b> across AZs and keep the app stateless so the group can replace them.'};
    if (s.port === 'yes') return {id:'eks', why:'The <b>Kubernetes API</b> is the portability layer: the same manifests and Helm charts run on any conformant cluster. <b>Auto Mode</b> lets AWS run node scaling (built on Karpenter), networking, storage and load balancing.' + (s.hw === 'gpu' ? ' Add a <b>GPU node pool</b>; Fargate pods cannot use GPUs.' : '')};
    if (s.hw === 'gpu') {
      if (s.skill === 'k8s') return {id:'eks', why:'The team runs Kubernetes, so use EKS with a <b>GPU node pool</b> in Auto Mode (or Karpenter). Fargate has no GPUs.'};
      return {id:'ecsmi', why:'GPUs need EC2 instances. <b>ECS Managed Instances</b> let you choose GPU instance types while AWS provisions, patches and scales the hosts. Fargate rejects the <code>gpu</code> task parameter. If the code is a Lambda function with steady traffic, <b>Lambda Managed Instances</b> also offer GPU instance types.'};
    }
    if (s.skill === 'k8s') return {id:'eks', why:'The team already operates Kubernetes, so EKS reuses its skills, manifests and tooling. <b>Auto Mode</b> removes most node work; ECS would be simpler for a new team, but retraining has a cost too.'};
    if (s.dur === 'short') {
      if (s.shape === 'spiky') return {id:'lam', why:'Short, bursty work with idle periods is the Lambda sweet spot: <b>scales per request and to zero</b>, billed per request and GB-second in 1 ms steps, no servers or images to patch.' + (s.kind === 'web' ? ' Put it behind API Gateway or an ALB; add provisioned concurrency if cold starts hurt.' : '')};
      return {id:'lmi', why:'Steady, high volume and already Lambda-shaped: <b>Lambda Managed Instances</b> keep the Lambda model but run many requests per environment on EC2 in your VPC, with <b>Savings Plans and RIs</b> on the EC2 part and no duration charge (plus a 15% fee). Plain Lambda also works; compare the bill.'};
    }
    if (s.dur === 'mid') return {id:'far', why:'A 15-30 minute run fits Lambda only since Nov 2026 (exam-era answers assume <b>15 minutes</b>). A <b>Fargate task</b> has no run-time limit and no hosts to manage' + (s.kind === 'batch' ? '; start it with RunTask from EventBridge Scheduler or Step Functions.' : '; trigger it from the event source or a queue consumer service.')};
    if (s.kind === 'web' && s.skill === 'none') return {id:'exp', why:'An always-on web app for a team new to containers: <b>ECS Express Mode</b> turns one container image into a Fargate service with an <b>HTTPS ALB, auto scaling</b> and a domain name, at no extra charge, and the resources stay editable later.'};
    return {id:'far', why:'Long-running or always-on containers without host work: an <b>ECS service on Fargate</b>. Scale tasks with Application Auto Scaling.' + (s.shape === 'steady' ? ' For steady load, a <b>Compute Savings Plan</b> covers Fargate; if dense packing on chosen instance types is cheaper, move to ECS Managed Instances.' : ' Fargate Spot (up to 70% off) suits interruption-tolerant tasks.')};
  }
  function lose(id, rid){
    var s = st;
    switch (id) {
      case 'lam':
        if (s.dur !== 'short') return 'Timeout: 15 minutes in exam-era answers (30 since Nov 2026), so long or always-on processes do not fit.';
        if (s.hw === 'gpu') return 'The default compute type has no GPUs.';
        if (s.hw === 'host') return 'No access to the kernel or host.';
        if (s.port === 'yes') return 'Lambda functions are not portable Kubernetes workloads.';
        if (s.shape === 'steady') return 'Works, but per-ms billing under constant load can cost more than instance-based pricing.';
        return 'Fits too; the pick wins on a stated constraint.';
      case 'lmi':
        if (s.shape === 'spiky') return 'Does not scale to zero and scales on CPU use, so idle periods still cost EC2 capacity.';
        if (s.dur === 'long') return 'Still a function model with a timeout; not for always-on processes.';
        if (s.port === 'yes') return 'Not portable to other Kubernetes clusters.';
        if (s.hw === 'host') return 'Lambda owns the instances; you cannot change the kernel or install host agents.';
        return 'Fits mainly when the code is already a Lambda function with steady traffic.';
      case 'far':
        if (s.hw === 'gpu') return 'Fargate has no GPUs (the gpu task parameter is not valid).';
        if (s.hw === 'host') return 'No host access and no privileged containers.';
        if (s.port === 'yes' || s.skill === 'k8s') return 'ECS is AWS-specific; EKS on Fargate exists, but the platform choice is Kubernetes.';
        if (s.dur === 'short' && s.shape === 'spiky') return 'Bills every running task and has no scale-to-zero by itself; slower start than a warm Lambda.';
        if (rid === 'exp') return 'Express Mode builds exactly this for you; hand-building the service, ALB and scaling is more work for a team new to containers.';
        return 'Fits too; the pick wins on a stated constraint.';
      case 'exp':
        if (s.kind !== 'web') return 'Built for HTTP services behind an ALB, not for queue consumers or batch jobs.';
        if (s.hw !== 'none') return 'Runs on Fargate: no GPUs, no host access.';
        if (s.port === 'yes' || s.skill === 'k8s') return 'ECS-based, not Kubernetes.';
        return 'Fine for a quick start; a hand-built ECS service gives more control.';
      case 'ecsmi':
        if (s.hw === 'none' && s.shape === 'spiky') return 'You pay for instances that sit idle between bursts.';
        if (s.port === 'yes' || s.skill === 'k8s') return 'ECS-based, not Kubernetes.';
        if (s.hw === 'host') return 'AWS manages the hosts, so no custom kernel or host agents.';
        return 'More capacity to size than Fargate when no special hardware is needed.';
      case 'eks':
        if (s.port === 'no' && s.skill !== 'k8s') return 'Adds Kubernetes to learn and run ($0.10 per cluster-hour plus add-ons) when nothing asks for it.';
        if (s.hw === 'host') return 'Auto Mode nodes use AWS-managed immutable AMIs; self-managed nodes would be needed.';
        return 'Fits too; the pick wins on a stated constraint.';
      case 'ec2':
        if (s.hw !== 'host') return 'Highest operational burden: AMIs, patching and scaling are all yours with no requirement forcing it.';
        return 'Fits; it is the only option with host control.';
      case 'ar':
        return 'Closed to new customers on 30 Apr 2026: never the answer for a new design (use ECS Express Mode).';
    }
    return '';
  }
  function draw(){
    var r = pick();
    var others = Object.keys(NAMES).filter(function(k){ return k !== r.id; });
    el.innerHTML = '<div class="anim-h"><b>&#9654; Compute chooser: describe the workload</b></div><div class="stage">' +
      Q.map(function(q){
        return '<div style="margin:0 0 8px"><div class="small" style="color:var(--ink);font-weight:600;margin-bottom:3px">' + q.t + '</div>' +
          q.o.map(function(o){ return '<button class="btn sm' + (st[q.k] === o[0] ? ' pri' : '') + '" data-k="' + q.k + '" data-v="' + o[0] + '" style="margin:0 6px 4px 0">' + o[1] + '</button>'; }).join('') + '</div>';
      }).join('') +
      '<div class="pop" style="margin-top:10px;border:2px solid var(--ok);border-radius:10px;padding:10px 14px;background:var(--tint-g)"><div style="font-weight:700;font-size:1.02rem">Recommended: ' + NAMES[r.id] + '</div><div style="margin-top:4px;font-size:.9rem">' + r.why + '</div></div>' +
      '<div style="margin-top:10px"><div class="small" style="color:var(--ink);font-weight:600;margin-bottom:4px">Why the others lose for this workload</div>' +
      '<table class="t" style="font-size:.82rem;margin:0"><tr><th>Option</th><th>Reason</th></tr>' +
      others.map(function(k){ return '<tr><td>' + NAMES[k] + '</td><td>' + lose(k, r.id) + '</td></tr>'; }).join('') + '</table></div></div>';
  }
  el.addEventListener('click', function(e){
    var b = e.target.closest('[data-k]'); if (!b) return;
    st[b.getAttribute('data-k')] = b.getAttribute('data-v'); draw();
  });
  draw();
})();
