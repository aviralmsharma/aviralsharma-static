# Research 02 - AgentCore Gateway, Identity, Policy, Memory, Observability, Evaluations, Registry, Payments, rate limiting

Checked 2026-12-21. Tags: [V] = read today on a primary source, [S] = secondary source or search snippet only, [U] = not verified. Source keys are listed at the end of this section. "DH" (the AgentCore release notes) covers July 2025 to December 2026 and is the main dating source.

Source keys (all docs.aws.amazon.com/bedrock-agentcore/latest/devguide/ unless a full URL is given):
- DH doc-history.html | GW gateway.html | GWCC gateway-core-concepts.html | GWST gateway-supported-targets.html | GWMCP gateway-targets-mcp.html | GWNAME gateway-tool-naming.html | GWINT gateway-target-integrations.html | GWCON gateway-target-connectors.html
- GWIN gateway-inbound-auth.html | GWOUT gateway-outbound-auth.html | GWSRCH gateway-using-mcp-semantic-search.html | GWICPT gateway-interceptors.html | QUOTA bedrock-agentcore-limits.html | RGN agentcore-regions.html
- IDT identity-terminology.html | IDP identity-idps.html | WAT get-workload-access-token.html | OBO on-behalf-of-token-exchange.html | BIND oauth2-authorization-url-session-binding.html | APIKEY obtain-api-key.html | CREDP resource-providers.html
- POL policy.html | POLCC policy-core-concepts.html | POLT policy-temporal.html | POLM policy-enforcement-modes.html | POLC policy-conditions.html | GL https://docs.aws.amazon.com/greenlight/latest/userguide/what-is-greenlight.html
- MEMT memory-types.html | MEMS memory-strategies.html | MEMBI built-in-strategies.html | MEMNS specify-long-term-memory-organization.html | MEMC memory-create-a-memory-store.html | MEMSTR strands-sdk-memory.html | MEMLG memory-integrate-lang.html
- OBS observability-configure.html | EV evaluations.html | EVPT prompt-templates-builtin.html | EVGT ground-truth-evaluations.html | EVDS dataset-evaluations-schema.html | EVBI built-in-evaluators-overview.html
- REG registry.html | REGC registry-concepts.html | REGM registry-faq.html (migration guide) | PAY payments.html | PAYC payments-concepts.html | PAYGA https://aws.amazon.com/about-aws/whats-new/2026/08/bedrock-agentcore-payments-ga/
- RECAP https://aws.amazon.com/blogs/machine-learning/reinvent-2026-recap-control-ai-costs-and-govern-agent-fleets-with-amazon-bedrock-agentcore-and-strands/ (official AWS ML Blog, read in full)

## 1. Summary

1. Gateway is now a "fully managed AI gateway" with three target categories: MCP (aggregated into one virtual MCP server), HTTP (passthrough, incl. Runtime agents and A2A) and Inference (LLM routing on the `model` field, with fallback). "MCP tools only" is out of date. [V GW, GWST]
2. Tool names are `${target_name}___${tool_name}` (three underscores). Semantic search is the tool `x_amz_bedrock_agentcore_search`, enabled at gateway creation, capped at 25 calls per minute (fixed). [V GWNAME, GWSRCH, QUOTA]
3. Outbound auth depends on target type: Lambda gets only the service role; MCP server and OpenAPI get OAuth client credentials, auth code (3LO), OBO, API key, IAM and JWT-SVID. Default tool-call rate is 2,000 TPS per gateway and per account (was 200 until Nov 2026). [V GWOUT, DH]
4. Identity flows: M2M, USER_FEDERATION (3LO with session binding via `CompleteResourceTokenAuth`) and ON_BEHALF_OF_TOKEN_EXCHANGE (RFC 8693 or 7523, Apr 2026). Runtime turns an inbound user JWT into a workload access token (WAT) automatically. [V OBO, BIND, WAT, DH]
5. Policy: GA Mar 2026 (preview Dec 2025). Docs now advise Dogwood, a Cedar superset with `when guardrails {}` and `when temporal {}` (approval-before-action, counts, sums per session, keyed by the `x-amzn-bedrock-agentcore-policy-session-id` header). Modes `LOG_ONLY` and `ENFORCE`. [V DH, POLCC, POLT, POLM]
6. AWS Greenlight for Agents (preview, re:Invent 2026) drafts Dogwood policies from business rules and proves them with automated reasoning. The Gateway policy engine or a Strands Box enforces them; Greenlight is not in the request path. [V GL, RECAP]
7. Memory: short-term raw events (actorId, sessionId, up to 365 days); long-term records from async extraction (semantic, user preference, summary, episodic; overrides; self-managed). New in 2026: custom namespace variables for tenants, `IngestData`, JSON payloads, record TTL (min 31 days), consumption-based short-term pricing. [V MEMT, MEMS, MEMNS, MEMC, DH]
8. Evaluations GA Mar 2026 with 13 built-ins; docs now list 15 LLM-judge built-ins (incl. 2 skill evaluators), 3 programmatic trajectory evaluators and `Builtin.FailureAnalysis`. `Builtin.ContextRelevance` is not on the docs list. Prices cut 10x (built-in) and 3x (custom) at re:Invent 2026. [V EVPT, EVGT, DH, RECAP]
9. Correction: AWS Agent Registry's `agent-registry` namespace launched 6 Aug 2026 (GA that month); the old `bedrock-agentcore` registry namespace shut down 30 Oct 2026, not 17 Sep. Endpoints: `agent-registry.{region}.api.aws`. [V REGM, DH]
10. Corrections: Payments GA Aug 2026 (preview May 2026) in 12 Regions, not 4; agentic e-commerce (Amazon Pay, Stripe, PayPal) Nov 2026. Rate limiting (Aug 2026) is a Gateway feature (`CreateRateLimit`) with request, TPM and connection limits keyed on JWT claim, IAM principal, target, tool or model. "Amazon Bedrock Gateway" (gated preview) is a different product with dollar budgets on model calls. [V PAYGA, RGN, DH, RECAP]

## 2. Detailed findings by service

### 2.1 Gateway
- One secure entry point for agent traffic to tools, agents and LLMs; tool inputs OpenAPI, Smithy, Lambda; "1-click" Salesforce, Slack, Jira, Asana, Zendesk. [V GW]
- MCP targets: aggregated into one `tools/list`; capability sync, semantic search, target-level 3LO. Types: Lambda, API Gateway REST stages, OpenAPI, Smithy, MCP servers (tools required; prompts, resources optional), integration templates, built-in connectors. [V GWCC, GWMCP]
- HTTP targets: no aggregation or translation, no semantic search, path-based routing. Runtime agents (GA Jun 2026), HTTP passthrough (A2A, external MCP, any HTTP endpoint), session stickiness for weighted routing. [V GWCC, DH]
- Inference targets (Jun 2026): connector targets (preconfigured) and provider targets (endpoint, model mapping, per-model token limits); routing on the `model` field across Bedrock, OpenAI, Anthropic. Oct 2026: Bedrock `InvokeModel` and streaming with dialect translation; fallback rules (`matchModels`, ordered `routeToTarget`, first-byte timeout, circuit breaker on by default). [V GWCC, DH]
- Integration templates (console only, subset of each provider's APIs): Amazon, Asana, BambooHR, Brave, Coinbase x402 Bazaar, Confluence, Jira, Microsoft, PagerDuty, Salesforce, ServiceNow, Slack, Smartsheet, Tavily, Zendesk, Zoom. [V GWINT]
- Built-in connectors: Managed Knowledge Bases, Web Search Tool (GA Jun 2026), Web Answer (us-east-1), Step Functions (Oct 2026, task-token human-in-the-loop), AWS Marketplace (Nov 2026; `SearchListings`, `GetListing`, `ListFulfillmentOptions`; x402 listings only), third-party MCP connectors (preview). [V GWCON, DH, RGN]
- Tool naming: `${target_name}___${tool_name}`, e.g. `LambdaUsingSDK___get_order_tool`; Lambda handlers strip the prefix. [V GWNAME]
- Semantic search: `tools/call` name `x_amz_bedrock_agentcore_search`, args `{"query": "..."}`; enable at creation; 18 Regions; use when the gateway has many tools. [V GWSRCH]
- MCP versions: only those in `protocolConfiguration.mcp.supportedVersions` (UpdateGateway); docs show `2025-11-25` and `2026-07-28` (the latter needs `Mcp-Method`, `Mcp-Name` headers and `_meta` fields). [V GWSRCH] Full list [U].
- MCP features: sessions (`Mcp-Session-Id`, per user, default 1 h, max 8 h), SSE, elicitation (form, URL), sampling, progress, logging (May 2026); Tasks `io.modelcontextprotocol/tasks` on 2026-07-28, bound to the creator (Oct 2026); `listingFailureMode=SKIP_FAILED` (Dec 2026). [V DH]
- Inbound auth: `CUSTOM_JWT` (discovery URL, allowed clients, audience, scopes, custom claims), IAM SigV4 (`bedrock-agentcore:InvokeGateway`), `AUTHENTICATE_ONLY` (SigV4, no authorization) and `NONE`; with the last two, enforce via policy engine, interceptor or target. [V GWIN, GWCC]
- JWT details: 401/403 with `WWW-Authenticate` (RFC 6750) and `resource_metadata` at `/.well-known/oauth-protected-resource` (RFC 9728); `sub` goes to CloudTrail (no PII); `domainOverride` (Nov 2026) via `x-amzn-bedrock-agentcore-gateway-domain`; private IdP via VPC Lattice `privateEndpoint`. Any OIDC or RFC 8414 IdP works (Cognito, Okta, Entra, Auth0). [V GWIN, IDP, DH]
- Outbound auth matrix [V GWOUT]: API Gateway stage = none, service role, API key | Lambda = service role only | MCP server and OpenAPI = none, service role, OAuth client credentials, auth code (3LO), token exchange (OBO), API key, JWT-SVID | Smithy = service role, client credentials | Runtime (HTTP) = service role, caller IAM credentials, client credentials, OBO, token passthrough, JWT-SVID | HTTP passthrough = all except auth code | Inference = service role, API key.
- Outbound notes: caller IAM credentials use FAS to sign as the caller. Token passthrough (`JWT_PASSTHROUGH`) needs a bearer-token inbound type and docs say it is not recommended for production; use OBO instead. JWT-SVID (preview, Dec 2026) is a SPIFFE JWT from `sts:GetWebIdentityToken`, valid 5 minutes by default, signed RS256 or ES384. It requires IAM agent and workload identity, and the default STS quota is 200 RPS. [V GWOUT]
- Credentials for OAuth and API keys live in AgentCore Identity (token vault, with the secret in Secrets Manager). The gateway service role needs `GetWorkloadAccessToken`, `GetResourceOauth2Token` or `GetResourceApiKey`, and `secretsmanager:GetSecretValue`. Creating a target through the API or SDK does not add these permissions; the console and CLI add them only in some cases. [V GWOUT]
- Interceptors: at most one REQUEST and one RESPONSE Lambda per gateway. Uses: fine-grained access control, request and response transforms, custom auth. Headers are passed only if `passRequestHeaders=true`. Make the Lambda idempotent because the gateway may retry it. The `STREAM` response mode (Nov 2026) calls the Lambda for each batch of SSE events (`maxEventsPerInvocation`). [V GWICPT, DH]
- Bypass protection (Jun 2026): to make a Runtime accept calls only from your gateway, use `aws:SourceArn` in its resource policy (IAM runtimes) or `allowedWorkloadConfiguration` (JWT runtimes). From Nov 2026, RCPs apply to gateways, and `bedrock-agentcore:InboundJwtClaim/*` condition keys (iss, sub, aud, scope, client_id) can be used in RCPs and resource policies. [V DH]
- Private targets: VPC egress via Lattice (Apr 2026); private CA trust anchors for MCP server, OpenAPI and HTTP proxy targets (Oct 2026). [V DH]
- Policy integration: attach a policy engine with `policyEngineConfiguration` (mode ENFORCE or LOG_ONLY). For shared gateways, docs recommend the policy engine to limit which callers reach which targets. [V POLM, GWOUT]
- A/B testing runs on a gateway, with at most 1 A/B test per gateway. [V QUOTA]

### 2.2 Identity
- Concepts: agent identity is a workload identity with agent attributes, held in an agent identity directory. The token vault stores OAuth tokens, API keys and other credentials, which only the agent and user pair that obtained them can read. Resource credential providers handle OAuth flows and refresh. A consent portal is a hosted page that collects user consent. [V IDT]
- Workload identities are created automatically for Runtime and Gateway. Service-linked identities can't fetch a WAT directly; you get the error "WorkloadIdentity is linked to a service..." if you try. [V WAT, GWCC]
- How a WAT is created: Runtime validates the inbound IdP token, extracts `iss` and `sub`, looks up the agent's workload identity, calls `GetWorkloadAccessTokenForJWT`, and passes the WAT to agent code in a payload header. The manual alternative is `GetWorkloadAccessTokenForUserId`, which takes an opaque, unverified user ID. Docs recommend denying it where a JWT is available and partitioning IDs like `cognito+user123`. [V WAT]
- With an IAM-SigV4 Runtime, the user ID travels in the `X-Amzn-Bedrock-AgentCore-Runtime-User-Id` header. [S https://aws.amazon.com/blogs/industries/automate-customer-complaint-classification-with-ai-agents-on-aws/]
- Built-in OAuth2 providers (24): Cognito, Auth0 by Okta, Atlassian, CyberArk, Dropbox, Facebook, FusionAuth, GitHub, Google, HubSpot, LinkedIn, Microsoft, Notion, Okta, OneLogin, Ping Identity, Reddit, Salesforce, Slack, Spotify, Twitch, X, Yandex, Zoom. Custom OAuth2 providers are also supported (`CustomOauth2` with a discovery URL). [V IDP, GWOUT]
- IAM Identity Center is not on the provider list [V IDP]. No direct integration was found [U].
- API key providers: `CreateApiKeyCredentialProvider`, or reference an existing Secrets Manager secret (`--api-key-secret-source EXTERNAL`, Jun 2026). Python: `@requires_api_key(provider_name=...)` from `bedrock_agentcore.identity.auth` injects `api_key`. [V CREDP, APIKEY, DH]
- OAuth decorator: `@requires_access_token(provider_name, scopes, auth_flow="M2M"|"USER_FEDERATION", on_auth_url=..., session_binding_url=..., force_authentication=..., into="access_token")`. [S https://aws.amazon.com/blogs/machine-learning/secure-ai-agents-with-amazon-bedrock-agentcore-identity-on-amazon-ecs/, which shows a modified copy of the SDK decorator]
- OBO token exchange (Apr 2026): call `GetResourceOauth2Token` with `oauth2Flow=ON_BEHALF_OF_TOKEN_EXCHANGE` and a WAT from `GetWorkloadAccessTokenForJWT`. Grant types: `TOKEN_EXCHANGE` (RFC 8693, actor token `M2M`, `AWS_IAM_ID_TOKEN_JWT` or `NONE`) or `JWT_AUTHORIZATION_GRANT` (RFC 7523). The `MicrosoftOauth2` vendor is preconfigured for Entra OBO. No extra consent prompt is needed. [V OBO, DH]
- Session binding for 3LO (security control): it ensures the user who consents is the same user who started the request. Your HTTPS callback checks this and then calls `CompleteResourceTokenAuth(userIdentifier, sessionUri)`. [V BIND]
- Private Key JWT client authentication (Jul 2026): the private key stays in KMS and signs RS256, PS256 or ES256 assertions. Works with M2M, OBO and user-delegated flows. [V DH]
- Consent Portal (Sep 2026): requires a JWT-inbound Gateway and an IdP whose scopes include `openid`; you send users to its `portalUrl`. Gateway 3LO for MCP targets went GA in Apr 2026. [V DH]
- Agent and workload identity (IAM for agents, preview, Dec 2026): Runtime and Gateway get an IAM-issued identity used in condition keys (`aws:OriginIdentity/Subject`, `/Issuer`, `/SubjectType`, `/WorkloadIdentityTemplateArn`), and CloudTrail records `userIdentity.onBehalfOf`. When it is on, no AgentCore Identity workload identity is created, but OAuth, OBO and API keys keep working. [V DH, GWCC]
- "Three OAuth layers" is a teaching framing, not AWS terminology [U as a term]; each layer is verified: (1) inbound user JWT at the Runtime or Gateway authorizer [V GWIN]; (2) agent outbound, where agent code gets a third-party token from Identity with the WAT and a credential provider [V WAT, OBO]; (3) gateway to upstream, the per-target outbound credential provider [V GWOUT].
- Rust SDK (Dec 2026) adds `IdentityClient` with `api_key()` and the WAT APIs. [V DH, APIKEY]

### 2.3 Policy
- What it is: policy engines hold deterministic policies and are attached to gateways. They intercept all gateway traffic before tool access, default-deny with forbid-wins. Every decision is logged to CloudWatch. [V POL, POLCC]
- Natural-language authoring generates candidate policies, validates them against the tool schema and runs automated reasoning to flag overly permissive, overly restrictive or unsatisfiable rules. The engine auto-generates the Cedar schema from gateway tool definitions (one action per tool). [V POL, POLCC] The API name for generation is not verified [U].
- Principals: `AgentCore::OAuthUser` (from JWT `sub`; other claims become tags, e.g. `principal.getTag("scope") like "*refund:write*"`); `AgentCore::IamEntity` (`principal.id` = caller ARN such as `arn:aws:sts::<acct>:assumed-role/<role>`, no tags); preview (Dec 2026) `originIdentity` (subject, subjectType, issuer) to tell apart agents that share a role. [V POLCC, POLC, DH]
- Action is `AgentCore::Action::"<Target>___<tool>"`, resource is `AgentCore::Gateway::"<arn>"`, and tool arguments are in `context.input.*`. [V POLT, POLC]
- Cedar example (from the docs, condition clause): `when { principal.hasTag("username") && principal.getTag("username") == "refund-agent" && context.input.amount < 500 }`, used with the tool `RefundTool___process_refund`. [V POLC]
- Modes: `LOG_ONLY` evaluates and logs without enforcing; `ENFORCE` allows or denies. Anyone with `bedrock-agentcore:UpdateGateway` can switch the mode to LOG_ONLY or detach the engine, and no separate condition key protects this. [V POLM]
- Guardrails in policy (Jun 2026): Bedrock Guardrails checks prompt injection, harmful content and sensitive data at the gateway layer. Dec 2026 added third-party guardrail providers (Check Point, Netskope, Prompt Security, Rubrik, Zscaler; API key stored in Identity; a failed check fails closed) and streaming effects `interruptOutput`, `redactOutput` and `redactInput`. [V DH] RECAP lists SentinelOne instead of Prompt Security and says CrowdStrike is "coming soon"; the docs list wins. [V RECAP, DH]
- Dogwood is a Cedar superset, so every Cedar policy is valid Dogwood. Docs advise "Write Dogwood". Its blocks are `when guardrails {}` and `when temporal {}`. [V POLCC, POL]
- Temporal policies keep per-session history. Operators: `formerly within`, `since within`, `count`, `sum`. You must send the `x-amzn-bedrock-agentcore-policy-session-id` header (the gateway does not generate it); without it, requests to an engine that has temporal policies fail. Changing a temporal policy invalidates open sessions, which then get HTTP 409. The gateway role needs `GetWorkloadAccessToken`. Works only within one account and Region. Count limits apply per session, not across sessions. Available in 16 Regions. [V POLT]
- Dogwood temporal example from the docs (abridged): `permit(principal, action == AgentCore::Action::"InsuranceAPI___disburse_payment", resource == AgentCore::Gateway::"arn:...") when temporal { formerly within 1h AgentCore::Action::"InsuranceAPI___approve_claim"::response{ eventResource: resource, input.claimId: context.input.claimId, output.approved: true } };` [V POLT]
- Status: preview Dec 2025, GA Mar 2026 in 13 Regions, all AZs since Apr 2026, GovCloud since Aug 2026. The CDK Policy submodule is still alpha (May 2026). [V DH]
- Temporal policy launch date: not found in DH; the notes say Aug 2026 [U].
- AWS Greenlight for Agents (preview, Dec 2026) runs inside Kiro, Claude Code or Codex. It drafts Dogwood policies from your documents and the agent's recorded calls, then checks them by validation, simulation, analysis, property checks and test cases. Its policy names carry the prefix `pb_<project>_`. The gateway engine or Strands Box enforces them, so agents keep working if Greenlight is down. [V GL]

### 2.4 Memory
- Short-term: `CreateEvent` (`actorId`, `sessionId`); read with `ListSessions`, `ListEvents`, `GetEvent`; event metadata filterable but not CMK-encrypted; `json` payloads up to 100 KB (Aug 2026). [V MEMT, DH]
- Retention: `eventExpiryDuration` up to 365 days (CLI 3-365), fixed per event at write time. [V MEMC, MEMSTR] Branching (`branch`/`rootEventId`) [U].
- Long-term: async after `CreateEvent` or `IngestData` (Aug 2026): extraction, consolidation, plus reflection for episodic. Read with `GetMemoryRecord`, `ListMemoryRecords`, `RetrieveMemoryRecords` (semantic search). [V MEMT, MEMBI, DH]
- Strategies: built-in semantic, user preference, summary, episodic (Dec 2025); built-in overrides (your prompts, a Bedrock model in your account, cheaper storage); self-managed (your pipeline). Mix them in one memory; no strategy means no long-term records. [V MEMS, MEMBI, DH]
- Namespaces: hierarchical, normalized `/.../`; built-in variables `{actorId}`, `{sessionId}`, `{memoryStrategyId}`; docs example `/strategy/{memoryStrategyId}/actor/{actorId}/session/{sessionId}/`. Custom variables (Aug 2026): up to 5 lowercase `namespaceKeys` per memory with optional `allowedValues` (max 10) or `regexPattern` (max 64 chars); values come from `CreateEvent` `extractionConfig.namespaceVariables`; a missing value skips extraction and emits `NamespaceResolutionFailure`. [V MEMNS]
- IAM: `bedrock-agentcore:namespace` and `namespacePath` need the exact normalized string; an absent key makes `StringLike` false, so deny on `Null`. Resource-based policies since Mar 2026. [V MEMNS, DH]
- Multi-tenant isolation (from verified features): tenant variables like `/org/{orgname}/...` with `allowedValues`, IAM namespace conditions, one memory per tenant for hard isolation, CMK; set actorId from the authenticated user. [V MEMNS, MEMC]
- Also: metadata filtering (Apr 2026; indexed keys can't be removed), record streaming (Mar 2026), record TTL `recordExpiryDurationDays` >= 31 (Oct 2026), consumption-based short-term pricing (Oct 2026), service key always plus optional CMK. [V DH, MEMC]
- Integrations: Strands `AgentCoreMemorySessionManager`, `AgentCoreMemoryConfig`, `RetrievalConfig` from `bedrock_agentcore.memory.integrations.strands` [V MEMSTR]; LangGraph `AgentCoreMemorySaver` from `langgraph_checkpoint_aws` (actor_id, thread_id) [V MEMLG]; long-term store class name [U]. Typical extraction delay [U].

### 2.5 Observability
- Built-in metrics for Runtime, Memory, Gateway, built-in tools and Identity show in the AgentCore observability console and the CloudWatch "generative AI observability" page. Needs one-time CloudWatch Transaction Search (spans as structured logs); Memory spans also need tracing on at memory creation; one-click enablement for Memory and Gateway since Mar 2026. [V OBS, DH]
- Agent code: `aws-opentelemetry-distro>=0.18.0` plus `opentelemetry-instrument python main.py`; Strands, LangChain, CrewAI emit OTel GenAI conventions; libraries OpenInference, Openllmetry, OpenLit, Traceloop; session via baggage `session.id` or `X-Amzn-Bedrock-AgentCore-Runtime-Session-Id`. [V OBS]
- Agents outside AgentCore: set `AGENT_OBSERVABILITY_ENABLED=true` plus `OTEL_EXPORTER_OTLP_LOGS_HEADERS`, `..._TRACES_HEADERS` (x-aws-log-group and log stream) and `OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf`. On Lambda, use the ADOT layer with `AWS_LAMBDA_EXEC_WRAPPER=/opt/otel-instrument`. [V OBS]
- Since 20 Jul 2026, new agents send spans to their own log group `/aws/bedrock-agentcore/runtimes/<id>-<endpoint>` (`spans` stream) instead of `aws/spans`. Toggle with `UNIFIED_TRACES_DESTINATION_ENABLED`. [V DH]
- Third-party platforms: set `DISABLE_ADOT_OBSERVABILITY=true` and use your own OTel configuration. Since 16 Nov 2026, setting this also stops your resource attributes from being added to the `AgentCore.Runtime.Invoke` span. [V OBS] A named vendor list (Langfuse, Datadog, Arize, Dynatrace) was not found on this page [U].
- Also: cross-account monitoring (Apr 2026; 100,000 log groups per monitoring account, 5 monitoring accounts per source); trace put-to-get under 10 s (Apr 2026); `ActiveSessionCount` (Jul 2026) and `OverheadLatency` (Nov 2026, V2) metrics in `AWS/Bedrock-AgentCore` [V DH]; policy metric `TemporalLatency` [V POLT].
- re:Invent 2026 added cost visibility in AgentCore observability (preview): estimated dollar cost per session and agent, published as CloudWatch metrics that you can alarm on. [V RECAP] Fleet cost in AWS Agent Registry (preview) comes from cost-stamped spans that are copied to the registry account by a CloudWatch Logs centralization rule. [V DH]
- AgentCore CLI v1 (Oct 2026) turns on Transaction Search by default when it deploys. [V DH]

### 2.6 Evaluations
- Dates: preview Dec 2025; GA Mar 2026 (13 built-ins, LLM or code-based (Lambda) custom evaluators, ground truth); scores about 50% faster since Feb 2026. [V DH]
- Built-ins on the prompt-template page (`Builtin.<Name>`, not modifiable) [V EVPT, EVBI]: session GoalSuccessRate; trace Coherence, Conciseness, Correctness, Faithfulness, Harmfulness, Helpfulness, InstructionFollowing, Refusal, ResponseRelevance, Stereotyping; tool ToolParameterAccuracy, ToolSelectionAccuracy, SkillSelectionAccuracy, SkillInstructionFollowing (skills Aug 2026).
- Trajectory: `Builtin.TrajectoryExactOrderMatch`, `...InOrderMatch`, `...AnyOrderMatch`; session level, programmatic (zero tokens), need `expected_trajectory`. [V EVGT] Ground truth: `expected_response` (Correctness), `assertions` (GoalSuccessRate), `expected_trajectory`. [V EVDS]
- `Builtin.FailureAnalysis` (insight evaluator): groups failures with root causes and fixes; batch results in `GetBatchEvaluation` `insightResults`, online results in the Agent Insight Store (starts disabled). [V DH]
- `Builtin.ContextRelevance`: only in a blog [S https://aws.amazon.com/blogs/machine-learning/automated-agent-evaluation-with-amazon-bedrock-agentcore-and-github-actions/], not on the docs list [U].
- Custom: LLM-as-a-judge or Lambda code; multi-dimension judges (Oct 2026; not in A/B tests or recommendations); DeepEval and AutoEval third-party evaluators, managed or derived (Aug 2026). [V DH]
- Modes: on-demand, online (samples live traffic), batch, dataset evaluation (preview Nov 2026; results in CloudWatch Logs), dataset generation from traces (preview), simulation. Recommendations, A/B tests and batch evaluation GA Jun 2026. [V EV, DH]
- Frameworks: Strands, LangGraph, OpenAI Agents, LlamaIndex, Google ADK, Claude Agent SDK, generic OTel GenAI or OpenInference (Jul 2026); TypeScript plus Vercel AI SDK (Sep 2026). [V DH]
- Limits: 1,000 evaluation configs per Region per account; up to 1M tokens per minute in large Regions; built-in ARN `arn:aws:bedrock-agentcore:::evaluator/Builtin.Helpfulness`. [V EV] Prices: built-in 10x and custom 3x lower since re:Invent 2026. [V RECAP]

### 2.7 AWS Agent Registry
- What it is: a managed catalog of MCP servers, A2A agents, skills, custom resources and web bots. It has an approval workflow, hybrid search, catalog browsing and a native MCP endpoint (`InvokeRegistryMcp`). Inbound auth is IAM or JWT. It is not in the request path. [V REG, REGC]
- Record types: MCP (validated against the MCP schema); Agent (A2A agent card, validated against A2A); Skill (`SKILL.md` per agentskills.io, optional zip package synced from S3 or GitHub since Nov 2026, served with SHA-256); Custom (any JSON); Web bot (identity AWS WAF recognizes). [V REGC, DH]
- Personas and flow: an administrator creates a registry; a publisher drafts a record and submits it; a curator approves, rejects or deprecates it; consumers see approved records only. EventBridge events cover the lifecycle (5 record and 7 registry detail types). [V REG, REGC, REGM]
- Search (Nov 2026): `searchType` is KEYWORD, SEMANTIC or HYBRID (default HYBRID). Keyword search returns up to 1,000 results in pages of 50; hybrid and semantic return up to 20. The MCP tool is `search_discoverable_registry_records_paginated`. Semantic search uses cross-region inference. [V DH]
- Namespace move: launched 6 Aug 2026; migration window 6 Aug to 30 Oct 2026, after which the old namespace shut down. New values: IAM prefix `agent-registry:*`, ARN `arn:aws:agent-registry:...`, CLI `aws agent-registry`, CloudWatch namespace `AWS/AgentRegistry`, managed policy `AgentRegistryFullAccess`. The migration tooling is in awslabs/agentcore-samples. [V REGM]
- GA (Aug 2026): auto-detection across AWS Organizations, CMK encryption, PrivateLink (`agent-registry-control`, `agent-registry`), and RAM sharing with the ReadOnly, Consumer, Publisher and Admin permissions. [V DH]
- Dec 2026: quarantine (`QuarantineRegisteredWorkload`: Runtime denies new calls, stops live sessions); auto-detection of EKS Deployments (label `agent-registry.amazonaws.com/workload-type`), AWS DevOps Agent spaces, AWS Quick agents; account-scoped registries; previews of entitlement-based discovery, IAM for agents integration and fleet cost. [V DH]
- Public discovery plane with verified Publishers (domain DNS proof) is documented [V REG]; its launch date is not found [U].
- Regions: us-east-1, us-east-2, us-west-2, eu-central-1, eu-west-1, eu-west-2, ap-southeast-2, ap-northeast-1, ca-central-1, GovCloud (US-West). [V RGN]

### 2.8 Payments
- Two jobs: (a) the agent pays for APIs, MCP servers and content with stablecoin microtransactions over x402 or MPP, or pays AWS Marketplace x402 sellers through AWS Billing; (b) agentic e-commerce, where your shopping agent takes buyer payments through your own Amazon Pay, Stripe or PayPal account (USD or EUR). [V PAY]
- Resources [V PAYC]: PaymentManager (authorizer `AWS_IAM` or `CUSTOM_JWT`, IAM role, provisions a workload identity); PaymentConnector (`CoinbaseCDP`, `StripePrivy`, `AwsBilling` (max one, Marketplace service-linked role), `AmazonPay`, `Stripe`, `PayPal`); PaymentCredentialProvider (in Identity, fetched with `GetResourcePaymentToken`); PaymentSession (expiry, `maxSpendAmount`, `currency`); PaymentInstrument (`EMBEDDED_CRYPTO_WALLET`, one per chain, INITIATED/ACTIVE/FAILED/DELETED); PaymentIntent (CREATED -> INITIATED -> AUTHORIZED / PARTIALLY_CAPTURED / CAPTURED, or FAILED, CANCELLED; capture `INSTANT`, `FUTURE`, `SETUP` (Stripe only)); buyer approval widget (signed mandate expires 15 min after approval).
- Spend limits apply per PaymentSession and only to wallet and AWS Billing payments. Requests are denied once the session expires or the budget is used up. A failed signing doesn't count against the budget. [V PAY, PAYC]
- Protocols: x402 `exact` and `upto` (Permit2, for metered pay-per-inference) and MPP (`WWW-Authenticate: Payment`; methods evm, tempo, solana). [V DH, PAYC]
- Coinbase requires an AWS Marketplace subscription (Aug 2026) and supports Quick create. The Coinbase x402 Bazaar MCP server exposes 10,000+ x402 endpoints through Gateway. [V DH, PAY]
- SDK and CLI: Strands `AgentCorePaymentsPlugin`; `agentcore add payment-manager` and `payment-connector` (CLI 0.19.0+). The Buyer Approval SDK is `@aws/buyer-approval-sdk-agentcore-payments`. [V DH, PAY]
- Status: preview May 2026; GA Aug 2026 [V DH, PAYGA], with a What's New listing date of 2026-08-18 [S search index]; agentic commerce Nov 2026, presented at re:Invent [V DH, RECAP].
- Regions for paying: us-east-1, us-east-2, us-west-2, eu-central-1, eu-west-1, eu-west-2, eu-south-1, eu-west-3, eu-south-2, eu-north-1, ap-southeast-1, ap-southeast-2. Agentic commerce: us-east-1, us-east-2, us-west-2, eu-west-1, eu-west-3. [V RGN]

### 2.9 Rate limiting (Gateway, Aug 2026)
- Customer-configurable limits live on a gateway and are managed with `CreateRateLimit`, `GetRateLimit`, `UpdateRateLimit`, `DeleteRateLimit`, `ListRateLimits` and `BatchPutRateLimitEntries`. [V DH]
- Each limit has `dimensionKeys` and `entries`. Dimensions: JWT claims (`$.context.jwt.sub`), IAM principal (`iam.sourceIdentity`), target name, tool name, qualified model ID. A `*` entry is the catch-all, and the most specific entry wins, so you can combine group-level fairness with per-user caps. [V DH]
- Metrics: requests (RPS or RPM, all target types); tokens (TPM, inference targets on `/v1/chat/completions`, `/v1/messages`, `/v1/responses`; estimated before, reconciled after); connections (starts per second plus in-flight). [V DH]
- Evaluation rules: all applicable limits must pass (AND). The effective limit is min(service limit, your limit). `rate=0` blocks a dimension value. Changes reach the data plane within 30 s. Enforcement fails open on transient errors. [V DH]

### 2.10 Other re:Invent 2026 items in this area [V RECAP unless noted]
- Amazon Bedrock Gateway (gated preview): Okta, Entra or IAM sign-in, per-user or group model allow-lists and dollar budgets that stop requests at the limit. It is separate from AgentCore Gateway. Smart routing in Bedrock is also in gated preview.
- Strands Box on Runtime (preview): checks each path, command, HTTP request and MCP call against policy, while the gateway injects tool credentials. [V DH]
- Stateful guardrails in Bedrock Guardrails (gated preview).
- Harness "connections" (catalog MCP connectors with shared credentials, preview). [V DH]
- Strands Stash, an open-source agent workspace.

### 2.11 AWS Greenlight for Agents (re-read 2026-12-22) [V https://docs.aws.amazon.com/greenlight/latest/userguide/what-is-greenlight.html, limitations.html, getting-started.html]
- Preview under the AWS Service Terms. Turns business rules into Dogwood policies for an agent's tools, infers unwritten rules from recorded calls, and verifies them with automated reasoning (same family of reasoning as IAM Access Analyzer). Runs inside Kiro, Claude Code or Codex; works with agents behind an AgentCore Gateway or in a Strands Box.
- Five checks before anything is turned on: validation (against the tool schema), simulation (replays recorded calls), analysis (redundant policies, unreachable tools, tools any input reaches), property checks (can X ever happen, for every possible call), test cases (two sessions per temporal policy: one that follows the rule, one that breaks it).
- Results: Verified; Verified, assuming; Verified, not replayed; Holds only for these spellings; Not verified (with a trace); Inconclusive.
- Changes it makes: only its own policies (prefix pb_<project id>_, plus pbmc_ for model targets and temporary pbtmp_), and the engine mode (log only or enforce, one setting for the engine). Updates a CloudWatch dashboard. Leaves HTTP passthrough requests to you and warns that enforce denies them without your own policy. Rollback undoes the last change. Creates an S3 results bucket only if asked; network check creates Network Access Analyzer scopes. Does not change credentials or IAM; does not store keys.
- Workflow: say "govern my agent" in the coding agent; six steps Agent, Sources, Clarifications, Decisions, Approval, Enforcement, each with an HTML page; about 10 minutes for a first proposal; work saved in a .greenlight folder, one agent per folder.
- Limits: inputs treated as any value of their type; does not read your directory or IAM; assumes a tool can return any value of the right type; ignores controls outside the policies (authorizer, IAM, checks in tools); sessions assumed to start with no history; Strands Box saves call history about once a second, so a crash can lose the latest calls.
- Cost: you pay for the AWS resources used (gateway, CloudWatch Logs, S3); no Greenlight price found [U].

## 3. Numbers, limits, defaults (verified only)

| Fact | Value | Source | Checked |
|---|---|---|---|
| Gateways per account | 1,000 (adjustable) | QUOTA | 2026-12-21 |
| Targets per gateway | 100 (adj.) | QUOTA | 2026-12-21 |
| Tools per target | 1,000 (adj.) | QUOTA | 2026-12-21 |
| Gateway invocation timeout | 15 min (fixed) | QUOTA | 2026-12-21 |
| Inline schema / S3 schema size | 1 MB / 10 MB | QUOTA | 2026-12-21 |
| Tool name length | 256 chars | QUOTA | 2026-12-21 |
| tool-call/list rate per gateway and per account | 2,000 TPS each (was 200 before Nov 2026) | QUOTA, DH | 2026-12-21 |
| Concurrent connections per gateway and per account | 10,000 each | QUOTA | 2026-12-21 |
| Search-based tool-call rate | 25 per minute (fixed) | QUOTA | 2026-12-21 |
| Max tool-call/list/search payload | 6 MB | QUOTA | 2026-12-21 |
| Concurrent target operations per gateway | 5 | QUOTA | 2026-12-21 |
| Web Search / Web Answer rate | 10 TPS each | QUOTA | 2026-12-21 |
| Free web search queries | 5,000 per month per account (shared across org) | DH | 2026-12-21 |
| MCP session timeout | default 1 h, max 8 h | DH | 2026-12-21 |
| Interceptors per gateway | 1 REQUEST + 1 RESPONSE | GWICPT | 2026-12-21 |
| domainOverride alternate domains | up to 10 | GWIN | 2026-12-21 |
| JWT-SVID lifetime | 5 min default | GWOUT | 2026-12-21 |
| Rate-limit config propagation | within 30 s | DH | 2026-12-21 |
| CompleteResourceTokenAuth rate | 100 TPS | QUOTA | 2026-12-21 |
| Temporal policies per engine / operators per policy / max window | 20 / 3 / 24 h | POLT | 2026-12-21 |
| Policy GA Regions at launch | 13 | DH | 2026-12-21 |
| STM event retention | up to 365 days (CLI 3-365) | MEMC, MEMSTR | 2026-12-21 |
| LTM record TTL minimum | 31 days | MEMC | 2026-12-21 |
| JSON event payload max | 100 KB | DH | 2026-12-21 |
| Custom namespace keys | 5 per memory, 5 per template, 32 chars, lowercase | MEMNS | 2026-12-21 |
| Evaluation configs | 1,000 per Region per account | EV | 2026-12-21 |
| Evaluations token throughput | up to 1M tokens/min (large Regions) | EV | 2026-12-21 |
| A/B tests per gateway | 1 | QUOTA | 2026-12-21 |
| Dataset scenarios per dataset | 1,000 | QUOTA | 2026-12-21 |
| Registry keyword search | up to 1,000 results, pages of 50; hybrid/semantic up to 20 | DH | 2026-12-21 |
| Cross-account observability | 100,000 log groups per monitoring acct; 5 monitoring accts per source | DH | 2026-12-21 |
| Trace put-to-get latency | under 10 s | DH | 2026-12-21 |
| Buyer approval validity | 15 min after approval | PAYC | 2026-12-21 |
| Payments Regions (paying) / agentic commerce | 12 / 5 | RGN | 2026-12-21 |

## 4. Launch timeline

| Date | What | Source |
|---|---|---|
| Jul 2025 | AgentCore preview | DH |
| Oct 2025 | AgentCore GA in 9 Regions | DH |
| Dec 2025 | Policy (preview), Evaluations (preview), episodic memory, API Gateway targets, custom-claims JWT | DH |
| Feb 2026 | Evaluations latency about 50% lower | DH |
| Mar 2026 | Policy GA (13 Regions); Evaluations GA (13 built-ins); one-click observability for Memory and Gateway; Memory resource policies and record streaming; Gateway/Evaluations control-plane PrivateLink | DH |
| Apr 2026 | Registry preview; OBO token exchange; 3LO for MCP targets GA; VPC egress for Identity, Gateway, Runtime; memory metadata filters; cross-account observability | DH |
| May 2026 | Payments preview; Gateway MCP sessions, SSE, elicitation, sampling, progress | DH |
| Jun 2026 | Gateway inference and HTTP passthrough targets; Runtime targets GA; Policy plus Bedrock Guardrails; Web Search GA; Secrets Manager references | DH |
| Jul 2026 | Private Key JWT; unified span destination (default from 20 Jul); expanded Evaluations frameworks | DH |
| Aug 2026 | Registry `agent-registry` namespace (6 Aug) and GA; Gateway configurable rate limits; Payments GA (upto/MPP, Quick create); Memory IngestData, flexible namespaces, JSON; skill and third-party evaluators; Memory and Policy in GovCloud | DH, REGM, PAYGA |
| Sep 2026 | Identity Consent Portal; Evaluations TypeScript support | DH |
| Oct 2026 | MCP Tasks; private CA; Step Functions connector; model fallback; InvokeModel on inference targets; LTM TTL; STM consumption pricing; multi-dimension evaluators; CLI v1.0 | DH |
| 30 Oct 2026 | Old `bedrock-agentcore` registry namespace shut down | REGM |
| Nov 2026 | 2,000 TPS gateway default; STREAM interceptors; domainOverride; Marketplace connector; Web Answer; RCPs and JWT-claim keys; agentic commerce payments; dataset evaluation (preview); Insights; Registry search types and skill packages | DH |
| Dec 2026 (re:Invent, 30 Nov-4 Dec) | IAM for agents / workload identity and JWT-SVID (preview); third-party guardrails and streaming effects; Strands Box (preview); Registry quarantine, EKS auto-detect, entitlement discovery and fleet cost (preview); cost visibility (preview); evaluation price cuts; Greenlight (preview); Bedrock Gateway (gated preview); `SKIP_FAILED` listing | DH, RECAP, GL |

## 5. Misconceptions and gotchas
- "Gateway is only an MCP tool server": it also proxies HTTP/A2A and routes LLM calls with fallback. [V GWST]
- "AgentCore Gateway = Amazon Bedrock Gateway": no; Bedrock Gateway (gated preview) governs model spend with dollar budgets. [V RECAP]
- "Rate limits cap dollars": no; they are RPS, RPM, TPM and connections. Dollars: Bedrock Gateway budgets; agent payments: Payments session caps. [V DH, RECAP, PAYC]
- Tool names and Cedar actions carry the `Target___` prefix; renaming a target breaks policies and code. [V GWNAME, POLT]
- `AUTHENTICATE_ONLY` and `NONE` authorize nothing; without a policy engine, interceptor or target auth, anyone gets through. Token passthrough is for onboarding; use OBO in production. [V GWIN]
- API/SDK-created targets don't get credential permissions on the service role. [V GWOUT]
- Anyone with UpdateGateway can flip Policy to LOG_ONLY or detach it. [V POLM]
- Temporal policies need the client to send the session-ID header; counts reset per session; editing a temporal policy ends open sessions (HTTP 409). Docs now prefer Dogwood; Cedar still works. [V POLT, POLCC]
- Memory IAM namespace values need leading and trailing slashes; a missing custom variable silently skips extraction. Long-term memory is async, so not instantly retrievable. [V MEMNS, MEMT]
- `GetWorkloadAccessTokenForUserId` trusts any string; prefer the JWT path and deny it where unused. [V WAT]
- Registry deadline was 30 Oct 2026, not 17 Sep; new customers since 6 Aug 2026 can't use the old namespace. [V REGM]
- Payments session spend limits don't cover agentic-commerce intents (buyer approval does). [V PAY]
- No spans until Transaction Search is enabled once per account and Region. [V OBS]
- "13 built-in evaluators" (GA, CDK README) is no longer the full list. [V DH, EVPT]

## 6. Likely questions (short answers)
- Hundreds of SaaS tools without a huge context? One gateway with semantic search; agent calls `x_amz_bedrock_agentcore_search` first (25/min cap). [V GWSRCH, QUOTA]
- Act as the user in Salesforce or Google? 3LO (USER_FEDERATION) with session binding, or OBO if the IdP supports it; tokens kept per agent and user in the vault. [V BIND, OBO, IDT]
- Okta, Entra ID, Auth0? Inbound `CUSTOM_JWT` with a discovery URL; outbound built-in providers; Entra OBO preconfigured. [V GWIN, IDP, OBO]
- Block refunds over $500 without manager approval? Policy on `context.input.amount` plus a temporal `formerly within` approval; test in LOG_ONLY; Greenlight can draft and prove it. [V POLC, POLT, GL]
- Multi-tenant memory? Tenant namespace variables with `allowedValues`, IAM namespace conditions, per-tenant memory for strict isolation, CMK. [V MEMNS]
- Per-tenant throttling? Gateway rate limits on a JWT claim, wildcard default, `rate=0` emergency block. [V DH]
- Datadog or Langfuse instead of CloudWatch? `DISABLE_ADOT_OBSERVABILITY=true` plus your own OTel export. [V OBS] (Vendor guides [U].)
- Evaluate agents not on AgentCore? Yes, with OTel GenAI or OpenInference spans carrying `session.id`; recommendations and A/B tests work on Lambda, EKS or off AWS. [V DH]
- Evaluation cost? Built-in 10x and custom 3x cheaper since re:Invent 2026; see the pricing page. [V RECAP]
- Agents paying for APIs safely? Payments over x402 or MPP, Coinbase or Privy wallets, per-session `maxSpendAmount`; AWS Billing for Marketplace sellers. [V PAY, PAYC]
- Find and govern all agents? Agent Registry: org or account auto-detection, approvals, quarantine, MCP discovery endpoint. [V REG, DH]
- Bypass the gateway to the Runtime? Blocked with `aws:SourceArn` (IAM) or `allowedWorkloadConfiguration` (JWT). [V DH]

## 7. Visual and animation ideas (ordered steps)
1. User-delegated access (Runtime -> Identity vault -> Gateway): user gets IdP JWT -> app calls Runtime with bearer JWT -> authorizer validates, extracts iss+sub -> Runtime calls GetWorkloadAccessTokenForJWT, passes WAT to agent -> agent calls GetResourceOauth2Token (OBO or USER_FEDERATION) -> if vault is empty: auth URL shown, user consents, callback checks user and calls CompleteResourceTokenAuth, token stored -> agent calls Gateway with scoped token -> Gateway validates, Policy decides, outbound provider adds target token -> SaaS API responds. [V WAT, BIND, OBO, GWOUT]
2. Policy decision: `tools/call RefundTool___process_refund {amount: 450}` -> engine builds principal (OAuthUser: sub, tags), action, resource (gateway ARN), `context.input` -> evaluates permits/forbids (default deny, forbid wins; temporal block reads session history by session ID; guardrail block calls provider) -> ENFORCE allows/denies (LOG_ONLY only logs) -> decision to CloudWatch and spans. [V POLCC, POLC, POLT]
3. Memory: CreateEvent (actorId, sessionId, namespace variables) -> short-term store -> async extraction per strategy -> consolidation (reflection for episodic) -> record under resolved namespace, record-stream event -> next session RetrieveMemoryRecords (semantic + metadata filter) -> TTL expiry. [V MEMT, MEMNS, DH]
4. Trace waterfall: AgentCore.Runtime.Invoke -> agent loop (model call, tool call) -> Gateway span (policy, temporal latency attributes) -> target call -> Memory span; session.id baggage ties traces into a session; evaluation scores per trace or session. [V OBS, POLT, EVPT]
5. x402 payment: agent GETs paid API -> 402 (amount, recipient, asset, network) -> ProcessPayment in a PaymentSession -> budget and expiry check, wallet credential via Identity, sign -> retry with `X-PAYMENT` (MPP: `Authorization`) -> merchant verifies, returns content -> logs and spans to CloudWatch. [V PAYC, DH]
6. Rate limits: request (claims, tool, model) -> most specific entry per limit -> RPS, TPM and connection buckets (AND) -> pass or 429; show a `rate=0` block. [V DH]
7. Registry: publisher drafts and submits -> curator approves -> consumer agent searches via MCP endpoint (hybrid) -> admin quarantines workload, Runtime sessions stop. [V REG, DH]

## 8. Hands-on resources
- https://github.com/awslabs/agentcore-samples : official samples; Registry migration tool under `01-features/07-centralize-and-govern-your-ai-infrastructure/03-registry/`. [V REGM]
- https://github.com/aws/agentcore-cli : CLI v1 with gateway, identity, memory, payment and policy commands. [V DH]
- https://github.com/awslabs/mcp (amazon-bedrock-agentcore-mcp-server): drive Runtime, Memory, Browser, Code Interpreter from an IDE. [V DH]
- https://github.com/aws/agent-toolkit-for-aws (payments skill); https://github.com/strands-agents/box (Strands Box, `policy.dw`); https://dogwood-policy.github.io/dogwood/ (Dogwood guide). [V PAY, GL, POLT]
- Greenlight tutorial: https://docs.aws.amazon.com/greenlight/latest/userguide/getting-started.html [S snippet]
- Docs quick starts: gateway-quick-start.html, identity-getting-started-cognito.html, policy-getting-started.html, payments-getting-started.html, strands-sdk-memory.html, memory-integrate-lang.html. [V links seen]
- Blog walkthroughs: https://aws.amazon.com/blogs/machine-learning/build-reliable-ai-agents-with-amazon-bedrock-agentcore-evaluations/ (ground truth) and https://aws.amazon.com/blogs/machine-learning/the-agent-evaluation-playbook-built-in-deepeval-and-autoeval-on-agentcore/ (DeepEval, AutoEval); CI and ECS posts linked in 2.6 and 2.2. [S]
- Workshop Studio workshops: not verified [U].

## 9. Open questions and unverified items
- `Builtin.ContextRelevance`: appears in one AWS blog but not on the docs prompt-template list. The CDK README still says 13. [U]
- The full list of MCP protocol versions the Gateway accepts in `supportedVersions` (only 2025-11-25 and 2026-07-28 were seen). [U]
- Launch date of temporal policies and Dogwood support (not in DH; notes say Aug 2026; Greenlight Dec 2026 uses Dogwood). [U]
- The natural-language policy generation API name and limits. [U]
- Short-term memory branching (`branch`, `rootEventId`) and the typical long-term extraction delay. [U]
- The LangGraph long-term store class name. [U]
- Named third-party observability vendor guides (Langfuse, Datadog, Arize, Dynatrace and others). [U]
- IAM Identity Center as an inbound IdP for Gateway (not in the provider list). [U]
- Exact Payments GA day (2026-08-18 per search index). [S]
- Exact date of the AwsBilling connector. [U]
- Launch date of Registry public discovery and Publishers. [U]
- Registry Region count: DH says 9 at the Aug launch plus 4 in Oct, but the Regions table shows 10 (incl. GovCloud). Re-check before quoting. [U]
- Pricing details for Gateway, Policy, Memory, Evaluations and Payments are left to the pricing researcher (pricing page not read here). [U]
