Object.assign(QUIZ, {
  d5s10: [
    {q:'An Aurora cluster in a stack has DeletionPolicy: Snapshot and no UpdateReplacePolicy. A developer changes a property that requires replacement and updates the stack. What happens to the old cluster?',
     o:['CloudFormation takes a snapshot of the old cluster before deleting it, because DeletionPolicy covers every deletion','CloudFormation refuses the update because the cluster has a DeletionPolicy','CloudFormation creates the new cluster and deletes the old one without the DeletionPolicy snapshot, because DeletionPolicy does not apply to replacement','CloudFormation keeps the old cluster running next to the new one until someone deletes it'],
     a:2,
     w:['DeletionPolicy applies to stack deletion and to resources removed from the template, not to resources replaced during an update. That gap is exactly what UpdateReplacePolicy closes.',
        'A DeletionPolicy never blocks an update. Only a stack policy that denies Update:Replace on the resource would stop it.',
        'Right: on replacement CloudFormation creates the new resource and then deletes the old one, applying UpdateReplacePolicy, which defaults to Delete. Set UpdateReplacePolicy: Snapshot or Retain on stateful resources.',
        'The old resource is kept only with UpdateReplacePolicy: Retain. Without it, CloudFormation deletes the old cluster during cleanup.'],
     e:'Stateful resources need both DeletionPolicy and UpdateReplacePolicy.',
     k:['5.1.1']},
    {q:'A service-managed StackSet targets the Workloads OU with automatic deployment on. Last month the team set a parameter override for all accounts then in the OU. Today a new account is created in the OU. What does the new account get?',
     o:['Nothing until an administrator adds the account to the StackSet manually','A stack instance in each StackSet Region, using the parameter override set last month','A stack instance in each StackSet Region, using the StackSet default parameter values','A stack instance only in the Region where the account was created'],
     a:2,
     w:['Manual adds are what self-managed StackSets need. With service-managed permissions and automatic deployment, OU membership changes trigger the deployment.',
        'Overrides apply only to accounts that were in the target OUs when the override was set. Accounts added later use the StackSet defaults, a classic surprise.',
        'Right: automatic deployment creates the stack instances in the StackSet Regions and uses the default parameter values, not earlier overrides.',
        'Accounts have no home Region. Automatic deployment creates instances in every Region the StackSet targets.'],
     k:['5.1.4']},
    {q:'Which TWO statements about StackSets with service-managed permissions are correct? (Choose TWO.)',
     o:['They can be created by a registered StackSets delegated administrator, and the StackSets are stored in the management account','You must create an execution role in every target account before the first deployment','They deploy stack instances to the management account when it is inside a target OU','When an account leaves a target OU, automatic deployment can delete or retain its stacks, depending on the account removal behavior','The operation preferences for concurrency and failure tolerance also control automatic deployments'],
     a:[0, 3],
     w:['Correct: up to five delegated administrators can create and manage service-managed StackSets, and CloudFormation stores them in the management account.',
        'That is the self-managed model. With service-managed permissions, Organizations trusted access lets CloudFormation create the roles in member accounts.',
        'StackSets never deploy to the management account, even if it sits in a target OU or the root. Baseline it with a separate stack.',
        'Correct: automatic deployment reacts to accounts joining, leaving or moving between target OUs; the removal behavior is Delete stacks or Retain stacks.',
        'AWS documents that StackSetOperationPreferences do not apply to automatic deployment. AWS recommends managed execution so auto deployments can run concurrently.'],
     k:['5.1.4']},
    {q:'During an incident an engineer opened a security group port in the console and later deleted a CloudWatch alarm that the stack had created. The team wants the next deployment to preview and then undo both changes. What should they use?',
     o:['Run drift detection, which detects and reverts drifted resources automatically','Create a standard change set from the same template; it will restore the port and the alarm','Create a drift-aware change set (REVERT_DRIFT deployment mode), review the three-way diff, then execute it','Delete the stack and recreate it from the template'],
     a:2,
     w:['Drift detection only reports drift per resource and property. It never changes resources.',
        'A standard change set compares the template with the last deployed template, which did not change, so it shows no changes and restores nothing.',
        'Right: a drift-aware change set compares the new template, the last deployed template and the actual state. On execution it sets drifted properties back and recreates resources deleted outside IaC.',
        'Recreating the stack fixes drift but replaces every resource, which causes downtime and possible data loss. It is far beyond what is needed.'],
     k:['5.1.1']},
    {q:'A company updates a security baseline StackSet that targets 300 accounts in 6 Regions. A bad change must affect as few accounts as possible, and the rollout should prove itself in a low-risk Region first. Which operation preferences fit?',
     o:['PARALLEL Region concurrency with MaxConcurrentPercentage 100 and FailureTolerancePercentage 100','SEQUENTIAL Region concurrency with a RegionOrder that starts with the low-risk Region, a small MaxConcurrentCount and a low FailureToleranceCount','SEQUENTIAL Region concurrency with SOFT_FAILURE_TOLERANCE and FailureTolerancePercentage 100','PARALLEL Region concurrency with FailureToleranceCount 0'],
     a:1,
     w:['This deploys everywhere at once and never stops on failure: the fastest rollout and the largest blast radius.',
        'Right: sequential Regions in a chosen order make the first Region a canary. When failures exceed the tolerance, CloudFormation stops in that Region and does not start later Regions; small concurrency limits how many accounts are hit before it stops.',
        'A 100 percent tolerance means the operation never stops, so a bad change would reach every Region in turn.',
        'With parallel Regions all six start together, so there is no low-risk Region first, even though each Region stops at its first failure.'],
     k:['5.1.4']}
  ]
});
EXAM.push(
  {s:'d5s10', k:['5.1.4'], q:'A company uses AWS Organizations with all features enabled and AWS Control Tower. The security team must deploy an IAM role for its incident response tooling and an Amazon EventBridge rule to every account in the Workloads and Sandbox OUs in four Regions. New accounts are created every week, and they must receive the resources without anyone running a deployment. When an account moves out of those OUs, the resources must be removed. The security team works from a dedicated Security Tooling account and must not use the management account for daily work. The solution must have the least operational overhead. Which solution will meet these requirements?',
   o:['Create a StackSet with self-managed permissions in the Security Tooling account. Deploy an execution role to each account with a script, and add an EventBridge rule on CreateAccount events that calls a Lambda function to add new accounts to the StackSet.','Register the Security Tooling account as a StackSets delegated administrator. From it, create a StackSet with service-managed permissions that targets both OUs in the four Regions, with automatic deployment on and account removal behavior set to delete stacks.','Create a StackSet with service-managed permissions in the management account and give the security team an IAM user there to run updates. Turn off automatic deployment and add accounts each week.','Write a CDK app that loops over all accounts from the Organizations API and run cdk deploy from the Security Tooling account every night with a role in each account.'],
   a:1,
   w:['Self-managed permissions need execution roles in every account and custom automation for new accounts. It works, but it is far more operational overhead and does not remove stacks when accounts leave the OUs.',
      'Correct: a delegated administrator can create service-managed StackSets without using the management account. Automatic deployment creates stacks in accounts that join the target OUs and deletes them when accounts leave, with roles created through trusted access.',
      'This breaks the requirement to avoid the management account for daily work, and turning off automatic deployment means new accounts wait for a manual step.',
      'A nightly loop adds custom code, needs the CDK bootstrapped in every account and Region, leaves new accounts unprotected until the next run and does not handle removal cleanly.'] },
  {s:'d5s10', k:['5.1.1'], q:'A team runs a CDK application whose single stack contains an Amazon DynamoDB table, an Amazon RDS for PostgreSQL DB instance and several AWS Lambda functions. The team must split the stack into a data stack and an application stack, and rename several constructs to match a new naming standard. The table and the database hold production data and must not be recreated or lose data during this work or during any later update that might replace them. Changes to the database through stack updates must also require an explicit, deliberate action. Which combination of actions will meet these requirements? (Choose TWO.)',
   o:['Use cdk refactor to move and rename the constructs so CloudFormation stack refactoring keeps the existing physical resources.','Rename the constructs and run cdk deploy; CloudFormation matches the resources by their physical names and keeps them.','Set RemovalPolicy RETAIN or SNAPSHOT on the table and database so both DeletionPolicy and UpdateReplacePolicy are set, and apply a stack policy that denies Update:Replace and Update:Delete on the database.','Run drift detection before each deployment so that CloudFormation cannot replace drifted resources.','Move the database into a nested stack, because nested stacks cannot replace resources.'],
   a:[0, 2],
   w:['Correct: cdk refactor computes the logical ID mappings and uses CloudFormation stack refactoring, which moves resources between stacks and renames logical IDs without replacement.',
      'CloudFormation identifies resources by logical ID. Renaming constructs changes the CDK-generated logical IDs, so CloudFormation would create new resources and delete the old ones, losing data.',
      'Correct: the CDK removal policy sets both DeletionPolicy and UpdateReplacePolicy, which protects the data on deletion and on replacement. A stack policy forces a deliberate override before the database can be replaced or deleted by a stack update.',
      'Drift detection only reports configuration differences. It neither prevents replacement nor protects data.',
      'Resources in nested stacks follow the same update and replacement rules as any other stack. Nesting changes the deployment structure, not the protection.'] }
);
FLASH.push(
  {f:'DeletionPolicy vs UpdateReplacePolicy', b:'DeletionPolicy: stack deleted or resource removed from template. UpdateReplacePolicy: old resource deleted because an update replaced it. Values: Delete (default), Retain, Snapshot; DeletionPolicy also has RetainExceptOnCreate. RDS clusters default to Snapshot.'},
  {f:'Service-managed StackSet: who can create it, where it lives, where it never deploys', b:'Management account or up to 5 delegated administrators; stored in the management account; never deploys to the management account. Automatic deployment follows OU membership.'},
  {f:'StackSet operation preference defaults', b:'MaxConcurrentCount 1, FailureToleranceCount 0, ConcurrencyMode STRICT_FAILURE_TOLERANCE. RegionConcurrencyType SEQUENTIAL (RegionOrder) or PARALLEL. Not applied to automatic deployments.'},
  {f:'Drift detection vs drift-aware change set', b:'Drift detection reports drift. A drift-aware change set (Nov 2025, --deployment-mode REVERT_DRIFT) does a three-way diff and reverts drift, recreating resources deleted outside IaC.'},
  {f:'CDK construct levels and bootstrap stack', b:'L1 = Cfn* (one-to-one CloudFormation), L2 = curated with defaults, L3 = patterns. cdk bootstrap deploys CDKToolkit (S3 bucket, ECR repo, IAM roles) per account and Region.'}
);
SOURCES.push(
  {s:'d5s10', t:'DeletionPolicy attribute - CloudFormation Template Reference', u:'https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-attribute-deletionpolicy.html'},
  {s:'d5s10', t:'Drift-aware change sets - What\'s New, Nov 2025', u:'https://aws.amazon.com/about-aws/whats-new/2025/11/configuration-drift-enhanced-cloudformation-sets/'},
  {s:'d5s10', t:'Stack refactoring - What\'s New, Feb 2025', u:'https://aws.amazon.com/about-aws/whats-new/2025/02/reshape-aws-cloudformation-stack-refactoring/'},
  {s:'d5s10', t:'Exported outputs versus nested stacks - CloudFormation User Guide', u:'https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-stack-exports.html'},
  {s:'d5s10', t:'StackSets automatic deployments - CloudFormation User Guide', u:'https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/stacksets-orgs-manage-auto-deployment.html'},
  {s:'d5s10', t:'UpdateReplacePolicy attribute - CloudFormation Template Reference', u:'https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/aws-attribute-updatereplacepolicy.html'},
  {s:'d5s10', t:'StackSetOperationPreferences - CloudFormation API Reference', u:'https://docs.aws.amazon.com/AWSCloudFormation/latest/APIReference/API_StackSetOperationPreferences.html'},
  {s:'d5s10', t:'CDK constructs and bootstrapping - CDK Developer Guide', u:'https://docs.aws.amazon.com/cdk/v2/guide/constructs.html'}
);
// added: Domain 5 extra exam question
EXAM.push(
  {s:"d5s10", k:["5.1.1", "5.1.4"],
   q:"A company acquired a startup whose production environment in one AWS account was built by hand in the console: a VPC with subnets, an Application Load Balancer, an Auto Scaling group and an Amazon DynamoDB table that holds customer orders. The company must bring these resources under AWS CloudFormation within two weeks so that all future changes go through change sets. The resources must not be recreated or interrupted, and the table must keep its data. The platform team does not want to write the templates by hand. After the import, application stacks in three other accounts of the same organization must read the VPC and subnet IDs without anyone copying them. The solution must have the least operational overhead. Which solution will meet these requirements?",
   o:["Write a CDK app with L2 constructs that use the same resource names as the existing resources, run cdk deploy to create the stack, and publish the VPC and subnet IDs as stack exports that the application stacks in the other accounts read with Fn::ImportValue.",
      "Scan the account with the IaC generator, generate a template for the resources and import them into a new stack. Publish the VPC and subnet IDs as stack exports, and have the application stacks in the other three accounts read them with Fn::ImportValue.",
      "Scan the account with the IaC generator, generate a template for the resources with DeletionPolicy Retain on each, and import them into a new stack. Write the VPC and subnet IDs to Parameter Store advanced parameters and share them with the three accounts through AWS RAM.",
      "Write a template by hand that describes the resources, create a stack from it, and run drift detection so that CloudFormation links the stack to the existing resources. Write the VPC and subnet IDs to Parameter Store advanced parameters shared through AWS RAM."],
   a:2,
   w:["Breaks the no-recreate and no-hand-written-code requirements: cdk deploy creates new resources (or fails on name conflicts) instead of adopting the existing ones. Exports also work only within one account and Region, so the other accounts cannot read them.",
      "The import part is right, but exports and Fn::ImportValue work only within the same account and Region. The application stacks in the other three accounts cannot read them, so the sharing requirement fails.",
      "Correct. The IaC generator builds the template from the scanned resources, so nobody writes it by hand, and resource import adopts the existing physical resources without recreating them (import needs a DeletionPolicy on every resource). Advanced parameters can be shared with other accounts through AWS RAM; exports cannot cross accounts.",
      "Breaks the no-recreate requirement. Creating a stack from a template creates new resources, and drift detection only reports differences for resources that are already in a stack; it never adopts anything. The team also did not want hand-written templates."]}
);
