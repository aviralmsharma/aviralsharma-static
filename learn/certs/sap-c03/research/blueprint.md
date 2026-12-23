# SAP-C03 blueprint (paraphrased index)

Source: the official exam guide, read 21 Dec 2026. The skill lines below are short paraphrased labels with the example services AWS names, so they can be used as tags (for example `2.3.4`). Read the official wording here:

- Overview: https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/solutions-architect-professional-03.html
- Domains 1-5: `.../solutions-architect-professional-03-domain1.html` to `...-domain5.html` (same folder)
- In-scope and out-of-scope services: `.../sap-03-in-scope-services.html`
- C02 vs C03 comparison: `.../sap-03-comparison.html`

Totals: 5 domains, 23 tasks, 115 skills. 11 skills are explicitly about AI (marked AI).

| Domain | Weight | Tasks | Skills | Questions in a 75-question mock |
|---|---|---|---|---|
| D1 Architecture design and implementation built for the cloud | 25% | 5 | 34 | 19 |
| D2 Security, compliance, and governance | 25% | 5 | 24 | 19 |
| D3 Cost-optimized architecture design | 15% | 4 | 19 | 11 |
| D4 Resilience, migration, and business continuity | 15% | 3 | 17 | 11 |
| D5 Operational excellence and automation | 20% | 4 | 21 | 15 |

---

## D1 Architecture design and implementation built for the cloud (25%)

### 1.1 Cloud-native architectures
- 1.1.1 Event-driven messaging: idempotency, ordering, delivery guarantees (EventBridge, SQS FIFO and standard, SNS, Kinesis partition keys)
- 1.1.2 Stateless apps with state kept outside (DynamoDB, S3, ElastiCache)
- 1.1.3 Serverless data processing pipelines (Kinesis Data Streams, Glue, Athena, Lambda)
- 1.1.4 Durable multi-step workflows (Step Functions, durable Lambda functions)
- 1.1.5 Cross-account and cross-Region event routing (event buses, forwarding)
- 1.1.6 Managed container orchestration for microservices (EKS, ECS, Fargate)
- 1.1.7 Service mesh for service-to-service traffic and observability (VPC Lattice, ECS Service Connect)
- 1.1.8 Container image security scans and lifecycle policies (ECR)
- 1.1.9 Auto scaling for serverless and containers (Lambda concurrency, HPA, Cluster Autoscaler, ECS service auto scaling, Application Auto Scaling)
- 1.1.10 Ingress patterns sized to usage (ALB, NLB, AWS Load Balancer Controller, API Gateway)
- 1.1.11 Edge architectures for latency (CloudFront Functions, Lambda@Edge)
- 1.1.12 Real-time with WebSocket and pub/sub (API Gateway WebSocket APIs)
- 1.1.13 Multi-tenant isolation (silo or pool, Cognito tenant context, row-level security, per-tenant encryption)

### 1.2 AI and ML in architectures (all AI)
- 1.2.1 GenAI integration incl. multi-account deployment (Bedrock) - AI
- 1.2.2 AI agents that use tools (Bedrock AgentCore, Bedrock Knowledge Bases) - AI
- 1.2.3 ML inference architectures (SageMaker AI endpoints) - AI
- 1.2.4 RAG: ingestion and retrieval strategies (Knowledge Bases with vector stores) - AI

### 1.3 Hybrid cloud integration
- 1.3.1 Redundant hybrid connectivity with failover (Direct Connect, VPN, Transit Gateway)
- 1.3.2 Data synchronization for hybrid workloads (DataSync, Storage Gateway, Transfer Family)
- 1.3.3 Modernizing legacy integrations with data transformation (API Gateway, Lambda, Amazon MQ)
- 1.3.4 Hybrid DNS (Resolver endpoints, private hosted zones, split-horizon, conditional forwarding)
- 1.3.5 Hybrid compute (EKS Anywhere, ECS Anywhere, Outposts, Local Zones)

### 1.4 Network architectures
- 1.4.1 Multi-VPC with hybrid and multi-account connectivity (VPC peering, PrivateLink)
- 1.4.2 Subnet strategy, IP address management, segmentation (VPC IPAM, public/private subnets)
- 1.4.3 Inspection, filtering, application-layer protection (Network Firewall, WAF, GWLB, security groups, NACLs, Flow Logs)
- 1.4.4 IPv6 adoption and dual-stack migration
- 1.4.5 Global traffic routing for multi-Region apps (Route 53 routing policies, Global Accelerator)

### 1.5 Data, storage, and databases
- 1.5.1 Data lake and lakehouse (S3, Lake Formation, Redshift Spectrum, Apache Iceberg)
- 1.5.2 Real-time and batch analytics pipelines (EMR, Redshift, MSK, AppFlow)
- 1.5.3 Choosing databases by access pattern, consistency, scale (RDS, Aurora, DynamoDB, Redshift)
- 1.5.4 Database scaling for HA (read replicas, Aurora Global Database, DynamoDB global tables, RDS Multi-AZ)
- 1.5.5 Storage by access pattern and performance (S3, EBS, EFS, FSx)
- 1.5.6 Caching strategies (ElastiCache, DAX)
- 1.5.7 Data catalogs and cross-account data sharing (Glue Data Catalog, Lake Formation, Clean Rooms)

## D2 Security, compliance, and governance (25%)

### 2.1 Identity security
- 2.1.1 Federation with standard protocols (IAM Identity Center, SAML 2.0, OIDC, SCIM)
- 2.1.2 App authentication and authorization (Cognito user pools and identity pools, OAuth 2.0, EKS Pod Identity)
- 2.1.3 Least privilege: cross-account access, temporary credentials (roles, policies, permissions boundaries, external IDs, session policies, ABAC)
- 2.1.4 Data perimeter and external access validation (IAM Access Analyzer, VPC endpoint policies, Verified Access)
- 2.1.5 Workload identity for hybrid and multi-cloud (IAM Roles Anywhere)

### 2.2 Encryption and key management
- 2.2.1 Encryption at rest with customer managed keys and automatic rotation (KMS)
- 2.2.2 Encryption in transit with certificate management (TLS 1.3, ACM, Private CA)
- 2.2.3 Dedicated HSMs for regulation (CloudHSM)
- 2.2.4 Post-quantum cryptography (KMS with ML-DSA, ML-KEM)

### 2.3 Multi-account governance and compliance
- 2.3.1 Org structure, guardrails, landing zones, account vending (Organizations, OUs, Control Tower, Account Factory)
- 2.3.2 Central logging and configuration, incl. AI invocations and responses (CloudTrail org trails, Config aggregation, GuardDuty, Security Lake, Security Hub, CloudWatch Logs) - partly AI
- 2.3.3 Cross-account resource sharing (RAM, Transit Gateway)
- 2.3.4 Policy enforcement with SCPs and RCPs
- 2.3.5 Automated compliance monitoring (Config rules, Security Hub CSPM)
- 2.3.6 Automated vulnerability scanning and patching (Inspector, Systems Manager Patch Manager)

### 2.4 Compliance architectures
- 2.4.1 Data protection (encryption, access control, audit logging)
- 2.4.2 Regulatory requirements such as data sovereignty
- 2.4.3 Audit trails for regulated workloads, incl. AI services - partly AI
- 2.4.4 Data residency (Region-specific deployments, transfer restrictions)
- 2.4.5 Compliance evidence and reporting (AWS Artifact)
- 2.4.6 Risk assessment (threat modeling, mitigations)

### 2.5 Security and responsible AI (all AI)
- 2.5.1 Content filtering and compliance controls for GenAI (Bedrock Guardrails) - AI
- 2.5.2 Access control for GenAI and agentic apps (AgentCore Identity) - AI
- 2.5.3 Human oversight with approval steps for AI operations (Step Functions) - AI

## D3 Cost-optimized architecture design (15%)

### 3.1 Pricing models
- 3.1.1 Purchase options by usage pattern (provisioned capacity, RIs, Savings Plans, Spot, On-Demand)
- 3.1.2 Cost-optimized designs (Graviton, Step Functions Standard vs Express, Lambda)
- 3.1.3 Rightsizing and scaling from metrics (Compute Optimizer, scheduled scaling, target tracking, Fargate Spot)
- 3.1.4 AI/ML cost: service tier, batching, caching (Bedrock, SageMaker AI) - AI

### 3.2 Data transfer and network cost
- 3.2.1 Content delivery, origin selection, caching, failover (CloudFront, Origin Shield)
- 3.2.2 Data transfer cost: private connectivity, Regional and inter-AZ/inter-Region patterns (VPC endpoints, NAT gateways, AZ-aware design)
- 3.2.3 Cost-aware multi-Region replication (S3 CRR, DynamoDB global tables)
- 3.2.4 Cost-effective network designs (Transit Gateway data processing, PrivateLink pricing)
- 3.2.5 AI data transfer cost, e.g. cross-Region inference routing - AI

### 3.3 Cost allocation and visibility
- 3.3.1 Tagging strategy for cost allocation
- 3.3.2 Cost reporting on detailed billing data (Cost Explorer, Cost and Usage Reports)
- 3.3.3 Policy-based tag enforcement (SCPs, Config rules, tag policies)
- 3.3.4 Chargeback and showback (cost categories, split cost allocation, Bedrock token usage) - partly AI
- 3.3.5 Budgets and anomaly detection (AWS Budgets, Cost Anomaly Detection)

### 3.4 Storage and database cost
- 3.4.1 Storage tiering and lifecycle (S3 Intelligent-Tiering, lifecycle, Glacier classes, EFS lifecycle)
- 3.4.2 Block storage cost (EBS gp3, gp2, Provisioned IOPS)
- 3.4.3 Database cost: capacity modes and reservations (DynamoDB modes, RDS RIs, Aurora Serverless, Aurora I/O-Optimized, Database Savings Plans)
- 3.4.4 Backup and DR with cost-optimized retention (AWS Backup, Data Lifecycle Manager)
- 3.4.5 Cost-effective observability (log filtering, metric aggregation, retention)

## D4 Resilience, migration, and business continuity (15%)

### 4.1 Migration strategies
- 4.1.1 Discovery and portfolio assessment, dependency mapping, migration waves
- 4.1.2 Rehosting (AWS Transform MGN, AWS Transform)
- 4.1.3 Database and data migration (DMS, DataSync)
- 4.1.4 Replatforming to managed services (RDS, Aurora, ECS, Lambda)
- 4.1.5 Refactoring: microservices, serverless, incremental patterns (strangler fig)
- 4.1.6 Modernizing legacy workloads incl. mainframes

### 4.2 Disaster recovery
- 4.2.1 DR to meet RTO, RPO and cost
- 4.2.2 Continuous replication for fast recovery (Elastic Disaster Recovery)
- 4.2.3 DR assessment and recovery procedures (Resilience Hub, Systems Manager runbooks)
- 4.2.4 Multi-Region DR with replication and failover (Route 53 health checks, Global Accelerator, Application Recovery Controller)
- 4.2.5 DR testing and validation (Resilience Hub)
- 4.2.6 Multi-cluster container HA and DR (EKS, ECS)

### 4.3 Business continuity and resilience
- 4.3.1 Central backup governance and cross-account backup policies (AWS Backup)
- 4.3.2 Failover tests and measured recovery times (Fault Injection Service, Route 53 health checks)
- 4.3.3 Redundancy, fault tolerance, self-healing
- 4.3.4 Ransomware and accidental-deletion protection (S3 Object Lock, EBS snapshot lock, Backup Vault Lock)
- 4.3.5 Chaos engineering (FIS experiment templates, steady-state hypotheses)

## D5 Operational excellence and automation (20%)

### 5.1 Infrastructure as code
- 5.1.1 Declarative and imperative IaC (CloudFormation, CDK)
- 5.1.2 Policy as code: proactive validation, enforcement, drift remediation (CloudFormation Hooks, CDK aspects, Config rules, SCPs)
- 5.1.3 Secrets in IaC (Secrets Manager, Parameter Store)
- 5.1.4 Multi-account and multi-Region deployments (StackSets)

### 5.2 CI/CD and DevSecOps
- 5.2.1 Build and deploy pipelines (CodePipeline, CodeBuild, CodeDeploy, CodeCommit)
- 5.2.2 Pipeline security scanning and artifact signing (Inspector, ECR image scanning)
- 5.2.3 Multi-account and multi-Region pipelines with role delegation and artifact promotion
- 5.2.4 Evaluating AI/ML apps and validating outputs (Bedrock Evaluations) - AI
- 5.2.5 Deployment strategies with rollback (blue/green, canary, rolling)

### 5.3 Observability and monitoring
- 5.3.1 Metrics, logs, traces with standard instrumentation (CloudWatch, X-Ray, ADOT)
- 5.3.2 Container monitoring (ECS, EKS with Container Insights)
- 5.3.3 Multi-account log aggregation with cross-account subscriptions and archives (CloudWatch Logs subscriptions, S3 archive tiers)
- 5.3.4 Alerting (CloudWatch alarms, SNS, Systems Manager)
- 5.3.5 AI/ML metrics: model and agent performance, inference latency, drift - AI
- 5.3.6 User-experience monitoring (CloudWatch Synthetics, CloudWatch RUM)
- 5.3.7 SLOs with measurable indicators and alerts (CloudWatch, Application Signals)

### 5.4 Operational automation and resilient systems
- 5.4.1 Health monitoring, capacity planning, operational responses (CloudWatch alarms, EventBridge, Systems Manager, Service Quotas)
- 5.4.2 Controlled remediation with safety limits (circuit breakers, rate limits, bulkheads, retries with exponential backoff)
- 5.4.3 Metric-based and scheduled scaling (target tracking, predictive scaling)
- 5.4.4 Automated recovery with health checks and replacement (Auto Scaling health checks, ECS task replacement, Lambda retries)
- 5.4.5 Automated runbooks and incident response (patching, remediation, scaling)

---

## In-scope services (105 entries in the official list)

Analytics: AppFlow, Athena, EMR, Kinesis Data Streams, MSK, OpenSearch Service, QuickSight, Redshift, Clean Rooms, Glue, Lake Formation.
Application integration: EventBridge, Amazon MQ, SNS, SQS, Step Functions.
Cloud financial management: Budgets, Cost and Usage Report, Cost Categories, Cost Explorer, Reserved Instances, Savings Plans.
Compute: EC2, Application Auto Scaling, Elastic Beanstalk, Fargate, Lambda, Local Zones, Outposts.
Containers: ECR, ECS, EKS.
Database: Aurora, DocumentDB, DynamoDB, ElastiCache, Keyspaces, MemoryDB, Neptune, RDS, Timestream.
Developer tools: CDK, CloudFormation, CodeBuild, CodeCommit, CodeDeploy, CodePipeline, AWS Distro for OpenTelemetry, X-Ray.
ML and AI: Bedrock, SageMaker AI.
Management and governance: CloudWatch, CloudTrail, Compute Optimizer, Config, Control Tower, Organizations, Resilience Hub, RAM, Service Quotas, Systems Manager.
Migration and transfer: AWS Transform MGN, Data Transfer Terminal, DMS, DataSync, SCT, Storage Gateway, Transfer Family, AWS Transform.
Networking: API Gateway, CloudFront, Route 53, VPC, VPC Lattice, Cloud WAN, Direct Connect, Global Accelerator, Network Firewall, PrivateLink, Transit Gateway, VPN, Elastic Load Balancing.
Security: Cognito, GuardDuty, Inspector, Security Lake, Verified Permissions, ACM, CloudHSM, Directory Service, IAM, KMS, Secrets Manager, Security Hub, Shield, Verified Access, WAF.
Storage: Data Lifecycle Manager, EBS, EFS, FSx, S3, AWS Backup, Elastic Disaster Recovery.
Testing and resilience: Fault Injection Service.

Named in skill text but not in the list (treat as in scope): IAM Identity Center, Bedrock AgentCore, Bedrock Knowledge Bases, Bedrock Guardrails, Bedrock Evaluations, AWS Private CA, AWS Artifact, Application Recovery Controller, Security Hub CSPM, EKS Anywhere, ECS Anywhere, AWS Load Balancer Controller, ECS Service Connect, CloudFront Functions, Lambda@Edge, CloudFront Origin Shield, CloudWatch Synthetics, RUM, Application Signals, Container Insights, CloudFormation Hooks and StackSets, CDK aspects, Parameter Store, Patch Manager, IAM Access Analyzer, IAM Roles Anywhere, EKS Pod Identity, VPC IPAM, Gateway Load Balancer, Route 53 Resolver, S3 Object Lock, EBS snapshot lock, Backup Vault Lock, tag policies, split cost allocation, Cost Anomaly Detection, Apache Iceberg, Redshift Spectrum, Glue Data Catalog, DAX, Graviton, Fargate Spot, Aurora Serverless, Aurora I/O-Optimized, Database Savings Plans.

## Out of scope (official list)
Managed Blockchain, Lightsail, RDS Custom for Oracle, Device Farm, GameLift, Comprehend Medical, Transcribe Medical, DeepComposer, DeepRacer, IVS, Elemental MediaConvert, Elemental MediaLive, Braket, Ground Station.
Out-of-scope job tasks: in-depth OS knowledge, model training/fine-tuning/data science, security forensics and threat investigation, writing and debugging application code.

## On the C02 list but not on the C03 list
Named by AWS as removed: all IoT services, AppStream 2.0, WorkSpaces, Elastic Transcoder, Kinesis Video Streams, the individual AI services (Comprehend, Fraud Detector, Kendra, Lex, Personalize, Polly, Rekognition, Textract, Transcribe, Translate), CodeGuru, Lightsail, Managed Blockchain, Pinpoint, SES, Amplify, App Runner, Batch, CodeArtifact, Data Exchange, Device Farm, Health Dashboard, License Manager, Proton, Service Catalog, Wavelength.

Also missing from the C03 list without being named (found by comparing the two lists): Data Firehose, Managed Service for Apache Flink, AppSync, ECS Anywhere and EKS Anywhere (still named in skill 1.3.5), EKS Distro, Managed Grafana, Managed Service for Prometheus, Trusted Advisor, Well-Architected Tool, Application Discovery Service, Migration Hub, Snow Family, Artifact (still named in skill 2.4.5), Audit Manager, Detective, Firewall Manager, IAM Identity Center (still named in skill 2.1.1), Macie, STS (part of IAM), S3 Glacier as a separate entry (Glacier storage classes are in skill 3.4.1).
AWS says concepts missing from the blueprint text can still be implied by other skills. The guide gives these one line each, marked as low priority.
