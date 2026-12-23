Object.assign(QUIZ, {
  d5s05: [
    {q:'A workload takes its last good backup at 02:00. The primary Region fails at 05:00, and the workload is serving users again from the recovery Region at 07:00 using that backup. What were the actual recovery point and recovery time?',
     o:['Recovery point 2 hours, recovery time 3 hours','Recovery point 3 hours, recovery time 2 hours','Recovery point 5 hours, recovery time 2 hours','Recovery point 3 hours, recovery time 5 hours'],
     a:1,
     w:['This swaps the two. The 2 hours from 05:00 to 07:00 is downtime (recovery time); the 3 hours between the backup and the failure is lost data (recovery point).',
        'Right: data written between 02:00 and 05:00 is lost, so the recovery point is 3 hours; service was down from 05:00 to 07:00, so the recovery time is 2 hours. RPO and RTO are the maximums the business accepts for these two values.',
        'The recovery point counts from the last recovery point to the failure, not from the backup to the moment service returns.',
        'Recovery time counts from the interruption to restored service, 05:00 to 07:00, not from the backup time.'],
     k:['4.2.1']},
    {q:'A warm standby in us-west-2 runs at 10% of production capacity. The runbook increases the Auto Scaling group desired capacity at failover. Why does AWS consider this a weaker point in the design?',
     o:['Auto Scaling groups cannot scale across Regions, so the recovery Region cannot reach production size','Launching instances through Auto Scaling is a control plane activity, which has lower availability design goals than data plane operations and does not guarantee capacity','Warm standby must never serve traffic before failover, so the 10% capacity breaks the strategy','Scaling out in the recovery Region always takes longer than restoring from backups'],
     a:1,
     w:['Each Auto Scaling group is Regional and scales in its own Region; the group in us-west-2 can scale to production size if quotas and capacity allow.',
        'Right: the DR whitepaper calls Auto Scaling a control plane activity, so depending on it lowers resiliency. Options are hot standby (pre-provision full capacity), reserving capacity, or holding enough capacity for the first wave and accepting the dependency for the rest.',
        'Serving reduced traffic is exactly what distinguishes warm standby from pilot light; it is not a violation.',
        'Scaling running infrastructure is normally much faster than deploying and restoring a whole stack from backups, which is why warm standby has the lower RTO.'],
     k:['4.2.1']},
    {q:'Which TWO statements about AWS DR strategies are correct? (Choose TWO.)',
     o:['Pilot light keeps data stores live and replicating in the recovery Region, but cannot serve requests until compute is started and scaled','Warm standby needs no point-in-time backups, because continuous replication already gives an RPO of seconds','A warm standby provisioned at full production capacity, serving traffic only after failover, is called hot standby','Multi-site active/active always gives zero data loss, whatever the database replication method','Backup and restore is the right choice whenever cost matters, even for an RPO of minutes'],
     a:[0, 2],
     w:['Correct: in pilot light the databases and object storage are always on, while application servers are switched off (best practice: not deployed) until failover.',
        'Replication copies corruption and malicious deletes within seconds. Every strategy needs point-in-time backups or versioning as well.',
        'Correct: hot standby is still active/passive, but because the recovery Region already has full capacity, failover needs no scaling, the statically stable option.',
        'With asynchronous write local replication, writes acknowledged in the failed Region but not yet replicated are lost. Zero RPO needs synchronous cross-Region commits, such as DynamoDB global tables with MRSC.',
        'Backup and restore gives an RPO of hours. The rule is the least costly strategy that meets both objectives, so an RPO of minutes rules it out.'],
     k:['4.2.1']},
    {q:'An internal order-tracking application must have an RPO of 5 minutes and an RTO of 45 minutes if its Region is lost. It runs on EC2 with an Aurora PostgreSQL database. Finance asks for the lowest cost that meets both targets. Which strategy fits best?',
     o:['Backup and restore with hourly AWS Backup copies to the recovery Region','Pilot light: Aurora Global Database secondary in the recovery Region, core infrastructure deployed, application servers launched from golden AMIs at failover','Warm standby: a scaled-down application tier always running in the recovery Region','Multi-site active/active with application servers serving users from both Regions'],
     a:1,
     w:['Hourly copies give an RPO of up to an hour, far above 5 minutes, and restoring a database plus a stack may exceed 45 minutes.',
        'Right: pilot light gives an RPO of minutes (here typically seconds, from Global Database replication) and an RTO of tens of minutes, at low cost because no application compute runs until failover.',
        'Warm standby meets both targets but keeps compute running all the time; it is over-built for an RTO of 45 minutes, so it is not the lowest cost.',
        'Active/active meets the targets with a large margin at the highest cost and complexity; nothing in the requirements needs near-zero RTO.'],
     k:['4.2.1']}
  ]
});
EXAM.push(
  {s:'d5s05', k:['4.2.1'],
   q:'A retailer runs two workloads in eu-west-1 and must add Regional DR in eu-central-1. The checkout service runs on Amazon ECS with Aurora MySQL; the business requires an RPO of under 1 minute and an RTO of under 15 minutes. The monthly sales reporting service runs on EC2 with data in Amazon S3 and Amazon RDS for PostgreSQL; it can tolerate an RPO of 24 hours and an RTO of 48 hours. The CFO wants the design to meet every objective at the lowest possible cost and asks the architect to avoid over-building. Which combination of DR designs will meet these requirements? (Choose TWO.)',
   o:['For checkout, run a warm standby: an Aurora Global Database secondary in eu-central-1 and a scaled-down ECS service behind a load balancer, with Route 53 failover records on health checks','For checkout, use backup and restore with AWS Backup copies of Aurora every hour to eu-central-1','For reporting, use backup and restore: daily AWS Backup copies of the RDS database and EC2 instances to eu-central-1, S3 replication or copies, and CloudFormation templates to rebuild the stack','For reporting, run a pilot light with an RDS cross-Region read replica and a deployed load balancer in eu-central-1','For checkout, run multi-site active/active with ECS serving users from both Regions and DynamoDB global tables replacing Aurora'],
   a:[0, 2],
   w:['Correct: warm standby gives an RPO of seconds (Global Database lag is typically under 1 second) and an RTO of minutes, because a working copy already runs and only needs to scale and take traffic.',
      'Hourly copies give an RPO of up to an hour, which breaks the 1-minute RPO, and restoring Aurora plus the stack risks the 15-minute RTO.',
      'Correct: backup and restore meets an RPO of 24 hours and an RTO of 48 hours at the lowest cost, with nothing running in eu-central-1.',
      'A pilot light works technically, but it keeps a replica database and infrastructure running for a workload that tolerates a day of data loss; it breaks the lowest-cost requirement.',
      'Active/active over-builds for a 15-minute RTO and adds a database migration from Aurora to DynamoDB; it breaks the lowest-cost and no-over-building requirements.']},
  {s:'d5s05', k:['4.2.1'],
   q:'A payments company runs a warm standby in us-west-2 at 15% of production capacity, with Aurora Global Database and Route 53 failover records that use health checks. During a DR test, scaling the recovery Region to full size took far longer than the 10-minute RTO, and an Auto Scaling launch failed for lack of capacity in one instance type. The risk committee now requires that failover must not depend on any scaling or resource-creation API calls in the recovery Region, so the recovery Region can absorb full production traffic immediately. Cost is a secondary concern. Which solution will meet these requirements?',
   o:['Enable predictive scaling on the Auto Scaling groups in us-west-2 so they scale out faster when traffic arrives','Convert the warm standby to a hot standby by provisioning full production capacity in us-west-2 at all times, and keep Route 53 health-check-based failover','Switch to a pilot light with compute launched from golden AMIs at failover, to reduce the cost of idle capacity','Keep 15% capacity and add a script that edits the Route 53 records and Auto Scaling settings during failover'],
   a:1,
   w:['Predictive scaling still launches instances through Auto Scaling at failover, so the dependency on a control plane activity and on available capacity remains.',
      'Correct: a hot standby is statically stable. Full capacity already runs in us-west-2, Aurora Global Database has the data, and health-check-driven DNS failover is a data plane operation, so nothing must be created or scaled during the event.',
      'Pilot light lengthens recovery and depends even more on launching compute at failover; it breaks both the RTO and the no-scaling requirement.',
      'Editing Route 53 records and Auto Scaling settings are control plane calls, and the capacity problem remains; this breaks the requirement directly.']}
);
FLASH.push(
  {f:'The four DR strategies with RPO and RTO (REL13-BP02)', b:'Backup and restore: RPO hours, RTO up to 24 hours. Pilot light: RPO minutes, RTO tens of minutes. Warm standby: RPO seconds, RTO minutes. Multi-site active/active: both near zero, highest cost.'},
  {f:'Pilot light vs warm standby vs hot standby', b:'Pilot light: data live, compute off, serves nothing until started. Warm standby: scaled-down working copy that can serve now. Hot standby: warm standby at full capacity, active/passive, no scaling at failover.'},
  {f:'Data plane vs control plane in failover', b:'Use only data plane operations: Route 53 answering on health check status, Global Accelerator health failover. Control plane (avoid at failover): editing records or weights, moving traffic dials, Auto Scaling launches, restores.'},
  {f:'Active/active write strategies', b:'Write global: one writer Region (Aurora Global Database, write forwarding). Write local: each Region writes (DynamoDB global tables). Write partitioned: each record has a home Region. Reads are usually local.'},
  {f:'Two rules for any DR strategy', b:'1. Pick the least costly strategy that meets both RTO and RPO; do not over-build. 2. Replication copies corruption and deletes, so also keep point-in-time backups or versioning.'}
);
SOURCES.push(
  {s:'d5s05', t:'REL13-BP02 Use defined recovery strategies to meet the recovery objectives - AWS Well-Architected Framework', u:'https://docs.aws.amazon.com/wellarchitected/latest/framework/rel13-bp02.html'},
  {s:'d5s05', t:'Disaster recovery options in the cloud - Disaster Recovery of Workloads on AWS whitepaper', u:'https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html'},
  {s:'d5s05', t:'Disaster Recovery (DR) Architecture on AWS, Part III: Pilot Light and Warm Standby - AWS Architecture Blog', u:'https://aws.amazon.com/blogs/architecture/disaster-recovery-dr-architecture-on-aws-part-iii-pilot-light-and-warm-standby/'},
  {s:'d5s05', t:'Pilot light with reserved capacity: optimize DR cost using On-Demand Capacity Reservations - AWS Architecture Blog', u:'https://aws.amazon.com/blogs/architecture/pilot-light-with-reserved-capacity-how-to-optimize-dr-cost-using-on-demand-capacity-reservations/'}
);
EXAM.push(
  {s:'d5s05', k:['4.2.1'],
   q:'A human resources software company runs its payroll application in us-east-1 on EC2 instances in an Auto Scaling group with an Amazon RDS for PostgreSQL database. The board has set DR objectives for a Regional outage of an RPO of 10 minutes and an RTO of 1 hour in us-west-2. Last year an operator script deleted thousands of employee records, and the company must also be able to recover the data as it was before such an error. Payroll traffic is predictable, and the CFO wants the lowest-cost design that meets the objectives without building for stricter ones. Infrastructure is already defined in CloudFormation. Which solution will meet these requirements?',
   o:['Run a pilot light in us-west-2: an RDS cross-Region read replica, current AMIs and the CloudFormation stack deployed with the Auto Scaling group at zero, scaled up and the replica promoted at failover behind Route 53 failover records; also keep AWS Backup point-in-time recovery points of the database copied to us-west-2',
      'Run a warm standby in us-west-2: an RDS cross-Region read replica and a scaled-down Auto Scaling group serving a small share of live traffic at all times, with Route 53 failover records; also keep AWS Backup point-in-time recovery points of the database copied to us-west-2',
      'Use backup and restore: copy daily AWS Backup snapshots of the database and AMIs to us-west-2 and rebuild the stack from CloudFormation during a disaster',
      'Run a pilot light in us-west-2 with an RDS cross-Region read replica, current AMIs and the CloudFormation stack deployed with the Auto Scaling group at zero, and rely on the replica as the only copy of the data outside us-east-1'],
   a:0,
   w:['Correct: pilot light gives an RPO of minutes and an RTO of tens of minutes, which meets 10 minutes and 1 hour, with only the replica running in us-west-2; point-in-time backups cover the deletion case that replication would copy.',
      'Warm standby meets the objectives, but it keeps compute running in us-west-2 all the time for an RTO it does not need, so it breaks the lowest-cost, no-over-building requirement.',
      'Daily snapshots give an RPO of up to 24 hours and a rebuild can take up to a day, so this breaks both the 10-minute RPO and the 1-hour RTO.',
      'A read replica copies the operator deletion within seconds, so with no point-in-time backups the company cannot recover the records as they were before the error.']}
);
