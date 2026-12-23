# 07 - Learning resources: docs, samples, workshops, courses, certification, videos

Research date: 2026-12-21. Research only; nothing installed or run.

Tags: [V] = opened today and confirmed (URL given). [S] = only seen in search results or in a link on another page. [U] = could not verify.

Method notes:
- Videos: candidate IDs came from the YouTube search results page, rendered through the r.jina.ai reader (youtube.com cannot be read directly). Every video in the main table in section 7 was then checked with `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<ID>&format=json`. Title and channel come from oEmbed. Duration and age ("~1y ago") come from the YouTube search page as of 2026-12-21.
- Workshop Studio and Skill Builder pages are JavaScript-rendered. A direct fetch returned no text, so they were read through r.jina.ai.

---

## 1. Summary

1. The AgentCore Developer Guide and both AgentCore API references (data plane and control plane) show "last published December 21, 2026". The service list now starts with **Harness** (a managed agent loop), followed by Runtime, Memory, Gateway, Identity, Code Interpreter, Browser, Observability, Evaluations, Policy and payments. [V]
2. Bedrock Agents has been renamed **Amazon Bedrock Agents Classic**. It takes no new sign-ups and is in maintenance mode, and its doc page sends builders to AgentCore and Strands. The guide should teach it as legacy only. [V]
3. The AgentCore samples repo is now **awslabs/agentcore-samples** (the old URL redirects). It is reorganised into numbered folders (00-getting-started through 05-blueprints), the Starter Toolkit is retired in favour of AgentCore CLI v1, and the last commit was on 2026-12-18. The README prose still uses the old folder names, so its relative links can 404. [V]
4. **strands-agents/samples** was last committed on 2026-12-16. `python/01-learn` holds 21 numbered tutorials, among them agents-as-tools, swarm, graph, human-in-the-loop, skills and bidi streaming. The repo also has a 25-lesson "Build a Support Agent, End to End" track in Python, TypeScript and Rust. [V]
5. There are two official Workshop Studio workshops. "Getting started with AgentCore" takes about 4 hours and is pinned to AgentCore CLI 1.3.0. "Diving Deep into Bedrock AgentCore" is self-paced, assisted by Claude Code or Codex, and offers two tracks. [V]
6. Skill Builder has short AgentCore digital courses: Getting Started (1h), Harness (45m and 1h30m), Runtime Instances (30m) and Web Search (1h). Partners also get a 15+ hour Agentic AI Technical Learning Plan. [V]
7. **AIP-C01 is generally available.** The standard exam opened in March 2026, the beta ended on 2026-03-31, and the refresh added AgentCore. The exam has 75 questions (65 scored) in 180 minutes, passes at 750/1000 and costs 300 USD. Domain weights are 31/26/20/12/11. [V]
8. The exam task text names Strands Agents, AWS Agent Squad, MCP and Step Functions (skills 2.1.x and 2.5.5). It also covers prompt-injection detection (3.1.5), prompt caching (4.1.4), multi-agent coordination tracking (4.3.4) and agent evaluation (5.1.7). AgentCore appears only in the in-scope services list, not in any task text. Agent Squad has moved from awslabs to 2fastlabs. [V]
9. **38 YouTube videos were verified** through oEmbed, with at least one for each of the 17 topics. The best short embeds are the official "Amazon Bedrock AgentCore - <service>" shorts (2-8 min) and the AWS Developers "Multi-Agent Patterns" series (about 5 min each). [V]
10. I could not find any re:Invent 2026 breakout recordings on AgentCore, Strands or multi-agent on YouTube today; I verified only the re:Invent 2026 keynotes. Five re:Invent 2025 breakouts are verified: AIM3310, AIM426, AIM3313, AIM331 and AIM3348. [V]/[U]

---

## 2. Documentation entry points

| Name | URL | What it is good for | Tag |
|---|---|---|---|
| AgentCore Developer Guide - overview | https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html | Service map. Harness works with Bedrock, OpenAI, Gemini and any OpenAI-compatible provider. Runtime supports MCP and A2A and lists the supported frameworks | [V] |
| AgentCore Data Plane API reference | https://docs.aws.amazon.com/bedrock-agentcore/latest/APIReference/Welcome.html | Invoke and data actions. Page shows last published 2026-12-21 | [V] |
| AgentCore Control Plane API reference | https://docs.aws.amazon.com/bedrock-agentcore-control/latest/APIReference/Welcome.html | Create, configure and monitor resources. Last published 2026-12-21 | [V] |
| AgentCore get started with the CLI | https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/agentcore-get-started-cli.html | First deploy path (linked from the Bedrock Agents page) | [S] |
| AgentCore feature pages | https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/ + gateway.html, identity.html, memory.html, observability.html, evaluations.html, policy.html, code-interpreter-tool.html | Per-service deep links (linked from the samples README) | [S] |
| Strands Agents docs | https://strandsagents.com/ | Strands harness (npm @strands-agents/harness), Strands Box (Cedar-policy sandbox), evals (strands_evals), Decider, Stash. Python, TypeScript and Rust | [V] |
| Strands blog | https://strandsagents.com/blog/ | Release posts (see section 8) | [V] |
| MCP docs - intro | https://modelcontextprotocol.io/docs/getting-started/intro | Concepts and build guides. Links point to spec version 2026-07-28 (for example /docs/2026-07-28/learn/architecture) | [V] |
| MCP security best practices | https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices | Agent-tool security reading for L300 | [S] |
| A2A protocol site | https://a2a-protocol.org/latest/ | A2A v1.0 spec. Official SDKs for Python, Go, Java, JS, C#/.NET and Rust. New A2A CLI. Links to the spec, tutorials and samples | [V] |
| A2A GitHub | https://github.com/a2aproject/A2A | Spec repo. JSON-RPC 2.0 over HTTP(S), Agent Cards, SSE streaming and push notifications | [V] |
| AG-UI docs | https://docs.ag-ui.com/introduction | Agent-to-user event protocol. Explains AG-UI vs A2UI and the MCP / A2A / AG-UI layering | [V] |
| Bedrock - tool use | https://docs.aws.amazon.com/bedrock/latest/userguide/tool-use.html | Three modes. Client-side (Responses, Chat Completions, Converse, InvokeModel). Server-side, where Bedrock calls Lambda or AgentCore Gateway (Responses API only). Anthropic tool types | [V] |
| Bedrock - Agents (now Agents Classic) | https://docs.aws.amazon.com/bedrock/latest/userguide/agents.html | Legacy reference: action groups, knowledge bases, aliases. No new sign-ups | [V] |
| AWS MCP servers | https://github.com/awslabs/mcp | AWS MCP servers. Its banner names "Agent Toolkit for AWS" as the successor | [V] |

---

## 3. Sample repos and folders

| Repo / folder | URL | What is in it | Last commit | Tag |
|---|---|---|---|---|
| AgentCore samples (root) | https://github.com/awslabs/agentcore-samples (old: github.com/awslabs/amazon-bedrock-agentcore-samples) | Top level: 00-getting-started, 01-features, 02-use-cases, 03-integrations, 04-infrastructure-as-code, 05-blueprints, MIGRATION.md. Starter Toolkit retired, use AgentCore CLI v1. `bedrock-agentcore` is the Python Runtime SDK | 2026-12-18 (eea93a0, "add judge calibration sample") | [V] |
| 00-getting-started | https://github.com/awslabs/agentcore-samples/tree/main/00-getting-started | "Build a customer-support agent" with CLI v1: offline tests, local run, sandbox deploy, cleanup | - | [V] |
| 01-features | https://github.com/awslabs/agentcore-samples/tree/main/01-features | 01-harness, 02-host-your-agent, 03-connect-your-agent-to-anything, 04-manage-context-of-your-agent, 05-authenticate-and-authorize, 06-observe-evaluate-optimize-your-agent, 07-centralize-and-govern-your-ai-infrastructure, 08-agents-that-transact. My reading of the names: Runtime, Gateway and tools, Memory, Identity, Observability and Evaluations, Policy and governance, payments (inferred, not checked) | - | [V] |
| 02-use-cases/01-conversational-agents | https://github.com/awslabs/agentcore-samples/tree/main/02-use-cases/01-conversational-agents | A2A-multi-agent-incident-response, deep-research-agent, customer-support-assistant-vpc, customer-ticket-operations, SRE-agent, AWS-operations-agent, multi-agent-devops-triage-typescript, data-analyst-conversational-assistant, episodic-memory-claims-agent, healthcare-appointment-agent, finance-personal-assistant, lakehouse-agent, market-trends-agent, device-management-agent | - | [V] |
| 02-use-cases (other) | https://github.com/awslabs/agentcore-samples/tree/main/02-use-cases | 02-workflow-automation-agents, 03-coding-assistants | - | [V] |
| 03-integrations/agentic-frameworks | https://github.com/awslabs/agentcore-samples/tree/main/03-integrations/agentic-frameworks | adk, autogen, claude-agent, crewai, java_adk, langchain, langgraph, livekit (voice), llamaindex, openai-agents, pydanticai-agents, strands-agents, typescript_mastra, plus EXTERNAL_MODEL_RUNTIME.md | - | [V] |
| 03-integrations (other) | https://github.com/awslabs/agentcore-samples/tree/main/03-integrations | 3p-observability, AgentOps-Langfuse, agents-hosted-outside-runtime, amazon-sagemakerai, bedrock-agent, data-platforms, gateway, nova, ux-examples (Streamlit, AG-UI), vector-stores | - | [V] |
| 04-infrastructure-as-code, 05-blueprints | https://github.com/awslabs/agentcore-samples/tree/main/04-infrastructure-as-code and .../05-blueprints | CloudFormation, CDK and Terraform templates. Full-stack reference apps | - | [V] |
| Strands samples (root) | https://github.com/strands-agents/samples | python/ (01-learn to 08-edge, migration), typescript/ (01-learn, 02-deploy), rust/ (01-learn). "Build a Support Agent, End to End": 25 lessons in Python, TS and Rust | 2026-12-16 (7f8564d, "Migrate AgentCore deployment notebooks to CLI v1") | [V] |
| python/01-learn | https://github.com/strands-agents/samples/tree/main/python/01-learn | 01-first-agent, 02-tools-and-mcp, 03-model-providers, 04-streaming, 05-guardrails, 06-memory, 07-aws-services, 08-observability, 09-bidi-streaming, 10-agents-as-tools, 11-swarm, 12-graph, 13-human-in-the-loop, 14-plugins, 15-skills, 16-hooks-lifecycle, 17-conversation-management, 18-self-improving-agents, 19-structured-output, 20-session-management, 21-agent-application | - | [V] |
| python/02-deploy to 08-edge | https://github.com/strands-agents/samples/tree/main/python/02-deploy (and 03-integrate, 04-industry-use-cases, 05-technical-use-cases, 06-evaluate, 07-ux-demos, 08-edge) | Deploy to Lambda, Fargate and AgentCore. Integrations, industry and technical patterns (Agentic RAG), evaluation, UX demos, edge and robotics | - | [V] |
| Agent Squad (named in AIP-C01) | https://github.com/2fastlabs/agent-squad (awslabs/agent-squad redirects) | Classifier-routed multi-agent orchestrator in Python, TS and Swift. Formerly multi-agent-orchestrator, **no longer under awslabs** | not checked | [V] |
| AgentCore complete course | https://github.com/mikegc-aws/amazon-bedrock-agentcore-complete-course | Builds one assistant ("Aria") across all AgentCore services. Repo opened; the description comes from search | not checked | [V] repo / [S] description |
| Getting started with Strands course | https://github.com/aws-samples/sample-getting-started-with-strands-agents-course | Bedrock and Anthropic models, MCP and A2A, LangFuse and RAGAS evals, AgentCore Runtime deploy | - | [S] |
| Advanced Strands with MCP | https://github.com/aws-samples/sample-Advanced-Strands-Agents-with-MCP | Agent loop internals, MCP | - | [S] |
| AgentCore prototype to production | https://github.com/aws-samples/sample-amazon-bedrock-agentcore-prototype-to-production | Mortgage assistant workshop code | - | [S] |
| AI agent factory | https://github.com/aws-samples/sample-ai-agent-factory | AgentCore with an LLM gateway, MCP gateway and registry, and Strands | - | [S] |
| AgentCore CLI / Python SDK | https://github.com/aws/agentcore-cli, https://github.com/aws/bedrock-agentcore-sdk-python | Tooling (linked from the samples README) | - | [S] |
| A2A samples | https://github.com/a2aproject/a2a-samples | Sample clients and servers | - | [S] |
| Nova Act SDK, Nova Sonic samples | - | Not opened. Use agentcore-samples 03-integrations/nova and agentic-frameworks/livekit instead | - | [U] |

---

## 4. Workshops

| Title | URL | Level | Duration | Notes | Tag |
|---|---|---|---|---|---|
| Getting started with AgentCore (Official Workshop) | https://catalog.workshops.aws/agentcore-getting-started/en-US | Phase 1 "Foundations" (no level printed) | about 4 hours | Build a customer support agent with the AgentCore CLI, pinned to 1.3.0 ("do not run agentcore update"). Labs add memory, tools, auth, observability, evaluations, governance and optimization | [V] |
| Diving Deep into Bedrock AgentCore (Official Workshop) | https://catalog.workshops.aws/agentcore-deep-dive/en-US | For developers already familiar with AgentCore | not stated | Two tracks. Feature Deep Dive covers 8 modules: hosting, tools, memory, auth, observability, governance, payments. Build with Skills is hackathon-style. Uses Claude Code or Codex in a cloud Code Editor, driven from agentcore-samples/01-features | [V] |
| Build a Support Agent, End to End (Strands) | https://github.com/strands-agents/samples | not stated | 25 lessons | Learn, Integrate, Deploy, Operate, Extend. Starts from the Strands harness | [V] |
| AWS Builder Lab "Enhance and Scale Agents with Amazon Bedrock AgentCore" and learning plan "Builder Labs: Agentic AI on AWS" | Skill Builder (URL not opened) | Intermediate | not stated | Subscription content, launched March 2026 (T&C blog) | [V] named / [U] URL |
| Evaluation-Driven Development with Amazon Bedrock AgentCore (DoiT) | https://github.com/doitintl/Evaluation-Driven-Development-with-Amazon-Bedrock-AgentCore | - | - | Workshop Studio source repo | [S] |
| Build an Agent over Lunch (AWS Startups event) | https://aws.amazon.com/startups/events/build-an-agent-over-lunch | - | half day | Hands-on AgentCore for startups | [S] |
| Dedicated Strands, multi-agent or MCP workshops in Workshop Studio | - | - | - | None found that could be opened | [U] |

---

## 5. Courses

| Title | Provider | URL | Length / level | Notes | Tag |
|---|---|---|---|---|---|
| Amazon Bedrock AgentCore Getting Started | AWS Skill Builder | https://skillbuilder.aws/learn/SXMNDA9AJ1/amazon-bedrock-agentcore-getting-started/6SGJD8ZV9A | 1h, Fundamental | Digital course, rated 4.4 (1211) | [V] |
| Introduction to AgentCore Harness | AWS Skill Builder | https://skillbuilder.aws/learn/QJV8Z1ZKV5/introduction-to-agentcore-harness/B8GS7E8VMW | 45m, Fundamental | Config-based managed agent, microVM sessions | [V] |
| Build with AgentCore Harness | AWS Skill Builder | https://skillbuilder.aws/learn/6YWQWEVRWZ/build-with-agentcore-harness/TGCVAGEPJN | 1h 30m, Intermediate | IAM, VPC, JWT auth, lifecycle hooks, versions and endpoints | [V] |
| Introduction to AgentCore Runtime Instances | AWS Skill Builder | https://skillbuilder.aws/learn/EQUQVABA18/introduction-to-agentcore-runtime-instances/W7884T3Q4A | 30m, Fundamental | Long-running, multi-agent sessions | [V] |
| Web Search on Amazon Bedrock AgentCore | AWS Skill Builder | https://skillbuilder.aws/learn/N7GNQZ3K8J/web-search-on-amazon-bedrock-agentcore/WKPFAQX93B | 1h, Fundamental | MCP-compliant web search through Gateway | [V] |
| Agentic AI Technical Learning Plan (Partner) | AWS Skill Builder (Partner Central sign-in) | Blog: https://aws.amazon.com/blogs/apn/introducing-the-agentic-ai-technical-learning-plan-in-aws-skill-builder/ | 15+ hours | AgentCore, multi-agent orchestration, Strands, LangGraph, CrewAI, MCP, A2A. Badge. Prerequisite: Agentic AI Essentials | [V] blog / [U] plan URL |
| Exam Prep Plan: AWS Certified Generative AI Developer - Professional | AWS Skill Builder | not opened | 4-step plan | Practice questions, pretest, SimuLearn, official practice exam | [V] named / [U] URL |
| Advanced Generative AI Development on AWS | AWS classroom | not opened | 3 days | Includes agentic AI with AgentCore | [V] named |
| AWS Agentic AI Demonstrated (microcredential) | AWS Skill Builder | not opened | lab-based | Hands-on test in a provisioned AWS environment | [V] named |
| Building AI Agents with Amazon Bedrock AgentCore | Coursera (Amazon Web Services) | https://www.coursera.org/learn/building-ai-agents-with-amazon-bedrock-agentcore | 1 hour, beginner, 1 module | Strands, Bedrock, MCP servers | [V] |
| Agentic AI Engineering with Amazon Bedrock AgentCore | Coursera | https://www.coursera.org/learn/agentic-ai-engineering-amazon-bedrock-agentcore | - | - | [S] |
| MCP: Build Rich-Context AI Apps with Anthropic | DeepLearning.AI | https://www.deeplearning.ai/short-courses/mcp-build-rich-context-ai-apps-with-anthropic/ | 11 lessons, 6 code examples | Elie Schoppik (Anthropic). FastMCP, Inspector, remote deploy | [V] |
| A2A: The Agent2Agent Protocol | DeepLearning.AI (with Google Cloud, IBM Research) | https://www.deeplearning.ai/short-courses/a2a-the-agent2agent-protocol/ | length not shown | Healthcare multi-agent system across ADK, LangGraph and BeeAI, A2A plus MCP | [V] |
| Introduction to Model Context Protocol; Model Context Protocol: Advanced Topics; Claude with Amazon Bedrock; Introduction to subagents; Introduction to agent skills | Anthropic Academy | https://anthropic.skilljar.com/ | lengths not shown | "Claude with Amazon Bedrock" is the course Anthropic built for AWS employee accreditation | [V] |
| Hugging Face AI Agents Course | Hugging Face | https://huggingface.co/learn/agents-course/unit0/introduction | free, Units 0-4 plus 3 bonus units | Agent fundamentals, smolagents, LlamaIndex, LangGraph. Bonus unit on agent observability and evaluation. Certificate | [V] |
| Building Agentic AI with Amazon Bedrock AgentCore; Building Advanced Agentic Systems on AWS | AWS ILT (Marketplace listings) | https://aws.amazon.com/marketplace/pp/prodview-m7wqqbnbtu4kg, https://aws.amazon.com/marketplace/pp/prodview-kggjdaldq72ve | 1 day each | Instructor-led | [S] |
| DeepLearning.AI course on Strands or AgentCore | - | - | - | None found | [U] |

---

## 6. Certification: AWS Certified Generative AI Developer - Professional (AIP-C01)

Sources [V]: exam guide https://docs.aws.amazon.com/aws-certification/latest/ai-professional-01/ai-professional-01.html (and its domain pages), cert page https://aws.amazon.com/certification/certified-generative-ai-developer-professional/, and the T&C blog https://aws.amazon.com/blogs/training-and-certification/big-news-aws-expands-ai-certification-portfolio-and-updates-security-certification/ (posted 2025-10-14, edited 2026-03-17). Also https://aws.amazon.com/blogs/training-and-certification/march-2026-new-offerings/.

**Status: GA (standard version).** [V]
- 2025-10-14: certification announced (T&C blog). [V]
- 2025-11-18: beta registration opened (aboutamazon.com snippet). [S]
- March 2026: registration opened for the standard version. The standard version "has been refreshed ... including the addition of Amazon Bedrock AgentCore". [V]
- 2026-03-31: last day of the beta. [V]

**Format** [V]
- 75 questions: 65 scored and 10 unscored. Multiple choice or multiple response.
- 180 minutes. 300 USD. Pearson VUE test centre or online proctored.
- Languages: English, Japanese, Korean, Simplified Chinese.
- Scaled score 100-1000, pass mark 750. Scoring is compensatory, so you do not have to pass each section.
- Target candidate: 2+ years building production apps on AWS or open source, plus 1 year hands-on with GenAI.

| Domain | Weight |
|---|---|
| 1. Foundation Model Integration, Data Management, and Compliance | 31% |
| 2. Implementation and Integration | 26% |
| 3. AI Safety, Security, and Governance | 20% |
| 4. Operational Efficiency and Optimization for GenAI Applications | 12% |
| 5. Testing, Validation, and Troubleshooting | 11% |

**Task statements and skills that matter for this guide** [V] (paraphrased from the domain pages)
- **Task 2.1 Implement agentic AI solutions and tool integrations.**
  - 2.1.1: memory and state for autonomous systems, for example Strands Agents and AWS Agent Squad for multi-agent systems, and MCP for agent-tool interactions.
  - 2.1.2: ReAct and chain-of-thought with Step Functions.
  - 2.1.3: safeguarded workflows with stopping conditions, Lambda timeouts, IAM resource boundaries and circuit breakers.
  - 2.1.4: model coordination and ensembles.
  - 2.1.5: human review with Step Functions and API Gateway feedback.
  - 2.1.6: tool integrations through the Strands API, standard function definitions and Lambda validation.
  - 2.1.7: MCP servers, stateless on Lambda or complex on ECS, plus MCP client libraries.
- **Task 2.5, skill 2.5.5:** Strands Agents and AWS Agent Squad for AWS-native orchestration, and Step Functions for agent design patterns. **2.3.5:** GenAI gateway architectures and CI/CD. **2.4.4:** intelligent model routing.
- **Task 3.1 Input and output safety controls.** Bedrock Guardrails on inputs and outputs (3.1.1, 3.1.2), defense in depth (3.1.4), prompt injection and jailbreak detection plus automated adversarial testing (3.1.5). **3.2:** VPC endpoints, PII handling (Comprehend, Macie, Guardrails). **3.4.1:** Bedrock agent tracing for reasoning traces.
- **Task 4.1 Cost.** 4.1.1 token efficiency and context pruning. 4.1.4 caching: semantic caching and **prompt caching**. **Task 4.3 Monitoring:** 4.3.2 CloudWatch and Model Invocation Logs. 4.3.4 **tool-calling observability and multi-agent coordination tracking**.
- **Task 5.1 Evaluation.** 5.1.2 Bedrock Model Evaluations and A/B or canary tests. 5.1.5 LLM-as-a-judge and RAG evaluation. 5.1.7 **agent performance**: task completion rate, tool usage effectiveness, Bedrock Agent evaluations, multi-step reasoning quality.
- **In-scope services (Machine Learning group):** Amazon Bedrock, **Amazon Bedrock AgentCore**, Bedrock Knowledge Bases, Prompt Management, Prompt Flows, Amazon Quick, SageMaker AI and others. Developer Tools also lists **Kiro** and X-Ray.
- The Domain 1 page does not contain the word "agent". The task text never names AgentCore; it appears only in the services list. The exam guide still says "AWS Agent Squad", but the repo now lives under 2fastlabs.

**Other AWS certifications and agents**
- AWS Agentic AI Demonstrated microcredential: hands-on validation of agentic AI skills. [V]
- Security - Specialty (SCS-C03): adds focus on GenAI and ML security. [V]
- AI Practitioner (AIF-C01) and ML Engineer - Associate (beta MLA-C02, September 2026): agent coverage not checked. [S]
- "AWS Certified AI Business Strategist" appears as a filter on Skill Builder; no details checked. [U]

---

## 7. Videos per topic

Watch URL: https://www.youtube.com/watch?v=<ID>. All rows below passed the oEmbed check on 2026-12-21. Age in brackets is relative to 2026-12-21.

| Topic | YouTube ID | Title (oEmbed) | Channel (oEmbed) | Duration | Why watch it | Verified |
|---|---|---|---|---|---|---|
| (a) AI agent / agent loop | F8NKVhkZZWI | What are AI Agents? | IBM Technology | unknown | L100 definition: reasoning, tool use, memory | Y [V] |
| (a) | 4LINhsEZEDI | 4 Types of AI Agent Loops: From Human-Led to Autonomous | IBM Technology | 9:08 | Agent loop and autonomy levels [~1 month] | Y [V] |
| (b) Strands intro | TD2ihEBkdkY | Building Intelligent Agents with Strands: A Hands-On Guide | AWS Developers | 10:30 | First Strands agent, local Ollama vs cloud models [~1y] | Y [V] |
| (b) | AVU2bHX7tcQ | Meet Strands harness: Build State-of-the-Art Agents at 28% Lower Token Cost | AWS Developers | 7:52 | The new preconfigured Strands harness [~2 months] | Y [V] |
| (c) Strands multi-agent | _QcD5KBe3ZQ | Multi-Agent Patterns: Agents as Tools | AWS Developers | 5:04 | Orchestrator calls specialist agents as tools [~5 months] | Y [V] |
| (c) | yG-5rIJoh_8 | Multi-Agent Patterns: Agent Swarms | AWS Developers | 5:56 | Peer agents hand off to each other [~5 months] | Y [V] |
| (c) | jDeV2V5fJUQ | Multi-Agent Patterns: Graph Workflows | AWS Developers | 5:20 | Deterministic graph of agents [~5 months] | Y [V] |
| (d) MCP | eur8dUO9mvE | What is MCP? Integrate AI Agents with Databases & APIs | IBM Technology | 3:46 | Fastest MCP primer [~1y] | Y [V] |
| (d) | CQywdSdi5iA | The Model Context Protocol (MCP) | Anthropic | 19:35 | From the protocol's originator [~1y] | Y [V] |
| (e) A2A | Fbr_Solax1w | Introduction to Agent2Agent (A2A) Protocol | Google Cloud Tech | 8:00 | Agent cards, tasks, A2A vs MCP. Probably the "Intro in under 8 min" linked on a2a-protocol.org [~10 months] | Y [V] |
| (f) AgentCore overview | usFIb9aEd1U | Amazon Bedrock AgentCore: Deploy & Operate AI Agents in Minutes \| Amazon Web Services | Amazon Web Services | 6:57 | Official tour of the services [~1y] | Y [V] |
| (f) | YDqTaZ4dpXc | Amazon Bedrock AgentCore - Accelerate your AI Agents into Production \| Amazon Web Services | Amazon Web Services | unknown | Embedded in the official Getting Started workshop | Y [V] |
| (f) | wzIQDPFQx30 | Building your first production-ready AI agent with Amazon Bedrock AgentCore \| AWS Show & Tell | AWS Events | unknown (Show & Tell, likely long) | Linked from the agentcore-samples README | Y [V] |
| (g) Runtime | ZxpImQiOzrw | Amazon Bedrock AgentCore - Runtime \| Amazon Web Services | Amazon Web Services | 4:46 | Serverless hosting, session isolation [~1y] | Y [V] |
| (g) | Q-tYIAuv9WI | Deploy Production-Ready Agents in 22 Minutes with AgentCore Runtime | AWS Developers | 22:32 | End-to-end deploy demo. Just over 20 min [~11 months] | Y [V] |
| (h) Gateway | B8FCjR8uIBI | Amazon Bedrock AgentCore - Gateway \| Amazon Web Services | Amazon Web Services | 4:30 | Turns APIs and Lambda into MCP tools [~1y] | Y [V] |
| (i) Identity | l0LDvPK-W7g | Amazon Bedrock Agentcore - Identity \| Amazon Web Services | Amazon Web Services | 3:20 | Inbound and outbound auth, credential providers [~1y] | Y [V] |
| (j) Memory | vYAyTwmWg1M | Amazon Bedrock AgentCore - Memory \| Amazon Web Services | Amazon Web Services | 8:02 | Short-term vs long-term memory [~1y] | Y [V] |
| (k) Observability / Evaluations | 4_d8lxSO9LY | Gain Complete Visibility into AI Agents \| AgentCore Observability \| Amazon Web Services | Amazon Web Services | 5:49 | OpenTelemetry traces in CloudWatch [~1y] | Y [V] |
| (k) | FDVdLrloFOw | Observability and Evals for AI Agents: A Simple Breakdown | LangChain | 14:45 | Framework-neutral explanation of traces vs evals [~10 months] | Y [V] |
| (l) Policy | 5dJ54AGXZR8 | The AgentCore Governance Loop: Policy, Guardrails, Observability | AWS Events | 20:04 | Newest video in the list; Policy with Guardrails [~7 days] | Y [V] |
| (m) Multi-agent patterns | GDm_uH6VxPY | AI agent design patterns | Google Cloud Tech | 8:21 | Vendor-neutral pattern catalog [~9 months] | Y [V] |
| (m) | 4nZl32FwU-o | Conceptual Guide: Multi Agent Architectures | LangChain | 8:58 | Supervisor, network, hierarchical. Concepts hold; API details dated [~2y] | Y [V] |
| (n) Security / prompt injection | jrHRe9lSqqA | What Is a Prompt Injection Attack? | IBM Technology | 10:57 | Direct vs indirect injection [~2y] | Y [V] |
| (n) | soFWS8NBcSU | Top 10 Security Risks in AI Agents Explained | IBM Technology | 8:59 | Agent-specific risk list [~8 months] | Y [V] |
| (o) Nova Act / browser | xVtjlBuWXOY | Introducing Amazon Nova Act - Generally Available in AWS \| Amazon Web Services | Amazon Web Services | 5:15 | Nova Act GA overview [~1y] | Y [V] |
| (o) | I9ejALS6GQQ | Amazon Bedrock AgentCore - Browser Tool \| Amazon Web Services | Amazon Web Services | 4:21 | Managed browser for agents [~1y] | Y [V] |
| (p) Nova Sonic voice | pO2rZ6MoN1Y | Introducing Amazon Nova 2 Sonic \| Amazon Web Services | Amazon Web Services | 3:51 | Speech-to-speech model intro [~1y] | Y [V] |
| (p) | nqOrydK9ie8 | Build a Voice AI Agent with Nova Sonic and Kiro | AWS Developers | 17:05 | Hands-on voice agent build [~10 months] | Y [V] |
| (q) Prompt caching / cost | UbLrtkvBBTk | AWS Tutorial - Amazon Bedrock Prompt Caching | NamrataHShah | 18:00 | Community channel, not official AWS. Hands-on caching [~1y] | Y [V] |
| (q) | N3tqEBWFD00 | Stop Paying for Bad Prompts: Amazon Bedrock Prompt Optimization (Simple vs Advanced) | AWS Developers | 13:53 | Official. Prompt quality and token cost [~1 month] | Y [V] |
| re:Invent 2025 (long) | w5XJxCpUADY | AWS re:Invent 2025 - Agents in the enterprise: Best practices with Amazon Bedrock AgentCore(AIM3310) | AWS Events | unknown (long) | Best practices across AgentCore, live demos | Y [V] |
| re:Invent 2025 (long) | RQfW7eQsXqk | AWS re:Invent 2025 - Using Strands Agents to build autonomous, self-improving AI agents (AIM426) | AWS Events | 1:02:26 | L400 Strands | Y [V] |
| re:Invent 2025 (long) | DlIHB8i6uyE | AWS re:Invent 2025 - Scale agent tools with Amazon Bedrock AgentCore Gateway (AIM3313) | AWS Events | 56:53 | Gateway deep dive | Y [V] |
| re:Invent 2025 (long) | Sh0Ro00_rpA | AWS re:Invent 2025 - Make agents remember with Amazon Bedrock AgentCore Memory (AIM331) | AWS Events | 48:48 | Memory deep dive | Y [V] |
| re:Invent 2025 (long) | Gcje6pRGr1g | AWS re:Invent 2025 - Improve agent quality in production with Bedrock AgentCore Evaluations(AIM3348) | AWS Events | 58:01 | Evaluations deep dive | Y [V] |
| re:Invent 2026 (long) | Q4zmoZfJdEs | AWS re:Invent 2026 - CEO Keynote with Matt Garman | Amazon Web Services | 2:28:09 | Latest launches [~2 weeks] | Y [V] |
| re:Invent 2026 (long) | z8R2Bu9C7y8 | AWS re:Invent 2026 - Data & AI Keynote | Amazon Web Services | 1:39:13 | AI and agent launches [~2 weeks] | Y [V] |

Verified total: 38. That is 31 topic videos plus 7 long sessions.

**Candidates seen on the YouTube search page but not oEmbed-checked** [S]. Titles here come from the search page, not oEmbed:

| ID | Title (search page) | Channel | Duration |
|---|---|---|---|
| 26gnzQkep2w | AWS re:Invent 2025 - Securing agent access with Amazon Bedrock AgentCore Identity (SEC313) | AWS Events | 52:16 |
| ECFfIMJECac | Secure Agent Authorization with OAuth 2.0, Amazon Bedrock AgentCore | Amazon Web Services | 10:33 |
| q_9htaugcgI | Control Agent-to-Tool Interactions with Policy in Amazon Bedrock AgentCore, AWS Show and Tell | AWS Events | 59:20 |
| i0h7xA8cqYs | Amazon Bedrock AgentCore Deep dive series: AgentCore Evaluations, AWS Show and Tell | AWS Events | 59:21 |
| gWY9z75qCcU | AWS re:Invent 2025 - Multi-Agent Collaboration w/ Amazon Bedrock Agentcore (title truncated) | AWS Events | 42:02 |
| NzZOm-kaO94 | AWS re:Invent 2025 - Build production AI agents with the Strands Agents SDK for TypeScript | AWS Events | 49:11 |
| uOMh88Fz40M | AWS re:Invent 2025 - Beyond web browsers: HITL and tool integration for Nova Act (AIM3334) | AWS Events | 40:15 |
| o92D2x2Zfw8 | AWS re:Invent 2025 - Create hyper-personalized voice interactions with Amazon Nova Sonic | AWS Events | 40:25 |
| Tud9HLTk8hg | A2A Protocol (Agent2Agent) Explained: How AI Agents Collaborate | IBM Technology | 8:52 |
| 7j1t3UZA1TY | MCP vs API: Simplifying AI Agent Integration with External Data | IBM Technology | 13:11 |
| 5ZA1lTxTH3c | Securing AI Agents: How to Prevent Hidden Prompt Injection Attacks | IBM Technology | 10:08 |
| igsklrIO3fo | Build AI Agents on AWS in Under 10 Minutes (Bedrock, Strands, AgentCore) | AWS Developers | 8:51 |
| 5rwTCUFV4Ak | Improve Agent Reliability with Strands Steering | AWS Developers | 8:29 |
| Q3NreEAdKMc | Introducing Strands Agents, an Open Source AI Agents SDK - Suman Debnath, AWS | AI Engineer | 14:26 |

---

## 8. Blogs, newsletters, podcasts

| Name | URL | Why follow | Tag |
|---|---|---|---|
| Strands Agents blog | https://strandsagents.com/blog/ | First-party Strands releases. Recent posts: Strands Stash (2026-12-01), harness context engine (2026-12-10), Amazon Seller Assistant on Strands (2026-12-15), Strands Decider v2 (2026-12-21) | [V] |
| AWS Training and Certification blog | https://aws.amazon.com/blogs/training-and-certification/ | Monthly "new courses and certification updates" posts. Track exam and course changes here | [V] |
| AWS Machine Learning Blog (AgentCore and Strands posts) | https://aws.amazon.com/blogs/machine-learning/ | Deep dives, for example https://aws.amazon.com/blogs/machine-learning/evaluating-ai-agents-a-production-blueprint-with-strands-and-agentcore/ and https://aws.amazon.com/blogs/machine-learning/amazon-bedrock-agentcore-harness-adds-strands-harness-defaults-built-in-tools-and-lifecycle-hooks/ | [S] |
| AWS Open Source Blog (Strands) | https://aws.amazon.com/blogs/opensource/introducing-strands-agents-an-open-source-ai-agents-sdk/ (2025-05-16), https://aws.amazon.com/blogs/opensource/open-protocols-with-the-strands-agents-sdk/ | Design rationale (model-driven loop), protocols | [S] |
| Strands community Discord | https://discord.gg/strands | Linked from the agentcore-samples README | [S] |
| Podcasts | - | None checked | [U] |

---

## 9. Open questions and unverified items

- **re:Invent 2026 breakouts** on AgentCore, Strands and multi-agent: no recordings found on YouTube as of 2026-12-21. Only the CEO and Data & AI keynotes are verified. Recheck the AWS Events channel before building the guide. [U]
- re:Invent 2025 AIM3330 "Keep your agents out of trouble with Amazon Bedrock AgentCore" (Policy and safety): YouTube ID not found. [U]
- Durations unknown for F8NKVhkZZWI, YDqTaZ4dpXc, wzIQDPFQx30 and w5XJxCpUADY.
- Fbr_Solax1w is probably the "Intro in under 8 min" video on a2a-protocol.org, but the link target was not visible in the fetched page.
- 4gYm0Rp7VHc (thumbnail of the DeepLearning.AI A2A course promo in the A2A README) was not oEmbed-checked. [S]
- Workshop Studio and Skill Builder pages could only be read through the r.jina.ai reader. Workshop levels are not printed. The Skill Builder URLs above have tracking query strings removed.
- Exam Prep Plan, Partner learning plan, Builder Labs, Agentic AI Demonstrated microcredential and the Advanced GenAI classroom course: named in official blogs, but their own pages were not opened.
- The AIP-C01 beta registration date (2025-11-18) comes only from a search snippet. [S]
- The agentcore-samples README still describes the old folder names (getting-started/, features/, end-to-end/, integrations/, infrastructure-as-code/, blueprints/). The GitHub API returned 404 for /features, so relative links in that README may be broken.
- The mapping of the 01-features subfolders to AgentCore services is inferred from folder names.
- strands-agents/samples commit 7f8564d notes that strands-agents-tools 0.9.0 removed `retrieve` and `file_write`, and that the notebooks need AgentCore CLI 1.2.0 or later. The Getting Started workshop pins CLI 1.3.0. The guide should pin versions too.
- Agent Squad (named in the AIP-C01 guide) is now maintained at 2fastlabs/agent-squad, not under awslabs.
- awslabs/mcp says "Agent Toolkit for AWS" is its successor. That toolkit was not researched here.
- Prompt caching: no official AWS short video found. The verified video is from a community channel.
- Nova Act SDK and Nova Sonic sample repos were not opened. [U]
- Other certifications (AIF-C01, MLA-C02, AI Business Strategist): agent coverage not checked. [S]/[U]
- Podcasts: none verified. [U]
