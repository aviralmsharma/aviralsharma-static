/* Deep dive C (day 11) glossary and acronym additions (loaded on every page). */
Object.assign(GLOSS, {
  pgvector:{t:'pgvector', d:'Open-source PostgreSQL extension that adds a vector column type and HNSW and IVFFlat indexes. Aurora PostgreSQL needs 0.5.0 or later for HNSW and as a Bedrock knowledge base; RDS for PostgreSQL ships 0.8.x.', s:'d11s2'},
  hnsw:{t:'HNSW index', d:'Hierarchical Navigable Small World: a multi-layer graph index for approximate nearest-neighbour search. Slower to build than IVFFlat, better query speed and recall, no training step. Used by pgvector, DocumentDB, OpenSearch, Valkey and MemoryDB.', s:'d11s2'},
  hybridsrch:{t:'Hybrid search', d:'One query that combines keyword (full-text) matching with vector similarity, so exact IDs and names are found as well as paraphrases. Always on in a Managed Knowledge Base; available in OpenSearch, S3 Vectors (full-text keys) and PostgreSQL (GIN full-text plus pgvector).', s:'d11s2'},
  dsql:{t:'Amazon Aurora DSQL', d:'Serverless, distributed, PostgreSQL 16 compatible relational database with active-active multi-Region clusters, ACID transactions with snapshot isolation, and 99.99% single-Region / 99.999% multi-Region availability.', s:'d11s3'},
  retmode:{t:'Bedrock data retention mode', d:'Per-Region setting on the account or a project: none (zero data retention), default (each model\'s policy), aws_review (AWS may retain for automated or human review), legacy provider_data_share, or inherit. Effective mode = first non-inherit value of project, account, model default.', s:'d11s5'},
  zdr:{t:'Zero data retention (ZDR)', d:'No inputs or outputs written to durable storage. On Bedrock: mode none, plus approval for models that otherwise require retention (Claude via the AWS account team, OpenAI via the OpenAI ZDR trusted access program, preview).', s:'d11s5'},
  mdacct:{t:'Model deployment account', d:'An AWS account per model provider per Region, owned and operated by the Bedrock team, where provider models run. Providers have no access to it, so they never see Bedrock logs, prompts or completions.', s:'d11s5'},
  invlog:{t:'Model invocation logging', d:'Optional Bedrock feature (off by default) that writes full requests, responses and metadata of bedrock-runtime calls to CloudWatch Logs or S3 in the same account and Region, kept until you delete the configuration. Holds raw prompts: protect it.', s:'d11s5'},
  datamin:{t:'Data minimisation', d:'Privacy principle (GDPR and others): process only the personal data a purpose needs. For agents: pass ids not records to tools, mask PII before logs, scope what memory extracts.', s:'d11s6'},
  erasure:{t:'Right to erasure', d:'A person\'s right (GDPR) to have their personal data deleted. For an agent it means deleting from every store: memory events and records, knowledge bases, tables, files and all versions, logs by retention.', s:'d11s6'},
  ctxground:{t:'Contextual grounding check', d:'Bedrock Guardrails policy that scores a response for grounding (supported by the reference source) and relevance (answers the query) against thresholds you set. Limits: 100,000 characters of source, 1,000 of query, 5,000 of response.', s:'d11s7'},
  autoreason:{t:'Automated Reasoning checks', d:'Bedrock Guardrails policy that validates claims in a response against formal rules built from your policy document, reporting contradictions and unstated assumptions. No injection or off-topic detection.', s:'d11s7'},
  applyguard:{t:'ApplyGuardrail API', d:'bedrock-runtime operation that evaluates any text against a guardrail version without calling a model. source INPUT or OUTPUT; returns action (NONE or GUARDRAIL_INTERVENED), outputs (masked or blocked text), assessments and usage units.', s:'d11s7'},
  grprofile:{t:'Guardrail profile', d:'System-defined resource that lets a guardrail run its evaluation through cross-Region inference within the geography. Required for the Standard tier; the guardrail configuration stays in its primary Region; no extra cost.', s:'d11s7'}
});
ABBR_EXTRA.push({
  'HNSW':'Hierarchical Navigable Small World - a graph index for approximate nearest-neighbour vector search.',
  'DSQL':'Aurora DSQL - AWS serverless distributed SQL database, PostgreSQL compatible.',
  'GIN':'Generalized Inverted Index - the PostgreSQL index type used for full-text search and JSONB.',
  'BAA':'Business Associate Addendum - the HIPAA agreement a covered entity signs with AWS.',
  'CSAM':'Child sexual abuse material - content Bedrock detects and may report under the AWS Service Terms.',
  'ACID':'Atomicity, consistency, isolation, durability - the guarantees of database transactions.',
  'SOC':'System and Organization Controls - audit reports (SOC 1, 2, 3) on a provider\'s controls.',
  'ISO':'International Organization for Standardization - for example ISO 27001 for information security management.',
  'CSA':'Cloud Security Alliance - runs the STAR registry of cloud security assessments.',
  'OSS':'Open-source software, as in Redis OSS.',
  'ZOA':'Zero operator access - Bedrock data security model in which operators have no access to customer content.'
});
