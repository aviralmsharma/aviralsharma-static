# Build plan: "AgentCore and more" - multi-day study guide

Status: plan agreed 2026-12-21 (decisions in section 12). Stage 1 built 2026-12-21 (engine, hub, Day 1; 71 headless checks pass). Waiting for review before stage 2.
Build: `python src/build.py`. Checks: `python src/tools/test_pages.py`. Screenshots: `python src/tools/shots.py <outdir>`.

All facts here are as of 2026-12-21. Evidence is in `research/01..08` (each fact tagged [V] = primary source read that day, [S] = secondary only, [U] = not verified).

---

## 1. Goal

After 8 study days you can explain, design, review and build the multi-agent systems startup customers ship on AWS: models on Amazon Bedrock, agents in Strands (or the customer's own framework), tools and agents connected over MCP and A2A, run and governed on Amazon Bedrock AgentCore. You can also defend the design against a CTO's questions.

By the end you can:
- Whiteboard an agent system end to end, including how the user signs in (Cognito, Okta, Entra ID, IAM), the inbound authorizer, the runtime, Gateway, Identity, Policy, Memory, observability and evaluation.
- Pick a model per role (lead vs worker), size quotas, set up caching and estimate the cost of one conversation.
- Choose a multi-agent pattern, or argue for a single agent, and name the ways these systems fail (MAST).
- Read MCP 2026-07-28 and A2A 1.0 messages and spot the security mistakes (token passthrough, tool poisoning, SSRF).
- Answer "why AgentCore instead of LangGraph on ECS, Vertex or Foundry" with facts.

---

## 2. Plan at a glance

| Day | Theme | Levels | Core study | Sections | Optional lab |
|---|---|---|---|---|---|
| 1 | Agents and the model layer | L100-L300 | 2:26 | 11 + checkpoint | Converse tool use with boto3 |
| 2 | Strands Agents and the Claude harnesses | L100-L300 | 2:20 | 11 + checkpoint | First Strands agent with a tool, a hook and an interrupt |
| 3 | Multi-agent systems: patterns and failure modes | L200-L400 | 2:10 | 10 + checkpoint | Swarm vs Graph on the same task |
| 4 | Protocols and tool design: MCP, A2A, AG-UI, Skills, payments | L100-L400 | 2:06 | 10 + checkpoint | MCP server + client; two agents over A2A |
| 5 | AgentCore I: platform, Harness, Runtime, tools | L100-L400 | 1:54 | 8 + checkpoint | Deploy with the AgentCore CLI, then as a Harness |
| 6 | AgentCore II: Gateway, Identity, Policy, Greenlight, Memory, Registry, Payments | L200-L400 | 2:12 | 10 + checkpoint | Gateway + JWT + Policy; Memory |
| 7 | Production: observability, evaluation, security, cost | L300-L400 | 2:00 | 8 + checkpoint | Traces + on-demand evaluation |
| 8 | Architectures, business value, landscape, capstone | L200-L400 | 2:30 | 12 | - |
| - | Exams (mixed, AIP-C01, AIB-C01, CCAR-F styles), Q&A bank, cheat sheet, flashcards, revision sheet | all | 0:45 per exam | - | - |

- Core total: 17 h 58 min over 8 days; no day exceeds 2:30, so nothing spills into the next day. Each day adds a 30-minute break to its session budget.
- Certification goals woven in: AWS GenAI Developer - Professional (AIP-C01), AWS AI Business Strategist (AIB-C01) and Anthropic's Claude Certified Architect - Foundations (CCAR-F). See section 9 and research/09.
- Optional blocks (labs, videos, deep dives) add about 7-9 h. One "Hide optional" switch removes them.
- Why this order: each day uses only what earlier days taught. AgentCore Runtime speaks HTTP, MCP, A2A and AG-UI, Gateway is an MCP server, and Identity is OAuth, so the protocols (Day 4) come before the platform (Days 5-6). Day 1 still shows the whole map, including AgentCore, so you know where everything lands.

---

## 3. What the research changed (headline corrections)

These go into a "What changed in 2026" box on Day 1, and each one gets a `chg` chip where it is taught.

1. **AgentCore Gateway is no longer "MCP tools only".** It has three target categories: MCP (aggregated into one MCP server), HTTP passthrough (Runtime agents, A2A) and inference (routes LLM calls by the `model` field, with fallback). Added Jun-Oct 2026.
2. **"Amazon Bedrock Gateway" is a separate product** (gated preview, re:Invent 2026). It gives per-user and per-group model allow-lists and dollar budgets that stop requests at the limit. Smart routing (also gated preview) claims 40-50% lower inference cost.
3. **AWS Agent Registry:** the old `bedrock-agentcore` registry namespace shut down on 30 Oct 2026, not 17 Sep. The new `agent-registry` namespace launched on 6 Aug 2026.
4. **Runtime is no longer ARM64-only.** x86_64 has been available on platform V2 since Nov 2026, and the choice can't be changed later. V2 is the default for new runtimes. P75 cold start is about 2 s, against 5.4-30 s on V1, but create and update now take minutes.
5. **Runtime "Instances"** (GA Aug 2026) run on EC2 in your account: 14-day sessions and G7 GPUs. They are billed as EC2 plus a 12% fee (7.8% on G-series).
6. **The Python starter toolkit** (`agentcore configure/launch`) is deprecated and has a security bulletin. Use the npm `@aws/agentcore` CLI (v1.0, Oct 2026).
7. **MCP 2026-07-28 is stateless.**
   - Removed: the `initialize` handshake and the `Mcp-Session-Id` header.
   - Added: `server/discover`, a `_meta` block on every request, and MRTR in place of server-initiated requests.
   - Deprecated: Roots, Sampling, Logging and Dynamic Client Registration.
8. **A2A 1.0.0 (2026-03-12) changed the wire format:** PascalCase methods such as `SendMessage`, `TASK_STATE_*` values and flattened parts. AWS A2A samples still use 0.3.
9. **Claude Opus 5.6 and Sonnet 5.6 launched on Bedrock on 2026-12-21.**
   - They are reachable only through cross-Region profiles (`us.`, `global.`).
   - Thinking is always on.
   - Sampling accepts `temperature` 1.0, `top_p` 0.99 or neither. `tool_choice` accepts `auto` or `none` only.
   - Opus 5.6 needs the `aws_review` data retention mode (up to 30 days, possible human review) unless the account is approved for ZDR or Enterprise Frontier Safeguards.
10. **`strands-agents-tools` is deprecated** and raises an error at import. Strands now ships vended tools and a wider family: harness, Evals, Box, Shell, Stash and Decider.
11. **Bedrock Agents (classic) is closed to new accounts** since 2026-07-30. New builds go to AgentCore Harness or to code on Runtime.
12. **AgentCore Payments** went GA in Aug 2026 in 12 Regions (not the 4 of the preview). Agentic commerce (Amazon Pay, Stripe, PayPal) followed in Nov 2026.
13. **Policy now recommends Dogwood,** a Cedar superset with `when temporal {}` and `when guardrails {}` blocks. Temporal rules only work if the client sends a policy session header.
14. **Runtime prices on the pricing page changed.** The Runtime example now uses $0.1276 per vCPU-hour and $0.0169 per GB-hour. The 2025 figures survive only in the Browser and Code Interpreter examples. The live rate table loads by script, so it must be re-read at build time.

---

## 4. Output and file layout

```
learn/agentic/agentcore-and-more/
  index.html                hub: day cards with progress, concept map, plan, final exam, toolkit
  day1.html ... day8.html   one page per day; each opens from disk on its own
  revision.html             15-minute printable one-pager across all 8 days
  PLAN.md                   this file
  research/                 01-08 evidence notes (done)
  src/
    build.ps1               builds index.html and the day pages (UTF-8 without BOM, ReadPart helper)
    shared/                 p1_head.html (CSS, sidebar), p4_engine.js (engine),
                            p6_diagrams.js (architecture renderer + service tiles),
                            p7_widgets.js (calculators, matrices, JSON message viewer)
    day1/ ... day8/         content.html, data.js (SECTIONS, QUIZ, FLASH, QBANK), anims.js
    hub/                    content.html, data.js (EXAM bank, GLOSSARY, CMAP)
```

**Why per-day pages (decision 1):**
- The reference guide (postgres-vacuum) is about 430 KB for 2 hours. One file for 16+ hours would be 3-4 MB and slow to edit and load.
- Per-day pages stay in the same size class, and each day's timer gets its own budget.
- All pages share one localStorage key family (`acm-guide-v1`), so the hub can show progress for every day. Shared storage across file:// pages gets tested in stage 1. If it fails, each page keeps its own progress.

---

## 5. Rules

**Carried over from `learn/README.md` and your earlier feedback:**
- Verified facts only, levels in order, and a "First look" callout wherever a later concept is needed early.
- Slide-independent text, plain hyphens, nothing collapsed by default, and `[Optional]` blocks with read times.
- Very dark theme, per-option quiz explanations in high-contrast text, and the compact study timer with pace and finish times.
- Pinned section headings with progress bars, Mark as read, page and menu font steppers, flashcards, the exam, the Q&A bank, the cheat sheet, oEmbed-verified videos and a revision sheet.

**New for this guide:**
- **Date stamp:** "Facts as of 2026-12-21" on every page, and "re-verify before quoting to a customer" on fast-moving facts.
- **Chips:** the existing `v` (version-dependent), `aws` and `bd` (beyond the basics), plus:
  - `prev`: Preview or gated preview, may change.
  - `chg`: changed in 2026, so older blogs and samples say otherwise.
- **Talk tracks instead of a Presenter view:** there is no deck. Each section gets a 60-90 second "Talk track: what to say to a startup CTO" box, plus "Likely questions" from CTOs and SAs.
- **Glossary popovers:** hover a term to see its definition and the section that teaches it.
- **Code:**
  - Python first, with TypeScript where Strands TS differs.
  - Every snippet is checked against the current docs.
  - No account IDs; ARNs show `<account-id>`.
- **Lab safety:** labs never use `NONE` inbound auth or an unauthenticated public endpoint. Every resource carries your standard tag set (Project, Environment, Owner, ManagedBy, CostCenter). Each lab ends with cleanup commands.

---

## 6. Page and section anatomy

**Each day page contains:**
1. A "Today" header with goals, the plan table and the computed time.
2. The sections.
3. A "Day recap" (10 key facts, 5 minutes).
4. A "Day checkpoint" (10 questions; 80% = day ready).
5. That day's flashcards.
6. A link to the next day.

**Each section** follows README section 4, with presenter notes replaced by the talk track. In order:
1. One-sentence summary.
2. Concept.
3. Visuals.
4. Callouts: tip, aws, misconceptions.
5. Talk track.
6. Likely questions.
7. Optional video.
8. Teach it back.
9. Mini quiz: 5 questions, each with an explanation per option.

---

## 7. Day-by-day content

Visual codes:
- **A** = step-through animation (Play/Step/Back/Reset with predict pauses)
- **W** = interactive widget
- **D** = architecture diagram in AWS style
- **V** = verified short video (optional)

### Day 1 - Agents and the model layer (2:26)
Goal: say what an agent is, show how tool use works on Bedrock, and pick and configure models.

| # | Lv | Section | Min | Visuals | Content |
|---|---|---|---|---|---|
| d1s0 | GO | Start here | 6 | D agent stack, W concept map (8 days) | How the days work; the stack model -> framework -> protocols -> platform -> production; where each AgentCore service is taught; the "What changed in 2026" box |
| d1s1 | L100 | What an agent is | 12 | A agent loop with stop counter; vocabulary cards (each with a mini diagram) | LLM + tools + loop + memory; workflows vs agents; stop conditions. First look: autonomy levels (AWS Agentic AI Security Scoping Matrix: no, prescribed, supervised, full agency). V F8NKVhkZZWI, 4LINhsEZEDI |
| d1s2 | L100 | Tokens, context and cost basics | 12 | W token meter (chat -> agent -> multi-agent) | Tokens, context window, input vs output prices. Agents use about 4x the tokens of chat, multi-agent systems about 15x (Anthropic). Context rot (Chroma, 18 models). First look: context engineering |
| d1s3 | L200 | Tool use on Bedrock | 16 | A one Converse tool round trip with the real JSON blocks | `toolConfig`; `toolChoice` (auto, any, tool; Claude 5.6 allows only auto or none); toolUse and toolResult blocks; stopReason values. Structured outputs (`outputConfig.textFormat`, strict tools, `additionalProperties: false`, first compile up to about 90 s). Always set maxTokens |
| d1s4 | L200 | Bedrock endpoints and APIs | 14 | D endpoint map, W "which API?" chooser | bedrock-runtime vs bedrock-mantle. Converse, InvokeModel, Messages, OpenAI Responses and Chat Completions: what exists only on each endpoint. Bedrock API keys vs SigV4. First look: Guardrails |
| d1s5 | L200 | Model IDs, inference profiles, quotas | 14 | A cross-Region routing (CloudTrail `inferenceRegion`), W quota and burndown calculator | Base, geographic and global IDs; data residency is the choice; global is about 10% cheaper. IAM needs the profile ARN plus the foundation-model ARN. Quota reserves input + max_tokens; output burndown can be 10x. Tiers: Reserved, Priority, Standard, Flex (Claude 5.x: Standard only). Batch is 50% off |
| d1s6 | L200 | The model catalog for agents | 18 | W model explorer (colour-coded matrix: provider, capability, lifecycle) | 19 providers and 100+ models.<br>- Claude: Opus 5.6, Sonnet 5.6, Fable 5.2, Haiku 5.5.<br>- Amazon: Ergo-1.0 (open weight), Nova 2 Lite, Nova 2 and 2.5 Sonic.<br>- OpenAI: GPT-6.x, GPT-5.6, gpt-oss.<br>Also Legacy and EOL dates, and the Claude 5.6 request rules: thinking always on, sampling limits, refusals as a stop reason, aws_review retention |
| d1s7 | L200 | Beyond Bedrock: other providers | 10 | D one agent, five model paths (swap the provider in place; the auth shown on each edge) | Anthropic API; Claude Platform on AWS (Anthropic-operated, IAM auth, Marketplace billing, Anthropic is the processor); OpenAI, Gemini, OpenRouter, Ollama; vLLM or SGLang on EKS or SageMaker AI. Why a startup picks each, and the "why Bedrock" answers |
| d1s8 | L300 | Choosing models for multi-agent roles | 12 | W model picker (task traits -> lead and worker suggestion + why) | Lead vs worker models (Opus or Fable lead, Sonnet workers). Anthropic's +90.2% result. Effort parameter; routing and cascades; IPR supports no Claude model; smart routing `prev` |
| d1s9 | L300 | Prompt caching and token levers | 12 | A prefix hit and miss (a timestamp breaks it), W break-even calculator | `cachePoint`; 5-minute and 1-hour TTLs; 512-token minimum on Claude 5.x. Writes cost 1.25x the input price (2x for 1 h), reads 0.1x; you need 2 requests per TTL to break even. Fragmentation; order tools -> system -> messages; no caching with batch. V N3tqEBWFD00 |
| d1s10 | L200 | The Claude Messages API (Anthropic exam lens) | 12 | A one Messages request with tool_use / tool_result blocks, side by side with Converse | Messages API on Bedrock (`/anthropic` path, Invoke) and on the Anthropic API; `stop_reason` values and what to do for each (tool_use, end_turn, max_tokens, refusal); `tool_choice`; structured output; prompt caching with `cache_control`; batch. Where the AWS and Anthropic exams test the same idea with different names |
| d1cp | - | Day 1 checkpoint | 8 | quiz | 10 questions |

Optional: Lab 1 (Converse tool use with boto3, about 30 min); deep dive on reasoning and effort per model family; community caching video UbLrtkvBBTk.

### Day 2 - Strands Agents and the Claude harnesses (2:20)
Goal: build, control and observe a single Strands agent, and place Strands among the other frameworks.

| # | Lv | Section | Min | Visuals | Content |
|---|---|---|---|---|---|
| d2s1 | L100 | Strands in one picture | 10 | D Strands family map | Apache-2.0, model-driven loop. Packages `strands-agents` and `@strands-agents/sdk`; Rust in preview. Python 1.70.0 / TS 1.29.0 (2026-12-15) and the versioning policy. Family: harness, Evals, Box, Shell, Stash, Decider. V TD2ihEBkdkY |
| d2s2 | L200 | The agent loop and a first agent | 14 | A event loop with each hook lighting up as it fires | `Agent()`; the default model (BedrockModel with Claude Sonnet 4.6, us-west-2 fallback - set both explicitly, plus max_tokens). Stop reasons; limits (turns, total_tokens, output_tokens); cancel; three kinds of state; snapshots |
| d2s3 | L200 | Tools | 14 | A tool calls -> concurrent execution -> results | `@tool` and ToolContext; TS `tool()` with zod; direct calls; tools run concurrently by default; vended tools; strands-agents-tools deprecated (replacement table); programmatic tool calling. First look: MCP (MCPClient) |
| d2s4 | L200 | Model providers in Strands | 10 | D swap the provider in place | Built-in providers. BedrockModel options: cache_config, guardrail_id, additional_request_fields for thinking. LiteLLM, OpenAI, Anthropic, Gemini, Ollama; `strands.models.routing` |
| d2s5 | L300 | Context, conversation and sessions | 14 | A window filling, then trim vs summarize vs offload | SlidingWindow (default), Summarizing, Null; proactive compression; ContextManager offload. SnapshotSessionManager (the repository managers are deprecated but still used by Swarm and Graph). First look: the AgentCore Memory session manager |
| d2s6 | L300 | Hooks, interrupts and human approval | 14 | A refund tool paused by an interrupt, then resumed (predict the stop reason) | Hook order; cancel_tool; interrupt and resume; interventions (human in the loop, Cedar and Dogwood, steering); retries. First look: Cedar |
| d2s7 | L300 | Streaming, structured output, telemetry | 10 | A stream events reaching a browser | stream_async, callback handlers, SSE to the browser; structured output retries; StrandsTelemetry and the OTel GenAI opt-in. First look: AG-UI |
| d2s8 | L200 | Three things called "harness" | 8 | comparison table | Strands harness (open-source, `create_harness()`, pre-1.0) vs AgentCore Harness (managed service) vs "Strands Harness SDK" (the repo name). When to use which. V AVU2bHX7tcQ |
| d2s9 | L300 | Voice agents with BidiAgent | 8 | A barge-in mid-answer | BidiAgent with Nova 2 or 2.5 Sonic, Gemini Live and OpenAI Realtime; tools during a conversation; barge-in. V pO2rZ6MoN1Y, nqOrydK9ie8 |
| d2s10 | L300 | Strands and the other frameworks | 14 | W framework matrix (green/amber/red, filters, source on hover) | LangGraph, CrewAI, OpenAI Agents SDK, Google ADK, Microsoft Agent Framework, LlamaIndex, Pydantic AI, Mastra, Vercel AI SDK, Claude Agent SDK, smolagents, Agno, AWS Agent Squad. "Keep your framework, add AgentCore". Bedrock Agents classic is closed to new accounts |
| d2s11 | L300 | Claude Code and the Claude Agent SDK as harnesses | 16 | D config layers (CLAUDE.md hierarchy, settings, permissions, hooks, subagents, skills, MCP config), A headless run in CI | Claude Code configuration and workflows (a 20% CCAR-F domain): CLAUDE.md scopes, settings and permission modes, hooks that enforce rules in code, subagents, skills, slash commands, `.mcp.json`, plan mode, headless `-p` for CI/CD. Claude Agent SDK: the same loop as a library, sessions, subagents; running it on AgentCore Runtime. Every detail re-verified against Anthropic docs |
| d2cp | - | Day 2 checkpoint | 8 | quiz | 10 questions |

Optional: Lab 2 (a first Strands agent with a tool, a hook and an interrupt, about 40 min).

### Day 3 - Multi-agent systems: patterns and failure modes (2:10)
Goal: decide one agent vs many, pick the pattern, build it in Strands, and know why such systems fail.

| # | Lv | Section | Min | Visuals | Content |
|---|---|---|---|---|---|
| d3s1 | L200 | One agent or many? | 12 | W one-or-many chooser | Start with one (Anthropic, OpenAI and LangChain all say so). Cognition's two principles. Parallel reads, single writer. About 15x the tokens of chat. When to split |
| d3s2 | L200 | Workflow patterns | 14 | A pattern gallery (6 small flows) | Prompt chaining, routing, parallelization (sectioning, voting), orchestrator-workers, evaluator-optimizer, autonomous agent |
| d3s3 | L300 | Multi-agent architectures | 14 | A one task (refund + order lookup) run three ways, with call counts | Supervisor (agents as tools), handoffs or swarm, graph/DAG, hierarchical, peer-to-peer over A2A, shared state. The names differ by framework (LangChain now says subagents, handoffs, skills, router, custom). First look: A2A. V GDm_uH6VxPY, 4nZl32FwU-o |
| d3s4 | L300 | Strands: agents as tools | 10 | A orchestrator delegates to 3 specialists in parallel | An Agent in `tools`, `as_tool()`; limits are not shared in Python; context isolation. V _QcD5KBe3ZQ |
| d3s5 | L300 | Strands: Swarm | 12 | A handoffs with a shared-context panel and ping-pong detection | Defaults: 20 handoffs, 20 iterations, 900 s total, 300 s per node, repetitive-handoff detection off. The `handoff_to_agent` tool, events, result fields, TS differences. V yG-5rIJoh_8 |
| d3s6 | L300 | Strands: Graph and Workflow | 14 | A conditional edge and a parallel fan-out (predict: when does a node with two parents run?) | GraphBuilder and conditions. A node with several parents runs when ANY parent finishes in Python, and waits for ALL of them in TS. Cycles with limits; nested swarms and graphs; A2A nodes; the vended graph tool; Workflow. V jDeV2V5fJUQ |
| d3s7 | L400 | Case study: a research system | 12 | D lead agent and subagents mapped onto AgentCore, A run | Anthropic's research system: a lead agent, parallel subagents and citations. Effort scaling rules; 3-5 subagents; 1-2K-token summaries; tokens explain 80% of the variance; a starter eval of about 20 queries |
| d3s8 | L400 | Why multi-agent systems fail | 14 | W MAST heat map (click a mode for an example) | MAST: 1,642 traces, 7 frameworks, 14 failure modes in 3 categories. The top modes, and the +9.4% / +15.6% fixes. Also loops, context rot, compounding errors, cost blow-ups |
| d3s9 | L400 | Long-running and durable agents | 10 | A a durable agent survives a crash and waits for a human | Compaction and notes. Lambda durable functions (2025-12-02; waits up to 1 year). Step Functions task tokens. First look: Runtime async work and Instances |
| d3s10 | L300 | Enforce it in code, not in the prompt | 10 | A refund flow: prompt-only rule fails 1 in N runs vs a hook/precondition that never fails | Deterministic gates for actions that must never go wrong (hooks, tool preconditions, Policy), escalation criteria, structured handoffs to humans. Heavily tested in CCAR-F scenarios and AIB-C01 human-oversight skills |
| d3cp | - | Day 3 checkpoint | 8 | quiz | 10 questions |

Optional: Lab 3 (Swarm vs Graph on one task, comparing `accumulated_usage`, about 40 min); re:Invent 2025 session AIM426 (RQfW7eQsXqk, 1 h).

### Day 4 - Protocols and tool design: MCP, A2A, AG-UI, Skills, payments (2:06)
Goal: know which protocol belongs on which edge, read real messages, and secure MCP and A2A.

| # | Lv | Section | Min | Visuals | Content |
|---|---|---|---|---|---|
| d4s1 | L100 | The protocol map | 8 | D+W "which protocol here?" (click an edge on a sample architecture) | MCP = agent to tools, A2A = agent to agent, AG-UI = agent to UI. Skills and AGENTS.md; x402, AP2, ACP. The Agentic AI Foundation (Linux Foundation, 2025-12-09) and who governs what |
| d4s2 | L200 | MCP fundamentals | 14 | A initialize -> tools/list -> tools/call in JSON, W message inspector | Host, client, server; JSON-RPC 2.0; tools, resources, prompts; client features; structured tool output; annotations are untrusted. stdio vs Streamable HTTP (HTTP+SSE deprecated since 2025-03-26); spec versions. V eur8dUO9mvE, CQywdSdi5iA |
| d4s3 | L300 | MCP 2026-07-28: stateless MCP | 14 | A old vs stateless side by side, A MRTR elicitation | No sessions and no initialize; `_meta`; `server/discover`; `subscriptions/listen`; MRTR; Tasks as an extension. Deprecations (removal no earlier than 2027-07-28); new headers and error codes. AgentCore supports 2025-03-26 through 2026-07-28 |
| d4s4 | L400 | MCP authorization and security | 16 | A OAuth discovery, A token passthrough vs exchange, A SSRF trap | OAuth 2.1; PRM (RFC 9728); AS metadata (RFC 8414); resource indicators (RFC 8707). Client ID metadata documents vs pre-registration (DCR deprecated); PKCE; audience checks; the token passthrough ban. Threats: confused deputy, tool poisoning, rug pulls, shadowing; pin tools by hash |
| d4s5 | L300 | A2A 1.0 | 16 | A agent card -> SendMessage -> states -> artifact, A streaming vs push | Agent Card: well-known path, supportedInterfaces, skills, security schemes, signed and extended cards. Task, contextId, TASK_STATE_* values; messages, parts, artifacts; methods; three bindings. The A2A-Version header; 0.3 vs 1.0. V Fbr_Solax1w |
| d4s6 | L300 | A2A vs MCP, and A2A on AWS | 10 | D orchestrator on Runtime calls a partner's A2A agent on EKS (each side with its own auth) | Comparison table; the Runtime A2A contract (port 9000, POST /, card by GET); Strands A2AAgent and server; Gateway HTTP passthrough |
| d4s7 | L300 | AG-UI and agent frontends | 10 | A AG-UI event stream filling a chat UI with tool-call cards | Events (RUN_*, TEXT_MESSAGE_*, TOOL_CALL_*, STATE_SNAPSHOT/DELTA), interrupts, AG-UI 1.0, CopilotKit. Runtime serves AG-UI on 8080 at /invocations or /ws. AG-UI is not A2UI |
| d4s8 | L200 | Agent Skills and AGENTS.md | 8 | A progressive disclosure (descriptions -> SKILL.md -> script) | SKILL.md format and limits; who uses skills (Claude, AgentCore Harness, Strands, coding assistants); AGENTS.md |
| d4s9 | L300 | Agent payment protocols | 10 | A x402: 402 -> sign -> retry -> 200 | x402 (headers, V1 vs V2 names, schemes, the x402 Foundation); MPP; AP2 mandates (v0.2, moving to FIDO); the Agentic Commerce Protocol and the "ACP" name clash |
| d4s10 | L300 | Designing tools agents use well | 12 | A a vague tool vs a well-described one (the model picks the wrong one, then the right one) | Anthropic "Writing effective tools for agents": names and descriptions, few overlapping tools, concise vs detailed responses (206 vs 72 tokens), actionable errors (`isError`), pagination and truncation (Claude Code caps tool output at 25,000 tokens). Maps to the CCAR-F Tool Design and MCP domain (18%) |
| d4cp | - | Day 4 checkpoint | 8 | quiz | 10 questions |

Optional: Lab 4 (an MCP server with a Strands MCPClient, then two Strands agents talking A2A locally, about 45 min).

### Day 5 - AgentCore I: platform, Harness, Runtime, tools (1:54)
Goal: know every AgentCore service, and run agents on Harness and Runtime with the right session, protocol, security and cost settings.

| # | Lv | Section | Min | Visuals | Content |
|---|---|---|---|---|---|
| d5s1 | L100 | AgentCore in one picture | 12 | D platform map (click a tile to jump to where it is taught) | 13 services and their status; use any subset, with any framework and any model. Timeline from preview (2025-07-16) and GA (2025-10-13) to re:Invent 2026. AgentCore Gateway vs Amazon Bedrock Gateway. V usFIb9aEd1U |
| d5s2 | L200 | AgentCore Harness | 14 | A config -> CreateHarness -> READY -> InvokeHarness loop -> streamed events | A loop defined by configuration, with Strands inside. Models, tools, skills, memory (on by default). Limits: 75 iterations, 3600 s. Per-invocation overrides are a trust boundary. Versions and endpoints; export to Strands; no harness fee; managed defaults change, so pin them. Migration from Bedrock Agents classic |
| d5s3 | L300 | Runtime: how a session works | 16 | A one session with CPU and memory meters | One microVM per session; Active, Idle, Stopped; idle 900 s, max 8 h; state is lost. Session IDs of 33+ characters; your backend maps users to sessions; session pinning (V2); 409 retries. HealthyBusy and its anti-pattern; payload and stream limits. V ZxpImQiOzrw |
| d5s4 | L300 | Runtime: protocols and contracts | 12 | W protocol switchboard (pick a protocol, see its contract and a sample request) | HTTP 8080, MCP 8000, A2A 9000, AG-UI 8080, and their paths; configurable port and path; session endpoints. Error codes: 424; 402 means quota exceeded on HTTP; 429. The BedrockAgentCoreApp entrypoint |
| d5s5 | L400 | Runtime: V1 vs V2, CPU, Instances | 14 | A cold start: warm pool vs snapshot, A Instances meter | Snapshot restore, the warmup hook, resource configurations, the import-time client gotcha, x86_64 on V2. Instances: EC2 in your account, 14 days, G7 GPUs, nested virtualization, fees |
| d5s6 | L300 | Runtime: deploy, version, secure | 14 | A versions and endpoints, then a rollback | Zip vs container; the AgentCore CLI (starter toolkit deprecated); CloudFormation (27 types), CDK L2, Terraform. DEFAULT moves on every update, so pin prod to its own endpoint. VPC mode, PrivateLink, SigV4 vs JWT authorizer. Execution role with confused-deputy conditions; no secrets in environment variables; KMS on logs |
| d5s7 | L200 | Code Interpreter and Browser | 12 | A CSV -> chart, A browser session with Live View takeover | Code Interpreter: languages, network modes, limits. Browser: managed vs custom; Playwright, BrowserUse, Nova Act; Live View, recording, OS-level actions, profiles. V I9ejALS6GQQ, xVtjlBuWXOY |
| d5s8 | L300 | How AgentCore is priced | 12 | W Runtime cost calculator (session length, I/O wait %, vCPU, memory, V1/V2) | Consumption pricing per service. Runtime CPU is not billed during I/O wait, memory is. The pricing-page example is $0.006703 per 10-minute session. Instances; Identity is free through Runtime or Gateway; Harness has no fee |
| d5cp | - | Day 5 checkpoint | 8 | quiz | 10 questions |

Optional: Lab 5 (deploy a Strands agent with the AgentCore CLI, then run the same agent as a Harness, then clean up; about 45 min).

### Day 6 - AgentCore II: Gateway, Identity, Policy, Greenlight, Memory, Registry, Payments (2:12)
Goal: connect agents to tools and SaaS safely, act on a user's behalf, enforce rules on tool calls, and give agents memory.

| # | Lv | Section | Min | Visuals | Content |
|---|---|---|---|---|---|
| d6s1 | L200 | Gateway: one front door | 14 | A tools/list aggregated from 3 targets, A semantic search narrows 300 tools to 5 | Three target categories and the MCP target types. Connectors: Web Search, Managed KB, Step Functions, Marketplace. Tool names `target___tool`; the search tool `x_amz_bedrock_agentcore_search` (25 calls per minute); limits; MCP versions. V B8FCjR8uIBI |
| d6s2 | L300 | Gateway auth, interceptors, rate limits | 12 | W outbound auth matrix by target type, W rate-limit evaluator | Inbound types (AUTHENTICATE_ONLY and NONE authorize nothing); outbound auth by target type; interceptors; bypass protection. Rate limits: the most specific entry wins, all limits must pass, rate=0 blocks, enforcement fails open |
| d6s3 | L400 | Identity: acting for a user | 18 | A user-delegated access end to end, D swap the IdP (Cognito, Okta, Entra ID; Okta and Entra drawn outside the AWS account) | Workload identity; the WAT (JWT path vs user-ID path); token vault; credential providers. M2M, 3LO with session binding, OBO token exchange; the decorators; the three OAuth layers; IAM for agents and JWT-SVID `prev`. V l0LDvPK-W7g |
| d6s4 | L400 | Policy: deterministic control of tool calls | 16 | W policy playground (teaching simulator), A temporal "approve before pay" rule | The engine sits on the Gateway; default deny, forbid wins. Principals and tags, actions, `context.input`; Cedar examples; Dogwood. Temporal rules and their session header. Guardrails in policy (Bedrock and third-party, fail closed). LOG_ONLY vs ENFORCE; natural-language authoring; Greenlight `prev`. V 5dJ54AGXZR8 |
| d6s4g | L400 | AWS Greenlight for Agents | 8 | A the Greenlight loop: rule -> draft Dogwood -> simulate on recorded calls -> property check finds a trace -> fix -> verified -> approve -> log only -> enforce; W Greenlight vs Policy's natural-language authoring | Preview (Dec 2026). Runs inside Kiro, Claude Code or Codex ("govern my agent"); six steps: Agent, Sources, Clarifications, Decisions, Approval, Enforcement. Five checks: validation, simulation, analysis, property checks, test cases. Results: Verified, Verified assuming, Verified not replayed, Holds only for these spellings, Not verified (with a trace), Inconclusive. Writes only its own `pb_<project>_` policies; Gateway policy engine or Strands Box enforces, so agents keep working if Greenlight is down; rollback undoes the last change. Limits: the analyzer treats inputs as any value of their type, does not read your directory or IAM, assumes tools return any value of the right type. Worked example from the docs: refunds over $500 need a manager approval call first. 3-4 quiz and exam questions |
| d6s5 | L300 | Memory | 16 | A event -> extraction -> record -> retrieval, W namespace builder (tenant/user/session -> namespace + IAM condition) | Short-term events; long-term strategies; asynchronous extraction; retrieval. Namespaces and tenant variables; IAM namespace conditions; TTLs; fine-grained access control. Strands and LangGraph integrations. V vYAyTwmWg1M |
| d6s6 | L200 | Knowledge for agents: memory vs RAG | 10 | D where each kind of knowledge lives | Context vs memory vs retrieval; Bedrock Knowledge Bases, S3 Vectors, the Managed Knowledge Base connector on Gateway; agentic retrieval. Needs new research (section 10) |
| d6s7 | L300 | AWS Agent Registry | 10 | A publish -> approve -> discover -> quarantine | Record types, personas, approval, hybrid search, the MCP endpoint, auto-detection, quarantine, the namespace move. Not on the request path. The three layers: Registry = what exists, Gateway = what an agent calls, router = which model answers |
| d6s8 | L300 | AgentCore Payments | 10 | A a session budget drained by 402s | Micropayments (x402, MPP; Coinbase CDP, Stripe Privy; AWS Billing) and agentic commerce (Amazon Pay, Stripe, PayPal). Resources, spend limits, Regions |
| d6s9 | L300 | Putting the platform together | 10 | D full stack (swap compute and IdP in place) | A minimal MVP stack vs an enterprise stack; adopt one service at a time (Gateway and Memory work from ECS); what each service replaces |
| d6cp | - | Day 6 checkpoint | 8 | quiz | 10 questions |

Optional: Lab 6 (a Gateway with a Lambda target, Cognito JWT inbound, and Policy in LOG_ONLY then ENFORCE; Memory with the Strands session manager; about 60 min).

### Day 7 - Production: observability, evaluation, security, cost (2:00)
Goal: run agents you can see into, measure, secure, isolate per tenant and afford.

| # | Lv | Section | Min | Visuals | Content |
|---|---|---|---|---|---|
| d7s1 | L300 | Observability for agents | 14 | A trace waterfall of a multi-agent request | Automatic metrics, logs and spans; the GenAI observability page; Transaction Search; ADOT. OTel GenAI conventions are still "Development", so pin versions. `session.id` baggage; per-agent log groups; agents outside AgentCore; third-party backends; cost visibility `prev`. V 4_d8lxSO9LY |
| d7s2 | L400 | Evaluating agents | 16 | A CI/CD pipeline with an evaluation gate and a rollback | Levels: tool call, trace, session. AgentCore Evaluations: built-ins, trajectory evaluators, FailureAnalysis, custom LLM and Lambda judges. Online vs on-demand vs batch vs dataset runs; the price cuts. Strands Evals (simulators, red teaming); third-party tools; a starter eval of about 20 real queries. V FDVdLrloFOw |
| d7s3 | L300 | Threat catalog for agents | 14 | W OWASP cards mapped to AWS controls | OWASP LLM Top 10 2025; OWASP Agentic Top 10 (ASI01-ASI10, 2025-12-09); MCP threats; the lethal trifecta; direct vs indirect injection; exfiltration paths. V soFWS8NBcSU, jrHRe9lSqqA |
| d7s4 | L400 | Defending agents hop by hop | 16 | A indirect injection with controls you toggle on and off, A trifecta Venn | Where Guardrails sit, and their gap: the prompt-attack filter does not check tool results. Injection-resistant design patterns; least-privilege OBO tokens. Policy at the Gateway (covers Gateway traffic only); Strands Box `prev`; sandboxes; egress control. Approval gates and approval fatigue; memory poisoning |
| d7s5 | L300 | Autonomy and governance | 10 | W scope ladder (controls light up as autonomy rises) | AWS Agentic AI Security Scoping Matrix: 4 scopes x 6 dimensions, and the human moves from approving to auditing. GenAI Security Scoping Matrix; IAM for agents `prev`; quarantine; CloudTrail |
| d7s6 | L400 | Multi-tenant agents for SaaS | 16 | A one tenant's request traced from the JWT to the cost log | Silo, pool or bridge per layer. Tenant claims checked at Runtime and Gateway; per-tier runtimes; scoped tokens. Memory namespaces and fine-grained access; KB metadata filters; Cedar tenant rules; per-tenant rate limits. Cost attribution: application inference profiles, Projects, tags |
| d7s7 | L400 | Cost engineering | 14 | W cost-per-conversation calculator (stacked bar) | Where the money goes (tokens first). Levers: caching, routing, small subagent models, Flex and batch offline, context offload, iteration and max_tokens limits. Budgets: Bedrock Gateway `prev`, cost visibility `prev`. Rate limits are not dollar caps |
| d7s8 | L300 | Reliability and operations | 12 | A throttle -> backoff -> fallback model | Adaptive retries, 409 retries, idempotent tools, a timeout at every layer. Model fallback (Gateway inference fallback, Claude fallback credit); versions and rollback; A/B tests on Gateway; quotas; an incident runbook |
| d7cp | - | Day 7 checkpoint | 8 | quiz | 10 questions |

Optional: Lab 7 (turn on Transaction Search, trace the Lab 5 agent, run an on-demand evaluation with built-in evaluators; about 40 min).

### Day 8 - Architectures, business value, landscape, capstone (2:30)
Goal: put it all together for real startup use cases and hold the competitive conversation.

| # | Lv | Section | Min | Visuals | Content |
|---|---|---|---|---|---|
| d8s1 | L300 | Architecture explorer | 18 | D+W swap compute, framework and sign-in in place; everything re-draws | Compute: AgentCore Runtime, Harness, ECS Fargate, EKS, Lambda. Framework: Strands, LangGraph, CrewAI, OpenAI Agents SDK, Claude Agent SDK. Sign-in: Cognito, Okta, Entra ID, IAM. What you own in each combination; combos that don't work are marked n/a with the reason (for example Harness + LangGraph) |
| d8s2 | L300 | Customer support agents | 12 | D + A numbered flow | AWS Guidance for Multi-Agent Orchestration: CloudFront + S3; Cognito JWT over SSE to Runtime; Memory; a Strands supervisor with sub-agents. Plus a Policy approval rule for refunds |
| d8s3 | L300 | Deep research agent | 10 | D + A | Planner -> parallel researchers with Browser, Web Search and Code Interpreter -> synthesizer; LangGraph Deep Agents on Runtime |
| d8s4 | L300 | Coding and DevOps agents | 10 | D + A | Coding agents (Claude Code, Codex, Kiro) in Runtime microVMs with S3 Files; Strands Box containment; the SRE agent sample; AWS DevOps Agent (name to verify) |
| d8s5 | L300 | Data analyst and voice agents | 12 | D + A | Data analyst guidance (Strands, S3 Vectors, Code Interpreter); multi-tenant analytics with Lake Formation; voice on Runtime WebSockets with Nova 2.5 Sonic and BidiAgent |
| d8s6 | L400 | A multi-tenant SaaS agent platform | 12 | D + A | The pool-model reference: Cognito claims; API Gateway usage plans; per-tier Runtime with a JWT authorizer; tenant prefixes; KB filters; Projects for cost |
| d8s7 | L300 | Competitive landscape and objections | 14 | W competitor matrix (source on hover) | Google Gemini Enterprise Agent Platform; Microsoft Foundry; OpenAI Agents SDK and Agents API (Agent Builder closed 2026-11-30); LangSmith Deployment; CrewAI AMP; Databricks Agent Bricks; Salesforce Agentforce; Claude Managed Agents on Bedrock `prev`. AWS's own agents (Quick, Kiro, DevOps Agent); objection answers |
| d8s8 | L200 | Customer stories and programs | 8 | cards | Cox Automotive, PGA TOUR, Monday.com, RDC.AI, BNB Chain, Omnichat, Thrad.ai, Motorway; AWS Marketplace AI Agents and Tools; Activate; Generative AI Accelerator |
| d8s9 | L300 | Discovery and design review | 10 | W "which service when" decision tree | Discovery questions: autonomy scope, data and tenancy, latency, scale, budget. A design review checklist covering security, reliability, cost and evals |
| d8s10 | L300 | Structured data extraction pipeline | 10 | D + A schema -> extract -> validate -> retry -> human review | A CCAR-F scenario: schema-bound output (tool_use or structured outputs), validation and retry loop, confidence routing to a human, batch at 50% off, caching the instructions |
| d8s11 | L200 | Business value and AI strategy (AIB-C01 lens) | 14 | W business-case builder (baseline, KPIs, cost per task, ROI, payback) | Use-case prioritization, KPIs and baselines, ROI, pricing models (consumption, instance, seat), build-buy-partner (AWS Marketplace), AWS CAF, the Well-Architected Responsible AI Lens, responsible AI dimensions and tradeoffs, governance structures, readiness, pilot to scale |
| d8s12 | L400 | Capstone: design it yourself | 20 | W design board, then a model answer and a scored checklist | Scenario: a fintech startup's support and dispute agents. You design it with the explorer, then compare with the model answer |

Optional: re:Invent 2025 AIM3310 (w5XJxCpUADY) and the re:Invent 2026 keynotes (Q4zmoZfJdEs, z8R2Bu9C7y8).

---

## 8. Visuals

- **Counts:** about 50 step-through animations, 25 interactive widgets and 18 architecture diagrams, 5 of them with in-place swaps. Everything is inline SVG/HTML drawn by code, so it works offline with no CDN.
- **Architecture diagrams follow your rules:**
  - White AWS-style canvas by default, with a dark toggle.
  - Service tiles in AWS category colours, numbered steps and the AWS account boundary.
  - The sign-in piece: Okta and Entra ID drawn outside the account, Cognito and IAM inside.
  - "SigV4 + role" on every edge into Bedrock; self-hosted parts on ECS Fargate or EKS.
  - Combinations that don't work are marked n/a with the reason.
  - At most 3 swappable components per diagram, and Step highlights the numbered flow one edge at a time.
- **Teaching simulators** (the policy playground, the cost calculators) are labelled as simulators and show their formula and source. The policy playground models only default deny, forbid wins, tag and input conditions, and a simple "formerly within" history check.
- **Videos:** 38 found and verified through oEmbed (31 short topic videos plus 7 long sessions), all marked `[Optional]`.

---

## 9. Toolkit (hub page)

- **Exams** (45-minute timer each, 30 questions, multiple-response included, 85% = ready, weak days and sections listed with links):
  - **Mixed:** drawn from every day.
  - **AIP-C01 style:** AWS scenario questions, weighted like the exam domains (31/26/20/12/11).
  - **AIB-C01 style:** business-judgment questions ("pick the answer the strategist owns"), weighted 24/28/24/24.
  - **CCAR-F style:** scenario sets in Anthropic's format (customer support agent, code generation, multi-agent research, developer productivity, CI/CD, structured extraction), weighted 27/18/20/20/15.
  - Bank: about 220 questions; every quiz and exam question is tagged with the exam(s) it serves.
- **Q&A bank:** about 80 hard CTO and SA questions, with answers.
- **Cheat sheet:** ports, limits, defaults, IDs, versions and prices, with the as-of date.
- **Flashcards:** about 150 verified numbers and names, filterable by day, with an "again" pile.
- **Glossary:** about 120 terms, each linked to where it is taught.
- **Sources:** per section, plus the full list from `research/`.
- **Certification hub** (details and sources in research/09):
  - **AIP-C01** (AWS GenAI Developer - Professional): 65 scored + 10 unscored, 180 min, pass 750. Crosswalk from each task statement to the sections that teach it; agent-heavy tasks 2.1, 2.5.5, 3.1, 4.1.4, 4.3.4, 5.1.7.
  - **AIB-C01** (AWS AI Business Strategist): 130 min, pass 700, business judgment, no AWS service depth. Crosswalk plus a "Business lens" box at the end of every day (value, KPIs, risk, governance, readiness) and section d8s11.
  - **CCAR-F** (Claude Certified Architect - Foundations): 60 questions, 120 min, pass 720 (format from secondary sources until the official PDF is read). Crosswalk plus "Claude lens" callouts where Claude names differ from AWS names; sections d1s10, d2s11, d3s10, d4s10, d8s10 cover its Claude-specific scope. Note: registration goes through a Claude Partner Network member organization.
  - Each day ends with an "Exam lens" box: which tasks of the three exams that day covered.
  - Study plan per exam: which days to reread, which exam mode to run, and the official prep links.
- **revision.html:** one printable page, about 15 minutes.

---

## 10. Accuracy plan

- **Only [V] facts appear as facts.** [S] and [U] items are re-checked during the build or left out. Anything I still can't confirm is shown as "not confirmed".
- **Fast-moving facts** get the `prev`, `chg` or `v` chip and the as-of date.
- **Re-verify during the build** (open items from the research):
  - **Prices:** the AgentCore rate table per Region (the page renders it by script), and the Flex and Priority percentages.
  - **Strands:** the default `window_size`, the A2A server class and port, the structured-output parameter name and the MCP tool filter.
  - **Other frameworks:** the primitives of the non-Strands frameworks (from each framework's own docs), and docs for the Claude Agent SDK on Runtime.
  - **Models:** the status of Nova 2 Pro, Premier, Act and Forge.
  - **Security and evaluation:** the exact title of OWASP ASI02, the launch date of temporal policies, and `Builtin.ContextRelevance`.
  - **Protocols and integrations:**
    - AG-UI 1.0: its date and who governs it.
    - The date A2A moved to the Agentic AI Foundation.
    - Pipecat and LiveKit with Nova Sonic.
    - The AWS DevOps Agent name.
  - **New research** for d6s6 (Knowledge Bases, S3 Vectors and the Managed KB connector for agents), which none of the 8 tracks covered.
- **Code:** every snippet is re-checked against the current docs. Labs get a dry run in a sandbox account if you agree (decision 3).
- **Videos:** all 38 IDs are re-checked through oEmbed at build time, with durations filled in.
- **Scope limits:** model training and fine-tuning, RAG engineering beyond d6s6, and Kubernetes internals are mentioned only where an agent design depends on them.

---

## 11. Engine changes and build stages

**Engine changes** (made on a copy of the postgres-vacuum engine):
1. **Days:**
   - SECTIONS get a `day` field, and each day gets its own timer budget (study = that day's minutes; session = study + 30 min break).
   - The hub shows progress per day, and each page shows "Day N of 8" and a day checkpoint.
2. **Multiple-response questions:** `a` can be an array, and the card waits for the required number of picks.
3. **Architecture renderer:** turns a JSON spec into SVG, with tiles, groups, numbered edges with auth labels, swap slots with alternatives and n/a rules, a theme toggle and step-through.
4. **JSON message viewer** for MCP, A2A and Converse exchanges: request/response pairs, headers, colour coding.
5. **Widget kit:** sliders, live numbers and stacked bars, plus a colour-coded matrix with filters and the source on hover.
6. **Chips and glossary:** new `prev` and `chg` chips, and glossary popovers.
7. **Storage:** a new key family `acm-guide-v1`, with reset per day or reset all.

**Build stages.** Each stage ends with the README section 8 checks:
- no script errors
- every quiz item has `w.length === o.length`
- timer labels match the section totals
- no horizontal scroll at 870 px
- screenshots reviewed

| Stage | What gets built |
|---|---|
| 1 | Engine changes, the hub and Day 1. You review the look and feel before the rest is built. |
| 2 | Days 2-4. |
| 3 | Days 5-6. |
| 4 | Days 7-8, the final exam, the Q&A bank, the cheat sheet, flashcards and revision.html. |

---

## 12. Decisions (agreed 2026-12-21)

1. **Layout:** one page per day plus a hub.
2. **Pace:** 8 days of about 2 h; a day may run up to 2:30 rather than spill into the next day.
3. **Labs:** optional copy-paste labs. Dry runs only after aviaws names an account (still open).
4. **Exam prep:** yes, for AIP-C01, AIB-C01 and the Anthropic Claude certification (CCAR-F first), including "choose two" questions.
5. **Diagram icons:** official AWS Architecture Icons, downloaded once and inlined as SVG.
6. **Process:** 4 stages, review after stage 1.
