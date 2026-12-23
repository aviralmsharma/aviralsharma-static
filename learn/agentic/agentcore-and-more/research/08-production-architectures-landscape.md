# 08 - Multi-agent systems in production: reliability, evals, cost, frontends, reference architectures, customers, competitors

Research for "AgentCore and more" (L100 -> L400). Checked 2026-12-21. Read-only web research; no AWS APIs called.

Tags: [V] = read today on a primary source. [S] = secondary source only. [U] = not verified (what was tried is stated).
Source IDs: P = full page read today. Q = primary-source text read today as a search or docs-index excerpt (re-open before quoting exact numbers). X = secondary.

## Source key

- P1 https://aws.amazon.com/bedrock/agentcore/pricing/
- P2 https://aws.amazon.com/about-aws/whats-new/2025/12/lambda-durable-multi-step-applications-ai-workflows/
- P3 https://aws.amazon.com/about-aws/whats-new/2026/03/agentcore-evaluations-generally-available/
- P4 https://aws.amazon.com/about-aws/whats-new/2026/12/agentcore-agent-fleet-cost-visibility/
- P5 https://docs.aws.amazon.com/bedrock/latest/userguide/service-tiers-inference.html
- P6 https://aws.amazon.com/blogs/machine-learning/reinvent-2026-recap-control-ai-costs-and-govern-agent-fleets-with-amazon-bedrock-agentcore-and-strands/
- P7 https://aws.amazon.com/about-aws/whats-new/2026/09/new-agentcore-runtime-generally-available/
- P8 https://opentelemetry.io/docs/specs/semconv/gen-ai/
- P9 https://github.com/open-telemetry/semantic-conventions-genai
- P10 https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/client-inference.md
- P11 https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agent-runtime-versioning.html
- P12 https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-how-it-works.html
- P13 https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/bedrock-agentcore-limits.html
- P14 https://aws.amazon.com/blogs/machine-learning/securely-launch-and-scale-your-agents-and-tools-on-amazon-bedrock-agentcore-runtime/
- P15 https://aws.amazon.com/blogs/machine-learning/four-amazon-bedrock-inference-choices-that-affect-cost/
- P16 https://aws.amazon.com/blogs/machine-learning/optimizing-cost-and-latency-with-amazon-bedrock-prompt-caching/
- P17 https://docs.aws.amazon.com/solutions/multi-agent-orchestration-on-aws/
- P18 https://aws.amazon.com/blogs/machine-learning/shared-infrastructure-isolated-tenants-pool-model-multi-tenancy-with-amazon-bedrock-agentcore/
- P19 https://github.com/awslabs/amazon-bedrock-agentcore-samples (now awslabs/agentcore-samples)
- P20 https://aws.amazon.com/solutions/case-studies/cox-auto-case-study/
- Q2 https://aws.amazon.com/about-aws/whats-new/2026/11/lambda-durable-microvm/
- Q3 https://aws.amazon.com/about-aws/whats-new/2026/11/lambda-durable-pause-delete/
- Q4 https://aws.amazon.com/about-aws/whats-new/2026/07/aws-lambda-durable-custom-sdk/
- Q5 https://aws.amazon.com/about-aws/whats-new/2026/10/aws-lambda-durable-gen-limit-increase/
- Q6 https://aws.amazon.com/about-aws/whats-new/2026/10/aws-lambda-durable-go-sdk-support/
- Q7 https://aws.amazon.com/blogs/aws/amazon-bedrock-agentcore-adds-quality-evaluations-and-policy-controls-for-deploying-trusted-ai-agents/
- Q8 https://aws.amazon.com/blogs/machine-learning/evaluate-any-agent-framework-with-amazon-bedrock-agentcore-evaluations/
- Q9 https://aws.amazon.com/blogs/machine-learning/automated-agent-evaluation-with-amazon-bedrock-agentcore-and-github-actions/
- Q10 https://aws.amazon.com/about-aws/whats-new/2026/12/agentcore-policy-3-p-guardrails/
- Q11 https://aws.amazon.com/about-aws/whats-new/2026/06/amazon-bedrock-agentcore-harness-generally-available/
- Q12 https://aws.amazon.com/blogs/machine-learning/amazon-bedrock-agentcore-harness-adds-strands-harness-defaults-built-in-tools-and-lifecycle-hooks/
- Q13 https://aws.amazon.com/about-aws/whats-new/2026/04/agentcore-new-features-to-build-agents-faster/
- Q14 https://aws.amazon.com/about-aws/whats-new/2026/11/new-agentcore-runtime-default/
- Q15 https://aws.amazon.com/about-aws/whats-new/2025/11/amazon-bedrock-priority-flex-inference-service-tiers/
- Q16 https://aws.amazon.com/bedrock/service-tiers/
- Q17 https://strandsagents.com/docs/user-guide/evals-sdk/ (and quickstart, trajectory_evaluator pages)
- Q18 https://strandsagents.com/blog/framework-agnostic-evaluation-strands-evals/
- Q19 https://aws.amazon.com/about-aws/whats-new/2026/03/amazon-bedrock-agentcore-runtime-ag-ui-protocol/
- Q20 https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/runtime-agui.html
- Q21 https://github.com/aws-samples/sample-nova-sonic-websocket-agentcore
- Q22 https://github.com/aws-samples/sample-vonage-serverless-sonic
- Q23 https://docs.aws.amazon.com/solutions/voice-ai-in-app-ordering-using-amazon-bedrock-agentcore/
- Q24 https://docs.aws.amazon.com/guidance/latest/agentic-vehicle-experience-on-aws/connect-channels.html
- Q25 https://aws.amazon.com/blogs/aws/build-reliable-ai-agents-for-ui-workflow-automation-with-amazon-nova-act-now-generally-available/
- Q26 https://aws.amazon.com/blogs/machine-learning/amazon-nova-act-is-now-hipaa-eligible/
- Q27 https://aws.amazon.com/blogs/machine-learning/agentic-qa-automation-using-amazon-bedrock-agentcore-browser-and-amazon-nova-act/
- Q28 https://github.com/awslabs/agentcore-samples/blob/main/02-use-cases/01-conversational-agents/SRE-agent/README.md
- Q29 https://aws.amazon.com/blogs/machine-learning/running-deep-research-ai-agents-on-amazon-bedrock-agentcore/
- Q30 https://aws.amazon.com/blogs/machine-learning/build-context-rich-research-agents-with-deep-agents-and-bedrock-agentcore/
- Q31 https://docs.aws.amazon.com/solutions/building-a-data-analyst-agent-using-amazon-bedrock-agentcore/ and https://github.com/aws-solutions-library-samples/guidance-for-agentic-data-analyst-using-amazon-bedrock-agentcore-on-aws
- Q32 https://github.com/aws-samples/sample-amazon-bedrock-agentcore-coding-agents
- Q33 https://github.com/aws-samples/sample-autonomous-cloud-coding-agents
- Q34 https://aws.amazon.com/blogs/machine-learning/extend-claude-code-to-remote-sessions-on-amazon-bedrock-agentcore-with-security-controls/
- Q35 https://docs.aws.amazon.com/pdfs/prescriptive-guidance/latest/agentic-ai-multitenant/agentic-ai-multitenant.pdf
- Q36 https://aws.amazon.com/blogs/security/secure-multi-tenant-ai-agents-with-amazon-bedrock-agentcore-resource-based-policies/
- Q37 https://aws.amazon.com/solutions/case-studies/richdataco-case-study/
- Q38 https://aws.amazon.com/solutions/case-studies/bnbchain/
- Q39 https://aws.amazon.com/solutions/case-studies/omnichat/
- Q40 https://aws.amazon.com/blogs/machine-learning/evaluating-ai-agents-a-production-blueprint-with-strands-and-agentcore/
- Q41 https://aws.amazon.com/blogs/machine-learning/multi-agent-social-intelligence-with-strands-agents-and-amazon-bedrock/
- Q42 https://aws.amazon.com/about-aws/whats-new/2025/07/ai-agents-tools-aws-marketplace/
- Q43 https://aws.amazon.com/blogs/apn/aws-partner-guide-to-ai-agents-and-tools-in-aws-marketplace/
- Q44 https://aws.amazon.com/startups/credits/
- Q45 https://aws.amazon.com/aws-startups/learn/aws-generative-ai-accelerator-seeks-the-next-generation-of-global-ai-leaders/
- Q46 https://aws.amazon.com/aws-startups/learn/aws-announces-21-startups-selected-for-the-aws-generative-ai-accelerator/
- Q47 https://cloud.google.com/blog/products/ai-machine-learning/the-new-gemini-enterprise-one-platform-for-agent-development
- Q48 https://learn.microsoft.com/en-us/azure/foundry/agents/overview
- Q49 https://devblogs.microsoft.com/foundry/whats-new-in-microsoft-foundry-mar-2026/
- Q50 https://devblogs.microsoft.com/foundry/whats-new-in-microsoft-foundry-july-august-2026/
- Q51 https://techcommunity.microsoft.com/blog/azuredevcommunityblog/from-build-to-run-to-distribute-autonomous-agents-with-microsoft-foundry-agent-s/4541930
- Q52 https://openai.com/index/introducing-agentkit
- Q53 https://openai.com/agent-platform/
- Q54 https://docs-platform.crewai.com/platform/en/introduction, https://crewai.com/, https://docs.crewai.com/en/enterprise/features/a2a
- Q55 https://www.databricks.com/blog/agent-bricks-dais-2026 and https://docs.databricks.com/gcp/en/agents/concepts
- Q56 https://admin.salesforce.com/blog/2026/build-with-confidence-inside-the-new-agentforce-builder
- Q57 https://www.copilotkit.ai/blog/ag-ui-1.0 (CopilotKit owns the AG-UI protocol: vendor-primary)
- Q58 https://docs.copilotkit.ai/deploy/agentcore
- Q59 https://devblogs.microsoft.com/foundry/whats-new-in-microsoft-foundry-june-2026/
- Q61 https://aws.amazon.com/ai/generative-ai/nova/
- Q62 https://www.amazon.science/blog/amazon-nova-act-service
- Q63 https://aws.amazon.com/blogs/machine-learning/build-generative-ui-for-ai-agents-on-amazon-bedrock-agentcore-with-the-ag-ui-protocol/
- Q64 https://aws.amazon.com/blogs/security/securely-exposing-amazon-bedrock-agentcore-runtime/
- Q65 https://aws.amazon.com/about-aws/whats-new/2026/10/durablefunctions-govcloud/
- X1 https://dev.to/azena-ai/opentelemetrys-genai-semantic-conventions-are-not-stable-yet-heres-what-actually-shipped-in-2026-3mke
- X2 https://dev.to/shubhampalriwala/opentelemetry-genai-semantic-conventions-what-they-cover-their-status-in-2026-and-which-tools-4nhk
- X3 https://controlplane.com/blog/post/production-langchain-stack-cost (author: prices checked 2026-12-02)
- X4 https://www.pymnts.com/news/artificial-intelligence/2025/aws-unveils-ai-agent-marketplace-as-one-stop-shop-for-enterprise-deployment/
- X5 https://atlan.com/know/ai-agent/ai-agent-applications/what-is-agentforce-360/
- X6 https://dev.to/emree_demir/openai-agents-api-vs-responses-api-vs-agents-sdk-vs-agentkit-welches-fur-die-entwicklung-wahlen-40c8
- X7 https://www.bitslovers.com/bedrock-agentcore-ag-ui/
- X8 https://repost.aws/articles/ARRrnN9FMVRve7wI2svOTiRg/domain-2-operational-reliability
- X9 https://repost.aws/articles/ARdXsMauGTTyCublA_hjzksw/domain-4-cost-management
- X10 https://markaicode.com/pricing/langgraph-pricing-comparison/
- X11 https://dev.to/hassann/openai-agents-api-vs-responses-api-vs-agents-sdk-vs-agentkit-which-one-to-build-on-46d9
- X12 https://openobserve.ai/blog/opentelemetry-genai-semantic-conventions/

---

## 1. Summary

1. AgentCore Runtime has two compute types. microVMs are serverless and bill CPU and memory per second, with no CPU charge during I/O wait. Instances are AWS-managed EC2 in your account at the EC2 price plus a 12% management fee (7.8% for G-series GPU), with sessions up to 14 days. [V P1, P13]
2. The next-generation Runtime ("v2") arrived 2026-09-18 and is the default for new runtimes since 2026-11-12. It restores sessions from a snapshot (P75 cold start 1.9-2.0 s vs 5.4-30 s on v1) and reclaims memory after 120 s idle. [V P7, P1, Q14]
3. Official worked example: a support agent at 1M sessions/month costs $0.006703 per session in Runtime compute, $6,703/month. Model tokens are billed separately and usually dominate. [V P1]
4. Lambda durable functions launched 2025-12-02 (re:Invent 2025 week; the notes are correct). Steps checkpoint progress and waits suspend up to 1 year without compute charges. Since then: custom and Go SDKs, 30,000 operations per execution, 1 MB checkpoints, pause/resume, and MicroVM orchestration (2026-11-25). [V P2, Q2-Q6]
5. AgentCore Evaluations went GA 2026-03-31: 13 built-in evaluators, online and on-demand (CI/CD) modes, ground truth including expected tool sequences, and custom LLM or Lambda evaluators. Prices were cut 10x for built-in and 3x for custom evaluators on 2026-12-01. [V P3, P4]
6. The OpenTelemetry GenAI semantic conventions are still "Status: Development", not stable. They moved to their own repo (open-telemetry/semantic-conventions-genai), and span and metric names changed (gen_ai.client.inference). [V P8-P10]
7. Verified cost levers:
   - Prompt caching: reads cost 0.1x input, up to 90% input savings, no caching on batch.
   - Flex tier.
   - Smart routing (gated preview): 40-50% lower cost; Monday.com 57%.
   - Strands Stash tool-result offload.
   - Per-session cost visibility (preview).
   [V P5, P6, P15, P16]
8. Runtime serves HTTP/SSE, WebSocket bidirectional streaming, MCP, A2A and AG-UI (AG-UI since 2026-03-13). Voice samples use Nova 2 / 2.5 Sonic with the Strands BidiAgent over WebSocket. [V Q19-Q22]
9. Named AgentCore production users: Cox Automotive (17 agentic solutions in production), PGA TOUR (95% lower cost), RDC.AI, BNB Chain, Omnichat, Motorway, Thrad.ai. Monday.com is named for smart routing. [V P20, Q7, Q37-Q41, P6]
10. Common assumptions that are now wrong:
    - Vertex AI is now the Gemini Enterprise Agent Platform (2026-04-22).
    - Azure AI Foundry is now Microsoft Foundry.
    - OpenAI Agent Builder and Evals closed 2026-11-30.
    - The AgentCore Starter Toolkit is retired in favor of the AgentCore CLI.
    - The samples repo is now awslabs/agentcore-samples.
    [V Q47, Q48, Q52, P19]

---

## 2. Detailed findings

### 2.1 Reliability and operations

Session lifecycle and limits
- microVM: idle timeout 15 min default (idleRuntimeSessionTimeout, max 8 h); max session 8 h (maxLifetime). After termination, the same session ID gets a new microVM. [V P13]
- Instances: session idle and max lifetime up to 14 days; idle-instance timeout 15 min default; max instance lifetime 8 h default (up to 14 days); stopping one agent leaves the others on the instance running. [V P13]
- States are Active -> Idle -> Terminated. Termination follows 15 min of inactivity, 8 h, or failed health checks. Background work answers health pings with "HealthyBusy". State is purged at termination, so persist it in AgentCore Memory or your own store. [V P14]
- Runtime v2: one-time init snapshot restored per session; scale to zero; elastic memory; set platformVersion V2. Launch Regions: us-east-1, us-east-2, us-west-2, eu-west-1, ap-northeast-1. [V P7] Default for new runtimes since 2026-11-12. [V Q14] re:Invent 2026 added x86 support and S3 Files mounts for agents outside a VPC. [V P6]

Versioning, rollback, canary
- Every update creates an immutable version. The DEFAULT endpoint always follows the latest version. Named endpoints (dev/test/prod) move only through UpdateAgentRuntimeEndpoint. Roll back by pointing the endpoint at the previous version; updates cause no downtime. Endpoint states: CREATING, CREATE_FAILED, READY, UPDATING, UPDATE_FAILED. [V P11, P12]
- AgentCore optimization "Experiments" run offline batch evaluations or live A/B tests (pricing example: 10% of sessions for 2 weeks). [V P1]
- Weighted traffic split on a single endpoint: not found. [U - versioning docs searched] Teach canary as API-layer routing between two endpoints, or use Experiments.

Durable execution
- Lambda durable functions (2025-12-02): "steps" checkpoint, "waits" pause up to 1 year with no compute charge, automatic recovery; launch scope US East (Ohio), Python 3.13/3.14, Node.js 22/24; enable via API, console, CLI, CloudFormation, SAM, SDK or CDK. [V P2]
- Since launch: custom Durable Execution SDK (2026-07-28) [V Q4]; 30,000 ops per execution and 1 MB checkpoints, up from 3,000 and 256 KB (2026-10-13) [V Q5]; Go SDK GA with human/agent-in-the-loop callbacks (2026-10-15) [V Q6]; GovCloud (Oct 2026) [V Q65]; pause/resume/delete, resuming from the last checkpoint on the same version, paused time excluded from the timeout by default (2026-11-17) [V Q3]; MicroVM tasks or sessions (shared files and memory) as checkpointed operations with retries and token refresh (2026-11-25) [V Q2].
- Pattern (reasoning from P2 + P13): the durable function is the outer workflow (plan -> one AgentCore session per subtask -> wait for an approval callback -> resume). Anything longer than 8 h, or waiting days for a human, belongs in that durable layer.
- AWS Step Functions (Standard workflows, Bedrock integrations, task-token callbacks) and Temporal: not re-verified today. [U - no fetch]

Timeouts, retries, idempotency
- Bedrock throttling behavior, SDK retry modes and the Powertools idempotency utility: not re-verified. [U] Guide advice: jittered exponential backoff, an iteration cap, and an idempotency key (session ID + step ID) on side-effecting tools so retries and replays do not charge or book twice.
- Priority tier requests go ahead of Standard and Flex. [V P5]
- Reserved tier: minimum 100k input TPM and 10k output TPM, 1- or 3-month terms, targets 99.5% uptime, overflows to Standard. Size it on InputTokenCount plus CacheWriteInputTokens. [V P5]

Evaluation gates in CI/CD
- On-demand evaluation supports CI/CD regression tests. [V P3] The pricing example evaluates 5,000 CI conversations a month. [V P1]
- The GitHub Actions gate blog (2026-09-08) covers a Runtime agent that calls an OAuth-protected MCP server. [V Q9]
- Motorway published a production evaluation blueprint with Strands + AgentCore (2026-07-23). [V Q40]

Incident response
- Estimated cost is published as CloudWatch metrics, with alarms on dollar thresholds to catch a runaway agent mid-run (preview). [V P6, P4]
- AWS Agent Registry fleet view (preview): lists agents across the organization (AgentCore Runtime, Amazon Quick, EKS, "AWS Ops Agent"), records approval status, quarantines an agent with one click, and finds shadow agents on EKS. [V P6]
- Controls outside the agent's code: AgentCore policy (Cedar); third-party guardrails GA 2026-12-01 (Check Point, Netskope, Rubrik, SentinelOne, Zscaler; CrowdStrike coming); stateful Bedrock Guardrails (gated preview) read session history and tool results; Strands Box checks every file path, command, HTTP request and MCP call in the microVM. [V P6, Q10]
- Version prompts, tools, guardrails and model choice as code; AWS DevOps Agent handles investigations. [S X8]

### 2.2 Evaluation and observability tooling

- AgentCore Evaluations, GA 2026-03-31: online (samples and scores live traces) and on-demand (CI/CD, development); 13 built-in evaluators (response quality, safety, task completion, tool usage); Ground Truth = reference answers, behavioral assertions, expected tool execution sequences (trajectory); custom LLM-based or Lambda code-based (Python/JS) evaluators; alerts via Observability; 9 Regions (N. Virginia, Ohio, Oregon, Mumbai, Singapore, Sydney, Tokyo, Frankfurt, Ireland). [V P3] Preview announced 2025-12-02 with Policy. [V Q7]
- Datasets turn traces into test scenarios. Dynamic scenarios add simulated users; predefined scenarios also exist. Failed or retried evaluations are free. [V P1]
- Billing: 1 orchestration task per evaluator per job (one job = one session), plus reasoning-model tokens for built-in evaluators. Online, on-demand and batch cost the same. [V P1]
- Works with any framework that emits OpenTelemetry (blog 2026-08-26). [V Q8]
- AgentCore optimization: Insights (failure, intent and trajectory patterns across sessions) and Recommendations (optimized system prompts and tool descriptions) are free. Experiments (batch evaluation or live A/B) bill the underlying services. [V P1]
- Strands Evals (open source): scores output and trajectory, detects and diagnoses failures, red-teams, simulates users and tools; default judge Claude on Bedrock; TrajectoryEvaluator scores tool-call sequences; the "Evaluate with AI" SOP has a coding assistant run the whole evaluation. [V Q17] Also evaluates Claude Agent SDK, OpenAI Agents and Google ADK agents. [V Q18]
- AgentCore Observability: telemetry stays in your CloudWatch, billed for ingestion, storage, queries and PII masking. Example: 200k invocations -> 10 GB spans x $0.35 + 6 GB event logs x $0.50 = $6.50/month. [V P1]
- Cost visibility (preview, 2026-12-01): estimated cost per session, trace and span, split by inference, compute, memory, gateway and tools; CloudWatch alarms; us-west-2, us-east-1, us-east-2. Fleet cost appears in AWS Agent Registry. [V P4]
- Samples repo integrations: Grafana, Datadog, Dynatrace (observability); Okta, Entra, Cognito (identity); Streamlit, AG-UI (UX). [V P19]
- Ragas, DeepEval, promptfoo, Langfuse, Arize Phoenix, Braintrust, Datadog LLM Observability: not verified today. [U - vendor docs not opened] Framing: offline metric libraries (Ragas, DeepEval, promptfoo) vs tracing + evaluation platforms (Langfuse, Phoenix, LangSmith, Braintrust, Datadog). They can consume the same OTel traces in parallel with CloudWatch.
- LangSmith Plus: $39/seat/month, 10,000 base traces then $5 per 1,000; Agent Server hosting billed by usage. [S X3]
- OTel GenAI:
  - The opentelemetry.io page says the conventions moved to github.com/open-telemetry/semantic-conventions-genai and the old page is no longer maintained. [V P8]
  - The repo covers GenAI client spans, metrics and events, MCP and provider-specific conventions. Schema URL pattern: semconv-genai-dev/X.Y.Z-dev. [V P9]
  - client-inference.md is "Status: Development". It defines span gen_ai.client.inference and metrics gen_ai.client.inference.duration and gen_ai.client.inference.operation.input_tokens. [V P10]
  - Separate docs cover client-invoke-agent and execute-tool. [V excerpt, same repo]
  - Older docs use gen_ai.client.operation.duration and gen_ai.client.token.usage. [S X12]
  - No gen_ai.* item was Stable as of 2026-07 and 2026-12. [S X1, X2]

### 2.3 Cost levers and token economics

- Runtime microVM pricing: no upfront sizing; per-second billing on actual CPU and memory, 1 s minimum; "CPU scales to zero during I/O wait (waiting for LLM responses, tool / API calls, or database queries)"; v2 reclaims idle memory after 120 s; billing runs from microVM ready to termination, idle time and system overhead included; 128 MB memory minimum; optional committed baseline for a discount. [V P1]
- Browser and Code Interpreter: agent workloads spend "30-70%" of their time in I/O wait. CPU is billed on use; memory on the peak so far, per second. [V P1]
- Instances: management fee is 12% of the public EC2 On-Demand price (7.8% for G-series including gr6). Billed per instance-hour from boot to stop, about 1 min minimum. Savings Plans, RIs and ODCRs cover only the EC2 part. [V P1]
- Worked examples [V P1]:
  - Support agent: 1M sessions of 10 min, 90% I/O, 1 vCPU active, memory 1 -> 2 -> 2.5 GB. CPU 60 s x $0.1276/3600 = $0.002127, memory $0.004576. Total $0.006703/session, $6,703/month.
  - Browser travel agent: 100k sessions of 10 min, 80% I/O. CPU 120 s x 2 vCPU x $0.0895/3600, memory 600 s x 4 GB x $0.00945/3600. Total $0.012267/session, $1,226.67/month.
  - Code Interpreter analyst: 30k executions x $0.003647 = $109.40.
  - Instances modernization: 3 h x $0.289 (c7g.2xlarge) x 1.12 = $0.97104/session; 1,000 jobs = $971.04.
- The Runtime example uses $0.1276 per vCPU-h and $0.0169 per GB-h; the Browser and Code Interpreter examples use $0.0895 and $0.00945. The rate table did not render. [U - confirm per Region]
- Other AgentCore unit prices [V P1]:

  | Service | Price |
  |---|---|
  | Gateway | InvokeTool $5/M; Search $25/M; index $0.02 per 100 tools; VPC egress $0.006/GB |
  | Policy | $0.000025 per authorization; natural language -> Cedar $0.13 per 1K input tokens |
  | Identity | $0.010 per 1,000 requests; free through Runtime or Gateway |
  | Memory (short-term) | ingest $1.00/GB (events billed 12-64 KB), retrieve $0.20/GB, store $0.10/GB-month |
  | Memory (long-term) | $0.75 per 1k records stored ($0.25 with override + your model cost), retrieve $0.50 per 1k |
  | Web Search | 5,000 free per month, then $7 per 1k |
  | Web Answer | $10 per 1k calls |
  | Registry | $0.40 per 1k records; Search $0.020 per 1k; List/Get $0.004 per 1k; free tier 5k records, 1M Search, 2M List/Get |
  | Evaluations | $0.50 per 1k tasks; built-in tokens $0.20/M in, $1.00/M out (e-commerce example) |
  | Free Tier credits | new AWS customers up to $200 |

- Prompt caching: up to 90% lower input cost on repeated context; Claude Sonnet 5 / Opus 5: 5-min write 1.25x, 1-h write 2x, read 0.1x the input price (the 1-h TTL wins when a prefix repeats more than 5 min apart); checkpoint order tools -> system -> messages, so a tool edit causes a miss; no caching on batch; implicit caching on some open-weight models (Mistral Large 3); Sonnet 5.5 / Opus 5.5: up to 4 checkpoints, 512-token minimum, 5 min or 1 h TTL; GPT-5.6: 30 min minimum TTL. [V P15, P16]
- AgentCore harness managed defaults (2026-11-19): automatic prompt caching (Anthropic on Bedrock first), proactive context management, context-offload and delegation tools, lifecycle hooks. [V Q12]
- Service tiers Reserved, Priority, Standard and Flex, chosen with the service_tier parameter: Flex is discounted and suits evaluations, summarization and agentic workflows; Priority gives up to 25% better OTPS on most models; Priority, Standard and Flex share one on-demand quota; the ResolvedServiceTier metric shows the tier that served each request. [V P5, Q16] Launched 2025-11-18. [V Q15] Flex discount %: [U - not in docs; check per-model pricing]
- Smart routing (gated preview): picks a model by task complexity and your cost and quality goals. 40-50% lower cost at comparable quality; Monday.com 57% on an internal benchmark. Shadow mode available; Anthropic and OpenAI models. [V P6]
- Amazon Bedrock Gateway (gated preview): model access and dollar budgets per user or group; requests stop when the budget is reached. Sign-in via Okta, Entra ID or IAM; CloudTrail audit; works across accounts. [V P6]
- Smaller models for tiers or subagents: one sample uses Ministral 3 8B for Basic and GPT OSS 120B for Premium. [V P18] Send classification and extraction to Nova Micro or Claude Haiku. [S X9]
- Context offload: Strands Stash (open source) stores large tool results in a workspace, gives the model a preview plus a path, and carries learnings across sessions. [V P6]
- Amazon Ergo, an open-weight model for agent work, is GA on Bedrock. [V P6]
- Strands max-iterations setting: not checked. [U] Use harness hooks for stop rules. [V Q12]

### 2.4 Frontends and real-time

- Runtime protocols: HTTP with SSE, WebSocket bidirectional, MCP, A2A, AG-UI. AG-UI (2026-03-13) uses port 8080 at /invocations (HTTP/SSE) or /ws (WebSocket); the configured server protocol tells them apart. [V Q19, Q20] 14 Regions. [S X7]
- AG-UI 1.0 is a stable spec. The protocol owner says Google, Microsoft, Amazon and Oracle have adopted it. [V Q57]
- CopilotKit documents an AgentCore deploy path and the FAST template (Fullstack AgentCore Solution Template) for Strands or LangGraph. [V Q58]
- AWS generative-UI blog (2026-06-30): AG-UI with Strands, LangGraph or CrewAI, and React, Angular or Vue. [V Q63]
- Browser-direct SSE: the web app calls Runtime with a Cognito JWT. [V P17]
- Voice:
  - Nova 2.5 Sonic + Strands BidiAgent + React/Cloudscape WebSocket sample. [V Q21]
  - Phone voice through Runtime bidirectional streaming, replacing self-run WebSocket servers on EC2, ECS or EKS. [V Q22]
  - AWS Solution "Voice AI in-app ordering": persistent WebSockets and async tool calls. [V Q23]
  - Vehicle guidance: AgentCore handles WebSockets, SigV4 and session multiplexing; Nova 2 Sonic for audio; Claude Sonnet 4.6 as supervisor. [V Q24]
- Pipecat and LiveKit: not verified. [U]
- Nova Act: GA 2025-12-02. An AWS service for fleets of UI-workflow agents that mix Python and natural language, escalate to a human, and integrate through MCP or Strands. [V Q25] Powered by a custom Nova 2 Lite model. [V Q61] HIPAA eligible since May 2026. [V Q26] Claims 90% reliability on UI workflows. [V Q62]
- AgentCore Browser: microVM isolation, Live View and Session Replay. Browser Profiles are stored in S3 and billed from 2026-04-15. [V P1] Paired with Nova Act for QA. [V Q27]

### 2.5 Reference architectures (URL, services, pattern, auth)

(a) Multi-agent customer support, Guidance for Multi-Agent Orchestration on AWS: CloudFront + S3 web app; Cognito JWT over SSE straight to AgentCore Runtime (validated via Cognito OIDC discovery, custom customer-ID claim); AgentCore Memory; Bedrock models. Pattern: Strands supervisor -> Strands sub-agents (orders, recommendations, personalization, troubleshooting). Auth: Cognito. [V P17]

(b) Deep research
- LangGraph "Deep Agents" on Runtime (2025-09). [V Q29]
- Per-subagent AgentCore Browser and Code Interpreter (2026-06). [V Q30]
- Pattern: planner -> parallel researchers -> synthesizer.
- Auth: [U]

(c) Coding agent
- sample-amazon-bedrock-agentcore-coding-agents: Claude Code, Codex or Kiro-style agents, one microVM per session, S3 Files mount, 3 labs, cross-vendor review. [V Q32]
- ABCA sample: clones a repo and delivers a PR, a PR iteration or a review. [V Q33]
- Claude Code remote-session blog (2026-11-06). [V Q34]
- Auth: [U]

(d) SRE / incident
- agentcore-samples SRE-agent: a multi-agent system that investigates infrastructure issues. [V Q28]
- Framework and auth: [U]
- Managed option: AWS DevOps/Ops Agent. [U on name and status]

(e) Data analyst / text-to-SQL
- Guidance for a Data Analyst Agent on AgentCore: Strands with the Strands Code Agent library; S3 Vectors finds datasets; generates queries and charts. [V Q31]
- AgentCore + Lake Formation multi-tenant analytics blog. [V excerpt https://aws.amazon.com/blogs/big-data/deliver-multi-tenant-ai-analytics-at-scale-with-agentcore-and-lake-formation/]

(f) Voice
- See 2.4 (Q21, Q23, Q24). Auth: SigV4 in the vehicle guidance. [V Q24]

(g) Browser automation
- Nova Act + AgentCore Browser for QA. [V Q27]
- Travel-booking pricing example. [V P1]

(h) Multi-tenant SaaS, pool-model blog (2026-06-23): Cognito (tier, clinic_id, role claims) -> API Gateway (tier rate limits via usage plans) -> Lambda (tenant context) -> per-tier Runtime with an inbound JWT authorizer; also Memory, Identity, Gateway, Policy; per-tier S3 buckets with tenant prefixes plus KB metadata filters; Bedrock projects + cost-allocation tags for per-tier cost; repo aws-samples/sample-agentcore-and-multitenancy-blog. [V P18] Related: Prescriptive Guidance on multi-tenant agentic AI [V Q35]; resource-based-policy blog [V Q36].

Auth summary
- AgentCore Identity works with Cognito, Okta and Microsoft Entra ID. [V P1]
- Inbound JWT [V P18] or IAM SigV4 [V Q24].
- Dedicated microVM per session with its own CPU, memory and filesystem. [V Q64]

### 2.6 Customer stories, Marketplace, startup programs

- Startups:
  - RDC.AI (Sydney): RDC.AI Cowork, a multi-agent assistant for commercial bankers, governed on AgentCore and built with the AWS GenAI Innovation Centre. [V Q37]
  - BNB Chain: BNB Agent Studio on AgentCore; developers deploy persistent agents in under 15 min. [V Q38]
  - Omnichat: AgentCore for execution, session isolation and context. [V Q39]
  - Thrad.ai: Strands + AgentCore prospecting -> email, with a Swarm vs Graph benchmark. [V Q41]
  - Motorway: Strands + AgentCore evaluation pipeline. [V Q40]
- Enterprises:
  - Cox Automotive: FleetMate on Runtime. 17 major agentic solutions in production and 7 in development; teams reached production in one month; uses Memory, Observability, Identity and Strands. [V P20]
  - PGA TOUR: AgentCore content solution, 1,000% faster writing, 95% lower cost. [V Q7]
  - Monday.com: smart routing, 57% lower cost. [V P6]
  - Case-study dates show as Dec 2026 in the search index; these may be modified dates. [U]
- AWS Marketplace "AI Agents and Tools": launched 2025-07-16. Third-party agents and tools from AWS Partners with streamlined procurement and several deployment options. [V Q42] Covers pre-built agents, tools, professional services, agent-development solutions and software with embedded agents, with natural-language search. [V Q43] More than 900 listings at launch. [S X4]
- AWS Activate: up to $200,000 in credits, more for AI startups. [V Q44]
- Generative AI Accelerator: 10 weeks of mentorship, a VC demo and credits. One cohort page says up to $300,000. [V Q46] The 2026 call includes agentic workflows. [V Q45] Current credit amount: [U]

### 2.7 Competitive landscape (Dec 2026)

- Google: Gemini Enterprise Agent Platform, the "evolution of Vertex AI", announced 2026-04-22. It combines models, development and tuning services with build, scale, govern and optimize features for agents. [V Q47] ADK is used with it and with GKE. [V excerpt https://docs.cloud.google.com/kubernetes-engine/docs/tutorials/agentic-adk-vertex] Agent Engine naming and Gemini Enterprise app scope: [U]
- Microsoft Foundry (formerly Azure AI Foundry): Foundry Agent Service takes any framework and any catalog model, with one entry point for inference and tools [V Q48]; next-gen Agent Service GA March 2026 (Responses API-based, private networking, MCP OAuth passthrough) [V Q49]; Hosted Agents, Voice Live and Toolboxes GA July-August 2026 [V Q50]; Microsoft Agent Framework and GitHub Copilot SDK GA [V Q51]; publishing to Teams and M365 Copilot GA June 2026 [V Q59]. Copilot Studio: [U]
- OpenAI: AgentKit (Oct 2025) bundled Agent Builder, ChatKit, Connector Registry and Evals [S X11]; on 2026-06-03 OpenAI announced Agent Builder and Evals would wind down (unavailable since 2026-11-30) and recommended the Agents SDK [V Q52]; the Agents API runs the Codex harness (compaction, multi-agent orchestration, programmatic tool calls, MCP) [V Q53], public beta since 2026-09-10 [S X6]; ChatKit, Agents SDK and Responses API remain [S X11]. On AWS: Bedrock Managed Agents for OpenAI (preview) [V P6] and GPT OSS on Bedrock [V P18].
- LangChain: LangSmith covers tracing, evaluation and deployment. LangSmith Deployment (formerly LangGraph Platform) hosts the Agent Server. Plus plan $39/seat; self-hosting is Enterprise only; LangChain and LangGraph are MIT-licensed. [S X3, X10; U on langchain.com]
- CrewAI AMP (Agent Management Platform): managed infrastructure, no-code Studio, observability and governance. Each Crew or Flow becomes an automation with its own API, triggers, traces and access rules. Runs in your cloud or data center; supports A2A servers. [V Q54]
- Databricks Agent Bricks: a full developer agent platform since DAIS (June 2026). Any framework or harness and any model, one routing API, Unity Catalog governance, memory. Customers: AstraZeneca, 7-Eleven, Fox, Block. [V Q55]
- Salesforce Agentforce: new Agentforce Builder (Feb 2026) on an enhanced Atlas Reasoning Engine. Agent Script gives "hybrid reasoning". [V Q56; V excerpt trailhead.salesforce.com] Sold under the Agentforce 360 umbrella and metered in Flex Credits. [S X5]
- Anthropic on AWS: Claude Managed Agents for Bedrock (preview). The Anthropic harness runs as a managed service; data stays in AWS; access through IAM; includes a memory store. [V P6]
- AWS positioning:
  - Framework- and model-agnostic (Strands, CrewAI, LangGraph, LlamaIndex, any LLM). [V P19]
  - Services usable independently or together. [V P1]
  - microVM per session. [V Q64]
  - No CPU charge during I/O wait. [V P1]
  - Cognito, Okta or Entra through Identity. [V P1]
  - Policy and guardrails outside agent code, a fleet registry, cost visibility. [V P6]
- Startup objections and answers: merged into section 6.

---

## 3. Numbers table (verified values only)

| Fact | Value | Source | Checked |
|---|---|---|---|
| Runtime billing | per second, 1 s min, 128 MB min memory | P1 | 2026-12-21 |
| v2 idle-memory reclaim | 120 s | P1 | 2026-12-21 |
| Support-agent example | $0.006703/session; $6,703 per 1M | P1 | 2026-12-21 |
| Runtime example rates | $0.1276 vCPU-h; $0.0169 GB-h | P1 | 2026-12-21 |
| Browser/CI example rates | $0.0895 vCPU-h; $0.00945 GB-h | P1 | 2026-12-21 |
| Instances fee | 12% of EC2 On-Demand (7.8% G-series) | P1 | 2026-12-21 |
| Session limits | microVM 15 min idle / 8 h max; Instances 14 days | P13 | 2026-12-21 |
| v2 P75 cold start | 1.9-2.0 s (v1 5.4-30 s), 200 MB-2 GB | P7 | 2026-12-21 |
| Agent I/O wait share | 30-70% | P1 | 2026-12-21 |
| Gateway InvokeTool / Search | $5/M / $25/M | P1 | 2026-12-21 |
| Policy authorization | $0.000025 each | P1 | 2026-12-21 |
| Memory short-term ingest / retrieve / store | $1.00/GB, $0.20/GB, $0.10/GB-mo | P1 | 2026-12-21 |
| Memory long-term store / retrieve | $0.75 / $0.50 per 1k | P1 | 2026-12-21 |
| Web Search / Web Answer | $7 per 1k after 5k free / $10 per 1k | P1 | 2026-12-21 |
| Evaluations | $0.50 per 1k tasks; cut 10x built-in, 3x custom | P1, P4 | 2026-12-21 |
| Built-in evaluators | 13 | P3 | 2026-12-21 |
| Observability spans / logs | $0.35/GB / $0.50/GB | P1 | 2026-12-21 |
| Lambda durable wait / ops / checkpoint | 1 year / 30,000 / 1 MB | P2, Q5 | 2026-12-21 |
| Prompt cache read / writes | 0.1x / 1.25x (5 min), 2x (1 h) | P15 | 2026-12-21 |
| Prompt caching max saving | up to 90% of input | P16 | 2026-12-21 |
| Reserved tier minimum | 100k in / 10k out TPM; 99.5% uptime target | P5 | 2026-12-21 |
| Priority tier | up to 25% better OTPS | Q16 | 2026-12-21 |
| Smart routing | 40-50% lower cost (Monday.com 57%) | P6 | 2026-12-21 |
| Cox Automotive | 17 in production, 7 in development | P20 | 2026-12-21 |
| PGA TOUR | 1,000% faster, 95% lower cost | Q7 | 2026-12-21 |
| AWS Activate | up to $200,000 | Q44 | 2026-12-21 |

---

## 4. Timeline

| Date | What | Source |
|---|---|---|
| 2025-07-16 | AWS Marketplace "AI Agents and Tools" | Q42 |
| 2025-09 | Deep Agents on AgentCore blog | Q29 |
| 2025-10 | OpenAI AgentKit; CrewAI AMP | X11; Q54 |
| 2025-11-18 | Bedrock Priority and Flex tiers | Q15 |
| 2025-12-02 | Lambda durable functions GA; Nova Act GA; AgentCore Evaluations preview + Policy | P2, Q25, Q7 |
| 2026-02 | Salesforce new Agentforce Builder | Q56 |
| 2026-03 | Microsoft Foundry Agent Service next-gen GA | Q49 |
| 2026-03-13 | AG-UI on AgentCore Runtime | Q19 |
| 2026-03-31 | AgentCore Evaluations GA | P3 |
| 2026-04-22 | AgentCore harness preview, AgentCore CLI, skills; Google Gemini Enterprise Agent Platform | Q13, Q47 |
| 2026-06-03 | OpenAI announces Agent Builder + Evals wind-down | Q52 |
| 2026-06-17/18 | AgentCore harness GA; Databricks Agent Bricks expansion | Q11, Q55 |
| 2026-07 | Lambda durable custom SDK (07-28); Microsoft Agent Framework GA | Q4, Q51 |
| 2026-09-18 | Next-gen AgentCore Runtime (v2) | P7 |
| 2026-10-13/15 | Lambda durable limits 30,000 ops / 1 MB; Go SDK GA | Q5, Q6 |
| 2026-11-12 | Runtime v2 becomes default | Q14 |
| 2026-11-17 | Lambda durable pause/resume/delete | Q3 |
| 2026-11-19 | Harness gets Strands defaults, hooks, auto prompt caching | Q12 |
| 2026-11-25 | Lambda durable functions orchestrate MicroVMs | Q2 |
| 2026-11-30 | OpenAI Agent Builder and Evals unavailable | Q52 |
| 2026-12-01 | re:Invent 2026: cost visibility (preview), eval price cuts, third-party guardrails GA, Bedrock Gateway + smart routing (gated preview), Strands Stash/Box, Claude Managed Agents (preview), Runtime x86 + S3 Files | P4, Q10, P6 |

---

## 5. Misconceptions and gotchas

- "CPU billed only while active" applies to CPU on microVMs only. Memory is billed for the whole session: the peak on v1, reclaimed after 120 s idle on v2. System overhead and a 128 MB minimum also apply. Instances bill EC2 per hour whatever the agent is doing. [V P1]
- The pricing-page examples use different vCPU/GB rates. Evaluation token rates differ about 10x between examples ($1.80/M vs $0.20/M input), which is consistent with the Dec 2026 price cut. Recompute from the live rate table. [V P1, P4]
- DEFAULT follows every new version. Production clients should use a named endpoint. [V P11]
- Session state is lost at 15 min idle or 8 h. Never keep workflow state in process memory. [V P13, P14]
- v2 launched in 5 Regions. Check Region support before quoting cold-start numbers. [V P7]
- OTel GenAI conventions are not stable, the repo moved and names changed. Pin instrumentation versions. [V P8-P10]
- Prompt caching does not work with batch. A 1 h write costs 2x. Editing tools or the system prompt causes a miss. [V P15]
- Flex shares the on-demand quota, so a large Flex eval job can starve production traffic. [V P5]
- Smart routing, Bedrock Gateway, cost visibility, Registry fleet cost, stateful guardrails and Claude Managed Agents are previews, not GA. [V P6, P4]
- The Starter Toolkit is retired (use the AgentCore CLI), although the Evaluations GA post still links it. The samples repo was renamed. [V P19, P3]
- Short-term Memory is now billed per GB with a 12 KB minimum per event; older posts quote per-event prices. Identity is free through Runtime or Gateway. [V P1]

---

## 6. Likely questions and startup objections (short answers)

- Why AgentCore instead of LangGraph on ECS?
  - Keep LangGraph and gain a per-session microVM, scale to zero, no CPU charge while waiting on the LLM, inbound JWT/IAM auth, and Memory, Observability and Evaluations.
  - ECS still fits steady high utilization, and Gateway, Memory and Observability work from ECS too.
  - [V P1, P19, P18]
- Cost per conversation?
  - Runtime is about $0.0067 for a 10 min session at 90% I/O. [V P1]
  - Add tokens (usually the largest part; cut with caching and routing), Gateway calls ($5/M), Memory, and evaluation (about $0.0005 per evaluator per session plus tokens). [V P1]
- Longer than 8 h? Use Instances (14 days) or a Lambda durable function that chains sessions and waits up to a year. [V P13, P2]
- Roll back a bad prompt? It shipped as a new version, so point prod back at the old one. [V P11]
- Stop regressions? On-demand Evaluations (or Strands Evals) as a CI gate, then online evaluation on sampled traffic with alarms. [V P3, Q9, Q17]
- Tenant isolation? Cognito tenant claims, a Runtime JWT authorizer, per-tier runtimes, S3 prefixes and KB metadata filters. [V P18]
- Okta or Entra? Supported through AgentCore Identity. [V P1]
- Cap spend? Gateway dollar budgets (gated preview) and CloudWatch cost alarms (preview). [V P6, P4]
- Datadog or Langfuse? Observability is OTel-based; the samples cover Datadog, Grafana and Dynatrace. [V P19] Langfuse: [U]
- Models for subagents? Small models for routine steps, for example Ministral 3 8B for Basic and GPT OSS 120B for Premium in the AWS sample. [V P18]
- Voice latency? Bidirectional WebSocket on Runtime with Nova Sonic supports barge-in. [V Q22, Q24] Measured latency: [U]
- Lock-in? Framework code stays portable; MCP, A2A and AG-UI are open; adopt one AgentCore service at a time. [V P1, P19, Q19]
- Cold starts? v2 P75 is 1.9-2.0 s. [V P7]
- We need OpenAI models? GPT OSS on Bedrock, the Managed Agents for OpenAI preview, or any external model through your framework. [V P18, P6, P19]

---

## 7. Visual and animation ideas (steps in order)

1. Swap-in-place reference architecture: (1) draw client -> auth -> compute -> framework -> Gateway/Memory/Identity -> Bedrock; (2) compute toggle (Runtime, ECS Fargate, EKS, Lambda) highlights what you now own (scaling, isolation, session state); (3) framework toggle (Strands, LangGraph, CrewAI) changes only the agent box, protocol badges (SSE, WS, MCP, A2A, AG-UI) stay; (4) auth toggle (Cognito, Okta, Entra, IAM SigV4) animates the token path to the inbound authorizer; (5) "what changed" diff.
2. Cost-per-conversation calculator: (1) inputs: session minutes, I/O %, vCPU, memory steps, v1/v2; (2) Runtime CPU and memory lines (P1 formula); (3) tokens in/out, cache-hit %, tier, routing on/off; (4) Gateway calls, Memory events, evaluators; (5) stacked bar per session and per 1M sessions, preset "P1 support agent = $0.006703".
3. CI/CD with an evaluation gate: (1) commit -> image -> UpdateAgentRuntime (new version, DEFAULT moves); (2) on-demand eval on the dataset (built-in + custom + expected tool sequence); (3) threshold gate; (4) pass -> UpdateAgentRuntimeEndpoint(prod), fail -> stop; (5) online sampling + alarm; (6) animated rollback of the prod pointer.
4. Durable agent surviving a failure: (1) durable step 1 (plan) checkpoints; (2) step 2 runs an AgentCore session; (3) crash, replay skips completed steps; (4) wait days for a human callback at $0 compute; (5) resume, step 3 finishes; (6) contrast lane: a plain session dies at 8 h.
5. Session lifecycle: Active -> Idle (15 min timer) -> Terminated; a HealthyBusy ping keeps it alive; 8 h ceiling; state wipe -> Memory saves context.
6. v1 vs v2 billing: memory area chart (peak held vs reclaimed) plus a cold-start bar (5.4-30 s vs 1.9-2.0 s).
7. Token waterfall: baseline -> caching -> routing -> small subagents -> Flex for offline evals -> Stash offload, each bar tagged with its source.
8. Competitor matrix: vendors x (framework choice, model choice, session isolation, pricing model, protocols); hovering a cell shows its source.

---

## 8. Hands-on: official samples and workshops

- awslabs/agentcore-samples: getting-started (AgentCore CLI, Python, TypeScript); features (Runtime, Gateway, Identity, Memory, Tools, Observability, Evaluation, Policy); end-to-end apps; integrations (Okta, Entra, Cognito; Grafana, Datadog, Dynatrace; Streamlit, AG-UI); infrastructure-as-code (CloudFormation, CDK, Terraform); blueprints; quick start "Build a customer-support agent". [V P19]
- Workshops "Getting started with Amazon Bedrock AgentCore" and "Diving Deep into Bedrock AgentCore", linked from P19. [V names; U URLs]
- Guidance for Multi-Agent Orchestration on AWS. [V P17]
- aws-samples/sample-agentcore-and-multitenancy-blog. [V P18]
- guidance-for-agentic-data-analyst-using-amazon-bedrock-agentcore-on-aws. [V Q31]
- sample-nova-sonic-websocket-agentcore; sample-vonage-serverless-sonic. [V Q21, Q22]
- sample-amazon-bedrock-agentcore-coding-agents (3 labs); sample-autonomous-cloud-coding-agents (PR automation). [V Q32, Q33]
- https://github.com/aws-samples/sample-agentic-ai-with-claude-agent-sdk-and-amazon-bedrock-agentcore: workshop that builds, deploys and operates agents with the Claude Agent SDK. [V excerpt]
- https://github.com/aws-samples/sample-claude-code-vscode-agentcore-runtime: VS Code or Claude Code per developer in a Runtime microVM, files on EFS. [V excerpt]
- https://github.com/aws-samples/sample-strands-agent-chatbot: multi-agent chatbot with tools, memory, browser automation and A2A. [V excerpt]
- SRE-agent sample. [V Q28]
- CopilotKit AgentCore guide and the AWS AG-UI blog. [V Q58, Q63]
- Strands Evals docs; Evaluations + GitHub Actions blog. [V Q17, Q9]
- AgentCore Browser + Nova Act QA blog. [V Q27]

---

## 9. Open questions and unverified items

- Per-Region AgentCore rate table (did not render). Two rate sets appear in the examples; is v2 priced differently? [U]
- Bedrock Flex discount % per model. [U]
- Step Functions agent patterns and limits; Temporal and Temporal Cloud agent integrations. [U - not fetched]
- SDK retry modes, Bedrock throttling and quotas, Powertools idempotency. [U]
- Ragas, DeepEval, promptfoo, Langfuse, Phoenix, Braintrust, Datadog LLM Observability: features and OTel GenAI support. [U]
- Pipecat and LiveKit with Nova Sonic or AgentCore. [U]
- Weighted canary on one AgentCore endpoint. [U]
- Auth and framework details for the SRE, deep-research and coding samples. [U]
- Google: Agent Engine naming inside the new platform, ADK version. Microsoft: Copilot Studio. LangChain: the official "LangSmith Deployment" page. [U]
- AWS DevOps Agent vs "AWS Ops Agent" (named in the P6 recap): naming and GA status. [U]
- Generative AI Accelerator 2026 credits (the $300,000 page date is unclear). Original publish dates of the case studies. [U]
- AG-UI Region count (14) comes from a secondary source only. [S X7]
