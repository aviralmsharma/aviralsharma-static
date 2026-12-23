/* Day 4 glossary and acronym additions (loaded on every page). */
Object.assign(GLOSS, {
  mcp:{t:'MCP (Model Context Protocol)', d:'Open JSON-RPC 2.0 protocol between an AI host (through its client) and a server that offers tools, resources and prompts. Current version 2026-07-28, which is stateless: no initialize handshake, no session header.', s:'d4s2'},
  a2a:{t:'A2A (Agent2Agent protocol)', d:'Open protocol for one agent to hand a task to another, independent and opaque agent: discover it from its Agent Card, send messages, follow the task through its states and collect artifacts. Version 1.0 (2026-03-12).', s:'d4s5'},
  aaif:{t:'Agentic AI Foundation (AAIF)', d:'Linux Foundation project home formed on 2025-12-09 with MCP, goose and AGENTS.md; AWS is a Platinum member. By Oct 2026 it listed 10 projects, including A2A and Agent Skills.', s:'d4s1'},
  mcpprims:{t:'Tools, resources, prompts', d:'The three MCP server features: tools the model may call, resources (data addressed by URI) the app may read, and prompt templates the user may pick.', s:'d4s2'},
  streamhttp:{t:'Streamable HTTP', d:'The MCP remote transport: every message is its own POST to one endpoint (for example /mcp); the server answers with JSON or an SSE stream scoped to that request. It replaced HTTP+SSE, deprecated since 2025-03-26.', s:'d4s2'},
  toolannot:{t:'Tool annotations', d:'Optional MCP hints on a tool: readOnlyHint, destructiveHint, idempotentHint, openWorldHint. Clients must treat them as untrusted unless the server is trusted.', s:'d4s2'},
  srvdiscover:{t:'server/discover', d:'MCP 2026-07-28 request that returns a server\'s supported versions, capabilities and info in one result. Servers must implement it; clients may call it, and SDKs use it to detect an older server that still needs initialize.', s:'d4s3'},
  mrtr:{t:'MRTR (multi round-trip request)', d:'MCP 2026-07-28 pattern that replaces server-initiated requests: the server returns resultType "input_required" with inputRequests (for example an elicitation form), and the client retries the same request with inputResponses and the opaque requestState.', s:'d4s3'},
  prm:{t:'Protected Resource Metadata (PRM)', d:'RFC 9728 JSON document at /.well-known/oauth-protected-resource that tells an MCP client which authorization server protects the server and which scopes exist. A 401 points to it in WWW-Authenticate.', s:'d4s4'},
  cimd:{t:'Client ID Metadata Document (CIMD)', d:'OAuth client registration where the client_id is an HTTPS URL of a JSON document describing the client. Recommended for MCP; Dynamic Client Registration is deprecated.', s:'d4s4'},
  tokenpass:{t:'Token passthrough', d:'Forwarding the token a client sent you to another service. The MCP spec bans it: a server must accept only tokens issued for itself (audience check) and must get its own token for anything downstream.', s:'d4s4'},
  toolpoison:{t:'Tool poisoning', d:'Hidden instructions inside a tool description or result that steer the model (Invariant Labs, Apr 2025). Related: rug pull (a description changes after approval) and shadowing (one server\'s text hijacks another server\'s tool).', s:'d4s4'},
  agentcard:{t:'Agent Card', d:'A2A JSON document, usually at /.well-known/agent-card.json, with the agent\'s name, description, version, supportedInterfaces (URL, binding, version), capabilities, skills and security schemes. It can be signed (JWS).', s:'d4s5'},
  a2atask:{t:'A2A task', d:'The unit of work in A2A: an id from the server, a contextId that groups related tasks, a status (TASK_STATE_SUBMITTED, WORKING, INPUT_REQUIRED, AUTH_REQUIRED, COMPLETED, FAILED, CANCELED, REJECTED), history and artifacts.', s:'d4s5'},
  agui:{t:'AG-UI (Agent-User Interaction protocol)', d:'Open event-stream protocol between an agent backend and a user-facing app: RUN_*, TEXT_MESSAGE_*, TOOL_CALL_*, STATE_SNAPSHOT / STATE_DELTA and more, over SSE or WebSocket. Led by CopilotKit. Not the same as A2UI.', s:'d4s7'},
  progdisc:{t:'Progressive disclosure (skills)', d:'Only each skill\'s name and description (about 100 tokens) sit in context; the SKILL.md body loads when the skill is activated, and scripts or references load only when needed.', s:'d4s8'},
  agentsmd:{t:'AGENTS.md', d:'A plain Markdown "README for agents" with no required fields, read by many coding agents; the nearest file to the edited code wins. Stewarded by the Agentic AI Foundation. Claude Code reads it only when no CLAUDE.md exists.', s:'d4s8'},
  x402:{t:'x402', d:'Open payment standard on HTTP 402: the server answers 402 with PAYMENT-REQUIRED, the client retries with a signed PAYMENT-SIGNATURE, and the server returns PAYMENT-RESPONSE (V2 names; V1 used X-PAYMENT). Governed by the x402 Foundation (Linux Foundation).', s:'d4s9'},
  ap2:{t:'AP2 (Agent Payments Protocol)', d:'Google-originated extension for A2A and MCP that proves a user\'s intent with signed mandates: a Checkout Mandate and a Payment Mandate, each Open (constraints) or Closed (a specific purchase). v0.2; standardization continues in FIDO Alliance working groups.', s:'d4s9'},
  toolerr:{t:'Tool execution error (isError)', d:'An MCP tool result with isError: true and an actionable message ("date must be in the future"). Clients should pass it to the model so it can correct itself; protocol errors (unknown tool, bad request) are JSON-RPC errors instead.', s:'d4s10'}
});
ABBR_EXTRA.push({
  'AAIF':'Agentic AI Foundation - the Linux Foundation home of MCP, A2A, AGENTS.md and Agent Skills (Day 4).',
  'PRM':'Protected Resource Metadata (RFC 9728) - tells an OAuth client which authorization server protects a resource.',
  'CIMD':'Client ID Metadata Document - an OAuth client_id that is an HTTPS URL of a document describing the client.',
  'MRTR':'Multi round-trip request - the MCP 2026-07-28 way for a server to ask the client for input before it completes a request.',
  'SSRF':'Server-side request forgery - tricking a server into fetching an internal URL (for example the instance metadata address).',
  'JWS':'JSON Web Signature (RFC 7515) - a signature over JSON content; A2A uses it to sign Agent Cards.',
  'JCS':'JSON Canonicalization Scheme (RFC 8785) - a byte-exact form of JSON so a signature can be checked.',
  'JSON-RPC':'A small remote procedure call format in JSON: method, params, id; results or errors come back with the same id.',
  'gRPC':'A remote procedure call framework over HTTP/2 with Protocol Buffers; one of the three A2A bindings.',
  'MPP':'Machine Payments Protocol - an open HTTP 402 payment standard co-authored by Tempo and Stripe; AgentCore payments supports it alongside x402.',
  'UCP':'Universal Commerce Protocol - a commerce protocol that AP2 extends (owner not covered in this guide).',
  'FIDO':'FIDO Alliance - the industry body behind passkeys; AP2 standardization continues in its working groups.',
  'USDC':'A US dollar stablecoin; AgentCore payments stablecoin wallets hold it (a new wallet starts at 0 USDC).',
  'VDC':'Verifiable digital credential - a signed, tamper-evident object; AP2 mandates are VDCs.'
});
