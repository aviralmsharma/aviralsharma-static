Object.assign(QUIZ, {
  d1s12: [
    {q:'A team says its subnet is public because every instance in it was launched with a public IPv4 address. Instances still cannot reach the internet. What actually makes a subnet public?',
     o:['The auto-assign public IPv4 setting is turned on for the subnet','Its route table has a route to an internet gateway','Its network ACL allows 0.0.0.0/0 inbound and outbound','A NAT gateway has been created inside the subnet'],
     a:1,
     w:['Auto-assign only gives new interfaces a public address. Without a route to an internet gateway the instances still have no path out, which is exactly the symptom here.',
        'Right: public or private is defined by routing. The subnet\'s route table needs a route (usually 0.0.0.0/0) whose target is an internet gateway attached to the VPC.',
        'The default network ACL already allows all traffic. Opening a NACL cannot create a path that the route table does not have.',
        'A NAT gateway gives other, private subnets outbound access. It must itself sit in a subnet that routes to an internet gateway, so it does not make its own subnet public.'],
     k:['1.4.2']},
    {q:'A web server in a public subnet accepts HTTPS. The subnet\'s custom network ACL allows inbound TCP 443 from 0.0.0.0/0 and outbound TCP 443 to 0.0.0.0/0, and nothing else. The security group allows inbound 443. What happens when a browser connects?',
     o:['The connection works, because the security group is stateful and lets the reply out','The connection hangs, because the NACL blocks the replies to the client\'s ephemeral port','The connection works, because NACLs track connections the same way security groups do','The connection is refused, because a NACL cannot allow port 443 inbound'],
     a:1,
     w:['The security group would let the reply out, but the reply must also pass the subnet\'s NACL, which is evaluated separately and does not know about the connection.',
        'Right: NACLs are stateless. The reply goes to the browser\'s high ephemeral port, which no outbound rule allows, so it hits the final deny. Allow outbound ephemeral ports to fix it.',
        'NACLs do not track connections; that is the key difference from security groups. Each direction is checked against its own rules.',
        'NACLs can allow any port inbound. Inbound 443 is allowed here; the problem is the return direction.'],
     k:['1.4.3']},
    {q:'Which TWO statements about gateway VPC endpoints are true? (Choose TWO.)',
     o:['They have no hourly charge and no per-GB data processing charge','On-premises servers can use them over AWS Direct Connect','They add a route whose destination is the service\'s prefix list to the route tables you choose','They place an elastic network interface with a private IP address in each subnet','One gateway endpoint gives access to S3 buckets in every Region'],
     a:[0, 2],
     w:['True: gateway endpoints for S3 and DynamoDB are free, which is why they are the standard fix for NAT gateway processing charges on S3 traffic.',
        'False: a gateway endpoint is a route-table target inside one VPC. On-premises clients need an interface endpoint, which has a private IP they can reach over Direct Connect or VPN.',
        'True: you associate route tables, and a non-editable route with the S3 or DynamoDB prefix list as destination and the endpoint as target is added. Longest prefix match then sends that traffic to the endpoint.',
        'False: that describes an interface endpoint (PrivateLink). A gateway endpoint has no ENI and no IP address of its own.',
        'False: prefix lists are per Region, so S3 traffic to another Region does not match the endpoint route and uses the internet gateway or NAT path instead.'],
     k:['1.4.2']},
    {q:'A workload runs in private subnets in three AZs. All three private route tables send 0.0.0.0/0 to a single zonal NAT gateway in AZ a. The company wants outbound internet access to survive the loss of any one AZ and to avoid inter-AZ data charges for that traffic. What should the architect do?',
     o:['Associate a second Elastic IP address with the existing NAT gateway','Create a NAT gateway in each AZ and point each private subnet\'s route table at the NAT gateway in the same AZ','Give the instances public IPv4 addresses and route the private subnets to the internet gateway','Replace the NAT gateway with a NAT instance in an Auto Scaling group spanning three AZs'],
     a:1,
     w:['A secondary IP raises the number of simultaneous connections per destination, but the gateway still lives in AZ a only. An AZ a failure still cuts off the other two AZs.',
        'Right: a zonal NAT gateway is redundant only inside its own AZ. One per AZ with same-AZ routing removes the single-AZ dependency and keeps the traffic from crossing AZs, which AWS charges for.',
        'This makes the subnets public and exposes instances to inbound internet connections, which breaks the private design, and every public IPv4 address is billed hourly.',
        'A NAT instance fleet is self-managed: patching, scaling, failover routing. It adds operational overhead compared with managed NAT gateways and is not needed here.'],
     k:['1.4.2']}
  ]
});
EXAM.push(
  {s:'d1s12', k:['1.4.2'], q:'A media company runs a transcoding fleet on EC2 instances in private subnets in two AZs in us-east-1. The instances read and write about 60 TB of objects each month in S3 buckets in the same Region. All outbound traffic goes through one NAT gateway per AZ, and the NAT gateway data processing charge has become the largest line on the networking bill. The security team also requires that the fleet can reach only the company\'s own buckets and that the change does not require modifying the application. Which solution will meet these requirements MOST cost-effectively?',
   o:['Create an S3 gateway endpoint, associate it with the private subnets\' route tables, and attach an endpoint policy that allows access only to the company\'s buckets','Create an S3 interface endpoint in each AZ with private DNS enabled, and attach an endpoint policy that allows access only to the company\'s buckets','Move the instances to public subnets with public IPv4 addresses and add a bucket policy that allows only the company\'s source IP addresses','Replace the NAT gateways with NAT instances on large instance types and add a security group that allows only S3 prefix list destinations'],
   a:0,
   w:['Right: the gateway endpoint has no hourly or per-GB charge, the prefix-list route is more specific than 0.0.0.0/0 so traffic moves without code changes, and the endpoint policy limits the fleet to the company\'s buckets.',
      'This works and also removes the NAT charge, but interface endpoints cost about $0.01 per GB plus hourly per AZ, which on 60 TB a month is far more than the free gateway endpoint. It is not the most cost-effective.',
      'This exposes the fleet to the internet, adds a public IPv4 charge per instance, and source IP conditions are a weak control compared with an endpoint policy. It breaks the private design.',
      'NAT instances avoid the managed per-GB fee but add patching, scaling and failover work, and a security group cannot restrict which buckets are used, so the bucket requirement is not met.']},
  {s:'d1s12', k:['1.4.3'], q:'A financial services company has 40 VPCs in one account in eu-west-1. A recent audit found an EC2 instance that was reachable from the internet because an engineer added an internet gateway route and opened a security group. The security team must guarantee that no VPC in the Region can accept connections from the internet, no matter how routes or security groups are set later. One VPC hosts a public Application Load Balancer that must stay reachable. The team also needs a queryable record of accepted and rejected connections for audits. Which combination of steps will meet these requirements? (Choose TWO.)',
   o:['Turn on VPC Block Public Access in ingress-only mode for the Region and create a bidirectional exclusion for the VPC that hosts the public load balancer','Add a deny rule for 0.0.0.0/0 inbound to the network ACL of every subnet except the load balancer subnets','Create VPC Flow Logs for all VPCs and publish them to Amazon S3 for querying with Amazon Athena','Create an AWS Config rule that detects security groups open to 0.0.0.0/0 and a Lambda function that removes the rule','Remove all internet gateways and use a NAT gateway in the load balancer VPC for inbound traffic'],
   a:[0, 2],
   w:['Right: Block Public Access is authoritative and overrides routes and security groups. Ingress-only blocks inbound internet traffic everywhere while outbound through NAT still works, and the exclusion keeps the load balancer VPC reachable.',
      'NACL rules can be edited by the same engineers who changed the routes, must be maintained per subnet, and a blanket inbound deny also drops return traffic for outbound connections. It is not a guarantee.',
      'Right: Flow Logs record ACCEPT and REJECT metadata per flow without affecting traffic, and S3 plus Athena gives a cheap queryable audit record.',
      'This is detective and reactive: the instance is exposed until the rule fires and the function runs. The stem demands a guarantee that holds however things are configured.',
      'A NAT gateway only allows outbound-initiated connections, so it cannot serve inbound traffic to a public load balancer, and the load balancer needs an internet gateway.']}
);
FLASH.push(
  {f:'What makes a subnet public?', b:'Its route table has a route to an internet gateway. Private = no route to an IGW (needs NAT for outbound). Isolated = no route outside the VPC.'},
  {f:'Security group vs network ACL', b:'SG: stateful, on ENIs, allow only, can reference SGs. NACL: stateless, per subnet, allow and deny, rule-number order, return traffic needs explicit rules.'},
  {f:'Gateway vs interface endpoint', b:'Gateway: S3 and DynamoDB only, a route with a prefix list, free, same VPC and Region only. Interface: ENI via PrivateLink, most services, reachable from on-prem, about $0.01 per hour per AZ plus $0.01 per GB.'},
  {f:'NAT gateway price and resilience', b:'$0.045 per hour plus $0.045 per GB processed (US East example). Zonal: one per AZ with same-AZ routes. Regional NAT gateway (Nov 2025): one gateway that spans AZs, billed per active AZ-hour.'},
  {f:'Public IPv4 charge', b:'$0.005 per hour per public IPv4 address, attached or idle, since 1 Feb 2024. BYOIP is not charged. Find them with IPAM Public IP Insights.'}
);
SOURCES.push(
  {s:'d1s12', t:'Subnets for your VPC: subnet types and routing - Amazon VPC User Guide', u:'https://docs.aws.amazon.com/vpc/latest/userguide/configure-subnets.html'},
  {s:'d1s12', t:'Enable internet access with an internet gateway - Amazon VPC User Guide', u:'https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Internet_Gateway.html'},
  {s:'d1s12', t:'NAT gateway basics - Amazon VPC User Guide', u:'https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateway-basics.html'},
  {s:'d1s12', t:'AWS NAT Gateway now supports regional availability (What\'s New, Nov 2025)', u:'https://aws.amazon.com/about-aws/whats-new/2025/11/aws-nat-gateway-regional-availability/'},
  {s:'d1s12', t:'Gateway endpoints - AWS PrivateLink Guide', u:'https://docs.aws.amazon.com/vpc/latest/privatelink/gateway-endpoints.html'},
  {s:'d1s12', t:'Amazon VPC pricing (NAT gateway, public IPv4, IPAM)', u:'https://aws.amazon.com/vpc/pricing/'},
  {s:'d1s12', t:'Block public access to VPCs and subnets - Amazon VPC User Guide', u:'https://docs.aws.amazon.com/vpc/latest/userguide/security-vpc-bpa.html'},
  {s:'d1s12', t:'New - AWS Public IPv4 Address Charge and Public IP Insights (AWS News Blog)', u:'https://aws.amazon.com/blogs/aws/new-aws-public-ipv4-address-charge-public-ip-insights/'}
);
