# 12b - Deep dive B: Platform map, AWS and the alternatives (checked 2026-12-22)

Facts used on the Deep dive B page (day10.html). Competitor facts were read on the vendor's own docs or official blog on 2026-12-22 and are stated "as of Dec 2026" on the page.
Tags: [V] read today on the primary page. [S] secondary or vendor quote on another vendor's page. [U] not verified: left off the page or labelled "not checked".
AWS facts come from research/01, 02, 05 and 08 (already [V]) unless a new URL is given.

## Source key

- MSF1 https://learn.microsoft.com/en-us/azure/foundry/agents/overview (updated 2026-12-18)
- MSF2 https://learn.microsoft.com/en-us/agent-framework/overview/ (updated 2026-10-28)
- MSF3 https://learn.microsoft.com/en-us/azure/api-management/genai-gateway-capabilities (updated 2026-06-25)
- MSF4 https://learn.microsoft.com/en-us/azure/foundry/guardrails/guardrails-overview (updated 2026-12-12)
- MSF5 https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/what-is-memory (updated 2026-12-16)
- MSF6 https://learn.microsoft.com/en-us/microsoft-copilot-studio/fundamentals-what-is-copilot-studio (updated 2026-12-21)
- GCP1 https://cloud.google.com/blog/products/ai-machine-learning/the-new-gemini-enterprise-one-platform-for-agent-development (Google Cloud Next 2026)
- GCP2 https://docs.cloud.google.com/gemini-enterprise-agent-platform/overview (serves the "Gemini platform" overview)
- GCP3 https://docs.cloud.google.com/model-armor/overview
- GCP4 https://adk.dev/ (ADK home; google.github.io/adk-docs redirects here)
- A2A1 https://developers.googleblog.com/en/google-cloud-donates-a2a-to-linux-foundation/ (2025-06-23)
- A2A2 https://a2a-protocol.org/latest/
- DBX1 https://www.databricks.com/blog/agent-bricks-dais-2026
- DBX2 https://docs.databricks.com/aws/en/agents/concepts
- DBX3 https://docs.databricks.com/aws/en/vector-search/vector-search (serves "Databricks AI Search")
- DBX4 https://docs.databricks.com/aws/en/generative-ai/external-models/
- SNO1 https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents
- SNO2 https://docs.snowflake.com/en/user-guide/snowflake-cortex/snowflake-intelligence (serves "Overview of Snowflake CoWork")
- SNO3 https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-mcp
- SNO4 https://docs.snowflake.com/en/user-guide/snowflake-cortex/cross-region-inference
- SNO5 https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-search/cortex-search-overview
- OAI1 https://developers.openai.com/api/docs/guides/agents (openai.com/agent-platform/ redirects here)
- OAI2 https://openai.com/index/introducing-agentkit (with the 2026-06-03 update banner)
- ANT1 https://platform.claude.com/docs/en/managed-agents/overview
- ANT2 https://platform.claude.com/docs/en/managed-agents/amazon-bedrock
- ANT3 https://platform.claude.com/docs/en/build-with-claude/claude-platform-on-aws
- SF1 https://www.salesforce.com/agentforce/
- SF2 https://admin.salesforce.com/blog/2026/build-with-confidence-inside-the-new-agentforce-builder (403 today; [V] in research/08 Q56)

## 1. Microsoft (Foundry)

- Foundry Agent Service is "a managed platform for building, deploying, and scaling AI agents. Build with any framework, any supported model from the Foundry model catalog, and a single entry point for model inference and tools." [V MSF1]
- Three agent types: prompt agent (declarative, Foundry runs it), voice-based prompt agent (through Voice Live), hosted agent (your code and framework as a container; managed endpoint, scaling, identity). Or call the Responses API from an agent you run elsewhere. [V MSF1]
- Components table: Agent Runtime (hosts prompt and hosted agents; conversations, tool calls, lifecycle); Toolboxes (curate web search, file search, code interpreter, MCP servers, OpenAPI tools once and share them through "a single managed MCP endpoint with centralized authentication, governance, and versioning"); Models (GPT-4o, Llama, DeepSeek named as examples); Observability (tracing, metrics, evaluations, Application Insights); Optimization (agent optimizer, preview); Identity and Security (Microsoft Entra identity, RBAC, content filters, virtual network isolation); Publishing (Microsoft Teams, Microsoft Copilot, Entra Agent Registry). [V MSF1]
- Name: Azure AI Foundry is now Microsoft Foundry. [V research/08 Q48; MSF1 title]
- History from research/08: next-gen Agent Service GA March 2026 (Responses API based, private networking, MCP OAuth passthrough) [V Q49]; Hosted Agents, Voice Live, Toolboxes GA July-August 2026 [V Q50]; Microsoft Agent Framework GA [V Q51]; publishing to Teams and M365 Copilot GA June 2026 [V Q59].
- Microsoft Agent Framework: .NET, Python and Go (Go in public preview, needs Go 1.26+). Four areas: Agents (tools and MCP; providers include Microsoft Foundry, Anthropic, Azure OpenAI, OpenAI, Ollama and more), Harness Agent (planning and todos, context compaction, file access and memory, tool approval, observability), Workflows (functional and graph-based), Integrations. Python package `agent-framework`. [V MSF2]
- Guardrails: a guardrail is a named collection of controls; four intervention points: user input, tool call (preview, agents only), tool response (preview, agents only), output. Uses Azure AI Content Safety classifiers. Agent guardrails for content safety in Foundry Agent Service are in preview. Hosted agents also get network egress controls (GA except Transform rules). Risks include hate, sexual, self-harm, violence, user prompt attacks, indirect attacks, protected material, PII (preview), task adherence (preview); groundedness (preview, models only) retires 2027-04-30 in Azure OpenAI. Guardrails apply only to agents developed in Foundry Agent Service, not other agents registered in the Foundry Control Plane. [V MSF4]
- Memory (preview): managed long-term memory; three types: user profile, chat summary, procedural; item-level CRUD and default TTL. Microsoft points to Foundry IQ (Azure AI Search) knowledge bases for curated organizational content and the file search tool for user documents. [V MSF5]
- APIM AI gateway: a set of capabilities in Azure API Management (not a separate offering), all tiers. Manages OpenAI Chat Completions or Responses, Anthropic Messages (v2 tiers), Google Vertex AI APIs; models in Microsoft Foundry "or non-Microsoft providers such as Amazon Bedrock"; unified model API (preview) with one OpenAI-compatible endpoint; remote MCP servers and A2A agent APIs; expose REST APIs as MCP servers; token quotas, load balancing, logging. Can be integrated into Foundry. [V MSF3]
- Copilot Studio: "a graphical, low-code studio for building and managing AI-powered agents and workflows"; publishes to Teams, Microsoft Copilot, websites, mobile apps; agents can be given their own account; harness choice (Microsoft Copilot harness, Customer Conversation harness, standard harness) affects reasoning, capability "and how it's billed". [V MSF6]
- Pricing: [U] not checked; page says "not checked".

## 2. Google Cloud

- Gemini Enterprise Agent Platform is "our new developer platform and evolution of Vertex AI" (Google Cloud Next 2026; research/08 dates it 2026-04-22). Build, scale, govern, optimize. Low-code Agent Studio, ADK, A2A and MCP. [V GCP1]
- Scale: improved Agent Runtime; agent-to-agent orchestration; Memory Bank and Memory Profiles. Govern: Agent Identity ("a unique cryptographic ID" per agent), Agent Gateway, Model Armor (prompt injection, tool poisoning, sensitive data leakage). Optimize: Agent Simulation, Agent Observability. Gemini Enterprise app for employees (Agent Designer no-code, Inbox, Projects, Canvas); partner agents (Adobe, Oracle, Salesforce, ServiceNow, Workday) from Google Cloud Marketplace in the Agent Gallery. [V GCP1]
- Docs (Dec 2026) call it "the Gemini platform (or, simply Gemini)": over 200 foundation models. Build: ADK, Studio, Agent Garden, CodeMender, Model Garden, RAG Engine, Vector Search, Managed Agents API on Agent Platform (config-driven, REST-first, managed sandbox; Agents API + Interactions API). Scale: Agent Runtime (sub-second cold starts, long-running agents), Sessions, Memory Bank, Code Execution. Govern: Agent Registry (agents, tools, MCP servers), Agent Identity, Agent Gateway ("central policy enforcement point to govern all agent tool calls"), Governance Policies, AI threat and vulnerability scanning, Verify AI. Optimize: Agent evaluation (Multi-Turn AutoRaters, Online Evaluation), simulation, Observability (Unified Trace Viewer), prompt optimization. [V GCP2]
- Vertex AI Agent Engine is now Agent Runtime. [V research/11-day8-verify, ADK README]
- Model Armor: screens prompts and responses; works for AI "in Google Cloud or other cloud providers"; prompt injection and jailbreak, responsible AI categories, CSAM, sensitive data protection, document and image screening; templates with confidence thresholds. [V GCP3]
- ADK: workflows plus agents and code (`Workflow(edges=...)`), `agents-cli` (create, eval, deploy, observe); deploy targets shown: Agent Runtime, Cloud Run, GKE. [V GCP4]
- A2A origin: Google created A2A; on 2025-06-23 the Linux Foundation formed the Agent2Agent project with AWS, Cisco, Google, Microsoft, Salesforce, SAP and ServiceNow, seeded with Google's transfer of the spec, SDKs and tooling; more than 100 companies supported it then. [V A2A1] Spec v1.0 with SDKs in Python, Go, Java, JavaScript, C#/.NET, Rust; A2A CLI. [V A2A2]
- Pricing: [U] not checked.

## 3. Databricks

- Agent Bricks expanded at DAIS 2026 into "a comprehensive agent platform for developers": any model and any harness. Over 100k agents built since launch; 1+ quadrillion tokens per year; customers AstraZeneca, 7-Eleven, Fox Corporation, Block. Models: OpenAI, Anthropic, Gemini, Qwen, Kimi added, Grok via a SpaceX partnership. Harnesses: LangGraph, Agno, CrewAI, Claude Code SDK, OpenAI Agents SDK; deploy with horizontal autoscaling to Databricks Apps; managed version of the open-source meta-harness Omnigent. MCP support in Unity Catalog (Google Drive, JIRA, Slack, GitHub); Genie Ontology; Databricks Agent Tools; Agent memory service "powered by Lakebase"; Document Intelligence (GA: ai_parse_document, ai_extract, ai_classify); Databricks Sandbox (secure VMs, downscoped UC access); Unity AI Gateway (catalog of agents, models, MCPs, skills; fine-grained access; per-user and per-group budgets; routing); traces in the Lakehouse, LakeWatch; contextual policies in SQL; Unity Catalog registry for agents, tools, models. [V DBX1]
- Docs (Agent Bricks concepts): Agent Runtime hosts agents from any framework or harness on Databricks Apps; DurableAgentServer (sync, streaming, background, crash recovery); "AgentKit adds durable execution" (Databricks' own AgentKit, not OpenAI's); Databricks Sandbox; memory and sessions backed by Lakebase; MCP servers (Genie Agents, AI Search, UC functions, SQL); Genie One MCP server; MLflow tracing, evaluation (LLM judges, custom scorers, expert feedback) and monitoring, traces storable in Unity Catalog; Unity Gateway for models (Foundation Model APIs and external providers), MCP servers and skills with guardrails, rate limits, usage tracking; Agent Bricks CLI and agent.toml. Legacy builders Knowledge Assistant and Supervisor Agent "no longer recommended for new agents". Genie Agents = no-code agents; Genie One = business users. [V DBX2]
- Name: the Vector Search docs URL now serves "Databricks AI Search": vector, full-text keyword (Beta), hybrid search, reranking; index from Delta tables with auto sync; HNSW with L2. [V DBX3]
- On AWS: Databricks Model Serving external models support provider `amazon-bedrock`; auth by a Unity Catalog service credential (IAM role), instance profile or access keys; AWS PrivateLink to the provider through an NCC private endpoint; data may be processed outside the origin region depending on the model. [V DBX4]
- Pricing: [U] not checked.

## 4. Snowflake

- Cortex Agents: "a fully managed agentic platform for building and running AI agents within Snowflake's governed environment"; plan, use tools, reflect loop; tools: Cortex Analyst (SQL over semantic views), Cortex Search, analytical search (preview), code execution (Python sandbox), Data to Chart, custom tools (stored procedures, UDFs), agent skills, MCP connectors to remote MCP servers, agent toolsets, web search. Threads keep context. Model `auto` recommended. Access: SNOWFLAKE.CORTEX_USER or CORTEX_AGENT_USER plus privileges on tools. Rate limit 1,000 requests per minute per account, 500 burst. Tools that reach external services (web search, MCP connectors) go over the public internet. [V SNO1]
- Cost shape: orchestration charged by tokens; Cortex Analyst per token; Cortex Search by index size and time; custom tools by warehouse; orchestration budgets, resource budgets, per-user quotas. Rates in the Snowflake Service Consumption Table (not read). [V SNO1]
- Snowflake Intelligence: the docs URL for Snowflake Intelligence now serves "Overview of Snowflake CoWork", "a ready-to-use agentic application" for business users, powered by the Cortex Agent API; Deep Research mode (up to 10 minutes), user memory, automations, document generation; inherits row-access and column-level policies. CoCo = Cortex Code. [V SNO2]
- Snowflake-managed MCP server: `CREATE MCP SERVER ... FROM SPECIFICATION`; tools CORTEX_AGENT_RUN, CODING_AGENT, CORTEX_SEARCH_SERVICE_QUERY and others; Snowflake OAuth by default, optional External OAuth with your IdP; RBAC per tool; "Tool results leave Snowflake"; recursion depth limit 10; Snowflake recommends exposing one Cortex Agent as the client-facing tool. [V SNO3]
- Cortex Search: hybrid (vector and keyword) search, no embedding or index maintenance to manage; RAG and enterprise search; retrieval layer for Cortex Agents. [V SNO5]
- On AWS: cross-region inference across AWS, Azure and GCP; options ANY_REGION, AWS_GLOBAL, AWS_US, AWS_EU and more, DISABLED; same-cloud traffic stays on the provider backbone; credits billed in the requesting region, no egress charge; in US Commercial Gov, FedRAMP High and DoD regions processing occurs "on FIPS-validated infrastructure such as AWS Bedrock FIPS endpoints". [V SNO4]
- Which vendor's models Cortex serves in commercial regions on AWS: [U] not checked; the page does not claim Cortex calls Bedrock outside the gov regions.

## 5. OpenAI

- Developers docs, Agents guide: Agents API ("Run an agent with the Codex harness managed by OpenAI"; long-running tasks; OpenAI-hosted sandbox, self-hosted sandbox or none; compaction, multi-agent orchestration, programmatic tool calling, MCP), Agents SDK (loop in your app; tools, handoffs; your runtime and sandbox), Responses API (call models directly; hosted tools), ChatKit (embedded chat). [V OAI1]
- AgentKit (Oct 2025) had Agent Builder, Connector Registry, ChatKit, Evals; Guardrails is "an open-source, modular safety layer" (Python and JavaScript libraries). Update 2026-06-03: Agent Builder and Evals wound down; unavailable from 2026-11-30; OpenAI recommends the Agents SDK for code and "Workspace Agents in ChatGPT" for natural-language use cases. [V OAI2]
- Agents API beta date (2026-09-10): [S] only, not on the page.
- On AWS: OpenAI models and gpt-oss on Bedrock; Bedrock Managed Agents for OpenAI (preview). [V research/08 P6, P18; Day 8 page]
- ChatGPT Enterprise apps: [U] not checked; left out.

## 6. Anthropic

- Claude Managed Agents: "Pre-built, configurable agent harness that runs in managed infrastructure"; status beta, header `managed-agents-2026-04-01`; not ZDR-eligible (except self-hosted under Legacy ZDR); platforms: Claude API, Amazon Bedrock, Claude Platform on AWS, Claude Models on Google Cloud (Anthropic managed), all beta. Concepts: Agent (model, prompt, tools, MCP servers, skills), Environment (Anthropic-managed cloud sandbox or self-hosted), Session, Events. [V ANT1]
- On Bedrock: AWS operates and bills it; requests signed with AWS credentials to `bedrock.{region}.amazonaws.com/anthropic`; built-in tools run in a sandbox in your AWS account or own machine; AgentCore Runtime runs the built-in tools and gives each session its own container; AgentCore Gateway gives MCP tools (incl. AWS Web Search Tool); EventBridge Scheduler can start sessions. [V ANT2]
- Claude Platform on AWS: Anthropic operates it; AWS provides auth (SigV4 or API key), IAM and billing through AWS Marketplace; Anthropic is the data processor; separate capacity pool; PrivateLink supported; base URL `aws-external-anthropic.{region}.api.aws`; features typically same day as the Claude API. For FedRAMP High or AWS as sole processor, Anthropic points to Claude in Amazon Bedrock. Workspaces created before 2026-09-18 might process outside AWS. [V ANT3]
- Claude Code: research/10b [V], used as written (terminal agent, Agent SDK, Bedrock support).

## 7. SaaS agent platforms

- Salesforce: "Agentforce is the AI agent platform that delivers 24/7 autonomous support at enterprise scale"; use cases service, contact center, field service, employee, sales, IT. [V SF1] Agentforce Builder (Feb 2026), enhanced Atlas Reasoning Engine, Agent Script for "hybrid reasoning". [V research/08 Q56] Flex Credits metering: [S], left off.
- ServiceNow: founding member of the Linux Foundation A2A project (2025-06-23) [V A2A1]; its EVP named "AI Agent Control Tower" in that announcement [S, ServiceNow quote on Google's blog]. servicenow.com product pages returned HTTP 403 today: product details [U], page labels ServiceNow as "not checked beyond this".
- Microsoft Copilot Studio: see MSF6. [V]
- Google Gemini Enterprise app and partner agents from Oracle, Salesforce, ServiceNow: [V GCP1]

## 8. AWS side (from research/01, 02, 05, 08)

- AgentCore: 13 services (Harness, Runtime, Memory, Gateway, Identity, Code Interpreter, Browser, Observability, Payments, Evaluations, Optimization, Policy, Registry). Usable independently or together. microVM per session. CPU not charged during I/O wait. Identity works with Cognito, Okta, Entra. [V research/01 summary, research/08 2.7]
- Gateway: MCP, HTTP (incl. A2A) and Inference targets; outbound OAuth to MCP server targets. [V research/02]
- Guardrails: Bedrock Guardrails; in AgentCore Policy at the gateway layer (Jun 2026); third-party guardrail providers (Dec 2026). [V research/02]
- Amazon Bedrock Gateway (gated preview, separate from AgentCore Gateway): Okta, Entra or IAM sign-in, per-user or group model allow-lists, dollar budgets. [V research/02]
- Claude on Bedrock: bedrock-runtime and bedrock-mantle endpoints. [V research/05]
- AWS Marketplace AI Agents and Tools category (2025-07-16). [V research/08 Q42]
- AWS Quick, Kiro, AWS Ops Agent, Nova Act. [V research/11-day8-verify]

## Counts

- New facts verified today on vendor primary sources: about 70 facts from 27 pages read (Microsoft 6, Google 4, A2A 2, Databricks 4, Snowflake 5, OpenAI 2, Anthropic 3, Salesforce 1). Blocked with HTTP 403: SF2 (Salesforce admin blog) and servicenow.com product pages.
- Not verified, left off or labelled: pricing for Foundry, Google, Databricks and Salesforce; ServiceNow product details; ChatGPT Enterprise apps; OpenAI Agents API beta date; which model vendors back Cortex AI on AWS in commercial regions; Lakebase details beyond "backs agent memory and sessions".
