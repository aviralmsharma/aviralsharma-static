Object.assign(QUIZ, {
  d5s17: [
    {q:'An Auto Scaling group launches and terminates web instances all day. Every instance must have the CloudWatch agent installed with the company configuration, including instances launched next week, and the setting must be re-applied if someone changes it. Which Systems Manager capability fits best?',
     o:['A Run Command invocation of the agent install document against the instances tagged web','A State Manager association that targets the tag and applies the agent install and configuration on a schedule','A maintenance window with a Run Command task every Sunday night','An Automation runbook that an operator starts after each scale-out'],
     a:1,
     w:['Run Command is a one-time action on the nodes that match now. Instances launched tomorrow would not get the agent unless someone ran it again.',
        'Right: an association declares the desired state for a target. It applies when a new node matches the target and again on its schedule, so new instances and drifted settings are both covered.',
        'A weekly window would leave new instances without the agent for up to a week, and windows are for disruptive work at agreed times, not for continuous state.',
        'Waiting for an operator after each scale-out is manual and will be missed. The requirement is continuous and automatic.'],
     k:['5.4.5']},
    {q:'A platform team starts a multi-account, multi-Region automation from the Systems Manager delegated administrator account against an OU. It succeeds in most accounts but fails with an access error in the three accounts created last month. What is the most likely cause?',
     o:['The runbook is AWS-provided, and AWS-provided runbooks cannot run in new accounts for 30 days','The new accounts do not have the AWS-SystemsManager-AutomationExecutionRole that trusts the central account','The central account is missing a second AutomationAdministrationRole for each new account','Multi-account automations only support accounts that were members of the organization when Systems Manager was enabled'],
     a:1,
     w:['There is no waiting period for AWS-provided runbooks. They are available in every account and Region where Systems Manager runs.',
        'Right: every target account needs the execution role that the central account assumes. Accounts created after the role was rolled out miss it unless a StackSets deployment with automatic deployment covers new accounts.',
        'The administration role exists once, in the central account. Per-account setup is the execution role, not more administration roles.',
        'Targeting an OU expands to its current accounts, including new ones. The failure is permissions in those accounts, not membership timing.'],
     e:'Central account: administration role. Every target account: execution role, deployed by StackSets.',
     k:['5.4.5']},
    {q:'A runbook remediates misconfigured instances by stopping and replacing them. It will run against about 500 instances. The company wants a person to confirm before anything is replaced, and it wants the run to stop early if the runbook itself starts failing on many instances. Which TWO features provide this? (Choose TWO.)',
     o:['An aws:approve step before the replacement steps, with named approver roles and an SNS notification','Rate control on the execution: a concurrency limit and an error threshold so Automation stops sending the run to more targets after too many failures','A Change Manager change template with an approval workflow','A State Manager association that runs the runbook every 30 minutes','A CloudWatch alarm action that invokes the runbook directly on each instance'],
     a:[0, 1],
     w:['Correct: aws:approve pauses the run, notifies approvers through SNS and continues only after the required approvals; a rejection ends it.',
        'Correct: concurrency limits how many targets run at once and the error threshold stops the rollout once a number or percentage of targets fail, which caps the blast radius of a bad runbook.',
        'Change Manager closed to new customers on 7 Nov 2025, so it is not an option for a new design. The approval step inside the runbook covers the need.',
        'A recurring association would replace instances repeatedly on a schedule, and it gives neither a human confirmation nor an early stop.',
        'CloudWatch alarm actions cannot start Automation runbooks; that path goes through an EventBridge rule. It also adds no approval or error threshold.'],
     k:['5.4.5','5.4.1']},
    {q:'A company creates about 20 new accounts a month with Control Tower. Workloads in new accounts often fail on day one because Lambda concurrency and EC2 vCPU quotas are at their defaults. Which solution prevents this with the least ongoing effort?',
     o:['Attach an SCP to the workload OU that raises the Lambda and EC2 quotas','Configure a Service Quotas quota request template in the organization with the needed increases so they are requested for every new account','Ask each application team to open a support case for quota increases after their first failure','Turn on Trusted Advisor service limit checks and review them weekly'],
     a:1,
     w:['SCPs only limit permissions. They cannot grant permissions, and they have no effect on service quotas.',
        'Right: a quota request template applies the listed increases automatically to each new account created in the organization, before the workloads arrive.',
        'This waits for the outage the company wants to avoid and repeats manual work for every account.',
        'Weekly reviews only show limits after they are near or reached, and someone still has to request increases by hand in each new account.'],
     k:['5.4.1']}
  ]
});
EXAM.push(
  {s:'d5s17', k:['5.4.1','5.4.5'], q:'A company has 120 accounts in AWS Organizations. AWS Health regularly announces scheduled retirements for EC2 instances that run legacy applications, and teams often miss the emails, so instances stop unexpectedly. The operations team wants each scheduled retirement to be handled automatically: the affected application owner must approve, and then the instance must be stopped and started so it moves to healthy hardware. The team wants one central configuration, not something deployed and maintained in every account, and the least custom code. Which solution will meet these requirements?',
   o:['Turn on the AWS Health organizational view with a delegated administrator account, create one EventBridge rule there for the EC2 scheduled retirement events, and start a shared Automation runbook with an aws:approve step that stops and starts the affected instance in its account through the multi-account execution roles.',
      'Deploy a Lambda function to every account with StackSets that calls the Health API every hour, emails the owner and stops and starts the instance if no reply arrives within a day.',
      'Create a Config rule in every account that marks instances with scheduled events as noncompliant, with automatic remediation that stops and starts the instance immediately.',
      'Create a Change Manager change template with owner approval and ask teams to raise a change request when they receive the Health email.'],
   a:0,
   w:['Right: the organizational view sends Health events from all accounts to EventBridge in the delegated administrator account, so one rule covers 120 accounts. The runbook gives an approval step and does the stop and start, using the execution role in the target account.',
      'This is custom code in 120 accounts, polling instead of events, and an approval by timeout is not an approval. It breaks both the central-configuration and least-code requirements.',
      'Config rules evaluate resource configuration, not Health events, and immediate automatic remediation skips the owner approval the company requires. It is also deployed per account.',
      'Change Manager closed to new customers in Nov 2025, and this still depends on people reading emails, which is the problem the company wants to remove.']
  },
  {s:'d5s17', k:['5.4.5'], q:'A security fix must be applied to about 3,000 EC2 instances across 40 accounts and 3 Regions with a custom Automation runbook. The operations team wants to start it once from a central account, to run in no more than 2 account-Region pairs at a time so a problem stays contained, to stop the rollout if more than 5% of targets fail, and to cancel everything automatically if the company-wide checkout error-rate alarm fires during the rollout. Which combination of steps will meet these requirements? (Choose TWO.)',
   o:['Register a Systems Manager delegated administrator account, deploy AWS-SystemsManager-AutomationExecutionRole to all 40 accounts with StackSets, share the custom runbook with them, and start the automation with target accounts and Regions.',
      'Set location concurrency to 2 account-Region pairs with an error threshold of 5%, set resource rate control inside each pair, and attach the checkout CloudWatch alarm to the automation so it is cancelled if the alarm enters ALARM.',
      'Create an IAM user with access keys in each account and run a script from a jump host that loops through accounts and Regions calling the runbook.',
      'Use Run Command separately in each account and Region, and let each account team decide when to run it.',
      'Create a Change Manager template that requires approval for each account-Region pair before the runbook runs there.'],
   a:[0, 1],
   w:['Right: this is the documented multi-account setup: the central (delegated administrator) account starts the run, assumes the execution role in each target account, and can only run a custom runbook that is shared with those accounts.',
      'Right: location concurrency and the error threshold limit how many account-Region pairs run and when the rollout stops, resource rate control limits targets inside each pair, and an attached alarm cancels the automation and runs its onCancel steps.',
      'Long-lived access keys in 40 accounts and a home-made loop add risk and code, and give none of the built-in concurrency, error threshold or alarm-based cancel.',
      'Separate runs per account cannot be started once centrally and cannot enforce a global limit of 2 pairs or a 5% stop condition across the rollout.',
      'Change Manager is closed to new customers, and manual approvals per pair do not provide the automatic error threshold or alarm cancel.']
  }
);
FLASH.push(
  {f:'Automation vs Run Command vs State Manager vs maintenance windows', b:'Automation: multi-step runbook (API calls, commands, branch, approve). Run Command: one document on many nodes now. State Manager: association keeps a desired state on a schedule and for new nodes. Maintenance window: when disruptive tasks may run (schedule, duration, cutoff).'},
  {f:'Multi-account, multi-Region Automation setup', b:'Start from the management account or a delegated administrator. AWS-SystemsManager-AutomationAdministrationRole in the central account; AWS-SystemsManager-AutomationExecutionRole in every target account (StackSets). Share custom runbooks. Rate control per account-Region pair and per resource.'},
  {f:'EventBridge pattern for an alarm-driven runbook', b:'source aws.cloudwatch, detail-type "CloudWatch Alarm State Change", detail.state.value ALARM (plus an alarmName prefix). Target: Systems Manager Automation with an input transformer. Alarm actions cannot start runbooks directly.'},
  {f:'Service Quotas Automatic Management', b:'GA Oct 2025. Notifies at 80% and 95% usage (Health dashboard, email, Slack, mobile app, EventBridge). Notify Only, or Notify and Auto-Adjust, which files increase requests; approval not guaranteed. Quota request templates cover new accounts.'},
  {f:'Legacy in operations', b:'Systems Manager Change Manager and Incident Manager closed to new customers 7 Nov 2025. Use aws:approve steps or pipeline approvals, OpsCenter, and partner ITSM or paging tools.'}
);
SOURCES.push(
  {s:'d5s17', t:'Running automations in multiple AWS Regions and accounts - Systems Manager', u:'https://docs.aws.amazon.com/systems-manager/latest/userguide/running-automations-multiple-accounts-regions.html'},
  {s:'d5s17', t:'Run automated operations at scale (rate controls) - Systems Manager', u:'https://docs.aws.amazon.com/systems-manager/latest/userguide/running-automations-scale-controls.html'},
  {s:'d5s17', t:'Using Amazon CloudWatch alarms (alarm actions)', u:'https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/AlarmThatSendsEmail.html'},
  {s:'d5s17', t:'Aggregating AWS Health events across accounts', u:'https://docs.aws.amazon.com/health/latest/ug/aggregating-health-events.html'},
  {s:'d5s17', t:'Service Quotas Automatic Management', u:'https://docs.aws.amazon.com/servicequotas/latest/userguide/automatic-management.html'},
  {s:'d5s17', t:'Using Service Quotas request templates', u:'https://docs.aws.amazon.com/servicequotas/latest/userguide/organization-templates.html'},
  {s:'d5s17', t:'AWS Systems Manager Change Manager availability change', u:'https://docs.aws.amazon.com/systems-manager/latest/userguide/change-manager-availability-change.html'}
);
// added: Domain 5 extra exam question
EXAM.push(
  {s:"d5s17", k:["5.4.1", "5.4.5"],
   q:"A company runs about 1,500 Amazon EC2 instances and many AWS Lambda functions in 60 accounts. Twice last quarter an instance stopped serving when its data disk filled up, and once a launch failed because an account hit its Lambda concurrent executions quota. When a disk-full CloudWatch alarm enters ALARM on any instance, a cleanup must run automatically, and a volume may be enlarged only after the on-call lead approves. No polling scripts or servers may be added. The team must also be warned before usage in the existing accounts reaches quota limits, and increase requests should be filed without anyone opening a case. The team wants the least custom code. Which combination of steps will meet these requirements? (Choose TWO.)",
   o:["Set the alarm action of each disk-full alarm to start a shared Systems Manager Automation runbook directly, with a cleanup step, an aws:approve step for the on-call lead and a ModifyVolume step.",
      "Run a Lambda function every minute in each account that reads the disk metrics and, above the threshold, starts a shared Automation runbook with a cleanup step, an aws:approve step and a ModifyVolume step.",
      "Deploy with StackSets an EventBridge rule in each account that matches CloudWatch Alarm State Change events for alarms named disk-full- in ALARM and starts a shared Automation runbook: cleanup, aws:approve, then ModifyVolume.",
      "Turn on Service Quotas Automatic Management in Notify and Auto-Adjust mode in the accounts and Regions in use, with the 80% and 95% usage notifications sent to the operations team through EventBridge or Slack.",
      "Add a Service Quotas quota request template in AWS Organizations that raises Lambda concurrent executions and other key quotas, so that the accounts receive the increases automatically."],
   a:[2, 3],
   w:["Not possible. CloudWatch alarm actions go to SNS, EC2, Auto Scaling, OpsItems and investigations; they cannot start an Automation runbook, so the state change must be matched in EventBridge.",
      "Breaks the no-polling requirement: a scheduled function that reads metrics is a polling script and adds custom code, while EventBridge already receives every alarm state change.",
      "Correct. CloudWatch publishes alarm state changes to EventBridge, the rule passes the instance ID to the runbook, and aws:approve pauses the run until the named approver agrees before the costly, irreversible resize. Nothing polls.",
      "Correct. Automatic Management watches quota usage, notifies at 80% and 95%, and in Notify and Auto-Adjust mode files the increase request itself. Approval is not guaranteed, so a rejected request still needs follow-up.",
      "Breaks the existing-accounts and warning requirements. A quota request template applies only to new accounts when they are created, and it does not warn anyone when usage approaches a limit."]}
);
