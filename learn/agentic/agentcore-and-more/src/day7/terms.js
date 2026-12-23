/* Day 7 glossary and acronym additions (loaded on every page) */
Object.assign(GLOSS, {
  transsearch:{t:'CloudWatch Transaction Search', d:'Account-wide CloudWatch setting that stores X-Ray spans as structured logs in CloudWatch Logs and indexes 1% of them as trace summaries for free. AgentCore needs it once per account and Region before spans and traces appear.', s:'d7s1'},
  genaiobs:{t:'GenAI observability page', d:'The CloudWatch console page (and the AgentCore observability console) that lists agents, sessions and traces, with span trees, token counts, latency and errors.', s:'d7s1'},
  otelspan:{t:'Span', d:'One timed operation in a trace, such as an agent invocation, a model call or a tool call, with attributes like token counts and the session id. Spans nest into a tree.', s:'d7s1'},
  semconv:{t:'OTel GenAI semantic conventions', d:'OpenTelemetry names for model, agent and tool spans and their gen_ai.* attributes. Still "Development" status in December 2026 and moved to their own repository, so names change: pin instrumentation versions.', s:'d7s1'},
  costvis:{t:'Cost visibility (preview)', d:'AgentCore Observability feature from re:Invent 2026: estimated dollar cost per session, trace and span, split into inference, compute, memory, gateway and tools, published as CloudWatch metrics you can alarm on.', s:'d7s1'},
  llmjudge:{t:'LLM-as-a-judge', d:'A model scores another model\'s output against a rubric. AgentCore built-in evaluators are LLM judges with fixed prompts; custom judges use your rubric and model.', s:'d7s2'},
  trajeval:{t:'Trajectory evaluator', d:'Compares the tool calls an agent made with an expected sequence (exact order, in order, or any order). Programmatic, so it costs no judge tokens and gives the same answer every run.', s:'d7s2'},
  onlineeval:{t:'Online evaluation', d:'Continuously scores a sampled share of live production traces. On-demand and batch evaluation score chosen sessions or datasets, for example in CI.', s:'d7s2'},
  groundtruth:{t:'Ground truth', d:'What a test case should produce: an expected_response (for Correctness), assertions about the session (for GoalSuccessRate) or an expected_trajectory (for trajectory evaluators).', s:'d7s2'},
  owaspasi:{t:'OWASP Top 10 for Agentic Applications', d:'OWASP\'s agent-specific risk list ASI01-ASI10, from Agent Goal Hijack to Rogue Agents, released 2025-12-09. It adds to the OWASP Top 10 for LLM Applications 2025.', s:'d7s3'},
  promptinj:{t:'Prompt injection (direct and indirect)', d:'Text that makes a model follow instructions its owner did not intend. Direct: in the user\'s own input. Indirect: hidden in content the agent reads, such as web pages, files, emails and tool results.', s:'d7s3'},
  trifecta:{t:'Lethal trifecta', d:'Private data + untrusted content + a way to communicate externally. An agent with all three can be steered into leaking data; the fix is to remove one leg (Simon Willison, 2025-06-16).', s:'d7s3'},
  dualllm:{t:'Dual LLM pattern', d:'A privileged model with tools never sees untrusted content; a quarantined model without tools reads it and returns only structured fields or references.', s:'d7s4'},
  approvalfatigue:{t:'Approval fatigue', d:'People who approve many agent actions stop reading them, and long or obfuscated arguments make it worse. Human approval is a control, not a security boundary.', s:'d7s4'},
  agency:{t:'Agency vs autonomy', d:'In the AWS Agentic AI Security Scoping Matrix, agency is what an agent is permitted to do and autonomy is how far it acts without human approval. The two vary independently.', s:'d7s5'},
  silopool:{t:'Silo, pool, bridge', d:'SaaS tenant isolation models: silo = dedicated resources per tenant; pool = shared resources isolated by tenant context on every call; bridge = a mix chosen layer by layer.', s:'d7s6'},
  tvm:{t:'Token vending machine (TVM)', d:'Code that assumes an IAM role with the tenant\'s session tags and hands short-lived, tenant-scoped credentials to a tool, so IAM attribute-based rules enforce tenant isolation.', s:'d7s6'},
  inffallback:{t:'Inference fallback rule', d:'AgentCore Gateway inference-target setting: match models, route to an ordered list of targets, and fall back on errors or a first-byte timeout, with a circuit breaker on by default.', s:'d7s8'},
  idemkey:{t:'Idempotency key', d:'A unique key per side-effecting action (for example session id + step id), so a retried or replayed call does not charge, book or send twice.', s:'d7s8'}
});
ABBR_EXTRA.push({
  'ABAC':'Attribute-based access control - IAM permissions that depend on tags of the principal and the resource.',
  'FGAC':'Fine-grained access control - here, Cedar policies on AgentCore Memory operations through a Gateway.',
  'HITL':'Human in the loop - a person approves or corrects agent actions.',
  'MFA':'Multi-factor authentication.',
  'JIT':'Just in time - privileges granted only while they are needed.',
  'RBAC':'Role-based access control.',
  'CUR':'AWS Cost and Usage Report - the detailed billing data export.',
  'RPS':'Requests per second - a rate limit unit.',
  'RCE':'Remote code execution.',
  'SCP':'Service control policy - an AWS Organizations guardrail on what accounts may do.',
  'FM':'Foundation model.',
  'KB':'Knowledge base, for example Amazon Bedrock Knowledge Bases.',
  'ASI':'Agentic Security Initiative - the OWASP project behind the Agentic Top 10 (items ASI01-ASI10).'
});
