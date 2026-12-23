Object.assign(QUIZ, {
  d1s13: [
    {q:'An architect plans a /28 subnet for a set of interface endpoints. How many IP addresses in that subnet can be assigned to resources?',
     o:['16','14','11','12'],
     a:2,
     w:['A /28 has 16 addresses in total, but AWS reserves five of them in every subnet, so not all 16 are assignable.',
        '14 is the usual on-premises answer (network and broadcast removed). AWS also reserves the router, DNS and a future-use address.',
        'Right: 16 minus 5 reserved addresses (network, VPC router, DNS, future use, broadcast) leaves 11. Each endpoint ENI uses one per AZ subnet.',
        '12 would mean four reserved addresses. AWS reserves the first four and the last one, which is five.'],
     k:['1.4.2']},
    {q:'Which TWO settings can be defined as allocation rules on an Amazon VPC IPAM pool? (Choose TWO.)',
     o:['Minimum, maximum and default netmask length for allocations','Tags that a resource must have to get a CIDR from the pool','The maximum number of subnets a VPC may create','The security groups that VPCs from the pool must use','A monthly budget for active IP addresses in the pool'],
     a:[0, 1],
     w:['True: netmask rules decide the largest and smallest CIDR a pool will hand out, and the default size when a team does not ask for one.',
        'True: tagging requirements let you allow, for example, only VPCs tagged env=prod to allocate from the prod pool. Resources whose tags change later are flagged noncompliant.',
        'False: IPAM governs CIDR allocations, not how a VPC is divided. Subnet counts are VPC quotas, not pool rules.',
        'False: security groups are not part of IPAM. Pool rules are about addresses: netmask, tags, locale and automatic import.',
        'False: IPAM Advanced bills per active IP, but pools have no budget setting. Cost alerts belong to AWS Budgets.'],
     k:['1.4.2']},
    {q:'A company shares IPAM pools with its OUs through AWS RAM. An SCP denies ec2:CreateVpc when the condition key ec2:Ipv4IpamPoolId is null. A developer creates a VPC and types 10.50.0.0/16 by hand. What happens?',
     o:['The VPC is created and IPAM imports it into the nearest pool','The VPC is created and IPAM rejects it a few minutes later','The CreateVpc call is denied because no IPAM pool ID is in the request','The CreateVpc call succeeds only if 10.50.0.0/16 is not allocated in any pool'],
     a:2,
     w:['Without the SCP this could happen through auto-import, but here the request never succeeds: the SCP is evaluated before the VPC exists.',
        'IPAM does not delete or reject existing VPCs; it monitors and flags them. In any case the SCP denies the call up front.',
        'Right: a manual CIDR means the request carries no ec2:Ipv4IpamPoolId, so the Null condition is true and the SCP denies the action. This is how you make IPAM mandatory.',
        'The SCP does not check overlap; it requires that the CIDR come from a pool. Whether the range is free is never evaluated for a manual request.'],
     k:['1.4.2']},
    {q:'After an acquisition, the acquired company\'s VPC uses 10.0.0.0/16, the same as one of the parent company\'s VPCs. Only one internal REST API in the acquired VPC must be called by applications in the parent VPC, and nothing should be renumbered. Which approach is the simplest?',
     o:['Peer the two VPCs and add more specific routes for the API subnet','Expose the API through a Network Load Balancer as a PrivateLink endpoint service and create an interface endpoint in the parent VPC','Attach both VPCs to one Transit Gateway with propagation enabled','Add a secondary CIDR to the parent VPC and move all parent workloads into it'],
     a:1,
     w:['VPC peering cannot be created at all when any CIDR overlaps, so more specific routes never come into play.',
        'Right: PrivateLink gives the consumer an ENI with an address from its own VPC, so overlapping CIDRs do not matter. It suits one service accessed in one direction.',
        'Two attachments with the same CIDR give the Transit Gateway two identical destinations; routing between them does not work without translation.',
        'Moving workloads to a new CIDR is renumbering, which the company wants to avoid, and it is far more work than exposing one API.'],
     k:['1.4.2']}
  ]
});
EXAM.push(
  {s:'d1s13', k:['1.4.2'], q:'A company uses AWS Organizations with 300 accounts across four AWS Regions. Application teams create their own VPCs, and the network team has found several overlapping CIDR blocks that block Transit Gateway routing. The company wants a central IP plan with separate ranges per Region and per environment, wants teams to keep creating VPCs themselves, and wants new VPCs that do not use the plan to be impossible. The network team also wants visibility of existing overlaps. The solution must have the least operational overhead. Which solution will meet these requirements?',
   o:['Delegate the network account as IPAM administrator, use the Advanced tier, create Regional and environment pools with allocation rules, share the environment pools with the OUs through AWS RAM, and attach an SCP that denies ec2:CreateVpc when ec2:Ipv4IpamPoolId is null','Keep the IP plan in a shared spreadsheet, require teams to request a CIDR through a ticket, and deploy an AWS Config rule that flags VPCs whose CIDR is not in the spreadsheet','Create an IPAM in the Free tier in each account, provision the same top-level pool in each, and share the pools with RAM','Create an IPAM in the organization management account, create Regional pools, and require teams to email the network team for a CIDR before creating a VPC'],
   a:0,
   w:['Right: a delegated member account with the Advanced tier manages all accounts and Regions and discovers existing overlaps, RAM-shared pools keep VPC creation self-service, and the SCP makes pool-based CIDRs mandatory.',
      'A spreadsheet and tickets add manual work, and a Config rule only detects after the VPC exists. It neither prevents non-plan VPCs nor gives low overhead.',
      'The Free tier is limited to a single account and Region, pools cannot be RAM-shared without the Organizations integration, and separate IPAMs per account cannot see each other\'s allocations.',
      'The management account cannot be the IPAM account; IPAM must be delegated to a member account. Email requests also add overhead and prevent nothing.']},
  {s:'d1s13', k:['1.4.2'], q:'A company is allocating a /20 VPC from its IPAM prod pool for a new three-tier application in three Availability Zones in us-east-1. The container platform in the app tier uses VPC IP addresses for every task and needs up to 1,000 addresses in each AZ at peak. Each tier needs one subnet per AZ. The database tier must have no route to the internet or to a NAT gateway. The public tier hosts only load balancers. The design must fit in the /20 and leave space for growth. Which subnet plan meets these requirements?',
   o:['App: three /22 subnets. Public: three /26 subnets with a route to an internet gateway. Data: three /26 subnets whose route table has only the local route','App: three /23 subnets. Public: three /24 subnets with a route to an internet gateway. Data: three /24 subnets whose route table has only the local route','App: three /22 subnets. Public: three /26 subnets with a route to an internet gateway. Data: three /26 subnets whose route table sends 0.0.0.0/0 to a NAT gateway for patching','App: one /21 subnet shared by all three AZs. Public: three /26 subnets. Data: three /26 subnets whose route table has only the local route'],
   a:0,
   w:['Right: a /22 has 1,019 usable addresses, enough for 1,000 per AZ. The plan uses 3,072 + 192 + 192 = 3,456 of 4,096 addresses, and a local-only route table makes the data subnets isolated.',
      'A /23 has only 507 usable addresses, half of the 1,000 needed per AZ at peak, so the app tier would run out of IPs.',
      'The sizing works, but a 0.0.0.0/0 route to a NAT gateway gives the data tier an internet path, which the requirements forbid.',
      'A subnet lives in exactly one Availability Zone, so one /21 cannot serve all three AZs, and the app tier would lose AZ resilience.']}
);
FLASH.push(
  {f:'VPC and subnet IPv4 CIDR sizes', b:'Both /16 to /28. A VPC CIDR cannot be resized; add secondary CIDR blocks instead. Subnets cannot overlap and live in one AZ.'},
  {f:'Reserved addresses per subnet', b:'5: network (.0), VPC router (.1), DNS (.2), future use (.3), broadcast (last). /28 = 11 usable, /24 = 251.'},
  {f:'IPAM building blocks', b:'Scope (private, public) > pools that nest (top-level, Regional with locale, environment) > allocations to VPCs. Allocation rules: netmask lengths, required tags, locale, auto-import.'},
  {f:'Make IPAM mandatory', b:'SCP denying ec2:CreateVpc and ec2:AssociateVpcCidrBlock when ec2:Ipv4IpamPoolId is null. Pools are shared to OUs with RAM after the Organizations integration.'},
  {f:'IPAM Free vs Advanced', b:'Free: one Region and account, BYOIP, Amazon-provided contiguous IPv6, Public IP Insights. Advanced: many Regions and accounts, private IPv4, history; $0.00027 per active IP-hour.'}
);
SOURCES.push(
  {s:'d1s13', t:'VPC CIDR blocks - Amazon VPC User Guide', u:'https://docs.aws.amazon.com/vpc/latest/userguide/vpc-cidr-blocks.html'},
  {s:'d1s13', t:'Subnet CIDR blocks (reserved addresses) - Amazon VPC User Guide', u:'https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html'},
  {s:'d1s13', t:'How IPAM works - Amazon VPC IPAM User Guide', u:'https://docs.aws.amazon.com/vpc/latest/ipam/how-it-works-ipam.html'},
  {s:'d1s13', t:'Create a top-level IPv4 pool (allocation rules) - Amazon VPC IPAM User Guide', u:'https://docs.aws.amazon.com/vpc/latest/ipam/create-top-ipam.html'},
  {s:'d1s13', t:'Enforce IPAM use for VPC creation with SCPs - Amazon VPC IPAM User Guide', u:'https://docs.aws.amazon.com/vpc/latest/ipam/scp-ipam.html'},
  {s:'d1s13', t:'Integrate IPAM with accounts in an AWS Organization - Amazon VPC IPAM User Guide', u:'https://docs.aws.amazon.com/vpc/latest/ipam/enable-integ-ipam.html'},
  {s:'d1s13', t:'NAT gateway use cases: communication between overlapping networks - Amazon VPC User Guide', u:'https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateway-scenarios.html'},
  {s:'d1s13', t:'AWS Transit Gateway and AWS Cloud WAN now support 1:1 NAT (What\'s New, Oct 2026)', u:'https://aws.amazon.com/about-aws/whats-new/2026/10/aws-transit-gateway-cloud-wan-1-1-nat/'}
);
