# Deep dive B (day10) - visuals spec for the VISUALS agent

Content agent: placeholders are in `content_a/b/c.html`. Build each in `src/day10/anims.js` with day-unique helper names (prefix `d10`). Facts below are verified (research/12b-platforms.md, dated 2026-12-22); do not add facts that are not here or in the research file. Plain ASCII only, plain hyphens, `->` in code. Every competitor fact shown must carry "as of Dec 2026" somewhere on the visual (caption or footer). Icons: only `ic:` keys from src/shared/icons.js (bedrock, agentcore, cognito, iam, s3, cloudwatch, marketplace, eventbridge, lambda, privatelink, user, users, app, database, docs, chat, internet, client, ...); for every non-AWS vendor use an `ab:'XX', col:'#hex'` tile (no vendor logos). Suggested tile colours (no purple, no gradients): Microsoft `#2d6be0`, Google `#159a5a`, Databricks `#d9480f`, Snowflake `#1c8ad6`, OpenAI `#444444`, Anthropic `#b5651d`, Salesforce `#0b7bbd`, ServiceNow `#2f8f6f`.

Placeholders (10): diagrams dg-d10families, dg-d10foundry, dg-d10coexist, dg-d10claude (4); animations a-d10layers, a-d10renames, a-d10mcpbridge (3); widgets w-d10rosetta, w-d10choose, w-d10claims (3). Swappable slots on dg-d10foundry (ftype), dg-d10coexist (dp) and dg-d10claude (cpath).

Quiz/checkpoint: `QUIZ` needs 5 questions for each of d10s1..d10s9 and 10 for d10cp; base them on the section text. `test_cfg.json` suggestion: `{"qsec":"d10s2","term":"Snowflake"}` ("Snowflake" appears many times; "Gateway" is another option).

---

## 1. dg-d10families (diagram, section "Why a mental map")

Purpose: show the four families of agent platform around a startup's AWS account, and that each one connects to AWS.

Layout (left to right, ~900x360):
- Group `cloud` "AWS Cloud" (centre-left) containing group `account` "Startup AWS account" with nodes: `user` "Users" (outside, left, kind ext), `app` "Your app", `agentcore` "AgentCore", `bedrock` "Bedrock".
- Right side, four `ext` boxes stacked: "Hyperscalers" (tiles MS "Foundry", GG "Gemini platform"), "Data platforms" (DB "Databricks", SF "Snowflake"), "Model labs" (OA "OpenAI", AN "Anthropic"), "SaaS agents" (SA "Agentforce", SN "ServiceNow", CS "Copilot Studio").
- Edges: Users -> Your app -> AgentCore -> Bedrock (solid). AgentCore -> Data platforms label "MCP tool"; Databricks -> Bedrock label "external model" (dashed); Model labs -> Bedrock label "models on Bedrock" (dashed); AgentCore <-> SaaS agents label "A2A"; Hyperscalers: dashed edge to AgentCore label "Entra / ADK / A2A".
- Steps (if stepped, 4): 1 "Hyperscaler platforms: AWS, Microsoft Foundry, Google's agent platform cover most layers." 2 "Data platforms: Databricks and Snowflake run on AWS; agents call them through MCP." 3 "Model labs: OpenAI and Anthropic models and harnesses reach you through Bedrock." 4 "SaaS agents: Agentforce, ServiceNow, Copilot Studio work inside their app; connect over A2A or MCP."
- Footer caption: "Families as of Dec 2026. Sources: vendor docs listed at the end of the page."

## 2. a-d10layers (animation, section "The layers to compare")

Purpose: build the 13-layer stack bottom-up, one layer per step, with the AWS product on the left half of each bar and a "same job elsewhere" hint on the right.

Steps (13 + 1 summary = 14). Each step adds one horizontal bar; the newest bar highlights. Caption per step:
1. "Model access: which models, through which API. AWS: Bedrock." right hint "Foundry models / Model Garden / Unity Gateway"
2. "Framework / SDK: where the loop is written. AWS: Strands or any framework." hint "Agent Framework / ADK / Agents SDK"
3. "Managed runtime / harness: who runs and isolates the loop. AWS: AgentCore Runtime and Harness." hint "Agent Runtime (3 vendors use the name)"
4. "Tool gateway / MCP. AWS: AgentCore Gateway." hint "Toolboxes / Agent Gateway / Unity AI Gateway / Snowflake MCP server"
5. "Identity for agents. AWS: AgentCore Identity." hint "Entra identity / Agent Identity"
6. "Memory. AWS: AgentCore Memory." hint "Memory (preview) / Memory Bank / Lakebase memory"
7. "Knowledge / RAG / vectors. AWS: Knowledge Bases, S3 Vectors." hint "Foundry IQ / RAG Engine / AI Search / Cortex Search"
8. "Guardrails. AWS: Bedrock Guardrails, AgentCore Policy." hint "Content Safety / Model Armor"
9. "Evaluation. AWS: AgentCore Evaluations." hint "MLflow evaluation / Agent evaluation"
10. "Observability. AWS: AgentCore Observability (OTEL to CloudWatch)." hint "MLflow Tracing / Application Insights / Unified Trace Viewer"
11. "Governance / registry. AWS: AWS Agent Registry." hint "Entra Agent Registry / Agent Registry / Unity Catalog"
12. "Data platform integration. AWS: Gateway targets, Athena, partner MCP." hint "native in Databricks and Snowflake"
13. "Pricing model. AWS: consumption (tokens, vCPU-hours, GB-hours, calls)." hint "credits / seats / harness-based billing"
14. Summary: all bars visible; caption "13 layers. Name the layer first, then the vendor. As of Dec 2026."
Predict (optional, after step 7): "Which layer decides whether a tool call is allowed?" reveal "A policy layer (AgentCore Policy), not the content guardrail."
Use `ic:bedrock` (1), `ic:agentcore` (3-6, 9-11), `ic:s3` (7), `ic:cloudwatch` (10), `ic:costexplorer` (13) on the AWS half.

## 3. w-d10rosetta (widget, section "The layers to compare") - the main matrix

Purpose: filterable layer-by-vendor matrix ("Rosetta stone"). Controls: a vendor chip row (AWS, Microsoft, Google, Databricks, Snowflake, OpenAI, Anthropic; multi-select, default all), a layer dropdown (All + 13 layers), and a "status" filter (All / GA only / Preview-beta only). Cells show the product name; hover or click shows a tooltip with one-line what/why, status, source key and "read 2026-12-22". "not checked" cells render greyed with the text "not checked - do not quote". No horizontal scroll: at narrow widths switch to one card per vendor for the chosen layer. Footer: "As of Dec 2026. Sources: research/12b-platforms.md."

Data rows (layer | AWS | Microsoft | Google | Databricks | Snowflake | OpenAI | Anthropic). Status in brackets; source key from research/12b in braces.
1 Model access | Bedrock (Converse, Messages, OpenAI-compatible) [GA] {r05} | Foundry model catalog (GPT-4o, Llama, DeepSeek examples) [GA] {MSF1} | Model Garden, over 200 models [GA] {GCP2} | Unity Gateway + Foundation Model APIs; external models incl. Bedrock [GA] {DBX2, DBX4} | Cortex models, `auto` selection; cross-region inference [GA] {SNO1, SNO4} | Responses API [GA] {OAI1} | Claude API / Messages API [GA] {ANT1}
2 Framework | Strands; any framework [GA] {r03} | Microsoft Agent Framework (.NET, Python; Go preview) [GA; Go preview] {MSF2} | ADK [GA] {GCP4} | Bring your own (LangGraph, Agno, CrewAI, Claude Code SDK, OpenAI Agents SDK); Omnigent [GA] {DBX1} | Agent object (no SDK needed) {SNO1} | Agents SDK {OAI1} | Claude Agent SDK {r10b}
3 Runtime / harness | AgentCore Runtime (microVM per session), Harness [GA] {r01} | Agent Runtime: prompt, voice, hosted agents {MSF1} | Agent Runtime (formerly Agent Engine); Managed Agents API {GCP2} | Agent Runtime on Databricks Apps; DurableAgentServer; Sandbox {DBX2} | Cortex Agents runs the loop {SNO1} | Agents API: managed Codex harness {OAI1} | Claude Managed Agents [beta] {ANT1}
4 Tool gateway / MCP | AgentCore Gateway (MCP, HTTP, inference targets) [GA] {r02} | Toolboxes (one managed MCP endpoint); APIM AI gateway {MSF1, MSF3} | Agent Gateway {GCP2} | Managed MCP servers; Unity AI Gateway {DBX2} | Snowflake-managed MCP server; MCP connectors {SNO3} | MCP in Agents API; hosted tools {OAI1} | MCP servers in Managed Agents; on Bedrock via AgentCore Gateway {ANT1, ANT2}
5 Identity | AgentCore Identity (Cognito, Okta, Entra; token vault; OBO) [GA] {r02} | Microsoft Entra identity, RBAC {MSF1} | Agent Identity (unique ID per agent) {GCP1, GCP2} | Unity Catalog permissions; Sandbox downscoped access {DBX1} | Snowflake roles; OAuth / External OAuth for MCP {SNO1, SNO3} | not checked | IAM on Bedrock and Claude Platform on AWS {ANT2, ANT3}
6 Memory | AgentCore Memory [GA] {r02} | Memory: user profile, chat summary, procedural [preview] {MSF5} | Sessions, Memory Bank, Memory Profiles {GCP1, GCP2} | Agent memory and sessions, backed by Lakebase {DBX2} | Threads; user memory in Snowflake CoWork {SNO1, SNO2} | Agents API sessions; SDK sessions {OAI1} | Sessions in Managed Agents {ANT1}
7 Knowledge / vectors | Knowledge Bases, S3 Vectors, OpenSearch [GA] {Day 6 page, research/02} | Foundry IQ (Azure AI Search); file search {MSF5} | RAG Engine, Vector Search {GCP2} | AI Search (formerly Vector Search page) {DBX3} | Cortex Search (hybrid) {SNO5} | file search tool (not checked in detail) -> render as "not checked" | not checked
8 Guardrails | Bedrock Guardrails; AgentCore Policy for tool calls [GA] {r02, r05} | Foundry guardrails, 4 intervention points (tool points preview) {MSF4} | Model Armor {GCP3} | Unity Gateway guardrails; contextual policies in SQL {DBX1, DBX2} | not checked | Guardrails library (open source) {OAI2} | not checked
9 Evaluation | AgentCore Evaluations [GA] {r02} | Foundry evaluations {MSF1} | Agent evaluation, simulation {GCP2} | MLflow evaluation (LLM judges, custom scorers) {DBX2} | Cortex Agent evaluations {SNO1} | Evals retired 2026-11-30 {OAI2} | not checked
10 Observability | AgentCore Observability (OTEL, CloudWatch) [GA] {r02} | Tracing, metrics, Application Insights {MSF1} | Observability, Unified Trace Viewer {GCP2} | MLflow Tracing, traces in Unity Catalog {DBX2} | Monitoring: threads, logs, traces {SNO1} | Agents API observability {OAI1} | not checked
11 Governance / registry | AWS Agent Registry [GA 2026-08] {r02} | Entra Agent Registry; Foundry Control Plane {MSF1, MSF4} | Agent Registry {GCP2} | Unity Catalog registry for agents, tools, models {DBX1} | Schema-level agent objects; RBAC {SNO1} | Connector Registry (2025 beta; status not checked) -> "not checked" | not checked
12 Data platform integration | Gateway targets; Athena/Glue; partner MCP {r02, r11-day8} | Foundry IQ; connectors (not compared) | connectors in Gemini Enterprise app {GCP1} | native (Unity Catalog, Genie) {DBX2} | native (Analyst, Search) {SNO1} | not checked | not checked
13 Pricing model | consumption: tokens, Runtime vCPU-h and GB-h (no CPU charge in I/O wait), Gateway calls {r01} | not checked | not checked | not checked | credits: orchestration tokens, Analyst tokens, Search index size x time, warehouse for custom tools {SNO1} | not checked (AgentKit tools were "included with standard API model pricing" in Oct 2025; do not quote today) | Claude Platform on AWS bills through AWS Marketplace {ANT3}

Tooltip text examples: "AgentCore Runtime - one microVM per session, any framework or model. GA. Source research/01. Read 2026-12-22." / "Model Armor - screens prompts and responses; Google says it works in other clouds. Source GCP3. Read 2026-12-22."

## 4. dg-d10foundry (diagram, section "Microsoft Azure AI Foundry")

Purpose: show Foundry Agent Service pieces next to their AWS counterparts, with a swappable slot for the agent type.

Layout: two columns. Left group `ext` "Microsoft Foundry (as of Dec 2026)" with tiles: MS "Agent Runtime" (slot node `ftype`), MS "Toolboxes", MS "Guardrails", MS "Memory (preview)", MS "Entra identity", MS "APIM AI gateway". Right group `cloud` "AWS" with `agentcore` "Runtime / Harness" (slot-linked), `agentcore` "Gateway", `bedrock` "Guardrails", `agentcore` "Memory", `agentcore` "Identity", `agentcore` "Gateway inference". Dashed "same job" edges between rows. One extra edge: APIM AI gateway -> `bedrock` "Bedrock models" label "Microsoft docs: Bedrock supported".

Slot `ftype` (agent type), options:
- `prompt` "Prompt agent": left node label "Prompt agent"; right node "AgentCore Harness". Note: "Instructions, model and tools; Foundry runs it with no code. AWS counterpart: AgentCore Harness (config-defined loop, no harness charge)."
- `hosted` "Hosted agent": left "Hosted agent (container)"; right "AgentCore Runtime". Note: "Your code and framework in a container with a managed endpoint, scaling and identity. AWS counterpart: AgentCore Runtime (microVM per session)."
- `voice` "Voice-based prompt agent": left "Voice prompt agent (Voice Live)"; right "Runtime + Nova Sonic". Note: "Real-time voice without hosting orchestration. On AWS the Day 8 voice pattern runs Nova Sonic bidirectional streaming on Runtime."
- `resp` "Responses API from elsewhere": left "Responses API"; right "Bedrock APIs". Note: "Call Foundry models and tools from an agent you already run. AWS counterpart: call Bedrock (Converse, Messages, OpenAI-compatible) from your own compute."

## 5. a-d10renames (animation, section "Google Cloud agent platform")

Purpose: a timeline of 2025-2026 renames and retirements so learners can decode old blogs. One row per product; each step slides the old name to the new name with a dated caption.

Steps (7 + summary):
1. "Jun 2025: Google transfers A2A to the Linux Foundation; AWS, Cisco, Google, Microsoft, Salesforce, SAP, ServiceNow found the project." (old: "Google A2A" -> new: "Linux Foundation A2A project")
2. "Apr 2026, Google Cloud Next: Vertex AI -> Gemini Enterprise Agent Platform ('the evolution of Vertex AI')."
3. "2026: Vertex AI Agent Engine -> Agent Runtime."
4. "Dec 2026 docs: Google's overview calls it 'the Gemini platform (or, simply Gemini)'."
5. "2026: Azure AI Foundry -> Microsoft Foundry." (Foundry roles renamed too: Azure AI User -> Foundry User)
6. "Jun 3, 2026 announced; Nov 30, 2026 effective: OpenAI Agent Builder and Evals retired; Agents SDK recommended." (render as struck-through, not renamed)
7. "Dec 2026 docs: Databricks Vector Search page -> Databricks AI Search; Snowflake Intelligence page -> Snowflake CoWork."
8. Summary caption: "Map by function, not by name. All as of Dec 2026; vendor sources at the end of the page."
Predict (after step 3): "A blog says 'deploy to Vertex AI Agent Engine'. What is that called now?" reveal "Agent Runtime on Gemini Enterprise Agent Platform."

## 6. dg-d10coexist (diagram, section "Databricks") - REQUIRED swappable slot

Purpose: how an agent on AgentCore uses a data platform the customer already has, with a swappable "data platform" slot.

Layout (~960x420):
- `user` "Users" (ext, left) -> group `cloud` "AWS Cloud" > `region` "Same AWS Region" > `account` "Startup account": `app` "Your app" -> `agentcore` "Runtime (agent)" -> `agentcore` "Gateway" ; Runtime -> `bedrock` "Bedrock"; `agentcore` "Identity" near the edge (label "user sign-in"); `cloudwatch` "Observability".
- Slot node `dp` (right, group `ext` "Data platform (customer's)") connected Gateway -> dp with edge label set by slot; optional reverse edge dp -> Bedrock (dashed) set by slot.
- Edge labels: use `lp` to avoid collisions; keep labels <= 3 words.

Slot `dp`, options and notes:
- `dbx` "Databricks": node tile DB "Databricks (Unity Catalog)"; Gateway -> dp label "MCP (OAuth)"; dashed dp -> Bedrock label "external model". Note: "Agent on AgentCore calls Databricks-managed MCP servers (Genie, AI Search, SQL) through Gateway with OAuth; Unity Catalog permissions still apply. Inside Databricks, Model Serving can call Bedrock as an external model with a Unity Catalog service credential that references an IAM role, optionally over PrivateLink. (MCP pairing: this guide's pattern; Bedrock provider: Databricks docs.)"
- `snow` "Snowflake": node tile SF "Snowflake (Cortex Agent)"; Gateway -> dp label "MCP (OAuth)"; no reverse edge. Note: "Snowflake-managed MCP server exposes one Cortex Agent as the tool; Snowflake OAuth or External OAuth with your IdP; RBAC per tool; results leave Snowflake to the caller; recursion depth capped at 10. Set CORTEX_ENABLED_CROSS_REGION to an AWS value to keep inference on AWS."
- `none` "No data platform": node `s3` "S3 + Athena" and `bedrock`-adjacent "Knowledge Bases" instead; Gateway -> Lambda label "tools". Note: "No data platform yet: the Day 8 data analyst pattern (S3, Glue, Athena, S3 Vectors) on AWS, with Knowledge Bases for documents."
Steps (5): 1 "User signs in; Identity validates the token." 2 "Your app calls the agent on Runtime." 3 "Agent calls Bedrock for reasoning." 4 "Agent calls the data platform through Gateway (the slot)." 5 "Traces go to CloudWatch; the data platform keeps its own audit."

## 7. a-d10mcpbridge (animation, section "Snowflake")

Purpose: one request from an AgentCore agent to Snowflake data over the Snowflake-managed MCP server, hop by hop, with the auth on each hop.

Lanes (left to right): User | Runtime agent | AgentCore Gateway (+ Policy) | Snowflake MCP server | Cortex Agent | Analyst / Search.
Steps (8):
1. "User asks: 'Which enterprise customers churned last quarter?' The app sends it with the user's JWT to Runtime."
2. "The agent decides it needs data and calls the tool business_data_agent through Gateway."
3. "Gateway Policy checks: may this agent and user call this tool? Allowed."
4. "Gateway gets an OAuth token for Snowflake (External OAuth against the company IdP, least-privileged role)."
5. "The Snowflake-managed MCP server checks the role's grant on this tool (access to the server does not grant the tools)."
6. "The Cortex Agent plans and calls Cortex Analyst (SQL over a semantic view) and Cortex Search; row-access policies apply."
7. "Result returns to Gateway and the agent. Note: results now leave Snowflake, to the caller and its model provider."
8. "The agent answers with Bedrock; one agent:run counted against Snowflake's 1,000 requests per minute account limit."
Predict (after step 5): "Does access to the MCP server let a role call every tool on it?" reveal "No. Snowflake grants each tool separately."
Caption footer: "Snowflake behaviour from Snowflake docs, as of Dec 2026. The Gateway side is the AgentCore pattern from Day 6."

## 8. dg-d10claude (diagram, section "OpenAI and Anthropic as platforms")

Purpose: three ways to use Claude through AWS, who operates each and who processes the data. Swappable slot `cpath`.

Layout: `client` "Your agent" (in group `account` "Your AWS account" inside `cloud`) -> slot node `cp` -> model tile AN "Claude". Side info box (text node) shows Operator / Processor / Billing / Endpoint from the slot. For the Managed Agents option, add `agentcore` "Runtime (tool sandbox)", `agentcore` "Gateway (MCP tools)", `eventbridge` "Scheduler" inside the account.
Slot `cpath` options and notes:
- `bedrock` "Claude in Amazon Bedrock": node `bedrock` "Bedrock"; info "Operator: AWS. Processor: AWS. Billing: AWS service usage. Endpoint: bedrock-runtime or bedrock-mantle." Note: "AWS-native. Anthropic points FedRAMP High and 'AWS as sole processor' requirements here."
- `cpaws` "Claude Platform on AWS": node tile AN "Claude Platform on AWS" plus `marketplace` "Marketplace" linked dashed "billing"; info "Operator: Anthropic. Processor: Anthropic. Billing: AWS Marketplace. Endpoint: aws-external-anthropic.{region}.api.aws." Note: "Full Claude API, features typically same day; IAM (SigV4) or API key; PrivateLink; separate capacity pool. Workspaces created before 2026-09-18 might process outside AWS."
- `cma` "Claude Managed Agents on Bedrock (beta)": node `bedrock` "Bedrock /anthropic"; show Runtime, Gateway, Scheduler nodes; info "Operator: AWS. Billing: AWS. Status: beta." Note: "Anthropic's harness; built-in tools run in a sandbox in your account (AgentCore Runtime gives each session its own container); MCP tools through AgentCore Gateway; EventBridge Scheduler can start sessions. Not ZDR-eligible."
Footer: "From Claude docs, as of Dec 2026."

## 9. w-d10choose (widget, section "Handling the comparison conversation") - discovery chooser

Purpose: answer 5 discovery questions (radio buttons), get a recommended starting pattern with reasons and the layers to check. Title-only option cards with what/why tooltips (user preference), selection glow, no ticks.

Questions and options:
Q1 "Who uses the agent?" - (a) "Our customers, inside our product" (b) "Our staff, inside one SaaS app" (c) "Our staff, across tools"
Q2 "Where is the governed data?" - (a) "Databricks" (b) "Snowflake" (c) "AWS (S3, RDS, Redshift)" (d) "Mostly in SaaS apps"
Q3 "Who signs users in?" - (a) "Cognito" (b) "Entra ID" (c) "Okta" (d) "Google"
Q4 "Which framework does the team know?" - (a) "None yet" (b) "LangGraph" (c) "ADK" (d) "OpenAI Agents SDK" (e) "Microsoft Agent Framework"
Q5 "Any operator or processor rule?" - (a) "None" (b) "AWS must be the only processor / FedRAMP High" (c) "Need Anthropic's newest beta features first"
Output rules (show the matching lines, in this order):
- Q1=b -> "Consider buying that SaaS vendor's agents (Agentforce, ServiceNow, Copilot Studio) for this workflow; connect your own agents over A2A or MCP later." (AIB-C01: buy)
- Q1=c -> "Consider AWS Quick for employee agents (Day 8) before building."
- Q1=a -> "Build the product agent on AgentCore Runtime (or Harness if config is enough)."
- Q2=a -> "Coexistence: Databricks behind one governed MCP tool in Gateway; Databricks can call Bedrock as an external model." Q2=b -> "Coexistence: Snowflake-managed MCP server exposing one Cortex Agent; Gateway with OAuth." Q2=c -> "Day 8 data analyst pattern or Knowledge Bases." Q2=d -> "SaaS MCP servers or APIs as Gateway targets; A2A to SaaS agents."
- Q3=b -> "AgentCore accepts Entra ID JWTs; Identity's Microsoft provider does on-behalf-of for Graph." Q3=a/c -> "Built-in JWT authorizer with Cognito or Okta." Q3=d -> "Any OIDC provider works with the JWT authorizer; check the discovery URL and claims." (Note for builder: the last line is generic OIDC; keep wording as given.)
- Q4=a -> "Start with Strands or AgentCore Harness." Q4=b/c/d/e -> "Keep the framework; AgentCore Runtime runs any framework (docs list Strands, LangGraph, ADK, OpenAI Agents SDK; check yours)."
- Q5=b -> "Claude in Amazon Bedrock, not Claude Platform on AWS." Q5=c -> "Claude Platform on AWS (Anthropic operates, Marketplace billing) for day-one features; keep Bedrock as a fallback."
Footer: "A starting point for discussion, not a verdict. Facts as of Dec 2026."

## 10. w-d10claims (widget, section "Handling the comparison conversation") - claim checker quiz

Purpose: the learner sees a claim a customer or colleague might make and classifies it: "Accurate (as of Dec 2026)", "Out of date", "Wrong", "Not checked - say you will check". Reveal shows the answer, a one-line correction and the source key. 12 cards, one at a time, score at the end, "retry missed".

Claims (answer | correction | source):
1. "Vertex AI Agent Engine is where we deploy ADK agents." | Out of date | It is now Agent Runtime on Gemini Enterprise Agent Platform. | GCP2, r11-day8
2. "We'll build it visually in OpenAI Agent Builder." | Out of date | Agent Builder and Evals have been unavailable since 2026-11-30; OpenAI recommends the Agents SDK. | OAI2
3. "Databricks can't use Bedrock models." | Wrong | Model Serving supports the amazon-bedrock external model provider with an IAM role credential. | DBX4
4. "A2A is Google's proprietary protocol." | Wrong | Linux Foundation project since 2025-06-23; AWS is a founding member. | A2A1
5. "Claude Platform on AWS is the same as Claude on Bedrock." | Wrong | Anthropic operates Claude Platform on AWS and is the data processor; AWS operates Bedrock. | ANT3
6. "Foundry's agent guardrails are GA." | Wrong | Agent guardrails for content safety are preview; tool call and tool response points are preview. | MSF4
7. "Snowflake Cortex Agents data never leaves Snowflake." | Wrong | Web search and MCP connectors use the public internet, and MCP tool results go to the external client. | SNO1, SNO3
8. "Azure APIM's AI gateway can govern Bedrock models." | Accurate | Microsoft's docs name Amazon Bedrock as a supported non-Microsoft provider. | MSF3
9. "Claude Managed Agents on Bedrock runs its tools in our AWS account." | Accurate | Built-in tools run in a sandbox in your account (AgentCore Runtime) or on your machine. | ANT2
10. "Databricks Agent Bricks is a no-code builder only." | Out of date | Since DAIS 2026 the docs call it a developer platform "built for developers who write code". | DBX2
11. "Foundry costs less than AgentCore for our workload." | Not checked | Pricing was not verified for this page; ask for the source and model your workload. | research/12b
12. "Snowflake Intelligence was discontinued." | Wrong | The docs page shows the business-user app as Snowflake CoWork. | SNO2
Footer: "Claims checked against vendor docs on 2026-12-22."

---

## Suggested shots (for shots.json, 10-20)
- d10-01-top.png (day10.html, 1440,900); d10-02-layers (el=a-d10layers&n=14); d10-03-rosetta (el=w-d10rosetta); d10-04-rosetta-dark (dark=1); d10-05-foundry slots (slot=ftype:hosted); d10-06-renames (el=a-d10renames&n=8); d10-07-coexist-dbx (slot=dp:dbx); d10-08-coexist-snow (slot=dp:snow); d10-09-coexist-none (slot=dp:none); d10-10-mcpbridge (n=8); d10-11-claude-cma (slot=cpath:cma); d10-12-choose; d10-13-claims; one at 870,900 and one at 390,844 (rosetta card mode).

## Export suggestions
- FLASH_D10 (25-40 cards): one per row of the vocabulary decoder, each rename, each "Claude through AWS" path, the 13 layers, Snowflake MCP auth, Databricks Bedrock provider auth, A2A origin date.
- QBANK_D10 (6-10): "Why not do it all in Databricks?", "Customer quotes a competitor price", "Entra ID shop", "FedRAMP High and Claude", "Snowflake data safety over MCP", "ADK team", "Agentforce already bought".
- EXAM_D10 (12-18): `s` must be d10s1..d10s9; tag aib for build/buy/partner and Marketplace, cca for Anthropic surfaces, aip for AWS service choice per layer.
