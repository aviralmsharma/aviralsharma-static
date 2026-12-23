Object.assign(QUIZ, {
  d5s11: [
    {q:'A platform team activates a Guard hook in WARN mode with a rule that S3 buckets must use SSE-KMS. A developer deploys a stack whose bucket has no encryption configuration. What happens?',
     o:['The stack operation stops before the bucket is created','The bucket is created and the hook reports a warning for the noncompliant bucket','The hook adds SSE-KMS to the bucket properties before CloudFormation creates it','Nothing is evaluated, because WARN mode hooks run only on change sets'],
     a:1,
     w:['Stopping the operation is FAIL mode. WARN lets provisioning continue with a warning message.',
        'Right: in WARN mode a failed evaluation is reported but the operation continues. AWS suggests starting in WARN to see impact, then switching to FAIL.',
        'Hooks evaluate and return pass or fail; they do not modify resource properties. Mutating constructs is something a CDK aspect can do at synth time.',
        'The failure mode does not change the targets. A hook evaluates whatever targets (RESOURCE, STACK, CHANGE_SET, CLOUD_CONTROL) it is configured for.'],
     k:['5.1.2']},
    {q:'An application stack in account B needs a database password that the security team stores and rotates in account A. The template must not contain the password. Which approach works?',
     o:['An ssm-secure dynamic reference to a SecureString parameter in account A','A secretsmanager dynamic reference with the full secret ARN, the secret encrypted with a customer managed KMS key, and a resource policy plus key policy that allow account B','A secretsmanager dynamic reference with the secret name, encrypted with the aws/secretsmanager key and shared by a resource policy','A NoEcho template parameter whose value the pipeline copies from account A at deploy time'],
     a:1,
     w:['CloudFormation cannot read Parameter Store values from other accounts, so an ssm-secure reference to account A fails.',
        'Right: another account\'s secret must be referenced by full ARN, and cross-account access needs both a resource policy on the secret and a customer managed key whose policy allows the other account.',
        'The AWS managed key aws/secretsmanager cannot be used for cross-account access, and a secret in another account must be referenced by its full ARN, not its name.',
        'NoEcho only masks describe output. The pipeline now handles the plaintext password, and nothing updates the stack when the password rotates.'],
     k:['5.1.3']},
    {q:'Which TWO statements about CloudFormation dynamic references are correct? (Choose TWO.)',
     o:['CloudFormation stores only the literal reference string, not the resolved secret value','When the secret value changes in Secrets Manager, CloudFormation automatically updates every resource that references it','A versionless secretsmanager reference uses AWSCURRENT, so it keeps working through rotation','ssm-secure references are the recommended way to pass secrets to custom resources','An ssm-secure reference can read a SecureString parameter shared from another account'],
     a:[0, 2],
     w:['Correct: CloudFormation never returns the secure value in API calls and change sets compare only the reference strings.',
        'CloudFormation resolves the reference only when it creates or updates the resource that contains it. A new secret value is not applied until that resource is updated, which is why rotation should update the database itself.',
        'Correct: without version-stage or version-id the reference resolves to AWSCURRENT, which AWS recommends so rotation works without template changes.',
        'Secure dynamic references (ssm-secure and secretsmanager) are not supported in custom resources at all.',
        'CloudFormation cannot access Parameter Store values from other AWS accounts through ssm-secure references.'],
     k:['5.1.3']},
    {q:'A team stores about 12,000 configuration values per account and Region. Some are JSON documents of about 6 KB, and a central network account must share some values with 30 workload accounts. None of the values are credentials that rotate. What is the most suitable store?',
     o:['Parameter Store standard tier, because it has no additional charge','Parameter Store advanced tier','Secrets Manager, with a resource policy on each secret','CloudFormation exports from a stack in the network account'],
     a:1,
     w:['Standard tier allows 10,000 parameters per account and Region and 4 KB values, and it does not support sharing with other accounts, so it fails three requirements.',
        'Right: advanced tier allows 100,000 parameters and 8 KB values, supports the json data type and sharing with other accounts. It is charged, and you cannot downgrade it.',
        'Secrets Manager would work technically, but it is priced per secret per month and built for credentials with rotation. For non-secret configuration it is the expensive choice.',
        'Exports work only within one account and Region, so workload accounts cannot import them.'],
     k:['5.1.3']}
  ]
});
EXAM.push(
  {s:'d5s11', k:['5.1.2'], q:'A company has 400 accounts in AWS Organizations. Teams deploy with AWS CDK and AWS SAM, some from pipelines and some from developer laptops. The security team has written AWS CloudFormation Guard rules that require SSE-KMS on S3 buckets and encryption on EBS volumes. Any CloudFormation deployment that breaks a rule must be stopped before the resource is provisioned, in every current and future account. Developers also want to see violations in their pull requests before they deploy. The solution must reuse the existing Guard rules and have the least operational overhead. Which combination of steps will meet these requirements? (Choose TWO.)',
   o:['Activate a Guard hook that uses the rule files in FAIL mode in every account and Region through a service-managed StackSet with automatic deployment.','Run cfn-guard validate with the same rule files on the synthesized templates in the pull request pipeline, and fail the check on a non-zero exit code.','Deploy AWS Config rules with automatic remediation for the same checks through an organization conformance pack.','Activate the Guard hook in WARN mode in every account so deployments are not disrupted.','Attach an SCP that denies cloudformation:CreateStack unless the template has passed the Guard rules.'],
   a:[0, 1],
   w:['Correct: a Guard hook runs before CloudFormation provisions resources for every stack operation, including CDK and SAM deployments from laptops, and FAIL mode stops them. A service-managed StackSet with automatic deployment covers new accounts.',
      'Correct: the same Guard rules run in CI and give developers feedback in their pull requests, before anything reaches an account.',
      'Config rules evaluate resources after they exist. Remediation fixes them later, which breaks the requirement to stop deployment before provisioning.',
      'WARN mode reports violations but lets the operation continue, so noncompliant resources would be provisioned.',
      'SCP conditions cannot inspect template contents or Guard results, so no SCP can express this rule.'] },
  {s:'d5s11', k:['5.1.3'], q:'A company runs AWS Lambda functions in us-east-1 and eu-west-1 that call a third-party payment API with an API key. Security policy says the key must never appear in templates, source control or pipeline logs, and it must be rotated every 30 days through the vendor API. The functions in each Region must keep working if the other Region is unavailable. The infrastructure is defined with AWS CloudFormation. The company wants the least operational overhead. Which solution will meet these requirements?',
   o:['Store the key as a SecureString in Parameter Store advanced tier in each Region. Schedule an EventBridge rule that runs a Lambda function every 30 days to call the vendor API and update both parameters.','Store the key in AWS Secrets Manager in us-east-1 with a rotation Lambda function that calls the vendor API on a 30-day schedule, and replicate the secret to eu-west-1. Pass the secret name to the functions, which read the secret in their own Region at run time.','Pass the key to each stack as a NoEcho parameter from a file in the pipeline, and redeploy the stacks every 30 days with a new key.','Store the key in AWS Secrets Manager in us-east-1 with rotation, and configure the eu-west-1 functions to call the Secrets Manager endpoint in us-east-1.'],
   a:1,
   w:['This works but rebuilds rotation by hand: custom scheduling, writing two Regions, and no staging labels to keep the old key valid during the switch. It is more operational overhead than built-in rotation.',
      'Correct: Secrets Manager rotation with a Lambda function handles the 30-day schedule, and replicas follow the primary\'s rotation, so each Region reads a local copy. Templates reference only the secret name, never the value.',
      'The pipeline handles the plaintext key from a file, and rotation becomes a manual redeployment every 30 days. Masking describe output does not meet the policy.',
      'If us-east-1 is unavailable, the eu-west-1 functions cannot read the secret, which breaks the Regional independence requirement.'] },
  {s:'d5s11', k:['5.1.2','5.1.3'], q:'A company has 300 workload accounts in AWS Organizations. Teams create Amazon RDS and Aurora databases with AWS CloudFormation, with Terraform from their own runners, and sometimes from the console during incidents. An audit found master passwords committed to Git. The security team now requires that no new database can be created anywhere in the workload accounts unless RDS manages the master password in AWS Secrets Manager. The control must apply to every creation path, including Terraform and the console, and new accounts must be covered automatically. The company wants the least operational overhead. Which solution will meet these requirements?',
   o:['Activate a Guard hook in FAIL mode with a rule that requires ManageMasterUserPassword, deployed to every account and Region by a service-managed StackSet with automatic deployment.',
      'Run cdk-nag and cfn-guard in every pipeline, and fail the build when a template sets MasterUserPassword.',
      'Deploy an AWS Config rule through an organization conformance pack that flags databases without a managed master password, with automatic remediation that rotates the password.',
      'Attach an SCP to the workload OUs that denies rds:CreateDBInstance and rds:CreateDBCluster when the rds:ManageMasterUserPassword condition key is false.'],
   a:3,
   w:['A hook sees only CloudFormation and Cloud Control API operations. Terraform calls the RDS API directly and the console does too, so those paths are not blocked.',
      'Pipeline checks only cover templates that go through the pipeline, and Terraform runners and the console skip them entirely.',
      'Config rules evaluate databases after they exist, so a database with a self-managed password is still created; remediation after the fact does not meet "no new database can be created".',
      'Correct: an SCP applies to every API call by principals in member accounts, whatever tool makes it, and RDS provides this condition key. Attached to the OUs, it covers new accounts automatically. Add the modify actions if turning the feature off later must also be blocked.'] }
);
FLASH.push(
  {f:'CloudFormation Hook targets and failure modes', b:'Targets: RESOURCE, STACK, CHANGE_SET (create only), CLOUD_CONTROL. FAIL stops the operation, WARN continues with a warning. Activated per account and Region; 30-second timeout per invocation.'},
  {f:'Dynamic reference syntax for secrets', b:'{{resolve:secretsmanager:secret-id:SecretString:json-key}} (versionless = AWSCURRENT, full ARN for another account) and {{resolve:ssm-secure:name:version}} (same account, supported properties only). Not supported in custom resources.'},
  {f:'Parameter Store standard vs advanced', b:'Standard: 10,000 parameters, 4 KB, no additional charge, no policies, no sharing. Advanced: 100,000, 8 KB, parameter policies, cross-account sharing, charged, cannot be downgraded.'},
  {f:'Secrets Manager price and rotation limits', b:'0.40 USD per secret per month, 0.05 USD per 10,000 API calls, rotation versions free. Rotation as often as every 4 hours; RDS-managed master password rotates every 7 days by default.'}
);
SOURCES.push(
  {s:'d5s11', t:'CloudFormation Hooks concepts - Hooks User Guide', u:'https://docs.aws.amazon.com/cloudformation-cli/latest/hooks-userguide/hooks-concepts.html'},
  {s:'d5s11', t:'Write Guard rules for Guard Hooks - Hooks User Guide', u:'https://docs.aws.amazon.com/cloudformation-cli/latest/hooks-userguide/guard-hooks-write-rules.html'},
  {s:'d5s11', t:'AWS-managed proactive controls for data protection - What\'s New, Nov 2026', u:'https://aws.amazon.com/about-aws/whats-new/2026/11/cloudformation-cdk-proactive-controls/'},
  {s:'d5s11', t:'cdk-nag with the AWS CDK - AWS DevOps Blog', u:'https://aws.amazon.com/blogs/devops/manage-application-security-and-compliance-with-the-aws-cloud-development-kit-and-cdk-nag/'},
  {s:'d5s11', t:'Secrets Manager dynamic references - CloudFormation User Guide', u:'https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/dynamic-references-secretsmanager.html'},
  {s:'d5s11', t:'ssm-secure dynamic references - CloudFormation User Guide', u:'https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/dynamic-references-ssm-secure-strings.html'},
  {s:'d5s11', t:'Secrets Manager cross-account replication - What\'s New, Nov 2026', u:'https://aws.amazon.com/about-aws/whats-new/2026/11/secrets-manager-cross-account/'},
  {s:'d5s11', t:'Parameter Store tiers - Systems Manager User Guide', u:'https://docs.aws.amazon.com/systems-manager/latest/userguide/parameter-store-advanced-parameters.html'}
);
// added: Domain 5 extra exam question
EXAM.push(
  {s:"d5s11", k:["5.1.3"],
   q:"A company runs an order service on Amazon ECS with AWS Fargate. The service connects to an Amazon Aurora PostgreSQL cluster that is defined in AWS CloudFormation. An audit requires that no database credential appears in templates, task definitions, source control or pipeline logs; that the master password is used only for administration and is managed by the database service; and that the application uses its own least-privilege database user whose password rotates every 30 days. The service keeps connection pools open for hours, and a rotation must never cause failed logins for tasks that are still running. The team wants the least custom code. Which solution will meet these requirements?",
   o:["Set ManageMasterUserPassword on the cluster. Store the application user in a Secrets Manager secret with 30-day rotation by the AWS alternating users rotation function. The application reads the secret when it opens a connection, caches it briefly and reads it again after an authentication error.",
      "Set ManageMasterUserPassword on the cluster. Store the application user in a Secrets Manager secret with 30-day rotation by the AWS single user rotation function. The application reads the secret when it opens a connection, caches it briefly and reads it again after an authentication error.",
      "Set ManageMasterUserPassword on the cluster. Store the application user in a Secrets Manager secret with 30-day alternating users rotation, and write the value into the task definition environment with a secretsmanager dynamic reference when the stack is deployed.",
      "Set ManageMasterUserPassword on the cluster and let the application connect as the master user. RDS rotates the managed password every 7 days by default, and the application reads the managed secret when it opens a connection and again after an authentication error."],
   a:0,
   w:["Correct. RDS manages the master password in Secrets Manager. The alternating users strategy keeps the previous credentials valid until the next rotation, so pooled connections and running tasks that still hold the old password keep working, and reading the secret at connection time picks up each new version without a redeploy.",
      "Breaks the no-failed-logins requirement. With the single user strategy the password changes in place, so a task that still holds the old password fails at its next login until it reads the secret again. AWS recommends alternating users for application users.",
      "Breaks two requirements. The resolved password lands in the task definition, which the audit forbids, and a dynamic reference is resolved only when the resource is created or updated, so the value goes stale after the first rotation. The application must read the secret at run time.",
      "Breaks the least-privilege requirement: the master user must be used only for administration, so the application needs its own database user with its own secret and rotation schedule."]}
);
