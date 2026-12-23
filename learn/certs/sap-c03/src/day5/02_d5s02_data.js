Object.assign(QUIZ, {
  d5s02: [
    {q:'A team has installed the AWS Replication Agent on 40 servers and initial sync is complete. They launch test instances for all 40 to run acceptance tests over the next week. What happens to the source servers and to replication during that week?',
     o:['The source servers are paused so the test instances have consistent data','Replication pauses until the test is finalized, then resumes from the last block','The source servers keep running and replication continues; test instances run separately in the launch subnet','The test instances become the new primaries and the sources switch to read-only'],
     a:2,
     w:['Transform MGN never pauses the source for a test launch. Only the cutover requires stopping source services, and you do that yourself.',
        'Replication is continuous and is not affected by a test launch; that is what lets you test as often as you like before the cutover.',
        'Right: a test launch builds EC2 instances from the replicated disks while the source keeps serving users and changed blocks keep flowing to the staging area. Launch them into an isolated test VPC.',
        'Nothing is promoted in a test. Users stay on the source until the cutover, and MGN does not change the source to read-only.'],
     k:['4.1.2']},
    {q:'During a cutover window an engineer launches the cutover instance while the source application is still accepting writes, then switches DNS. What is the risk?',
     o:['None: MGN freezes the source automatically at cutover','Writes made after the replicated state used for the launch are not in the new instance, so they are lost when users move','The cutover fails because MGN requires the source to be powered off','DNS cannot point to an instance launched by MGN'],
     a:1,
     w:['MGN does not stop source services for you. The documented workflow says to confirm no lag and stop all operational services on the source before launching the cutover instance.',
        'Right: the cutover instance reflects the latest replicated state at launch. Later writes on the source never reach it, so stop the services first and let the last changed blocks replicate.',
        'The launch itself does not require a powered-off source; replication even continues after cutover until you finalize. The issue is data written after the launch point.',
        'A cutover instance is an ordinary EC2 instance; pointing DNS at it is the normal last step.'],
     k:['4.1.2']},
    {q:'A company is moving an 8 TB Oracle database to Aurora PostgreSQL. The application can be down for at most 30 minutes. Which approach fits?',
     o:['A DMS full load task during a weekend outage','Rehost the Oracle server with Transform MGN and convert it after cutover','DMS Schema Conversion for the schema and code, then a DMS full load plus CDC task with validation, switching when CDC latency reaches zero','A DMS homogeneous data migration from Oracle to Aurora PostgreSQL'],
     a:2,
     w:['A full load of 8 TB with writes stopped would take far longer than 30 minutes of downtime.',
        'MGN copies the server unchanged: the database would still be Oracle on EC2. It does not change engine.',
        'Right: a heterogeneous move needs schema conversion first (DMS SC, with generative AI for hard objects); full load plus CDC keeps the target in sync so downtime is only the drain and switch, and validation proves the rows match.',
        'Homogeneous data migrations are like-to-like (MySQL, PostgreSQL, MariaDB, MongoDB). Oracle to PostgreSQL is a change of engine.'],
     k:['4.1.3']},
    {q:'After a DMS full load plus CDC task from MySQL to Aurora MySQL completes its full load, the CDC phase shows growing latency and full table scans on the target. What is the most likely cause?',
     o:['Validation is enabled, which always disables CDC','The target has no secondary indexes, because DMS creates only tables and primary keys; updates and deletes must scan the tables','The source binlog_format is ROW','DMS Serverless cannot run CDC'],
     a:1,
     w:['Validation adds work, but it does not disable CDC or cause full table scans on the target.',
        'Right: DMS creates tables and primary keys but not secondary indexes. AWS advises adding secondary indexes before the CDC phase so updates and deletes do not need full scans.',
        'ROW is the required binlog format for DMS CDC from MySQL; STATEMENT or MIXED would be the problem.',
        'DMS Serverless supports full load and CDC; it scales capacity rather than limiting task types.'],
     k:['4.1.3']},
    {q:'Which TWO statements about AWS Transform MGN are correct? (Choose TWO.)',
     o:['Finalizing a cutover stops replication, discards the replicated data and terminates the replication resources','Agentless vCenter replication is the recommended method for new VMware migrations','Post-launch actions run through Systems Manager, and installing the SSM Agent is mandatory','Replicated data travels from the agent to the staging area over TCP 443 to the MGN API endpoint','Changes to launch settings also update instances that were already launched'],
     a:[0, 2],
     w:['Correct: after finalize the source shows Cutover complete, replication is disconnected and the staging resources are terminated, so revert is no longer available.',
        'Agentless replication through the MGN vCenter Client is closed to new deployments and ends support on 15 Dec 2027. AWS recommends the agent, installed at scale with the MGN connector.',
        'Correct: post-launch actions use SSM documents; the SSM Agent install action is mandatory, and predefined actions include the CloudWatch agent, OS conversion and Elastic Disaster Recovery setup.',
        'TCP 443 carries control traffic to the MGN endpoint. Replicated data goes from the agent to the replication servers in the staging subnet over TCP 1500, encrypted with TLS 1.2.',
        'Launch settings changes affect only test and cutover instances launched after the change.'],
     k:['4.1.2']}
  ]
});
EXAM.push(
  {s:'d5s02', k:['4.1.2', '4.1.3'], q:'A company is migrating 300 servers from VMware and 50 physical Linux servers to AWS in waves. Each application gets a 2-hour cutover window on a weekend, and the business wants to test every application in AWS at least once before its cutover without affecting production. The company also wants to avoid any tool that is closing to new deployments, and it wants the staging infrastructure to cost as little as possible between waves. Which solution will meet these requirements?',
   o:['Install the AWS Replication Agent on all servers with AWS Transform MGN, using one dedicated staging area subnet; launch test instances into an isolated test VPC, then in each window confirm no lag, stop source services, launch cutover instances and finalize after sign-off','Use AWS Transform MGN agentless replication through the vCenter Client for the VMware servers and the agent only for the physical servers, then launch cutover instances directly without test launches','Export each VM as an image, import it with VM Import, and copy changed files with rsync during the cutover window','Create AMIs of each server with a custom script every night and launch them in the cutover window, using the last nightly image'],
   a:0,
   w:['Correct: continuous block-level replication keeps the staging copy current, so the cutover fits in 2 hours; test launches into an isolated VPC do not affect production; the agent works for VMware and physical servers; a single dedicated low-cost staging subnet serves every wave, and finalizing terminates replication resources after each application.',
      'Agentless vCenter replication is closed to new deployments, which breaks the requirement, and skipping test launches breaks the requirement to test every application first.',
      'Image export and import of whole VMs per cutover is slow and does not keep data current; file-level rsync of a running server in a 2-hour window is error-prone and gives no tested launch beforehand.',
      'A nightly image loses up to a day of changes or forces a long freeze, and custom scripts add operational work with no test-versus-cutover lifecycle.']
  },
  {s:'d5s02', k:['4.1.3'], q:'A bank is moving a 5 TB Microsoft SQL Server database that supports a customer-facing application to Amazon Aurora PostgreSQL-Compatible Edition to reduce licensing costs. The application uses T-SQL and SQL Server client drivers, and the development team has little capacity to rewrite data access code. The cutover window is one hour. Auditors require evidence that every row was migrated correctly. The migration load is hard to predict and the team does not want to size replication instances. Which combination of steps will meet these requirements? (Choose TWO.)',
   o:['Create an Aurora PostgreSQL cluster with Babelfish turned on so the application can connect over the SQL Server wire protocol with its existing drivers','Run an AWS DMS Serverless full load plus CDC task with data validation turned on, and switch the application when CDC latency reaches zero','Run a DMS full load task during the one-hour window and compare row counts manually afterward','Rehost the SQL Server server with AWS Transform MGN, then upgrade the engine to PostgreSQL on the EC2 instance','Use DMS Fleet Advisor to size the replication instance and AWS Snowball Edge to move the initial 5 TB'],
   a:[0, 1],
   w:['Correct: Babelfish gives Aurora PostgreSQL a TDS endpoint (port 1433) that understands T-SQL, so the application keeps its drivers and most of its code, which meets the limited rewrite capacity and the licensing goal.',
      'Correct: full load plus CDC keeps the target in sync so downtime is only the drain and switch, validation compares every table and the ongoing changes for the auditors, and DMS Serverless provisions and scales DCUs without sizing instances.',
      'A one-hour full load cannot move 5 TB reliably with writes stopped, and a manual row count is weaker evidence than DMS validation.',
      'MGN copies the server unchanged; there is no in-place engine change from SQL Server to PostgreSQL, so licensing costs stay.',
      'DMS Fleet Advisor reached end of support on 20 May 2026 and Snowball Edge is end of sale, and neither helps keep the target in sync for a one-hour window.']
  }
);
FLASH.push(
  {f:'AWS Transform MGN: former name and rename date', b:'AWS Application Migration Service, renamed 8 Jun 2026 because MGN is the replication engine behind AWS Transform.'},
  {f:'MGN ports', b:'TCP 1500: agent to replication servers in the staging subnet (replicated data, TLS 1.2, compressed). TCP 443: agents and replication servers to the MGN endpoint (control).'},
  {f:'MGN cutover steps', b:'Confirm no lag, stop source services, launch cutover instance (test instance is deleted), switch DNS; replication continues so you can revert; finalize stops replication and terminates staging resources.'},
  {f:'DMS task types', b:'Full load (only type that migrates views), CDC only, full load plus CDC (minimal downtime). DMS creates tables and primary keys, not secondary indexes, foreign keys or users.'},
  {f:'DMS Serverless capacity unit', b:'DCU: 1 DCU = 2 GB RAM; valid range 1 to 384. Capacity is provisioned and scaled automatically.'}
);
SOURCES.push(
  {s:'d5s02', t:'AWS Transform MGN rebrand - What\'s New', u:'https://aws.amazon.com/about-aws/whats-new/2026/06/aws-transform-mgn-rebrand/'},
  {s:'d5s02', t:'Migration workflow - AWS Transform MGN User Guide', u:'https://docs.aws.amazon.com/mgn/latest/ug/migration-workflow-gs.html'},
  {s:'d5s02', t:'Network requirements - AWS Transform MGN User Guide', u:'https://docs.aws.amazon.com/mgn/latest/ug/Network-Requirements.html'},
  {s:'d5s02', t:'Finalizing a cutover - AWS Transform MGN User Guide', u:'https://docs.aws.amazon.com/mgn/latest/ug/finalizing-cutover-2.html'},
  {s:'d5s02', t:'Agentless replication end of support - AWS Transform MGN User Guide', u:'https://docs.aws.amazon.com/mgn/latest/ug/mgn-agentless-replication-end-of-support.html'},
  {s:'d5s02', t:'Best practices for AWS Database Migration Service', u:'https://docs.aws.amazon.com/dms/latest/userguide/CHAP_BestPractices.html'},
  {s:'d5s02', t:'Using a MySQL-compatible database as a source for AWS DMS', u:'https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Source.MySQL.html'},
  {s:'d5s02', t:'AWS DMS improves database schema conversion with generative AI - AWS News Blog', u:'https://aws.amazon.com/blogs/aws/aws-data-migration-service-improves-database-schema-conversion-with-generative-ai/'}
);
EXAM.push(
  {s:'d5s02', k:['4.1.2', '4.1.3'],
   q:'An insurance company is moving 180 Windows and Linux servers from its data center to AWS, including two Active Directory domain controllers. After launch, every instance must be managed by AWS Systems Manager, run the CloudWatch agent, and Windows instances must join the company domain, all without manual work on each server. Test launches must never affect production users. The company also runs a 1 TB self-managed PostgreSQL database with many stored procedures and functions that must move to Amazon Aurora PostgreSQL-Compatible Edition with less than 30 minutes of downtime. The database team wants a serverless, like-to-like migration that uses native PostgreSQL tools and does not require sizing replication instances. Which solution will meet these requirements?',
   o:['Rehost with AWS Transform MGN and its post-launch actions, and launch test instances into the production VPC subnets so that domain join can reach the existing domain controllers; move the database with a DMS homogeneous data migration in full load with ongoing replication mode',
      'Rehost with AWS Transform MGN, using post-launch actions to install the SSM Agent and CloudWatch agent and to join the Directory Service domain, and launch test instances into an isolated test VPC; move the database with a DMS homogeneous data migration in full load with ongoing replication mode, then switch during the window',
      'Rehost with AWS Transform MGN and launch test instances into an isolated test VPC; after each cutover, have operators connect to every instance to install agents and join the domain; move the database with a DMS homogeneous data migration in full load with ongoing replication mode',
      'Rehost with AWS Transform MGN, using post-launch actions and an isolated test VPC; move the database with a DMS full load task on a provisioned replication instance sized by the team, run over a weekend with writes stopped'],
   a:1,
   w:['A test copy of a domain controller with a route to production can take over production clients, so launching tests into production subnets breaks the requirement that tests never affect production users.',
      'Correct: post-launch actions run through Systems Manager (the SSM Agent install is mandatory) and include CloudWatch agent install and domain join, with no per-server work; isolated test VPCs protect production; homogeneous data migrations are serverless, use native tools, move functions and stored procedures, and keep the target in sync until the short switch.',
      'Connecting to 180 instances after each cutover is the per-server manual work the company wants to avoid, even though the rest of the design works.',
      'A full load with writes stopped over a weekend breaks the 30-minute downtime limit, sizing a replication instance breaks the no-sizing requirement, and a classic DMS task does not create functions or stored procedures.']}
);
