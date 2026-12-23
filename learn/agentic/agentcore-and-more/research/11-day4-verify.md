# 11 - Day 4 build-time verification (protocols and tool design)

Checked 2026-12-22 for the Day 4 page. Tags: [V url] = read on that primary source today. Facts already [V] in research/04, 06, 10a, 10b are not repeated here; this file records the items that were [U] or [S] there, or that the page states and the research did not cover.

## MCP

- Tool annotations (`ToolAnnotations` in the 2026-07-28 schema): `title`, `readOnlyHint` (default false), `destructiveHint` (default true, meaningful only when readOnlyHint is false), `idempotentHint` (default false), `openWorldHint` (default true). "All properties in ToolAnnotations are hints ... Clients should never make tool use decisions based on ToolAnnotations received from untrusted servers." [V https://modelcontextprotocol.io/specification/2026-07-28/schema]
- Tool names SHOULD be 1-128 characters, case-sensitive, letters, digits, underscore, hyphen and dot; unique within a server. Aggregating clients SHOULD disambiguate, for example by prefixing a server identifier; `serverInfo.name` is not unique. [V https://modelcontextprotocol.io/specification/2026-07-28/server/tools]
- A tool with no parameters: `{"type": "object", "additionalProperties": false}` is recommended. `inputSchema` defaults to JSON Schema 2020-12. [V same page]
- `x-mcp-header` on a primitive input property mirrors it into an `Mcp-Param-{name}` HTTP header; servers SHOULD NOT mark sensitive parameters. [V same page]
- Two error mechanisms: protocol errors (JSON-RPC `error`, for example -32602 "Unknown tool") and tool execution errors (`result.isError: true` with actionable text, for example "Invalid departure date: must be in the future"). Clients SHOULD pass tool execution errors to the model so it can self-correct. [V same page]
- `tools/call` result in 2026-07-28 carries `"resultType": "complete"`, `content[]` and `isError`. [V same page]
- MRTR exact JSON (was [U] in research/04): the server answers `tools/call` with `{"resultType": "input_required", "inputRequests": {"github_login": {"method": "elicitation/create", "params": {"mode": "form", "message": "...", "requestedSchema": {...}}}}, "requestState": "eyJ..."}`. The client retries with `inputResponses` and, if the server sent it, `requestState` in the request params. [V same page]
- MRTR pattern page: `InputResponses` is a map keyed like `inputRequests`; values are the client's result, for example an ElicitResult `{"action": "accept", "content": {"name": "octocat"}}`. `inputRequests` values must be ElicitRequest, CreateMessageRequest or ListRootsRequest. InputRequiredResult is allowed only on `tools/call`, `resources/read` and `prompts/get`, and must carry at least one of `inputRequests` or `requestState`. The retry MUST use a different JSON-RPC `id`; the client MUST echo `requestState` unchanged and MUST NOT parse it. Servers MUST treat `requestState` as attacker-controlled: integrity-protect it (HMAC or AEAD) when it affects authorization or business logic, and SHOULD bind it to the authenticated principal, a short TTL and the originating request; one-time use must be enforced server-side. Servers must not send input requests the client did not declare in its capabilities. [V https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr]
- Server-minted handles replace sessions: state the handle lifetime in the creating tool's description; an expired handle returns a tool execution error that says so. [V same page]
- Server MUST validate inputs, enforce access control, rate-limit and sanitize outputs; clients SHOULD confirm sensitive operations, show inputs, validate results, time out and log. [V same page]
- MCP Python SDK v2 (py.sdk.modelcontextprotocol.io): `from mcp.server import MCPServer` (renamed from FastMCP; `mcp.server.fastmcp` import fails on v2), `@mcp.tool()`, `uv run mcp run server.py --transport streamable-http` serves `http://localhost:8000/mcp`. v2 implements 2026-07-28 and still answers 2025-era `initialize`; the `Client` default `mode="auto"` probes `server/discover` and falls back to `initialize` on an older server. Transport options (`host`, `port`, `stateless_http`, `json_response`) moved to `run()`. The Tasks extension is not implemented in the SDK yet. v1.x stays in maintenance. Python 3.11+. [V https://py.sdk.modelcontextprotocol.io/ and https://py.sdk.modelcontextprotocol.io/llms-full.txt]

## A2A

- JSON-RPC binding (spec section 9): JSON-RPC 2.0 over HTTP(S), `Content-Type: application/json`, PascalCase method names matching gRPC (`SendMessage`, `GetTask`), streaming as SSE. Service parameters such as `A2A-Version` and `A2A-Extensions` travel as HTTP headers. `SendMessage` params are a `SendMessageRequest` (it holds `message`); the result holds either `task` or `message`. (The `params` wrapper was [U] in research/04.) [V https://a2a-protocol.org/latest/specification/]
- Agent Card endpoints SHOULD send `Cache-Control` and `ETag`; clients SHOULD honour HTTP caching (RFC 9111). [V same page]
- Strands A2A docs (2026-12-22): server `A2AServer(agent_factory=create_agent)` serves the card at `/.well-known/agent-card.json` and JSON-RPC at the root path; streaming on by default; `max_contexts` 1000 (LRU eviction). "`context_id` is not an authentication boundary": enforce identity at the transport or gateway. Interrupts on the served agent move the task to `input-required`; answering needs the raw a2a-sdk client, not `A2AAgent`. The examples on this page use 0.3-style messages (`"kind": "data"`, `input-required`). `A2AAgent` works in Graph (Python) and as a tool, not in Swarm. [V https://strandsagents.com/docs/user-guide/sdk/multi-agent/agent-to-agent/index.md]

## AG-UI

- Event categories: Lifecycle, Text Message, Tool Call, State Management, Activity, Subagent, Special, Draft; plus Reasoning events (ReasoningStart ... ReasoningEnd) and deprecated Thinking events. Base properties `type`, `timestamp`, `rawEvent`, `metadata`. [V https://docs.ag-ui.com/concepts/events]
- `RunStarted` and either `RunFinished` or `RunError` are mandatory; steps optional. `RunFinished.outcome` is `{type: "success"}` or `{type: "interrupt", interrupts: [...]}`; the client resumes with a new run whose `RunAgentInput` carries a `resume` array addressing every open interrupt. [V same page]
- AgentCore Runtime AG-UI contract: SSE or WebSocket; host 0.0.0.0, port 8080 by default (changeable with `protocolConfiguration.port`); POST `/invocations` streams SSE, `/ws` for WebSocket; the platform adds `X-Amzn-Bedrock-AgentCore-Runtime-Session-Id`; the payload is passed through without validation and should follow `RunAgentInput` (`threadId`, `runId`, `messages`, `tools`, `context`, `state`, `forwardedProps`). The sample stream on that page: RUN_STARTED, TEXT_MESSAGE_START, TEXT_MESSAGE_CONTENT, TOOL_CALL_START, TOOL_CALL_RESULT, TEXT_MESSAGE_END, RUN_FINISHED. ARM64 by default, or x86_64 on platform V2. (Was [U] in research/04.) [V https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-agui-protocol-contract.html]
- Not verified and left out: the exact AG-UI 1.0 release date and any foundation governance for AG-UI. The page says only that CopilotKit leads AG-UI and announced 1.0.

## Agent payments

- x402 V1 vs V2 header names (was [U]): V1 `X-PAYMENT` (client) and `X-PAYMENT-RESPONSE` (server); V2 `PAYMENT-SIGNATURE` and `PAYMENT-RESPONSE`, plus `PAYMENT-REQUIRED` with the 402. All base64-encoded JSON. [V https://docs.x402.org/guides/migration-v1-to-v2 via the docs search API; https://docs.x402.org/core-concepts/http-402]
- x402 example route config: `scheme: "exact"`, `price: "$0.001"`, `network: "eip155:84532"` (a CAIP-2 style chain id), `payTo`. [V https://docs.x402.org/extensions/payment-identifier]
- MPP = Machine Payments Protocol, "the open standard for machine-to-machine payments via HTTP 402, co-authored by Tempo and Stripe"; stablecoins, cards (Stripe) and Lightning Bitcoin; can serve x402 clients from the same endpoint. [V https://mpp.dev/]
- AgentCore payments (was [S] for MPP): pays with x402 (v1 and v2) or MPP. x402 flow: 402 with a payload (amount, recipient, asset, network; scheme `exact` or `upto`) -> session limit check -> signing through the connector -> retry with the signed payload in `X-PAYMENT` -> merchant verifies and settles -> session ledger updated (reservation released on failure). MPP: challenge in `WWW-Authenticate: Payment`, credential in `Authorization`. Sessions carry `maxSpendAmount`, `currency` and an expiry. Connectors CoinbaseCDP, StripePrivy, AwsBilling, AmazonPay, Stripe, PayPal. The ManagementRole cannot execute payments; ProcessPaymentRole calls `ProcessPayment`. Gateway integrates the Coinbase x402 Bazaar. [V https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/payments-how-it-works.html]
- AP2: "open extension for A2A and MCP"; Verifiable Digital Credentials; Checkout Mandate (shared with the merchant) and Payment Mandate (shared with the credential provider, networks and the merchant payment processor), each Open (constraints for autonomous execution) or Closed (a specific finalized checkout or amount); human-present and human-not-present; samples for cards and x402; standardization continues in FIDO working groups. [V https://ap2-protocol.org/]

## Skills

- AgentCore Harness skills follow AgentSkills.io: metadata (~100 tokens) in the system prompt, full instructions loaded on demand by a tool call. Four sources: AWS Skills (from the AWS Agent Toolkit, selected by glob), Git (HTTPS), Amazon S3 (execution role), Path. Fetched once per session; invoke-time skills append to create-time skills and win on a name clash. (Was [S].) [V https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness-skills.html]
- Strands `AgentSkills` plugin: `from strands import Agent, AgentSkills, Skill`; `Agent(plugins=[AgentSkills(skills="./skills/")])`; injects an `<available_skills>` XML block; the agent activates a skill by calling the `skills` tool; the plugin does not bundle file or shell tools (you add them). Python, TypeScript and Rust. (Was [S].) [V https://strandsagents.com/docs/user-guide/sdk/plugins/skills/index.md]

## Tool design (Anthropic, "Writing effective tools for agents - with agents")

[V https://www.anthropic.com/engineering/writing-tools-for-agents] (was [S] as a whole in research/06):
- Prototype as a local MCP server (`claude mcp add <name> <command> [args...]`), then evaluate with realistic multi-step tasks and verifiable outcomes; track runtime, number of calls, tokens and tool errors; use held-out test sets.
- Fewer, consolidated tools for high-impact workflows: `search_contacts` rather than `list_contacts`; `schedule_event`; `search_logs` rather than `read_logs`; `get_customer_context`.
- Namespacing by service and resource (`asana_search`, `jira_search`, `asana_projects_search`); prefix vs suffix had "non-trivial effects" that vary by model.
- Return high-signal fields (`name`, `image_url`, `file_type`) rather than `uuid`, `256px_image_url`, `mime_type`; resolving UUIDs to meaningful names (or a 0-indexed scheme) reduces hallucination.
- A `response_format` enum (`concise` / `detailed`): the post's detailed example is 206 tokens, the concise one 72.
- Pagination, range selection, filtering, truncation with sensible defaults; "For Claude Code, we restrict tool responses to 25,000 tokens by default."
- Helpful, actionable error messages instead of opaque codes or tracebacks.
- Describe tools like to a new hire; unambiguous parameter names (`user_id`, not `user`); Claude appended "2025" to web search queries until the description was fixed; precise description refinements helped Claude Sonnet 3.5 reach state of the art on SWE-bench Verified.
- MCP tool annotations "help disclose which tools require open-world access or make destructive changes".

## Videos used (all already Y [V] in research/07)

- eur8dUO9mvE "What is MCP? Integrate AI Agents with Databases & APIs", IBM Technology, 3:46.
- CQywdSdi5iA "The Model Context Protocol (MCP)", Anthropic, 19:35.
- Fbr_Solax1w "Introduction to Agent2Agent (A2A) Protocol", Google Cloud Tech, 8:00.
- B8FCjR8uIBI "Amazon Bedrock AgentCore - Gateway", Amazon Web Services, 4:30.

## Left out or labelled

- A2A join date to AAIF (2026-08-17) is secondary only: the page says "listed among AAIF projects (Oct 2026)".
- AG-UI 1.0 date and governance: not stated.
- Owner of UCP: not stated.
- CCAR-F domain weights remain from secondary sources (research/09); the page says so.
