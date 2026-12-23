# 01 - AgentCore platform, Runtime, Harness, Code Interpreter, Browser, tooling, pricing, regions, quotas

Research for the "AgentCore and more" study guide (L100-L400). All facts checked 2026-12-21. Read-only; no AWS APIs called.

Tags: [V] read today on a primary source. [V*] primary source, but only its search snippet or index date was read (page not opened). [S] secondary source only. [U] not verified (attempt stated).

Source keys (DG = https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/):
- DH = DG + doc-history.html (release notes, read in full, Jul 2025 to Dec 2026) | WHAT = DG + what-is-bedrock-agentcore.html
- RHIW = DG + runtime-how-it-works.html | RSC = DG + runtime-service-contract.html | HTTPC = DG + runtime-http-protocol-contract.html
- A2AC = DG + runtime-a2a-protocol-contract.html | SESS = DG + runtime-sessions.html | LIFE = DG + runtime-lifecycle-settings.html
- DCDPY = DG + runtime-get-started-code-deploy-python.html | DCDNODE = DG + runtime-get-started-code-deploy-node.html | DCDRT = DG + runtime-code-deploy-supported-runtimes.html
- FW = DG + using-any-agent-framework.html | DEV = DG + develop-agents.html | HAR = DG + harness.html | HVR = DG + harness-vs-runtime.html | HOPS = DG + harness-operations.html
- CI = DG + code-interpreter-tool.html | CIRS = DG + code-interpreter-resource-session-management.html | BR = DG + browser-tool.html | BRF = DG + browser-features.html
- QUOTA = DG + bedrock-agentcore-limits.html | REG = DG + agentcore-regions.html | PRICE = https://aws.amazon.com/bedrock/agentcore/pricing/
- CFN = https://docs.aws.amazon.com/AWSCloudFormation/latest/TemplateReference/AWS_BedrockAgentCore.html
- CLIGH = https://github.com/aws/agentcore-cli | STK = https://github.com/aws/bedrock-agentcore-starter-toolkit | SAMPLES = https://github.com/awslabs/agentcore-samples
- WN = https://aws.amazon.com/about-aws/whats-new/ ; WN-PREV = WN + 2025/07/amazon-bedrock-agentcore-preview/ ; WN-GA = WN + 2025/10/amazon-bedrock-agentcore-available/
- WN-HPREV = WN + 2026/04/agentcore-new-features-to-build-agents-faster/ ; WN-HGA = WN + 2026/06/amazon-bedrock-agentcore-harness-generally-available/
- WN-INST = WN + 2026/08/aws-bedrock-agentcore-runtime-instances-generally-available/ ; WN-V2 = WN + 2026/09/new-agentcore-runtime-generally-available/
- WN-V2DEF = WN + 2026/11/new-agentcore-runtime-default/ ; WN-G7 = WN + 2026/11/agentcore-ec2-g7/ ; WN-COST = WN + 2026/12/agentcore-agent-fleet-cost-visibility/ ; WN-ERGO = WN + 2026/12/agentcore-harness-amazon-ergo/
- RECAP = https://aws.amazon.com/blogs/machine-learning/reinvent-2026-recap-control-ai-costs-and-govern-agent-fleets-with-amazon-bedrock-agentcore-and-strands/
- BLOG-PREV = https://aws.amazon.com/blogs/aws/introducing-amazon-bedrock-agentcore-securely-deploy-and-operate-ai-agents-at-any-scale/
- BLOG-RI25 = https://aws.amazon.com/fr/blogs/aws/amazon-bedrock-agentcore-adds-quality-evaluations-and-policy-controls-for-deploying-trusted-ai-agents/
- SECB = https://aws.amazon.com/security/security-bulletins/2026-127-aws/ | TFREG = https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/bedrockagentcore_agent_runtime

---

## 1. Summary

1. AgentCore has 13 services: Harness, Runtime, Memory, Gateway, Identity, Code Interpreter, Browser, Observability, Payments, Evaluations, Optimization, Policy and Registry (AWS Agent Registry). Preview 2025-07-16, GA 2025-10-13 in 9 Regions. [V] WHAT, DH; dates [V*] WN-PREV, WN-GA
2. Runtime has two compute types. microVMs are serverless, one per session, for up to 8 h. Instances (GA 2026-08) are EC2 in your account via a capacity provider: 14-day sessions, GPUs (G7 since 2026-11) and nested virtualization, billed as EC2 plus a fee (12% in the example, 7.8% for G-series). [V] DH, QUOTA, PRICE
3. Platform version V2 (2026-09) is the default for new runtimes outside GovCloud. Its snapshot restore gave P75 cold starts of 1.9-2.0 s for 200 MB-2 GB images, against 5.4-30 s on V1. It reclaims memory idle for 120 s and adds 10 GB images, committed sizes (up to 8 vCPU/32 GB), session pinning and x86_64. Create and update take minutes. [V] RHIW, WN-V2, DH, PRICE
4. ARM64 is only the default. x86_64 is available on V2 (2026-11) in 14 commercial Regions plus China, and the choice is immutable. [V] RHIW, DH, REG
5. Sessions default to a 900 s idle timeout and a 28,800 s maxLifetime, each settable from 60 s to 8 h (14 days on Instances). State is ephemeral: the microVM is terminated and memory sanitized. Limits: 100 MB payload, 15 min sync request, 60 min stream, 8 h async while /ping returns `HealthyBusy`. [V] LIFE, SESS, QUOTA, HTTPC
6. Contracts: HTTP 8080 (/invocations, /ws, /ping), MCP 8000 (/mcp), A2A 9000 (POST /, card at /.well-known/agent-card.json), AG-UI 8080 (/invocations SSE, /ws). Port and POST path have been configurable since 2026-10. [V] RSC, HTTPC, A2AC, DH
7. Harness is a managed, config-defined agent loop powered by Strands. Preview 2026-04-22 (4 Regions), GA 2026-06-17. No harness charge. A managed Runtime backs it, so Runtime quotas apply. Models: Bedrock, OpenAI, Gemini, LiteLLM; a harness exports to Strands code. [V] HAR, HVR, HOPS, QUOTA, WN-HGA; [V*] WN-HPREV
8. Use the npm AgentCore CLI (`@aws/agentcore`, v1.0 since 2026-10). The Python Starter Toolkit (`agentcore configure/launch`) is deprecated and covered by a security bulletin; uninstall it, since both install `agentcore`. SDKs: Python (`bedrock-agentcore`), TypeScript, Rust (2026-12). IaC: 27 CloudFormation types including Harness, stable CDK L2 in aws-cdk-lib since v2.255.0 (Policy still alpha), Terraform hashicorp/aws. [V] CLIGH, DEV, DH, CFN, SAMPLES; [V*] STK, SECB, TFREG
9. Pricing is consumption-based. The Runtime worked example uses $0.1276/vCPU-h and $0.0169/GB-h; the Browser and Code Interpreter examples keep the 2025 rates ($0.0895 and $0.00945). CPU is free during I/O wait. Gateway: $0.005 per 1K calls, $0.025 per 1K searches. Identity is free through Runtime or Gateway. Web search: 5,000 free queries a month, then $7 per 1K. Harness, Insights and Recommendations cost nothing. [V] PRICE, HAR
10. Quotas: Runtime data plane 1,000 TPS per account (shared), new sessions 25 TPS, active sessions 5,000 in us-east-1/us-west-2 (2,500 elsewhere), Gateway 2,000 TPS. re:Invent 2026 previewed cost visibility, Registry fleet cost, Strands Box, harness connections and IAM for agents. It also shipped third-party guardrails, agentic commerce, Ergo in the harness and 10x cheaper built-in evaluators. [V] QUOTA, DH, RECAP; [V*] WN-COST, WN-ERGO

---

## 2. Detailed findings

### 2.1 Platform map (December 2026)
| Service | Status | Purpose | Source |
|---|---|---|---|
| Harness | GA 2026-06-17 (preview 2026-04-22) | Config-defined managed agent loop; per-session microVM with shell and filesystem | [V] WHAT, HAR, WN-HGA |
| Runtime | GA 2025-10-13 | Serverless host for agents and tools; any framework or model; microVMs or Instances | [V] WHAT, DH |
| Memory | GA | Short-term events and long-term extracted records, shareable across agents | [V] WHAT |
| Gateway | GA | APIs, Lambda and services exposed as MCP tools; fronts MCP, Runtime, HTTP and inference targets; Web Search, Web Answer, Step Functions and Marketplace connectors | [V] WHAT, DH |
| Identity | GA | Agent identity, inbound and outbound auth, token vault (OAuth, API keys, payment credentials) | [V] WHAT |
| Code Interpreter | GA | Sandbox for agent-written code (Python, JS, TS) | [V] WHAT, CI |
| Browser | GA | Managed cloud browser (Playwright, BrowserUse, Nova Act) | [V] WHAT, BR |
| Observability | GA | OTEL traces, metrics and logs in CloudWatch | [V] WHAT |
| Evaluations | GA 2026-03 (preview 2025-12) | Built-in and custom (LLM or Lambda) evaluators; online, on-demand and batch; datasets | [V] WHAT, DH |
| Optimization | Recommendations, batch eval and A/B GA 2026-06; Failure Insights preview 2026-06 | Prompt and tool-description recommendations, config bundles, A/B tests | [V] WHAT, DH |
| Policy | GA 2026-03 (preview 2025-12) | Deterministic allow or deny on Gateway tool calls; Dogwood (Cedar-compatible) or natural-language rules; guardrails | [V] WHAT, DH |
| Registry | GA 2026-08 (preview 2026-04) | Governed catalog of agents, MCP servers, tools and skills; own `agent-registry` namespace | [V] WHAT, DH |
| Payments | Preview 2026-05; micropayments GA "since August"; agentic commerce 2026-11 | x402 and MPP micropayments; checkout through Amazon Pay, Stripe or PayPal | [V] WHAT, DH; [V*] https://aws.amazon.com/blogs/machine-learning/agentcore-payments-now-supports-agentic-commerce-with-stripe-paypal-and-amazon-pay/ |
- Sub-capabilities with their own status. GA: Web Search Tool (2026-06) and the InvokeWebSearch API; Web Answer (us-east-1 only); Managed Knowledge Base (2026-06); Instances (2026-08); V2 (2026-09). Preview: managed session storage (since 2026-03); harness connections (2026-11); Strands Box, IAM for agents, cost visibility and fleet cost (all 2026-12). [V] DH, RECAP

### 2.2 Runtime
- Isolation: one microVM per session (own CPU, memory, filesystem), terminated and memory-sanitized when the session ends. [V] RHIW, SESS
- States: Active (sync request, command, or HealthyBusy work), Idle, Stopped (idle timeout, maxLifetime, StopRuntimeSession, failed health check). The ID stays valid until the runtime is deleted; the next invoke gets a new microVM, so unmounted state is lost. [V] SESS
- Your backend owns the user-to-session mapping. Pinning (V2 microVMs only, on by default) binds a session to the JWT sub+iss, or to the SigV4 `X-Amzn-Bedrock-AgentCore-Runtime-User-Id` header. V1 and Instances do not pin. [V] SESS
- Context keys (V2) `aws:AgentCoreRuntimeSourceSid` and `aws:AgentCoreRuntimeSourceArn` let one IAM policy scope each session (for example to an S3 prefix). Create SDK clients in the handler: import-time clients hold pre-snapshot credentials. [V] SESS
- Session IDs need 33+ characters. Calls made during provisioning or teardown return 409 `RetryableConflictException`; retry with backoff. [V] SESS, QUOTA
- V1 keeps a best-effort warm pool; when it is empty, cold start grows with image size. Create and update take seconds. V2 prepares the environment once, snapshots it, and restores the snapshot per instance. On V2, create and update take minutes and the health check must pass in time. V2 adds a build warmup hook (`hooksConfiguration`: a memory call, then a disk call), 10 GB images, pinning, context keys, FUSE and S3 mounts, 250 connections per session, and `OverheadLatency`. [V] RHIW, DH, QUOTA
- If `platformVersion` is omitted, new runtimes get V2 (V1 in GovCloud). Existing runtimes keep their version. [V] RHIW, DH; [V*] WN-V2DEF
- V2 resource configurations: `minimumMemoryInMiB` of 1024/2048/4096/8192 sets a baseline of 0.25/0.5/1/2 vCPU, with bursts to 4x (disk 10/10/16/32 GB). The baseline is billed until the session ends, plus usage above it, all at the lower committed rate. Without a configuration, a session gets 2 vCPU/8 GB at consumption pricing. Changes apply to new sessions only. [V] RHIW
- CPU: ARM64 (Graviton) by default; x86_64 on V2 via `cpuConfigurations`. The choice is immutable (recreate the runtime to change it), and images must match. [V] RHIW
- `lifecycleConfiguration`: `idleRuntimeSessionTimeout` defaults to 900 s and `maxLifetime` to 28,800 s. Range: 60-28,800 s on microVMs, 60-1,209,600 s on Instances; idle must be <= max. The idle timer resets on each invoke; the max timer starts at microVM creation and never resets. Termination can take up to 15 s. A session keeps the code version it started with. [V] LIFE
- Async: /ping returns `{"status":"HealthyBusy"}` to keep the session active. Set `time_of_last_update` only on a real status change, otherwise the idle timeout never fires. The SDK handles ping for you. [V] HTTPC
- Streaming: SSE from /invocations, or WebSocket /ws via `InvokeAgentRuntimeWithWebSocketStream` (since Dec 2025). WebSocket auth is SigV4 (headers or query params) or OAuth (browser JS clients since 2026-03). [V] HTTPC, RSC, DH

| Protocol | Port | Paths | Format | Session header |
|---|---|---|---|---|
| HTTP | 8080 | POST /invocations (JSON or SSE), /ws, GET /ping | REST JSON/SSE, WebSocket | X-Amzn-Bedrock-AgentCore-Runtime-Session-Id |
| MCP | 8000 | /mcp | JSON-RPC | Mcp-Session-Id (MCP 2026-07-28 also uses the X-Amzn header) |
| A2A | 9000 | POST / ; GET /.well-known/agent-card.json ; /ping | JSON-RPC 2.0 | X-Amzn-...-Session-Id (added by the platform) |
| AG-UI | 8080 | /invocations (SSE), /ws | event streams | X-Amzn-...-Session-Id |

- Sources: [V] RSC, HTTPC, A2AC, SESS, DH. Containers listen on host 0.0.0.0, and the image architecture must match the runtime. CLI `--protocol` values: HTTP, MCP, A2A, AGUI [V] CLIGH; the API enum was not read [U].
- MCP: stateful mode (elicitation, sampling, progress) since 2026-03, and MCP 2026-07-28 is supported. Implement GET /ping on MCP servers too. [V] DH
- `protocolConfiguration.port` and `.path` change the port and the POST path (/ws is fixed). Session endpoints (`allowedPorts`, 2026-10) expose extra HTTP, gRPC or WebSocket servers running in the session. Reserved ports: 1144, 1514, 1571, 2049, 4317-4318, 8443, 48620, 48640, 53530-53532. [V] HTTPC, RSC, DH
- Errors: 424 `RuntimeClientError` means your container returned a 4xx or 5xx. On HTTP, 402 is `ServiceQuotaExceededException` (A2A and AG-UI return 429). 429 is throttling. [V] HTTPC
- Deployment: container image in ECR (2 GB V1 / 10 GB V2, compressed) or zip in S3 (250 MB zipped, 750 MB unzipped, S3 Standard rates). Zip runtimes: Python (since 2025-11) `PYTHON_3_10` to `PYTHON_3_14`, Node.js (since 2026-04) `NODE_22`, both on Amazon Linux 2023. Python 3.10 and 3.11 were deprecated 2026-06-30, with updates blocked from 2026-08-31. CLI `add runtime` defaults to CodeZip, and a Dockerfile switches it to container. [V] QUOTA, DCDPY, DCDNODE, DCDRT, DH, PRICE, CLIGH
- Versions: create gives version 1 plus DEFAULT. Each update adds an immutable version, and DEFAULT follows it. `CreateAgentRuntimeEndpoint` pins a version; roll back by repointing. Endpoint states: CREATING, CREATE_FAILED, READY, UPDATING, UPDATE_FAILED. [V] RHIW
- Network: PUBLIC or VPC mode (since 2025-09). PrivateLink: control plane `com.amazonaws.region.bedrock-agentcore-control` (2026-03), data plane `com.amazonaws.region.bedrock-agentcore`. VPC egress since 2026-04. The GA blog says all services support VPC, PrivateLink, CloudFormation and tagging. [V] RHIW, DH; [V*] BLOG-PREV
- Condition keys: `bedrock-agentcore:Subnets` and `:SecurityGroups` (2026-01); `bedrock-agentcore:RuntimeAuthorizerType` and `aws:VpceOrgID` (2026-03). [V] DH
- Inbound auth: SigV4, or an OAuth 2.0 JWT authorizer (discovery URL, allowed audiences, allowed clients). A missing token gets 401 with WWW-Authenticate metadata; a SigV4 denial gets 403. To accept only calls from your gateway, use `aws:SourceArn` (SigV4) or `allowedWorkloadConfiguration` (JWT). [V] RHIW, HTTPC, DH
- Headers: before 2026-05, only `Authorization` and `X-Amzn-Bedrock-AgentCore-Runtime-Custom-*` passed through. Any allowlisted header now passes (DG + runtime-header-allowlist.html). [V] DH
- Endpoints: `bedrock-agentcore-control.<region>.amazonaws.com` [V] QUOTA and `bedrock-agentcore.<region>.amazonaws.com` [V] HTTPC.
- Storage:
  - Managed session storage (preview since 2026-03) survives stop and resume: 1 GB, kept 14 days, free in preview.
  - EFS and S3 Files access points (2026-05); PUBLIC mode on V2 went GA 2026-12.
  - `s3BucketMount` (V2) runs Mountpoint for S3; a `{runtimeSessionId}` prefix gives each session its own folder.
  - FUSE (V2).
  [V] DH, QUOTA, PRICE
- Commands: `InvokeAgentRuntimeCommand` (2026-03) runs a command in the session container and streams output over HTTP/2. `InvokeAgentRuntimeCommandShell` (2026-06) opens a WebSocket terminal. `StopRuntimeSession` (with `qualifier`) ends a session early. [V] DH, SESS, DCDPY
- Instances: AWS-managed EC2 in your account via a capacity provider (OS, instance types, network, storage). Sessions last up to 14 days, agents can share an instance, Savings Plans and ODCRs apply, and Linux runs on x86_64 or arm64. GA 2026-08 ([V*] WN-INST 2026-08-06), GovCloud 2026-11. Extras: G7 GPUs (`g7.2xlarge`-`g7.48xlarge`, RTX PRO 4500 Blackwell, drivers provided), nested KVM virtualization, and PRIVILEGED mode (1 agent per session vs 20 in STANDARD). `idleInstanceTimeout` 15 min and instance `maxLifetime` 8 h by default, each up to 14 days. Your EC2, EBS and VPC quotas apply. [V] DH, QUOTA; [V*] WN-G7
- Metrics: `ActiveSessionCount` (Service = Runtime, CodeInterpreter or Browser), `OverheadLatency` (V2), `CPUUsed-vCPUHours`, `MemoryUsed-GBHours`. Agents created since 2026-07-20 send spans to their own log group. [V] DH, RHIW
- Strands Box (preview 2026-12): a sandbox inside the session that checks every request against a policy; Gateway injects the credentials. Use template `agent-python-strands-box-container`; `--containment private-vpc` removes internet access. [V] DH, RECAP

### 2.3 Harness
- What it is: you declare the model, prompt, tools, skills, memory and limits, and AgentCore runs the loop (Strands Agents). Each session is stateful by default and runs in its own Runtime-backed microVM with a filesystem and shell. CloudTrail logs harness calls as `AWS::BedrockAgentCore::Runtime`. [V] HAR, HVR
- APIs: `CreateHarness`, `UpdateHarness` and `InvokeHarness` (streaming). CloudFormation types: `Harness` and `HarnessEndpoint`. [V] DH, HOPS, CFN
- Models: Bedrock, OpenAI, Gemini, LiteLLM, or any OpenAI-compatible endpoint (`apiBase`, 2026-09). You can switch provider mid-session without losing context. GA added Bedrock Mantle (OpenAI GPT-5.5 and GPT-5.4); Ergo arrived 2026-12-01. [V] HAR, DH; [V*] WN-ERGO
- Managed defaults (2026-11): the recommended model (Claude Opus 5 in commercial Regions), instructions, summarization on context overflow, prompt caching, and built-in planning, web, filesystem, offload and subagent tools. Defaults change over time, so pin the model, prompt, truncation and `allowedTools` if you need fixed behavior. [V] DH
- Tools: shell, `file_operations`, Gateway, remote MCP (IAM auth since 2026-11), Browser, Code Interpreter, inline functions. Connections (preview 2026-11) attach catalog MCP connectors (GitHub, Atlassian, Linear, PagerDuty, Stripe, Zapier, Tavily and others) through an admin-held credential. [V] HAR, HVR, DH
- Skills come from Git, S3 or the AWS-curated catalog; a filesystem source is not documented [U]. Memory is managed and on by default (short- and long-term, actor-scoped), or bring your own; up to 5 S3 Files or EFS mounts. The environment is the managed default or your own container, with up to 10 WebSocket shells per session (256 KB replay). [V] HAR, HVR, HOPS, DH
- Hooks (2026-09): before/after invocation and before/after tool call. A Lambda target can allow or deny; SNS and EventBridge targets only notify. [V] DH
- Limits: `maxIterations` 75, `timeoutSeconds` 3600, `maxTokens` unset, idle 900 s, maxLifetime 28,800 s. The first three can be overridden per invoke, and Step Functions can also override model, prompt and tools. Truncation: sliding_window, summarization or none. [V] HOPS, DH
- Versions are immutable with named endpoints; roll back by repointing. On V2, each endpoint gets its own snapshot build. There is no harness fee: you pay for Runtime, model, Memory, tools, Gateway and CloudWatch. Tags reach the managed Runtime and Memory only at creation. [V] HAR, RHIW, HOPS
- Status: preview 2026-04-22 in us-west-2, us-east-1, eu-central-1 and ap-southeast-2 [V*] WN-HPREV. GA 2026-06-17 "in all commercial Regions where AgentCore is available" [V] WN-HGA. GovCloud since 2026-08 [V] DH. The Region table now lists 15 commercial Regions plus GovCloud [V] REG.
- Harness vs Runtime: Harness is configuration only; on Runtime you own the loop. Pick Runtime for your own framework, bidirectional streaming, or graph and workflow patterns. Both offer isolation, VPC, IAM and OAuth, versions and endpoints, shells and filesystems. A harness exports to Strands code; a Claude Agent SDK export was "coming soon" at GA. [V] HVR, HAR, WN-HGA
- Adjacent Bedrock options (not AgentCore): Claude Managed Agents (preview, re:Invent 2026) and Bedrock Managed Agents for OpenAI (preview). [V] RECAP

### 2.4 Tooling
- AgentCore CLI: `npm install -g @aws/agentcore` (Node.js 20.12+, uv for Python templates). Commands: create, add, remove, build, deploy, dev (local run plus the Agent Inspector UI), invoke, status, logs, traces, export, eval, migrate. Resource groups (harness, runtime, memory, identity, gateway, payment) work outside a project, and every command accepts `--json`. [V] DEV, CLIGH, DH
- CLI history: preview 2026-02, GA v0.4.0 2026-03, v1.0.0 2026-10. v1 adds a thin CDK app on `@aws/agentcore-cdk` and turns Transaction Search on by default. Project files are `agentcore/agentcore.json`, `aws-targets.json` and `harness.yaml`. Templates include `agent-python-strands` (and -container), `a2a-python-strands`, `agui-python-strands`, `agent-typescript-strands` and `agent-python-strands-box-container`. Providers: Bedrock, Anthropic, OpenAI, OpenAI-compatible, Gemini, LiteLLM (Python only). [V] DH, DEV, CLIGH
- Starter Toolkit (Python `bedrock-agentcore-starter-toolkit`): the repo title says DEPRECATED, PyPI says it is no longer supported, and security bulletin 2026-127 recommends `@aws/agentcore` [V*] STK, SECB, https://pypi.org/project/bedrock-agentcore-starter-toolkit/0.3.14/. Uninstall it, because both tools install `agentcore` [V] CLIGH.
- SDKs:
  - Python `bedrock-agentcore` (github.com/aws/bedrock-agentcore-sdk-python): Runtime, Memory, Identity, Gateway, Policy, Evaluations, config bundles, Payments and tools.
  - TypeScript (github.com/aws/bedrock-agentcore-sdk-typescript): Runtime, Memory, Identity and tools.
  - Rust (crate `bedrock-agentcore`, 2026-12): Runtime and Identity.
  [V] DEV, DH, SAMPLES
- Python pattern: `from bedrock_agentcore.runtime import BedrockAgentCoreApp`; `app = BedrockAgentCoreApp()`; `@app.entrypoint` on a `(payload, context)` handler (sync or async; `context.session_id`); `app.run()`. [V] FW
- MCP server for coding assistants: `amazon-bedrock-agentcore-mcp-server` in awslabs/mcp (2026-04). It covers Runtime, Memory, Browser and Code Interpreter and works with Kiro, Claude Code and Cursor. An earlier transform/deploy server shipped in 2025-10. [V] DH, DEV
- CloudFormation has 27 `AWS::BedrockAgentCore::` types; Registry has none. [V] CFN
  - Compute and tools: Runtime, RuntimeEndpoint, CapacityProvider, Harness, HarnessEndpoint, BrowserCustom, BrowserProfile, CodeInterpreterCustom.
  - Memory, Gateway and Policy: Memory, Gateway, GatewayTarget, GatewayRule, GatewayRateLimit, Policy, PolicyEngine, ResourcePolicy.
  - Identity and Payments: WorkloadIdentity, ApiKeyCredentialProvider, OAuth2CredentialProvider, PaymentCredentialProvider, PaymentConnector, PaymentManager, ConsentPortal.
  - Evaluations: Evaluator, OnlineEvaluationConfig, Dataset, ConfigurationBundle.
- CDK: `aws-bedrockagentcore` L2 constructs are stable in aws-cdk-lib since v2.255.0 (2026-05); the Policy submodule is still alpha. [V] DH
- Terraform: hashicorp/aws provides `aws_bedrockagentcore_agent_runtime` and `aws_bedrockagentcore_agent_runtime_endpoint` (full resource list not read). There is also an `aws-ia/agentcore/aws` module. A `platform_version` feature request is open as issue 50244 (status [U]). [V*] TFREG, https://registry.terraform.io/modules/aws-ia/agentcore/aws/latest, https://github.com/hashicorp/terraform-provider-aws/issues/50244

### 2.5 Code Interpreter
- Runs Python, JavaScript and TypeScript (Node.js since 2026-03) with pre-installed libraries, plus shell and AWS CLI commands under an execution role. State persists within a session. [V] CI, CIRS, DH
- Use the System interpreter or a custom one (`CodeInterpreterCustom`). Network modes are Sandbox or Public [V] CIRS; VPC support is implied by VPC condition keys [V] DH. Custom root CA since 2026-03 [V] DH.
- Sessions default to 15 min and can run up to 8 h. One interpreter can host several sessions; stop them when you are done. [V] CI, CIRS
- Limits: 100 MB inline upload, 5 GB through S3; per session 10 GB disk and 2 vCPU/8 GB; 1,000 concurrent sessions. [V] CI, QUOTA
- Uses: data analysis, charts, CSV/Excel/JSON work, exact math. LangChain Deep Agents uses it as a sandbox (`langchain-agentcore-codeinterpreter`). [V] CI, DH

### 2.6 Browser
- Use the AWS managed browser (`aws.browser.v1`) or a custom one (adds recording, network settings and an execution role). Sessions default to 15 min, up to 8 h. [V] BR
- Agents drive it over WebSocket streams. The Automation stream handles navigate, click, fill and screenshot through Strands, Nova Act, Playwright or BrowserUse. Live View lets a human watch and take over. OS-level actions (2026-04, `InvokeBrowser`) add mouse, print dialogs, native alerts and shortcuts beyond Chrome DevTools Protocol. [V] BR, WHAT, DH, BRF
- Recording (custom browsers) captures DOM, actions, console and network events to your S3 bucket, with replay in the console. [V] BR
- Features: Web Bot Auth (preview since 2025-10; current status [U]). Proxies, profiles (cookies and localStorage, S3 storage billed from 2026-04-15) and Chrome extensions (2026-02). Chrome Enterprise policies (100+) and a custom root CA (2026-03). [V] DH, BRF, PRICE
- Limits per session: 1 vCPU/4 GB, 10 GB disk, 1 automation stream, 1 live-view stream, 10 extensions (10 MB each), 5 proxies. Per account: 1,000 concurrent sessions and 100 profiles (50 MB each). [V] QUOTA
- Whether the browser is Chromium is not stated on the pages read [U].

### 2.7 Pricing (PRICE, read 2026-12-21)
- The price table is rendered by JavaScript and did not appear in the fetch. The rates below come from the page's key details and worked examples. Only the Instances example names a Region (US East, N. Virginia); the Region for the other rates is [U].

| Service | Rule and rates | Tag |
|---|---|---|
| Runtime microVMs | Per second (1-s minimum) on actual CPU and memory, 128 MB minimum, overhead included. No CPU charge during I/O wait. Billed from microVM ready through idle until termination. V2 reclaims idle memory after 120 s. Example rates: $0.1276/vCPU-h and $0.0169/GB-h. Committed baseline rate is lower ([U] how much). Code in ECR, or S3 Standard for zips. Session storage free in preview | [V] PRICE, RHIW |
| Runtime Instances | EC2 from boot to stop (about 1-min minimum) plus a fee as a % of public On-Demand: 12% in the example, 7.8% for G-series incl. gr6. Example: c7g.2xlarge, 3 h at $0.289/h = $0.867 + $0.104 fee. EC2 discounts don't reduce the fee. EBS bills even while stopped | [V] PRICE |
| Harness | No separate charge | [V] HAR, HOPS |
| Browser, Code Interpreter | Active CPU plus peak memory per second; examples use $0.0895/vCPU-h and $0.00945/GB-h | [V] PRICE |
| Gateway | $0.005 per 1K InvokeTool or list calls; $0.025 per 1K searches; $0.02 per 100 indexed tools per month; VPC egress $0.006/GB; rate limits free | [V] PRICE |
| Web Search, Web Answer | 5,000 free queries per month (org-wide, not GovCloud), then $7 per 1K; Web Answer $10 per 1K calls | [V] PRICE, DH |
| Identity | Free through Runtime or Gateway; otherwise $0.010 per 1K token or API-key requests | [V] PRICE |
| Memory | STM ingest $1.00/GB, retrieval $0.20/GB (each event billed at 12-64 KB), storage $0.10 per GB-month. LTM $0.75 per 1K records per month built-in, $0.25 with override (plus model cost). LTM retrieval $0.50 per 1K | [V] PRICE |
| Policy | $0.025 per 1K authorization requests. NL authoring example: $0.13 per 1K input tokens (the example says 10K tokens but computes 20K). Guardrails at Bedrock rates | [V] PRICE |
| Observability | CloudWatch rates (example: spans $0.35/GB, event logs $0.50/GB) | [V] PRICE |
| Evaluations | $0.50 per 1K orchestration tasks (1 per evaluator per job). Built-in evaluators add tokens: one example uses $0.20/$1.00 per 1M in/out, another $1.80/$9.00; the 10x re:Invent 2026 cut may explain the gap. Failed runs are free | [V] PRICE, RECAP |
| Optimization | Insights and Recommendations free; experiments billed at the underlying service rates | [V] PRICE |
| Registry | Free monthly: 5K records, 1M Search calls, 2M Get+List calls. Then $0.40 per 1K records, $0.020 per 1K Search, $0.004 per 1K Get/List | [V] PRICE |
| Payments | Agentic commerce: no AgentCore fee. Micropayments: the wallet provider's per-operation fee (Coinbase: CreateInstrument and ProcessPayment are 1 op each; Privy: CreateInstrument free). Example: $0.005 per op | [V] PRICE |

- Worked examples (monthly totals), all [V] PRICE:
  - Runtime support agent: 1M sessions of 10 min with 90% I/O wait, $0.006703 per session, $6,703 total.
  - Instances $971.04. Browser $1,226.67. Code Interpreter $109.40.
  - Web search $1,368 with the free tier ($1,403 without). Gateway $2,250.04.
  - Policy $12.50. Identity $1.50. Memory $18.97. Observability $6.50. Evaluations $53.25. Optimization $92.10.
  - Registry $1.80, then $66.80. Payments $1,351, then $3,600.
- New AWS customers get up to $200 in Free Tier credits. [V] PRICE

### 2.8 Regions (REG, read 2026-12-21; Region codes mapped from names)
- Runtime microVMs V1 runs in 21 commercial Regions plus GovCloud: us-east-1, us-east-2, us-west-1, us-west-2, ca-central-1, sa-east-1, eu-central-1, eu-west-1, eu-west-2, eu-west-3, eu-south-1, eu-south-2, eu-north-1, ap-south-1, ap-south-2, ap-southeast-1, ap-southeast-2, ap-southeast-5, ap-southeast-7, ap-northeast-1, ap-northeast-2. [V] REG
- V2 ARM64 uses the V1 list minus us-west-1 and ap-south-2, plus both China Regions, and is not in GovCloud. V2 x86_64 drops eu-south-1, eu-south-2, eu-north-1, ap-southeast-5 and ap-southeast-7 from that list. [V] REG
- Harness and Memory run in 15 commercial Regions plus GovCloud: us-east-1, us-east-2, us-west-2, eu-central-1, eu-west-1, eu-west-2, eu-west-3, eu-north-1, ap-south-1, ap-southeast-1, ap-southeast-2, ap-northeast-1, ap-northeast-2, ca-central-1, sa-east-1. Instances use the same list with us-west-1 added and sa-east-1 removed. [V] REG
- Gateway, Identity, built-in tools and Observability run in all 24 Regions, including China and GovCloud. Policy and Evaluations run in 21 commercial Regions plus GovCloud. Optimization runs in the 21 commercial Regions only. [V] REG
- GA (2025-10) covered 9 Regions: us-east-1, us-east-2, us-west-2, eu-central-1, eu-west-1, ap-south-1, ap-southeast-1, ap-southeast-2, ap-northeast-1. GovCloud GA followed in 2026-05. [V] DH

### 2.9 Quotas
- Harness has no quotas of its own; Runtime quotas apply. [V] QUOTA
- Since 2026-08, Runtime rate quotas are per account and shared: one data-plane quota of 1,000 TPS covers Invoke*, Command*, StopRuntimeSession, GetAgentCard and similar calls. Before that, the limits were per agent (25 TPS, then 200 TPS). [V] QUOTA, DH
- A cross-account invocation counts against the quota of the account that owns the runtime. [V] QUOTA
- The General Reference endpoints/quotas page was not fetched [U]; the endpoints listed come from the developer guide.

### 2.10 Frameworks and model providers on Runtime
- Frameworks named in the docs: custom code, CrewAI, LangGraph, LlamaIndex, Google ADK, OpenAI Agents SDK and Strands. Models in or outside Bedrock: OpenAI, Gemini, Claude, Nova, Llama and Mistral. Protocols: MCP and A2A. [V] WHAT
- Code examples exist for Strands, LangGraph, Google ADK and OpenAI Agents SDK (full code in samples 03-integrations/agentic-frameworks). [V] FW
- CLI scaffolds: Strands, LangChain/LangGraph, Google ADK and OpenAI Agents; AutoGen was also listed in the preview. [V] DH
- Claude Agent SDK is not in the Runtime docs read [U]. It is supported by Evaluations (2026-07) and is a planned harness export target. [V] DH, WN-HGA
- Partner integrations: LangChain Deep Agents (Code Interpreter) and CopilotKit (AG-UI). Memory works with LangGraph, LangChain, Strands and LlamaIndex. [V] DH, WHAT

---

## 3. Numbers, limits, defaults and prices (verified values only)
| Fact | Value | Source | Date checked |
|---|---|---|---|
| Runtime idle timeout default | 900 s (15 min) | LIFE | 2026-12-21 |
| Runtime maxLifetime default | 28,800 s (8 h) | LIFE | 2026-12-21 |
| Lifecycle range | 60-28,800 s on microVMs; 60-1,209,600 s (14 d) on Instances | LIFE | 2026-12-21 |
| Max payload | 100 MB | QUOTA | 2026-12-21 |
| Sync request timeout | 15 min | QUOTA | 2026-12-21 |
| Streaming chunk / max stream | 10 MB / 60 min | QUOTA | 2026-12-21 |
| Async job max | 8 h microVMs; 14 d Instances | QUOTA | 2026-12-21 |
| WebSocket frame / rate | 64 KB / 250 fps | QUOTA | 2026-12-21 |
| Connections per session (V2) | 150 + 50 per vCPU (250 at 2 vCPU) | QUOTA | 2026-12-21 |
| Data plane rate | 1,000 TPS per account, shared, adjustable | QUOTA | 2026-12-21 |
| New session rate | 25 TPS per account | QUOTA | 2026-12-21 |
| Control plane mutate / Get / List | 50 / 150 / 25 TPS | QUOTA | 2026-12-21 |
| Active session workloads | 5,000 (us-east-1, us-west-2); 2,500 elsewhere | QUOTA | 2026-12-21 |
| Agents / versions / endpoints | 1,000 / 1,000 per agent / 10 per agent | QUOTA | 2026-12-21 |
| Image size (compressed) | 2 GB V1; 10 GB V2 | QUOTA | 2026-12-21 |
| Zip package | 250 MB zipped; 750 MB unzipped | QUOTA | 2026-12-21 |
| Session hardware | 2 vCPU/8 GB default; up to 8 vCPU/32 GB (V2 resource config) | QUOTA, RHIW | 2026-12-21 |
| Env vars | 4 KB per agent | QUOTA | 2026-12-21 |
| Session ID min length | 33 chars | QUOTA, SESS | 2026-12-21 |
| InvokeAgentRuntimeCommand | 1 B-64 KB command; up to 100 MB output; 1-3600 s timeout (default 300) | QUOTA | 2026-12-21 |
| Command shell | 1 h; 64 KB frames; 10 shells; 256 KB buffer | QUOTA | 2026-12-21 |
| Session storage | 1 GB per session; about 50 MB metadata; 14-d retention | QUOTA, DH | 2026-12-21 |
| Agents per capacity-provider session | 20 STANDARD; 1 PRIVILEGED | QUOTA | 2026-12-21 |
| Harness maxIterations / timeoutSeconds | 75 / 3600 s | HOPS | 2026-12-21 |
| Code Interpreter session | 15 min default, up to 8 h; 2 vCPU/8 GB; 10 GB disk | CI, QUOTA | 2026-12-21 |
| Code Interpreter file size | 100 MB inline; 5 GB via S3 | CI | 2026-12-21 |
| Browser session | 15 min default, up to 8 h; 1 vCPU/4 GB; 10 GB disk | BR, QUOTA | 2026-12-21 |
| Browser / CI concurrent sessions | 1,000 each | QUOTA | 2026-12-21 |
| Gateway targets / tools per target | 100 / 1,000 | QUOTA | 2026-12-21 |
| Gateway tool-call rate | 2,000 TPS per gateway and per account (was 200) | QUOTA, DH | 2026-12-21 |
| Gateway timeout / payload | 15 min / 6 MB | QUOTA | 2026-12-21 |
| Memory resources / strategies | 150 per Region / 6 per memory | QUOTA | 2026-12-21 |
| Memory event expiry | 7-365 days | QUOTA | 2026-12-21 |
| LTM extraction | 150,000 tokens per minute | QUOTA | 2026-12-21 |
| V2 P75 cold start (AWS test) | 1.9-2.0 s (200 MB-2 GB) vs 5.4-30 s on V1 | WN-V2 | 2026-12-21 |
| Runtime example rates | $0.1276/vCPU-h; $0.0169/GB-h | PRICE | 2026-12-21 |
| Browser/CI example rates | $0.0895/vCPU-h; $0.00945/GB-h | PRICE | 2026-12-21 |
| Minimum billing | 1 s; 128 MB memory | PRICE | 2026-12-21 |
| V2 idle memory reclaim | after 120 s | PRICE | 2026-12-21 |
| Instances fee | 12% (example); 7.8% G-series | PRICE | 2026-12-21 |
| Gateway prices | $0.005 per 1K calls; $0.025 per 1K searches; $0.02 per 100 tools indexed | PRICE | 2026-12-21 |
| Web Search | 5,000 free per month, then $7 per 1K | PRICE | 2026-12-21 |
| Policy / Identity | $0.025 per 1K authorizations / $0.010 per 1K token requests | PRICE | 2026-12-21 |

---

## 4. Launch timeline
| Date | What | Source |
|---|---|---|
| 2025-07-16 | Preview: Runtime, Memory, Gateway, Identity, Code Interpreter, Browser, Observability | [V*] WN-PREV, BLOG-PREV; list [S] https://hidekazu-konishi.com/entry/aws_history_and_timeline_amazon_bedrock_agentcore.html |
| 2025-09 | Runtime and Memory VPC; tagging; CloudFormation | [V] DH |
| 2025-10-13 | GA in 9 Regions; Web Bot Auth preview; MCP Gateway targets; AgentCore MCP server | [V] DH; [V*] WN-GA |
| 2025-11 | Direct code deployment (Python zip) | [V] DH |
| 2025-12-02 (re:Invent 2025) | Policy preview, Evaluations preview, episodic memory, WebSocket bidirectional streaming | [V] DH; [V*] BLOG-RI25 |
| 2026-01 | Runtime and tools in 5 more Regions; VPC condition keys | [V] DH |
| 2026-02 | CLI preview; Browser proxies, profiles and extensions; ISO, CSA STAR | [V] DH |
| 2026-03 | Evaluations GA; Policy GA; CLI GA v0.4.0; InvokeAgentRuntimeCommand; AG-UI; stateful MCP; Python 3.14; session storage preview; Code Interpreter Node.js; control-plane PrivateLink | [V] DH |
| 2026-04-22 | Harness preview (4 Regions); Registry preview; Node.js zip; VPC egress; OBO; Sao Paulo; MCP server in awslabs/mcp; Browser OS actions | [V] DH; [V*] WN-HPREV |
| 2026-05 | CDK L2 stable (v2.255.0); GovCloud GA; Payments preview; EFS and S3 Files mounts; header passthrough | [V] DH |
| 2026-06-17 | Harness GA; Runtime shells; quotas raised; Web Search GA; Recommendations, batch eval and A/B GA; Managed KB GA; SOC 1/2/3 | [V] DH, WN-HGA |
| 2026-07 | Spans in the agent's own log group; ActiveSessionCount | [V] DH |
| 2026-08-06 | Instances GA; account-level Runtime quotas; Registry GA; harness in GovCloud; Gateway rate limits | [V] DH; [V*] WN-INST |
| 2026-09 | Next-gen Runtime (V2) in 5 Regions; harness shells, hooks and OpenAI-compatible endpoints | [V] WN-V2, DH |
| 2026-10 | CLI v1.0.0; session endpoints; configurable port and path; FUSE; session context keys | [V] DH |
| 2026-11 | V2 in 14 more Regions; 10 GB images; warmup hook; resource configs; x86_64; G7 (2026-11-20); nested virtualization; S3 mount; harness managed defaults and connections; Gateway 2,000 TPS; V2 becomes the default | [V] DH; [V*] WN-G7, WN-V2DEF |
| 2026-12-01 (re:Invent, Nov 30-Dec 4) | Cost visibility (preview); fleet cost (preview); Strands Box (preview); IAM for agents (preview); third-party guardrails; Ergo in harness; Evaluations price cuts; Rust SDK; PUBLIC-mode EFS and S3 Files GA | [V] DH, RECAP; [V*] WN-COST, WN-ERGO; dates [S] https://www.infoq.com/news/2026/12/aws-reinvent-2026-highlights/ |

---

## 5. Misconceptions and gotchas
- "Sessions max out at 8 h": true only for microVMs; Instances allow 14 days. [V] QUOTA
- "State survives idle": after the idle timeout or maxLifetime the microVM is destroyed, and the same ID gets a fresh one. Keep state in session storage, EFS, S3 Files or Memory. [V] SESS
- "HealthyBusy pings are harmless": a `time_of_last_update` that advances on every ping disables the idle timeout, so sessions run to maxLifetime, adding cost and using up quota. [V] HTTPC
- "ARM64 only": x86_64 is available on V2 in 14 commercial Regions. The choice is immutable. [V] RHIW, DH
- "Updates are instant": on V2, create and update take minutes, and calls made before READY return ConflictException. [V] RHIW
- V2 snapshots freeze import-time objects, such as SDK clients holding pre-session credentials. Create clients in the handler and put initialization in the warmup hook. [V] SESS, RHIW
- Platform V1/V2 (how sessions start) is not the same as runtime version 1, 2, ... (configuration history). [V] RHIW
- "DEFAULT is prod": DEFAULT moves on every update, so pin prod to a custom endpoint. Running sessions keep their old code. [V] RHIW, LIFE
- "AgentCore prevents session hijack": only V2 microVMs pin sessions, and SigV4 callers must send the User-Id header. Your backend still maps users to sessions. [V] SESS
- "A2A calls hit the agent card": invocations are POST / on port 9000; the card is a separate GET. [V] A2AC
- "Use `agentcore configure/launch`": that is the deprecated toolkit. Use `@aws/agentcore`. The `bedrock-agentcore` Python SDK is still supported. [V] CLIGH, SAMPLES
- "Harness is free": there is no harness fee, but Runtime, the model, Memory (on by default), tools and CloudWatch all bill, and tool definitions add input tokens. [V] HOPS
- "Harness defaults are fixed": managed defaults, including the model, change over time. Pin them. [V] DH
- "Harness runs in every AgentCore Region": six commercial Regions have Runtime but no Harness. [V] REG
- "Runtime costs $0.0895/vCPU-h": the current Runtime example uses $0.1276/vCPU-h and $0.0169/GB-h, and memory bills while idle. Check the live table. [V] PRICE
- "Invoke quota is per agent": since 2026-08 it is 1,000 TPS per account, shared, plus 25 TPS for new sessions. [V] QUOTA, DH
- "Identity costs extra": it is free through Runtime or Gateway. [V] PRICE
- "402 means payment": on HTTP, 402 is ServiceQuotaExceededException. 424 means your container returned an error. [V] HTTPC

---

## 6. Likely questions from a startup CTO or SA
- Q: What does an agent that mostly waits on the model cost? A: CPU bills only while used and memory per second; V2 reclaims memory idle for 120 s. AWS's example comes to about $0.0067 per 10-minute session. [V] PRICE
- Q: Do we need containers? A: No. Deploy a zip (Python 3.10-3.14, Node 22) or a container (up to 10 GB on V2); Harness needs no code. [V] DCDRT, QUOTA, HAR
- Q: Can we use OpenAI or Gemini models? A: Yes, on Runtime and on Harness. [V] WHAT, HAR
- Q: How are tenants isolated? A: One microVM per session. V2 also pins sessions to users, and context keys scope IAM per session. [V] SESS
- Q: Can it run on private networks? A: Yes: VPC mode, PrivateLink and VPC egress. [V] DH
- Q: We need GPUs, long jobs or Android emulators. A: Use Instances: G7 GPUs, 14-day sessions, nested virtualization. [V] DH
- Q: What is the default scale? A: 5,000 active sessions (us-east-1, us-west-2), 25 new sessions per second, 1,000 TPS. All three are adjustable. [V] QUOTA
- Q: How much lock-in? A: Runtime accepts any framework and speaks MCP, A2A and AG-UI, and a harness exports to Strands code. [V] WHAT, HAR
- Q: Which IaC tools work? A: CloudFormation (27 types), CDK (stable), Terraform, or the CLI's CDK app. [V] CFN, DH; [V*] TFREG
- Q: Harness or Runtime? A: Harness for a standard agent loop. Runtime for your own framework, graph flows or WebSocket streaming. [V] HVR
- Q: How do we see cost per agent? A: Observability cost visibility and Registry fleet cost (both preview), or harness tags in Cost Explorer. [V] RECAP, HOPS
- Q: Which compliance programs cover it? A: SOC 1/2/3, ISO and CSA STAR, plus a GovCloud Region. HIPAA was not checked [U]. [V] DH

---

## 7. Visual and animation ideas (steps in order)
1. Runtime V2 session with billing meters: (1) invoke with a new session ID; (2) snapshot restored, CPU and memory meters start; (3) LLM wait, CPU meter stops; (4) 120 s idle, memory reclaimed; (5) 15 min idle timeout, microVM terminated and memory sanitized; (6) re-invoke with the same ID gets a new microVM, only mounted storage persists.
2. Async work: (1) invoke returns a job ID, background thread starts; (2) /ping says HealthyBusy, session stays alive up to 8 h; (3) work ends, /ping says Healthy, idle timer starts. Side panel: the `time_of_last_update` anti-pattern that never idles out.
3. Versions and endpoints: (1) create gives version 1 and DEFAULT; (2) update gives version 2 and DEFAULT moves; (3) prod endpoint stays on version 1; (4) promote prod, then roll back. Running sessions keep their code.
4. Cold start: V1 warm pool, pool empty, cold pull; V2 build, warmup hook, snapshot, about 2 s restore at any image size.
5. Protocol switchboard: one runtime ARN, four contracts (port, path, session header).
6. Inbound auth: JWT token, authorizer (discovery URL, audience, client), session pinned to sub+iss; SigV4 with the User-Id header; 401 and 403 branches.
7. Harness: (1) harness.yaml and CreateHarness create a managed Runtime and Memory; (2) InvokeHarness loops over model, tools (shell, files, Gateway, MCP, Browser, Code Interpreter) and hooks; (3) results stream until maxIterations, timeout or maxTokens; (4) versions, then export to Strands.
8. Instances: (1) capacity provider launches EC2 in the customer account; (2) several agents share one instance; (3) a 14-day session runs; (4) meter shows EC2 price plus a 12% fee (7.8% on GPU).
9. Browser: (1) StartBrowserSession; (2) automation stream (Playwright or Nova Act) alongside Live View; (3) a human takes over; (4) recording lands in S3 and replays in the console.
10. Code Interpreter: (1) start a session; (2) upload a CSV (100 MB inline or 5 GB via S3); (3) executeCode streams results; (4) draw a chart, then stop the session.

---

## 8. Hands-on
- SAMPLES (awslabs/agentcore-samples): getting-started with CLI v1 (Python, TS), per-service features, end-to-end apps, integrations (IdPs, observability, AG-UI), IaC (CFN, CDK, Terraform), blueprints. Some older samples still use the Starter Toolkit. Toolkit migration guide: SAMPLES + /blob/main/MIGRATION.md [V*]. [V]
- CLIGH quick start: create, add harness, deploy, invoke. [V]
- Doc tutorials (DG + page): runtime-get-started-cli, harness-get-started, runtime-get-started-websocket, runtime-mcp, runtime-a2a, runtime-get-started-command-shell, runtime-get-started-box (Strands Box), runtime-v2-optimize, runtime-instances-how-it-works, plus DCDPY and DCDNODE. [V] (linked from pages read)
- Workshops "Getting started with Amazon Bedrock AgentCore" and "Diving Deep into Bedrock AgentCore", linked from SAMPLES (names [V], URLs [U]).
- AgentCore MCP server: https://github.com/awslabs/mcp/blob/main/src/amazon-bedrock-agentcore-mcp-server/README.md [V link in DH]. Terraform harness sample: https://github.com/aws-samples/sample-agentcore-harness-agent-terraform [V*]
- Blogs [V*]: harness GA (2026-06-18) https://aws.amazon.com/blogs/machine-learning/amazon-bedrock-agentcore-harness-is-now-generally-available-go-from-idea-to-production-grade-agent-in-minutes/ ; Instances https://aws.amazon.com/blogs/aws/runtime-instances-persistent-compute-for-production-ai-agents-on-amazon-bedrock-agentcore/ ; multi-agent music pipeline https://aws.amazon.com/blogs/machine-learning/build-a-multi-agent-music-production-pipeline-on-amazon-bedrock-agentcore-runtime-instances/

---

## 9. Open questions and unverified items
1. Live price table: it is rendered by JavaScript, so it was missing from the full fetch, and a web search did not find it either. Unknown [U]: rates by Region, V1 vs V2 consumption rates (is $0.1276/$0.0169 the V2 rate?), the committed-baseline rate, and the Instances fee for non-G families.
2. Pricing-page inconsistencies: the Policy NL-authoring token count and the two different Evaluations token rates. [V]
3. When V2 became the default: the What's New URL is 2026/11, but DH files the change under December 2026. [V both]
4. `serverProtocol` API enum values. Only the CLI `--protocol` values were verified. [U]
5. Current status of Web Bot Auth and Optimization Insights, and whether the browser engine is Chromium. [U]
6. Harness "filesystem" skill source; Claude Agent SDK on Runtime; the TypeScript SDK npm package name. [U]
7. Not checked: the General Reference endpoints page, HIPAA, full Terraform resource coverage, and the status of `platform_version` support. [U]
8. Name of the Code Interpreter VPC network mode. CIRS lists only Sandbox and Public. [U]
9. The Harness GA notice says "all commercial AgentCore Regions", but REG now lacks Harness in 6 commercial Regions. Recheck before teaching. [V both]
10. Exact Payments GA date; only an AWS blog snippet ("since August") was found. [V*]
