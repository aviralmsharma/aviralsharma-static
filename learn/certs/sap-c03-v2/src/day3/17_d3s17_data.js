Object.assign(QUIZ, {
  d3s17: [
    {q:'A data lake account shares the table sales.orders with an analytics account in the same organization using a Lake Formation named-resource grant of SELECT. In the analytics account, an analyst opens Athena and cannot find the table to query. What is missing?',
     o:['A copy of the table data in an S3 bucket owned by the analytics account','A resource link to the shared table in the analytics account, with DESCRIBE on the link and SELECT on the shared table granted to the analyst role','An S3 bucket policy in the data lake account that allows the analytics account to read the table location','Acceptance of an AWS RAM invitation by the producer account'],
     a:1,
     w:['Copying defeats the point of sharing and breaks Lake Formation governance. Lake Formation vends credentials to read the producer data in place.',
        'Correct: Athena and Redshift Spectrum query shared tables through a resource link in the consumer catalog. Permission on the link does not grant the target, so the analyst needs both grants from the consumer data lake administrator.',
        'For a registered location the analyst needs no S3 permissions: Lake Formation vends temporary credentials. A bucket policy would bypass column and row filters.',
        'Inside the same organization the share is available at once, and it is the consumer, not the producer, who would accept an invitation from outside the organization.'],
     k:['1.5.7']},
    {q:'Two members join an AWS Clean Rooms collaboration. Member A sets a minimum aggregation threshold of 100 distinct hashed emails on its configured table; member B sets 150 on the same join column. An aggregation query joins both tables and one output group contains 120 distinct hashed emails. What happens to that group?',
     o:['It is returned, because it meets member A\'s threshold of 100','The whole query fails with an error that names member B\'s threshold','It is silently removed from the output, because Clean Rooms applies the more restrictive threshold of 150','It is returned with differential privacy noise added instead of being removed'],
     a:2,
     w:['Clean Rooms does not pick the threshold of the member who runs the query; it enforces the most restrictive control across all referenced tables.',
        'Threshold enforcement does not fail the query, and the output does not say that rows were removed.',
        'Correct: with 100 and 150 in play, 150 applies. Groups below it are dropped from the result without any indication.',
        'Differential privacy is a separate control available only with the custom analysis rule; it does not replace aggregation thresholds.'],
     k:['1.5.7']},
    {q:'An advertiser and a publisher want to count how many of the advertiser\'s customers saw the publisher\'s ads, by region. Neither may see the other\'s customer rows, and the publisher\'s policy requires its data to stay encrypted even while it is processed. Which TWO actions meet these requirements? (Choose TWO.)',
     o:['Create an AWS Clean Rooms collaboration in which both companies add configured tables with an aggregation analysis rule that allows only COUNT over the joined rows, grouped by a region dimension column','Encrypt the tables with the C3R encryption client before upload, using the collaboration\'s shared secret and protecting the hashed email columns as fingerprint columns so they can still be joined','Share the publisher\'s table with the advertiser through Lake Formation with a data filter that hides the email column','Create a Redshift datashare from the publisher to the advertiser and allow only a view that returns counts','Give the advertiser an S3 Access Grant with READ on the publisher\'s exposure-log prefix, encrypted with SSE-KMS'],
     a:[0, 1],
     w:['Correct: the aggregation rule allows only COUNT, SUM and AVG over an inner join with minimum thresholds, so only regional counts leave the collaboration.',
        'Correct: C3R encrypts data client-side; fingerprint columns (HMAC with keys derived from the shared secret) stay joinable, so the overlap is computed while the data stays cryptographically protected.',
        'The advertiser would still receive the publisher\'s rows for the other columns. The requirement is that it sees no rows at all.',
        'The advertiser becomes a consumer of the publisher\'s database; one misconfigured grant exposes rows, and nothing keeps the data encrypted during processing.',
        'Access Grants hands over raw objects. SSE-KMS protects data at rest, not from the authorized reader.'],
     k:['1.5.7']},
    {q:'A central ETL warehouse on Amazon Redshift in us-east-1 shares finance schemas through a datashare with a BI workgroup in eu-west-1 that belongs to another account. Which statement about this design is true?',
     o:['The producer pays for the queries the BI workgroup runs, because the data is read from the producer\'s storage','Data sharing works only within one Region, so the company must restore a cross-Region snapshot each night','The BI workgroup pays for its own compute and for cross-Region data transfer, the producer pays for storage, and BI queries do not consume ETL compute','The BI workgroup can read the data but can never write to shared tables, even if the producer grants INSERT'],
     a:2,
     w:['Queries run on the consumer\'s compute, so the consumer pays for them; the producer pays only for storage.',
        'Datashares can be associated with consumers in other Regions; no snapshot copy is needed, and the data stays live.',
        'Correct: this is the workload isolation and chargeback model of data sharing. The consumer also pays the cross-Region transfer from the producer Region.',
        'Writes through datashares are supported when the producer grants write privileges; across accounts the producer also authorizes for writes and the consumer associates for writes.'],
     k:['1.5.7']}
  ]
});
EXAM.push(
  {s:'d3s17', k:['1.5.7'],
   q:'A company runs a central data lake account with about 400 AWS Glue Data Catalog tables in Amazon S3, governed by AWS Lake Formation. Thirty analytics accounts in the same organization, all in one OU, use Amazon Athena. Each analytics team may read only the tables of its business domain, and no team may read columns classified as PII. Data engineers add new tables every week, and those tables must become visible to the right teams without a new sharing request. The company wants the least operational overhead and must not copy data. Which solution will meet these requirements?',
   o:['Grant SELECT on each table to each analytics account with Lake Formation named-resource grants and exclude PII columns, adding grants in a weekly job','Attach LF-tags for domain and classification to databases, tables and columns, grant SELECT on tag expressions such as domain=sales AND classification=public to the consumer accounts, and have each consumer data lake administrator create resource links and grant them to local roles','Add a Glue Data Catalog resource policy that allows the OU and an S3 bucket policy that allows aws:PrincipalOrgPaths for the OU, and rely on Athena workgroups to hide PII columns','Replicate the curated S3 prefixes to a bucket in each analytics account with S3 Replication and run a Glue crawler in each account'],
   a:1,
   w:['It works technically, but 400 tables times 30 accounts plus weekly additions is a large and fragile grant inventory, which breaks the least operational overhead requirement.',
      'Correct: LF-TBAC covers new tables that carry the tags with no new grant, column-level tags keep PII out, RAM sharing inside the organization is immediate, and resource links let Athena query the shared tables in place.',
      'A catalog resource policy and a bucket policy give table and object access with no column control; Athena workgroups do not filter columns, so PII would be readable.',
      'Replication copies the data 30 times, which the company forbids, and the copies escape central Lake Formation control.']},
  {s:'d3s17', k:['1.5.7'],
   q:'A grocery retailer and a consumer goods brand want to measure the sales impact of the brand\'s campaigns. The retailer\'s loyalty transactions are in Amazon S3 in its AWS account; the brand\'s ad exposure data is in Snowflake. Neither company may see the other\'s row-level records. Analysts at the brand will run the analysis, but the retailer\'s legal team must approve the exact SQL before it can run. The retailer also wants protection against the brand learning about one shopper by repeating a query with slightly different inputs and comparing the results. Which combination of steps will meet these requirements? (Choose TWO.)',
   o:['Create an AWS Clean Rooms collaboration in which both companies add configured tables with a custom analysis rule that allows only an analysis template reviewed and allowed by the retailer','Turn on differential privacy in the retailer\'s custom analysis rule and configure a differential privacy policy with a privacy budget for the collaboration','Use an aggregation analysis rule with differential privacy turned on, so that the brand can run any COUNT or SUM query','Use a list analysis rule on both tables so that the brand receives the overlapping shoppers and can compute the impact itself','Load the Snowflake data into the retailer\'s data lake and share a Lake Formation data filter with the brand that hides shopper IDs'],
   a:[0, 1],
   w:['Correct: the custom rule restricts the collaboration to analysis templates that each data owner has reviewed and allowed, which is the legal approval step.',
      'Correct: differential privacy adds calibrated noise so adding or removing one shopper does not change results noticeably, and the privacy budget caps how many queries can run.',
      'Differential privacy is available only with the custom analysis rule, and the aggregation rule has no pre-approval of exact queries.',
      'The list rule outputs row-level overlap, so the brand would see retailer shopper rows, which breaks the main requirement.',
      'The brand would still read retailer rows through the share, and moving the brand data into the retailer account also exposes brand rows to the retailer.']}
);
FLASH.push(
  {f:'Lake Formation cross-account: what the consumer needs before Athena can query', b:'A resource link in its own catalog, DESCRIBE on the link and SELECT on the shared table, granted by its data lake administrator. Shares travel through AWS RAM (instant inside the organization, invitation outside).'},
  {f:'LF-TBAC vs named resources for sharing', b:'LF-tags (recommended): grant a tag expression; new tagged tables are covered automatically; OU and organization grants need cross-account version 3 or later. Named resources: per database or table grants.'},
  {f:'Redshift data sharing: who pays and what is allowed', b:'Live, consistent, no copy, across accounts and Regions. Consumer pays compute and cross-Region transfer; producer pays storage. Writes need explicit grants plus write authorization and association across accounts.'},
  {f:'Clean Rooms analysis rules', b:'Aggregation: COUNT, SUM, AVG with minimum thresholds. List: row-level overlap. Custom: approved analysis templates (SQL or PySpark), the only rule with differential privacy. Most restrictive control wins across members.'},
  {f:'C3R column types', b:'Fingerprint (HMAC): usable in JOIN. Sealed (AES-GCM): usable in SELECT output. Cleartext: not protected. No WHERE or SUM on encrypted columns.'}
);
SOURCES.push(
  {s:'d3s17', t:'Cross-account data sharing in Lake Formation - Lake Formation Developer Guide', u:'https://docs.aws.amazon.com/lake-formation/latest/dg/cross-account-permissions.html'},
  {s:'d3s17', t:'How resource links work in Lake Formation', u:'https://docs.aws.amazon.com/lake-formation/latest/dg/resource-links-about.html'},
  {s:'d3s17', t:'Granting permissions on a database or table shared with your account - Lake Formation', u:'https://docs.aws.amazon.com/lake-formation/latest/dg/regranting-shared-resources.html'},
  {s:'d3s17', t:'Data sharing in Amazon Redshift and sharing across Regions', u:'https://docs.aws.amazon.com/redshift/latest/dg/across-region.html'},
  {s:'d3s17', t:'General considerations for data sharing in Amazon Redshift', u:'https://docs.aws.amazon.com/redshift/latest/dg/considerations-datashare-general.html'},
  {s:'d3s17', t:'S3 Access Grants cross-account access - S3 User Guide', u:'https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-grants-cross-accounts.html'},
  {s:'d3s17', t:'Analysis rules in AWS Clean Rooms', u:'https://docs.aws.amazon.com/clean-rooms/latest/userguide/analysis-rules.html'},
  {s:'d3s17', t:'Cryptographic Computing for Clean Rooms (C3R)', u:'https://docs.aws.amazon.com/clean-rooms/latest/userguide/crypto-computing.html'}
);
