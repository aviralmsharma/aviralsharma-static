Object.assign(QUIZ, {
  d5s03: [
    {q:'A team has rehosted a web application and its PostgreSQL database onto two EC2 instances. They now want to remove database patching, backup scripts and manual failover with the fewest application changes. What is the best next step?',
     o:['Refactor the data layer into DynamoDB tables, one per entity','Replatform the database to Amazon Aurora PostgreSQL using AWS DMS and change the application connection string','Keep PostgreSQL on EC2 and add a cron job that copies snapshots to S3','Move PostgreSQL into a container on ECS Fargate with an EFS volume'],
     a:1,
     w:['DynamoDB is a different data model; rewriting the data access layer is a refactor with large code changes, the opposite of the fewest changes.',
        'Right: Aurora PostgreSQL keeps the same engine, so the app changes only its endpoint. AWS takes over patching, continuous backups and failover across AZs; DMS moves the data with little downtime.',
        'A snapshot script automates one chore but the team still patches the engine and builds failover themselves.',
        'A database in a container is still a database you operate: engine upgrades, backups and failover remain your job, so the operational overhead the team wants to remove stays.'],
     k:['4.1.4']},
    {q:'A company uses the strangler fig pattern. An ALB rule now sends /orders/* to a new orders microservice. Checkout code that remains inside the monolith still calls the order module in-process, and that module has been removed. What should the team add?',
     o:['A second ALB rule that forwards internal monolith calls to the orders service','An anti-corruption facade inside the monolith that keeps the old order interface and forwards calls to the new service API','A read replica of the monolith database for the orders service','Amazon MQ between the monolith and the orders service'],
     a:1,
     w:['In-process calls never leave the monolith, so they never reach the load balancer; listener rules only see external HTTP requests.',
        'Right: the facade (for example OrderServiceFacade) lets existing callers keep the same interface while translating to the new service. It needs access to the monolith code and is deleted once its last caller moves.',
        'A replica copies data, not behavior; checkout would still call code that no longer exists.',
        'A broker could carry messages, but the callers still need code that sends them; it does not replace the missing in-process interface by itself, and the call is synchronous.'],
     k:['4.1.5']},
    {q:'During a strangler fig migration, the new payments service owns a DynamoDB table. Reports in the monolith still query payment rows in the monolith database. What is the AWS-recommended way to handle this during the transition?',
     o:['Let the payments service write to both its table and the monolith tables in the same request','The payments service publishes change events to a queue, and a synchronizing agent updates the monolith database, accepting eventual consistency as a temporary measure','Point the monolith reports at the DynamoDB table with a SQL driver','Keep the payments data only in the monolith database until every capability is migrated'],
     a:1,
     w:['Dual writes couple the new service to the old schema and risk the two stores diverging when one write fails.',
        'Right: AWS Prescriptive Guidance describes a queue plus synchronizing agent so the monolith stays current, while noting the copy is eventually consistent and tactical, to be replaced by a long-term design.',
        'DynamoDB is not a relational database, and pointing old reports at a new service store couples them to its internal model instead of its API.',
        'If the service does not own its data, it is not decoupled; the database-per-service principle is part of the gain.'],
     k:['4.1.5']},
    {q:'A company is replatforming an on-premises application to reduce operational overhead. Which TWO choices are appropriate replatform targets? (Choose TWO.)',
     o:['Run nightly cron scripts as EventBridge Scheduler schedules that invoke Lambda functions or start ECS tasks','Move Windows SMB file shares that use Active Directory permissions to Amazon EFS','Deploy the Java web tier as containers on Amazon ECS with AWS Fargate behind an Application Load Balancer','Deploy the web tier on AWS App Runner for the simplest container hosting','Use AWS Migration Hub Refactor Spaces to host the application'],
     a:[0, 2],
     w:['Correct: Scheduler removes the always-on cron server; Lambda suits short jobs and an ECS task handles long ones, with retries and a dead-letter queue on the schedule.',
        'EFS is an NFS file system for Linux clients; SMB shares with AD permissions belong on FSx for Windows File Server or FSx for NetApp ONTAP.',
        'Correct: Fargate removes OS patching and capacity management; the code changes little beyond packaging into an image (ECS Express Mode can create the service, ALB and scaling in one call).',
        'App Runner closed to new customers on 30 Apr 2026; AWS recommends ECS Express Mode instead.',
        'Refactor Spaces was a routing helper for strangler fig refactoring, not a hosting platform, and it closed to new customers on 7 Nov 2025.'],
     k:['4.1.4']}
  ]
});
EXAM.push(
  {s:'d5s03', k:['4.1.5'], q:'An online retailer runs a large Java monolith on EC2 instances behind an Application Load Balancer, with an Amazon RDS for PostgreSQL database. The catalog, cart and checkout features are tightly coupled, and every release needs a full regression test. The company wants to move to microservices so that teams can release independently. A complete rewrite was rejected as too risky. The company requires that customers see no downtime, that each extracted feature can be rolled back quickly, and that reports in the monolith keep working until the migration ends. Which solution will meet these requirements?',
   o:['Rewrite all features as Lambda functions in a new account, test them together, and switch DNS to the new API in a single weekend cutover','Use the strangler fig pattern: add ALB listener rules that route one feature path at a time to a new ECS service with its own database, add a facade in the monolith for internal calls, and synchronize changes back to the monolith database through a queue until the feature is fully migrated','Split the monolith into microservices that all keep reading and writing the existing RDS for PostgreSQL schema, deployed together each release','Deploy the new services behind AWS Migration Hub Refactor Spaces and let it route traffic between the monolith and the services'],
   a:1,
   w:['A big-bang rewrite with a single cutover is exactly the rejected risk, and rollback means reverting everything at once.',
      'Right: listener rules move one path at a time and are removed to roll back; the facade keeps internal callers working; each service owns its data; the queue and sync agent keep the monolith reports current while both run.',
      'Sharing one schema and releasing together keeps the coupling, so teams still cannot release independently.',
      'Refactor Spaces closed to new customers on 7 Nov 2025, so a new design cannot depend on it; the same routing is built with the ALB or API Gateway.']
  },
  {s:'d5s03', k:['4.1.4'], q:'A media company has rehosted an application to AWS. It runs on four EC2 instances: two Tomcat servers, one self-managed MySQL server, and one Linux server that runs 30 cron scripts, each finishing in a few minutes. Operations staff spend many hours each month on OS patching, MySQL upgrades and backups, and a failure of the cron server last month caused missed billing runs. The company wants to reduce operational overhead with minimal application code changes and no single points of failure. Which combination of steps will meet these requirements? (Choose TWO.)',
   o:['Migrate the MySQL database to Amazon Aurora MySQL with AWS DMS and update the application connection string','Package the Tomcat application as a container image and run it on Amazon ECS with AWS Fargate across two Availability Zones behind an Application Load Balancer','Rewrite the application as microservices on Lambda with DynamoDB tables','Move the cron scripts to a larger EC2 instance in an Auto Scaling group of one','Run the cron scripts on the Tomcat servers so that no separate server is needed'],
   a:[0, 1],
   w:['Correct: Aurora MySQL keeps the engine, so only the endpoint changes, and AWS handles patching, backups and failover across AZs.',
      'Correct: Fargate removes OS patching and capacity work, and two AZs behind an ALB remove the single web server failure point, with code changes limited to packaging.',
      'A rewrite to Lambda and DynamoDB is a refactor with large code changes, breaking the minimal-change requirement.',
      'An Auto Scaling group of one replaces a failed instance but still leaves a server to patch and a gap during replacement; EventBridge Scheduler with Lambda would remove the server entirely.',
      'Running jobs on every Tomcat node risks duplicate billing runs, still needs OS patching, and ties batch work to web capacity.']
  }
);
FLASH.push(
  {f:'Replatform vs refactor (AWS definitions)', b:'Replatform: lift, tinker and shift; some optimization without changing the core architecture (for example SQL Server to RDS, VMs to containers). Refactor: change the architecture, usually after the migration.'},
  {f:'Strangler fig: the three moving parts', b:'A proxy layer (ALB rules or API Gateway routes) that routes per feature; an anti-corruption facade inside the monolith for internal calls; data synchronization (queue plus agent, eventually consistent) until the monolith is retired.'},
  {f:'Refactor Spaces and App Runner status', b:'Refactor Spaces closed to new customers 7 Nov 2025 (build routing with ALB or API Gateway). App Runner closed to new customers 30 Apr 2026 (use ECS Express Mode).'},
  {f:'Database-per-service: gain and cost', b:'Gain: loose coupling, each service picks its own store and scales alone. Cost: no cross-service joins or transactions; use API composition, CQRS or event sourcing for queries and sagas for updates.'}
);
SOURCES.push(
  {s:'d5s03', t:'Strangler fig pattern - AWS Prescriptive Guidance', u:'https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/strangler-fig.html'},
  {s:'d5s03', t:'Anti-corruption layer pattern - AWS Prescriptive Guidance', u:'https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/acl.html'},
  {s:'d5s03', t:'Database-per-service pattern - AWS Prescriptive Guidance', u:'https://docs.aws.amazon.com/prescriptive-guidance/latest/modernization-data-persistence/database-per-service.html'},
  {s:'d5s03', t:'Migration strategies (7 Rs) - Large migration guide', u:'https://docs.aws.amazon.com/prescriptive-guidance/latest/large-migration-guide/migration-strategies.html'},
  {s:'d5s03', t:'Refactor Spaces availability change', u:'https://docs.aws.amazon.com/migrationhub-refactor-spaces/latest/userguide/migrationhub-availability-change.html'},
  {s:'d5s03', t:'App Runner availability change', u:'https://docs.aws.amazon.com/apprunner/latest/dg/apprunner-availability-change.html'},
  {s:'d5s03', t:'What is Amazon EventBridge Scheduler?', u:'https://docs.aws.amazon.com/scheduler/latest/UserGuide/what-is-scheduler.html'},
  {s:'d5s03', t:'Listeners for Application Load Balancers (rules and weighted target groups)', u:'https://docs.aws.amazon.com/elasticloadbalancing/latest/application/load-balancer-listeners.html'}
);
EXAM.push(
  {s:'d5s03', k:['4.1.4', '4.1.5'],
   q:'An insurance company rehosted its quoting application to AWS. A Java monolith runs on three EC2 instances behind an Application Load Balancer, and insurance agents use a Windows file server over SMB with Active Directory authentication. Within 3 months the company wants to stop patching servers for both the web tier and the file share, with minimal code changes. After that, the pricing team must release its pricing logic independently of the monolith. The first release of the new pricing service must take only 10% of pricing requests, and the team must be able to roll back in minutes. The architecture board forbids services that are closed to new customers. Which combination of steps will meet these requirements? (Choose TWO.)',
   o:['Move the web tier to AWS App Runner from a container image, and move the file share to Amazon FSx for Windows File Server joined to the existing Active Directory',
      'Package the web tier as a container and deploy it with Amazon ECS Express Mode, which creates the Fargate service, load balancer and auto scaling, and move the file share to Amazon FSx for Windows File Server joined to the existing Active Directory',
      'Route pricing requests between the monolith and the new pricing service with AWS Migration Hub Refactor Spaces, and shift 10% of traffic with its routing rules',
      'Rewrite the whole monolith, including pricing, as Lambda functions behind Amazon API Gateway, test it end to end, and switch DNS to the new API in one weekend',
      'Build the pricing service on ECS with its own data store, add an ALB listener rule for the pricing path with weighted target groups that send 10% to the new service, add a facade in the monolith for internal pricing calls, and roll back by setting the new weight to zero'],
   a:[1, 4],
   w:['App Runner closed to new customers on 30 Apr 2026, which breaks the architecture board rule, even though FSx for Windows is the right file share target.',
      'Correct: Express Mode runs the container on Fargate behind a load balancer with auto scaling, so no servers are left to patch and the code barely changes; FSx for Windows keeps SMB and Active Directory authentication as a managed service.',
      'Refactor Spaces closed to new customers on 7 Nov 2025, so the board forbids it; the same routing is built with ALB listener rules or API Gateway.',
      'A full rewrite with a single cutover is a big-bang refactor: it cannot send only 10% of pricing traffic first, rollback means reverting everything, and it is not a minimal code change.',
      'Correct: this is the strangler fig. The weighted listener rule sends 10% of the pricing path to the new service and a weight change rolls it back in minutes, the facade covers calls from inside the monolith, and the pricing team releases its own service.']}
);
