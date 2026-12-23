Object.assign(QUIZ, {
  d5s07: [
    {q:'During a DR test, the standby EKS cluster in us-west-2 scales out, but new pods stay stuck pulling images. All images are pushed to an Amazon ECR repository in us-east-1, and the test blocks network access to us-east-1. What is the right fix?',
     o:['Configure an ECR replication rule that copies the repositories to the us-west-2 registry on push','Raise the kubelet image pull timeout on the us-west-2 nodes','Switch the us-west-2 cluster to an ECR pull through cache rule whose upstream is the us-east-1 registry','Make the us-east-1 repository public so any Region can pull from it'],
     a:0,
     w:['Right: ECR private replication copies each pushed image to the destination Region (and optionally account), so the standby pulls locally and has no dependency on the failed Region.',
        'A longer timeout does not help when the registry in us-east-1 is unreachable; the pull still fails.',
        'A pull through cache fetches from its upstream on the first pull. Here the upstream is the impaired Region, so images not yet cached would still fail at failover time.',
        'A public repository still lives in us-east-1, so the dependency on that Region remains, and it exposes private images to everyone.'],
     k:['4.2.6']},
    {q:'Which TWO practices make an active/passive multi-Region EKS design recoverable? (Choose TWO.)',
     o:['Reconcile both clusters from the same Git repository with Argo CD, for example the EKS managed Argo CD capability','Keep application state in Aurora Global Database or DynamoDB global tables instead of in pod volumes','Create one EKS cluster whose node groups span both Regions so pods can move between them','Rely on EBS cross-Region replication of persistent volumes, which EKS enables by default','Use Velero to replicate persistent volumes continuously with an RPO of seconds'],
     a:[0, 1],
     w:['Correct: GitOps keeps the standby cluster identical to the primary, including add-ons, so it is always ready and never drifts.',
        'Correct: with state outside the cluster, pods are stateless and replaceable, and the data services provide an RPO of seconds (or zero with DynamoDB MRSC).',
        'An EKS cluster is a Regional resource; it cannot span Regions. Multi-Region designs use one cluster per Region.',
        'There is no default cross-Region replication of EBS volumes. EBS volumes are AZ-scoped; copies come from snapshots, for example through AWS Backup.',
        'Velero takes scheduled backups (resources to S3, volumes as EBS snapshots); its RPO is the schedule, not seconds.'],
     k:['4.2.6']},
    {q:'A team runs a stateful EKS workload with persistent volumes in eu-west-1 and wants to protect the cluster resources and the volume data together, keep a copy in eu-central-1, and be able to restore into a different cluster. What should they use?',
     o:['EBS snapshot lifecycle policies only, then recreate the Kubernetes objects by hand','AWS Backup for Amazon EKS with a cross-Region copy rule, restoring the composite recovery point to the target cluster','An ECR replication rule for the container images','EKS cluster version upgrades with blue/green node groups'],
     a:1,
     w:['Snapshots cover the volumes but not the cluster state, and rebuilding Kubernetes objects by hand is slow and error-prone during a disaster.',
        'Right: since Nov 2025 AWS Backup protects EKS cluster state and persistent volumes as one composite recovery point, supports cross-Region and cross-account copies, and restores to a new or existing cluster.',
        'Replicating images is necessary for DR but holds no application data or cluster state.',
        'Blue/green node groups help upgrades within one cluster; they do not back up or copy anything to another Region.'],
     k:['4.2.6']},
    {q:'An Amazon ECS on Fargate service runs in us-east-1 with 40 tasks and in us-west-2 with 4 tasks as a warm standby. In an ARC Region switch plan, what does the ECS service scaling execution block set to 100% do when activating us-west-2?',
     o:['It moves the 40 running tasks from us-east-1 to us-west-2','It scales the us-west-2 service up toward the peak task count seen in us-east-1 over the last 24 hours, and waits for the desired count','It creates a new ECS cluster and service in us-west-2 from the us-east-1 task definition','It scales us-east-1 down to zero tasks before starting tasks in us-west-2'],
     a:1,
     w:['Tasks cannot move between Regions; each Region runs its own service and tasks.',
        'Right: the block computes ceil(percent to match times the source Region\'s maximum running task count over 24 hours), raises the destination desired count (and its Application Auto Scaling minimum) only if lower, and waits; optionally it also waits for target group health.',
        'The block scales an existing service you specified per Region. ECS services must already be deployed in each Region, typically by IaC.',
        'Region switch never scales down in this block, and it does not need the failed Region to act; it only scales the destination up.'],
     k:['4.2.6']}
  ]
});
EXAM.push(
  {s:'d5s07', k:['4.2.6'],
   q:'A media company runs 40 microservices on Amazon EKS in eu-west-1, deployed by engineers who run kubectl and Helm by hand. Order data is in Amazon DynamoDB. The company must add a standby Region, eu-central-1, with an RTO of 30 minutes and an RPO of seconds for order data. A previous attempt failed because the standby cluster drifted from production and was missing images. The platform team is small and wants the LEAST operational overhead. Which solution will meet these requirements?',
   o:['Take nightly Velero backups of the eu-west-1 cluster to Amazon S3 and restore them into a new eu-central-1 cluster during a disaster','Create an EKS cluster in eu-central-1, use the EKS managed Argo CD capability to sync both clusters from Git, add an ECR replication rule to eu-central-1, convert the orders table to a DynamoDB global table, and use Route 53 failover records with health checks','Extend the eu-west-1 EKS cluster with a node group in eu-central-1 and use pod topology spread constraints across both Regions','Copy AWS Backup for EKS recovery points to eu-central-1 every hour and restore the cluster and the DynamoDB table from them during a disaster'],
   a:1,
   w:['Nightly backups give an RPO of up to a day for anything they hold, restoring 40 services into a new cluster risks the 30-minute RTO, and the DynamoDB data is not covered at an RPO of seconds.',
      'Correct: managed GitOps removes drift without running Argo CD yourself, ECR replication pre-positions images, DynamoDB global tables give an RPO of seconds, and health-check-based DNS failover moves users within the RTO.',
      'An EKS cluster is Regional; node groups cannot be placed in another Region, so this design is not possible.',
      'Hourly copies give an RPO of up to an hour for the table, breaking the seconds requirement, and a full restore at failover time adds risk to the RTO.']},
  {s:'d5s07', k:['4.2.6'],
   q:'A logistics company runs Amazon ECS on Fargate in us-east-1 (primary) and us-west-2 (warm standby with 3 tasks per service). Services and task definitions are deployed to both Regions by AWS CDK. In the last DR test two problems appeared: new tasks in us-west-2 could not start because they pulled images from the us-east-1 ECR registry, which the test had made unreachable; and operators had to raise desired counts by hand for 25 services, which took 50 minutes against an RTO of 20 minutes. The company wants to fix both problems with minimal custom code. Which combination of steps will meet these requirements? (Choose TWO.)',
   o:['Add an ECR replication rule that copies the application repositories to us-west-2, and point the us-west-2 task definitions at the us-west-2 registry','Create an ARC Region switch plan with ECS service scaling execution blocks for the 25 services, set to match the source Region\'s task count, running in parallel before the traffic shift','Configure an ECR pull through cache rule in us-west-2 with the us-east-1 registry as upstream','Write a Lambda function in us-east-1 that loops over the services and calls UpdateService when an alarm fires','Raise the Fargate On-Demand vCPU quota in us-east-1'],
   a:[0, 1],
   w:['Correct: replication pre-positions every pushed image in us-west-2, so tasks there never depend on the us-east-1 registry.',
      'Correct: the ECS service scaling blocks scale every service to a percentage of the source Region\'s recent peak in parallel and wait for the desired count, replacing 25 manual changes with one plan execution.',
      'A pull through cache still fetches uncached images from its upstream, the impaired us-east-1 registry, so new image versions would fail at failover.',
      'The function lives in the failing Region, so it may not run during the event, and it is custom code that must be built and maintained.',
      'A quota in the primary Region does nothing for starting tasks in us-west-2, and quotas were not the cause of either problem.']}
);
FLASH.push(
  {f:'What must already be in the recovery Region for container DR', b:'Cluster config (GitOps with Argo CD, or IaC for ECS), images (ECR replication), secrets (Secrets Manager replicas), data (Aurora Global Database, DynamoDB global tables, S3 Replication). Clusters are Regional: one per Region.'},
  {f:'AWS Backup for EKS (Nov 2025)', b:'One composite recovery point of EKS cluster state plus persistent volumes; cross-Region and cross-account copy; restore to a new or existing cluster. Open-source alternative: Velero (resources to S3, volumes as EBS snapshots).'},
  {f:'EKS Capabilities (Nov 2025)', b:'Managed Argo CD, ACK and kro running in AWS-owned accounts; simplifies GitOps across many clusters and Regions without operating Argo CD yourself.'},
  {f:'ECR replication vs pull through cache for DR', b:'Replication copies images to other Regions and accounts on push (repository filters), so the DR Region has them locally. Pull through cache fetches from its upstream on first pull, so it can depend on the failed Region.'}
);
SOURCES.push(
  {s:'d5s07', t:'AWS Backup now supports Amazon EKS - What\'s New (Nov 2025)', u:'https://aws.amazon.com/about-aws/whats-new/2025/11/aws-backup-supports-amazon-eks/'},
  {s:'d5s07', t:'Announcing Amazon EKS Capabilities - What\'s New (Nov 2025)', u:'https://aws.amazon.com/about-aws/whats-new/2025/11/amazon-eks-capabilities/'},
  {s:'d5s07', t:'GitOps-driven multi-Region deployment and failover using EKS and Route 53 Application Recovery Controller - AWS Containers Blog', u:'https://aws.amazon.com/blogs/containers/gitops-driven-multi-region-deployment-and-failover-using-eks-and-route-53-application-recovery-controller/'},
  {s:'d5s07', t:'Cross-Region disaster recovery for Amazon EKS using AWS Backup - AWS Containers Blog', u:'https://aws.amazon.com/blogs/containers/cross-region-disaster-recovery-for-amazon-eks-using-aws-backup/'},
  {s:'d5s07', t:'Amazon ECS service scaling execution block - ARC Developer Guide', u:'https://docs.aws.amazon.com/r53recovery/latest/dg/ecs-service-scaling-block.html'},
  {s:'d5s07', t:'Amazon ECR document history (replication, pull through cache) - ECR User Guide', u:'https://docs.aws.amazon.com/AmazonECR/latest/userguide/doc-history.html'}
);
EXAM.push(
  {s:'d5s07', k:['4.2.6'],
   q:'A fintech company runs three Amazon EKS clusters in eu-west-1 in its production account. A document-indexing service keeps its index on EBS-backed persistent volumes, and operators create custom resources in the clusters that are not stored in Git. Container images are in the production account ECR registry. A regulator requires that the company can recover the clusters into a separate DR account in eu-central-1 if the production account or Region is lost, with an RPO of 4 hours for cluster state and volumes and an RTO of 8 hours, restoring into clusters that are already provisioned. The platform team does not want to install or operate any backup tooling inside the clusters. Which solution will meet these requirements?',
   o:['Install Velero in each cluster to back up cluster resources to an S3 bucket in the DR account and volumes as EBS snapshots every 4 hours, and replicate images to the DR account with an ECR replication rule',
      'Create Amazon Data Lifecycle Manager policies that copy the EBS snapshots to eu-central-1 every 4 hours, re-apply all workloads to the DR clusters from Git at failover, and replicate images with an ECR replication rule',
      'Add a node group in eu-central-1 to each eu-west-1 cluster and spread the indexing pods across both Regions with topology spread constraints, pulling images from the eu-west-1 registry',
      'Use AWS Backup for EKS with a backup plan that runs at least every 4 hours and copies each composite recovery point to a vault in the DR account in eu-central-1, restore into the pre-provisioned DR clusters, and add an ECR replication rule to the DR account with a registry permissions policy there'],
   a:3,
   w:['Velero meets the RPO, but it is open-source tooling that the team must install and run inside every cluster, which breaks the no-in-cluster-tooling requirement.',
      'Volumes would be copied, but the operator-created custom resources are not in Git, so cluster state is lost; the snapshots also stay in the production account, which may be the one that is lost.',
      'An EKS cluster is Regional and node groups cannot run in another Region, and pulling images from eu-west-1 depends on the Region that failed.',
      'Correct: AWS Backup for EKS captures cluster state and persistent volumes as one composite recovery point without in-cluster tooling, copies it across Regions and accounts, and restores into an existing cluster; ECR cross-account replication needs the destination registry permissions policy.']}
);
