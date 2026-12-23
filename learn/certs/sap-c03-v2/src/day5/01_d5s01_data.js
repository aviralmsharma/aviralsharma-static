Object.assign(QUIZ, {
  d5s01: [
    {q:'A company wants to move an Amazon RDS for PostgreSQL instance from an account owned by a recently acquired subsidiary into its own landing zone account. Nothing about the engine, the code or the operations changes. Which of the 7 Rs describes this?',
     o:['Rehost','Replatform','Relocate','Retain'],
     a:2,
     w:['Rehost lifts servers from a source environment onto EC2. This database is already a managed RDS instance on AWS; nothing is being lifted onto new compute.',
        'Replatform adds some optimization, such as moving SQL Server to RDS or VMs to containers. Here the platform stays exactly the same.',
        'Right: AWS defines relocate as moving to the cloud version of the same platform, or moving resources to another VPC, Region or account, with no new hardware, code or operations change. Moving an RDS instance between accounts is the AWS example.',
        'Retain keeps an application where it is. This one is moving, just without any change.'],
     k:['4.1.1']},
    {q:'During discovery, a server shows an average CPU and memory use of 3% and no inbound network connections over the last 90 days. Its owner cannot be found. What is the most likely strategy, and why?',
     o:['Retain, because an unknown owner means the risk of moving it is too high','Retire, because under 5% average utilization and no inbound connections for 90 days are the AWS signals of an unused application','Rehost, because a lightly used server is the cheapest to replicate','Repurchase, because idle servers usually run commodity software'],
     a:1,
     w:['Retain is for applications that cannot move yet (residency, special hardware, a SaaS version on the way). An unused server is not a reason to keep paying for it.',
        'Right: AWS calls applications under 5% average CPU and memory "zombie" applications, and no inbound connections for 90 days is a retire signal too. Confirm with the business, then decommission it before the first wave.',
        'Moving an unused server costs replication, testing and an EC2 bill forever. Retiring it is cheaper and shrinks the migration scope.',
        'Repurchase replaces a used application with a different product, usually SaaS. Nothing here shows the server is used at all.'],
     k:['4.1.1']},
    {q:'A wave plan puts a three-tier web application (web, application and database servers that exchange thousands of synchronous calls per minute) into wave 1, but leaves its database for wave 3 because the database team is busy. What is the main risk?',
     o:['The database cannot be replicated while the web tier is in AWS','For weeks every synchronous call between the app tier and the database crosses the hybrid link, adding latency and making the link a single point of failure','AWS Transform rejects wave plans that split an application','Security groups cannot reference on-premises IP addresses'],
     a:1,
     w:['Replication of the database server or a DMS task can run while other tiers are already in AWS; nothing blocks it technically.',
        'Right: chatty, latency-sensitive tiers form one move group. Splitting them turns every call into a WAN round trip and ties the application to the Direct Connect or VPN link until wave 3.',
        'The planner proposes dependency-aware waves, but you can still edit a plan. The issue is the architecture during the interim, not a service restriction.',
        'Security groups accept CIDR ranges, including on-premises ranges. That is not the risk here.'],
     k:['4.1.1']},
    {q:'A company must exit its data center in 10 months. It has about 900 servers and wants to modernize several applications to containers and serverless. Which approach matches AWS guidance for large migrations?',
     o:['Refactor all applications first so that each one moves only once','Rehost or replatform most applications to meet the exit date, retire unused ones, and refactor selected applications after they run on AWS','Retain all applications until each team has a refactoring plan','Repurchase every application that has a SaaS alternative, regardless of fit'],
     a:1,
     w:['AWS advises against refactoring during large migrations: changing code, tests and operations together multiplies risk and endangers the exit date.',
        'Right: AWS favors rehost, replatform, relocate and retire for large migrations and recommends modernizing after the move, when the deadline pressure is gone.',
        'Waiting for refactoring plans would miss the exit date; retain is for specific blockers, not a default.',
        'Repurchase fits commodity functions where SaaS truly does the job. Forcing it everywhere ignores custom business logic and contract lead times.'],
     k:['4.1.1']},
    {q:'A new AWS customer needs discovery of 2,000 VMware VMs, dependency mapping, a business case and a wave plan. Which TWO statements are correct? (Choose TWO.)',
     o:['The AWS Transform discovery tool collects vCenter inventory, database details and process-level network connections for dependency mapping','AWS Application Discovery Service agents are the recommended collector for new customers','AWS Transform builds a TCO business case with best-fit EC2 types, pricing models and licensing analysis','AWS Migration Hub Strategy Recommendations generates the 7Rs report for new customers','Wave planning should be done before discovery, so that discovery can focus on wave 1 only'],
     a:[0, 2],
     w:['Correct: the discovery tool (virtual appliance or Linux installer) covers vCenter, Hyper-V, CSV import, SQL Server and Oracle discovery and process-level connections, and replaces the ADS Agentless Collector.',
        'Application Discovery Service stopped accepting new customers on 7 Nov 2025. It is a distractor for a new design.',
        'Correct: the AWS Transform assessment turns the inventory into a business case with best-fit EC2, pricing models, licensing analysis, Graviton and what-if scenarios.',
        'Migration Hub, including Strategy Recommendations, closed to new customers on 7 Nov 2025; the 7Rs report now comes from AWS Transform planning.',
        'Waves depend on the dependency map. Planning them before discovery is exactly how chatty dependencies end up split across waves.'],
     k:['4.1.1']}
  ]
});
EXAM.push(
  {s:'d5s01', k:['4.1.1'], q:'A manufacturing company has 1,460 VMware VMs in one data center whose lease ends in 12 months. Its CMDB is two years out of date, and application owners disagree about which servers belong to which application. The CFO requires a business case comparing on-premises and AWS costs, including Windows and SQL Server licensing options, before approving the program. The company is new to AWS and wants the least operational overhead for discovery and planning, and it wants waves that do not split tightly coupled servers. Which solution will meet these requirements?',
   o:['Deploy the AWS Transform discovery tool to collect inventory, utilization and process-level connections, use the AWS Transform assessment for the business case, then use AWS Transform planning to group servers into applications and build dependency-aware waves','Install AWS Application Discovery Service agents on all servers, export the data to Migration Hub, and use Migration Hub Strategy Recommendations and Orchestrator for waves','Export the vCenter inventory to a spreadsheet, size EC2 instances by matching vCPU and memory, and ask each application owner to choose a wave date','Refactor each application into containers first so that dependencies disappear, then migrate them in any order'],
   a:0,
   w:['Correct: one managed workflow covers discovery (including process-level connections for dependency mapping), a TCO business case with licensing analysis, application grouping with owner input, and dependency-aware wave planning, with no cost for the VMware migration agent.',
      'Application Discovery Service and Migration Hub stopped accepting new customers on 7 Nov 2025, so a company new to AWS cannot adopt them.',
      'A static export has no connection data, so tightly coupled servers can be split across waves, and like-for-like sizing gives a weak business case with no licensing analysis. It also means more manual work.',
      'Refactoring the applications on 1,460 VMs cannot fit a 12-month exit, and AWS advises against refactoring during a large migration. Dependencies would still exist between services.']
  },
  {s:'d5s01', k:['4.1.1'], q:'A retailer is planning the first waves of a migration. Discovery shows: an order-entry application (web, application and SQL Server database tiers with constant synchronous traffic); a reporting server that reads the order database once a night; a payroll application whose vendor will release a SaaS version in four months; a server with 2% average utilization and no inbound connections for 120 days; and a quality-control system that runs on specialized hardware tied to the factory floor. The company wants a low-risk first wave and wants to avoid paying to migrate anything it will not keep. Which combination of decisions will meet these requirements? (Choose TWO.)',
   o:['Retire the 2% server after owner confirmation, retain the quality-control system, and plan payroll as a repurchase when the SaaS version is available','Move the reporting server in a pilot wave and keep its nightly read of the order database over the hybrid link until the order-entry application moves','Move the order-entry web and application tiers in wave 1 and its database in a later wave to keep wave 1 small','Rehost every server, including the 2% server and payroll, in wave 1 so that the data center empties faster','Refactor the order-entry application to microservices during wave 1 so that it moves only once'],
   a:[0, 1],
   w:['Correct: these match the AWS signals for retire (under 5% utilization, no inbound connections for 90 days), retain (specialized hardware) and repurchase (SaaS replacement), so the company pays to migrate none of them.',
      'Correct: a loosely coupled, latency-tolerant application is a good low-risk pilot. A nightly batch read can cross Direct Connect or VPN for a few weeks without harming users.',
      'Splitting chatty tiers puts thousands of synchronous calls per minute across the WAN for weeks. That raises risk instead of lowering it.',
      'Migrating the unused server and an application that will be replaced by SaaS breaks the requirement not to pay for what the company will not keep, and a big first wave is not low risk.',
      'Refactoring during the move is what AWS advises against for large migrations, and it makes wave 1 the riskiest wave instead of the safest.']
  }
);
FLASH.push(
  {f:'The 7 Rs (AWS)', b:'Retire, retain, rehost, relocate, repurchase, replatform, refactor. For large migrations favor rehost, replatform, relocate, retire; modernize after the move.'},
  {f:'AWS signals that an application can be retired', b:'Zombie: under 5% average CPU and memory. Idle: 5-20% over 90 days. Or no inbound connections for 90 days.'},
  {f:'MAP phases', b:'Assess, Mobilize, Migrate and modernize. Since re:Invent 2026 AWS Transform runs MAP qualification, tagging and incentives inside its workflow.'},
  {f:'Discovery and planning tool for a new customer', b:'AWS Transform (GA 15 May 2025): discovery tool, TCO assessment, 7Rs report with confidence scores, dependency-aware wave planning. Migration Hub and ADS closed to new customers 7 Nov 2025.'},
  {f:'Relocate vs rehost', b:'Relocate: same platform in the cloud, or another VPC, Region or account (for example an RDS instance), no change. Rehost: servers lifted onto EC2.'}
);
SOURCES.push(
  {s:'d5s01', t:'Migration strategies - Large migration guide, AWS Prescriptive Guidance', u:'https://docs.aws.amazon.com/prescriptive-guidance/latest/large-migration-guide/migration-strategies.html'},
  {s:'d5s01', t:'AWS Migration Acceleration Program', u:'https://aws.amazon.com/migration-acceleration-program/'},
  {s:'d5s01', t:'What is AWS Transform? - User Guide', u:'https://docs.aws.amazon.com/transform/latest/userguide/what-is-service.html'},
  {s:'d5s01', t:'Moving from AWS Migration Hub and Application Discovery Service to AWS Transform', u:'https://aws.amazon.com/blogs/migration-and-modernization/moving-from-aws-migration-hub-and-aws-application-discovery-service-to-aws-transform/'},
  {s:'d5s01', t:'New AWS Transform launches make migrations faster and simpler at scale', u:'https://aws.amazon.com/blogs/migration-and-modernization/new-aws-transform-launches-make-migrations-faster-and-simpler-at-scale/'},
  {s:'d5s01', t:'AWS Migration Hub availability change', u:'https://docs.aws.amazon.com/migrationhub/latest/ug/migrationhub-availability-change.html'},
  {s:'d5s01', t:'Refine AWS Transform-generated networks using AI-guided optimization', u:'https://aws.amazon.com/blogs/migration-and-modernization/refine-aws-transform-generated-networks-using-ai-guided-optimization/'},
  {s:'d5s01', t:'AWS Transform pricing', u:'https://aws.amazon.com/transform/pricing/'}
);
EXAM.push(
  {s:'d5s01', k:['4.1.1'],
   q:'A logistics company must exit two data centers in 9 months. It runs 820 VMware VMs whose traffic is segmented by about 3,000 NSX firewall rules. The landing zone design puts each of three business units in its own AWS account, and two business units must run in two Regions. The security team requires that the target security groups and subnets reproduce the current segmentation before any server moves, and it wants the target network checked against AWS networking best practices. Tightly coupled servers must move in the same wave. The company has never used AWS migration tools, and its cloud team of four engineers wants the least operational overhead for planning and network build. Which solution will meet these requirements?',
   o:['Plan waves in AWS Migration Hub Orchestrator from an Application Discovery Service inventory, then have the engineers translate the NSX rules into security groups in CloudFormation for each account and Region',
      'Use AWS Transform to discover the VMs and their connections, then build one shared VPC in a single account with broad security groups, move servers by data center rack, and tighten the rules after the last wave',
      'Use AWS Transform for VMware to discover servers and connections, build dependency-aware waves that span the three accounts and two Regions, generate VPCs, subnets and security groups from the source network and firewall configuration, review them against Well-Architected, then rehost with AWS Transform MGN',
      'Use AWS Transform to containerize the source code of every application and deploy the containers to Amazon EKS clusters in each account, so the NSX rules become Kubernetes network policies'],
   a:2,
   w:['Migration Hub and Application Discovery Service stopped accepting new customers on 7 Nov 2025, and translating 3,000 firewall rules by hand for several accounts and Regions breaks the least-overhead requirement for a four-person team.',
      'One account and broad security groups break both the per-business-unit account design and the requirement to reproduce the segmentation before any server moves; rack-based waves can also split tightly coupled servers.',
      'Correct: one managed workflow discovers connections for dependency-aware, multi-account waves, translates the source network and firewall configuration into VPCs, subnets and security groups, reviews the target network against Well-Architected, and hands off to MGN for the rehost.',
      'Containerizing 820 VMs worth of applications is modernization, not a 9-month exit; AWS advises migrating first and modernizing after, so this breaks the deadline.']}
);
