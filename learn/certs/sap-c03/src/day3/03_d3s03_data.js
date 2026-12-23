Object.assign(QUIZ, {
  d3s03: [
    {q:'An ALB rule forwards to two weighted target groups: blue with weight 90 and green with weight 10. A bad deployment leaves every green target unhealthy. What happens to the 10 percent of requests that the rule assigns to green?',
     o:['The ALB automatically sends them to blue, because weighted forwarding skips groups without healthy targets','They keep going to green and fail, because weighted target groups do not fail over to a group with healthy targets','The ALB returns them to the client with a redirect to the default rule','The rule is disabled until green recovers, and all traffic goes to the default action'],
     a:1,
     w:['That is the behavior many people expect, but the ALB documentation says the opposite: an empty or fully unhealthy weighted group still receives its share.',
        'Correct: weights are applied regardless of health. You must shift the weight back (or let your deployment tooling roll back) to stop the errors.',
        'Rules never redirect on their own; a redirect is an explicit action you configure, and it is not triggered by target health.',
        'Rules are not disabled by target health. The default rule runs only when no other rule matches the request.'],
     e:'Weighted target groups split traffic; they are not a failover mechanism.',
     k:['1.1.10']},
    {q:'A company runs pods on Amazon EKS with AWS Fargate. A developer creates a Kubernetes Ingress for the AWS Load Balancer Controller without a target-type annotation, and the ALB never reaches the pods. What is the most likely cause?',
     o:['Fargate pods cannot sit behind an ALB; an NLB is required','The default instance target type registers nodes and NodePorts, which Fargate does not provide; the Ingress needs alb.ingress.kubernetes.io/target-type: ip','The Ingress needs an IngressGroup annotation before the controller creates any ALB','The ALB must be created manually and attached with a TargetGroupBinding for Fargate'],
     a:1,
     w:['ALBs work with Fargate pods; the controller registers pod IPs as targets. An NLB is for layer-4 needs, not a Fargate requirement.',
        'Correct: instance mode is the default and routes through a NodePort on EC2 nodes. Fargate pods have no node to register, so IP mode, which targets pod IPs directly, is required (also for EKS Hybrid Nodes).',
        'IngressGroup is optional; without it each Ingress gets its own ALB. It does not change target registration.',
        'The controller creates and manages the ALB itself. TargetGroupBinding exists for advanced cases but is not what Fargate needs.'],
     k:['1.1.10']},
    {q:'A SaaS company exposes a public API to about 400 business customers. Each customer must get its own credential, a monthly request quota and a requests-per-second limit that depends on its tier. Responses for catalog lookups should be cached for 5 minutes. Which front door fits with the least custom code?',
     o:['An HTTP API with a JWT authorizer and one stage per customer tier','An ALB with jwt-validation rules and a source-ip condition per customer','A REST API with API keys, usage plans per tier and stage caching','An NLB with one listener port per customer and security group rules for each customer IP range'],
     a:2,
     w:['HTTP APIs have no API keys, usage plans or caching, so per-customer quotas and caching would need custom code.',
        'The ALB can validate tokens but has no quotas, per-client throttling or response cache.',
        'Correct: API keys identify each customer, usage plans set throttle and quota per tier, and the REST stage cache serves catalog lookups. All three are REST-only features.',
        'An NLB works on connections, not requests: it cannot count requests per customer, throttle by tier or cache responses.'],
     k:['1.1.10']},
    {q:'A game studio must expose a matchmaking service on AWS. Partners require two fixed public IP addresses to allowlist, game clients use UDP, and the game servers must terminate their own TLS for the TCP control channel. Which TWO statements about a Network Load Balancer design are correct? (Choose TWO.)',
     o:['Assign your own Elastic IP address to each subnet when creating the internet-facing NLB, so the addresses stay fixed and known','Use a TLS listener on port 443 so that the game servers receive the original encrypted stream','Use a TCP listener on port 443 for the control channel so that the encrypted traffic passes through to the servers untouched','Attach AWS WAF to the NLB to block malicious UDP floods','Add a security group to the NLB later if the partners ask for source filtering'],
     a:[0, 2],
     w:['Correct: internet-facing NLBs accept an Elastic IP per subnet, and those addresses remain yours to allowlist (and survive re-creating the load balancer).',
        'A TLS listener terminates TLS on the NLB with an ACM certificate, which breaks the requirement that the servers terminate TLS.',
        'Correct: a TCP listener does not decrypt, so TLS ends on the game servers. UDP listeners handle the game traffic on other ports.',
        'AWS WAF cannot attach to an NLB, and WAF inspects HTTP requests, not UDP. Shield handles network floods.',
        'Security groups can be attached to an NLB only if it was created with at least one. Plan them at creation.'],
     k:['1.1.10']}
  ]
});
EXAM.push(
  {s:'d3s03', k:['1.1.10'],
   q:'A retailer is moving an internal order-tracking web application to Amazon ECS on AWS Fargate. Employees sign in today through the corporate OpenID Connect identity provider, and the application code has no authentication logic of its own. The new design must route /orders/* and /returns/* to two different ECS services, send 10 percent of /orders/* traffic to a new version during releases, and require sign-in before any request reaches a container. The security team wants AWS WAF managed rules in front of the application. The operations team wants the least custom code. Which solution will meet these requirements?',
   o:['An Application Load Balancer with an HTTPS listener. Rules match each path, run an authenticate-oidc action against the corporate IdP and forward to weighted target groups with IP targets. Associate an AWS WAF web ACL with the ALB','A Network Load Balancer with a TLS listener and one target group per service. Add a Lambda function in each container that redirects unauthenticated users to the IdP, and attach AWS WAF to the NLB','An API Gateway HTTP API with a JWT authorizer for the corporate IdP and routes for each path to the ECS services through a VPC link. Attach AWS WAF to the HTTP API','An Application Load Balancer with path rules and weighted target groups, and Amazon Cognito authorizers configured on each ECS service to sign users in'],
   a:0,
   w:['Correct: the ALB routes by path, signs browser users in with authenticate-oidc before forwarding, splits release traffic with weights and accepts a WAF web ACL. Fargate tasks register as IP targets.',
      'An NLB cannot route by path or attach WAF, and building the sign-in redirect in each container is the custom code the team wants to avoid.',
      'A JWT authorizer only validates tokens a client already holds; it does not run a browser sign-in flow. HTTP APIs also cannot use AWS WAF.',
      'Cognito authorizers belong to API Gateway, not to ECS services. The ALB itself must run the authenticate action for code-free sign-in.']},
  {s:'d3s03', k:['1.1.10'],
   q:'A fintech company offers a payments API to external partners. Each partner needs its own credential and a contractual limit of requests per second and per month. Some payment authorizations call a legacy core system that can take up to 45 seconds to respond, and the company does not have time to make that flow asynchronous this quarter. Partners must call the API over the internet, but internal teams must also call it privately from VPCs in other accounts without traversing the internet. The company wants managed services and minimal operational overhead. Which combination of steps will meet these requirements? (Choose TWO.)',
   o:['Create a Regional REST API with API keys and usage plans per partner, and request an integration timeout above 29 seconds for the authorization method','Create an HTTP API with a JWT authorizer per partner and set the integration timeout to 45 seconds','Create an edge-optimized REST API and raise its integration timeout to 60 seconds','Create a private REST API for internal callers, reached through execute-api interface endpoints, with a resource policy that allows only the internal VPC endpoints','Put an NLB with Elastic IPs in front of the public API and give internal teams the NLB addresses'],
   a:[0, 3],
   w:['Correct: API keys and usage plans give per-partner throttles and quotas, and Regional REST APIs can raise the integration timeout above the 29-second default, possibly with a lower account throttle quota.',
      'HTTP APIs have no usage plans and their integration timeout is fixed at 30 seconds, so both the quota and the 45-second requirements fail.',
      'Edge-optimized REST APIs cannot raise the timeout above 29 seconds.',
      'Correct: a private REST API is reachable only through interface endpoints, and its resource policy limits callers to the allowed endpoints, so internal traffic stays off the internet.',
      'Static IPs solve no stated requirement: the NLB adds a component to operate, gives no per-partner quotas, and internal teams calling public addresses do not get a private path from their VPCs.']}
);
FLASH.push(
  {f:'API Gateway integration timeouts', b:'REST: 50 ms to 29 s by default; Regional and private REST APIs can be raised above 29 s (may lower the account throttle); edge-optimized cannot. HTTP API: fixed 30 s. WebSocket: 29 s.'},
  {f:'REST-only API Gateway features', b:'API keys and usage plans (per-client throttling and quotas), caching, request validation, AWS WAF, resource policies, private and edge-optimized endpoints, X-Ray, canary releases, response streaming.'},
  {f:'AWS Load Balancer Controller mapping and target types', b:'Ingress = ALB (IngressGroup shares one ALB, group.order 1-1000); Service type LoadBalancer with type external = NLB. Target type instance (NodePort, default) or ip (pods directly, required for Fargate and Hybrid Nodes).'},
  {f:'ALB authenticate vs jwt-validation', b:'authenticate-oidc / -cognito: browser sign-in flow, AWSELB cookie, claims in x-amzn-oidc-data (ES256, verify signer). jwt-validation (Nov 2025): M2M token check via JWKS, RS256 only, iss and exp required, up to 10 extra claims.'},
  {f:'API Gateway account throttle', b:'10,000 requests per second, burst 5,000, per account per Region, shared by REST, HTTP and WebSocket APIs (2,500 / 1,250 in some newer Regions).'}
);
SOURCES.push(
  {s:'d3s03', t:'Listener rule actions and conditions - Application Load Balancers', u:'https://docs.aws.amazon.com/elasticloadbalancing/latest/application/rule-action-types.html'},
  {s:'d3s03', t:'Verify JWTs using an Application Load Balancer', u:'https://docs.aws.amazon.com/elasticloadbalancing/latest/application/listener-verify-jwt.html'},
  {s:'d3s03', t:'Authenticate users using an Application Load Balancer', u:'https://docs.aws.amazon.com/elasticloadbalancing/latest/application/listener-authenticate-users.html'},
  {s:'d3s03', t:'Listeners for your Network Load Balancers', u:'https://docs.aws.amazon.com/elasticloadbalancing/latest/network/load-balancer-listeners.html'},
  {s:'d3s03', t:'Route application and HTTP traffic with Application Load Balancers - Amazon EKS', u:'https://docs.aws.amazon.com/eks/latest/userguide/alb-ingress.html'},
  {s:'d3s03', t:'Choose between REST APIs and HTTP APIs - API Gateway', u:'https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-vs-rest.html'},
  {s:'d3s03', t:'Amazon API Gateway quotas (REST, HTTP)', u:'https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-execution-service-limits-table.html'},
  {s:'d3s03', t:'Amazon API Gateway pricing', u:'https://aws.amazon.com/api-gateway/pricing/'}
);
