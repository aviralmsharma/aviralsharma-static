# 12c - Deep dive C: data for agents (storage, residency, privacy, guardrails)

Checked 2026-12-22 on primary sources with web_fetch. Tags: [V] read today on the primary source named; [S] secondary or inferred from a primary page's example; [U] not verified (left out of the page or labelled). Facts already [V] in research/01, 02, 05, 06, 11-day6-verify and 11-day7-verify are reused with their tags and not repeated here unless re-read.

## Sources (short ids)
- BDP https://docs.aws.amazon.com/bedrock/latest/userguide/data-protection.html
- BRET https://docs.aws.amazon.com/bedrock/latest/userguide/data-retention.html
- BABU https://docs.aws.amazon.com/bedrock/latest/userguide/abuse-detection.html
- BENC https://docs.aws.amazon.com/bedrock/latest/userguide/data-encryption.html
- CRIS https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html
- GEO https://docs.aws.amazon.com/bedrock/latest/userguide/geographic-cross-region-inference.html
- GLO https://docs.aws.amazon.com/bedrock/latest/userguide/global-cross-region-inference.html
- MIL https://docs.aws.amazon.com/bedrock/latest/userguide/model-invocation-logging.html
- GR https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html
- GRH https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-how.html
- GRT https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-tiers.html
- GRS https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-sensitive-filters.html
- GRX https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-cross-region.html
- GRE https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-enforcements.html
- GRC https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-contextual-grounding-check.html
- GRA https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-automated-reasoning-checks.html
- GRI https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-use-independent-api.html
- PR https://aws.amazon.com/bedrock/pricing/ (static text and pricing examples only; tables render by script)
- BCV https://docs.aws.amazon.com/bedrock/latest/userguide/compliance-validation.html
- HIP https://aws.amazon.com/compliance/hipaa-eligible-services-reference/ (Last Updated: December 14, 2026)
- ACDP https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/data-protection.html
- ACENC https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/data-encryption.html
- ACCRIS https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/cross-region-inference.html
- ACCV https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/compliance-validation.html
- ACMEM https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory-create-a-memory-store.html
- ACDMR https://docs.aws.amazon.com/bedrock-agentcore/latest/APIReference/API_DeleteMemoryRecord.html
- ACDEV https://docs.aws.amazon.com/bedrock-agentcore/latest/APIReference/API_DeleteEvent.html
- WN3P https://aws.amazon.com/about-aws/whats-new/2026/12/agentcore-policy-3-p-guardrails/
- S3V https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors.html
- S3VL https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors-limitations.html
- AOSS https://docs.aws.amazon.com/opensearch-service/latest/developerguide/serverless-vector-search.html
- APG https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/AuroraPostgreSQL.VectorDB.html
- MDB https://docs.aws.amazon.com/memorydb/latest/devguide/vector-search.html
- EC https://aws.amazon.com/elasticache/features/ (docs pages for ElastiCache vector search returned no readable content)
- DDB https://docs.aws.amazon.com/documentdb/latest/developerguide/vector-search.html
- NA https://docs.aws.amazon.com/neptune-analytics/latest/userguide/vector-similarity.html
- TTL https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/TTL.html
- DSQL https://docs.aws.amazon.com/aurora-dsql/latest/userguide/what-is-aurora-dsql.html
- NEMO https://docs.nvidia.com/nemo/guardrails/latest/index.html
- LG4 https://huggingface.co/meta-llama/Llama-Guard-4-12B
- PG2 https://dev.meta.ai/llama/docs/model-cards-and-prompt-formats/prompt-guard/
- MA https://docs.cloud.google.com/security-command-center/docs/model-armor-overview
- ACS https://learn.microsoft.com/en-us/azure/ai-services/content-safety/overview (updated 2026-12-14)
- LLG https://docs.litellm.ai/docs/proxy/guardrails/quick_start (last_updated 2026-12-21)
- PKG https://portkey.ai/docs/product/guardrails

## 1. Bedrock data protection [V BDP, BENC]
- Shared responsibility model applies. Recommendations: MFA, TLS (Bedrock requires TLS 1.2, recommends TLS 1.3), CloudTrail, AWS encryption, Amazon Macie for sensitive data in S3, FIPS 140-3 endpoints if required.
- Do not put confidential data (for example customer emails) in tags or free-form Name fields: they may be used for billing or diagnostic logs.
- Model Deployment Account: one per model provider per Region, owned and operated by the Bedrock service team. Model providers have no access to those accounts, so they have no access to Bedrock logs or to customer prompts and completions.
- If an Amazon Bedrock gateway routes a request to a third-party endpoint, the prompt and response leave AWS and the provider's terms and retention apply; a failover rule can send traffic to a third-party endpoint even when Bedrock is primary.
- Encryption in transit: TLS 1.2 within AWS. At rest: custom models encrypted. KMS keys can be used for: model customization jobs and custom models (`customModelKmsKeyId`), Bedrock Agents (`customerEncryptionKeyArn`), knowledge base data source ingestion jobs (`kmsKeyArn` on CreateDataSource/UpdateDataSource), OpenSearch vector stores, model evaluation jobs (`customerEncryptionKeyId`); via S3 SSE-KMS (training data, KB data sources); via Secrets Manager (credentials for third-party vector stores).
- "No training on customer data" wording: not found on the pages read (BDP, BRET, Bedrock FAQ and security pages had no match for "train") [U]. The page uses the verified wording (providers have no access; Bedrock doesn't share content with providers under any mode) and labels the training statement as one to read in the AWS service terms. Ergo is "never used for training" [V research/05 E1].

## 2. Data retention modes [V BRET, BABU]
- Configured per Region at account or project level; enforced on Messages, Chat Completions, Responses APIs and InvokeModel/Converse on bedrock-runtime. bedrock-runtime and bedrock-mantle keep separate settings.
- Modes: `none` (zero data retention; except CSAM handling per AWS Service Terms; a model that requires retention is unavailable unless a trusted access program such as OpenAI ZDR makes none available), `default` (the model's policy applies; AWS may retain for abuse detection; provider does not receive), `aws_review` (AWS may retain for automated or human review inside the AWS boundary; provider does not review or receive), `provider_data_share` (legacy; Bedrock does not share content with providers anyway), `inherit` (defer to broader scope; default for new accounts and projects).
- "Amazon Bedrock doesn't share your content with model providers under any mode."
- Ordering: none < default < aws_review < provider_data_share. A model is available when the effective mode is at or above its requirement. The mode is the most retention you allow; it does not make models that need no retention start retaining.
- Effective mode = first non-inherit value of project -> account -> model default.
- CLI: `aws bedrock put-account-data-retention --mode aws_review --region us-east-1`; `aws bedrock get-account-data-retention`; `aws bedrock update-project --project-identifier ... --data-retention mode=aws_review`. No console UI at launch.
- Models requiring human review (allowed_modes aws_review, provider_data_share): Claude Fable 5, 5.1, 5.2 and Claude Opus 5.6. Under none/default they are unavailable (ValidationException on bedrock-runtime). ZDR-approved accounts can use none/default.
- Abuse detection (BABU): for Fable 5/5.1/5.2, Opus 5.6 and CVP models Bedrock retains all traffic (except ZDR-approved accounts) up to 30 days for automated offline abuse detection; classifier-flagged traffic may get human review by AWS. For OpenAI models other than the gpt-oss and Safeguard models, classifier-flagged traffic is retained up to 30 days; eligible customers can turn on ZDR (OpenAI ZDR, preview). GPT-6 Cyber requires retention (30 days); PSP can store it in the customer's S3 bucket. Retained data is stored and processed by AWS and not shared with providers. Bedrock uses a zero operator access (ZOA) data security model subject to these rules.
- Geographic CRIS: "To the extent we store data for abuse detection, your input prompts and output results will be stored in the destination region." [V GEO]
- ZDR for Claude: contact the AWS account manager; evaluated per account and model with Anthropic; EFS-eligible accounts can get ZDR for certain Claude models. OpenAI ZDR: opt in via the trusted access program API; one opt-in covers all supported models, both endpoints, all commercial Regions where programs exist; not in GovCloud.
- Enforce with IAM/SCP: condition keys `bedrock:DataRetentionMode` and `bedrock-mantle:DataRetentionMode` on PutAccountDataRetention, CreateProject, UpdateProject. Example SCP denies any mode other than none (with a Null condition so renames still work). This also blocks models that require retention.

## 3. Cross-Region inference [V CRIS, GEO, GLO]
- Geographic profiles stay within the geography (examples US, EU, APAC); prefixes named on GEO: us, eu, apac, in. Other prefixes ca., au., jp. come from model cards [V research/05 A5 Haiku 5.5].
- Global: any supported commercial Region; about 10% cheaper on input and output tokens; price follows the source Region; CloudWatch and CloudTrail log in the source Region.
- Comparison table: SCP requirement Geographic = allow all destination Regions in the profile; Global = allow `aws:RequestedRegion` "unspecified".
- Data stays on the AWS network, encrypted in transit between Regions. CRIS can route to Regions not enabled in the account. CloudTrail `additionalEventData.inferenceRegion` shows where requests were processed. No routing fee. Inference profiles don't support Provisioned Throughput.
- Prompts and outputs may move outside the source Region; abuse-detection storage, when it applies, is in the destination Region.
- IAM for geographic: profile ARN + foundation model ARN in source and every destination Region (with `bedrock:InferenceProfileArn` condition). Global: three parts, including the region-less `arn:aws:bedrock:::foundation-model/<id>` with `aws:RequestedRegion` = unspecified.
- SCP to disable global CRIS: Deny `bedrock:*` when `aws:RequestedRegion` = unspecified and `bedrock:InferenceProfileArn` ArnLike `arn:aws:bedrock:*:*:inference-profile/global.*`. A Region-name deny does not catch global (the global FM evaluation carries "unspecified"). `bedrock:InferenceProfileArn` can exempt CRIS in a Region-deny SCP but cannot bypass the restriction on the originating call. Control Tower: don't hand-edit managed SCPs; use its mechanisms (blog linked on GLO).
- Global quotas are managed in the source Region; "over 20 supported source Regions".

## 4. AgentCore data protection [V ACDP, ACENC, ACCRIS, ACCV, ACMEM, ACDMR, ACDEV]
- AgentCore stores data at rest in DynamoDB and S3, encrypted by default with AWS owned keys. Not encrypted by default: gateway names, gateway target names, gateway tool names, gateway CloudWatch logs.
- Customer-managed KMS keys: Memories and Gateways. Memory: the service still encrypts with a service key even without a CMK. (Memory event metadata is not CMK-encrypted [V research/02 MEMT].)
- Gateway: tool definitions and service details may contain PII; data in DynamoDB and S3 encrypted with service key or CMK; customer content not used to provide and maintain the service; metrics and logs in CloudWatch.
- In transit: TLS 1.2 or higher between customers, AgentCore and downstream dependencies.
- Cross-region inference inside AgentCore: Memory (extraction), Policy and Evaluations route model inference within the geography; data stays stored in the primary Region but prompts and outputs may move. Exceptions using GLOBAL CRIS: Policy from ap-south-2, ap-southeast-5, ap-southeast-7, ca-central-1, sa-east-1; Evaluations from ap-south-2, ap-southeast-5, ap-south-1, ap-northeast-2, ap-southeast-1, ap-southeast-7, and sa-east-1 from 2026-12-14. GovCloud never leaves its partition. CloudWatch and CloudTrail logs do NOT specify the Region where AgentCore inference occurs. To avoid CRIS in Memory, use a built-in with overrides strategy (your model choice); for Evaluations, custom evaluators. No extra cost.
- Memory Region mapping example: eu-central-1/eu-north-1/eu-west-1/eu-west-3 -> those plus eu-south-1, eu-south-2; ap-northeast-1 -> ap-northeast-1, ap-northeast-3; ca-central-1 -> ca-central-1 plus three US Regions.
- Compliance: AgentCore is HIPAA eligible, FedRAMP (Class C and D), SOC 2, ISO 27001/27017/27018/27701/22301/20000-1/9001, CSA STAR. Internal assessments for BIO, C5, CISPE, ENS High, FINMA, HITRUST, IRAP, ISMAP, PCI and others, audits next cycle. HIP list (Dec 14, 2026) includes Amazon Bedrock, Amazon Bedrock AgentCore, Aurora, CloudTrail, CloudWatch Logs, Cognito, Comprehend, Comprehend Medical. Bedrock compliance page: new AWS sign-up experience "is not designed for regulated workloads" (sign up for AWS advanced or activate advanced features).
- Memory: event retention up to 365 days (CLI 3-365, default 30 days in the wizard); `eventExpiryDuration` fixed per event at write time; long-term record TTL `recordExpiryDurationDays` (minimum 31 days) per strategy in `recordExpirySpecification`; without it records do not expire; strategies SEMANTIC, SUMMARIZATION, USER_PREFERENCE, EPISODIC.
- Erasure APIs: DeleteEvent (`DELETE /memories/{memoryId}/actor/{actorId}/sessions/{sessionId}/events/{eventId}`) and DeleteMemoryRecord (`DELETE /memories/{memoryId}/memoryRecords/{memoryRecordId}?namespace=`), both "permanently removed".
- Runtime: one microVM per session, terminated and memory sanitized at session end [V research/01]. Session storage 14-day retention [V research/01].

## 5. Model invocation logging [V MIL]
- Off by default. Collects full request data, response data and metadata for Converse, ConverseStream, InvokeModel, InvokeModelWithResponseStream (and OpenAI-compatible APIs on bedrock-runtime); not bedrock-mantle. Destinations: CloudWatch Logs and S3, same account and Region only. Logs are kept until the logging configuration is deleted (set your own retention). Converse image and document data goes to S3 when image logging is on. Bucket policy grants bedrock.amazonaws.com s3:PutObject with SourceAccount/SourceArn conditions; SSE-KMS optional.

## 6. Guardrails [V GR, GRH, GRT, GRS, GRX, GRE, GRC, GRA, GRI, PR]
- Policies: content filters (Hate, Insults, Sexual, Violence, Misconduct, Prompt Attack; text or image content), denied topics, word filters (case-insensitive whole-word/phrase; profanity list), sensitive information filters (probabilistic PII, custom regex; Block or Mask with `{NAME}`, `{EMAIL}`), contextual grounding checks (grounding and relevance), Automated Reasoning checks. Evaluates user inputs and model responses, excluding reasoning content blocks.
- Embedding, reranking and image generation models don't support guardrails. Usable with Bedrock Agents and Knowledge Bases.
- Flow: input evaluated in parallel for each policy; if intervened, blocked message returned and FM inference discarded; else response evaluated; block or mask; else returned unchanged.
- Charges: only configured policies. Input blocked -> charged for guardrail evaluation, no FM charge. Response blocked -> charged for input and response evaluation plus FM inference.
- Prices (pricing-page examples, us, Dec 2026): content filters $0.15 and denied topics $0.15 per 1,000 text units; sensitive information filter $0.10 per 1,000 text units; Automated Reasoning checks $0.17 per 1,000 text units. A text unit is up to 1,000 characters (5,600 characters = 6 units). Same price for Standard and Classic. Contextual grounding text units = source + query + response characters. The pricing page also names an `InvokeGuardrailChecks` API that lets prompt attack be priced separately [V PR text]; not used on the page (no user-guide page read for it) [U detail].
- Tiers: Standard vs Classic for content filters, prompt attacks, denied topics, contextual grounding. Standard: more languages, code elements (comments, variable/function names, string literals), denied-topic definition up to 1,000 characters (Classic 200), prompt leakage detection, requires cross-Region inference (guardrail profile). Classic: English, French, Spanish; no CRIS. Contextual grounding Standard tier only in 11 Regions; elsewhere validation error. Default tier is Classic.
- Cross-Region guardrail inference: guardrail profile (system-defined resource) set on Create/UpdateGuardrail; routes within the geography; config stays in the primary Region; no additional cost.
- Sensitive information filter does NOT evaluate tool call arguments (`toolUse.input`), tool results (`toolResult`) or tool definitions. Works on natural language and code.
- Contextual grounding: grounding (factual vs source) and relevance (answers the query) scores with thresholds; max 100,000 chars source, 1,000 query, 5,000 response; streaming may return an irrelevant response that is flagged only after streaming. Multiple grounding_source tags are combined.
- Automated Reasoning: formal logic against policy rules; detects contradictions, highlights unstated assumptions, explanations; does NOT protect against prompt injection, does not evaluate encoded/obfuscated text (whole submission may be skipped), no off-topic detection.
- ApplyGuardrail: evaluate any text without invoking a model; `source` INPUT or OUTPUT; returns `action` GUARDRAIL_INTERVENED or NONE, masked or blocked `output`, `assessments`, and `usage` per policy units.
- ApplyGuardrail API reference [V https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_ApplyGuardrail.html]: request `content`, `source` (INPUT | OUTPUT, required), `outputScope` (INTERVENTIONS | FULL; FULL not for word filters or regex); response `action` (NONE | GUARDRAIL_INTERVENED), `actionReason`, `assessments` (with `appliedGuardrailDetails.guardrailOrigin` and `guardrailOwnership`), `guardrailCoverage` (images, textCharacters guarded/total), `outputs` (array of text), `usage` (including automatedReasoningPolicyUnits, contentPolicyImageUnits, sensitiveInformationPolicyFreeUnits). The user-guide snippet shows `output`; the API reference field is `outputs`.
- Input tagging evaluates only part of a prompt; SDK only, not in the console.
- Enforcements: AWS Organizations Amazon Bedrock policies apply a guardrail to all model invocations across OUs/accounts; account-level enforcement also exists; org and application guardrails combine with the most restrictive control winning; Bedrock policies are declarative (inheritance operators resolve one effective policy, not a union of every attachment); check with DescribeEffectivePolicy.
- Stateful guardrails (gated preview) [V research/05 B1].

## 7. Vector stores [V unless noted]
- S3 Vectors (S3V, S3VL): vector buckets and indexes; similarity, full-text and hybrid search; sub-second for infrequent queries, as low as 100 ms for frequent; strongly consistent writes; access via S3 bucket and IAM policies. Limits: 10,000 vector buckets per Region per account, 10,000 indexes per bucket, up to 2 billion vectors per index, 1-4,096 dimensions, metadata up to 100 KB (ENHANCED) or 40 KB (CLASSIC) per vector, filterable metadata 40 KB (ENHANCED) / 2 KB (CLASSIC), 50 metadata keys, 10 non-filterable keys, 10 full-text keys, PutVectors 500 vectors per call, QueryVectors top-K up to 10,000, up to 1,000 Put+Delete requests per second per index. With Bedrock KBs: 1 KB custom metadata, 35 keys, float32, cosine/Euclidean [V 11-day6-verify KBV].
- OpenSearch Serverless vector search collections (AOSS): k-NN plugin; full-text search, filtering, aggregations, geospatial, nested queries; Euclidean, cosine, dot product; up to 16,000 dimensions. NextGen collections: scale to zero when idle, 32x compression by default (1x-32x), GPU index build acceleration, 5 s refresh interval.
- Aurora PostgreSQL pgvector (APG): pgvector 0.5.0+ (HNSW) on Aurora PostgreSQL 16+, 15.4+, 14.9+, 13.12+; as a Bedrock KB needs RDS Data API and a Secrets Manager secret; HNSW index with vector_cosine_ops, ef_construction 256 recommended on 0.6.0+; GIN index on to_tsvector for text and on custom_metadata. RDS for PostgreSQL ships the pgvector extension (0.8.x in recent engine versions, for example 0.8.6 in the newest column of the extensions table) [V https://docs.aws.amazon.com/AmazonRDS/latest/PostgreSQLReleaseNotes/postgresql-extensions.html].
- MemoryDB vector search (MDB): all MemoryDB Regions; "ideal where peak performance and scale are most important"; Valkey or Redis OSS API.
- ElastiCache for Valkey vector search (EC): latency as low as microseconds, HNSW and FLAT, Euclidean/cosine/inner product, hybrid with tag and numeric filters, semantic cache use case (recall up to 99%), conversational memory use case.
- DocumentDB (DDB): vector search on DocumentDB 5.0 instance-based clusters; HNSW and IVFFlat; euclidean, cosine, dotProduct; without an index, exact search.
- Neptune Analytics (NA): vector similarity search on graph nodes; GraphRAG store for Bedrock KBs [V 11-day6-verify KBV].
- Bedrock KB customer-managed stores: OpenSearch Serverless, OpenSearch managed clusters, S3 Vectors, Aurora, Neptune Analytics, Pinecone, Redis Enterprise Cloud, MongoDB Atlas; Managed KB index storage $5.00 per GB-month, Retrieve $1.00 per 1,000 calls, Agentic Retrieve $4.00 per 1,000 + $1.00 per 1,000 underlying Retrieve calls, managed parser/embeddings/reranker $0 [V PR].
- Per-store prices other than Managed KB: not read (S3, OpenSearch, Aurora pricing pages) [U]; the page compares cost models qualitatively.

## 8. Operational stores [V TTL, DSQL, EC]
- DynamoDB TTL deletes expired items "within a few days" of expiry without consuming write throughput; expired items may still be read until deleted (filter them); deletes go to Streams as service deletions; global tables replicate TTL deletes.
- Aurora DSQL: serverless distributed relational, PostgreSQL-compatible (PG 16), active-active, 99.99% single-Region and 99.999% multi-Region availability, ACID with snapshot isolation, multi-Region peered clusters with a witness Region.
- ElastiCache: Serverless always encrypts at rest and in transit; KMS CMKs; IAM auth; compliance programs include HIPAA, PCI, SOC, FedRAMP.
- CloudWatch Logs: no API to delete one log event; deletion is by retention policy, log stream or log group [S: from the API set known to the author; not re-read today].

## 9. Guardrails beyond Bedrock [V]
- AgentCore Policy third-party guardrails (WN3P, GA, Dec 2026): Check Point Lakera Guard, Netskope AI Guardrails, Rubrik Agent Cloud, SentinelOne Prompt Security, Zscaler AI Guard; CrowdStrike coming soon. Bring your own license and credentials; choose detectors or a provider profile; provider returns a detection result and AgentCore policy decides; enforcement outside agent code; combine with Bedrock Guardrails; results, provider latency, errors and decisions in AgentCore observability and CloudWatch; all Policy Regions except GovCloud.
- NVIDIA NeMo Guardrails (NEMO): open-source Python library (PyPI nemoguardrails) plus a microservice container (Kubernetes with Helm); YAML + Colang; rails at configured points; input, output, retrieved content and tool-call checks; latest docs version v0.25.0 listed.
- Llama Guard 4 (LG4): 12B multimodal safety classifier pruned from Llama 4 Scout; classifies prompts and responses; MLCommons hazard taxonomy S1-S13 plus S14 Code Interpreter Abuse.
- Llama Prompt Guard 2 (PG2): BERT classifiers, 86M (multilingual) and 22M (English); labels benign or malicious; detects prompt injection and jailbreaks.
- Google Model Armor (MA): screens prompts and responses; templates with confidence thresholds; prompt injection/jailbreak, harmful content, PII via Sensitive Data Protection, documents (PDF), images; works for AI in Google Cloud or other clouds.
- Azure AI Content Safety (ACS): Prompt Shields, Groundedness detection (preview), protected material detection, task adherence API for agents' tool use; usable in Microsoft Foundry or standalone.
- LiteLLM (LLG): guardrails in config.yaml; modes pre_call, post_call, during_call, logging_only; providers include Presidio PII masking, Lakera, Aporia, Pillar via a generic guardrail API; default_on.
- Portkey (PKG): 20+ deterministic checks (regex, JSON schema, contains code) and LLM-based checks; partner integrations (Aporia, SydeLabs, Pillar); each guardrail validates input or output, and only the last message in the request.

## 10. Left out or labelled
- "Bedrock does not use your data to train models": not on the pages read [U]; page labels it.
- Per-GB prices of S3 Vectors, OpenSearch Serverless OCU, Aurora: not read [U]; qualitative only.
- ElastiCache vector search limits (dimensions, index types per engine version): docs pages unreadable [U]; only the features page facts are used.
- InvokeGuardrailChecks API details [U].
- Guardrail word filter and regex prices [U]; the page says "see the pricing page".
- GDPR article numbers are general knowledge (Art. 5(1)(c) data minimisation, Art. 17 erasure) [S]; the page points to the AWS GDPR Center linked from BDP and says "ask your DPO".
