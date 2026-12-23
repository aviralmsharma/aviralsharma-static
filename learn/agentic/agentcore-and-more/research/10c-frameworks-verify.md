# 10c - Agent frameworks: core primitives, verified

Checked 2026-12-22 against each project's own docs or GitHub README (web_fetch), plus official doc-site search snippets where a page could not be fetched.

Tags: [V] = read on the project's own docs/README (URL given). [U] = not confirmed on a primary page this pass (from memory, a third-party page, or inferred). Treat [U] as "check before teaching".

---

## 0. Amazon Bedrock AgentCore Runtime: which frameworks AWS documents

AWS devguide page "Use any agent framework" has worked examples for exactly four frameworks: Strands Agents, LangGraph, Google ADK, OpenAI Agents SDK. Each wraps the agent in `BedrockAgentCoreApp` with an `@app.entrypoint` handler. [V] https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/using-any-agent-framework.html

The samples repo folder `03-integrations/agentic-frameworks` lists these sub-folders: `adk`, `autogen`, `claude-agent`, `crewai`, `java_adk`, `langchain`, `langgraph`, `livekit`, `llamaindex`, `openai-agents`, `pydanticai-agents`, `strands-agents`, `typescript_mastra`, plus `EXTERNAL_MODEL_RUNTIME.md`. [V] https://api.github.com/repos/awslabs/agentcore-samples/contents/03-integrations/agentic-frameworks

- The devguide links to `awslabs/amazon-bedrock-agentcore-samples`; the GitHub API serves the same tree as `awslabs/agentcore-samples` (html_url uses the new name), so the repo appears renamed. [V listing] [U rename reason]
- Other `03-integrations` folders: `3p-observability`, `AgentOps-Langfuse`, `agents-hosted-outside-runtime`, `amazon-sagemakerai`, `bedrock-agent`, `data-platforms`, `gateway`, `nova`, `ux-examples`, `vector-stores`. [V] https://api.github.com/repos/awslabs/agentcore-samples/contents/03-integrations
- From this study's list, AWS has a sample for: LangGraph, LangChain, CrewAI, OpenAI Agents SDK, Google ADK (Python and Java), LlamaIndex, Pydantic AI, Mastra (TypeScript), plus AutoGen. [V]
- No folder found for: Microsoft Agent Framework, smolagents, Agno, Vercel AI SDK, Agent Squad. (Only the `agentic-frameworks` folder was listed; samples could exist elsewhere in the repo.) [V for that folder] [U repo-wide]

---

## 1. LangGraph (and LangChain 1.x `create_agent`)

- Language: Python; LangGraph.js for JS/TS. [V] https://github.com/langchain-ai/langgraph
- Style: LangGraph is a "low-level orchestration framework for building stateful agents"; explicit graph (`StateGraph`, nodes, edges, `compile()`), inspired by Pregel and Apache Beam. [V] https://github.com/langchain-ai/langgraph and the AgentCore LangGraph sample code (`StateGraph`, `ToolNode`, `tools_condition`) https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/using-any-agent-framework.html
- LangChain `create_agent`: "a model calling tools in a loop"; the harness is prompt + tools + middleware; configure with `model=`, `tools=`, `system_prompt=`, extend with middleware. Model-driven loop built on LangGraph. [V] https://docs.langchain.com/oss/python/langchain/agents
- Multi-agent patterns (LangChain docs): Subagents (main agent calls subagents as tools), Handoffs (tool calls update a state variable that switches agent/config), Skills (on-demand prompts), Router (classify and dispatch), Custom workflow. Deep Agents package adds planning, subagents and a file system. [V] https://docs.langchain.com/oss/python/langchain/multi-agent
- Persistence: checkpointers (thread-scoped short-term memory, `thread_id`, HITL, time travel, fault tolerance) and stores (cross-thread long-term memory). `InMemorySaver`, `PostgresSaver`, `SqliteSaver`, `InMemoryStore`. [V] https://docs.langchain.com/oss/python/langgraph/persistence
- MCP: yes. LangChain now ships `langchain.mcp.MCPAdapter` (built on FastMCP, needs `langchain[mcp]>=1.4.0`, beta); tools pass straight to `create_agent`. Migration guide from the older `langchain-mcp-adapters` package. [V] https://docs.langchain.com/oss/python/langchain/mcp
- A2A: yes, but in LangSmith Agent Server, at `/a2a/{assistant_id}`; speaks A2A v1.0 JSON-RPC and accepts v0.3 method names; JSON-RPC binding only. Not a feature of the OSS library on its own. [V] https://docs.langchain.com/langsmith/server-a2a
- Tracing: LangSmith (visualization, execution paths, state transitions). [V] https://github.com/langchain-ai/langgraph
- Best fit: stateful, long-running, human-in-the-loop agents where you want explicit control of every transition.

## 2. CrewAI (Crews, Flows, processes)

- Language: Python. [V] https://github.com/crewAIInc/crewAI
- Style: role-based crew (Agent with role/goal/backstory, Task, Crew) for autonomy; Flows for "event-driven automations" with precise control. [V] https://github.com/crewAIInc/crewAI
- Processes: `Process.sequential` and `Process.hierarchical`; hierarchical requires `manager_llm` or `manager_agent`, and the manager plans, delegates and validates. `Process` is an Enum with those two values. Task `context` passes outputs forward. [V] https://docs.crewai.com/en/concepts/processes
- Flows: `@start`, `@listen`, `or_`, structured Pydantic state (`Flow[MyState]`). [V] https://docs.crewai.com/en/concepts/flows
- Persistence: Flow `@persist` decorator (class or method level), default `SQLiteFlowPersistence`; resume with `kickoff(inputs={"id": ...})`, fork with `restore_from_state_id`; separate `crewai checkpoint` concept. Memory: one unified `Memory` class (replaces short/long/entity/external), `memory=True` on a Crew; default embedder OpenAI `text-embedding-3-large`. [V] https://docs.crewai.com/en/concepts/flows and https://docs.crewai.com/en/concepts/memory
- MCP: yes. `mcps=[...]` field on Agent (URL strings or `MCPServerStdio` / `MCPServerHTTP` / `MCPServerSSE`), plus `MCPServerAdapter` in `crewai-tools[mcp]`. [V] https://docs.crewai.com/en/mcp/overview
- A2A: yes, "first-class delegation primitive": `A2AClientConfig` (call remote agents) and `A2AServerConfig` (expose as server); `A2AConfig` deprecated; install `crewai[a2a]`. [V] https://docs.crewai.com/en/learn/a2a-agent-delegation
- Tracing: "built-in tracing capabilities" for Crews and Flows (viewed in CrewAI AMP); integrations listed for OpenLIT, MLflow, Langfuse, Langtrace. [V snippet] https://docs.crewai.com/en/observability/tracing ; the `tracing=True` flag detail is from a third-party blog. [U]
- Best fit: business-process automation that maps to a team of roles, with Flows when you need deterministic steps.

## 3. OpenAI Agents SDK

- Language: Python (Python 3.10+). [V] https://github.com/openai/openai-agents-python . A JS/TS SDK exists. [U]
- Style: model-driven loop run by `Runner` (`Runner.run`, `run_sync`, `run_streamed`); multi-agent via handoffs. [V] README and https://openai.github.io/openai-agents-python/tracing/
- Core concepts in README: Agents, Sandbox agents (`SandboxAgent`), Realtime agents, Voice agents (`VoicePipeline`), Agents as tools / Handoffs, Tools (functions, MCP, hosted), Guardrails, Human in the loop, Sessions, Tracing. [V] https://github.com/openai/openai-agents-python
- Guardrails: input guardrails (first agent by default; optionally after each handoff with `run_handoff_input_guardrails=True`), output guardrails (final agent), tool guardrails; tripwire raises `InputGuardrailTripwireTriggered` / `OutputGuardrailTripwireTriggered`; `run_in_parallel` True (default) or False (blocking). [V] https://openai.github.io/openai-agents-python/guardrails/
- Persistence: Sessions (`SQLiteSession("id")`, Redis via `openai-agents[redis]`, SQLAlchemy optional); cannot be combined with `conversation_id` / `previous_response_id` in the same run; interrupted runs resume via `result.to_state()` and approvals. [V] https://openai.github.io/openai-agents-python/sessions/
- Non-OpenAI models: "provider-agnostic ... 100+ other LLMs"; LiteLLM and Any-LLM are "best-effort, beta" adapters: install `openai-agents[litellm]`, use `litellm/...` model names or `LitellmModel`. [V] https://openai.github.io/openai-agents-python/models/
- MCP: yes. `HostedMCPTool` (Responses API calls the server), `MCPServerStreamableHttp`, `MCPServerSse`, `MCPServerStdio`; `mcp_servers=[...]` on Agent; supports MCP Python SDK v1 and v2. [V] https://openai.github.io/openai-agents-python/mcp/
- A2A: no native A2A found in the pages read. [U]
- Tracing: built in and enabled by default; spans for agent, generation, function, guardrail, handoff, etc.; disable with `OPENAI_AGENTS_DISABLE_TRACING=1`; unavailable under Zero Data Retention. [V] https://openai.github.io/openai-agents-python/tracing/
- Best fit: lightweight Python agents with handoffs and guardrails, especially on OpenAI models.

## 4. Google Agent Development Kit (ADK)

- Docs moved: google.github.io/adk-docs now 301-redirects to https://adk.dev/ . [V]
- Language: Python, TypeScript, Go, Java; A2A page also lists Kotlin. [V] https://adk.dev/agents/ and https://adk.dev/a2a/ ; README lists ADK Java, Kotlin, Go, TypeScript. [V] https://github.com/google/adk-python
- Version: README is "Agent Development Kit (ADK) 2.0"; two main classes `Agent` and `Workflow` (graph-based flow with `edges=[("START", a, b)]`). [V] https://github.com/google/adk-python
- Style: model-driven `LlmAgent` (`Agent`) plus graph `Workflow`; hierarchy via `sub_agents` with model-driven transfer chosen from each sub-agent's `description`. [V] https://raw.githubusercontent.com/google/adk-python/main/.agents/skills/adk-agent-builder/references/multi-agent.md
- Multi-agent primitives: `sub_agents`, `disallow_transfer_to_parent`, `disallow_transfer_to_peers`, `mode='task'` / `mode='single_turn'` for schema-validated delegation (Task API), `AgentTool` (agent wrapped as a tool). [V] same multi-agent.md; `AgentTool` also in https://github.com/google/adk-python/issues/5195
- `SequentialAgent`, `ParallelAgent`, `LoopAgent` (with `exit_loop`, `max_iterations`) still exist but are DEPRECATED in favor of `Workflow` in Python, TypeScript, Go and Kotlin; one remaining use: a `Workflow` cannot yet be an `LlmAgent` sub-agent. [V] https://adk.dev/agents/workflow-agents/ and multi-agent.md above
- Persistence: `Session`, `session.state`, `SessionService` and `MemoryService` with in-memory and other backends; Artifacts. [V snippets] https://google.github.io/adk-docs/sessions/ and https://adk.dev/agents/
- Models: optimized for Gemini, model-agnostic; non-Gemini through `LiteLlm`. [V] README and multi-agent.md
- MCP: yes, "MCP tools" in the tool ecosystem. [V] https://github.com/google/adk-python
- A2A: yes, expose or consume remote agents; experimental in Go, Java, Kotlin. [V] https://adk.dev/a2a/
- Tracing: built-in OpenTelemetry instrumentation; logging, metrics, traces; Cloud Trace. [V snippets] https://google.github.io/adk-docs/observability/ and https://docs.cloud.google.com/stackdriver/docs/instrumentation/ai-agent-adk
- Deploy: Cloud Run, GKE, "Agent Runtime on Gemini Enterprise Agent Platform (formerly Vertex AI Agent Engine)". [V] README
- Best fit: Google Cloud / Gemini shops, multi-language teams, and A2A-heavy designs.

## 5. Microsoft Agent Framework (MAF)

- Relationship: "direct successor" of Semantic Kernel and AutoGen, "created by the same teams"; combines AutoGen's agent abstractions with SK's enterprise features (sessions, type safety, middleware, telemetry) and adds graph workflows. Migration guides from both. [V] https://learn.microsoft.com/en-us/agent-framework/overview/
- Language: Python and C#/.NET in the main repo; Go in `microsoft/agent-framework-go`. Packages `agent-framework` (pip), `Microsoft.Agents.AI` (NuGet). [V] https://github.com/microsoft/agent-framework
- Style: agents (model-driven) plus graph-based workflows; docs say use a workflow when steps are well defined or multiple agents must coordinate. [V] overview page
- Multi-agent primitives: orchestrations sequential, concurrent, handoff, group chat, magentic; stable (1.0) in both SDKs. [V] https://github.com/microsoft/agent-framework and https://devblogs.microsoft.com/agent-framework/agent-frameworks-orchestration-patterns-reach-1-0/ . `MagenticBuilder` class confirmed. [V] https://learn.microsoft.com/en-us/python/api/agent-framework-core/agent_framework?view=agent-framework-python-latest . Other builder class names (Sequential/Concurrent/Handoff/GroupChat builders). [U]
- Persistence: agent session for state, context providers for memory; workflows with checkpointing, HITL and time-travel. [V] README and overview search snippet https://learn.microsoft.com/en-us/agent-framework/overview/
- MCP: yes, MCP clients for tools; can also self-host agents as MCP tools. [V snippets] https://learn.microsoft.com/en-us/agent-framework/agents/tools/ and https://learn.microsoft.com/en-us/agent-framework/hosting/self-hosting/mcp
- A2A: yes, `A2AAgent` connects to remote A2A agents. [V snippet] https://learn.microsoft.com/en-us/agent-framework/integrations/by-component/agent-services/a2a
- Tracing: built-in OpenTelemetry; DevUI for debugging; declarative YAML agents; Foundry Hosted Agents. [V] https://github.com/microsoft/agent-framework
- Best fit: .NET or Azure/Foundry teams, and anyone migrating off Semantic Kernel or AutoGen.

## 6. LlamaIndex (agents and Workflows)

- Language: Python (pages read). TypeScript port exists. [U]
- Agents: `FunctionAgent` (tool calling), `ReActAgent`, `CodeActAgent`; all built on Workflows. [V] https://developers.llamaindex.ai/python/framework/understanding/agent/
- Multi-agent: `AgentWorkflow` (agents with `can_handoff_to`, `root_agent`, `initial_state`; "linear swarm"), orchestrator pattern (sub-agents as tools), custom planner Workflow. [V] https://developers.llamaindex.ai/python/framework/understanding/agent/multi_agent/
- Workflows: event-driven steps (`@step`, `Event`, `StartEvent`, `StopEvent`); `Context` holds state (`ctx.store`), and "can be persisted and restored". Workflows 1.0 is the first stable release. [V] multi_agent page above; https://developers.llamaindex.ai/python/workflows-api-reference/context/ (snippet); https://www.llamaindex.ai/blog/announcing-workflows-1-0-a-lightweight-framework-for-agentic-systems (snippet)
- MCP: yes; use MCP tools, and `workflow_as_mcp` converts a Workflow to an MCP app. [V snippet] https://developers.llamaindex.ai/python/examples/tools/mcp/
- A2A: not checked. [U]
- Tracing: Workflows have an instrumentation system that tracks every step's input and output. [V snippet] https://developers.llamaindex.ai/python/framework/understanding/workflows/observability/
- Best fit: RAG-heavy agents over your own documents, where query engines become tools.

## 7. Pydantic AI

- Language: Python. [V] https://github.com/pydantic/pydantic-ai
- Style: "a typed, extensible agent loop" (model-driven). `Agent` is generic in deps type and output type; default `Agent[object, str]`. [V] README and https://pydantic.dev/docs/ai/api/pydantic-ai/agent/ (snippet)
- Typed deps and outputs: `deps_type=` (a type, for type checking), `RunContext[Deps]`, `ctx.deps` in tools; `output_type=` (e.g. Pydantic model, `list[str]`, unions). [V] https://pydantic.dev/docs/ai/guides/multi-agent-applications/ and https://pydantic.dev/docs/ai/core-concepts/dependencies/ (snippet)
- Multi-agent, five levels: single agent; agent delegation (call another agent inside a tool, pass `deps=ctx.deps`, `usage=ctx.usage`); programmatic hand-off (app code picks next agent, `message_history`); graph control flow (Pydantic Graph); Deep Agents. Harness `SubAgents` capability exposes one `delegate_task(agent_name, task)` tool. [V] https://pydantic.dev/docs/ai/guides/multi-agent-applications/
- Persistence: "None of these is durable on its own"; add Harness `StepPersistence` or a durable execution engine (Temporal is documented). [V] same page
- MCP: yes, both ways: `MCP` capability (local by default, `native=True` for provider-native), `MCPToolset`, `MCPServerTool`; agents can run inside MCP servers. [V] https://pydantic.dev/docs/ai/mcp/overview/
- A2A: yes via FastA2A, which moved out of the Pydantic AI repo to `datalayer/fasta2a`; `agent_to_a2a(agent)`; "Agent.to_a2a() was removed" in Pydantic AI 2. The old pydantic.dev A2A page 301-redirects there. [V] https://github.com/datalayer/fasta2a
- Tracing: plain OpenTelemetry instrumentation; Pydantic Logfire. [V] README
- Best fit: Python teams who want type-checked inputs/outputs and FastAPI-style ergonomics.

## 8. Mastra

- Language: TypeScript. [V] https://github.com/mastra-ai/mastra
- Style: agents run a model-driven loop "until the model emits a final answer or an optional stopping condition"; graph-based workflows with `.then()`, `.branch()`, `.parallel()`. [V] README
- Multi-agent: subagents via the parent's `agents` property (supervisor pattern, added in `@mastra/core@1.8.0`); each becomes an `agent-<key>` tool; parent can also delegate to `workflows` (`workflow-<key>` tools); delegation hooks such as `onDelegationStart`. [V] https://mastra.ai/docs/agents/supervisor-agents
- Persistence: `Memory` from `@mastra/memory` with storage such as `LibSQLStore`; Observational Memory; suspend/resume keeps execution state in storage. [V] supervisor-agents page and README
- MCP: yes; README highlights authoring MCP servers that expose agents and tools. [V] README. Consuming MCP servers as a client. [U]
- A2A: yes, expose or consume remote agents; Client SDK has A2A APIs. [V snippets] https://mastra.ai/docs/connections/a2a and https://mastra.ai/docs/server/mastra-client
- Tracing: "built-in evals and observability"; Mastra Studio at localhost:4111. [V] README
- Best fit: TypeScript/Next.js teams that want agents, workflows, memory and a dev UI in one package.

## 9. Vercel AI SDK

- Language: TypeScript. [V] https://ai-sdk.dev/docs/agents/overview
- Style: model-driven tool loop. `ToolLoopAgent` class (`generate`, `stream`); also `HarnessAgent` (runs Claude Code, Codex, Pi) and `WorkflowAgent`. [V] https://ai-sdk.dev/docs/agents/overview and https://ai-sdk.dev/docs/agents/loop-control
- Loop control: `stopWhen` and `prepareStep`. Current built-in conditions are `isStepCount(n)`, `hasToolCall(...)`, `isLoopFinished()`; `ToolLoopAgent` defaults to `isStepCount(20)`; `result.stoppedBy` says why it stopped. [V] https://ai-sdk.dev/docs/agents/loop-control . The older names `stepCountIs()` and `maxSteps` (earlier SDK versions) do not appear on the current page. [U for version history]
- State: `runtimeContext` (shared agent state) and `toolsContext` (per-tool typed context). [V] overview page
- Multi-agent: no named multi-agent primitive on the pages read; docs point to workflow patterns with core functions, and to `eve` (open-source framework on the AI SDK) for durable long-running agents. [V] overview page. Subagents-as-tools pattern. [U]
- Persistence: none built into `ToolLoopAgent` on pages read; `eve` for durability. [V for eve pointer] [U otherwise]
- MCP: yes, `createMCPClient` from `@ai-sdk/mcp`; HTTP (recommended), SSE, stdio (local only). [V] https://ai-sdk.dev/docs/ai-sdk-core/mcp-tools
- A2A: none found. [U]
- Tracing: OpenTelemetry telemetry; AI SDK DevTools web UI. [V snippets] https://ai-sdk.dev/docs/ai-sdk-core/telemetry and https://ai-sdk.dev/docs/ai-sdk-core/devtools . Claim that AI SDK 7 moved OTel to `@ai-sdk/otel` comes from a third-party blog. [U]
- Best fit: web/React apps that need streaming chat UIs with tool calling.

## 10. smolagents (Hugging Face)

- Language: Python. [V] https://github.com/huggingface/smolagents
- Style: code-writing agent. `CodeAgent` writes actions as Python snippets (local restricted interpreter or sandbox: Blaxel, E2B, Modal, Docker). `ToolCallingAgent` writes JSON tool calls. Core logic about 1,000 lines. [V] README and https://huggingface.co/docs/smolagents/guided_tour (docs v1.26.1)
- Multi-agent: `managed_agents=[...]` on a manager agent; managed agents need `name` and `description`. [V] https://huggingface.co/docs/smolagents/examples/multiagents
- State: in-run memory (`agent.logs`, `write_memory_to_messages()`); no durable checkpointer on pages read. [V for in-run] [U durable]
- Models: `InferenceClientModel`, `LiteLLMModel`, `AmazonBedrockModel`, `TransformersModel`, `OpenAIModel`, etc. [V] guided tour
- MCP: yes, "tools from any MCP server". [V] README. Class names (`MCPClient`, `ToolCollection.from_mcp`). [U]
- A2A: none found. [U]
- Tracing: OpenTelemetry via instrumentation (OpenInference smolagents instrumentor). [V] https://github.com/huggingface/smolagents/blob/main/docs/source/en/tutorials/inspect_runs.md (snippet)
- Best fit: research and data tasks where letting the model write code cuts steps; sandbox it.

## 11. Agno

- Positioning changed: README now calls Agno "the proactive agent platform": Agno SDK (agents, teams, workflows in Python), AgentOS (runs in your cloud, API, MCP, Slack), Super Agent, CompanyOS, Control Plane. Telemetry on by default, off with `AGNO_TELEMETRY=false`. [V] https://github.com/agno-agi/agno
- Language: Python. [V] README
- Style: model-driven agents; Teams with a leader; workflows. [V] README
- Multi-agent: `Team(members=[...])` with nested teams; `TeamMode.coordinate` (default), `route`, `broadcast`, `tasks`; `mode=` replaces legacy `respond_directly` / `delegate_to_all_members`. [V] https://docs.agno.com/teams/overview
- Persistence: set `db` on agent, team or workflow to persist sessions and runs; DB can also back memories, knowledge, traces, schedules. [V snippets] https://docs.agno.com/database/overview and https://docs.agno.com/database/session-storage
- MCP: yes, `MCPTools` from `agno.tools.mcp` (stdio, streamable-http, legacy sse), install `agno[mcp]`. AgentOS also exposes agents over MCP. [V] https://docs.agno.com/tools/mcp/overview and README
- A2A: yes, AgentOS A2A interface. [V snippet] https://docs.agno.com/agent-os/interfaces/a2a/introduction
- Tracing: OpenTelemetry tracing of agent, team, workflow runs, stored in the configured DB or a backend; viewed in Control Plane. [V snippets] https://docs.agno.com/tracing/overview and https://docs.agno.com/agent-os/tracing/overview
- Best fit: teams that want a batteries-included Python SDK plus a self-hosted runtime and control plane.

## 12. Agent Squad (formerly Multi-Agent Orchestrator)

- Home: `github.com/awslabs/agent-squad` now resolves to `2FastLabs/agent-squad`; README: "previously hosted at awslabs/agent-squad, the project is now maintained at 2fastlabs/agent-squad (and was formerly named multi-agent-orchestrator)". [V] https://github.com/2FastLabs/agent-squad
- Language: Python (3.11+), TypeScript (Node.js), and new Swift runtime (iOS 16+/macOS 14+, on-device). [V] README
- Style: classifier-based routing. A Classifier reads agent descriptions plus history, picks one agent per turn; the orchestrator (`AgentSquad`, `route_request` / `routeRequest`) saves the exchange. [V] README
- Classifiers: Bedrock Classifier and Anthropic Classifier are the primary options [V] https://github.com/2FastLabs/agent-squad/blob/main/docs/src/content/docs/classifiers/overview.mdx (snippet); new `JevClassifier` (TypeSafe AI decision model) [V] README; OpenAI classifier [U].
- Multi-agent primitives: `AgentSquad` orchestrator, `SupervisorAgent` (lead agent coordinates a team in parallel using agent-as-tools; can be registered in the classifier for teams of teams), `GroundedAgent` (gatherer plus isolated presenter, anti-hallucination), pre-built agents such as `BedrockLLMAgent`, Lex, Lambda, OpenAI, Anthropic. [V] README
- Persistence: conversation context across agents and sessions, pluggable storage [V] README; specific backends in-memory / DynamoDB / SQL [U, third-party skill page].
- MCP: Swift runtime supports MCP servers [V] README; Python/TS `MCPToolProvider` [U].
- A2A: none found. [U]
- Tracing: Swift has OSLog and OTLP export [V] README; Python/TS tracing [U].
- Best fit: routing a chat front door to many specialist agents (for example Bedrock agents) with shared context.

---

## Comparison table

| Framework | Language | Style | Multi-agent primitives | Persistence | MCP | A2A | Tracing | Best fit |
|---|---|---|---|---|---|---|---|---|
| LangGraph / LangChain 1.x | Python, JS/TS [V] | Explicit graph (`StateGraph`); `create_agent` = model loop on LangGraph [V] | Subagents, Handoffs, Skills, Router, Custom workflow; subgraphs; Deep Agents subagents [V] | Checkpointers (`InMemorySaver`, `PostgresSaver`, `SqliteSaver`) + Stores [V] | Yes, `langchain.mcp.MCPAdapter` (beta, >=1.4.0) [V] | Yes, via LangSmith Agent Server `/a2a/{assistant_id}` [V] | LangSmith [V] | Stateful, long-running, HITL agents with explicit control [V] |
| CrewAI | Python [V] | Role-based crew + event-driven Flows [V] | `Crew`, `Agent`, `Task`, `Process.sequential` / `Process.hierarchical` (`manager_llm` / `manager_agent`), `Flow` (`@start`, `@listen`) [V] | Flow `@persist` (SQLite), unified `Memory` [V] | Yes, `mcps=` on Agent, `MCPServerAdapter` [V] | Yes, `A2AClientConfig` / `A2AServerConfig` [V] | Built-in tracing (AMP) + OTel integrations [V] | Business processes as teams of roles [V] |
| OpenAI Agents SDK | Python [V]; JS [U] | Model loop via `Runner` + handoffs [V] | Handoffs, agents as tools [V] | Sessions (`SQLiteSession`, Redis, SQLAlchemy); `RunState` resume [V] | Yes, `HostedMCPTool`, `MCPServerStreamableHttp` / `Sse` / `Stdio` [V] | No native support found [U] | Built-in, on by default [V] | Lean Python agents with handoffs and guardrails [V] |
| Google ADK 2.0 | Python, TS, Go, Java, Kotlin [V] | `LlmAgent` loop + graph `Workflow` [V] | `sub_agents` transfer, `AgentTool`, task mode; `Sequential/Parallel/LoopAgent` deprecated [V] | `SessionService`, `session.state`, `MemoryService`, Artifacts [V] | Yes, MCP tools [V] | Yes (experimental in Go/Java/Kotlin) [V] | OpenTelemetry, Cloud Trace [V] | Gemini/GCP, multi-language, A2A designs [V] |
| Microsoft Agent Framework | Python, .NET; Go (separate repo) [V] | Agents + graph workflows [V] | Sequential, concurrent, handoff, group chat, magentic (`MagenticBuilder`) [V]; other builder names [U] | Agent session, context providers; workflow checkpointing, time-travel [V] | Yes, MCP clients; agents as MCP tools [V] | Yes, `A2AAgent` [V] | OpenTelemetry, DevUI [V] | .NET/Azure teams, SK and AutoGen migrations [V] |
| LlamaIndex | Python [V]; TS [U] | Event-driven Workflows; agent loop [V] | `AgentWorkflow` (`can_handoff_to`), orchestrator agent, custom planner; `FunctionAgent`, `ReActAgent`, `CodeActAgent` [V] | Workflow `Context` persist/restore [V] | Yes, MCP tools, `workflow_as_mcp` [V] | Not checked [U] | Workflow instrumentation [V] | RAG-heavy agents over your data [V] |
| Pydantic AI | Python [V] | Typed model loop; optional Pydantic Graph [V] | Delegation via tools (`ctx.deps`, `ctx.usage`), programmatic hand-off, Graph, Harness `SubAgents` [V] | Not durable by default; `StepPersistence`, Temporal [V] | Yes, `MCP` capability, `MCPToolset`, `MCPServerTool` [V] | Yes, FastA2A `agent_to_a2a` (datalayer/fasta2a) [V] | OpenTelemetry, Logfire [V] | Type-safe Python agents [V] |
| Mastra | TypeScript [V] | Model loop + graph workflows (`.then/.branch/.parallel`) [V] | Subagents via `agents` (supervisor), `workflows` as tools [V] | `Memory` + storage (`LibSQLStore`), suspend/resume [V] | Yes, author MCP servers [V]; client [U] | Yes, expose and consume [V] | Built-in observability + evals [V] | TS/Next.js full-stack agent apps [V] |
| Vercel AI SDK | TypeScript [V] | Model tool loop (`ToolLoopAgent`, `stopWhen: isStepCount(n)`) [V] | None named; `eve` for durable agents [V]; subagents-as-tools [U] | `runtimeContext` only; durability via `eve` [V] | Yes, `createMCPClient` (`@ai-sdk/mcp`) [V] | None found [U] | OpenTelemetry, DevTools [V] | Streaming chat UIs on the web [V] |
| smolagents | Python [V] | Code-writing agent (`CodeAgent`) or JSON (`ToolCallingAgent`) [V] | `managed_agents` [V] | In-run memory only [V]; durable [U] | Yes, MCP tools [V]; class names [U] | None found [U] | OpenTelemetry via OpenInference [V] | Code-as-action research agents in a sandbox [V] |
| Agno | Python [V] | Model loop agents + Teams + workflows; AgentOS platform [V] | `Team`, nested teams, `TeamMode.coordinate/route/broadcast/tasks` [V] | `db` for sessions, runs, memories [V] | Yes, `MCPTools`; AgentOS serves MCP [V] | Yes, AgentOS A2A interface [V] | OpenTelemetry stored in DB / Control Plane [V] | SDK + self-hosted runtime and control plane [V] |
| Agent Squad | Python, TypeScript, Swift [V] | Classifier-based routing [V] | `AgentSquad` orchestrator, Classifier, `SupervisorAgent`, `GroundedAgent` [V] | Pluggable conversation storage [V]; DynamoDB/SQL [U] | Swift yes [V]; Python/TS [U] | None found [U] | Swift OSLog/OTLP [V]; Python/TS [U] | Routing a front door to specialist agents [V] |

AgentCore samples folder covers: LangGraph, LangChain, CrewAI, OpenAI Agents SDK, ADK (Python, Java), LlamaIndex, Pydantic AI, Mastra, plus Strands, AutoGen, Claude Agent, LiveKit. Devguide examples: Strands, LangGraph, ADK, OpenAI Agents SDK only. [V] (see section 0)
