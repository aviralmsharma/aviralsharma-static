Object.assign(QUIZ, {
  d2s16: [
    {q:'An application writes 15,000 objects per second to keys such as uploads/2026/12/22/000001.json, uploads/2026/12/22/000002.json and so on, and receives many 503 Slow Down errors. A developer proposes adding more folder levels, such as uploads/2026/12/22/hour-09/. What is the better fix?',
     o:['Keep the date layout and add more folder levels, because each folder level gets its own request capacity','Put a hash character at the start of each key so writes spread over a stable set of prefixes, and retry 503 responses with exponential backoff','Move the bucket to a Region closer to the application to reduce latency','Turn on S3 Transfer Acceleration for the bucket'],
     a:1,
     w:['A prefix is just the leading characters of the key; the slash has no special meaning. Extra folder levels keep all writes in one sorted key range that moves every day, so the hot spot remains.',
        'Right: request capacity is per partitioned prefix, and S3 partitions prefixes gradually as traffic grows. A leading hash character spreads 15,000 writes per second over many prefixes that stay the same over time, so S3 scales them once; backoff absorbs 503s during the ramp.',
        'Latency is not the problem: the 503s come from the request rate on one prefix. A different Region does not change how the keys are partitioned.',
        'Transfer Acceleration shortens long-distance paths through edge locations. It does nothing for request-rate throttling on a hot prefix.'],
     k:['1.5.5']},
    {q:'A company turns on Cross-Region Replication for a bucket that already holds 200 million objects. Versioning is on for both buckets and the IAM role is correct. A week later the destination holds only objects written after the rule was created. What explains this, and what is the fix?',
     o:['Replication failed for the old objects because they are encrypted with SSE-S3; re-encrypt them with SSE-KMS','Live replication copies only new objects; run an S3 Batch Replication job for the existing objects','Replication of existing objects needs S3 Replication Time Control; turn on RTC','The destination bucket needs Object Lock enabled before it accepts older objects'],
     a:1,
     w:['SSE-S3 objects replicate by default, and so do SSE-KMS objects with the right configuration. Encryption is not why the old objects are missing.',
        'Right: live replication (CRR or SRR) applies only to objects created after the rule exists. S3 Batch Replication copies existing objects, previously failed objects and replicas for new destinations on demand.',
        'RTC adds a 15-minute SLA for new objects and does not apply to Batch Replication at all, so it cannot copy what existed before.',
        'Object Lock is unrelated to which objects are eligible for replication; it controls retention on objects that are written.'],
     k:['1.5.5']},
    {q:'Which TWO statements about S3 replication are true? (Choose TWO.)',
     o:['When a specific object version is deleted in the source bucket, that deletion is not replicated to the destination','S3 Replication Time Control is designed to replicate 99.99 percent of new objects within 15 minutes, backed by an SLA','Versioning is required only on the source bucket','If bucket A replicates to B and B replicates to C, objects that A wrote into B are replicated on to C automatically','Objects in S3 Glacier Deep Archive in the source bucket are replicated like any other object'],
     a:[0, 1],
     w:['True: S3 does not replicate deletes of specific versions, which protects replicas against malicious or accidental deletion. Delete markers are a separate, optional setting.',
        'True: RTC gives a predictable replication time with an SLA and replication metrics, for an extra per-GB fee. Without RTC there is no time guarantee.',
        'False: both the source and the destination buckets must have versioning turned on.',
        'False: replicas created by one rule are not replicated by another, so there is no chaining. Batch Replication can copy replicas when that is needed.',
        'False: objects in Glacier Flexible Retrieval or Deep Archive (and the Intelligent-Tiering archive tiers) are not replicated until they are restored and copied to another class.'],
     k:['1.5.5']},
    {q:'A data lake bucket serves 400 analyst teams. The bucket policy is close to its size limit, and the company wants each analyst, signed in through IAM Identity Center with corporate directory groups, to get read or write access to specific prefixes, with the end user visible in CloudTrail. Which approach fits best?',
     o:['Create one access point per analyst with its own policy','Use S3 Access Grants to map directory groups to prefixes and let applications request temporary credentials for each user','Split the statements across more bucket policies on the same bucket','Use S3 Object Lambda to filter objects per user at read time'],
     a:1,
     w:['Access points give per-application policies and network controls, but one per analyst means thousands of endpoints keyed on IAM principals, and they do not grant directly to directory users and groups.',
        'Right: Access Grants map IAM principals or directory users and groups to buckets, prefixes or objects; applications get temporary credentials for the signed-in user, and CloudTrail data events name that user.',
        'A bucket has exactly one bucket policy, limited to 20 KB. There is no way to attach several.',
        'Object Lambda is closed to new customers (Nov 2025), and transforming objects at read time is not an access-management model.'],
     k:['1.5.5']}
  ]
});
EXAM.push(
  {s:'d2s16', k:['1.5.5'], q:'A film studio collects raw footage from production crews in Sydney, London and Sao Paulo into one S3 bucket in us-east-1, where a processing pipeline starts as soon as each file arrives. Files are 5 GB to 40 GB. Crews upload over ordinary internet connections, and uploads often take many hours, and when a connection drops near the end the whole file starts again. The studio must keep a single bucket in us-east-1, must not store extra copies of the footage, and wants to avoid new network contracts. Which combination of steps will meet these requirements? (Choose TWO.)',
   o:['Enable S3 Transfer Acceleration on the bucket and have the upload tool use the accelerate endpoint','Have the upload tool use multipart upload with parallel parts so that failed parts are retried individually','Create buckets in ap-southeast-2, eu-west-2 and sa-east-1 behind a Multi-Region Access Point and replicate them to us-east-1','Order AWS Direct Connect connections at each production location','Add a random hash prefix to every object key to increase the request rate per prefix'],
   a:[0, 1],
   w:['Right: Transfer Acceleration sends data to the nearest CloudFront edge location and then over the AWS backbone to us-east-1, which helps most for large files across continents, and it uses the same single bucket.',
      'Right: files over 5 GB cannot be uploaded in one PUT anyway; parallel parts raise throughput, and a dropped connection costs only the failed part, not the whole file.',
      'This stores extra copies of the footage in three more buckets, breaking a stated requirement, and replication adds delay before the pipeline in us-east-1 sees each file.',
      'Direct Connect means new network contracts and circuits at every crew location, which the studio wants to avoid, and crews move between sites.',
      'The problem is long-distance throughput for a handful of large files, not the request rate per prefix. A few uploads produce nowhere near 3,500 PUT requests per second.']},
  {s:'d2s16', k:['1.5.5'], q:'A payments company runs an active-passive application in us-east-1 and us-west-2. The application reads and writes documents in S3. After a Regional failover, it must keep using the same S3 endpoint without a configuration change, writes made in us-west-2 during an outage must flow back to us-east-1 after recovery, and the business requires that, under normal operation, 99.99% of new documents reach the standby Region within 15 minutes with a contractual commitment. Operators want to move S3 traffic between Regions with a single control. Which solution will meet these requirements?',
   o:['Create a Multi-Region Access Point over buckets in both Regions with failover controls set active in us-east-1 and passive in us-west-2, and configure two-way Cross-Region Replication with S3 Replication Time Control and replica modification sync','Configure one-way Cross-Region Replication from us-east-1 to us-west-2 without RTC, and change the bucket name in the application configuration during a failover','Use a CloudFront distribution with an origin group that contains both buckets and point the application at the distribution for reads and writes','Run a nightly S3 Batch Operations copy job from us-east-1 to us-west-2 and use Route 53 failover records for two bucket website endpoints'],
   a:0,
   w:['Right: the Multi-Region Access Point gives one endpoint and failover controls that shift traffic between active and passive Regions; two-way CRR sends writes made during the outage back; RTC adds the 15-minute SLA for 99.99% of objects; replica modification sync keeps metadata aligned.',
      'Without RTC there is no time commitment, one-way replication does not bring outage-time writes back, and changing the bucket name during failover breaks the same-endpoint requirement.',
      'CloudFront origin failover applies only to GET, HEAD and OPTIONS requests, so writes would not fail over, and it does not replicate data between the buckets.',
      'A nightly copy misses the 15-minute objective by hours, website endpoints are HTTP-only static hosting rather than an API for writes, and nothing copies data back after recovery.']}
);
FLASH.push(
  {f:'S3 request rates per partitioned prefix', b:'At least 3,500 PUT/COPY/POST/DELETE and 11,000 GET/HEAD per second (GET/HEAD was 5,500 before 20 Nov 2026). Scaling is gradual: expect 503 Slow Down, retry with backoff, spread keys with a leading hash.'},
  {f:'Multipart upload limits', b:'Consider from 100 MB; required above 5 GB (largest single PUT). Parts 5 MiB to 5 GiB, max 10,000 parts. Max object 50 TB since Dec 2025 (was 5 TB). Read back with byte-range GETs aligned to parts.'},
  {f:'What S3 replication does not do by default', b:'Copy existing objects (use Batch Replication), replicate delete markers (optional) or version deletes (never), chain replicas, apply lifecycle actions, copy Glacier Flexible or Deep Archive objects. Needs versioning on both buckets.'},
  {f:'Replication Time Control (RTC)', b:'99.99% of new objects replicated within 15 minutes, SLA-backed, with replication metrics; extra per-GB fee. Not for Batch Replication. Still asynchronous.'},
  {f:'Access points vs Access Grants', b:'Access points: named endpoints per application, own policy, optional VPC-only origin and own Block Public Access. Access Grants: prefix-level read/write grants to IAM principals or directory users and groups, temporary credentials, end user in CloudTrail.'}
);
SOURCES.push(
  {s:'d2s16', t:'Best practices design patterns: optimizing Amazon S3 performance - Amazon S3 User Guide', u:'https://docs.aws.amazon.com/AmazonS3/latest/userguide/optimizing-performance.html'},
  {s:'d2s16', t:'Amazon S3 increases read request rate per prefix (What\'s New, Nov 2026)', u:'https://aws.amazon.com/about-aws/whats-new/2026/11/amazon-s3-increases-read-request-rate/'},
  {s:'d2s16', t:'Performance guidelines for Amazon S3 (byte-range fetches, Transfer Acceleration, SDKs)', u:'https://docs.aws.amazon.com/AmazonS3/latest/userguide/optimizing-performance-guidelines.html'},
  {s:'d2s16', t:'Amazon S3 multipart upload limits - Amazon S3 User Guide', u:'https://docs.aws.amazon.com/AmazonS3/latest/userguide/qfacts.html'},
  {s:'d2s16', t:'Replicating objects within and across Regions - Amazon S3 User Guide', u:'https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication.html'},
  {s:'d2s16', t:'What does Amazon S3 replicate? - Amazon S3 User Guide', u:'https://docs.aws.amazon.com/AmazonS3/latest/userguide/replication-what-is-isnot-replicated.html'},
  {s:'d2s16', t:'Multi-Region Access Point failover controls - Amazon S3 User Guide', u:'https://docs.aws.amazon.com/AmazonS3/latest/userguide/MrapFailover.html'},
  {s:'d2s16', t:'Managing access with S3 Access Grants - Amazon S3 User Guide', u:'https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-grants.html'}
);
