# Audit: the SAP-C02 tracker against the SAP-C03 blueprint

Source audited: `c:\AVI\Dev\Xtras\sapc02\index.html` (671 KB single-page app, last changed 13 Jul 2026). Read only; nothing in that folder was changed. `index.backup.html` is identical to `index.html`; `index - Copy.html` is an older version.

Method: the data block (DOMAINS, TOPICS, AWS_SERVICES) was extracted and evaluated with Node, then searched with keyword sets per C03 skill. Keyword hits were then checked by hand, because many were false positives (for example "guardrail" = Control Tower guardrails, "agent" = CloudWatch or MGN agents, "drift" = CloudFormation drift, "SaaS" = cross-account vendor access, "tenant" matches "main-tenan-ce").

## 1. What the C02 tracker contains

| Item | Count | Notes |
|---|---|---|
| Topics | 19 | 5 + 6 + 5 + 3 across the four C02 domains; 1,010 planned minutes (16.8 h) |
| Topic text | 200 to 920 words each | Bullets: key concepts, key services, common exam scenarios, decision trees, resources |
| Questions | 165 | 59 pre-quiz + 106 post-quiz; all single answer with 4 options; 0 multiple response |
| Question length | 43 words average stem | The real exam uses much longer scenarios |
| Explanations | 1 per question | Usually discusses the close distractor, but there is no per-option `w` array |
| Service glossary | 93 entries | Name, what it is, good for, bad for, ELI5, 8-10 detail bullets, doc link |
| Speed rounds | 24 true/false, 14 number, 14 A-vs-B | `BLITZ_TF`, `BLITZ_NUM`, `BLITZ_VS` |
| Features | | Dashboard, readiness score (quiz 50%, confidence 25%, completion 25%), weighted practice exam (2 min per question), missed-question bank, spaced repetition (1, 3, 7, 14, 30 days), streaks, notes, export/import, exam-day tips, service popups |

The engine already supports multiple-response questions (`correct` as an array, `isMultiQ`), but no C02 question uses it.

## 2. Coverage of the 115 C03 skills

Covered = enough C02 material to reuse after updating facts. Thin = mentioned, but the C03 depth is missing. New = nothing usable.

| Domain | Covered | Thin | New |
|---|---|---|---|
| D1 (34) | 18 | 10 | 6 |
| D2 (24) | 14 | 5 | 5 |
| D3 (19) | 12 | 4 | 3 |
| D4 (17) | 9 | 6 | 2 |
| D5 (21) | 9 | 8 | 4 |
| Total (115) | 62 | 33 | 20 |

### New (20): write from scratch
- 1.1.13 multi-tenant isolation; 1.2.1 Bedrock integration; 1.2.2 agents (AgentCore); 1.2.3 SageMaker AI inference; 1.2.4 RAG; 1.5.7 Clean Rooms and cross-account data sharing
- 2.1.5 IAM Roles Anywhere; 2.2.4 post-quantum cryptography; 2.4.6 threat modeling; 2.5.1 Bedrock Guardrails; 2.5.2 AgentCore Identity
- 3.1.4 AI cost; 3.2.5 cross-Region inference cost; 3.3.4 chargeback with cost categories, split cost allocation, Bedrock tokens
- 4.1.6 mainframe and legacy modernization; 4.2.6 multi-cluster container DR
- 5.1.2 policy as code (CloudFormation Hooks, CDK aspects); 5.2.4 Bedrock Evaluations; 5.3.5 AI metrics and drift; 5.3.7 SLOs with Application Signals

### Thin (33): extend
- D1: 1.1.2 externalized state; 1.1.3 serverless pipelines; 1.1.5 cross-account event routing; 1.1.8 ECR scanning and lifecycle; 1.1.9 HPA, Cluster Autoscaler, Application Auto Scaling; 1.1.12 WebSocket limits; 1.3.3 Amazon MQ and legacy integration; 1.3.5 EKS/ECS Anywhere (C02 has Outposts, Local Zones and Wavelength); 1.5.1 Lake Formation and Iceberg; 1.5.2 EMR and AppFlow
- D2: 2.1.2 OAuth flows and EKS Pod Identity; 2.2.3 CloudHSM; 2.4.2 sovereignty; 2.4.4 residency; 2.5.3 human approval for AI (task tokens exist, AI framing missing)
- D3: 3.3.3 tag policies; 3.4.3 Database Savings Plans and I/O-Optimized; 3.4.4 Data Lifecycle Manager; 3.4.5 observability cost
- D4: 4.2.3 and 4.2.5 Resilience Hub; 4.3.1 Backup policies; 4.3.2 FIS; 4.3.3 self-healing; 4.3.5 chaos engineering
- D5: 5.2.1 Code* services; 5.2.2 scanning and signing; 5.2.3 cross-account pipelines; 5.3.2 Container Insights; 5.3.3 log subscriptions and OAM; 5.3.6 Synthetics and RUM; 5.4.1 Service Quotas; 5.4.2 bulkheads and circuit breakers

### Covered (62): reuse after fact updates
Everything else, mainly Organizations and SCPs, IAM and federation, VPC/TGW/DX/VPN/DNS, network security, IPv6, databases and caching, storage, messaging, Step Functions, edge, DR strategies, DRS, migration 7 Rs, MGN, DMS, cost basics, CloudFormation and StackSets, deployment strategies, alarms, scaling.

## 3. C02 topics mapped to C03 study days (see PLAN.md)

| C02 topic | Goes to |
|---|---|
| d1-t1 Multi-account and Organizations | Day 1 |
| d1-t2 Cross-account access and federation | Day 2 |
| d1-t3 Advanced networking | Days 3 and 4 |
| d1-t4 Network security | Day 3 |
| d1-t5 Governance and compliance | Days 1, 5, 6 |
| d2-t1 Compute selection (incl. hybrid and edge) | Days 4 and 9 |
| d2-t2 Storage | Day 6 |
| d2-t3 Databases | Day 7 |
| d2-t4 Application integration | Day 10 |
| d2-t5 HA and DR | Day 15 |
| d2-t6 Serverless patterns | Day 10 |
| d3-t1 Cost optimization | Day 13 |
| d3-t2 Performance and caching | Days 7 and 10 |
| d3-t3 Monitoring and observability | Day 17 |
| d3-t4 Operational excellence and automation | Days 16 and 17 |
| d3-t5 Security continuous improvement | Days 5 and 6 |
| d4-t1 Migration strategies | Day 14 |
| d4-t2 Migration tools and data transfer | Days 4 and 14 |
| d4-t3 Modernization patterns | Days 9 and 14 |

## 4. Questions

- 14 questions have a correct answer that depends on a service no longer on the C03 list or closed to new customers. Rewrite them:
  - Snow Family (Snowball Edge closed to new customers 7 Nov 2025): d4-t2 pre#0, post#1, post#2
  - Firewall Manager (not listed; successor AWS Network Security Manager): d1-t4 pre#2, post#1
  - Macie (not listed): d3-t5 pre#1
  - Detective (not listed): d3-t5 post#4
  - Audit Manager (closed to new customers 30 Apr 2026): d1-t5 post#0
  - Service Catalog (removed): d3-t1 post#3
  - Application Discovery Service and Migration Hub (closed 7 Nov 2025; AWS Transform replaces them): d4-t1 pre#1
  - App2Container (closed 7 Nov 2025): d4-t3 pre#1
  - VMware Cloud on AWS (not listed; AWS Transform for VMware): d4-t1 post#2
  - Data Firehose and Managed Flink (not listed, still valid services): d2-t4 post#2, d3-t3 post#2. Review rather than retire: log archiving through Firehose is still a sound pattern.
- 7 more mention a dropped service only as a distractor (App Runner, QLDB, App Mesh, Macie, Service Catalog, Snowball, Firehose). Keep, and check the explanation still reads correctly.
- About 144 are reusable. All of them need a `w` explanation for every option, and most need longer, exam-length stems for the mock-exam pool.

## 5. Facts in the C02 material that are now out of date

| C02 says | Now (source in research files) |
|---|---|
| Site-to-Site VPN tops out at 1.25 Gbps per tunnel | Still true for standard tunnels; Large Bandwidth Tunnels up to 5 Gbps since Nov 2025, on Transit Gateway or Cloud WAN only (facts-d) |
| S3 5,500 GET/HEAD per prefix per second | At least 11,000 since 20 Nov 2026; PUT stays 3,500 (facts-d) |
| Lambda maximum timeout 15 minutes | 30 minutes for on-demand Event Functions since 19 Nov 2026 (facts-c) |
| Aurora Global Database up to 5 secondary Regions | 10 since May 2025 (facts-d, facts-f) |
| Zonal shift is part of Route 53 ARC | Service is now Amazon Application Recovery Controller (ARC); Region switch added Aug 2025 (facts-f) |
| Snowball Edge for large one-time transfers | Closed to new customers 7 Nov 2025; AWS Data Transfer Terminal (10 sites in 2026), DataSync, Direct Connect (facts-d) |
| VPC Lattice vs App Mesh as a choice | App Mesh reached end of support 30 Sep 2026 (facts-c) |
| AWS Application Migration Service (MGN) | Renamed AWS Transform MGN on 8 Jun 2026 (facts-f) |
| Migration Hub and Application Discovery Service for discovery | Closed to new customers 7 Nov 2025; AWS Transform does discovery, assessment and wave planning (facts-f) |
| Security Hub | The original is now Security Hub CSPM; a new Security Hub went GA 2 Dec 2025 (facts-b) |
| SCPs: 5 per target, 5,120 characters | 10 per target and 10,240 characters since 15 May 2026; full IAM policy language since Sep 2025 (facts-b) |
| RCPs cover S3, STS, KMS, SQS, Secrets Manager | About 88 services in Dec 2026 (facts-b) |
| QLDB in the database glossary | End of support Jul 2025 (facts-d) |
| SQS / EventBridge / async Lambda payload 256 KB | 1 MB / 1 MiB in 2025-2026 (facts-c) |
| EBS gp3 up to 16,000 IOPS and 1,000 MiB/s | Up to 80,000 IOPS, 2,000 MiB/s and 64 TiB since Sep 2025 (facts-d, facts-e) |
| Macie is S3-only (true/false card) | Still true, but Macie is no longer on the C03 list: low priority |

Still correct (re-checked): DX gateway limits 6 TGWs / 20 VGWs, 4 transit VIFs per dedicated connection, Fargate 16 vCPU / 120 GB, Aurora 15 replicas, KMS deletion 7-30 days, io2 Block Express 256,000 IOPS, SQS FIFO 3,000 msg/s batched and high-throughput mode up to 70,000 TPS in the largest Regions.

## 6. Service glossary

- 29 of the 105 C03 in-scope services have no C02 entry: AppFlow, EMR, QuickSight, Clean Rooms, Lake Formation, Cost Categories, Application Auto Scaling, Elastic Beanstalk, Local Zones, Outposts, Keyspaces, CodeBuild, CodeCommit, CodeDeploy, CodePipeline, AWS Distro for OpenTelemetry, Bedrock, SageMaker AI, Resilience Hub, Service Quotas, Data Transfer Terminal, AWS Transform, Security Lake, Verified Permissions, CloudHSM, Directory Service, Data Lifecycle Manager, AWS Backup, Fault Injection Service. Bedrock AgentCore, Knowledge Bases and Guardrails also need entries.
- 14 C02 entries are no longer on the C03 list: App Runner, Batch, Snow Family, QLDB, App Mesh, AppSync, Macie, Detective, Firewall Manager, Audit Manager, Service Catalog, Application Discovery Service, App2Container, VMware Cloud on AWS. Keep them as one-line "Legacy / low priority" cards so a distractor is still recognisable.
- The remaining 79 entries are reusable after a fact check; their ELI5 and good-for/bad-for lines are strong material for the service cards.

## 7. C02 features worth carrying over

| Keep | Why |
|---|---|
| Domain-weighted mock exam with timer | Matches the real exam; extend to 75 questions / 180 minutes and multiple response |
| Missed-question bank with spaced repetition | Best retention tool over a multi-day plan |
| Service glossary with ELI5 | Becomes the service cards page |
| Speed rounds (true/false, numbers, A vs B) | Becomes a mode of the flashcards page, after the fixes above |
| Exam-day tips and qualifier keywords | Becomes the Day 0 "how to read a question" section and the "Exam lens" boxes |
| Export/import progress | Needed more than before: progress now spans several pages |

Drop: streak badge, priority cycling, service worker registration (cannot run from file://).
