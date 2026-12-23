# 11 - Day 7 fact check (production: observability, evaluation, security, cost)

Checked 2026-12-22 on primary sources with web_fetch. Tags as in the other research files: [V] read today on the primary source. Everything else on the Day 7 page comes from research/01, 02, 03, 05, 06, 08, 09 and 10a with the tags given there.

## 1. AgentCore Observability configuration
Source: https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/observability-configure.html [V]
- One-time CloudWatch Transaction Search setup is needed before AgentCore metrics, spans and traces show. Memory spans also need tracing turned on when the memory is created.
- Console path: CloudWatch > Application Signals (APM) > Transaction search > Enable Transaction Search.
- CLI path: `aws logs put-resource-policy` (allow `xray.amazonaws.com` to `logs:PutLogEvents` on the spans log groups), then `aws xray update-trace-segment-destination --destination CloudWatchLogs`, optional `aws xray update-indexing-rule --name "Default" --rule '{"Probabilistic": {"DesiredSamplingPercentage": number}}'`.
- ADOT version: the page now says `aws-opentelemetry-distro>=0.18.0`. Earlier versions ignore the span destination setting and send spans to the shared `aws/spans` log group. (research/03 quoted >=0.10.1 from an older page; 0.18.0 wins.)
- Agent code: add ADOT to requirements and start with `opentelemetry-instrument python my_agent.py` (Dockerfile `CMD ["opentelemetry-instrument", "python", "main.py"]`).
- Session propagation: set the `X-Amzn-Bedrock-AgentCore-Runtime-Session-Id` request header with ADOT, or for agents outside Runtime put `session.id` in OTel baggage (`baggage.set_baggage("session.id", session_id)`).
- Agents outside Runtime: `AGENT_OBSERVABILITY_ENABLED=true`, `OTEL_PYTHON_DISTRO=aws_distro`, `OTEL_PYTHON_CONFIGURATOR=aws_configurator`, `OTEL_EXPORTER_OTLP_LOGS_HEADERS` and `OTEL_EXPORTER_OTLP_TRACES_HEADERS` with `x-aws-log-group` / `x-aws-log-stream`, `OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf`, `OTEL_TRACES_EXPORTER=otlp`. Lambda: the ADOT Lambda layer with `AWS_LAMBDA_EXEC_WRAPPER=/opt/otel-instrument`.
- Frameworks with built-in OTel GenAI support: Strands, LangChain, CrewAI. Other frameworks: OpenInference, Openllmetry, OpenLit, Traceloop.
- Memory and gateway log destinations are not configured automatically; console default log group `/aws/vendedlogs/bedrock-agentcore/{memory|gateway}/APPLICATION_LOGS/{resource-id}`. Runtime creates its log group by default.
- Third-party backends: `DISABLE_ADOT_OBSERVABILITY=true`; since 2026-11-16 this also stops your resource attributes being added to the `AgentCore.Runtime.Invoke` span.

Source: https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/Enable-TransactionSearch.html [V]
- Transaction Search is an account-wide setting that moves X-Ray span ingestion to CloudWatch Logs pricing. By default 1% of ingested spans are indexed for free as trace summaries.
- The enabling role needs `xray:GetTraceSegmentDestination`, `xray:UpdateTraceSegmentDestination`, `xray:GetIndexingRules`, `xray:UpdateIndexingRule`, log group create/retention on `aws/spans` and `/aws/application-signals/data`, `logs:PutResourcePolicy`, `logs:DescribeResourcePolicies`, `application-signals:StartDiscovery` and the Application Signals service-linked role.

## 2. AgentCore Evaluations: on-demand evaluation (used in Lab 7)
Sources: https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/evaluations.html, on-demand-evaluations.html, getting-started-on-demand.html [V]
- Evaluator ARNs: `arn:aws:bedrock-agentcore:::evaluator/Builtin.Helpfulness` (built-in, public) and `arn:aws:bedrock-agentcore:region:account:evaluator/my-evaluator-id` (custom, private; share with resource-based policies). 1,000 evaluation configurations per Region per account; up to 1M input and output tokens per minute per account in large Regions.
- Evaluation modes listed in the docs table of contents: online, on-demand, batch, dataset evaluation, dataset generation, simulation; plus insight evaluators and third-party evaluators.
- On-demand evaluation scores chosen spans or traces by ID. Prerequisites: Transaction Search, Python 3.10+, ADOT in requirements.
- CLI: `agentcore eval ondemand evaluate --agent "$RUNTIME_ID" --session-ids "$SESSION_ID" --evaluators "Builtin.Helpfulness" "Builtin.GoalSuccessRate"`; `--lookback-days` or `--start-time`/`--end-time` for a window. `agentcore eval ondemand simulate` replays a JSONL file or dataset (scripted turns only; default ingestion wait 3 minutes).
- SDK: boto3 `bedrock-agentcore` client `evaluate(evaluatorId=..., evaluationInput={"sessionSpans": spans}, evaluationTarget={"traceIds": [...]} or {"spanIds": [...]})`. Session-level evaluators need no target; one session per call.
- Results: at most 10 results per call (by default the last 10); partial failures return error codes (throttling from model providers, parsing errors, timeouts); each result has `value`, `label`, `explanation`, `tokenUsage` and a `spanContext` (sessionId, plus traceId for trace level, plus spanId for tool level).

## 3. Boto3 retry modes (reliability section)
Source: https://docs.aws.amazon.com/boto3/latest/guide/retries.html (redirected from boto3.amazonaws.com) [V]
- Modes: legacy (5 max attempts), standard (the default: 3 total attempts, circuit breaking during outages, exponential backoff base 2 up to 20 s, starting at 1 s for throttling errors), adaptive (experimental: standard plus client-side rate limiting with a token bucket).
- Retried throttling errors include `ThrottlingException`, `TooManyRequestsException`; transient 500, 502, 503, 504.
- `max_attempts` in the config file or `AWS_MAX_ATTEMPTS` counts the first request; in a `Config` object it counts retries only; `total_max_attempts` (Config only) always counts total requests. Example: `Config(retries={"total_max_attempts": 10, "mode": "standard"})`.
- Retry count is visible in `ResponseMetadata.RetryAttempts`.

## 4. AWS Agentic AI Security Scoping Matrix: controls per scope and dimension
Source: https://aws.amazon.com/blogs/security/the-agentic-ai-security-scoping-matrix-a-framework-for-securing-autonomous-ai-systems/ (Table 2, "Critical security dimensions per scope") [V]

| Dimension | Scope 1 No agency | Scope 2 Prescribed | Scope 3 Supervised | Scope 4 Full agency |
|---|---|---|---|---|
| Identity context | user and service authN; read-only, limited system access | + human identity verification for approvals | + agent authentication; identity delegation for autonomous actions | dynamic identity lifecycle; federated authN; continuous identity verification; agent identity attestation |
| Data, memory, state | local resource permissions; file system access controls | RBAC; human approval workflows; read-mostly permissions | context-aware authZ; just-in-time privilege elevation; dynamic permission boundaries | behavioral authZ; adaptive access controls; continuous authZ validation |
| Audit and logging | local activity logs; change tracking; integrity monitoring; policy enforcement | human decision audit trails; agent recommendation logging; approval tracking | comprehensive action logging; reasoning chain capture; extended session tracking | continuous behavioral logging; pattern analysis; predictive monitoring; automated incident correlation |
| Agent and FM controls | process isolation; I/O validation; guardrails | approval gateway enforcement; extended session monitoring | container isolation; long-running process management; tool invocation sandboxing | behavioral analysis; anomaly detection; automated containment; self-healing security |
| Agency perimeters and policies | fixed boundaries; predefined action limits; static quotas; hard-coded constraints | approval-based boundary changes; human-validated constraint changes; time-bound elevated access; multi-step validation | dynamic boundary adjustment; runtime constraint evaluation; resource scaling limits; automated safety checks | self-adjusting boundaries; context-aware constraints; cross-system resource management; autonomous limit adaptation |
| Orchestration | simple workflow; fixed paths; few integration points | multi-step workflow; approval-gated tool access; human-validated tool chains | dynamic tool orchestration; parallel paths; cross-system integration | autonomous multi-agent orchestration; cross-session learning; dynamic service discovery |

- Practices named in the post: progressive autonomy deployment (start at Scope 1 or 2), continuous validation loops, human oversight integration through strategic checkpoints.

## 5. OWASP Top 10 for Agentic Applications: item names
Source: https://genai.owasp.org/2025/12/09/owasp-top-10-for-agentic-applications-the-benchmark-for-agentic-security-in-the-age-of-autonomous-ai/ [V]
- The launch blog names: ASI01 Agent Goal Hijack (EchoLeak), ASI02 Tool Misuse (Amazon Q), ASI03 Identity & Privilege Abuse, ASI04 Agentic Supply Chain Vulnerabilities (GitHub MCP exploit), ASI05 Unexpected Code Execution (AutoGPT RCE), ASI06 Memory & Context Poisoning (Gemini memory attack), ASI07 Insecure Inter-Agent Communication, ASI08 Cascading Failures, ASI09 Human-Agent Trust Exploitation, ASI10 Rogue Agents (Replit meltdown).
- Open item from research/06 resolved as far as it can be: the blog says "Tool Misuse"; the press release says "Tool Misuse and Exploitation". The page uses the blog name and notes the other.
- Released at the London Agentic Security Summit with Threats and Mitigations v1.1; AWS's Matt Saner was on the expert review board.

## 6. Bedrock cost attribution
Source: https://docs.aws.amazon.com/bedrock/latest/userguide/cost-mgmt-best-practices.html [V] (research/06 had this as [S])
- Five mechanisms: IAM principal attribution (automatic on bedrock-runtime and bedrock-mantle calls; add principal or session tags), application inference profiles (bedrock-runtime), Projects and Workspaces (bedrock-mantle), per-request metadata tagging (with model invocation logs).
- Per-user or team dollars: IAM principal attribution. Per-application dollars: application inference profiles or Projects/Workspaces, whose tags flow to Cost Explorer and CUR 2.0. Per-prompt tokens: request metadata in invocation logs.
- Keep high-cardinality values (session ID, trace ID, tenant-request IDs) in request metadata, not cost allocation tags. Request metadata: 16 entries per request, 256 characters per key and value. IAM principals: up to 50 tags.
- Cost allocation tags must be activated in Billing; not retroactive; allow up to 24 hours.
- Stamp tags in a shared client wrapper or LLM gateway; use SCPs or IAM to make it the only call path; cache assumed-role credentials when re-assuming per tenant (STS quotas).
- Do not put PII or secrets in tag values: use a hashed internal ID.

## 7. Left out or labelled
- Bedrock Flex discount percentage: still not on a primary page; the page says "discounted" only.
- Per-model token prices other than Ergo: secondary source (research/05 S1). The calculator labels them as illustrative and lets you edit them.
- Powertools idempotency utility: not checked; the page teaches idempotency keys as design advice without naming a product.
- How to switch Transaction Search off: not found on the pages read; the lab leaves it on and shows how to check its state with `aws xray get-trace-segment-destination`.
- Weighted canary on one AgentCore endpoint: still not found (research/08); the page teaches named endpoints plus Gateway A/B tests and Experiments.
