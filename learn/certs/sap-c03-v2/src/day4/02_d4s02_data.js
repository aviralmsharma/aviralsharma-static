Object.assign(QUIZ, {
  d4s02: [
    {q:'An SCP on the workloads OU denies bedrock:InvokeModel and bedrock:InvokeModelWithResponseStream with NotResource set to the Amazon Nova foundation-model and Nova inference profile ARNs. A developer in that OU calls the Converse API with an Anthropic Claude model ID. What happens?',
     o:['The call succeeds, because the SCP does not mention bedrock:Converse','The call is denied, because Converse is authorized with the bedrock:InvokeModel permission','The call succeeds if the developer\'s IAM policy explicitly allows the Claude model','The call is denied only if the Claude model was never enabled on the Model access page'],
     a:1,
     w:['There is no separate permission for Converse that the SCP could miss: Converse is authorized as bedrock:InvokeModel (ConverseStream as InvokeModelWithResponseStream).',
        'Right: Converse needs bedrock:InvokeModel, and the Claude ARN is not in the NotResource list, so the SCP deny applies. This is why one deny on InvokeModel governs every inference API on bedrock-runtime.',
        'An explicit deny in an SCP cannot be overridden by an IAM allow in the member account (Day 1, IAM policy evaluation logic).',
        'The Model access page was retired in October 2025. Access is now decided by IAM and SCPs alone.'],
     k:['1.2.1']},
    {q:'A landing zone SCP denies every action when aws:RequestedRegion is not us-east-1 or us-west-2. A team in us-east-1 switches to a global. inference profile, adds the documented three-part IAM policy and gets access denied. What is the cause?',
     o:['Global profiles can be called only from the AWS Organizations management account','For the Region-less model ARN of a global profile, Bedrock sets aws:RequestedRegion to "unspecified", which the SCP does not allow','The SCP must also allow every destination Region by name, such as eu-west-1 and ap-southeast-2','Global profiles need Provisioned Throughput in the source Region'],
     a:1,
     w:['Any account can call a global profile from a supported source Region; there is no management-account requirement.',
        'Right: a global profile evaluates the profile, the model in the source Region and the Region-less model ARN with aws:RequestedRegion "unspecified". Add "unspecified" to the allowed list, or exempt Bedrock calls with bedrock:InferenceProfileArn, to fix it.',
        'Listing named Regions is the fix for geographic profiles. Global routing is evaluated against "unspecified", not against each destination Region.',
        'Provisioned Throughput cannot be used with inference profiles at all, and it is unrelated to authorization.'],
     k:['1.2.1']},
    {q:'A security team writes standards for Amazon Bedrock API keys. Which TWO statements are correct? (Choose TWO.)',
     o:['A short-term key inherits the permissions of the principal that generated it, lasts up to 12 hours or the session length, and is valid only in the Region where it was created','A long-term key is a service-specific credential of an IAM user, and its lifetime can be capped with the iam:ServiceSpecificCredentialAgeDays condition key','CloudTrail records the key value in each event, so a leaked key can be found and revoked from the logs','Short-term keys can be used in any Region, which makes them suitable for multi-Region applications','The only way to revoke a short-term key is to delete the IAM role that generated it'],
     a:[0, 1],
     w:['Correct: short-term keys are derived from an existing session, so they carry exactly that principal\'s permissions and expire with it; AWS recommends them for production.',
        'Correct: long-term keys are tied to an IAM user, which is why AWS positions them for exploration. Cap their age with iam:ServiceSpecificCredentialAgeDays, and deny bearer calls of type LONG_TERM with bedrock:bearerTokenType.',
        'Keys are not logged in CloudTrail; the calls made with them are. Leak response relies on revoking the session or denying bedrock:CallWithBearerToken.',
        'A short-term key is valid only in the Region where it was created.',
        'You can invalidate the session or deny bedrock:CallWithBearerToken; deleting the role is unnecessary and would break the workload.'],
     k:['1.2.1']},
    {q:'A company has 40 product teams, each in its own account. Leadership wants a single catalog of approved models, per-team token limits enforced before a request reaches the model, model fallback when one model is throttled, and one place to see usage. Which design fits best?',
     o:['Direct access in each account with AWS Budgets alerts per account','A central GenAI gateway account per environment, exposed to workload accounts through PrivateLink, with an SCP that denies direct bedrock:Invoke* in the workload accounts','An SCP allow-list of models at the root and Service Quotas limits set lower in each account','One shared IAM role in a central account that every team assumes to call Bedrock directly'],
     a:1,
     w:['Budgets reports spend after it is measured and alerts (or runs actions); it cannot check a token limit per request, choose a fallback model or provide a single catalog service.',
        'Right: the gateway is the one place that can check each call against team limits before the model, route to approved models with fallback and log usage centrally. The SCP stops teams from bypassing it; this matches AWS prescriptive guidance for generative AI gateway accounts.',
        'An allow-list governs which models run, but Bedrock quotas are account-level ceilings, not per-team budgets, and there is no fallback or central view.',
        'A shared role centralizes the bill but enforces no limits, gives no fallback and hides which team called unless per-team sessions are added.'],
     k:['1.2.1']},
    {q:'All model calls go through a central gateway that uses one IAM role. Finance now needs monthly Bedrock cost per team in Cost Explorer, with no change to the application code in the workload accounts. What should the platform team do?',
     o:['Turn on IAM principal cost allocation in CUR 2.0 and tag the gateway role with each team name','Create one application inference profile per team with a team cost allocation tag, activate the tag, and have the gateway pass the calling team\'s profile ARN as modelId','Read CloudTrail Converse events, which contain the cost of each call','Move each team to a different Region so costs separate by Region'],
     a:1,
     w:['IAM principal allocation attributes cost to the calling role. With one shared gateway role there is only one principal, and one role cannot carry a different team tag per call.',
        'Right: application inference profiles are taggable resources; costs of calls made through a profile carry its cost allocation tags. The change is inside the gateway only, so workload code stays the same.',
        'CloudTrail management events record the call and model ID, not a price. Cost needs billing data.',
        'Splitting teams across Regions to separate costs is disruptive, can break residency rules and does not scale past a few teams.'],
     k:['1.2.1']}
  ]
});
EXAM.push(
  {s:'d4s02', k:['1.2.1'], q:'A European bank has 120 AWS accounts governed by AWS Control Tower. A Region-deny control allows only eu-central-1 and eu-west-1. The bank wants teams to use Amazon Bedrock with two approved model families only, and regulators require that prompts and responses are processed only in EU Regions. Teams have started using eu. geographic inference profiles to avoid throttling, and their calls fail with access-denied errors. Some developers have also asked to use global. profiles because they are cheaper. The bank wants the least operational overhead and no drift in Control Tower. Which combination of steps will meet these requirements? (Choose TWO.)',
   o:['Attach an SCP to the workloads OU that denies bedrock:InvokeModel and bedrock:InvokeModelWithResponseStream with NotResource listing the approved foundation-model ARNs and their eu. inference profile ARNs','Extend the Control Tower Region-deny control so that Bedrock calls can reach every destination Region of the approved eu. profiles, or are exempt when bedrock:InferenceProfileArn matches an approved eu. profile, without allowing "unspecified"','Add "unspecified" to the allowed Regions in the Control Tower managed SCP by editing it directly','Disable unapproved models on the Bedrock Model access page in each of the 120 accounts','Require every team to buy Provisioned Throughput in eu-central-1 and remove the inference profiles'],
   a:[0, 1],
   w:['Correct: a NotResource deny on InvokeModel blocks every model that is not on the list, also for Converse, in all accounts of the OU, and new models stay blocked until added.',
      'Correct: geographic profiles need the model to be allowed in their destination Regions, so extending the control (rather than editing the managed SCP) fixes the failures without drift. Leaving "unspecified" out keeps global profiles blocked, which keeps processing in the EU.',
      'Allowing "unspecified" opens global routing to any commercial Region, which breaks the EU processing rule, and editing the managed SCP causes Control Tower drift.',
      'The Model access page was retired in October 2025, and 120 manual configurations would be heavy operational overhead even if it existed.',
      'Provisioned Throughput cannot be used with inference profiles, is billed hourly per model unit, and does nothing to restrict models.']
  },
  {s:'d4s02', k:['1.2.1'], q:'A retailer runs 30 workload accounts in a production OU. A platform team will provide all generative AI access from a new GenAI gateway account. Requirements: workload applications must reach the gateway without an internet path or NAT gateway; the gateway must enforce per-team daily token limits before calls reach Amazon Bedrock; teams must not be able to call Bedrock directly from their own accounts; and the design must scale as new workload accounts are added without changing route tables in existing VPCs. The platform team wants to operate as little networking infrastructure as possible. Which solution will meet these requirements?',
   o:['Expose the gateway behind a Network Load Balancer as a PrivateLink endpoint service, create interface endpoints to it in each workload VPC, give the gateway VPC a bedrock-runtime interface endpoint whose policy allows only the gateway role, and attach an SCP to the production OU that denies bedrock:InvokeModel*','Peer every workload VPC with the gateway VPC, add routes to the gateway in every route table, and rely on IAM policies in each workload account to remove Bedrock permissions','Publish the gateway as a public Amazon API Gateway REST API with API keys and usage plans, reached by workload applications through their NAT gateways','Create a bedrock-runtime interface endpoint in each workload VPC with an endpoint policy that limits tokens per team, and use AWS Budgets to stop calls when a team exceeds its limit'],
   a:0,
   w:['Right: PrivateLink gives private, one-way access that scales by adding an endpoint per new account, with no route changes. Only the gateway VPC can reach Bedrock, its endpoint policy limits use to the gateway role, and the OU SCP removes direct access even if a team adds IAM permissions. The gateway enforces the daily limits before calling the model.',
      'A peering mesh needs route changes for every new VPC and does not scale, and IAM policies inside each account can be changed by the team; only an SCP reliably prevents direct calls.',
      'Calls through NAT gateways to a public API create the internet path that is ruled out, and add NAT processing charges.',
      'Endpoint policies control principals and actions, not token counts, and AWS Budgets reacts to measured spend; this keeps direct access, which the requirements forbid.']
  }
);
FLASH.push(
  {f:'Region-deny SCP fix for a global. inference profile', b:'Allow aws:RequestedRegion "unspecified" (the Region-less model ARN is evaluated with it) or exempt with bedrock:InferenceProfileArn. Geographic profiles instead need their destination Regions allowed.'},
  {f:'SCP that blocks global cross-Region inference', b:'Deny bedrock:* when aws:RequestedRegion = "unspecified" and bedrock:InferenceProfileArn is ArnLike arn:aws:bedrock:*:*:inference-profile/global.*'},
  {f:'Bedrock API keys: short-term vs long-term', b:'Short-term: up to 12 h or session length, inherits the session permissions, one Region, for production. Long-term: IAM user service-specific credential, for exploration. Control with bedrock:CallWithBearerToken plus bedrock:bearerTokenType.'},
  {f:'Managed entitlements for Bedrock Marketplace models (Jun 2026)', b:'Subscribe once in the management account; AWS License Manager grants the license to accounts, OUs or the org; members invoke with no aws-marketplace permissions.'}
);
SOURCES.push(
  {s:'d4s02', t:'Simplified Amazon Bedrock model access - AWS Security Blog', u:'https://aws.amazon.com/blogs/security/simplified-amazon-bedrock-model-access/'},
  {s:'d4s02', t:'Global cross-Region inference: IAM and SCP requirements', u:'https://docs.aws.amazon.com/bedrock/latest/userguide/global-cross-region-inference.html'},
  {s:'d4s02', t:'Geographic cross-Region inference - Bedrock User Guide', u:'https://docs.aws.amazon.com/bedrock/latest/userguide/geographic-cross-region-inference.html'},
  {s:'d4s02', t:'Amazon Bedrock API keys - Bedrock User Guide', u:'https://docs.aws.amazon.com/bedrock/latest/userguide/api-keys.html'},
  {s:'d4s02', t:'Simplify multi-account access to Bedrock models with managed entitlements - AWS ML Blog', u:'https://aws.amazon.com/blogs/machine-learning/simplify-multi-account-access-to-amazon-bedrock-models-with-managed-entitlements/'},
  {s:'d4s02', t:'Platform operations - Agent ops maturity roadmap (AWS Prescriptive Guidance)', u:'https://docs.aws.amazon.com/prescriptive-guidance/latest/agent-ops-maturity-roadmap-for-enterprise-ai/platform-operations.html'},
  {s:'d4s02', t:'Inference profile prerequisites and IAM - Bedrock User Guide', u:'https://docs.aws.amazon.com/bedrock/latest/userguide/inference-profiles-prereq.html'},
  {s:'d4s02', t:'Amazon Bedrock Gateway and smart routing gated preview - What\'s New', u:'https://aws.amazon.com/about-aws/whats-new/2026/12/amazon-bedrock-gateway-smart-routing-gated-preview/'}
);
