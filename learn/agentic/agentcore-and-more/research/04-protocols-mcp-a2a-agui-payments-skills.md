# 04 - Protocols: MCP, A2A, AG-UI, agent payments, Agent Skills

Research for the "AgentCore and more" guide (L100 -> L400). Checked 2026-12-21.
Tags: [V] = read today on a primary source; [S] = secondary source or search snippet only; [U] = not verified.

URL keys used in the tags:
- MCP-VER https://modelcontextprotocol.io/specification/versioning
- MCP-CL26 https://modelcontextprotocol.io/specification/2026-07-28/changelog
- MCP-DEP https://modelcontextprotocol.io/specification/2026-07-28/deprecated
- MCP-SHTTP https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http
- MCP-AUTH https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization
- MCP-SEC https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices
- MCP-EXT https://modelcontextprotocol.io/extensions/overview
- MCP-IDX https://modelcontextprotocol.io/specification/2026-07-28
- A2A-SPEC https://a2a-protocol.org/latest/specification/
- A2A-REL https://github.com/a2aproject/A2A/releases
- AC-RT https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-service-contract.html
- AC-MCP https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-mcp-protocol-contract.html
- AC-A2A https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-a2a-protocol-contract.html
- AC-GW https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/gateway-using.html
- LF-AAIF https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation
- LF-AAIF10 https://www.linuxfoundation.org/press/agentic-ai-foundation-announces-four-new-projects-agent-skills-open-responses-openenv-and-opensandbox
- LF-X402 https://www.linuxfoundation.org/press/linux-foundation-announces-operational-launch-of-x402-foundation-to-standardize-internet-native-payments-for-ai-agents-and-applications

---

## 1. Summary

1. The current MCP version is **2026-07-28**, and it is **stateless**. Most 2025 tutorials assume otherwise. [V MCP-VER, MCP-CL26]
   - The `initialize` handshake and the `Mcp-Session-Id` header are gone.
   - Every request carries its protocol version and capabilities in `_meta`.
   - Servers MUST implement `server/discover`.
2. 2026-07-28 replaces server-initiated requests with **Multi Round-Trip Requests (MRTR)**: the server returns `resultType: "input_required"` and the client retries the request. It also deprecates Roots, Sampling, Logging and Dynamic Client Registration. The earliest removal is the first revision on or after 2027-07-28. [V MCP-CL26, MCP-DEP]
3. Tasks moved out of core into the `io.modelcontextprotocol/tasks` extension (Beta, headed to Core). MCP Apps is a Stable extension. [V MCP-EXT]
4. The Linux Foundation formed the Agentic AI Foundation (AAIF) on 2025-12-09 with MCP, goose and AGENTS.md. AWS is a Platinum member. By 2026-10-22 AAIF had 10 projects, including A2A and Agent Skills. [V LF-AAIF, LF-AAIF10]
5. A2A 1.0.0 shipped on 2026-03-12 (1.0.1 on 2026-05-26). The wire format changed from 0.3 [V A2A-SPEC, A2A-REL]:
   - Methods: `SendMessage`, `GetTask`, and so on.
   - Enums: `TASK_STATE_*`, `ROLE_USER`.
   - Parts are flattened.
   - The Agent Card lists `supportedInterfaces`.
   - Clients send an `A2A-Version` header.
6. AAIF lists A2A as one of its projects [V LF-AAIF10]. The move was reported on 2026-08-17 [S]. IBM's ACP merged into A2A in Aug 2025 [S].
7. AgentCore Runtime protocol defaults (SigV4 or OAuth 2.0 for all of them) [V AC-RT]:
   - HTTP: port 8080, `/invocations`.
   - MCP: port 8000, `/mcp`.
   - A2A: port 9000, `/`, with the card at `/.well-known/agent-card.json`.
   - AG-UI: port 8080, `/invocations` for SSE or `/ws` for WebSocket.
   - The AWS A2A examples still use the 0.3 wire format. [V AC-A2A]
8. AgentCore Gateway supports MCP 2026-07-28, 2025-11-25, 2025-06-18 and 2025-03-26, plus the task methods `tasks/get`, `tasks/update` and `tasks/cancel`. It also fronts A2A agents through passthrough targets and routes calls to LLMs. [V AC-GW]
9. Payments [V, section 2.6]:
   - x402 builds on HTTP 402. V2 uses the headers `PAYMENT-REQUIRED`, `PAYMENT-SIGNATURE` and `PAYMENT-RESPONSE`, and the schemes `exact`, `upto` and `batch-settlement`.
   - The x402 Foundation (Linux Foundation) became operational on 2026-07-14. AWS is a Premier member.
   - AgentCore payments pays merchants through x402 or MPP.
   - Google's AP2 is at v0.2 and is moving to the FIDO Alliance.
   - "ACP" in commerce means the Stripe and OpenAI Agentic Commerce Protocol.
10. Agent Skills is an open `SKILL.md` format with progressive disclosure. Anthropic donated it to AAIF on 2026-10-22, and AgentCore Harness and Strands both use it. AGENTS.md is plain Markdown used by more than 60k projects, now stewarded by AAIF. [V]

---

## 2. Detailed findings

### 2.1 MCP

**Basics**
- MCP uses JSON-RPC 2.0 between three roles [V MCP-IDX]:
  - Hosts: LLM apps.
  - Clients: connectors inside a host.
  - Servers.
- It is inspired by the Language Server Protocol. `schema.ts` is normative. [V MCP-IDX]
- Version IDs are `YYYY-MM-DD` and mark the last breaking change. Each version is Draft, Current or Final. [V MCP-VER]
- Feature set in 2026-07-28 [V MCP-IDX]:
  - Server features: Resources, Prompts, Tools.
  - Client features: Elicitation. Roots and Sampling are deprecated.
  - Utilities: progress, cancellation, subscriptions, completion, pagination, caching, error reporting.

**Versions**

2024-11-05
- First version. Anthropic open-sourced MCP in Nov 2024. [V LF-AAIF]
- Transport was HTTP+SSE. [V MCP-DEP]

2025-03-26 [V .../2025-03-26/changelog]
- OAuth 2.1 authorization.
- Streamable HTTP, replacing HTTP+SSE.
- JSON-RPC batching.
- Tool annotations.
- Audio content.
- The `completions` capability.

2025-06-18 [V .../2025-06-18/changelog]
- Batching removed.
- Structured tool output.
- Elicitation.
- Resource links.
- `title` fields.
- Servers act as OAuth resource servers that publish Protected Resource Metadata (PRM).
- Clients MUST implement RFC 8707 resource indicators.
- Security best-practices page.
- `MCP-Protocol-Version` header required.

2025-11-25 [V .../2025-11-25/changelog]
- OIDC Discovery.
- Incremental scope consent.
- Client ID Metadata Documents (CIMD), recommended.
- RFC 9728 alignment.
- Icons.
- URL-mode elicitation.
- Sampling with tools.
- Experimental **tasks**.
- 403 on an invalid Origin.
- Input-validation failures returned as tool errors.
- JSON Schema 2020-12 as the default dialect.
- SDK tiers.

2026-07-28 (current) [V MCP-CL26]
- Sessions and `Mcp-Session-Id` removed. Servers that need state mint handles and pass them in tool arguments.
- Handshake removed. Each request's `_meta` carries `io.modelcontextprotocol/protocolVersion`, `/clientCapabilities` and `/clientInfo`; results carry `/serverInfo`.
- `server/discover` added.
- `subscriptions/listen` replaces the GET stream and `resources/subscribe`.
- Removed: `ping`, `logging/setLevel`, `notifications/roots/list_changed`. Log level is now set per request with `/logLevel`.
- Tasks became an extension: polling with `tasks/get`, input with `tasks/update`, and no `tasks/result` or `tasks/list`.
- MRTR added. A `resultType` field is required on every result.
- `Last-Event-ID` resumability removed. After a broken stream, the client re-sends the request with a new id.
- Minor changes:
  - `extensions` capability.
  - OTel `traceparent` in `_meta`.
  - Deterministic `tools/list` order.
  - Required `Mcp-Method` and `Mcp-Name` headers, and the `x-mcp-header` mapping.
  - `ttlMs` and `cacheScope` on cacheable results.
  - Resource-not-found error code changed from -32002 to -32602.
  - RFC 9207 `iss` check.
  - Client credentials bound to the authorization server that issued them.
  - Schemas may use any JSON Schema 2020-12 keyword.
  - Feature lifecycle policy with a minimum 12-month deprecation window.

No later revision has been released; only a `draft` exists. [V MCP-VER]

**Lifecycle**
- Up to 2025-11-25: `initialize` -> `notifications/initialized`. The initialize request and result carry protocolVersion, capabilities and client or server info. [V MCP-EXT]
- 2026-07-28: each request is accepted or rejected on its own. A version mismatch returns `UnsupportedProtocolVersionError` with the supported list, and the client retries. `server/discover` is optional for clients; it also works as a stdio compatibility probe. [V MCP-VER]

2026-07-28 request, copied from MCP-SHTTP [V]:
```http
POST /mcp HTTP/1.1
Accept: application/json, text/event-stream
MCP-Protocol-Version: 2026-07-28
Mcp-Method: tools/call
Mcp-Name: get_weather

{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_weather","arguments":{"location":"Seattle, WA"},
 "_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28",
  "io.modelcontextprotocol/clientInfo":{"name":"ExampleClient","version":"1.0.0"},
  "io.modelcontextprotocol/clientCapabilities":{}}}}
```

`server/discover` result, copied from MCP-EXT [V]:
```json
{"jsonrpc":"2.0","id":1,"result":{"resultType":"complete","supportedVersions":["2026-07-28"],
 "capabilities":{"tools":{},"extensions":{"io.modelcontextprotocol/ui":{}}},
 "_meta":{"io.modelcontextprotocol/serverInfo":{"name":"ExampleServer","version":"1.0.0"}},
 "ttlMs":3600000,"cacheScope":"public"}}
```

MRTR sequence (field names [V MCP-CL26]; exact nesting [U]):
1. `tools/call` (id 1).
2. Server returns `{"resultType":"input_required","inputRequests":{...}}`.
3. Client retries (id 2) with the same params plus `inputResponses`, and `requestState` if the server sent one.
4. Server returns `complete`.

**Tools**
- Structured output was added in 2025-06-18 (`outputSchema`, `structuredContent`) and loosened in 2026-07-28. [V]
- Annotations were added in 2025-03-26. Treat them as untrusted unless the server is trusted. [V MCP-IDX] An experimental tool-annotations repo also exists. [V MCP-EXT] Hint field names not re-read. [U]
- Tool security rules [V .../2026-07-28/server/tools]:
  - Servers MUST validate inputs, enforce access control, rate-limit and sanitize outputs.
  - Clients SHOULD confirm sensitive operations, show inputs, validate results before the LLM sees them, set timeouts and log calls.

**Transports** [V MCP-SHTTP]
- stdio: no OAuth; credentials come from the environment [V MCP-AUTH]. `notifications/cancelled` is only used on stdio.
- Streamable HTTP:
  - One POST endpoint (e.g. `/mcp`). Each message is its own POST with `Accept: application/json, text/event-stream`.
  - The server replies with JSON, or with an SSE stream scoped to that request. Closing the stream cancels the request.
  - `X-Accel-Buffering: no` is recommended.
  - Local servers SHOULD bind to 127.0.0.1.
- Status codes:
  - 202 for an accepted notification.
  - 403 for an invalid Origin (validating Origin is MUST, to stop DNS rebinding).
  - 400 for `HeaderMismatch` or `UnsupportedProtocolVersionError`.
  - 404 with -32601 for an unknown method.
- Headers:
  - `MCP-Protocol-Version`: required and must match `_meta`. If it is missing, the server MAY treat the request as 2025-03-26.
  - `Mcp-Method`: always.
  - `Mcp-Name`: on `tools/call`, `resources/read` and `prompts/get`.
  - `Mcp-Param-{name}`: generated from `x-mcp-header`; clients MUST support it.
- HTTP+SSE: deprecated since 2025-03-26. It can be removed 3 months after SEP-2596 reaches Final. [V MCP-DEP]

**Authorization** [V MCP-AUTH]
- Built on OAuth 2.1 (draft-13), RFC 6750, 8414, 7591, 8707, 9728 and 9207, the CIMD draft, and OIDC Discovery and Registration.
- Roles: the MCP server is the resource server and the client is the OAuth client. The authorization server (AS) may be a separate system.
- Discovery:
  - Servers MUST publish PRM (RFC 9728), and clients MUST use it.
  - The AS offers RFC 8414 or OIDC metadata; clients MUST support both.
- Registration options: CIMD (SHOULD), pre-registration, or DCR (MAY; deprecated).
- Flow:
  1. A request without a token gets `401` with `WWW-Authenticate: Bearer resource_metadata=".../.well-known/oauth-protected-resource", scope="files:read"`.
  2. The client fetches the PRM.
  3. It picks an AS and fetches the AS metadata.
  4. It registers.
  5. It sends an authorization request with PKCE and `resource`.
  6. The user consents.
  7. The client receives the code and `iss`, and validates `iss`.
  8. It requests a token with `code_verifier` and `resource`.
  9. It sends Bearer on every request, never in the query string.
- Audience: `resource` is the server's canonical URI (e.g. `https://mcp.example.com/mcp`). Servers MUST validate the token audience.
- Servers "MUST NOT accept or transit any other tokens". This is the ban on token passthrough.
- Step-up: the server returns `403 insufficient_scope` with the needed scope. The client re-authorizes with the union of old and new scopes, and retries only a few times.
- Stable auth extensions: OAuth Client Credentials (machine-to-machine) and Enterprise-Managed Authorization. [V MCP-EXT]

**Security best practices** [V MCP-SEC]
- Confused deputy (a proxy that uses a static client ID): the proxy MUST get per-client consent before it redirects to the third-party AS.
- Token passthrough: forbidden. It breaks audit, rate limits and trust boundaries.
- SSRF during OAuth discovery (URLs pointing at 169.254.169.254, 10/8 and similar):
  - Require HTTPS.
  - Block private ranges.
  - Validate every redirect hop.
  - Route through an egress proxy (e.g. Smokescreen).
  - Watch for DNS time-of-check vs time-of-use gaps.
  - The same applies to an AS that fetches CIMD documents.
- State handle hijacking (replaces session hijacking): a handle is not authentication. Use random handles bound to the user ID from the token.
- Local server compromise: one-click install MUST show the exact command and get consent. Sandbox the server and prefer stdio.
- Authorization URL validation: allow only http(s), and plain http only on loopback. This blocks `javascript:` XSS and shell injection.
- "Tool poisoning" and "rug pull" do not appear as named sections on this page. [U]

**Registry** [V https://modelcontextprotocol.io/registry/about]
- In **preview**; data may be reset. Public servers only.
- Entries use `server.json` with reverse-DNS names (e.g. `io.github.user/server`). Namespaces are verified through GitHub, DNS or HTTP.
- It offers a REST API and an OpenAPI spec that private registries can implement.
- It is meant for aggregators, not for direct use by hosts, and is not designed to be self-hosted.

**Extensions** [V MCP-EXT]
- Extensions are opt-in. Clients advertise them in capabilities and servers in `server/discover`. Stages: Experimental -> Beta -> Stable, or promotion into Core.

| Extension | Stage | Notes |
| - | - | - |
| MCP Apps | Stable | Capability `io.modelcontextprotocol/ui`, MIME `text/html;profile=mcp-app` |
| Tasks | Beta | Headed for Core |
| Skills over MCP | Beta | |
| Server Cards | Beta | Discover a server before connecting |
| Events | Beta | |

- Experimental repos: interceptors, variants, tool-annotations, file-uploads, filesystems.

**Governance and SDKs**
- AAIF launched 2025-12-09. Platinum members: AWS, Anthropic, Block, Bloomberg, Cloudflare, Google, Microsoft, OpenAI. [V LF-AAIF]
- Adoption at that date: 10,000+ published MCP servers, used by Claude, Cursor, Microsoft Copilot, Gemini, VS Code and ChatGPT. [V LF-AAIF]
- SDK tiers. Each SDK adopts new revisions on its own schedule. [V https://modelcontextprotocol.io/docs/sdk]
  - Tier 1: TypeScript, Python, C#, Go, Rust, Ruby, Swift.
  - Tier 2: Java.
  - Tier 3: PHP, Kotlin.

### 2.2 A2A

**Releases and governance**
- Releases: 1.0.0 (2026-03-12), 1.0.1 (2026-05-26), 0.3.0 (2025-07-30), 0.2.6 (2025-07-17). [V A2A-REL]
- Changes in 1.0 [V A2A-REL]:
  - Bindings split out of the core spec.
  - ProtoJSON enums.
  - Spelling standardized on "canceled".
  - `extendedAgentCard` moved into capabilities.
  - OAuth implicit and password flows removed; device code and PKCE added.
  - `/v1` removed from URLs.
  - `tasks/list` added.
  - `tenant` added for multi-tenancy.
- A2A is a Linux Foundation project contributed by Google. [V https://github.com/a2aproject]
  - SDKs: Python, JS/TS, Java, Go, .NET, Rust.
  - Tools: `a2a-samples`, `a2a-inspector`, `a2a-tck`.
- Governance dates:
  - Became a Linux Foundation project on 2025-06-23. [S]
  - Listed as an AAIF project. [V LF-AAIF10]
  - Joined AAIF on 2026-08-17. [S https://www.forbes.com/sites/janakirammsv/2026/08/19/agent2agent-joins-the-agentic-ai-foundation-alongside-mcp/]
- IBM ACP: launched in Mar 2025 for BeeAI, merged into A2A in Aug 2025. [S https://lfaidata.foundation/communityblog/2025/08/29/acp-joins-forces-with-a2a-under-the-linux-foundations-lf-ai-data/]

**Design** [V A2A-SPEC]
- Three layers:
  1. A Protocol Buffers data model (`spec/a2a.proto` is normative).
  2. Abstract operations.
  3. Bindings: JSON-RPC, gRPC, HTTP+JSON/REST, or a custom binding identified by URI.
- JSON uses camelCase field names and SCREAMING_SNAKE enum values.
- Design goals: async first; agents stay opaque to each other.

**Agent Card** [V A2A-SPEC]
- Discovery: `https://{domain}/.well-known/agent-card.json` (renamed from `agent.json` in 0.3.0 [V A2A-REL]), a registry, or direct configuration.
- Required fields: `name`, `description`, `supportedInterfaces[]` (first entry is preferred), `version`, `capabilities`, `defaultInputModes`, `defaultOutputModes`, `skills[]`.
- Optional fields: `provider`, `documentationUrl`, `securitySchemes`, `securityRequirements`, `signatures[]`, `iconUrl`.
- An interface has `url`, `protocolBinding` (`JSONRPC`, `GRPC` or `HTTP+JSON`), `protocolVersion` and `tenant`.
- Capabilities: `streaming`, `pushNotifications`, `extensions[]`, `extendedAgentCard`.
- A skill has `id`, `name`, `description` and `tags`, plus optional `examples`, input/output modes and security.
- Security schemes follow OpenAPI 3.2: apiKey, httpAuth, oauth2, openIdConnect, mtls.
- Signing: JWS (RFC 7515) over the card canonicalized with JCS (RFC 8785), excluding the `signatures` field.
- Extended card: `GET /extendedAgentCard` after authentication, if `extendedAgentCard` is true.

Card example: v1.0 field names, illustrative values; `securityRequirements` omitted because its shape was not read [V fields]:
```json
{"name":"Recipe Agent","description":"Helps with recipes.","version":"1.0.0",
 "supportedInterfaces":[{"url":"https://agent.example.com/a2a","protocolBinding":"JSONRPC","protocolVersion":"1.0"}],
 "capabilities":{"streaming":true,"pushNotifications":true,"extendedAgentCard":true},
 "securitySchemes":{"bearer":{"httpAuthSecurityScheme":{"scheme":"Bearer","bearerFormat":"JWT"}}},
 "defaultInputModes":["text/plain"],"defaultOutputModes":["text/plain","application/json"],
 "skills":[{"id":"find-recipe","name":"Find recipe","description":"Finds recipes by diet.","tags":["cooking"]}]}
```

**Data model** [V A2A-SPEC]
- Task fields: `id` (the server generates it), `contextId`, `status{state,message,timestamp}`, `artifacts[]`, `history[]`, `metadata`.
- States, all with the `TASK_STATE_` prefix:
  - Active: SUBMITTED, WORKING.
  - Terminal: COMPLETED, FAILED, CANCELED, REJECTED.
  - Interrupted: INPUT_REQUIRED, AUTH_REQUIRED.
  - Plus UNSPECIFIED.
- A message sent to a task in a terminal state returns `UnsupportedOperationError`.
- `contextId` groups related tasks; a mismatched contextId/taskId pair is rejected. After INPUT_REQUIRED, the client replies with the same `taskId`.
- Message fields: `messageId`, `role` (`ROLE_USER` or `ROLE_AGENT`), `parts[]`, and optionally `contextId`, `taskId`, `referenceTaskIds[]`, `extensions[]`, `metadata`.
- A Part holds exactly one of `text`, `raw` (base64), `url` or `data`, plus `mediaType` and `filename`. This replaced the 0.3 `kind` field. [V A2A-REL]
- Artifact fields: `artifactId`, `name`, `description`, `parts[]`, `metadata`. Results go in artifacts; messages are not a reliable delivery channel.

**Operations** [V A2A-SPEC s5.3]

| Operation | JSON-RPC / gRPC | REST |
| - | - | - |
| Send | SendMessage | POST /message:send |
| Stream | SendStreamingMessage | POST /message:stream |
| Get | GetTask | GET /tasks/{id} |
| List | ListTasks | GET /tasks (pageSize 1-100; max 50 if unset) |
| Cancel | CancelTask | POST /tasks/{id}:cancel |
| Subscribe (was "resubscribe") | SubscribeToTask | POST /tasks/{id}:subscribe |
| Push config CRUD | Create/Get/List/DeleteTaskPushNotificationConfig(s) | /tasks/{id}/pushNotificationConfigs[/{configId}] |
| Extended card | GetExtendedAgentCard | GET /extendedAgentCard |

- 0.3 method names were `message/send` [V AC-A2A] and `tasks/resubscribe` [U, from memory].
- SendMessage blocks until the task reaches a terminal or interrupted state, unless `returnImmediately: true`. Options: `acceptedOutputModes`, `historyLength`, `taskPushNotificationConfig`.
- Streaming (needs `capabilities.streaming`):
  - The stream sends a Task (or a single Message), then `statusUpdate` and `artifactUpdate` events in order.
  - It closes when the task reaches a terminal state.
  - A task can have many streams; closing one does not cancel the task.
- Push notifications (needs `capabilities.pushNotifications`):
  - The agent POSTs a StreamResponse to the webhook as `application/a2a+json`.
  - Auth comes from `TaskPushNotificationConfig.authentication`.
  - Delivery is at-least-once. Clients must be idempotent and return 2xx.
  - Recommended timeout: 10-30 s.
- Versioning: the `A2A-Version: 1.0` header (Major.Minor). An empty value means 0.3. A mismatch returns `VersionNotSupportedError`.
- Extensions are named by URIs and requested with the `A2A-Extensions` header. If a required extension is unsupported, the request fails with no fallback.
- Error codes: -32001 TaskNotFound (404), -32002 TaskNotCancelable, -32003 PushNotificationNotSupported, -32004 UnsupportedOperation, -32005 ContentTypeNotSupported, -32006 InvalidAgentResponse (500), -32007 ExtendedAgentCardNotConfigured, -32008 ExtensionSupportRequired, -32009 VersionNotSupported.
- AUTH_REQUIRED grants nothing by itself. Credentials SHOULD come out of band and be bound to the agent that requested them. [V]

HTTP+JSON example, copied from A2A-SPEC 6.1 and 6.2 and shortened [V]:
```text
POST /message:send   Content-Type: application/a2a+json   A2A-Version: 1.0
{"message":{"role":"ROLE_USER","parts":[{"text":"What is the weather today?"}],"messageId":"msg-uuid"}}
-> {"task":{"id":"task-uuid","contextId":"context-uuid","status":{"state":"TASK_STATE_COMPLETED"},
    "artifacts":[{"artifactId":"artifact-uuid","name":"Weather Report","parts":[{"text":"Sunny, 24C"}]}]}}
POST /message:stream -> text/event-stream
data: {"task":{"id":"task-uuid","contextId":"context-uuid","status":{"state":"TASK_STATE_WORKING"}}}
data: {"artifactUpdate":{"taskId":"task-uuid","contextId":"context-uuid","artifact":{"parts":[{"text":"# Report"}]}}}
data: {"statusUpdate":{"taskId":"task-uuid","contextId":"context-uuid","status":{"state":"TASK_STATE_COMPLETED"}}}
```

JSON-RPC 1.0, built from the method table. The params wrapper is [U]; check spec Section 9.
`{"jsonrpc":"2.0","id":"1","method":"SendMessage","params":{"message":{"messageId":"m1","role":"ROLE_USER","parts":[{"text":"Hi"}]}}}`

The 0.3 form still shown in AWS docs [V AC-A2A]:
`{"jsonrpc":"2.0","id":"req-001","method":"message/send","params":{"message":{"role":"user","parts":[{"kind":"text","text":"..."}],"messageId":"..."}}}`

### 2.3 A2A vs MCP
- The A2A spec says a server agent "might use MCP to interact with several underlying tools, APIs, or data sources". A2A itself covers how agents delegate work to each other. [V A2A-SPEC]
- The AG-UI docs place each protocol at one layer [V https://docs.ag-ui.com/introduction]:
  - AG-UI: agent <-> user.
  - MCP: agent <-> tools (originated by Anthropic).
  - A2A: agent <-> agent (originated by Google).

| | MCP 2026-07-28 | A2A 1.0 |
| - | - | - |
| Who talks to whom | Host client -> server (tools, resources, prompts) | App or agent -> remote, opaque agent |
| Discovery | `server/discover`, `tools/list`, Registry, Server Cards | Agent Card at well-known URI; extended card |
| Unit of work | Request or tool call; Tasks extension | Task with Messages and Artifacts |
| State | Stateless; server-minted handles | Stateful tasks grouped by contextId |
| Streaming | Per-request SSE; `subscriptions/listen` | SendStreamingMessage, SubscribeToTask |
| Async | `tasks/get` polling, `tasks/update` | Polling, streams, push webhooks |
| Human input | Elicitation via MRTR | INPUT_REQUIRED, AUTH_REQUIRED |
| Auth | OAuth 2.1 resource server, PRM, audience check, no passthrough | Card schemes (API key, HTTP, OAuth2, OIDC, mTLS); signed cards |
| Wire | JSON-RPC 2.0 over stdio or Streamable HTTP | JSON-RPC 2.0, gRPC, HTTP+JSON |
| Version signal | `MCP-Protocol-Version` (a date) | `A2A-Version` (Major.Minor) |
| Typical use | Give an agent tools; expose a SaaS to Claude, ChatGPT, Kiro | Delegate to another team's or vendor's agent |

### 2.4 AG-UI
- AG-UI is an "open, lightweight, event-based protocol" that connects agents to user-facing apps in both directions. A2UI is a different thing: a generative-UI widget spec. [V https://docs.ag-ui.com/introduction]
- CopilotKit leads AG-UI. It announced AG-UI 1.0, a stable spec [V https://www.copilotkit.ai/blog/ag-ui-1.0]:
  - A JSON Schema covers every event, and the TS, Python and .NET SDKs are generated from it.
  - New in 1.0: subagents, metadata, multimodal tool results, interrupts and token usage. It is backwards compatible.
- Dates: AG-UI was introduced in May 2025 [S]; 1.0 came out around late Sep 2026 [S].
- Event categories: Lifecycle, Text Message, Tool Call, State Management, Activity, Subagent, Special, Draft. Every event has `type`, `timestamp`, `rawEvent` and `metadata`. [V https://docs.ag-ui.com/concepts/events]
- Lifecycle: RunStarted (`threadId`, `runId`) -> optional Step events -> RunFinished or RunError. RunFinished's `outcome` can be `interrupt`, and the client resumes with a new run that carries `resume`. [V]
- Text: TextMessageStart -> TextMessageContent (`delta`) -> TextMessageEnd. [V]
- Tools: ToolCallStart (`toolCallId`, `toolCallName`) -> ToolCallArgs -> ToolCallEnd -> ToolCallResult. `*Chunk` shorthands exist. [V]
- State: StateSnapshot replaces the state, StateDelta applies RFC 6902 JSON Patch, MessagesSnapshot sends the full message list. Other events: ActivitySnapshot/Delta, Raw, Custom. [V] Reasoning events not read. [U]
- Wire type names are SCREAMING_SNAKE, e.g. `RUN_STARTED`, `TOOL_CALL_START`, `TOOL_CALL_RESULT`, `STATE_DELTA`, `TEXT_MESSAGE_CONTENT`, `RUN_FINISHED` [V CopilotKit blog]. Names for the other events are inferred.
- Transports: SSE and WebSocket on AgentCore [V AC-RT]; "HTTP or an optional binary channel" [S].
- Frameworks, as claimed by CopilotKit: LangChain, Mastra, Google ADK, Claude Managed Agents, OpenAI Agents SDK, Strands, Microsoft Agent Framework, Pydantic AI. It says AG-UI is "adopted by Google, Microsoft, Amazon and Oracle". [V CopilotKit blog]

AG-UI event stream (names verified, values illustrative):
```text
{"type":"RUN_STARTED","threadId":"t1","runId":"r1"}
{"type":"TOOL_CALL_START","toolCallId":"c1","toolCallName":"search_notes"}
{"type":"TOOL_CALL_RESULT","messageId":"m0","toolCallId":"c1","content":"3 notes"}
{"type":"STATE_DELTA","delta":[{"op":"replace","path":"/status","value":"summarizing"}]}
{"type":"TEXT_MESSAGE_CONTENT","messageId":"m1","delta":"Here is"}
{"type":"RUN_FINISHED","threadId":"t1","runId":"r1"}
```

### 2.5 AgentCore and Strands

**Runtime contract** [V AC-RT]

| Protocol | Port | Path | Format | Discovery | Auth |
| - | - | - | - | - | - |
| HTTP | 8080 | /invocations, /ws | JSON, SSE, WS | - | SigV4, OAuth 2.0 |
| MCP | 8000 | /mcp | JSON-RPC | tool listing | SigV4, OAuth 2.0 |
| A2A | 9000 | / | JSON-RPC 2.0 | Agent Card | SigV4, OAuth 2.0 |
| AG-UI | 8080 | /invocations (SSE), /ws | event streams | - | SigV4, OAuth 2.0 |

- Port and path are changed with `protocolConfiguration`. `allowedPorts` session endpoints expose extra ports.
- Reserved ports: 1144, 1514, 1571, 2049, 4317-4318, 8443, 48620, 48640, 53530-53532.

**MCP on Runtime** [V AC-MCP]
- Streamable HTTP on 0.0.0.0, ARM64 by default.
- Up to 2025-11-25, servers run stateless by default (`stateless_http=True`). 2026-07-28 is stateless by spec.
- Stateful mode is supported. On older versions it is needed for elicitation and sampling; 2026-07-28 uses MRTR instead.
- Both `Mcp-Session-Id` and `X-Amzn-Bedrock-AgentCore-Runtime-Session-Id` are forwarded to the server. On 2026-07-28, routing to a microVM uses the AgentCore header, but `Mcp-Session-Id` wins if both are sent.
- `GET /ping` is recommended. Without it, the platform falls back to MCP `ping`, then to `initialize`.
- On 2026-07-28, errors use real HTTP codes: AccessDenied returns 403 with -20001, not-found returns 404 with -32602. Older versions mostly return HTTP 200.
- OAuth: a 401 carries `WWW-Authenticate: Bearer resource_metadata="https://bedrock-agentcore.{region}.amazonaws.com/runtimes/{ESCAPED_ARN}/invocations/.well-known/oauth-protected-resource?qualifier=..."`. With SigV4, the server returns 403 and no header.

**A2A on Runtime** [V AC-A2A]
- JSON-RPC 2.0, with the card at `/.well-known/agent-card.json`.
- `/ping` returns `{"status":"Healthy"}` or `HealthyBusy`.
- Auth: Bearer plus the session header, or SigV4.
- Errors use codes -32051 to -32055 with real HTTP status codes.
- The samples use 0.3 (`message/send`, `kind`, `protocolVersion: "0.3.0"`).
- The AG-UI contract page was not opened. [U]

**Gateway** [V AC-GW, .../devguide/gateway.html]
- Turns OpenAPI, Smithy and Lambda into MCP tools. Fronts agents (including A2A) through passthrough targets and routes LLM calls.
- Handles inbound and outbound auth and semantic tool search, and offers 1-click SaaS integrations.
- MCP versions: 2026-07-28, 2025-11-25, 2025-06-18, 2025-03-26. On 2026-07-28 it uses `server/discover` instead of `initialize`.
- Supported operations:
  - Tools and prompts: `tools/*`, `prompts/list`, `prompts/get`.
  - Resources: `resources/list`, `resources/read`, `resources/templates/list`.
  - Client interactions: elicitation, sampling, progress, `notifications/message`.
  - Tasks: `tasks/get`, `tasks/update`, `tasks/cancel`.
- Related AWS blog, not opened [S]: https://aws.amazon.com/blogs/machine-learning/how-agentcore-gateway-supports-the-mcp-2026-07-28-spec/

**Strands**
- MCP [V https://strandsagents.com/docs/user-guide/sdk/tools/mcp-tools/]:
  - `MCPClient` is a ToolProvider; `Agent(tools=[mcp_client])` manages its lifecycle.
  - Transports: stdio, Streamable HTTP (OAuth or IAM), legacy SSE.
  - Tool-list changes are applied between model calls. `load_servers` reads a config file.
  - Available in Python, TypeScript and Rust.
- A2A [V https://strandsagents.com/docs/user-guide/sdk/multi-agent/agent-to-agent/]:
  - Install with `pip install 'strands-agents[a2a]'`.
  - `A2AAgent(endpoint=...)` returns an AgentResult and supports `stream_async`, `get_agent_card`, and `client_config` for SigV4, OAuth or Bearer.
  - `A2AServer` exposes an agent over A2A. [S]

### 2.6 Agent payments

**x402**
- Basics [V https://github.com/coinbase/x402]:
  - An open HTTP payment standard. It aims to cover all networks, crypto and fiat.
  - The repo moved to `github.com/x402-foundation/x402`.
  - SDKs: TypeScript (`@x402/core`, `@x402/fetch`, `@x402/express`, `@x402/mcp`, ...), Python, Go.
  - Schemes: `exact`, `upto`, `batch-settlement`.
  - The public x402.org facilitator is for testnet; do not assume it for mainnet.
  - Schemes must not let the facilitator move funds against the client's intent.
- V2 flow [V https://docs.x402.org/core-concepts/http-402]:
  1. The server returns 402 with `PAYMENT-REQUIRED` (base64 PaymentRequired: scheme, price, network, payee).
  2. The client retries with `PAYMENT-SIGNATURE` (base64 PaymentPayload).
  3. The server returns `PAYMENT-RESPONSE` (base64 SettlementResponse).
  - `exact` and `upto` usually settle at once; `batch-settlement` settles later.
  - Facilitator endpoint names not read. [U]
- x402 Foundation [V LF-X402]:
  - Operational since 2026-07-14, when Coinbase's contribution was completed. Intent announced in Apr 2026 (2026-04-02 [S]).
  - 40 members. Premier members include Adyen, AWS, American Express, Circle, Cloudflare, Coinbase, Google, Mastercard, Shopify, Stripe and Visa.

**AgentCore payments** [V https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/payments-how-it-works.html]
- Paying for resources: an API, MCP server or web page returns 402, and the agent pays through x402 or MPP from a payment session that has a spending limit.
- Accepting payments for agentic e-commerce: payment intent -> buyer approval -> checkout through Amazon Pay, Stripe or PayPal.
- Building blocks:
  - PaymentManager: `AWS_IAM` or `CUSTOM_JWT` auth, plus a workload identity in AgentCore Identity.
  - Connectors: CoinbaseCDP, Stripe (Privy), AWS Billing and payment service providers.
  - Credentials live in AgentCore Identity; observability is in CloudWatch.
- Payment types (seen only in an AWS search snippet [S .../payments-process-payment.html]):
  - `CRYPTO_X402`: uses the `X-PAYMENT` header, which is the x402 V1 name.
  - `MPP`: `WWW-Authenticate: Payment`.
  - `AWS_BILLING_X402`: pays AWS Marketplace x402 sellers.

**AP2** [V https://ap2-protocol.org/]
- An extension of A2A and of the Universal Commerce Protocol (UCP), also positioned for MCP.
- Announced 2025-09-16. "AP2 v0.2" arrived together with its donation to the FIDO Alliance.
- Uses Verifiable Digital Credentials. Two mandates, each Open or Closed:
  - Checkout Mandate: shared with the merchant.
  - Payment Mandate: authorizes a payment instrument.
- Supports human-present and human-not-present flows. Samples cover cards and x402.
- The older Intent/Cart naming is from memory. [U]

**ACP, the Agentic Commerce Protocol** [V https://www.agenticcommerce.dev/]
- A checkout protocol from Stripe and OpenAI, Apache 2.0. The business stays the merchant of record.
- First platform: ChatGPT. First payment provider: Stripe (Shared Payment Token).
- Not the same as IBM's ACP.

### 2.7 Agent Skills and AGENTS.md

**Agent Skills** [V https://agentskills.io/specification]
- Folder layout: `SKILL.md` (required) plus optional `scripts/`, `references/` and `assets/`.
- Frontmatter:
  - `name`: required; 1-64 chars of a-z, 0-9 and hyphen; must match the folder name.
  - `description`: required; 1-1024 chars, saying what the skill does and when to use it.
  - Optional: `license`, `compatibility` (max 500 chars), `metadata`, `allowed-tools` (experimental).
- Progressive disclosure:
  1. Name and description, about 100 tokens per skill, loaded at startup.
  2. The SKILL.md body (under 5000 tokens) loaded on activation.
  3. Other files loaded on demand.
- Keep SKILL.md under 500 lines. Validate with `skills-ref validate`.
- Anthropic donated Agent Skills to AAIF on 2026-10-22, about a year after launch. [V LF-AAIF10]
- Where it is used:
  - AgentCore Harness follows AgentSkills.io. [S .../devguide/harness-skills.html]
  - Strands has a skills plugin. [S]
  - Skills over MCP. [V MCP-EXT]
  - Claude docs not opened. [U]

**AGENTS.md** [V https://agents.md/]
- A "README for agents" with no required fields. The nearest file wins, and user prompts override it.
- Used by 60k+ projects. It came from OpenAI Codex, Amp, Jules, Cursor and Factory.
- Stewarded by AAIF; OpenAI donated it on 2025-12-09. [V LF-AAIF]

### 2.8 Other names SAs will hear
- OpenAI Apps SDK:
  - Built on MCP ("MCP is the backbone") and launched 2025-10-06. [S https://developers.openai.com/apps-sdk/concepts/mcp-server/]
  - Reported to implement MCP Apps; OpenAI now calls these apps "plugins". [S]
- Other AAIF projects [V LF-AAIF10]:
  - Open Responses: a multi-provider spec based on the OpenAI Responses API.
  - agentgateway.
  - Agent Router.
  - OpenEnv: RL environments over MCP and Gym.
  - OpenSandbox: from Alibaba.
- MPP and UCP: named in the AWS and AP2 docs. Owners and specs not verified. [U]

---

## 3. Numbers, versions, names (verified only, checked 2026-12-21)

| Fact | Value | Source |
| - | - | - |
| MCP current version | 2026-07-28 | MCP-VER |
| MCP earlier versions | 2025-11-25, 2025-06-18, 2025-03-26, 2024-11-05 | changelogs |
| MCP headers | `MCP-Protocol-Version`, `Mcp-Method`, `Mcp-Name`, `Mcp-Param-{name}` | MCP-SHTTP |
| Removed in 2026-07-28 | `Mcp-Session-Id`, initialize, `ping`, `logging/setLevel`, GET stream, `Last-Event-ID` | MCP-CL26 |
| `_meta` key prefix | `io.modelcontextprotocol/` + protocolVersion, clientCapabilities, clientInfo, serverInfo, logLevel | MCP-CL26 |
| resultType | `complete`, `input_required` | MCP-CL26 |
| MCP error codes | HeaderMismatch -32020; MissingRequiredClientCapability -32021; UnsupportedProtocolVersion -32022; resource not found -32602 (was -32002); unknown method -32601 + HTTP 404 | MCP-CL26, MCP-SHTTP |
| MCP error ranges | -32000..-32019 implementation-defined; -32020..-32099 reserved for the spec | MCP-CL26 |
| MCP HTTP codes | 202, 403 (bad Origin), 400, 401, 403 insufficient_scope | MCP-SHTTP, MCP-AUTH |
| PRM path (example) | `/.well-known/oauth-protected-resource` | MCP-AUTH |
| Deprecated features | Roots, Sampling, Logging, DCR; removable on or after 2027-07-28 | MCP-DEP |
| Extension ids | `io.modelcontextprotocol/tasks`; `io.modelcontextprotocol/ui` (`text/html;profile=mcp-app`) | MCP-CL26, MCP-EXT |
| A2A releases | 1.0.0 2026-03-12; 1.0.1 2026-05-26; 0.3.0 2025-07-30 | A2A-REL |
| A2A well-known URI | `/.well-known/agent-card.json` | A2A-SPEC |
| A2A headers and media type | `A2A-Version`, `A2A-Extensions`; `application/a2a+json` | A2A-SPEC |
| A2A bindings | `JSONRPC`, `GRPC`, `HTTP+JSON` | A2A-SPEC |
| A2A task states | `TASK_STATE_` + SUBMITTED, WORKING, INPUT_REQUIRED, AUTH_REQUIRED, COMPLETED, FAILED, CANCELED, REJECTED, UNSPECIFIED | A2A-SPEC |
| A2A error codes | -32001 .. -32009 | A2A-SPEC |
| AgentCore ports | HTTP 8080, MCP 8000, A2A 9000, AG-UI 8080 | AC-RT |
| AgentCore session header | `X-Amzn-Bedrock-AgentCore-Runtime-Session-Id` | AC-MCP |
| Gateway MCP versions | 2026-07-28, 2025-11-25, 2025-06-18, 2025-03-26 | AC-GW |
| x402 | HTTP 402; headers `PAYMENT-REQUIRED`, `PAYMENT-SIGNATURE`, `PAYMENT-RESPONSE`; schemes exact, upto, batch-settlement | docs.x402.org, GitHub |
| x402 Foundation | operational 2026-07-14; 40 members | LF-X402 |
| AP2 | v0.2; moving to the FIDO Alliance | ap2-protocol.org |
| Skill limits | name 64 chars, description 1024, compatibility 500; under 500 lines; ~100 / <5000 tokens | agentskills.io |
| AAIF | 10 projects as of 2026-10-22 | LF-AAIF10 |

---

## 4. Timeline

| Date | Event | Source |
| - | - | - |
| 2024-11 | MCP open-sourced; spec 2024-11-05 | V |
| 2025-03 | IBM ACP launched | S |
| 2025-03-26 | MCP 2025-03-26 | V |
| 2025-04 | Google launches A2A | S |
| 2025-06-18 | MCP 2025-06-18 | V |
| 2025-06-23 | A2A becomes a Linux Foundation project | S |
| 2025-07-30 | A2A 0.3.0 | V |
| 2025-08 | ACP merges into A2A | S |
| 2025-09-16 | AP2 announced | V |
| 2025-10-06 | OpenAI Apps SDK | S |
| 2025-11-25 | MCP 2025-11-25 | V |
| 2025-12-09 | AAIF formed | V |
| 2026-03-12 | A2A 1.0.0 | V |
| 2026-04 | x402 Foundation intent announced | V (month), S (day) |
| 2026-05-26 | A2A 1.0.1 | V |
| 2026-07-14 | x402 Foundation operational | V |
| 2026-07-28 | MCP 2026-07-28, with AgentCore Gateway support | V (spec), S (blog) |
| 2026-08-17 | A2A joins AAIF | S |
| ~2026-09-30 | AG-UI 1.0 | V (release), S (date) |
| 2026-10-22 | Agent Skills and 3 other projects join AAIF | V |

---

## 5. Misconceptions and gotchas

| Belief | Reality |
| - | - |
| "A2A replaces MCP." | False. MCP connects agents to tools; A2A connects agents to agents. A2A agents often use MCP internally. [V] |
| "The SSE transport is current." | HTTP+SSE has been deprecated since 2025-03-26. Streamable HTTP uses SSE only as a response format, and 2026-07-28 removed the GET stream and resumability. [V] |
| "Clients always send initialize first." | Not on 2026-07-28. Many SDKs still speak 2025-11-25, so support both. [V] |
| "Mcp-Session-Id holds my state." | The header was removed. Use handles bound to the user. AgentCore routes by its own session header. [V] |
| "Servers sample the client's model." | Sampling, Roots and Logging are deprecated. [V] |
| "Register clients with DCR." | DCR is deprecated. Use CIMD or pre-registration. [V] |
| "A proxy can pass the upstream token through." | Banned. Validate the token audience. [V] |
| "OAuth URLs from a server are safe to fetch." | SSRF risk. Block private ranges. [V] |
| "Annotations prove a tool is safe." | Annotations are untrusted unless the server is trusted. [V] |
| A2A naming and paths | 1.0 uses `SendMessage`; `message/send` is 0.3, and AWS samples still use it. State values look like `TASK_STATE_COMPLETED`. The card is at `agent-card.json`, not `agent.json`. [V] |
| A2A errors on AgentCore | Real HTTP status codes, so parse the body on non-2xx. [V] |
| "ACP" | Two different things: IBM's Agent Communication Protocol (merged into A2A) [S] and the Stripe/OpenAI Agentic Commerce Protocol [V]. |
| "AG-UI = A2UI." | No. A2UI is a widget spec. [V] |
| "x402 is Coinbase-only." | It is governed by a Linux Foundation project, and fiat is in scope. Header names changed: V2 uses `PAYMENT-SIGNATURE`, V1 used `X-PAYMENT` (the name in the AWS docs). [V/S] |
| AP2 mandate names | v0.2 uses Checkout and Payment mandates, each Open or Closed. [V] |
| "Skills are Claude-only." | An open AAIF format, also used by AgentCore and Strands. [V/S] |
| "The MCP Registry is GA and private." | It is in preview and public-only. [V] |

---

## 6. Likely questions and short answers

**MCP or A2A?**
Use MCP to give an agent tools, or to expose your product to assistants. Use A2A to delegate work to an independent agent that runs its own tasks. Most systems use both. [V]

**Can I host an MCP server on AgentCore?**
Yes. Two options:
- Runtime: Streamable HTTP on 0.0.0.0:8000 at `/mcp`, with SigV4 or OAuth. Add `/ping`.
- Gateway: put Lambda, OpenAPI or Smithy targets behind it. [V]

**Does 2026-07-28 break my 2025 server?**
Not on AgentCore, which supports 2025-03-26 through 2026-07-28. Check your SDK's support separately. [V; SDK support U]

**How do agents authenticate to my MCP server?**
OAuth 2.1:
- Publish PRM.
- Return 401 with `resource_metadata`.
- Validate the token audience.
- Never pass tokens through.
- For machine-to-machine, use the Client Credentials extension. [V]

**How do I run a long tool call?**
- MCP: use the Tasks extension. Gateway supports `tasks/get`.
- A2A: send with `returnImmediately`, then follow progress by stream, webhook or polling. [V]

**How do I put an agent in a React app?**
Stream AG-UI over SSE or WebSocket. AgentCore serves it on port 8080 at `/invocations`. CopilotKit is one client. [V]

**Which A2A version should I target?**
1.0. Expect 0.3 peers: a request without a version header is treated as 0.3. [V]

**Can an agent pay for APIs?**
Yes, with x402, or through AgentCore payments (x402 or MPP wallets with spending limits, or AWS Billing). [V/S]

**Skills or MCP tools?**
Skills are instructions and files that load on demand. MCP tools are remote functions. You can combine them, and Skills over MCP exists for that. [V]

**Who governs what?**
- AAIF (AWS is a Platinum member): MCP, A2A, AGENTS.md, Skills.
- x402 Foundation: x402.
- FIDO Alliance: AP2.
- CopilotKit leads AG-UI. [V; AG-UI's foundation status U]

---

## 7. Visual and animation ideas (steps in order)

1. **MCP 2026-07-28:** optional `server/discover` -> `tools/list` (cached by `ttlMs`) -> `tools/call` with headers and `_meta` -> `complete`. Split-screen vs legacy `initialize` -> `initialized` -> calls with `Mcp-Session-Id`.
2. **MRTR:** `tools/call` (id 1) -> `input_required` form -> user fills it -> retry (id 2) with `inputResponses` -> `complete`.
3. **MCP OAuth:** 401 + `resource_metadata` -> PRM -> AS metadata -> CIMD / pre-registration / DCR -> PKCE + `resource` -> consent -> code + `iss` (validate) -> token -> Bearer call, audience checked -> later 403 `insufficient_scope` -> step-up.
4. **Token passthrough vs correct proxy:** two tokens, two audiences.
5. **SSRF trap:** `resource_metadata` points at 169.254.169.254 -> egress proxy blocks it.
6. **A2A lifecycle:** get card, verify JWS -> pick `supportedInterfaces[0]` -> `SendMessage` -> SUBMITTED -> WORKING -> INPUT_REQUIRED -> reply with same `taskId` -> WORKING -> artifact -> COMPLETED.
7. **Streaming vs push:** stream (Task -> artifactUpdate -> statusUpdate -> close) vs webhook (create config -> client leaves -> agent POSTs -> 2xx -> GetTask).
8. **x402 loop:** GET -> 402 + `PAYMENT-REQUIRED` -> wallet signs -> retry with `PAYMENT-SIGNATURE` -> verify and settle -> 200 + `PAYMENT-RESPONSE`. Variant: `batch-settlement` settles later.
9. **Payments budget bar:** each 402 drains the AgentCore session spending limit.
10. **AG-UI stream:** RUN_STARTED -> TOOL_CALL_* -> STATE_SNAPSHOT / STATE_DELTA -> TEXT_MESSAGE_CONTENT -> RUN_FINISHED, then interrupt and resume.
11. **Skills progressive disclosure:** 20 descriptions in context -> one activates -> its SKILL.md loads -> a script loads.
12. **"Which protocol here?" chooser:** web app <-AG-UI-> orchestrator on Runtime <-A2A-> specialist agents; agents <-MCP-> Gateway -> Lambda / OpenAPI / SaaS; paid API via x402; harness loads Skills; AGENTS.md for the coding assistant.
13. **Release and governance timeline slider.**

---

## 8. Hands-on resources

**MCP**
- Build a server: https://modelcontextprotocol.io/docs/2026-07-28/develop/build-server.md
- Build a client: https://modelcontextprotocol.io/docs/2026-07-28/develop/build-client.md
- SDK sites: `{ts,py,csharp,go,rust,ruby,java}.sdk.modelcontextprotocol.io`
- MCP Apps quickstart: https://modelcontextprotocol.io/extensions/apps/build.md
- All links above [V]. MCP Inspector, https://github.com/modelcontextprotocol/inspector [U, not opened].

**A2A**
- https://github.com/a2aproject: samples, `a2a-inspector`, `a2a-tck`, plus a DeepLearning.AI course. [V]

**AG-UI**
- `npx create-ag-ui-app@latest`, the AG-UI Dojo, https://docs.ag-ui.com [V]

**AgentCore** (devguide pages)
- [V]: `runtime-mcp.html`, `runtime-a2a.html`, `gateway-quick-start.html`
- [S]: `gateway-mcp-tasks.html`, `payments-processing.html`, `harness-skills.html`

**Strands**
- The MCP tools and A2A pages linked in 2.5. [V]

**x402**
- https://github.com/x402-foundation/x402 (public facilitator on testnet only)
- https://docs.x402.org [V]

**AP2**
- Samples for cards, x402 and Android, linked from https://ap2-protocol.org/ [V]

**Skills**
- `skills-ref`: https://github.com/agentskills/agentskills
- AGENTS.md: https://agents.md/ [V]

---

## 9. Open questions and unverified items

**MCP**
- Tool annotation hint names: a search of the tools page for "Hint" found nothing. Check `schema.md`. [U]
- MCP Apps internals: `ui://`, the iframe sandbox, messaging. [U]
- Exact MRTR JSON. [U]
- CIMD and the registration priority order. [U]
- "Tool poisoning" and "rug pull" are not named on the security page. [U]
- Whether MCP Inspector supports 2026-07-28. [U]
- The 2026-07-28 release date is inferred. [S]

**A2A**
- JSON-RPC params wrapper (spec section 9). [U]
- The shape of `securityRequirements`, the OAuth2 flow object, and the gRPC service name. [U]
- The A2A-joins-AAIF date and the ACP merger date. [S]

**Payments**
- x402 facilitator API, network ID format, V1 header names. [U]
- AgentCore `paymentType` values. [S]
- MPP and UCP specs. [U]

**AG-UI**
- Transports other than SSE and WebSocket, the 1.0 date, governance, Reasoning events, and the AgentCore AG-UI contract page. [S/U]

**Other**
- Anthropic's Claude skills docs. [U]
- The OpenAI "plugins" rename. [S]
