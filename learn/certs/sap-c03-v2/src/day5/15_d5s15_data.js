Object.assign(QUIZ, {
  d5s15: [
    {q:'A source account links its log groups to a CloudWatch monitoring account through Observability Access Manager. The source log group keeps data for 30 days. An engineer in the monitoring account queries it with Logs Insights 45 days after an incident. What does the query return for the incident day?',
     o:['The events, because the monitoring account keeps its own copy with its own retention','The events, because linked log groups automatically switch to never expire','Nothing for that day: the data stays in the source account and follows its 30-day retention','Nothing at all, because Logs Insights cannot query linked log groups'],
     a:2,
     w:['OAM does not copy data. The monitoring account reads the source log group in place, so there is no second copy with other retention.',
        'Linking changes nothing in the source log group settings; its retention remains 30 days.',
        'Right: cross-account observability shares access, not data. Retention, storage and cost stay with the source account. For a durable central copy, use Logs centralization rules or a subscription filter to an archive.',
        'Logs Insights queries in the monitoring account can select log groups from linked source accounts; that is a main purpose of the feature.'],
     k:['5.3.3']},
    {q:'A company runs workloads in us-east-1 and eu-west-1. It created a sink in the monitoring account in us-east-1 and linked every account to it. Engineers in the monitoring account see no metrics from eu-west-1. Why?',
     o:['Cross-account observability works within a Region: a sink and its links must also be created in eu-west-1','Metrics shared through OAM are delayed by 24 hours for other Regions','A source account can link to only one monitoring account, so eu-west-1 needs a second organization','The sink policy must list eu-west-1 as an allowed Region'],
     a:0,
     w:['Right: each account has at most one sink per Region, and links are Regional. Deploy the sink and the links (for example with the StackSet) in every Region you use; dashboards can then combine Regions.',
        'There is no such delay. Cross-Region data is simply not shared by a sink in another Region.',
        'A source account can link to up to five monitoring accounts, and no second organization is needed. The cause is the Regional scope.',
        'A sink policy controls which accounts may link and which telemetry types are accepted. It has no Region list; the sink itself exists in one Region.'],
     k:['5.3.3']},
    {q:'A security team must receive application logs from 200 accounts in one Kinesis data stream in its own account, to feed a third-party SIEM. New accounts must be included without changing the central configuration. Which TWO steps are needed? (Choose TWO.)',
     o:['In the central account, create a CloudWatch Logs destination in front of the stream, with a destination policy that allows principals whose aws:PrincipalOrgID is the organization','In every source account, create an account-level subscription filter that points to the destination ARN, deployed through StackSets to the organization','Create an OAM sink in the central account and link all accounts to it','Point subscription filters in each account directly at an OTLP endpoint in the central account','Create the log groups in the Essentials class to reduce the cost of streaming'],
     a:[0, 1],
     w:['Correct: cross-account delivery goes through a logical destination. Allowing the organization ID means new accounts can subscribe without editing the policy.',
        'Correct: one account-level filter per Region covers many log groups, and StackSets with automatic deployment add it to new accounts.',
        'Incorrect: OAM lets the central account view the data in place. It does not stream events into a Kinesis stream for a SIEM.',
        'Incorrect: subscription filters to OTLP endpoints are same-account only, and PutDestination destinations cannot point to OTLP endpoints.',
        'Incorrect: Essentials log groups do not support subscription filters, so nothing would be streamed.'],
     k:['5.3.3']},
    {q:'Compliance requires a copy of all new application logs from every account and four Regions in one central account. Analysts must still filter by the account and Region that produced each event. The team wants no custom code. Which approach fits?',
     o:['CloudWatch cross-account observability with a sink in each Region','A Lambda function in each account that reads log groups and writes them to the central account','Amazon Security Lake with application logs as a custom source','CloudWatch Logs centralization rules scoped to the organization, which add @aws.account and @aws.region to each copied event'],
     a:3,
     w:['OAM shares access without making a copy, and it is Regional. The compliance requirement asks for a copy in one account.',
        'This is custom code to build and run in every account and Region, which the team wants to avoid.',
        'Security Lake is built for security data in OCSF. Application logs for operations fit CloudWatch features, and a custom source would need its own conversion.',
        'Right: centralization rules copy new log data from the organization, OUs or accounts across Regions into one destination account, tagging each event with its source account and Region.'],
     k:['5.3.3']}
  ]
});
EXAM.push(
  {s:'d5s15', k:['5.3.3'],
   q:'A media company has 300 AWS accounts in AWS Organizations and runs workloads in three Regions. During incidents, site reliability engineers sign in to many accounts to read logs, metrics and traces. The company wants SREs to work from one account: search logs, graph metrics, create alarms and dashboards, and follow a single trace across services in different accounts. Data must not be duplicated, because each workload team pays for and controls its own retention. New accounts must be included automatically. The solution must have the least operational overhead. Which solution will meet these requirements?',
   o:['Create CloudWatch Logs centralization rules that copy all log groups from the organization into the SRE account in each Region, and build dashboards there','Create a cross-account IAM role in every account and give SREs a list of console links to switch between accounts during incidents','Make the SRE account a CloudWatch monitoring account with a sink in each of the three Regions, and deploy the organization link template with CloudFormation StackSets and automatic deployment to all accounts and those Regions','Enable Amazon Security Lake for the organization with the SRE account as a query subscriber, and use Athena for incident analysis'],
   a:2,
   w:['Centralization makes a copy of the logs, which the company does not want, and it covers only logs, not metrics and traces.',
      'This keeps the account switching that the company wants to remove and gives no cross-account trace view.',
      'Right: OAM links share metrics, logs and traces with the monitoring account without copying, so retention stays with each team. Sinks are Regional, so one per Region. StackSets with automatic deployment link new accounts as they join.',
      'Security Lake collects security sources in OCSF for security analytics. It does not provide application metrics, alarms or traces for SREs.'],
   e:'See across accounts without copying: CloudWatch cross-account observability, deployed org-wide.'},
  {s:'d5s15', k:['5.3.3'],
   q:'A bank must keep the application logs of all 120 accounts in its organization for 7 years in a central Log Archive account. Logs are rarely read after 90 days, and auditors require that archived logs cannot be deleted or changed before the end of the retention period, even by administrators. The archive must receive logs within minutes, include accounts added later, and cost as little as possible. Which combination of steps will meet these requirements? (Choose TWO.)',
   o:['In each account, create an account-level subscription filter that sends logs to a CloudWatch Logs destination in the Log Archive account, backed by an Amazon Data Firehose stream that writes to an S3 bucket','Set the retention of every log group in the source accounts to 7 years and keep the logs in the Standard log class','Create an OAM sink in the Log Archive account and link all accounts to it, sharing log groups','On the archive bucket, turn on S3 Object Lock in compliance mode with a 7-year retention, and add a Lifecycle rule that moves objects to S3 Glacier Deep Archive after 90 days and expires them after 7 years','Create all new log groups in the Essentials log class and attach subscription filters to them to lower ingestion cost'],
   a:[0, 3],
   w:['Correct: the account-level filter streams logs within minutes through the logical destination into Firehose and S3. Deployed with StackSets and an organization-wide destination policy, it covers new accounts.',
      'Incorrect: this keeps logs scattered in 120 accounts, uses the most expensive storage for 7 years, and lets account administrators delete log groups.',
      'Incorrect: OAM shares access without copying; nothing is stored in the Log Archive account and source retention still applies.',
      'Correct: compliance mode Object Lock prevents deletion or change by anyone, including root, until retention ends. Deep Archive is the lowest-cost class for rarely read data.',
      'Incorrect: Essentials log groups do not support subscription filters, so the logs would never reach the archive.'],
   e:'Central immutable archive: subscription filter to destination, Firehose to S3, Object Lock plus Lifecycle.'}
);
FLASH.push(
  {f:'CloudWatch cross-account observability limits', b:'One sink per account per Region. A monitoring account takes up to 100,000 source accounts; a source account links to up to 5 monitoring accounts. Scope is one Region.'},
  {f:'Logs centralization rules: what they add and what they skip', b:'Sep 2025. Copy new log data from org, OUs or accounts across Regions into one account (optional backup Region); add @aws.account and @aws.region; no back-fill of older logs.'},
  {f:'Subscription filter limits', b:'Up to 5 per log group, plus 1 account-level filter per Region. Cross-account goes through a logical destination (Kinesis or Firehose) in the same Region as the log group.'},
  {f:'OAM vs centralization rules in one line', b:'OAM: see data in place (metrics, logs, traces), no copy. Centralization: a real central copy of logs with its own retention.'}
);
SOURCES.push(
  {s:'d5s15', t:'CloudWatch cross-account observability - CloudWatch User Guide', u:'https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-Unified-Cross-Account.html'},
  {s:'d5s15', t:'Link monitoring accounts with source accounts (organization template, StackSets)', u:'https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-Unified-Cross-Account-Setup.html'},
  {s:'d5s15', t:'Cross-account and cross-Region log centralization - What\'s New, Sep 2025', u:'https://aws.amazon.com/about-aws/whats-new/2025/09/amazon-cloudwatch-cross-account-cross-region-log-centralization/'},
  {s:'d5s15', t:'Cross-account cross-Region log centralization - CloudWatch Logs User Guide', u:'https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CloudWatchLogs_Centralization.html'},
  {s:'d5s15', t:'Cross-account cross-Region subscriptions - CloudWatch Logs User Guide', u:'https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CrossAccountSubscriptions.html'},
  {s:'d5s15', t:'Subscription filters (account-level and log group level) - CloudWatch Logs User Guide', u:'https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/Subscriptions.html'},
  {s:'d5s15', t:'Log classes (cross-account and subscription support) - CloudWatch Logs User Guide', u:'https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CloudWatch_Logs_Log_Classes.html'}
);
// added: Domain 5 extra exam question
EXAM.push(
  {s:"d5s15", k:["5.3.3"],
   q:"A logistics company has 80 accounts in AWS Organizations and runs workloads in us-east-1 and eu-central-1. Site reliability engineers in a monitoring account must graph metrics, create alarms, run Logs Insights queries and follow traces that cross accounts, without signing in to workload accounts. Separately, the security team requires a copy of all new application logs in a Log Archive account in eu-central-1, encrypted with its own KMS key, kept for one year and still available if a workload team deletes its log group. A second copy must exist in another Region. Accounts added later must be covered automatically. The company wants the least operational overhead and no custom code. Which solution will meet these requirements?",
   o:["Make the SRE account a CloudWatch monitoring account with a sink in each Region, and link every account through the organization template deployed with StackSets. Add the Log Archive account as a second monitoring account that all accounts also link to for the security copy.",
      "Make the SRE account a CloudWatch monitoring account with a sink in each Region, and link every account through the organization template deployed with StackSets. Create an organization-wide Logs centralization rule into the Log Archive account in eu-central-1 with a backup Region.",
      "Create an organization-wide Logs centralization rule that copies all application logs from both Regions into the SRE account with a backup Region, and have the SREs and the security team work from that central copy for logs, metrics and traces.",
      "Make the SRE account a CloudWatch monitoring account with a sink in each Region, and link every account through the organization template deployed with StackSets. In each account, add an account-level subscription filter to an OTLP endpoint in the Log Archive account."],
   a:1,
   w:["Breaks the security copy requirement. OAM links share data in place and copy nothing, so logs vanish when a workload team deletes its log group, and retention and keys stay with each source account.",
      "Correct. OAM gives the SREs one view of metrics, logs and cross-account traces without copying, and the StackSet template onboards new accounts. The centralization rule copies new log data from all accounts and Regions into the Log Archive account with its own retention and KMS key (tagged LogsManaged = true) and a backup Region.",
      "Breaks the SRE requirement. Centralization rules copy logs only; metrics and traces are not copied, so the SREs cannot graph or alarm on source metrics or follow cross-account traces from the copy.",
      "Breaks the security copy requirement. A subscription filter to an OTLP endpoint is same-account only; cross-account delivery needs a logical destination in front of Kinesis or Firehose, and it would still not give the backup Region copy."]}
);
