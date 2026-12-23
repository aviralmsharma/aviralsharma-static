# 11 - Day 8 verification notes (checked 2026-12-22)

Facts used on Day 8 that were not in research/01-10, or were marked [S]/[U] there, re-checked on primary sources today.
Tags: [V] read today on the primary page. [U] could not verify: left out of the page or labelled.

## AWS's own agents

- AWS Ops Agent (formerly AWS DevOps Agent). [V] https://aws.amazon.com/devops-agent/ (page title "Agentic operations solution - AWS Ops Agent"; heading "AWS Ops Agent (formerly DevOps Agent)").
  - "The next evolution of AWS DevOps Agent, expanding beyond incident response": reviews code changes before deployment, investigates and resolves incidents, on-demand SRE tasks, custom agents for recurring workflows; works across AWS, multicloud and on-premises.
  - Routes findings to Slack, Microsoft Teams, ServiceNow and PagerDuty. Recommendations include "agent-ready specs" to hand to a coding agent.
  - Specialist add-ons: AWS Ops Agent for networking (preview) and for FinOps (preview).
  - This resolves the open item in PLAN section 10 ("AWS DevOps Agent name to verify") and research/08 section 9 (DevOps Agent vs "AWS Ops Agent").
- Kiro. [V] https://kiro.dev/ : "Kiro agents plan, build, review, and verify real engineering work on your local machine, or in the cloud"; CLI install; Kiro Crew = persistent agents that pick up work; workflows split long tasks into checked steps; models: Claude, GPT and open-weight models (DeepSeek, Qwen), or Auto routing.
- AWS Quick. [V] https://aws.amazon.com/quick/ : the product page now says "AWS Quick, the AI workspace built only for work" (create, review and automate work across tools; research reports; build apps from a description). The AIB-C01 guide (research/09) still writes "Amazon Quick"; the page uses AWS Quick. The guide says "AWS Quick (the AIB-C01 guide calls it Amazon Quick)".

## Competitive landscape (dated 2026-12-22)

- Google: Gemini Enterprise Agent Platform = "our new developer platform and evolution of Vertex AI"; build, scale, govern, optimize agents; low-code Agent Studio, ADK support, A2A and MCP; "improved Agent Runtime"; single governance control plane; Gemini Enterprise app for employees; partner agents (Oracle, Salesforce, ServiceNow) via Google Cloud Marketplace. Announced at Google Cloud Next (2026-04-22 per research/08 Q47). [V] https://cloud.google.com/blog/products/ai-machine-learning/the-new-gemini-enterprise-one-platform-for-agent-development
- ADK deploy target name: "Agent Runtime on Gemini Enterprise Agent Platform (formerly Vertex AI Agent Engine)". [V research/10c, ADK README]
- LangChain: "LangSmith Agent Server, the runtime for agent workloads, with durable execution, real-time streaming, and horizontal scaling". Framework-agnostic: LangGraph/LangChain, Google ADK, and "Claude Agent SDK, Strands, CrewAI, AutoGen, and other agent frameworks". Hosting: Cloud (LangChain-managed on AWS, Azure and GCP; Plus plan or above), Hybrid, Self-hosted with control plane (Enterprise plan), Standalone server. Execution model: assistants, threads, runs. LangSmith Managed Agents for Deep Agents. [V] https://docs.langchain.com/langsmith/deployment
  - The research/08 [S] price "$39/seat" was NOT re-verified; left off the page.
- Microsoft Foundry, OpenAI, CrewAI AMP, Databricks Agent Bricks, Salesforce Agentforce, Claude Managed Agents on Bedrock: [V] in research/08 (Q48-Q56, P6) and research/10b; used as written there. OpenAI Agents API public beta date is [S] only: the page says "Agents API (beta)" without the date.

## Structured extraction (Claude lens)

- Structured outputs = JSON outputs (`output_config.format`) + strict tool use (`strict: true`); can be used together. Use cases listed: extract data, classify, format API responses. [V] https://platform.claude.com/docs/en/build-with-claude/structured-outputs
- "On Claude 5.5 and earlier models, structured outputs guarantee schema-compliant responses ... On models later than Claude 5.5, output might never match your schema". [V] same page.
- Later models (above 5.5, so Opus 5.6 and Sonnet 5.6): a response can stop with `stop_reason: "schema_enforcement_failed"`; Claude might make up a missing value (keep the property required and allow null); arrays can stop after the first item when the last property is long free text; read values by key; leave about twice the expected output in max_tokens; billed for responses that fail. [V] https://platform.claude.com/docs/en/build-with-claude/structured-outputs/later-models
- Recovery steps: discard the response (do not run its tool calls, keep it out of history), send the request again from your code, if it fails again check prompt and schema ask for the same keys, then "log the request or send it to a person instead of dropping it". On Amazon Bedrock the request returns a 400 error ("the response could not be completed to match the schema"); in a batch the result type is `succeeded`. The SDK does not retry on this stop reason. [V] https://platform.claude.com/docs/en/build-with-claude/structured-outputs/output-that-never-matches
- Invoice extraction example: `output_config.format` with `type: json_schema`, `additionalProperties: false`, required fields; Python `client.messages.parse(output_format=Invoice)`. [V] https://platform.claude.com/docs/en/build-with-claude/structured-outputs/extract-data
- Message Batches API: all usage at 50 percent of standard prices; up to 100,000 requests or 256 MB per batch; most finish within 1 hour, expire after 24 hours; results kept 29 days; use `custom_id` because order is not guaranteed; prompt caching works best effort, the 1-hour cache TTL is suggested for batches. [V] https://platform.claude.com/docs/en/build-with-claude/batch-processing
- Bedrock side (already [V] in research/05 F4): Converse `outputConfig.textFormat`, InvokeModel `output_config.format`, strict tools, compile up to about 90 s, `additionalProperties: false`, works with CRIS and batch; Bedrock batch 50% below on-demand for select models.

## Business value (AIB-C01 lens)

- AWS Well-Architected Responsible AI Lens, published 2025-11-19. Dimensions: controllability, privacy, security, safety, veracity, robustness, fairness, explainability, transparency, governance. Audiences: AI builders, AI technical leaders, responsible AI specialists. [V] https://docs.aws.amazon.com/wellarchitected/latest/responsible-ai-lens/responsible-ai-lens.html
  - Note: the AIB-C01 domain 3 list in research/09 has six dimensions (fairness, explainability, privacy, safety, transparency, robustness); the lens lists ten. The page shows both and says which source.
- AWS CAF: six perspectives Business, People, Governance, Platform, Security, Operations; transformation phases Envision, Align, Launch, Scale ("Deliver pilots in production and demonstrate incremental business value" for Launch). The page links a "CAF for AI whitepaper". [V] https://aws.amazon.com/cloud-adoption-framework/
  - [U] The CAF for AI whitepaper itself: the docs URL https://docs.aws.amazon.com/whitepapers/latest/aws-caf-for-ai/aws-caf-for-ai.html served the ML Lens page when fetched today. CAF-for-AI-specific capability names are therefore NOT used on the page.
- AWS Marketplace AI Agents and Tools (2025-07-16), Activate up to $200,000: [V] research/08 Q42-Q44. Generative AI Accelerator credit amount: [U], left out.

## Reference architectures

- Deep research with LangChain Deep Agents + AgentCore (blog): coordinator checks AgentCore Memory for past insights, spawns three browser subagents in parallel, each in its own AgentCore Browser microVM; an analyst subagent uses Code Interpreter to make a comparison chart and report; insights saved to Memory; traces in CloudWatch (AgentCore Observability) or LangSmith; each subagent type gets only its own tools; model Claude Sonnet via ChatBedrockConverse; Part 2 deploys to Runtime with the AgentCore CLI; `deepagents --sandbox agentcore` runs Code Interpreter as a sandbox. [V] https://aws.amazon.com/blogs/machine-learning/build-context-rich-research-agents-with-deep-agents-and-bedrock-agentcore/
- Guidance for Multi-Agent Orchestration on AWS (re-read in full). [V] https://docs.aws.amazon.com/solutions/multi-agent-orchestration-on-aws/
  - Four variants with sample code: AgentCore; Amazon Bedrock multi-agent collaboration; Agent Squad; LangGraph on ECS.
  - AgentCore variant steps: (1) CloudFront + S3 web app, Cognito issues JWT bearer tokens; (2) the web app sends requests with the JWT directly to the AgentCore Runtime endpoint over SSE; Runtime validates against Cognito's OIDC discovery endpoint and extracts identity incl. custom customer ID attributes; (3) Runtime forwards to the Supervisor Agent on Strands with user context and memory from AgentCore Memory; (4) supervisor routes to specialist Strands sub-agents, aggregates, stores interactions in Memory; (4a) Order Management agent on Runtime gets order, inventory, shipping data through AgentCore Gateway; (4b) Product Recommendation via Gateway; (4c) Personalization uses a Bedrock Knowledge Base (RAG on browsing patterns); (4d) Troubleshooting uses a Knowledge Base with FAQs, guides, warranty info; (5) models and KBs; (6) Gateway + Lambda tools reach external systems; (7) AgentCore Observability and CloudWatch.
  - Agent Squad variant: CloudFront + S3, Cognito Identity Pool credentials, AppSync GraphQL, SQS Customer Messages queue, Lambda runs the Agent Squad orchestrator with a Bedrock classifier, routes to Order Management (Claude 3 Sonnet), Product Information (Claude 3 Haiku, KB on OpenSearch Serverless) or a Human Agent (SQS Support Messages queue); responses via SQS + Lambda + AppSync subscriptions; DynamoDB history.
  - LangGraph variant: WAF + CloudFront + S3, Cognito, Amplify -> Lambda resolver -> ALB -> LangGraph supervisor on ECS with four sub-agents on ECS, DynamoDB checkpoint saver, Bedrock Knowledge Bases, Aurora Serverless v2.
  - The refund approval Policy rule on the Day 8 diagram is this guide's addition (from Day 6), not part of the Guidance.
- Guidance for Building a Data Analyst Agent using Amazon Bedrock AgentCore (read in full). [V] https://docs.aws.amazon.com/solutions/building-a-data-analyst-agent-using-amazon-bedrock-agentcore/
  - 11 steps: admin uploads Parquet to S3; S3 event -> Lambda reads schema and creates Glue tables for Athena; admin uploads JSON metadata; Lambda embeds it with Bedrock and indexes it in S3 Vectors; React app on S3 behind WAF-protected CloudFront; Cognito sign-in in the browser with Amplify libraries; the app sends the question with the Cognito token directly to the Data Analyst Strands agent on AgentCore Runtime; agent searches S3 Vectors for datasets; runs SQL on Athena; passes results to Bedrock (Claude Opus 4.5) to interpret and generate Python for visualization; answer with charts and dataset references.
  - The guidance does NOT name Code Interpreter (PLAN said it did). The page offers Code Interpreter only as an option to run generated code, marked as this guide's suggestion.
- Others (coding samples, voice samples, pool-model SaaS blog): [V] in research/08 section 2.5 and research/10b section 11, used as written.

## Videos (all from research/07, Y [V])

- w5XJxCpUADY AWS re:Invent 2025 - Agents in the enterprise: Best practices with Amazon Bedrock AgentCore (AIM3310), AWS Events, length not checked.
- Q4zmoZfJdEs AWS re:Invent 2026 - CEO Keynote with Matt Garman, 2:28:09.
- z8R2Bu9C7y8 AWS re:Invent 2026 - Data & AI Keynote, 1:39:13.
- wzIQDPFQx30 Building your first production-ready AI agent with Amazon Bedrock AgentCore, AWS Show & Tell, length not checked.

## Not verified, left out

- Measured voice latency numbers for Nova Sonic on Runtime.
- LangSmith seat price; Generative AI Accelerator 2026 credit amount.
- Auth details of the SRE, deep-research and coding samples (the page shows the auth the AWS docs name, or none).
- Pipecat and LiveKit with Nova Sonic.
