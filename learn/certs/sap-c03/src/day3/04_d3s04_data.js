Object.assign(QUIZ, {
  d3s04: [
    {q:'A VPC Lattice service network and its services all use auth type AWS_IAM. A client in an associated VPC sends requests without a SigV4 signature. The network auth policy allows principals whose aws:PrincipalOrgID matches the company organization. What happens?',
     o:['The requests succeed, because the client VPC is associated with the service network','The requests fail, because an unsigned request is an anonymous principal with no organization ID, so no statement allows it','The requests succeed, because auth policies apply only to cross-account callers','The requests fail only if the service auth policy contains an explicit Deny'],
     a:1,
     w:['The VPC association gives network reachability. With AWS_IAM, authorization is a separate check that still needs an Allow.',
        'Correct: unsigned callers are anonymous. They carry no aws:PrincipalOrgID, so the organization condition cannot match, and with no Allow the request is implicitly denied.',
        'Auth policies apply to every caller of the service network or service, in the same account or not.',
        'An explicit Deny is not needed. With AWS_IAM, requests are denied by default unless every enabled layer allows them.'],
     e:'AWS_IAM means default deny; unsigned callers are anonymous principals.',
     k:['1.1.7']},
    {q:'Service teams in four accounts run workloads on Amazon EKS, Amazon ECS and AWS Lambda. Several VPCs use the same 10.1.0.0/16 CIDR. The teams need service-to-service HTTP calls with authorization per caller role and per path. Which option meets these needs with the least network work?',
     o:['ECS Service Connect with Cloud Map namespaces shared through AWS RAM','VPC peering between all VPCs plus internal ALBs with listener rules','Amazon VPC Lattice: one service network shared with RAM, services per team, and auth policies with role and path conditions','A Transit Gateway with Cloud Map for discovery and security groups for authorization'],
     a:2,
     w:['Service Connect covers ECS services only and has no IAM per-caller authorization. Its proxy also needs routable IP paths, which overlapping CIDRs prevent.',
        'Peering cannot connect VPCs with overlapping CIDRs, and ALB rules route but do not authorize individual caller roles.',
        'Correct: Lattice works across EC2, ECS, EKS and Lambda, never routes between VPCs (overlap is fine) and evaluates IAM auth policies with principal, path and method conditions.',
        'A Transit Gateway also needs non-overlapping CIDRs, and security groups filter by IP and port, not by IAM role or path.'],
     k:['1.1.7']},
    {q:'A company has run its ECS microservices on AWS App Mesh. All services are on Amazon ECS in one Region and one account. The team wants short service names, retries, outlier detection and standard traffic metrics with the least operational effort. What should they do?',
     o:['Keep App Mesh and upgrade the Envoy sidecars to the latest version','Migrate to ECS Service Connect with a Cloud Map namespace','Replace the mesh with a self-managed Istio installation on the ECS cluster','Put a separate internal NLB in front of each service and use Route 53 private hosted zones for names'],
     a:1,
     w:['App Mesh reached end of support on 30 Sep 2026; its console and resources are no longer accessible, so it cannot be kept.',
        'Correct: Service Connect is the AWS migration path for ECS meshes. ECS injects and manages the proxy, which does round-robin, outlier detection and retries and publishes metrics.',
        'Istio is a Kubernetes mesh, not an ECS feature, and running it yourself is the opposite of least effort.',
        'NLBs per service give names and load balancing but no retries, outlier detection or request metrics, and add one load balancer per service to pay for and run.'],
     k:['1.1.7']},
    {q:'A platform team creates a VPC Lattice service network in a networking account and shares it with application accounts. Which TWO statements about this design are correct? (Choose TWO.)',
     o:['The security groups of the target ECS tasks should allow inbound traffic from the VPC Lattice managed prefix list','The service network auth policy also controls access to resource configurations, such as an RDS database, in the network','A caller in another account needs an Allow for vpc-lattice-svcs:Invoke in its own IAM identity policy as well as in the auth policies','The consumer VPCs must be connected to the provider VPCs through a Transit Gateway','Each service must use a TLS listener so that auth policies can inspect the request path'],
     a:[0, 2],
     w:['Correct: traffic reaches targets from Lattice, not from the client, so target security groups reference the Lattice managed prefix list.',
        'Auth policies do not apply to resource configurations. Protect those with resource gateway security groups and database authentication.',
        'Correct: authorization needs explicit Allows in the identity policy and in every enabled auth policy layer; any explicit Deny wins.',
        'Lattice does not route between VPCs. VPC associations or service network endpoints are enough, even with overlapping CIDRs.',
        'A TLS listener passes the encrypted stream through, so Lattice cannot see paths. HTTP and HTTPS listeners allow request-level routing and conditions.'],
     k:['1.1.7']}
  ]
});
EXAM.push(
  {s:'d3s04', k:['1.1.7'],
   q:'A media company has 40 microservices owned by six teams in separate AWS accounts in one AWS Organizations organization. Services run on Amazon EKS, Amazon ECS on Fargate and AWS Lambda. Several team VPCs were built from the same template and use overlapping CIDR ranges. The security team requires that every service-to-service call is authenticated with IAM, that each service owner controls which caller roles may use which paths, and that callers outside the organization are always rejected. The company wants to avoid running proxies or service mesh control planes. Which solution will meet these requirements?',
   o:['Create an Amazon VPC Lattice service network with auth type AWS_IAM in a networking account and share it with AWS RAM. Attach a network auth policy that allows only authenticated principals with the organization ID. Each team creates its services and a service auth policy naming caller roles and paths, and clients sign requests with SigV4','Create ECS Service Connect namespaces in each account, share them with AWS RAM, and attach security groups to each task that allow only the CIDR ranges of trusted callers','Connect all VPCs with a Transit Gateway, put an internal ALB in front of each service, and use ALB listener rules with source-ip conditions to restrict callers','Create a PrivateLink endpoint service behind an NLB for each microservice and an interface endpoint in each consumer VPC, with endpoint service allowed principals set per account'],
   a:0,
   w:['Correct: Lattice spans EKS, ECS and Lambda, ignores overlapping CIDRs, needs no proxies, and its two auth policy layers give an organization-wide gate plus per-service role and path rules on SigV4-signed calls.',
      'Service Connect covers only ECS (not EKS or Lambda), runs a proxy in every task, needs routable IP paths that overlapping CIDRs break, and CIDR rules are not IAM authentication.',
      'A Transit Gateway cannot route overlapping CIDRs, and source-IP conditions are network filters, not IAM authentication per caller role.',
      'PrivateLink handles overlapping CIDRs but needs an NLB and endpoints for each of 40 services, and allowed principals control who can create endpoints, not which role may call which path.']},
  {s:'d3s04', k:['1.1.7'],
   q:'A company runs an order service on Amazon ECS in account A. It must query an Amazon RDS for PostgreSQL database that the finance team owns in account B. Both VPCs use 10.0.0.0/16, and the finance team refuses to create VPC peering, a Transit Gateway attachment or an NLB in its VPC. The finance team wants to control which accounts can reach the database and to see access metrics. The order service already uses a VPC Lattice service network that is shared from a networking account. Which solution will meet these requirements with the least operational overhead?',
   o:['Add an RDS Proxy in account B and a Lattice service with an HTTPS listener that forwards to the proxy, protected by a service auth policy that allows account A','In account B, create a resource gateway in the database VPC and a resource configuration for the RDS database, share it with AWS RAM, and associate it with the service network. Restrict access with the resource gateway security groups and database credentials','Create a PrivateLink endpoint service in account B with an NLB that targets the database IP address, and an interface endpoint in account A','Export the database through AWS DMS to a new RDS instance in account A every hour'],
   a:1,
   w:['Lattice services handle HTTP, HTTPS and TLS passthrough to targets such as instances, IPs, Lambda and ALBs; fronting a PostgreSQL protocol with an HTTPS listener does not work, and RDS Proxy adds components.',
      'Correct: resource gateways and resource configurations give TCP access to an RDS database across accounts through the existing service network, with no peering, TGW or NLB, and overlapping CIDRs do not matter. Auth policies do not apply to resource configurations, so security groups and database auth enforce access; the resource gateway owner gets provider metrics.',
      'This needs the NLB the finance team refuses, and an NLB targeting a database IP breaks when RDS fails over to a new address.',
      'Hourly copies create stale data and a second database to run, which is not the least overhead and does not give live access.']}
);
FLASH.push(
  {f:'VPC Lattice authorization order', b:'With auth type AWS_IAM: caller IAM identity policy AND service network auth policy AND service auth policy must each Allow vpc-lattice-svcs:Invoke; explicit Deny wins; requests signed with SigV4 or SigV4A; unsigned = anonymous principal.'},
  {f:'VPC Lattice target group types', b:'INSTANCE, IP, LAMBDA, ALB. ECS tasks register into IP target groups natively (Nov 2024); EKS pods via the AWS Gateway API Controller. Listeners: HTTP, HTTPS, TLS (passthrough). Weights 0-999.'},
  {f:'VPC Lattice pricing dimensions (us-east-1)', b:'0.025 USD per service-hour, 0.025 USD per GB, first 300,000 requests per hour free then 0.10 USD per million (TCP connections for TLS listeners). No inter-AZ charges; VPC associations and service network endpoints free.'},
  {f:'ECS Service Connect in one card', b:'Cloud Map namespace (no Route 53 zones), ECS-managed proxy per task: round-robin, outlier detection, retries, CloudWatch metrics; TLS via Private CA; cross-account by RAM-shared namespace (Sep 2025), same Region, ECS only.'},
  {f:'App Mesh status', b:'End of support 30 Sep 2026; console and resources no longer accessible. Migrate ECS to Service Connect, mixed or EKS to VPC Lattice. Never a new-design answer.'}
);
SOURCES.push(
  {s:'d3s04', t:'What is Amazon VPC Lattice? - key components', u:'https://docs.aws.amazon.com/vpc-lattice/latest/ug/what-is-vpc-lattice.html'},
  {s:'d3s04', t:'Control access to VPC Lattice services using auth policies', u:'https://docs.aws.amazon.com/vpc-lattice/latest/ug/auth-policies.html'},
  {s:'d3s04', t:'Listener rules for your VPC Lattice service', u:'https://docs.aws.amazon.com/vpc-lattice/latest/ug/listener-rules.html'},
  {s:'d3s04', t:'Control traffic in VPC Lattice using security groups (managed prefix lists)', u:'https://docs.aws.amazon.com/vpc-lattice/latest/ug/security-groups.html'},
  {s:'d3s04', t:'Amazon VPC Lattice pricing', u:'https://aws.amazon.com/vpc/lattice/pricing/'},
  {s:'d3s04', t:'Use Service Connect to connect Amazon ECS services with short names', u:'https://docs.aws.amazon.com/AmazonECS/latest/developerguide/service-connect.html'},
  {s:'d3s04', t:'Amazon ECS Service Connect adds support for cross-account workloads (What\'s New, Sep 2025)', u:'https://aws.amazon.com/about-aws/whats-new/2025/09/amazon-ecs-service-connect-cross-account-workloads'},
  {s:'d3s04', t:'Amazon VPC Lattice supports TCP access to VPC resources (What\'s New, Dec 2024)', u:'https://aws.amazon.com/about-aws/whats-new/2024/12/vpc-lattice-tcp-vpc-resources'}
);
