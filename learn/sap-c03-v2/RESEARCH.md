# SAP-C03 research summary

Checked 21 Dec 2026. Official AWS sources only, unless a line says otherwise. Details and links per fact are in `research/`.

| File | What is in it |
|---|---|
| `research/blueprint.md` | All 5 domains, 23 tasks, 115 skills as short tags; in-scope and out-of-scope services; what left the list |
| `research/c02-audit.md` | What your SAP-C02 tracker covers, what is outdated, which questions to rewrite |
| `research/facts-a-genai-ml.md` | Bedrock, AgentCore, Knowledge Bases, Guardrails, Evaluations, SageMaker AI (99 facts) |
| `research/facts-b-security-governance.md` | Identity, KMS/PQC, Organizations, Control Tower, logging, compliance (106 facts) |
| `research/facts-c-cloud-native.md` | Messaging, Step Functions, durable Lambda, containers, ingress, edge, multi-tenancy, resilience patterns (125 facts) |
| `research/facts-d-network-data.md` | Hybrid, networking, IPv6, DNS, data lakes, analytics, databases, storage (120 facts) |
| `research/facts-e-cost.md` | Purchase options, data transfer, cost visibility, storage/DB/observability cost (110 facts) |
| `research/facts-f-migration-resilience-ops.md` | Migration, DR, backup, FIS, IaC, CI/CD, observability, operations (120 facts) |

Each fact file has five parts: verified facts with source and date, what changed since 2024-2025, numbers worth a flashcard (about 220 in total), exam decision rules (about 245), and what could not be verified. The six files hold 680 fact rows. I re-checked the most surprising claims myself (Lambda 30-minute timeout, S3 11,000 GET/s, SCP quotas, MGN rename, Bedrock Agents Classic, KMS ML-KEM, SageMaker Model Monitor maintenance) and all held.

---

## 1. The exam (official)

| Item | SAP-C03 | Source |
|---|---|---|
| Live since | 17 Nov 2026 (SAP-C02 last day 16 Nov 2026; registration opened 27 Oct 2026) | [Sep 2026 T&C blog](https://aws.amazon.com/blogs/training-and-certification/september-2026-new-offerings/) |
| Questions | 75: 65 scored, 10 unscored and not identified | [Exam guide](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/solutions-architect-professional-03.html) |
| Time and price | 180 minutes, 300 USD, Pearson VUE test centre or online | T&C blog |
| Question types | Multiple choice (1 right of 4); multiple response (2 or more right of 5 or more, all must be picked) | Exam guide |
| Scoring | Scaled 100-1,000, pass 750, compensatory (no per-domain minimum), no penalty for guessing | Exam guide |
| Candidate | 2+ years designing on AWS; guidance across many apps in a complex organization, incl. serverless and AI-integrated designs in multi-account setups | Exam guide |
| Out of scope | OS internals, model training and fine-tuning, forensics, writing or debugging code | Exam guide |
| Retakes | Wait 14 days after a fail, full fee each time; valid 3 years; 50% voucher for your next exam | [Certification FAQ](https://aws.amazon.com/certification/faqs/) |
| New questions | Every question first runs unscored on live exams before it is scored | [Certification policies](https://aws.amazon.com/certification/policies/general-information/) |

Pace: 2.4 minutes per question. A domain-weighted 75-question mock = 19 / 19 / 11 / 11 / 15.

Trap in third-party material: several prep sites say the passing score is 720. The official guide says 750.

## 2. What changed from C02 to C03 (official comparison page)

| SAP-C02 | % | SAP-C03 | % |
|---|---|---|---|
| D1 Organizational complexity | 26 | D1 Architecture design and implementation built for the cloud | 25 |
| D2 Design for new solutions | 29 | D2 Security, compliance, and governance | 25 |
| D3 Continuous improvement | 25 | D3 Cost-optimized architecture design | 15 |
| D4 Migration and modernization | 20 | D4 Resilience, migration, and business continuity | 15 |
| | | D5 Operational excellence and automation | 20 |

- C02 was organised by situation (organization, new, existing, migration). C03 is organised by discipline. The same skill now lives in one place: everything about cost is in D3, everything about IaC and pipelines in D5.
- Added (37 skills): GenAI and agents (11 skills: Bedrock, AgentCore, Knowledge Bases, SageMaker AI inference, Guardrails, AgentCore Identity, human approval with Step Functions, AI cost, cross-Region inference, Bedrock Evaluations, AI metrics); cloud-native (serverless pipelines, durable workflows incl. durable Lambda functions, VPC Lattice and ECS Service Connect, ECR scanning and lifecycle, ingress, WebSocket, multi-tenant isolation); hybrid compute; IPv6 migration; lakehouse, analytics pipelines, Clean Rooms; Cognito/OAuth/EKS Pod Identity; IAM Roles Anywhere; post-quantum crypto; data residency, Artifact, threat modeling; observability cost; multi-cluster container DR; pipeline scanning and signing; cross-account pipelines; container monitoring; Synthetics and RUM; controlled remediation (circuit breakers, bulkheads, backoff); automated runbooks.
- Removed from the text: application upgrade path, delegating to AWS, migration-tool security. AWS says removed concepts can still be implied.
- New on the services list (20): Bedrock, Data Lifecycle Manager, MemoryDB, Security Lake, Verified Permissions, VPC Lattice, Application Auto Scaling, CDK, Clean Rooms, Cloud WAN, CodeCommit, Cost Categories, Data Transfer Terminal, ADOT, Fault Injection Service, Local Zones, Resilience Hub, AWS Transform, Verified Access, Reserved Instances.
- Gone from the list: IoT, WorkSpaces/AppStream, media services, the individual AI services, App Runner, Batch, Service Catalog, Amplify, SES, Lightsail and others named by AWS, plus (comparing the lists) Firehose, Managed Flink, AppSync, Trusted Advisor, Migration Hub, Application Discovery Service, Snow Family, Macie, Detective, Firewall Manager, Audit Manager. Full list in `research/blueprint.md`.

## 3. Which AWS changes the exam is likely to test

AWS does not say how old a feature must be before it is tested. What is known: the exam guide was published on 27 Oct 2026, and every new question runs unscored before it counts. So questions were written months before launch. The guide will treat facts in three groups:

| Group | Rule | Examples |
|---|---|---|
| Exam-era current | Teach as the answer | Changes before about mid-2026, especially when the blueprint names them: AWS Transform MGN, AgentCore, Guardrails, Security Hub CSPM, CodeCommit back in GA, Database Savings Plans, durable Lambda functions, Aurora Global Database with 10 secondary Regions |
| Changed near or after launch | Teach both values with a "Changed" chip; practice questions do not hinge on them | Lambda timeout 15 -> 30 min (19 Nov 2026); S3 GET 5,500 -> 11,000 per prefix (20 Nov 2026); SCP 5 -> 10 per target and 5,120 -> 10,240 characters (15 May 2026); KMS ML-KEM keys (Oct 2026; ML-KEM in TLS since 2025) |
| Legacy | "Legacy" chip; never the answer for a new design; one line so you recognise it as a distractor | Migration Hub, Application Discovery Service, Refactor Spaces, Snowball Edge, Incident Manager, Change Manager (all closed 7 Nov 2025); App Runner and ARC readiness checks (30 Apr 2026); Bedrock Agents Classic, Kendra, SageMaker Model Monitor and Clarify (30 Jul 2026); App Mesh (end of support 30 Sep 2026); QLDB (ended Jul 2025) |

One tricky case: the blueprint asks for model drift monitoring (5.3.5). SageMaker Model Monitor was the standard answer, but it closed to new customers on 30 Jul 2026. The guide teaches it as the exam-era answer and flags the status.

## 4. The changes that matter most (all dated; sources in the fact files)

Identity, governance, security
- SCPs support the full IAM policy language (19 Sep 2025); 10 per target and 10,240 characters (15 May 2026).
- RCPs grew from 5 services to about 88; 2,000 per organization; still 5 per target and 5,120 characters.
- New Security Hub GA (2 Dec 2025); the original is now Security Hub CSPM.
- Control Tower landing zone 4.0 (17 Nov 2025) adds a controls-only setup.
- IAM Identity Center multi-Region (3 Feb 2026). EKS Pod Identity cross-account target roles (Jun 2025). Access Analyzer internal access findings (Jun 2025). Verified Access for TCP, SSH and RDP (Feb 2025).
- KMS: ML-DSA signing keys (Jun 2025), ML-KEM keys (Oct 2026), hybrid post-quantum TLS on KMS, ACM and Secrets Manager endpoints (2025), post-quantum TLS policies on CloudFront, ALB, NLB and API Gateway (2025).
- ACM public certificates last 198 days by default (Feb 2026). CloudHSM hsm1 ended 31 Mar 2026; hsm2m.medium (FIPS 140-3 level 3) only.
- Closed to new customers: CloudTrail Lake (31 May 2026), Audit Manager (30 Apr 2026). Firewall Manager has a successor, AWS Network Security Manager (Sep 2026).
- AWS European Sovereign Cloud GA (Jan 2026).

GenAI
- Bedrock service tiers: Priority and Flex (18 Nov 2025), Reserved (26 Nov 2025), Standard default; batch 50% cheaper; prompt caching GA (Apr 2025).
- Model access page retired (Oct 2025): govern models with IAM and SCPs.
- Cross-Region inference: geographic profiles (data stays in the geography) and global profiles (about 10% cheaper); Region-deny SCPs must allow it.
- Guardrails: image filters, Automated Reasoning checks (Aug 2025), IAM enforcement key (Mar 2025), organization-wide enforcement through Bedrock policies in AWS Organizations (3 Apr 2026).
- Cost: chargeback per IAM user or role in CUR 2.0 (9 Apr 2026); application inference profiles for per-app tags.
- RAG: S3 Vectors GA (Dec 2025); Managed Knowledge Base GA (17 Jun 2026).
- Agents: AgentCore GA (13 Oct 2025), Policy (Mar 2026), Evaluations (Mar 2026); Bedrock Agents became Agents Classic and closed to new customers (30 Jul 2026).
- SageMaker AI real-time payload limit 25 MB; endpoints with inference components can scale to zero.

Cloud-native
- Lambda durable functions (2 Dec 2025), Lambda Managed Instances (30 Nov 2025), 30-minute timeout (19 Nov 2026).
- 1 MB payloads for SQS (Aug 2025), async Lambda (Oct 2025), EventBridge (Jan 2026). EventBridge direct cross-account targets (Jan 2025).
- ECS native blue/green (Jul 2025), linear and canary (Oct 2025), ECS Managed Instances (Sep 2025). EKS Auto Mode (Dec 2024).
- VPC Lattice TCP resources through resource gateways (Dec 2024); App Mesh end of support (30 Sep 2026).
- ECR managed signing (Nov 2025); Clair scanning removed (Feb 2026).

Network and data
- VPN Large Bandwidth Tunnels up to 5 Gbps on Transit Gateway or Cloud WAN (Nov 2025). Direct Connect 400 Gbps ports (2024). Network Firewall native Transit Gateway attachment (Jun 2025). Cross-Region PrivateLink (2024-2025).
- Route 53 Resolver renamed Route 53 VPC Resolver (Nov 2025). Route 53 Profiles share DNS settings across accounts.
- Aurora Global Database 10 secondary Regions (May 2025); Aurora Serverless v2 scales to zero (Nov 2024); Aurora DSQL GA (May 2025); DynamoDB multi-Region strong consistency (Jun 2025).
- EBS gp3 up to 80,000 IOPS, 2,000 MiB/s, 64 TiB (Sep 2025). S3 Tables (Dec 2024). Data Transfer Terminal (Dec 2024; 10 sites in 2026). Snowball Edge closed to new customers (7 Nov 2025). Timestream for LiveAnalytics closed (Jun 2025).

Cost
- Database Savings Plans (2 Dec 2025): up to 35%, 1-year, no upfront.
- DynamoDB on-demand price -50% and global tables replicated writes up to -67% (Nov 2024).
- CUR 2.0 through Data Exports; split cost allocation for ECS and EKS; Cost Anomaly Detection managed monitors (Nov 2025).
- CloudWatch Logs Infrequent Access class renamed Essentials (Dec 2026); Logs Intelligent Tiering (Jul 2026).

Migration, resilience, operations
- Application Migration Service renamed AWS Transform MGN (8 Jun 2026). AWS Transform covers assessment, wave planning, VMware, mainframe, .NET and Windows.
- CodeCommit back in full GA (24 Nov 2025).
- ARC Region switch (Aug 2025). Next-generation Resilience Hub (May 2026). AWS Backup supports EKS and logically air-gapped vaults as primary targets (Nov 2025), multi-party approval (Jun 2025).
- CloudFormation Hooks at stack, change-set and Cloud Control API level (Nov 2024); managed proactive controls (2025).
- X-Ray SDKs and daemon in maintenance mode (25 Feb 2026): instrument with OpenTelemetry (ADOT).
- CloudWatch Logs centralization across accounts and Regions (Sep 2025); RUM for iOS and Android (Nov 2025).

## 5. Your C02 material in one paragraph

19 topics (16.8 h), 165 single-answer questions, 93 service cards with ELI5 and speed rounds. It covers 62 of the 115 C03 skills well enough to reuse after fact updates, 33 thinly, and 20 not at all (mostly GenAI, policy as code, SLOs, multi-tenancy, post-quantum crypto, mainframes). 14 questions need rewriting because their right answer is now legacy or off the list, and about 15 numbers in the cards are out of date. Details: `research/c02-audit.md`.

## 6. Official preparation resources to use alongside the guide

- Exam guide and the C02 vs C03 comparison page (links above).
- AWS Skill Builder Exam Prep Plan for SAP-C03 (four steps: get to know the exam, refresh knowledge, review, check readiness), per the [Oct 2026 T&C blog](https://aws.amazon.com/blogs/training-and-certification/register-now-updated-developer-associate-and-solutions-architect-professional-exams/).
- Official Practice Question Set: 20 AWS-written questions with per-answer feedback ([certification prep page](https://aws.amazon.com/certification/certification-prep/)). Best used on Day 0 and again before the first mock.

## 7. Open items

- Migration Hub and Application Discovery Service final shutdown: docs say 31 Mar 2027, a Dec 2026 AWS blog says 31 Jan 2027.
- A few prices did not load from pricing pages (S3 Replication Time Control, Intelligent-Tiering monitoring fee, Bedrock Flex and Priority per model). The guide will state these as "typical" or leave them out.
- Lambda@Edge viewer-event limits: current docs show 30 s and 50 MB, older material says 5 s and 1 MB, and no announcement was found. Teach both.
- Every fact file has a "Not verified" section. Nothing in it goes into the guide without a second check.
