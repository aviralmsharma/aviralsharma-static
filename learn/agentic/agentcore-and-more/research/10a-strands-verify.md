# Strands Agents SDK - fact check for the study guide

Checked 2026-12-22 against the official docs at strandsagents.com (markdown pages listed in https://strandsagents.com/llms.txt). Versions in the changelog index: SDK Python v1.70.0 (2026-12-15), SDK TypeScript v1.29.0 (2026-12-15), SDK Rust v0.1.0 (2026-12-01). [V https://strandsagents.com/llms.txt]

Tags: [V url] = read on that page. [U ...] = not confirmed, with what was tried.

Note: the SDK repo is now `strands-agents/harness-sdk` (folders strands-py, strands-ts, strands-rs, harness-py, harness-ts, harness-rs). The docs call the SDK "Strands Harness SDK". [V https://strandsagents.com/docs/user-guide/harness/index.md]

---

## 1. Conversation managers

- `SlidingWindowConversationManager` is the default when no `conversation_manager` is set. Passing `conversation_manager=None` still selects the sliding window; pass `NullConversationManager()` to keep full history. [V https://strandsagents.com/docs/user-guide/sdk/agents/conversation-management/index.md]
- Python signature: `__init__(window_size: int = 40, should_truncate_results: bool = True, *, per_turn: bool | int = False, pin_first: int | None = None, proactive_compression: bool | ProactiveCompressionConfig | None = None)`. "Defaults to 40 messages." [V https://strandsagents.com/docs/api/python/strands.agent.conversation_manager.sliding_window_conversation_manager/index.md]
- Truncation keeps the first and last 200 characters of large tool results; `proactive_compression=True` compresses at 70% of the context window. [V same API URL]
- DEPRECATED in Python: the class "will be removed in v2.0.0. Pass `context_manager={"strategies": ["overflow_protection"]}` to the Agent, or build a `ContextManager` from `Offload.drop` strategies." It is still the Agent default. [V same API URL]
- TS example uses `new SlidingWindowConversationManager({ windowSize: 40, shouldTruncateResults: true })`. The TS default value is not stated in prose. [V conversation-management URL above] [U TS default: not checked in the TS API reference]
- Inconsistency in the docs: the State page comment says `window_size=10,  # Maximum number of message pairs to keep`; the API reference says messages. Teach "messages". [V https://strandsagents.com/docs/user-guide/sdk/agents/state/index.md]
- `SummarizingConversationManager` (Python) parameters: `summary_ratio` (float, default 0.3, clamped 0.1-0.8), `preserve_recent_messages` (int, default 10), `summarization_agent` (Agent, optional; cannot be combined with `summarization_system_prompt`), `summarization_system_prompt` (str, optional). By default it summarizes with `agent.aux_model`. TS: `summaryRatio`, `preserveRecentMessages`, `summarizationSystemPrompt`, `proactiveCompression`. [V conversation-management URL above]

```python
from strands import Agent
from strands.agent.conversation_manager import SlidingWindowConversationManager
agent = Agent(conversation_manager=SlidingWindowConversationManager(window_size=20, per_turn=True))
```

## 2. Structured output (Python)

- Per-call keyword argument `structured_output_model=<PydanticModel>` on `agent(...)`, `invoke_async`, and `stream_async`. Result is read from `result.structured_output` (an instance of the Pydantic model). Failure raises `StructuredOutputException` from `strands.types.exceptions`. Invalid field values do not raise; validation errors go back to the model to correct. [V https://strandsagents.com/docs/user-guide/sdk/agents/structured-output/index.md]
- TS: `agent.invoke(msg, { structuredOutputSchema: ZodSchema })`, read `result.structuredOutput`, error `StructuredOutputError`. [V same URL]
- When streaming, the object arrives once on the final `event["result"].structured_output`. [V same URL]
- An agent-level schema also exists (see "Structured output" behavior page). [V link listed at https://strandsagents.com/docs/user-guide/sdk/agents/structured-output-behavior/index.md, page not read] [U exact agent-level constructor parameter name not verified]
- `agent.structured_output()` method: not shown on these pages; the hooks reference says `BeforeInvocationEvent.messages` is "`None` when fired from `structured_output`", so a method by that name still exists in some form. [V https://strandsagents.com/docs/user-guide/sdk/agents/hooks-events/index.md] [U whether it is deprecated: not checked]

```python
result = agent("I was charged twice", structured_output_model=TicketTriage)
ticket = result.structured_output
```

## 3. @tool, ToolContext, errors

- `@tool` uses the docstring and type hints. "The first paragraph becomes the tool's description, and the 'Args' section provides parameter descriptions. These are combined with the function's type hints." Overrides: `@tool(name=..., description=...)`, `@tool(inputSchema=...)`. [V https://strandsagents.com/docs/user-guide/sdk/tools/custom-tools/index.md]
- Arguments are validated against type hints; Pydantic models and dataclasses arrive as plain dicts unless `typed_input=True`. [V same URL]
- ToolContext: `@tool(context=True)` plus a parameter named `tool_context: ToolContext` (import `from strands import tool, ToolContext`). Custom name: `@tool(context="run_info")`. Fields used: `tool_context.agent`, `tool_context.tool_use["toolUseId"]`, `tool_context.invocation_state`, `tool_context.interrupt(...)`. [V same URL]
- Errors: return a dict `{"status": "error", "content": [{"text": "..."}]}` (success: `"status": "success"`). A plain return value becomes a text result. [V same URL]
- If a tool raises, `AfterToolCallEvent.exception` (read-only) holds "the original exception if the tool raised one". [V https://strandsagents.com/docs/user-guide/sdk/agents/hooks-events/index.md]
- TS: `tool({ name, description, inputSchema: z.object(...), callback: (input, context?: ToolContext) => ... })`. [V custom-tools URL]

```python
@tool(context=True)
def api_call(query: str, tool_context: ToolContext) -> dict:
    """Call the API.

    Args:
        query: Search text
    """
    user = tool_context.invocation_state.get("user_id")
    return {"status": "success", "content": [{"text": f"{user}: {query}"}]}
```

## 4. MCPClient

- Import: `from strands.tools.mcp import MCPClient`. Pass the client straight into `Agent(tools=[mcp_client])` (managed lifecycle) or use `with mcp_client: tools = mcp_client.list_tools_sync()`. [V https://strandsagents.com/docs/user-guide/sdk/tools/mcp-tools/index.md]
- Filtering parameter: `tool_filters={"allowed": [...], "rejected": [...]}`; entries are exact strings or `re.compile(...)`; allowed applies first, then rejected. Prefixing: `prefix="aws_docs"`; with `MCPClient.load_servers(config, prefix_with_server_name=True)`. TS: `toolFilters`, `prefix`, `prefixWithServerName`. [V same URL]
- `startup_timeout` default 30 seconds; raises `MCPClientInitializationError`. [V same URL]
- Transports: stdio, Streamable HTTP, SSE. [V same URL]
  - stdio: `from mcp import stdio_client, StdioServerParameters`; `MCPClient(lambda: stdio_client(StdioServerParameters(command="uvx", args=[...])))`. [V same URL]
  - Streamable HTTP: simplest form `MCPClient(url="http://localhost:8000/mcp")` (optional `headers=`, `auth={...}` for OAuth client_credentials, or `auth_provider=`). Manual transport: `streamable_http_client` from `mcp.client.streamable_http`. [V https://strandsagents.com/docs/user-guide/sdk/tools/mcp-transports/index.md]
  - SSE: `from mcp.client.sse import sse_client`. [V mcp-tools URL]
  - AWS IAM (SigV4): `from mcp_proxy_for_aws.client import aws_iam_streamablehttp_client` (package `mcp-proxy-for-aws`). [V mcp-transports URL]
  - TS: `McpClient` from `@strands-agents/sdk`; `StdioClientTransport` from `@modelcontextprotocol/client/stdio`; `StreamableHTTPClientTransport` from `@modelcontextprotocol/client`. [V mcp-tools and mcp-transports URLs]

## 5. A2A

- Install: `pip install 'strands-agents[a2a]'`. [V https://strandsagents.com/docs/user-guide/sdk/multi-agent/agent-to-agent/index.md]
- Server: `from strands.multiagent.a2a import A2AServer`; recommended `A2AServer(agent_factory=create_agent)` where `create_agent(context_id: str) -> Agent`; `.serve()`. Passing a single `agent=` is deprecated. Agent card at `/.well-known/agent-card.json`. [V same URL]
- Defaults: host "127.0.0.1", port 9000, version "0.0.1", max_contexts 1000, task_store InMemoryTaskStore, `enable_a2a_compliant_streaming=False` (legacy status-update streaming with a warning). Also `to_fastapi_app()` / `to_starlette_app()`. [V https://strandsagents.com/docs/user-guide/sdk/multi-agent/a2a-server-configuration/index.md]
- TS server: `A2AExpressServer` from `@strands-agents/sdk/a2a/express` (base `A2AServer` also exists), default port 9000. [V a2a-server-configuration URL]
- Client: `from strands.agent.a2a_agent import A2AAgent`; `A2AAgent(endpoint: str, name=None, description=None, timeout=300, client_config=None)`; `a2a_client_factory` is deprecated. Methods: call `a2a_agent("...")`, `invoke_async`, `stream_async`, `get_agent_card()`. Returns `AgentResult`. TS: `new A2AAgent({ url })` from `@strands-agents/sdk/a2a`. [V agent-to-agent URL]
- A2AAgent works in Graph (Python) and as a tool, not in Swarm. Interrupt answers need the raw a2a-sdk client. [V agent-to-agent URL]

## 6. Hook events (Python)

- Import path: `from strands.hooks import BeforeToolCallEvent, HookProvider, HookRegistry`. [V https://strandsagents.com/docs/user-guide/sdk/interrupts/index.md]
- Classes: `AgentInitializedEvent`, `BeforeInvocationEvent`, `AfterInvocationEvent`, `MessageAddedEvent`, `BeforeModelCallEvent`, `AfterModelCallEvent`, `BeforeToolsEvent`, `BeforeToolCallEvent`, `AfterToolCallEvent`, `AfterToolsEvent`, plus multi-agent `MultiAgentInitializedEvent`, `BeforeMultiAgentInvocationEvent`, `AfterMultiAgentInvocationEvent`, `BeforeNodeCallEvent`, `AfterNodeCallEvent`. "After" events use reverse callback ordering. [V https://strandsagents.com/docs/user-guide/sdk/agents/hooks-events/index.md]
- HookProvider: `def register_hooks(self, registry: HookRegistry, **kwargs: Any) -> None:` then `registry.add_callback(BeforeToolCallEvent, self.approve)`; pass with `Agent(hooks=[MyHook()])`. Single callback: `agent.add_hook(fn, BeforeToolCallEvent)`. [V interrupts URL and hooks-events URL]
- Writable fields: `BeforeToolCallEvent.cancel_tool` (str or True), `.selected_tool`, `.tool_use`; `BeforeToolsEvent.cancel`; `AfterToolCallEvent.result`, `.retry`; `AfterModelCallEvent.retry`; `AfterToolsEvent.end_turn`; `AfterInvocationEvent.resume`; `BeforeInvocationEvent.messages`. TS uses `event.cancel` instead of `cancel_tool`. [V hooks-events URL]

```python
def block_delete(event: BeforeToolCallEvent) -> None:
    if event.tool_use["name"] == "delete_file":
        event.cancel_tool = "Deleting files is disabled"
agent.add_hook(block_delete, BeforeToolCallEvent)
```

## 7. Interrupts

- From a hook: `event.interrupt(name, reason=...)` on `BeforeToolCallEvent`, `BeforeToolsEvent`, or `BeforeModelCallEvent`. Name must be unique per event; reason must be JSON-serializable. [V https://strandsagents.com/docs/user-guide/sdk/interrupts/index.md]
- From a tool: `@tool(context=True)` then `tool_context.interrupt(name, reason=...)`. Not supported for direct calls like `agent.tool.my_tool()`. [V same URL]
- Result: `result.stop_reason == "interrupt"`; `result.interrupts` is a list with `.id`, `.name`, `.reason`. [V same URL]
- Resume: call the agent with a list of content blocks: `[{"interruptResponse": {"interruptId": interrupt.id, "response": user_input}}]`. The response is returned from the original `interrupt()` call on re-run. [V same URL]
- The vended `handoff_to_user` tool raises an interrupt and stops with `stop_reason == "interrupt"`. [V https://strandsagents.com/docs/user-guide/migrate/strands-agents-tools/index.md]

```python
while result.stop_reason == "interrupt":
    responses = [{"interruptResponse": {"interruptId": i.id, "response": "y"}} for i in result.interrupts]
    result = agent(responses)
```

## 8. BedrockModel

- Bedrock is the default provider; "A basic Agent uses the BedrockModel provider with Claude Sonnet 4.6 by default". [V https://strandsagents.com/docs/user-guide/sdk/model-providers/amazon-bedrock/index.md]
- Exact default model ID string: not stated on the page. The page says "Strands uses a default Claude Sonnet 4.6 inference model from the region of your credentials". The API reference example for `model_id` is "global.anthropic.claude-sonnet-4-6". [V amazon-bedrock URL; V https://strandsagents.com/docs/api/python/strands.models.bedrock/index.md] [U exact default constant: searched the API reference for DEFAULT_BEDROCK and "default model"; the Agent API page returned empty]
- Most doc examples now pass `model_id="global.anthropic.claude-sonnet-5-5"`. [V amazon-bedrock URL]
- Region order: explicit `region_name` > boto3 session (AWS_DEFAULT_REGION or profile) > AWS_REGION env var > default `us-west-2`. [V amazon-bedrock URL]
- Constructor: `BedrockModel(*, boto_session=None, boto_client_config=None, region_name=None, endpoint_url=None, api_key=None, **model_config)`. [V strands.models.bedrock API URL]
- Config keys: `model_id`, `temperature`, `top_p`, `max_tokens` (defaults to the model's known output limit; `None` leaves it unset), `stop_sequences`, `streaming` (default True), `cache_config` (e.g. `CacheConfig(strategy="auto")`; `cache_prompt` and `cache_tools` deprecated), `guardrail_id` + `guardrail_version` (must be set together), `guardrail_trace` (default enabled), `guardrail_redact_input` (default True), `guardrail_redact_output` (default False), `additional_request_fields`, `additional_args`, `strict_tools`, `service_tier` ("default", "priority", "flex"), `request_metadata`, `include_tool_result_status` (default "auto"). [V strands.models.bedrock API URL]
- Default read timeout 120 seconds. [V amazon-bedrock URL]

```python
from strands.models import BedrockModel  # import path not re-checked this pass
model = BedrockModel(model_id="global.anthropic.claude-sonnet-5-5", region_name="us-east-1", max_tokens=4096)
```
[U import line: page text uses BedrockModel; exact import not re-read]

## 9. State, invocation_state, sessions

- `Agent(state={...})`; `agent.state.get("key")`, `agent.state.get()` (whole dict), `agent.state.set("key", value)`, `agent.state.delete("key")`. Values must be JSON-serializable or `ValueError`. Not sent to the model. TS: `appState`. [V https://strandsagents.com/docs/user-guide/sdk/agents/state/index.md]
- `invocation_state`: pass `agent("...", invocation_state={...})`; tools read `tool_context.invocation_state`; shared by reference with hooks and tools for one invocation; not in model context. A `request_state` entry surfaces as `result.state`. [V same URL]
- `SnapshotSessionManager` (`from strands.session import SnapshotSessionManager`): `__init__(session_id: str = "default-session", *, storage: Storage | None = None, save_latest_on = "invocation", bidi_agent_save_latest_on = "message", multi_agent_save_latest_on = "node", snapshot_trigger = None, **kwargs)`. Storage falls back to `LocalFileStorage` (`from strands.storage import LocalFileStorage`). [V https://strandsagents.com/docs/api/python/strands.session.snapshot_session_manager/index.md]
- Older `RepositorySessionManager`, `FileSessionManager`, `S3SessionManager` have a migration page. [V llms.txt entry "Migrate repository-based sessions"]

```python
session = SnapshotSessionManager("my-session", storage=LocalFileStorage())
agent = Agent(session_manager=session)
```

## 10. Streaming

- `async for event in agent.stream_async(prompt):` event dict keys include `data` (text chunk), `current_tool_use` (dict with `name`), `message`, `result` (final AgentResult), `init_event_loop`, `start_event_loop`, `force_stop` / `force_stop_reason`, `tool_stream_event`. [V https://strandsagents.com/docs/user-guide/sdk/streaming/async-iterators/index.md]
- Callback handlers receive the same keys as kwargs. Default is `PrintingCallbackHandler` (`from strands.handlers.callback_handler import PrintingCallbackHandler`); `Agent(callback_handler=None)` disables output. [V https://strandsagents.com/docs/user-guide/sdk/streaming/callback-handlers/index.md]
- TS equivalent: `agent.stream(...)` yields typed events (`modelStreamUpdateEvent`, `agentResultEvent`); `printer: false` disables console output. [V async-iterators URL]

## 11. Telemetry

- `pip install 'strands-agents[otel]'`; `from strands.telemetry import StrandsTelemetry`; `StrandsTelemetry()` (or `StrandsTelemetry(tracer_provider=...)`), `.setup_otlp_exporter()`, `.setup_console_exporter()`, `.setup_meter(enable_console_exporter=True, enable_otlp_exporter=True)`; calls chain. [V https://strandsagents.com/docs/user-guide/sdk/observability-evaluation/traces/index.md]
- GenAI semantic conventions env var: `OTEL_SEMCONV_STABILITY_OPT_IN="gen_ai_latest_experimental"` (combine with `gen_ai_tool_definitions`, `gen_ai_usage_on_model_spans_only`). Also standard `OTEL_EXPORTER_OTLP_ENDPOINT`, `OTEL_EXPORTER_OTLP_HEADERS`. [V same URL]
- Span tree: agent span > cycle spans > LLM spans and tool spans; `gen_ai.system` = "strands-agents". [V same URL]

## 12. BidiAgent

- Import: `from strands.bidi import BidiAgent`; I/O `from strands.bidi.io import AudioIO`; models `from strands.bidi.models import BedrockNovaSonicModel`. Install `pip install "strands-agents[bidi,bidi-io,bidi-pyaudio,bidi-aec]"`. [V https://strandsagents.com/docs/user-guide/sdk/bidi/quickstart/index.md]
- Supported models: `BedrockNovaSonicModel` (Nova Sonic, 8-minute connection limit), `GoogleGeminiLiveModel`, `OpenAIRealtimeModel`, `OpenAILiveModel`. Connections auto-restart with history replay or session resumption. [V https://strandsagents.com/docs/user-guide/sdk/bidi/models/index.md]
- The bidi pages show Python code only. Bidi interrupts are "in development". [V bidi models URL; V llms.txt entry for sdk/bidi/interrupts]

```python
agent = BidiAgent(model=BedrockNovaSonicModel(model_id="amazon.nova-2-5-sonic"),
                  tools=[get_current_time], system_prompt="Keep replies short.")
audio_io = AudioIO(audio_processor=True)
await agent.run(inputs=[audio_io.input()], outputs=[audio_io.output()])
```
[V bidi quickstart URL]

## 13. Strands harness

- Packages: Python `strands-harness` (`from strands_harness import create_harness`), TypeScript `@strands-agents/harness` (`await createHarness()`), Rust crate `strands-harness`. [V https://strandsagents.com/docs/user-guide/harness/index.md]
- It returns a plain Strands `Agent`. Defaults: Bedrock model with reasoning on, a tuned system prompt, shell plus `read`/`write`/`edit` file tools, `web_fetch`/`web_search`, context management with tool-result offload and prompt caching, long-term memory on by default, sessions by id, a built-in subagent, opt-in todos, Agent Skills loading, programmatic tool calling. [V same URL; V llms.txt harness entries]
- Versions: Harness Python v0.8.0 and Harness TypeScript v0.8.0 (2026-12-15), Harness Rust v0.1.0 (2026-12-01), Harness CLI v0.7.1 (2026-12-16). [V https://strandsagents.com/llms.txt]
- Pre-1.0 policy: "0.x product", versioned separately from the SDK. Versions are 0.MINOR.PATCH; patch = fixes and new features; minor = breaking changes; no fixed support window for deprecated features before 1.0. [V https://strandsagents.com/docs/user-guide/harness/versioning/index.md]

## 14. Tool executors

- "All three SDKs default to concurrent execution." Python: `from strands.tools.executors import ConcurrentToolExecutor, SequentialToolExecutor`; `Agent(tool_executor=SequentialToolExecutor(), tools=[...])`. TS: `toolExecutor: 'sequential'`. Custom executors are not supported. [V https://strandsagents.com/docs/user-guide/sdk/tools/executors/index.md]

## 15. strands-agents-tools deprecation

- "The community tools package strands-agents-tools is deprecated. Its tools raise errors at import time." Each tool maps to a vended tool, an SDK feature, a memory store, or a vendor MCP server. [V https://strandsagents.com/docs/user-guide/migrate/strands-agents-tools/index.md]
- Vended tools import path: `from strands.vended_tools import edit, read, shell, sleep, write` (also `notebook`, `http_request`, `web_fetch`, `python_repl`, `subagent`, `swarm`, `graph`, `handoff_to_user`, `stop`, `make_a2a_client`, `make_mcp_router`). TS: e.g. `import { notebook } from '@strands-agents/sdk/vended-tools/notebook'`. [V same URL; V https://strandsagents.com/docs/user-guide/sdk/agents/state/index.md]
- Mapping examples: `editor` to `read`/`write`/`edit`; `batch` needs no replacement (concurrent by default); `use_agent`/`use_llm` to `subagent`; `workflow`/`agent_graph` to `graph`; `memory`/`retrieve` to `MemoryManager` with `BedrockKnowledgeBaseStore`; `use_aws` to the AWS MCP Server; `think` to model reasoning config; `current_time` to `ContextInjector`. [V migration URL]
