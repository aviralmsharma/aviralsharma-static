# 03 - Strands Agents in depth, and the other agent frameworks startups use

Checked 2026-12-21. Research notes for the "AgentCore and more" guide (levels L100 to L400).

Tags:
- [V] = I read it today on a primary source.
- [S] = secondary source only.
- [U] = not verified today; each [U] says why.

Source keys (Sx) are listed in section 0.

## 0. Sources
- S1 https://strandsagents.com/llms.txt - the official docs index: titles and descriptions for every page, the blog list, and the changelog with dates.
- S2 https://pypi.org/rss/project/strands-agents/releases.xml
- S3 https://registry.npmjs.org/@strands-agents/sdk/latest
- S4 https://docs.aws.amazon.com/bedrock/latest/userguide/agents-classic-maintenance-mode.html
- S5 to S20 are pages under https://strandsagents.com/docs/user-guide/ :
  - S5 sdk/agents/agent-loop/index.md
  - S6 sdk/model-providers/amazon-bedrock/index.md
  - S7 sdk/multi-agent/swarm/index.md
  - S8 sdk/multi-agent/graph/index.md
  - S9 sdk/deploy/deploy_to_bedrock_agentcore/python/index.md
  - S10 sdk/agents/conversation-management/index.md
  - S11 sdk/agents/hooks-events/index.md
  - S12 sdk/agents/session-management/index.md
  - S13 migrate/strands-agents-tools/index.md
  - S14 sdk/versioning-and-support/index.md
  - S15 sdk/multi-agent/multi-agent-patterns/index.md
  - S16 sdk/multi-agent/agent-to-agent/index.md
  - S17 sdk/tools/mcp-tools/index.md
  - S18 harness/index.md
  - S19 sdk/interrupts/index.md
  - S20 sdk/observability-evaluation/traces/index.md
- S21 GitHub search API (stars, licence, creation date). Example query: https://api.github.com/search/repositories?q=repo:strands-agents/harness-sdk+repo:langchain-ai/langgraph+repo:crewAIInc/crewAI+repo:openai/openai-agents-python. Two more queries of the same form covered google/adk-python, microsoft/agent-framework, pydantic/pydantic-ai, mastra-ai/mastra, vercel/ai, anthropics/claude-agent-sdk-python, huggingface/smolagents and agno-agi/agno.
- S22 https://pypi.org/rss/project/NAME/releases.xml, where NAME is langgraph, langchain, crewai, openai-agents, google-adk, agent-framework, pydantic-ai, claude-agent-sdk, smolagents, agno or llama-index-core.
- S23 https://registry.npmjs.org/@mastra/core/latest and https://registry.npmjs.org/ai/latest
- S24 https://aws.amazon.com/blogs/machine-learning/reinvent-2026-recap-control-ai-costs-and-govern-agent-fleets-with-amazon-bedrock-agentcore-and-strands/
- S25 https://raw.githubusercontent.com/awslabs/agentcore-samples/main/README.md and https://api.github.com/repos/awslabs/amazon-bedrock-agentcore-samples/contents/ (now redirects to awslabs/agentcore-samples)
- S26 [S] https://www.infoq.com/news/2026/12/aws-reinvent-2026-highlights/ (seen only as a web-search snippet)

## 1. Summary
1. Strands is now a family of products. The core is called the "Strands Harness SDK", but its packages keep their old names: `strands-agents` on PyPI, `@strands-agents/sdk` on npm and `strands` on crates.io. Around it sit Strands harness, Evals, Box, Shell, Stash and Decider. All of them live in one monorepo, github.com/strands-agents/harness-sdk, with Python, TypeScript and Rust code. [V S1 S5 S18 S21]
2. Current versions: Python 1.70.0 and TypeScript 1.29.0, both released 2026-12-15. TypeScript reached 1.0 on 2026-04-30 and needs Node >= 22. Rust is a 0.1.0 developer preview (2026-12-01). Python shipped 0.1.0 on 2025-05-16 and 1.0.0 on 2025-07-15. Licence Apache-2.0; 9,555 GitHub stars. [V S1 S2 S3 S21]
3. The default model is Claude Sonnet 4.6 through `BedrockModel`, and the fallback region is us-west-2. `max_tokens` defaults to the model's output limit. Bedrock reserves input + max_tokens against your TPM quota for each request, so set `max_tokens` explicitly under concurrency. [V S6]
4. Many 2025 tutorials break today. `strands-agents-tools` is deprecated, and its tools raise an error at import. `FileSessionManager` and `S3SessionManager` are deprecated (removal planned for v2.0.0); use `SnapshotSessionManager`. [V S12 S13]
5. Multi-agent options are agents-as-tools (put an `Agent` in `tools=[...]`), `Swarm`, `Graph` (via `GraphBuilder`), Workflow (your own code) and A2A (`A2AAgent` plus a server). The vended `swarm`, `graph` and `subagent` tools let the model build its own team. Python Swarm defaults: 20 handoffs, 20 iterations, 900 s total, 300 s per node, repetitive-handoff detection off. [V S7 S8 S15 S1]
6. Graph join behaviour differs by language. In Python, a node with several parents runs when ANY parent finishes; in TypeScript it waits for ALL of them. Swarm handoffs differ too: Python uses a `handoff_to_agent` tool, TypeScript uses the structured output `{agentId, message, context}`. [V S7 S8]
7. Production controls: per-call `limits` (turns, output_tokens, total_tokens), `agent.cancel()` and `cancel_signal`, typed stop reasons, hooks, interrupts for human-in-the-loop, interventions (Cedar or Dogwood policies, steering), retry strategies, model routing and native OpenTelemetry. [V S5 S11 S19 S20 S1]
8. The Strands docs have deploy guides for AgentCore Runtime (Python, TypeScript, Rust), Lambda, Fargate, App Runner, EKS Auto Mode, EC2, Docker, Kubernetes, Terraform and Nx. AgentCore uses the `bedrock-agentcore` package (`BedrockAgentCoreApp`) plus the Node-based AgentCore CLI (`npm i -g @aws/agentcore`), which replaces bedrock-agentcore-starter-toolkit. [V S1 S9]
9. re:Invent 2026 (Nov 30 to Dec 4) launches in this area [V S24; dates S S26]:
   - Strands Stash, an open-source context workspace.
   - Strands Box on AgentCore Runtime: each session runs in its own microVM, and Box checks every file, command, HTTP and MCP call against policy.
   - Next-generation AgentCore Runtime: snapshot restore, scale to zero, x86 support.
   - Claude Managed Agents for Bedrock (preview).
   - Cheaper AgentCore evaluations: built-in evaluators cost a tenth as much, custom ones a third.
10. Bedrock Agents is now called "Bedrock Agents Classic". It closed to new customers on 2026-07-30: accounts with no usage in the past 12 months get a 403 on CreateAgent and InvokeInlineAgent. There is no end-of-life date, and the model catalog is frozen. AWS points customers to the AgentCore managed harness, or to code-defined agents on AgentCore ("Strands, LangChain, OpenAI Agents SDK, Claude Agent SDK, or custom"). [V S4]

## 2. Detailed findings

### 2.1 Packaging, repo, versioning
- Package names: Python `strands-agents`, TypeScript `@strands-agents/sdk`, Rust `strands`. [V S5]
- The repo `strands-agents/harness-sdk` holds strands-py, strands-ts, strands-rs, harness-py, harness-ts and harness-rs. Created 2025-05-14; Apache-2.0; 9,555 stars and 1,686 forks. [V S5 S18 S21]
- Python needs 3.10 or later. Minor releases came out about weekly in 2026. [V S9 S1]
- TypeScript needs Node >= 22. Subpath exports [V S3]:
  - /a2a and /a2a/express
  - /multiagent, /telemetry, /storage, /context-manager
  - /sandbox, /sandbox/docker, /sandbox/ssh
  - /session/s3-storage
  - /vended-tools (bash, edit, read, stop) and /vended-plugins
  - /models/bedrock, /models/anthropic, /models/openai, /models/google, /models/vercel, /models/routing
  - /decisions/http and /experimental
- Rust is pre-1.0, so a 0.MINOR.0 release may break your code. [V S14]
- Versioning policy for 1.x [V S14]:
  - Minor and patch releases do not break code.
  - `strands.experimental` is excluded from that promise.
  - Deprecated items are removed at the next major version (v2.0.0).
  - Pin a minor version if you rely on MCP, A2A or the OpenTelemetry GenAI conventions.
- The "one year" blog post claims 25 million downloads. [V S1]

### 2.2 The rest of the Strands family
- **Strands harness** (`pip install strands-harness` or `npm i @strands-agents/harness`). `create_harness()` returns a plain `Agent` that already has [V S18]:
  - a tuned prompt
  - shell, read, write and edit tools
  - web_fetch and web_search
  - context offloading and prompt caching
  - long-term memory (on by default)
  - resumable sessions
  - a subagent
  - skills
  - programmatic tool calling: the model writes code, which runs in the Monty sandbox
  - Providers: Bedrock (default), Anthropic, OpenAI, Google, Ollama, LiteLLM.
  - Still pre-1.0 (0.8.0). The vendor blog claims "32% lower cost".
- **Strands Evals** (`strands-evals` 1.14.0) [V S1]:
  - Evaluators: LLM-judge, safety, multimodal and deterministic. Examples include Output, Trajectory, Interactions, GoalSuccessRate and ToolSelection.
  - Failure detection and root-cause analysis.
  - ActorSimulator and ToolSimulator.
  - Red teaming (Crescendo, GOAT, PAIR, among others).
  - Harness optimization and ChaosPlugin.
  - Trace providers: CloudWatch, Langfuse, OpenSearch.
  - AgentCore Evaluations integration and a CLI.
  - It can also evaluate agents built with the Claude Agent SDK, OpenAI Agents or ADK.
- **Box** (0.4.1): open-source sandbox that combines OS isolation with Dogwood policies. It can run Claude Code, Codex or Kiro CLI on Linux, EKS or AgentCore. [V S1 S24]
- **Shell** (0.8.0): in-process shell sandbox with an MCP server and Lua scripting. [V S1]
- **Stash** (new at re:Invent 2026): shows memory, knowledge bases and MCP results to the agent as files. Sources include AgentCore Memory and Gateway. Works with Claude Code, Codex, Kiro and Strands. [V S1 S24]
- **Decider**: small open decision models (built on Gemma 4 and Qwen3.5) for routing and guardrails. [V S1]
- **Agent SOPs**: a markdown format for natural-language workflows, referenced by the Prompts page and an Evals SOP. [V S1]
- **Agent Builder**: [U]. It is not in the docs index; the harness CLI (0.1.0, 2026-09-21) now covers building an agent from the terminal. [V S1]
- Also available: Strands Labs (experimental GitHub org), a Discord server, and a "build-with-ai" plugin for Claude Code, Codex and Cursor. [V S1]

### 2.3 Core API
- The agent loop [V S5]:
  1. Call the model.
  2. If it asks for tools, validate and run them, then append the results to the conversation.
  3. Repeat until the model asks for no more tools.
  - If a tool fails, the error goes back to the model as a result; the loop keeps going.
- Message roles [V S5]:
  - user: text, tool results or media
  - assistant: text, toolUse or reasoning
- Stop reasons [V S5 S19]:

  | Group | Values |
  |---|---|
  | normal | end_turn, stop_sequence |
  | loop continues | tool_use |
  | stopped from outside | cancelled |
  | a limit was hit | limit_turns, limit_total_tokens, limit_output_tokens, limit_structured_output_attempts |
  | reply truncated | max_tokens (raises MaxTokensReachedException) |
  | blocked | content_filtered, guardrail_intervened |
  | waiting for a human | interrupt |

- Limits: `agent(p, limits={"turns": 5, "output_tokens": 2000, "total_tokens": 10000})`. Python does not count sub-agents called as tools against these limits; TypeScript shares the limits with them. [V S5]
- Cancelling [V S5]:
  - Use `agent.cancel()` (thread-safe) or `cancel_signal=threading.Event()`.
  - The agent checks for cancellation during streaming, before tools run, during MCP calls and after tools.
  - Tools must cooperate by checking `tool_context.cancel_signal`.
  - `cancel(cancel_background_tasks=True)` also stops background tasks.
  - `as_tool()` children inherit the signal.
- State has three parts: message history, the key-value `agent.state`, and per-request invocation state. Snapshots provide checkpoint, undo and branching. `config_to_agent` (experimental) builds an agent from JSON. [V S1]
```python
from strands import Agent, tool   # assembled from S5/S19 fragments
@tool
def delete_files(paths: list[str]) -> bool: ...
agent = Agent(system_prompt="You clean up old files", tools=[delete_files], callback_handler=None)
result = agent("paths=<...>", limits={"turns": 5, "total_tokens": 10000})
print(result.stop_reason)
```

### 2.4 Tools and MCP
- Defining tools [V S5 S1]:
  - Python: the `@tool` decorator or `tool()`. `@tool(context=True)` injects `ToolContext` (from `strands.types.tools`).
  - TypeScript: `tool({name, description, inputSchema: z.object(...), callback})`.
  - How docstrings become specs: [U].
- Call a tool directly with `agent.tool.my_tool()`. [V S17]
- Tools run concurrently by default. A sequential executor exists, and tools can run as background tasks. [V S13 S1]
- Vended tools in `strands.vended_tools`: read, write, edit, file_editor, http_request, notebook, shell/bash, mcp_router, sleep, handoff_to_user, stop, web_fetch, make_a2a_client, python_repl, programmatic_tool_caller, subagent, swarm, graph. [V S1 S13]
- `strands-agents-tools` is deprecated and raises an error at import. Replacements [V S13]:

  | Old tool | Replacement |
  |---|---|
  | agent_core_memory | MemoryManager + AgentCoreMemoryStore |
  | code_interpreter | python_repl or shell |
  | browser | Playwright + BrowserClient from bedrock-agentcore |
  | current_time | ContextInjector |
  | editor, file_read, file_write | read, write, edit |
  | batch | not needed |
  | graph | vended graph |

- MCP [V S17 S1]:
  - `from strands.tools.mcp import MCPClient`, then `MCPClient(lambda: stdio_client(StdioServerParameters(command="uvx", args=[...])))`.
  - Pass the client itself as `tools=[mcp_client]` to get a managed lifecycle and tool-list refresh. Calling `list_tools_sync()` inside `with mcp_client:` gives a fixed snapshot instead.
  - Transports: stdio, Streamable HTTP, SSE. Auth: OAuth or IAM.
  - `mcp_router` limits runtime connections to an allowlist of servers.
  - TypeScript: `new McpClient({transport: () => new StdioClientTransport({...})})`.
  - Tool filter parameter: [U].

### 2.5 Model providers
- Built-in Python providers: bedrock (default), anthropic, gemini, litellm, llamaapi, llamacpp, mistral, ollama, openai, openai_responses, sagemaker, writer. [V S1]
- Also documented [V S1]:
  - Nova through `strands-amazon-nova` (`NovaAPIModel`)
  - `VercelModel` in TypeScript, which wraps any AI SDK provider
  - custom providers that implement `Model`
  - community providers: Cohere, Fireworks, MLX, NVIDIA NIM, OpenRouter, SGLang, vLLM, xAI and others
  - `strands.models.routing`, with fallback, classifier and custom routing strategies
- Bedrock details [V S6]:
  - IAM: `bedrock:InvokeModelWithResponseStream`, plus `bedrock:InvokeModel` for non-streaming calls.
  - Region order: `region_name`, then the profile or session region, then `AWS_REGION`, then us-west-2.
  - Options: model_id, temperature, max_tokens, streaming, guardrail_id, `cache_config=CacheConfig(strategy="auto")`, strict_tools, boto_session, api_key, additional_request_fields.
  - Model IDs used in doc examples: `global.anthropic.claude-sonnet-5-5`, `us.amazon.nova-premier-v1:0`.

### 2.6 Context, sessions, memory
- Conversation managers: `SlidingWindowConversationManager` (default), `SummarizingConversationManager`, `NullConversationManager`. [V S10]
  - Options: window_size, should_truncate_results (default True), pin_first, proactive_compression (True means a 0.7 threshold).
  - Without proactive compression, trimming happens only after the model reports an overflow.
  - Default window_size: [U] (not stated on the page).
- `ContextManager` adds auto and agentic modes and offload strategies, with ContextOffloader and ContextInjector plugins. [V S1]
- Sessions [V S12 S3]:
  - Use `SnapshotSessionManager(session_id=..., storage=LocalFileStorage("./sessions/"))` for new single-agent work.
  - The repository-style managers are deprecated, but they are still the path for Graph and Swarm.
  - In TypeScript, `SessionManager({sessionId, storage})` works as both a plugin and a multi-agent plugin.
  - A multi-agent session stores orchestrator state, per-agent state, shared state and node history.
- Third-party session managers: AgentCore Memory (short-term and long-term) and Valkey/Redis. [V S1]
- Long-term memory: `MemoryManager` over a JSON, file, Bedrock KB, AgentCore Memory or S3 Vectors store. [V S1]

### 2.7 Hooks, interrupts, interventions, retries
- Register hooks with `agent.add_hook(cb, EventType)`, or with a `HookProvider` whose `register_hooks(registry)` calls `registry.add_callback`. [V S11 S19]
- Python hook order [V S11]:
  1. BeforeInvocation, then MessageAdded
  2. BeforeModelCall, then AfterModelCall, then MessageAdded
  3. BeforeTools
  4. For each tool: BeforeToolCall, then AfterToolCall
  5. AfterTools, then MessageAdded; repeat from step 2
  6. AfterInvocation at the end
- `event.cancel_tool = "reason"` blocks a single tool call. Python's multi-agent hook names: [U]. [V S11]
- Interrupts [V S19 S1]:
  - Raise one from BeforeToolCallEvent, BeforeToolsEvent, BeforeModelCallEvent or inside a tool.
  - `event.interrupt(name, reason=...)` returns the human's answer when the run resumes.
  - The result has `stop_reason == "interrupt"`, and `result.interrupts` lists what is pending.
  - Resume with `agent([{"interruptResponse": {"interruptId": id, "response": v}}])`. Works in Swarm and Graph too.
- Interventions run ordered checks: human-in-the-loop, Cedar, Dogwood and steering. Steering is a plugin in Python and an intervention in TypeScript. A vendor blog claims steering reached 100% where prompt-only reached 82.5% and graph workflows 80.8%, over 600 runs. [V S1]
- Plugins: AgentSkills, Todos, goal-loop, GenAIPricesEstimator. Middleware can retry, cache, reroute or gate model and tool calls. [V S1]
- Retries: `strands.retry` provides ModelRetryStrategy with backoff, and Bedrock also accepts a botocore retry `Config`. Default retry values: [U]. [V S1 S6]

### 2.8 Streaming, structured output, observability, voice
- Streaming: in Python, `stream_async` or callback handlers (`callback_handler=None` silences the default printer); in TypeScript, `agent.stream()`. Guides cover SSE to the browser and AG-UI/CopilotKit. [V S1 S5 S19]
- Structured output: set a schema on the agent or on a single call. Failed validations are retried, ending with `limit_structured_output_attempts`. Parameter name: [U]. [V S1 S5]
- OpenTelemetry [V S20 S1]:
  - Python: `StrandsTelemetry().setup_otlp_exporter().setup_console_exporter()` and `setup_meter(enable_otlp_exporter=True)`.
  - Environment: `OTEL_EXPORTER_OTLP_ENDPOINT`; `OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental`.
  - TypeScript: `setupTracer` from `@strands-agents/sdk/telemetry`.
  - Metrics are returned on `AgentResult`.
- On AgentCore [V S9]:
  - Enable CloudWatch Transaction Search (X-Ray indexing defaults to 1%).
  - Use ADOT (`aws-opentelemetry-distro>=0.10.1`) and start the agent with `opentelemetry-instrument`.
  - View results on the GenAI Observability page.
  - Pass the session ID as OTel baggage `session.id`.
- Voice: `BidiAgent` (`strands.bidi`) is GA. It works with Nova Sonic, Gemini Live, OpenAI Realtime and OpenAI Live, supports barge-in, and runs tools during the conversation. Interrupts for voice are "in development". [V S1]

### 2.9 Multi-agent
- Start with a single agent. Add more only when one prompt is doing too much, when a task needs isolated context, or when parts need to change independently. [V S15]
- Agents as tools: put `Agent(name=..., description=..., system_prompt=...)` in the orchestrator's `tools=[...]`. `agent.as_tool()` also exists. [V S15 S5]
- Python Swarm [V S7]:
  - Signature: `Swarm(agents, entry_point=None (first agent), max_handoffs=20, max_iterations=20, execution_timeout=900.0, node_timeout=300.0, repetitive_handoff_detection_window=0, repetitive_handoff_min_unique_agents=0)`.
  - Each agent gets an injected `handoff_to_agent(agent_name, message, context)` tool.
  - Shared context holds the task, the agents that have run, what they contributed, and who is available.
  - Stream events: multiagent_node_start, multiagent_node_stream, multiagent_handoff, multiagent_result.
  - Result fields: status, node_history, results, execution_count, execution_time, accumulated_usage.
- TypeScript Swarm [V S7]:
  - `new Swarm({nodes, start, maxSteps, timeout, nodeTimeout, ...})`. All three limits default to Infinity; the SDK warns once if neither maxSteps nor timeout is set.
  - Handoff happens through structured output.
  - Going over maxSteps throws; Python returns FAILED instead.
  - A cancelled node ends CANCELLED; in Python it ends FAILED.
- Python Graph [V S8]:
  - Build: `GraphBuilder().add_node(x, "id")`, `.add_edge("a", "b", condition=fn)`, `.set_entry_point()` (optional; detected automatically), `.set_execution_timeout(600)`, `.build()`. Run with `graph(task)` or `invoke_async`.
  - Result fields: status, execution_order, results, total_nodes, completed_nodes, failed_nodes, execution_time, accumulated_usage.
  - Entry nodes receive the task. Other nodes receive the task plus the outputs of their finished parents.
  - Conditions can read `invocation_state`, which persists across interrupt and resume.
  - A node with several parents runs when ANY parent finishes. To wait for all of them, add a condition that checks every parent.
  - Nodes can be a nested Swarm or Graph, an `A2AAgent`, or a `MultiAgentBase` subclass.
  - Cycles are supported with execution limits. Method names: [U].
- TypeScript Graph: `new Graph({nodes, edges: [["a","b"]], sources, maxSteps})`. A node with several parents waits for ALL of them. [V S8]
- Workflow means you sequence agents in your own code. The vended `graph` tool lets the model build a DAG, and its root nodes run in parallel. [V S1 S8]
- A2A [V S16 S1]:
  - Install with `pip install 'strands-agents[a2a]'`. TypeScript needs `@a2a-js/sdk` and `express`.
  - Client: `A2AAgent(endpoint="http://localhost:9000", timeout=300, client_config=...)` returns an `AgentResult`.
  - Server: module `strands.multiagent.a2a.server`. Class name and default port: [U].
  - Samples: strands-agents/samples, python/03-integrate/protocols/a2a-native.
```python
from strands import Agent                       # from S7/S8
from strands.multiagent import Swarm, GraphBuilder
researcher = Agent(name="researcher", system_prompt="You are a research specialist...")
coder = Agent(name="coder", system_prompt="You are a coding specialist...")
swarm = Swarm([researcher, coder], entry_point=researcher,
              repetitive_handoff_detection_window=8, repetitive_handoff_min_unique_agents=3)
result = swarm("Design and implement a simple REST API for a todo app")
b = GraphBuilder(); b.add_node(researcher, "research"); b.add_node(coder, "build")
b.add_edge("research", "build", condition=lambda state: "research" in state.results)
graph = b.build()
```

### 2.10 Deployment
- Deploy guides [V S1]:
  - AgentCore Runtime in Python, TypeScript (Express) and Rust (the bedrock-agentcore crate)
  - Lambda (CDK), Fargate (FastAPI), App Runner, EKS Auto Mode, EC2
  - Docker, Kubernetes, Terraform, Nx
  - production topics: guardrails, prompt injection, trusted history, PII redaction
```python
from bedrock_agentcore.runtime import BedrockAgentCoreApp   # from S9
from strands import Agent
app = BedrockAgentCoreApp(); agent = Agent()
@app.entrypoint
def invoke(payload):
    return {"result": agent(payload.get("prompt", "Hello")).message}
if __name__ == "__main__":
    app.run()   # local: POST http://localhost:8080/invocations {"prompt": "..."}
```
- To stream, make the entrypoint `async` and `yield` from `agent.stream_async`. [V S9]
- AgentCore CLI: `npm i -g @aws/agentcore`, then `agentcore create` (a wizard that asks for framework and model), `dev`, `deploy`, `invoke`. Uninstall the old starter toolkit. [V S9]
- With boto3 [V S9]:
  - Create: `bedrock-agentcore-control.create_agent_runtime(agentRuntimeName, agentRuntimeArtifact={"containerConfiguration": {"containerUri": ...}}, networkConfiguration={"networkMode": "PUBLIC"}, roleArn)`.
  - Invoke: `bedrock-agentcore.invoke_agent_runtime(agentRuntimeArn, runtimeSessionId, payload, qualifier="DEFAULT")`. The session ID must be at least 33 characters.
- Custom container contract: POST /invocations, GET /ping, port 8080, image in ECR. The Strands guide requires linux/arm64; the re:Invent recap (S24) says the next-generation Runtime also supports x86. [V S9 S24]

### 2.11 More re:Invent 2026 items [V S24]
- Runtime can now mount S3 Files.
- The Codex harness is available through the Bedrock Managed Agents for OpenAI preview.
- The AgentCore harness has an external tool catalog (preview): GitHub, Atlassian, Stripe, PagerDuty, Linear, Zapier, plus any public MCP endpoint.
- New previews: AgentCore cost visibility; Agent Registry fleet cost and fleet view; third-party guardrails in AgentCore policy; Bedrock Gateway budgets and smart routing (both gated). The Amazon Ergo open-weight model is GA.

### 2.12 Other frameworks [V S21 S22 S23]
For each framework, version, stars and licence are verified. Primitives are [U] unless the bullet says otherwise.
- **LangGraph**: langgraph 1.3.5 (2026-12-18); langchain 1.7.1. 46,608 stars, MIT. StateGraph, checkpointers and interrupts are named in the Strands migration guide [V S1].
- **CrewAI**: crewai 1.15.54 (2026-12-19), with daily dev builds. 62,104 stars, MIT. Describes itself as "role-playing, autonomous AI agents". Crews and Flows: [U].
- **OpenAI Agents SDK**: openai-agents 0.28.0 (2026-12-18). 31,461 stars, MIT. Runner, handoffs, guardrails and sessions are named in the Strands migration guide [V S1]. LiteLLM support for non-OpenAI models: [U].
- **Google ADK**: google-adk 2.17.1 (2026-12-17), with the 1.x line still maintained (1.40.0). 22,771 stars, Apache-2.0.
- **Microsoft Agent Framework**: agent-framework 1.29.0 (2026-12-18), Python and .NET. MIT. Its repo description mentions "multi-agent workflows". AutoGen and Semantic Kernel lineage: [U]. GitHub reports 447 stars, which looks wrong.
- **LlamaIndex**: llama-index-core 0.14.26 (2026-11-13). Workflows and stars: [U].
- **Pydantic AI**: pydantic-ai 2.83.0 (2026-12-19), with 1.x still maintained. 21,855 stars, MIT. Describes itself as "typed end to end".
- **Mastra**: @mastra/core 1.91.0 (TypeScript), Node >= 22.13. Exports ./mcp, ./a2a, ./evals and ./voice. 30,324 stars; licence shown as "Other".
- **Vercel AI SDK**: ai 7.1.17, Apache-2.0. Keywords include agent and mcp. 28,677 stars. Strands TypeScript can use it as a model layer through `VercelModel` [V S1].
- **Claude Agent SDK**: claude-agent-sdk 0.2.201 (2026-12-21), described as the "Python SDK for Claude Code". 8,836 stars, MIT. AWS names it as deployable on AgentCore [V S4].
- **smolagents**: 1.26.1. Its agents "write python code to call tools or orchestrate other agents". 30,935 stars, Apache-2.0.
- **Agno**: 3.3.5. Describes itself as "The proactive agent platform". 43,575 stars, Apache-2.0.
- **On AgentCore Runtime**: every framework uses the same contract: the `BedrockAgentCoreApp` wrapper, or /invocations and /ping on port 8080 [V S9]. The samples README names Strands, CrewAI, LangGraph and LlamaIndex [V S25]; the AWS migration page names Strands, LangChain, OpenAI Agents SDK and Claude Agent SDK [V S4].

### 2.13 Bedrock Agents Classic and AWS samples
- Bedrock Agents Classic [V S4]:
  - The allowlist is per account, automatic, with no exceptions.
  - Harness migration: `agentcore create`, `add tool`, `add harness --model-id --system-prompt --tools`, `deploy`, `invoke`. Memory is on by default; `--actor-id` separates users.
  - The `amazon-bedrock` skill in github.com/aws/agent-toolkit-for-aws guides the migration.
  - Harness gaps: multi-agent support is "Limited" (a supervisor can only call agents exposed as MCP tools), and there are no per-stage prompt overrides.
- AWS samples [V S25]:
  - The repo is now awslabs/agentcore-samples, with getting-started (Python, TS), features, end-to-end and integrations folders.
  - The README retires the Starter Toolkit in favour of CLI v1.
  - Per-framework folders: [U]. The old 01-tutorials/01-AgentCore-runtime/01-hosting-agent path returns 404.

### 2.14 Comparison table
The Strands row is [V]. In other rows, version and language are [V]; cells marked [U] were not verified.

| Framework | Lang | Orchestration | Multi-agent | MCP | A2A | Persistence | Observability | Startup fit |
|---|---|---|---|---|---|---|---|---|
| Strands 1.70 / TS 1.29 | Py, TS, Rust (preview) | model-driven loop, optional Graph | agents-as-tools, Swarm, Graph, A2A, vended team tools | yes | yes | Snapshot sessions, AgentCore Memory | native OTel | AWS-first teams; least code; direct AgentCore path |
| LangGraph 1.3.5 | Py | explicit state graph | subgraphs [U] | [U] | [U] | checkpointers | LangSmith [U] | teams wanting explicit control, or already on LangChain |
| CrewAI 1.15.54 | Py | roles and crews | crews, flows [U] | [U] | [U] | [U] | [U] | quick role-based prototypes |
| OpenAI Agents 0.28.0 | Py | loop with handoffs | handoffs | [U] | [U] | sessions | tracing [U] | OpenAI-model shops; pin the version (0.x) |
| Google ADK 2.17.1 | Py | agent tree [U] | sub-agents [U] | [U] | [U] | [U] | [U] | Gemini-leaning teams |
| MS Agent Framework 1.29.0 | Py, .NET | agents and workflows | workflows | [U] | [U] | [U] | [U] | .NET / Azure shops |
| LlamaIndex 0.14.26 | Py | workflows [U] | [U] | [U] | [U] | [U] | [U] | RAG-heavy apps |
| Pydantic AI 2.83.0 | Py | typed loop | [U] | [U] | [U] | [U] | [U] | strict-typing teams |
| Mastra 1.91.0 | TS | agents and workflows | [U] | yes | yes | [U] | [U] | TS / Next.js teams |
| Vercel AI SDK 7.1.17 | TS | tool-calling loop | [U] | yes | [U] | app-managed | [U] | web apps; model layer under Strands TS |
| Claude Agent SDK 0.2.201 | Py | Claude Code loop | subagents [U] | [U] | [U] | [U] | [U] | coding and ops agents |
| smolagents 1.26.1 | Py | agents that write code | agents call agents | [U] | [U] | [U] | [U] | research, prototypes |
| Agno 3.3.5 | Py | agent platform | teams [U] | [U] | [U] | [U] | [U] | [U] |

## 3. Numbers, versions, defaults (verified, checked 2026-12-21)
| Fact | Value | Source |
|---|---|---|
| Strands Python / TS / Rust | 1.70.0 / 1.29.0 (Node >= 22) / 0.1.0 preview | S2 S3 S1 |
| Python 0.1.0 and 1.0.0; TS 0.1.0 and 1.0.0 | 2025-05-16 and 2025-07-15; 2025-12-03 and 2026-04-30 | S1 |
| Evals / harness | 1.14.0 (1.0 on 2026-06-16) / 0.8.0 (0.1 on 2026-09-21) | S1 |
| Repo stars / licence | 9,555 / Apache-2.0 | S21 |
| Default model / fallback region | BedrockModel, Claude Sonnet 4.6 / us-west-2 | S6 |
| Bedrock max_tokens default | the model's output limit | S6 |
| Default conversation manager | SlidingWindow, should_truncate_results=True | S10 |
| proactive_compression=True threshold | 0.7 | S10 |
| Python Swarm defaults | max_handoffs 20, max_iterations 20, execution_timeout 900 s, node_timeout 300 s, detection window 0 | S7 |
| TS Swarm defaults | maxSteps, timeout and nodeTimeout all Infinity | S7 |
| Graph node with several parents | Python OR, TS AND | S8 |
| A2AAgent timeout | 300 s | S16 |
| AgentCore container contract | /invocations, /ping, port 8080, ECR, arm64 (per Strands) | S9 |
| runtimeSessionId length | 33 or more characters | S9 |
| ADOT package / X-Ray indexing | aws-opentelemetry-distro >= 0.10.1 / 1% | S9 |
| Bedrock Agents Classic closed to new customers | 2026-07-30 | S4 |
| AgentCore evaluations price cut | 10x built-in, 3x custom | S24 |
| GitHub stars | crewAI 62,104; langgraph 46,608; agno 43,575; openai-agents 31,461; smolagents 30,935; mastra 30,324; vercel/ai 28,677; adk-python 22,771; pydantic-ai 21,855; claude-agent-sdk-python 8,836; agent-framework 447 (looks wrong) | S21 |

## 4. Release timeline
| Date | What | Source |
|---|---|---|
| 2023-11 | Amazon Bedrock Agents launches (now "Classic") | [V S4] |
| 2025-05-16 | Strands Python 0.1.0, open-sourced | [V S1] |
| 2025-07-15 | Strands Python 1.0.0 | [V S1] |
| 2025-12-03 | Strands TS 0.1.0 preview, Evals 0.1.0, Python 1.19.0 (the re:Invent 2025 link is my inference) | [V S1] |
| 2026-04-30 | Strands TS 1.0.0 | [V S1] |
| 2026-06-16 | Evals 1.0.0, Shell 0.1.0 | [V S1] |
| 2026-07-30 | Bedrock Agents Classic closes to new customers | [V S4] |
| 2026-09-21 | Strands harness 0.1.0 and Harness CLI 0.1.0 | [V S1] |
| 2026-10-07 | Box 0.1.0 | [V S1] |
| 2026-11-30 to 12-04 | re:Invent 2026: Stash, Box on AgentCore, next-gen Runtime, Claude Managed Agents (preview) | [S S26] [V S24] |
| 2026-12-01 | Rust SDK and Rust harness 0.1.0 (preview) | [V S1] |
| 2026-12-15 | Python 1.70.0, TS 1.29.0, harness 0.8.0 | [V S1] |

## 5. Misconceptions and gotchas
- **Repo name.** People still cite the "strands-agents/sdk-python" repo. The code now lives in the harness-sdk monorepo; package and import names did not change. [V S5 S21]
- **strands_tools.** `from strands_tools import ...` fails at import. Use `strands.vended_tools`, an SDK feature, or the vendor's MCP server. [V S13]
- **Session migration.** `SnapshotSessionManager` cannot read data saved by the old session managers. Graph and Swarm still use the old managers. [V S12]
- **Default model.** It changes between releases, so pass `model=` explicitly. [V S6]
- **Model IDs in docs.** Strands examples use IDs such as `global.anthropic.claude-sonnet-5-5`, and the AWS Classic page shows `us.anthropic.claude-sonnet-4-6-20250514-v1:0`, which looks wrong. Copy IDs from the Bedrock console. [V S6 S4]
- **Region.** boto3 prefers the profile region over `AWS_REGION`, so set `region_name`. [V S6]
- **max_tokens.** Leaving it at the model maximum makes Bedrock reserve that much TPM quota per request, so you hit throttling sooner under concurrency. [V S6]
- **Python Graph joins.** A node with several parents can start after the first parent finishes. Add an all-parents condition. [V S8]
- **Runaway swarms.** Ping-pong detection is off by default, and a TypeScript Swarm with no limits can run forever. [V S7]
- **Limits scope.** Python `limits` do not count sub-agents called as tools. [V S5]
- **Cancellation.** It is cooperative: a tool that ignores its signal runs to the end. [V S5]
- **MCP snapshots.** `list_tools_sync()` returns a snapshot that never refreshes. Pass the `MCPClient` itself instead. [V S17]
- **arm64 vs x86.** The Strands guide says AgentCore needs arm64; S24 says x86 is now supported. Check before teaching. [V S9 S24]
- **Tooling.** The AgentCore CLI is now a Node package and the Python starter toolkit is retired. The `bedrock-agentcore` Python wrapper is still supported. [V S9 S25]
- **Classic status.** Bedrock Agents is not shut down: it is closed to new accounts only, and has no end-of-life date. [V S4]
- **Pin versions in other frameworks.** OpenAI Agents SDK is still 0.x; ADK and Pydantic AI each maintain two major lines; CrewAI publishes daily dev builds. [V S22]
- **Star counts.** Don't quote Microsoft Agent Framework's: 447 looks wrong. [V S21]

## 6. Likely questions from a startup CTO or another SA
- **Strands or LangGraph?**
  - Strands for a model-driven loop with little code, Bedrock as the default, and AWS deploy guides.
  - LangGraph if you are already on LangChain, or you want an explicit state machine.
  - Strands also has a Graph and a LangGraph migration guide. [V S1 S8]
- **Can I keep my LangGraph, CrewAI, OpenAI Agents SDK or Claude Agent SDK code and still use AgentCore?** Yes. Runtime accepts any framework, through the wrapper or the /invocations contract. You can then adopt Memory, Gateway, Identity and Observability one at a time. [V S4 S9 S25]
- **Am I locked into Bedrock models?** No. Strands has 12 built-in providers, plus community and custom ones. [V S1]
- **Is it Python-only?** No. TypeScript reached 1.0 in April 2026, and Rust is in preview. [V S1]
- **Harness or SDK?** The harness is the fastest start, but it is pre-1.0. Move to the SDK when you need to control the loop yourself. Switching is easy because the harness returns a plain `Agent`. [V S18]
- **How do I cap cost?** [V S5 S7 S6 S24]
  - In code: `limits`, Swarm and Graph limits, an explicit `max_tokens`, and routing.
  - On the platform: Bedrock Gateway budgets (gated preview) and AgentCore cost visibility (preview).
- **Swarm or Graph?** Use a Swarm when the agents should decide who acts next. Use a Graph when you need a fixed path you can audit. Start with agents-as-tools. [V S15]
- **How do I add human approval?** Raise an interrupt from a hook or use the HITL intervention, then resume with an `interruptResponse`. This works in Swarm and Graph too. [V S19 S1]
- **Can my agent talk to agents in other frameworks?** Yes, over A2A (`A2AAgent` plus a server). Use MCP for tools. [V S16 S17]
- **Where do sessions live?** In `SnapshotSessionManager` (local or S3), or in the AgentCore Memory session manager. [V S12 S1]
- **We are on Bedrock Agents. Must we move?** There is no deadline, but no new features or models are coming. Plan a move to the harness or to a code-defined agent. [V S4]

## 7. Visual and animation ideas (steps in order)
1. **Agent loop with hooks.**
   1. BeforeInvocation, then MessageAdded.
   2. BeforeModelCall; a gauge shows context use against the 0.7 compression threshold.
   3. The model streams; AfterModelCall reports tool_use.
   4. BeforeTools; two tools run in parallel, each with its own Before and After hooks.
   5. AfterTools, then MessageAdded; the loop returns to the model.
   6. end_turn, then AfterInvocation.
   - A side meter tracks turns and tokens against `limits`.
2. **Interrupt and resume.**
   1. The model asks for delete_files.
   2. A hook raises an interrupt, and the run returns stop_reason "interrupt".
   3. The UI asks a human.
   4. The app resumes with `interruptResponse`.
   5. On "y" the tool runs. On "n", `cancel_tool` sends an error back to the model.
3. **Agents as tools.**
   1. The orchestrator reads the tool descriptions.
   2. It calls the specialist agent.
   3. The specialist runs its own loop in an isolated context.
   4. Its answer comes back as a tool result.
   5. Finish with a cancel ripple from parent to child.
4. **Swarm handoffs.**
   1. The researcher calls handoff_to_agent; the shared-context panel grows.
   2. Control passes to the architect, then the coder, then the reviewer.
   3. The reviewer replies without a handoff, and the run ends.
   - Counters show handoffs out of 20 and a 900 s clock.
   - Bonus: two agents ping-pong until detection trips (window 8, at least 3 unique agents).
5. **Graph run.**
   1. research runs.
   2. analysis and fact_check run in parallel.
   3. A conditional edge on `invocation_state.role` stays dark.
   4. Fan-in to report: show OR first, then replay with an all-parents (AND) condition.
   5. Add a nested Swarm node and an A2A node.
6. **Deploy to AgentCore.**
   1. Mark the handler with `@app.entrypoint`.
   2. `agentcore dev` serves it on localhost:8080.
   3. `agentcore deploy` pushes the image to ECR.
   4. `invoke_agent_runtime` with a session ID of 33+ characters; each session gets its own microVM.
   5. Traces appear on the GenAI Observability page.
7. **Classic to AgentCore mapping.**

   | Bedrock Agents Classic | AgentCore |
   |---|---|
   | action groups | Gateway MCP tools |
   | knowledge base | Gateway or retrieval tool |
   | UserInput | inline function tools |
   | CodeInterpreter | AgentCore Code Interpreter |
   | memory | AgentCore Memory |
   | multi-agent | code-defined Swarm or Graph |

8. **Family map.** The SDK at the core, the harness on top, Evals, Box, Shell, Stash and Decider around it, with arrows to AgentCore Runtime, Memory, Gateway and Evaluations.

## 8. Hands-on resources
- Quickstarts in Python, TypeScript and Rust: https://strandsagents.com/docs/user-guide/sdk/quickstart/python/index.md (swap python for typescript or rust). [V S1]
- "Build a Support Agent, End to End": 25 lessons per language, covering tools, structured output, UI, sessions, Docker, health checks, hooks, metrics, retries, approvals, authorization, MCP, memory, context and model routing. https://strandsagents.com/examples/python/agent-application/index.md [V S1]
- Strands Learning, lessons 1 to 14 (agent loop through AgentCore deploy): https://strandsagents.com/docs/learning/how-agents-really-work/index.md [V S1]
- Migration guides: https://strandsagents.com/docs/user-guide/migrate/langgraph/index.md and .../migrate/openai/index.md [V S1]
- A2A samples: https://github.com/strands-agents/samples/tree/main/python/03-integrate/protocols/a2a-native [V S16]
- AgentCore samples: https://github.com/awslabs/agentcore-samples; video: https://www.youtube.com/watch?v=wzIQDPFQx30 [V S25]
- AgentCore tooling: CLI https://github.com/aws/agentcore-cli; Python SDK https://github.com/aws/bedrock-agentcore-sdk-python; Classic migration skill https://github.com/aws/agent-toolkit-for-aws [V S25 S4]
- Evals quickstart: https://strandsagents.com/docs/user-guide/evals-sdk/quickstart/index.md [V S1]
- Box on AgentCore: https://strandsagents.com/docs/user-guide/box/guides/deploy-to-agentcore-runtime/index.md [V S1]
- workshops.aws: [U], not searched.

## 9. Open questions and unverified items
- The exact default Bedrock model ID string. The docs only say "Claude Sonnet 4.6"; check the `strands.models.bedrock` API reference. [U]
- SlidingWindow's default `window_size` (40 in 2025). [U]
- Graph cycle-limit method names (`set_max_node_executions` and `reset_on_revisit` in 2025); not found on the components page. [U]
- Python multi-agent hook names and retry defaults. [U]
- The A2A server class and default port (`A2AServer` on 9000 in 2025). [U]
- The structured-output parameter name, how docstrings become tool specs, and the MCP tool-filter parameter. [U]
- Strands Agent Builder status. [U]
- Per-framework folders in agentcore-samples after the restructure. [U]
- Whether x86 on AgentCore Runtime is GA, and whether arm64 is still required. [U]
- Other frameworks' primitives: CrewAI Flows, OpenAI guardrails, ADK workflow agents, Microsoft Agent Framework lineage, LlamaIndex workflows, Agno teams, Claude Agent SDK subagents. Their own docs were not re-read today; versions, stars and licences are [V]. [U]
- LlamaIndex stars, and official AgentCore samples for the OpenAI Agents SDK, Claude Agent SDK, ADK and Microsoft Agent Framework. [U]
